/**
 * The one remover of the test tree's temporary fixtures (batch zc-1202):
 * a spec's fixture often carries fire-and-forget journal appends (the guard
 * row's violation journal, src/memory/audit.ts — `append rejects its own
 * caller and does not hold up the next one`), and such an append can land
 * while or after the removal runs, re-creating entries inside the tree.
 * rmSync's own retries (maxRetries) ride out a single late write, but their
 * budget ran out once on a loaded machine (guard-scratch-worker.spec, one
 * ENOTEMPTY in a full chain). On win32 the whole removal is retried instead,
 * bounded, with the event loop free between tries so a late append lands and
 * the next pass takes its output away; elsewhere one pass is enough.
 */
import { rmSync } from 'node:fs'

const OUTER_TRIES = 8
const BACKOFF_MS = 250
/** The codes a concurrent writer or a still-open handle produces on Windows. */
const RIDE_OUT = new Set(['ENOTEMPTY', 'EBUSY', 'EPERM'])

const codeOf = (error: unknown): string =>
  typeof error === 'object' && error !== null && 'code' in error && typeof (error as { code: unknown }).code === 'string'
    ? (error as { code: string }).code
    : ''

/**
 * Take a temporary fixture tree down, riding out the fixture's own late
 * writers. Await it in a finally block; a root that is already gone is a
 * no-op (`force`), so a sweeper call after a racing writer exits is safe.
 */
export async function removeRoot(root: string): Promise<void> {
  for (let attempt = 0; ; attempt++) {
    try {
      rmSync(root, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
      return
    }
    catch (error) {
      if (process.platform !== 'win32' || attempt >= OUTER_TRIES - 1 || !RIDE_OUT.has(codeOf(error))) throw error
    }
    await new Promise(done => setTimeout(done, BACKOFF_MS * (attempt + 1)))
  }
}
