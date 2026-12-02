/**
 * The record of what the loop board did (docs/ORCHESTRATION.md §18.9; loop board
 * design 0.6 §6.10): every run writes a pair, `loop-fired` before it runs and
 * `loop-done` when it has an outcome, and the things that happen beside a run
 * (a duplicate event, the run lock changing hands) write one record each. The
 * loop row writes them; what a model says is not a record.
 *
 * They go to the project's metrics journal as their `loop-*` events, mapped in
 * metrics.ts (loop board design 0.6 §6.10; metrics design §12 step 6 — the
 * board's own runs.jsonl is gone), and `recentRecords` is the one place that
 * reads them back, for the page's last runs (F33). No output text of a run
 * is ever written: a record carries how many bytes, not what they said.
 */
import { randomBytes } from 'node:crypto'
import { projectOf } from '../data/project-root.ts'
import { readLog } from '../metrics/read.ts'
import type { ViewRecord } from './view.ts'

/** How a run ended (design §6.10). `held` and `deferred` are told again later with the outcome they reach. */
export type RunOutcome =
  | 'delivered' | 'ran' | 'reported' | 'delegated' | 'skipped' | 'suppressed'
  | 'deferred' | 'blocked' | 'refused' | 'unfinished' | 'held' | 'failed' | 'expired'

/**
 * Why a run ended as it did (design §6.7, §6.9 item 4, §6.10 `reason`): a code
 * of this closed table, never words. The journal's field tables take only
 * id-shaped strings (metrics design §4.4; §1.6, counts and references, not
 * text) and refuse a whole event that holds anything else, so a reason in
 * words would lose the run, and the page's last runs with it. Where the page
 * says a reason it maps the code back to words beside the outcome words
 * (view.ts: `REFUSED_WORDS` and `self-loop`; design §8.5 has the other
 * outcomes in their outcome's words); the message to the main agent and the
 * row's health keep their own text. The skip codes of the rows' own harness
 * actions are in the table too (the memory row's dream pass, the metrics
 * row's self-check), since their producers are this repository's own code
 * and their word set is closed. What
 * another plugin says about its own action or run is its words, so anything
 * not of the table is recorded as `plugin-reason` (`reasonCode`).
 */
export const RUN_REASONS = [
  // held: the holder state's reason (holder.ts) and the ways this process cannot reach the session now (deliver.ts)
  'no-record', 'mode-off', 'holder-archived', 'holder-not-found', 'handover', 'writer-held', 'archive-unreadable', 'holder-unreadable',
  'session-cold', 'no-session-controller', 'row-unloaded',
  // failed: a delivery the host did not take; its words go to the row's health
  'deliver-failed',
  // failed: a delivered wake whose turn ended in error (wake.ts) — the delivery reached the session, the turn it started did not survive
  'wake-failed',
  // delivered: DSH did not deliver a due reminder and the board did (bind.ts)
  'board-delivered',
  // suppressed (inbox.ts)
  'rate', 'groups', 'self-loop',
  // refused (run.ts, and the executor's refusals in script.ts)
  'unadopted', 'script-changed', 'script-missing', 'too-large', 'aborted', 'outside-project', 'check-missing', 'check-changed',
  // the end of a script or a check (run.ts; the executor's crashes in script.ts); `timeout` is also a harness action's limit (harness.ts)
  'timeout', 'spawn', 'signal', 'io', 'rules-unavailable',
  // blocked by the rules board without a rule named (run.ts); a named one records the rule's id (`ruleReason`)
  'rules',
  // a run the rules board queued (run.ts)
  'rules-queue-expired', 'entry-not-adopted',
  // a harness action or a reported run (run.ts)
  'action-missing', 'plugin-reason', 'board-error',
  // skipped by the rows' own harness actions, whose word set is closed: the memory row's dream pass (memory/loop-entry.ts) and the metrics row's self-check (metrics/index.ts)
  'no-project', 'no-transcripts', 'no-candidates', 'settled', 'clean',
  // the board's own peak-end action, by the rows of design §6.9 item 4 (peak.ts, run.ts)
  'peak-no-holder', 'peak-level-unreadable', 'peak-level-inform', 'peak-holder-running', 'peak-holder-idle',
  'peak-drive-paused', 'peak-waiting-human', 'peak-idle-rounds', 'peak-drive-blocked', 'peak-drive-caught-up', 'peak-rerun-expired',
  // an event that cannot run (inbox.ts)
  'undeclared-event', 'event-stale',
  // delegated: the level the rules board reads when a peak starts (run.ts)
  'inform', 'reduce', 'stop',
] as const

export type RunReasonCode = typeof RUN_REASONS[number]

/** The id of a rule that blocked a run, in the rules board's grammar (src/rules/model.ts): `r-…` for a person's rule, `builtin:…` for the code's. */
type RuleRef = `r-${string}` | `builtin:${string}`

/** A run's `reason`: a code of the table, or the id of the rule that blocked it (a reference, id-shaped). */
export type RunReason = RunReasonCode | RuleRef

const CODES: ReadonlySet<string> = new Set(RUN_REASONS)

/** A reason given as text (another plugin's action or reported run): kept when it is a code of the table, else `otherwise`. */
export function reasonCode(text: string | undefined, otherwise: RunReasonCode): RunReasonCode {
  return text !== undefined && CODES.has(text) ? text as RunReasonCode : otherwise
}

/** The rule ids of the rules board (src/rules/model.ts `RULE_ID`, `BUILTIN_ID`). */
const RULE_REF = /^(?:r-[a-z0-9][a-z0-9-]{0,45}|builtin:[a-z0-9][a-z0-9-]{0,40})$/

/** The reason of a blocked run: the rule's id when it is one, else `rules`. */
export function ruleReason(id: string | undefined): RunReason {
  return id !== undefined && RULE_REF.test(id) ? id as RuleRef : 'rules'
}

export interface FiredRecord {
  readonly kind: 'loop-fired'
  readonly at: string
  readonly project: string
  readonly entry: string
  readonly run: string
  readonly source: 'plugin' | 'person'
  readonly plugin?: string
  readonly row?: string
  readonly trigger: { readonly kind: string, readonly event?: string, readonly occurrenceAt?: string }
  /** How many events were merged into this run. */
  readonly events: number
  /** The run whose own execution brought the event in (design §6.7). */
  readonly cause?: string
  readonly late?: boolean
}

export interface DoneRecord {
  readonly kind: 'loop-done'
  readonly at: string
  readonly project: string
  readonly entry: string
  readonly run: string
  readonly outcome: RunOutcome
  readonly reason?: RunReason
  readonly durationMs?: number
  readonly outputBytes?: number
  /** The exit codes of the processes the run started (design §6.10 `exits`); a run that started none has none. */
  readonly exits?: number[]
  readonly delivery?: 'steer' | 'inject' | 'followup' | 'dsh'
  readonly messageId?: string
  /**
   * The process that accounts this delivery (metrics §4.4 shapes: ids and
   * numbers), written by the runner's `record` for every record that carries
   * a `delivery`: its pid, when this runner started running the project, and
   * the DSH profile the host runs under (rc.3 app-boot `ProfileContext.name`),
   * the last only while the host gave one. A delivery another host made and
   * this runner only observed still says this runner's identity: the record
   * is the ledger's, not the deliverer's.
   */
  readonly pid?: number
  readonly startedAt?: string
  readonly profile?: string
}

export interface DuplicateRecord {
  readonly kind: 'loop-duplicate'
  readonly at: string
  readonly project: string
  readonly event: string
  readonly key: string
  readonly from: string
  readonly firstSeen: string
}

/**
 * A delivery the board recorded as `delivered` whose turn ended in error
 * (docs/ORCHESTRATION.md §18.10): the correction the runner writes when the
 * holder session's next turn after the delivery reads `turn/end` with an
 * error reason. The delivered `loop-done` stands — the journal is append-only
 * — and the entry's last run is amended to `failed` / `wake-failed`, so the
 * page and the weekly lists read the wake as the failure it was. `turn` and
 * `code` are the turn number and the error's code as the host gave them;
 * `messageId` is the delivery's.
 */
export interface WakeFailedRecord {
  readonly kind: 'loop-wake-failed'
  readonly at: string
  readonly project: string
  readonly entry: string
  readonly run: string
  readonly turn?: number
  readonly code?: string
  readonly messageId?: string
}

export interface HandoverRecord {
  readonly kind: 'loop-handover'
  readonly at: string
  readonly project: string
  readonly op: 'release' | 'take'
  readonly pid: number
  readonly session?: string
}

/** Somebody changed, deleted or did not deliver a reminder of the board's in DSH (design §6.10). */
export interface DriftRecord {
  readonly kind: 'loop-drift'
  readonly at: string
  readonly project: string
  readonly entry: string
  readonly what: 'edited' | 'deleted' | 'not-delivered' | 'orphan'
}

/** Whether the main agent's session can be told, and why not (design §6.4, §6.10): the one record that says afterwards why messages waited. */
export interface HolderRecord {
  readonly kind: 'loop-holder'
  readonly at: string
  readonly project: string
  readonly session?: string
  readonly state: 'ok' | 'none' | 'archived' | 'not-found' | 'elsewhere' | 'unknown'
  readonly reason?: string
}

/** The board deleted one DSH reminder; the whole text of it is in `removed-tasks.jsonl` and only its id is here (design §6.2, §6.10). */
export interface TaskDeleteRecord {
  readonly kind: 'loop-task-delete'
  readonly at: string
  readonly project: string
  readonly entry?: string
  readonly scheduleId: string
  readonly why: 'moved' | 'entry-gone' | 'duplicate' | 'no-holder' | 'holder-archived' | 'holder-not-found' | 'repair' | 'not-delivered'
  readonly deleted: boolean
}

/** The machine-level runner read the quota once for a channel entry (design §6.10, M6-L5); it goes into the project the event would go to. */
export interface ReadRecord {
  readonly kind: 'loop-read'
  readonly at: string
  readonly project: string
  readonly entry: string
  /** The read gave a reading, no failure, and was not still running. */
  readonly ok: boolean
  readonly ms: number
  /** A window was low by the entry's rule. */
  readonly hit: boolean
}

export type LoopRecord = FiredRecord | DoneRecord | DuplicateRecord | HandoverRecord | WakeFailedRecord | DriftRecord | HolderRecord | TaskDeleteRecord | ReadRecord

/** `run-<12 hex digits>`: one run of one entry, named in both of its records and in the message the main agent gets. */
export function runId(): string {
  return `run-${randomBytes(6).toString('hex')}`
}

/** What a run of one entry begins with (design §6.10), from the entry and the event that triggered it; one place, since a suppressed run writes the same pair. */
export function firedRecord(input: {
  readonly at: string
  readonly project: string
  readonly run: string
  readonly entry: { readonly id: string, readonly when: { readonly kind: string } }
  readonly from: { readonly source: 'plugin' | 'person', readonly plugin?: string, readonly row?: string }
  readonly event?: { readonly event: string, readonly at: string }
  /** A run of the board's own clock: when it should have happened (design §6.10, §6.8). */
  readonly occurrenceAt?: string
  readonly events: number
  readonly cause?: string
  readonly late?: boolean
}): FiredRecord {
  return {
    kind: 'loop-fired',
    at: input.at,
    project: input.project,
    entry: input.entry.id,
    run: input.run,
    source: input.from.source,
    ...(input.from.plugin === undefined ? {} : { plugin: input.from.plugin }),
    ...(input.from.row === undefined ? {} : { row: input.from.row }),
    trigger: {
      kind: input.entry.when.kind,
      ...(input.event === undefined ? {} : { event: input.event.event, occurrenceAt: input.event.at }),
      ...(input.occurrenceAt === undefined || input.event !== undefined ? {} : { occurrenceAt: input.occurrenceAt }),
    },
    events: input.events,
    ...(input.cause === undefined ? {} : { cause: input.cause }),
    ...(input.late === true ? { late: true } : {}),
  }
}

/** `ev-<16 hex digits>`: one line of the inbox. */
export function eventId(): string {
  return `ev-${randomBytes(8).toString('hex')}`
}

/** The records the page's last runs list (design §8.2 item 7): the runs, the events reported again, the DSH reminders the board deleted, in the view's shape. */
type RecentRecord = ViewRecord

/** How far back the last runs are looked for (metrics design F33: the board's readers take a 28-day window). */
const RECENT_DAYS = 28

const DAY_MS = 86_400_000

const text = (value: unknown): string | undefined => typeof value === 'string' ? value : undefined

/** One journal event as a record the page lists, or undefined for every other kind. */
function recentOf(kind: string, at: string, body: Readonly<Record<string, unknown>>): RecentRecord | undefined {
  const entry = text(body['entry'])
  if (kind === 'loop-done') {
    const outcome = text(body['outcome'])
    if (entry === undefined || outcome === undefined) return undefined
    const reason = text(body['reason'])
    const exits = Array.isArray(body['exits']) ? body['exits'].filter((code): code is number => typeof code === 'number') : undefined
    return { kind, at, entry, outcome, ...(reason === undefined ? {} : { reason }), ...(exits === undefined ? {} : { exits }) }
  }
  if (kind === 'loop-duplicate') {
    const event = text(body['event'])
    return event === undefined ? undefined : { kind, at, event }
  }
  if (kind === 'loop-task-delete') {
    const why = text(body['why'])
    if (why === undefined || typeof body['deleted'] !== 'boolean') return undefined
    return { kind, at, ...(entry === undefined ? {} : { entry }), why, deleted: body['deleted'] }
  }
  return undefined
}

/**
 * The latest records the page lists, oldest first, at most `limit`, from the
 * project's metrics journal (`readLog`, so the lines are the ones the
 * journal's own tables accept): one UTC day file at a time, newest first,
 * back at most 28 days, stopping once `limit` are found. Never throws: a
 * journal that is not there or cannot be read has no recent runs.
 */
export async function recentRecords(root: string, nowMs: number, limit: number): Promise<RecentRecord[]> {
  const journal = projectOf(root)?.root ?? root
  const found: RecentRecord[] = []
  try {
    for (let back = 0; back < RECENT_DAYS && found.length < limit; back += 1) {
      const day = new Date(nowMs - back * DAY_MS).toISOString().slice(0, 10)
      const next = new Date(Date.parse(day) + DAY_MS).toISOString().slice(0, 10)
      const { events } = await readLog(journal, { from: day, to: next })
      const ofDay = events.flatMap((event) => {
        const record = recentOf(event.k, event.at, event.body)
        return record === undefined ? [] : [record]
      })
      found.unshift(...ofDay)
    }
  }
  catch {
    // A day file that cannot be read ends the look back; what was found stands.
  }
  return found.slice(-limit)
}

/** One run of one entry, as the weekly lists' facts read it (design §6.11, metrics F33). */
export interface EntryRunEvent {
  readonly kind: 'fired' | 'done'
  /** ISO instant the run fired or ended. */
  readonly at: string
  /** A done's outcome; a fired has none. */
  readonly outcome?: string
}

/**
 * Every run the project's metrics journal holds from `fromIso` to `toMs`, by
 * entry id, in journal order (`readLog` over the whole window: the facts the
 * two weekly lists need, metrics F33 — the board's readers take their kind
 * from the journal). Never throws: a journal that is not there or cannot be
 * read has no run events.
 */
export async function runEvents(root: string, fromIso: string, toMs: number): Promise<ReadonlyMap<string, readonly EntryRunEvent[]>> {
  const journal = projectOf(root)?.root ?? root
  const byEntry = new Map<string, Array<EntryRunEvent>>()
  try {
    const { events } = await readLog(journal, { from: fromIso, to: new Date(toMs).toISOString() })
    for (const event of events) {
      const entry = event.body['entry']
      if (typeof entry !== 'string') continue
      const runs = byEntry.get(entry) ?? []
      if (event.k === 'loop-fired') {
        runs.push({ kind: 'fired', at: event.at })
      }
      else if (event.k === 'loop-done' && typeof event.body['outcome'] === 'string') {
        runs.push({ kind: 'done', at: event.at, outcome: event.body['outcome'] })
      }
      else continue
      byEntry.set(entry, runs)
    }
  }
  catch {
    // A journal that cannot be read ends the look back; what was found stands.
  }
  return byEntry
}