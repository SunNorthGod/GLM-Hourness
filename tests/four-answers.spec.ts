/**
 * The four-answers morning report’s L2 (M7 design 0.6 §3.10, m7-6): the
 * sections in the design’s order, every number harness-computed from the
 * graph and the execute journals, the hub’s rows relayed word for word (the
 * same-source rule of status hub design 0.3 §12 — the report input has no
 * violation or usage journal to re-derive them from), the same input
 * rendering the same text, and the plain-words check clean.
 */
import assert from 'node:assert/strict'
import test from 'node:test'
import { fourAnswers, userGapCounts, type FourAnswersInput } from '../src/report/four-answers.ts'
import { NO_PRICING_LINE, usagePanelLines, usagePanelOf } from '../src/report/panel.ts'
import { morningReport, type AskSummary } from '../src/report/morning-report.ts'
import { plainWordsIn } from '../src/graph/plain-question.ts'
import { creditPricing } from '../src/glm-llm/credits.ts'
import type { UsageRecord } from '../src/memory/audit.ts'
import type { AdvanceRecord } from '../src/execute/advance.ts'
import type { DriveLine } from '../src/execute/drive-log.ts'
import type { VerifiedCheck } from '../src/execute/check.ts'
import type { WalkLimitLine, WalkLine } from '../src/execute/walk.ts'
import type { GraphNode, HistoryEntry } from '../src/graph/schema.ts'
import { at, graphOf, node } from './execute-helpers.ts'
import type { EffectCheck } from '../src/memory/effect.ts'
import { decide, hubEntry, reportInput, section } from './report-helpers.ts'

/** The report input over one graph, with the parts a test changes. */
function input(graph: ReturnType<typeof graphOf> | { readonly unreadable: string }, extra?: Partial<FourAnswersInput>): FourAnswersInput {
  const base = reportInput(graph)
  return extra === undefined ? base : { ...base, ...extra }
}

/** One check record with its result file, the parts a test changes. */
function check(task: string, atN: number, passed: boolean, commands: readonly { line: string, exit: number }[] = []): VerifiedCheck {
  return {
    kind: 'commands',
    commit: 'a'.repeat(40),
    tree: 'b'.repeat(40),
    normDigest: 'c'.repeat(64),
    ran: [0],
    passed,
    tasks: [task],
    at: at(atN),
    result: `checks/${'a'.repeat(40)}/t1/result.json`,
    resultDigest: 'd'.repeat(64),
    detail: {
      kind: 'commands',
      commit: 'a'.repeat(40),
      tree: 'b'.repeat(40),
      normDigest: 'c'.repeat(64),
      base: 'main',
      mergeBase: null,
      ran: [0],
      commands: commands.map((command, index) => ({ index, line: command.line, exit: command.exit, ms: 10, log: `logs/${index}.log` })),
      passed,
      tasks: [task],
      at: at(atN),
    },
  }
}

// ---- the user-graph goal the flow lines (§5.6) run on ----

/** A walk history entry on a step, the way the harness writes it. */
const walkEntry = (atN: number, ok: boolean): HistoryEntry =>
  ({ at: at(atN), actor: 'harness', op: 'walk', reason: 'j1 流程「记一笔」走一遍', evidence: [{ kind: 'walk', ref: 'command:npm test', exit: ok ? 0 : 1, note: `@aaaaaaa sha256:- ${ok ? '通过' : '没过'}` }] })

/** What a test changes on the shared fixture: the gate, the steps' edges and walks, and the nodes after them. */
interface UgFixture {
  /** The merge gate with its walk line: in when the flow's 走法 must parse against it. */
  readonly gate?: boolean
  /** The second step's own edges (the dropped next edge of the journal test). */
  readonly step2Edges?: GraphNode['edges']
  /** History on the steps: the walk entries. */
  readonly step1History?: readonly HistoryEntry[]
  readonly step2History?: readonly HistoryEntry[]
  /** The tasks and other nodes after the steps, in order. */
  readonly more?: readonly GraphNode[]
}

/** The user-graph fixture the §5.6 tests share: the goal, its role, the flow with its entry, and the two steps. */
function ugGraph(fixture: UgFixture = {}): ReturnType<typeof graphOf> {
  const nodes: GraphNode[] = [
    node({ id: 'goal-1', type: 'goal', title: '记账小工具', status: 'doing' }, 0, 'human'),
    node({ id: 'role-1', type: 'role', title: '记账的人', parent: 'goal-1' }, 1, 'human'),
    node({ id: 'flow-1', type: 'flow', title: '记一笔', parent: 'role-1', body: '走法：命令 · 预计 30 秒', edges: [{ type: 'next', to: 'step-1' }] }, 2, 'human'),
    node({ id: 'step-1', type: 'step', title: '输入一笔花销', parent: 'flow-1', acceptance: ['看到记好了'], edges: [{ type: 'next', to: 'step-2' }] }, 3, 'human', fixture.step1History ?? []),
    node({ id: 'step-2', type: 'step', title: '看到这一笔', parent: 'flow-1', acceptance: ['列表里多了一行'], ...(fixture.step2Edges === undefined ? {} : { edges: fixture.step2Edges }) }, 4, 'human', fixture.step2History ?? []),
  ]
  if (fixture.gate === true) nodes.push(node({ id: 'norm-merge-gate', type: 'norm', title: '合入前的检查', parent: 'goal-1', acceptance: ['`npm test` 通过', '`walk 命令 $ npm run e2e -- --flow {flow}`'] }, 1, 'human'))
  if (fixture.more !== undefined) nodes.push(...fixture.more)
  return graphOf(nodes)
}

/** The walk journal of one job that started and passed: the lines the walk-line tests share. */
const walkRun = (elapsedMs: number, atN: number): readonly WalkLine[] => [
  { kind: 'start', job: 'j1', goal: 'goal-1', commit: 'a'.repeat(40), at: at(atN) },
  { kind: 'flow-end', job: 'j1', flow: 'flow-1', outcome: 'passed', exit: 0, limitMs: 90_000, elapsedMs, at: at(atN + 2) },
]

test('a goal with a user graph leads with its flow block: the flow counts, one line per role with each flow\'s state and first gap, then the dev line', () => {
  const graph = ugGraph({
    more: [node({ id: 'task-1', type: 'task', title: '记的活', parent: 'goal-1', status: 'doing', edges: [{ type: 'serves', to: 'step-1' }] }, 5)],
  })
  const text = fourAnswers(input(graph))
  const lines = text.split('\n')
  const at1 = lines.indexOf('## 一、目标')
  assert.deepEqual(lines.slice(at1 + 1, at1 + 4), [
    '- 记账小工具 · 1 条流程：1 没人负责',
    '- 记账的人：记一笔 没人负责（「看到这一笔」）',
    '- 记账小工具：执行；任务完成 0/1，本期进主干 0 次',
  ])
  const at2 = lines.indexOf('## 二、规划')
  assert.equal(lines[at2 + 2], '- 缺口：没人负责 1 步、不服务任何步骤的活 0 件、指向已不要的步骤的连线 0 条')
  assert.deepEqual(plainWordsIn(text), [])
  assert.equal(text, fourAnswers(input(graph)), 'the same graph renders the same text')
})

test('the walk lines of a user-graph goal: runs and timeouts of the period with the cap and its origin, the changed caps, the orphan and the dropped next edge on their own lines', () => {
  const graph = ugGraph({
    step2Edges: [{ type: 'next', to: 'step-9' }],
    more: [
      node({ id: 'step-9', type: 'step', title: '多出来的一步', parent: 'flow-1', acceptance: ['不会发生'], status: 'dropped' }, 5, 'human'),
      node({ id: 'task-1', type: 'task', title: '记的活', parent: 'goal-1', status: 'doing', edges: [{ type: 'serves', to: 'step-1' }] }, 6),
      node({ id: 'task-9', type: 'task', title: '给废步骤的活', parent: 'goal-1', status: 'approved', edges: [{ type: 'serves', to: 'step-9' }] }, 7),
    ],
  })
  const walks: WalkLine[] = [
    ...walkRun(40_000, 60),
    { kind: 'flow-end', job: 'j1', flow: 'flow-1', outcome: 'timeout', limitMs: 120_000, elapsedMs: 150_000, at: at(70) },
    { kind: 'flow-end', job: 'j-other', flow: 'flow-1', outcome: 'timeout', limitMs: 120_000, elapsedMs: 150_000, at: at(71) }, // another goal's job: not this goal's runs
    { kind: 'flow-end', job: 'j1', flow: 'flow-1', outcome: 'not_run', limitMs: 0, elapsedMs: 0, at: at(72) }, // never started: no run
  ]
  const walkLimits: WalkLimitLine[] = [
    { flow: 'flow-1', old: null, new: 120_000, source: 'agent', basis: 'j0', at: at(61) },
  ]
  const lines = fourAnswers(input(graph, { walks, walkLimits })).split('\n')
  const at1 = lines.indexOf('## 一、目标')
  assert.deepEqual(lines.slice(at1 + 1, at1 + 5), [
    '- 记账小工具 · 1 条流程：1 没人负责',
    '- 记账的人：记一笔 没人负责（「看到这一笔」）',
    '- 不服务任何步骤的活：任务「给废步骤的活」（服务的步骤都不要了）',
    '- 指向已不要的步骤的连线：记一笔 › 看到这一笔',
  ])
  assert.equal(lines[at1 + 5], '- 走一遍：本期 2 次，超时 1 次（记一笔：上限 120 秒（预计），实际 150 秒，原因写在日志里）')
  assert.equal(lines[at1 + 6], '- 记一笔 的走一遍上限改过：还没定 → 120 秒，依据 j0')
  assert.equal(lines[at1 + 7], '- 记账小工具：执行；任务完成 0/2，本期进主干 0 次')
})

// ---- the gap counts one morning generation hands the journal (report.user-gaps, user graph design 0.4.1 §11) ----

/** The goal whose every step walked through, beside a goal without a user graph: what a clean report reads. */
function walkedThroughGraph(gate: boolean): ReturnType<typeof graphOf> {
  return ugGraph({
    ...(gate ? { gate: true } : {}),
    step1History: [walkEntry(60, true)],
    step2History: [walkEntry(61, true)],
    more: [
      node({ id: 'task-1', type: 'task', title: '记的活', parent: 'goal-1', status: 'done', edges: [{ type: 'serves', to: 'step-1' }] }, 5),
      node({ id: 'task-2', type: 'task', title: '看结果的活', parent: 'goal-1', kind: 'test', status: 'done', edges: [{ type: 'serves', to: 'step-2' }] }, 6),
      node({ id: 'goal-2', type: 'goal', title: '静态博客', status: 'doing' }, 0, 'human'),
      node({ id: 'task-3', type: 'task', parent: 'goal-2', status: 'doing' }, 7),
    ],
  })
}

test('userGapCounts: the four counts a morning generation hands the journal (report.user-gaps)', () => {
  const cases: readonly [string, ReturnType<typeof graphOf>, { readonly unserved: number, readonly orphan: number, readonly failed: number, readonly outdated: number }][] = [
    ['one step served, one not', ugGraph({ more: [node({ id: 'task-1', type: 'task', title: '记的活', parent: 'goal-1', status: 'doing', edges: [{ type: 'serves', to: 'step-1' }] }, 5)] }), { unserved: 1, orphan: 0, failed: 0, outdated: 0 }],
    ['a failed walk, and a work that serves no step', ugGraph({
      step1History: [walkEntry(20, false)],
      more: [
        node({ id: 'task-1', type: 'task', title: '记的活', parent: 'goal-1', status: 'done', edges: [{ type: 'serves', to: 'step-1' }] }, 5),
        node({ id: 'task-9', type: 'task', title: '没连上的活', parent: 'goal-1', status: 'doing' }, 6),
      ],
    }), { unserved: 1, orphan: 1, failed: 1, outdated: 0 }],
    ['work moved after the last passing walk', ugGraph({
      step1History: [walkEntry(20, true)],
      more: [node({ id: 'task-1', type: 'task', title: '记的活', parent: 'goal-1', status: 'done', edges: [{ type: 'serves', to: 'step-1' }, { type: 'serves', to: 'step-2' }] }, 5, 'llm', [{ at: at(30), actor: 'llm', op: 'edit', reason: '改了实现' }])],
    }), { unserved: 0, orphan: 0, failed: 0, outdated: 1 }],
    ['every step walked, and a goal without a user graph adds nothing', walkedThroughGraph(false), { unserved: 0, orphan: 0, failed: 0, outdated: 0 }],
  ]
  for (const [what, graph, counts] of cases) assert.deepEqual(userGapCounts(graph), counts, what)
})

test('a flow that walked through in the period sits in 本期走通 and reads 走通; a goal without a user graph renders as before', () => {
  const graph = walkedThroughGraph(true)
  const walks = walkRun(30_000, 60)
  const lines = fourAnswers(input(graph, { walks })).split('\n')
  const at1 = lines.indexOf('## 一、目标')
  assert.deepEqual(lines.slice(at1 + 1, at1 + 4), [
    '- 记账小工具 · 1 条流程：1 走通',
    '- 记账的人：记一笔 走通',
    '- 本期走通：记一笔',
  ])
  assert.equal(lines[at1 + 4], '- 走一遍：本期 1 次，超时 0 次')
  assert.ok(lines.some(line => line === '- 静态博客：执行；任务完成 0/1，本期进主干 0 次'), 'the goal without a user graph keeps its plain line')
})

test('a walked flow whose work moved after the walk reads 做完了，要重走, and a walk older than the period is not 本期走通', () => {
  const graph = ugGraph({
    gate: true,
    step1History: [walkEntry(20, true)],
    step2History: [walkEntry(21, true)],
    more: [
      node({ id: 'task-1', type: 'task', title: '记的活', parent: 'goal-1', status: 'done', edges: [{ type: 'serves', to: 'step-1' }] }, 5, 'llm', [
        { at: at(70), actor: 'llm', op: 'status', from: 'done', to: 'doing', reason: '回归坏了' },
      ]),
      node({ id: 'task-2', type: 'task', title: '看结果的活', parent: 'goal-1', kind: 'test', status: 'done', edges: [{ type: 'serves', to: 'step-2' }] }, 6),
    ],
  })
  const lines = fourAnswers(input(graph)).split('\n')
  const at1 = lines.indexOf('## 一、目标')
  assert.deepEqual(lines.slice(at1 + 1, at1 + 3), [
    '- 记账小工具 · 1 条流程：1 做完了，要重走',
    '- 记账的人：记一笔 做完了，要重走',
  ], 'the walks sit before the period and the work moved after them: stale, with no 本期走通 line and no walk line')
  assert.ok(!lines.some(line => line.includes('本期走通')), 'no walk of the period, no 本期走通 line')
  assert.ok(!lines.some(line => line.startsWith('- 走一遍：')), 'the walks input is absent: no walk line')
})

test('an empty period reads as zeros and 无, with the sections in the design order', () => {
  const text = fourAnswers(input(graphOf([]), { asks: { waiting: { count: 0 }, agentOwn: 0, decided: { person: 0, inChat: 0, agent: 0 } } }))
  const lines = text.split('\n')
  assert.equal(lines[0], '# 晨报 2026-10-30')
  for (const title of ['## 一、目标', '## 二、规划', '## 三、理由', '## 四、架构', '## 在等你回话的', '## 检查与审查', '## 花了多少', '## 例外']) {
    assert.ok(lines.includes(title), title)
  }
  assert.equal(lines[lines.indexOf('## 一、目标') + 1], '- 无进行中的目标')
  assert.equal(lines[lines.indexOf('## 二、规划') + 1], '- 本期新增任务 0 个、废弃 0 个')
  assert.equal(lines[lines.indexOf('## 三、理由') + 1], '- agent 自己定了 0 件')
  assert.equal(lines[lines.indexOf('## 四、架构') + 1], '- 已采纳还没验证的决定 0 件')
  assert.equal(lines[lines.indexOf('## 在等你回话的') + 1], '- 等你回话的 0 件')
  assert.equal(lines[lines.indexOf('## 检查与审查') + 1], '- 合入前的检查跑了 0 次，第一次就过 0/0')
  assert.equal(lines[lines.indexOf('## 花了多少') + 1], '- 无模型调用')
  assert.equal(lines[lines.indexOf('## 例外') + 1], '- 无')
})

test('one line per open goal: the stage, the tasks done, the advances of the period that carried them', () => {
  const graph = graphOf([
    node({ id: 'goal-1', type: 'goal', title: '静态博客', status: 'doing' }, 0, 'human'),
    node({ id: 'task-1', type: 'task', parent: 'goal-1', status: 'done' }),
    node({ id: 'task-2', type: 'task', parent: 'goal-1', status: 'doing' }),
    node({ id: 'goal-2', type: 'goal', title: '另一个目标', status: 'done' }), // closed: no line
  ])
  const advances: AdvanceRecord[] = [
    { ref: 'local', from: '1'.repeat(40), to: '2'.repeat(40), ok: true, check: '3'.repeat(40), tasks: ['task-1'], at: at(60) },
    { ref: 'local', from: '2'.repeat(40), to: '4'.repeat(40), ok: true, check: '3'.repeat(40), tasks: ['task-1'], at: at(20) }, // before the period
  ]
  const lines = fourAnswers(input(graph, { advances })).split('\n')
  assert.equal(lines[lines.indexOf('## 一、目标') + 1], '- 静态博客：执行；任务完成 1/2，本期进主干 1 次')
  assert.ok(!lines.some(line => line.includes('另一个目标')))
})

test('规划 counts the tasks the agent added and dropped and the reopens of the period', () => {
  const graph = graphOf([
    node({ id: 'task-a', type: 'task', title: '新任务', status: 'doing' }, 60, 'llm'), // proposed at 60, in period
    node({ id: 'task-b', type: 'task', title: '早任务', status: 'doing' }, 10, 'llm'), // proposed before the period
    node({ id: 'task-c', type: 'task', title: '废任务', status: 'dropped' }, 10, 'llm', [{ at: at(70), actor: 'llm', op: 'status', from: 'doing', to: 'dropped', reason: '不要了' }]),
    node({ id: 'task-d', type: 'task', title: '重开任务', status: 'doing' }, 10, 'llm', [{ at: at(80), actor: 'llm', op: 'status', from: 'done', to: 'doing', reason: '回归坏了' }]),
  ])
  const lines = fourAnswers(input(graph)).split('\n')
  const at2 = lines.indexOf('## 二、规划')
  assert.equal(lines[at2 + 1], '- 本期新增任务 1 个、废弃 1 个')
  assert.equal(lines[at2 + 2], '  - 新任务')
  assert.equal(lines[at2 + 3], '- 返工（重开）1 次：重开任务')
})

test('理由 counts the decisions the agent made itself; a relayed decide is the person’s, not the agent’s', () => {
  const graph = graphOf([
    node({ id: 'q-1', type: 'question', title: '走哪条路', status: 'done' }, 10, 'llm', [decide(60, '按平时的路径走')]),
    node({ id: 'q-2', type: 'question', title: '人拍的事', status: 'done' }, 10, 'llm', [
      { at: at(62), actor: 'llm', op: 'decide', reason: '人在对话里说', relay: '就按你说的' },
    ]),
    node({ id: 'q-3', type: 'question', title: '早先定的事', status: 'done' }, 10, 'llm', [decide(20, '早于本期')]),
  ])
  const lines = fourAnswers(input(graph)).split('\n')
  const at3 = lines.indexOf('## 三、理由')
  assert.equal(lines[at3 + 1], '- agent 自己定了 1 件')
  assert.equal(lines[at3 + 2], '  - 走哪条路：按平时的路径走')
})

test('架构 counts the decisions adopted unverified, and the period’s overturns and supersedes', () => {
  const graph = graphOf([
    node({ id: 'd-1', type: 'decision', title: '定了存储', status: 'approved', verification: 'unverified' }),
    node({ id: 'd-2', type: 'decision', title: '已验证的', status: 'approved', verification: 'sandbox' }),
    node({ id: 'd-3', type: 'decision', title: '被推翻的', status: 'approved', verification: 'overturned' }, 10, 'llm', [
      { at: at(70), actor: 'llm', op: 'verify', to: 'overturned', reason: '跑不起来' },
    ]),
    node({ id: 'd-4', type: 'decision', title: '被取代的', status: 'superseded' }, 10, 'llm', [
      { at: at(72), actor: 'llm', op: 'supersede', by: 'd-1', reason: '更好的做法' },
    ]),
  ])
  const lines = fourAnswers(input(graph)).split('\n')
  const at4 = lines.indexOf('## 四、架构')
  assert.equal(lines[at4 + 1], '- 已采纳还没验证的决定 1 件')
  assert.equal(lines[at4 + 2], '- 本期被推翻 1 件、被取代 1 件')
})

test('在等你回话的 relays the asks and says when the drive stands stopped', () => {
  const asks: AskSummary = {
    waiting: { count: 2, oldest: '2026-10-28' },
    agentOwn: 1,
    decided: { person: 3, inChat: 1, agent: 2 },
  }
  const drive: DriveLine[] = [
    { op: 'start', proc: 1, at: at(10) },
    { op: 'pause', proc: 1, at: at(95) },
  ]
  const lines = fourAnswers(input(graphOf([]), { asks, drive })).split('\n')
  const at5 = lines.indexOf('## 在等你回话的')
  assert.equal(lines[at5 + 1], '- 等你回话的 2 件，最早一件是 2026-10-28 提出的（等了 2 天）')
  assert.equal(lines[at5 + 2], '- 自动推进停着')
})

test('检查与审查 counts the period’s checks, the tasks that passed the first time, and the failures by command', () => {
  const checks = [
    check('task-1', 55, true, [{ line: 'npm run build', exit: 0 }]),
    check('task-2', 56, false, [{ line: 'npm run build', exit: 0 }, { line: 'npm test', exit: 1 }]),
    check('task-2', 57, true, [{ line: 'npm test', exit: 0 }]),
    check('task-3', 20, false, [{ line: '老的失败', exit: 2 }]), // before the period
  ]
  const lines = fourAnswers(input(graphOf([]), { checks })).split('\n')
  const at6 = lines.indexOf('## 检查与审查')
  assert.equal(lines[at6 + 1], '- 合入前的检查跑了 3 次，第一次就过 1/2')
  assert.equal(lines[at6 + 2], '  - 没过：npm test × 1')
})

test('花了多少 and the exception rows are the hub’s entries word for word — the report never recomputes them', () => {
  const status = [
    hubEntry('glm/usage', '用量合计一行', { detail: ['- glm-5.3：12 次调用', '- 高峰积分 4.5'] }),
    hubEntry('rules/denials', '- 拦下 files-only × 2', { detail: ['- 拦截后下一步走对：files-only 1/2'] }),
    hubEntry('rules/lifts', '- 撤下的规则：无'),
    hubEntry('env/suppressions', '压制注释 3 处'),
    hubEntry('env/timeouts', '- npm test：超时 120 秒', { detail: ['  - 近 7 天超时 1 次'] }),
  ]
  const text = fourAnswers(input(graphOf([]), { status }))
  assert.deepEqual(section(text, '## 花了多少'), ['用量合计一行', '- glm-5.3：12 次调用', '- 高峰积分 4.5'])
  assert.deepEqual(section(text, '## 例外'), [
    '- 拦下 files-only × 2',
    '- 拦截后下一步走对：files-only 1/2',
    '- 撤下的规则：无',
    '压制注释 3 处',
    '- npm test：超时 120 秒',
    '  - 近 7 天超时 1 次',
  ])
})

test('the spend section carries both windows: the day’s slice in the /hourness report’s words, the whole journal as the collector’s entry', () => {
  const records: UsageRecord[] = [
    { at: at(60), provider: 'glm-zcode', model: 'glm-5.3', usage: { inputTokens: 100, outputTokens: 50, totalTokens: 150 } },
    { at: at(61), provider: 'glm-zcode', model: 'glm-5.3-flash', usage: { inputTokens: 10, outputTokens: 5, totalTokens: 15 } },
    { at: at(20), provider: 'glm-zcode', model: 'glm-5.3', usage: { inputTokens: 30, outputTokens: 20, totalTokens: 50 } }, // before the period: the 本期 window never sees it
  ]
  const entry = hubEntry('glm/usage', '整本合计一行', { detail: ['- glm-5.3：整本 12 次'] })
  const text = fourAnswers(input(graphOf([]), { status: [entry], usage: records, pricing: creditPricing }))
  const lines = section(text, '## 花了多少')
  const atSlice = lines.indexOf('本期（今天）：')
  const atWhole = lines.indexOf('整本：')
  assert.ok(atSlice >= 0 && atWhole > atSlice + 1, lines.join('\n'))
  // The 本期 window is the lines the /hourness report's 用量（今天） section shows for the same
  // records and pricing (M7 design 0.6 §3.10: the same two functions and gap rules, nothing reworded).
  const period = records.filter(record => Date.parse(record.at) >= Date.parse(at(50)))
  const slice = usagePanelLines(usagePanelOf(period, creditPricing), { basis: false })
  assert.deepEqual(lines.slice(atSlice + 1, atWhole), slice)
  const asks: AskSummary = { waiting: { count: 0 }, agentOwn: 0, decided: { person: 0, inChat: 0, agent: 0 } }
  const harvest = morningReport({ period: '2026-10-30', violations: [], usage: period, pricing: creditPricing, asks })
  assert.deepEqual(lines.slice(atSlice + 1, atWhole), section(harvest, '## 用量（今天）'))
  assert.ok(slice.some(line => line.includes('积分')), slice.join('\n'))
  // The 整本 window is the collector's usage entry word for word.
  assert.deepEqual(lines.slice(atWhole + 1), ['整本合计一行', '- glm-5.3：整本 12 次'])
})

test('the 本期 window with no pricing lists the calls and tokens, the note line riding along; an empty period reads 无模型调用 and the entry window still relays', () => {
  const records: UsageRecord[] = [
    { at: at(60), provider: 'glm-zcode', model: 'glm-5.3', usage: { inputTokens: 100, outputTokens: 50, totalTokens: 150 } },
  ]
  const entry = hubEntry('glm/usage', '整本合计一行', { detail: ['- glm-5.3：整本 12 次'] })
  const unpriced = section(fourAnswers(input(graphOf([]), { status: [entry], usage: records })), '## 花了多少')
  const atSlice = unpriced.indexOf('本期（今天）：')
  const atWhole = unpriced.indexOf('整本：')
  assert.deepEqual(unpriced.slice(atSlice + 1, atWhole), usagePanelLines(usagePanelOf(records), { basis: false }))
  assert.equal(unpriced[atSlice + 1], NO_PRICING_LINE)
  const gapLine = '- 缺口：10-29 09:00 删去 3 条（核对删重的记录）；这些调用不在本节的数字里'
  const empty = section(fourAnswers(input(graphOf([]), { status: [entry], usage: [], usageScope: [gapLine] })), '## 花了多少')
  assert.deepEqual(empty, ['本期（今天）：', '- 无模型调用', gapLine, '整本：', '整本合计一行', '- glm-5.3：整本 12 次'])
})

test('unchecked trunk advances and the incoming must-review files are the period’s own exception lines', () => {
  const advances: AdvanceRecord[] = [
    { ref: 'local', from: '1'.repeat(40), to: '2'.repeat(40), ok: true, at: at(60) }, // no check
    { ref: 'remote', by: 'push', from: '2'.repeat(40), to: '3'.repeat(40), ok: true, at: at(61) },
    { ref: 'local', from: '3'.repeat(40), to: '4'.repeat(40), ok: true, check: null, at: at(62) }, // a rollback: not an unchecked advance
    { ref: 'remote', by: 'fetch', from: '4'.repeat(40), to: '5'.repeat(40), ok: true, at: at(63), incomingFloor: ['src/graph/store.ts'] },
  ]
  const lines = fourAnswers(input(graphOf([]), { advances })).split('\n')
  const at7 = lines.indexOf('## 例外')
  assert.deepEqual(lines.slice(at7 + 1, at7 + 3), [
    '- 没经检查的主干前进：本地 1 次、远端 2 次',
    '- 拉来的提交带着没全审的改动：src/graph/store.ts',
  ])
})

test('a graph that cannot be read says so in the four answers and the waiting line, the rest unchanged', () => {
  const text = fourAnswers(input({ unreadable: '图目录不存在' }))
  assert.ok(text.includes('## 一、目标\n- 项目图读不到：图目录不存在'))
  assert.ok(text.includes('## 二、规划\n- 项目图读不到'))
  assert.ok(text.includes('## 三、理由\n- 项目图读不到'))
  assert.ok(text.includes('## 四、架构\n- 项目图读不到'))
  assert.ok(text.includes('## 在等你回话的\n- 项目图读不到，等你回话的件数不知道'))
})

test('the report’s own words pass the plain-words check, and the same input renders the same text', () => {
  const graph = graphOf([
    node({ id: 'goal-1', type: 'goal', title: '静态博客', status: 'doing' }, 0, 'human'),
    node({ id: 'task-1', type: 'task', parent: 'goal-1', status: 'done' }),
  ])
  const one: FourAnswersInput = input(graph, {
    status: [hubEntry('rules/peak', '此刻不是 GLM 高峰'), hubEntry('glm/quota', '5 小时窗口还有六成')],
  })
  const text = fourAnswers(one)
  assert.deepEqual(plainWordsIn(text), [])
  assert.equal(text, fourAnswers(one))
  assert.ok(text.includes('## 现在\n此刻不是 GLM 高峰\n5 小时窗口还有六成'))
  assert.ok(!text.includes('门禁') && !text.includes('验收') && !text.includes('标定'))
})

test('the rule proposals' + "'" + ' checks ride the same section the /hourness report carries, only when something is to say', () => {
  const missed: EffectCheck = {
    question: 'q-1',
    title: '拦下要变少',
    effect: { change: 'add', effect: '拦下更少', metric: 'denials:files-only', direction: 'down', days: 7 },
    agreedAt: at(10),
    dueAt: at(80),
    outcome: 'missed',
    before: 2,
    after: 5,
    backslides: [],
  }
  const empty = fourAnswers(input(graphOf([])))
  assert.ok(!empty.includes('规则提议的核对'))
  const text = fourAnswers(input(graphOf([]), { effects: [missed] }))
  assert.ok(text.includes('## 规则提议的核对'))
  assert.ok(text.includes('- 拦下要变少（'))
  assert.ok(text.indexOf('## 规则提议的核对') > text.indexOf('## 例外'))
  assert.deepEqual(plainWordsIn(text), [])
})
