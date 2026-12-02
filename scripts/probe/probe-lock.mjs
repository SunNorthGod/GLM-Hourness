/**
 * The probe lock (docs/DEVELOPMENT.md §1.1 L3 row; the hardening after the
 * 2026-11-05 and 2026-11-17 overwrite collisions): the probe runner takes
 * its slot itself, through the repository's one file lock
 * (packages/hourness/dist/data/lock.js, built from src/data/lock.ts), before
 * the first scenario boots. Until this module the whole protocol was lane
 * discipline — create the slot directory, write `owner.txt`, heartbeat
 * rewrite, a hand-judged staleness — and nothing in code refused a fresh
 * claim, so a lane that skipped the check or judged it wrong overwrote a
 * running probe's owner and two probes shared the slot (2026-11-17: the
 * walk-review lane's re-run over the hback-paths lane's nine-minute-old
 * claim; one killed run, two forced re-runs; §7).
 *
 * The documented path shape stays: the slot directory `.llm/probe-lock` (or
 * `-2`) of the MAIN checkout — lanes run probes from worktrees, the slots
 * live in the main checkout's `.llm` — with the claim in `owner.txt`. The
 * claim itself is the lock module's JSON (`{pid, startedAt, at, token,
 * holder}`); the pid anchors liveness and the stamp is judged against a
 * bound beyond the longest probe run, so a live run is never taken over
 * mid-flight and a crashed one is takeover-able at once — the gate lock's
 * sizing (src/execute/gate-lock.ts), no heartbeat anywhere in the runner.
 *
 * A claim written as anything else — the text `owner.txt` the lanes wrote
 * under the old convention, and every non-runner hold to come — is refused
 * while its file was last written within the documented stale window (a
 * rewrite is the heartbeat) and taken over once it is older. A takeover
 * renames the displaced claim to `owner.txt.stale-<ms>` and logs its text,
 * which makes the report duty (§1.1: 写明删了谁的锁) automatic. Refusal
 * waits: the acquirer re-judges both slots until one frees, goes stale, or
 * the wait is spent, and names the holders it saw when it gives up.
 */
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { acquireLock, realLockEnvironment } from '../../packages/hourness/dist/data/lock.js'
import { judgeSlotClaim, mainCheckoutRoot } from '../lock-slot.mjs'

export { mainCheckoutRoot }

/** The two slots, in the order the convention prefers them. */
export const PROBE_LOCK_SLOTS = ['probe-lock', 'probe-lock-2']
/** The claim file inside a slot directory; the path shape the lanes wrote. */
export const PROBE_LOCK_CLAIM = 'owner.txt'
/** A text claim whose file was last written this long ago is stale (§1.1: 超过 30 分钟没有重写才算残留). */
const PROBE_LOCK_STALE_MS = 30 * 60_000
/** A JSON claim whose stamp is this old is stale even while its holder lives: longer than the longest probe run (the gate lock's sizing). */
const PROBE_LOCK_HOLD_MS = 3 * 60 * 60_000
/** A claim whose boot stamp differs from the current boot by more than this is stale; the tolerance absorbs rounding between two boot-time computations (the gate lock's value). */
const PROBE_LOCK_BOOT_TOLERANCE_MS = 120_000
/** How long the acquirer waits across both slots before it gives up: one other full probe plus margin. */
const PROBE_LOCK_WAIT_MS = 90 * 60_000
/** Pause between re-judgments of both slots. */
const PROBE_LOCK_POLL_MS = 30_000
/** One acquire attempt's wait: long enough to watch out a stale text claim's grace, short enough not to pin a slot that a freed one would serve better. */
const ATTEMPT_WAIT_MS = 5 * 60_000
/** How long content that parses to nothing (a foreign text claim, or a creator between creating the file and writing it) is watched unchanged before it is taken over. */
const UNREADABLE_GRACE_MS = 2 * 60_000
const RETRY_MS = 15_000

/** The probe's bounds on the shared claim judgment (scripts/lock-slot.mjs). */
export function judgeClaim(file, environment = realLockEnvironment) {
  return judgeSlotClaim(file, environment, { holdMs: PROBE_LOCK_HOLD_MS, bootToleranceMs: PROBE_LOCK_BOOT_TOLERANCE_MS, staleMs: PROBE_LOCK_STALE_MS })
}

/**
 * Take a probe slot for this run — the first of the two whose claim is
 * absent or dead — or `'busy'` when both slots stayed held by fresh claims
 * for the whole wait. A fresh claim is never touched; the loop re-judges
 * both slots every poll. A takeover renames the displaced claim (kept next
 * to `owner.txt`) and logs its holder before the attempt. `setup` replaces
 * the environment, the root directory (tests pass a temporary one), the
 * holder name, the whole wait, the pacing and where the lines go.
 */
export async function acquireProbeLock(setup = {}) {
  const environment = setup.environment ?? realLockEnvironment
  const root = setup.root ?? mainCheckoutRoot()
  const holder = setup.holder ?? process.env.PROBE_LOCK_HOLDER ?? 'probe-runner'
  const waitMs = setup.waitMs ?? PROBE_LOCK_WAIT_MS
  const pollMs = setup.pollMs ?? PROBE_LOCK_POLL_MS
  const attemptMs = setup.attemptMs ?? ATTEMPT_WAIT_MS
  const log = setup.log ?? (() => {})
  const deadline = environment.now() + waitMs
  const refused = new Map()
  const trySlot = async (slot, slotWaitMs, logFresh) => {
    const dir = join(root, '.llm', slot)
    const judged = judgeClaim(join(dir, PROBE_LOCK_CLAIM), environment)
    if (judged.verdict === 'fresh') {
      refused.set(slot, judged.holder)
      if (logFresh) log(`probe: ${dir} held by ${judged.holder} — waiting`)
      return { kind: 'fresh' }
    }
    mkdirSync(dir, { recursive: true })
    const lock = await acquireLock(join(dir, PROBE_LOCK_CLAIM), environment, {
      holder,
      retryMs: setup.retryMs ?? RETRY_MS,
      waitMs: slotWaitMs,
      staleMs: PROBE_LOCK_HOLD_MS,
      bootToleranceMs: PROBE_LOCK_BOOT_TOLERANCE_MS,
      unreadableGraceMs: setup.graceMs ?? UNREADABLE_GRACE_MS,
      keepStale: true,
    })
    if (lock !== 'busy') {
      if (judged.verdict === 'dead') log(`probe: ${dir} taken over from ${judged.holder}; the old claim is kept as ${PROBE_LOCK_CLAIM}.stale-* next to the new one`)
      else log(`probe: ${dir} claimed for ${holder} (pid ${environment.pid})`)
      return {
        kind: 'acquired',
        lock: {
          holder,
          release: () => lock.release(),
        },
      }
    }
    // Someone won the slot between the judgment and the attempt; the next pass re-judges.
    refused.set(slot, 'a claim written while this acquirer was trying')
    return { kind: 'busy' }
  }
  for (;;) {
    // Probe all candidate slots once without waiting so a busy/contended slot 1 never stalls acquisition when slot 2 is free.
    let hadCandidate = false
    for (const slot of PROBE_LOCK_SLOTS) {
      const attempt = await trySlot(slot, 0, true)
      if (attempt.kind === 'acquired') return attempt.lock
      if (attempt.kind === 'busy') hadCandidate = true
    }
    if (hadCandidate && attemptMs > 0) {
      for (const slot of PROBE_LOCK_SLOTS) {
        const remaining = Math.min(attemptMs, Math.max(0, deadline - environment.now()))
        const attempt = await trySlot(slot, remaining, false)
        if (attempt.kind === 'acquired') return attempt.lock
      }
    }
    if (environment.now() >= deadline) {
      log(`probe: both lock slots stayed held for ${Math.round(waitMs / 60_000)} min — ${PROBE_LOCK_SLOTS.map(slot => `${slot}: ${refused.get(slot) ?? 'free'}`).join('; ')}`)
      return 'busy'
    }
    await environment.sleep(pollMs)
  }
}

/**
 * Bind SIGINT/SIGTERM cleanup and idempotent disposal to an acquired probe lock
 * so runners release the slot on every exit path and signal.
 */
export function bindProbeLockExit(probeLock) {
  let released = false
  const release = async () => {
    if (released) return
    released = true
    await probeLock.release().catch(() => {})
  }
  const onSigint = () => {
    void release().finally(() => process.exit(130))
  }
  const onSigterm = () => {
    void release().finally(() => process.exit(143))
  }
  process.once('SIGINT', onSigint)
  process.once('SIGTERM', onSigterm)
  const dispose = async () => {
    process.removeListener('SIGINT', onSigint)
    process.removeListener('SIGTERM', onSigterm)
    await release()
  }
  return { release, dispose }
}
