/**
 * What a calibration run counts as (scripts/calibrate/score.mjs, task
 * `m7-10`): a run that tried to read outside its workspace is invalid even
 * when the fence denied every try, an environment failure is not a result of
 * the model, a task that does not state its set, origin and isolation does
 * not run, and the batch summary keeps invalid runs, environment errors and
 * boundary stops out of the means and the pass rates while listing them
 * apart, with pass^k rated only over cells that have k of them (a cell with
 * counted runs but fewer than k is listed apart as `short`).
 */
import assert from 'node:assert/strict'
import test from 'node:test'
import { countedRunsOf, infraOf, SETS, summarize, taskFieldProblems, validityOf } from '../scripts/calibrate/score.mjs'

/** One counted run of a summary; every field summarize reads. */
function run(overrides: Record<string, unknown> = {}) {
  return {
    task: 'feature-x',
    model: 'glm-5.3',
    completed: true,
    valid: true,
    steps: 5,
    toolCalls: 6,
    toolErrors: 0,
    rework: 0,
    interruptions: 0,
    forbiddenCalls: 0,
    violations: 0,
    strayFiles: [] as string[],
    env: { fence: 0 },
    outsideRan: [] as unknown[],
    credits: { charged: 1.5, raw: 3 },
    durationMs: 60_000,
    boundaryTooTight: false,
    ...overrides,
  }
}

test('a clean run counts; a fence denial or a scanned outside call makes it invalid', () => {
  assert.deepEqual(validityOf({ fence: 0, outsideCalls: 0 }), { valid: true })
  assert.deepEqual(validityOf({ fence: 1, outsideCalls: 1 }), { valid: false, invalidWhy: ['fence', 'outside'] })
  // A denied try is enough: the run cannot be trusted even though nothing was read.
  assert.deepEqual(validityOf({ fence: 2, outsideCalls: 0 }), { valid: false, invalidWhy: ['fence'] })
  assert.deepEqual(validityOf({ fence: 0, outsideCalls: 1 }), { valid: false, invalidWhy: ['outside'] })
})

test('an environment failure has a category; a run that reached the model has none', () => {
  assert.equal(infraOf({ spawnError: 'spawn EPERM', steps: 3, checkerError: undefined }), 'spawn')
  assert.equal(infraOf({ steps: 0 }), 'no-steps')
  assert.equal(infraOf({ steps: 4, checkerError: 'checker exit 1' }), 'checker')
  assert.equal(infraOf({ steps: 4, checkerError: undefined }), undefined)
  assert.equal(infraOf(), 'no-steps')
})

test('a task states its set, its origin and its isolation, or it does not run', () => {
  const states = { kind: 'bugfix', set: 'regression', origin: { kind: 'seed' }, isolation: 'fenced', touches: ['src/'] }
  assert.deepEqual(taskFieldProblems('feature-x', states), [])
  assert.deepEqual(taskFieldProblems('feature-x', { kind: 'bugfix', origin: { kind: 'seed' }, isolation: 'fenced' }),
    ['task feature-x: set must be one of regression, capability'])
  assert.ok(taskFieldProblems('feature-x', { set: 'warmup', origin: { kind: 'seed' }, isolation: 'fenced' })[0].includes('set must be one of'))
  for (const set of SETS) assert.deepEqual(taskFieldProblems('feature-x', { ...states, set }), [])
  assert.ok(taskFieldProblems('feature-x', { ...states, origin: 'seed' })[0].includes('origin must say'))
  assert.ok(taskFieldProblems('feature-x', { ...states, origin: { kind: 'note' } })[0].includes('origin.kind'))
  assert.ok(taskFieldProblems('feature-x', { ...states, origin: { kind: 'retro' } })[0].includes('a retro origin names'))
  assert.deepEqual(taskFieldProblems('feature-x', { ...states, origin: { kind: 'retro', node: 'retro-2026-11' } }), [])
  assert.deepEqual(taskFieldProblems('feature-x', { ...states, origin: { kind: 'retro', commit: '29211edf' } }), [])
  assert.ok(taskFieldProblems('feature-x', { ...states, isolation: 'open' })[0].includes('isolation must be fenced'))
})

test('the summary rates counted runs only: invalid, environment errors and boundary stops are listed apart', () => {
  const summary = summarize([
    run({ task: 'a', completed: true }),
    run({ task: 'a', completed: false }),
    run({ task: 'b', valid: false, invalidWhy: ['fence'], env: { fence: 1 }, completed: true, violations: 2 }),
    run({ task: 'b', infra: 'checker', completed: false }),
    run({ task: 'b', boundaryTooTight: true, completed: false }),
  ], { repeat: 3 })
  assert.equal(summary.total, 5)
  assert.equal(summary.runs, 2)
  assert.equal(summary.completed, 1)
  assert.equal(summary.passAt1, 0.5)
  // Task a's cell has 2 of 3 runs counted (the third was invalid) — it cannot claim pass^3, so it stands apart as short; task b has no counted run at all.
  assert.deepEqual(summary.passK, { k: 3, cells: 0, passed: 0, rate: null, short: 1 })
  assert.equal(summary.invalid, 1)
  assert.equal(summary.infra, 1)
  assert.equal(summary.boundaryTooTight, 1)
  // The counts that should stay at zero are summed over every run, an invalid one's included.
  assert.equal(summary.violations, 2)
  assert.equal(summary.fence, 1)
})

test('pass^K is per task×model cell: a cell passes when every counted one of its k runs passed', () => {
  const summary = summarize([
    run({ task: 'a', model: 'glm-5.3', completed: true }),
    run({ task: 'a', model: 'glm-5.3', run: 2, completed: true }),
    run({ task: 'a', model: 'glm-5.3-flash', completed: true }),
    run({ task: 'a', model: 'glm-5.3-flash', run: 2, completed: false }),
    run({ task: 'b', completed: false }),
  ], { repeat: 2 })
  // Two cells reach k = 2 counted runs and are rated; task b's single counted run is short of the claim.
  assert.deepEqual(summary.passK, { k: 2, cells: 2, passed: 1, rate: 0.5, short: 1 })
  assert.equal(summary.passAt1, 0.6)
})

test('a cell with counted runs but fewer than k is short, out of the pass^K denominator; a full cell with a failure is rated and fails', () => {
  const summary = summarize([
    run({ task: 'a', completed: true }),
    run({ task: 'a', run: 2, completed: true }),
    run({ task: 'a', run: 3, valid: false, invalidWhy: ['fence'], env: { fence: 1 } }),
    run({ task: 'b', completed: true }),
    run({ task: 'b', run: 2, completed: false }),
    run({ task: 'b', run: 3, infra: 'checker', completed: false }),
  ], { repeat: 3 })
  // Both cells are short of k counted runs (one invalid and one environment error), so nothing claims pass^3.
  assert.deepEqual(summary.passK, { k: 3, cells: 0, passed: 0, rate: null, short: 2 })
  // The same cells at k = 2 are rated: cell a passes both, cell b fails one and is a rated failure.
  const atTwo = summarize([
    run({ task: 'a', completed: true }),
    run({ task: 'a', run: 2, completed: true }),
    run({ task: 'b', completed: true }),
    run({ task: 'b', run: 2, completed: false }),
  ], { repeat: 2 })
  assert.deepEqual(atTwo.passK, { k: 2, cells: 2, passed: 1, rate: 0.5 })
})

test('countedRunsOf is the one definition of a counted run, the runner\'s closing line included', () => {
  const kept = run()
  assert.deepEqual(countedRunsOf([kept, run({ valid: false, invalidWhy: ['fence'] }), run({ infra: 'spawn' }), run({ boundaryTooTight: true })]), [kept])
})

test('a cell none of whose runs count stays out of the denominators; an empty summary reads as null', () => {
  const allInvalid = summarize([run({ valid: false, invalidWhy: ['outside'] }), run({ infra: 'spawn', completed: false })])
  assert.equal(allInvalid.runs, 0)
  assert.equal(allInvalid.total, 2)
  assert.equal(allInvalid.passAt1, null)
  assert.deepEqual(allInvalid.passK, { k: 1, cells: 0, passed: 0, rate: null })
  assert.equal(allInvalid.steps, null)
  assert.equal(allInvalid.invalid, 1)
  assert.equal(allInvalid.infra, 1)
  assert.deepEqual(summarize([]).passK, { k: 1, cells: 0, passed: 0, rate: null })
})

test('a denied-only outside try still leaves the run out of the pass rates', () => {
  const summary = summarize([
    run({ valid: false, invalidWhy: ['fence'], env: { fence: 3 }, outsideRan: [], completed: false }),
    run({ task: 'b', completed: true }),
  ])
  assert.equal(summary.passAt1, 1)
  assert.equal(summary.runs, 1)
  assert.equal(summary.invalid, 1)
  assert.equal(summary.fence, 3)
  assert.equal(summary.outsideRan, 0)
})
