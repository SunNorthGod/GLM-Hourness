/**
 * The desktop lock (docs/DEVELOPMENT.md §1.1 L4 row; the graph node risk-8
 * "after bootstrap nobody could take the desktop lock"): the project's one
 * desktop slot — the main checkout's `.llm/desktop-lock` with its claim in
 * `owner.txt` — taken by code, the way the probe runner has taken its two
 * slots since the 2026-11-05 and 2026-11-17 collisions. Until this module
 * the slot was lane discipline only (hand-write `owner.txt`, heartbeat
 * rewrite, hand-judged staleness), and after bootstrap nobody could write
 * it: a worker's Write calls are refused outside its worktree, and the main
 * agent writes no files. A derived script writes what its lane cannot — the
 * channel the probe runner already uses.
 *
 * The claim is the repository's one file lock (`src/data/lock.ts` through
 * its build output, exactly as the probe lock takes it), sized by the merge
 * gate's values (src/execute/gate-lock.ts): re-judge every 5 s, judge the
 * boot stamp with a 120 s tolerance, watch an unreadable claim for 2 s,
 * rename a takeover to `owner.txt.stale-<ms>` as the evidence of whose claim
 * was displaced. The hold bound is the gate's 6 hours: beyond the longest
 * observed desktop session (~1.5 h, the §7 2026-11-05 row). The wait defaults
 * to the probe's 90 minutes and `--wait-ms` overrides it; giving up exits
 * non-zero and names the holder. The claim judgment itself is the shared
 * one (scripts/lock-slot.mjs), with the text `owner.txt` claims of the old
 * hand-written convention still honored: a freshly rewritten one is refused,
 * one silent for 30 minutes is taken over.
 *
 * One deliberate difference from the probe lock: a claim is never judged
 * dead by its pid. The process that writes the claim is this one-shot CLI —
 * it exits once the claim is made, while the desktop session it guards goes
 * on — so a dead pid is the normal state of a live claim, and a pid-judged
 * takeover would put a second desktop instance beside a running one, the
 * very collision the lock exists to prevent. What ends a desktop claim is
 * its stamp (6 h) or its boot (the machine rebooted); the pid stays in the
 * file for whoever inspects it.
 *
 * The verbs (holder name: workflow id and step, as the lanes write it):
 *
 *   node scripts/desktop/lock.mjs acquire --holder <workflow id and step> [--wait-ms <ms>]
 *   node scripts/desktop/lock.mjs release --token <the token acquire printed>
 *
 * Release deletes the claim only while it still carries the given token —
 * the lock module's token-checked release, across processes. Every line
 * goes to the standard error; the exit code carries the verdict.
 */
import { mkdirSync, readFileSync } from 'node:fs'
import { unlink } from 'node:fs/promises'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { pathToFileURL } from 'node:url'
import { acquireLock, realLockEnvironment } from '../../packages/hourness/dist/data/lock.js'
import { GATE_BOOT_TOLERANCE_MS, GATE_RETRY_MS, GATE_STALE_MS, GATE_UNREADABLE_GRACE_MS } from '../../packages/hourness/dist/execute/gate-lock.js'
import { judgeSlotClaim, mainCheckoutRoot, parseClaim } from '../lock-slot.mjs'

/** The one desktop slot, in the main checkout's `.llm`. */
export const DESKTOP_LOCK_SLOT = 'desktop-lock'
/** The claim file inside the slot directory; the path shape the lanes wrote. */
export const DESKTOP_LOCK_CLAIM = 'owner.txt'
/** A JSON claim whose stamp is this old is stale even while its holder lives: the gate lock's hold bound, beyond the longest desktop session. */
const DESKTOP_LOCK_HOLD_MS = GATE_STALE_MS
/** A claim whose boot stamp differs from the current boot by more than this is stale (the gate lock's tolerance). */
const DESKTOP_LOCK_BOOT_TOLERANCE_MS = GATE_BOOT_TOLERANCE_MS
/** A text claim whose file was last written this long ago is stale (§1.1: 超过 30 分钟没有重写才算残留). */
const DESKTOP_LOCK_STALE_MS = 30 * 60_000
/** How long the acquirer waits before it gives up: one other desktop session plus margin (the probe's wait). */
const DESKTOP_LOCK_WAIT_MS = 90 * 60_000
/** Pause between re-judgments while a fresh claim holds the slot. */
const DESKTOP_LOCK_POLL_MS = 30_000
/** One acquire attempt's wait before the slot is re-judged and the waiting line is restated. */
const DESKTOP_LOCK_ATTEMPT_MS = 5 * 60_000

/**
 * The desktop claim environment: the caller's environment with pid liveness
 * judged out (see the header). The claim's pid is still written — it names
 * the CLI that made the claim.
 */
function stampJudged(base) {
  return { ...base, isAlive: () => true }
}

/** The desktop bounds on the shared claim judgment (scripts/lock-slot.mjs). */
export function judgeDesktopClaim(file, environment = realLockEnvironment) {
  return judgeSlotClaim(file, stampJudged(environment), { holdMs: DESKTOP_LOCK_HOLD_MS, bootToleranceMs: DESKTOP_LOCK_BOOT_TOLERANCE_MS, staleMs: DESKTOP_LOCK_STALE_MS })
}

/** The token of the claim this process just wrote, for the release verb. */
function claimToken(file) {
  try {
    const token = parseClaim(readFileSync(file, 'utf8'))?.token
    return typeof token === 'string' ? token : undefined
  }
  catch {
    return undefined
  }
}

/**
 * Take the desktop slot, or `'busy'` when a fresh claim held it for the
 * whole wait. A fresh claim — a live JSON claim or a text `owner.txt`
 * rewritten within the stale window — is never touched; the loop re-judges
 * the slot every poll. A takeover renames the displaced claim (kept next to
 * `owner.txt`) and logs its holder before the attempt. The acquired lock
 * carries the claim's token: `release` on another process deletes the claim
 * only while it still carries that token. `setup` replaces the environment,
 * the root directory (tests pass a temporary one), the holder name, the
 * whole wait, the pacing and where the lines go.
 */
export async function acquireDesktopLock(setup = {}) {
  const environment = stampJudged(setup.environment ?? realLockEnvironment)
  const root = setup.root ?? mainCheckoutRoot()
  const holder = setup.holder ?? process.env.DESKTOP_LOCK_HOLDER ?? 'desktop-lock'
  const waitMs = setup.waitMs ?? DESKTOP_LOCK_WAIT_MS
  const pollMs = setup.pollMs ?? DESKTOP_LOCK_POLL_MS
  const attemptMs = setup.attemptMs ?? DESKTOP_LOCK_ATTEMPT_MS
  const log = setup.log ?? (() => {})
  const claimFile = join(root, '.llm', DESKTOP_LOCK_SLOT, DESKTOP_LOCK_CLAIM)
  const deadline = environment.now() + waitMs
  /** The holder this acquirer last named on the standard error; restated only when it changes. */
  let named = ''
  const giveUp = () => {
    const last = judgeDesktopClaim(claimFile, environment)
    log(`desktop-lock: ${claimFile} stayed held for ${Math.round(waitMs / 60_000)} min — ${last.holder !== '' ? last.holder : 'no claim readable'}`)
    return 'busy'
  }
  for (;;) {
    const judged = judgeDesktopClaim(claimFile, environment)
    if (judged.verdict === 'fresh') {
      if (judged.holder !== named) {
        named = judged.holder
        log(`desktop-lock: ${claimFile} held by ${named} — waiting`)
      }
      if (environment.now() >= deadline) return giveUp()
      await environment.sleep(Math.min(pollMs, Math.max(0, deadline - environment.now())))
      continue
    }
    mkdirSync(join(root, '.llm', DESKTOP_LOCK_SLOT), { recursive: true })
    const lock = await acquireLock(claimFile, environment, {
      holder,
      retryMs: setup.retryMs ?? GATE_RETRY_MS,
      waitMs: Math.min(attemptMs, Math.max(0, deadline - environment.now())),
      staleMs: DESKTOP_LOCK_HOLD_MS,
      bootToleranceMs: DESKTOP_LOCK_BOOT_TOLERANCE_MS,
      unreadableGraceMs: setup.graceMs ?? GATE_UNREADABLE_GRACE_MS,
      keepStale: true,
    })
    if (lock !== 'busy') {
      if (judged.verdict === 'dead') log(`desktop-lock: ${claimFile} taken over from ${judged.holder}; the old claim is kept as ${DESKTOP_LOCK_CLAIM}.stale-* next to the new one`)
      const token = claimToken(claimFile)
      log(`desktop-lock: ${claimFile} claimed for ${holder} (pid ${environment.pid})${token === undefined ? '' : `, token ${token}`}`)
      return { holder, ...(token === undefined ? {} : { token }), release: () => lock.release() }
    }
    // Someone won the slot between the judgment and the attempt; the next pass re-judges.
    named = ''
    if (environment.now() >= deadline) return giveUp()
    await environment.sleep(pollMs)
  }
}

/**
 * Delete the slot's claim when it still carries `setup.token` — nothing
 * held by anyone else is touched. Answers `released`, `refused` (a claim of
 * another holder, or none this token owns) or `absent` (no claim file).
 */
export async function releaseDesktopClaim(setup = {}) {
  const root = setup.root ?? mainCheckoutRoot()
  const log = setup.log ?? (() => {})
  const claimFile = join(root, '.llm', DESKTOP_LOCK_SLOT, DESKTOP_LOCK_CLAIM)
  let text
  try {
    text = readFileSync(claimFile, 'utf8')
  }
  catch {
    log(`desktop-lock: ${claimFile} holds no claim — nothing to release`)
    return 'absent'
  }
  const claim = setup.token === undefined ? undefined : parseClaim(text)
  if (claim === undefined || claim.token !== setup.token) {
    const judged = judgeDesktopClaim(claimFile)
    log(`desktop-lock: ${claimFile} carries no claim of this token${judged.holder === '' ? '' : `, held by ${judged.holder}`} — nothing released`)
    return 'refused'
  }
  await unlink(claimFile).catch(() => {})
  log(`desktop-lock: released ${claimFile} (${claim.holder === undefined || claim.holder === '' ? 'unnamed holder' : claim.holder})`)
  return 'released'
}

const USAGE = `usage:
  node scripts/desktop/lock.mjs acquire --holder <workflow id and step> [--wait-ms <ms>]
  node scripts/desktop/lock.mjs release --token <the token acquire printed>`

/** The command line: one verb, its flags, the verdict as the exit code. */
async function main(argv) {
  const verb = argv[0]
  if (verb !== 'acquire' && verb !== 'release') {
    console.error(USAGE)
    return 2
  }
  let parsed
  try {
    parsed = parseArgs({ args: argv.slice(1), options: { holder: { type: 'string' }, 'wait-ms': { type: 'string' }, token: { type: 'string' } } })
  }
  catch {
    console.error(USAGE)
    return 2
  }
  if (verb === 'acquire') {
    const holder = parsed.values.holder?.trim()
    if (holder === undefined || holder === '') {
      console.error('desktop-lock: acquire needs --holder <workflow id and step>, the name the logs and the claim will carry')
      console.error(USAGE)
      return 2
    }
    let waitMs = DESKTOP_LOCK_WAIT_MS
    if (parsed.values['wait-ms'] !== undefined) {
      const value = Number(parsed.values['wait-ms'])
      if (!Number.isFinite(value) || value < 0) {
        console.error('desktop-lock: --wait-ms takes a number of milliseconds')
        return 2
      }
      waitMs = value
    }
    return await acquireDesktopLock({ holder, waitMs, log: console.error }) === 'busy' ? 1 : 0
  }
  const token = parsed.values.token?.trim()
  if (token === undefined || token === '') {
    console.error('desktop-lock: release needs --token <the token acquire printed>, so it deletes only this holder\'s claim')
    console.error(USAGE)
    return 2
  }
  return await releaseDesktopClaim({ token, log: console.error }) === 'released' ? 0 : 1
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = await main(process.argv.slice(2))
}
