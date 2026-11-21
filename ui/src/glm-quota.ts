/**
 * The quota model behind the GLM pill's rings and dialog (goal-2,
 * decision-3). Three readers and the words on top of them:
 *
 *  - `parseQuotaSection` reads the quota section of a `/glm-status` reply
 *    (src/shared/quota.ts `quotaLines`) back into windows with their used
 *    share, reset moment and projection words. This is the glm-ui data mode
 *    of ui/src/channel-model.ts: the text is the projection the host
 *    renders, and parsing it here (instead of a second wire) keeps one
 *    source — a format change on either side fails in
 *    tests/ui-quota-ring.spec.ts, which runs the real handler.
 *  - `usageFactsOf` reads a tail of the usage journal
 *    (`<userHome>/audit/usage.jsonl`) into the usage facts the shared rate
 *    takes (src/shared/quota.ts `QuotaUsageFact`); the path comes from the
 *    memory row's `hournessMemory` projection (`userJournal`), the one
 *    existing carrier of a user-level path to the client, the same way the
 *    lessons page finds its journals. The read is bounded (the caller takes
 *    the same 256 KiB tail the host's QuotaJournal takes) and a bad or
 *    partial line is skipped, never reported.
 *  - `windowModelOf` runs the shared judgment (quotaRateOf,
 *    quotaEnduranceOf) per window and tiers it for the ring.
 *
 * The ring's tier reads the loop board's quota-low entry (`glm:quota-low`)
 * and no other table; the endurance thresholds are this caller's, as the
 * shared layer requires. Pure functions only, no React: the spec runs this
 * file under Node.
 */
import { GLM_LOOP_DEFAULTS } from '../../src/glm-llm/loop-defaults.ts'
import type { ChannelLoopDefault } from '../../src/shared/channel-loop.ts'
import {
  quotaEnduranceOf, quotaRateOf,
  type QuotaEndurance, type QuotaEnduranceRule, type QuotaUsageFact,
  type QuotaWindowName, type QuotaWindowRate, type QuotaWindowView,
} from '../../src/shared/quota.ts'

/**
 * The two GLM provider route ids (src/shared/route.ts `CODING_PLAN_PROVIDER`
 * and `START_PLAN_PROVIDER`). They are spelled here, not imported: route.ts
 * types its sessionRoute against dsh-min, and dsh-min imports Node builtins,
 * which the client compile has no types for — every file this module reaches
 * must be free of them. tests/ui-quota-ring.spec.ts pins both spellings to
 * the real route exports, so a drift fails there.
 */
const GLM_PROVIDERS: ReadonlySet<string> = new Set(['glm-zcode', 'glm-start-plan'])

const MINUTE_MS = 60_000
const HOUR_MS = 60 * MINUTE_MS
const DAY_MS = 24 * HOUR_MS

/** One quota window as the reply text states it. */
export interface QuotaWindowText {
  readonly name: QuotaWindowName
  /** The label the text used, verbatim. */
  readonly label: string
  /** undefined when the text said 已用比例未知. */
  readonly usedPercent?: number
  /** 已用完. */
  readonly spent: boolean
  /** The moment words before 重置 (「21:30」「明天 09:00」「周日 17:02」「11-28 09:00」). */
  readonly resetText?: string
  /** The words after the share and the reset, verbatim. */
  readonly projectionWords?: string
}

/** The quota section of one reply, as fields. */
export interface QuotaSectionText {
  readonly windows: readonly QuotaWindowText[]
  /** The level word after the reading heading's colon. */
  readonly level?: string
  /** The moment word of 读于 in the reading heading. */
  readonly readAtText?: string
  /** 额度：正在读取，稍后再看. */
  readonly pending: boolean
  /** 额度：未登录 GLM（/glm-login）. */
  readonly notLoggedIn: boolean
  /** 额度：体验套餐没有 5 小时与周额度. */
  readonly startPlanOnly: boolean
  /** 额度：还没有读数. */
  readonly noReading: boolean
  /** The first other 额度 line (a failure, or 额度已用完 with the server code), verbatim. */
  readonly failure?: string
}

/** The window line `- <label>：<share> · <reset> · <projection>`, or undefined when the label is not a quota window's. */
function windowLineOf(body: string): QuotaWindowText | undefined {
  const colon = body.indexOf('：')
  if (colon <= 0) return undefined
  const label = body.slice(0, colon)
  const name = WINDOW_LABELS.find(([pattern]) => pattern.test(label))?.[1]
  if (name === undefined) return undefined
  let spent = false
  let usedPercent: number | undefined
  let resetText: string | undefined
  const projection: string[] = []
  for (const part of body.slice(colon + 1).split(' · ')) {
    const used = /^已用 (\d{1,3})%$/.exec(part)
    if (used !== null) {
      usedPercent = Math.min(100, Number(used[1]))
      continue
    }
    if (part === '已用完') {
      spent = true
      continue
    }
    if (part === '已用比例未知') continue
    const reset = /^(.+) 重置$/.exec(part)
    if (reset !== null) {
      resetText = reset[1]
      continue
    }
    projection.push(part)
  }
  return {
    name,
    label,
    ...(usedPercent === undefined ? {} : { usedPercent }),
    spent,
    ...(resetText === undefined ? {} : { resetText }),
    ...(projection.length === 0 ? {} : { projectionWords: projection.join(' · ') }),
  }
}

/** The window names by the labels src/glm-llm/quota-parse.ts hands the text (nameWindows). */
const WINDOW_LABELS: ReadonlyArray<readonly [RegExp, QuotaWindowName]> = [
  [/^5 小时/, 'five-hour'],
  [/^每周/, 'weekly'],
  [/^MCP 工具调用/, 'mcp'],
  [/^额度窗口/, 'window'],
]

const READING_HEADING = /^额度（.*?读于 (\d{1,2}:\d{2})）(?:：(.+))?$/u
const PENDING_LINE = '额度：正在读取，稍后再看'
const NO_READING_LINE = '额度：还没有读数'
const NOT_LOGGED_IN_LINE = '额度：未登录 GLM（/glm-login）'
const START_PLAN_ONLY_LINE = '额度：体验套餐没有 5 小时与周额度'

/**
 * The quota section of a `/glm-status` reply (src/shared/quota.ts
 * `quotaLines`): the reading heading, one line per window, the pending,
 * no-reading, not-logged-in and start-plan lines, and any other 额度 line
 * (a failure or the upstream-limit line) as `failure`. Lines the section
 * does not claim — the peak line, the balance line, the health table — are
 * ignored here; the dialog keeps showing them raw.
 */
export function parseQuotaSection(text: string): QuotaSectionText {
  const windows: QuotaWindowText[] = []
  let level: string | undefined
  let readAtText: string | undefined
  let failure: string | undefined
  let pending = false
  let notLoggedIn = false
  let startPlanOnly = false
  let noReading = false
  for (const line of text.split('\n')) {
    if (line.startsWith('- ')) {
      const window = windowLineOf(line.slice(2))
      if (window !== undefined) windows.push(window)
      continue
    }
    const heading = READING_HEADING.exec(line)
    if (heading !== null) {
      readAtText = heading[1]
      level = heading[2]
      continue
    }
    if (line === PENDING_LINE) pending = true
    else if (line === NO_READING_LINE) noReading = true
    else if (line === NOT_LOGGED_IN_LINE) notLoggedIn = true
    else if (line === START_PLAN_ONLY_LINE) startPlanOnly = true
    else if (/^额度/u.test(line) && failure === undefined) failure = line
  }
  return {
    windows,
    ...(level === undefined ? {} : { level }),
    ...(readAtText === undefined ? {} : { readAtText }),
    pending,
    notLoggedIn,
    startPlanOnly,
    noReading,
    ...(failure === undefined ? {} : { failure }),
  }
}

/** Whether a reply line is one the quota section claims (the dialog shows those through its structured block instead). */
export function isQuotaLine(line: string): boolean {
  return /^额度/u.test(line) || (line.startsWith('- ') && windowLineOf(line.slice(2)) !== undefined)
}

/**
 * The reset instant behind a moment word of the text, in the client's local
 * time. The host words the moment in its display zone (src/shared/quota.ts
 * `formatMoment`); desktop host and client share one machine clock, so the
 * local zone is the same one. `HH:MM` is today, `明天 HH:MM` is tomorrow,
 * `周X HH:MM` is two to six days ahead, `MM-DD HH:MM` rolls over the year
 * when the naive date lands in the past.
 */
export function resetAtOf(resetText: string, now: number): number | undefined {
  const clock = (text: string): readonly [number, number] | undefined => {
    const match = /^(\d{1,2}):(\d{2})$/.exec(text)
    return match === null ? undefined : [Number(match[1]), Number(match[2])]
  }
  const at = (base: Date, hours: number, minutes: number): number => {
    const date = new Date(base)
    date.setHours(hours, minutes, 0, 0)
    return date.getTime()
  }
  const base = new Date(now)
  const simple = clock(resetText)
  if (simple !== undefined) return at(base, simple[0], simple[1])
  const tomorrow = /^明天 (\d{1,2}:\d{2})$/u.exec(resetText)
  if (tomorrow !== null) {
    const time = clock(tomorrow[1])
    if (time !== undefined) {
      const date = new Date(base)
      date.setDate(date.getDate() + 1)
      return at(date, time[0], time[1])
    }
  }
  const weekday = /^周([一二三四五六日]) (\d{1,2}:\d{2})$/u.exec(resetText)
  if (weekday !== null) {
    const time = clock(weekday[2])
    const index = '一二三四五六日'.indexOf(weekday[1])
    if (time !== undefined && index >= 0) {
      const ahead = (index + 1 - base.getDay() + 7) % 7
      const date = new Date(base)
      // formatMoment names a weekday only two to six days out; anything closer fell to the two forms above.
      date.setDate(date.getDate() + (ahead < 2 ? ahead + 7 : ahead))
      return at(date, time[0], time[1])
    }
  }
  const dated = /^(\d{1,2})-(\d{1,2}) (\d{1,2}:\d{2})$/u.exec(resetText)
  if (dated !== null) {
    const time = clock(dated[3])
    if (time !== undefined) {
      const date = new Date(base.getFullYear(), Number(dated[1]) - 1, Number(dated[2]))
      let ms = at(date, time[0], time[1])
      if (ms < now - DAY_MS) {
        date.setFullYear(date.getFullYear() + 1)
        ms = at(date, time[0], time[1])
      }
      return ms
    }
  }
  return undefined
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

/**
 * The usage facts in a tail of the usage journal, mapped onto
 * `QuotaUsageFact` the way src/shared/quota.ts describes: the two GLM
 * providers' records only, a record without an input count counts toward no
 * sum, a line that does not parse is skipped. The semantics of a tail are
 * the lessons reader's (ui/src/lessons/source.ts `foldJournalText`): with
 * `firstLineCut` the first line started before the cut and is dropped, and
 * a last line without the terminator is a write in progress and is dropped.
 */
export function usageFactsOf(text: string, firstLineCut: boolean): readonly QuotaUsageFact[] {
  const lines = text.split('\n')
  if (firstLineCut && lines.length > 0) lines.shift()
  if (lines.length > 0 && lines[lines.length - 1] !== '') lines.pop()
  const facts: QuotaUsageFact[] = []
  for (const raw of lines) {
    const line = raw.trim()
    if (line === '') continue
    let record: unknown
    try {
      record = JSON.parse(line)
    }
    catch {
      continue
    }
    if (!isRecord(record) || typeof record.provider !== 'string' || !GLM_PROVIDERS.has(record.provider)) continue
    const usage = isRecord(record.usage) ? record.usage : undefined
    const input = usage?.inputTokens
    if (typeof input !== 'number' || !Number.isFinite(input) || input <= 0) continue
    const at = typeof record.at === 'string' ? Date.parse(record.at) : Number.NaN
    if (!Number.isFinite(at)) continue
    const output = usage?.outputTokens
    facts.push({
      at,
      input,
      ...(typeof output === 'number' && Number.isFinite(output) && output > 0 ? { output } : {}),
    })
  }
  return facts
}

/** The journal path of the facts (src/memory/audit.ts `auditPaths` joins the same way). */
export function usageJournalPath(userHome: string): string {
  return `${userHome.replace(/[\\/]+$/, '')}/audit/usage.jsonl`
}

/**
 * The user-level data directory behind the memory projection's userJournal
 * (`<userHome>/memory/memory.jsonl`), the prefix the usage journal hangs
 * beside; undefined when the path does not end in the memory journal.
 */
export function userHomeOf(userJournal: string): string | undefined {
  const at = userJournal.search(/[\\/]memory[\\/]memory\.jsonl$/u)
  return at > 0 ? userJournal.slice(0, at) : undefined
}

/** The percents of the loop board's quota-low entry — the one table the ring's tier reads. */
export interface QuotaLowRulePercents {
  readonly usedPercent: number
  readonly exhaustsWithinMinutes: number
}

/** The quota-low trigger of the channel's defaults (GLM_LOOP_DEFAULTS, entry `glm:quota-low`); undefined when the defaults carry none. */
export function quotaLowRuleOf(defaults: readonly ChannelLoopDefault[] = GLM_LOOP_DEFAULTS): QuotaLowRulePercents | undefined {
  for (const entry of defaults) {
    if (entry.when.kind === 'quota-low') return { usedPercent: entry.when.usedPercent, exhaustsWithinMinutes: entry.when.exhaustsWithinMinutes }
  }
  return undefined
}

/**
 * The endurance thresholds of the dialog's one-line conclusion. The shared
 * layer leaves both to the caller: at 100 percent of the share at the reset
 * or above it, the window 撑不到 the reset; under 50 percent it will finish
 * early and 用得太少 says so; between the two it lasts.
 */
export const ENDURANCE_RULE: QuotaEnduranceRule = { exhaustPercent: 100, lightPercent: 50 }

/** The length each named window is averaged over (the five-hour window 5 h, the weekly one 7 d); the other windows take no rate. */
const WINDOW_LENGTH_MS: Readonly<Record<'five-hour' | 'weekly', number>> = { 'five-hour': 5 * HOUR_MS, weekly: 7 * DAY_MS }

/** One ring's tier: low by the quota-low table, ok, or unknown for want of a share. */
export type RingTier = 'ok' | 'low' | 'unknown'

/**
 * The tier of one window, from the same table as the loop board's quota-low
 * entry: a spent window or one at the entry's used share is low, and so is
 * one the average rate puts at the whole share within the entry's minutes;
 * a window without a share is unknown, everything else ok.
 */
export function ringTierOf(window: QuotaWindowText, rate: QuotaWindowRate | undefined, rule: QuotaLowRulePercents | undefined): RingTier {
  if (!window.spent && window.usedPercent === undefined) return 'unknown'
  if (window.spent) return 'low'
  const used = window.usedPercent ?? 0
  if (rule === undefined) return used >= 100 ? 'low' : 'ok'
  if (used >= rule.usedPercent) return 'low'
  if (rate !== undefined && rate.kind === 'rate' && rate.percentPerHour > 0) {
    const minutesToFull = (100 - used) / rate.percentPerHour * 60
    if (minutesToFull <= rule.exhaustsWithinMinutes) return 'low'
  }
  return 'ok'
}

/** One window with the shared judgment run on it: the rate, the endurance, and the ring's tier. */
export interface WindowQuotaModel {
  readonly window: QuotaWindowText
  /** The reset instant rebuilt from the moment words; undefined when the text names none (an idle five-hour window). */
  readonly resetAt?: number
  readonly rate: QuotaWindowRate
  readonly endurance: QuotaEndurance
  readonly tier: RingTier
}

/**
 * The model of one window: the parsed text shaped as the view the shared
 * functions take (a `none` projection with no reason — the judgment here
 * reads only the share and the reset), the rate over the window's own
 * length, the endurance against the reset, and the ring's tier. The shared
 * functions word their own 待数据 reasons, and a pending rate stays a
 * pending endurance.
 */
export function windowModelOf(window: QuotaWindowText, facts: readonly QuotaUsageFact[], now: number): WindowQuotaModel {
  const resetAt = window.resetText === undefined ? undefined : resetAtOf(window.resetText, now)
  const usedPercent = window.spent ? 100 : window.usedPercent
  const view: QuotaWindowView = {
    name: window.name,
    label: window.label,
    ...(usedPercent === undefined ? {} : { usedPercent }),
    ...(resetAt === undefined ? {} : { resetAt }),
    projection: { kind: 'none', reason: '' },
  }
  const lengthMs = window.name === 'five-hour' || window.name === 'weekly' ? WINDOW_LENGTH_MS[window.name] : undefined
  const rate: QuotaWindowRate = lengthMs === undefined
    ? { kind: 'pending', reason: '不是可估的额度窗口' }
    : quotaRateOf(view, facts, now, lengthMs)
  return {
    window,
    ...(resetAt === undefined ? {} : { resetAt }),
    rate,
    endurance: quotaEnduranceOf(rate, view, now, ENDURANCE_RULE),
    tier: ringTierOf(window, rate, quotaLowRuleOf()),
  }
}

const percentWords = (value: number): string => `${Math.round(value)}%`

/**
 * The dialog's one-line conclusion of a window, worded here (the shared
 * layer words no reminder): the shared judgment's kind says 撑不到,
 * 用得太少, 撑得到 or 待数据, and the projected share travels with it.
 */
export function enduranceLineOf(model: WindowQuotaModel): string {
  const at = model.window.resetText === undefined ? '到重置时' : `到 ${model.window.resetText} 重置时`
  switch (model.endurance.kind) {
    case 'exhausts': return `撑不到：照这个速度，${at}会用到约 ${percentWords(model.endurance.percentAtReset)}`
    case 'light': return `用得太少：照这个速度，${at}才用到约 ${percentWords(model.endurance.percentAtReset)}`
    case 'lasts': return `撑得到：照这个速度，${at}约 ${percentWords(model.endurance.percentAtReset)}`
    case 'pending': return `待数据：${model.endurance.reason}`
  }
}

/** The pill's tooltip: the two named windows' shares, or why there is nothing to show. */
export function ringsTitleOf(section: QuotaSectionText): string {
  if (section.pending) return PENDING_LINE
  const named = section.windows.filter(window => window.name === 'five-hour' || window.name === 'weekly')
  if (named.length > 0) {
    return `额度：${named.map(window => window.spent
      ? `${window.label}已用完`
      : window.usedPercent === undefined ? `${window.label}余量未知` : `${window.label}已用 ${percentWords(window.usedPercent)}`).join('，')}`
  }
  if (section.notLoggedIn) return '额度：未登录 GLM'
  if (section.failure !== undefined) return section.failure
  if (section.noReading) return NO_READING_LINE
  return '额度：待数据'
}
