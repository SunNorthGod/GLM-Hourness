/**
 * The wake outcome reconciliation (docs/ORCHESTRATION.md §18.10): a delivery
 * recorded as `delivered` only says the message reached the session — the turn
 * it started can still end in error. The 2026-11-30 runs did: `loops.
 * unsynced-daily` was delivered into a session whose host had no `glm-zcode`
 * adapter, the turn ended `turn/end` with an error reason within 30 ms, and
 * the board kept both its `delivered` account and its silence.
 *
 * What turns end as, the host publishes on the context event `session/event`
 * (rc.3 dsh-session `commit`, session/src/index.ts:890–907): every durable
 * append reaches the listener synchronously, `turn/end` among them, with the
 * structured reason the loop built (rc.3 dsh-agent-loop agent.ts:403–415,
 * `reason.kind` one of completed, blocked, max-tokens, aborted, error, and
 * for `error` an `error.code` beside the message). The tracker here folds
 * only `turn/start` and `turn/end`; it reads no session storage and no log
 * file.
 *
 * The match is by time, per the holder session: the wake's turn is the first
 * turn started after the delivery reached the session (`lastDelivery.
 * deliveredAt` of the host's receipt, rc.3 dsh-schedule, or the moment of the
 * board's own delivery), inside `WAKE_TURN_WINDOW_MS`. A turn this process
 * never saw start — one that ran in another host's process, or before this
 * process began — is not the wake's: the verdict is `gone`, and the account
 * stands as delivered (docs/FACTS.md records the boundary). Nothing here
 * throws: an event of any other shape changes nothing.
 */
import type { SessionEventLike } from '../shared/dsh-min.ts'

/** How long after the delivery the wake's turn may start and still be the wake's (the revival and the queue of a cold session take seconds, not minutes; a later turn is the person's). */
export const WAKE_TURN_WINDOW_MS = 15 * 60_000

/** How many turns one session keeps; the reconciliation reads back at most one window over them. */
const TURNS_PER_SESSION = 8

/** How many sessions keep turns; the holder moves rarely, and a moved-out session's turns age out. */
const SESSIONS_KEPT = 8

/** One turn this process saw start, with the end it reached (while it has ended). */
export interface ObservedTurn {
  readonly turn: number
  /** When `turn/start` was appended, in the event's clock (whole milliseconds). */
  readonly startAt: number
  readonly end?: { readonly kind: string, readonly code?: string, readonly at: number }
}

/** One delivered wake waiting for the verdict of the turn it started (bind.ts reports it when it records the delivery). */
export interface PendingWake {
  readonly entry: string
  readonly run: string
  /** The `at` of the delivery's `loop-done` record, so an amendment keeps the run's moment. */
  readonly at: string
  /** When the delivery reached the session, in milliseconds (the host receipt's `deliveredAt`, or the board's own delivery moment). */
  readonly deliveredAt: number
  readonly messageId?: string
}

/** What a pending wake came to. `gone` ends it without a write: no turn of this process started in the window, so nothing is observable and the account stands. */
export type WakeVerdict =
  | { readonly verdict: 'waiting' }
  | { readonly verdict: 'failed', readonly turn?: number, readonly code?: string }
  | { readonly verdict: 'ok' }
  | { readonly verdict: 'gone' }

const text = (value: unknown): string | undefined => typeof value === 'string' ? value : undefined

const count = (value: unknown): number | undefined => typeof value === 'number' && Number.isFinite(value) ? value : undefined

const record = (value: unknown): Readonly<Record<string, unknown>> => typeof value === 'object' && value !== null && !Array.isArray(value) ? value as Readonly<Record<string, unknown>> : {}

/**
 * Fold the host's session-log events into the recent turns of each session.
 * The listener is the hot path: anything but `turn/start` and `turn/end`
 * returns after one comparison, and a session beyond the cap forgets its
 * oldest turns.
 */
export interface TurnTracker {
  /** Fold one host event; never throws. */
  onEvent(session: { readonly id: string }, event: SessionEventLike): void
  /** The turns this process saw start in one session, oldest first. */
  turnsOf(sessionId: string): readonly ObservedTurn[]
  /** Forget everything; the row is unloading. */
  clear(): void
}

export function createTurnTracker(): TurnTracker {
  const sessions = new Map<string, ObservedTurn[]>()

  const turnsOf = (sessionId: string): ObservedTurn[] => {
    const known = sessions.get(sessionId)
    if (known !== undefined) return known
    const made: ObservedTurn[] = []
    sessions.set(sessionId, made)
    while (sessions.size > SESSIONS_KEPT) {
      const oldest = sessions.keys().next().value
      if (oldest === undefined) break
      sessions.delete(oldest)
    }
    return made
  }

  return {
    onEvent(session, event) {
      const id = session?.id
      if (typeof id !== 'string' || id === '') return
      const at = count(event?.time)
      if (at === undefined) return
      const data = record(event?.data)
      if (event.type === 'turn/start') {
        const turn = count(data['turn'])
        if (turn === undefined) return
        const turns = turnsOf(id)
        if (turns[turns.length - 1]?.turn === turn) return
        turns.push({ turn, startAt: at })
        while (turns.length > TURNS_PER_SESSION) turns.shift()
        return
      }
      if (event.type !== 'turn/end') return
      const turn = count(data['turn'])
      if (turn === undefined) return
      const reason = record(data['reason'])
      const kind = text(reason['kind']) ?? text(data['reason'])
      if (kind === undefined) return
      const error = record(reason['error'])
      const code = text(error['code'])
      const turns = sessions.get(id)
      if (turns === undefined) return
      // A turn this process did not see start cannot be attributed to a wake: its beginning predates the process.
      let slot = -1
      for (let i = turns.length - 1; i >= 0; i -= 1) {
        const item = turns[i]
        if (item.turn === turn && item.end === undefined) {
          slot = i
          break
        }
      }
      if (slot < 0) return
      const started = turns[slot]
      turns.splice(slot, 1, { ...started, end: { kind, at, ...(code === undefined ? {} : { code }) } })
    },
    turnsOf: sessionId => sessions.get(sessionId) ?? [],
    clear: () => { sessions.clear() },
  }
}

/**
 * What the wake came to, from the turns its session ran. The wake's turn is
 * the first turn started at or after the delivery, within
 * `WAKE_TURN_WINDOW_MS`; one still running (no end yet) keeps the wake
 * waiting for a later tick.
 */
export function wakeVerdict(pending: PendingWake, turns: readonly ObservedTurn[], nowMs: number): WakeVerdict {
  const started = turns.find(item => item.startAt >= pending.deliveredAt && item.startAt <= pending.deliveredAt + WAKE_TURN_WINDOW_MS)
  if (started === undefined) return nowMs - pending.deliveredAt >= WAKE_TURN_WINDOW_MS ? { verdict: 'gone' } : { verdict: 'waiting' }
  if (started.end === undefined) return { verdict: 'waiting' }
  if (started.end.kind !== 'error') return { verdict: 'ok' }
  return { verdict: 'failed', turn: started.turn, ...(started.end.code === undefined ? {} : { code: started.end.code }) }
}
