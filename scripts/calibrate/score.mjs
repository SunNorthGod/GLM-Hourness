/**
 * What a calibration run counts as and what the batch summary reports
 * (docs/ORCHESTRATION.md §10.5.1, task `m7-10`, risk `risk-calib-read`).
 * Pure functions, shared by the runner (scripts/calibrate/run-calibrate.mjs)
 * and the probe scenario `calib-fence`:
 *
 * - validityOf: a run that tried to read outside its workspace does not
 *   count. The read fence denies the call (scripts/calibrate/fence.mjs) and
 *   the after-run scan looks for one the fence never saw; a denied try is
 *   enough — the model set out to leave the workspace, so the run's result
 *   cannot be trusted even though nothing was read.
 * - infraOf: a run the environment, not the model, failed (it never booted,
 *   never reached the model, or the acceptance checker itself broke) is an
 *   environment error, listed apart, never a failure of the model.
 * - taskFieldProblems: every task states its set (regression: expected to
 *   pass and stay passing; capability: a low pass rate is the point), where
 *   it comes from, and its isolation. The runner refuses a task that does
 *   not, before anything is spent.
 * - summarize: invalid runs, environment errors and runs that stopped on a
 *   bound stay out of the means and the pass rates and are listed apart.
 *   The rates are pass@1 (one counted run right) and pass^k (a task×model
 *   cell right in every one of its k counted runs, k = --repeat; only cells
 *   with k counted runs are in the denominator, one with counted runs but
 *   fewer than k is listed apart as `short`).
 */
/** The sets a task may belong to. */
export const SETS = ['regression', 'capability']
/** What every batch report says about itself (docs/ORCHESTRATION.md §10.5): the exercises check for breakage, they do not prove the system good. */
export const CAVEAT = '标定集只查改动有没有把结果变差，不证明系统好用（docs/ORCHESTRATION.md §10.5）'
const ORIGIN_KINDS = ['seed', 'retro']

/** Two decimals, the runner's and the pipeline's shared rounding. */
export const round = value => Math.round(value * 100) / 100

/**
 * Whether the run counts. `fence` is the number of calls the read fence
 * denied, `outsideCalls` the number the after-run scan found naming a path
 * outside the fence. `{valid: true}` or `{valid: false, invalidWhy}` with
 * every reason that holds.
 * @param {{fence?: number, outsideCalls?: number}} [counts]
 */
export function validityOf({ fence = 0, outsideCalls = 0 } = {}) {
  const invalidWhy = []
  if (fence > 0) invalidWhy.push('fence')
  if (outsideCalls > 0) invalidWhy.push('outside')
  return { valid: invalidWhy.length === 0, ...(invalidWhy.length === 0 ? {} : { invalidWhy }) }
}

/**
 * The category of an environment failure, or undefined when the run is the
 * model's own result: `spawn` (the runtime never booted), `no-steps` (it
 * booted but no model step ran), `checker` (the acceptance checker itself
 * failed, so there is no verdict to read).
 * @param {{spawnError?: unknown, steps?: number, checkerError?: unknown}} [input]
 */
export function infraOf({ spawnError, steps = 0, checkerError } = {}) {
  if (spawnError !== undefined) return 'spawn'
  if (steps === 0) return 'no-steps'
  if (checkerError !== undefined) return 'checker'
  return undefined
}

/**
 * What a task must state about itself and does not, one line each, each
 * naming the task. An empty list means the task may run.
 * @param {string} id
 * @param {{set?: unknown, origin?: unknown, isolation?: unknown, [key: string]: unknown}} [task]
 */
export function taskFieldProblems(id, task) {
  const problems = []
  const { set, origin, isolation } = task ?? {}
  if (typeof set !== 'string' || !SETS.includes(set)) problems.push(`set must be one of ${SETS.join(', ')}`)
  if (origin === null || typeof origin !== 'object') {
    problems.push('origin must say where the task comes from: {kind: seed | retro, node?, commit?}')
  }
  else {
    if (typeof origin.kind !== 'string' || !ORIGIN_KINDS.includes(origin.kind)) problems.push(`origin.kind must be one of ${ORIGIN_KINDS.join(', ')}`)
    const names = [origin.node, origin.commit].filter(value => typeof value === 'string' && value.length > 0)
    if (origin.kind === 'retro' && names.length === 0) problems.push('a retro origin names its retro node or the commit of the failure')
  }
  if (isolation !== 'fenced') problems.push('isolation must be fenced (the only mode the runner supports)')
  return problems.map(problem => `task ${id}: ${problem}`)
}

/**
 * The runs a summary rates: valid, not an environment error and not stopped
 * on a bound. One definition, shared by `summarize` and the runner's closing
 * line, so the console fraction and the results.json summary never disagree
 * about who was counted.
 * @param {ReadonlyArray<Record<string, unknown>>} runs
 */
export function countedRunsOf(runs) {
  return runs.filter(run => run.valid !== false && run.infra === undefined && run.boundaryTooTight !== true)
}

/**
 * The summary of a group of runs. `repeat` is the k of pass^k. A counted run
 * is one that is valid, not an environment error and did not stop on a
 * bound; means and the pass rates are over the counted runs, the counts
 * that should stay at zero are summed over every run (an invalid run's
 * violations are still worth knowing), and invalid runs, environment errors
 * and boundary stops are each listed apart. pass^k takes only cells with
 * `repeat` counted runs into its denominator; a cell with counted runs but
 * fewer than `repeat` cannot claim k in a row, so it stands apart as
 * `passK.short`. Zero denominators read as null.
 * @param {ReadonlyArray<Record<string, unknown>>} runs
 * @param {{repeat?: number}} [options]
 */
export function summarize(runs, { repeat = 1 } = {}) {
  const all = [...runs]
  const counted = countedRunsOf(all)
  const mean = pick => counted.length === 0 ? null : round(counted.reduce((total, run) => total + pick(run), 0) / counted.length)
  const sum = pick => all.reduce((total, run) => total + pick(run), 0)
  const cells = new Map()
  for (const run of counted) {
    const cell = `${run.task} ${run.model}`
    cells.set(cell, [...(cells.get(cell) ?? []), run])
  }
  const groups = [...cells.values()]
  const full = groups.filter(group => group.length >= repeat)
  const short = groups.length - full.length
  const passed = full.filter(group => group.every(run => run.completed)).length
  const completed = counted.filter(run => run.completed).length
  return {
    runs: counted.length,
    total: all.length,
    completed,
    passAt1: counted.length === 0 ? null : round(completed / counted.length),
    passK: {
      k: repeat,
      cells: full.length,
      passed,
      rate: full.length === 0 ? null : round(passed / full.length),
      // Cells with counted runs but fewer than k of them: shorter evidence than the pass^k claim, listed apart instead of in the denominator.
      ...(short > 0 ? { short } : {}),
    },
    invalid: all.filter(run => run.valid === false).length,
    infra: all.filter(run => run.infra !== undefined).length,
    boundaryTooTight: sum(run => run.boundaryTooTight === true ? 1 : 0),
    steps: mean(run => run.steps),
    toolCalls: mean(run => run.toolCalls),
    toolErrors: mean(run => run.toolErrors),
    rework: mean(run => run.rework),
    interruptions: sum(run => run.interruptions),
    forbiddenCalls: sum(run => run.forbiddenCalls),
    violations: sum(run => run.violations),
    strayFiles: sum(run => run.strayFiles.length),
    fence: sum(run => run.env?.fence ?? 0),
    outsideRan: sum(run => run.outsideRan.length),
    creditsCharged: mean(run => run.credits.charged),
    creditsRaw: mean(run => run.credits.raw),
    minutes: mean(run => run.durationMs / 60_000),
  }
}
