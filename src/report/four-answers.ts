/**
 * The four-answers morning report (M7 design 0.6 §3.10, m7-6): one text that
 * answers four questions — what the goals amount to, how the plan went, why
 * things were decided, how the architecture stands — and carries what waits
 * for the person, the checks and reviews, the spend and the exceptions.
 * Pure: reads a loaded graph, the execute journals, the period usage
 * records the caller hands in and the status hub's entries, emits text.
 *
 * Same source (status hub design 0.3 §12 M7 row): the rows another module
 * owns — the peak, the quota, the usage, the check timeouts, the lifts and
 * the suppression count — come in as the hub's entries and are never
 * recomputed here; what the report owns (the goal and task counts, the
 * checks, the advances, the drive) is computed here from the same records
 * the execute row writes. The exception section therefore states the
 * whole-journal account the entries carry, not a period slice.
 *
 * The spend section carries both usage windows (M7 design 0.6 §3.10; §13 ③,
 * answered 2026-12-02): the 本期 window takes the period's records out of
 * the usage journal the caller read (the report's own `inPeriod` window) and
 * computes the day's spend in the words the /hourness report's 用量（今天）
 * section has always shown (the same functions and gap rules); the 整本
 * window is the hub's usage entry, still only relayed. Without the journal
 * the section keeps the whole-journal window alone.
 *
 * Same input, same text word for word (m7-6 acceptance): no clock and no
 * random read inside — `nowMs` and the period come in with the input, and
 * every listing walks its records in a fixed order. Each section leads with
 * its number and at most five detail lines, the rest counted in one 「还有 N
 * 条」 line. The report's own words pass the plain-words check (no 门禁, no
 * 验收, no 标定); node titles and reasons are the graph's data and are
 * quoted as recorded.
 *
 * A goal that carries a user graph says its progress by flow (user graph
 * design 0.4.1 §5.6, m7-6): the goal line leads with the flow counts, one
 * line per role names each flow's state word with the first gap of §2.6's
 * table order in parentheses, the orphans and the next edges into dropped
 * steps get their own lines, the walks of the period close the block — runs,
 * timeouts, and the timeout caps that changed. A goal without a user graph
 * renders exactly as before; a graph that cannot be derived says why in the
 * goal's own line (§8.1).
 */
import { derivedStage } from '../graph/execute-stage.ts'
import { OUTDATED_LABEL, TYPE_LABELS, USER_STATE_LABELS } from '../graph/labels.ts'
import type { LoadedGraph } from '../graph/parse.ts'
import { reopenCount } from '../graph/reopen.ts'
import type { GraphNode, Stage } from '../graph/schema.ts'
import { userGraphOf, type FlowView, type Gap, type GapKey, type UserGraph } from '../graph/user-graph.ts'
import type { AdvanceRecord } from '../execute/advance.ts'
import type { DriveLine } from '../execute/drive-log.ts'
import type { VerifiedCheck } from '../execute/check.ts'
import type { WalkLimitLine, WalkLine } from '../execute/walk.ts'
import type { UsageRecord } from '../memory/audit.ts'
import type { UsagePricing } from '../shared/pricing.ts'
import type { StatusItem } from '../shared/status.ts'
import type { AskSummary } from './morning-report.ts'
import { usagePanelLines, usagePanelOf } from './panel.ts'
import { effectCheckLines, type EffectCheck } from '../memory/effect.ts'

/** Why the project graph could not be read; the report names it in place of the numbers. */
interface GraphUnreadable {
  readonly unreadable: string
}

export interface FourAnswersInput {
  /** The report's period label, as the title carries it (2026-11-14). */
  readonly period: string
  /** The moment the report is made, epoch milliseconds: fixed by the caller so the text is reproducible. */
  readonly nowMs: number
  /** ISO instant the period starts at (inclusive); undefined reads the whole history. */
  readonly since?: string | undefined
  /** The status hub's agent entries (`collectStatus(..., 'agent', now).items`), the rows other modules own. */
  readonly status: readonly StatusItem[]
  /**
   * The lines of the usage journal the caller read: the spend section's
   * 本期 window takes the records of the period out of them — the same
   * `inPeriod` window the report's own counts run on — and computes the
   * lines the /hourness report's 用量（今天） section shows. Absent — the
   * caller brought no journal — the section keeps the whole-journal window
   * alone.
   */
  readonly usage?: readonly UsageRecord[] | undefined
  /** Prices the 本期 window in credits; without it the window lists calls and tokens. */
  readonly pricing?: UsagePricing | undefined
  /** Hears about a pricing service that throws while pricing the 本期 window. */
  readonly problem?: ((message: string) => void) | undefined
  /** Finished list lines for the 本期 window after its first line: the gaps the period meets. */
  readonly usageScope?: readonly string[] | undefined
  /** The project graph, or why it could not be read. */
  readonly graph: LoadedGraph | GraphUnreadable
  /** The asks of the graph (the questions that wait for the person); absent when the graph could not be read. */
  readonly asks?: AskSummary | undefined
  /** The verified records of `<exec>/checks.jsonl` (src/execute/check.ts readChecks), oldest first. */
  readonly checks?: readonly VerifiedCheck[] | undefined
  /** The lines of `<exec>/advances.jsonl` (src/execute/check.ts readAdvances), oldest first. */
  readonly advances?: readonly AdvanceRecord[] | undefined
  /** The lines of `<exec>/drive.jsonl` (src/execute/drive-log.ts readDrive), oldest first. */
  readonly drive?: readonly DriveLine[] | undefined
  /** The rows whose status could not be read (`statusPlaceholders` of the collector's `rows`), named where the exceptions are listed. */
  readonly placeholders?: readonly string[] | undefined
  /** The checks of the rule proposals whose days are up (src/report/morning-report.ts readEffects), the section the /hourness report carries after its exceptions. */
  readonly effects?: readonly EffectCheck[] | undefined
  /** The display zone the rule-check lines word their days in, minutes east of UTC; default UTC+8, the reports' zone. */
  readonly offsetMinutes?: number | undefined
  /** The lines of `<exec>/walks.jsonl` (src/execute/walk.ts readWalkLines), oldest first; the walk line of a user-graph goal reads them. */
  readonly walks?: readonly WalkLine[] | undefined
  /** The lines of `<exec>/walk-limits.jsonl` (src/execute/walk.ts readLimitLines), oldest first; the timeout caps' origin and the changed values read them. */
  readonly walkLimits?: readonly WalkLimitLine[] | undefined
}

/** The design-loop stages in the words the report uses (no map like it exists; the stage row names one). */
const STAGE_WORDS: Readonly<Record<Stage, string>> = {
  wish: '愿望',
  interview: '访谈',
  design: '设计',
  release: '放行',
  decompose: '分解',
  execute: '执行',
  merge: '合入',
  operate: '运维',
}

/** Detail lines a section lists before the 「还有 N 条」 count (design §3.10). */
const DETAIL_MAX = 5

/** One reason as a detail line carries it: one line of at most 80 code points. */
function shortReason(reason: string): string {
  const flat = reason.replace(/[\r\n]+/g, ' ').trim()
  return [...flat].length <= 80 ? flat : `${[...flat].slice(0, 79).join('')}…`
}

/** The lines of one hub entry: its human line, then its detail. Empty when the entry is not there. */
export function hubEntryLines(items: readonly StatusItem[], id: string): string[] {
  const item = items.find(entry => entry.id === id)
  if (item === undefined) return []
  return [item.text, ...(item.detail ?? [])]
}

/** The lines of every entry a module owns, in the collector's order. */
function ownerLines(items: readonly StatusItem[], owner: string): string[] {
  return items.filter(item => item.owner === owner).flatMap(item => [item.text, ...(item.detail ?? [])])
}

/** At most `DETAIL_MAX` lines, the rest counted. */
function capped(lines: readonly string[]): string[] {
  return lines.length <= DETAIL_MAX ? [...lines] : [...lines.slice(0, DETAIL_MAX), `（还有 ${lines.length - DETAIL_MAX} 条）`]
}

interface Period {
  readonly sinceMs?: number | undefined
}

/** Whether a record's instant sits in the period (at or after its start). */
function inPeriod(period: Period, at: string | undefined): boolean {
  if (at === undefined) return period.sinceMs === undefined
  const ms = Date.parse(at)
  if (Number.isNaN(ms)) return false
  return period.sinceMs === undefined || ms >= period.sinceMs
}

/** The stage of a goal in the report's words; a stage the graph cannot derive falls back to the node's own, else a dash. */
function stageWord(graph: LoadedGraph, goal: GraphNode): string {
  try {
    return STAGE_WORDS[derivedStage(graph, goal)]
  }
  catch {
    return goal.stage === undefined ? '—' : STAGE_WORDS[goal.stage]
  }
}

/** The children of every node that has one, keyed by parent id. */
function childrenOf(graph: LoadedGraph): Map<string, GraphNode[]> {
  const children = new Map<string, GraphNode[]>()
  for (const node of graph.nodes.values()) {
    if (node.parent === undefined) continue
    children.set(node.parent, [...children.get(node.parent) ?? [], node])
  }
  return children
}

/** The open goals the goal section lists, in id order. */
function openGoals(graph: LoadedGraph): readonly GraphNode[] {
  return [...graph.nodes.values()]
    .filter(node => node.type === 'goal' && (node.status === 'proposed' || node.status === 'approved' || node.status === 'doing'))
    .sort((a, b) => (a.id < b.id ? -1 : 1))
}

/** One open goal with its user graph, or why the graph could not be derived (§8.1). */
interface GoalUserView {
  readonly goal: GraphNode
  readonly ug?: UserGraph
  readonly unreadable?: string
}

/** The user-graph views of the open goals that carry one, in the goals' order; a derivation that throws names why and the goal falls back to its plain line. */
function userViews(graph: LoadedGraph): readonly GoalUserView[] {
  const out: GoalUserView[] = []
  for (const goal of openGoals(graph)) {
    try {
      const ug = userGraphOf(graph, goal)
      if (ug.present) out.push({ goal, ug })
    }
    catch (error) {
      out.push({ goal, unreadable: error instanceof Error ? error.message : String(error) })
    }
  }
  return out
}

/** The word a flow's state carries (§6.5): a built flow whose connected work moved after its last walk reads 做完了，要重走. */
function flowWord(view: FlowView): string {
  const stale = view.state === 'built' && view.steps.some(step => step.step.status === 'approved' && step.outdated)
  return stale ? OUTDATED_LABEL : USER_STATE_LABELS[view.state]
}

/** The fixed parenthetical word of a gap (§6.5 晨报括号里的字); the other keys carry the title of the node they name. */
const GAP_FIXED_WORDS: Readonly<Partial<Record<GapKey, string>>> = {
  'flow:empty': '还没有步骤',
  'flow:entry': '找不到起点',
  'flow:no-walk': '没写怎么走一遍',
  'flow:no-test': '还没有人写测试',
  'flow:too-long': '步骤太多',
}

/** The morning report's word for one gap: the fixed phrase, or the named node's title in 「」. */
function gapWord(ug: UserGraph, gap: Gap): string {
  const fixed = GAP_FIXED_WORDS[gap.key]
  if (fixed !== undefined) return fixed
  const title = gap.nodes.map(id => ug.graph.nodes.get(id)?.title).find(found => found !== undefined) ?? ''
  return `「${title}」`
}

/** The flow's first gap in §2.6's table order, as the parenthetical word; the goal-level keys belong to no flow and are listed on their own lines. */
function firstGapWord(ug: UserGraph, view: FlowView): string | undefined {
  const ids = new Set([view.flow.id, ...view.steps.map(step => step.step.id)])
  const gap = ug.gaps.find(gap => gap.nodes.some(id => ids.has(id)))
  return gap === undefined ? undefined : gapWord(ug, gap)
}

/** One flow in its role's line: the state word, the first gap in parentheses (§5.6's sample). */
function flowEntry(ug: UserGraph, view: FlowView): string {
  const gap = firstGapWord(ug, view)
  return `${view.flow.title} ${flowWord(view)}${gap === undefined ? '' : `（${gap}）`}`
}

/** The order the goal line counts flows in: the settled states first, then the waiting and the shapeless ones (§5.6's sample). */
const FLOW_COUNT_WORDS: readonly string[] = [
  USER_STATE_LABELS.walked, USER_STATE_LABELS.failed, OUTDATED_LABEL, USER_STATE_LABELS.built,
  USER_STATE_LABELS.unserved, USER_STATE_LABELS.planned, USER_STATE_LABELS.building, USER_STATE_LABELS.proposed, USER_STATE_LABELS.empty,
]

/** The goal's lead line: how many flows, and how many sit in each state (§5.6's sample). */
function flowCountLine(ug: UserGraph): string {
  const views = ug.roles.flatMap(role => role.flows)
  const counts = new Map<string, number>()
  for (const view of views) counts.set(flowWord(view), (counts.get(flowWord(view)) ?? 0) + 1)
  const parts = FLOW_COUNT_WORDS.filter(word => (counts.get(word) ?? 0) > 0).map(word => `${counts.get(word)} ${word}`)
  return `- ${ug.goal.title} · ${views.length} 条流程${parts.length === 0 ? '' : `：${parts.join(' · ')}`}`
}

/** The orphan works of the goal (§5.6): one line, the works with their type label, the ones whose steps were dropped named so. */
function orphanLine(ug: UserGraph): string | undefined {
  const orphans = ug.gaps.filter(gap => gap.key === 'work:orphan')
  if (orphans.length === 0) return undefined
  const entries = orphans.map((gap) => {
    const node = ug.graph.nodes.get(gap.nodes[0] ?? '')
    const label = node === undefined ? '' : TYPE_LABELS[node.type]
    return `${label}「${node?.title ?? ''}」${gap.reason === 'steps-dropped' ? '（服务的步骤都不要了）' : ''}`
  })
  return `- 不服务任何步骤的活：${entries.join('；')}`
}

/** One line per step whose next edge points into a dropped or replaced step (§5.6). */
function nextDroppedLines(ug: UserGraph): readonly string[] {
  return ug.gaps.filter(gap => gap.key === 'step:next-dropped').map((gap) => {
    const step = ug.graph.nodes.get(gap.nodes[0] ?? '')
    const flow = step?.parent === undefined ? undefined : ug.graph.nodes.get(step.parent)
    return `- 指向已不要的步骤的连线：${flow?.title ?? ''} › ${step?.title ?? ''}`
  })
}

/** The flows whose latest walk sits in the period and passed (§5.6 本期走通). */
function walkedThisPeriod(ug: UserGraph, period: Period): readonly string[] {
  return ug.roles.flatMap(role => role.flows).filter((view) => {
    const times = view.steps.flatMap(step => step.lastWalk === undefined ? [] : [Date.parse(step.lastWalk.at)])
    const last = Math.max(...times)
    return view.state === 'walked' && times.length > 0 && inPeriod(period, new Date(last).toISOString())
  }).map(view => view.flow.title)
}

/** The flow id to its title, for the journal's lines. */
function flowTitles(ug: UserGraph): ReadonlyMap<string, string> {
  return new Map(ug.roles.flatMap(role => role.flows).map(view => [view.flow.id, view.flow.title]))
}

/** Where a timeout cap came from, as the report words it: the latest change of that flow at or before the run; no record reads as the estimate. */
function limitSource(limits: readonly WalkLimitLine[] | undefined, flowId: string, at: string | undefined): string {
  const change = (limits ?? []).filter(line => line.flow === flowId && (at === undefined || Date.parse(line.at) <= Date.parse(at))).at(-1)
  return change !== undefined && change.source === 'harness' ? '实测' : '预计'
}

/** The walk line of the goal (§5.6): the runs of the period and the timeouts, each naming its cap, where the cap came from, and how long it took. */
function walkLine(ug: UserGraph, period: Period, walks: readonly WalkLine[] | undefined, limits: readonly WalkLimitLine[] | undefined): string | undefined {
  if (walks === undefined) return undefined
  const titles = flowTitles(ug)
  const jobs = new Map(walks.filter(line => line.kind === 'start').map(line => [line.job, line.goal]))
  const ends = walks.filter((line): line is Extract<WalkLine, { readonly kind: 'flow-end' }> => line.kind === 'flow-end')
  const runs = ends.filter(line => line.outcome !== 'not_run' && inPeriod(period, line.at) && jobs.get(line.job) === ug.goal.id && titles.has(line.flow))
  if (runs.length === 0) return undefined
  const timeouts = runs.filter(line => line.outcome === 'timeout')
  const words = timeouts.slice(0, DETAIL_MAX).map(line => `${titles.get(line.flow)}：上限 ${Math.round(line.limitMs / 1000)} 秒（${limitSource(limits, line.flow, line.at)}），实际 ${Math.round(line.elapsedMs / 1000)} 秒，原因写在日志里`)
  if (timeouts.length > DETAIL_MAX) words.push(`还有 ${timeouts.length - DETAIL_MAX} 条`)
  return `- 走一遍：本期 ${runs.length} 次，超时 ${timeouts.length} 次${words.length === 0 ? '' : `（${words.join('；')}）`}`
}

/** The lines the changed timeout caps carry (§5.6): old value, new value and the basis, per change of the period. */
function limitChangedLines(ug: UserGraph, period: Period, limits: readonly WalkLimitLine[] | undefined): readonly string[] {
  if (limits === undefined) return []
  const titles = flowTitles(ug)
  const words = limits
    .filter(line => inPeriod(period, line.at) && titles.has(line.flow))
    .map(line => `- ${titles.get(line.flow)} 的走一遍上限改过：${line.old === null ? '还没定' : `${Math.round(line.old / 1000)} 秒`} → ${Math.round(line.new / 1000)} 秒，依据 ${line.basis}`)
  return capped(words)
}

/** The goal's flow block (§5.6): the flow counts, a line per role, the orphans, the dropped next edges, the walks of the period — the dev line follows after the block. */
function flowBlockLines(view: GoalUserView, period: Period, walks: readonly WalkLine[] | undefined, limits: readonly WalkLimitLine[] | undefined): readonly string[] {
  if (view.ug === undefined) return [`- 用户图读不出：${view.unreadable ?? ''}`]
  const ug = view.ug
  const lines: string[] = [flowCountLine(ug)]
  for (const role of ug.roles) {
    if (role.flows.length === 0) continue
    lines.push(`- ${role.role.title}：${role.flows.map(flow => flowEntry(ug, flow)).join('；')}`)
  }
  const orphan = orphanLine(ug)
  if (orphan !== undefined) lines.push(orphan)
  lines.push(...nextDroppedLines(ug))
  const walked = walkedThisPeriod(ug, period)
  if (walked.length > 0) lines.push(`- 本期走通：${walked.join('、')}`)
  const walk = walkLine(ug, period, walks, limits)
  if (walk !== undefined) lines.push(walk)
  lines.push(...limitChangedLines(ug, period, limits))
  return lines
}

/** The gap counts of the plan section (§5.6): the unserved steps, the orphan works and the dropped next edges of one goal, when any stands. */
function gapCountLine(ug: UserGraph): string | undefined {
  const count = (key: GapKey): number => ug.gaps.filter(gap => gap.key === key).length
  const unserved = count('step:unserved')
  const orphans = count('work:orphan')
  const dropped = count('step:next-dropped')
  if (unserved + orphans + dropped === 0) return undefined
  return `- 缺口：没人负责 ${unserved} 步、不服务任何步骤的活 ${orphans} 件、指向已不要的步骤的连线 ${dropped} 条`
}

/** The counts one morning generation hands the journal (`report.user-gaps`, user graph design 0.4.1 §11): summed over the open goals whose user graphs were readable — the unserved steps, the works that serve no step, the failed steps, and the flows whose work moved after their last walk. A goal whose derivation throws contributes nothing (its line in the report says so). */
export function userGapCounts(graph: LoadedGraph): { readonly unserved: number, readonly orphan: number, readonly failed: number, readonly outdated: number } {
  let unserved = 0
  let orphan = 0
  let failed = 0
  let outdated = 0
  for (const view of userViews(graph)) {
    const ug = view.ug
    if (ug === undefined) continue
    const count = (key: GapKey): number => ug.gaps.filter(gap => gap.key === key).length
    unserved += count('step:unserved')
    orphan += count('work:orphan')
    failed += count('step:failed')
    outdated += ug.roles.flatMap(role => role.flows).filter(flow => flowWord(flow) === OUTDATED_LABEL).length
  }
  return { unserved, orphan, failed, outdated }
}

/** 一、目标：one line per open goal — its stage, its tasks done, the advances of the period that carried them; a goal with a user graph leads with its flow block (§5.6). */
function goalLines(graph: LoadedGraph, period: Period, advances: readonly AdvanceRecord[], views: readonly GoalUserView[], walks: readonly WalkLine[] | undefined, limits: readonly WalkLimitLine[] | undefined): string[] {
  const children = childrenOf(graph)
  const tasksUnder = (id: string): Set<string> => {
    const ids = new Set<string>()
    const walk = (parent: string): void => {
      for (const child of children.get(parent) ?? []) {
        if (child.type === 'task') ids.add(child.id)
        walk(child.id)
      }
    }
    walk(id)
    return ids
  }
  const lines: string[] = []
  for (const goal of openGoals(graph)) {
    const view = views.find(candidate => candidate.goal.id === goal.id)
    if (view !== undefined) lines.push(...flowBlockLines(view, period, walks, limits))
    const tasks = tasksUnder(goal.id)
    const done = [...tasks].filter(id => graph.nodes.get(id)?.status === 'done').length
    const merged = advances.filter(advance => advance.ok === true && inPeriod(period, advance.at) && (advance.tasks ?? []).some(task => tasks.has(task))).length
    lines.push(`- ${goal.title}：${stageWord(graph, goal)}；任务完成 ${done}/${tasks.size}，本期进主干 ${merged} 次`)
  }
  return lines
}

/** 二、规划：the tasks the agent added and dropped, the reopens, and the user graphs' gap counts (§5.6), of the period. */
function planLines(graph: LoadedGraph, period: Period, views: readonly GoalUserView[]): string[] {
  const inRange = (at: string | undefined): boolean => inPeriod(period, at)
  const added: string[] = []
  let dropped = 0
  const reworked: string[] = []
  let reopens = 0
  for (const node of graph.nodes.values()) {
    if (node.type !== 'task') continue
    const first = node.history[0]
    if (first !== undefined && first.op === 'propose' && first.actor === 'llm' && inRange(first.at)) added.push(node.title)
    if (node.history.some(entry => entry.op === 'status' && entry.to === 'dropped' && inRange(entry.at))) dropped += 1
    const count = reopenCount(node, period.sinceMs === undefined ? undefined : new Date(period.sinceMs).toISOString())
    if (count > 0) {
      reopens += count
      reworked.push(node.title)
    }
  }
  const lines: string[] = [`- 本期新增任务 ${added.length} 个、废弃 ${dropped} 个`]
  lines.push(...capped(added.map(title => `  - ${title}`)))
  if (reopens > 0) {
    const names = reworked.length <= DETAIL_MAX ? reworked.join('、') : `${reworked.slice(0, DETAIL_MAX).join('、')}等 ${reworked.length} 个节点`
    lines.push(`- 返工（重开）${reopens} 次：${names}`)
  }
  for (const view of views) {
    if (view.ug === undefined) continue
    const gap = gapCountLine(view.ug)
    if (gap !== undefined) lines.push(gap)
  }
  return lines
}

/** 三、理由：the matters the agent decided itself (no human words behind it), with one reason each. */
function reasonLines(graph: LoadedGraph, period: Period): string[] {
  const decided: { title: string, reason: string }[] = []
  for (const node of graph.nodes.values()) {
    for (const entry of node.history) {
      if (entry.op !== 'decide' || entry.actor !== 'llm' || entry.relay !== undefined || entry.reason === undefined) continue
      if (!inPeriod(period, entry.at)) continue
      decided.push({ title: node.title, reason: entry.reason })
    }
  }
  return [
    `- agent 自己定了 ${decided.length} 件`,
    ...capped(decided.map(item => `  - ${item.title}：${shortReason(item.reason)}`)),
  ]
}

/** 四、架构：the decisions adopted but not verified, and the ones the period overturned or superseded. */
function architectureLines(graph: LoadedGraph, period: Period): string[] {
  let adopted = 0
  let overturned = 0
  let superseded = 0
  for (const node of graph.nodes.values()) {
    if (node.type === 'decision' && node.status === 'approved' && (node.verification === undefined || node.verification === 'unverified')) adopted += 1
    for (const entry of node.history) {
      if (!inPeriod(period, entry.at)) continue
      if (entry.op === 'supersede') superseded += 1
      if ((entry.op === 'verify' || entry.op === 'status') && entry.to === 'overturned') overturned += 1
    }
  }
  const lines = [`- 已采纳还没验证的决定 ${adopted} 件`]
  if (overturned > 0 || superseded > 0) lines.push(`- 本期被推翻 ${overturned} 件、被取代 ${superseded} 件`)
  return lines
}

/** 在等你回话的：what the asks carry, and whether the drive stands stopped. `graphWhy` names an unreadable graph. */
function waitingLines(asks: AskSummary | undefined, graphWhy: string | undefined, drive: readonly DriveLine[], nowMs: number): string[] {
  const lines: string[] = []
  if (graphWhy !== undefined) lines.push('- 项目图读不到，等你回话的件数不知道')
  else if (asks === undefined) lines.push('- 等你回话的件数不知道（这次调用没有带上）')
  else {
    const { count, oldest } = asks.waiting
    if (count === 0) lines.push('- 等你回话的 0 件')
    else if (oldest === undefined) lines.push(`- 等你回话的 ${count} 件`)
    else {
      const days = Math.max(0, Math.floor((nowMs - Date.parse(oldest)) / 86_400_000))
      lines.push(`- 等你回话的 ${count} 件，最早一件是 ${oldest} 提出的（等了 ${days} 天）`)
    }
  }
  const last = drive.at(-1)
  if (last !== undefined && (last.op === 'pause' || last.op === 'peak-wait' || last.op === 'design-wait')) {
    const why = last.op === 'peak-wait' ? '高峰里停着，等接上' : last.op === 'design-wait' ? '退回设计，等重新放行' : '停着'
    lines.push(`- 自动推进${why}`)
  }
  return lines
}

/** 检查与审查：the checks of the period — how many ran, how many tasks passed the first time, the failures by command. */
function checkLines(checks: readonly VerifiedCheck[], period: Period): string[] {
  const ran = checks.filter(record => inPeriod(period, record.at))
  const firstOfTask = new Map<string, VerifiedCheck>()
  for (const record of ran) {
    for (const task of record.tasks) if (!firstOfTask.has(task)) firstOfTask.set(task, record)
  }
  const firstPass = [...firstOfTask.values()].filter(record => record.passed).length
  const lines = [`- 合入前的检查跑了 ${ran.length} 次，第一次就过 ${firstPass}/${firstOfTask.size}`]
  const byCommand = new Map<string, number>()
  for (const record of ran) {
    if (record.passed) continue
    for (const command of record.detail.commands) {
      if (command.exit === 0) continue
      byCommand.set(command.line, (byCommand.get(command.line) ?? 0) + 1)
    }
  }
  lines.push(...capped([...byCommand].sort(([left], [right]) => (left < right ? -1 : 1)).map(([line, count]) => `  - 没过：${line} × ${count}`)))
  return lines
}

/** The advances of the period that reached the trunk without a passed check, local and remote counted apart. */
function uncheckedAdvances(advances: readonly AdvanceRecord[], period: Period): { local: number, remote: number, floors: readonly string[] } {
  let local = 0
  let remote = 0
  const floors = new Set<string>()
  for (const advance of advances) {
    if (advance.ok !== true || !inPeriod(period, advance.at) || advance.check !== undefined) continue
    if (advance.ref === 'local') local += 1
    else remote += 1
    for (const file of advance.incomingFloor ?? []) floors.add(file)
  }
  return { local, remote, floors: [...floors] }
}

/** Render the four-answers morning report for one period. */
export function fourAnswers(input: FourAnswersInput): string {
  const parsed = input.since === undefined ? Number.NaN : Date.parse(input.since)
  const period: Period = { sinceMs: Number.isFinite(parsed) ? parsed : undefined }
  const graph = 'nodes' in input.graph ? input.graph : undefined
  const unreadable = 'unreadable' in input.graph ? input.graph.unreadable : undefined
  const lines: string[] = [`# 晨报 ${input.period}`]
  const now = hubEntryLines(input.status, 'rules/peak')
  const quota = input.status.find(item => item.id === 'glm/quota')
  if (quota !== undefined) now.push(quota.text, ...(quota.detail ?? []))
  now.push(...ownerLines(input.status, 'execute'))
  if (now.length > 0) lines.push('', '## 现在', ...now)

  lines.push('', '## 一、目标')
  const views = graph === undefined ? [] : userViews(graph)
  if (graph === undefined) lines.push(`- 项目图读不到：${unreadable ?? ''}`)
  else {
    const goals = goalLines(graph, period, input.advances ?? [], views, input.walks, input.walkLimits)
    lines.push(...(goals.length === 0 ? ['- 无进行中的目标'] : goals))
  }

  lines.push('', '## 二、规划')
  lines.push(...(graph === undefined ? ['- 项目图读不到'] : planLines(graph, period, views)))

  lines.push('', '## 三、理由')
  lines.push(...(graph === undefined ? ['- 项目图读不到'] : reasonLines(graph, period)))

  lines.push('', '## 四、架构')
  lines.push(...(graph === undefined ? ['- 项目图读不到'] : architectureLines(graph, period)))

  lines.push('', '## 在等你回话的')
  lines.push(...waitingLines(input.asks, graph === undefined ? unreadable : undefined, input.drive ?? [], input.nowMs))

  lines.push('', '## 检查与审查')
  lines.push(...checkLines(input.checks ?? [], period))

  const usage = hubEntryLines(input.status, 'glm/usage')
  lines.push('', '## 花了多少')
  if (input.usage !== undefined) {
    // The 本期 window: the day's spend in the words the /hourness report's 用量（今天） section has always shown (M7 design 0.6 §3.10; the two windows of §13 ③) — the same functions and gap rules, nothing reworded. The 整本 window below is still only the hub's entry.
    const records = input.usage.filter(record => inPeriod(period, record.at))
    lines.push('本期（今天）：')
    lines.push(...(records.length === 0
      ? ['- 无模型调用', ...(input.usageScope ?? [])]
      : usagePanelLines(usagePanelOf(records, input.pricing, input.problem), { basis: false, scope: input.usageScope ?? [] })))
    lines.push('整本：')
  }
  lines.push(...(usage.length === 0 ? ['- 无模型调用'] : usage))

  const exceptions: string[] = []
  exceptions.push(...hubEntryLines(input.status, 'rules/denials'))
  exceptions.push(...hubEntryLines(input.status, 'rules/lifts'))
  exceptions.push(...hubEntryLines(input.status, 'env/suppressions'))
  exceptions.push(...hubEntryLines(input.status, 'env/timeouts'))
  const unchecked = uncheckedAdvances(input.advances ?? [], period)
  if (unchecked.local + unchecked.remote > 0) exceptions.push(`- 没经检查的主干前进：本地 ${unchecked.local} 次、远端 ${unchecked.remote} 次`)
  if (unchecked.floors.length > 0) {
    const names = unchecked.floors.length <= DETAIL_MAX ? unchecked.floors.join('、') : `${unchecked.floors.slice(0, DETAIL_MAX).join('、')}等 ${unchecked.floors.length} 个文件`
    exceptions.push(`- 拉来的提交带着没全审的改动：${names}`)
  }
  if (graph !== undefined) {
    const retros = [...graph.nodes.values()].filter((node) => {
      const first = node.history[0]
      return node.type === 'retro' && first !== undefined && first.op === 'propose' && inPeriod(period, first.at)
    }).length
    if (retros > 0) exceptions.push(`- 新增复盘 ${retros} 件`)
  }
  exceptions.push(...(input.placeholders ?? []))
  lines.push('', '## 例外')
  lines.push(...(exceptions.length === 0 ? ['- 无'] : exceptions))

  // The rule proposals' checks (docs/ORCHESTRATION.md §12): the same section
  // the /hourness report carries after its exceptions, its lines the memory
  // module's own words; the section stands only when something is to say.
  lines.push(...effectCheckLines(input.effects ?? [], input.offsetMinutes ?? 480))

  return lines.join('\n')
}
