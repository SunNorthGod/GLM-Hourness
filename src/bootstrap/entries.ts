/**
 * User entries read out of the material a scan already has (user-entries
 * design 2026-12-02 §2): command lines in the usage sections of the root
 * README files, subcommands of the root manifest's `bin`, file-based routes
 * and example scripts. An entry is something a user can touch from outside
 * the product (user-graph design 0.4.1 §2.8); internal modules, data
 * structures and functions are not. Pure functions: the input is the scan's
 * path pool, its `read()` (HEAD when committed, the working tree otherwise,
 * the same rule the command candidates follow) and the candidates. Nothing
 * here runs or loads a project file, and no process is started.
 *
 * `usage` and `cli` are exclusive by judgement: a README line whose first
 * word names a `bin` goes to `cli` and `usage` skips it. On top of that the
 * whole takeover deduplicates by `id` (the first 12 hex digits of the text's
 * SHA-256, the same shape as a command candidate), first arrival wins, so a
 * later source cannot add the same text twice. Every kept text goes through
 * `redactSecrets` like the candidates and the history subjects; a text over
 * 120 code points is cut to 119 plus `…`.
 */

import { createHash } from 'node:crypto'
import { redactSecrets } from '../data/secret-shape.ts'
import type { CommandCandidate } from './extract.ts'

/** The four kinds of user entries (§2.2). */
type EntryKind = 'usage' | 'cli' | 'route' | 'example'

const KINDS: readonly EntryKind[] = ['usage', 'cli', 'route', 'example']

/** One user entry: its text (one line), where it was read from, and its kind. */
export interface UserEntry {
  readonly id: string
  readonly kind: EntryKind
  readonly text: string
  readonly source: { readonly file: string, readonly line?: number }
}

/** How many entries of one kind the scan found and how many it listed. */
interface EntryCounts {
  readonly found: number
  readonly listed: number
}

/** One suggested `` `walk 命令 $ … {flow}` `` line (§6.2): the kind is always 命令. */
export interface WalkSuggestion {
  readonly command: string
  readonly line: string
}

/** The entries of one scan, as `scan.json` carries them and the texts read them (§2.3, §2.4). */
export interface ScanEntries {
  readonly usage: EntryCounts
  readonly cli: EntryCounts
  readonly route: EntryCounts
  readonly example: EntryCounts
  readonly items: readonly UserEntry[]
  /** Set when the e2e word list hits exactly one command over the candidates and the usage lines (§6.1). */
  readonly walk?: WalkSuggestion
}

/** The whole-takeover cap and the per-kind caps (§2.3). */
const ENTRIES_CAP = 80
const ENTRIES_KIND_CAP: Readonly<Record<EntryKind, number>> = { usage: 30, cli: 30, route: 40, example: 10 }
/** The most entry lines one surface lists; the rest count only (§3). */
export const ENTRIES_SHOWN = 20

const idOf = (text: string): string => createHash('sha256').update(text).digest('hex').slice(0, 12)

const clean = (text: string): string => redactSecrets(text)

/** The longest entry text kept (§2.2): over 120 code points it is cut to 119 plus `…`. */
const TEXT_LIMIT = 120

const cut = (text: string): string => {
  const points = [...text]
  return points.length > TEXT_LIMIT ? `${points.slice(0, TEXT_LIMIT - 1).join('')}…` : text
}

/** Root files whose name starts with README (§2.2: the scan has already listed them). */
const isReadme = (path: string): boolean => !path.includes('/') && /^readme/i.test(path)

/** Titles of the README sections whose fenced commands count as user entries (§2.2). */
const USAGE_TITLE = /^(?:用法|使用|使用说明|命令行|快速开始|usage|getting started|quick start|cli|commands)$/i

const headingOf = (line: string): string | undefined => {
  const match = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line)
  return match === null ? undefined : match[2] ?? ''
}

interface FenceState {
  readonly char: string
  readonly length: number
}

/** One fence step: the state after this line, and whether the line is inside a fence afterwards. */
function fenceStep(state: FenceState | undefined, line: string): FenceState | undefined {
  const match = /^\s*(`{3,}|~{3,})/.exec(line)
  if (match === null) return state
  const marker = match[1] ?? ''
  const char = marker[0] ?? '`'
  if (state === undefined) return { char, length: marker.length }
  if (state.char === char && marker.length >= state.length) return undefined
  return state
}

const tokens = (text: string): string[] => text.toLowerCase().split(/[^a-z0-9]+/).filter(token => token.length > 0)

/** The first word of a shell-style line, leading `$`/`>` prompt markers and surrounding quotes taken off. */
const firstWordOf = (line: string): string => {
  const words = line.split(/\s+/)
  let index = 0
  while (index < words.length && (words[index] === '$' || words[index] === '>')) index += 1
  return (words[index] ?? '').replace(/^["']|["']$/g, '')
}

/** The `bin` names of the root `package.json` (string form names the command after the package's `name`); empty when there is none (§2.2). */
export function binNamesOf(packageJson: string | undefined): readonly string[] {
  if (packageJson === undefined) return []
  let parsed: unknown
  try {
    parsed = JSON.parse(packageJson)
  }
  catch {
    return []
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return []
  const record = parsed as Record<string, unknown>
  const bin = record.bin
  const name = typeof record.name === 'string' ? record.name : undefined
  if (typeof bin === 'string') return name === undefined ? [] : [name]
  if (typeof bin !== 'object' || bin === null || Array.isArray(bin)) return []
  return Object.keys(bin).filter(key => key.length > 0)
}

/** The script names the root manifest's `scripts` field names, taken from the manifest candidates (§2.2, review note 2: the source of 「脚本名」). */
const scriptNamesOf = (candidates: readonly CommandCandidate[]): readonly string[] =>
  candidates
    .filter(candidate => candidate.source.file === 'package.json' && candidate.origin === 'manifest' && candidate.name !== undefined)
    .map(candidate => candidate.name ?? '')

/** One README's usage and cli entries, in file order (§2.2). */
function readmesOf(
  readmes: readonly { readonly file: string, readonly text: string }[],
  scripts: ReadonlySet<string>,
  bins: ReadonlySet<string>,
): readonly UserEntry[] {
  const out: UserEntry[] = []
  for (const readme of readmes) {
    let inSection = false
    let fence: FenceState | undefined
    for (const [index, line] of readme.text.split(/\r?\n/).entries()) {
      const heading = headingOf(line)
      if (fence === undefined && heading !== undefined) {
        inSection = USAGE_TITLE.test(heading.trim())
        continue
      }
      fence = fenceStep(fence, line)
      if (fence === undefined || !inSection) continue
      const trimmed = line.trim()
      if (trimmed.length === 0) continue
      const word = firstWordOf(trimmed)
      const starts = trimmed.startsWith('$') || trimmed.startsWith('>')
      if (!starts && !scripts.has(word) && !bins.has(word)) continue
      // A cli line keeps the command, not the `$`/`>` prompt marker (§3's example lines); a usage line stays as read.
      const cli = bins.has(word)
      const text = cli ? trimmed.replace(/^[>$]\s+/, '') : trimmed
      out.push({ id: idOf(text), kind: cli ? 'cli' : 'usage', text: cut(clean(text)), source: { file: readme.file, line: index + 1 } })
    }
  }
  return out
}

/**
 * The route text of a file-based route path (§2.2): `index` becomes `/`,
 * `[id]` becomes `/:id`, other segments stay as they are; an API route is
 * prefixed `[api] `. Five conventions only: Next's `app/**\/page.*` and
 * `app/api/**\/route.*`, `pages/**` (Next Pages, Nuxt, Astro, Gatsby),
 * SvelteKit's `src/routes/**` (`+page.*` files) and `src/pages/**`. Config
 * -based routers (React Router, Vue Router) are code files and are not read.
 * A basename starting with `_` is a private folder of those conventions, not
 * a route.
 */
export function routeTextOf(path: string): string | undefined {
  const lower = path.toLowerCase()
  let rel: string | undefined
  if (/^app\/api\/.+\/route\.[jt]sx?$/.test(lower)) rel = path.slice('app/'.length, path.lastIndexOf('/'))
  else if (/^app\/(?:.+\/)?page\.[a-z]+$/.test(lower)) rel = path.slice('app/'.length, path.lastIndexOf('/'))
  else if (/^pages\/.+\.[a-z]+$/.test(lower)) rel = path.slice('pages/'.length, path.lastIndexOf('.'))
  else if (/^src\/routes\/(?:.+\/)?\+page\.[a-z]+$/.test(lower)) rel = path.slice('src/routes/'.length, path.lastIndexOf('/'))
  else if (/^src\/pages\/.+\.[a-z]+$/.test(lower)) rel = path.slice('src/pages/'.length, path.lastIndexOf('.'))
  if (rel === undefined) return undefined
  const parts = rel.split('/').filter(part => part !== '' && part !== 'index')
  if (parts.some(part => part.startsWith('_'))) return undefined
  const segments = parts.map((part) => {
    const spread = /^\[\.{3}(.+)\]$/.exec(part)
    if (spread !== null) return `:${spread[1] ?? ''}...`
    const dynamic = /^\[(.+)\]$/.exec(part)
    return dynamic === null ? part : `:${dynamic[1] ?? ''}`
  })
  const route = `/${segments.join('/')}`
  return lower.startsWith('app/api/') ? `[api] ${route}` : route
}

const EXAMPLE_DIR = /^(?:examples|example|samples)\/[^/]+$/i
const EXAMPLE_SCRIPT = /demo|example|playground/i

/** The entries of one scan (§2.2, §2.3): the four kinds, per-kind and total caps, and the walk suggestion (§6.1). */
export async function collectEntries(input: {
  /** The tracked paths in repository order (the scan's pool). */
  readonly pool: readonly string[]
  /** The scan's read(): HEAD when committed, the working tree otherwise. */
  readonly read: (path: string) => Promise<string | undefined>
  readonly candidates: readonly CommandCandidate[]
}): Promise<{ readonly entries: ScanEntries, readonly truncated: readonly string[] }> {
  const { pool, read, candidates } = input
  const scripts = new Set(scriptNamesOf(candidates))
  const bins = new Set(binNamesOf(pool.includes('package.json') ? await read('package.json') : undefined))
  const readmes: { readonly file: string, readonly text: string }[] = []
  for (const file of pool.filter(isReadme)) {
    const text = await read(file)
    if (text !== undefined) readmes.push({ file, text })
  }
  const found: UserEntry[] = []
  const seen = new Set<string>()
  const push = (entry: UserEntry): void => {
    if (seen.has(entry.id)) return
    seen.add(entry.id)
    found.push(entry)
  }
  for (const entry of readmesOf(readmes, scripts, bins)) push(entry)
  const routeFiles = pool.filter(path => routeTextOf(path) !== undefined)
  for (const path of routeFiles) {
    const text = `${routeTextOf(path) ?? ''}`
    push({ id: idOf(text), kind: 'route', text: cut(clean(text)), source: { file: path } })
  }
  for (const path of pool.filter(path => EXAMPLE_DIR.test(path))) {
    const text = `示例 ${path}`
    push({ id: idOf(text), kind: 'example', text: cut(clean(text)), source: { file: path } })
  }
  for (const candidate of candidates.filter(candidate => candidate.name !== undefined && EXAMPLE_SCRIPT.test(candidate.name))) {
    push({ id: candidate.id, kind: 'example', text: cut(candidate.text), source: { file: candidate.source.file, line: candidate.source.line } })
  }

  // Per-kind caps, then the total cap in the order of §2.2; a kind that lost entries names itself in `truncated` (§2.3).
  const truncated: string[] = []
  const listed: UserEntry[] = []
  let room = ENTRIES_CAP
  const count = (kind: EntryKind): EntryCounts => {
    const mine = found.filter(entry => entry.kind === kind)
    const take = Math.min(mine.length, ENTRIES_KIND_CAP[kind], room)
    room -= take
    listed.push(...mine.slice(0, take))
    return { found: mine.length, listed: take }
  }
  const usage = count('usage')
  const cli = count('cli')
  const route = count('route')
  const example = count('example')
  for (const [kind, counts] of [['usage', usage], ['cli', cli], ['route', route], ['example', example]] as const) {
    if (counts.listed < counts.found) truncated.push(`entries:${kind}`)
  }

  const usageTexts = listed.filter(entry => entry.kind === 'usage').map(entry => entry.text)
  const walk = walkSuggestionOf(candidates, usageTexts)
  return { entries: { usage, cli, route, example, items: listed, ...(walk === undefined ? {} : { walk }) }, truncated }
}

/** Whole words that mark an end-to-end test command (§6.1); a list of its own, not the costly-look table (defaults.ts, where `integration` is the prefix `integrat`). */
const E2E_WORDS: readonly string[] = ['e2e', 'integration', 'playwright', 'cypress', 'puppeteer']

const hitsE2E = (words: readonly string[]): boolean => words.some(word => E2E_WORDS.includes(word))

/**
 * The walk line suggestion (§6.1, §6.2): over the union of the candidates
 * (with their npm-style expansions) and the usage lines, exactly one command
 * that names end-to-end testing suggests `` `walk 命令 $ <text> {flow}` ``;
 * none or several suggest nothing — which one to walk is the project's
 * business, the harness does not guess. A usage line's `$`/`>` prompt
 * marker is not part of the command.
 */
export function walkSuggestionOf(candidates: readonly CommandCandidate[], usageTexts: readonly string[]): WalkSuggestion | undefined {
  const commands = new Set<string>()
  for (const candidate of candidates) {
    const words = [...tokens(candidate.name ?? candidate.text), ...(candidate.expanded ?? []).flatMap(expansion => tokens(expansion))]
    if (hitsE2E(words)) commands.add(candidate.text)
  }
  for (const text of usageTexts) if (hitsE2E(tokens(text))) commands.add(text.replace(/^[>$]\s+/, ''))
  if (commands.size !== 1) return undefined
  const command = [...commands][0] ?? ''
  return { command, line: `\`walk 命令 $ ${command} {flow}\`` }
}

/** The counts line, word for word the same in `entries.md` and `review-<n>.md` (§2.4, §3). */
export function entriesCountsLine(entries: ScanEntries): string {
  return `usage ${entries.usage.listed}, cli ${entries.cli.listed}, route ${entries.route.listed}, example ${entries.example.listed} (caps: 30/30/40/10)`
}

const sourceText = (entry: UserEntry): string => entry.source.line === undefined ? entry.source.file : `${entry.source.file}:${entry.source.line}`

/**
 * `entries.md` (§2.4): the counts and the raw-material sentence at the top,
 * one line per entry, and the walk suggestion when there is one. Written
 * even when nothing was found, so the reminder and the result message can
 * point at the path without checking.
 */
export function entriesMarkdown(entries: ScanEntries): string {
  const sections = KINDS.flatMap((kind) => {
    const mine = entries.items.filter(entry => entry.kind === kind)
    return [`## ${kind}`, '', ...mine.length === 0 ? ['(none)'] : mine.map(entry => `- ${entry.id} · ${entry.text} · 出处 ${sourceText(entry)}`), '']
  })
  return [
    '# User entries',
    '',
    entriesCountsLine(entries),
    'These are raw material, not proposals; which of them describe the product\'s users is decided by the human in the interview (step 2b).',
    '',
    ...entries.items.length === 0 ? ['(无)', ''] : sections,
    ...entries.walk === undefined ? [] : [
      '## A walk line for the end-to-end test',
      '',
      entries.walk.line,
      '',
      'Move `{flow}` where this project\'s test runner takes its argument; the human approves the exact text as written. The line goes into your own norm-merge-gate proposal; it is not a merge check and the trial never runs it.',
      '',
    ],
  ].join('\n')
}
