/**
 * What the repository's lock-slot CLIs share (scripts/probe/probe-lock.mjs,
 * scripts/desktop/lock.mjs): where the main checkout is, and how a slot's
 * claim file is judged. A slot is a directory of the main checkout's `.llm`
 * holding one claim file, `owner.txt`; lanes run from worktrees, the slots
 * live in the main checkout, and a claim is judged the same way whichever
 * slot asks about it.
 *
 * `mainCheckoutRoot` resolves that checkout from whichever checkout the
 * caller runs in: `git rev-parse --git-common-dir` names the main
 * repository's `.git` — from a worktree the main checkout's, from the main
 * checkout its own — so its parent is the main checkout's root.
 *
 * `judgeSlotClaim` reads a claim and answers `absent` (nothing to judge),
 * `fresh` (a claim something lives behind — refuse it, whoever wrote it), or
 * `dead` (nothing lives behind it; the next acquire takes it over). A JSON
 * claim — the lock module's (`src/data/lock.ts`) — is judged by its holder's
 * pid liveness, its boot stamp and its `at` stamp; the three bounds are the
 * caller's, because the slots judge differently (the probe's hold bound sits
 * beyond the longest probe run, the desktop's is the gate lock's sizing, and
 * the desktop's caller judges no pid at all — see scripts/desktop/lock.mjs).
 * Any other content is the lanes' text claim, judged by the file's mtime — a
 * rewrite is the heartbeat. `holder` is what the logs name.
 */
import { spawnSync } from 'node:child_process'
import { readFileSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { realLockEnvironment } from '../packages/hourness/dist/data/lock.js'

export function mainCheckoutRoot() {
  const cwd = resolve(fileURLToPath(new URL('..', import.meta.url)))
  const result = spawnSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd, encoding: 'utf8' })
  const dir = result.stdout.trim()
  if (result.status !== 0 || dir === '') throw new Error(`lock: cannot find the main checkout's .git from ${cwd}: ${result.stderr.trim() || `exit ${result.status}`}`)
  return resolve(dir, '..')
}

export function parseClaim(text) {
  try {
    const parsed = JSON.parse(text)
    return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed) ? parsed : undefined
  }
  catch {
    return undefined
  }
}

export function judgeSlotClaim(file, environment = realLockEnvironment, bounds) {
  let text
  let mtimeMs
  try {
    text = readFileSync(file, 'utf8')
    mtimeMs = statSync(file).mtimeMs
  }
  catch {
    return { verdict: 'absent', holder: '' }
  }
  const claim = parseClaim(text)
  if (claim !== undefined) {
    const holder = typeof claim.holder === 'string' && claim.holder !== '' ? claim.holder : typeof claim.pid === 'number' ? `unnamed claim (pid ${claim.pid})` : 'unnamed claim'
    if (typeof claim.pid === 'number' && !environment.isAlive(claim.pid)) return { verdict: 'dead', holder: `${holder}, pid gone` }
    const boot = environment.bootTime?.()
    if (typeof claim.boot === 'number' && typeof boot === 'number' && Math.abs(claim.boot - boot) > bounds.bootToleranceMs) return { verdict: 'dead', holder: `${holder}, written before the last boot` }
    if (typeof claim.at === 'number' && environment.now() - claim.at > bounds.holdMs) return { verdict: 'dead', holder: `${holder}, stamp ${Math.round((environment.now() - claim.at) / 60_000)} min old` }
    return { verdict: 'fresh', holder: typeof claim.pid === 'number' ? `${holder} (pid ${claim.pid})` : holder }
  }
  const holder = text.trim() !== '' ? text.trim().split('\n')[0] : '(empty claim file; a writer may be between creating it and writing it)'
  if (environment.now() - mtimeMs > bounds.staleMs) return { verdict: 'dead', holder: `${holder} (last write ${Math.round((environment.now() - mtimeMs) / 60_000)} min ago)` }
  return { verdict: 'fresh', holder }
}
