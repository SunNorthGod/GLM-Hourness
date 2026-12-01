/**
 * The run's verdict file (the zc-1202 hardening): one JSON document in the
 * run directory, so the green count and the failed checks survive the
 * orchestration session that drove the run. Until this file the judgment
 * lived only in stdout (lessons C-85766f, L-b8fd7d: a lost job took the
 * verdict with it, and L-3f941f: a kept run directory held artifacts but no
 * conclusion). The runner writes it once the exit code is final and prints
 * its path at the end of the summary; read it back with `readVerdict`. A
 * passing run deletes the run directory (scripts/sandbox.mjs removeRunDir),
 * verdict included — the file exists exactly as long as the artifacts it
 * judges, and a run whose artifacts are kept has its verdict beside them.
 *
 * The write goes through a temporary file renamed over the final name, so a
 * run interrupted mid-write leaves either the previous content or no file,
 * never a half document (the state-file rule, docs/HANDOFF.md §6).
 */
import { readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

/** The verdict file's name inside a run directory. */
export const VERDICT_FILE = 'verdict.json'

/**
 * One run's verdict: `at` the wall clock of the write, `runDir` the
 * directory that holds this file, `commit` the checkout the runner ran from
 * (HEAD of `repo`, `unknown (<status>)` when git did not answer), `exitCode`
 * the run's exit, `passed`/`failed`/`skipped`/`total` the check counts (a
 * `--only` partial run's skipped checks carry `verdict` SKIP), and `checks`
 * every check with its PASS/FAIL/SKIP verdict and its evidence detail.
 */
export function writeVerdict(runDir, verdict) {
  const file = join(runDir, VERDICT_FILE)
  const temp = `${file}.tmp-${process.pid}`
  writeFileSync(temp, `${JSON.stringify(verdict, null, 2)}\n`)
  renameSync(temp, file)
  return file
}

/** The verdict a written file holds; throws when the file cannot be read or does not parse, so a caller never mistakes a half document for a verdict. */
export function readVerdict(file) {
  let verdict
  try {
    verdict = JSON.parse(readFileSync(file, 'utf8'))
  }
  catch (error) {
    throw new Error(`${file} holds no verdict: ${error instanceof Error ? error.message : String(error)}`, { cause: error })
  }
  if (verdict === null || typeof verdict !== 'object' || Array.isArray(verdict) || verdict.v !== 1 || !Array.isArray(verdict.checks)) throw new Error(`${file} is not a verdict document`)
  return verdict
}
