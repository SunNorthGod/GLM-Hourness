/**
 * The user entries of the takeover scan (user-entries design 2026-12-02
 * §2–§8.1): the four kinds' judgements and counter-examples, the usage/cli
 * exclusiveness and the by-id deduplication, the caps with their
 * `truncated` entries, redaction, the 120-code-point cut, the walk-line
 * suggestion, `entries.md`, the scan integration (HEAD and working-tree
 * reads, the 1 MiB fit order), the raw-material section of
 * `review-<n>.md`, the lowest-priority not-taken candidate, the result
 * message's pointer to interview 2b, and the reminder line that only the
 * existing path carries.
 */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import test from 'node:test'
import {
  binNamesOf, collectEntries, entriesCountsLine, entriesMarkdown, ENTRIES_SHOWN, routeTextOf, walkSuggestionOf,
  type ScanEntries, type UserEntry,
} from '../src/bootstrap/entries.ts'
import { packageJsonCandidates, type CommandCandidate } from '../src/bootstrap/extract.ts'
import { ENTRIES_FILE_LINE, INTERVIEW_YIELD, reminderText, WALK_LINE_HINT, type ReminderFacts } from '../src/bootstrap/notice.ts'
import { listAsk, listFull, resultMessage, type FullView, type ListView } from '../src/bootstrap/present.ts'
import { proposalRecordRefusal } from '../src/graph/proposal.ts'
import { scanWorkspace, type ScanOutput } from '../src/bootstrap/scan.ts'

/** The id of an entry text: the first 12 hex digits of its SHA-256, the candidate shape. */
const shaId = (text: string): string => createHash('sha256').update(text).digest('hex').slice(0, 12)

// ---------------------------------------------------------------- in-memory collection

/** collectEntries over a path-to-text table (the pool in key order) and optional candidates. */
const collect = async (files: Readonly<Record<string, string>>, candidates: readonly CommandCandidate[] = []): Promise<{ readonly entries: ScanEntries, readonly truncated: readonly string[] }> =>
  collectEntries({ pool: Object.keys(files), read: path => Promise.resolve(files[path]), candidates })

const manifestOf = (scripts: Readonly<Record<string, string>>): readonly CommandCandidate[] =>
  packageJsonCandidates(JSON.stringify({ scripts, bin: { 'libctl': './bin/libctl.js' } }), 'package.json', 'npm').candidates

const USAGE_README = [
  '# fixture',
  '',
  '## Usage',
  '',
  '```sh',
  '$ libctl import books.csv',
  '$ npm run demo',
  'demo --serve 3',
  'npm run demo --silent',
  '> libctl serve --port 9',
  'plain prose stays out',
  '```',
  '',
  '## 安装',
  '',
  '```sh',
  '$ npm install fixture',
  '```',
  '',
  '## Testing',
  '',
  '```sh',
  '$ npm test',
  '```',
  '',
].join('\n')

test('the usage and cli judgements: fence lines of a matching section, the bin name goes to cli only, the other sections stay out', async () => {
  const { entries, truncated } = await collect({ 'README.md': USAGE_README, 'package.json': '{"bin": {"libctl": "./x.js"}}\n' }, manifestOf({ demo: 'node scripts/demo.js' }))
  assert.deepEqual(truncated, [])
  const usage = entries.items.filter(entry => entry.kind === 'usage')
  const cli = entries.items.filter(entry => entry.kind === 'cli')
  // The bin name wins over the `$`/`>` shape and over the script names.
  assert.deepEqual(cli.map(entry => entry.text), ['libctl import books.csv', 'libctl serve --port 9'])
  // `$`-lines and lines whose first word names a script of the root manifest's `scripts`; `npm run demo --silent` names no script and stays out. A usage line stays as read, prompt marker included.
  assert.deepEqual(usage.map(entry => entry.text), ['$ npm run demo', 'demo --serve 3'])
  for (const entry of [...usage, ...cli]) {
    assert.equal(entry.source.file, 'README.md')
    assert.equal(typeof entry.source.line, 'number')
    assert.equal(entry.id, shaId(entry.text), entry.text)
  }
  assert.deepEqual(entries.usage, { found: 2, listed: 2 })
  assert.deepEqual(entries.cli, { found: 2, listed: 2 })
  assert.deepEqual(entries.route, { found: 0, listed: 0 })
  // The manifest candidate named `demo` is itself an example entry (§2.2's example row).
  assert.deepEqual(entries.example, { found: 1, listed: 1 })
})

test('a README without a matching section or fence gives no entries; a bin-less manifest leaves the lines to usage', async () => {
  const none = await collect({ 'README.md': '# fixture\n\nSome prose.\n\n## Install\n\n```sh\n$ npm install\n```\n' })
  assert.deepEqual(none.entries.items, [])
  assert.deepEqual(none.truncated, [])
  assert.match(entriesMarkdown(none.entries), /\(无\)/)
  const indented = await collect({ 'README.md': '## Usage\n\n    $ npm run demo\n' }, manifestOf({ demo: 'x' }))
  assert.deepEqual(indented.entries.items.filter(entry => entry.kind === 'usage'), [], 'an indented block is not a fenced code block')
  const textFence = await collect({ 'README.md': '## Usage\n\n```text\n$ npm run demo\n```\n' }, manifestOf({ demo: 'x' }))
  assert.deepEqual(textFence.entries.items.filter(entry => entry.kind === 'usage').map(entry => entry.text), ['$ npm run demo'], 'any fenced code block of the section counts')
  const noBin = await collect({ 'README.md': USAGE_README }, packageJsonCandidates(JSON.stringify({ scripts: { demo: 'y' } }), 'package.json', 'npm').candidates)
  assert.deepEqual(noBin.entries.cli, { found: 0, listed: 0 }, 'without `bin` the cli kind is empty')
  assert.equal(noBin.entries.items.filter(entry => entry.kind === 'usage').length, 4, 'the bin lines fall back to usage')
})

test('the takeover deduplicates by id, the first arrival winning', async () => {
  // The same route text read from two conventions is one entry, the pool's first file wins.
  const routeDedup = await collect({ 'pages/a.tsx': 'x\n', 'app/a/page.tsx': 'x\n' })
  const routes = routeDedup.entries.items.filter(entry => entry.kind === 'route')
  assert.equal(routes.length, 1)
  assert.equal(routes[0]?.source.file, 'pages/a.tsx')
  assert.deepEqual(routeDedup.truncated, [])
  // The same README line twice is one entry.
  const twice = await collect({ 'README.md': '## Usage\n\n```sh\n$ npm run demo\n$ npm run demo\n```\n' }, manifestOf({ demo: 'x' }))
  assert.equal(twice.entries.items.filter(entry => entry.text === 'npm run demo').length, 1)
})

test('the routes: five conventions, the mechanical conversion, the [api] prefix, private folders and non-route files stay out', () => {
  assert.equal(routeTextOf('app/page.tsx'), '/')
  assert.equal(routeTextOf('app/books/[id]/page.tsx'), '/books/:id')
  assert.equal(routeTextOf('app/blog/[...slug]/page.tsx'), '/blog/:slug...')
  assert.equal(routeTextOf('app/api/books/route.ts'), '[api] /api/books')
  assert.equal(routeTextOf('app/api/route.ts'), undefined, 'a route file directly under app/api is not an API route of the convention')
  assert.equal(routeTextOf('pages/index.tsx'), '/')
  assert.equal(routeTextOf('pages/books/[id].tsx'), '/books/:id')
  assert.equal(routeTextOf('pages/_app.tsx'), undefined)
  assert.equal(routeTextOf('pages/_components/Button.tsx'), undefined)
  assert.equal(routeTextOf('pages/robots.txt'), '/robots')
  assert.equal(routeTextOf('src/routes/+page.svelte'), '/')
  assert.equal(routeTextOf('src/routes/books/[id]/+page.svelte'), '/books/:id')
  assert.equal(routeTextOf('src/routes/books/+layout.svelte'), undefined, 'only +page files are routes in the SvelteKit convention')
  assert.equal(routeTextOf('src/pages/about.tsx'), '/about')
  // Config-based routers are code files; components and fragments are not entries.
  assert.equal(routeTextOf('src/App.tsx'), undefined)
  assert.equal(routeTextOf('src/components/Page.tsx'), undefined)
  assert.equal(routeTextOf('components/pages/thing.tsx'), undefined)
  assert.equal(routeTextOf('pages/no-extension'), undefined)
})

test('the examples: files directly under the top examples directories and candidates whose name says demo, example or playground', async () => {
  const { entries } = await collect({
    'examples/demo.js': 'x\n',
    'example/run.js': 'x\n',
    'samples/case.js': 'x\n',
    'examples/deep/nested.js': 'x\n',
    '__fixtures__/thing.js': 'x\n',
    'test/example-like.js': 'x\n',
    'vendor/example.js': 'x\n',
  }, manifestOf({ demo: 'node scripts/demo.js', 'playground:dev': 'node scripts/playground.js', test: 'node --test' }))
  const examples = entries.items.filter(entry => entry.kind === 'example')
  assert.deepEqual(examples.map(entry => entry.text), ['示例 examples/demo.js', '示例 example/run.js', '示例 samples/case.js', 'npm run demo', 'npm run playground:dev'])
  assert.deepEqual(examples.map(entry => entry.source.file), ['examples/demo.js', 'example/run.js', 'samples/case.js', 'package.json', 'package.json'])
})

test('the caps: per kind, then the total in the order of §2.2, each over-cap kind named in truncated', async () => {
  const readmeOf = (lines: readonly string[]): string => ['## Usage', '', '```sh', ...lines, '```', ''].join('\n')
  const usage40 = await collect({ 'README.md': readmeOf(Array.from({ length: 40 }, (_, index) => `$ cmd-${index} run`)) })
  assert.deepEqual(usage40.entries.usage, { found: 40, listed: 30 })
  assert.deepEqual(usage40.truncated, ['entries:usage'])
  assert.equal(usage40.entries.items.length, 30)

  const routes = Object.fromEntries(Array.from({ length: 45 }, (_, index) => [`pages/r${index}.tsx`, 'x\n']))
  const route45 = await collect(routes)
  assert.deepEqual(route45.entries.route, { found: 45, listed: 40 })
  assert.deepEqual(route45.truncated, ['entries:route'])

  const examples12 = Object.fromEntries(Array.from({ length: 12 }, (_, index) => [`examples/e${index}.js`, 'x\n']))
  const example12 = await collect(examples12)
  assert.deepEqual(example12.entries.example, { found: 12, listed: 10 })
  assert.deepEqual(example12.truncated, ['entries:example'])

  // 30 usage + 30 cli + 45 routes = 105 found: the total cap stops after 80, the routes keep 20, usage and cli are whole.
  const binReadme = readmeOf([...Array.from({ length: 30 }, (_, index) => `$ usage-${index} run`), ...Array.from({ length: 30 }, (_, index) => `libctl sub-${index}`)])
  const packed = await collect({ 'README.md': binReadme, 'package.json': '{"bin": {"libctl": "./x.js"}}\n', ...routes })
  assert.deepEqual(packed.entries.usage, { found: 30, listed: 30 })
  assert.deepEqual(packed.entries.cli, { found: 30, listed: 30 })
  assert.deepEqual(packed.entries.route, { found: 45, listed: 20 })
  assert.equal(packed.entries.items.length, 80)
  assert.deepEqual(packed.truncated, ['entries:route'])
})

test('texts are redacted and cut at 120 code points with …', async () => {
  const long = `$ deploy --flag ${'x'.repeat(140)}`
  const { entries } = await collect({ 'README.md': `## Usage\n\n\`\`\`sh\n${long}\n$ curl -H "Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.abcdefgh12345678" https://x\n\`\`\`\n` })
  assert.equal(entries.items.length, 2)
  for (const entry of entries.items) {
    const points = [...entry.text]
    assert.ok(points.length <= 120, `${points.length} code points`)
    if (points.length === 120) assert.ok(entry.text.endsWith('…'))
  }
  assert.ok(entries.items.every(entry => !entry.text.includes('eyJhbGciOi')), 'the bearer token is redacted before the text is kept')
  assert.ok(entries.items.some(entry => entry.text.includes('[redacted]')))
})

test('binNamesOf: the object form lists the keys, the string form names the command after the package, neither without bin', () => {
  assert.deepEqual(binNamesOf('{"bin": {"a": "./a.js", "b": "./b.js"}}'), ['a', 'b'])
  assert.deepEqual(binNamesOf('{"name": "libctl", "bin": "./bin.js"}'), ['libctl'])
  assert.deepEqual(binNamesOf('{"bin": "./bin.js"}'), [], 'a string bin without a package name names nothing')
  assert.deepEqual(binNamesOf('{"scripts": {"a": "b"}}'), [])
  assert.deepEqual(binNamesOf('not json'), [])
  assert.deepEqual(binNamesOf(undefined), [])
})

// ---------------------------------------------------------------- the walk line suggestion

const manifestCandidates = (scripts: Readonly<Record<string, string>>): readonly CommandCandidate[] =>
  packageJsonCandidates(JSON.stringify({ scripts }), 'package.json', 'npm').candidates

test('the walk suggestion: exactly one e2e command over the candidates (with their expansions) and the usage lines; none or several suggest nothing', () => {
  assert.deepEqual(walkSuggestionOf(manifestCandidates({ test: 'node --test', 'test:e2e': 'playwright test' }), []), { command: 'npm run test:e2e', line: '`walk 命令 $ npm run test:e2e {flow}`' })
  assert.equal(walkSuggestionOf(manifestCandidates({ test: 'node --test', 'test:e2e': 'playwright test', 'test:cypress': 'cypress run' }), []), undefined, 'two commands hit: which one to walk is the project\'s business')
  assert.equal(walkSuggestionOf(manifestCandidates({ test: 'node --test', lint: 'eslint .' }), []), undefined)
  assert.deepEqual(walkSuggestionOf([], ['$ npx playwright test']), { command: 'npx playwright test', line: '`walk 命令 $ npx playwright test {flow}`' }, 'the usage line\'s `$` prompt is not part of the command')
  assert.equal(walkSuggestionOf([], ['npm run integration tests', 'npm run e2e tests']), undefined)
  assert.equal(walkSuggestionOf([], ['npm run unit tests']), undefined)
})

// ---------------------------------------------------------------- entries.md

test('entries.md: counts and the raw-material sentence at the top, one line per entry with 出处, the walk section when there is a suggestion', async () => {
  const empty = entriesMarkdown((await collect({})).entries)
  assert.match(empty, /# User entries/)
  assert.match(empty, /usage 0, cli 0, route 0, example 0 \(caps: 30\/30\/40\/10\)/)
  assert.match(empty, /raw material, not proposals/)
  assert.match(empty, /\(无\)/)
  assert.ok(!empty.includes('## usage'))

  const { entries } = await collect({ 'README.md': USAGE_README, 'app/books/[id]/page.tsx': 'x\n' }, manifestOf({ demo: 'node scripts/demo.js' }))
  const markdown = entriesMarkdown({ ...entries, walk: { command: 'npm run demo', line: '`walk 命令 $ npm run demo {flow}`' } })
  assert.match(markdown, /## usage\n\n- [0-9a-f]{12} · \$ libctl import books\.csv · 出处 README\.md:6/)
  assert.match(markdown, /## cli\n\n\(none\)/, 'without a package.json in the pool there is no bin and the libctl lines are usage')
  assert.match(markdown, /## route\n\n- [0-9a-f]{12} · \/books\/:id · 出处 app\/books\/\[id\]\/page\.tsx/)
  assert.match(markdown, /`walk 命令 \$ npm run demo \{flow\}`/)
  assert.match(markdown, /Move `\{flow\}` where this project's test runner takes its argument/)
  assert.equal(entriesCountsLine(entries), 'usage 4, cli 0, route 1, example 1 (caps: 30/30/40/10)')
})

// ---------------------------------------------------------------- the scan integration

const temp = mkdtempSync(join(tmpdir(), 'bs-entries-'))
test.after(() => rmSync(temp, { recursive: true, force: true }))
process.env.GIT_CEILING_DIRECTORIES = tmpdir()

const GIT_BASE = ['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', '-c', 'commit.gpgsign=false', '-c', 'init.defaultBranch=main']
const gitRun = (cwd: string, args: readonly string[]): void => { execFileSync('git', [...GIT_BASE, ...args], { cwd }) }
const put = (root: string, files: Readonly<Record<string, string>>): void => {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), text)
  }
}
let fixtureCount = 0
const fixtureOf = async (files: Readonly<Record<string, string>>, commits: boolean): Promise<ScanOutput> => {
  fixtureCount += 1
  const root = join(temp, `r${fixtureCount}`)
  put(root, files)
  gitRun(root, ['init', '-q'])
  if (commits) {
    gitRun(root, ['add', '-A'])
    gitRun(root, ['commit', '-q', '-m', 'first'])
  }
  return scanWorkspace(root, { graphDir: join(root, 'docs', 'graph') })
}

test('the scan carries the entries and the entries.md draft: from HEAD when committed, from the working tree without one', async () => {
  const files = {
    'README.md': USAGE_README,
    'package.json': '{"scripts": {"demo": "node scripts/demo.js"}, "bin": {"libctl": "./x.js"}}\n',
    'app/books/[id]/page.tsx': 'x\n',
    'examples/demo.js': 'x\n',
    'src/a.js': 'export const a = 1\n',
  }
  const head = await fixtureOf(files, true)
  assert.deepEqual(head.scan.entries?.usage, { found: 2, listed: 2 })
  assert.deepEqual(head.scan.entries?.cli, { found: 2, listed: 2 })
  assert.deepEqual(head.scan.entries?.route, { found: 1, listed: 1 })
  // The examples directory's file and the manifest candidate named `demo`.
  assert.deepEqual(head.scan.entries?.example, { found: 2, listed: 2 })
  assert.match(head.entriesMd, /usage 2, cli 2, route 1, example 2/)
  assert.match(head.entriesMd, /出处 README\.md/)
  // Without a commit the pool is the working tree's root files: the README's usage and cli are read, the path table has no routes or example files.
  const tree = await fixtureOf(files, false)
  assert.deepEqual(tree.scan.entries?.usage, { found: 2, listed: 2 })
  assert.deepEqual(tree.scan.entries?.cli, { found: 2, listed: 2 })
  assert.deepEqual(tree.scan.entries?.route, { found: 0, listed: 0 })
  assert.deepEqual(tree.scan.entries?.example, { found: 1, listed: 1 })
  // A repository with no user-entry material still says so, all zeros.
  const plain = await fixtureOf({ 'src/a.js': 'export const a = 1\n' }, true)
  assert.deepEqual(plain.scan.entries?.items, [])
  assert.match(plain.entriesMd, /\(无\)/)
})

test('the 1 MiB fit drops the entries whole, after the docs and before halving the candidates, and says so in truncated', async () => {
  // Two CI files of 3,000 run lines each (each file under the 1 MiB file limit): the candidates alone put scan.json over 1 MiB.
  const runLine = (index: number): string => `      - run: echo ${'a'.repeat(280)}-${index}`
  const ci = (file: string): string => ['jobs:', '  t:', '    steps:', ...Array.from({ length: 3000 }, (_, index) => runLine(index + file.length)), ''].join('\n')
  const output = await fixtureOf({ 'README.md': USAGE_README, '.github/workflows/ci-a.yml': ci('a'), '.github/workflows/ci-b.yml': ci('b'), 'src/a.js': 'export const a = 1\n' }, true)
  const scan = output.scan
  assert.ok(Buffer.byteLength(JSON.stringify(scan)) <= 1024 * 1024, 'the fitted scan.json fits')
  assert.equal(scan.entries, undefined, 'the entries are dropped whole')
  const at = (value: string): number => scan.truncated.indexOf(value)
  assert.ok(at('scan.json') >= 0 && at('entries') > at('scan.json'), `truncated names scan.json before entries: ${scan.truncated.join(', ')}`)
  assert.ok(scan.candidates.length > 0 && scan.candidates.length < 6000, `the candidates were halved, not emptied: ${scan.candidates.length}`)
  // The draft was built before the fit: it still carries the README's entries.
  assert.match(output.entriesMd, /usage 3, cli 0, route 0, example 0/)
})

// ---------------------------------------------------------------- the texts of the takeover

const baseView = (overrides: Partial<ListView> = {}): ListView => ({
  takeover: { id: 'tk-abcdefgh', path: 'existing' },
  anchor: 'goal-1',
  anchorTitle: '这个项目要做成什么',
  round: 1,
  goals: 1,
  tasks: 2,
  done: 0,
  missing: [],
  commands: [],
  changed: 0,
  costs: { hasGateCommand: true, testsMissing: false, limitedCount: 0, runningCount: 0, untriedCount: 0 },
  notTaken: { changed: 0, pending: 2 },
  ...overrides,
})

const fullOf = (view: ListView, overrides: Partial<FullView> = {}): FullView => ({
  ...view,
  summary: '读过',
  nodes: [],
  runs: {},
  statuses: [],
  othersPending: 0,
  pathBasis: '已有项目：1 个代码文件',
  warnings: [],
  walkLines: 0,
  ...overrides,
})

const entryOf = (kind: UserEntry['kind'], text: string, file: string, line?: number): UserEntry =>
  ({ id: '0123456789ab', kind, text, source: { file, ...(line === undefined ? {} : { line }) } })

test('the not-taken candidate for the undrawn entries is the lowest of the conditional ones and passes the record check', () => {
  const withEntries = listAsk(baseView({ entriesFound: 7 }))
  assert.equal(withEntries.notTaken, '读到的用户入口没有画进图，画哪些等访谈')
  const record = { title: withEntries.title, ask: '照这份清单接管「这个项目要做成什么」，可以吗？', form: 'recommend' as const, proposal: withEntries.proposal, reason: withEntries.reason, notTaken: withEntries.notTaken }
  assert.equal(proposalRecordRefusal(record), undefined, proposalRecordRefusal(record)?.message ?? '')
  assert.ok([...withEntries.notTaken].length <= 60)
  // A left-out candidate keeps its priority over the entries one.
  const leftOut = listAsk(baseView({ entriesFound: 7, notTaken: { changed: 0, pending: 2, leftOut: { text: 'node scripts/ship.js', why: '像在发布' } } }))
  assert.match(leftOut.notTaken ?? '', /放进检查：像在发布/)
  assert.notEqual(leftOut.notTaken, '读到的用户入口没有画进图，画哪些等访谈')
  // Without entries the fallback is the plain one, as before.
  const plain = listAsk(baseView())
  assert.match(plain.notTaken ?? '', /没自动开工/)
  const gaps = listAsk(baseView({ takeover: { id: 'tk-abcdefgh', path: 'gaps' }, entriesFound: 7 }))
  assert.equal(gaps.notTaken, '读到的用户入口没有画进图，画哪些等访谈', 'on the gaps path too the entries fact beats the unconditional fallback')
})

test('the result message of an applied takeover points once at entries.md for interview 2b', () => {
  const message = resultMessage('applied', 'tk-abcdefgh', 1, {})
  assert.match(message, /User entries read during the takeover are in \.llm\/bootstrap\/tk-abcdefgh\/entries\.md; when an interview reaches step 2b \(who uses it\), offer your guess from that file\./)
  const noted = resultMessage('noted-list', 'tk-abcdefgh', 1, {})
  assert.ok(!noted.includes('entries.md'))
})

test('the raw-material section of review-<n>.md: counts, at most 20 lines, the rest only counted, the walk-line count when the gate has one', () => {
  const items = [
    entryOf('usage', 'libctl import books.csv', 'README.md', 57),
    entryOf('cli', 'libctl export --format csv', 'README.md', 61),
    entryOf('route', '/books/:id', 'app/books/[id]/page.tsx'),
    entryOf('route', '[api] /api/books', 'app/api/books/route.ts'),
  ]
  const withEntries = fullOf(baseView(), {
    entries: { usage: { found: 4, listed: 4 }, cli: { found: 9, listed: 9 }, route: { found: 12, listed: 12 }, example: { found: 2, listed: 2 }, items: [...items, ...Array.from({ length: 23 }, (_, index) => entryOf('usage', `extra-${index}`, 'README.md', index + 1))] },
    walkLines: 1,
  })
  const file = listFull(withEntries)
  assert.match(file, /## User entries \(raw material, not proposals\)/)
  assert.match(file, /usage 4, cli 9, route 12, example 2 \(caps: 30\/30\/40\/10\)/)
  assert.match(file, /- 0123456789ab \[usage\] `libctl import books\.csv` — README\.md:57/)
  assert.match(file, /- 0123456789ab \[cli\] `libctl export --format csv` — README\.md:61/)
  assert.match(file, /- 0123456789ab \[route\] `\/books\/:id` — app\/books\/\[id\]\/page\.tsx/)
  assert.match(file, /- 0123456789ab \[route\] \[api\] `\/api\/books` — app\/api\/books\/route\.ts/)
  assert.match(file, /- … 7 more, counted above but not listed/)
  assert.match(file, /walk lines in the gate: 1 \(run by the user-graph walk job, not a merge check\)/)
  // At most ENTRIES_SHOWN entry lines in the section.
  assert.equal(file.split('\n').filter(line => /^- [0-9a-f]{12} \[/.test(line)).length, ENTRIES_SHOWN)

  const without = listFull(fullOf(baseView()))
  assert.ok(!without.includes('User entries'))
  const noWalk = listFull(fullOf(baseView(), { entries: { usage: { found: 0, listed: 0 }, cli: { found: 0, listed: 0 }, route: { found: 0, listed: 0 }, example: { found: 0, listed: 0 }, items: [] } }))
  assert.match(noWalk, /## User entries/)
  assert.match(noWalk, /usage 0, cli 0, route 0, example 0/)
  assert.ok(!noWalk.includes('walk lines in the gate'))
})

// ---------------------------------------------------------------- the reminder

const factsOf = (path: ReminderFacts['takeover']['path'], things: ReminderFacts['things'] = {}): ReminderFacts =>
  ({ takeover: { id: 'tk-abcdefgh', path }, history: 1, anchor: 'goal-1', proposed: { total: 0, byType: {} }, missing: [], unchecked: [], things, touchInside: [], rulesWhole: false, testsMissing: false })

test('the entries file line is on the existing path only, and the walk half-sentence rides the norm-merge-gate step of the existing and new paths', () => {
  const line = ENTRIES_FILE_LINE('.llm/bootstrap/tk-abcdefgh')
  assert.equal(line, '- .llm/bootstrap/tk-abcdefgh/entries.md (raw, not proposals)')
  assert.equal(line.length, 60, 'the line is kept under the length account of the pinned reminder cap (notice.ts)')
  assert.equal(WALK_LINE_HINT, ' entries.md may name a walk line (add it or say why)')
  assert.equal(WALK_LINE_HINT.length, 52)
  for (const path of ['existing', 'new'] as const) {
    const text = reminderText(factsOf(path))
    assert.equal(text.includes(line), path === 'existing', path)
    assert.ok(text.includes(WALK_LINE_HINT), `${path} names the walk line at its norm-merge-gate step`)
  }
  const gaps = reminderText(factsOf('gaps'))
  assert.ok(!gaps.includes(line) && !gaps.includes(WALK_LINE_HINT), 'the gaps reminder names no entries and no walk line')
  assert.ok(gaps.includes(INTERVIEW_YIELD))
})
