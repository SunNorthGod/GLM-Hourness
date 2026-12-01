/**
 * The isolation sweeps' judgment and the run's verdict file
 * (scripts/probe/probe-isolation.mjs, scripts/probe/probe-verdict.mjs, the
 * zc-1202 hardening). The judgment pins the three writer branches of the
 * runner's two real-file assertions: a line this run's own session wrote
 * violates, a line another session wrote is the tolerated concurrency, and a
 * line no id attributes violates unattributed — the strict reading that
 * keeps the sweeps leak detectors on an orchestration machine, where the
 * lane driving the probe is itself a GLM session appending to the same
 * journals. The verdict file pins the write and the read-back: the run's
 * per-check verdicts, counts, exit code, run directory and checkout commit
 * survive the driving session, and a half document never reads as a verdict.
 * Everything here is pure or on temporary files; no probe runs, no journals
 * are touched.
 */
import assert from 'node:assert/strict'
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { completeLines, describeAppends, judgeAppends, judgeLine, writerIdsOf } from '../scripts/probe/probe-isolation.mjs'
import { readVerdict, VERDICT_FILE, writeVerdict } from '../scripts/probe/probe-verdict.mjs'

/** The shapes the plain-JavaScript modules answer with, as the spec sees them. */
type Judgment = { verdict: 'own' | 'foreign' | 'unattributed', id?: string }
type Appends = { rewritten: boolean, violations: { line: number, verdict: 'own' | 'unattributed', id?: string }[], foreign: number }
type Verdict = Record<string, unknown>
const judged = (line: string, own: ReadonlySet<string>): Judgment => judgeLine(line, own) as Judgment
const appended = (before: string[], after: string[], own: ReadonlySet<string>): Appends => judgeAppends(before, after, own) as Appends
const OWN = new Set(['session-own', 'agent-own'])

test('writerIdsOf names the writers a line carries: the usage sessionId and the record origin session and agent, and nothing else', () => {
  assert.deepEqual(writerIdsOf(JSON.stringify({ sessionId: 'session-own', by: { session: 'session-by', agent: 'agent-by', tool: 'lessons_merge', callId: 'call-1', commandId: 'cmd-1' } })), ['session-own', 'session-by', 'agent-by'], 'tool, callId and commandId name no writer')
  assert.deepEqual(writerIdsOf('[]'), [])
  assert.deepEqual(writerIdsOf('not json'), [])
})

test('a line one of the run\'s own sessions wrote violates, by usage sessionId or by record origin session and agent', () => {
  const usage = JSON.stringify({ at: 'x', sessionId: 'session-own', provider: 'glm-zcode', model: 'glm-5.3', usage: {} })
  assert.equal(judged(usage, OWN).verdict, 'own')
  assert.equal(judged(usage, OWN).id, 'session-own', 'the evidence names the session that leaked')
  const record = JSON.stringify({ v: 1, seq: 2, at: 'x', actor: 'llm', by: { session: 'session-own', agent: 'agent-own', tool: 'lessons_merge' }, op: 'new', id: 'L-1' })
  assert.equal(judged(record, OWN).verdict, 'own')
  const worker = JSON.stringify({ v: 1, seq: 3, at: 'x', actor: 'llm', by: { agent: 'agent-own', tool: 'memory_store' }, op: 'store', id: 'm-1' })
  assert.equal(judged(worker, OWN).verdict, 'own', 'a dispatched child signs by.agent when by.session is absent')
})

test('a line another writer wrote does not violate: any named id outside the run is the concurrency the check tolerates', () => {
  const usage = JSON.stringify({ at: 'x', sessionId: 'session-desktop', provider: 'glm-zcode', model: 'glm-5.3', usage: {} })
  assert.equal(judged(usage, OWN).verdict, 'foreign')
  assert.equal(judged(usage, OWN).id, 'session-desktop')
  const record = JSON.stringify({ v: 1, seq: 4, at: 'x', actor: 'llm', by: { session: 'session-foreign', tool: 'lessons_merge' }, op: 'new', id: 'L-2' })
  assert.equal(judged(record, OWN).verdict, 'foreign')
  assert.equal(judged(usage, new Set(['session-desktop'])).verdict, 'own', 'the same line is a leak once its session is one of this run\'s')
})

test('a line no id attributes violates unattributed: an unsigned writer is a leak or an unknown one, and the strict reading holds', () => {
  assert.equal(judged(JSON.stringify({ at: 'x', provider: 'glm-zcode', usage: {} }), OWN).verdict, 'unattributed', 'a usage record without sessionId')
  assert.equal(judged(JSON.stringify({ v: 1, seq: 5, at: 'x', actor: 'harness', op: 'learn-notified', id: '*' }), OWN).verdict, 'unattributed', 'a harness record without by')
  assert.equal(judged(JSON.stringify({ v: 1, seq: 6, at: 'x', actor: 'llm', by: { tool: 'lessons-cli' }, op: 'new', id: 'L-3' }), OWN).verdict, 'unattributed', 'a tool-only origin names no session')
  assert.equal(judged('not json', OWN).verdict, 'unattributed')
  assert.equal(judged('[1,2]', OWN).verdict, 'unattributed')
  assert.equal(judged('null', OWN).verdict, 'unattributed')
})

test('judgeAppends judges every appended line and keeps the line numbers; clean and foreign-only appends pass', () => {
  const before = ['line-1', 'line-2']
  const clean = appended(before, ['line-1', 'line-2'], OWN)
  assert.deepEqual({ rewritten: clean.rewritten, violations: clean.violations, foreign: clean.foreign }, { rewritten: false, violations: [], foreign: 0 })

  const mixed = appended(before, ['line-1', 'line-2',
    JSON.stringify({ sessionId: 'session-desktop' }),
    JSON.stringify({ sessionId: 'session-own' }),
    'unsigned line',
  ], OWN)
  assert.equal(mixed.rewritten, false)
  assert.equal(mixed.foreign, 1)
  assert.deepEqual(mixed.violations.map(entry => [entry.line, entry.verdict]), [[4, 'own'], [5, 'unattributed']], 'the violations carry 1-based line numbers in file order')

  const foreignOnly = appended(before, [...before, JSON.stringify({ by: { session: 'session-foreign', agent: 'agent-foreign' } })], OWN)
  assert.deepEqual({ rewritten: foreignOnly.rewritten, violations: foreignOnly.violations, foreign: foreignOnly.foreign }, { rewritten: false, violations: [], foreign: 1 })
})

test('a journal whose started lines changed, shrank, or was absent before judges rewritten; an empty before attributes every line', () => {
  const before = ['line-1', 'line-2']
  assert.equal(appended(before, ['line-1 changed', 'line-2', JSON.stringify({ sessionId: 'x' })], OWN).rewritten, true, 'a changed line breaks the alignment')
  assert.equal(appended(before, ['line-1'], OWN).rewritten, true, 'a lost line breaks the alignment')
  assert.equal(appended(before, [], OWN).rewritten, true, 'an emptied journal breaks the alignment')

  const fromAbsent = appended([], ['one', JSON.stringify({ sessionId: 'session-own' })], OWN)
  assert.equal(fromAbsent.rewritten, false)
  assert.deepEqual(fromAbsent.violations.map(entry => [entry.line, entry.verdict]), [[1, 'unattributed'], [2, 'own']], 'a journal created mid-run is judged whole')

  const fromAbsentForeign = appended([], [JSON.stringify({ sessionId: 'session-desktop' })], OWN)
  assert.deepEqual({ rewritten: fromAbsentForeign.rewritten, violations: fromAbsentForeign.violations, foreign: fromAbsentForeign.foreign }, { rewritten: false, violations: [], foreign: 1 })
})

test('completeLines drops a tail without a newline (a write in flight) and keeps every complete line', () => {
  assert.deepEqual(completeLines('a\nb\n'), ['a', 'b'])
  assert.deepEqual(completeLines('a\nb'), ['a'], 'the incomplete tail is ignored')
  assert.deepEqual(completeLines('a'), [])
  assert.deepEqual(completeLines(''), [])
})

test('describeAppends names the unattributed and own lines with their numbers, counts the foreign ones, and caps the list', () => {
  assert.equal(describeAppends({ rewritten: true, violations: [], foreign: 0 }), 'rewritten or truncated mid-run, no line alignment')
  assert.equal(describeAppends({ rewritten: false, violations: [], foreign: 2 }), '2 append(s) by other sessions, none of this run')
  const verdict: Appends = {
    rewritten: false,
    foreign: 1,
    violations: [
      { line: 3, verdict: 'own', id: 'session-own' },
      { line: 4, verdict: 'unattributed' },
    ],
  }
  assert.equal(describeAppends(verdict), '1 append(s) by other sessions, none of this run; violations: line 3 own (session-own), line 4 unattributed')
  const many: Appends = {
    rewritten: false,
    foreign: 0,
    violations: Array.from({ length: 7 }, (_, index) => ({ line: index + 1, verdict: 'unattributed' as const })),
  }
  const described = describeAppends(many)
  assert.ok(described.includes('(+2 more)'), `the cap names the rest as a count: ${described}`)
  assert.equal(described.split('line ').length - 1, 5, 'at most five lines are named')
})

test('writeVerdict writes verdict.json into the run directory with the document as given', () => {
  const root = mkdtempSync(join(tmpdir(), 'probe-verdict-spec-'))
  try {
    const verdict: Verdict = {
      v: 1,
      at: '2026-12-02T00:00:00.000Z',
      runDir: root,
      commit: '2d2aae41abcdef',
      exitCode: 0,
      passed: 635,
      failed: 0,
      skipped: 0,
      total: 635,
      checks: [{ label: 'data: usage lands only in the user-level directory', verdict: 'PASS', detail: 'real: 0 append(s) by other sessions' }],
    }
    const file = writeVerdict(root, verdict)
    assert.equal(file, join(root, VERDICT_FILE))
    assert.deepEqual(JSON.parse(readFileSync(file, 'utf8')), verdict, 'the file holds the document word for word')
    assert.ok(readFileSync(file, 'utf8').endsWith('\n'), 'the file ends with a newline')
    assert.deepEqual(readdirSync(root), [VERDICT_FILE], 'the rename leaves no temporary write file behind')
  }
  finally {
    rmSync(root, { recursive: true, force: true, maxRetries: 10, retryDelay: 20 })
  }
})

test('readVerdict reads a written verdict back to the same document and refuses a half document', () => {
  const root = mkdtempSync(join(tmpdir(), 'probe-verdict-spec-'))
  try {
    const verdict: Verdict = {
      v: 1,
      at: '2026-12-02T00:00:00.000Z',
      runDir: root,
      commit: 'unknown (exit 1)',
      exitCode: 1,
      passed: 630,
      failed: 5,
      skipped: 12,
      total: 647,
      checks: [
        { label: 'one', verdict: 'FAIL', detail: 'why' },
        { label: 'two', verdict: 'SKIP', detail: 'scenario not selected: glm' },
        { label: 'three', verdict: 'PASS' },
      ],
    }
    const file = writeVerdict(root, verdict)
    assert.deepEqual(readVerdict(file), verdict)

    const half = join(root, 'half.json')
    writeFileSync(half, '{"v":1,"checks":[{"label":"cut"')
    assert.throws(() => readVerdict(half), /no verdict/, 'a document cut mid-write does not read as a verdict')
    const wrong = join(root, 'wrong.json')
    writeFileSync(wrong, '{"v":2,"checks":[]}')
    assert.throws(() => readVerdict(wrong), /not a verdict document/, 'a document of another version does not read as a verdict')
  }
  finally {
    rmSync(root, { recursive: true, force: true, maxRetries: 10, retryDelay: 20 })
  }
})
