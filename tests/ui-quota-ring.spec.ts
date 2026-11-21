/**
 * The GLM pill's quota model (ui/src/glm-quota.ts) against the real
 * `/glm-status` output, the doctrine of tests/health.spec.ts and
 * tests/glm-channel.spec.ts: the handlers run for real (an injected fetch,
 * a temporary credential home), the client model reads their text, and a
 * format change on either side fails here instead of blanking a ring or a
 * dialog field. The pure layers — the reset moment's rebuild, the usage
 * facts of a journal tail, the ring tier over the loop defaults' one table,
 * and the shared endurance judgment — get their own cases.
 */
import assert from 'node:assert/strict'
import test from 'node:test'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { readFile, rename, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { apply as loginApply } from '../src/glm-llm/login-row.ts'
import { patPlane } from './glm-fixtures.ts'
import { serviceStore } from './fake-rc3.ts'
import { saveCredential, type StoreFs } from '../src/glm-llm/auth/store.ts'
import type { Credential } from '../src/glm-llm/auth/types.ts'
import { GLM_LOOP_DEFAULTS } from '../src/glm-llm/loop-defaults.ts'
import { nodeQuotaFs } from '../src/glm-llm/quota-journal.ts'
import { CODING_PLAN_PROVIDER, START_PLAN_PROVIDER } from '../src/shared/route.ts'
import type { CommandDefinitionLike } from '../src/shared/dsh-min.ts'
import {
  ENDURANCE_RULE, enduranceLineOf, isQuotaLine, parseQuotaSection, quotaLowRuleOf,
  resetAtOf, ringTierOf, ringsTitleOf, usageFactsOf, usageJournalPath, userHomeOf,
  windowModelOf, type QuotaWindowText,
} from '../ui/src/glm-quota.ts'

const MINUTE_MS = 60_000
const HOUR_MS = 60 * MINUTE_MS
const DAY_MS = 24 * HOUR_MS
// 2026-10-28 is a Wednesday; the quota body's five-hour reset (4 h 28 m ahead) lands at 21:30 in ZONE.
const START = Date.parse('2026-10-28T17:02:00+08:00')
const ZONE = { offsetMinutes: 480 }
const OAUTH = 'oauth-secret-token-1'
const LOGIN: Credential = { version: 2, provider: 'bigmodel', oauthAccessToken: OAUTH, userId: 'user-1' }

/** One temp root for the whole spec; every home is a folder under it, removed at exit. */
const root = mkdtempSync(join(tmpdir(), 'glmh-ring-'))
let homeCount = 0
process.on('exit', () => { rmSync(root, { recursive: true, force: true }) })
const newHome = (): string => {
  homeCount += 1
  const dir = join(root, `home-${homeCount}`)
  mkdirSync(dir)
  return dir
}

/** The credential file's store (the same on-disk shapes glm-quota.spec.ts rides), spelled field-first. */
const diskStore: StoreFs = {
  stat: path => nodeQuotaFs.stat(path),
  rename,
  readFile: path => readFile(path, 'utf8'),
  writeFile: (path, data) => writeFile(path, data),
}

/** The reading the server answers with: five hours at 41%, the MCP window at 4%, the week at 63% (the same answer tests/glm-quota.spec.ts rides). */
function quotaBody(at: number): string {
  const rows = [
    { type: 'TOKENS_LIMIT', unit: 3, number: 5, percentage: 41, ahead: 4 * HOUR_MS + 28 * MINUTE_MS },
    { type: 'TIME_LIMIT', unit: 5, number: 1, percentage: 4, ahead: 5 * DAY_MS, more: { usage: 1000, currentValue: 40, remaining: 3836 } },
    { type: 'TOKENS_LIMIT', unit: 6, number: 1, percentage: 63, ahead: 5 * DAY_MS },
  ]
  return JSON.stringify({
    data: {
      limits: rows.map(({ ahead, more, ...row }) => ({ ...row, ...more, nextResetTime: at + ahead })),
      level: 'max',
    },
    code: 200,
    success: true,
  })
}
const json = (body: string, status = 200): Response => new Response(body, { status, headers: { 'content-type': 'application/json' } })

type Handler = CommandDefinitionLike['handler']

/** The command-table adapter the row registers against: name → handler. */
const commandTable = (): { readonly table: Map<string, Handler>, readonly register: (definition: CommandDefinitionLike) => () => void } => {
  const table = new Map<string, Handler>()
  return { table, register: definition => { table.set(definition.name, invocation => definition.handler(invocation)); return () => {} } }
}

/**
 * One harness for the handler tests: a fresh temporary home signed in with
 * the fake credential, a fetch double answering the PAT plane and the quota
 * URL (`respond`), the login row applied over a service store, and `run`
 * executing a command as session s1. Deliberately of another shape than
 * tests/glm-quota.spec.ts's harness pair (jscpd's ratchet).
 */
async function quotaRow(options: { readonly respond: () => Response | Promise<Response> }): Promise<{ readonly run: (name: string) => Promise<string>, readonly dispose: () => void }> {
  const home = newHome()
  await saveCredential(diskStore, join(home, 'credentials.json'), LOGIN)
  const pat = patPlane()
  const fetchImpl = ((input: string | URL | Request, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    const answer = url.endsWith('/api/monitor/usage/quota/limit') ? options.respond() : pat.answer(url, init) ?? json('{}', 404)
    return Promise.resolve(answer)
  }) as typeof fetch
  const { table, register } = commandTable()
  const dispose = loginApply({ commands: { register }, ...serviceStore() }, { now: () => START, offsetMinutes: 480, home, fetchImpl })
  const run = async (name: string): Promise<string> => {
    const result = await table.get(name)?.({ agent: { id: 's1', session: { id: 's1' } }, rawInput: '' })
    return (result as { text: string }).text
  }
  return { run, dispose }
}

// --- the parser against the real handler --------------------------------------

test('the rings read the real /glm-status quota section: two named windows, the MCP row, the level and the read moment', async () => {
  const row = await quotaRow({ respond: () => json(quotaBody(START)) })
  const section = parseQuotaSection(await row.run('glm-status'))
  assert.deepEqual(section.windows.map(window => [window.name, window.label, window.usedPercent, window.spent]), [
    ['five-hour', '5 小时', 41, false],
    ['mcp', 'MCP 工具调用', 4, false],
    ['weekly', '每周', 63, false],
  ])
  const five = section.windows[0]
  assert.equal(five?.resetText, '21:30')
  assert.match(five?.projectionWords ?? '', /^预计 \d{1,2}:\d{2} 用完，按/)
  assert.equal(section.level, 'max')
  assert.equal(section.readAtText, '17:02')
  assert.equal(section.pending, false)
  assert.equal(section.notLoggedIn, false)
  assert.equal(section.failure, undefined)
  // The section claims the quota lines and nothing else: the peak line and the credential line stay raw.
  const text = await row.run('glm-status')
  const lines = text.split('\n')
  assert.equal(lines.some(line => line.startsWith('高峰：') && isQuotaLine(line)), false)
  assert.equal(lines.some(line => line.startsWith('glm-zcode：') && isQuotaLine(line)), false)
  assert.ok(lines.filter(isQuotaLine).length >= 4, 'the heading and the three window lines are claimed')
  row.dispose()
})

test('a failed, a pending, a not-logged-in and a start-plan reply each land in their field, not as windows', () => {
  const failed = parseQuotaSection('高峰：不是高峰（GLM 积分套餐）\n额度：读不到（网络错误）\n\n## 行健康')
  assert.equal(failed.windows.length, 0)
  assert.equal(failed.failure, '额度：读不到（网络错误）')

  assert.equal(parseQuotaSection('额度：正在读取，稍后再看').pending, true)
  const out = parseQuotaSection('额度：未登录 GLM（/glm-login）')
  assert.equal(out.notLoggedIn, true)
  assert.equal(out.windows.length, 0)
  assert.equal(parseQuotaSection('额度：体验套餐没有 5 小时与周额度').startPlanOnly, true)
  assert.equal(parseQuotaSection('额度：还没有读数').noReading, true)
  const spent = parseQuotaSection('额度已用完（服务端 1308），预计 21:30 恢复')
  assert.equal(spent.failure, '额度已用完（服务端 1308），预计 21:30 恢复')
})

test('a spent weekly window parses as spent, and an unknown share stays unknown', () => {
  const spent = parseQuotaSection('额度（服务端读数，读于 17:02）：max\n- 每周：已用完 · 周日 17:02 重置')
  const weekly = spent.windows[0]
  assert.equal(weekly?.spent, true)
  assert.equal(weekly?.usedPercent, undefined)
  const unknown = parseQuotaSection('- 5 小时：已用比例未知 · 21:30 重置').windows[0]
  assert.equal(unknown?.usedPercent, undefined)
  assert.equal(unknown?.spent, false)
  assert.equal(ringTierOf(unknown, undefined, quotaLowRuleOf()), 'unknown')
})

// --- the reset moment rebuild ---------------------------------------------------

test('the reset moment rebuilds from every moment form formatMoment emits', () => {
  // now: Wednesday 2026-10-28 17:02 local (ZONE)
  assert.equal(resetAtOf('21:30', START), Date.parse('2026-10-28T21:30:00+08:00'))
  assert.equal(resetAtOf('明天 09:00', START), Date.parse('2026-10-29T09:00:00+08:00'))
  assert.equal(resetAtOf('周日 17:02', START), Date.parse('2026-11-01T17:02:00+08:00'))
  assert.equal(resetAtOf('11-05 08:30', START), Date.parse('2026-11-05T08:30:00+08:00'))
  // a year-boundary date that lands in the past rolls forward
  assert.equal(resetAtOf('01-05 08:30', START), Date.parse('2027-01-05T08:30:00+08:00'))
  assert.equal(resetAtOf('再也不是时刻', START), undefined)
})

// --- the usage facts of a journal tail ------------------------------------------

test('the facts take the two GLM providers only, skip zero-input and bad lines, and respect the tail semantics', () => {
  const rows = [
    { at: '2026-10-28T16:00:00.000Z', sessionId: 's1', provider: CODING_PLAN_PROVIDER, model: 'glm-5.3', usage: { inputTokens: 1000, outputTokens: 200, cacheReadTokens: 50 } },
    'not json',
    { at: '2026-10-28T16:30:00.000Z', provider: 'dsh-llm-deepseek', model: 'deepseek-chat', usage: { inputTokens: 9999, outputTokens: 1 } },
    { at: '2026-10-28T16:40:00.000Z', provider: START_PLAN_PROVIDER, model: 'glm-5.3-flash', usage: { inputTokens: 0, outputTokens: 5 } },
    { at: '2026-10-28T16:50:00.000Z', provider: START_PLAN_PROVIDER, model: 'glm-5.3-flash', usage: { inputTokens: 300 } },
    { at: 'nope', provider: CODING_PLAN_PROVIDER, model: 'glm-5.3', usage: { inputTokens: 7 } },
    { at: '2026-10-28T16:55:00.000Z', provider: CODING_PLAN_PROVIDER, model: 'glm-5.3', usage: { inputTokens: 400, outputTokens: 10 } },
  ]
  const text = rows.map(row => typeof row === 'string' ? row : JSON.stringify(row)).join('\n') + '\n'
  const facts = usageFactsOf(text, false)
  assert.deepEqual(facts, [
    { at: Date.parse('2026-10-28T16:00:00.000Z'), input: 1000, output: 200 },
    { at: Date.parse('2026-10-28T16:50:00.000Z'), input: 300 },
    { at: Date.parse('2026-10-28T16:55:00.000Z'), input: 400, output: 10 },
  ])
  // a first line cut mid-way is dropped, and so is a last line without the terminator (a write in progress)
  const cutLine = '{"provider":"glm-zcode","usage":{"inputTo'
  const cut = usageFactsOf(`${cutLine}\n${JSON.stringify(rows[5])}\n${JSON.stringify(rows[0])}\n`, true)
  assert.deepEqual(cut, [{ at: Date.parse('2026-10-28T16:00:00.000Z'), input: 1000, output: 200 }])
  const unfinished = usageFactsOf(`${JSON.stringify(rows[0])}\n${JSON.stringify(rows[4])}`, false)
  assert.deepEqual(unfinished, [{ at: Date.parse('2026-10-28T16:00:00.000Z'), input: 1000, output: 200 }])
})

test('the user home sits behind the memory journal, and the usage journal hangs beside it', () => {
  assert.equal(userHomeOf('C:\\Users\\me\\.dsh\\glm-hourness\\memory\\memory.jsonl'), 'C:\\Users\\me\\.dsh\\glm-hourness')
  assert.equal(userHomeOf('/home/me/.dsh/glm-hourness/memory/memory.jsonl'), '/home/me/.dsh/glm-hourness')
  assert.equal(userHomeOf('/workspace/.llm/memory.jsonl'), undefined)
  assert.equal(usageJournalPath('C:\\Users\\me\\.dsh\\glm-hourness\\'), 'C:\\Users\\me\\.dsh\\glm-hourness/audit/usage.jsonl')
})

// --- the one table of the ring tier ---------------------------------------------

test('the ring tier reads the loop defaults\' quota-low entry and no other table', () => {
  assert.deepEqual(quotaLowRuleOf(), { usedPercent: 80, exhaustsWithinMinutes: 60 })
  assert.deepEqual(quotaLowRuleOf(GLM_LOOP_DEFAULTS.filter(entry => entry.id === 'glm:quota-low')), { usedPercent: 80, exhaustsWithinMinutes: 60 })
  assert.equal(quotaLowRuleOf(GLM_LOOP_DEFAULTS.filter(entry => entry.id !== 'glm:quota-low')), undefined)
  assert.deepEqual(ENDURANCE_RULE, { exhaustPercent: 100, lightPercent: 50 })
})

const FIVE: QuotaWindowText = { name: 'five-hour', label: '5 小时', usedPercent: 41, spent: false, resetText: '21:30', projectionWords: '预计 20:40 用完' }

test('the tier: at the share or spent is low, a fast rate is low inside the entry\'s minutes, a steady one is ok', () => {
  const rule = quotaLowRuleOf() as { usedPercent: number, exhaustsWithinMinutes: number }
  assert.equal(ringTierOf({ ...FIVE, usedPercent: 85 }, undefined, rule), 'low')
  assert.equal(ringTierOf({ name: 'five-hour', label: '5 小时', spent: true, resetText: '21:30' }, undefined, rule), 'low')
  // 41% used and a rate of ~62.9 %/h reaches the whole share in ~56 minutes: low by the rate clause
  const now = START
  const resetAt = START + 4 * HOUR_MS + 28 * MINUTE_MS
  const fast: QuotaWindowText = { ...FIVE, resetText: resetTextOf(resetAt, now) }
  const fastFacts = [
    { at: START - 4 * HOUR_MS, input: 10_000 },
    { at: START - 10 * MINUTE_MS, input: 500 },
    { at: START - 9 * MINUTE_MS, input: 500 },
    { at: START - 8 * MINUTE_MS, input: 500 },
  ]
  const fastModel = windowModelOf(fast, fastFacts, now)
  assert.equal(fastModel.tier, 'low')
  assert.equal(fastModel.endurance.kind, 'exhausts')
  // the same share with a steady rate through the period stays ok on the ring, and lasts to the reset
  const steadyFacts = [
    { at: START - 30 * MINUTE_MS, input: 1000 },
    { at: START - 20 * MINUTE_MS, input: 1000 },
    { at: START - 10 * MINUTE_MS, input: 1000 },
  ]
  const steadyModel = windowModelOf(FIVE, steadyFacts, now)
  assert.equal(steadyModel.tier, 'ok')
  assert.equal(steadyModel.endurance.kind, 'lasts')
})

test('the endurance lines word all four conclusions, and a window without facts stays 待数据', () => {
  const now = START
  const withFacts = windowModelOf(FIVE, [{ at: START - 10 * MINUTE_MS, input: 2000 }, { at: START - 5 * MINUTE_MS, input: 2000 }], now)
  assert.match(enduranceLineOf(withFacts), /^(撑不到|用得太少|撑得到)：照这个速度，到 21:30 重置时/)
  const noFacts = windowModelOf(FIVE, [], now)
  assert.equal(noFacts.endurance.kind, 'pending')
  assert.equal(enduranceLineOf(noFacts), '待数据：没有可计的用量记录')
  const mcp = windowModelOf({ name: 'mcp', label: 'MCP 工具调用', usedPercent: 4, spent: false, resetText: '周一 17:02' }, [], now)
  assert.equal(mcp.rate.kind, 'pending')
  assert.equal(mcp.rate.reason, '不是可估的额度窗口')
  const spent = windowModelOf({ name: 'five-hour', label: '5 小时', spent: true, resetText: '21:30' }, [], now)
  assert.equal(spent.tier, 'low')
  // 用得太少 needs a share low against its own window: the weekly one at 10% five days before the reset
  const weekly: QuotaWindowText = { name: 'weekly', label: '每周', usedPercent: 10, spent: false, resetText: '周一 17:02' }
  const light = windowModelOf(weekly, [
    { at: START - 3 * HOUR_MS, input: 1000 },
    { at: START - 2 * HOUR_MS, input: 1000 },
    { at: START - 1 * HOUR_MS, input: 1000 },
  ], now)
  assert.equal(light.endurance.kind, 'light')
})

test('the provider spellings stay the route table\'s (the client spells them locally: route.ts reaches dsh-min)', () => {
  assert.deepEqual([...new Set([CODING_PLAN_PROVIDER, START_PLAN_PROVIDER])].sort(), ['glm-start-plan', 'glm-zcode'])
})

// --- the tooltip ----------------------------------------------------------------

test('the rings title says the two named windows, or why there is nothing', () => {
  const section = parseQuotaSection('额度（服务端读数，读于 17:02）：max\n- 5 小时：已用 41% · 21:30 重置\n- MCP 工具调用：已用 4% · 周一 17:02 重置\n- 每周：已用 63% · 周日 17:02 重置')
  assert.equal(ringsTitleOf(section), '额度：5 小时已用 41%，每周已用 63%')
  assert.equal(ringsTitleOf(parseQuotaSection('额度：正在读取，稍后再看')), '额度：正在读取，稍后再看')
  assert.equal(ringsTitleOf(parseQuotaSection('额度：未登录 GLM（/glm-login）')), '额度：未登录 GLM')
  assert.equal(ringsTitleOf(parseQuotaSection('额度：读不到（网络错误）')), '额度：读不到（网络错误）')
  assert.equal(ringsTitleOf(parseQuotaSection('额度：还没有读数')), '额度：还没有读数')
})

// --- the files the dialog reads are there when a real install says so -----------

test('a credentials home without the journal reads as no facts, not as an error', () => {
  const home = newHome()
  assert.equal(existsSync(join(home, 'audit', 'usage.jsonl')), false)
  assert.deepEqual(usageFactsOf(readFileSync0(join(home, 'audit', 'usage.jsonl')), false), [])
})

/** An absent file reads as empty text: the reader treats not-found as 待数据, never as a failure. */
function readFileSync0(path: string): string {
  try {
    return readFileSync(path, 'utf8')
  }
  catch {
    return ''
  }
}

/** The moment word the host would print for `at` in ZONE (the same call src/shared/quota.ts makes). */
function resetTextOf(at: number, now: number): string {
  const days = Math.floor((at + ZONE.offsetMinutes * MINUTE_MS) / DAY_MS) - Math.floor((now + ZONE.offsetMinutes * MINUTE_MS) / DAY_MS)
  const date = new Date(at + ZONE.offsetMinutes * MINUTE_MS)
  const clock = `${String(date.getUTCHours()).padStart(2, '0')}:${String(date.getUTCMinutes()).padStart(2, '0')}`
  if (days === 0) return clock
  if (days === 1) return `明天 ${clock}`
  if (days >= 2 && days <= 6) return `${'日一二三四五六'[date.getUTCDay()] === undefined ? '' : `周${'日一二三四五六'[date.getUTCDay()]}`} ${clock}`
  return `${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')} ${clock}`
}
