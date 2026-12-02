/**
 * The loop board's metric events (loop board design 0.6 §6.10; metrics
 * design §4.5, §6.2, §12 step 6): every record the board writes hands one
 * event to the metrics journal at the same moment — the run pairs and the
 * things that happen beside a run. The board wrote its own
 * `.llm/loops/runs.jsonl` until the stream landed; the journal is the record
 * now, and the readers of run history read it back with
 * `readLog(root, {from, to})`: `recentRecords` for the page's last runs,
 * the two weekly lists' facts (records.ts `runEvents`). A `state.json`
 * rebuild path stays unbuilt. A failing write never reaches the run: the
 * metrics row counts its own losses (§5.1), the run goes on.
 */
import type { EmittedEvent } from '../shared/metrics.ts'
import type { LoopRecord } from './records.ts'

/** The board event as the journal's closed vocabulary holds it. */
export function metricEventOf(record: LoopRecord): EmittedEvent | undefined {
  switch (record.kind) {
    case 'loop-fired':
      return {
        k: 'loop-fired',
        by: 'loops',
        body: {
          entry: record.entry,
          run: record.run,
          source: record.source,
          ...(record.plugin === undefined ? {} : { plugin: record.plugin }),
          ...(record.row === undefined ? {} : { row: record.row }),
          trigger: {
            kind: record.trigger.kind,
            ...(record.trigger.event === undefined ? {} : { event: record.trigger.event }),
            ...(record.trigger.occurrenceAt === undefined ? {} : { occurrenceAt: record.trigger.occurrenceAt }),
          },
          events: record.events,
          ...(record.cause === undefined ? {} : { cause: record.cause }),
          ...(record.late === true ? { late: true } : {}),
        },
      }
    case 'loop-done':
      return {
        k: 'loop-done',
        by: 'loops',
        body: {
          entry: record.entry,
          run: record.run,
          outcome: record.outcome,
          ...(record.reason === undefined ? {} : { reason: record.reason }),
          ...(record.exits === undefined ? {} : { exits: record.exits }),
          ...(record.durationMs === undefined ? {} : { durationMs: record.durationMs }),
          ...(record.outputBytes === undefined ? {} : { outputBytes: record.outputBytes }),
          ...(record.delivery === undefined ? {} : { delivery: record.delivery }),
          ...(record.messageId === undefined ? {} : { messageId: record.messageId }),
          ...(record.pid === undefined ? {} : { pid: record.pid }),
          ...(record.startedAt === undefined ? {} : { startedAt: record.startedAt }),
          ...(record.profile === undefined ? {} : { profile: record.profile }),
        },
      }
    case 'loop-wake-failed':
      return {
        k: 'loop-wake-failed',
        by: 'loops',
        body: {
          entry: record.entry,
          run: record.run,
          ...(record.turn === undefined ? {} : { turn: record.turn }),
          ...(record.code === undefined ? {} : { code: record.code }),
          ...(record.messageId === undefined ? {} : { messageId: record.messageId }),
        },
      }
    case 'loop-duplicate':
      return { k: 'loop-duplicate', by: 'loops', body: { event: record.event, key: record.key, from: record.from, firstSeen: record.firstSeen } }
    case 'loop-handover':
      return {
        k: 'loop-handover',
        by: 'loops',
        body: {
          op: record.op,
          pid: record.pid,
          ...(record.session === undefined ? {} : { session: record.session }),
        },
      }
    case 'loop-drift':
      return { k: 'loop-drift', by: 'loops', body: { entry: record.entry, what: record.what } }
    case 'loop-holder':
      return {
        k: 'loop-holder',
        by: 'loops',
        body: {
          ...(record.session === undefined ? {} : { session: record.session }),
          state: record.state,
          ...(record.reason === undefined ? {} : { reason: record.reason }),
        },
      }
    case 'loop-read':
      return { k: 'loop-read', by: 'loops', body: { entry: record.entry, ok: record.ok, ms: record.ms, hit: record.hit } }
    case 'loop-task-delete':
      return {
        k: 'loop-task-delete',
        by: 'loops',
        body: {
          ...(record.entry === undefined ? {} : { entry: record.entry }),
          scheduleId: record.scheduleId,
          why: record.why,
          deleted: record.deleted,
        },
      }
  }
}
