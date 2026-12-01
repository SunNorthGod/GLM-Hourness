/**
 * The boards of the projects this host has seen (docs/ORCHESTRATION.md §18.7; loop
 * board design §8.4, §9.3): one store for each project root, and the work the
 * host does for a project when it meets it or when something changes: settle
 * what a read of its files found (store.ts), make `view.json` (view.ts) and say
 * what is wrong to the row's health. Nothing here throws: a project whose files
 * cannot be read is a problem for the health, not for the session.
 *
 * The view carries what the runtime keeps (design §8.4): the last run of every
 * entry, what waits and the main agent's state from the project's
 * `state.json`, and the last runs from the run events of the project's
 * metrics journal (records.ts `recentRecords`, the one reader of them). The runtime itself is
 * not asked: whichever process runs the project writes those files, so every
 * process makes the same view of it.
 *
 * `view.json` is written when its content changes, at most once every 2
 * seconds for a project; a change that comes sooner is written when the 2
 * seconds are over. The moment it was made is not part of the comparison.
 */
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { readFile, unlink } from 'node:fs/promises'
import { basename, join } from 'node:path'
import type { LockEnvironment } from '../data/lock.ts'
import { projectKey } from '../graph/main-agent-holder.ts'
import type { StatusItem } from '../shared/status.ts'
import { readText, writeAtomic, type StoreIo } from '../rules/store.ts'
import { SCRIPT_MAX_BYTES } from './command-text.ts'
import { holderLine, WRITER_HELD_MS, type HolderReason, type HolderStateKind } from './holder.ts'
import { parseJournal, type JournalLine } from './journal.ts'
import { readState, type RuntimeState } from './inbox.ts'
import { notesOf } from './notes.ts'
import type { PersonEntry } from './model.ts'
import { recentRecords, runEvents } from './records.ts'
import type { LoopsRegistry } from './registry.ts'
import { ensureRuntimeDir, openLoopStore, type BoardRead, type LoopStore } from './store.ts'
import { staleEntriesOf, timeoutEntriesOf, type StaleCandidate, type TimeoutCandidate } from './status.ts'
import type { StaleEntry, TimeoutEntry } from './service.ts'
import { attentionOf, buildView, momentText, quotaWaitOfJournal, type HolderView, type LoopsView, type PeakView, type QuotaWaitJournalLine, type ScriptStanding, type ViewRuntime } from './view.ts'

/** How often `view.json` of one project is written at most. */
const VIEW_EVERY_MS = 2_000

/** How many runs the page lists (design §8.2 item 7). */
const RECENT_RUNS = 20

/** How far back the weekly lists' facts reach at least (metrics F33: a 28-day window; an entry older than that is read from its own beginning). */
const FACTS_WINDOW_MS = 28 * 86_400_000

/** The two weekly lists of one project (design §6.11), as the service's readers and the row's status entries hand them out. */
export interface BoardLists {
  readonly stale: readonly StaleEntry[]
  readonly timeouts: readonly TimeoutEntry[]
}

/** When each entry the change record names was added: the earliest add, else the earliest record naming it (an entry the record never names has none). */
function addedAtOf(lines: readonly JournalLine[]): ReadonlyMap<string, string> {
  const added = new Map<string, string>()
  const named = new Map<string, string>()
  for (const line of lines) {
    const record = line.record
    if (record?.id === undefined) continue
    const at = added.get(record.id)
    if (record.op === 'add' && (at === undefined || record.at < at)) added.set(record.id, record.at)
    const seen = named.get(record.id)
    if (seen === undefined || record.at < seen) named.set(record.id, record.at)
  }
  for (const [id, at] of named) if (!added.has(id)) added.set(id, at)
  return added
}

/**
 * The main agent's line of the page head (design §8.2 item 1), from what the
 * runtime last read about the holder session: the words of holder.ts for a
 * state nobody can be told in, and for the first five minutes of `elsewhere`
 * the hand-over that is still going on. The states the home page names
 * (design §8.3) carry their kind on the view; the first five minutes, ok and
 * none stay on the page head only.
 */
export function holderViewOf(known: RuntimeState['holder'], nowMs: number): HolderView | undefined {
  if (known === undefined) return undefined
  const session = known.session === undefined ? {} : { session: known.session }
  if (known.state === 'ok') return { line: '主 Agent 收得到这块板的消息', ...session }
  if (known.state === 'elsewhere' && nowMs - Date.parse(known.at) < WRITER_HELD_MS) return { line: '这块板正交给主 Agent 所在的 DSH 进程', ...session }
  const line = holderLine({ kind: known.state as HolderStateKind, ...(known.reason === undefined ? {} : { reason: known.reason as HolderReason }) })
  if (line === undefined) return undefined
  switch (known.state) {
    case 'archived':
    case 'not-found':
    case 'elsewhere':
    case 'unknown':
      return { line, state: known.state, ...session }
    default:
      return { line, ...session }
  }
}

/** What the runtime of a project has kept and recorded, as the view reads it. */
async function runtimeOf(store: LoopStore, nowMs: number): Promise<ViewRuntime> {
  const state = readState(store.paths, nowMs)
  const holder = holderViewOf(state.holder, nowMs)
  const due = Object.entries(state.due)
  return {
    last: state.last,
    passing: state.passing,
    waiting: Object.keys(state.pending).length + state.held.length + Object.keys(state.deferred).length,
    ...(due.length === 0 ? {} : { next: Object.fromEntries(due.map(([id, armed]) => [id, armed.at])) }),
    records: await recentRecords(store.paths.projectRoot, nowMs, RECENT_RUNS),
    ...(holder === undefined ? {} : { holder }),
  }
}

/**
 * Whether a person's script file is the one they agreed to, read now (design
 * §8.2 item 5, §6.6): reads the file with `readFileSync`, rejects a file over
 * 64 KiB (`SCRIPT_MAX_BYTES`), and checks the bytes' SHA-256 against the digest
 * in the entry, so the page says before the next run what the run would find.
 * Undefined for an entry that runs no script.
 */
export function scriptStandingOf(root: string, entry: PersonEntry): ScriptStanding | undefined {
  if (entry.action.kind !== 'script') return undefined
  let bytes: Buffer
  try {
    bytes = readFileSync(join(root, ...entry.action.script.file.split('/')))
  }
  catch {
    return 'missing'
  }
  if (bytes.length > SCRIPT_MAX_BYTES) return 'too-large'
  return createHash('sha256').update(bytes).digest('hex') === entry.action.script.sha256 ? 'agreed' : 'changed'
}

/** A timer that runs `run` once after `ms` and returns the function that cancels it. */
export type Delay = (run: () => void, ms: number) => () => void

export const realDelay: Delay = (run, ms) => {
  const handle = setTimeout(run, ms)
  // The row's timers never keep the host process alive.
  handle.unref()
  return () => { clearTimeout(handle) }
}

interface BoardsDeps {
  readonly registry: LoopsRegistry
  readonly io: StoreIo
  readonly lock?: LockEnvironment
  readonly delay: Delay
  /** Told when what is wrong with the projects may have changed. */
  readonly changed: () => void
  /**
   * The GLM peak of a project as the view shows it (design §6.9 item 3):
   * undefined while this host has no pricing service at all. The level comes
   * from the rules board's service, the clock from the pricing service.
   */
  readonly peakOf?: (projectRoot: string) => PeakView | undefined
  /**
   * The board's status entries for one project (status hub 0.3 §3.4, §12
   * loops row): the two weekly lists worded, from the row's own status
   * source, so the view and the collector read one computation. Absent in a
   * host without the row status: the view carries none.
   */
  readonly itemsOf?: (projectRoot: string) => readonly StatusItem[]
  /**
   * The quota judgment the view carries (task-7): the reading the pricing
   * service already holds and the pace lines over the usage journal's facts,
   * with the moment it was read at. Machine-level — the caller may cache it
   * across projects — and possibly a refill away, so `show` awaits it and
   * carries on without the section when it fails.
   */
  readonly quotaOf?: (projectRoot: string) => Promise<LoopsView['quota'] | undefined>
}

export interface Boards {
  /** The store of a project root, made once. */
  storeOf(root: string): LoopStore
  /** Settle the project's files, write its `view.json` and note what is wrong; the view made, or undefined when the files could not be read. Never throws. */
  refresh(root: string): Promise<LoopsView | undefined>
  /** Write `view.json` again from the files as they read now and from what the runtime kept, without settling: a beat's change of the runtime (design §8.4). Never throws. */
  rewrite(root: string): Promise<void>
  /** The two weekly lists the last settle or rewrite computed for the project (design §6.11); undefined before the first one. */
  listsOf(root: string): BoardLists | undefined
  /** What is wrong with the projects now, one sentence each, naming the project. */
  problems(): readonly string[]
  /** Cancel the writes still waiting. */
  dispose(): void
}

const message = (error: unknown): string => error instanceof Error ? error.message : String(error)

interface Written {
  /** The view without its time, as it was written last. */
  signature: string
  at: number
  /** The latest view not yet written, and the cancel of the timer that will write it. */
  waiting?: { readonly view: LoopsView, readonly cancel: () => void }
}

export function createBoards(deps: BoardsDeps): Boards {
  const stores = new Map<string, LoopStore>()
  const problems = new Map<string, readonly string[]>()
  const written = new Map<string, Written>()
  const listsByRoot = new Map<string, BoardLists>()
  // What decides whether the view changed: everything but the moments — the view's `at`, the items' `asOf` and the quota judgment's `at`, as the rules page's writer zeroes them.
  const signatureOf = (view: LoopsView): string => JSON.stringify({
    ...view,
    at: undefined,
    items: view.items.map(item => ({ ...item, asOf: '' })),
    ...(view.quota === undefined ? {} : { quota: { ...view.quota, at: '' } }),
  })

  function storeOf(root: string): LoopStore {
    let store = stores.get(root)
    if (store === undefined) {
      store = openLoopStore(root, { io: deps.io, table: () => deps.registry.events(), ...(deps.lock === undefined ? {} : { lock: deps.lock }) })
      stores.set(root, store)
    }
    return store
  }

  /** What is wrong with one project in one respect (`kind`): the whole list replaces the one before. */
  function note(root: string, kind: 'files' | 'view' | 'details', lines: readonly string[]): void {
    const key = `${root}\n${kind}`
    const labelled = lines.map(line => `${basename(root)}：${line}`)
    if (JSON.stringify(problems.get(key) ?? []) === JSON.stringify(labelled)) return
    if (labelled.length === 0) problems.delete(key)
    else problems.set(key, labelled)
    deps.changed()
  }

  async function writeNow(root: string, store: LoopStore, view: LoopsView): Promise<void> {
    try {
      await ensureRuntimeDir(store.paths)
      const result = await writeAtomic(store.paths.view, `${JSON.stringify(view, null, 2)}\n`, deps.io)
      if (!result.ok) {
        await unlink(result.temporary).catch(() => {})
        throw new Error('view.json 换不上去（文件正被别处打开）')
      }
      written.set(root, { signature: signatureOf(view), at: deps.io.now() })
      note(root, 'view', [])
    }
    catch (error) {
      note(root, 'view', [`view.json 写不进：${message(error)}`])
    }
  }

  /** Write the view now, or at the end of the 2 seconds the last write started. */
  async function request(root: string, store: LoopStore, view: LoopsView): Promise<void> {
    const known = written.get(root)
    if (known?.signature === signatureOf(view)) {
      known.waiting?.cancel()
      delete known.waiting
      return
    }
    const wait = known === undefined ? 0 : known.at + VIEW_EVERY_MS - deps.io.now()
    if (known === undefined || wait <= 0) {
      known?.waiting?.cancel()
      await writeNow(root, store, view)
      return
    }
    known.waiting?.cancel()
    known.waiting = { view, cancel: deps.delay(() => {
      delete known.waiting
      void writeNow(root, store, view)
    }, wait) }
  }

  /** The two weekly lists (design §6.11): the person's entries and the plugins' against the run facts of the metrics journal. An entry an open `delete` proposal names is not listed as stale — the human has not decided that removal yet. Never throws. */
  async function computeLists(root: string, store: LoopStore, board: BoardRead, nowMs: number): Promise<BoardLists> {
    const person = board.entries.filter(entry => entry.status.kind !== 'deleted')
    const proposals = store.proposals()
    const proposedDelete = new Set([...proposals.values()].flatMap(proposal => proposal.image.status === 'open' && proposal.image.kind === 'delete' ? proposal.image.entries ?? [] : []))
    // A change record that is not there yet names no entry, so none has a provable age: none is stale.
    const added = addedAtOf(parseJournal(readText(store.paths.journal) ?? '').lines)
    const staleCandidates: readonly StaleCandidate[] = person.map(entry => ({ id: entry.id, title: entry.title, addedAt: added.get(entry.id) }))
    const timeoutCandidates: readonly TimeoutCandidate[] = [
      ...deps.registry.entries().map(item => ({ id: item.entry.id, title: item.entry.title })),
      ...person.map(entry => ({ id: entry.id, title: entry.title })),
    ]
    const first = staleCandidates.flatMap(candidate => candidate.addedAt === undefined ? [] : [Date.parse(candidate.addedAt)])
    const fromMs = Math.min(nowMs - FACTS_WINDOW_MS, ...(first.length === 0 ? [nowMs] : first))
    const runs = await runEvents(root, new Date(fromMs).toISOString(), nowMs)
    return {
      stale: staleEntriesOf({ entries: staleCandidates, runs, nowMs, proposedDelete }),
      timeouts: timeoutEntriesOf({ entries: timeoutCandidates, runs, nowMs }),
    }
  }

  /** The quota judgment of the view (task-7): the dep's read, awaited; a failure or nothing to read leaves the section out and says nothing. */
  async function quotaSectionOf(root: string): Promise<LoopsView['quota'] | undefined> {
    if (deps.quotaOf === undefined) return undefined
    try {
      return await deps.quotaOf(root)
    }
    catch {
      return undefined
    }
  }

  /**
   * The quota stop the drive of the project holds (G15, plain-ui 1.3 §4.7
   * item 8 (d)), read from the drive journal the same path derives for every
   * reader (`<root>/.llm/execute`, src/execute/index.ts, src/operate). The
   * rows' tables stay apart — src/loops imports no other row (pinned in
   * tests/loops-registry.spec.ts) — so the board parses the few fields the
   * wait judges from the file itself; the file's owner is
   * src/execute/drive-log.ts. A journal that cannot be read leaves the field
   * out and says nothing.
   */
  async function quotaWaitOf(root: string, nowMs: number): Promise<LoopsView['quotaWait'] | undefined> {
    const lines: QuotaWaitJournalLine[] = []
    try {
      const text = await readFile(join(root, '.llm', 'execute', 'drive.jsonl'), 'utf8')
      for (const raw of text.split('\n')) {
        if (raw.trim() === '') continue
        try {
          lines.push(JSON.parse(raw) as QuotaWaitJournalLine)
        }
        catch {
          // A line that does not parse names no line.
        }
      }
    }
    catch {
      return undefined
    }
    return quotaWaitOfJournal(lines, nowMs)
  }

  /** Make the view from a read of the files and write it; note what is wrong with the files. */
  async function show(root: string, store: LoopStore, board: BoardRead): Promise<LoopsView> {
    const nowMs = deps.io.now()
    const peak = deps.peakOf?.(root)
    // The quota judgment rides every view; a refill that fails leaves it out (task-7).
    const quota = await quotaSectionOf(root)
    // The drive's quota stop rides every view too; an unreadable journal leaves it out.
    const quotaWait = await quotaWaitOf(root, nowMs)
    // Each plugin's entry with what its hand-over's details give for this project; one that cannot be read is said on the row health.
    const read = deps.registry.entries().map(item => ({ item, details: deps.registry.detailsOf(item.entry.id, root) }))
    note(root, 'details', read.flatMap(({ item, details }) => details?.ok === false ? [`「${item.entry.title}」的明细读不到：${details.reason}`] : []))
    const plugin = read.map(({ item, details }) => details === undefined ? item : { ...item, details })
    listsByRoot.set(root, await computeLists(root, store, board, nowMs))
    // The conclusions the main agent recorded, for the entry's small print (design §6.10).
    const notes = new Map<string, readonly string[]>()
    for (const note of notesOf(store.paths)) {
      const lines = notes.get(note.entry) ?? []
      notes.set(note.entry, [...lines, `结论（${momentText(note.at)}，run ${note.run}）：${note.text}`])
    }
    const view = buildView({
      at: new Date(nowMs).toISOString(),
      project: projectKey(root),
      plugin,
      board,
      events: deps.registry.events(),
      runtime: await runtimeOf(store, nowMs),
      ...(peak === undefined ? {} : { peak }),
      // The quota judgment may be a refill away: one that fails leaves the section out and says nothing (task-7).
      ...(quota === undefined ? {} : { quota }),
      ...(quotaWait === undefined ? {} : { quotaWait }),
      ...(deps.itemsOf === undefined ? {} : { items: deps.itemsOf(root) }),
      notes: entry => notes.get(entry),
      checks: entry => deps.registry.checksOf(entry, root),
      scriptStanding: entry => scriptStandingOf(root, entry),
    })
    await request(root, store, view)
    note(root, 'files', attentionOf(board).filter(item => item.degrades).map(item => item.text))
    return view
  }

  async function refresh(root: string): Promise<LoopsView | undefined> {
    try {
      const store = storeOf(root)
      const settled = await store.settle()
      // A busy lock leaves the files as they are: the read shows them as they are.
      return await show(root, store, settled === 'busy' ? store.read() : settled)
    }
    catch (error) {
      note(root, 'files', [`读循环板的文件失败：${message(error)}`])
      return undefined
    }
  }

  async function rewrite(root: string): Promise<void> {
    try {
      const store = storeOf(root)
      await show(root, store, store.read())
    }
    catch (error) {
      note(root, 'files', [`读循环板的文件失败：${message(error)}`])
    }
  }

  return {
    storeOf,
    refresh,
    rewrite,
    listsOf: root => listsByRoot.get(root),
    problems: () => [...problems.values()].flat(),
    dispose() {
      for (const item of written.values()) item.waiting?.cancel()
    },
  }
}
