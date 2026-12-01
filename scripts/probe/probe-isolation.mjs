/**
 * The isolation sweeps' judgment (run-probe.mjs's two real-file assertions,
 * the zc-1202 hardening): whether the lines a run appended to a real journal
 * were written by the run itself. Both assertions used to compare a
 * size/mtime stamp taken before and after the run, so any concurrent GLM
 * session on the machine — on an orchestration machine the lane driving the
 * probe is one — made the check red (lessons C-95fbce, L-f19031, C-861224).
 * The intent is narrower: the sandbox's scenarios must not write the real
 * directories. These pure functions judge the appended lines by writer
 * instead:
 *
 * - a line naming one of the run's own sessions is this run's write and
 *   violates. The usage record carries `sessionId` (src/memory/audit.ts);
 *   the memory and lessons journals carry the record origin `by.session`
 *   and, for a dispatched worker, `by.agent` (src/data/record.ts
 *   ORIGIN_KEYS) — every session-borne write signs itself, so the run's own
 *   session ids (every scenario dump in requests.jsonl carries its
 *   sessionId, probe-llm.mjs) are the filter keys;
 * - a line naming only ids outside the run belongs to another writer's
 *   concurrent append (a desktop session on the same machine) and does not
 *   violate;
 * - a line no id names cannot be attributed — the runner and every scenario
 *   session sign their writes, so an unsigned line is a leak or an unknown
 *   writer — and violates, the strict reading that keeps the sweep a leak
 *   detector (the evidence names it unattributed).
 *
 * "Appended" means line-aligned: the lines the run started with must all
 * still be there unchanged. Append-only journals never rewrite (a sink
 * appends one JSON object per line and never rewrites history,
 * src/memory/audit.ts; the journal append seals and appends,
 * src/data/journal.ts), so a lost or changed line is a rewrite or a
 * truncation and is judged rewritten — the stamp comparison's strength
 * against both, kept.
 */

/** The complete lines of a journal snapshot: everything before the last newline; a tail without one is a write in flight and a reader ignores it (src/data/journal.ts). */
export function completeLines(text) {
  const cut = text.lastIndexOf('\n')
  return cut === -1 ? [] : text.slice(0, cut).split('\n')
}

/** The writer ids a journal line names, in no order: the usage record's `sessionId`, the record origin's `by.session` and `by.agent`. A line that is not a record names none. */
export function writerIdsOf(line) {
  let value
  try {
    value = JSON.parse(line)
  }
  catch {
    return []
  }
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return []
  const ids = []
  if (typeof value.sessionId === 'string' && value.sessionId.length > 0) ids.push(value.sessionId)
  const by = value.by
  if (by !== null && typeof by === 'object' && !Array.isArray(by)) {
    for (const key of ['session', 'agent']) {
      if (typeof by[key] === 'string' && by[key].length > 0) ids.push(by[key])
    }
  }
  return ids
}

/** One appended line's judgment: `own` with the run's session id it named (violates), `foreign` with the other writer's id it named (tolerated), or `unattributed` (no writer named; violates). */
export function judgeLine(line, ownSessionIds) {
  const ids = writerIdsOf(line)
  const own = ids.find(id => ownSessionIds.has(id))
  if (own !== undefined) return { verdict: 'own', id: own }
  return ids.length > 0 ? { verdict: 'foreign', id: ids[0] } : { verdict: 'unattributed' }
}

/**
 * The appended lines of an append-only journal, judged. The snapshot's lines
 * must all still be there unchanged — otherwise the verdict is `rewritten`
 * and nothing is attributed. Every appended line judges per `judgeLine`:
 * `violations` carries the 1-based line numbers of the own and
 * unattributed appends, `foreign` counts the tolerated ones.
 */
export function judgeAppends(before, after, ownSessionIds) {
  const aligned = before.length <= after.length && before.every((line, index) => line === after[index])
  if (!aligned) return { rewritten: true, violations: [], foreign: 0 }
  const violations = []
  let foreign = 0
  for (const [index, line] of after.slice(before.length).entries()) {
    const judgment = judgeLine(line, ownSessionIds)
    if (judgment.verdict === 'foreign') foreign += 1
    else violations.push({ line: before.length + index + 1, verdict: judgment.verdict, ...(judgment.id === undefined ? {} : { id: judgment.id }) })
  }
  return { rewritten: false, violations, foreign }
}

/** The judgment as one evidence fragment: the rewrite, or the foreign count with the own and unattributed lines named (at most five, then a count). */
export function describeAppends(verdict) {
  if (verdict.rewritten) return 'rewritten or truncated mid-run, no line alignment'
  const named = verdict.violations.slice(0, 5).map(entry => `line ${entry.line} ${entry.verdict}${entry.id === undefined ? '' : ` (${entry.id})`}`)
  const more = verdict.violations.length - named.length
  return `${verdict.foreign} append(s) by other sessions, none of this run${named.length > 0 ? `; violations: ${named.join(', ')}${more > 0 ? ` (+${more} more)` : ''}` : ''}`
}
