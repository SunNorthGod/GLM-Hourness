/**
 * The desktop lock's acquisition gate (scripts/desktop/lock.mjs, the §1.1 L4
 * hardening of the risk-8 gap): a fresh claim — a live JSON claim of the lock
 * module or the lanes' hand-written text `owner.txt` — is refused untouched,
 * and the give-up names its holder. A desktop claim is never judged dead by
 * its pid (the acquire CLI always exits; its stamp and its boot end the
 * claim), which this spec pins as deliberately as the takeovers: a claim past
 * the 6-hour hold bound or written before the last boot is taken over with
 * its content renamed to `owner.txt.stale-<ms>` and logged; two concurrent
 * acquires on the one free slot produce exactly one winner; and release
 * deletes only the claim that still carries the token acquire printed.
 * Files are real, in temporary directories; time is the real clock, claims
 * are backdated with file times, and the waits are tightened so no test
 * spends a second on politeness.
 */
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, utimesSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { realLockEnvironment, type LockEnvironment } from '../src/data/lock.ts'
import { acquireDesktopLock, DESKTOP_LOCK_CLAIM, DESKTOP_LOCK_SLOT, judgeDesktopClaim, releaseDesktopClaim } from '../scripts/desktop/lock.mjs'

const MIN = 60_000

/** The slot's claim verdicts, as the spec sees them (the module is plain JavaScript). */
type ClaimJudgment = { verdict: 'fresh' | 'dead' | 'absent', holder: string }
/** A taken slot, as the spec sees it: the holder it claimed for, its token, the token-checked release. */
type DesktopLock = { holder: string, release: () => Promise<void>, token?: string }
type AcquireSetup = {
  environment?: LockEnvironment
  root: string
  holder: string
  waitMs?: number
  pollMs?: number
  attemptMs?: number
  retryMs?: number
  graceMs?: number
  log: (line: string) => void
}
type ReleaseSetup = { root?: string, token?: string, log?: (line: string) => void }
type ReleaseVerdict = 'released' | 'refused' | 'absent'

const judged = (file: string, environment?: LockEnvironment) => judgeDesktopClaim(file, environment) as ClaimJudgment
const take = async (setup: AcquireSetup): Promise<DesktopLock | 'busy'> => (await acquireDesktopLock(setup)) as DesktopLock | 'busy'
const release = async (setup: ReleaseSetup): Promise<ReleaseVerdict> => await releaseDesktopClaim(setup)

/** Tight pacing: every wait is a real duration, but a short one. */
const FAST = { waitMs: 500, pollMs: 25, attemptMs: 400, retryMs: 8, graceMs: 40 }

function inRoot(body: (root: string) => void | Promise<void>): Promise<void> {
  const root = mkdtempSync(join(tmpdir(), 'desktop-lock-'))
  return Promise.resolve()
    .then(() => body(root))
    .finally(() => rmSync(root, { recursive: true, force: true, maxRetries: 10, retryDelay: 20 }))
}

/** The real clock and pid of `realLockEnvironment`, without its real waiting; `over` replaces single members. */
const quickEnv = (over: Partial<LockEnvironment> = {}): LockEnvironment => ({ ...realLockEnvironment, sleep: () => Promise.resolve(), ...over })

const claimIn = (root: string): string => join(root, '.llm', DESKTOP_LOCK_SLOT, DESKTOP_LOCK_CLAIM)

function putText(root: string, text: string, writtenMinAgo = 0): void {
  mkdirSync(join(root, '.llm', DESKTOP_LOCK_SLOT), { recursive: true })
  writeFileSync(claimIn(root), text)
  if (writtenMinAgo !== 0) utimesSync(claimIn(root), new Date(Date.now() - writtenMinAgo * MIN), new Date(Date.now() - writtenMinAgo * MIN))
}

function putJson(root: string, claim: Record<string, unknown>): void {
  mkdirSync(join(root, '.llm', DESKTOP_LOCK_SLOT), { recursive: true })
  writeFileSync(claimIn(root), JSON.stringify(claim))
}

const archives = (root: string): string[] =>
  readdirSync(join(root, '.llm', DESKTOP_LOCK_SLOT)).filter(name => name.startsWith(`${DESKTOP_LOCK_CLAIM}.stale-`))

test('the slot is the documented one: the main checkout\'s .llm/desktop-lock with the claim in owner.txt', () => {
  assert.equal(DESKTOP_LOCK_SLOT, 'desktop-lock')
  assert.equal(DESKTOP_LOCK_CLAIM, 'owner.txt')
})

test('a fresh claim is refused untouched, whoever wrote it, and the give-up names its holder', async () => {
  await inRoot(async (root) => {
    const lines: string[] = []
    putText(root, 'wf_other step 2026-12-02T10:00:00Z\n')
    const before = readFileSync(claimIn(root), 'utf8')

    const result = await take({ ...FAST, waitMs: 200, root, holder: 'wf_mine step', environment: quickEnv(), log: (line) => lines.push(line) })

    assert.equal(result, 'busy')
    assert.equal(readFileSync(claimIn(root), 'utf8'), before)
    assert.equal(archives(root).length, 0)
    assert.ok(lines.some(line => line.includes('held by') && line.includes('wf_other step')), lines.join('\n'))
    assert.ok(lines.at(-1)?.includes('stayed held') === true && lines.at(-1)?.includes('wf_other step') === true, lines.join('\n'))
  })
})

test('a claim whose writing process is gone is still refused while its stamp is fresh: the acquire CLI always exits, so the stamp and the boot end a desktop claim, never the pid', async () => {
  await inRoot(async (root) => {
    const now = Date.now()
    putJson(root, { pid: 999_999_999, startedAt: now, at: now, token: 't', holder: 'wf_live session' })
    const lines: string[] = []

    // Even an environment that calls every pid dead must not turn this claim over: the module judges pid-less on purpose.
    const result = await take({ ...FAST, waitMs: 200, root, holder: 'wf_mine step', environment: quickEnv({ isAlive: () => false }), log: (line) => lines.push(line) })

    assert.equal(result, 'busy')
    assert.equal(archives(root).length, 0)
    assert.ok(lines.some(line => line.includes('held by') && line.includes('wf_live session')), lines.join('\n'))
    assert.equal(judged(claimIn(root)).verdict, 'fresh', 'judged with the real environment the claim is still fresh')
  })
})

test('the claim classification: a JSON claim dies with its stamp past the hold bound or a boot past the tolerance; a text claim dies with its mtime', async () => {
  await inRoot((root) => {
    const boot = Date.now() - 3 * 60 * MIN
    const clock = quickEnv({ bootTime: () => boot })
    const now = Date.now()

    putJson(root, { pid: process.pid, startedAt: now - 7 * 60 * MIN, at: now - 7 * 60 * MIN, token: 't', holder: 'wf_squatting session' })
    assert.equal(judged(claimIn(root), clock).verdict, 'dead', 'a stamp past the hold bound is stale even while the pid lives')

    putJson(root, { pid: process.pid, startedAt: now, at: now, token: 't', boot: boot - 10 * MIN, holder: 'wf_preboot session' })
    assert.equal(judged(claimIn(root), clock).verdict, 'dead', 'a claim written before the last boot is stale')

    putJson(root, { pid: process.pid, startedAt: now, at: now, token: 't', boot: boot - MIN, holder: 'wf_sameboot session' })
    assert.equal(judged(claimIn(root), clock).verdict, 'fresh', 'a boot within the tolerance is the same machine state')

    putText(root, 'wf_hb lane\n', 31)
    assert.equal(judged(claimIn(root), clock).verdict, 'dead', 'a text claim past the stale window is dead')
    putText(root, 'wf_hb lane\n', 20)
    assert.equal(judged(claimIn(root), clock).verdict, 'fresh', 'a text claim rewritten inside the window is fresh')
  })
})

test('a claim past the hold bound is taken over at once, named in the log, its text kept as evidence', async () => {
  await inRoot(async (root) => {
    const lines: string[] = []
    const now = Date.now()
    const claim = { pid: 999_999_999, startedAt: now - 7 * 60 * MIN, at: now - 7 * 60 * MIN, token: 'expired', holder: 'wf_crashed session' }
    putJson(root, claim)
    const before = readFileSync(claimIn(root), 'utf8')

    const lock = await take({ ...FAST, root, holder: 'wf_taker step', environment: quickEnv(), log: (line) => lines.push(line) })
    assert.notEqual(lock, 'busy', 'the expired claim goes at once')
    if (lock === 'busy') return

    const taken = JSON.parse(readFileSync(claimIn(root), 'utf8')) as { holder: string, token: string }
    assert.equal(taken.holder, 'wf_taker step')
    assert.notEqual(taken.token, 'expired')
    const kept = archives(root)
    assert.equal(kept.length, 1)
    assert.equal(readFileSync(join(root, '.llm', DESKTOP_LOCK_SLOT, String(kept[0])), 'utf8'), before, 'the displaced claim is kept as the evidence')
    assert.ok(lines.some(line => line.includes('taken over') && line.includes('wf_crashed session')), lines.join('\n'))
    assert.ok(typeof lock.token === 'string' && lock.token === taken.token, 'the acquire answer carries the token release needs')

    await lock.release()
    assert.ok(!existsSync(claimIn(root)))
    assert.equal(archives(root).length, 1, 'the evidence of the takeover outlives the release')
  })
})

test('a live text claim stays refused across heartbeats and is taken over only after the stale window of silence', async () => {
  await inRoot(async (root) => {
    const lines: string[] = []
    putText(root, 'wf_hb heartbeat\n', 20)
    const options = { ...FAST, root, holder: 'wf_waiter step', environment: quickEnv(), log: (line: string) => lines.push(line) }

    assert.equal(await take(options), 'busy', 'a claim rewritten 20 minutes ago is fresh')

    putText(root, 'wf_hb heartbeat\n', 40)
    const lock = await take(options)
    assert.notEqual(lock, 'busy', '40 minutes without a rewrite is the documented stale rule')
    if (lock === 'busy') return
    assert.equal(archives(root).length, 1)
    assert.equal(readFileSync(join(root, '.llm', DESKTOP_LOCK_SLOT, String(archives(root)[0])), 'utf8'), 'wf_hb heartbeat\n')
    await lock.release()
  })
})

test('two concurrent acquires on the free slot leave exactly one winner, named by the loser; the released slot serves the next acquirer', async () => {
  await inRoot(async (root) => {
    // The second contender starts 50 ms behind, so the winner's claim is written before the loser first judges: the loser must refuse a claim it can name, not an empty file.
    const raced = await Promise.all(
      (['wf_a land', 'wf_b land'] as const).map(async (holder, index) => {
        if (index === 1) await new Promise(resolveSleep => setTimeout(resolveSleep, 50))
        const lines: string[] = []
        const result = await take({ ...FAST, waitMs: 1500, root, holder, environment: quickEnv(), log: (line) => lines.push(line) })
        return { holder, result, lines }
      }),
    )

    const winners = raced.filter(entry => entry.result !== 'busy')
    const losers = raced.filter(entry => entry.result === 'busy')
    assert.equal(winners.length, 1, 'one claim file, one winner')
    assert.equal(losers.length, 1)
    const won = winners[0]
    assert.ok(won !== undefined)
    if (won === undefined) return
    const wonLock = won.result
    assert.notEqual(wonLock, 'busy')
    if (wonLock === 'busy') return
    const claim = JSON.parse(readFileSync(claimIn(root), 'utf8')) as { holder: string }
    assert.equal(claim.holder, won.holder)
    for (const loser of losers) assert.ok(loser.lines.some(line => line.includes('waiting') && line.includes(won.holder)), 'the loser refuses the winner by name')

    await wonLock.release()
    const again = await take({ ...FAST, waitMs: 800, root, holder: 'wf_c land', environment: quickEnv(), log: () => {} })
    assert.notEqual(again, 'busy', 'the released slot is free for the next acquirer')
    if (again !== 'busy') await again.release()
  })
})

test('release deletes only its own token\'s claim: a foreign token is refused by name, a text claim is not touched, a second release finds nothing', async () => {
  await inRoot(async (root) => {
    const lines: string[] = []
    const lock = await take({ ...FAST, root, holder: 'wf_releaser step', environment: quickEnv(), log: () => {} })
    assert.notEqual(lock, 'busy')
    if (lock === 'busy') return
    const token = lock.token
    assert.equal(typeof token, 'string', 'the acquire answer carries the token')
    if (typeof token !== 'string') return

    assert.equal(await release({ root, token: 'not-the-token', log: (line) => lines.push(line) }), 'refused')
    assert.ok(existsSync(claimIn(root)), 'a refused release leaves the claim alone')
    assert.ok(lines.at(-1)?.includes('wf_releaser step') === true, 'the refusal names the holder it found')

    assert.equal(await release({ root, token, log: () => {} }), 'released')
    assert.ok(!existsSync(claimIn(root)))
    assert.equal(await release({ root, token, log: () => {} }), 'absent')
  })

  await inRoot(async (root) => {
    putText(root, 'wf_manual lane\n')
    assert.equal(await release({ root, token: 'whatever', log: () => {} }), 'refused', 'a hand-written text claim is not this verb\'s to delete')
    assert.equal(readFileSync(claimIn(root), 'utf8'), 'wf_manual lane\n')
  })
})

test('an expired wait gives up at once: waitMs 0 is busy on the first judgment', async () => {
  await inRoot(async (root) => {
    putText(root, 'wf_other step\n')
    const started = Date.now()
    const result = await take({ ...FAST, waitMs: 0, root, holder: 'wf_mine step', environment: quickEnv(), log: () => {} })
    assert.equal(result, 'busy')
    assert.ok(Date.now() - started < 1_000, `gave up in ${String(Date.now() - started)}ms`)
  })
})

test('the wait is honored against the poll: a small --wait-ms gives up on time even when the poll is long', async () => {
  await inRoot(async (root) => {
    putText(root, 'wf_other step\n')
    const started = Date.now()
    const result = await take({ ...FAST, pollMs: 30_000, waitMs: 200, root, holder: 'wf_mine step', environment: quickEnv(), log: () => {} })
    assert.equal(result, 'busy', 'the fresh claim outlasts the short wait')
    assert.ok(Date.now() - started < 2_000, `gave up in ${String(Date.now() - started)}ms, not one poll later`)
  })
})
