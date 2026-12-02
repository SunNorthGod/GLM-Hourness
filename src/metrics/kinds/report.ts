/**
 * The morning report's gaps kind (user graph design 0.4.1 §11, §4.5): the
 * four burden counts of one morning generation. The value lists are none —
 * every field is a count — so nothing is owned by a sibling design here.
 */
import type { ReportBodies } from '../../shared/metrics.ts'
import type { BodiesOf, Equal, Expect, KindTable } from '../schema.ts'

const TABLES = [
  { name: 'report.user-gaps', fields: [
    { name: 'unserved', type: 'int' },
    { name: 'orphan', type: 'int' },
    { name: 'failed', type: 'int' },
    { name: 'outdated', type: 'int' },
  ] },
] as const satisfies readonly KindTable[]

type Tables = typeof TABLES
const tablesMatchReportBodies: Expect<Equal<BodiesOf<Tables>, ReportBodies>> = true
void tablesMatchReportBodies

export const REPORT_KINDS: readonly KindTable[] = TABLES
