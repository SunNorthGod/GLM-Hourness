/**
 * The wake outcome reconciliation (docs/ORCHESTRATION.md §18.10;
 * src/loops/wake.ts): a delivery recorded as `delivered` only says the message
 * reached the session, so the runner matches the turn the wake started — read
 * off the host's `session/event` (rc.3 dsh-session `commit`), whose
 * `turn/end` carries the structured reason the agent loop built (rc.3
 * dsh-agent-loop agent.ts:403–415) — and a turn that ended in error corrects
 * the run: one `loop-wake-failed` record and metric, the entry's last run
 * amended to `failed` / `wake-failed`, one degraded line of the row's health.
 * The three branches are pinned here: the turn errors (the correction is
 * written), the turn completes (nothing is written), no turn of this process
 * started in the window (the delivered account stands, nothing is written).
 *
 * The delivery records' host identity (records.ts `DoneRecord.pid/startedAt/
 * profile`, metrics §4.4 ids and numbers) is pinned on the two roads a
 * delivery reaches the ledger: the host's own receipt (`delivery: 'dsh'`) and
 * the board's own fallback delivery, with a run without a delivery keeping
 * none of the three.
 */
import assert from 'node:assert/strict'
import test from 'node:test'
import type { SessionEventLike, SessionEventOn, SessionLike } from '../src/shared/dsh-min.ts'
import { readState } from '../src/loops/inbox.ts'
import type { LoopEntryDefinition } from '../src/loops/model.ts'
import type { DoneRecord, LoopRecord, WakeFailedRecord } from '../src/loops/records.ts'
import { createTurnTracker, WAKE_TURN_WINDOW_MS, wakeVerdict, type ObservedTurn, type PendingWake } from '../src/loops/wake.ts'
import { fakeSchedule, type FakeSchedule } from './fake-rc3.ts'
import { gitProjectTest, journalTakesRecord, loopWorldOf, type LoopWorld } from './loops-helpers.ts'

const HOLDER = 'session-main'
const ENTRY = 'test.wake'
const AT = Date.parse('2026-11-02T03:00:00.000Z')

/** A session of one id, for the host events the cases feed. */
const sessionOf = (id: string): SessionLike => ({ id, header: {} } as SessionLike)

/** The wake one delivered reminder leaves, delivered at this file's zero. */
const wakeOf = (over: Partial<PendingWake> = {}): PendingWake => ({ entry: ENTRY, run: 'run-0123456789ab', at: '2026-11-02T03:00:00.000Z', deliveredAt: AT, ...over })

/** One turn this process saw start, with its end. */
const turn = (turnNumber: number, startAt: number, end?: { kind: string, code?: string, at: number }): ObservedTurn => ({ turn: turnNumber, startAt, ...(end === undefined ? {} : { end }) })

/** The host's session/event, in the case's hand. */
function fakeOn(): SessionEventOn & { readonly feed: (session: string, type: string, data: unknown, time: number) => void } {
  const listeners: Array<(session: SessionLike, event: SessionEventLike) => void> = []
  const feed = (session: string, type: string, data: unknown, time: number): void => {
    for (const listener of [...listeners]) listener(sessionOf(session), { type, seq: 1, time, data } as SessionEventLike)
  }
  const on = ((event: string, listener: (session: SessionLike, event: SessionEventLike) => void): (() => void) => {
    if (event === 'session/event') listeners.push(listener)
    return () => {
      const at = listeners.indexOf(listener)
      if (at >= 0) listeners.splice(at, 1)
    }
  }) as unknown as SessionEventOn & { readonly feed: (session: string, type: string, data: unknown, time: number) => void }
  return Object.assign(on, { feed })
}

/**
 * A world over the fake schedule service, with the holder session live here,
 * the host events in the case's hand and the profile the row would read off
 * `profileContext`. The daily entry fires a minute after the world's clock,
 * so a case moves the clock over the fire and watches the ledger.
 */
/** The time entry the world's registry hands the runner, waking, daily at the world's first minute. */
const wakeEntry = (): LoopEntryDefinition => ({
  id: ENTRY,
  title: '对账用的叫醒',
  why: '这一项在测试里替插件交的一条到点叫醒，看叫醒的回合结果怎样对账',
  when: { kind: 'daily', time: '03:01', timeZone: 'UTC' },
  action: { kind: 'tell-main', text: 'Look at what happened and say what you did.', wake: true },
})

async function wakeBench(root: string): Promise<{ readonly world: LoopWorld, readonly schedule: FakeSchedule, readonly feed: (type: string, data: unknown, time: number) => void }> {
  const on = fakeOn()
  // The fake's clock is the world's: a receipt's deliveredAt is the world moment of the fire.
  let world: LoopWorld | undefined
  const schedule = fakeSchedule({ now: () => world?.now() ?? AT })
  world = await loopWorldOf(root, {
    entries: [wakeEntry()],
    holder: () => ({ kind: 'ok', session: HOLDER }),
    schedule: () => schedule.service,
    on,
    profile: 'desktop',
    at: AT,
  })
  return { world, schedule, feed: (type, data, time) => on.feed(HOLDER, type, data, time) }
}

/** The single `loop-done` the world's ledger holds, if it holds one. */
function doneOf(world: LoopWorld): DoneRecord | undefined {
  const done = world.records.filter(record => record.kind === 'loop-done')
  return done.length === 1 ? done[0] as DoneRecord : undefined
}

test('tracker: turn starts and ends fold off the host events, and anything else changes nothing', () => {
  const tracker = createTurnTracker()
  const feed = (session: string, type: string, data: unknown, time: number): void => {
    tracker.onEvent(sessionOf(session), { type, seq: 1, time, data } satisfies SessionEventLike)
  }
  feed(HOLDER, 'assistant/message', { text: 'hello' }, AT)
  assert.deepEqual(tracker.turnsOf(HOLDER), [])
  feed(HOLDER, 'turn/start', { turn: 1 }, AT + 10)
  feed(HOLDER, 'turn/end', { turn: 1, reason: { kind: 'error', error: { message: 'no adapter registered for provider "glm-zcode"', code: 'NO_ADAPTER' } } }, AT + 40)
  assert.deepEqual(tracker.turnsOf(HOLDER), [turn(1, AT + 10, { kind: 'error', code: 'NO_ADAPTER', at: AT + 40 })])
  // A turn end whose start this process never saw is not the tracker's to attribute: its beginning predates the process.
  feed(HOLDER, 'turn/end', { turn: 2, reason: { kind: 'completed' } }, AT + 60)
  assert.deepEqual(tracker.turnsOf(HOLDER), [turn(1, AT + 10, { kind: 'error', code: 'NO_ADAPTER', at: AT + 40 })])
  // An event of any other shape (no turn number, no time, a reason that says nothing) changes nothing and does not throw.
  feed(HOLDER, 'turn/start', {}, AT + 70)
  feed(HOLDER, 'turn/start', { turn: 2 }, Number.NaN)
  feed(HOLDER, 'turn/end', { turn: 1, reason: { kind: 'error' } }, AT + 80)
  feed(HOLDER, 'turn/end', { turn: 1, reason: 'completed' }, AT + 90)
  assert.deepEqual(tracker.turnsOf(HOLDER), [turn(1, AT + 10, { kind: 'error', code: 'NO_ADAPTER', at: AT + 40 })])
  // A session without an id is dropped before it reaches the tables.
  tracker.onEvent({ id: '' } as SessionLike, { type: 'turn/start', seq: 2, time: AT, data: { turn: 3 } })
  // A second session keeps its own turns.
  feed('session-other', 'turn/start', { turn: 1 }, AT + 90)
  assert.equal(tracker.turnsOf('session-other').length, 1)
  assert.equal(tracker.turnsOf(HOLDER).length, 1)
  tracker.clear()
  assert.deepEqual(tracker.turnsOf(HOLDER), [])
  assert.deepEqual(tracker.turnsOf('session-other'), [])
})

test('tracker: a session keeps its recent turns and the sessions are capped', () => {
  const tracker = createTurnTracker()
  for (let n = 1; n <= 10; n += 1) tracker.onEvent(sessionOf(HOLDER), { type: 'turn/start', seq: n, time: AT + n, data: { turn: n } })
  const turns = tracker.turnsOf(HOLDER)
  assert.equal(turns.length, 8, 'at most eight turns per session')
  assert.deepEqual(turns.map(item => item.turn), [3, 4, 5, 6, 7, 8, 9, 10], 'the oldest turns go first')
  for (let n = 0; n < 10; n += 1) tracker.onEvent(sessionOf(`session-${n}`), { type: 'turn/start', seq: n, time: AT, data: { turn: 1 } })
  assert.equal(tracker.turnsOf(HOLDER).length, 0, 'a session beyond the eight kept forgets its turns')
  assert.equal(tracker.turnsOf('session-9').length, 1)
})

test('verdict: a turn that ends in error fails the wake, one that completes ends it, a running turn waits, and none is gone', () => {
  const pending = wakeOf()
  // 回合报错: the turn the wake started ended in error; the turn number and the code ride the verdict.
  assert.deepEqual(
    wakeVerdict(pending, [turn(1, AT + 100, { kind: 'error', code: 'NO_ADAPTER', at: AT + 130 })], AT + 200),
    { verdict: 'failed', turn: 1, code: 'NO_ADAPTER' },
  )
  // 回合正常: the turn completed; the delivered account stands and the wake goes.
  assert.deepEqual(
    wakeVerdict(pending, [turn(1, AT + 100, { kind: 'completed', at: AT + 130 })], AT + 200),
    { verdict: 'ok' },
  )
  // The turn is still running: wait for a later tick.
  assert.deepEqual(wakeVerdict(pending, [turn(1, AT + 100)], AT + 200), { verdict: 'waiting' })
  // A turn started before the delivery (a previous run's) is not the wake's.
  assert.deepEqual(wakeVerdict(pending, [turn(1, AT - 100, { kind: 'error', code: 'X', at: AT + 130 })], AT + 200), { verdict: 'waiting' })
  // 找不到回合记录: no turn inside the window yet waits while the window is open.
  assert.deepEqual(wakeVerdict(pending, [], AT + 200), { verdict: 'waiting' })
  // Past the window with no turn: gone, the account stands.
  assert.deepEqual(wakeVerdict(pending, [], AT + WAKE_TURN_WINDOW_MS + 1), { verdict: 'gone' })
  // A turn whose start lies past the window is never the wake's, however it ended.
  assert.deepEqual(
    wakeVerdict(pending, [turn(1, AT + WAKE_TURN_WINDOW_MS + 1, { kind: 'error', code: 'X', at: AT + WAKE_TURN_WINDOW_MS + 2 })], AT + WAKE_TURN_WINDOW_MS + 3),
    { verdict: 'gone' },
  )
})

gitProjectTest('wake: a delivered reminder whose turn ends in error is corrected, and the next delivery takes the line back', async ({ root }) => {
  const { world, schedule, feed } = await wakeBench(root)
  try {
    await world.tick()
    const task = schedule.tasks()[0]
    assert.ok(task !== undefined, 'the reminder is bound')
    // The host delivers at the world's clock: the receipt's deliveredAt is the wake's moment.
    const firedAt = world.now()
    schedule.fire(task.id, { messageId: 'message-wake-1' })
    await world.tick(60_000)
    const delivered = doneOf(world)
    assert.ok(delivered !== undefined && delivered.delivery === 'dsh', 'the delivery is on the ledger')
    // 宿主标识: the delivery record says which process accounted it, ids and numbers (§4.4).
    assert.deepEqual(
      { pid: delivered.pid, profile: delivered.profile, startedAtIsInstant: typeof delivered.startedAt === 'string' && !Number.isNaN(Date.parse(delivered.startedAt)) },
      { pid: 4001, profile: 'desktop', startedAtIsInstant: true },
    )
    assert.equal(world.states.filter(state => state.family.startsWith('loops-wake:')).length, 0, 'no line before a turn is read')
    // The turn the wake started ends in error, as the host's session log carries it (rc.3 agent.ts:415).
    feed('turn/start', { turn: 1 }, firedAt + 100)
    feed('turn/end', { turn: 1, reason: { kind: 'error', error: { message: 'no adapter registered for provider "glm-zcode"', code: 'NO_ADAPTER' } } }, firedAt + 130)
    await world.tick(60_000)
    const corrections = world.records.filter(record => record.kind === 'loop-wake-failed')
    assert.equal(corrections.length, 1, 'one correction, written once')
    const correction = corrections[0] as WakeFailedRecord
    assert.deepEqual(
      { entry: correction.entry, run: correction.run, turn: correction.turn, code: correction.code, messageId: correction.messageId },
      { entry: ENTRY, run: delivered.run, turn: 1, code: 'NO_ADAPTER', messageId: 'message-wake-1' },
    )
    // The delivered loop-done stands; the run's account reads failed / wake-failed, at the run's own moment.
    const state = readState(world.store.paths, world.now())
    assert.equal(state.last[ENTRY]?.run, delivered.run)
    assert.equal(state.last[ENTRY]?.outcome, 'failed')
    assert.equal(state.last[ENTRY]?.reason, 'wake-failed')
    assert.equal(state.last[ENTRY]?.at, new Date(firedAt + 60_000).toISOString())
    const lines = world.states.filter(state => state.family === `loops-wake:${ENTRY}`)
    assert.equal(lines.length, 1)
    assert.equal(lines[0].level, 'degraded')
    assert.ok(lines[0].text?.includes('叫醒失败') === true, 'the row health names the wake failure')
    // The next delivery lands and completes: no second correction, the line goes.
    schedule.fire(schedule.tasks()[0].id, { messageId: 'message-wake-2' })
    const secondAt = Date.parse(schedule.tasks()[0].lastDelivery?.deliveredAt ?? '')
    await world.tick(60_000)
    feed('turn/start', { turn: 2 }, secondAt + 100)
    feed('turn/end', { turn: 2, reason: { kind: 'completed' } }, secondAt + 200)
    await world.tick(60_000)
    assert.equal(world.records.filter(record => record.kind === 'loop-wake-failed').length, 1, 'the completed wake writes no correction')
    const after = readState(world.store.paths, world.now())
    assert.equal(after.last[ENTRY]?.outcome, 'delivered')
    const lastLine = [...world.states].reverse().find(state => state.family === `loops-wake:${ENTRY}`)
    assert.ok(lastLine !== undefined && lastLine.text === undefined, 'the health line goes once the entry delivered again')
  }
  finally {
    await world.runtime.stop()
  }
})

gitProjectTest('wake: a delivered reminder whose turn completes is left alone, and a later error turn is not mistaken for it', async ({ root }) => {
  const { world, schedule, feed } = await wakeBench(root)
  try {
    await world.tick()
    const firedAt = world.now()
    schedule.fire(schedule.tasks()[0].id, { messageId: 'message-ok-1' })
    await world.tick(60_000)
    const delivered = doneOf(world)
    assert.ok(delivered !== undefined)
    // 回合正常: the wake's turn completes; nothing is written.
    feed('turn/start', { turn: 1 }, firedAt + 100)
    feed('turn/end', { turn: 1, reason: { kind: 'completed' } }, firedAt + 300)
    await world.tick(60_000)
    assert.equal(world.records.filter(record => record.kind === 'loop-wake-failed').length, 0)
    assert.equal(world.states.filter(state => state.family.startsWith('loops-wake:')).length, 0)
    // A turn that errors later (the person's own next turn) is not the wake's: the wake was already accounted.
    feed('turn/start', { turn: 2 }, firedAt + 60_000)
    feed('turn/end', { turn: 2, reason: { kind: 'error', error: { message: 'boom', code: 'UNKNOWN' } } }, firedAt + 60_200)
    await world.tick(60_000)
    assert.equal(world.records.filter(record => record.kind === 'loop-wake-failed').length, 0, 'one wake, one verdict, no late misattribution')
    const state = readState(world.store.paths, world.now())
    assert.equal(state.last[ENTRY]?.outcome, 'delivered')
  }
  finally {
    await world.runtime.stop()
  }
})

gitProjectTest('wake: no turn this process saw start in the window leaves the delivered account untouched', async ({ root }) => {
  const { world, schedule, feed } = await wakeBench(root)
  try {
    await world.tick()
    schedule.fire(schedule.tasks()[0].id, { messageId: 'message-gone-1' })
    await world.tick(60_000)
    const delivered = doneOf(world)
    assert.ok(delivered !== undefined)
    // The turn ran in another host's process, or before this one began: nothing observable arrives.
    await world.tick(60_000)
    assert.equal(world.records.filter(record => record.kind === 'loop-wake-failed').length, 0, 'nothing is written while the window waits')
    // 找不到回合记录不改账: past the window, the wake goes without a write.
    await world.tick(WAKE_TURN_WINDOW_MS)
    assert.equal(world.records.filter(record => record.kind === 'loop-wake-failed').length, 0)
    assert.equal(world.states.filter(state => state.family.startsWith('loops-wake:')).length, 0)
    const state = readState(world.store.paths, world.now())
    assert.equal(state.last[ENTRY]?.run, delivered.run)
    assert.equal(state.last[ENTRY]?.outcome, 'delivered')
    // And the gone wake does not come back: an error turn long after is not attributed to it.
    feed('turn/start', { turn: 1 }, world.now())
    feed('turn/end', { turn: 1, reason: { kind: 'error', error: { message: 'boom', code: 'UNKNOWN' } } }, world.now() + 100)
    await world.tick(60_000)
    assert.equal(world.records.filter(record => record.kind === 'loop-wake-failed').length, 0)
  }
  finally {
    await world.runtime.stop()
  }
})

gitProjectTest('stamps: the fallback delivery carries the host identity too, and a run without a delivery carries none of it', async ({ root }) => {
  const { world, schedule } = await wakeBench(root)
  try {
    await world.tick()
    // The host owes a delivery and does not make it: after five minutes the board delivers once itself (design §6.2).
    schedule.due(schedule.tasks()[0].id, new Date(world.now() - 60_000).toISOString())
    await world.tick()
    await world.tick(6 * 60_000)
    const delivered = world.records.filter(record => record.kind === 'loop-done')
    assert.equal(delivered.length, 1)
    const fallback = delivered[0] as DoneRecord
    assert.equal(fallback.delivery, 'followup', 'the board delivered in the host\'s place')
    assert.deepEqual({ pid: fallback.pid, profile: fallback.profile }, { pid: 4001, profile: 'desktop' })
    assert.ok(typeof fallback.startedAt === 'string' && !Number.isNaN(Date.parse(fallback.startedAt)))
    // A run without a delivery carries none of the three fields, and the journal still takes it.
    const held: DoneRecord = { kind: 'loop-done', at: '2026-11-02T03:00:00.000Z', project: root, entry: ENTRY, run: 'run-0123456789ab', outcome: 'held', reason: 'holder-archived' }
    assert.ok(journalTakesRecord(held as LoopRecord))
    assert.equal('pid' in held, false)
  }
  finally {
    await world.runtime.stop()
  }
})
