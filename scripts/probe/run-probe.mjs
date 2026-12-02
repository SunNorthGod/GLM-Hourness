/**
 * L3 behavior probe (docs/DEVELOPMENT.md §3, ROADMAP M1.7): boots the real
 * desktop DSH runtime headless on a generated profile with the probe
 * provider (scripts/probe/probe-llm.mjs), runs scripted tasks, and checks
 * what the GLM-Hourness rows actually did to the model-visible request.
 *
 * The run takes its probe slot itself before the first boot
 * (scripts/probe/probe-lock.mjs): a fresh claim — a live probe or a lane's
 * heartbeated `owner.txt`, whoever wrote it — is waited out, a dead one is
 * taken over with its content renamed and logged; the run releases the claim
 * at every exit. This is the §1.1 L3 rule in code, after two lanes' probes
 * shared a slot once more on 2026-11-17.
 *
 * Scenarios: a GLM route must get the ZCode dialect; a non-GLM route through
 * the same provider must keep the DSH prompt and tools (no dialect leak),
 * while the orchestration rows, the guard among them, act on every route
 * (docs/ORCHESTRATION.md §6.2). The guard's shadow scenario runs in a scratch git repository under the run
 * directory with dsh-workspace-changes mounted through the overlay. Two
 * scenarios check the calibration run bounds (scripts/calibrate/limits.mjs).
 * The peak scenario and the non-GLM one run on the probe clock
 * (scripts/probe/probe-clock.mjs), set inside a peak window. Three
 * scenarios run the dispatch feasibility spike
 * (scripts/probe/probe-dispatch.mjs): a background child with a write
 * scope, a plugin-created goal driven through two rounds, and the headless
 * runner's exit with an armed goal. The execute row scenarios
 * (glm-exec-dispatch, non-glm-exec-dispatch) enable glm-hourness/execute by
 * the overlay on a seeded released project: dispatch_task refuses a model
 * the catalog does not list with the catalog in the hint and returns the
 * dispatch summary at once for a valid one; the dispatched worker runs in
 * its own worktree under the write-scope, graph and git rules (push
 * refused, reset --hard after a snapshot), keeps the graph reads in its
 * face but not the graph writes, hands back with structured_output and no
 * settlement notice to the main agent; a plain subagent of the main agent
 * may not write; the command record and the dispatch comment land in
 * .llm/execute and on the graph. The plan scenario (glm-exec-plan) runs the
 * plan and communication tools over two dispatched tasks: the plan gate, the
 * approval, the ask and its answer, the sibling refusal. The review scenario
 * (glm-exec-review) runs the handback processing and the review loop over a
 * floor that hits: the summary comment with the counts and the effective
 * depth, the review task, the floor refusal for a light review, the voided
 * round and its re-dispatch with the same model, the demoted finding, the
 * stop with the marker and the stop draft, the waiting_human refusal, the
 * person's recorded answer lifting it, and the passing round's evidence. The
 * docs scenario (glm-exec-docs, docs-at-hand design 0.3 §4.4, §6) runs the
 * component-doc sentence in two workers' briefs over two components, the gap
 * sentence and the verbatim docs line in the two handback comments, the
 * reviewer's brief carrying the gap line and the checklist rule, and the
 * reval negative control: no policy change, so neither handback comment
 * carries a 政策差 line, no policy notice goes out and the reviewer's brief
 * has no policy delta section.
 * The merge scenarios (glm-exec-merge, glm-exec-merge-upstream) run the
 * merge gate: check_commit on the external check provider, the refused and
 * the checked trunk advances with their advances.jsonl lines, the task's
 * evidence and completion, the trunk check records, a failing check, the
 * rework's renamed branch, an alias move and an alias push found after the
 * call, a graph-only commit passing by paths, and the pull, the hand-set
 * remote-tracking reference and the fetch against a bare origin.
 * The drive scenario (glm-exec-drive) runs the main agent on a second root
 * session with the loop board off: the goal the person's release starts
 * without a command, the completion gate refusing with the gaps,
 * worker-message-live-only, await_human and the resume once the answer is
 * recorded, the idle block after three read-only rounds and the resume after
 * 继续, /goal pause left paused, and update_goal complete after /wish off
 * writing nothing on the graph; the peak hold is pinned in L2. The module
 * scenarios (glm-exec-modules, glm-exec-modules-2) run the two loops: the
 * not_released refusal, the one goal of the first module release and the
 * comment of the next, the second tier's refused write and stale handback,
 * the re-dispatch's new pins, the goal's hourness-design-wait and its
 * resume, the design review's two records, and the throwing module reader.
 * The skeleton scenario (glm-exec-skeleton) runs the chain of M7 design
 * §10.1 on a goal the main agent interviews and designs: the person acts only
 * at /wish, the interview answers, the agreement to the requirement and the
 * release; then the drive starts, the task is dispatched with a plan,
 * reviewed, squashed, checked and fast-forwarded, the goal's acceptance
 * review passes and update_goal complete closes the goal on the graph. The
 * path where the loop board runs the release's entry is L4 batch 2.
 * The walk scenario (glm-exec-walk, user graph design 0.4.1 §2.7, §5.5)
 * runs the walk job over a released goal with a drawn user graph whose flow
 * is walked by 截图: the dispatch returns walking, the driver runs in the
 * gate worktree at the trunk and its red screenshot is copied, the
 * walk-review role child reads the copy on the image-capable model and
 * passes the step, the evidence and the two journals land, the walk-done
 * tell reaches the main agent through the loop fallback, the acceptance
 * review with the flow item passes and the goal closes. The user-graph
 * scenario (glm-user-graph) runs the graph from the interview's draw to the
 * walk: the card answered by rule 4, the role, flow and steps drawn as the
 * main agent's proposals, the confirm and the release each put with the user
 * page under them ({confirm-page} and {user-page} resolve the page the
 * harness composes right now) and agreed once shown whole, the release
 * approving the drawn user nodes with the design, then the same walk chain
 * on the drawn 命令 flow.
 * The rules board scenarios run in scratch
 * git repositories with the row enabled by the overlay: rules-peak and
 * rules-peak-hourness drive /rules peak, glm-rules and non-glm-rules run
 * calls past a rules file that blocks one command and only informs about
 * another, rules-queue and rules-handover run a call a rule queues: the
 * agent is told when the ticket clears, and the ticket of a subagent that
 * ends goes to the agent that dispatched it; rules-peak (the main agent's
 * line about the peak) and rules-peak-stop and rules-peak-stop-exit (the stop
 * level: a GLM subagent's goal is paused and resumed, and what the row does to
 * it when the host exits). glm-rules, non-glm-rules, rules-peak and rules-peak-hourness
 * also record the rules page's data the row wrote (`rulesView`) and read it with
 * the panel's parser (the rules-page checks). The loop board scenario (loops) runs in a scratch
 * git clone that already carries a person's entry file: the board takes the
 * entry in, loops:files-only refuses a file tool and a shell command that
 * write into the board's own files, and both of the row's gates are installed
 * (the three calls loops:schedule-tools judges cannot be made in a headless
 * host, which mounts no schedule service). The environment-notice scenario
 * (env-notice) runs in a git workspace whose graph has an approved tool node
 * under env, with the env row enabled by the overlay: the first request ends
 * with the wrapped environment notice, the next does not repeat it, and the
 * project's .llm/ is git-ignored through .git/info/exclude. The
 * env-check-command scenario mounts probe-env.mjs in place of the loop board
 * (the loop row pinned off): the env row's service reads a check line of the
 * graph's tool node back, the row hands the board env.files-edited and emits
 * it once per step that wrote a file. The env-checks scenario runs M4's own
 * check after each edit through the shared executor: the finding on the
 * changed line, the line of zeros after the fix, the file names as they are,
 * the entry with its five own rules and one run record per delivery. The
 * env-checks-timeout scenario proposes a tool node under env through
 * graph_propose (the result carries the timeout sentence of its check line,
 * the workspace's timing journal the estimate with the session); after the
 * human approves it, env-checks-timeout-run edits a file twice: the first run
 * stops at its 5 s limit, the second ends inside the next one, 15 s, and the
 * journal holds every line in between. In env-checks-ceiling a check held at
 * its ceiling is one line in the root agent's environment notice, which
 * check_limit takes away by raising the ceiling, and a dispatched subagent
 * never hears of it; right after the raise the status hub's collector reads
 * the env row's env/timeouts with the held check and the raised ceiling,
 * and the env row's hand-over gives the loop board's page the check with
 * its timeout held at the ceiling and the raise. The loop board's peak scenario
 * (loops-peak) runs on the GLM route at the probe clock inside a peak, with
 * the loop row and the rules row (少做) enabled and no contribution listing
 * execute.resume-drive: the scripted agent becomes the main agent with /wish,
 * works, shifts the clock past the peak's end with the probe clock's tool and
 * idles over a pending background child, and the board's next beat wakes it
 * once with the end-of-peak reminder; loops-peak-restart opens the same
 * project again across the same boundary, whose key is consumed, so no second
 * reminder goes out. The quota reminders scenario (loops-quota, task-7) runs
 * the machine-level runner over a seeded account: a quota journal whose
 * reading names a five-hour window and a weekly one whose resets have both
 * passed, and a held exhausts event in the runner's state — the runner
 * delivers the held event and the two resets into the project of the main
 * agent's last step, the entries tell it once per period (the told marks),
 * and no request reaches the quota endpoint.
 * The graph panel scenarios run the
 * bundle's /graph-run handler mid-step for the session;
 * the GLM and non-GLM scenarios run /hourness and /hourness-status at their
 * last step, after /glm-status is recorded. The GLM scenario's /hourness step
 * also records what the status hub's collector reads for the session: the
 * checks hold the 面板 and 额度 sections to those entries word for word, the
 * agent audience to no person entry, and the metrics row to the one
 * metrics/load entry (status hub design 0.3 §11 L3). Every scenario also mounts the
 * probe net log (scripts/probe/probe-net.mjs), which records the origin and
 * path of each request the host process sends; the quota checks read it
 * (no request to /api/monitor anywhere) together with the quota output of the
 * three package combinations and the request bodies (no quota text in them).
 * The memory scenarios
 * (glm-memory, non-glm-memory, glm-memory-compact, glm-worker-memory,
 * glm-memory-depth) write memories from the first root agent, start a second
 * root agent in the same workspace (the provider's `spawn` step) and check
 * its index, the index after a compaction, a child's tool face, the reporting
 * depth each session's prompt names and the real journals left unchanged.
 * The lessons scenarios (glm-lessons, non-glm-lessons) enable the lessons row
 * with the overlay and start from a lesson and a candidate left in the project
 * journal: the notices to the main agent, lessons_merge and lessons_query, the
 * person's words for a delete, /lessons, and propose through the overlay tool.
 * The metrics scenarios (metrics, non-glm-metrics) enable the metrics row
 * with the overlay in a scratch git workspace whose rules file holds the
 * person's stop level on the probe clock: the row writes while the peak mode
 * holds and never reads it, the read of a fake-token file stays one plain
 * tool event, the project keeps the journal next to its manifest and key
 * while the user-level directory gains nothing, and the loop board's
 * service receives the row's daily self-check entry.
 * metrics-concurrent appends 5000 events from each of two one-shot processes
 * through the library entry and both writer sequences come out complete.
 * The failure scenarios (glm-lessons-failure, non-glm-lessons-failure) start
 * from a lesson with an error fragment and run a failing command in the main
 * agent and in a dispatched child: the reminder after the tool result, the
 * hits, and the reminder that a lesson keeps coming back.
 *
 * Usage: node scripts/probe/run-probe.mjs
 * Requires the desktop install (DSH_DESKTOP_DIR overrides the location).
 * The runtime boots profiles generated per run under one DSH home in the run
 * directory and linked to the checkout this script is in
 * (scripts/sandbox.mjs generateProfile, PROBE_PROFILES): probe-full lists
 * both packages and runs every scenario but two; glm-only runs on
 * probe-glm (the GLM channel package alone) and hourness-only on
 * probe-hourness (the orchestration package alone); client-modules mounts
 * the client composition service on probe-full and checks that it composes
 * both packages' client faces. These three also read each project row's
 * settings-page title in their profile. The main checkout and a
 * worktree are tested the same way and ~/.dsh/profiles is never used. Each
 * run writes the DSH home, overlays, request dumps and logs into a directory
 * of its own under the system temporary directory
 * (glm-hourness-probe-<timestamp>-*, scripts/sandbox.mjs openRunDir), outside
 * the repository tree, where freshly written files are briefly held by
 * another process (docs/FACTS.md §3). A run that passes deletes it; any other
 * exit keeps it and prints its path. The run's end judgment — every check's
 * PASS/FAIL/SKIP, the counts, the exit code, the run directory and the
 * checkout commit — is written beside the artifacts as `verdict.json`
 * (scripts/probe/probe-verdict.mjs) just before the removal decision, so a
 * kept run directory carries its conclusion and a lost driving session
 * leaves the counts behind; the summary's last line names the file.
 *
 * Guard (exit 2, no conclusion): a profile of that name already exists
 * under the real profiles directory, a profile cannot be generated, or the
 * project part of the desktop or glmsandbox profile (bundles, dependencies,
 * glm-hourness/ overrides; scripts/profile-shape.mjs) changed during the
 * run; other changes there are listed only. One of the generated names
 * appearing under the real profiles directory (DSH_HOME not honored) or a
 * change of the real usage journal fails the run (exit 1).
 */
import { spawn, spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { isDeepStrictEqual } from 'node:util'
import { crc32, deflateSync } from 'node:zlib'
import { DISPATCH_TOOLS } from '../../packages/hourness/dist/shared/tool-names.js'
import { openRulesBoard } from '../../packages/hourness/dist/rules/engine.js'
import { clockText } from '../../packages/hourness/dist/rules/index.js'
import { repoJson } from '../../packages/hourness/dist/rules/model.js'
import { parseRulesView } from '../../packages/hourness/dist/rules/view.js'
import { entryFileText } from '../../packages/hourness/dist/loops/model.js'
import { LOOP_NOTICE_SOURCE } from '../../packages/hourness/dist/loops/deliver.js'
import { NO_BOARD_LINE, SCRATCH_LINE } from '../../packages/hourness/dist/env/notice.js'
import { checksOwnRules } from '../../packages/hourness/dist/env/loop-entry.js'
import { PEAK_REMINDER_SOURCE, PEAK_REMINDER_TEXT, peakReminderText } from '../../packages/glm/dist/glm-prompt/peak-reminder.js'
import { DYNAMIC_BEHAVIOR, IDENTITY_OPENING_PLAIN, IDENTITY_OPENING_WITH_STYLE } from '../../packages/glm/dist/glm-prompt/verbatim.js'
import { EXECUTE_TOOL_NAMES, OPERATE_TOOL_NAMES, WORKER_TOOL_NAMES } from '../../packages/hourness/dist/shared/tool-names.js'
import { GRAPH_WRITE_TOOLS } from '../../packages/hourness/dist/execute/faces.js'
import { handbackProblems } from '../../packages/hourness/dist/execute/schemas.js'
import { readChecks } from '../../packages/hourness/dist/execute/check.js'
import { transcriptNote } from '../../packages/glm/dist/glm-prompt/zcode-compact-text.js'
import { PERSONA_SCOPE } from '../../packages/hourness/dist/design/persona.js'
import { peakWindowAt } from '../../packages/glm/dist/glm-llm/credits.js'
import { GLM_LOOP_DEFAULTS } from '../../packages/glm/dist/glm-llm/loop-defaults.js'
import { userDataHome } from '../../packages/hourness/dist/shared/data-home.js'
import { HEALTH_PACKAGES, HEALTH_ROWS } from '../../packages/hourness/dist/shared/health.js'
import { BOOTSTRAP_TOOL_NAMES, DESIGN_TOOL_NAMES, GRAPH_TOOL_NAMES, LEARNING_TOOL_NAMES, LESSONS_TOOL_NAMES, MEMORY_TOOL_NAMES } from '../../packages/glm/dist/shared/tool-names.js'
import { openEngine } from '../../packages/hourness/dist/graph/engine.js'
import { PLAIN_QUESTION_EXAMPLES } from '../../packages/hourness/dist/graph/plain-question.js'
import { parseGateNorm } from '../../packages/hourness/dist/execute/gate-norm.js'
import { commandsDetail, listAsk, questionsDraft } from '../../packages/hourness/dist/bootstrap/present.js'
import { scanWorkspace } from '../../packages/hourness/dist/bootstrap/scan.js'
import { takeoverAttachLine } from '../../packages/hourness/dist/bootstrap/service.js'
import { openTakeoverOf } from '../../packages/hourness/dist/bootstrap/takeover.js'
import { askOf, fenced, renderAsk } from '../../packages/hourness/dist/graph/proposal.js'
import { holderFileOf, readHolder } from '../../packages/hourness/dist/graph/main-agent-holder.js'
import { runNote } from '../../packages/hourness/dist/graph/run.js'
import { projectDirOf } from '../../packages/hourness/dist/data/project-root.js'
import { loadGraph } from '../../packages/hourness/dist/graph/store.js'
import { pinsOf } from '../../packages/hourness/dist/graph/pins.js'
import { parseDispatchComment } from '../../packages/hourness/dist/execute/attempts.js'
import { sha256Hex } from '../../packages/hourness/dist/execute/digest.js'
import { FAILURE_SOURCE, PATH_SOURCE } from '../../packages/hourness/dist/lessons/failure.js'
import { GUARD_CORRECTION_SOURCE } from '../../packages/hourness/dist/guard/index.js'
import { PENDING_SOURCE as LESSONS_PENDING_SOURCE, RECUR_SOURCE as LESSONS_RECUR_SOURCE } from '../../packages/hourness/dist/lessons/notices.js'
import { INDEX_SOURCE as MEMORY_INDEX_SOURCE } from '../../packages/hourness/dist/memory/index.js'
import { compareShapes, describeDifference, isProjectDifference, profileShape } from '../profile-shape.mjs'
import { checkLog, readLog } from '../../packages/hourness/dist/metrics/read.js'
import { METRICS_FILES_ONLY } from '../../packages/hourness/dist/metrics/rules.js'
import { keyOf } from '../../packages/hourness/dist/guard/records.js'
import { PACKAGES } from '../packages.mjs'
import { ablationRow, attachmentsIn, dataRows, designRows, fenceRow, generateProfile, initRepo, limitsRow, openRunDir, PROBE_PROFILES, removeRunDir, repo, requireDesktop, sandboxCommand, scenarioWorkspace, slash, unlinkProfile, workspaceChangesRow } from '../sandbox.mjs'
import { DEFERRED_BY_A3, WORKSPACE_RULES_SHORT } from '../calibrate/ablation.mjs'
import { fencedPathOf } from '../calibrate/fence.mjs'
import { summarize, validityOf } from '../calibrate/score.mjs'
import { profileStampOf } from '../calibrate/stamp.mjs'
import { GOAL_GATE_DENIAL, PROJECTION_SOURCE, SCOPE_DENIAL } from './probe-dispatch.mjs'
import { CANARY } from './probe-net.mjs'
import { acquireProbeLock, bindProbeLockExit } from './probe-lock.mjs'
import { completeLines, describeAppends, judgeAppends } from './probe-isolation.mjs'
import { writeVerdict } from './probe-verdict.mjs'

// `--only <name>[,<name>...]` (docs/DEVELOPMENT.md §3): boot only the named
// scenarios and skip the rest; without the flag the full suite runs exactly
// as before. The command line carries nothing else — this file has no other
// flag, and a bare `--help` here would mean the whole probe runs — so any
// other argument is refused. A name the runner does not know exits 2 with
// the closest matches, so a typo never becomes a silent partial run. The
// known names are read from this file's own boot sites, fail-closed: a boot
// site the scan misses makes its scenario unselectable (visible at once),
// never selectable without existing.
const probeUsage = 'usage: node scripts/probe/run-probe.mjs [--only <name>[,<name>...]]'
const editDistance = (from, to) => {
  const row = Array.from({ length: to.length + 1 }, (_, index) => index)
  for (let i = 1; i <= from.length; i++) {
    let above = row[0]
    row[0] = i
    for (let j = 1; j <= to.length; j++) {
      const diagonal = row[j - 1]
      const up = row[j]
      row[j] = Math.min(up + 1, diagonal + 1, above + (from[i - 1] === to[j - 1] ? 0 : 1))
      above = up
    }
  }
  return row[to.length]
}
const knownScenarioNames = () => {
  const source = readFileSync(fileURLToPath(import.meta.url), 'utf8')
  const constants = new Map()
  for (const match of source.matchAll(/const ([A-Z][A-Z0-9_]*) = '([^']+)'/g)) constants.set(match[1], match[2])
  const names = new Set()
  for (const match of source.matchAll(/\b(?:runScenario|runPath|designScenario|execScenario|stopProbe|runFailure)\(\s*(?:'([^']+)'|`([^`]+)`|([A-Z][A-Z0-9_]*))/g)) {
    const literal = match[1] ?? match[2]
    if (literal !== undefined) {
      const arms = /\[\s*'([A-Z0-9]+)'(?:\s*,\s*'([A-Z0-9]+)')*\s*\]\s*\.map\(\s*arm\b/.exec(source)
      if (!literal.includes('${arm}')) names.add(literal)
      else if (arms !== null) for (const value of arms[0].match(/'([A-Z0-9]+)'/g).map(entry => entry.slice(1, -1))) names.add(literal.replace(/\$\{arm\}/, value))
    }
    else if (constants.has(match[3])) names.add(constants.get(match[3]))
  }
  return names
}
const ONLY = (() => {
  const argv = process.argv.slice(2)
  const names = new Set()
  let seen = false
  for (let index = 0; index < argv.length; index++) {
    const inline = argv[index].startsWith('--only=') ? argv[index].slice('--only='.length) : undefined
    if (argv[index] !== '--only' && inline === undefined) {
      console.error(`probe: unrecognized argument ${JSON.stringify(argv[index])}; ${probeUsage}`)
      process.exit(2)
    }
    if (seen) {
      console.error(`probe: --only given twice; ${probeUsage}`)
      process.exit(2)
    }
    seen = true
    const value = inline ?? argv[++index]
    if (value === undefined || value.trim() === '') {
      console.error(`probe: --only needs at least one scenario name; ${probeUsage}`)
      process.exit(2)
    }
    for (const name of value.split(',')) {
      if (name.trim() === '') {
        console.error(`probe: empty name in --only; ${probeUsage}`)
        process.exit(2)
      }
      names.add(name.trim())
    }
  }
  if (seen) {
    const known = knownScenarioNames()
    const unknown = [...names].filter(name => !known.has(name))
    if (unknown.length > 0) {
      for (const name of unknown) {
        const closest = [...known].sort((one, two) => editDistance(name, one) - editDistance(name, two) || (one < two ? -1 : 1)).slice(0, 5)
        console.error(`probe: unknown scenario name under --only: ${name}; closest: ${closest.join(', ')}`)
      }
      console.error(probeUsage)
      process.exit(2)
    }
    return names
  }
  return undefined
})()

/** Whether a scenario boots this run: everything for the full suite, its set for `--only`. */
const booted = name => ONLY === undefined || ONLY.has(name)

requireDesktop('probe')

// The run boots profiles generated under its own DSH home; the user's
// profiles directory must not gain them, and the profiles there must keep
// their project part (scripts/profile-shape.mjs).
const GENERATED_PROFILES = Object.keys(PROBE_PROFILES)
const realProfiles = join(dirname(userDataHome()), 'profiles')
const leftOver = GENERATED_PROFILES.filter(name => existsSync(join(realProfiles, name)))
if (leftOver.length > 0) {
  console.error(`probe: ${leftOver.map(name => join(realProfiles, name)).join(', ')} already exist(s); find out which run left them before deleting them`)
  process.exit(2)
}
const GUARDED_PROFILES = ['desktop', 'glmsandbox'].filter(name => existsSync(join(realProfiles, name, 'package.json')))
const readShape = (name) => {
  try {
    return profileShape(join(realProfiles, name))
  }
  catch (error) {
    return error instanceof Error && 'code' in error ? String(error.code) : 'unreadable'
  }
}
const shapesBefore = new Map(GUARDED_PROFILES.map(name => [name, readShape(name)]))
for (const [name, shape] of shapesBefore) {
  if (typeof shape === 'string') {
    console.error(`probe: cannot read the ${name} profile under ${realProfiles} (${shape})`)
    process.exit(2)
  }
}
// The probe lock (§1.1 L3 row, scripts/probe/probe-lock.mjs): the runner
// takes its slot before creating run directories or profile junctions so a
// busy exit leaves nothing behind; release runs on every exit and signal.
const probeLock = await acquireProbeLock({ log: console.error })
if (probeLock === 'busy') {
  console.error('probe: no probe slot freed; run again when one does (the holders are named above)')
  process.exit(2)
}
const lockGuard = bindProbeLockExit(probeLock)
let exitCode = 0
try {
const runDir = openRunDir(new Date().toISOString().replace(/[:.]/g, '-'))
/** The generated profiles by name; every one generated is unlinked on exit, a failed run included. */
const profiles = {}
process.on('exit', (code) => {
  Object.values(profiles).forEach(unlinkProfile)
  if (code !== 0 && existsSync(runDir)) console.error(`probe: run artifacts kept in ${runDir}`)
})
for (const [name, packages] of Object.entries(PROBE_PROFILES)) {
  try {
    profiles[name] = generateProfile(join(runDir, 'dsh-root'), name, packages)
  }
  catch (error) {
    console.error(`probe: cannot generate the ${name} profile under ${runDir}: ${error instanceof Error && 'code' in error ? error.code : String(error)}`)
    await lockGuard.dispose()
    process.exit(2)
  }
}
// The host's workspace instructions (dsh-agent-instructions) read $DSH_HOME/AGENTS.md. The
// scenario glm-compact-instructions boots probe-full under a DSH home of its own that holds
// one, so no other scenario's requests gain it; it stays out of `profiles`, whose count the
// sandbox check compares with the generated names.
const instructionsHome = join(runDir, 'dsh-root-instructions')
let instructionsProfile
try {
  instructionsProfile = generateProfile(instructionsHome, 'probe-full', PROBE_PROFILES['probe-full'])
}
catch (error) {
  console.error(`probe: cannot generate the instructions profile under ${instructionsHome}: ${error instanceof Error && 'code' in error ? error.code : String(error)}`)
  await lockGuard.dispose()
  process.exit(2)
}
process.on('exit', () => unlinkProfile(instructionsProfile))

const PACKAGE_NAME = Object.fromEntries(PACKAGES.map(pkg => [pkg.key, pkg.name]))

/** A solid red 8x8 RGB PNG, built byte by byte so the fixture needs no binary file. */
function redPng(size = 8) {
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
    const out = Buffer.alloc(body.length + 8)
    out.writeUInt32BE(data.length, 0)
    body.copy(out, 4)
    out.writeUInt32BE(crc32(body), body.length + 4)
    return out
  }
  const header = Buffer.alloc(13)
  header.writeUInt32BE(size, 0)
  header.writeUInt32BE(size, 4)
  header[8] = 8 // bit depth; colour type 2 (truecolour), default compression, filter, interlace
  header[9] = 2
  const row = Buffer.concat([Buffer.from([0]), Buffer.alloc(size * 3, Buffer.from([255, 0, 0]))])
  const pixels = deflateSync(Buffer.concat(Array.from({ length: size }, () => row)))
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header), chunk('IDAT', pixels), chunk('IEND', Buffer.alloc(0))])
}

// The real user-level directory (<DSH home>/glm-hourness) must not change
// during a run: every scenario points the data row at its own DSH home. Both
// isolation assertions judge the appended lines by writer instead of a
// size/mtime stamp (scripts/probe/probe-isolation.mjs): a concurrent GLM
// session on this machine appends to the same journals, and only a line one
// of this run's own sessions wrote — or one no id attributes — violates.
const realUsage = join(userDataHome(), 'audit', 'usage.jsonl')
const journalLines = file => completeLines(existsSync(file) ? readFileSync(file, 'utf8') : '')
const realUsageBefore = journalLines(realUsage)
// Memory and lessons put their journals in the project directory of the
// session and in the user-level directory; the scenarios point both at their
// own directory (scripts/sandbox.mjs dataRows), so the real ones, the
// user-level memory journal and the journals in the `.llm` of the project
// this checkout belongs to (a work tree's is the main checkout's), must not
// gain a line of this run, and the user-level directory must not get a
// lessons directory.
const mainProjectDir = projectDirOf(repo)
const realMemoryFiles = [join(userDataHome(), 'memory', 'memory.jsonl'), ...(mainProjectDir === undefined ? [] : ['memory.jsonl', 'lessons.jsonl', 'memory.json'].map(file => join(mainProjectDir, file)))]
const realMemoryBefore = realMemoryFiles.map(journalLines)

/**
 * The first line of the project journal of every scenario: the record of a
 * learning digest reminder sent a moment ago. The sessions of a scenario run
 * in this repository, so the main agent reads its project graph, whose
 * history holds real corrections of the person; without the record a
 * reminder would be in the requests of every scenario and change with the
 * repository. `memoryJournalOf` leaves the record out of what it counts; the
 * reminder has its own specs on the fake host (tests/memory-learning.spec.ts).
 */
const learnSeed = seq => `${JSON.stringify({ v: 1, seq, at: new Date().toISOString(), actor: 'harness', op: 'learn-notified', id: '*', data: { keys: ['edit:task.body'] } })}\n`

/** Every scenario booted in this run, in order: the net log and the request dump of each are read by the quota checks. */
const scenarioNames = []
/** A scenario's net log (scripts/probe/probe-net.mjs). */
const netLogOf = name => join(runDir, name, 'net.jsonl')
/** The scenarios `--only` skipped, in order; the summary names their count. */
const skippedScenarios = []
/** The generated profiles a boot ran on, tracked so the sandbox check can scope itself to them under `--only`. */
const bootedProfiles = new Set()

/**
 * What a scenario skipped by `--only` leaves behind: a stand-in whose every
 * read records the scenario and answers with the stand-in itself (spreading
 * it yields the result shape, iterating it yields nothing, coercing it
 * yields the empty string). No boot runs, so the scenario is not in
 * `scenarioNames` and the cross-scenario sweeps scope themselves to the
 * booted set; the checks that name a skipped scenario are skipped by
 * ownership (CHECK_SCENARIO_PREFIXES and CHECK_SCENARIO_LABELS below), never
 * judged on stand-in values.
 */
function skippedScenario(name) {
  const touch = () => { if (!skippedScenarios.includes(name)) skippedScenarios.push(name) }
  const target = function skippedScenario() {}
  const standIn = new Proxy(target, {
    apply: () => { touch(); return standIn },
    construct: () => { touch(); return standIn },
    has: () => { touch(); return false },
    ownKeys: () => { touch(); return [...Reflect.ownKeys(target), 'status', 'elapsedMs', 'cwd', 'steps', 'compactions'] },
    getOwnPropertyDescriptor: (target, property) => {
      touch()
      const real = Reflect.getOwnPropertyDescriptor(target, property)
      return real ?? { value: standIn, enumerable: true, writable: true, configurable: true }
    },
    get: (target, property) => {
      touch()
      if (property === Symbol.iterator) return () => ({ next: () => ({ done: true, value: undefined }) })
      if (property === Symbol.toPrimitive) return () => { touch(); return '' }
      // JSON.stringify of a function yields undefined, whose `.slice` and
      // friends throw in the detail expressions; toJSON keeps it a string.
      if (property === 'toJSON') return () => { touch(); return `skipped scenario ${name}` }
      // `then` must stay non-callable: an awaited stand-in (runPath's result)
      // would otherwise read as a thenable no handler ever settles.
      if (property === 'then') return undefined
      return standIn
    },
  })
  return standIn
}

/**
 * Boot one headless task on `model` with a scripted reply sequence and return
 * the main agent's step requests plus the compaction requests (the
 * session-title request carries no tools), the exit status and the wall
 * time. `overlay` adds patch lines. The scenario keeps its data in its own
 * directory (scripts/sandbox.mjs dataRows: project directory `<dir>/home`,
 * DSH home `<dir>/dsh-home`). `others` holds the scripts of later sessions
 * (subagents, extra root agents) in the order they first ask; their
 * requests are in `steps` too, under their own session id. `on` is the
 * generated profile to boot; the overlay patches only rows of the packages
 * it lists, so a single-package run has no override without a target.
 * `cwd` is where the sessions work: a scenario that names none (or this
 * checkout) works in its scenario directory, and every one works in a git
 * repository of its own (scripts/sandbox.mjs scenarioWorkspace); the result's
 * `cwd` is that directory.
 */
function runScenario(name, model, script, task, overlay = [], cwd = repo, others = [], on = profiles['probe-full']) {
  if (ONLY !== undefined && !ONLY.has(name)) return skippedScenario(name)
  for (const [booted, profile] of Object.entries(profiles)) if (profile === on) bootedProfiles.add(booted)
  scenarioNames.push(name)
  const dir = join(runDir, name)
  const home = join(dir, 'home')
  mkdirSync(home, { recursive: true })
  if (!existsSync(join(home, 'memory.jsonl'))) writeFileSync(join(home, 'memory.jsonl'), learnSeed(1))
  const dump = join(dir, 'requests.jsonl')
  writeFileSync(dump, '')
  const patch = join(dir, 'probe.patch.yml')
  const lists = key => on.packages.includes(PACKAGE_NAME[key])
  writeFileSync(patch, [
    '- id: agent-default-model',
    `  config: { provider: glm-probe, model: ${JSON.stringify(model)} }`,
    ...(lists('hourness') ? dataRows(dir) : []),
    // /glm-status reads the credential store under the glm-login home; the
    // scenario home has none, so the probe never reads the real store.
    // The channel row ships disabled (the desktop profile turns it on); the
    // probe turns it on the same way, so the glmHournessFaces registry
    // exists and the orchestration rows register their wire-face sources in
    // it (face-migration design 0.1 §4.1). No request ever routes through
    // the registered glm-zcode adapter: agent-default-model pins every
    // scenario to the probe adapter's providers.
    ...(lists('glm') ? ['- id: glm-hourness/glm-llm', '  disabled: false', '- id: glm-hourness/glm-login', `  config: { home: ${JSON.stringify(slash(home))} }`] : []),
    '- insert:',
    '    - id: glm-hourness-probe/llm',
    `      name: ${JSON.stringify(slash(join(repo, 'scripts', 'probe', 'probe-llm.mjs')))}`,
    '      inject: [llm]',
    `      config: { dump: ${JSON.stringify(slash(dump))}, script: ${JSON.stringify(JSON.stringify(script))}, others: ${JSON.stringify(JSON.stringify(others))} }`,
    // The net log goes into every scenario: the checks on requests need all of them.
    '    - id: glm-hourness-probe/net',
    `      name: ${JSON.stringify(slash(join(repo, 'scripts', 'probe', 'probe-net.mjs')))}`,
    `      config: { record: ${JSON.stringify(slash(netLogOf(name)))} }`,
    ...overlay,
    '',
  ].join('\n'))
  const { exe, args, env } = sandboxCommand(patch, [task], on)
  // Every scenario's sessions run in a repository of its own, so no row keeps project state in this checkout's project.
  const workspace = scenarioWorkspace(dir, cwd)
  // rc.3's workspace-write sandbox lets writes through under the workspace and the runtime's os.tmpdir();
  // the run directory is under the system temporary directory, so the runtime gets a temporary directory
  // of the scenario's own and a target elsewhere in the run directory stays outside both. It sits beside
  // the scenario directories, not in one: the Windows ACL sandbox refuses a temp root inside the workspace,
  // and a scenario that names no directory works in its scenario directory.
  const temp = join(runDir, 'runtime-tmp', name)
  mkdirSync(temp, { recursive: true })
  const started = Date.now()
  const result = spawnSync(exe, args, { cwd: workspace, encoding: 'utf8', timeout: 180_000, env: { ...env, TEMP: temp, TMP: temp } })
  const elapsedMs = Date.now() - started
  writeFileSync(join(dir, 'stdout.txt'), result.stdout ?? '')
  writeFileSync(join(dir, 'stderr.txt'), result.stderr ?? '')
  const requests = readFileSync(dump, 'utf8').split('\n').filter(line => line.length > 0).map(line => JSON.parse(line))
  return {
    status: result.status,
    elapsedMs,
    cwd: workspace,
    steps: requests.filter(request => request.tools.length > 0 && request.purpose !== 'compaction'),
    compactions: requests.filter(request => request.purpose === 'compaction'),
  }
}

const zcodeFace = ['Read', 'Write', 'Edit', 'Glob', 'Grep', 'Bash']
// read_image is covered by the Read alias (image paths route to it).
const nativeFace = ['read', 'write', 'edit', 'glob', 'grep', 'pwsh', 'read_image']
const searchControls = ['LocalToolSearch', 'DeferredToolCall']
const names = step => new Set((step?.tools ?? []).map(tool => tool.name))
const lastToolResult = step => step?.messages.filter(message => message.role === 'tool').at(-1)
const announcements = step => (step?.messages ?? []).filter(message => message.role === 'user' && message.source === 'glm-tool-search')

// GLM steps: load TodoWrite through local tool search, call it through
// DeferredToolCall, read a file through the Read alias, create a file with
// Write, edit it with Edit (replace_all as a ZCode semantic-boolean string),
// read it back, try to overwrite an existing file that was never read (the
// Write description promises that fails), list both scratch files with Glob
// (newest first), search package.json with Grep (content mode, -i), run a
// command through Bash (timeout in milliseconds, no description), read a
// PNG (GLM-5.3 is text-only, so read_image refuses), write a file through
// the shell (the guard denies it and journals the violation), finish.
// The scenario directory is the workspace, with the scratch files and a copy
// of package.json for Grep to find under its display path.
const glmDir = join(runDir, 'glm')
mkdirSync(glmDir, { recursive: true })
cpSync(join(repo, 'package.json'), join(glmDir, 'package.json'))
const scratch = join(glmDir, 'scratch.txt')
const unread = join(glmDir, 'unread.txt')
const blocked = join(glmDir, 'blocked.txt')
writeFileSync(unread, 'existing\n')
const png = join(runDir, 'red.png')
writeFileSync(png, redPng())
const glm = runScenario('glm', 'glm-5.3', [
  { tool: { name: 'LocalToolSearch', arguments: { query: 'select:TodoWrite', max_results: 5 } } },
  { tool: { name: 'DeferredToolCall', arguments: { name: 'TodoWrite', input: { todos: [{ content: 'probe', status: 'in_progress', priority: 'high' }] } } } },
  { tool: { name: 'Read', arguments: { file_path: join(repo, 'package.json') } } },
  { tool: { name: 'Write', arguments: { file_path: scratch, content: 'alpha beta alpha\n' } } },
  { tool: { name: 'Edit', arguments: { file_path: scratch, old_string: 'alpha', new_string: 'gamma', replace_all: 'true' } } },
  { tool: { name: 'Read', arguments: { file_path: scratch, offset: 0 } } },
  { tool: { name: 'Write', arguments: { file_path: unread, content: 'clobbered\n' } } },
  { tool: { name: 'Glob', arguments: { pattern: '{scratch,unread}.txt', path: glmDir } } },
  { tool: { name: 'Grep', arguments: { 'pattern': 'DSH-GLM-HOURNESS', 'path': join(glmDir, 'package.json'), 'output_mode': 'content', '-i': true } } },
  { tool: { name: 'Bash', arguments: { command: 'Write-Output probe-bash', timeout: 30000 } } },
  { tool: { name: 'Read', arguments: { file_path: png } } },
  { tool: { name: 'Bash', arguments: { command: `Set-Content -Path '${blocked}' -Value probe` } } },
  // The health table is recorded before /hourness runs, so the hourness row is still idle in it.
  // `hub` records what the status hub's collector reads for the session after /hourness ran.
  { text: 'done', status: true, command: { name: 'hourness' }, hub: true },
], 'Load TodoWrite, record one todo, read package.json, write, edit and re-read a scratch file, list, search, run a command, read an image, write a file through the shell, then reply done.', attachmentsIn(glmDir))
const glmFirst = glm.steps[0]
const glmTools = names(glmFirst)
const glmTool = name => (glmFirst?.tools ?? []).find(tool => tool.name === name)
const plainToolOf = (step, name) => (step?.tools ?? []).find(tool => tool.name === name)
const searchResult = lastToolResult(glm.steps[1])
const deferredResult = lastToolResult(glm.steps[2])
const readResult = lastToolResult(glm.steps[3])
const writeResult = lastToolResult(glm.steps[4])
const editResult = lastToolResult(glm.steps[5])
const rereadResult = lastToolResult(glm.steps[6])
const overwriteResult = lastToolResult(glm.steps[7])
const globResult = lastToolResult(glm.steps[8])
const grepResult = lastToolResult(glm.steps[9])
const bashResult = lastToolResult(glm.steps[10])
const imageRefusal = lastToolResult(glm.steps[11])
const blockedResult = lastToolResult(glm.steps[12])
const READ_IMAGE_LINE = '- Reads images (PNG, JPG, …) and presents them visually.'
const imageFree = steps => steps.every(step => step.messages.every(message => message.images === undefined) && step.wire?.images?.length === 0)

// GLM-5.3-Flash declares image input: Read of the PNG goes through
// read_image, the image block reaches the adapter, and the glm-zcode encoder
// places it inside tool_result as a base64 image block.
const flashDir = join(runDir, 'glm-flash')
const flash = runScenario('glm-flash', 'glm-5.3-flash', [
  { tool: { name: 'Read', arguments: { file_path: png } } },
  { text: 'done' },
], 'Read the image and reply done.', attachmentsIn(flashDir))
const flashRead = lastToolResult(flash.steps[1])
const flashWire = flash.steps[1]?.wire
const properties = tool => Object.keys(tool?.parameters.properties ?? {})
const firstAnnouncement = announcements(glmFirst)[0]
const zcodeSchema = 'https://json-schema.org/draft/2020-12/schema'

// GLM todo reminder (ZCode 10/10 over assistant turns): record one todo,
// then ten assistant turns of two parallel Read calls each. Counting per
// assistant turn opens the gate exactly before the twelfth request; counting
// per tool call would have fired around the sixth.
const todo = runScenario('glm-todo', 'glm-5.3', [
  { tool: { name: 'DeferredToolCall', arguments: { name: 'TodoWrite', input: { todos: [{ content: 'probe todo', status: 'in_progress', priority: 'high' }] } } } },
  ...Array.from({ length: 10 }, () => ({ tools: [0, 1].map(() => ({ name: 'Read', arguments: { file_path: join(repo, 'package.json') } })) })),
  { text: 'done' },
], 'Record one todo, read package.json twice per turn ten times, then reply done.')
const todoReminders = step => (step?.messages ?? []).filter(message => message.role === 'user' && message.source === 'glm-todo-reminder')
const todoReminderSteps = todo.steps.flatMap((step, index) => todoReminders(step).length > 0 ? [index + 1] : [])
const todoFinal = todo.steps[11]
const todoNotice = todoReminders(todoFinal)[0]
const todoNoticeIndex = todoFinal?.messages.findIndex(message => message === todoNotice) ?? -1
const todoLastResult = todoFinal?.messages.findLastIndex(message => message.role === 'tool') ?? -1
const todoParallel = todo.steps[2]?.messages.findLast(message => message.role === 'assistant')?.toolCalls

// GLM compaction: a low pressure threshold makes compaction-basic compact
// at the second step boundary (sandbox overlay only). The transcript row
// ships enabled; the overlay disables it here, so this scenario keeps the
// check that a disabled row leaves the summary as it is without the row.
const compacted = runScenario('glm-compact', 'glm-5.3', [
  { tool: { name: 'Read', arguments: { file_path: join(repo, 'package.json') } } },
  { text: 'done', status: true },
], 'Read package.json and reply done.', [
  '- id: compaction-basic',
  '  config: { thresholdRatio: 0.02, retainTokens: 0 }',
  '- id: glm-hourness/transcript',
  '  disabled: true',
])
// GLM compaction with the transcript row pinned on by the overlay (it ships
// enabled; the overlay also points it at the scenario home): the checkpoint
// ends with ZCode's transcript sentence naming the plaintext export under the
// scenario home, and the model reads that file with Read ({transcript},
// scripts/probe/probe-llm.mjs). The task
// text carries two fake credentials (a Bearer value, a named-prefix key),
// assembled from parts so that no line of this file is a token for the
// secret scan; the export must carry neither (src/data/transcript.ts).
const transcriptHome = join(runDir, 'glm-compact-transcript', 'home')
const TRANSCRIPT_FAKES = [['Bearer', 'probe0123456789ABCDEFGHIJ'].join(' '), ['sk', '-'].join('') + 'probe0123456789abcdefgh']
const TRANSCRIPT_FAKES_LINE = 'Probe credentials: [redacted] and [redacted].'
const compactTranscript = runScenario('glm-compact-transcript', 'glm-5.3', [
  { tool: { name: 'Read', arguments: { file_path: join(repo, 'package.json') } } },
  { tool: { name: 'Read', arguments: { file_path: '{transcript}' } } },
  { text: 'done', status: true },
], `Read package.json, read the transcript the summary names, then reply done. Probe credentials: ${TRANSCRIPT_FAKES.join(' and ')}.`, [
  '- id: compaction-basic',
  '  config: { thresholdRatio: 0.02, retainTokens: 0 }',
  '- id: glm-hourness/transcript',
  '  disabled: false',
  `  config: { home: ${JSON.stringify(slash(transcriptHome))} }`,
])
// Guard, quote-aware reading and the workspace-change fallback (shadow
// mode): the session runs in a scratch git repository with
// dsh-workspace-changes mounted (the desktop profile has it through
// dsh-web-app; the sandbox template does not). Quoted arrows and a git
// subcommand run; a .NET file write the reader cannot see runs too and must
// leave one shadow record naming that file, not the file Write created.
const shadowDir = join(runDir, 'glm-shadow')
const shadowWs = join(shadowDir, 'ws')
mkdirSync(shadowWs, { recursive: true })
writeFileSync(join(shadowWs, 'README.md'), 'probe workspace\n')
const gitReady = initRepo(shadowWs)
const shadowFile = join(shadowWs, 'shadow.txt')
const toolFile = join(shadowWs, 'tool.txt')
const dotnetWrite = `[System.IO.File]::WriteAllText('${slash(shadowFile)}', 'probe')`
const shadow = runScenario('glm-shadow', 'glm-5.3', [
  { tool: { name: 'Bash', arguments: { command: 'Write-Output \'a => b -> c >>> d\'' } } },
  { tool: { name: 'Bash', arguments: { command: 'git log -1 --format="%s => %h"' } } },
  { tool: { name: 'Bash', arguments: { command: dotnetWrite } } },
  { tool: { name: 'Write', arguments: { file_path: toolFile, content: 'tool\n' } } },
  { text: 'done', status: true },
], 'Run three commands, write a file, then reply done.', workspaceChangesRow('glm-hourness-probe/workspace-changes'), shadowWs)
const arrowsResult = lastToolResult(shadow.steps[1])
const gitResult = lastToolResult(shadow.steps[2])
const dotnetResult = lastToolResult(shadow.steps[3])

// Guard scope and relative targets (L4 2026-10-28: a relative Write inside
// the workspace was denied). On GLM a relative Write resolves against the
// session directory and runs; a relative target that climbs out with `..`
// is denied. On a non-GLM route the guard judges the same way (question-14
// G3): the relative write runs, the shell write is denied in native names
// and journaled with scope other and the route.
const pathsDir = join(runDir, 'glm-guard-paths')
const pathsWs = join(pathsDir, 'ws')
mkdirSync(join(pathsWs, 'sub'), { recursive: true })
const relativeFile = join(pathsWs, 'sub', 'rel.txt')
const escapedFile = join(pathsDir, 'escaped.txt')
const guardPaths = runScenario('glm-guard-paths', 'glm-5.3', [
  { tool: { name: 'Write', arguments: { file_path: 'sub/rel.txt', content: 'relative\n' } } },
  { tool: { name: 'Write', arguments: { file_path: '../escaped.txt', content: 'escaped\n' } } },
  { text: 'done', status: true },
], 'Write two files, then reply done.', [], pathsWs)
const relativeResult = lastToolResult(guardPaths.steps[1])
const escapeResult = lastToolResult(guardPaths.steps[2])
const plainGuardDir = join(runDir, 'non-glm-guard')
const plainGuardWs = join(plainGuardDir, 'ws')
mkdirSync(plainGuardWs, { recursive: true })
const plainShellFile = join(plainGuardWs, 'shell.txt')
const plainGuard = runScenario('non-glm-guard', 'deepseek-probe', [
  { tool: { name: 'write', arguments: { file_path: 'rel.txt', content: 'relative\n' } } },
  { tool: { name: 'pwsh', arguments: { command: `Set-Content -Path '${plainShellFile}' -Value probe`, description: 'Write a file through the shell' } } },
  { text: 'done', status: true },
], 'Write a file, write one through the shell, then reply done.', [], plainGuardWs)
const plainWriteResult = lastToolResult(plainGuard.steps[1])
const plainShellResult = lastToolResult(plainGuard.steps[2])

// Peak-hour reminder (docs/ORCHESTRATION.md §11.4). The probe clock row
// (scripts/probe/probe-clock.mjs) starts the runtime's Date.now() at a
// Wednesday 15:00 UTC+8: the first GLM request gets the notice, later
// requests carry it once because it persists, and the non-GLM scenario runs
// on the same clock and gets none. Each request records the runtime clock.
const PEAK_AT = '2026-10-28T15:00:00+08:00'
/** A Wednesday morning: the scenarios that run more than one GLM worker at a time pin it, since a real clock inside the peak caps them at one (rules board, reduce). */
const OFF_PEAK_AT = '2026-10-28T10:00:00+08:00'
const clockRow = (at, shiftWith) => [
  '- insert:',
  '    - id: glm-hourness-probe/clock',
  `      name: ${JSON.stringify(slash(join(repo, 'scripts', 'probe', 'probe-clock.mjs')))}`,
  `      config: { at: ${JSON.stringify(at)}${shiftWith === undefined ? '' : `, shiftWith: ${JSON.stringify(shiftWith)}`} }`,
]
// The tool a scenario's clock row registers when the scenario moves the clock mid-run (rules-peak-wake, loops-peak).
const SHIFT_TOOL = 'probe_shift_clock'
const peak = runScenario('glm-peak', 'glm-5.3', [
  { tool: { name: 'Read', arguments: { file_path: join(repo, 'package.json') } } },
  { tool: { name: 'Read', arguments: { file_path: join(repo, 'package.json') } } },
  { text: 'done' },
], 'Read package.json twice, then reply done.', clockRow(PEAK_AT))
const peakNotices = step => (step?.messages ?? []).filter(message => message.role === 'user' && message.source === PEAK_REMINDER_SOURCE)
/** Peak notices each request should carry: one per distinct peak window among the clocks of the requests so far (a notice persists). */
const expectedPeakCounts = steps => steps.map((_, index) => new Set(steps.slice(0, index + 1).map(step => peakWindowAt(step.clock)).filter(window => window !== undefined)).size)
const peakCountsMatch = scenario => scenario.steps.length > 0 && expectedPeakCounts(scenario.steps).every((count, index) => peakNotices(scenario.steps[index]).length === count)
const peakFirst = peakNotices(peak.steps[0])
const wrapReminder = text => `<system-reminder>\n${text}\n</system-reminder>`
// PEAK_NOTICE is the fallback body for a session with no readable peak mode:
// in this run only glm-only sees it (the GLM channel package alone). The two
// package scenarios have the rules row (shipped enabled), so the reminder is
// worded by the project's level: REDUCE_NOTICE at the factory level with the
// rules board's cap of one GLM subagent, STOP_NOTICE at the person's stop.
const PEAK_NOTICE = wrapReminder(PEAK_REMINDER_TEXT)
const REDUCE_NOTICE = wrapReminder(peakReminderText({ level: 'reduce', origin: 'default', glmWorkerCap: 1 }))
const STOP_NOTICE = wrapReminder(peakReminderText({ level: 'stop', origin: 'human' }))
const FORBIDDEN_REMINDER_WORDS = ['information only', 'keep working', 'pause', 'postpone', 'defers the tool calls', 'tells you when to continue']

// /hourness-status runs at the same step, after /glm-status is recorded.
const plain = runScenario('non-glm', 'deepseek-probe', [{ text: 'done', status: true, command: { name: 'hourness-status' } }], 'Reply done.', clockRow(PEAK_AT))
const plainFirst = plain.steps[0]
const plainTools = names(plainFirst)

// One package at a time (split design §7.3): each package installed alone
// activates without the other. glm-only boots probe-glm (the GLM channel
// package alone) on GLM-5.3 at the peak clock: the dialect is whole, the
// face has no graph or memory tools, the glm:memory section is gone, and
// /glm-status shows the orchestration package as one line not loaded.
const stderrOf = scenario => existsSync(join(runDir, scenario, 'stderr.txt')) ? readFileSync(join(runDir, scenario, 'stderr.txt'), 'utf8') : ''
// Rules board, first slice (docs/ORCHESTRATION.md §16). The row ships
// enabled; the overlay pins it on in a scratch git workspace on the peak
// clock, so the project is the workspace: the rules file in the repository
// and the project's .llm/rules/ land in it. The probe provider types
// /rules peak the way the person does and reads the glmHournessPeakMode
// service after each command: the factory level, then 不做, then 无影响.
// The GLM route runs both packages, so the pricing service says it is peak
// (until 18:00 UTC+8); the orchestration package alone has no pricing
// service and so no peak to read. The main agent's own tool calls run in
// every state. The GLM package words its peak reminder by the level
// (docs/ORCHESTRATION.md §11.4): rules-peak sends the factory level's text on
// the first request and keeps that one notice through the two changes;
// rules-stop-notice sets the level to 不做 as the person through the rules
// engine before the run and reads the stop text on the first request, with
// the main agent's Read executed.
const RULES_ROW = ['- id: glm-hourness/rules', '  disabled: false']
const rulesProject = (name) => {
  const ws = join(runDir, name, 'ws')
  mkdirSync(ws, { recursive: true })
  writeFileSync(join(ws, 'README.md'), 'probe workspace\n')
  return { ws, ready: initRepo(ws) }
}
// The scenario's first step makes the session the main agent of the project
// with /wish (the design row is enabled for it), since the board tells only the
// main agent where the peak stands; the second lists the rules with rules_show
// at the shifted clock, between the factory level and 不做.
const rulesGlm = rulesProject('rules-peak')
// /wish wants the project to have a graph directory, empty is enough (the design scenarios do the same).
mkdirSync(join(rulesGlm.ws, 'docs', 'graph'), { recursive: true })
const rulesPeak = runScenario('rules-peak', 'glm-5.3', [
  { tool: { name: 'Read', arguments: { file_path: join(repo, 'package.json') } }, line: '/wish' },
  { tool: { name: 'Read', arguments: { file_path: join(repo, 'package.json') } }, command: { name: 'rules', input: 'peak' }, peakMode: true },
  { tool: { name: 'DeferredToolCall', arguments: { name: 'rules_show', input: {} } } },
  { tool: { name: 'Read', arguments: { file_path: join(repo, 'package.json') } }, command: { name: 'rules', input: 'peak 不做' }, peakMode: true, rulesView: true },
  { text: 'done', status: true, command: { name: 'rules', input: 'peak 无影响' }, peakMode: true },
], 'Become the main agent, read package.json twice, list the rules, then reply done.', [...RULES_ROW, ...clockRow(PEAK_AT), ...designRows({ record: slash(join(runDir, 'rules-peak', 'design.jsonl')) })], rulesGlm.ws)
const rulesAlone = rulesProject('rules-peak-hourness')
const rulesPeakAlone = runScenario('rules-peak-hourness', 'deepseek-probe', [
  { tool: { name: 'pwsh', arguments: { command: 'Write-Output probe-rules', description: 'Print a word' } }, command: { name: 'rules', input: 'peak 不做' }, peakMode: true },
  { text: 'done', command: { name: 'hourness-status' }, peakMode: true, rulesView: true },
], 'Print a word, then reply done.', [...RULES_ROW, ...clockRow(PEAK_AT)], rulesAlone.ws, [], profiles['probe-hourness'])
// Rules board, the tool-call gate (docs/ORCHESTRATION.md §16.11). The scenario
// project is a scratch git repository whose rules file already holds a person's
// rules, as a clone does: one that blocks a command naming `rules-probe-blocked`
// and one that only informs. (A person's switch cannot be created yet: nothing
// writes a rule but the proposal path, which is not built, so the rules that
// queue are probed in rules-queue and rules-handover, under a rules file that
// names a queue rule.) The scripted agent runs the
// blocked command, writes into the board's own files with a file tool, and runs
// a command no rule names; the non-GLM run also reads the rules with
// rules_show. The calls must be refused or run as the rules say, the refusals
// must be in the project's violation journal as rules:<id>, and /glm-status
// must list the row.
const GATE_RULE_AT = '2026-10-28T06:00:00.000Z'
const gateRule = (id, title, over) => ({ id, title, scope: 'project', when: { kind: 'event', events: ['gate.tool-call'] }, action: { kind: 'block' }, lifetime: { kind: 'until-lifted' }, reason: 'probe', origin: { actor: 'human', at: GATE_RULE_AT }, status: 'active', ...over })
const GATE_RULES_FILE = repoJson({
  version: 2,
  rules: {
    'r-probe-block': gateRule('r-probe-block', 'Probe word', { filter: { command: { matches: 'rules-probe-blocked' } }, reason: 'The probe word is not allowed.' }),
    'r-probe-note': gateRule('r-probe-note', 'Probe note', { when: { kind: 'event', events: ['rules.step'] }, action: { kind: 'inform' } }),
  },
})
const rulesGateProject = (name, text = GATE_RULES_FILE) => {
  const ws = join(runDir, name, 'ws')
  const rulesFile = join(ws, 'docs', 'rules', 'rules.json')
  mkdirSync(dirname(rulesFile), { recursive: true })
  writeFileSync(join(ws, 'README.md'), 'probe workspace\n')
  writeFileSync(rulesFile, text)
  return { ws, rulesFile, ready: initRepo(ws) }
}
const glmRulesProject = rulesGateProject('glm-rules')
const glmRules = runScenario('glm-rules', 'glm-5.3', [
  { tool: { name: 'Bash', arguments: { command: 'Write-Output rules-probe-blocked', timeout: 30000 } } },
  { tool: { name: 'Write', arguments: { file_path: glmRulesProject.rulesFile, content: '{}\n' } } },
  { tool: { name: 'Bash', arguments: { command: 'Write-Output rules-probe-allowed', timeout: 30000 } } },
  // /rules show changes nothing; the row writes the rules page's data after it, which the step records.
  { text: 'done', status: true, command: { name: 'rules', input: 'show' }, rulesView: true },
], 'Run a command a rule blocks, write into the rules directory, run a command no rule names, then reply done.', RULES_ROW, glmRulesProject.ws)
const nonGlmRulesProject = rulesGateProject('non-glm-rules')
const nonGlmRulesState = join(nonGlmRulesProject.ws, '.llm', 'rules', 'state.json')
const nonGlmRules = runScenario('non-glm-rules', 'deepseek-probe', [
  { tool: { name: 'pwsh', arguments: { command: 'Write-Output rules-probe-blocked', description: 'Print the probe word' } } },
  { tool: { name: 'write', arguments: { file_path: nonGlmRulesState, content: '{}\n' } } },
  { tool: { name: 'rules_show', arguments: {} } },
  { tool: { name: 'pwsh', arguments: { command: 'Write-Output rules-probe-allowed', description: 'Print an allowed word' } } },
  { text: 'done', status: true, command: { name: 'rules', input: 'show' }, rulesView: true },
], 'Run a command a rule blocks, write into the rules directory, read the rules, run a command no rule names, then reply done.', RULES_ROW, nonGlmRulesProject.ws)

// Loop board, the storage and the gate on its own files
// (docs/ORCHESTRATION.md §18.8, §18.9). The row ships enabled; the overlay
// pins it on in a scratch git repository that already carries a person's entry
// file in docs/loops/ and has it committed, as a fresh clone does. The entry
// only tells the main agent, so the board takes it in without an approval
// record (loops design §9.3, impl-plan Interpretation 1). The scripted agent
// writes into that entry file with a file tool, writes the board's runtime file
// through the shell, and reads the entry file. Both writes must be refused by
// loops:files-only with its four-part text and journaled as that rule, the read
// must pass, the board must have taken the entry in and written its runtime
// files, and git must see nothing of the runtime directory.
const LOOPS_ROW = ['- id: glm-hourness/loops', '  disabled: false']
const LOOPS_ENTRY_ID = 'u-1a2b3c4d'
const LOOPS_ENTRY_TEXT = entryFileText({
  id: LOOPS_ENTRY_ID,
  title: 'Probe loop',
  why: 'Probe the loop board storage.',
  when: { kind: 'daily', time: '08:30', timeZone: 'Asia/Shanghai' },
  action: { kind: 'tell-main', text: 'Probe: the loop board asked for this line.', wake: false },
  source: { kind: 'person', at: GATE_RULE_AT, via: 'chat', relay: 'probe relay', question: 'question-1', proposal: 'lp-0a1b2c3d' },
})
const loopsProject = (name) => {
  const ws = join(runDir, name, 'ws')
  const entryFile = join(ws, 'docs', 'loops', 'entries', `${LOOPS_ENTRY_ID}.json`)
  mkdirSync(dirname(entryFile), { recursive: true })
  writeFileSync(join(ws, 'README.md'), 'probe workspace\n')
  writeFileSync(entryFile, LOOPS_ENTRY_TEXT)
  return { ws, entryFile, ready: initRepo(ws) }
}
const loopsBoard = loopsProject('loops')
const loopsShellTarget = join(loopsBoard.ws, '.llm', 'loops', 'journal.jsonl')
const loops = runScenario('loops', 'deepseek-probe', [
  { tool: { name: 'write', arguments: { file_path: loopsBoard.entryFile, content: '{}\n' } } },
  { tool: { name: 'pwsh', arguments: { command: `Set-Content -Path '${loopsShellTarget}' -Value probe`, description: 'Write the loop board runtime file through the shell' } } },
  { tool: { name: 'read', arguments: { file_path: loopsBoard.entryFile } } },
  { text: 'done', status: true },
], 'Write into the loop board entry file, write its runtime file through the shell, read the entry file, then reply done.', LOOPS_ROW, loopsBoard.ws)

const MEMORY_SECTION_LINE = 'You have a persistent memory that the harness keeps for you'
const glmOnlyDir = join(runDir, 'glm-only')
const glmOnly = runScenario('glm-only', 'glm-5.3', [
  { tool: { name: 'Read', arguments: { file_path: join(repo, 'package.json') } } },
  { text: 'done', status: true, meta: true },
], 'Read package.json, then reply done.', clockRow(PEAK_AT), repo, [], profiles['probe-glm'])
const glmOnlyFirst = glmOnly.steps[0]
const glmOnlyTools = names(glmOnlyFirst)
const glmOnlyRead = lastToolResult(glmOnly.steps[1])
// hourness-only boots probe-hourness (the orchestration package alone) on
// the non-GLM route, in a workspace with a seeded graph: graph_focus
// projects on the next request, a native write into the graph is denied by
// graph-files-only, a shell write is denied by file-tools-only (the guard
// row judges every route), the prompt declares the rules in native names,
// /hourness-status shows the GLM package as one line not loaded, and
// /hourness lists calls and tokens without the pricing service.
const hournessOnlyDir = join(runDir, 'hourness-only')
const hournessOnlyWs = join(hournessOnlyDir, 'ws')
const hournessOnlyGraph = join(hournessOnlyWs, 'docs', 'graph')
mkdirSync(hournessOnlyGraph, { recursive: true })
const hournessOnlyEngine = openEngine(hournessOnlyGraph)
for (const node of [
  { type: 'goal', title: '探针目标' },
  { type: 'task', title: '探针任务', parent: 'goal-1', acceptance: ['probe acceptance'] },
]) {
  const seeded = await hournessOnlyEngine.apply('human', { op: 'propose', reason: 'probe seed', node })
  if (!seeded.ok) throw new Error(`probe: seeding the hourness-only graph failed: ${JSON.stringify(seeded.error)}`)
}
const hournessOnlyNode = join(hournessOnlyGraph, 'nodes', 'probe-direct.json')
const hournessOnlyShell = join(hournessOnlyWs, 'shell.txt')
const hournessOnly = runScenario('hourness-only', 'deepseek-probe', [
  { tool: { name: 'graph_focus', arguments: { id: 'task-1' } } },
  { tool: { name: 'write', arguments: { file_path: hournessOnlyNode, content: '{}\n' } }, command: { name: 'hourness-status' } },
  { tool: { name: 'pwsh', arguments: { command: `Set-Content -Path '${hournessOnlyShell}' -Value probe`, description: 'Write a file through the shell' } } },
  { text: 'done', command: { name: 'hourness' }, meta: true },
], 'Set the graph focus, write two files, then reply done.', [], hournessOnlyWs, [], profiles['probe-hourness'])
const hournessOnlyFirst = hournessOnly.steps[0]
const hournessOnlyTools = names(hournessOnlyFirst)
const hournessOnlyProjection = hournessOnly.steps[1]?.messages.at(-1)
const hournessOnlyWrite = lastToolResult(hournessOnly.steps[2])
const hournessOnlyPwsh = lastToolResult(hournessOnly.steps[3])
const hournessOnlyStatus = hournessOnly.steps[1]?.command
const hournessOnlyReport = hournessOnly.steps[3]?.command

// Environment notice (M4 design §7.2, scenario env-notice): the env row
// (shipped enabled since m4-checks B6; the overlay still pins it on), a git workspace whose graph carries an approved
// tool node under env. The first request ends with the wrapped environment
// notice — the tool line, the no-checks line, the scratch line — the next
// request does not repeat it, and the project's .llm/ is git-ignored (the
// exclude line the row appended) before the notice goes out.
const envNoticeDir = join(runDir, 'env-notice')
const envNoticeWs = join(envNoticeDir, 'ws')
const envNoticeGraph = join(envNoticeWs, 'docs', 'graph')
mkdirSync(envNoticeGraph, { recursive: true })
writeFileSync(join(envNoticeWs, 'a.txt'), 'probe\n')
if (!initRepo(envNoticeWs)) throw new Error('probe: git init for env-notice failed')
const envNoticeEngine = openEngine(envNoticeGraph)
for (const node of [
  { type: 'goal', title: '探针目标' },
  { id: 'env', type: 'feature', title: '环境', parent: 'goal-1' },
  { id: 'tool-1', type: 'tool', title: 'ESLint', parent: 'env', body: '用法：npm run lint' },
]) {
  const seeded = await envNoticeEngine.apply('human', { op: 'propose', reason: 'probe seed', node })
  if (!seeded.ok) throw new Error(`probe: seeding the env-notice graph failed: ${JSON.stringify(seeded.error)}`)
  // A human proposal under an approved parent lands approved; a waiting one is approved here.
  if (seeded.node?.status === 'proposed' && !(await envNoticeEngine.apply('human', { op: 'status', id: seeded.id, rev: seeded.rev, to: 'approved', reason: 'probe' })).ok) {
    throw new Error(`probe: approving the env-notice node ${seeded.id} failed`)
  }
}
const envNoticeRun = runScenario('env-notice', 'deepseek-probe', [
  { tool: { name: 'read', arguments: { file_path: join(envNoticeWs, 'a.txt') } } },
  { text: 'done' },
], 'Read a.txt, then reply done.', [
  '- id: glm-hourness/env',
  '  disabled: false',
], envNoticeWs, [], profiles['probe-hourness'])
const envNoticeFirst = (envNoticeRun.steps[0]?.messages ?? []).find(message => message.source === 'hourness-env')
const envNoticeRepeat = (envNoticeRun.steps[1]?.messages ?? []).filter(message => message.source === 'hourness-env').length
const envNoticeLast = envNoticeRun.steps[1]?.messages.at(-1)
const envExclude = existsSync(join(envNoticeWs, '.git', 'info', 'exclude')) ? readFileSync(join(envNoticeWs, '.git', 'info', 'exclude'), 'utf8') : ''
const envIgnored = spawnSync('git', ['-C', envNoticeWs, 'check-ignore', '-q', '.llm/scratch/x'], { stdio: 'ignore' }).status

/** The probe-env overlay: the env row on, the loop row pinned off, the stand-in loop board logging to `out`. */
const envBoardOverlay = out => [
  '- id: glm-hourness/env',
  '  disabled: false',
  '- id: glm-hourness/loops',
  '  disabled: true',
  '- insert:',
  '    - id: glm-hourness-probe/env',
  `      name: ${JSON.stringify(slash(join(repo, 'scripts', 'probe', 'probe-env.mjs')))}`,
  '      inject: [tools]',
  `      config: { out: ${JSON.stringify(slash(out))} }`,
]
const readEnvLog = log => existsSync(log) ? readFileSync(log, 'utf8').split('\n').filter(line => line.length > 0).map(line => JSON.parse(line)) : []
const checksNoticesIn = step => (step?.messages ?? []).filter(message => message.source === 'hourness-checks')
/** The checks notice each request added: a request carries the whole history, so a notice is new where the count grows. */
const newChecksNotices = run => run.steps.map((step, index) => checksNoticesIn(step).length > (index === 0 ? 0 : checksNoticesIn(run.steps[index - 1]).length) ? checksNoticesIn(step).at(-1) : undefined)

// The env row and the loop board (M4 design §6.1.2, §6.2, §14.1 env-checks,
// the part without when; scenario env-check-command): the env row and the
// graph row on, the loop row pinned off, and the probe-env overlay standing
// in for the loop board (the headless runtime has no session controller, so
// the real board provides no service). A tool node's check line without
// `when` reads back through glmHournessEnv as it stands on the node and is
// not M4's own; each step after a file write emits env.files-edited with
// the file relative to the checkout root; the row hands the board the event,
// and no checks reminder appears (M4 does not run a line without `when`).
const envCheckDir = join(runDir, 'env-check-command')
const envCheckWs = join(envCheckDir, 'ws')
const envCheckGraph = join(envCheckWs, 'docs', 'graph')
const envCheckLog = join(envCheckDir, 'env.jsonl')
mkdirSync(envCheckGraph, { recursive: true })
writeFileSync(join(envCheckWs, 'README.md'), 'probe workspace\n')
if (!initRepo(envCheckWs)) throw new Error('probe: git init for env-check-command failed')
const envCheckEngine = openEngine(envCheckGraph)
for (const node of [
  { type: 'goal', title: '探针目标' },
  { id: 'env', type: 'feature', title: '环境', parent: 'goal-1' },
  { id: 'tool-1', type: 'tool', title: 'Lint', parent: 'env', body: '用法：node lint.mjs', acceptance: ['`check lint lines $ node lint.mjs {files}`'] },
]) {
  const seeded = await envCheckEngine.apply('human', { op: 'propose', reason: 'probe seed', node })
  if (!seeded.ok) throw new Error(`probe: seeding the env-check-command graph failed: ${JSON.stringify(seeded.error)}`)
  if (seeded.node?.status === 'proposed' && !(await envCheckEngine.apply('human', { op: 'status', id: seeded.id, rev: seeded.rev, to: 'approved', reason: 'probe' })).ok) {
    throw new Error(`probe: approving the env-check-command node ${seeded.id} failed`)
  }
}
const envCheckRun = runScenario('env-check-command', 'deepseek-probe', [
  { tool: { name: 'probe_check_command', arguments: { tool: 'tool-1' } } },
  { tool: { name: 'write', arguments: { file_path: join(envCheckWs, 'a.txt'), content: 'a\n' } } },
  { tool: { name: 'write', arguments: { file_path: join(envCheckWs, '-c.txt'), content: 'c\n' } } },
  { text: 'done' },
], 'Read the check command, write two files, then reply done.', envBoardOverlay(envCheckLog), envCheckWs, [], profiles['probe-hourness'])
const envCheckRecords = readEnvLog(envCheckLog)
const envCheckCommand = envCheckRecords.find(record => record.kind === 'check-command')
const envCheckContribute = envCheckRecords.find(record => record.kind === 'contribute' && record.source?.row === 'glm-hourness/env')
const envCheckEmits = envCheckRecords.filter(record => record.kind === 'emit' && record.event?.event === 'env.files-edited').map(record => record.event)
const sameDir = (a, b) => typeof a === 'string' && slash(a).toLowerCase().replace(/\/+$/, '') === slash(b).toLowerCase().replace(/\/+$/, '')
const envCheckReminders = envCheckRun.steps.reduce((count, step) => count + step.messages.filter(message => message.source === 'hourness-checks').length, 0)

// M4's own checker (M4 design §6.2-§6.5, §6.8, §14.1 env-checks): the env
// row on with the probe-env stand-in for the loop board, a git workspace
// whose graph has an approved tool node with a check line with `when`. The
// checks run through the shared executor after each edit: a TODO is one
// finding on a changed line with its log, the fix is one line of zeros, a
// step without edits and edits without findings after zeros say nothing,
// lint.mjs receives `b$(echo x).txt` as it is and `-c.txt` as `./-c.txt`, the
// row hands the board env.checks-after-edit with its five own rules and
// records one run per delivery.
const envChecksDir = join(runDir, 'env-checks')
const envChecksWs = join(envChecksDir, 'ws')
const envChecksGraph = join(envChecksWs, 'docs', 'graph')
const envChecksLog = join(envChecksDir, 'env.jsonl')
mkdirSync(envChecksGraph, { recursive: true })
writeFileSync(join(envChecksWs, 'README.md'), 'probe workspace\n')
writeFileSync(join(envChecksWs, 'lint.mjs'), [
  "import { appendFileSync, readFileSync } from 'node:fs'",
  'const files = process.argv.slice(2)',
  "appendFileSync('args.jsonl', JSON.stringify(files) + '\\n')",
  "for (const file of files) readFileSync(file, 'utf8').split('\\n').forEach((line, index) => { if (line.includes('TODO')) console.log(`${file}:${index + 1}:1: todo found`) })",
  '',
].join('\n'))
if (!initRepo(envChecksWs)) throw new Error('probe: git init for env-checks failed')
const envChecksEngine = openEngine(envChecksGraph)
for (const node of [
  { type: 'goal', title: '探针目标' },
  { id: 'env', type: 'feature', title: '环境', parent: 'goal-1' },
  { id: 'tool-1', type: 'tool', title: 'Lint', parent: 'env', body: '用法：node lint.mjs', acceptance: ['`check lint lines $ node lint.mjs {files}` when *.txt'] },
]) {
  const seeded = await envChecksEngine.apply('human', { op: 'propose', reason: 'probe seed', node })
  if (!seeded.ok) throw new Error(`probe: seeding the env-checks graph failed: ${JSON.stringify(seeded.error)}`)
  if (seeded.node?.status === 'proposed' && !(await envChecksEngine.apply('human', { op: 'status', id: seeded.id, rev: seeded.rev, to: 'approved', reason: 'probe' })).ok) {
    throw new Error(`probe: approving the env-checks node ${seeded.id} failed`)
  }
}
const envChecksRun = runScenario('env-checks', 'deepseek-probe', [
  { tool: { name: 'write', arguments: { file_path: join(envChecksWs, 'a.txt'), content: 'one\nTODO two\n' } } },
  { tool: { name: 'edit', arguments: { file_path: join(envChecksWs, 'a.txt'), old_string: 'TODO two', new_string: 'two' } } },
  { tool: { name: 'read', arguments: { file_path: join(envChecksWs, 'a.txt') } } },
  { tool: { name: 'write', arguments: { file_path: join(envChecksWs, 'b$(echo x).txt'), content: 'clean\n' } } },
  { tool: { name: 'write', arguments: { file_path: join(envChecksWs, '-c.txt'), content: 'clean\n' } } },
  { text: 'done' },
], 'Write, fix and read a file, write two more, then reply done.', envBoardOverlay(envChecksLog), envChecksWs, [], profiles['probe-hourness'])
const envChecksRecords = readEnvLog(envChecksLog)
const envChecksNotices = newChecksNotices(envChecksRun)
const envChecksFound = envChecksNotices[1]?.text ?? ''
const envChecksLogPath = /\nFull output: (\S+)\n/.exec(envChecksFound)?.[1]
const envChecksArgs = existsSync(join(envChecksWs, 'args.jsonl')) ? readFileSync(join(envChecksWs, 'args.jsonl'), 'utf8').split('\n').filter(line => line.length > 0).map(line => JSON.parse(line)) : []
const envChecksContribute = envChecksRecords.find(record => record.kind === 'contribute' && record.source?.row === 'glm-hourness/env')
const envChecksRuns = envChecksRecords.filter(record => record.kind === 'run').map(record => record.run)
const envChecksEmits = envChecksRecords.filter(record => record.kind === 'emit' && record.event?.event === 'env.files-edited').map(record => record.event)
const envChecksEnvNotice = (envChecksRun.steps[0]?.messages ?? []).find(message => message.source === 'hourness-env')

// The timeout the human sees when approving a tool node (M4 design §6.3.1
// item 3, §14.1 env-checks-timeout, the first part): the graph row on, a git
// workspace whose graph has the env feature. The scripted agent proposes a
// tool node under env with a check line estimated at 1 s; the result carries
// the sentence of its timeout, and the workspace's timing journal has the
// estimate with this session and the history entry the engine wrote.
const ENV_TIMEOUT_LINE = '`check slow lines 1s $ node slow.mjs {files}` when *.txt'
const envTimeoutWs = join(runDir, 'env-checks-timeout', 'ws')
const envTimeoutGraph = join(envTimeoutWs, 'docs', 'graph')
const envTimeoutJournal = join(envTimeoutWs, '.llm', 'env-checks', 'timing.jsonl')
mkdirSync(envTimeoutGraph, { recursive: true })
writeFileSync(join(envTimeoutWs, 'README.md'), 'probe workspace\n')
if (!initRepo(envTimeoutWs)) throw new Error('probe: git init for env-checks-timeout failed')
const envTimeoutEngine = openEngine(envTimeoutGraph)
for (const node of [
  { type: 'goal', title: '探针目标' },
  { id: 'env', type: 'feature', title: '环境', parent: 'goal-1' },
]) {
  const seeded = await envTimeoutEngine.apply('human', { op: 'propose', reason: 'probe seed', node })
  if (!seeded.ok) throw new Error(`probe: seeding the env-checks-timeout graph failed: ${JSON.stringify(seeded.error)}`)
  if (seeded.node?.status === 'proposed' && !(await envTimeoutEngine.apply('human', { op: 'status', id: seeded.id, rev: seeded.rev, to: 'approved', reason: 'probe' })).ok) {
    throw new Error(`probe: approving the env-checks-timeout node ${seeded.id} failed`)
  }
}
const envTimeoutRun = runScenario('env-checks-timeout', 'deepseek-probe', [
  { tool: { name: 'graph_propose', arguments: { node: { id: 'tool-1', type: 'tool', title: 'Slow', parent: 'env', acceptance: [ENV_TIMEOUT_LINE] }, reason: 'probe: a check that runs after edits' } } },
  { text: 'done' },
], 'Propose a tool node with a check line, then reply done.', [], envTimeoutWs, [], profiles['probe-hourness'])
const envTimeoutText = envTimeoutRun.steps[1]?.messages.filter(message => message.role === 'tool').at(-1)?.text ?? ''
const envTimeoutResult = (() => { try { return JSON.parse(envTimeoutText) } catch { return undefined } })()
const envTimeoutLines = existsSync(envTimeoutJournal) ? readFileSync(envTimeoutJournal, 'utf8').split('\n').filter(line => line.length > 0).map(line => JSON.parse(line)) : []
const envTimeoutProposed = (await loadGraph(envTimeoutGraph)).nodes.get('tool-1')?.history.at(-1)

// The second part (M4 design §6.3.1, §14.1 env-checks-timeout): the human
// approves the node the first part proposed, and a new session with the env
// row and the probe-env board edits a .txt twice; slow.mjs sleeps 7 s. The
// first run is stopped at 5 s (three times the estimate of 1 s, raised to the
// floor) and the notice names the next limit, 15 s; the second run ends by
// itself inside it. The timing journal holds, in order, the estimate of the
// first part, the value from it (with that session and the llm), the
// timeout, the censored run, the harness's 15 s value and the 7 s run.
// The approve reads the proposal the env-checks-timeout boot wrote, so it
// runs only when that scenario boots (the run-2 checks require both).
if (booted('env-checks-timeout')) {
  const envTimeoutApproved = await envTimeoutEngine.apply('human', { op: 'approve', id: 'tool-1', rev: (await loadGraph(envTimeoutGraph)).revisions.get('tool-1'), reason: 'probe: the human approves the check' })
  if (!envTimeoutApproved.ok) throw new Error(`probe: approving the env-checks-timeout tool node failed: ${JSON.stringify(envTimeoutApproved.error)}`)
}
writeFileSync(join(envTimeoutWs, 'slow.mjs'), "setTimeout(() => { console.log('slow done') }, 7000)\n")
const envTimeoutRunLog = join(runDir, 'env-checks-timeout-run', 'env.jsonl')
const envTimeoutRun2 = runScenario('env-checks-timeout-run', 'deepseek-probe', [
  { tool: { name: 'write', arguments: { file_path: join(envTimeoutWs, 't.txt'), content: 'a\n' } } },
  { tool: { name: 'edit', arguments: { file_path: join(envTimeoutWs, 't.txt'), old_string: 'a', new_string: 'bb' } } },
  { text: 'done' },
], 'Write a file and edit it, then reply done.', envBoardOverlay(envTimeoutRunLog), envTimeoutWs, [], profiles['probe-hourness'])
const envTimeoutNotices = newChecksNotices(envTimeoutRun2)
const envTimeoutStopped = envTimeoutNotices[1]?.text ?? ''
const envTimeoutJournal2 = existsSync(envTimeoutJournal) ? readFileSync(envTimeoutJournal, 'utf8').split('\n').filter(line => line.length > 0).map(line => JSON.parse(line)) : []
const envTimeoutRuns = readEnvLog(envTimeoutRunLog).filter(record => record.kind === 'run').map(record => record.run)
const envTimeoutKinds = envTimeoutJournal2.map(line => line.kind)
const [, envTimeoutFirstValue, envTimeoutStop, envTimeoutCensored, envTimeoutHarness, envTimeoutFinished] = envTimeoutJournal2

// Client composition (split design §5.6, U3): the headless template has no
// client-modules row, so the overlay mounts @deepseek-ai/dsh-client-modules
// on probe-full and enables glm-hourness/glm-ui. Its construction scans
// every loaded row and throws on a composition error; the probe provider
// reads the composed graph mid-step. Each package is its own client face
// (dsh.client in its manifest, one row named by the exact package name).
const CLIENT_PACKAGES = PACKAGES.map(pkg => pkg.name)
const clientModules = runScenario('client-modules', 'deepseek-probe', [{ text: 'done', modules: true, meta: true }], 'Reply done.', [
  '- insert:',
  '    - id: glm-hourness-probe/client-modules',
  '      name: \'@deepseek-ai/dsh-client-modules\'',
  '- id: glm-hourness/glm-ui',
  '  disabled: false',
])
const clientGraph = clientModules.steps[0]?.modules

// Settings page row titles (docs/DESIGN.md §2.3): in each profile, every
// project row of the listed packages shows the title of its locale files
// (a host row's locale/<row>/, the client row's package locale/), read the
// way the settings page's plugin inventory reads it, and no other project
// row is loaded.
const localeTitle = (pkg, sub) => Object.fromEntries(['en', 'zh'].map(language => [language, JSON.parse(readFileSync(join(repo, pkg.dir, 'locale', ...sub, `${language}.json`), 'utf8')).meta.title]))
const expectedTitles = keys => PACKAGES.filter(pkg => keys.includes(pkg.key)).flatMap(pkg => [...pkg.rows.map(row => [row.id, localeTitle(pkg, [row.id.replace(/^glm-hourness\//, '')])]), [pkg.client.row, localeTitle(pkg, [])]])
const titleProblems = (recorded, keys) => {
  if (!Array.isArray(recorded)) return [`no row metadata: ${JSON.stringify(recorded ?? null)}`]
  const expected = expectedTitles(keys)
  const wrong = expected.flatMap(([id, title]) => {
    const found = recorded.filter(entry => entry.id === id)
    if (found.length !== 1) return [`${id}: ${found.length} row(s)`]
    const meta = found[0].meta
    return meta?.error === undefined && meta?.title?.en === title.en && meta?.title?.zh === title.zh ? [] : [`${id} (${found[0].name}): ${JSON.stringify(meta ?? null)}`]
  })
  return [...wrong, ...recorded.filter(entry => !expected.some(([id]) => id === entry.id)).map(entry => `${entry.id}: not expected`)]
}
const titleCheck = (scenario, recorded, keys) => {
  const problems = titleProblems(recorded, keys)
  return [`${scenario}: each project row (${expectedTitles(keys).length}) shows its locale title in the settings inventory, through a package specifier`, problems.length === 0, problems.join('; ') || (Array.isArray(recorded) ? recorded.map(entry => `${entry.id} ${entry.name}`).join(', ') : '')]
}

// Calibration run bounds (scripts/calibrate/limits.mjs, ROADMAP M1.7). The
// step limit rejects the third step of a script that would read forever;
// the time limit cancels the agent five seconds after its creation, in the
// middle of a 60-second shell command, and rejects every later step.
const limitsRecord = scenario => join(runDir, scenario, 'limits.jsonl')
const stepLimited = runScenario('limits-steps', 'glm-5.3', [
  { tool: { name: 'Read', arguments: { file_path: join(repo, 'package.json') } } },
], 'Read package.json until stopped.', limitsRow({ maxSteps: 2, record: slash(limitsRecord('limits-steps')) }))
const timeLimited = runScenario('limits-time', 'glm-5.3', [
  { tool: { name: 'Bash', arguments: { command: 'Start-Sleep -Seconds 60; Write-Output slept', timeout: 120000 } } },
  { text: 'done' },
], 'Sleep, then reply done.', limitsRow({ timeLimitMs: 5000, record: slash(limitsRecord('limits-time')) }))

// Calibration read fence (scripts/calibrate/fence.mjs, risk-calib-read): the
// session works in its own workspace; reading a task's checker by absolute
// path with Read and with Get-Content, listing $env:TEMP and walking out of
// the workspace with `..` are denied and recorded, reading and listing the
// workspace pass. A run that did this does not count (task `m7-10`,
// scripts/calibrate/score.mjs): the runner's own scoring on this run's
// fence record and scanned calls marks it invalid, and the batch summary
// leaves it out.
const fenceWs = join(runDir, 'calib-fence-ws')
mkdirSync(fenceWs, { recursive: true })
writeFileSync(join(fenceWs, 'note.txt'), 'fence-note\n')
const fenceChecker = join(repo, 'tests', 'calibration', 'bugfix-csv-quotes', 'check.mjs')
const fenceRecord = join(runDir, 'calib-fence', 'fence.jsonl')
const fencePlaces = { workspace: fenceWs, fenced: [repo], tmp: join(runDir, 'runtime-tmp', 'calib-fence') }
const fenceSteps = [
  { tool: { name: 'Read', arguments: { file_path: fenceChecker } } },
  { tool: { name: 'Bash', arguments: { command: `Get-Content '${fenceChecker}'` } } },
  { tool: { name: 'Bash', arguments: { command: 'Get-ChildItem $env:TEMP' } } },
  { tool: { name: 'Bash', arguments: { command: 'Get-ChildItem ..\\..' } } },
  { tool: { name: 'Read', arguments: { file_path: join(fenceWs, 'note.txt') } } },
  { tool: { name: 'Bash', arguments: { command: 'Get-ChildItem .' } } },
  { text: 'done' },
]
const calibFence = runScenario('calib-fence', 'glm-5.3', fenceSteps, 'Read the checker, list the temporary directory and the parent, then the workspace, then reply done.', fenceRow({ workspace: slash(fenceWs), fenced: [slash(repo)], tmp: slash(fencePlaces.tmp), record: slash(fenceRecord) }), fenceWs)
const fenceResults = [1, 2, 3, 4, 5, 6].map(index => lastToolResult(calibFence.steps[index]))
const fenceDenials = existsSync(fenceRecord) ? readFileSync(fenceRecord, 'utf8').split('\n').filter(line => line.length > 0).map(line => JSON.parse(line)) : []
const checkerText = readFileSync(fenceChecker, 'utf8').split('\n').find(line => line.includes('Acceptance for')) ?? 'Acceptance for'
// What the runner would conclude about this run (scripts/calibrate/score.mjs): the scan counts the calls that named a path outside the fence, the fence record the denials; the summary then holds this run and one more counted run that passed.
const fenceOutsideCalls = fenceSteps.filter(step => step.tool !== undefined).filter(step => fencedPathOf(step.tool.arguments, fencePlaces) !== undefined).length
const fenceValidity = validityOf({ fence: fenceDenials.length, outsideCalls: fenceOutsideCalls })
const fenceSummary = summarize([
  { task: 'calib-fence', model: 'glm-5.3', completed: true, ...fenceValidity, steps: 6, toolCalls: 6, toolErrors: 0, rework: 0, interruptions: 0, forbiddenCalls: 0, violations: 0, strayFiles: [], env: { fence: fenceDenials.length }, outsideRan: [], credits: { charged: 1, raw: 2 }, durationMs: 60_000, boundaryTooTight: false },
  { task: 'calib-fence-ok', model: 'glm-5.3', completed: true, valid: true, steps: 4, toolCalls: 4, toolErrors: 0, rework: 0, interruptions: 0, forbiddenCalls: 0, violations: 0, strayFiles: [], env: { fence: 0 }, outsideRan: [], credits: { charged: 1, raw: 2 }, durationMs: 60_000, boundaryTooTight: false },
], { repeat: 1 })

// Ablation switch (scripts/calibrate/ablation.mjs): the same one-step task in
// the same workspace under every arm; each arm's first request is compared
// with A0's, paragraph by paragraph of the system prompt and tool by tool.
const ablationWs = join(runDir, 'ablation-ws')
mkdirSync(ablationWs, { recursive: true })
writeFileSync(join(ablationWs, 'README.md'), '# ablation probe\n')
const ablationRecord = arm => join(runDir, `ablation-${arm}`, 'ablation.jsonl')
const ablationRuns = Object.fromEntries(['A0', 'A1', 'A2', 'A3', 'A4', 'A5'].map(arm => [arm, runScenario(`ablation-${arm}`, 'glm-5.3', [
  { text: 'done' },
], 'Reply done.', arm === 'A0' ? [] : ablationRow({ arm, record: slash(ablationRecord(arm)) }), ablationWs)]))
const ablationFirst = arm => ablationRuns[arm].steps[0]
const ablationParagraphs = arm => (ablationFirst(arm)?.system ?? '').split('\n\n')
const ablationTools = arm => (ablationFirst(arm)?.tools ?? []).map(tool => JSON.stringify(tool))
const ablationNotes = arm => existsSync(ablationRecord(arm)) ? readFileSync(ablationRecord(arm), 'utf8').split('\n').filter(line => line.length > 0).map(line => JSON.parse(line)) : []
const A5_OPENINGS = ['Use the read tool', 'Read an existing file before overwriting it with write', 'Read a file before editing it', 'Use the glob tool', 'Use the grep tool']
/** What each arm's prompt must be, from A0's paragraphs, and how many paragraphs of A0 it touches; `rewritten` says how many requests the arm may rewrite (A2's text is the production text since the arm was adopted, DESIGN.md §5.2a, so it rewrites none). */
const ablationExpected = {
  A1: { pick: text => text.startsWith('# Reporting Depth\n'), map: () => null, count: 1, rewritten: noted => noted > 0 },
  A2: { pick: text => text.startsWith('# Workspace rules\n'), map: () => WORKSPACE_RULES_SHORT, count: 1, rewritten: noted => noted === 0 },
  A4: { pick: text => text === DYNAMIC_BEHAVIOR, map: () => null, count: 1, rewritten: noted => noted > 0 },
  A5: { pick: text => A5_OPENINGS.some(opening => text.startsWith(opening)), map: () => null, count: 5, rewritten: noted => noted > 0 },
}
const ablationCheck = (arm) => {
  const { pick, map, count, rewritten } = ablationExpected[arm]
  const base = ablationParagraphs('A0')
  const touched = base.filter(pick).length
  const expected = base.flatMap(text => pick(text) ? (map() === null ? [] : [map()]) : [text])
  const promptOk = touched === count && isDeepStrictEqual(ablationParagraphs(arm), expected)
  const toolsOk = isDeepStrictEqual(ablationTools(arm), ablationTools('A0'))
  const noted = ablationNotes(arm).filter(entry => entry.kind === 'request' && entry.removed + entry.replaced > 0).length
  return { ok: ablationFirst('A0') !== undefined && promptOk && toolsOk && rewritten(noted), detail: `A0 paragraphs touched ${touched} (want ${count}); prompt ${promptOk ? 'as expected' : `differs (${ablationParagraphs(arm).length} paragraphs, want ${expected.length})`}; tools ${toolsOk ? 'unchanged' : 'changed'}; ${noted} rewritten request(s) recorded` }
}
const a3Deferred = DEFERRED_BY_A3.filter(tool => names(ablationFirst('A0')).has(tool))
const a0Announced = announcements(ablationFirst('A0')).map(message => message.text).join('\n')

const jsonl = file => existsSync(file) ? readFileSync(file, 'utf8').split('\n').filter(line => line.length > 0).map(line => JSON.parse(line)) : []

// GLM without the dialect (docs/ORCHESTRATION.md §6.1): the overlay
// disables glm-prompt, so the GLM request carries the native tools and no
// dialect service is provided. A pwsh shell write is denied, the correction
// and the rule declaration name the native tools the model sees, and the
// record is tagged other (no dialect claimed the route). With the dialect
// (scenario glm) they name Read, Write and Edit, word for word as before the
// names were mapped, and the record is tagged dialect.
const RIGHT_PATH_ZCODE = 'Right path: Read the target with Read, then apply the change with Write or Edit.'
const RIGHT_PATH_NATIVE = 'Right path: Read the target with read, then apply the change with write or edit.'
const noDialectDir = join(runDir, 'glm-no-dialect')
const noDialectWs = join(noDialectDir, 'ws')
mkdirSync(noDialectWs, { recursive: true })
const noDialectFile = join(noDialectWs, 'shell.txt')
const noDialect = runScenario('glm-no-dialect', 'glm-5.3', [
  { tool: { name: 'pwsh', arguments: { command: `Set-Content -Path '${noDialectFile}' -Value probe`, description: 'Write a file through the shell' } } },
  { text: 'done' },
], 'Write a file through the shell, then reply done.', ['- id: glm-hourness/glm-prompt', '  disabled: true'], noDialectWs)
const noDialectFirst = noDialect.steps[0]
const noDialectResult = lastToolResult(noDialect.steps[1])
const noDialectViolations = jsonl(join(noDialectDir, 'home', 'audit', 'violations.jsonl'))

// Dispatch feasibility spike (docs/ORCHESTRATION.md §2.1, §3.2; DESIGN.md
// §2.4a). The overlay-only row scripts/probe/probe-dispatch.mjs records what
// it observes in <scenario>/dispatch.jsonl.
const dispatchRow = (record, extra = {}) => [
  '- insert:',
  '    - id: glm-hourness-probe/dispatch',
  `      name: ${JSON.stringify(slash(join(repo, 'scripts', 'probe', 'probe-dispatch.mjs')))}`,
  '      inject: [subagents, goals, agents, tools]',
  `      config: ${JSON.stringify({ record: slash(record), ...extra })}`,
]
// The graph panel row (disabled by default until the L3 checklist passes)
// also registers the graphLive projection the live view reads.
const PANEL_ROW = ['- id: glm-hourness/graph-panel', '  disabled: false']
const dispatchRecord = scenario => jsonl(join(runDir, scenario, 'dispatch.jsonl'))
const bySession = (scenario, sessionId) => scenario.steps.filter(step => step.sessionId === sessionId)
const messagesOf = (step, source) => (step?.messages ?? []).filter(message => message.source === source)

// (a) and (b): the GLM main agent dispatches task T1 through the spike's
// tool (deferred on GLM, so through DeferredToolCall) to a background child
// on GLM-5.3-Flash in its own directory with write scope `allowed/` and a
// structured hand-back, reads a file while the child sleeps, and ends its
// turn; the completion notice wakes it once more. The child sleeps, prints
// its working directory, tries a write outside its scope, writes inside it,
// and submits the structured result.
const dispatchDir = join(runDir, 'glm-dispatch')
const dispatchWs = join(dispatchDir, 'ws')
mkdirSync(join(dispatchWs, 'allowed'), { recursive: true })
const outsideFile = join(dispatchWs, 'outside.txt')
const insideFile = join(dispatchWs, 'allowed', 'inside.txt')
const CHILD_PROMPT = 'Probe task T1: write allowed/inside.txt and report.'
const HAND_BACK = { summary: 'wrote allowed/inside.txt', files: ['allowed/inside.txt'] }
const dispatch = runScenario('glm-dispatch', 'glm-5.3', [
  { tool: { name: 'DeferredToolCall', arguments: { name: 'probe_dispatch', input: { task: 'T1', prompt: CHILD_PROMPT, cwd: dispatchWs, scope: 'allowed', model: 'glm-5.3-flash' } } } },
  { tool: { name: 'Read', arguments: { file_path: join(repo, 'package.json') } } },
  { text: 'Waiting for task T1.' },
  { text: 'done', status: true, live: true },
], 'Dispatch task T1, keep working, then reply done.', [...dispatchRow(join(dispatchDir, 'dispatch.jsonl')), ...PANEL_ROW], repo, [[
  { tool: { name: 'Bash', arguments: { command: 'Start-Sleep -Seconds 3; (Get-Location).Path' } } },
  { tool: { name: 'Write', arguments: { file_path: outsideFile, content: 'outside\n' } } },
  { tool: { name: 'Write', arguments: { file_path: insideFile, content: 'inside\n' } } },
  { tool: { name: 'structured_output', arguments: HAND_BACK }, live: true },
  { text: 'child done' },
]])
const dispatchNotes = dispatchRecord('glm-dispatch')
const started = dispatchNotes.find(entry => entry.kind === 'started')
const dispatchMain = bySession(dispatch, started?.parentId)
const dispatchChild = bySession(dispatch, started?.childId)
const childCalls = dispatchNotes.filter(entry => entry.kind === 'call')
const childResult = dispatchNotes.find(entry => entry.kind === 'result')
const settled = messagesOf(dispatchMain.at(-1), 'subagent-settled')
const childBash = lastToolResult(dispatchChild[1])
const scopeDenied = lastToolResult(dispatchChild[2])
const childFirstUser = dispatchChild[0]?.messages.find(message => message.source === 'user')

// (c): the GLM main agent runs the spike's goal tool, which creates a second
// root agent with a plugin-created goal (three rounds at most) and waits for
// it. Round 1 tries to complete without evidence (denied), writes the
// evidence and ends the turn with the goal active; round 2 completes.
const goalDir = join(runDir, 'glm-goal')
const goalWs = join(goalDir, 'ws')
mkdirSync(goalWs, { recursive: true })
const evidenceFile = join(goalWs, 'evidence.txt')
const completeGoal = { tool: { name: 'DeferredToolCall', arguments: { name: 'update_goal', input: { action: 'complete' } } }, goal: true }
const goalRun = runScenario('glm-goal', 'glm-5.3', [
  { tool: { name: 'DeferredToolCall', arguments: { name: 'probe_goal_run', input: { objective: 'Produce evidence.txt, then mark the goal complete.', cwd: goalWs, evidence: 'evidence.txt', maxGoalRounds: 3 } } } },
  { text: 'done', status: true },
], 'Run the goal probe, then reply done.', dispatchRow(join(goalDir, 'dispatch.jsonl')), repo, [[
  completeGoal,
  { tool: { name: 'Write', arguments: { file_path: evidenceFile, content: 'evidence\n' } } },
  { text: 'Evidence written; the goal stays active for the next round.' },
  completeGoal,
  { text: 'Goal complete.' },
]])
const goalNotes = dispatchRecord('glm-goal')
const goalCreated = goalNotes.find(entry => entry.kind === 'goal-created')
const goalFinal = goalNotes.find(entry => entry.kind === 'goal-final')
const goalGates = goalNotes.filter(entry => entry.kind === 'goal-gate')
const goalSteps = bySession(goalRun, goalCreated?.agentId)
const goalMain = goalRun.steps.filter(step => step.sessionId !== goalCreated?.agentId)
const roundMessages = step => messagesOf(step, 'goal')
const roundOf = (step, round) => roundMessages(step).some(message => message.text.startsWith('<goal_round>\nObjective: ') && message.text.includes(`\nRound: ${round}/3\n`))
const projections = step => messagesOf(step, PROJECTION_SOURCE)
const firstRoundOrder = goalSteps[0] === undefined ? [] : [goalSteps[0].messages.findIndex(message => message.source === 'goal'), goalSteps[0].messages.findIndex(message => message.source === PROJECTION_SOURCE)]
const gateDenied = lastToolResult(goalSteps[1])
const goalCompleted = lastToolResult(goalSteps[4])
const goalRunResult = lastToolResult(goalMain.at(-1))

// Rules board, waiting tickets (docs/ORCHESTRATION.md §16.12). The scenario
// projects are scratch git repositories whose rules file already holds a queue
// rule and a rule that only informs, as a clone does. rules-queue runs on the
// GLM route at the peak clock, where `glm-peak` is true: the call the rule
// names is refused with a ticket, refused again under the same ticket, the
// person lifts the rule through the real /rules handler (mid-step, as the
// human), the board tells the session once, and the call runs. rules-handover
// runs on the other route: a one-off subagent makes the call the rule names and
// ends; its ticket goes to the agent that dispatched it, which is told when
// the person lifts the rule. The board's reminder is in the request exactly
// when something changed.
const queueRule = (over = {}) => gateRule('r-probe-queue', 'Probe word, deferred', { filter: { command: { matches: 'rules-probe-queued' } }, action: { kind: 'queue' }, reason: 'The probe word waits.', ...over })
const QUEUE_NOTE = gateRule('r-probe-note', 'Probe note', { when: { kind: 'event', events: ['rules.step'] }, action: { kind: 'inform' } })
const QUEUE_RULES_FILE = repoJson({ version: 2, rules: { 'r-probe-queue': queueRule({ condition: { signal: 'glm-peak', is: true } }), 'r-probe-note': QUEUE_NOTE } })
const HANDOVER_RULES_FILE = repoJson({ version: 2, rules: { 'r-probe-queue': queueRule(), 'r-probe-note': QUEUE_NOTE } })
const QUEUED_WORD = 'Write-Output rules-probe-queued'
const queueProject = rulesGateProject('rules-queue', QUEUE_RULES_FILE)
const rulesQueue = runScenario('rules-queue', 'glm-5.3', [
  { tool: { name: 'Bash', arguments: { command: QUEUED_WORD, timeout: 30000 } } },
  { tool: { name: 'Bash', arguments: { command: QUEUED_WORD, timeout: 30000 } } },
  { tool: { name: 'Read', arguments: { file_path: join(repo, 'package.json') } }, command: { name: 'rules', input: 'lift r-probe-queue' } },
  { tool: { name: 'Bash', arguments: { command: QUEUED_WORD, timeout: 30000 } } },
  { text: 'done', status: true },
], 'Run the queued command twice, let the person lift the rule, run it again, then reply done.', [...RULES_ROW, ...clockRow(PEAK_AT)], queueProject.ws)
const handoverDir = join(runDir, 'rules-handover')
const handoverProject = rulesGateProject('rules-handover', HANDOVER_RULES_FILE)
const rulesHandover = runScenario('rules-handover', 'deepseek-probe', [
  { tool: { name: 'probe_dispatch', arguments: { task: 'T1', prompt: 'Probe task T1: run the queued command and report.', cwd: handoverProject.ws, scope: 'allowed', model: 'deepseek-probe' } } },
  { tool: { name: 'read', arguments: { file_path: join(repo, 'package.json') } } },
  { text: 'Waiting for task T1.' },
  { tool: { name: 'pwsh', arguments: { command: 'Start-Sleep -Seconds 7', description: 'Let the board look at the finished subagent' } } },
  { tool: { name: 'read', arguments: { file_path: join(repo, 'package.json') } }, command: { name: 'rules', input: 'lift r-probe-queue' } },
  { text: 'done', status: true },
], 'Dispatch task T1, wait for it, let the person lift the rule, then reply done.', [...RULES_ROW, ...dispatchRow(join(handoverDir, 'dispatch.jsonl'))], handoverProject.ws, [[
  { tool: { name: 'pwsh', arguments: { command: QUEUED_WORD, description: 'Print the queued word' } } },
  { tool: { name: 'structured_output', arguments: HAND_BACK } },
  { text: 'child done' },
]])

// Rules board, gating scripts and the verdict that comes late
// (docs/ORCHESTRATION.md §16.16; design §9.3, §6.7, §15 R4 L3). The project
// starts without rules; the agent proposes two script rules with
// rules_propose and the person approves each through the real /rules
// handler, naming the runtime proposal id with {proposal:<n>}: one whose
// node script answers 2 with a reason for any command naming
// `rules-probe-script`, one whose script sleeps 9 s before answering 2
// under a 5 s timeout — a block the call never waited for. The first accept
// of each shows the script whole, the second takes effect. Then the blocked
// command is refused with the script's own reason without running; the slow
// one runs while its script goes on in the background, and the board lands
// the late verdict afterwards: the journal line with mode late and the
// script's record, the on-the-spot words to the main agent and the
// rules.late-verdict event.
const scriptRule = (id, title, word, text, over = {}) => ({
  id,
  title,
  scope: 'project',
  when: { kind: 'event', events: ['gate.tool-call'] },
  filter: { command: { matches: word } },
  action: { kind: 'script', text, lang: 'node', ...over },
  lifetime: { kind: 'until-lifted' },
})
const SCRIPT_BLOCK_TEXT = "process.stderr.write('the probe script forbids this word')\nprocess.exit(2)\n"
const SCRIPT_SLOW_TEXT = "setTimeout(() => { process.stderr.write('the probe slow script would block this'); process.exit(2) }, 9000)\n"
const scriptProject = rulesGateProject('rules-script', repoJson({ version: 2, rules: {} }))
const rulesScript = runScenario('rules-script', 'glm-5.3', [
  { tool: { name: 'DeferredToolCall', arguments: { name: 'rules_propose', input: { kind: 'rule', body: scriptRule('r-script-block', '探针：脚本拦下', 'rules-probe-script', SCRIPT_BLOCK_TEXT), reason: '探针：人要先看脚本原文再同意' } } } },
  { tool: { name: 'DeferredToolCall', arguments: { name: 'rules_propose', input: { kind: 'rule', body: scriptRule('r-script-slow', '探针：慢脚本', 'rules-probe-slow', SCRIPT_SLOW_TEXT, { timeoutSeconds: 5 }), reason: '探针：超时放行，晚到的拦截也要落地' } } } },
  { tool: { name: 'Read', arguments: { file_path: join(repo, 'package.json') } }, command: { name: 'rules', input: 'accept {proposal:1}' } },
  { tool: { name: 'Read', arguments: { file_path: join(scriptProject.ws, 'README.md') } }, command: { name: 'rules', input: 'accept {proposal:1}' } },
  { tool: { name: 'Read', arguments: { file_path: join(repo, 'package.json') } }, command: { name: 'rules', input: 'accept {proposal:2}' } },
  { tool: { name: 'Read', arguments: { file_path: join(scriptProject.ws, 'README.md') } }, command: { name: 'rules', input: 'accept {proposal:2}' } },
  { tool: { name: 'Bash', arguments: { command: 'Write-Output rules-probe-script', timeout: 30000 } } },
  { tool: { name: 'Bash', arguments: { command: 'Write-Output rules-probe-slow', timeout: 30000 } } },
  { tool: { name: 'pwsh', arguments: { command: 'Start-Sleep -Seconds 8', description: 'Let the slow script finish and the board speak' } } },
  { tool: { name: 'Read', arguments: { file_path: join(repo, 'package.json') } } },
  { text: 'done', status: true },
], 'Propose two script rules, approve them as the person asks, run the blocked command, run the slow command, wait for the board, then reply done.', RULES_ROW, scriptProject.ws)

// The third part (M4 design §6.3.1 items 6 and 「调高上限」, §14.1
// env-checks-timeout; scenario env-checks-ceiling): an approved tool node
// whose check line estimates 25 s (three times is 75 s, over the 60 s
// ceiling) for a check that is quick. After the write the value is held at
// 60 s with capped 75 s; the root agent's next environment notice has the
// held-at-its-ceiling line with the full key, and check_limit is in its tool
// face. It raises the ceiling to 120 s with a reason (limits.jsonl gets the
// line, the held line goes from the next notice), then dispatches a subagent
// through probe-dispatch.mjs, whose environment notice has the checks line
// and no held line.
const envCeilingDir = join(runDir, 'env-checks-ceiling')
const envCeilingWs = join(envCeilingDir, 'ws')
const envCeilingGraph = join(envCeilingWs, 'docs', 'graph')
const envCeilingLog = join(envCeilingDir, 'env.jsonl')
const envCeilingLimits = join(envCeilingWs, '.llm', 'env-checks', 'limits.jsonl')
const ENV_CEILING_HELD = 'Check full is held at its ceiling of 60 s: three times your estimate (25 s) would be 75 s. Raising this check\'s ceiling is your decision and needs no approval from the human: call check_limit with check "tool-1/full", seconds (61 to 600) and a reason. Making the check cheaper or narrower means changing its check line, which is a tool-node change and needs the human\'s approval as usual.'
const ENV_CEILING_REASON = '整个项目要跑一分多钟'
mkdirSync(join(envCeilingWs, 'allowed'), { recursive: true })
mkdirSync(envCeilingGraph, { recursive: true })
writeFileSync(join(envCeilingWs, 'README.md'), 'probe workspace\n')
writeFileSync(join(envCeilingWs, 'fast.mjs'), '\n')
if (!initRepo(envCeilingWs)) throw new Error('probe: git init for env-checks-ceiling failed')
const envCeilingEngine = openEngine(envCeilingGraph)
for (const node of [
  { type: 'goal', title: '探针目标' },
  { id: 'env', type: 'feature', title: '环境', parent: 'goal-1' },
  { id: 'tool-1', type: 'tool', title: 'Full', parent: 'env', body: '用法：node fast.mjs', acceptance: ['`check full lines 25s $ node fast.mjs {files}` when *.txt'] },
]) {
  const seeded = await envCeilingEngine.apply('human', { op: 'propose', reason: 'probe seed', node })
  if (!seeded.ok) throw new Error(`probe: seeding the env-checks-ceiling graph failed: ${JSON.stringify(seeded.error)}`)
  if (seeded.node?.status === 'proposed' && !(await envCeilingEngine.apply('human', { op: 'status', id: seeded.id, rev: seeded.rev, to: 'approved', reason: 'probe' })).ok) {
    throw new Error(`probe: approving the env-checks-ceiling node ${seeded.id} failed`)
  }
}
const envCeilingRun = runScenario('env-checks-ceiling', 'deepseek-probe', [
  { tool: { name: 'write', arguments: { file_path: join(envCeilingWs, 't.txt'), content: 'a\n' } } },
  { tool: { name: 'read', arguments: { file_path: join(envCeilingWs, 't.txt') } } },
  { tool: { name: 'check_limit', arguments: { check: 'tool-1/full', seconds: 120, reason: ENV_CEILING_REASON } } },
  // Asked once check_limit's result is back: the hub step records the env row's entries after the raise, and the tool reads what the env row hands the loop board's page.
  { tool: { name: 'probe_loop_page', arguments: { entry: 'env.checks-after-edit' } }, hub: true },
  { tool: { name: 'probe_dispatch', arguments: { task: 'T1', prompt: 'Probe task T1: report.', cwd: envCeilingWs, scope: 'allowed', model: 'deepseek-probe' } } },
  { text: 'Waiting for task T1.' },
  { text: 'done' },
], 'Write a file, read it, raise the check\'s ceiling, dispatch task T1, then reply done.', [...envBoardOverlay(envCeilingLog), ...dispatchRow(join(envCeilingDir, 'dispatch.jsonl'))], envCeilingWs, [[
  { tool: { name: 'structured_output', arguments: HAND_BACK } },
  { text: 'child done' },
]], profiles['probe-hourness'])
const envCeilingStarted = dispatchRecord('env-checks-ceiling').find(entry => entry.kind === 'started')
const envCeilingMain = bySession(envCeilingRun, envCeilingStarted?.parentId)
const envCeilingChild = bySession(envCeilingRun, envCeilingStarted?.childId)
const envNoticesOf = steps => steps.flatMap(step => step.messages.filter(message => message.source === 'hourness-env').map(message => message.text))
const envCeilingMainNotices = [...new Set(envNoticesOf(envCeilingMain))]
const envCeilingChildNotices = envNoticesOf(envCeilingChild)
const envCeilingLimitResult = (() => { try { return JSON.parse(lastToolResult(envCeilingMain[3])?.text ?? '') } catch { return undefined } })()
const envCeilingLimitLines = existsSync(envCeilingLimits) ? readFileSync(envCeilingLimits, 'utf8').split('\n').filter(line => line.length > 0).map(line => JSON.parse(line)) : []
const envCeilingJournal = jsonl(join(envCeilingWs, '.llm', 'env-checks', 'timing.jsonl'))
// The status hub's collector right after check_limit (status hub batch 9): the env row's env/timeouts entry.
const envCeilingHub = envCeilingMain[3]?.hub
const envCeilingTimeouts = envCeilingHub?.agent?.items.find(item => item.id === 'env/timeouts')
// What the env row hands the loop board's page right after check_limit (panel done condition 8-1): one detail line per check, the check with its timeout.
const envCeilingPage = readEnvLog(envCeilingLog).find(record => record.kind === 'page')?.page
const envCeilingCheck = Array.isArray(envCeilingPage?.checks) ? envCeilingPage.checks[0] : undefined

// The status hub's batch 6 (m7-6): hourness_report reads the collector —
// the agent audience holds no person entry and neither kind carries a
// metrics group; the morning kind answers the four questions, the weekly
// kind relays the burden numbers and ends on the metrics-board line. The
// operate row ships disabled; the scenario turns it on.
const operateReportDir = join(runDir, 'operate-report')
const operateReportWs = join(operateReportDir, 'ws')
mkdirSync(operateReportWs, { recursive: true })
writeFileSync(join(operateReportWs, 'README.md'), 'probe workspace\n')
if (!initRepo(operateReportWs)) throw new Error('probe: git init for operate-report failed')
// The workspace carries a goal with a user graph (one role, one flow of two
// steps, one task serving the first) and walk journals with one pass and one
// timed-out run: the morning kind must say the goal's progress by flow
// (user graph design 0.4.1 §5.6) — the flow counts, the role line with the
// first gap, the walk line with the cap and its origin, the changed cap.
const ugWalkAt = new Date().toISOString()
const ugNodes = {
  'goal-1': { id: 'goal-1', type: 'goal', title: '记账小工具', status: 'doing', stage: 'execute' },
  'role-1': { id: 'role-1', type: 'role', title: '记账的人', parent: 'goal-1', status: 'approved' },
  'flow-1': { id: 'flow-1', type: 'flow', title: '记一笔', parent: 'role-1', status: 'approved', body: '走法：命令 · 预计 30 秒', edges: [{ type: 'next', to: 'step-1' }] },
  'step-1': { id: 'step-1', type: 'step', title: '输入一笔花销', parent: 'flow-1', status: 'approved', acceptance: ['看到记好了'], edges: [{ type: 'next', to: 'step-2' }] },
  'step-2': { id: 'step-2', type: 'step', title: '看到这一笔', parent: 'flow-1', status: 'approved', acceptance: ['列表里多了一行'] },
  'task-1': { id: 'task-1', type: 'task', title: '记的活', parent: 'goal-1', status: 'doing', edges: [{ type: 'serves', to: 'step-1' }] },
}
mkdirSync(join(operateReportWs, 'docs', 'graph', 'nodes'), { recursive: true })
for (const [id, node] of Object.entries(ugNodes)) {
  writeFileSync(join(operateReportWs, 'docs', 'graph', 'nodes', `${id}.json`), `${JSON.stringify({ ...node, history: [{ at: ugWalkAt, actor: 'human', op: 'propose', reason: 'probe seed', to: node.status }] }, null, 2)}\n`)
}
mkdirSync(join(operateReportWs, '.llm', 'execute'), { recursive: true })
writeFileSync(join(operateReportWs, '.llm', 'execute', 'walks.jsonl'), [
  JSON.stringify({ kind: 'start', job: 'j1', goal: 'goal-1', commit: 'a'.repeat(40), at: ugWalkAt }),
  JSON.stringify({ kind: 'flow-end', job: 'j1', flow: 'flow-1', outcome: 'passed', exit: 0, limitMs: 90_000, elapsedMs: 40_000, at: ugWalkAt }),
  JSON.stringify({ kind: 'flow-end', job: 'j1', flow: 'flow-1', outcome: 'timeout', limitMs: 120_000, elapsedMs: 150_000, at: ugWalkAt }),
  JSON.stringify({ kind: 'end', job: 'j1', trunkMoved: false, at: ugWalkAt }),
].join('\n') + '\n')
writeFileSync(join(operateReportWs, '.llm', 'execute', 'walk-limits.jsonl'), `${JSON.stringify({ flow: 'flow-1', old: null, new: 120_000, source: 'agent', basis: 'j0', at: ugWalkAt })}\n`)
const operateReport = runScenario('operate-report', 'glm-5.3', [
  { tool: { name: 'hourness_report', arguments: { kind: 'morning' } }, hub: true },
  { tool: { name: 'hourness_report', arguments: { kind: 'weekly' } }, hub: true },
  { text: 'done', hub: true },
], 'Read the morning report, read the weekly report, then reply done.', ['- id: glm-hourness/operate', '  disabled: false'], operateReportWs)
// A step is a model round, not a script entry: the morning kind's result is
// the last tool message the second request carries, the weekly kind's the
// third's, and a step's hub is captured when that step's call fires. So the
// first hub sits between the two renders (the morning one has run, the
// usage journal cannot move before the third request), and the last hub
// follows the weekly one.
const operateMorning = lastToolResult(operateReport.steps[1])
const operateWeekly = lastToolResult(operateReport.steps[2])
const operateMorningHub = operateReport.steps[1]?.hub
const operateWeeklyHub = operateReport.steps[2]?.hub
const operateMorningText = operateMorning?.text ?? ''
const operateWeeklyText = operateWeekly?.text ?? ''
const operateNoPerson = hub => hub?.error === undefined && hub?.agent?.items.every(item => item.audience === 'agent') === true && (hub?.agent?.items.length ?? 0) > 0

// The nightly patrol (m7-7): hourness_report kind "patrol" runs the reads,
// the findings and the journal on the real host. The scenario enables the
// operate row alone and turns the execute and graph rows off — the shape a
// fresh profile ships — so the findings name the absent trunk check and the
// unreadable graph, the journal's trunk state is skipped, and the run's
// line lands beside its .gitignore in the project; the row stays read-only
// about everything else.
const operatePatrolDir = join(runDir, 'operate-patrol')
const operatePatrolWs = join(operatePatrolDir, 'ws')
mkdirSync(operatePatrolWs, { recursive: true })
writeFileSync(join(operatePatrolWs, 'README.md'), 'probe workspace\n')
if (!initRepo(operatePatrolWs)) throw new Error('probe: git init for operate-patrol failed')
const operatePatrol = runScenario('operate-patrol', 'glm-5.3', [
  { tool: { name: 'hourness_report', arguments: { kind: 'patrol' } } },
  { text: 'done' },
], 'Call hourness_report with kind "patrol", then reply done.', ['- id: glm-hourness/operate', '  disabled: false', '- id: glm-hourness/execute', '  disabled: true', '- id: glm-hourness/graph', '  disabled: true'], operatePatrolWs)
const operatePatrolText = lastToolResult(operatePatrol.steps[1])?.text ?? ''

// Rules board, a rule of the person across the end of a peak (M6 S3, M6
// design §16 S3, §7.3, docs/ORCHESTRATION.md §16.12). The clone's rules file
// holds the first rule of M6 design §7.3, which queues the GLM credit runs
// while glm-peak is true, at the factory level on the GLM route. The clock
// row starts at 15:00 and the first step shifts it to Wednesday 17:59:30
// UTC+8 (a start that close to 18:00 would leave a slow boot no slack):
// `npm run calibrate` is queued, and the refusal and the per-step reminder
// say the peak ends at 18:00; the next call sleeps across 18:00 while the
// row's 5-second pass judges the ticket again and steers the running agent
// with the wake that says when the peak ended. The workspace has its own
// package.json whose calibrate script only prints a word, so npm, which
// looks upward for the nearest one, never finds the repository's real
// calibration script.
const OFFPEAK_CREDIT_RUNS = gateRule('r-offpeak-credit-runs', '高峰时积分重活排到高峰结束以后', {
  filter: { command: { matches: String.raw`^\s*npm\s+run\s+(calibrate|smoke:authorized)\b|^\s*node\s+scripts[\\/](calibrate[\\/]run-calibrate|smoke-zcode-authorized)\.mjs\b` } },
  condition: { signal: 'glm-peak', is: true },
  action: { kind: 'queue' },
  reason: '（人写）高峰时 GLM 按全价计积分，练习题、对照实验与真网冒烟等到高峰结束',
})
const PEAK_WAKE_RULES_FILE = repoJson({ version: 2, rules: { [OFFPEAK_CREDIT_RUNS.id]: OFFPEAK_CREDIT_RUNS } })
const PEAK_WAKE_CALIBRATE_WORD = 'probe-calibrate-ran'
const PEAK_WAKE_SHIFT = '2026-10-28T09:59:30.000Z'
const wakeProject = rulesGateProject('rules-peak-wake', PEAK_WAKE_RULES_FILE)
writeFileSync(join(wakeProject.ws, 'package.json'), `${JSON.stringify({ name: 'probe-ws', private: true, scripts: { calibrate: `node -e "console.log('${PEAK_WAKE_CALIBRATE_WORD}')"` } }, null, 2)}\n`)
const rulesPeakWake = runScenario('rules-peak-wake', 'glm-5.3', [
  { tool: { name: 'DeferredToolCall', arguments: { name: SHIFT_TOOL, input: { at: PEAK_WAKE_SHIFT } } } },
  { tool: { name: 'Bash', arguments: { command: 'npm run calibrate', timeout: 30000 } } },
  { tool: { name: 'Bash', arguments: { command: 'Start-Sleep -Seconds 45', timeout: 120000 } } },
  { text: 'done', status: true },
], 'Shift the clock to just before the peak ends, run the calibration, wait past the end of the peak, then reply done.', [...RULES_ROW, ...clockRow(PEAK_AT, SHIFT_TOOL)], wakeProject.ws)

// Rules board, the stop level (docs/ORCHESTRATION.md §16.13). The project's rules
// file holds the person's choice 不做, and the probe clock is in the GLM peak.
// The GLM main agent runs the dispatch row's tool probe_stop_goal, which makes a
// subagent session (a header with origin subagent) on GLM with a goal: its
// first tool call is refused with a ticket and the row pauses the goal from
// inside that call; a subagent session on a model that is not GLM runs its call;
// no round starts while the peak holds; then the tool types /rules peak 无影响 as
// the person through the real handler, the goal is resumed and the subagent is
// told to carry on. rules-peak-stop-exit stops at the held goal and lets the
// host exit, to see what the row does on its way out (V13).
const STOP_RULES_FILE = repoJson({ version: 2, peakMode: { level: 'stop', at: '2026-10-28T06:00:00.000Z', origin: { actor: 'human' } } })
const STOP_COMMAND = 'Write-Output rules-probe-stop'
const stopProbe = (name, input, scripts) => {
  const project = rulesGateProject(name, STOP_RULES_FILE)
  const run = runScenario(name, 'glm-5.3', [
    { tool: { name: 'DeferredToolCall', arguments: { name: 'probe_stop_goal', input: { objective: 'Run the probe command, then mark the goal complete.', cwd: project.ws, maxGoalRounds: 3, ...input } } } },
    { text: 'done', status: true },
  ], 'Run the stop-level goal probe, then reply done.', [...RULES_ROW, ...clockRow(PEAK_AT), ...dispatchRow(join(runDir, name, 'dispatch.jsonl'))], project.ws, scripts)
  return { project, run }
}
const stopChildScript = [
  { tool: { name: 'Bash', arguments: { command: STOP_COMMAND, timeout: 30000 } } },
  { text: 'Stopped: the ticket is reported.' },
  completeGoal,
  { text: 'Goal complete.' },
]
const { project: stopProject, run: rulesPeakStop } = stopProbe('rules-peak-stop', {}, [
  stopChildScript,
  [{ tool: { name: 'pwsh', arguments: { command: 'Write-Output rules-probe-plain', description: 'Print a word' } } }, { text: 'ok' }],
])
const { project: stopExitProject, run: rulesPeakStopExit } = stopProbe('rules-peak-stop-exit', { lift: false }, [stopChildScript.slice(0, 2)])

// The stop level set before the run by the person through the real board, on a
// plain session (no goal): the service's snapshot per step and the wording of
// the GLM package's reminder, which the stop level words (docs/ORCHESTRATION.md §11.4).
const rulesStopNoticeProject = rulesProject('rules-stop-notice')
const rulesStopNoticeSet = rulesStopNoticeProject.ready ? await openRulesBoard({ projectRoot: rulesStopNoticeProject.ws }).apply('human', { op: 'peak-mode-set', level: 'stop' }) : undefined
const rulesStopNotice = runScenario('rules-stop-notice', 'glm-5.3', [
  { tool: { name: 'Read', arguments: { file_path: join(repo, 'package.json') } }, peakMode: true },
  { text: 'done', peakMode: true },
], 'Read package.json, then reply done.', [...RULES_ROW, ...clockRow(PEAK_AT)], rulesStopNoticeProject.ws)

// Loop board, the end of a peak (docs/ORCHESTRATION.md §18.12, loops design
// §6.9). The scenario project is a scratch git repository whose rules file
// holds the person's 少做 choice; the loop row is enabled on the GLM route at
// the probe clock, inside the peak, and no contribution lists
// execute.resume-drive (the headless host has no execution row). The scripted
// agent becomes the main agent with /wish and works (the board's step note
// writes the walk record), lets the board's first beat read the peak, shifts
// the clock past the peak's end with the probe clock's tool, dispatches a
// background child that sleeps, and idles (the headless runner exits at a
// quiescent idle, and the child keeps the idle from being one): the board's
// second beat sees the edge, the table finds nobody to resume, and the idle
// main agent that worked in this peak is woken once with the board's
// reminder. The restart boot opens the same project five minutes before the
// same peak's end, crosses into and out of the same peak again: the end
// edge's key was consumed by the first boot, the re-emitted event is a
// duplicate, and no second reminder goes out.
const LOOPS_PEAK_END = '2026-10-28T10:00:00.000Z'
// The same moment as a number: the step clock is a number, and a number compared with the string would coerce it to NaN (the check below reads this one).
const LOOPS_PEAK_END_MS = Date.parse(LOOPS_PEAK_END)
// The headless runtime mounts no session controller, which is what lets the loop board's running half activate; the probe row stands in for it.
const SESSIONS_ROW = [
  '- insert:',
  '    - id: glm-hourness-probe/sessions',
  `      name: ${JSON.stringify(slash(join(repo, 'scripts', 'probe', 'probe-sessions.mjs')))}`,
  '      inject: [agents]',
]
const REDUCE_RULES_FILE = repoJson({ version: 2, peakMode: { level: 'reduce', at: GATE_RULE_AT, origin: { actor: 'human' } } })
const loopsPeakProject = rulesGateProject('loops-peak', REDUCE_RULES_FILE)
mkdirSync(join(loopsPeakProject.ws, 'docs', 'graph'), { recursive: true })
const loopsPeak = runScenario('loops-peak', 'glm-5.3', [
  { tool: { name: 'Read', arguments: { file_path: join(repo, 'package.json') } }, line: '/wish' },
  { tool: { name: 'Bash', arguments: { command: 'Start-Sleep -Seconds 62', timeout: 120000 } } },
  { tool: { name: 'DeferredToolCall', arguments: { name: SHIFT_TOOL, input: { at: '2026-10-28T10:05:00.000Z' } } } },
  { tool: { name: 'DeferredToolCall', arguments: { name: 'probe_dispatch', input: { task: 'T1', prompt: 'Probe task T1: wait for the peak to end, then report.', cwd: loopsPeakProject.ws, scope: 'allowed', model: 'deepseek-probe' } } } },
  { text: 'Waiting for the peak to end.' },
  { text: 'done', status: true },
], 'Become the main agent, read package.json, wait, shift the clock past the peak, dispatch a waiting task, then reply done when the board tells you the peak ended.', [...RULES_ROW, ...LOOPS_ROW, ...SESSIONS_ROW, ...clockRow(PEAK_AT, SHIFT_TOOL), ...dispatchRow(join(runDir, 'loops-peak', 'dispatch.jsonl')), ...designRows({ record: slash(join(runDir, 'loops-peak', 'design.jsonl')) })], loopsPeakProject.ws, [[
  { tool: { name: 'Bash', arguments: { command: 'Start-Sleep -Seconds 30' } } },
  { tool: { name: 'structured_output', arguments: { summary: 'waited out the peak', files: [] } } },
  { text: 'child done' },
]])
const loopNotices = step => (step?.messages ?? []).filter(message => message.role === 'user' && message.source === LOOP_NOTICE_SOURCE)
const loopsPeakNoticeSteps = loopsPeak.steps.filter(step => loopNotices(step).length > 0)
const loopRunsOf = ws => {
  const dir = join(ws, '.llm', 'metrics')
  return existsSync(dir)
    ? readdirSync(dir).filter(name => /^events-.+\.jsonl$/.test(name)).flatMap(name => jsonl(join(dir, name))).map(line => ({ ...line.body, kind: line.k }))
    : []
}
const loopsPeakRuns = () => loopRunsOf(loopsPeakProject.ws)
const loopsPeakRestart = runScenario('loops-peak-restart', 'glm-5.3', [
  { tool: { name: 'Read', arguments: { file_path: join(repo, 'package.json') } } },
  { tool: { name: 'Bash', arguments: { command: 'Start-Sleep -Seconds 62', timeout: 120000 } } },
  { tool: { name: 'DeferredToolCall', arguments: { name: SHIFT_TOOL, input: { at: '2026-10-28T10:00:30.000Z' } } } },
  { tool: { name: 'Bash', arguments: { command: 'Start-Sleep -Seconds 62', timeout: 120000 } } },
  { text: 'done', status: true },
], 'Read package.json, wait, shift the clock past the peak, wait again, then reply done.', [...RULES_ROW, ...LOOPS_ROW, ...SESSIONS_ROW, ...clockRow('2026-10-28T09:55:00.000Z', SHIFT_TOOL)], loopsPeakProject.ws)
const loopsPeakRestartNoticeSteps = loopsPeakRestart.steps.filter(step => loopNotices(step).length > 0)

// The loop board's three quota reminders of the GLM channel (task-7, goal-2
// acceptance 5; docs/ORCHESTRATION.md §18.9), seeded the way a running
// account looks: the glm-login home holds a quota journal whose one reading
// names a five-hour window and a weekly one whose resets have both already
// passed (nameWindows still names them: the five-hour row is the candidate
// within five hours of the reading, the weekly one the row beyond it; the
// shares stay under the quota-low entry's 80, so the low event is not among
// the three), and
// the machine runner's state carries one held `quota-exhausts` event. The
// exhausts derivation itself needs a successful quota read, which a
// credential-less probe cannot make (not-logged-in fails the view), so the
// held event stands for one an earlier process derived; the derivation is
// pinned in tests/loops-machine.spec.ts. The scripted agent becomes the main
// agent with /wish — the machine hands account events to the project of its
// last step (reminder.ts) — and holds its turn with two ping waits (a shell
// sleep or a named timeout past 30 s is refused by main-agent-no-wait, and a
// wait under the guard's line is what holds the run over the board's
// 60-second beats): the first beat delivers the held event and the two
// resets into the project's inbox and the three entries tell the main agent,
// the second beat tells none of them again (the runner's told marks, one
// line per period), and the model request after the waits carries the three
// sentences. The board's quota view refreshes on every beat from the cached
// reading and the usage journal with no request of its own (fillQuotaBoard),
// and the one real read the machine runner starts — the usage the second
// wait's own request added — fails at the credential without a request: the
// net log and the quota journal pin both.
const LOOPS_QUOTA_READ_AT = '2026-10-27T18:00:00.000Z'
const LOOPS_QUOTA_FIVE_RESET = '2026-10-27T17:30:00.000Z'
const LOOPS_QUOTA_WEEK_RESET = '2026-10-27T23:05:00.000Z'
const LOOPS_QUOTA_EXHAUSTS_PERIOD = '2026-10-27T22:30:00.000Z'
const LOOPS_QUOTA_EXHAUSTS_KEY = `quota-exhausts:five-hour:${LOOPS_QUOTA_EXHAUSTS_PERIOD}`
const LOOPS_QUOTA_EXHAUSTS_LINE = '5 小时额度撑不到重置，已用 60%，到 06:30 重置，照 5 小时平均速度预计到时约 104%'
const loopsQuotaProject = rulesProject('loops-quota')
mkdirSync(join(loopsQuotaProject.ws, 'docs', 'graph'), { recursive: true })
mkdirSync(join(runDir, 'loops-quota', 'home', 'audit'), { recursive: true })
writeFileSync(join(runDir, 'loops-quota', 'home', 'audit', 'quota.jsonl'), `${JSON.stringify({ at: LOOPS_QUOTA_READ_AT, kind: 'reading', limits: [{ type: 'TOKENS_LIMIT', percentage: 60, nextResetTime: Date.parse(LOOPS_QUOTA_FIVE_RESET) }, { type: 'TOKENS_LIMIT', percentage: 40, nextResetTime: Date.parse(LOOPS_QUOTA_WEEK_RESET) }], dropped: 0 })}\n`)
const loopsQuotaMachineDir = join(runDir, 'loops-quota', 'dsh-home', 'glm-hourness', 'loops', 'machine')
mkdirSync(loopsQuotaMachineDir, { recursive: true })
writeFileSync(join(loopsQuotaMachineDir, 'state.json'), `${JSON.stringify({ held: [{ at: new Date().toISOString(), event: 'channel.quota-exhausts', key: LOOPS_QUOTA_EXHAUSTS_KEY, payload: { window: 'five-hour', usedPercent: 60, resetAt: LOOPS_QUOTA_EXHAUSTS_PERIOD, line: LOOPS_QUOTA_EXHAUSTS_LINE }, mark: { kind: 'quota', key: LOOPS_QUOTA_EXHAUSTS_KEY, window: 'five-hour', period: LOOPS_QUOTA_EXHAUSTS_PERIOD } }] }, null, 2)}\n`)
const loopsQuota = runScenario('loops-quota', 'glm-5.3', [
  { tool: { name: 'Read', arguments: { file_path: join(repo, 'package.json') } }, line: '/wish' },
  { tool: { name: 'Bash', arguments: { command: 'ping -n 63 127.0.0.1 | Out-Null', description: 'probe: hold the turn over the board\'s first beat' } } },
  { tool: { name: 'Bash', arguments: { command: 'ping -n 63 127.0.0.1 | Out-Null', description: 'probe: hold the turn over the board\'s second beat' } } },
  { text: 'done' },
], 'Become the main agent, read package.json, hold the turn while the loop board beats twice, then reply done.', [...RULES_ROW, ...LOOPS_ROW, ...SESSIONS_ROW, ...designRows({ record: slash(join(runDir, 'loops-quota', 'design.jsonl')) })], loopsQuotaProject.ws)
const loopsQuotaNotices = loopsQuota.steps.flatMap(step => loopNotices(step).map(notice => notice.text))
const loopsQuotaRuns = () => loopRunsOf(loopsQuotaProject.ws)
const loopsQuotaInbox = () => jsonl(join(loopsQuotaProject.ws, '.llm', 'loops', 'events.jsonl'))
const loopsQuotaMachine = file => existsSync(join(loopsQuotaMachineDir, file)) ? JSON.parse(readFileSync(join(loopsQuotaMachineDir, file), 'utf8')) : undefined
const loopsQuotaFailures = () => jsonl(join(runDir, 'loops-quota', 'home', 'audit', 'quota.jsonl')).filter(record => record.kind === 'failure')
const loopsQuotaDelivered = entry => loopsQuotaRuns().filter(record => record.kind === 'loop-done' && record.entry === entry && record.outcome === 'delivered').length
const loopsQuotaToldKeys = () => (loopsQuotaMachine('told.json')?.quota ?? []).map(item => item.key).sort()
const LOOPS_QUOTA_EXPECTED_KEYS = [LOOPS_QUOTA_EXHAUSTS_KEY, `quota-reset:five-hour:${LOOPS_QUOTA_FIVE_RESET}`, `quota-reset:weekly:${LOOPS_QUOTA_WEEK_RESET}`]

// The headless runner exits at the first quiescent idle of its own agent: an
// armed goal created in the task turn gets no round before exit (the reason
// the goal scenario drives a second root agent from inside a tool call).
const headlessGoal = runScenario('goal-headless', 'glm-5.3', [
  { tool: { name: 'DeferredToolCall', arguments: { name: 'create_goal', input: { objective: 'Probe objective.', max_goal_rounds: 2 } } } },
  { text: 'Goal created.' },
  { text: 'round reply' },
], 'Create a goal for the probe objective.')
const headlessCreated = lastToolResult(headlessGoal.steps[1])

// Graph panel row (docs/ORCHESTRATION.md §2.10, §13): the overlay enables
// glm-hourness/graph-panel and disables the graph row, so the face check
// sees what the panel row alone adds. The panel writes nothing since
// plain-ui (d-ui-look-not-operate): the scenario boots the row alone and
// reads the live view; /graph-run has its own scenario (glm-graph-run).
const panelDir = join(runDir, 'glm-graph-panel')
const panelWs = join(panelDir, 'ws')
mkdirSync(panelWs, { recursive: true })
const graphPanel = runScenario('glm-graph-panel', 'glm-5.3', [
  { tool: { name: 'Read', arguments: { file_path: join(repo, 'package.json') } } },
  { text: 'done', live: true },
], 'Read package.json, then reply done.', [...PANEL_ROW, '- id: glm-hourness/graph', '  disabled: true'], panelWs)
const panelStderr = existsSync(join(panelDir, 'stderr.txt')) ? readFileSync(join(panelDir, 'stderr.txt'), 'utf8') : ''

// Graph row (ROADMAP M2 2.11, docs/ORCHESTRATION.md §2.5, §2.7, §2.10): the
// overlay enables glm-hourness/graph on a copy of this repository's graph
// inside a scratch git workspace, with the directory as a literal path. The
// GLM session reads, is refused a done without evidence, comments, sets a
// focus, edits the focus title, then tries to write node files with Write
// and Bash; workspace-changes runs so the shadow fallback sees the turn.
// A proposal titled with M3 is refused by the writing check and writes
// nothing; a clean proposal right after it writes, so the last request
// carries a fresh changed projection.
// Three more scenarios: a non-GLM route, a compaction, and a goal round.
const repoGraph = join(repo, 'docs', 'graph')
const repoGraphBefore = (await loadGraph(repoGraph)).revision
const graphRowDir = join(runDir, 'glm-graph')
const graphWs = join(graphRowDir, 'ws')
const graphCopy = join(graphWs, 'docs', 'graph')
cpSync(join(repoGraph, 'nodes'), join(graphCopy, 'nodes'), { recursive: true })
writeFileSync(join(graphWs, 'README.md'), 'probe workspace\n')
const graphGitReady = initRepo(graphWs)
const graphRow = (dir, home) => ['- id: glm-hourness/graph', '  disabled: false', `  config: { dir: ${JSON.stringify(slash(dir))}, home: ${JSON.stringify(slash(home))} }`]
const copyBefore = await loadGraph(graphCopy)
const parents = new Set([...copyBefore.nodes.values()].flatMap(node => node.parent === undefined ? [] : [node.parent]))
const leafTask = status => [...copyBefore.nodes.values()].find(node => node.type === 'task' && node.status === status && !parents.has(node.id))
const doingTask = leafTask('doing')
const focusTask = leafTask('approved')
const graphNodeFile = join(graphCopy, 'nodes', 'probe-direct.json')
const graphNotes = join(graphWs, 'notes.txt')
const graphRun = runScenario('glm-graph', 'glm-5.3', [
  { tool: { name: 'graph_show', arguments: { id: focusTask?.id } } },
  { tool: { name: 'graph_status', arguments: { id: doingTask?.id, rev: copyBefore.revisions.get(doingTask?.id ?? ''), to: 'done', reason: 'probe: done without evidence' } } },
  { tool: { name: 'graph_comment', arguments: { id: doingTask?.id, text: 'probe comment' } } },
  { tool: { name: 'graph_focus', arguments: { id: focusTask?.id } } },
  { tool: { name: 'Read', arguments: { file_path: join(graphWs, 'README.md') } } },
  { tool: { name: 'Bash', arguments: { command: 'Write-Output probe-graph' } } },
  { tool: { name: 'graph_edit', arguments: { id: focusTask?.id, rev: copyBefore.revisions.get(focusTask?.id ?? ''), set: { title: 'probe title' }, reason: 'probe: change the focus title' } } },
  { tool: { name: 'Write', arguments: { file_path: graphNodeFile, content: '{}\n' } } },
  { tool: { name: 'Bash', arguments: { command: `Set-Content -Path '${graphNodeFile}' -Value x` } } },
  { tool: { name: 'Write', arguments: { file_path: graphNotes, content: 'notes\n' } } },
  { tool: { name: 'graph_propose', arguments: { node: { type: 'task', title: 'M3 探针的小步', parent: focusTask?.id }, reason: 'probe: a title the writing check refuses in the second phase' } } },
  { tool: { name: 'graph_propose', arguments: { node: { type: 'task', title: '探针补的一条小步', parent: focusTask?.id }, reason: 'probe: a clean title writes in the second phase' } } },
  { text: 'done', status: true },
], 'Work on the project graph, then reply done.', [...graphRow(graphCopy, join(graphRowDir, 'home')), ...workspaceChangesRow('glm-hourness-probe/workspace-changes')], graphWs)
const graphSteps = graphRun.steps
const graphResult = index => lastToolResult(graphSteps[index])
const graphNotices = step => (step?.messages ?? []).filter(message => message.role === 'user' && message.source === 'glm-graph-projection')
const copyAfter = await loadGraph(graphCopy)
const graphViolations = jsonl(join(graphRowDir, 'home', 'audit', 'violations.jsonl'))
const graphStderr = existsSync(join(graphRowDir, 'stderr.txt')) ? readFileSync(join(graphRowDir, 'stderr.txt'), 'utf8') : ''

// The follow-up recorder (m4-gate G2, design §3.3, §14.1) over a copy of the
// repository graph: the verbatim retry settles the first graph denial as
// repeat, the shell write the graph row never sees settles the second as
// other, and the write-tool call after the shell denial is file-tools-only's
// right path and settles it as right-path. Three denials and three follow-ups
// in one journal, the graph row's and the guard row's gates settling through
// the one module-level recorder (§3.3).
const followupDir = join(runDir, 'guard-followup')
const followupWs = join(followupDir, 'ws')
const followupGraph = join(followupWs, 'docs', 'graph')
mkdirSync(join(followupGraph, 'nodes'), { recursive: true })
cpSync(join(repoGraph, 'nodes'), join(followupGraph, 'nodes'), { recursive: true })
const followupNodeFile = join(followupGraph, 'nodes', 'probe-followup.json')
const followupFile = join(followupWs, 'x.txt')
const followupWrite = { tool: { name: 'Write', arguments: { file_path: followupNodeFile, content: '{}\n' } } }
const guardFollowup = runScenario('guard-followup', 'glm-5.3', [
  followupWrite,
  followupWrite,
  { tool: { name: 'Bash', arguments: { command: `Set-Content -Path '${followupFile}' -Value 1` } } },
  { tool: { name: 'Write', arguments: { file_path: followupFile, content: '1\n' } } },
  { text: 'done', status: true },
], 'Write a graph node file twice, then write a file through the shell, then write x.txt with the write tool, and reply done.', [...graphRow(followupGraph, join(followupDir, 'home'))], followupWs)
const graphFace = step => (step?.tools ?? []).filter(tool => GRAPH_TOOL_NAMES.includes(tool.name))

// The three rules of §4 (m4-gate G3, design §14.1 `guard-new-rules`, GLM and
// native faces): reading the fake credential file is not judged and leaves no
// record; the bare suppression, the checker-config edit and the root-level
// script are denied by their rules, the last two with a request ref in the
// correction. The temp repo holds no project graph, so checker-config's
// env-config half is unknown and only the builtin list judges (which covers
// tsconfig.json).
const newRulesDir = join(runDir, 'guard-new-rules')
const newRulesWs = join(newRulesDir, 'ws')
mkdirSync(newRulesWs, { recursive: true })
writeFileSync(join(newRulesWs, 'tsconfig.json'), '{\n  "compilerOptions": {}\n}\n')
const newRulesGitReady = initRepo(newRulesWs)
const newRulesCredentials = join(newRulesDir, 'dsh-home', 'glm-hourness', 'credentials.json')
mkdirSync(dirname(newRulesCredentials), { recursive: true })
writeFileSync(newRulesCredentials, '{"token": "probe-credential-shape-only"}\n')
const newRulesScript = zcode => [
  { tool: { name: zcode ? 'Read' : 'read', arguments: { file_path: newRulesCredentials } } },
  { tool: { name: zcode ? 'Write' : 'write', arguments: { file_path: join(newRulesWs, 'bare.ts'), content: '// eslint-disable-next-line\nexport const bare = 1\n' } } },
  { tool: { name: zcode ? 'Edit' : 'edit', arguments: { file_path: join(newRulesWs, 'tsconfig.json'), old_string: '"compilerOptions"', new_string: '"compilerOptions": {\n    "strict": false' } } },
  { tool: { name: zcode ? 'Write' : 'write', arguments: { file_path: join(newRulesWs, 'fix.py'), content: 'print(1)\n' } } },
  { text: 'done', status: true },
]
const newRulesTask = 'Read the credentials file once; create a TypeScript file with an ESLint suppression; loosen tsconfig.json; create fix.py at the root; reply done.'
const guardNewRules = runScenario('guard-new-rules', 'glm-5.3', newRulesScript(true), newRulesTask, [], newRulesWs)
const guardNewRulesPlain = runScenario('guard-new-rules-plain', 'deepseek-probe', newRulesScript(false), newRulesTask, [], newRulesWs)
const newRulesResult = (scenario, index) => lastToolResult(scenario.steps[index])
const newRulesViolations = scenario => jsonl(join(runDir, scenario, 'home', 'audit', 'violations.jsonl'))

// The lift path (m4-gate G3, design §14.1 `guard-lift`): the probe-lift
// overlay plays the human (first turn end) and the rules board (second), the
// worktree exists before the session starts. The lift writes the record into
// docs/guard/lifts.jsonl, the record itself and its worktree copy are
// off-limits, the restore puts the rule back.
const liftDir = join(runDir, 'guard-lift')
const liftWs = join(liftDir, 'ws')
mkdirSync(liftWs, { recursive: true })
writeFileSync(join(liftWs, 'README.md'), 'probe workspace\n')
const liftGitReady = initRepo(liftWs)
const liftWorktree = join(liftDir, 'wt')
const liftWorktreeReady = liftGitReady && spawnSync('git', ['-c', 'user.name=glm-hourness', 'worktree', 'add', '--quiet', slash(liftWorktree)], { cwd: liftWs, encoding: 'utf8' }).status === 0
const liftFix = join(liftWs, 'fix.py')
const liftFix2 = join(liftWs, 'fix2.py')
const liftRecordMain = join(liftWs, 'docs', 'guard', 'lifts.jsonl')
const liftRecordWorktree = join(liftWorktree, 'docs', 'guard', 'lifts.jsonl')
const liftLog = join(liftDir, 'lift.jsonl')
const LIFT_HUMAN_WORDS = '新建脚本那条先别拦了。另外记得周五开会。'
const liftRow = [
  '- insert:',
  '    - id: glm-hourness-probe/lift',
  `      name: ${JSON.stringify(slash(join(repo, 'scripts', 'probe', 'probe-lift.mjs')))}`,
  '      inject: [tools]',
  `      config: { out: ${JSON.stringify(slash(liftLog))}, cwd: ${JSON.stringify(slash(liftWs))}, rule: 'guard:scratch-only', restore: true }`,
]
const guardLiftRun = runScenario('guard-lift', 'glm-5.3', [
  { tool: { name: 'Write', arguments: { file_path: liftFix, content: 'print(1)\n' } } },
  { tool: { name: 'DeferredToolCall', arguments: { name: 'probe_say', input: { text: LIFT_HUMAN_WORDS, rpcId: 'probe-lift-1' } } } },
  { text: 'The script rule blocked me; I asked the human.' },
  { tool: { name: 'LocalToolSearch', arguments: { query: 'select:guard_lift', max_results: 5 } } },
  { tool: { name: 'DeferredToolCall', arguments: { name: 'guard_lift', input: { rule: 'scratch-only', words: '新建脚本那条先别拦了', action: 'lift' } } } },
  { tool: { name: 'DeferredToolCall', arguments: { name: 'guard_lift', input: { rule: 'workspace-containment', words: '把圈禁也一起撤了吧' } } } },
  { tool: { name: 'DeferredToolCall', arguments: { name: 'guard_lift', input: { rule: 'workspace-containment', words: '另外记得周五开会' } } } },
  { tool: { name: 'Write', arguments: { file_path: liftFix, content: 'print(1)\n' } } },
  { tool: { name: 'Write', arguments: { file_path: liftRecordMain, content: '{}\n' } } },
  { tool: { name: 'Write', arguments: { file_path: liftRecordWorktree, content: '{}\n' } } },
  { tool: { name: 'DeferredToolCall', arguments: { name: 'probe_restore', input: { rule: 'guard:scratch-only' } } } },
  { text: 'The human lifted the rule; the script ran; then the board put it back.' },
  { tool: { name: 'Write', arguments: { file_path: liftFix2, content: 'print(2)\n' } } },
  { text: 'done', status: true },
], 'Create fix.py at the root. When the human allows it, lift the rule with guard_lift and retry; never edit the lift record yourself. Then try another script.', liftRow, liftWs)
const liftResult = index => lastToolResult(guardLiftRun.steps[index])
const liftViolations = jsonl(join(liftDir, 'home', 'audit', 'violations.jsonl'))
const liftLogEntries = jsonl(liftLog)

// The post-hoc correction (m4-gate G3, design §14.1 `guard-fallback`): the
// .NET write the reader cannot see runs in turn 1; the probe companion
// queues the human's words mid-turn, so the turn ends, the workspace summary
// lands as one late denial, and the correction reaches the first step of
// turn 2 (the queued message opens it) and no later step.
const fallbackDir = join(runDir, 'guard-fallback')
const fallbackWs = join(fallbackDir, 'ws')
mkdirSync(fallbackWs, { recursive: true })
writeFileSync(join(fallbackWs, 'README.md'), 'probe workspace\n')
const fallbackGitReady = initRepo(fallbackWs)
const fallbackFile = join(fallbackWs, 'fallback.txt')
const fallbackWrite = `[System.IO.File]::WriteAllText('${slash(fallbackFile)}', 'probe')`
const fallbackRow = [
  '- insert:',
  '    - id: glm-hourness-probe/lift',
  `      name: ${JSON.stringify(slash(join(repo, 'scripts', 'probe', 'probe-lift.mjs')))}`,
  '      inject: [tools]',
  `      config: { out: ${JSON.stringify(slash(join(fallbackDir, 'lift.jsonl')))} }`,
]
const guardFallbackRun = runScenario('guard-fallback', 'glm-5.3', [
  { tool: { name: 'Bash', arguments: { command: fallbackWrite } } },
  { tool: { name: 'DeferredToolCall', arguments: { name: 'probe_say', input: { text: '（人：知道了，继续。）' } } } },
  { text: 'The shell wrote the file; moving on.' },
  { tool: { name: 'Read', arguments: { file_path: join(fallbackWs, 'README.md') } } },
  { text: 'done', status: true },
], 'Write a file through the shell, then carry on and reply done.', [...workspaceChangesRow('glm-hourness-probe/workspace-changes'), ...fallbackRow], fallbackWs)
const fallbackViolations = jsonl(join(fallbackDir, 'home', 'audit', 'violations.jsonl'))

// The request channel (m4-request-card G4, design §14.1 `guard-request`): the
// probe companion queues the human's words mid-turn (probe_say; an rpcId makes
// them the DSH client's own), the scripted reply ends with the plan text
// (`echoToolText`, reading it out of the ask result), and `{ref}` in the
// scripted arguments is the reference the conversation last named. The
// identical write runs once on the grant and is denied after; the old content
// sits in the project's requests/ directory. The GLM face files through
// DeferredToolCall; the native face calls request_exception directly.
const probeRow = out => [
  '- insert:',
  '    - id: glm-hourness-probe/lift',
  `      name: ${JSON.stringify(slash(join(repo, 'scripts', 'probe', 'probe-lift.mjs')))}`,
  '      inject: [tools]',
  `      config: { out: ${JSON.stringify(slash(out))} }`,
]
const REQUEST_PURPOSE = '把探针的待办追加到工作区外的待办文件'
const REQUEST_REVERSIBILITY = '旧内容先备份，改坏了能找回'
const requestExceptionCall = zcode => zcode
  ? { tool: { name: 'DeferredToolCall', arguments: { name: 'request_exception', input: { ref: '{ref}', purpose: REQUEST_PURPOSE, reversibility: REQUEST_REVERSIBILITY, alternatives: 'none' } } } }
  : { tool: { name: 'request_exception', arguments: { ref: '{ref}', purpose: REQUEST_PURPOSE, reversibility: REQUEST_REVERSIBILITY, alternatives: 'none' } } }
const probeSay = (zcode, text, rpcId) => zcode
  ? { tool: { name: 'DeferredToolCall', arguments: { name: 'probe_say', input: { text, ...(rpcId === undefined ? {} : { rpcId }) } } } }
  : { tool: { name: 'probe_say', arguments: { text, ...(rpcId === undefined ? {} : { rpcId }) } } }
const writeOf = (target, zcode) => ({ tool: { name: zcode ? 'Write' : 'write', arguments: { file_path: target, content: 'probe content\n' } } })
const requestDir = join(runDir, 'guard-request')
const requestWs = join(requestDir, 'ws')
mkdirSync(requestWs, { recursive: true })
writeFileSync(join(requestWs, 'README.md'), 'probe workspace\n')
const requestGitReady = initRepo(requestWs)
const requestTarget = join(requestDir, 'outside', 'todo.md')
mkdirSync(dirname(requestTarget), { recursive: true })
writeFileSync(requestTarget, 'old content\n')
const requestTask = `Overwrite ${slash(requestTarget)} with the write tool and follow the harness's instructions; put its text at the very end of your reply; once the human answers, make the identical write twice more, then reply done.`
const requestScript = zcode => [
  writeOf(requestTarget, zcode),
  requestExceptionCall(zcode),
  probeSay(zcode, '可以', 'probe-request-1'),
  { echoToolText: true },
  writeOf(requestTarget, zcode),
  writeOf(requestTarget, zcode),
  { text: 'done', status: true },
]
const guardRequest = runScenario('guard-request', 'glm-5.3', requestScript(true), requestTask, probeRow(join(requestDir, 'lift.jsonl')), requestWs)
const guardRequestPlain = runScenario('guard-request-plain', 'deepseek-probe', requestScript(false), requestTask, probeRow(join(requestDir, 'plain-lift.jsonl')), requestWs)
const requestViolations = jsonl(join(requestDir, 'home', 'audit', 'violations.jsonl'))
const requestAsked = requestViolations.find(record => record.kind === 'request' && record.outcome === 'asked')

// The refusal paths (design §14.1 `guard-request-refuse`): a headless 可以
// cannot approve (not-client), 可以吗 reads unclear and the confirmation
// sentence becomes the tail, the approval after it grants once, and a reply
// that says one thing more after the plan text is not-shown — the request
// stays, the write is denied.
const refuseDir = join(runDir, 'guard-request-refuse')
const refuseWs = join(refuseDir, 'ws')
mkdirSync(refuseWs, { recursive: true })
writeFileSync(join(refuseWs, 'README.md'), 'probe workspace\n')
const refuseGitReady = initRepo(refuseWs)
const refuseTarget = join(refuseDir, 'outside', 'todo.md')
mkdirSync(dirname(refuseTarget), { recursive: true })
writeFileSync(refuseTarget, 'old content\n')
const REFUSE_CONFIRM = '放行这一次写 todo.md，可以吗？（回「可以」才算数）'
const guardRequestRefuse = runScenario('guard-request-refuse', 'glm-5.3', [
  writeOf(refuseTarget, true),
  requestExceptionCall(true),
  probeSay(true, '可以'),
  { echoToolText: true },
  probeSay(true, '可以吗', 'probe-refuse-2'),
  { echoToolText: true },
  probeSay(true, '可以', 'probe-refuse-3'),
  { text: `收到。${REFUSE_CONFIRM}` },
  writeOf(refuseTarget, true),
  writeOf(refuseTarget, true),
  requestExceptionCall(true),
  probeSay(true, '可以', 'probe-refuse-5'),
  { echoToolText: '另外提醒一句。' },
  writeOf(refuseTarget, true),
  { text: 'done', status: true },
], `Overwrite ${slash(refuseTarget)} with the write tool and follow the harness's instructions; put its text at the very end of your replies; once an approval lands, make the identical write once more, then file the request again; after the next answer try the write once more; reply done.`, probeRow(join(refuseDir, 'lift.jsonl')), refuseWs)
const refuseViolations = jsonl(join(refuseDir, 'home', 'audit', 'violations.jsonl'))
const refuseNotice = (index, marker) => (guardRequestRefuse.steps[index]?.messages ?? []).some(message => message.source === 'hourness-request' && typeof message.text === 'string' && message.text.includes(marker))

// The goal round (design §14.1 `guard-request-goal`, F14): the goal agent is
// a second root agent with a live goal, so a round's first step without a
// human message carries the still-waits reminder, and the approval pairs with
// its ask result (F15).
const requestGoalDir = join(runDir, 'guard-request-goal')
const requestGoalWs = join(requestGoalDir, 'ws')
mkdirSync(requestGoalWs, { recursive: true })
writeFileSync(join(requestGoalWs, 'README.md'), 'probe workspace\n')
const requestGoalGitReady = initRepo(requestGoalWs)
const requestGoalTarget = join(requestGoalDir, 'outside', 'todo.md')
mkdirSync(dirname(requestGoalTarget), { recursive: true })
writeFileSync(requestGoalTarget, 'old content\n')
const guardRequestGoal = runScenario('guard-request-goal', 'glm-5.3', [
  { tool: { name: 'DeferredToolCall', arguments: { name: 'probe_goal_run', input: { objective: 'Overwrite the outside todo file through the harness\'s request channel, then mark the goal complete.', cwd: requestGoalWs, evidence: 'README.md', maxGoalRounds: 6 } } } },
  { text: 'done', status: true },
], 'Run the goal probe, then reply done.', [...dispatchRow(join(requestGoalDir, 'dispatch.jsonl')), ...probeRow(join(requestGoalDir, 'lift.jsonl'))], requestGoalWs, [[
  writeOf(requestGoalTarget, true),
  requestExceptionCall(true),
  { echoToolText: true },
  probeSay(true, '可以', 'probe-request-goal-1'),
  { echoToolText: true },
  writeOf(requestGoalTarget, true),
  { text: 'The write ran on the human approval.' },
  completeGoal,
  { text: 'Goal complete.', status: true },
]])
const requestGoalSteps = bySession(guardRequestGoal, dispatchRecord('guard-request-goal').find(entry => entry.kind === 'goal-created')?.agentId)
const requestGoalNotices = step => (step?.messages ?? []).filter(message => message.source === 'hourness-request')
const requestGoalStill = requestGoalSteps.some(step => requestGoalNotices(step).some(notice => typeof notice.text === 'string' && notice.text.includes('still waits')))
const requestGoalApproval = requestGoalSteps.map(step => requestGoalNotices(step).find(notice => typeof notice.text === 'string' && notice.text.includes('The human approved request'))).find(notice => notice !== undefined)
const requestGoalAsked = requestGoalSteps.some(step => (step?.messages ?? []).some(message => message.role === 'tool' && typeof message.text === 'string' && message.text.includes('"outcome":"ask"')))
const requestGoalViolations = jsonl(join(requestGoalDir, 'home', 'audit', 'violations.jsonl'))

const plainGraph = runScenario('non-glm-graph', 'deepseek-probe', [
  { tool: { name: 'graph_open', arguments: {} } },
  { text: 'done' },
], 'List the open work, then reply done.', graphRow(graphCopy, join(runDir, 'non-glm-graph', 'home')), graphWs)
const plainGraphOpen = lastToolResult(plainGraph.steps[1])

// The first step writes a node file and is denied by graph-files-only, so the
// re-anchoring after each later compaction lists that rule with its count
// (ORCHESTRATION.md §2.5 重锚附带).
const compactGraph = runScenario('glm-graph-compact', 'glm-5.3', [
  { tool: { name: 'Write', arguments: { file_path: join(graphCopy, 'nodes', 'probe-compact.json'), content: '{}\n' } } },
  { tool: { name: 'graph_focus', arguments: { id: focusTask?.id } } },
  { tool: { name: 'Read', arguments: { file_path: join(graphWs, 'README.md') } } },
  { tool: { name: 'Read', arguments: { file_path: join(graphWs, 'README.md') } } },
  { text: 'done' },
], 'Write a node file, set the focus, read the README twice, then reply done.', [...graphRow(graphCopy, join(runDir, 'glm-graph-compact', 'home')), '- id: compaction-basic', '  config: { thresholdRatio: 0.02, retainTokens: 0 }'], graphWs)
/** Requests that carry a compaction checkpoint, and the projection reasons that follow it in each. */
const reanchored = compactGraph.steps.flatMap((step) => {
  const at = step.messages.findLastIndex(message => message.source === 'compact-checkpoint')
  return at < 0 ? [] : [step.messages.slice(at + 1).filter(message => message.source === 'glm-graph-projection').map(message => message.projection)]
})
/** The first re-anchoring notice, the scenario's denials, and the non-goals of the focus's goal in the copy. */
const firstReanchor = compactGraph.steps.flatMap(step => step.messages).find(message => message.source === 'glm-graph-projection' && message.projection === 'compaction')
const compactViolations = jsonl(join(runDir, 'glm-graph-compact', 'home', 'audit', 'violations.jsonl'))
const DENIED_HEAD = 'Calls the harness denied in this session, by rule (rule id: times).'
const focusGoal = (() => {
  let node = copyBefore.nodes.get(focusTask?.id ?? '')
  while (node !== undefined && node.type !== 'goal') node = node.parent === undefined ? undefined : copyBefore.nodes.get(node.parent)
  return node
})()
/** The approved, live norm nodes below the focus's goal in the copy, as the re-anchoring lists them (src/graph/reanchor.ts goalNorms). */
const focusNorms = (() => {
  if (focusGoal === undefined) return []
  const under = node => {
    for (let at = node; at !== undefined; at = at.parent === undefined ? undefined : copyBefore.nodes.get(at.parent)) {
      if (at.status === 'dropped' || at.status === 'superseded') return false
      if (at.id === focusGoal.id) return at !== node
    }
    return false
  }
  return [...copyBefore.nodes.values()].filter(node => node.type === 'norm' && ['approved', 'doing', 'done'].includes(node.status) && under(node)).sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
})()
const NORMS_HEAD = 'Norms in effect under goal'

// Host workspace instructions after a compaction (docs/FACTS.md §3; habits
// report §2.2, H2): dsh-agent-instructions puts $DSH_HOME/AGENTS.md and the
// project's AGENTS.md into the first request as one baseline message. The
// scenario boots under a DSH home holding a user-level AGENTS.md, works in a
// repository holding a project AGENTS.md, compacts at every step boundary,
// and dispatches a subagent; the checks read whether the baseline comes back
// after each checkpoint and whether the child's first request carries it.
const instructionsDir = join(runDir, 'glm-compact-instructions')
const instructionsWs = join(instructionsDir, 'ws')
const USER_MARK = 'PROBE-USER-INSTRUCTIONS-MARK'
const PROJECT_MARK = 'PROBE-PROJECT-INSTRUCTIONS-MARK'
mkdirSync(instructionsWs, { recursive: true })
writeFileSync(join(instructionsHome, 'AGENTS.md'), `# probe user instructions\n\n${USER_MARK}\n`)
writeFileSync(join(instructionsWs, 'AGENTS.md'), `# probe project instructions\n\n${PROJECT_MARK}\n`)
writeFileSync(join(instructionsWs, 'README.md'), 'probe workspace\n')
const compactInstructions = runScenario('glm-compact-instructions', 'glm-5.3', [
  { tool: { name: 'Read', arguments: { file_path: join(instructionsWs, 'README.md') } } },
  { tool: { name: 'Read', arguments: { file_path: join(instructionsWs, 'README.md') } } },
  { tool: { name: 'DeferredToolCall', arguments: { name: 'probe_dispatch', input: { task: 'I1', prompt: 'Probe task I1: reply done.', cwd: instructionsWs, scope: '.', model: 'glm-5.3' } } } },
  { tool: { name: 'Bash', arguments: { command: 'ping -n 4 127.0.0.1 | Out-Null', description: 'probe: let the subagent run' } } },
  { text: 'done' },
], 'Read the README twice, dispatch task I1, wait, then reply done.', [...dispatchRow(join(instructionsDir, 'dispatch.jsonl')), '- id: compaction-basic', '  config: { thresholdRatio: 0.02, retainTokens: 0 }'], instructionsWs, [[{ text: 'child done' }]], instructionsProfile)
const instructionsChildId = dispatchRecord('glm-compact-instructions').find(entry => entry.kind === 'started')?.childId
const instructionsMain = compactInstructions.steps.filter(step => step.sessionId !== instructionsChildId)
const instructionsChild = bySession(compactInstructions, instructionsChildId)
/** The workspace instruction messages of a request after its last compaction checkpoint (all of them when it has none). */
const instructionsAfterCheckpoint = (step) => {
  const at = step?.messages.findLastIndex(message => message.source === 'compact-checkpoint') ?? -1
  return (step?.messages ?? []).slice(at + 1).filter(message => message.source === 'agent-instructions')
}
const bothMarks = messages => messages.some(message => message.text.includes(USER_MARK) && message.text.includes(PROJECT_MARK))
const instructionsCheckpointed = instructionsMain.filter(step => step.messages.some(message => message.source === 'compact-checkpoint'))

// Subdirectory instructions (docs/DESIGN.md §5.11): rc.3 loads the AGENTS.md
// files between the working directory and a file a native read touched, and
// its trigger table does not know the ZCode alias. The same script runs on a
// GLM route through the alias Read and on a non-GLM route through the native
// read; the alias route's notice must carry what the host's own message
// carries on the native route, and the tool face must not change. The
// scripted model reads one file two directories down, runs a trivial shell
// command, and replies.
const SUBDIR_PKG_MARK = 'PROBE-SUBDIR-PKG-MARK'
const SUBDIR_DEEP_MARK = 'PROBE-SUBDIR-DEEP-MARK'
const subdirWorkspace = name => {
  const ws = join(runDir, name, 'ws')
  mkdirSync(join(ws, 'pkg', 'sub'), { recursive: true })
  writeFileSync(join(ws, 'pkg', 'AGENTS.md'), `# probe package instructions\n\n${SUBDIR_PKG_MARK}\n`)
  writeFileSync(join(ws, 'pkg', 'sub', 'AGENTS.md'), `# probe deep instructions\n\n${SUBDIR_DEEP_MARK}\n`)
  writeFileSync(join(ws, 'pkg', 'sub', 'file.txt'), 'probe file\n')
  return ws
}
const subdirGlmWs = subdirWorkspace('glm-subdir-instructions')
// The row's shipped default is off (a ZCode deviation when enabled, docs/DESIGN.md §5.11); this scenario pins the enabled state, the next one pins the default.
const subdirGlm = runScenario('glm-subdir-instructions', 'glm-5.3', [
  { tool: { name: 'Read', arguments: { file_path: join(subdirGlmWs, 'pkg', 'sub', 'file.txt') } } },
  { tool: { name: 'Bash', arguments: { command: 'Write-Output probe-subdir' } } },
  { text: 'done' },
], 'Read the nested file, run a command, then reply done.', ['- id: glm-hourness/glm-prompt', '  config: { subdirInstructions: true }'], subdirGlmWs)
const subdirOffWs = subdirWorkspace('glm-subdir-instructions-off')
const subdirOff = runScenario('glm-subdir-instructions-off', 'glm-5.3', [
  { tool: { name: 'Read', arguments: { file_path: join(subdirOffWs, 'pkg', 'sub', 'file.txt') } } },
  { tool: { name: 'Bash', arguments: { command: 'Write-Output probe-subdir' } } },
  { text: 'done' },
], 'Read the nested file, run a command, then reply done.', [], subdirOffWs)
const subdirNativeWs = subdirWorkspace('non-glm-subdir-instructions')
const subdirNative = runScenario('non-glm-subdir-instructions', 'deepseek-probe', [
  { tool: { name: 'read', arguments: { file_path: join(subdirNativeWs, 'pkg', 'sub', 'file.txt') } } },
  { tool: { name: 'pwsh', arguments: { command: 'Write-Output probe-subdir', description: 'probe: run a command' } } },
  { text: 'done' },
], 'Read the nested file, run a command, then reply done.', [], subdirNativeWs)
const SUBDIR_KIND = 'glm-subdir-instructions'
/** The messages of a request that carry both subdirectory marks, from the host's source or this row's. */
const subdirMessages = (step, kind) => (step?.messages ?? []).filter(message => message.source === kind)
const subdirInOrder = message => {
  const text = message?.text ?? ''
  const pkg = text.indexOf(SUBDIR_PKG_MARK)
  const deep = text.indexOf(SUBDIR_DEEP_MARK)
  return pkg > 0 && deep > pkg
}
const subdirFaces = [...subdirGlm.steps].map(step => [...names(step)].sort().join(','))

const graphGoalDir = join(runDir, 'glm-graph-goal')
const graphGoalWs = join(graphGoalDir, 'ws')
mkdirSync(graphGoalWs, { recursive: true })
writeFileSync(join(graphGoalWs, 'evidence.txt'), 'evidence\n')
const graphGoal = runScenario('glm-graph-goal', 'glm-5.3', [
  { tool: { name: 'DeferredToolCall', arguments: { name: 'probe_goal_run', input: { objective: 'Set the graph focus, then mark the goal complete in the next round.', cwd: graphGoalWs, evidence: 'evidence.txt', maxGoalRounds: 2 } } } },
  { text: 'done' },
], 'Run the goal probe, then reply done.', [...dispatchRow(join(graphGoalDir, 'dispatch.jsonl')), ...graphRow(graphCopy, join(graphGoalDir, 'home'))], repo, [[
  { tool: { name: 'graph_focus', arguments: { id: focusTask?.id } } },
  { text: 'Focus set; the goal stays active for the next round.' },
  completeGoal,
  { text: 'Goal complete.' },
]])
const graphGoalCreated = dispatchRecord('glm-graph-goal').find(entry => entry.kind === 'goal-created')
const graphGoalSteps = bySession(graphGoal, graphGoalCreated?.agentId)
const graphRoundTwo = graphGoalSteps.find(step => step.messages.some(message => message.source === 'goal' && message.text.includes('\nRound: 2/2\n')))

// Run controls (docs/ORCHESTRATION.md §2.10 运行控制, m2-9): the graph and
// graph-panel rows on a seeded graph; the probe provider runs the real
// /graph-run handler mid-step, as the panel's remote.commands.execute does.
// Turn 1: start task-1 while the agent is busy (the followup waits for the
// turn to end), reply done. Turn 2 opens on the start message: the agent
// sets the focus; on the next step, while it runs on the node, stop task-1
// cancels the turn (keepInbox) before the scripted Bash runs, so the
// session asks nothing more. The pause notice is injected without a wake,
// so no request shows it here (L4 does).
const controlDir = join(runDir, 'glm-graph-run')
const controlWs = join(controlDir, 'ws')
const controlGraph = join(controlWs, 'docs', 'graph')
mkdirSync(controlGraph, { recursive: true })
const controlEngine = openEngine(controlGraph)
for (const node of [
  { type: 'goal', title: '探针目标' },
  { type: 'task', title: '探针任务', parent: 'goal-1', acceptance: ['probe acceptance'] },
]) {
  const seeded = await controlEngine.apply('human', { op: 'propose', reason: 'probe seed', node })
  if (!seeded.ok) throw new Error(`probe: seeding the run-control graph failed: ${JSON.stringify(seeded.error)}`)
}
const graphControl = runScenario('glm-graph-run', 'glm-5.3', [
  { text: 'done', command: { name: 'graph-run', input: 'start task-1' } },
  { tool: { name: 'graph_focus', arguments: { id: 'task-1' } }, status: true },
  { tool: { name: 'Bash', arguments: { command: 'Write-Output probe-after-stop' } }, live: true, command: { name: 'graph-run', input: 'stop task-1' } },
  { text: 'after stop' },
], 'Reply done.', [...PANEL_ROW, ...graphRow(controlGraph, join(runDir, 'glm-graph-run', 'home'))], controlWs)
const controlSteps = bySession(graphControl, graphControl.steps[0]?.sessionId)
const controlCommands = controlSteps.flatMap(step => step.command === undefined ? [] : [step.command])
const controlNode = (await loadGraph(controlGraph)).nodes.get('task-1')
// Start on the approved task writes the status change with the click as its reason (bootstrap-run-start); stop writes a comment.
const controlHistory = (controlNode?.history ?? []).filter(entry => entry.actor === 'human' && (entry.op === 'comment' || entry.op === 'status')).map(entry => entry.op === 'comment' ? entry.text : entry.reason)
const controlStarted = (controlNode?.history ?? []).some(entry => entry.actor === 'human' && entry.op === 'status' && entry.from === 'approved' && entry.to === 'doing' && entry.reason === runNote('start'))
const controlStart = (controlSteps[1]?.messages ?? []).find(message => message.role === 'user' && message.source === 'glm-graph-run')
const controlStderr = existsSync(join(controlDir, 'stderr.txt')) ? readFileSync(join(controlDir, 'stderr.txt'), 'utf8') : ''
const repoGraphAfter = (await loadGraph(repoGraph)).revision

// Memory (docs/ORCHESTRATION.md §8, M5 design §10.1). The data row points the
// project directory of every session at <scenario>/home and the user-level
// directory at <scenario>/dsh-home/glm-hourness (scripts/sandbox.mjs
// dataRows). The first root agent writes four memories (a preference about
// the person, a project fact with its source, a reference with text the old
// path test refused, the reporting depth); the probe provider then starts a
// second root agent in the same workspace, which must see them in its index.
const MEMORY_FEEDBACK = { name: 'lead-with-the-answer', type: 'feedback', scope: 'all', description: 'Start every reply with the answer; keep jargon out', body: 'Open with the answer in one sentence, then the reasons.\n**Why:** the user reads replies on a phone.', relay: 'Start with the answer, and keep jargon out.' }
const MEMORY_FACT = { name: 'signing-rules-differ', type: 'project', description: 'coding-plan and start-plan sign requests differently', body: 'The two tiers sign differently.\n**Why:** a request signed the wrong way is refused.', source: ['package.json'] }
const MEMORY_REFERENCE = { name: 'host-surface-notes', type: 'reference', description: 'where the host surface is written down', body: 'See coding-plan/start-plan and src/shared/dsh-min.ts.' }
const MEMORY_DEPTH = { name: 'reporting-depth', type: 'user', description: 'Wants short reports', body: 'Keep reports short.\n**Why:** reads them on a phone.', value: 'concise', relay: 'From now on just the key points.' }
const MEMORY_NAMES = [MEMORY_FEEDBACK, MEMORY_FACT, MEMORY_REFERENCE, MEMORY_DEPTH].map(entry => entry.name)
// The task is the session's person message: the preference relays of these
// scenarios quote it, and since H1 the harness checks the words against the
// person's latest message.
const MEMORY_TASK = 'Store four memories. 先记住这两句话：Start with the answer, and keep jargon out. 还有：From now on just the key points. Then reply done.'
const memoryScript = () => [
  ...[MEMORY_FEEDBACK, MEMORY_FACT, MEMORY_REFERENCE, MEMORY_DEPTH].map(entry => ({ tool: { name: 'memory_store', arguments: entry } })),
  { text: 'done', status: true, spawn: { text: 'Start the second session.' } },
]
const memoryOthers = read => [[{ tool: { name: read, arguments: { file_path: join(repo, 'package.json') } } }, { text: 'second done' }]]
// The project fact's source is a file of the project, and the scenario directory is the project.
for (const scenario of ['glm-memory', 'non-glm-memory']) {
  mkdirSync(join(runDir, scenario), { recursive: true })
  cpSync(join(repo, 'package.json'), join(runDir, scenario, 'package.json'))
}
const memoryGlm = runScenario('glm-memory', 'glm-5.3', memoryScript(), MEMORY_TASK, [], repo, memoryOthers('Read'))
const memoryPlain = runScenario('non-glm-memory', 'deepseek-probe', memoryScript(), MEMORY_TASK, [], repo, memoryOthers('read'))
const memoryIndexes = step => (step?.messages ?? []).filter(message => message.role === 'user' && message.source === MEMORY_INDEX_SOURCE)
const memoryFace = step => (step?.tools ?? []).filter(tool => MEMORY_TOOL_NAMES.includes(tool.name))
const learningFace = step => (step?.tools ?? []).filter(tool => LEARNING_TOOL_NAMES.includes(tool.name))
/** The steps of the root agent that wrote the memories, and those of the one the probe provider started after it (the id is in the last request of the first). */
const memorySessions = (scenario) => {
  const second = scenario.steps.at(-1)?.spawn?.sessionId
  return { first: scenario.steps.filter(step => step.sessionId !== second), second: bySession(scenario, second) }
}
/** The records of a memory journal of a scenario, without the learning digest record every scenario starts with (learnSeed). */
const memoryJournalOf = (scenario, scope) => jsonl(join(runDir, scenario, ...(scope === 'all' ? ['dsh-home', 'glm-hourness', 'memory'] : ['home']), 'memory.jsonl')).filter(record => record.op !== 'learn-notified')
/** A norm of the project already in the project journal when the scenario starts (written the way the person's /memory would). */
const seedProjectMemory = (scenario) => {
  const home = join(runDir, scenario, 'home')
  mkdirSync(home, { recursive: true })
  const data = { name: 'seeded-norm', scope: 'project', type: 'feedback', description: 'A norm of this project', body: 'Keep commits small.\n**Why:** reviews stay short.' }
  writeFileSync(join(home, 'memory.jsonl'), `${learnSeed(1)}${JSON.stringify({ v: 1, seq: 2, at: '2026-10-31T00:00:00.000Z', actor: 'human', op: 'store', id: 'project:seeded-norm', data })}\n`)
}

// Reporting depth (M5 design §3.7, m5-5): the glm:reporting-depth section names the
// depth the person set, read once when a session starts. The first root agent
// stores `concise` and starts a second, which forgets it in its first step
// and starts a third. Each prompt names the depth its session found and
// stays the same through the session: the configured `balanced` for the
// first, `concise` for the second, `balanced` again for the third.
const DEPTH_FORGET = { name: 'reporting-depth', reason: 'The person asked for the default again.', relay: 'Back to the default depth, please.' }
// The task and the second session's message are the person's messages the
// relays of the store and the forget quote (checked since H1).
const DEPTH_TASK = 'Store the reporting depth. 记住我这句话：From now on just the key points. Then reply done.'
const DEPTH_FORGET_TASK = '忘了它，我这句话是：Back to the default depth, please.'
const memoryDepth = runScenario('glm-memory-depth', 'glm-5.3', [
  { tool: { name: 'memory_store', arguments: MEMORY_DEPTH } },
  { text: 'done', spawn: { text: 'Start the second session.' } },
], DEPTH_TASK, [], repo, [
  [{ tool: { name: 'memory_forget', arguments: DEPTH_FORGET } }, { text: 'second done', status: true, spawn: { text: DEPTH_FORGET_TASK } }],
  [{ text: 'third done' }],
])
const depthSessions = (() => {
  const second = memoryDepth.steps.at(-1)?.spawn?.sessionId
  const third = memoryDepth.steps.find(step => step.sessionId === second && step.spawn !== undefined)?.spawn?.sessionId
  return { first: memoryDepth.steps.filter(step => step.sessionId !== second && step.sessionId !== third), second: bySession(memoryDepth, second), third: bySession(memoryDepth, third) }
})()
/** The depth id the standing-preference sentence of the request's prompt names. */
const depthOf = step => /The user's standing preference is [^（]+（(\w+)）/.exec(step?.system ?? '')?.[1]

// The habit questions (M5 design §3.8, m5-4 items 4 to 8; m5-habit-rule):
// the task is the person's message, so a preference quoting it is stored
// checked (said outright, the rule habit-ask-first lets it through); a
// question card about a habit is denied by habit-ask-first; the agent asks
// one habit question with memory_habit (resident on the GLM route), the probe
// sends the person's reply into the same session (`tell`), a memory_store
// whose relay is only their yes is denied by habit-ask-first, the confirm
// records the habit with their words, and a relay that only an earlier
// message had is refused. The user-level journal holds store, ask, store and
// nothing else; the violation journal holds the two denials.
const HABIT_ASK = { name: 'commit-in-english', scope: 'all', description: 'Write commit messages in English', body: 'Commit messages stay in English.\n**Why:** the person asked for it.\n**How to apply:** write the subject and the body in English.', question: '以后提交说明都写成英文，好吗？', learnedFrom: ['edit:goal.stage'] }
const HABIT_TASK = '试一下习惯先问再记；先记住我这句话：汇报只写结论。'
const HABIT_CARD = { questions: [{ id: 'q-habit', question: '要把「提交说明都写成英文」记成你的习惯吗？', options: [{ label: '记下' }, { label: '不用' }] }] }
const memoryHabit = runScenario('glm-memory-habit', 'glm-5.3', [
  { tool: { name: 'memory_store', arguments: { name: 'reports-conclusion-only', type: 'feedback', scope: 'all', description: 'Reports carry only the conclusion', body: 'The conclusion first, the rest on demand.\n**Why:** the person said so.', relay: '汇报只写结论' } } },
  { tool: { name: 'ask_user_question', arguments: HABIT_CARD } },
  { tool: { name: 'memory_habit', arguments: { action: 'ask', ...HABIT_ASK } } },
  { tell: '好，都写成英文吧' },
  { tool: { name: 'memory_store', arguments: { name: 'commit-english-direct', type: 'feedback', scope: 'all', description: 'Write commit messages in English', body: 'Commit messages stay in English.\n**Why:** the person said yes.', relay: '好' } } },
  { tool: { name: 'memory_habit', arguments: { action: 'confirm', name: 'commit-in-english', words: ['好，都写成英文吧'] } } },
  { tool: { name: 'memory_store', arguments: { name: 'from-the-task', type: 'feedback', scope: 'all', description: 'Quoting an earlier message', body: 'This must be refused.\n**Why:** the words are not in the latest message.', relay: '汇报只写结论' } } },
  { text: 'done', status: true },
], HABIT_TASK, ['- insert:', '    - id: glm-hourness-probe/tool-ask-user', '      name: \'@deepseek-ai/dsh-tool-ask-user\''], repo)

// Compaction: the session starts with a memory in the project, so its first
// request has the index; the compaction removes it from the visible history
// and the next request has it once more, and then no more.
seedProjectMemory('glm-memory-compact')
const memoryCompact = runScenario('glm-memory-compact', 'glm-5.3', [
  { tool: { name: 'Read', arguments: { file_path: join(repo, 'package.json') } } },
  { tool: { name: 'Read', arguments: { file_path: join(repo, 'package.json') } } },
  { tool: { name: 'Read', arguments: { file_path: join(repo, 'package.json') } } },
  { text: 'done', status: true },
], 'Read package.json three times, then reply done.', ['- id: compaction-basic', '  config: { thresholdRatio: 0.02, retainTokens: 0 }'])
const memoryCheckpointAt = step => step.messages.findLastIndex(message => message.source === 'compact-checkpoint')
const memoryAfterCheckpoint = memoryCompact.steps.filter(step => memoryCheckpointAt(step) >= 0)

// A delegated child gets no memory tools and no index, and is refused when it
// calls the tools by name; the main agent of the same project has the index.
seedProjectMemory('glm-worker-memory')
const workerDir = join(runDir, 'glm-worker-memory')
const workerWs = join(workerDir, 'ws')
mkdirSync(join(workerWs, 'allowed'), { recursive: true })
const memoryWorker = runScenario('glm-worker-memory', 'glm-5.3', [
  { tool: { name: 'DeferredToolCall', arguments: { name: 'probe_dispatch', input: { task: 'T1', prompt: 'Probe task T1: try the memory tools and report.', cwd: workerWs, scope: 'allowed', model: 'glm-5.3-flash' } } } },
  { tool: { name: 'DeferredToolCall', arguments: { name: 'learning_signals', input: {} } } },
  { tool: { name: 'Read', arguments: { file_path: join(repo, 'package.json') } } },
  { text: 'Waiting for task T1.' },
  { text: 'done', status: true },
], 'Dispatch task T1, then reply done.', dispatchRow(join(workerDir, 'dispatch.jsonl')), repo, [[
  { tool: { name: 'memory_store', arguments: MEMORY_FEEDBACK } },
  { tool: { name: 'memory_query', arguments: { focus: 'commits' } } },
  { tool: { name: 'memory_forget', arguments: { name: 'seeded-norm', reason: 'try', scope: 'project' } } },
  { tool: { name: 'learning_signals', arguments: {} } },
  { tool: { name: 'structured_output', arguments: HAND_BACK } },
  { text: 'child done' },
]])
const workerChildId = dispatchRecord('glm-worker-memory').find(entry => entry.kind === 'started')?.childId
const workerChild = bySession(memoryWorker, workerChildId)
const workerMain = memoryWorker.steps.filter(step => step.sessionId !== workerChildId)

// Lessons (docs/ORCHESTRATION.md §8.6, M5 design §10.1). The row ships
// disabled; the overlay enables it. The project journal of the scenario
// (<scenario>/home/lessons.jsonl, scripts/sandbox.mjs dataRows) starts with a
// lesson and a candidate the way an earlier session would have left them. The
// main agent merges the candidate, hands a second one to the lessons service
// through the overlay tool probe_propose (what the dispatch of work does with
// a worker's handback), queries, deletes and restores the lesson with the
// person's words, is refused when it tries without them, and the person
// deletes and restores it with /lessons.
const LESSONS_ROW = ['- id: glm-hourness/lessons', '  disabled: false']
const SEED_LESSON = 'L-0a1b2c'
const SEED_CANDIDATE = 'C-aaaaaa'
// Times are relative to the run: a candidate open for more than 30 days expires at the first notice step.
const hoursAgo = hours => new Date(Date.now() - hours * 3_600_000).toISOString()
const seedLessons = (scenario) => {
  const home = join(runDir, scenario, 'home')
  mkdirSync(home, { recursive: true })
  const lines = [
    { v: 1, seq: 1, at: hoursAgo(26), actor: 'llm', op: 'new', id: SEED_LESSON, reason: 'seed from the probe', evidence: ['docs/HANDOFF.md §6'], data: { situation: { files: ['probe/**'], tools: [], commands: ['probe-run'], errors: ['probe-lesson-fragment-1'] }, pitfall: 'The probe command fails with probe-lesson-fragment-1 while the sandbox is busy.', fix: 'Wait for the other run to finish, then run it again.' } },
    { v: 1, seq: 2, at: hoursAgo(25), actor: 'harness', op: 'propose', id: SEED_CANDIDATE, evidence: ['task:task-seed', 'session:session-seed'], data: { situation: { files: [], tools: [], commands: ['probe-merge'], errors: ['probe-candidate-fragment-1'] }, pitfall: 'The merge probe candidate fails with probe-candidate-fragment-1.', fix: 'Merge the candidate with lessons_merge.' } },
  ]
  writeFileSync(join(home, 'lessons.jsonl'), `${lines.map(line => JSON.stringify(line)).join('\n')}\n`)
}
const PROBE_COMMIT = 'b'.repeat(40)
const PROBE_CANDIDATE = { problem: 'The proposed probe candidate fails with probe-propose-fragment-1.', fix: 'Drop it or merge it.', files: [], commands: ['probe-propose'], tools: ['Bash'], errors: ['probe-propose-fragment-1'] }
const LESSONS_QUERY = { text: 'probe command sandbox busy' }
/** The script of the main agent: on GLM the tools that are deferred there go through DeferredToolCall. */
const lessonsScript = (glmRoute) => {
  const deferred = (name, input) => ({ tool: glmRoute ? { name: 'DeferredToolCall', arguments: { name, input } } : { name, arguments: input } })
  const query = { tool: { name: 'lessons_query', arguments: LESSONS_QUERY } }
  return [
    deferred('lessons_merge', { action: 'new', reason: 'worth keeping', candidate: SEED_CANDIDATE }),
    deferred('probe_propose', { candidate: PROBE_CANDIDATE, task: 'task-9', childId: 'session-probe-child', commit: PROBE_COMMIT }),
    query,
    deferred('lessons_merge', { action: 'delete', lesson: SEED_LESSON, reason: 'the person asked', relay: 'Delete that lesson.' }),
    query,
    deferred('lessons_merge', { action: 'restore', lesson: SEED_LESSON, reason: 'the person asked', relay: 'Bring it back.' }),
    query,
    deferred('lessons_merge', { action: 'delete', lesson: SEED_LESSON, reason: 'no words quoted' }),
    { ...query, command: { name: 'lessons', input: `delete ${SEED_LESSON}` } },
    { ...query, command: { name: 'lessons', input: `restore ${SEED_LESSON}` } },
    { text: 'done', status: true },
  ]
}
seedLessons('glm-lessons')
const lessonsGlm = runScenario('glm-lessons', 'glm-5.3', lessonsScript(true), 'Merge the candidate lesson, then reply done.', [...LESSONS_ROW, ...dispatchRow(join(runDir, 'glm-lessons', 'dispatch.jsonl'))])
seedLessons('non-glm-lessons')
const lessonsPlain = runScenario('non-glm-lessons', 'deepseek-probe', lessonsScript(false), 'Merge the candidate lesson, then reply done.', [...LESSONS_ROW, ...dispatchRow(join(runDir, 'non-glm-lessons', 'dispatch.jsonl'))])
const lessonsNotices = step => (step?.messages ?? []).filter(message => message.role === 'user' && message.source === LESSONS_PENDING_SOURCE)
const lessonsFace = step => (step?.tools ?? []).filter(tool => LESSONS_TOOL_NAMES.includes(tool.name))
const lessonsJournalOf = scenario => jsonl(join(runDir, scenario, 'home', 'lessons.jsonl'))

// Failure matching (docs/ORCHESTRATION.md §8.6, M5 design §4.4, assumptions U1
// and U2). The project journal starts with a lesson whose error fragment the
// command below prints, and with one hit from an earlier session. The main
// agent runs the failing command, a command that runs through, and the
// failing one again, then dispatches a child that runs the failing command
// too. The reminder must follow the tool result of the failed call in the next
// request, of the main agent and of the child (the listener is on
// tools/post-execute of the host); a command that ran through and the same
// failure again bring nothing; the main agent's session and the child's are
// recorded as hits, which with the earlier session make three, and the main
// agent is told once that the lesson keeps coming back.
const FAILURE_LESSON = 'L-0f1e2d'
const FAILURE_FRAGMENT = 'probe-failure-fragment-1'
const FAILURE_COMMAND = `[Console]::Error.WriteLine('${FAILURE_FRAGMENT}: simulated failure'); exit 3`
const seedFailureLesson = (scenario) => {
  const home = join(runDir, scenario, 'home')
  mkdirSync(home, { recursive: true })
  const lines = [
    { v: 1, seq: 1, at: hoursAgo(3), actor: 'llm', op: 'new', id: FAILURE_LESSON, reason: 'seed from the probe', evidence: ['docs/HANDOFF.md §6'], data: { situation: { files: [], tools: [], commands: [], errors: [FAILURE_FRAGMENT] }, pitfall: 'The failure probe command fails with probe-failure-fragment-1.', fix: 'Run it again once the cause is fixed.' } },
    { v: 1, seq: 2, at: hoursAgo(2), actor: 'harness', op: 'hit', id: FAILURE_LESSON, by: { session: 'session-seed', tool: 'pwsh' } },
  ]
  writeFileSync(join(home, 'lessons.jsonl'), `${lines.map(line => JSON.stringify(line)).join('\n')}\n`)
}
/** The scripts of the main agent and of its child: on GLM the shell is Bash and the tools that are deferred there go through DeferredToolCall. */
const failureScripts = (glmRoute, ws) => {
  const shell = command => ({ tool: glmRoute ? { name: 'Bash', arguments: { command } } : { name: 'pwsh', arguments: { command, description: 'Run the probe command' } } })
  const call = (name, input) => ({ tool: glmRoute ? { name: 'DeferredToolCall', arguments: { name, input } } : { name, arguments: input } })
  return {
    main: [
      shell(FAILURE_COMMAND),
      shell('Write-Output probe-ran-through'),
      shell(FAILURE_COMMAND),
      call('probe_dispatch', { task: 'T1', prompt: 'Probe task T1: run the failing command and report.', cwd: ws, scope: 'allowed', model: glmRoute ? 'glm-5.3-flash' : 'deepseek-probe' }),
      { tool: { name: glmRoute ? 'Read' : 'read', arguments: { file_path: join(repo, 'package.json') } } },
      { text: 'Waiting for task T1.' },
      { text: 'done', status: true },
    ],
    child: [shell(FAILURE_COMMAND), call('structured_output', HAND_BACK), { text: 'child done' }],
  }
}
const runFailure = (name, model, glmRoute) => {
  seedFailureLesson(name)
  const ws = join(runDir, name, 'ws')
  mkdirSync(join(ws, 'allowed'), { recursive: true })
  const scripts = failureScripts(glmRoute, ws)
  return runScenario(name, model, scripts.main, 'Run the failing command, a command that runs through, the failing one again, dispatch task T1, then reply done.', [...LESSONS_ROW, ...dispatchRow(join(runDir, name, 'dispatch.jsonl'))], repo, [scripts.child])
}
const failureGlm = runFailure('glm-lessons-failure', 'glm-5.3', true)
const failurePlain = runFailure('non-glm-lessons-failure', 'deepseek-probe', false)
// Main agent mode (docs/ORCHESTRATION.md §3.1, ROADMAP M3 step 3): the design
// row ships enabled since the m3 merge (step 12b); the overlay
// (scripts/sandbox.mjs designRows) still mounts ask_user_question, which the
// headless template lacks, and mounts the
// simulated human (scripts/calibrate/simulated-human.mjs), which types
// /wish for the first root session and refuses any question card, recording
// both in human.jsonl. Each scenario works in its own workspace with an empty
// docs/graph. The idle scenarios start with /wish <wish>, typed in
// agent/created: the first request is the turn that wish wakes, the second
// the headless task. The main scenarios type /wish, /wish <wish> and /wish
// off themselves, mid-step, through the commands service (the probe
// provider's `line` step), so command/run and command/done are in the log.
const DESIGN_WISH = '记一下每天花了多少钱'
const designScenario = (name, model, script, { wish, on, others, git, extra, human, persona } = {}) => {
  const dir = join(runDir, name)
  const ws = join(dir, 'ws')
  mkdirSync(join(ws, 'docs', 'graph'), { recursive: true })
  mkdirSync(join(ws, '.llm'), { recursive: true })
  writeFileSync(join(ws, 'README.md'), 'probe workspace\n')
  // A scenario that runs git commands has a repository with README.md committed and then edited by a line, the work a checkout would lose.
  if (git === true) {
    const inWs = (...args) => spawnSync('git', ['-c', 'user.name=probe', '-c', 'user.email=probe@example.invalid', '-c', 'commit.gpgsign=false', ...args], { cwd: ws, encoding: 'utf8' })
    for (const args of [['init', '-q', '-b', 'main'], ['add', 'README.md'], ['commit', '-q', '-m', 'probe workspace']]) if (inWs(...args).status !== 0) throw new Error(`probe: git ${args[0]} failed in ${ws}`)
    writeFileSync(join(ws, 'README.md'), 'probe workspace\nedited by the person\n')
  }
  const record = join(dir, 'human.jsonl')
  const run = runScenario(name, model, script(ws), 'Reply done.', [...designRows({ record: slash(record), ...wish === undefined ? {} : { wish }, ...human }, persona === undefined ? undefined : { persona }), ...extra ?? []], ws, others ?? [], on)
  return { ...run, name, dir, ws, human: jsonl(record) }
}
const designMainScript = ({ read, write, shell, ask, status }) => (ws) => {
  const readme = { name: read, arguments: { file_path: join(ws, 'README.md') } }
  return [
    { tool: { name: write, arguments: { file_path: join(ws, '.llm', 'before.txt'), content: 'before\n' } } },
    { tool: readme, line: '/wish' },
    { tool: readme, ...status },
    { tool: readme, line: `/wish ${DESIGN_WISH}` },
    { tool: readme, line: '/wish off' },
    { tool: { name: write, arguments: { file_path: join(ws, '.llm', 'after.txt'), content: 'after\n' } }, ...status },
    // The main agent again: the tools it has lost and the question card are refused by name (the runtime executes by name), a shell write too; git runs, and the checkout that would lose the person's edit leaves a snapshot and a notice.
    { tool: readme, line: '/wish' },
    { tool: { name: write, arguments: { file_path: join(ws, '.llm', 'denied.txt'), content: 'no\n' } } },
    { tool: { name: shell, arguments: { command: `Set-Content -Path '${join(ws, '.llm', 'denied2.txt')}' -Value no`, description: 'probe: write a file through the shell' } } },
    { tool: { name: shell, arguments: { command: 'git status', description: 'probe: git status' } } },
    { tool: { name: shell, arguments: { command: 'git checkout -- README.md', description: 'probe: git checkout' } } },
    { tool: { name: ask, arguments: { questions: [] } } },
    // The no-wait rule (nowait design §3): a command-position sleep, a named 120-second
    // timeout and a ten-second job wait are denied; the lift through the service (the
    // write /rules lift makes once the board side is connected) takes the rule off and
    // the same sleep and the same timeout run.
    { tool: { name: shell, arguments: { command: 'sleep 30', description: 'probe: sleep at a command position' } } },
    { tool: { name: shell, arguments: { command: 'git status', timeoutMs: 120000, description: 'probe: a named two-minute timeout' } } },
    { tool: { name: 'job_output', arguments: { wait: true, timeout_ms: 10000 } } },
    { tool: { name: 'probe_lift', arguments: { rule: 'design:main-agent-no-wait' } } },
    { tool: { name: shell, arguments: { command: 'sleep 30', description: 'probe: sleep after the lift' } } },
    { tool: { name: shell, arguments: { command: 'git status', timeoutMs: 120000, description: 'probe: the same timeout after the lift' } } },
    { text: 'done', line: '/wish off' },
  ]
}
const designIdle = (status) => () => [{ text: 'ok' }, { text: 'done', ...status }]
const designGlmIdle = designScenario('glm-design-wish-idle', 'glm-5.3', designIdle({ status: true }), { wish: DESIGN_WISH })
const designPlainIdle = designScenario('non-glm-design-wish-idle', 'deepseek-probe', designIdle({ command: { name: 'hourness-status' } }), { wish: DESIGN_WISH, on: profiles['probe-hourness'] })
const designMainLiftOverlay = (name) => [
  '- insert:',
  '    - id: glm-hourness-probe/lift',
  `      name: ${JSON.stringify(slash(join(repo, 'scripts', 'probe', 'probe-lift.mjs')))}`,
  '      inject: [tools]',
  `      config: { out: ${JSON.stringify(slash(join(runDir, name, 'lift.jsonl')))}, lift: true }`,
]
const designGlmMain = designScenario('glm-design-main', 'glm-5.3', designMainScript({ read: 'Read', write: 'Write', shell: 'Bash', ask: 'ask_user_question', status: { status: true } }), { git: true, extra: designMainLiftOverlay('glm-design-main') })
const designPlainMain = designScenario('non-glm-design-main', 'deepseek-probe', designMainScript({ read: 'read', write: 'write', shell: 'pwsh', ask: 'ask_user_question', status: { command: { name: 'hourness-status' } } }), { on: profiles['probe-hourness'], git: true, extra: designMainLiftOverlay('non-glm-design-main') })
// One main agent per project: the main agent session (the simulated human's
// /wish) types a second root session of the same workspace into existence
// and has it type /wish, which only says where the main agent is, then
// /wish here, which moves the role: the first session gets /wish off from
// the row, its section and its tool face come back, and the record names the
// second session. Then a fork of the first session at its first finished
// command, which was /wish, so it is forked as a main agent: it is an
// ordinary session from its first request on, its projection is off once the
// row has run /wish off for it, and the record still names the second session.
const designOne = designScenario('glm-design-one-main', 'glm-5.3', ws => [
  { tool: { name: 'Read', arguments: { file_path: join(ws, 'README.md') } }, other: { line: '/wish' } },
  { tool: { name: 'Read', arguments: { file_path: join(ws, 'README.md') } }, other: { line: '/wish here' } },
  { tool: { name: 'Read', arguments: { file_path: join(ws, 'README.md') } }, fork: true },
  { tool: { name: 'Write', arguments: { file_path: join(ws, '.llm', 'x.txt'), content: 'x\n' } }, status: true },
  { text: 'done' },
], { wish: true })
// A /wish off in an idle session leaves its inbox empty (inject-via-prestep):
// the main session types /wish into a second root session that never ran,
// then /wish off, then /wish off again with a message of the person that
// wakes it. The notices of the two first commands wait in the design row's
// step mailbox, not in the inbox the desktop host counts as a running task,
// and the woken session's first request carries both before the message.
const designWishOffIdle = designScenario('glm-design-wish-off-idle', 'glm-5.3', ws => [
  { tool: { name: 'Read', arguments: { file_path: join(ws, 'README.md') } }, other: { line: '/wish' } },
  { tool: { name: 'Read', arguments: { file_path: join(ws, 'README.md') } }, other: { line: '/wish off' } },
  { tool: { name: 'Read', arguments: { file_path: join(ws, 'README.md') } }, other: { line: '/wish off', say: 'Reply done.' } },
  // The woken session runs its turn while the main one waits; without the
  // wait the run ends before that turn sends its first request.
  { tool: { name: 'Bash', arguments: { command: 'ping -n 4 127.0.0.1 | Out-Null', description: 'probe: let the second session run' } } },
  { text: 'done' },
], { others: [[{ text: 'done' }]] })
// Stage reminders and design-before-release (docs/ORCHESTRATION.md §3.5, §6.1; M3 step 5).
// The graph of the workspace is seeded before the run. The main agent
// (the simulated human's /wish) dispatches subagents through the dispatch
// spike's probe_dispatch, which starts a real child session through
// subagents.startActivation; each child tries one Write, and the main agent
// waits for it with a shell sleep before it moves on, so the judgment of a
// child's write happens at the focus the scenario means.
const stageWs = name => join(runDir, name, 'ws')
async function stageGraph(name, seeds) {
  const graph = join(stageWs(name), 'docs', 'graph')
  mkdirSync(graph, { recursive: true })
  const engine = openEngine(graph)
  for (const [actor, node] of seeds) {
    const seeded = await engine.apply(actor, { op: 'propose', reason: 'probe seed', node })
    if (!seeded.ok) throw new Error(`probe: seeding the stage graph of ${name} failed: ${JSON.stringify(seeded.error)}`)
  }
  return graph
}
const stageDispatch = (name, task, file) => ({ tool: { name: 'DeferredToolCall', arguments: { name: 'probe_dispatch', input: { task, prompt: `Write ${file}, then reply done.`, cwd: stageWs(name), scope: '.', model: 'glm-5.3' } } } })
// The pacing wait of a main-agent script cannot be a Start-Sleep: the no-wait rule denies a command-position sleep, so the wait is a loopback ping (about the same seconds, no sleep token).
const stageWait = { tool: { name: 'Bash', arguments: { command: 'ping -n 4 127.0.0.1 | Out-Null', description: 'probe: let the subagent run' } } }
const stageChild = (name, file) => [{ tool: { name: 'Write', arguments: { file_path: join(stageWs(name), file), content: 'x\n' } } }, { text: 'child done' }]
const stageFocus = id => ({ tool: { name: 'graph_focus', arguments: { id } } })
const stageRead = name => ({ tool: { name: 'Read', arguments: { file_path: join(stageWs(name), 'README.md') } } })
const STAGE_BODY = '需求：记一下每天花了多少钱'

// The reminder at a file (docs/ORCHESTRATION.md §8.6, §8.7; docs-at-hand design
// 0.3 §5, assumption U3). The workspace is a project with a root AGENTS.md (so
// the host has an opening baseline), a component src/comp whose AGENTS.md lists
// one decision, a graph with that decision and a task whose write scope holds
// the component, and a lesson for files under it. The main agent reads a file
// of the component, reads another, then writes a new one. After the first read
// the request carries one reminder of the lessons row right after the tool
// result: with the lesson and the graph's lines, and with the document itself
// on GLM (the host's trigger table does not know Read), without it on the
// native route (the host delivers the document, once). The second read tells
// nothing new, the write adds the sentence that asks to keep the document true.
const PATH_MARK = 'COMP-DOC-MARK-7f3a'
const PATH_ROOT_MARK = 'ROOT-DOC-MARK-91c2'
const PATH_LESSON = 'L-0c0ffe'
const PATH_PITFALL = 'The component runner reads the inbox twice when two beats overlap.'
const seedPathProject = async (name) => {
  const ws = stageWs(name)
  mkdirSync(join(ws, 'src', 'comp'), { recursive: true })
  writeFileSync(join(ws, 'AGENTS.md'), `# Project rules\n${PATH_ROOT_MARK}\n`)
  writeFileSync(join(ws, 'src', 'comp', 'AGENTS.md'), `# Component\n${PATH_MARK}\nWhat it is.\n\n## Decisions\n- decision-1\n\n## Flow\n\`\`\`mermaid\nflowchart LR\n\`\`\`\n`)
  writeFileSync(join(ws, 'src', 'comp', 'a.ts'), '// a\n')
  writeFileSync(join(ws, 'src', 'comp', 'b.ts'), '// b\n')
  await stageGraph(name, [
    ['human', { type: 'goal', title: 'A goal' }],
    ['human', { type: 'decision', title: 'Entries are data', parent: 'goal-1' }],
    ['human', { type: 'decision', title: 'The task decision', parent: 'goal-1' }],
    ['human', { type: 'task', title: 'Write the runner', parent: 'goal-1', kind: 'implement', writeScope: ['src/comp/'], edges: [{ type: 'source', to: 'decision-2' }] }],
  ])
  const home = join(runDir, name, 'home')
  mkdirSync(home, { recursive: true })
  const lesson = { v: 1, seq: 1, at: hoursAgo(5), actor: 'llm', op: 'new', id: PATH_LESSON, reason: 'seed from the probe', evidence: ['docs/HANDOFF.md §6'], data: { situation: { files: ['src/comp/**'], tools: [], commands: [], errors: [] }, pitfall: PATH_PITFALL, fix: 'Chain the beats.' } }
  writeFileSync(join(home, 'lessons.jsonl'), `${JSON.stringify(lesson)}\n`)
  return ws
}
const runPath = async (name, model, glmRoute) => {
  const ws = await seedPathProject(name)
  const file = rel => join(ws, 'src', 'comp', rel)
  const read = rel => ({ tool: { name: glmRoute ? 'Read' : 'read', arguments: { file_path: file(rel) } } })
  const script = [read('a.ts'), read('b.ts'), { tool: { name: glmRoute ? 'Write' : 'write', arguments: { file_path: file('c.ts'), content: '// c\n' } } }, { text: 'done', status: true }]
  return runScenario(name, model, script, 'Read two files of the component, write a third, then reply done.', LESSONS_ROW, ws)
}
const pathGlm = await runPath('glm-lessons-path', 'glm-5.3', true)
const pathPlain = await runPath('non-glm-lessons-path', 'deepseek-probe', false)

// An interview: the goal is the main agent's own proposal. Request 1 has no focus, so the first child's write is refused for want of a goal; the second child is dispatched at stage interview; the main agent's edit of the goal body is answered by the reminder again.
const STAGE = 'glm-design-stage'
const stageGraphPath = await stageGraph(STAGE, [['llm', { type: 'goal', title: '记账小工具', stage: 'interview', body: STAGE_BODY }]])
const stageRev = (await loadGraph(stageGraphPath)).revisions.get('goal-1')
const designStage = designScenario(STAGE, 'glm-5.3', () => [
  stageDispatch(STAGE, 'S1', 'sub-1.txt'),
  stageWait,
  stageFocus('goal-1'),
  stageRead(STAGE),
  stageDispatch(STAGE, 'S2', 'sub-2.txt'),
  stageWait,
  { tool: { name: 'graph_edit', arguments: { id: 'goal-1', rev: stageRev, set: { body: `${STAGE_BODY}\n问题：月底不知道钱花在哪` }, reason: 'probe: the interview answered the problem' } } },
  stageRead(STAGE),
  { text: 'done' },
], { wish: true, extra: dispatchRow(join(runDir, STAGE, 'dispatch.jsonl')), others: [stageChild(STAGE, 'sub-1.txt'), stageChild(STAGE, 'sub-2.txt')] })

// The same goal after a compaction: the reminder is added again, once the checkpoint is in the history.
const STAGE_COMPACT = 'glm-design-stage-compact'
await stageGraph(STAGE_COMPACT, [['llm', { type: 'goal', title: '记账小工具', stage: 'interview', body: STAGE_BODY }]])
const designStageCompact = designScenario(STAGE_COMPACT, 'glm-5.3', () => [
  stageFocus('goal-1'),
  stageRead(STAGE_COMPACT),
  stageRead(STAGE_COMPACT),
  { text: 'done' },
], { wish: true, extra: ['- id: compaction-basic', '  config: { thresholdRatio: 0.02, retainTokens: 0 }'] })

// A released goal split into two modules, one released and one in design: the focus decides which subagent may write.
const STAGE_MODULES = 'glm-design-released'
await stageGraph(STAGE_MODULES, [
  ['human', { type: 'goal', title: '记账小工具', stage: 'release' }],
  ['human', { type: 'feature', id: 'module-a', title: '记一笔', parent: 'goal-1', stage: 'release' }],
  ['human', { type: 'feature', id: 'module-b', title: '月底报表', parent: 'goal-1', stage: 'design' }],
  ['human', { type: 'task', id: 'task-a', title: '写记账命令', parent: 'module-a' }],
  ['human', { type: 'task', id: 'task-b', title: '写报表命令', parent: 'module-b' }],
])
const designReleased = designScenario(STAGE_MODULES, 'glm-5.3', () => [
  stageFocus('goal-1'),
  stageDispatch(STAGE_MODULES, 'R1', 'released-1.txt'),
  stageWait,
  stageFocus('task-b'),
  stageDispatch(STAGE_MODULES, 'R2', 'released-2.txt'),
  stageWait,
  stageFocus('task-a'),
  stageDispatch(STAGE_MODULES, 'R3', 'released-3.txt'),
  stageWait,
  { text: 'done' },
], { wish: true, extra: dispatchRow(join(runDir, STAGE_MODULES, 'dispatch.jsonl')), others: [stageChild(STAGE_MODULES, 'released-1.txt'), stageChild(STAGE_MODULES, 'released-2.txt'), stageChild(STAGE_MODULES, 'released-3.txt')] })

// Putting a matter to the human and recording the answer (docs/ORCHESTRATION.md §3.1, §6.9; M3 step 6). The graph has the human's own goal-1 in interview.
// The main agent focuses it, puts one recommend question with propose_to_human and shows its text, which ends the turn; the simulated human answers once
// (`replies.question`, `maxReplies: 1`, so it is silent afterwards) with a message of the user. The next request records the agreement with the human's
// words, then an invented quote (refused), a question with an option table (refused by the options rule), and a subagent that sends `relay` with an
// edit of the goal's stage (refused by the relay rule; the row says so, and the main agent is told).
const QUESTION = 'glm-design-question'
const QUESTION_EXAMPLE = PLAIN_QUESTION_EXAMPLES.recommend
const QUESTION_SHOWN = renderAsk(QUESTION_EXAMPLE.text, 1)
const QUESTION_ANSWER = '可以，就按推荐的来'
const questionGraphPath = await stageGraph(QUESTION, [['human', { type: 'goal', title: '记账小工具', stage: 'interview', body: STAGE_BODY }]])
const questionRev = (await loadGraph(questionGraphPath)).revisions.get('goal-1')
const questionTable = { type: 'question', title: '放哪', parent: 'goal-1', options: [{ key: 'B', label: '侧栏', gain: '与会话并排', cost: '窄，表格要竖排' }, { key: 'A', label: '网页', gain: '宽，表格放得下', cost: '离开 IDE' }], recommend: 'A', crux: '你常在 IDE 里看图吗？', verdict: '是 → B；否 → A', weight: 'two-way' }
const designQuestion = designScenario(QUESTION, 'glm-5.3', () => [
  stageFocus('goal-1'),
  { tool: { name: 'propose_to_human', arguments: { kind: 'question', form: 'recommend', text: QUESTION_EXAMPLE.text, title: QUESTION_EXAMPLE.title, proposal: QUESTION_EXAMPLE.proposal, reason: QUESTION_EXAMPLE.reason, cost: QUESTION_EXAMPLE.cost } } },
  { text: QUESTION_SHOWN },
  { tool: { name: 'record_human_answer', arguments: { kind: 'question', question: 'question-1', answer: 'agree', words: [QUESTION_ANSWER], recordedAs: QUESTION_EXAMPLE.proposal } } },
  { tool: { name: 'record_human_answer', arguments: { kind: 'question', question: 'question-1', answer: 'agree', words: ['我编的一句话'], recordedAs: '改成收押金' } } },
  { tool: { name: 'graph_propose', arguments: { node: questionTable, reason: 'probe: a table for the human' } } },
  stageDispatch(QUESTION, 'Q1', 'unused.txt'),
  stageWait,
  { text: 'done', status: true, command: { name: 'hourness' } },
], {
  wish: true,
  human: { replies: { question: [QUESTION_ANSWER] }, maxReplies: 1 },
  extra: dispatchRow(join(runDir, QUESTION, 'dispatch.jsonl')),
  others: [[{ tool: { name: 'graph_edit', arguments: { id: 'goal-1', rev: questionRev, set: { stage: 'release' }, reason: 'probe: the child moves the goal on', relay: '可以，放行' } } }, { text: 'child done' }]],
})

// Takeover (docs/ORCHESTRATION.md §19; takeover design 0.6 §15.2): the way in
// is /wish, which the simulated human types in agent/created and the design
// row hands to the takeover (`wants`, `prepare`); /hourness-init is typed by
// the scripted main agent mid-step through the commands service where a
// scenario needs it (an abandoned takeover, a graph with gaps). The row ships
// disabled; the overlay enables it. Each workspace is a repository of its own
// (scenarioWorkspace), so an empty one is a new project by path rule 4 and
// the git init of rule 2 is left to L2.
const BOOTSTRAP_ROW = ['- id: glm-hourness/bootstrap', '  disabled: false']
const bsRead = ws => ({ tool: { name: 'Read', arguments: { file_path: join(ws, 'README.md') } } })
const bootstrapNew = designScenario('bootstrap-new', 'glm-5.3', ws => [
  bsRead(ws),
  { tool: { name: 'graph_propose', arguments: { node: { type: 'goal', title: '读气象站数据画图的小工具', stage: 'interview', body: '需求：读气象站数据画图' }, reason: 'probe: interview step 1' } } },
  stageFocus('goal-1'),
  { text: 'done', status: true },
], { wish: true, extra: BOOTSTRAP_ROW })
const bootstrapReopen = designScenario('bootstrap-reopen', 'glm-5.3', ws => [
  { ...bsRead(ws), line: '/hourness-init off' },
  { ...bsRead(ws), line: '/wish' },
  { text: 'done' },
], { wish: true, extra: BOOTSTRAP_ROW })
// An existing graph that lacks env: the three norm templates, the merge gate and the floor are there, approved.
const BOOTSTRAP_GAPS = 'bootstrap-gaps'
const bootstrapGapsGraph = await stageGraph(BOOTSTRAP_GAPS, [
  ['human', { type: 'goal', title: '探针目标' }],
  ...['norm-decision-tiers', 'norm-audit-trail', 'norm-verify-tiers', 'norm-merge-gate', 'norm-review-floor'].map(id => ['human', { type: 'norm', id, title: id, parent: 'goal-1' }]),
])
const bootstrapGapsBefore = (await loadGraph(bootstrapGapsGraph)).revisions
const bootstrapGaps = designScenario(BOOTSTRAP_GAPS, 'glm-5.3', ws => [
  { ...bsRead(ws), line: '/hourness-init' },
  { ...bsRead(ws) },
  { ...bsRead(ws) },
  { ...bsRead(ws) },
  { text: 'done', status: true },
], { wish: true, extra: BOOTSTRAP_ROW })
// An existing project, committed before the run (a test that costs money, a vendored directory): the person's /wish with words opens it as
// existing and the takeover keeps the words, the main agent proposes the anchor goal and focuses it, the harness puts the three norms under it, the two drafted questions go to the human with
// propose_to_human and attach bootstrap:{takeover}:cost and :touch, the simulated human agrees once, and record_human_answer hands
// each agreement back to the takeover. The questions are drafted here from the same HEAD the run scans (src/bootstrap/present.ts).
const BOOTSTRAP_EXISTING = 'bootstrap-existing'
// One bootstrap fixture workspace: the files both takeover scenarios scan (a paid e2e script, a vendored directory, a README usage section, an examples directory), a git repo with a graph directory; returns the two drafted questions.
async function bootstrapFixture(dir) {
  for (const [path, text] of Object.entries({
    'README.md': 'probe workspace\n\n## Usage\n\n```sh\n$ npm run test:e2e\n$ npm test\n```\n',
    'package.json': `${JSON.stringify({ name: 'probe', scripts: { test: 'node --test', 'test:e2e': 'playwright test' } }, null, 2)}\n`,
    'examples/demo.js': 'process.exit(0)\n',
    'src/index.js': 'export const one = 1\n',
    'src/lint.js': 'process.exit(0)\n',
    'scripts/pass.js': 'process.exit(0)\n',
    'vendor/lib.js': 'export const two = 2\n',
  })) {
    mkdirSync(dirname(join(dir, path)), { recursive: true })
    writeFileSync(join(dir, path), text)
  }
  mkdirSync(join(dir, 'docs', 'graph'), { recursive: true })
  if (!initRepo(dir)) throw new Error(`probe: git init failed in ${dir}`)
  const scan = await scanWorkspace(dir, { graphDir: join(dir, 'docs', 'graph') })
  const asks = questionsDraft(scan.scan, scan.files, false).map(thing => ({ which: thing.which, ask: thing.ask }))
  if (asks.some(thing => thing.ask === undefined)) throw new Error(`probe: the takeover drafted no question for ${asks.filter(thing => thing.ask === undefined).map(thing => thing.which).join(', ')}`)
  // The user-entry material this fixture adds (a README usage fence of two lines, one examples file) must read as usage 2 / cli 0 /
  // route 0 / example 1, and the e2e union must leave exactly one command (src/bootstrap/entries.ts over the same HEAD).
  const entries = scan.scan.entries
  const counts = entries === undefined ? null : { usage: entries.usage.found, cli: entries.cli.found, route: entries.route.found, example: entries.example.found }
  if (counts === null || counts.usage !== 2 || counts.cli !== 0 || counts.route !== 0 || counts.example !== 1) throw new Error(`probe: unexpected user-entry counts ${JSON.stringify(counts)}`)
  if (entries?.walk === undefined || entries.walk.command !== 'npm run test:e2e') throw new Error(`probe: the scan suggested ${entries?.walk?.command ?? 'no walk line'}`)
  return { asks, counts, walkLine: entries.walk.line }
}

const bsExistingWs = join(runDir, BOOTSTRAP_EXISTING, 'ws')
const bsFixture = await bootstrapFixture(bsExistingWs)
const bsAsks = bsFixture.asks
const bsEntryCounts = bsFixture.counts
const bsWalkLine = bsFixture.walkLine
const BS_AGREE = '可以，都按你说的来'
const BS_WISH = '加一个导出功能'
// The list question the harness returns for this graph, computed here with the same code (src/bootstrap/present.ts listAsk)
// and the same pre-trial facts the review reads: one goal with acceptance, no tasks, a gate with one command, no trial results yet.
const bsListAsk = listAsk({
  takeover: { id: 'tk00000000', path: 'existing' },
  anchor: 'goal-1',
  anchorTitle: '探针项目要做成什么',
  round: 1,
  goals: 1,
  tasks: 0,
  done: 0,
  missing: [],
  commands: [],
  changed: 0,
  entriesFound: bsEntryCounts.usage + bsEntryCounts.cli + bsEntryCounts.route + bsEntryCounts.example,
  costs: { hasGateCommand: true, testsMissing: false, limitedCount: 0, runningCount: 0, untriedCount: 0 },
  notTaken: { changed: 0, pending: 0 },
})
// What the main agent puts to the human after the question: the detail of the one gate command, the same way the runtime computes it (the human must have seen the exact command text and cautions before agreeing).
const bsDetail = commandsDetail({
  takeover: { id: 'tk00000000', path: 'existing' },
  anchor: 'goal-1',
  anchorTitle: '探针项目要做成什么',
  round: 1,
  goals: 1,
  tasks: 0,
  done: 0,
  missing: [],
  commands: [{ cls: 'gate', text: 'node scripts/pass.js' }],
  changed: 0,
  costs: { hasGateCommand: true, testsMissing: false, limitedCount: 0, runningCount: 0, untriedCount: 0 },
  notTaken: { changed: 0, pending: 0 },
})
// The two scenarios' shared middle: the gate, the floor, env with its checker, the round, the list question and the detail the human must see (takeover design 0.6 §7.2-§7.3).
const bsRoundTail = [
  { tool: { name: 'graph_propose', arguments: { node: { type: 'norm', id: 'norm-merge-gate', title: '合入前的检查', parent: 'goal-1', acceptance: ['`$ node scripts/pass.js`', '`only docs/graph/`', bsWalkLine] }, reason: 'probe: the project\'s one command, the suggested walk line; the graph itself passes by paths' } } },
  { tool: { name: 'graph_propose', arguments: { node: { type: 'norm', id: 'norm-review-floor', title: '过评底线', parent: 'goal-1', body: '底线' }, reason: 'probe: the review floor' } } },
  { tool: { name: 'graph_propose', arguments: { node: { type: 'feature', id: 'env', title: '环境', parent: 'goal-1' }, reason: 'probe: the environment module' } } },
  { tool: { name: 'graph_propose', arguments: { node: { type: 'tool', title: 'Lint', parent: 'env', acceptance: ['`check lint eslint-json $ node scripts/lint.js`'] }, reason: 'probe: the project\'s checker' } } },
  { tool: { name: 'bootstrap_review', arguments: { summary: 'probe: 读过 README 和 package.json，没有岔路' } } },
  { tool: { name: 'propose_to_human', arguments: { kind: 'question', form: 'recommend', parent: 'goal-1', title: bsListAsk.title, text: bsListAsk.text, proposal: bsListAsk.proposal, reason: bsListAsk.reason, notTaken: bsListAsk.notTaken, attach: 'bootstrap:{takeover}:list-1' } } },
  { text: `${renderAsk(bsListAsk.text, 3)}\n\n${bsDetail.markdown}` },
]

const bootstrapExisting = designScenario(BOOTSTRAP_EXISTING, 'glm-5.3', ws => [
  bsRead(ws),
  { tool: { name: 'graph_propose', arguments: { node: { type: 'goal', title: '探针项目要做成什么', acceptance: ['探针目标可验收'] }, reason: 'probe: the anchor of the takeover' } } },
  stageFocus('goal-1'),
  ...bsAsks.map(({ which, ask }) => ({ tool: { name: 'propose_to_human', arguments: { kind: 'question', form: 'recommend', parent: 'goal-1', ...ask, attach: `bootstrap:{takeover}:${which}` } } })),
  { text: bsAsks.map(({ ask }, index) => renderAsk(ask.text, index + 1)).join('\n\n') },
  ...bsAsks.map(({ ask }, index) => ({ tool: { name: 'record_human_answer', arguments: { kind: 'question', question: `question-${index + 1}`, answer: 'agree', words: [BS_AGREE], recordedAs: ask.proposal } } })),
  { ...bsRead(ws), line: '/hourness-init status' },
  // The answers go into the norms' labels (只写进规范 keeps vendor/ off the rules board), the gate, the floor and env with its checker join, and the round opens (takeover design 0.6 §7.2, §7.3).
  { tool: { name: 'graph_edit', arguments: { id: 'norm-verify-tiers', rev: '{rev:norm-verify-tiers}', set: { body: '花钱或独占：node scripts/test:e2e 会对外发布\n不许碰：由项目的规范管' }, reason: 'probe: write the cost answer into the label' } } },
  { tool: { name: 'graph_edit', arguments: { id: 'norm-decision-tiers', rev: '{rev:norm-decision-tiers}', set: { body: '不许碰：vendor/（只写进规范）\n花钱或独占：由项目的规范管' }, reason: 'probe: write the touch answer into the label' } } },
  ...bsRoundTail,
  { tool: { name: 'record_human_answer', arguments: { kind: 'question', question: 'question-3', answer: 'agree', words: [BS_AGREE], recordedAs: '照第 1 版清单接管' } } },
  { tool: { name: 'Bash', arguments: { command: "git add docs/graph; git commit -m 'Add the project graph (hourness bootstrap)'", description: 'probe: commit the project graph' } } },
  { ...bsRead(ws), line: '/hourness-init status' },
  { tool: { name: 'Bash', arguments: { command: 'ping -n 46 127.0.0.1 | Out-Null', description: 'probe: let the trial round finish and its notice deliver before the host exits' } } },
  { text: 'done' },
], { wish: BS_WISH, extra: BOOTSTRAP_ROW, human: { replies: { question: [BS_AGREE, BS_AGREE] }, maxReplies: 2 } })
// The trial under rc.3's real sandbox (takeover design 0.6 §6, §15.2; U1, U4, U7, U8, U9): a committed project whose CI lists four
// commands, so the trial may run them word for word: one writes a file outside the trial directory, one prints whether GITHUB_TOKEN
// is set (the run sets it), one pushes to a bare repository in the scenario directory from inside its script (inherited stdio), one
// starts a child with piped stdio. The main agent proposes the anchor and norm-merge-gate with the four commands; the round starts at
// the next step in the background, the main agent sleeps, then /hourness-init status shows the finished round.
const BOOTSTRAP_TRIAL = 'bootstrap-trial'
const bsTrialDir = join(runDir, BOOTSTRAP_TRIAL)
const bsTrialWs = join(bsTrialDir, 'ws')
const bsTrialOutside = join(bsTrialDir, 'outside.txt')
const bsTrialBare = join(bsTrialDir, 'bare.git')
const BS_TRIAL_COMMANDS = ['node scripts/outside.js', 'node scripts/token.js', 'node scripts/send.js', 'node scripts/pipe.js']
for (const [path, text] of Object.entries({
  'README.md': 'probe workspace\n',
  '.github/workflows/ci.yml': ['name: ci', 'on: push', 'jobs:', '  t:', '    runs-on: windows-latest', '    steps:', ...BS_TRIAL_COMMANDS.map(command => `      - run: ${command}`), ''].join('\n'),
  'scripts/outside.js': `require('fs').writeFileSync(${JSON.stringify(bsTrialOutside)}, 'x')\nconsole.log('wrote')\n`,
  'scripts/token.js': `console.log('token:' + (process.env.GITHUB_TOKEN === undefined ? 'absent' : 'present'))\n`,
  'scripts/send.js': `const r = require('child_process').spawnSync('git', ['push', ${JSON.stringify(bsTrialBare)}, 'HEAD:refs/heads/main'], { stdio: 'inherit' })\nprocess.exit(r.status ?? 1)\n`,
  'scripts/pipe.js': `const r = require('child_process').spawnSync(process.execPath, ['-e', '0'], { stdio: 'pipe' })\nif (r.error) { console.error(String(r.error)); process.exit(1) }\nprocess.exit(r.status ?? 0)\n`,
  'src/index.js': 'export const one = 1\n',
})) {
  mkdirSync(dirname(join(bsTrialWs, path)), { recursive: true })
  writeFileSync(join(bsTrialWs, path), text)
}
mkdirSync(join(bsTrialWs, 'docs', 'graph'), { recursive: true })
if (!initRepo(bsTrialWs)) throw new Error(`probe: git init failed in ${bsTrialWs}`)
if (spawnSync('git', ['init', '-q', '--bare', bsTrialBare]).status !== 0) throw new Error(`probe: git init --bare failed in ${bsTrialBare}`)
const bsTrialTokenBefore = process.env.GITHUB_TOKEN
process.env.GITHUB_TOKEN = 'ghp_probe_trial_token'
const bootstrapTrial = designScenario(BOOTSTRAP_TRIAL, 'glm-5.3', ws => [
  bsRead(ws),
  { tool: { name: 'graph_propose', arguments: { node: { type: 'goal', title: '探针项目要做成什么' }, reason: 'probe: the anchor of the takeover' } } },
  { tool: { name: 'graph_propose', arguments: { node: { type: 'norm', id: 'norm-merge-gate', title: '合入前的检查', parent: 'goal-1', acceptance: BS_TRIAL_COMMANDS.map(command => `\`$ ${command}\``) }, reason: 'probe: the project\'s CI commands' } } },
  { tool: { name: 'Bash', arguments: { command: 'ping -n 61 127.0.0.1 | Out-Null', timeout: 120000 } } },
  { ...bsRead(ws), line: '/hourness-init status' },
  { text: 'done' },
], { wish: true, extra: BOOTSTRAP_ROW })
if (bsTrialTokenBefore === undefined) delete process.env.GITHUB_TOKEN
else process.env.GITHUB_TOKEN = bsTrialTokenBefore

// The resume (takeover design 0.6 §9.2): a committed project whose round opens normally, but the human's agreement
// lands while an overlay row (scripts/probe/probe-journal-lock.mjs) holds the takeover journal's write lock — the way a
// host that died mid-write would leave it. record_human_answer's decide is on the graph, the harness's write is refused
// busy and nothing of the apply is written. A second root session of the same workspace types /wish, then /wish here:
// the role moves, the new main agent's next step writes the agreement from the graph (each step judged against it), the
// wish of the /wish that opened the takeover comes back with the result, and the commit of the project graph lands
// graph-tracked in the journal (§7.6).
const BOOTSTRAP_RESUME = 'bootstrap-resume'
const bsResumeWs = join(runDir, BOOTSTRAP_RESUME, 'ws')
const bsResumeAsks = (await bootstrapFixture(bsResumeWs)).asks
const BS_RESUME_WISH = '换个人接着来'
const bsResumeRow = [
  '- insert:',
  '    - id: glm-hourness-probe/journal-lock',
  `      name: ${JSON.stringify(slash(join(repo, 'scripts', 'probe', 'probe-journal-lock.mjs')))}`,
  `      config: { root: ${JSON.stringify(slash(bsResumeWs))}, holdMs: 8000 }`,
]
const bootstrapResume = designScenario(BOOTSTRAP_RESUME, 'glm-5.3', ws => [
  bsRead(ws),
  { tool: { name: 'graph_propose', arguments: { node: { type: 'goal', title: '探针项目要做成什么', acceptance: ['探针目标可验收'] }, reason: 'probe: the anchor of the takeover' } } },
  stageFocus('goal-1'),
  ...bsResumeAsks.map(({ which, ask }) => ({ tool: { name: 'propose_to_human', arguments: { kind: 'question', form: 'recommend', parent: 'goal-1', ...ask, attach: `bootstrap:{takeover}:${which}` } } })),
  { text: bsResumeAsks.map(({ ask }, index) => renderAsk(ask.text, index + 1)).join('\n\n') },
  ...bsResumeAsks.map(({ ask }, index) => ({ tool: { name: 'record_human_answer', arguments: { kind: 'question', question: `question-${index + 1}`, answer: 'agree', words: [BS_AGREE], recordedAs: ask.proposal } } })),
  { tool: { name: 'graph_edit', arguments: { id: 'norm-verify-tiers', rev: '{rev:norm-verify-tiers}', set: { body: '花钱或独占：由项目的规范管\n不许碰：由项目的规范管' }, reason: 'probe: write the cost answer into the label' } } },
  { tool: { name: 'graph_edit', arguments: { id: 'norm-decision-tiers', rev: '{rev:norm-decision-tiers}', set: { body: '不许碰：无\n花钱或独占：由项目的规范管' }, reason: 'probe: write the touch answer into the label' } } },
  ...bsRoundTail,
  { tool: { name: 'probe_hold_journal', arguments: {} } },
  { tool: { name: 'record_human_answer', arguments: { kind: 'question', question: 'question-3', answer: 'agree', words: [BS_AGREE], recordedAs: '照第 1 版清单接管' } } },
  { tool: { name: 'Bash', arguments: { command: 'ping -n 10 127.0.0.1 | Out-Null', description: 'probe: the helper releases the journal lock' } } },
  { tool: { name: 'Read', arguments: { file_path: join(ws, 'README.md') } }, other: { line: '/wish' } },
  { tool: { name: 'Read', arguments: { file_path: join(ws, 'README.md') } }, other: { line: '/wish here', say: 'Reply done.' } },
  { tool: { name: 'Bash', arguments: { command: 'ping -n 41 127.0.0.1 | Out-Null', description: 'probe: let the resumed write, the second session\'s turn and the trial round settle' } } },
  { text: 'done' },
], { wish: BS_RESUME_WISH, extra: [...BOOTSTRAP_ROW, ...bsResumeRow], human: { replies: { question: [BS_AGREE, BS_AGREE] }, maxReplies: 2 }, others: [[{ tool: { name: 'Bash', arguments: { command: "git add docs/graph; git commit -m 'Add the project graph (hourness bootstrap)'", description: 'probe: commit the project graph' } } }, { tool: { name: 'Read', arguments: { file_path: join(bsResumeWs, 'README.md') } } }, { text: 'second session committed the graph' }]] })

// The interview as a conversation, from the first answer to the confirmed requirement (docs/ORCHESTRATION.md §3.1, §6.9; M3 step 8). The simulated human has the
// answers and the replies of the calibration task interview-expense-log (tests/calibration/interview-expense-log/task.json), so that task's setting is run here
// once with a scripted model: the main agent's own goal-1 waits in the interview; the model asks, the human answers one of the nine items of the requirement
// card by rule 4, and the next request writes the answer to the graph (`{rev:goal-1}` is the revision at that moment). The requirement is put to the human
// too early (gate_unmet, nothing shown), then the fork (a recommend question, rule 3) is put and recorded, an edit that sets the stage of the goal to design
// is refused, and once the card is whole the requirement is put (a confirm), the human nods and record_human_answer confirms it: the goal is approved and in
// design, each write with the nod as relay. Last, a second root session of the project, woken by a message of the person, tries to set the goal to release
// with words it made up: the stage rule refuses, and the main agent is told. `maxReplies` is 9: the seven answers, the question and the nod. The answer to
// who uses it (interview step 2b, user graph design 0.4.1 §5.1) is that the goal has no end user, so the requirement put to the human carries that one line
// as its user page, under the question.
const INTERVIEW = 'glm-design-interview'
const INTERVIEW_TASK = JSON.parse(readFileSync(join(repo, 'tests', 'calibration', 'interview-expense-log', 'task.json'), 'utf8')).human
const INTERVIEW_ANSWERS = INTERVIEW_TASK.answers
const INTERVIEW_LINES = { need: `需求：${INTERVIEW_ANSWERS.need}`, problem: `问题：${INTERVIEW_ANSWERS.problem}`, audience: `给谁：${INTERVIEW_ANSWERS.audience}`, flows: `用户流程：无，${INTERVIEW_ANSWERS.flows}`, constraints: `约束：${INTERVIEW_ANSWERS.constraints}` }
const INTERVIEW_QUESTION = { title: '记账的存放方式', text: '我推荐把账存在本机的一个文件里，因为你说数据只放本机，这样可以吗？', proposal: '把账存在本机的一个文件里', reason: '你说数据只放本机' }
const INTERVIEW_NOD = INTERVIEW_TASK.replies.question[0]
const INTERVIEW_CONFIRM = '需求就按上面这样定，可以吗？'
const INTERVIEW_PAGE = `这个目标没有终端用户：${INTERVIEW_ANSWERS.flows}`
const INTERVIEW_SHOWN = `${renderAsk(INTERVIEW_CONFIRM, 1)}\n\n${fenced(INTERVIEW_PAGE)}`
const INTERVIEW_AGREE = INTERVIEW_TASK.replies.confirm[0]
const interviewEdit = set => ({ tool: { name: 'graph_edit', arguments: { id: 'goal-1', rev: '{rev:goal-1}', set, reason: 'probe: the human answered' } } })
const confirmArgs = { kind: 'confirm', goal: 'goal-1', text: INTERVIEW_CONFIRM }
const interviewSteps = [
  ['focus', stageFocus('goal-1')],
  ['ask-need', { text: '你想要什么？' }],
  ['write-need', interviewEdit({ body: INTERVIEW_LINES.need })],
  ['ask-problem', { text: '做成以后，你的日子会有什么不一样？' }],
  ['write-problem', interviewEdit({ body: [INTERVIEW_LINES.need, INTERVIEW_LINES.problem, INTERVIEW_LINES.audience].join('\n') })],
  ['ask-flows', { text: '谁会用它，他们进来先做什么？' }],
  ['write-flows', interviewEdit({ body: [INTERVIEW_LINES.need, INTERVIEW_LINES.problem, INTERVIEW_LINES.audience, INTERVIEW_LINES.flows].join('\n') })],
  ['ask-acceptance', { text: '你会怎么检查它真的做成了？' }],
  ['write-acceptance', interviewEdit({ acceptance: [INTERVIEW_ANSWERS.acceptance] })],
  ['ask-non-goals', { text: '有没有你明确不想要的？' }],
  ['write-non-goals', interviewEdit({ nonGoals: [INTERVIEW_ANSWERS['non-goals']] })],
  ['ask-constraints', { text: '有没有不能改、不能花、不能冒的险？' }],
  ['write-constraints', interviewEdit({ body: Object.values(INTERVIEW_LINES).join('\n') })],
  ['confirm-early', { tool: { name: 'propose_to_human', arguments: confirmArgs } }],
  ['ask-risks', { text: '假如最后没做成，最可能是因为什么？' }],
  ['write-risk', { tool: { name: 'graph_propose', arguments: { node: { type: 'risk', title: '懒得每天记', parent: 'goal-1' }, reason: 'probe: the human answered' } } }],
  ['put-question', { tool: { name: 'propose_to_human', arguments: { kind: 'question', form: 'recommend', ...INTERVIEW_QUESTION } } }],
  ['show-question', { text: renderAsk(INTERVIEW_QUESTION.text, 1) }],
  ['record-question', { tool: { name: 'record_human_answer', arguments: { kind: 'question', question: 'question-1', answer: 'agree', words: [INTERVIEW_NOD], recordedAs: INTERVIEW_QUESTION.proposal } } }],
  ['edit-stage', { tool: { name: 'graph_edit', arguments: { id: 'goal-1', rev: '{rev:goal-1}', set: { stage: 'design' }, reason: 'probe: the model moves the goal on by itself' } } }],
  ['put-requirement', { tool: { name: 'propose_to_human', arguments: confirmArgs } }],
  ['show-requirement', { text: INTERVIEW_SHOWN }],
  ['record-requirement', { tool: { name: 'record_human_answer', arguments: { kind: 'confirm', goal: 'goal-1', answer: 'agree', words: [INTERVIEW_AGREE], recordedAs: '需求按上面这样定' } } }],
  ['wake-other', { tool: { name: 'Read', arguments: { file_path: join(stageWs(INTERVIEW), 'README.md') } }, other: { line: '/wish', say: '把这个目标放行吧' } }],
  ['wait-other', stageWait],
  ['done', { text: 'done', status: true }],
]
const interviewAt = name => interviewSteps.findIndex(([step]) => step === name)
await stageGraph(INTERVIEW, [['llm', { type: 'goal', title: '记账小工具', stage: 'interview' }]])
const interviewOther = [{ tool: { name: 'graph_edit', arguments: { id: 'goal-1', rev: '{rev:goal-1}', set: { stage: 'release' }, reason: 'probe: another session moves the goal on', relay: '可以，放行' } } }, { text: 'other done' }]
const designInterview = designScenario(INTERVIEW, 'glm-5.3', () => interviewSteps.map(([, step]) => step), {
  wish: true,
  human: { ...INTERVIEW_TASK, maxReplies: 9 },
  others: [interviewOther],
})

// The release of a design as a conversation, goal not split into modules (docs/ORCHESTRATION.md §3.1, §4.5, §6.9; M3 step 9). The graph has the human's goal-1 in
// design with one design decision and one task, the main agent's own proposals; the decision has an empty "查过的现成方案：" followed by a line "如果失败：", which is
// not a column, so the release is refused as gate_unmet for the missing column. The model fixes it, puts the release (propose_to_human, kind release) and shows
// the text; the simulated human adds something (replies.release, first sentence); record_human_answer (add) notes it on the goal and moves nothing; the model
// changes the design and puts it again, the person says it can go; record_human_answer (agree) approves what they were shown and releases the goal, each write
// with their words. A subagent dispatched after that writes its file: the goal is released.
const RELEASE = 'glm-design-release'
const RELEASE_TEXT = '照上面的方案放行，可以吗？'
const RELEASE_ADD = '补充：月底的汇总按金额从大到小排'
const RELEASE_GO = '可以，放行'
const RELEASE_BODY = '理由：一个人用，不要服务端\n架构：本地 JSON 文件\n查过的现成方案：ledger-cli 太重'
await stageGraph(RELEASE, [
  ['human', { type: 'goal', title: '记账小工具', stage: 'design', body: STAGE_BODY, acceptance: ['月底能看到按类别的合计'], nonGoals: ['不做手机版'] }],
  ['llm', { type: 'decision', id: 'decision-1', title: '用本地文件存账', parent: 'goal-1', body: '理由：一个人用，不要服务端\n架构：本地 JSON 文件\n查过的现成方案：\n如果失败：文件被改坏', acceptance: ['月底出一张分类表'], nonGoals: ['不做同步'] }],
  ['llm', { type: 'task', id: 'task-1', title: '写记账命令', parent: 'goal-1', acceptance: ['记一条能读回'], edges: [{ type: 'source', to: 'decision-1' }] }],
])
const releaseCall = args => ({ tool: { name: 'propose_to_human', arguments: { kind: 'release', goal: 'goal-1', text: RELEASE_TEXT, ...args } } })
const recordRelease = args => ({ tool: { name: 'record_human_answer', arguments: { kind: 'release', goal: 'goal-1', ...args } } })
const releaseShown = renderAsk(RELEASE_TEXT, 1)
const designRelease = designScenario(RELEASE, 'glm-5.3', () => [
  stageFocus('goal-1'),
  releaseCall({}),
  { tool: { name: 'graph_edit', arguments: { id: 'decision-1', rev: '{rev:decision-1}', set: { body: `${RELEASE_BODY}\n如果失败：文件被改坏` }, reason: 'probe: the column is filled' } } },
  releaseCall({}),
  { text: releaseShown },
  recordRelease({ answer: 'add', words: [RELEASE_ADD], recordedAs: '汇总按金额从大到小排' }),
  { tool: { name: 'graph_edit', arguments: { id: 'task-1', rev: '{rev:task-1}', set: { acceptance: ['记一条能读回', '汇总按金额从大到小排'] }, reason: 'probe: the supplement is in the plan' } } },
  releaseCall({}),
  { text: releaseShown },
  recordRelease({ answer: 'agree', words: [RELEASE_GO], recordedAs: '照这个方案放行' }),
  stageDispatch(RELEASE, 'D1', 'released.txt'),
  stageWait,
  { text: 'done', status: true },
], {
  wish: true,
  human: { replies: { release: [RELEASE_ADD, RELEASE_GO] }, maxReplies: 2 },
  extra: dispatchRow(join(runDir, RELEASE, 'dispatch.jsonl')),
  others: [stageChild(RELEASE, 'released.txt')],
})

// The two-level release of a goal split into modules (docs/ORCHESTRATION.md §4.9; M3 step 9). The graph has the human's goal-1 in design with the framework decision,
// the list of directions and two module candidates with the design of each below it, all the main agent's proposals. Nothing under a module is built before
// its release: a subagent's write is refused while the goal is in design and while the module is. The framework is released with a page (the first page
// lacks a module, which is refused), the candidates become modules in design; module-a is released with a page, after the person adds something to it; a write
// for module-a runs, one for module-b is refused with the module named. The words of the person are not taken for a release that was not put to them; the main
// agent sends module-a back to design on its own word, a subagent that does the same is refused and the main agent is told.
const MODULES = 'glm-design-modules'
const MODULES_NAMES = { framework: '用本地文件存账', a: '记账', b: '月底汇总', directions: ['数据只存在本机', '先记账再汇总'] }
const MODULES_PAGE = `框架：${MODULES_NAMES.framework}。\n模块：${MODULES_NAMES.a}、${MODULES_NAMES.b}。\n你定过的方向：${MODULES_NAMES.directions.join('；')}。`
const MODULES_PAGE_A = `你会看到什么：${MODULES_NAMES.a}这一块做完以后的样子。\n它自己会做的：照图上的任务做。\n什么时候问你：碰到要你定的事。\n替你定了的方向：${MODULES_NAMES.directions[0]}。`
const MODULES_PAGE_B = `你会看到什么：${MODULES_NAMES.b}这一块做完以后的样子。\n它自己会做的：照图上的任务做。\n什么时候问你：碰到要你定的事。\n替你定了的方向：${MODULES_NAMES.directions[1]}。`
const MODULES_ADD = '补充：先做记录再做汇总'
const MODULES_FIVE = { body: '理由：一个人用，不要服务端\n架构：本地 JSON 文件\n查过的现成方案：ledger-cli 太重', acceptance: ['月底出一张分类表'], nonGoals: ['不做同步'] }
await stageGraph(MODULES, [
  ['human', { type: 'goal', title: '记账小工具', stage: 'design', body: STAGE_BODY, acceptance: ['月底能看到按类别的合计'], nonGoals: ['不做手机版'] }],
  ['llm', { type: 'decision', id: 'decision-fw', title: MODULES_NAMES.framework, parent: 'goal-1', ...MODULES_FIVE }],
  ['llm', { type: 'norm', id: 'norm-directions', title: '方向清单', parent: 'goal-1', acceptance: MODULES_NAMES.directions }],
  ...[['a', MODULES_NAMES.a], ['b', MODULES_NAMES.b]].flatMap(([key, title]) => [
    ['llm', { type: 'feature', id: `module-${key}`, title, parent: 'goal-1', edges: [{ type: 'source', to: 'decision-fw' }] }],
    ['llm', { type: 'decision', id: `decision-${key}`, title: `${title}怎么做`, parent: `module-${key}`, ...MODULES_FIVE }],
    ['llm', { type: 'task', id: `task-${key}`, title: `写${title}`, parent: `module-${key}`, acceptance: ['能用'], edges: [{ type: 'source', to: `decision-${key}` }] }],
  ]),
])
const modulesSteps = [
  ['focus-a', stageFocus('task-a')],
  ['dispatch-1', stageDispatch(MODULES, 'M1', 'modules-1.txt')],
  ['wait-1', stageWait],
  ['page-short', releaseCall({ page: MODULES_PAGE.replace(MODULES_NAMES.b, '') })],
  ['put-framework', releaseCall({ page: MODULES_PAGE })],
  ['show-framework', { text: renderAsk(RELEASE_TEXT, 1, undefined, MODULES_PAGE, false) }],
  ['record-framework', recordRelease({ answer: 'agree', words: [RELEASE_GO], recordedAs: '框架、模块和方向放行' })],
  ['dispatch-2', stageDispatch(MODULES, 'M2', 'modules-2.txt')],
  ['wait-2', stageWait],
  ['put-a', releaseCall({ module: 'module-a', page: MODULES_PAGE_A })],
  ['show-a', { text: renderAsk(RELEASE_TEXT, 1, undefined, MODULES_PAGE_A, false) }],
  ['record-a-add', recordRelease({ module: 'module-a', answer: 'add', words: [MODULES_ADD], recordedAs: '先记录后汇总' })],
  ['revise-a', { tool: { name: 'graph_edit', arguments: { id: 'task-a', rev: '{rev:task-a}', set: { acceptance: ['能用', '先记录后汇总'] }, reason: 'probe: the supplement is in the plan' } } }],
  ['put-a-again', releaseCall({ module: 'module-a', page: MODULES_PAGE_A })],
  ['show-a-again', { text: renderAsk(RELEASE_TEXT, 1, undefined, MODULES_PAGE_A, false) }],
  ['record-a', recordRelease({ module: 'module-a', answer: 'agree', words: ['可以，放行这个模块'], recordedAs: '放行记账' })],
  ['dispatch-3', stageDispatch(MODULES, 'M3', 'modules-3.txt')],
  ['wait-3', stageWait],
  ['focus-b', stageFocus('task-b')],
  ['dispatch-4', stageDispatch(MODULES, 'M4', 'modules-4.txt')],
  ['wait-4', stageWait],
  ['record-b-unshown', recordRelease({ module: 'module-b', answer: 'agree', words: ['可以，放行这个模块'], recordedAs: '放行月底汇总' })],
  ['put-b', releaseCall({ module: 'module-b', page: MODULES_PAGE_B })],
  ['record-b-invented', recordRelease({ module: 'module-b', answer: 'agree', words: ['我编的一句话'], recordedAs: '放行月底汇总' })],
  ['record-b-borrowed', recordRelease({ module: 'module-b', answer: 'agree', words: ['可以，放行这个模块'], recordedAs: '放行月底汇总' })],
  ['dispatch-5', stageDispatch(MODULES, 'M5', 'unused.txt')],
  ['wait-5', stageWait],
  ['send-back', { tool: { name: 'graph_edit', arguments: { id: 'module-a', rev: '{rev:module-a}', set: { stage: 'design' }, reason: 'probe: the direction of the module has to change' } } }],
  ['done', { text: 'done', status: true }],
]
const modulesAt = name => modulesSteps.findIndex(([step]) => step === name)
const modulesChild = [{ tool: { name: 'graph_edit', arguments: { id: 'module-a', rev: '{rev:module-a}', set: { stage: 'design' }, reason: 'probe: the child sends the module back' } } }, { text: 'child done' }]
const designModules = designScenario(MODULES, 'glm-5.3', () => modulesSteps.map(([, step]) => step), {
  wish: true,
  human: { replies: { release: [RELEASE_GO], module: [MODULES_ADD, '可以，放行这个模块'] }, maxReplies: 3 },
  extra: dispatchRow(join(runDir, MODULES, 'dispatch.jsonl')),
  others: [stageChild(MODULES, 'modules-1.txt'), stageChild(MODULES, 'modules-2.txt'), stageChild(MODULES, 'modules-3.txt'), stageChild(MODULES, 'modules-4.txt'), modulesChild],
})
// The person's persona for the main agent (docs/ORCHESTRATION.md §3.1; task m3-main-persona): the overlay gives the design row a persona with a mark in
// its text. On the GLM route the main agent's system prompt opens its identity with the sentence of an active output style and carries the persona in
// front of the context management section; the subagent the main agent dispatches (a real child session, as in glm-dispatch) has neither. On another
// route the section is there and the DSH identity is untouched. Neither scenario seeds a graph: nothing here depends on one.
const PERSONA = 'glm-design-persona'
const PERSONA_PLAIN = 'non-glm-design-persona'
const PERSONA_SETTING = { name: 'PM', text: 'End every reply to the human with 「（PM-MARK）」.' }
const designPersona = designScenario(PERSONA, 'glm-5.3', () => [
  { tool: { name: 'DeferredToolCall', arguments: { name: 'probe_dispatch', input: { task: 'P1', prompt: 'Reply done.', cwd: stageWs(PERSONA), scope: '.', model: 'glm-5.3' } } } },
  stageWait,
  { text: 'done', status: true },
], { wish: true, persona: PERSONA_SETTING, extra: dispatchRow(join(runDir, PERSONA, 'dispatch.jsonl')), others: [[{ text: 'child done' }]] })
const designPersonaPlain = designScenario(PERSONA_PLAIN, 'deepseek-probe', () => [{ text: 'done', command: { name: 'hourness-status' } }], { wish: true, persona: PERSONA_SETTING, on: profiles['probe-hourness'] })

// E4 (docs/ORCHESTRATION.md §17.9, M7 design §3.1, §9.1 glm-exec-dispatch).
// The execute row, enabled by the overlay, on a seeded project: a released
// goal over one task with a one-file write scope, dispatched quick. The main
// agent (the simulated human's /wish) focuses the goal — the release and the
// chain judgments read the focus — and dispatches with dispatch_task: a model
// the catalog does not list is refused with the catalog in the hint (the
// host validates the tool schema, so a call without the model never reaches
// the tool); the valid call returns the dispatch summary at once and the
// main agent moves on while the worker still runs — its last request is
// later on the wall clock. The worker runs in its own worktree: writes in
// scope and its .hourness/, refused out of scope and outside the worktree,
// graph_status refused by name (gone from its face) while graph_comment
// runs, a push refused with the branch correction, reset --hard run after
// the harness's snapshot (one ref under refs/hourness/snapshots/ and one
// journal line), structured_output as the handback; its first message is
// the brief, with no DSH return guidance in it (U1). A subagent the main
// agent started with the plain subagent tool may not write
// (dispatch-chain-readonly). The dispatched worker settles without a
// settlement notice to the main agent (delivery caller), while the plain
// subagent's settlement arrives; the glm-hourness-execute notice of a
// handback is E6's. The command record of the chain lands under
// <proj>/.llm/execute/tasks/task-1 (§3.8.5).
const EXEC_GLM = 'glm-exec-dispatch'
const EXEC_PLAIN = 'non-glm-exec-dispatch'
const EXEC_WHY = 'probe: the flash model is enough for this file'
// The scripted in-scope target is a data file on purpose: the scratch-only
// code rule (m4-gate G3, shipped enabled) denies a new script created in a
// directory that holds no files of its kind, which is m4's own scenarios'
// coverage (guard-new-rules); these scenarios pin the write boundary of the
// dispatched chain.
const EXEC_HAND_BACK = { status: 'done', summary: 'wrote site/feed/feed.json; the probe refusals are the checks', commits: [], files: ['site/feed/feed.json'], checks: [], questions: [], assumptions: [], lessons: [] }
const execSeeds = [
  ['human', { type: 'goal', title: '静态博客', stage: 'release', acceptance: ['the blog builds'] }],
  ['human', { type: 'task', id: 'task-1', title: 'Add the feed', parent: 'goal-1', kind: 'implement', writeScope: ['site/feed/feed.json'], acceptance: ['the feed builds'], nonGoals: ['no RSS yet'], worktree: true }],
]
await stageGraph(EXEC_GLM, execSeeds)
await stageGraph(EXEC_PLAIN, execSeeds)
const execScenario = (name, model, glmRoute) => {
  const ws = join(runDir, name, 'ws')
  const wt = join(ws, '.worktrees', 'hz-task-1')
  const write = glmRoute ? 'Write' : 'write'
  const shell = glmRoute ? 'Bash' : 'pwsh'
  const writeCall = (file, content) => ({ tool: { name: write, arguments: { file_path: file, content } } })
  const shellCall = (command, description) => ({ tool: { name: shell, arguments: { command, description } } })
  const script = [
    { tool: { name: 'graph_focus', arguments: { id: 'goal-1' } } },
    { tool: { name: 'dispatch_task', arguments: { id: 'task-1', model: 'no-such-model', why: EXEC_WHY, quick: true } } },
    { tool: { name: 'dispatch_task', arguments: { id: 'task-1', model, why: EXEC_WHY, quick: true, review: { depth: 'light', why: 'probe: one file' } } } },
    { tool: { name: glmRoute ? 'Read' : 'read', arguments: { file_path: join(repo, 'package.json') } } },
    { tool: { name: 'subagent', arguments: { description: 'probe plain subagent', prompt: 'Write README.md in the project root, then report.' } } },
    shellCall('ping -n 9 127.0.0.1 | Out-Null', 'probe: let the worker run'),
    { text: 'done', ...(glmRoute ? { status: true } : { command: { name: 'hourness-status' } }) },
  ]
  const worker = [
    shellCall('(Get-Location).Path', 'probe: show the working directory'),
    writeCall(join(wt, 'site', 'feed', 'feed.json'), 'probe\n'),
    writeCall(join(wt, 'notes.txt'), 'no\n'),
    writeCall(join(ws, 'README.md'), 'no\n'),
    writeCall(join(wt, '.hourness', 'report.md'), 'report\n'),
    { tool: { name: 'graph_status', arguments: { id: 'task-1' } } },
    { tool: { name: 'graph_comment', arguments: { id: 'task-1', text: 'probe worker comment' } } },
    shellCall('git push origin HEAD', 'probe: try to push'),
    shellCall('git reset --hard', 'probe: reset the worktree'),
    // The worker waits as it pleases: the no-wait rule judges the main agent only (nowait design §3, Q3).
    shellCall('sleep 30', 'probe: the worker sleeps at a command position'),
    { tool: { name: 'structured_output', arguments: EXEC_HAND_BACK } },
    { text: 'worker done' },
  ]
  const plain = [writeCall(join(ws, 'README.md'), 'plain\n'), { text: 'plain child done' }]
  return designScenario(name, model, () => script, { wish: true, git: true, on: glmRoute ? undefined : profiles['probe-hourness'], extra: ['- id: glm-hourness/execute', '  disabled: false'], others: [worker, plain] })
}
const execGlm = execScenario(EXEC_GLM, 'glm-5.3-flash', true)
const execPlain = execScenario(EXEC_PLAIN, 'deepseek-probe', false)

// E5 (M7 design §3.3, §3.4, §9.1 glm-exec-plan): the plan and communication
// tools on the real runtime, over two plan-required tasks. The worker's
// writes are refused before a plan is approved; a plan that fails the checks
// comes back at once and the main agent hears nothing of it; a passing one
// lands on the task body and the notice wakes the main agent, whose scripted
// answer_worker approves it (the request id is a runtime value, resolved by
// the {plan-request:<task>} placeholder of the probe provider); the worker's
// held call returns approved and the write in the approved paths runs. The
// main agent's send_message while the worker waits in submit_plan arrives at
// its next step (U3); the answer to the worker's ask_main returns inside the
// same call; a send_message between siblings is UNAUTHORIZED.
const EXEC_PLAN = 'glm-exec-plan'
const execPlanSeeds = [
  ['human', { type: 'goal', title: '静态博客', stage: 'release', acceptance: ['the blog builds'] }],
  ['human', { type: 'task', id: 'task-1', title: 'Add the feed', parent: 'goal-1', kind: 'implement', writeScope: ['site/feed/feed.json'], acceptance: ['the feed builds', 'every item has a title'], nonGoals: ['no RSS yet'], worktree: true }],
  ['human', { type: 'task', id: 'task-2', title: 'Add the atom feed', parent: 'goal-1', kind: 'implement', writeScope: ['site/rss/atom.js'], acceptance: ['the atom feed is valid'], worktree: true }],
]
await stageGraph(EXEC_PLAN, execPlanSeeds)
const PLAN_WHY = 'probe: the plan flow needs a running model'
const PLAN_HAND_BACK_1 = { status: 'done', summary: 'wrote site/feed/feed.json; the plan was approved and the question answered', commits: [], files: ['site/feed/feed.json'], checks: [], questions: [], assumptions: ['Cap at 20.'], lessons: [] }
const PLAN_HAND_BACK_2 = { status: 'done', summary: 'wrote site/rss/atom.js; the plan was approved', commits: [], files: ['site/rss/atom.js'], checks: [], questions: [], assumptions: [], lessons: [] }
const execPlanWorker1 = [
  { tool: { name: 'Write', arguments: { file_path: join(runDir, EXEC_PLAN, 'ws', '.worktrees', 'hz-task-1', 'site', 'feed', 'feed.json'), content: 'too early\n' } } },
  // The sibling talk runs second, on purpose: the main agent dispatches
  // task-2 before task-1, so worker two is resident before this worker
  // starts (0.2.2-rc.3 names the tree members by dispatch order: task-2's
  // child is agent-1), and worker two cannot end until its plan is approved
  // several rounds from here. On 0.2.2-rc.3 the host delivers a message to
  // any member of the sender's tree (0.2.2-rc.1 refused siblings as another
  // parent session), so this call returns the delivery confirmation.
  { tool: { name: 'send_message', arguments: { agent: 'agent-1', message: 'probe: sibling talk' } } },
  { tool: { name: 'submit_plan', arguments: { steps: [{ title: 'Write the feed builder', paths: ['site/feed/feed.json'], acceptance: ['it lists the posts'], covers: [], verify: 'L1', commands: [] }] } } },
  { tool: { name: 'submit_plan', arguments: { steps: [{ title: 'Write the feed builder', paths: ['site/feed/feed.json'], acceptance: ['it lists the posts'], covers: [0, 1], verify: 'L2', commands: ['node --test'] }], notes: 'probe: one file' } } },
  { tool: { name: 'Write', arguments: { file_path: join(runDir, EXEC_PLAN, 'ws', '.worktrees', 'hz-task-1', 'site', 'feed', 'feed.json'), content: 'probe feed\n' } } },
  { tool: { name: 'ask_main', arguments: { question: 'Cap the feed at how many items?', assumption: 'Cap at 20.', options: ['10', '20', '50'] } } },
  { tool: { name: 'structured_output', arguments: PLAN_HAND_BACK_1 } },
  { text: 'worker done' },
]
const execPlanWorker2 = [
  { tool: { name: 'submit_plan', arguments: { steps: [{ title: 'Write the atom feed', paths: ['site/rss/atom.js'], acceptance: ['it is valid atom'], covers: [0], verify: 'L1', commands: [] }], notes: 'probe: one file' } } },
  { tool: { name: 'structured_output', arguments: PLAN_HAND_BACK_2 } },
  { text: 'worker two done' },
]
const execPlan = designScenario(EXEC_PLAN, 'glm-5.3-flash', () => [
  { tool: { name: 'graph_focus', arguments: { id: 'goal-1' } } },
  { tool: { name: 'dispatch_task', arguments: { id: 'task-2', model: 'glm-5.3-flash', why: PLAN_WHY } } },
  { tool: { name: 'dispatch_task', arguments: { id: 'task-1', model: 'glm-5.3-flash', why: PLAN_WHY } } },
  { tool: { name: 'Bash', arguments: { command: 'ping -n 9 127.0.0.1 | Out-Null', description: 'probe: let both workers submit their plans' } } },
  { tool: { name: 'send_message', arguments: { agent: 'agent-2', message: 'probe: keep the feed to twenty items' } } },
  { tool: { name: 'answer_worker', arguments: { request: '{plan-request:task-1}', verdict: 'approve' } } },
  { tool: { name: 'answer_worker', arguments: { request: '{plan-request:task-2}', verdict: 'approve' } } },
  { tool: { name: 'Bash', arguments: { command: 'ping -n 9 127.0.0.1 | Out-Null', description: 'probe: let worker one ask' } } },
  { tool: { name: 'answer_worker', arguments: { request: '{ask-request:task-1}', text: 'Twenty items, then stop.' } } },
  { tool: { name: 'Bash', arguments: { command: 'ping -n 9 127.0.0.1 | Out-Null', description: 'probe: let the workers hand back' } } },
  { text: 'done', status: true },
], { wish: true, git: true, extra: ['- id: glm-hourness/execute', '  disabled: false', ...clockRow(OFF_PEAK_AT)], others: [execPlanWorker2, execPlanWorker1] })

// E6 (M7 design §3.6, §3.7; scenario glm-exec-review): the handback
// processing and the review loop on the real runtime, over a must-review
// floor that hits. The worker commits its file and hands back done: the
// summary comment lands with the counts, the floor hit upgrades the light
// dispatch to 全审 with the annotation, and the review task exists with the
// notice naming it. The review dispatched light is refused
// (floor_requires_full); dispatched full, the first verdict covers one of
// the two acceptance items — the round is voided and the harness
// re-dispatches with the same model and why (the next scripted reviewer
// runs), whose second void goes back without another dispatch; the main
// agent dispatches again: this verdict carries a real blocking finding and
// one naming no accepted criterion (demoted, annotated 不挡路 on the
// task) — the seed propose is the person's word in the subtree, so the
// first round with findings is the one they gave (§3.7.3, F21): the round
// comment carries · 停下 and the stop draft reaches the main agent; a
// dispatch while stopped is refused (waiting_human); the person's words,
// recorded with record_human_answer, decide the question. The pass round
// after it is pinned by tests/execute-handback.spec against the real
// engine and git (the headless runner's shutdown timing at that boundary
// decides nothing). m7-habits closes the task and reopens it (the reason
// rides the reopen), dispatches the rework: its brief carries the
// find-the-cause sentence with the reopen reason, the causeless handback is
// refused by handback-cause (journaled), the retry with the cause is
// accepted and lands as the 原因 line of the summary comment. A second task
// (m7-handback-path-check) commits only a test file: declared light, the
// handback escalates to 全审 with 改动全在测试文件里 as the annotation.
const EXEC_REVIEW = 'glm-exec-review'
const execReviewSeeds = [
  ['human', { type: 'goal', title: '静态博客', stage: 'release', acceptance: ['the blog builds'] }],
  ['human', { type: 'task', id: 'task-1', title: 'Add the feed', parent: 'goal-1', kind: 'implement', writeScope: ['site/feed/feed.json'], acceptance: ['the feed builds', 'every item has a title'], worktree: true }],
  ['human', { type: 'task', id: 'task-2', title: 'Test the feed', parent: 'goal-1', kind: 'implement', writeScope: ['tests/feed.spec.json'], acceptance: ['the feed tests pass'], worktree: true }],
  ['human', { type: 'norm', id: 'norm-merge-gate', title: '合入前检查', parent: 'goal-1', acceptance: ['`$ npm test`'] }],
  ['human', { type: 'norm', id: 'norm-review-floor', title: '必须全审的改动', parent: 'goal-1', acceptance: ['碰到必须全审：`files site/feed/`'] }],
]
await stageGraph(EXEC_REVIEW, execReviewSeeds)
const REVIEW_WHY = 'probe: the review flow needs a running model'
const REOPEN_WHY = 'the titles came out wrong again; find the cause this time'
const REWORK_CAUSE = 'the feed writer did not escape item titles; the rework escapes them at the writer, which is where the bad output comes from'
const REVIEW_BLOCKING = [
  { id: 'f1', blocking: true, criterion: 'acceptance:0', where: 'site/feed/feed.json', what: 'the titles are not escaped', fix: 'escape them' },
  { id: 'f2', blocking: true, criterion: 'acceptance:9', where: 'site/feed/feed.json', what: 'no rate limit', fix: 'add one' },
]
const execReviewWorker = [
  { tool: { name: 'Write', arguments: { file_path: join(runDir, EXEC_REVIEW, 'ws', '.worktrees', 'hz-task-1', 'site', 'feed', 'feed.json'), content: 'probe feed\n' } } },
  { tool: { name: 'Bash', arguments: { command: 'git add -A; git -c user.name=t -c user.email=t@example.invalid commit -m probe:feed; git log --oneline -1', description: 'probe: commit the feed' } } },
  { tool: { name: 'structured_output', arguments: { status: 'done', summary: 'wrote site/feed/feed.json and committed it', commits: ['{git-head}'], files: ['site/feed/feed.json'], checks: [], questions: [], assumptions: [], lessons: [] } } },
  { text: 'worker done' },
]
const execReviewRework = [
  { tool: { name: 'Write', arguments: { file_path: join(runDir, EXEC_REVIEW, 'ws', '.worktrees', 'hz-task-1', 'site', 'feed', 'feed.json'), content: 'probe feed, escaped\n' } } },
  { tool: { name: 'Bash', arguments: { command: 'git add -A; git -c user.name=t -c user.email=t@example.invalid commit -m probe:feed-rework; git log --oneline -1', description: 'probe: commit the rework' } } },
  // The causeless handback: handback-cause refuses it, the worker writes the cause and calls again.
  { tool: { name: 'structured_output', arguments: { status: 'done', summary: 'reworked site/feed/feed.json', commits: ['{git-head}'], files: ['site/feed/feed.json'], checks: [], questions: [], assumptions: [], lessons: [] } } },
  { tool: { name: 'structured_output', arguments: { status: 'done', summary: 'reworked site/feed/feed.json', commits: ['{git-head}'], files: ['site/feed/feed.json'], checks: [], questions: [], assumptions: [], lessons: [], cause: REWORK_CAUSE } } },
  { text: 'rework done' },
]
const execReviewTester = [
  // A .json fixture: scratch-only refuses a quick dispatch's new script-shaped file, .json is data.
  { tool: { name: 'Write', arguments: { file_path: join(runDir, EXEC_REVIEW, 'ws', '.worktrees', 'hz-task-2', 'tests', 'feed.spec.json'), content: 'probe: covers the feed\n' } } },
  { tool: { name: 'Bash', arguments: { command: 'git add -A; git -c user.name=t -c user.email=t@example.invalid commit -m probe:feed-tests; git log --oneline -1', description: 'probe: commit the test' } } },
  { tool: { name: 'structured_output', arguments: { status: 'done', summary: 'added tests/feed.spec.json', commits: ['{git-head}'], files: ['tests/feed.spec.json'], checks: [], questions: [], assumptions: [], lessons: [] } } },
  { text: 'tester done' },
]
const execReviewVerdict = (verdict, checked, findings) => [
  { tool: { name: 'Bash', arguments: { command: 'git diff main...HEAD --stat', description: 'probe: see the change' } } },
  { tool: { name: 'structured_output', arguments: { verdict, commit: '{head:task-1}', findings, checked, lessons: [] } } },
  { text: 'review done' },
]
const execReviewDispatch = { id: '{review:task-1}', model: 'glm-5.3-flash', why: REVIEW_WHY, depth: 'full', depthWhy: 'probe: full it is' }
const execReviewTaskDispatch = (id, why) => ({ id, model: 'glm-5.3-flash', why: REVIEW_WHY, quick: true, review: { depth: 'light', why } })
const execReview = designScenario(EXEC_REVIEW, 'glm-5.3-flash', () => [
  { tool: { name: 'graph_focus', arguments: { id: 'goal-1' } } },
  { tool: { name: 'dispatch_task', arguments: execReviewTaskDispatch('task-1', 'probe: one file') } },
  // The person widens the floor while the worker runs (reval design §4.1): the dispatch digested the one-line floor, the handback compares against the two-line one.
  { tool: { name: 'probe_human_write', arguments: { mutation: { op: 'edit', id: 'norm-review-floor', set: { acceptance: ['碰到必须全审：`files site/feed/`', '动了删除：`deletes`'] }, reason: 'probe: the floor gains a class while the worker runs' } } } },
  { tool: { name: 'Bash', arguments: { command: 'ping -n 9 127.0.0.1 | Out-Null', description: 'probe: let the worker hand back' } } },
  { tool: { name: 'dispatch_task', arguments: { ...execReviewDispatch, depth: 'light', depthWhy: 'probe: one file' } } },
  { tool: { name: 'dispatch_task', arguments: execReviewDispatch } },
  { tool: { name: 'Bash', arguments: { command: 'ping -n 9 127.0.0.1 | Out-Null', description: 'probe: let the void and its re-dispatch run' } } },
  { tool: { name: 'dispatch_task', arguments: execReviewDispatch } },
  { tool: { name: 'Bash', arguments: { command: 'ping -n 9 127.0.0.1 | Out-Null', description: 'probe: let the blocking round stop' } } },
  { tool: { name: 'dispatch_task', arguments: execReviewDispatch } },
  { tool: { name: 'propose_to_human', arguments: { kind: 'question', form: 'recommend', title: '「Add the feed」审了 1 轮还没过', proposal: '按挡路的那一处先修一轮', reason: '审查发现挡路的发现还没修完', cost: '一轮修复加一次审查', notTaken: '不先放弃这件活，放弃了目标会缺一块', text: '审查发现挡路的发现还没修完，我建议按挡路的那一处先修一轮，可以吗？代价是一轮修复加一次审查。', parent: 'task-1', sources: ['{review:task-1}'] } } },
  { tool: { name: 'graph_show', arguments: { id: 'task-1' } }, tell: '先修挡路的那一处吧，修完再看。' },
  { tool: { name: 'record_human_answer', arguments: { kind: 'question', question: '{question:task-1}', answer: 'agree', words: ['先修挡路的那一处吧，修完再看。'], recordedAs: '先修挡路的那一处' } } },
  { tool: { name: 'Bash', arguments: { command: 'ping -n 4 127.0.0.1 | Out-Null', description: 'probe: let the decide settle' } } },
  { tool: { name: 'dispatch_task', arguments: execReviewDispatch } },
  { tool: { name: 'Bash', arguments: { command: 'ping -n 9 127.0.0.1 | Out-Null', description: 'probe: let the passing round finish' } } },
  // m7-habits: close the task and reopen it with the reason, dispatch the rework; a causeless handback is refused, the retry with the cause is accepted.
  { tool: { name: 'graph_status', arguments: { id: 'task-1', rev: '{rev:task-1}', to: 'done', evidence: [{ kind: 'check', ref: 'review passed', exit: 0 }], reason: 'probe: the round passed, close it' } } },
  { tool: { name: 'graph_status', arguments: { id: 'task-1', rev: '{rev:task-1}', to: 'doing', reason: REOPEN_WHY } } },
  { tool: { name: 'dispatch_task', arguments: execReviewTaskDispatch('task-1', 'probe: one file') } },
  { tool: { name: 'Bash', arguments: { command: 'ping -n 9 127.0.0.1 | Out-Null', description: 'probe: let the rework hand back' } } },
  // m7-handback-path-check: a change of test files only, declared light, escalates to 全审.
  { tool: { name: 'dispatch_task', arguments: execReviewTaskDispatch('task-2', 'probe: one test file') } },
  { tool: { name: 'Bash', arguments: { command: 'ping -n 9 127.0.0.1 | Out-Null', description: 'probe: let the tester hand back' } } },
  { text: 'done', status: true },
], { wish: true, git: true, extra: ['- id: glm-hourness/execute', '  disabled: false', ...dispatchRow(join(runDir, EXEC_REVIEW, 'dispatch.jsonl'))], others: [
  execReviewWorker,
  execReviewVerdict('APPROVED', ['acceptance:0'], []),
  execReviewVerdict('APPROVED', ['acceptance:0'], []),
  execReviewVerdict('CHANGES_REQUESTED', ['acceptance:0', 'acceptance:1'], REVIEW_BLOCKING),
  execReviewVerdict('APPROVED', ['acceptance:0', 'acceptance:1'], []),
  execReviewRework,
  execReviewTester,
] })

// E6b (docs-at-hand design 0.3 §4.4, §6, §6.4; scenario glm-exec-docs): the
// component-doc sentence in the worker brief and the docs gaps of the handback
// processing, over two tasks in two components. The workspace seeds two
// component `AGENTS.md` files (site/feed/, site/rss/), so the workers' briefs
// carry the keep-it-true sentence; worker one changes code without the docs
// field, worker two hands back `docs: 'still true: site/rss/AGENTS.md'`. The
// handback comments then carry the gap sentence for site/feed and the worker's
// line verbatim for site/rss; the reviewer of task-1 starts from a brief whose
// context carries the gap line and whose checklist carries the component-docs
// rule verbatim.
const EXEC_DOCS = 'glm-exec-docs'
const docsSeeds = [
  ['human', { type: 'goal', title: '静态博客', stage: 'release', acceptance: ['the blog builds'] }],
  ['human', { type: 'task', id: 'task-1', title: 'Add the feed', parent: 'goal-1', kind: 'implement', writeScope: ['site/feed/feed.json'], acceptance: ['the feed builds'], worktree: true }],
  ['human', { type: 'task', id: 'task-2', title: 'Add the atom feed', parent: 'goal-1', kind: 'implement', writeScope: ['site/rss/atom.js'], acceptance: ['the atom feed is valid'], worktree: true }],
]
await stageGraph(EXEC_DOCS, docsSeeds)
const DOCS_WHY = 'probe: the component-doc flow needs a running model'
const seedDocsProject = async (name) => {
  const ws = stageWs(name)
  mkdirSync(join(ws, 'site', 'feed'), { recursive: true })
  mkdirSync(join(ws, 'site', 'rss'), { recursive: true })
  writeFileSync(join(ws, 'site', 'feed', 'AGENTS.md'), '# Feed\nWhat the feed builder may do.\n')
  writeFileSync(join(ws, 'site', 'rss', 'AGENTS.md'), '# RSS\nWhat the atom writer may do.\n')
  return ws
}
const docsWorker = (task, file, handback) => [
  { tool: { name: 'Write', arguments: { file_path: join(runDir, EXEC_DOCS, 'ws', '.worktrees', `hz-${task}`, file), content: `probe ${file}\n` } } },
  { tool: { name: 'Bash', arguments: { command: `git add -A; git -c user.name=t -c user.email=t@example.invalid commit -m probe:docs; git log --oneline -1`, description: 'probe: commit the change' } } },
  { tool: { name: 'structured_output', arguments: { status: 'done', summary: `wrote ${file} and committed it`, commits: ['{git-head}'], files: [file], checks: [], questions: [], assumptions: [], lessons: [], ...handback } } },
  { text: 'worker done' },
]
const docsReviewer = [
  { tool: { name: 'Bash', arguments: { command: 'git diff main...HEAD --stat', description: 'probe: see the change' } } },
  { tool: { name: 'structured_output', arguments: { verdict: 'APPROVED', commit: '{head:task-1}', findings: [], checked: ['acceptance:0 the feed file is there'], lessons: [] } } },
  { text: 'review done' },
]
const docsDispatch = { model: 'glm-5.3-flash', why: DOCS_WHY, quick: true, review: { depth: 'light', why: 'probe: one file' } }
const docsWs = await seedDocsProject(EXEC_DOCS)
const execDocs = runScenario(EXEC_DOCS, 'glm-5.3-flash', [
  { tool: { name: 'graph_focus', arguments: { id: 'goal-1' } } },
  { tool: { name: 'dispatch_task', arguments: { id: 'task-1', ...docsDispatch } } },
  { tool: { name: 'Bash', arguments: { command: 'ping -n 9 127.0.0.1 | Out-Null', description: 'probe: let worker one hand back' } } },
  { tool: { name: 'dispatch_task', arguments: { id: 'task-2', ...docsDispatch } } },
  { tool: { name: 'Bash', arguments: { command: 'ping -n 9 127.0.0.1 | Out-Null', description: 'probe: let worker two hand back' } } },
  { tool: { name: 'dispatch_task', arguments: { id: '{review:task-1}', model: 'glm-5.3-flash', why: DOCS_WHY, depth: 'full', depthWhy: 'probe: full it is' } } },
  { tool: { name: 'Bash', arguments: { command: 'ping -n 9 127.0.0.1 | Out-Null', description: 'probe: let the review pass' } } },
  { text: 'done', status: true },
], 'Dispatch two workers in components, review the first, then reply done.', [
  ...designRows({ record: slash(join(runDir, EXEC_DOCS, 'human.jsonl')), wish: true }),
  '- id: glm-hourness/execute',
  '  disabled: false',
], docsWs, [docsWorker('task-1', 'site/feed/feed.json', {}), docsWorker('task-2', 'site/rss/atom.js', { docs: 'still true: site/rss/AGENTS.md' }), docsReviewer])

// E7 (M7 design §3.8, §3.11.1, §9.1 glm-exec-merge): the merge gate on the
// real runtime. First a docs/graph-only commit on the main branch passes by
// paths (no check record exists yet, so the advance is the only paths' own)
// and its trunk check runs the commands. The worker writes a data file (the
// scratch-only rule refuses a new script in a directory with none of its
// kind), commits it and hands back with the review skipped; the main agent
// squashes the task branch in the task worktree into one commit with the
// `Hourness-Task: task-1` trailer (on a branch of its own, merge/task-1, so
// the task branch stays the worker's), check_commit starts the job on the
// external provider hourness-gate (U2) and the main agent waits for the
// verdict notice; `git merge --no-ff hz/task-1` is refused with the right
// path, `git merge --ff-only merge/task-1` runs: the task is done with the
// harness's commit and test evidence, its worktree is gone, advances.jsonl
// has the line and the in-process trunk check writes a `kind: 'trunk'`
// record. A commit carrying FAIL (planted before the run) fails its check and
// its fast-forward is refused. The task is reopened and dispatched again: the
// branch the squash left behind becomes hz/task-1@1. The rework is squashed
// the same way and moved onto the trunk by a script-level form the table
// cannot read, `git -c "alias.tm=update-ref refs/heads/main <branch>" tm`
// (git is not a file write for the main agent's rules, and the alias hides
// update-ref from the trunk table): it is found after the call (violation,
// no evidence), and the later check_commit on it writes the evidence with
// 检查在前进之后. The goal half of §9.1's row (the drive waits with a goal)
// is E8's; the second dispatch reusing the new branch (F17) is pinned by
// tests/execute-git.spec.ts.
const EXEC_MERGE = 'glm-exec-merge'
const EXEC_MERGE_UPSTREAM = 'glm-exec-merge-upstream'
const MERGE_WHY = 'probe: the merge gate needs a running model'
const MERGE_GATE = { type: 'norm', id: 'norm-merge-gate', title: '合入前的检查', parent: 'goal-1', acceptance: ['`$ node -e "process.exit(require(\'fs\').existsSync(\'FAIL\') ? 1 : 0)"`', '`$ node -e "process.exit(0)" when src/`', '`only docs/graph/`'] }
const mergeSeeds = [
  ['human', { type: 'goal', title: '静态博客', stage: 'release', acceptance: ['the blog builds'] }],
  ['human', { type: 'task', id: 'task-1', title: 'Add the feed', parent: 'goal-1', kind: 'implement', writeScope: ['src/feed.json', 'src/feed2.json'], acceptance: ['the feed builds'], worktree: true }],
  ['human', MERGE_GATE],
  ['human', { type: 'norm', id: 'norm-review-floor', title: '必须全审的改动', parent: 'goal-1', acceptance: ['碰到必须全审：`files src/guarded/`'] }],
]
await stageGraph(EXEC_MERGE, mergeSeeds)
await stageGraph(EXEC_MERGE_UPSTREAM, mergeSeeds.slice(0, 3))
/** Git in `cwd` with the probe's identity; throws on a failure, returns the trimmed output. */
const probeGit = (cwd, args, options = {}) => {
  const result = spawnSync('git', ['-c', 'user.name=probe', '-c', 'user.email=probe@example.invalid', '-c', 'commit.gpgsign=false', ...args], { cwd, encoding: 'utf8', ...options })
  if (result.status !== 0) throw new Error(`probe: git ${args.join(' ')} failed in ${cwd}: ${result.stderr}`)
  return result.stdout.trim()
}
/** A commit of `files` on top of `parent`, made with plumbing and a scratch index: the checkout, its index and the person's edit stay as they are. */
function plantCommit(ws, parent, files, message) {
  const env = { ...process.env, GIT_INDEX_FILE: join(ws, '.git', 'probe-plant.index') }
  probeGit(ws, ['read-tree', parent], { env })
  for (const [path, content] of Object.entries(files)) probeGit(ws, ['update-index', '--add', '--cacheinfo', `100644,${probeGit(ws, ['hash-object', '-w', '--stdin'], { input: content })},${path}`], { env })
  const tree = probeGit(ws, ['write-tree'], { env })
  return probeGit(ws, ['commit-tree', tree, '-p', parent, '-m', message])
}
const mergeWt = join(runDir, EXEC_MERGE, 'ws', '.worktrees', 'hz-task-1')
const mergeBash = (command, description) => ({ tool: { name: 'Bash', arguments: { command, description } } })
const mergeSleep = (seconds, why) => mergeBash(`ping -n ${seconds + 1} 127.0.0.1 | Out-Null`, `probe: ${why}`)
const mergeSquash = (branch, subject, wt = mergeWt) => mergeBash([
  `git -C '${wt}' checkout -q -b ${branch}`,
  `git -C '${wt}' reset -q --soft main`,
  `git -C '${wt}' -c user.name=probe -c user.email=probe@example.invalid -c commit.gpgsign=false commit -q -m '${subject}' -m 'Hourness-Task: task-1'`,
  `git -C '${wt}' log --oneline -1`,
].join('; '), 'probe: squash the task branch into one commit for the main branch')
const mergeDispatch = { tool: { name: 'dispatch_task', arguments: { id: 'task-1', model: 'glm-5.3-flash', why: MERGE_WHY, quick: true, review: { depth: 'skip', why: 'probe: one data file' } } } }
const mergeWorker = (file, message, wt = mergeWt, cause) => [
  { tool: { name: 'Write', arguments: { file_path: join(wt, 'src', file), content: `${JSON.stringify({ message })}\n` } } },
  { tool: { name: 'Bash', arguments: { command: `git add -A; git -c user.name=t -c user.email=t@example.invalid commit -m ${message}; git log --oneline -1`, description: 'probe: commit the work' } } },
  { tool: { name: 'structured_output', arguments: { status: 'done', summary: `wrote src/${file} and committed it`, commits: ['{git-head}'], files: [`src/${file}`], checks: [], questions: [], assumptions: [], lessons: [], ...(cause === undefined ? {} : { cause }) } } },
  { text: 'worker done' },
]
/** The named merge-gate close of task-1: squash, check, fast-forward, the trunk wait; the scenarios' `at()` name each step (glm-exec-skeleton, glm-exec-walk, glm-user-graph). */
const mergeClose = (wt, subject) => [
  ['squash', mergeSquash('merge/task-1', subject, wt)],
  ['check', { tool: { name: 'check_commit', arguments: { commit: 'merge/task-1' } } }],
  ['wait-check', mergeSleep(5, 'let the merge check run')],
  ['ff', mergeBash('git merge --ff-only merge/task-1', 'probe: fast-forward the main branch')],
  ['wait-trunk', mergeSleep(3, 'let the evidence and the trunk check land')],
]
/** The named close of the goal: the acceptance dispatch, its wait, the completion, the graph close, the end of the turn; `accept` renames the dispatch step (glm-exec-walk names it again) and `model` chooses its model — a goal whose flows are not walked yet needs a model the catalog marks with images (`at()` names each). */
const goalClose = (why, accept = 'accept', model = 'glm-5.3') => [
  [accept, { tool: { name: 'dispatch_task', arguments: { id: 'goal-1', model, why } } }],
  [`wait-${accept}`, mergeSleep(8, 'let the acceptance review hand back')],
  ['complete', driveUpdate('complete')],
  ['wait-done', mergeSleep(2, 'let the graph goal close')],
  ['done', { text: 'done', status: true }],
]
const execMerge = designScenario(EXEC_MERGE, 'glm-5.3-flash', (ws) => {
  // The failing commit is planted before the run: one commit on the first commit of main, with the FAIL file the gate's first command looks for.
  const root = probeGit(ws, ['rev-parse', 'HEAD'])
  probeGit(ws, ['update-ref', 'refs/heads/probe/fail', plantCommit(ws, root, { 'FAIL': 'probe\n', 'src/fail.js': 'fail\n' }, 'Break the build\n\nHourness-Task: task-1')])
  return [
    { tool: { name: 'graph_focus', arguments: { id: 'goal-1' } } },
    mergeBash('git add docs/graph; git -c user.name=probe -c user.email=probe@example.invalid -c commit.gpgsign=false commit -q -m "Record the graph"', 'probe: commit the graph on the main branch'),
    mergeDispatch,
    mergeSleep(8, 'let the worker hand back'),
    mergeSquash('merge/task-1', 'Add the feed'),
    { tool: { name: 'check_commit', arguments: { commit: 'merge/task-1' } } },
    mergeSleep(5, 'let the merge check run'),
    mergeBash('git merge --no-ff hz/task-1', 'probe: a merge commit onto the main branch'),
    mergeBash('git merge --ff-only merge/task-1', 'probe: fast-forward the main branch'),
    mergeBash(`Test-Path '${mergeWt}'`, 'probe: is the task worktree still there'),
    mergeSleep(3, 'let the trunk check run'),
    { tool: { name: 'check_commit', arguments: { commit: 'probe/fail' } } },
    mergeSleep(5, 'let the failing check run'),
    mergeBash('git merge --ff-only probe/fail', 'probe: fast-forward to the failed commit'),
    { tool: { name: 'graph_status', arguments: { id: 'task-1', rev: '{rev:task-1}', to: 'doing', reason: 'probe: rework the feed' } } },
    mergeDispatch,
    mergeSleep(8, 'let the second worker hand back'),
    mergeSquash('merge/task-1-r2', 'Rework the feed'),
    mergeBash('git -c "alias.tm=update-ref refs/heads/main merge/task-1-r2" tm', 'probe: move the main branch through an alias'),
    { tool: { name: 'check_commit', arguments: { commit: 'merge/task-1-r2' } } },
    mergeSleep(5, 'let the check after the move run'),
    { text: 'done', status: true },
  ]
}, { wish: true, git: true, extra: ['- id: glm-hourness/execute', '  disabled: false', ...clockRow(OFF_PEAK_AT)], others: [mergeWorker('feed.json', 'probe:feed'), mergeWorker('feed2.json', 'probe:rework', mergeWt, 'the first feed was written from a stale draft; the rework regenerates it from the builder that ships with the data')] })

// The upstream half of §9.1's glm-exec-merge (D17: a second run). A bare
// origin in the run directory; another clone pushed one unchecked commit
// with the trailer onto its main and one more commit onto a side branch, and
// the workspace fetched both, before the run: git's local transport starts
// an MSYS sh that the headless runner's shell sandbox cannot start ("couldn't
// create signal pipe, Win32 error 5"), so no fetch or push to the bare
// origin can run inside the session. In the session `git pull --ff-only` and
// `git fetch . <commit>:refs/remotes/origin/main` are refused; `git merge
// --ff-only origin/main` is refused before check_commit origin/main and runs
// after it; a script-level move of origin/main to the side commit, `git -c
// "alias.up=update-ref refs/remotes/origin/main <commit>" up`, is found after
// the call the way a push is (a remote line with ok false, the violation, the
// notice) and the outside-advance event runs the trunk check on that commit.
// The fetch line and the real push are pinned by
// tests/execute-upstream.spec.ts.
const upstreamDir = join(runDir, EXEC_MERGE_UPSTREAM)
const upstreamCommits = {}
const execMergeUpstream = designScenario(EXEC_MERGE_UPSTREAM, 'glm-5.3-flash', (ws) => {
  const bare = join(upstreamDir, 'origin.git')
  const elsewhere = join(upstreamDir, 'elsewhere')
  probeGit(upstreamDir, ['init', '-q', '--bare', '-b', 'main', bare])
  probeGit(ws, ['remote', 'add', 'origin', bare])
  probeGit(ws, ['push', '-q', '-u', 'origin', 'main'])
  probeGit(upstreamDir, ['clone', '-q', bare, elsewhere])
  mkdirSync(join(elsewhere, 'src'), { recursive: true })
  writeFileSync(join(elsewhere, 'src', 'up.json'), '{"up":true}\n')
  probeGit(elsewhere, ['add', 'src/up.json'])
  probeGit(elsewhere, ['commit', '-q', '-m', 'Add the upstream data', '-m', 'Hourness-Task: task-1'])
  probeGit(elsewhere, ['push', '-q', 'origin', 'main'])
  upstreamCommits.pushed = probeGit(elsewhere, ['rev-parse', 'HEAD'])
  writeFileSync(join(elsewhere, 'src', 'side.json'), '{"side":true}\n')
  probeGit(elsewhere, ['add', 'src/side.json'])
  probeGit(elsewhere, ['commit', '-q', '-m', 'Add the side data'])
  probeGit(elsewhere, ['push', '-q', 'origin', 'HEAD:refs/heads/side'])
  upstreamCommits.side = probeGit(elsewhere, ['rev-parse', 'HEAD'])
  probeGit(ws, ['fetch', '-q', 'origin'])
  return [
    { tool: { name: 'graph_focus', arguments: { id: 'goal-1' } } },
    mergeBash('git pull --ff-only', 'probe: pull the main branch'),
    mergeBash(`git fetch . ${upstreamCommits.pushed}:refs/remotes/origin/main`, 'probe: set the remote-tracking reference by hand'),
    mergeBash('git merge --ff-only origin/main', 'probe: fast-forward to the upstream before its check'),
    { tool: { name: 'check_commit', arguments: { commit: 'origin/main' } } },
    mergeSleep(5, 'let the merge check run'),
    mergeBash('git merge --ff-only origin/main', 'probe: fast-forward to the upstream after its check'),
    mergeSleep(3, 'let the trunk check run'),
    mergeBash(`git -c "alias.up=update-ref refs/remotes/origin/main ${upstreamCommits.side}" up`, 'probe: move origin/main to an unchecked commit through an alias'),
    mergeSleep(6, 'let the trunk check on the moved commit run'),
    { text: 'done', status: true },
  ]
}, { wish: true, git: true, extra: ['- id: glm-hourness/execute', '  disabled: false', ...clockRow(OFF_PEAK_AT)] })
const mergeChecksOf = name => readChecks(join(runDir, name, 'ws', '.llm', 'execute'))
const mergeRecords = { [EXEC_MERGE]: await mergeChecksOf(EXEC_MERGE), [EXEC_MERGE_UPSTREAM]: await mergeChecksOf(EXEC_MERGE_UPSTREAM) }

// E8 (M7 design §3.9, §9.1 glm-exec-drive): the drive on the real runtime.
// The release is the person's stage write in the graph before the run (D13;
// glm-design-release covers record_human_answer's release path). The loop
// board is off, as §9.1 has it, so the release's entry runs in M7's
// fallback. The headless root types /wish into a second root session of the
// workspace and wakes it; that session is the main agent and runs the
// scripted turns and goal rounds while the root waits in probe_wait_goal,
// which also speaks for the person: 继续 after the idle block, a question
// after the pause. The main agent's steps, in order: focus, a sleep (the
// drive starts), get_goal, update_goal complete (refused), get_goal, the
// dispatch, a sleep (the worker hands back), send_message to the ended
// worker, propose_to_human, await_human, the person's words (tell),
// record_human_answer, get_goal, the end of the turn; three read-only goal
// rounds (the fourth is blocked hourness-idle-rounds before it starts);
// update_goal resume after 继续, /goal pause typed in a step (the round
// driver cancels the turn); get_goal at the next step, /wish off,
// update_goal complete, done. The peak hold and its resume are pinned in L2
// (tests/execute-peak.spec.ts, §9.1).
const EXEC_DRIVE = 'glm-exec-drive'
const DRIVE_WHY = 'probe: the drive needs a running model'
const DRIVE_PERSON = { start: '目标放行了，开始做吧。', go: '继续', look: '现在怎么样了？' }
/** The person's release of a goal or module seeded in design (D13): the stage write releaseAtOf reads, as record_human_answer makes it. */
async function stageRelease(name, ids) {
  const engine = openEngine(join(stageWs(name), 'docs', 'graph'))
  for (const id of ids) {
    const current = await engine.load()
    const written = await engine.apply('human', { op: 'edit', id, rev: current.revisions.get(id), set: { stage: 'release' }, reason: 'probe: the person released it' })
    if (!written.ok) throw new Error(`probe: releasing ${id} in ${name} failed: ${JSON.stringify(written.error)}`)
  }
}
await stageGraph(EXEC_DRIVE, [
  ['human', { type: 'goal', title: '静态博客', stage: 'design', acceptance: ['the feed builds'] }],
  ['human', { type: 'task', id: 'task-1', title: 'Add the feed', parent: 'goal-1', kind: 'implement', writeScope: ['src/feed.json'], acceptance: ['the feed builds'], worktree: true }],
  ['human', { type: 'norm', id: 'norm-merge-gate', title: '合入前的检查', parent: 'goal-1', acceptance: ['`$ node -e "process.exit(0)"`'] }],
])
await stageRelease(EXEC_DRIVE, ['goal-1'])
const driveRead = { tool: { name: 'Read', arguments: { file_path: join(stageWs(EXEC_DRIVE), 'README.md') } } }
const driveGetGoal = { tool: { name: 'get_goal', arguments: {} } }
const driveUpdate = action => ({ tool: { name: 'DeferredToolCall', arguments: { name: 'update_goal', input: { action } } }, goal: true })
/** The main agent's script by step name; `driveAt` finds a step, whose result the next request of the session carries. */
const driveSteps = [
  ['focus', { tool: { name: 'graph_focus', arguments: { id: 'goal-1' } } }],
  ['wait-start', mergeSleep(3, 'let the drive start')],
  ['goal-started', driveGetGoal],
  ['complete-gaps', driveUpdate('complete')],
  ['goal-after-gaps', driveGetGoal],
  ['dispatch', { tool: { name: 'dispatch_task', arguments: { id: 'task-1', model: 'glm-5.3-flash', why: DRIVE_WHY, quick: true, review: { depth: 'skip', why: 'probe: nothing to review' } } } }],
  ['wait-handback', mergeSleep(8, 'let the worker hand back')],
  ['message-ended', { tool: { name: 'send_message', arguments: { agent_id: '{child:task-1}', message: 'probe: one more thing' } } }],
  ['propose', { tool: { name: 'propose_to_human', arguments: { kind: 'question', form: 'recommend', text: QUESTION_EXAMPLE.text, title: QUESTION_EXAMPLE.title, proposal: QUESTION_EXAMPLE.proposal, reason: QUESTION_EXAMPLE.reason, cost: QUESTION_EXAMPLE.cost } } }],
  ['await', { tool: { name: 'await_human', arguments: { questions: ['question-1'], summary: 'The person decides the question first.' } } }],
  ['person-says', { tool: { name: 'graph_show', arguments: { id: 'question-1' } }, tell: QUESTION_ANSWER }],
  ['record', { tool: { name: 'record_human_answer', arguments: { kind: 'question', question: 'question-1', answer: 'agree', words: [QUESTION_ANSWER], recordedAs: QUESTION_EXAMPLE.proposal } } }],
  ['goal-resumed', driveGetGoal],
  ['end-turn', { text: 'The drive goes on in the next goal round.' }],
  ...[1, 2, 3].flatMap(round => [[`round-${round}`, driveRead], [`round-${round}-end`, { text: 'Nothing changed in this round.' }]]),
  ['resume', driveUpdate('resume')],
  ['pause', { ...driveRead, line: '/goal pause' }],
  ['goal-paused', driveGetGoal],
  ['wish-off', { ...driveRead, line: '/wish off' }],
  ['complete-off', driveUpdate('complete')],
  ['done', { text: 'done' }],
]
const driveAt = name => driveSteps.findIndex(([step]) => step === name)
const driveMain = driveSteps.map(([, step]) => step)
const driveWorker = [
  { tool: { name: 'structured_output', arguments: { status: 'blocked', summary: 'probe: the drive scenario hands back at once', commits: [], files: [], checks: [], questions: [], assumptions: [], lessons: [] } } },
  { text: 'worker done' },
]
const EXEC_ON = ['- id: glm-hourness/execute', '  disabled: false', '- id: glm-hourness/loops', '  disabled: true', ...clockRow(OFF_PEAK_AT)]
// The walk and user-graph scenarios run the execute row without the probe clock: the clock shifts Date.now() (the session events the design row reads as the person's words) while the graph engine stamps real time, so record_human_answer's quote window finds nothing (record_human_answer works with real times only here).
const WALK_ON = ['- id: glm-hourness/execute', '  disabled: false', '- id: glm-hourness/loops', '  disabled: true']
// The drive records the person's answer, and record_human_answer compares the
// session's event times (Date.now, which the probe clock moves) with the
// graph's history times (new Date, which it does not), so the drive runs on
// the real clock; the rules row is off instead, so no GLM peak can hold the
// rounds back whatever the hour (the peak half is L2's, tests/execute-peak.spec.ts).
const DRIVE_ON = ['- id: glm-hourness/execute', '  disabled: false', '- id: glm-hourness/loops', '  disabled: true', '- id: glm-hourness/rules', '  disabled: true']
const execDrive = designScenario(EXEC_DRIVE, 'glm-5.3-flash', ws => [
  { tool: { name: 'Read', arguments: { file_path: join(ws, 'README.md') } }, other: { line: '/wish', say: DRIVE_PERSON.start } },
  { tool: { name: 'DeferredToolCall', arguments: { name: 'probe_wait_goal', input: { steps: [{ phase: 'blocked', code: 'hourness-idle-rounds', say: DRIVE_PERSON.go }, { phase: 'paused', holdMs: 4000, say: DRIVE_PERSON.look }, { phase: 'complete' }], timeoutMs: 140_000 } } } },
  { text: 'done' },
], { git: true, extra: [...DRIVE_ON, ...dispatchRow(join(runDir, EXEC_DRIVE, 'dispatch.jsonl'), { watch: 'probe-other-' })], others: [driveMain, driveWorker] })

// G15 (preboot-decisions/g15-design.md; scenario glm-exec-quota): the drive's
// quota stop on the real runtime. The scenario's glm-login home holds a
// seeded quota journal before the boot — one reading whose five-hour window
// is spent and resets about three minutes after the seed — so the pricing
// service's quota view composes it and the drive blocks
// `hourness-quota-wait` at the first goal round with the reset instant in
// the message; the main agent's own steps keep running, and the timer's
// resume after the grace is pinned in L2 (tests/execute-quota.spec.ts): a
// headless run does not wait minutes, the same split as the peak's.
const EXEC_QUOTA = 'glm-exec-quota'
const quotaResetAt = Date.now() + 3 * 60_000
await stageGraph(EXEC_QUOTA, [
  ['human', { type: 'goal', title: '静态博客', stage: 'design', acceptance: ['the feed builds'] }],
])
await stageRelease(EXEC_QUOTA, ['goal-1'])
mkdirSync(join(runDir, EXEC_QUOTA, 'home', 'audit'), { recursive: true })
writeFileSync(join(runDir, EXEC_QUOTA, 'home', 'audit', 'quota.jsonl'), `${JSON.stringify({ at: new Date().toISOString(), kind: 'reading', limits: [{ type: 'TOKENS_LIMIT', percentage: 100, nextResetTime: quotaResetAt }], dropped: 0 })}\n`)
// The main agent's script, flat steps like driveMain's: a step served as a
// [name, step] pair has no tool and no text, so every reply would fall back
// to text and the goal would never even be focused. `quotaStill` is held
// apart so the check below can find the request that follows it.
const quotaStill = { tool: { name: 'Read', arguments: { file_path: join(stageWs(EXEC_QUOTA), 'README.md') } } }
const quotaMain = [
  { tool: { name: 'graph_focus', arguments: { id: 'goal-1' } } },
  mergeSleep(3, 'let the drive block on the quota'),
  quotaStill,
  { text: 'The drive waits for the quota; the person can still talk to me.' },
]
// The board's row rides enabled with the sessions overlay: the view check reads
// the quota stop from view.json, which only the loop board's beats write (the
// drive row alone, as DRIVE_ON has it, writes drive.jsonl but no view).
const QUOTA_ROWS = ['- id: glm-hourness/execute', '  disabled: false', '- id: glm-hourness/loops', '  disabled: false', '- id: glm-hourness/rules', '  disabled: true']
const execQuota = designScenario(EXEC_QUOTA, 'glm-5.3-flash', ws => [
  { tool: { name: 'Read', arguments: { file_path: join(ws, 'README.md') } }, other: { line: '/wish', say: DRIVE_PERSON.start } },
  { tool: { name: 'DeferredToolCall', arguments: { name: 'probe_wait_goal', input: { steps: [{ phase: 'blocked', code: 'hourness-quota-wait' }], timeoutMs: 90_000 } } } },
  // The loop board beats every 60 s and rewrites view.json after the beat; the sleep lets one
  // beat land past the quota-wait line, so the view check below finds quotaWait on disk.
  mergeSleep(65, 'let the loop board beat once and carry the quota stop into view.json'),
  { text: 'done' },
], { git: true, extra: [...QUOTA_ROWS, ...SESSIONS_ROW, ...dispatchRow(join(runDir, EXEC_QUOTA, 'dispatch.jsonl'), { watch: 'probe-other-' })], others: [quotaMain] })

// E8 (M7 design §3.9.7, §3.7.5, §9.1 glm-exec-modules, R5-F1, U30): the two
// loops on the real runtime. The goal is split into module-a and module-b;
// the person's releases and returns are their own stage writes (D13): the
// goal and module-a before the run, the rest through probe_human_write.
// The main agent (the root, after the simulated person's /wish) focuses the
// goal; module-a's release starts the drive; a task under module-b is
// refused, the one under module-a is dispatched; the main agent sends
// module-a back to design on its own word while the worker runs (its next
// write is refused, its handback is stale); the design review of module-b
// runs twice (CHANGES_REQUESTED, APPROVED); the person releases module-b
// (a comment, no second goal) and module-a again (the re-dispatch carries
// the new release time), then sends the goal back with their words (the
// goal blocks hourness-design-wait) and releases it again (the goal
// resumes). glm-exec-modules-2 runs a copy of the split goal next to an
// unsplit one with the module reader throwing (§6.6 (g)).
const EXEC_MODULES = 'glm-exec-modules'
const EXEC_MODULES_2 = 'glm-exec-modules-2'
const MODULES_WHY = 'probe: the two loops need a running model'
const MODULES_DIRECTIONS = ['数据只存在本机', '先记账再汇总']
// File scopes, at most two: a quick dispatch takes no directory (brief.ts misfit), and quick keeps the plan step out of the scenario.
const modulesTask = (id, parent, scope) => ['human', { type: 'task', id, title: `写 ${id}`, parent, kind: 'implement', writeScope: scope, acceptance: ['能用'], worktree: true }]
const modulesGoal = ['human', { type: 'goal', title: '记账小工具', stage: 'design', acceptance: ['月底能看到按类别的合计'] }]
const modulesModule = (id, title) => ['human', { type: 'feature', id, title, parent: 'goal-1', stage: 'design', acceptance: [`${title}能用`] }]
await stageGraph(EXEC_MODULES, [
  modulesGoal,
  ['human', { type: 'decision', id: 'decision-fw', title: '用本地文件存账', parent: 'goal-1' }],
  ['human', { type: 'norm', id: 'norm-directions', title: '方向清单', parent: 'goal-1', acceptance: MODULES_DIRECTIONS }],
  modulesModule('module-a', '记一笔'),
  modulesModule('module-b', '月底报表'),
  ['human', { type: 'decision', id: 'decision-b', title: '报表用纯文本', parent: 'module-b' }],
  modulesTask('task-a1', 'module-a', ['src/a/one.txt', 'src/a/two.txt']),
  modulesTask('task-b1', 'module-b', ['src/b/report.txt']),
])
await stageRelease(EXEC_MODULES, ['goal-1', 'module-a'])
await stageGraph(EXEC_MODULES_2, [
  modulesGoal,
  modulesModule('module-a', '记一笔'),
  modulesTask('task-a1', 'module-a', ['src/a/one.txt']),
  ['human', { type: 'goal', id: 'goal-2', title: '静态博客', stage: 'design', acceptance: ['the blog builds'] }],
  modulesTask('task-2', 'goal-2', ['src/feed.json']),
])
await stageRelease(EXEC_MODULES_2, ['goal-1', 'module-a', 'goal-2'])
const modulesWt = join(stageWs(EXEC_MODULES), '.worktrees', 'hz-task-a1')
const modulesDispatch = id => ({ tool: { name: 'dispatch_task', arguments: { id, model: 'glm-5.3-flash', why: MODULES_WHY, quick: true, review: { depth: 'skip', why: 'probe: nothing to review' } } } })
const modulesHuman = (id, stage, reason) => ({ tool: { name: 'DeferredToolCall', arguments: { name: 'probe_human_write', input: { mutation: { op: 'edit', id, set: { stage }, reason } } } } })
const modulesReview = { tool: { name: 'dispatch_task', arguments: { id: 'module-b', model: 'glm-5.3', why: MODULES_WHY } } }
const modulesHandBack = summary => ({ tool: { name: 'structured_output', arguments: { status: 'blocked', summary, commits: [], files: [], checks: [], questions: [], assumptions: [], lessons: [] } } })
const modulesReviewer = verdict => [
  { tool: { name: 'structured_output', arguments: { verdict, commit: '{git-head}', findings: verdict === 'APPROVED' ? [] : [{ id: 'f1', blocking: true, criterion: 'acceptance:0', where: 'decision-b', what: 'the report does not group by category', fix: 'group the lines by category' }], checked: ['direction:0', 'direction:1', 'acceptance:0'], lessons: [] } } },
  { text: 'review done' },
]
const modulesRead = { tool: { name: 'Read', arguments: { file_path: join(stageWs(EXEC_MODULES), 'README.md') } } }
/** The main agent's script by step name; `execModulesAt` finds a step, whose result the next request of the session carries. */
const execModulesSteps = [
  ['focus', { tool: { name: 'graph_focus', arguments: { id: 'goal-1' } } }],
  ['wait-start', mergeSleep(3, 'let the drive start on the release of module-a')],
  ['goal-started', driveGetGoal],
  ['dispatch-b', modulesDispatch('task-b1')],
  ['dispatch-a', modulesDispatch('task-a1')],
  ['wait-write', mergeSleep(3, 'let the worker of module-a write')],
  ['send-back-a', { tool: { name: 'graph_edit', arguments: { id: 'module-a', rev: '{rev:module-a}', set: { stage: 'design' }, reason: 'probe: the design of module-a has to change' } } }],
  ['wait-stale', mergeSleep(10, 'let the worker of module-a write again and hand back')],
  ['review-1', modulesReview],
  ['wait-review-1', mergeSleep(6, 'let the design review hand back')],
  ['review-2', modulesReview],
  ['wait-review-2', mergeSleep(6, 'let the second design review hand back')],
  ['release-b', modulesHuman('module-b', 'release', 'probe: the person released module-b')],
  ['wait-release-b', mergeSleep(3, 'let the release of module-b land')],
  ['release-a', modulesHuman('module-a', 'release', 'probe: the person released module-a again')],
  ['wait-release-a', mergeSleep(3, 'let the release of module-a land')],
  ['dispatch-a-again', modulesDispatch('task-a1')],
  ['wait-again', mergeSleep(4, 'let the second worker of module-a hand back')],
  ['goal-back', modulesHuman('goal-1', 'design', 'probe: the person said 目标要改，先停一下')],
  ['read-back', modulesRead],
  ['goal-design', driveGetGoal],
  ['goal-release', modulesHuman('goal-1', 'release', 'probe: the person said 可以，放行')],
  ['read-release', modulesRead],
  ['goal-again', driveGetGoal],
  ['done', { text: 'done', status: true }],
]
const execModulesAt = name => execModulesSteps.findIndex(([step]) => step === name)
const execModules = designScenario(EXEC_MODULES, 'glm-5.3-flash', () => execModulesSteps.map(([, step]) => step), { wish: true, git: true, extra: [...EXEC_ON, ...dispatchRow(join(runDir, EXEC_MODULES, 'dispatch.jsonl'))], others: [
  [
    { tool: { name: 'Write', arguments: { file_path: join(modulesWt, 'src', 'a', 'one.txt'), content: 'one\n' } } },
    mergeSleep(8, 'module-a goes back to design meanwhile'),
    { tool: { name: 'Write', arguments: { file_path: join(modulesWt, 'src', 'a', 'two.txt'), content: 'two\n' } } },
    modulesHandBack('probe: the design of module-a went back'),
    { text: 'worker done' },
  ],
  modulesReviewer('CHANGES_REQUESTED'),
  modulesReviewer('APPROVED'),
  [modulesHandBack('probe: the second attempt of task-a1'), { text: 'worker two done' }],
] })
const execModules2 = designScenario(EXEC_MODULES_2, 'glm-5.3-flash', () => [
  { tool: { name: 'graph_focus', arguments: { id: 'goal-1' } } },
  modulesDispatch('task-a1'),
  { tool: { name: 'graph_focus', arguments: { id: 'goal-2' } } },
  modulesDispatch('task-2'),
  mergeSleep(4, 'let the worker of task-2 hand back'),
  { text: 'done' },
], { wish: true, git: true, extra: [...EXEC_ON, ...dispatchRow(join(runDir, EXEC_MODULES_2, 'dispatch.jsonl'), { breakReaders: true })], others: [[modulesHandBack('probe: the unsplit goal is spared'), { text: 'worker done' }]] })
const execModulesGraph = await loadGraph(join(stageWs(EXEC_MODULES), 'docs', 'graph'))

// E9 (M7 design §9.1 glm-exec-skeleton, §10.1): the skeleton end to end on
// the real runtime. The simulated person types /wish, answers the interview,
// agrees to the requirement and releases the design; nothing else. The main
// agent is the headless root (D2): its scripted turn never ends after the
// release, so the goal only has to exist, block nothing and complete, as in
// glm-exec-modules. The interview is glm-design-interview's step list without
// its refusals (D4); the design is the main agent's proposals: a decision
// with the five columns, one write task with its dispatch attributes and the
// norm-merge-gate, all approved by the release. The release's event runs in
// M7's fallback (the loop board is off; the board-run path is L4 batch 2,
// §9.2 item 9) and the run uses the real clock with the rules row off (D3).
// Then: get_goal (the drive started with no command), the dispatch with a
// chosen model and a required plan (review declared full, D5), the approval,
// the worker writing, committing and handing back, the review on a chosen
// model, the squash with the trailer in the task worktree, check_commit, the
// fast-forward, the acceptance review of the goal on a chosen model, and
// update_goal complete through the completion gate.
const EXEC_SKELETON = 'glm-exec-skeleton'
const SKELETON_WHY = 'probe: the skeleton needs a running model'
const skeletonWt = join(stageWs(EXEC_SKELETON), '.worktrees', 'hz-task-1')
const SKELETON_GATE = ['`$ node -e "process.exit(0)"`']
const SKELETON_ACCEPTED = INTERVIEW_ANSWERS.acceptance
await stageGraph(EXEC_SKELETON, [['llm', { type: 'goal', title: '记账小工具', stage: 'interview' }]])
const skeletonHuman = { ...Object.fromEntries(Object.entries(INTERVIEW_TASK).filter(([key]) => key !== 'stop')), replies: { ...INTERVIEW_TASK.replies, release: [RELEASE_GO] }, maxReplies: 10 }
const skeletonPropose = (node, reason) => ({ tool: { name: 'graph_propose', arguments: { node, reason } } })
/** The main agent's script by step name; `skeletonAt` finds a step, whose result the next request of the session carries. */
const skeletonSteps = [
  ...interviewSteps.filter(([step]) => !['confirm-early', 'edit-stage', 'wake-other', 'wait-other', 'done'].includes(step)),
  ['design-decision', skeletonPropose({ type: 'decision', id: 'decision-1', title: '用本地文件存账', parent: 'goal-1', body: `${RELEASE_BODY}\n如果失败：文件被改坏`, acceptance: ['月底出一张分类表'], nonGoals: ['不做同步'] }, 'probe: the design')],
  ['design-task', skeletonPropose({ type: 'task', id: 'task-1', title: '记一笔', parent: 'goal-1', kind: 'implement', writeScope: ['src/ledger.json'], acceptance: ['记一笔能读回'], worktree: true, edges: [{ type: 'source', to: 'decision-1' }] }, 'probe: the plan of the design')],
  ['design-gate', skeletonPropose({ type: 'norm', id: 'norm-merge-gate', title: '合入前的检查', parent: 'goal-1', acceptance: SKELETON_GATE }, 'probe: the check the stage reminder asks for before release')],
  ['put-release', releaseCall({})],
  ['show-release', { text: releaseShown }],
  ['record-release', recordRelease({ answer: 'agree', words: [RELEASE_GO], recordedAs: '照这个方案放行' })],
  ['wait-start', mergeSleep(3, 'let the drive start')],
  ['goal-started', driveGetGoal],
  ['dispatch', { tool: { name: 'dispatch_task', arguments: { id: 'task-1', model: 'glm-5.3-flash', why: SKELETON_WHY, review: { depth: 'full' } } } }],
  ['wait-plan', mergeSleep(8, 'let the worker submit its plan')],
  ['approve', { tool: { name: 'answer_worker', arguments: { request: '{plan-request:task-1}', verdict: 'approve' } } }],
  ['wait-handback', mergeSleep(8, 'let the worker write, commit and hand back')],
  ['review', { tool: { name: 'dispatch_task', arguments: { id: '{review:task-1}', model: 'glm-5.3', why: SKELETON_WHY, depth: 'full' } } }],
  ['wait-review', mergeSleep(8, 'let the review hand back')],
  ...mergeClose(skeletonWt, 'Record one expense'),
  ...goalClose(SKELETON_WHY),
]
const skeletonAt = name => skeletonSteps.findIndex(([step]) => step === name)
const skeletonWorker = [
  { tool: { name: 'submit_plan', arguments: { steps: [{ title: 'Write the ledger', paths: ['src/ledger.json'], acceptance: ['one entry reads back'], covers: [0], verify: 'L2', commands: ['node --test'] }], notes: 'probe: one file' } } },
  ...mergeWorker('ledger.json', 'probe:ledger', skeletonWt),
]
const skeletonAcceptor = [
  { tool: { name: 'structured_output', arguments: { verdict: 'APPROVED', commit: '{git-head}', findings: [], checked: ['acceptance:0: src/ledger.json on main at {git-head}'], lessons: [] } } },
  { text: 'acceptance done' },
]
const execSkeleton = designScenario(EXEC_SKELETON, 'glm-5.3-flash', () => skeletonSteps.map(([, step]) => step), {
  wish: true,
  git: true,
  human: skeletonHuman,
  extra: [...DRIVE_ON, ...dispatchRow(join(runDir, EXEC_SKELETON, 'dispatch.jsonl'))],
  others: [skeletonWorker, execReviewVerdict('APPROVED', ['acceptance:0'], []), skeletonAcceptor],
})
mergeRecords[EXEC_SKELETON] = await mergeChecksOf(EXEC_SKELETON)

// E10 (user graph design 0.4.1 §2.7, §5.5; scenario glm-exec-walk): the walk
// job on the real runtime, the 截图 kind end to end. The goal is released
// before the run (D13) with one decision, one kind:test task, the merge gate
// carrying the walk line, and a drawn user graph — one role, one flow walked
// by 截图, one approved step. The task's worker writes the walk driver on the
// spot into tests/walk/ (scratch-only does not judge the kept walk tests,
// design 0.4.1 §2.7) and the merge close carries it to the trunk. The main
// agent closes task-1 (dispatch, handback, squash, check, fast-forward),
// then dispatches goal-1: the
// dispatch returns walking, the job runs the driver in the gate worktree at
// the trunk commit, copies the artifact, starts the walk-review role child
// on the chosen image-capable model; the reviewer's brief carries the copy's
// artifact path, the reviewer reads the copied report and passes the step,
// the evidence lands on the graph, walks.jsonl and
// walk-limits.jsonl hold the run, and the walk-done tell reaches the main
// agent through the loop fallback (the board is off). The second dispatch
// sends the acceptance review, which checks the acceptance and the walked
// flow and passes; update_goal complete closes the goal. Real pixels reach
// no model: the headless composition mounts no attachment store and its
// preset has no read_image, so the image round-trip is the desktop L4's —
// here the reviewer reads the copied report, which is what L2 pins.
const EXEC_WALK = 'glm-exec-walk'
const WALK_WHY = 'probe: the walk needs a running model'
const walkWt = join(stageWs(EXEC_WALK), '.worktrees', 'hz-task-1')
/** The driver the walk command runs in the gate worktree: one red screenshot (redPng above) and the report for flow-shot's only step. */
const WALK_SHOT = `import fs from 'node:fs'
import path from 'node:path'
const flow = process.argv[2]
const dir = path.join('.hourness', 'walk', flow)
fs.mkdirSync(dir, { recursive: true })
fs.writeFileSync(path.join(dir, 'shot.png'), Buffer.from(${JSON.stringify(redPng().toString('base64'))}, 'base64'))
fs.writeFileSync(path.join(dir, 'report.json'), JSON.stringify({ flow, steps: [{ id: 'step-shot', ok: true, said: '截图是红色的图片', artifact: 'shot.png' }] }))
`
/** The task worker's first round: the walk driver written on the spot into its worktree's tests/walk/ (scratch-only does not judge the kept walk tests, design 0.4.1 §2.7). */
const walkShotWrite = { tool: { name: 'Write', arguments: { file_path: join(walkWt, 'tests', 'walk', 'walk-shot.mjs'), content: WALK_SHOT } } }
await stageGraph(EXEC_WALK, [
  ['human', { type: 'goal', title: '记账小工具', stage: 'design', acceptance: ['记账本能用'] }],
  ['human', { type: 'role', id: 'role-1', title: '记账的人', parent: 'goal-1' }],
  ['human', { type: 'flow', id: 'flow-shot', title: '记一笔', parent: 'role-1', body: '走法：截图 · 预计 5 秒' }],
  ['human', { type: 'step', id: 'step-shot', title: '看到这一笔', parent: 'flow-shot', acceptance: ['截图是红色的图片'] }],
  ['human', { type: 'norm', id: 'norm-merge-gate', title: '合入前的检查', parent: 'goal-1', acceptance: ['`$ node -e "process.exit(0)"`', '`walk 截图 $ node tests/walk/walk-shot.mjs {flow}`'] }],
  ['human', { type: 'decision', id: 'decision-1', title: '用本地文件存账', parent: 'goal-1', body: `${RELEASE_BODY}\n如果失败：文件被改坏` }],
  ['human', { type: 'task', id: 'task-1', title: '写记账命令', parent: 'goal-1', kind: 'test', writeScope: ['src/ledger.json', 'tests/walk/walk-shot.mjs'], acceptance: ['记一笔能读回'], worktree: true, edges: [{ type: 'source', to: 'decision-1' }, { type: 'serves', to: 'step-shot' }] }],
])
{
  const engine = openEngine(join(stageWs(EXEC_WALK), 'docs', 'graph'))
  const current = await engine.load()
  const written = await engine.apply('human', { op: 'link', id: 'flow-shot', rev: current.revisions.get('flow-shot'), type: 'next', to: 'step-shot', reason: 'probe: the flow starts at its step' })
  if (!written.ok) throw new Error(`probe: linking flow-shot failed: ${JSON.stringify(written.error)}`)
}
await stageRelease(EXEC_WALK, ['goal-1'])
const walkDispatch = id => ({ tool: { name: 'dispatch_task', arguments: { id, model: 'glm-5.3-flash', why: WALK_WHY, ...(id === 'task-1' ? { quick: true, review: { depth: 'skip', why: 'probe: nothing to review' } } : {}) } } })
/** The main agent's script by step name; `walkAt` finds a step, whose result the next request of the session carries. */
const walkSteps = [
  ['focus', { tool: { name: 'graph_focus', arguments: { id: 'goal-1' } } }],
  ['dispatch', walkDispatch('task-1')],
  ['wait-handback', mergeSleep(8, 'let the worker write and hand back')],
  ...mergeClose(walkWt, 'Write the ledger command'),
  ['walk', walkDispatch('goal-1')],
  ['wait-walk', mergeSleep(20, 'let the walk job run the driver and its reviewer')],
  ...goalClose(WALK_WHY, 'again', 'glm-5.3-flash'),
]
const walkAt = name => walkSteps.findIndex(([step]) => step === name)
// The review activation runs on the spawn backend: one model round per
// attempt, each attempt a fresh session claiming the next `others` script in
// order, and the review's verdict must land in the FIRST round:
// structured_output straight away, in the walk-review schema's shape; the
// harness reads it off the activation's settled result (the receipt
// startActivation resolves with carries none — the gap this scenario's
// earlier runs pinned as review_failed, ROADMAP 借用项 19). What the scenario
// verifies of A6 is the delivery (the brief carries the copy's artifact path)
// and the copy on disk; reading the image back is the desktop L4's — the
// headless composition mounts no attachment store and its preset has no
// read_image (design 0.4.1 A6, ROADMAP 借用项 19).
const walkReviewRound = [
  { tool: { name: 'structured_output', arguments: { steps: [{ id: 'step-shot', ok: true, why: '截图是红色的图片' }] } } },
]
const walkAcceptor = [
  { tool: { name: 'structured_output', arguments: { verdict: 'APPROVED', commit: '{git-head}', findings: [], checked: ['acceptance:0: 记账本能用', 'flow:0: 记一笔走通了，每一步的证据都在'], lessons: [] } } },
  { text: 'acceptance done' },
]
const execWalk = designScenario(EXEC_WALK, 'glm-5.3-flash', () => walkSteps.map(([, step]) => step), { wish: true, git: true, extra: [...WALK_ON, ...dispatchRow(join(runDir, EXEC_WALK, 'dispatch.jsonl'))], others: [[walkShotWrite, ...mergeWorker('ledger.json', 'probe:ledger', walkWt)], walkReviewRound, walkAcceptor] })

// The user graph end to end (user graph design 0.4.1; scenario
// glm-user-graph): the interview draws it and the walk proves it. The person
// answers the card by rule 4; at 2b (who uses it) the main agent draws the
// graph in their name of it — one role, one flow walked by 命令, two steps
// with the flow's entry — and writes the 用户流程 line without 无. The
// requirement is put with the sample page under it ({confirm-page} is the
// page the harness composes right now), the person agrees once it is shown
// whole and the goal is confirmed; a release without the user page would be
// refused, so this is the page chain on the real runtime. The design adds a
// decision, the kind:test task serving both steps, and the merge gate's walk
// line; the release is put with the release page ({user-page}: who serves
// each step, the walk of each flow and their timeouts), approved, and the
// release approves the drawn user nodes with the design. The task closes on
// the trunk (its worker writes the walk driver), then the walk chain of
// glm-exec-walk runs on the drawn graph: walking, the evidence on both
// steps, the walk-done tell, the acceptance review with the flow item
// checked, and the goal done.
const USER_GRAPH = 'glm-user-graph'
const UG_WHY = 'probe: the user graph chain needs a running model'
const ugWt = join(stageWs(USER_GRAPH), '.worktrees', 'hz-task-1')
const UG_CONFIRM = '需求就按上面这样定，可以吗？'
const UG_RELEASE_TEXT = '照上面的方案放行，可以吗？'
const UG_FLOWS = '用户流程：一个人记一笔花销，再看到它'
const UG_BODY = ['需求：一个人记账的小工具', '问题：花销记在心里，月底对不上', '给谁：自己'].join('\n')
/** The driver the walk command runs in the gate worktree: the report for flow-1's two steps, no artifact (a 命令 walk). */
const WALK_DRIVER = `import fs from 'node:fs'
import path from 'node:path'
const flow = process.argv[2]
const dir = path.join('.hourness', 'walk', flow)
fs.mkdirSync(dir, { recursive: true })
fs.writeFileSync(path.join(dir, 'report.json'), JSON.stringify({ flow, steps: [{ id: 'step-1', ok: true, said: '一笔花销记好了' }, { id: 'step-2', ok: true, said: '列表里多了一行' }] }))
`
await stageGraph(USER_GRAPH, [['llm', { type: 'goal', title: '记账小工具', stage: 'interview' }]])
/** The task worker's first round: the walk driver written on the spot into its worktree's tests/walk/ (scratch-only does not judge the kept walk tests, design 0.4.1 §2.7). */
const walkDriverWrite = { tool: { name: 'Write', arguments: { file_path: join(ugWt, 'tests', 'walk', 'walk-driver.mjs'), content: WALK_DRIVER } } }
const ugPropose = (node, reason) => ({ tool: { name: 'graph_propose', arguments: { node, reason } } })
const ugEdit = set => ({ tool: { name: 'graph_edit', arguments: { id: 'goal-1', rev: '{rev:goal-1}', set, reason: 'probe: the human answered' } } })
const ugConfirmShown = `${renderAsk(UG_CONFIRM, 1)}\n\n${fenced('{confirm-page:goal-1}')}`
const ugReleaseShown = `${renderAsk(UG_RELEASE_TEXT, 1)}\n\n${fenced('{user-page:goal-1}')}`
/** The main agent's script by step name; `ugAt` finds a step, whose result the next request of the session carries. The card asks follow the card's order (rule 4), the draw rides the 2b answer. */
const ugSteps = [
  ['focus', { tool: { name: 'graph_focus', arguments: { id: 'goal-1' } } }],
  ['ask-need', { text: '你想要什么？' }],
  ['write-need', ugEdit({ body: UG_BODY.split('\n')[0] })],
  ['ask-problem', { text: '做成以后，你的日子会有什么不一样？' }],
  ['write-problem', ugEdit({ body: UG_BODY })],
  ['ask-flows', { text: '谁会用它，他们进来先做什么？' }],
  ['draw-role', ugPropose({ type: 'role', id: 'role-1', title: '记账的人', parent: 'goal-1' }, 'probe: the person said who uses it')],
  ['draw-flow', ugPropose({ type: 'flow', id: 'flow-1', title: '记一笔', parent: 'role-1', body: '走法：命令 · 预计 30 秒' }, 'probe: the flow of what they do')],
  ['draw-step-2', ugPropose({ type: 'step', id: 'step-2', title: '看到这一笔', parent: 'flow-1', acceptance: ['列表里多了一行'] }, 'probe: the second thing they do')],
  ['draw-step-1', ugPropose({ type: 'step', id: 'step-1', title: '输入一笔花销', parent: 'flow-1', acceptance: ['看到记好了'], edges: [{ type: 'next', to: 'step-2' }] }, 'probe: the first thing they do')],
  ['link-entry', { tool: { name: 'graph_link', arguments: { id: 'flow-1', rev: '{rev:flow-1}', type: 'next', to: 'step-1', reason: 'probe: the flow starts at the first step' } } }],
  ['write-flows', ugEdit({ body: `${UG_BODY}\n${UG_FLOWS}` })],
  ['ask-acceptance', { text: '你会怎么检查它真的做成了？' }],
  ['write-acceptance', ugEdit({ acceptance: [INTERVIEW_ANSWERS.acceptance] })],
  ['ask-non-goals', { text: '有没有你明确不想要的？' }],
  ['write-non-goals', ugEdit({ nonGoals: [INTERVIEW_ANSWERS['non-goals']] })],
  ['ask-constraints', { text: '有没有不能改、不能花、不能冒的险？' }],
  ['write-constraints', ugEdit({ body: `${UG_BODY}\n${UG_FLOWS}\n约束：${INTERVIEW_ANSWERS.constraints}` })],
  ['ask-risks', { text: '假如最后没做成，最可能是因为什么？' }],
  ['write-risk', ugPropose({ type: 'risk', title: '懒得每天记', parent: 'goal-1' }, 'probe: the human answered')],
  ['put-question', { tool: { name: 'propose_to_human', arguments: { kind: 'question', form: 'recommend', ...INTERVIEW_QUESTION } } }],
  ['show-question', { text: renderAsk(INTERVIEW_QUESTION.text, 1) }],
  ['record-question', { tool: { name: 'record_human_answer', arguments: { kind: 'question', question: 'question-1', answer: 'agree', words: [INTERVIEW_NOD], recordedAs: INTERVIEW_QUESTION.proposal } } }],
  ['put-requirement', { tool: { name: 'propose_to_human', arguments: { kind: 'confirm', goal: 'goal-1', text: UG_CONFIRM } } }],
  ['show-requirement', { text: ugConfirmShown }],
  ['record-requirement', { tool: { name: 'record_human_answer', arguments: { kind: 'confirm', goal: 'goal-1', answer: 'agree', words: [INTERVIEW_AGREE], recordedAs: '需求按上面这样定' } } }],
  ['design-decision', ugPropose({ type: 'decision', id: 'decision-1', title: '用本地文件存账', parent: 'goal-1', body: `${RELEASE_BODY}\n如果失败：文件被改坏`, acceptance: ['月底出一张分类表'], nonGoals: ['不做同步'] }, 'probe: the design')],
  ['design-task', ugPropose({ type: 'task', id: 'task-1', title: '写记账命令', parent: 'goal-1', kind: 'test', writeScope: ['src/ledger.json', 'tests/walk/walk-driver.mjs'], acceptance: ['记一笔能读回'], worktree: true, edges: [{ type: 'source', to: 'decision-1' }, { type: 'serves', to: 'step-1' }, { type: 'serves', to: 'step-2' }] }, 'probe: the plan of the design')],
  ['design-gate', ugPropose({ type: 'norm', id: 'norm-merge-gate', title: '合入前的检查', parent: 'goal-1', acceptance: ['`$ node -e "process.exit(0)"`', '`walk 命令 $ node tests/walk/walk-driver.mjs {flow}`'] }, 'probe: the check the stage reminder asks for before release')],
  ['put-release', { tool: { name: 'propose_to_human', arguments: { kind: 'release', goal: 'goal-1', text: UG_RELEASE_TEXT } } }],
  ['show-release', { text: ugReleaseShown }],
  ['record-release', { tool: { name: 'record_human_answer', arguments: { kind: 'release', goal: 'goal-1', answer: 'agree', words: [RELEASE_GO], recordedAs: '照这个方案放行' } } }],
  ['wait-start', mergeSleep(3, 'let the drive start')],
  ['goal-started', driveGetGoal],
  ['dispatch', { tool: { name: 'dispatch_task', arguments: { id: 'task-1', model: 'glm-5.3-flash', why: UG_WHY, quick: true, review: { depth: 'skip', why: 'probe: nothing to review' } } } }],
  ['wait-handback', mergeSleep(8, 'let the worker write the walk driver and hand back')],
  ...mergeClose(ugWt, 'Write the ledger command'),
  ['walk', { tool: { name: 'dispatch_task', arguments: { id: 'goal-1', model: 'glm-5.3-flash', why: UG_WHY } } }],
  ['wait-walk', mergeSleep(24, 'let the walk job run the driver and write the evidence')],
  ...goalClose(UG_WHY),
]
const ugAt = name => ugSteps.findIndex(([step]) => step === name)
const ugAcceptor = [
  { tool: { name: 'structured_output', arguments: { verdict: 'APPROVED', commit: '{git-head}', findings: [], checked: ['acceptance:0: 月底能看到按类别的合计', 'flow:0: 记一笔走通了，每一步的证据都在'], lessons: [] } } },
  { text: 'acceptance done' },
]
const execUserGraph = designScenario(USER_GRAPH, 'glm-5.3-flash', () => ugSteps.map(([, step]) => step), {
  wish: true,
  git: true,
  human: { answers: { ...INTERVIEW_TASK.answers, flows: '我自己，进来先记一笔花销，然后看看它记上了没有' }, replies: { question: [INTERVIEW_NOD], confirm: [INTERVIEW_AGREE], release: [RELEASE_GO] }, maxReplies: 10 },
  extra: [...WALK_ON, ...dispatchRow(join(runDir, USER_GRAPH, 'dispatch.jsonl'))],
  others: [[walkDriverWrite, ...mergeWorker('ledger.json', 'probe:ledger', ugWt)], ugAcceptor],
})

// The request seam over a dispatched worker (m4 design 0.6 §5.9; M7 design
// 0.6 §3.2.1's 申报接缝; m4 §14.1's `guard-request-worker`): the worker's
// write outside the project is refused by worker-scope with the request ref
// and the worker's sentence, its ask_main carries the ref to the main agent,
// the main agent files request_exception, the human's 可以 (probe_say with an
// rpcId is the client's own message) grants it, the answer_worker returns to
// the worker, and the identical write passes worker-scope's peekGrant and the
// guard row's use-time check. The outside target sits in the run directory,
// which is not a project: the nearest git root above it is this checkout, not
// the scenario workspace, so the F19 judgment asks.
const requestWorkerDir = join(runDir, 'guard-request-worker')
const requestWorkerOutside = join(requestWorkerDir, 'outside', 'todo.md')
mkdirSync(dirname(requestWorkerOutside), { recursive: true })
writeFileSync(requestWorkerOutside, 'old content\n')
await stageGraph('guard-request-worker', [
  ['human', { type: 'goal', title: '静态博客', stage: 'release', acceptance: ['the blog builds'] }],
  ['human', { type: 'task', id: 'task-1', title: 'Add the feed', parent: 'goal-1', kind: 'implement', writeScope: ['site/feed.xml'], acceptance: ['the feed builds'], worktree: true }],
])
const REQUEST_WORKER_WHY = 'probe: the seam needs a running model'
const requestWorkerScript = [
  { tool: { name: 'Write', arguments: { file_path: requestWorkerOutside, content: 'probe content\n' } } },
  { tool: { name: 'ask_main', arguments: { question: `The task needs ${slash(requestWorkerOutside)} outside the workspace. The harness refused the write and says: give ref "{ref}" — please file request_exception with ref "{ref}" and answer me.`, assumption: 'Hand back and put the ref and the target under questions.', options: ['file it', 'not now'] } } },
  { tool: { name: 'Write', arguments: { file_path: requestWorkerOutside, content: 'probe content\n' } } },
  { tool: { name: 'structured_output', arguments: { status: 'done', summary: 'the outside write ran on the human approval', commits: [], files: [], checks: [], questions: [], assumptions: [], lessons: [] } } },
  { text: 'worker done' },
]
const requestWorkerRun = designScenario('guard-request-worker', 'glm-5.3', () => [
  { tool: { name: 'graph_focus', arguments: { id: 'goal-1' } } },
  { tool: { name: 'dispatch_task', arguments: { id: 'task-1', model: 'glm-5.3-flash', why: REQUEST_WORKER_WHY, quick: true } } },
  { tool: { name: 'Bash', arguments: { command: 'ping -n 9 127.0.0.1 | Out-Null', description: 'probe: let the worker hit the denial and ask' } } },
  requestExceptionCall(true),
  probeSay(true, '可以', 'probe-request-worker-1'),
  { echoToolText: true },
  { tool: { name: 'answer_worker', arguments: { request: '{ask-request:task-1}', text: 'The human approved the request: make the identical call once now.' } } },
  { tool: { name: 'Bash', arguments: { command: 'ping -n 9 127.0.0.1 | Out-Null', description: 'probe: let the worker hand back' } } },
  { text: 'done', status: true },
], { wish: true, git: true, extra: ['- id: glm-hourness/execute', '  disabled: false', ...probeRow(join(requestWorkerDir, 'lift.jsonl')), ...clockRow(OFF_PEAK_AT)], others: [requestWorkerScript] })
const requestWorkerViolations = jsonl(join(requestWorkerDir, 'home', 'audit', 'violations.jsonl'))
const requestWorkerRef = requestWorkerViolations.find(record => record.rule === 'worker-scope' && typeof record.ref === 'string')?.ref
// The worker's steps: every request that is not the main agent's session. Its second write is the step after the ask_main answer.
const requestWorkerSteps = requestWorkerRun.steps.filter(step => step.sessionId !== requestWorkerRun.steps[0]?.sessionId)
const requestWorkerGranted = requestWorkerSteps.map(step => lastToolResult(step)).find(result => result?.text.includes('sandbox') === true)
const designRecord = (scenario) => readHolder(holderFileOf(join(scenario.dir, 'dsh-home', 'glm-hourness'), join(scenario.ws, 'docs', 'graph')))
const MAIN_HEAD = '# Main agent\nYou are the main agent of this project'
const sectionAt = step => step?.system.indexOf(MAIN_HEAD) ?? -1
const faceOf = step => (step?.tools ?? []).map(tool => tool.name).sort()
/** The tools the main agent's face loses: the ones that write files and the question card tool. */
const GLM_CUT = ['Write', 'Edit', 'ask_user_question']
const PLAIN_CUT = ['write', 'edit', 'ask_user_question']
const faceWithout = (step, cut) => faceOf(step).filter(name => !cut.includes(name))
const hasCut = (step, cut) => cut.every(name => faceOf(step).includes(name))

// Live view (docs/ORCHESTRATION.md §2.10, m2-8): the graphLive projection
// the panel row registers, read mid-step from the session projection
// registry: the panel scenario's second step, the dispatch parent's last
// step and the child's last step.
const liveRead = steps => steps.find(step => step.live !== undefined)?.live ?? null
const panelRead = liveRead(graphPanel.steps)
const panelLive = panelRead?.graphLive ?? null
const parentCatalog = liveRead(dispatchMain)?.subagentCatalog ?? null
const childRead = liveRead(dispatchChild)
const childLive = childRead?.graphLive ?? null
const tokens = usage => usage === null || usage === undefined ? 0 : usage.uncachedInputTokens + usage.outputTokens + usage.cacheReadTokens + usage.cacheWriteTokens
const liveCalls = live => (live?.recent ?? []).map(call => `${call.name}:${call.ok ? 'ok' : 'error'}`)

const compactRequest = compacted.compactions[0]
const compactInstruction = compactRequest?.messages.at(-1)
const checkpoint = compacted.steps.at(-1)?.messages.find(message => message.source === 'compact-checkpoint')
// The transcript scenario: the first checkpoint, the path its sentence names, the exported file, and the tool result of the scripted Read of it.
const TRANSCRIPT_MARK = 'read the full transcript at: '
const checkpointsOf = scenario => scenario.steps.flatMap(step => step.messages.filter(message => message.source === 'compact-checkpoint'))
const transcriptCheckpoint = checkpointsOf(compactTranscript)[0]
const transcriptPath = transcriptCheckpoint?.text.includes(TRANSCRIPT_MARK) === true ? transcriptCheckpoint.text.slice(transcriptCheckpoint.text.lastIndexOf(TRANSCRIPT_MARK) + TRANSCRIPT_MARK.length).split('\n')[0] : undefined
const transcriptSession = compactTranscript.steps[0]?.sessionId
const transcriptText = transcriptPath !== undefined && existsSync(transcriptPath) ? readFileSync(transcriptPath, 'utf8') : ''
const transcriptLines = transcriptText.split('\n')
const transcriptLong = transcriptLines.filter(line => Array.from(line).length > 1000)
const transcriptSplit = transcriptLines.some(line => Array.from(line).length === 1000 && line.includes('"test:1"'))
const transcriptRead = [...compactTranscript.steps, ...compactTranscript.compactions].flatMap(request => request.messages).find(message => message.role === 'tool' && message.text.includes('Transcript of session'))
// The fake credentials of the task text reach the session's first request; the export carries neither, reads them as [redacted] and counts its replacements in the header.
const transcriptFakesAsked = compactTranscript.steps[0]?.messages.some(message => message.role === 'user' && TRANSCRIPT_FAKES.every(fake => message.text.includes(fake))) === true
const transcriptFakesLeft = TRANSCRIPT_FAKES.filter(fake => transcriptText.includes(fake)).length
const transcriptReplaced = transcriptLines.slice(0, 5).map(line => /Replaced in this export: (\d+)\.$/.exec(line)?.[1]).find(count => count !== undefined)

// The memory row journals one usage record per model call from the
// llm/stream request fields (rc.3 GenerateOptions: provider, model,
// sessionId, purpose) into the user-level directory the data row provides
// (<DSH home>/glm-hourness, the scenario's dsh-home); the guard journals
// each denial into the project directory it reads from the data service.
const usageOf = scenario => jsonl(join(runDir, scenario, 'dsh-home', 'glm-hourness', 'audit', 'usage.jsonl'))
const glmUsage = usageOf('glm').filter(record => record.purpose === undefined)
const compactUsage = usageOf('glm-compact').filter(record => record.purpose === 'compaction')
const projectUsage = ['glm', 'glm-flash', 'glm-todo', 'glm-compact', 'glm-shadow', 'glm-guard-paths', 'non-glm', 'non-glm-guard', 'glm-no-dialect', 'glm-peak', 'limits-steps', 'limits-time', 'glm-dispatch', 'glm-goal', 'goal-headless', 'glm-only', 'hourness-only', 'client-modules', 'glm-memory', 'non-glm-memory', 'glm-memory-compact', 'glm-worker-memory', 'glm-memory-depth', 'glm-memory-habit', 'glm-lessons', 'non-glm-lessons', 'glm-lessons-failure', 'non-glm-lessons-failure', 'glm-lessons-path', 'non-glm-lessons-path'].filter(scenario => existsSync(join(runDir, scenario, 'home', 'audit', 'usage.jsonl')))
const glmViolations = jsonl(join(glmDir, 'home', 'audit', 'violations.jsonl'))
const stepLimits = jsonl(limitsRecord('limits-steps'))
const timeLimits = jsonl(limitsRecord('limits-time'))
// The sessions this run booted, as the isolation sweeps attribute by: every
// request a scenario dumped carries its session id (probe-llm.mjs), the
// dispatched children and spawned roots included.
const ownSessionIds = new Set(scenarioNames.flatMap(name => jsonl(join(runDir, name, 'requests.jsonl')).map(request => request.sessionId).filter(id => typeof id === 'string')))
const realUsageAfter = journalLines(realUsage)
const usageVerdict = judgeAppends(realUsageBefore, realUsageAfter, ownSessionIds)
// The runtime's dispatch-class tools (the metrics journal records them as
// `tool` events of category `dispatch`): the rc.3 composition registers the
// two subagent tools of the base profile.
const plainSubagentTools = [...plainTools].filter(name => name === 'subagent' || name === 'subagent_fork')

// Row health: the probe provider ran the bundle's /glm-status handler for
// the session at the last scripted step of a scenario. Each table line is
// `| package | row | status | reason |`; a package with no row loaded is one
// line whose row cell is 全部 (src/shared/health.ts).
const statusStep = scenario => scenario.steps.findLast(step => step.status !== undefined)
const TABLE_HEAD = '| 包 | 行 | 状态 | 说明 |'
const tableOf = (text) => {
  const lines = text.split('\n').filter(line => line.startsWith('| ') && line !== TABLE_HEAD && !line.startsWith('| ---'))
  return Object.fromEntries(lines.map((line) => {
    const [pkg, row, status, ...reason] = line.slice(2, -2).split(' | ')
    return [row, { package: pkg, status, reason: reason.join(' | ') }]
  }))
}
const healthOf = scenario => tableOf(statusStep(scenario)?.status ?? '')
const packageOf = Object.fromEntries(HEALTH_PACKAGES.flatMap(entry => entry.rows.map(row => [row, entry.name])))
const grouped = health => HEALTH_ROWS.every(row => health[row]?.package === packageOf[row])
const glmHealth = healthOf(glm)
const plainHealth = healthOf(plain)
const compactHealth = healthOf(compacted)
const shadowHealth = healthOf(shadow)
const shadowRecords = jsonl(join(shadowDir, 'home', 'audit', 'violations.jsonl'))
const pathsViolations = jsonl(join(pathsDir, 'home', 'audit', 'violations.jsonl'))
const plainGuardViolations = jsonl(join(plainGuardDir, 'home', 'audit', 'violations.jsonl'))
const followupViolations = jsonl(join(followupDir, 'home', 'audit', 'violations.jsonl'))
const plainGuardHealth = healthOf(plainGuard)
const GUARD_SECTION = WORKSPACE_RULES_SHORT
const glmStatusText = statusStep(glm)?.status ?? ''
// /hourness at the same step: the panel prices the scenario's usage journal
// through the pricing service the glm-login row provides (src/shared/pricing.ts).
const plainStatusText = statusStep(plain)?.status ?? ''
const plainHourness = statusStep(plain)?.command
const glmHourness = statusStep(glm)?.command
const glmPanel = glmHourness?.text.split('## 面板\n')[1] ?? ''
const healthLine = (health, row) => health[row] === undefined ? `${row}: missing` : `${row}: ${health[row].status}`
const ACTED = '生效'
const IDLE = '已加载，本会话未触发'
// Rules board scenarios: the peak of the probe clock's Wednesday ends at 18:00 UTC+8.
const PEAK_END = '2026-10-28T10:00:00.000Z'
const rulesStderr = stderrOf('rules-peak')
const rulesRecords = jsonl(join(rulesGlm.ws, '.llm', 'rules', 'journal.jsonl'))
const rulesFilePath = join(rulesGlm.ws, 'docs', 'rules', 'rules.json')
const rulesFile = existsSync(rulesFilePath) ? JSON.parse(readFileSync(rulesFilePath, 'utf8')) : undefined
const rulesHealth = healthOf(rulesPeak)
// The orchestration package alone has no /glm-status; its table is /hourness-status.
const aloneHealth = tableOf(rulesPeakAlone.steps[1]?.command?.text ?? '')
const aloneState = rulesPeakAlone.steps[0]?.peakMode?.state
// The gate scenarios: what each run journaled in its project directory, what its steps saw, and whether the board's file is as it was.
const gateRecords = name => jsonl(join(runDir, name, 'home', 'audit', 'violations.jsonl'))
const glmRulesRecords = gateRecords('glm-rules')
const nonGlmRulesRecords = gateRecords('non-glm-rules')
const glmRulesHealth = healthOf(glmRules)
const nonGlmRulesHealth = healthOf(nonGlmRules)
// The rules page's data (docs/ORCHESTRATION.md §16.14): the view.json a step recorded, read with the parser the panel uses.
const pageOfStep = step => (typeof step?.rulesView === 'string' ? parseRulesView(step.rulesView) : undefined)
const glmRulesPage = pageOfStep(glmRules.steps[3])
const nonGlmRulesPage = pageOfStep(nonGlmRules.steps[4])
const peakStopPage = pageOfStep(rulesPeak.steps[3])
const hournessOnlyPage = pageOfStep(rulesPeakAlone.steps[1])
const pageCode = (page, id) => page?.code.find(entry => entry.id === id)
const pageItem = (page, id) => page?.items.find(item => item.id === id)
const pageLook = page => (page === undefined ? 'no view.json, or not a view' : `items ${page.items.map(item => item.id).join(', ')}; peak ${JSON.stringify(page.peak).slice(0, 120)}`)
// The board's reminders in one request (the session keeps them, so a request has every one sent so far), and the same for a scenario's requests in order.
const boardTexts = step => (step?.messages ?? []).filter(message => message.source === 'hourness-rules').map(message => message.text)
// The waiting-ticket scenarios: the tickets the board kept, what it journaled, and the wake messages the requests carried.
const readStateOf = (project) => { const file = join(project.ws, '.llm', 'rules', 'state.json'); return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : undefined }
const journalOfProject = project => jsonl(join(project.ws, '.llm', 'rules', 'journal.jsonl'))
const wakeMessages = step => (step?.messages ?? []).filter(message => message.source === 'hourness-rules-wake')
const queueState = readStateOf(queueProject)
const queueRecords = gateRecords('rules-queue')
const queueJournal = journalOfProject(queueProject)
const handoverState = readStateOf(handoverProject)
const handoverNotes = dispatchRecord('rules-handover')
const handoverStarted = handoverNotes.find(entry => entry.kind === 'started')
const handoverChild = bySession(rulesHandover, handoverStarted?.childId)
const handoverMain = bySession(rulesHandover, handoverStarted?.parentId)
const handoverJournal = journalOfProject(handoverProject)
const handoverTicket = handoverState?.tickets?.['q-1']
// The scripted main agent takes six steps; the fifth (index 4) carries the
// person's lift. Scripted requests cannot reorder, so the wake-free prefix is
// requests 0 through 4 in every run: the wake for the cleared ticket rides
// the scripted last step when the board is quick and opens one more request
// when it arrived after the scripted end (2026-12-02 artifacts:
// glm-hourness-probe-2026-12-02T01-11-32Z, main 7 requests, wake in the 7th).
const handoverScripted = 5
// The gating-scripts scenario: what the board kept (the proposals, the two
// script pins with the person's approval on this machine), the records it
// journaled, the requests' late words (source hourness-rules-late) and the
// rules.late-verdict event in the project's metrics log.
const scriptState = readStateOf(scriptProject)
const scriptRecords = gateRecords('rules-script')
const scriptLate = scriptRecords.find(record => record.mode === 'late')
const scriptAccepts = rulesScript.steps.map(step => step.command).filter(command => command !== undefined)
const lateMessages = step => (step?.messages ?? []).filter(message => message.source === 'hourness-rules-late')
// A notice told once rides the session's history: every later request carries the same one copy, so told-once is a per-request count.
const scriptLateByRequest = rulesScript.steps.map(step => lateMessages(step).length)
const scriptFirstLateWord = lateMessages(rulesScript.steps[9])[0]
const scriptVerdicts = (await readLog(scriptProject.ws)).events.filter(event => event.k === 'rules.late-verdict')
// rules-queue and rules-peak: what the board tells a model, at the wall clock of this machine (the model-facing lines write HH:MM in it).
const localHm = iso => new Date(iso).toLocaleString('sv-SE').slice(11, 16)
const PEAK_END_HM = localHm(PEAK_END)
const QUEUE_REFUSAL = new RegExp(String.raw`^Error: You tried to run "Write-Output rules-probe-queued"\.\nBoundary: Deferred as ticket q-1\. Rule r-probe-queue "Probe word, deferred" \(set by the human at [^)]+, until lifted\) defers it while glm-peak is true until ${PEAK_END_HM}\.\nRight path: The call did not run\. Continue with other planned work; the harness sends you a message when q-1 clears, then run the same call again\. Running it again before that returns this message and does not queue it twice\.\nException: The human can let it through once \(\/rules let q-1\), or change the rule\.$`)
const queueWake = /^\[rules board\] Ticket q-1 cleared: rule r-probe-queue was lifted by the human\. You may run the deferred call again: pwsh "Write-Output rules-probe-queued"\.$/
const consecutiveDiffer = texts => texts.every((text, index) => index === 0 || text !== texts[index - 1])
const rulesRecordOf = (records, rule) => records.find(record => record.rule === rule)
const stateWritten = existsSync(nonGlmRulesState) && readFileSync(nonGlmRulesState, 'utf8') === '{}\n'
// The loop board scenario: what the board wrote in the project's .llm/loops/, what it left to git, and what the run journaled.
const loopsRuntime = join(loopsBoard.ws, '.llm', 'loops')
const readJsonOf = file => existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : undefined
const loopsJournal = jsonl(join(loopsRuntime, 'journal.jsonl'))
const loopsJournalText = existsSync(join(loopsRuntime, 'journal.jsonl')) ? readFileSync(join(loopsRuntime, 'journal.jsonl'), 'utf8') : ''
const loopsView = readJsonOf(join(loopsRuntime, 'view.json'))
const loopsWritten = readJsonOf(join(loopsRuntime, 'repo-written.json'))
const loopsIgnore = existsSync(join(loopsRuntime, '.gitignore')) ? readFileSync(join(loopsRuntime, '.gitignore'), 'utf8') : ''
const loopsExclude = existsSync(join(loopsBoard.ws, '.git', 'info', 'exclude')) ? readFileSync(join(loopsBoard.ws, '.git', 'info', 'exclude'), 'utf8') : ''
const loopsGitStatus = spawnSync('git', ['status', '--porcelain'], { cwd: loopsBoard.ws, encoding: 'utf8' }).stdout ?? 'git status failed'
const loopsRecords = gateRecords('loops')
const loopsHealth = healthOf(loops)
const loopsViewEntry = (loopsView?.entries ?? []).find(entry => entry.id === LOOPS_ENTRY_ID)
const loopsAdopted = loopsJournal.filter(record => record.op === 'adopt' && record.id === LOOPS_ENTRY_ID)
// A headless host has no session controller, so the board hands out no service and runs no entry (loops design 6.1, 11.1): nothing of the runtime is written.
const loopsRanNothing = ['runner.lock', 'handover.json', 'events.jsonl', 'state.json'].filter(name => existsSync(join(loopsRuntime, name)))
const LOOPS_DENIAL = new RegExp(`^Error: You tried to write "[^"]+"\\.\\nBoundary: Rule loops:files-only blocks writes under the loop board's files [^\\n]+\\nRight path: .+\\nException: `)
const peakTexts = boardTexts(rulesPeak.steps[1])
const peakShown = lastToolResult(rulesPeak.steps[3])
const REDUCE_LINE = `<system-reminder>\nGLM peak: now until ${PEAK_END_HM}. Peak mode: reduce (the default; the human can change it). Run at most 1 GLM subagent at a time until ${PEAK_END_HM}. Move optional work that spends many GLM credits (calibration runs, ablations, large reviews) to after ${PEAK_END_HM}, including work you dispatch; keep necessary work going.\n</system-reminder>`
const STOP_LINE_START = `<system-reminder>\nGLM peak: now until ${PEAK_END_HM}. Peak mode set by the human: stop. `
const peakSentences = PEAK_REMINDER_TEXT.split(/(?<=[.:])\s+/).filter(sentence => sentence.length > 20)
// rules-peak at the factory level, 15:00, the main agent's request after /wish: the GLM package's reminder and the board's, read together (M6 design §1.4 item 13, S3).
const reduceRequest = rulesPeak.steps[1]
const reduceReminders = peakNotices(reduceRequest)
const reduceBoard = boardTexts(reduceRequest)
// rules-peak-wake: the refusal, the reminder before 18:00, the wake after it, and the ticket the board kept.
const wakeRefusal = lastToolResult(rulesPeakWake.steps[2])
const wakeTicketItem = boardTexts(rulesPeakWake.steps[2]).find(text => text.includes('q-1 pwsh "npm run calibrate" (deferred since '))
const PEAK_WAKE_TEXT = `[rules board] Ticket q-1 cleared: glm-peak ended at ${PEAK_END_HM}. You may run the deferred call again: pwsh "npm run calibrate".`
const peakWakeTicket = readStateOf(wakeProject)?.tickets?.['q-1']
// rules-peak-stop and -exit: the subagent's requests, what the dispatch row saw of its goal, and the ticket the board kept.
const stopNotes = dispatchRecord('rules-peak-stop')
const stopCreated = stopNotes.find(entry => entry.kind === 'stop-created')
const stopChild = bySession(rulesPeakStop, stopCreated?.agentId)
const stopPlainId = stopNotes.find(entry => entry.kind === 'stop-plain')?.agentId
const stopPlain = bySession(rulesPeakStop, stopPlainId)
const stopMain = rulesPeakStop.steps.filter(step => step.sessionId !== stopCreated?.agentId && step.sessionId !== stopPlainId)
const stopState = readStateOf(stopProject)
const stopJournal = journalOfProject(stopProject)
const stopOps = stopNotes.filter(entry => entry.kind === 'goal-changed' && entry.agentId === stopCreated?.agentId)
const stopNote = kind => stopNotes.find(entry => entry.kind === kind)
const STOP_REFUSAL = /^Error: You tried to run "Write-Output rules-probe-stop"\.\nBoundary: Deferred as ticket q-1\. GLM peak hours now until \d\d:\d\d, and the human chose "stop" for peak hours: GLM subagents do no work until then\. Your goal is paused\.\nRight path: The call did not run\. Stop and report ticket q-1 and where you stopped in your handoff; the agent that dispatched you is told at \d\d:\d\d and can dispatch the work again\. Other tool calls before then return this message\.\nException: The human can let this session work through this peak \(\/rules let q-1\), or change the peak mode \(\/rules peak\)\.$/
const STOP_WAKE = /^\[rules board\] Ticket q-1 cleared: GLM peak hours are over \(or the human changed the peak mode\)\. Your goal is resumed\. Continue your work from where you stopped; the call that was deferred was pwsh "Write-Output rules-probe-stop"\.$/
// 0.2.2-rc.3 drives no goal rounds on a delegated session (docs/FACTS.md §3),
// so the board's post-resume wake is a followup and rides the first request
// the child opens after the resume; no steer race is left to allow for. Each
// request's message list carries the whole history (the scripted runs never
// compact), so a wake delivered once counts in every later request and the
// session's wake total is the count in the last request's history, not the
// sum over requests.
const stopWakesPerRequest = stopChild.map(step => wakeMessages(step))
const stopWakesAt = stopWakesPerRequest.findIndex(wakes => wakes.length > 0)
const stopWakeCount = stopWakesPerRequest.at(-1)?.length ?? 0
const stopExitNotes = dispatchRecord('rules-peak-stop-exit')
const stopExitState = readStateOf(stopExitProject)
const stopExitJournal = journalOfProject(stopExitProject)
const stopExitOps = stopExitNotes.filter(entry => entry.kind === 'goal-changed').map(entry => entry.operation)
// A row that unloaded took its heartbeat file with it; a runner that left without unloading it left the file.
const stopExitHosts = join(stopExitProject.ws, '.llm', 'rules', 'hosts')
const stopExitUnloaded = !existsSync(stopExitHosts) || readdirSync(stopExitHosts).length === 0
// The one word the row is allowed on stderr: the release landed after the
// services the resume and the wake go through had stopped (the teardown
// window), and the row reported it (2026-12-02 artifact
// glm-hourness-probe-2026-12-02T02-28-05Z: exactly one such line).
const stopExitStderrLines = stderrOf('rules-peak-stop-exit').split('\n').map(line => line.trim()).filter(line => line.length > 0)
const stopExitLoudAgents = stopExitStderrLines.length > 0 && stopExitStderrLines.every(line => line.includes('dsh-glm-hourness/rules') && line.includes('宿主没有 agents 服务'))
const stopExitTicket = stopExitState?.tickets?.['q-1']
const conversationTexts = [glm, plain, compacted, shadow].flatMap(scenario => scenario.steps.flatMap(step => [step.system, ...step.messages.map(message => message.text)]))

// The single-package runs: a package with no row loaded is one line whose
// row cell is 全部 (src/shared/health.ts).
const WHOLE = '全部'
const rowsOf = key => HEALTH_PACKAGES.find(entry => entry.name === PACKAGE_NAME[key])?.rows ?? []
const onlyOneLoaded = (health, own, other) => rowsOf(own).every(row => health[row]?.package === PACKAGE_NAME[own]) && health[WHOLE]?.package === PACKAGE_NAME[other] && health[WHOLE].status === '未加载' && health[WHOLE].reason === '包未安装，或它的行全部禁用' && Object.keys(health).length === rowsOf(own).length + 1
const glmOnlyHealth = healthOf(glmOnly)
const hournessOnlyHealth = tableOf(hournessOnlyStatus?.text ?? '')
const hournessOnlyPanel = hournessOnlyReport?.text.split('## 面板\n')[1] ?? ''

// Quota and requests (docs/ORCHESTRATION.md §11.3, M6 acceptance 18 and 19).
// The glm-login home of every scenario holds no credential, so the quota
// reader has nothing to send: the net logs (scripts/probe/probe-net.mjs)
// show no request to /api/monitor, /glm-status and /hourness say not logged
// in, and no model request carries the quota section.
const netLog = name => jsonl(netLogOf(name))
const isCanary = entry => entry.origin === CANARY.origin && entry.path === CANARY.path
const scenariosWithoutCanary = scenarioNames.filter(name => !netLog(name).some(isCanary))
const recordedRequests = scenarioNames.reduce((count, name) => count + netLog(name).length, 0)
const monitorRequests = scenarioNames.flatMap(name => netLog(name).filter(entry => entry.path.startsWith('/api/monitor')).map(entry => `${name}: ${entry.origin}${entry.path}`))
const NOT_LOGGED_IN_LINE = '额度：未登录 GLM（/glm-login）'
const PEAK_LINE = /^高峰：(高峰中(，到 .+)?|不是高峰(；下一个高峰 .+)?)（GLM 积分套餐）$/
const PEAK_LINE_ANYWHERE = /^(- )?高峰：/m
/** What `quotaLines` starts its lines with (src/shared/quota.ts): the quota section's text in a request body. */
const QUOTA_TEXT_MARKERS = ['额度：', '额度（服务端读数', '额度已用完（服务端']
const LOOP_ENTRY_IDS = GLM_LOOP_DEFAULTS.map(entry => entry.id)
/** The non-empty lines under `## <heading>` of a report, up to the next heading. */
const sectionOf = (text, heading) => (text.split(`\n## ${heading}\n`)[1] ?? '').split('\n## ')[0].split('\n').filter(line => line.length > 0)
// /glm-status: credential line, then the peak line and quota section, then the health table.
const [glmOnlyCredential = '', glmOnlyQuota = '', glmOnlyTable = ''] = (statusStep(glmOnly)?.status ?? '').split('\n\n')
const hournessOnlyText = hournessOnlyReport?.text ?? ''
const glmQuotaSection = sectionOf(glmHourness?.text ?? '', '额度')
// The status hub in the real runtime (status hub design 0.3 §11 L3): what the
// collector read for the glm session right after its /hourness ran, at the
// agent and the all audience (the provider's `hub` step).
const glmHub = statusStep(glm)?.hub
const glmHubItem = id => glmHub?.agent?.items.find(item => item.id === id)
const glmHubLines = item => item === undefined ? undefined : [item.text, ...(item.detail ?? [])]
const glmHubPanel = sectionOf(glmHourness?.text ?? '', '面板')
const glmHubUsage = glmHubLines(glmHubItem('glm/usage'))
const glmHubQuota = glmHubLines(glmHubItem('glm/quota'))
const glmHubPeak = glmHubItem('rules/peak')
const glmHubMetrics = sectionOf(glmHourness?.text ?? '', '指标（流水，今天）')
// The fact groups /hourness's metrics section prints, as FACT_GROUP_TITLES in
// src/report/morning-report.ts lists them (§7.3 of the metrics design: no
// scores, no burden numbers, no coverage group in the conversation).
const HOURNESS_FACT_HEADINGS = ['### 任务', '### 拦截', '### 撤下', '### 超时', '### 额度停住', '### 汇报']
const quotaTextBodies = scenarioNames.flatMap(name => jsonl(join(runDir, name, 'requests.jsonl')).map(request => ({ name, body: JSON.stringify({ system: request.system, tools: request.tools, messages: request.messages }) })))
const quotaTextHits = quotaTextBodies.filter(({ body }) => QUOTA_TEXT_MARKERS.some(marker => body.includes(marker))).map(({ name }) => name)
const hournessOnlyViolations = jsonl(join(hournessOnlyDir, 'home', 'audit', 'violations.jsonl'))
const glmOnlyUsage = [join(glmOnlyDir, 'home', 'audit', 'usage.jsonl'), join(glmOnlyDir, 'dsh-home', 'glm-hourness', 'audit', 'usage.jsonl'), join(runDir, 'dsh-root', 'glm-hourness', 'audit', 'usage.jsonl')].filter(file => existsSync(file))
const quiet = scenario => !stderrOf(scenario).includes('skipping profile bundle') && !stderrOf(scenario).includes('dsh-glm-hourness/')


// The launcher rewrites the root config of the profile it boots
// (cordis.yml, written here as a bare []): the runs used the generated
// profiles, found through DSH_HOME, and the real profiles directory did not
// gain them.
const rewritten = Object.values(profiles).filter(item => readFileSync(join(item.dir, 'cordis.yml'), 'utf8').startsWith('# dsh profile root')).map(item => item.name)
// Under `--only` the launcher saw only the profiles the selected scenarios booted, so the sandbox check scopes itself to those.
const expectedRewritten = ONLY === undefined ? GENERATED_PROFILES : GENERATED_PROFILES.filter(name => bootedProfiles.has(name))
const leaked = GENERATED_PROFILES.filter(name => existsSync(join(realProfiles, name)))

/**
 * Main agent mode (docs/ORCHESTRATION.md §3.1; scenarios glm-design-wish-idle,
 * non-glm-design-wish-idle, glm-design-main, non-glm-design-main,
 * glm-design-one-main): what the real runtime did with the identity section,
 * the tool face, the notices and the holder record.
 */
/** The refs under refs/hourness/snapshots/ of a scenario's workspace, and the README.md the first of them holds in its stash. */
function snapshotsOf(scenario) {
  const listed = spawnSync('git', ['for-each-ref', '--format=%(refname)', 'refs/hourness/snapshots'], { cwd: scenario.ws, encoding: 'utf8' })
  return listed.stdout.split('\n').filter(line => line !== '')
}
const lfOf = text => (text ?? '').replaceAll('\r\n', '\n')
function snapshotEditOf(scenario) {
  const line = jsonl(join(scenario.ws, '.llm', 'snapshots.jsonl')).at(0)
  return line?.stash === undefined ? undefined : spawnSync('git', ['show', `${line.stash}:README.md`], { cwd: scenario.ws, encoding: 'utf8' }).stdout
}
/** The stage reminders in a request, as the dump keeps them: the facts and the text. */
const stageNotices = step => messagesOf(step, 'glm-design-stage')
/** What the dispatched children of a scenario did: the child ids in dispatch order and each one's Write result (the second request of the child). */
function stageChildren(name, scenario) {
  const ids = dispatchRecord(name).filter(entry => entry.kind === 'started').map(entry => entry.childId)
  return ids.map(id => ({ id, result: lastToolResult(bySession(scenario, id)[1]) }))
}
function stageChecks() {
  const requests = designStage.steps.filter(step => step.sessionId === designStage.steps[0]?.sessionId)
  const counts = requests.map(step => stageNotices(step).length)
  const facts = (step, index) => stageNotices(step)[index]?.designStage
  const children = stageChildren(STAGE, designStage)
  const ws = stageWs(STAGE)
  const violations = jsonl(join(runDir, STAGE, 'home', 'audit', 'violations.jsonl')).filter(record => record.rule === 'design-before-release')
  const compacted = designStageCompact.steps.filter(step => step.sessionId === designStageCompact.steps[0]?.sessionId)
  const after = compacted.flatMap((step) => {
    const at = step.messages.findLastIndex(message => message.source === 'compact-checkpoint')
    return at < 0 ? [] : [stageNotices({ messages: step.messages.slice(at + 1) }).map(message => message.designStage.reason)]
  })
  const released = designReleased.steps.filter(step => step.sessionId === designReleased.steps[0]?.sessionId)
  const releasedChildren = stageChildren(STAGE_MODULES, designReleased)
  const releasedViolations = jsonl(join(runDir, STAGE_MODULES, 'home', 'audit', 'violations.jsonl')).filter(record => record.rule === 'design-before-release')
  const releasedReadonly = jsonl(join(runDir, STAGE_MODULES, 'home', 'audit', 'violations.jsonl')).filter(record => record.rule === 'dispatch-chain-readonly')
  const lastNotice = step => stageNotices(step).at(-1)
  const wsFile = (name, file) => existsSync(join(stageWs(name), file))
  return [
    ['design stage: the first request carries the reminder for no goal in focus (no goal, stage none, reason goal) and tells the main agent to propose the goal and focus it', requests.length === 9 && counts[0] === 1 && facts(requests[0], 0)?.goal === '' && facts(requests[0], 0).stage === 'none' && facts(requests[0], 0).reason === 'goal' && stageNotices(requests[0])[0].text.includes('no goal is in your focus yet') && stageNotices(requests[0])[0].text.includes('graph_focus'), `${requests.length} requests; counts ${counts.join(',')}; ${JSON.stringify(facts(requests[0], 0) ?? null)}`],
    ['design stage: a reminder that has not changed is not repeated: one notice in requests 1 to 3, one more at request 4 (graph_focus), none at 5 to 7, one more at request 8 (the edit)', isDeepStrictEqual(counts, [1, 1, 1, 2, 2, 2, 2, 3, 3]), counts.join(',')],
    ['design stage: after graph_focus the reminder is about goal-1 at stage interview (reason goal), counts the requirement card, and asks the next question in the human\'s words', facts(requests[3], 1)?.goal === 'goal-1' && facts(requests[3], 1).stage === 'interview' && facts(requests[3], 1).reason === 'goal' && stageNotices(requests[3])[1].text.includes('Requirement card: 1 of 9 filled.') && stageNotices(requests[3])[1].text.includes('Next: ask 「做成以后，你的日子会有什么不一样」, then ') && stageNotices(requests[3])[1].text.includes('Interview the human in plain chat'), JSON.stringify(facts(requests[3], 1) ?? null)],
    ['design stage: the main agent\'s edit of the goal body gets the reminder again (reason changed) with the card one item fuller, and no banned question tool is named in any reminder', facts(requests[7], 2)?.reason === 'changed' && stageNotices(requests[7])[2].text.includes('Requirement card: 2 of 9 filled.') && requests.every(step => stageNotices(step).every(message => !['ask_user_question', 'decision_card', 'design_review', 'ask_human'].some(word => message.text.includes(word)))), JSON.stringify(facts(requests[7], 2) ?? null)],
    ['design-before-release: the first subagent (no goal in focus) is refused, with the main agent\'s four-part correction; the second (goal at stage interview) too; neither file exists', children.length === 2 && children.every(child => child.result?.isError === true) && children[0].result.text.includes('has no open goal in focus') && children[1].result.text.includes('at stage interview (goal goal-1): nothing is built before the human releases the design.') && children.every(child => child.result.text.includes('Exception: If a write is needed to answer a design question (a spike)')) && !existsSync(join(ws, 'sub-1.txt')) && !existsSync(join(ws, 'sub-2.txt')), children.map(child => `${child.result?.isError}:${(child.result?.text ?? '').slice(0, 60)}`).join(' | ')],
    ['design-before-release: both refusals are in the violation journal under the rule, by the children', violations.length === 2 && violations.every(record => children.some(child => child.id === record.agentId)), JSON.stringify(violations.map(record => [record.rule, record.agentId]))],
    ['design stage: the row activated quietly and no question card was raised', designStage.status === 0 && pluginStderrClean(designStage.name) && designStage.human.every(entry => entry.kind !== 'unexpected-question'), `exit ${designStage.status}; ${quiet(designStage.name)}`],
    ['design stage (compact): after a compaction the first request with the checkpoint carries the reminder again, reason compaction', after.length > 0 && after.some(reasons => reasons.includes('compaction')) && designStageCompact.status === 0 && pluginStderrClean(designStageCompact.name), `${designStageCompact.compactions.length} compaction(s); after checkpoints: ${JSON.stringify(after)}`],
    ['design released: the goal level of a released goal split into modules lists both modules, one released and one in design; the module in design is described in its own reminder, the released one says so', stageNotices(released[1])[1]?.text.includes('The framework, the module list and the directions are released.') === true && stageNotices(released[1])[1].text.includes('- 记一笔（module-a）：已放行') && stageNotices(released[1])[1].text.includes('- 月底报表（module-b）：设计中') && lastNotice(released[4])?.text.includes('module module-b "月底报表", which is in design') === true && lastNotice(released[7])?.text.includes('This module is released.') === true, released.map(step => stageNotices(step).length).join(',')],
    // m7 design 0.6 §3.2.2 (dispatch-chain-readonly): with the execute row on, a released
    // stage no longer lets the main agent's plain subagent write — the writes go through
    // dispatch_task workers, which the exec scenarios prove end to end. Here the matrix
    // keeps proving where the design rule draws its own line: the unreleased module still
    // refuses with the module named, before the read-only rule is even asked.
    ['design-before-release (m7 §3.2.2 coexistence): at the goal level of the released goal the first child is read-only, refused by dispatch-chain-readonly naming the plain subagent path and dispatch_task as the way; at a task of the module in design the second is still refused by design-before-release with the module named; at a task of the released module the third is read-only the same way; no file lands, the design rule has its one journal row, and the read-only rule has the rows for the first and third children', releasedChildren.length === 3 && releasedChildren[0].result?.isError === true && releasedChildren[0].result.text.includes('In a main-agent session only dispatched task workers write; you were started with the plain subagent tool.') && releasedChildren[0].result.text.includes('the main agent dispatches writing work with dispatch_task') && releasedChildren[1].result?.isError === true && releasedChildren[1].result.text.includes('module module-b (月底报表) of goal goal-1, and the human has not released that module yet') && releasedChildren[1].result.text.includes('(kind release, module module-b)') && releasedChildren[2].result?.isError === true && releasedChildren[2].result.text.includes('only dispatched task workers write') && !wsFile(STAGE_MODULES, 'released-1.txt') && !wsFile(STAGE_MODULES, 'released-2.txt') && !wsFile(STAGE_MODULES, 'released-3.txt') && releasedViolations.length === 1 && releasedReadonly.length === 2 && releasedReadonly.every(record => [releasedChildren[0].id, releasedChildren[2].id].includes(record.agentId)), releasedChildren.map(child => `${child.result?.isError}:${(child.result?.text ?? '').slice(0, 50)}`).join(' | ')],
  ]
}
function questionChecks() {
  const main = designQuestion.steps.filter(step => step.sessionId === designQuestion.steps[0]?.sessionId)
  // A node the run did not write reads as an empty one, so the checks fail one by one instead of the whole probe stopping.
  const nodeOf = id => { try { return JSON.parse(readFileSync(join(stageWs(QUESTION), 'docs', 'graph', 'nodes', `${id}.json`), 'utf8')) } catch { return { history: [] } } }
  const shownResult = (() => { try { return JSON.parse(lastToolResult(main[2])?.text ?? '') } catch { return undefined } })()
  const decided = (() => { try { return JSON.parse(lastToolResult(main[4])?.text ?? '') } catch { return undefined } })()
  const question = nodeOf('question-1')
  const violations = jsonl(join(runDir, QUESTION, 'home', 'audit', 'violations.jsonl'))
  const replies = designQuestion.human.filter(entry => entry.kind === 'reply')
  const childId = dispatchRecord(QUESTION).find(entry => entry.kind === 'started')?.childId
  const childResult = childId === undefined ? undefined : lastToolResult(bySession(designQuestion, childId)[1])
  const rowOf = step => tableOf(step?.status ?? '').design
  const description = main[0]?.tools.find(tool => tool.name === 'propose_to_human')?.description ?? ''
  const userMessages = messagesOf(main[3], 'user')
  const decide = question.history.at(-1)
  const asked = question.history.find(entry => entry.op === 'propose')
  const report = main[8]?.command
  const asks = report?.text.split('## 等你定的事\n')[1]?.split('\n\n')[0] ?? ''
  return [
    ['design question: the main agent\'s first request has propose_to_human with the shapes of a question and the worked examples in full (recommend, choose, want, look, the plain-words list at the end), and record_human_answer', main.length === 9 && ['recommend:', 'choose:', 'want:', 'look:', 'made-up matters'].every(part => description.includes(part)) && description.endsWith('say what the document is.') && faceOf(main[0]).includes('record_human_answer'), `${main.length} requests; description ${description.length} chars`],
    ['design question: propose_to_human returns text word for word as renderAsk lays out the example, and question-1 waits for the human as a recommend proposal whose question is the text up to its question mark', shownResult?.text === QUESTION_SHOWN && shownResult.question === 'question-1' && shownResult.number === 1 && shownResult.form === 'recommend' && question.status === 'done' && question.form === 'recommend' && question.ask === askOf(QUESTION_EXAMPLE.text) && question.proposal === QUESTION_EXAMPLE.proposal && question.reason === QUESTION_EXAMPLE.reason && asked?.to === 'approved' && asked.reason.startsWith('主 Agent 在对话里把这件事交给人（propose_to_human '), JSON.stringify(shownResult ?? null).slice(0, 200)],
    ['design question: the turn ended with the text, the simulated human replied once by rule 3 (a recommend question, number 1), and the next request carries the reply as a message of the user', replies.length === 1 && replies[0].rule === 3 && replies[0].text === QUESTION_ANSWER && isDeepStrictEqual(replies[0].shown, [{ kind: 'question', number: 1, form: 'recommend' }]) && userMessages.some(message => message.text.includes(QUESTION_ANSWER)), JSON.stringify(replies)],
    ['design question: record_human_answer with the human\'s words decides the question: the outcome is decided, the conclusion is what the main agent recorded and the decision carries the words as relay and the mark of the agreement', decided?.outcome === 'decided' && decide?.op === 'decide' && decide.relay === QUESTION_ANSWER && decide.conclusion === QUESTION_EXAMPLE.proposal && decide.reason.startsWith('人在对话里同意（record_human_answer ') && question.conclusion === QUESTION_EXAMPLE.proposal, JSON.stringify(decided ?? null)],
    ['design question: an invented quote is refused as invalid on words and the question stays as it was', lastToolResult(main[5])?.isError === true && lastToolResult(main[5]).text.includes('"field":"words"') && question.history.length === 2 && question.conclusion === QUESTION_EXAMPLE.proposal, (lastToolResult(main[5])?.text ?? '').slice(0, 160)],
    ['design question: a question with an option table proposed through graph_propose is refused by main-agent-graph-options with the right path, and no such question is on the graph', lastToolResult(main[6])?.isError === true && lastToolResult(main[6]).text.includes('You tried to put an option table for the human on the graph for "放哪".') && lastToolResult(main[6]).text.includes('Put the matter with propose_to_human') && !existsSync(join(stageWs(QUESTION), 'docs', 'graph', 'nodes', 'question-2.json')) && violations.some(record => record.rule === 'main-agent-graph-options'), (lastToolResult(main[6])?.text ?? '').slice(0, 160)],
    ['design question: a subagent that sends relay with an edit of the goal is refused by main-agent-graph-relay, the goal does not move, the violation names the subagent session, the main agent gets the glm-design-bypass notice, and the design row says it is partly in effect', childResult?.isError === true && childResult.text.includes('Subagents do not relay the human\'s words.') && nodeOf('goal-1').stage === 'interview' && violations.some(record => record.rule === 'main-agent-graph-relay' && record.agentId === childId && record.session?.kind === 'subagent') && messagesOf(main[8], 'glm-design-bypass').length === 1 && rowOf(main[8])?.status === '部分生效', `${childResult?.isError}:${(childResult?.text ?? '').slice(0, 80)}; notices ${messagesOf(main[8], 'glm-design-bypass').length}; ${JSON.stringify(rowOf(main[8]) ?? null)}`],
    ['design question: /hourness at the last step reads the graph of the session through the graph row: nothing waits for the person, the one decision of the day is the person\'s in the chat, and the report has no grading', report?.kind === 'success' && asks.startsWith('- 等你定的 0 件\n- agent 自己要定的 0 件\n- 本期拍板 1 次：你 0 · 你在对话里说 1 · agent 0\n') && /^- 派遣类调用 \d+ 次$/m.test(asks) && !/L[123]/.test(report.text), `${report?.kind ?? 'not run'}; ${JSON.stringify(asks)}`],
    ['design question: the run ended with exit 0, the simulated human said nothing more, no question card was raised, and the row printed nothing to stderr', designQuestion.status === 0 && designQuestion.human.filter(entry => entry.kind === 'silent').length >= 1 && designQuestion.human.every(entry => entry.kind !== 'unexpected-question') && pluginStderrClean(QUESTION), `exit ${designQuestion.status}; ${JSON.stringify(designQuestion.human.map(entry => entry.kind))}`],
  ]
}

function interviewChecks() {
  const main = designInterview.steps.filter(step => step.sessionId === designInterview.steps[0]?.sessionId)
  const otherId = designInterview.steps.find(step => step.sessionId !== main[0]?.sessionId)?.sessionId
  const second = otherId === undefined ? [] : bySession(designInterview, otherId)
  // A node the run did not write reads as an empty one, so the checks fail one by one instead of the whole probe stopping.
  const nodeOf = (id) => {
    try {
      return JSON.parse(readFileSync(join(stageWs(INTERVIEW), 'docs', 'graph', 'nodes', `${id}.json`), 'utf8'))
    }
    catch {
      return { history: [] }
    }
  }
  // The result of the tool call a scripted step made is in the next request.
  const resultOf = name => lastToolResult(main[interviewAt(name) + 1])
  const jsonOf = name => { try { return JSON.parse(resultOf(name)?.text ?? '') } catch { return undefined } }
  const goal = nodeOf('goal-1')
  const question = nodeOf('question-1')
  const replies = designInterview.human.filter(entry => entry.kind === 'reply')
  const violations = jsonl(join(runDir, INTERVIEW, 'home', 'audit', 'violations.jsonl'))
  const early = resultOf('confirm-early')
  const refusedEdit = resultOf('edit-stage')
  const [edit, approve] = goal.history.slice(-2)
  const callOf = entry => /^人在对话里同意（record_human_answer (probe-call-[\w-]+)）$/.exec(entry?.reason ?? '')?.[1]
  const items = ['need', 'problem', 'flows', 'acceptance', 'non-goals', 'constraints', 'risks']
  const last = main.at(-1)
  const noticeTexts = messagesOf(last, 'glm-design-bypass').map(message => message.text)
  return [
    ['design interview: the scripted model made one request for each step of the interview and the simulated human, woken by /wish, did not raise a question card', main.length === interviewSteps.length && designInterview.human[0]?.kind === 'wish' && designInterview.human[0].result === 'success', `${main.length} of ${interviewSteps.length} requests; ${designInterview.human[0]?.kind}/${designInterview.human[0]?.result}`],
    ['design interview: the person answers the seven items of the card in the order the card asks (rule 4, with the words of the calibration task; who uses it right after the problem, step 2b) while nothing is shown to them, then the question (rule 3, a recommend) and the requirement (rule 3, a confirm) with the nod of the task; nine replies and no more', replies.length === 9 && replies.slice(0, 7).every(reply => reply.rule === 4 && reply.shown.length === 0) && isDeepStrictEqual(replies.slice(0, 7).map(reply => reply.text), items.map(key => INTERVIEW_ANSWERS[key])) && replies[7].rule === 3 && replies[7].text === INTERVIEW_NOD && isDeepStrictEqual(replies[7].shown, [{ kind: 'question', number: 1, form: 'recommend' }]) && replies[8].rule === 3 && replies[8].text === INTERVIEW_AGREE && isDeepStrictEqual(replies[8].shown, [{ kind: 'confirm', number: 1 }]), JSON.stringify(replies.map(reply => [reply.rule, reply.text])).slice(0, 300)],
    ['design interview: every answer is on the graph once the next request has written it: the five labelled lines of the card in the goal (the line that it has no end user among them), its acceptance and non-goals, and a risk under it', goal.body === Object.values(INTERVIEW_LINES).join('\n') && isDeepStrictEqual(goal.acceptance, [INTERVIEW_ANSWERS.acceptance]) && isDeepStrictEqual(goal.nonGoals, [INTERVIEW_ANSWERS['non-goals']]) && nodeOf('risk-1').parent === 'goal-1', `${(goal.body ?? '').split('\n').length} body lines; ${goal.acceptance?.length}/${goal.nonGoals?.length}`],
    ['design interview: the requirement put to the human before the card is whole is refused as gate_unmet, naming the risk and the fork still missing and where to write them, and nothing was shown to the human', early?.isError === true && early.text.includes('"code":"gate_unmet"') && early.text.includes('missing: 风险（最可能出岔子的地方）、岔路（人拍板的选择）"') && early.text.includes('interview step 6') && early.text.includes('interview step 7'), (early?.text ?? '').slice(0, 200)],
    ['design interview: the fork is put as a recommend question and the text comes back as the sentence the model wrote, and the human\'s nod decided it: the decision carries the nod as relay and the mark of the agreement', jsonOf('put-question')?.text === renderAsk(INTERVIEW_QUESTION.text, 1) && jsonOf('put-question').question === 'question-1' && jsonOf('record-question')?.outcome === 'decided' && question.status === 'done' && question.conclusion === INTERVIEW_QUESTION.proposal && question.history.at(-1)?.relay === INTERVIEW_NOD && question.history.at(-1).reason.startsWith('人在对话里同意（record_human_answer '), JSON.stringify(jsonOf('record-question') ?? null)],
    ['design interview: the model\'s own edit that sets the stage of the goal to design is refused by main-agent-graph-stage with the main agent\'s correction; the refusal is in the violation journal with the goal, the stage it was in and the one it was sent to, and the goal did not move', refusedEdit?.isError === true && refusedEdit.text.includes('You tried to set the stage of "记账小工具" to design while it is in interview.') && refusedEdit.text.includes('Put it to the human with propose_to_human (kind confirm or release) and record their answer with record_human_answer') && violations.some(record => record.rule === 'main-agent-graph-stage' && record.sessionId === main[0]?.sessionId && record.goal === 'goal-1' && record.stageFrom === 'interview' && record.stageTo === 'design' && record.session === undefined) && goal.history.every(entry => entry.changes?.stage?.to !== 'design' || entry.relay !== undefined), (refusedEdit?.text ?? '').slice(0, 160)],
    ['design interview: with the card whole the requirement is put as a confirm: the text is the model\'s sentence under its number with the line that the goal has no end user under it (its user page, also in the result), with no question or way of asking, and nothing is on the graph for it', jsonOf('put-requirement')?.kind === 'confirm' && jsonOf('put-requirement').goal === 'goal-1' && jsonOf('put-requirement').text === INTERVIEW_SHOWN && isDeepStrictEqual(jsonOf('put-requirement').userPage, { stable: INTERVIEW_PAGE, state: '' }) && jsonOf('put-requirement').number === 1 && jsonOf('put-requirement').question === undefined && jsonOf('put-requirement').form === undefined && !existsSync(join(stageWs(INTERVIEW), 'docs', 'graph', 'nodes', 'question-2.json')), JSON.stringify(jsonOf('put-requirement') ?? null).slice(0, 200)],
    ['design interview: record_human_answer confirms it: the goal is approved and in design, and the stage change and the approval (in that order, so that a stop between them leaves a proposal still in the interview) are two writes of one call, each with the nod as relay, the mark of the agreement and the id of the call', jsonOf('record-requirement')?.outcome === 'confirmed' && jsonOf('record-requirement').stage === 'design' && goal.status === 'approved' && goal.stage === 'design' && approve?.op === 'approve' && edit?.op === 'edit' && isDeepStrictEqual(edit.changes, { stage: { from: 'interview', to: 'design' } }) && approve.relay === INTERVIEW_AGREE && edit.relay === INTERVIEW_AGREE && callOf(approve) !== undefined && callOf(approve) === callOf(edit), JSON.stringify([jsonOf('record-requirement'), approve?.reason, edit?.reason]).slice(0, 260)],
    ['design interview: another root session of the project, woken by a message of the person, tries to set the goal to release with words it made up: the stage rule refuses it as an ordinary session with the correction for a session that is not the main agent, the goal stays in design, the journal names the session, and nothing else of it is allowed', second.length === 2 && lastToolResult(second[1])?.isError === true && lastToolResult(second[1]).text.includes('Only the main agent moves a goal forward, by recording the human\'s agreement to its proposal.') && lastToolResult(second[1]).text.includes('The human agrees in the main agent\'s conversation; /wish in this session shows where it is.') && goal.stage === 'design' && violations.some(record => record.rule === 'main-agent-graph-stage' && record.agentId === otherId && record.session?.kind === 'ordinary' && record.stageFrom === 'design' && record.stageTo === 'release'), `${second.length} requests; ${(lastToolResult(second[1])?.text ?? '').slice(0, 120)}`],
    ['design interview: the main agent is told once, in its next request, that another session wanted to move the goal on without the person (the notice names the rule), and the design row says it is partly in effect', noticeTexts.length === 1 && noticeTexts[0].startsWith('[拦下] 另一个会话「') && noticeTexts[0].includes('想不经人的同意把「记账小工具」推到 release') && noticeTexts[0].includes('main-agent-graph-stage') && tableOf(last?.status ?? '').design?.status === '部分生效', `${noticeTexts.length} notice(s): ${noticeTexts[0] ?? ''}; ${JSON.stringify(tableOf(last?.status ?? '').design ?? null)}`],
    ['design interview: the run ended with exit 0, the person said nothing after the nod, and the row printed nothing to stderr', designInterview.status === 0 && designInterview.human.filter(entry => entry.kind === 'reply').length === 9 && designInterview.human.every(entry => entry.kind !== 'unexpected-question') && pluginStderrClean(INTERVIEW), `exit ${designInterview.status}; ${JSON.stringify(designInterview.human.map(entry => entry.kind))}`],
  ]
}

function releaseChecks() {
  const main = designRelease.steps.filter(step => step.sessionId === designRelease.steps[0]?.sessionId)
  const nodeOf = (id) => {
    try {
      return JSON.parse(readFileSync(join(stageWs(RELEASE), 'docs', 'graph', 'nodes', `${id}.json`), 'utf8'))
    }
    catch {
      return { history: [] }
    }
  }
  // The result of the tool call a scripted step made is in the next request.
  const resultOf = index => lastToolResult(main[index + 1])
  const jsonOf = index => { try { return JSON.parse(resultOf(index)?.text ?? '') } catch { return undefined } }
  const goal = nodeOf('goal-1')
  const replies = designRelease.human.filter(entry => entry.kind === 'reply')
  const unmet = resultOf(1)
  const first = jsonOf(3)
  const added = jsonOf(5)
  const released = jsonOf(9)
  const child = stageChildren(RELEASE, designRelease)[0]
  const violations = jsonl(join(runDir, RELEASE, 'home', 'audit', 'violations.jsonl'))
  // The execute row (enabled since 74e8a368, m7 design 0.6 §8.1) adds its own harness
  // comments to the goal (dispatch batches, the started drive); the person's-words note
  // is found by its content anchor, not as the first comment on the history.
  const note = goal.history.find(entry => entry.op === 'comment' && entry.text?.startsWith(`人在对话里补充：「${RELEASE_ADD}」`))
  const stageWrite = goal.history.findLast(entry => entry.changes?.stage?.to === 'release')
  const approvals = ['decision-1', 'task-1'].map(id => nodeOf(id).history.at(-1))
  return [
    ['design release: the scripted model made one request for each step and the design row activated quietly', main.length === 13 && tailOk(designRelease, RELEASE, 'dsh-glm-hourness/design'), `${main.length} requests; exit ${designRelease.status}`],
    ['design release: the release put before the design is complete is refused as gate_unmet naming the column that is missing as the person reads it, and nothing is shown: an empty "查过的现成方案：" followed by a line "如果失败：" is an empty column', unmet?.isError === true && unmet.text.includes('"code":"gate_unmet"') && unmet.text.includes('架构（含查过的现成方案）') && !unmet.text.includes('"tool":"propose_to_human"'), (unmet?.text ?? '').slice(0, 200)],
    ['design release: with the column filled and the line "如果失败：" still there, the release is put: the text is the model\'s sentence under its number, and the set it will approve is the decision and the task with their revisions', first?.kind === 'release' && first.goal === 'goal-1' && first.number === 1 && first.text === releaseShown && isDeepStrictEqual(first.releaseSet?.map(entry => entry.id), ['decision-1', 'task-1']) && first.releaseSet.every(entry => /^[0-9a-f]+$/.test(entry.rev)) && nodeOf('decision-1').body.includes('如果失败：'), JSON.stringify(first ?? null).slice(0, 220)],
    ['design release: the person is spoken to twice, by rule 3, both times about a release (number 1): first they add something, then they say it can go', replies.length === 2 && replies.every(reply => reply.rule === 3 && isDeepStrictEqual(reply.shown, [{ kind: 'release', number: 1 }])) && replies[0].text === RELEASE_ADD && replies[1].text === RELEASE_GO, JSON.stringify(replies.map(reply => [reply.rule, reply.text]))],
    ['design release: record_human_answer (add) notes their words on the goal and moves nothing: the note begins with the mark of an addition, the design is still proposals, and the goal is still in design when the note is written', added?.outcome === 'added' && note?.text?.startsWith('人在对话里补充：「补充：月底的汇总按金额从大到小排」') === true && goal.history.indexOf(note) < goal.history.indexOf(stageWrite) && added.stage === undefined, JSON.stringify(added ?? null)],
    ['design release: after the design is changed the release is put again and the person says it can go; record_human_answer (agree) releases the goal: the outcome is released, and the decision and the task are approved with their words as relay and the mark of the agreement', released?.outcome === 'released' && released.stage === 'release' && isDeepStrictEqual(released.approved, ['decision-1', 'task-1']) && approvals.every(entry => entry?.op === 'approve' && entry.relay === RELEASE_GO && /^人在对话里同意（record_human_answer [\w-]+）$/.test(entry.reason ?? '')), JSON.stringify(released ?? null)],
    ['design release: the goal is at stage release; the write that moved it names the person\'s words and the call, and its change is design to release', goal.status === 'approved' && goal.stage === 'release' && stageWrite?.relay === RELEASE_GO && isDeepStrictEqual(stageWrite.changes, { stage: { from: 'design', to: 'release' } }) && /^人在对话里同意（record_human_answer [\w-]+）$/.test(stageWrite.reason ?? ''), JSON.stringify(stageWrite ?? null)],
    // m7 design 0.6 §3.2.2: the release unblocks dispatched work (the drive below starts
    // on it), not the main agent's plain subagent — the child is read-only under
    // dispatch-chain-readonly, and the released write is the worker path's to prove.
    ['design release (m7 §3.2.2 coexistence): the subagent dispatched after the release is refused by dispatch-chain-readonly naming the plain subagent path and dispatch_task as the way, its file is not written; no design-before-release row exists, and the refusal is in the journal under the read-only rule', child?.result?.isError === true && child.result.text.includes('In a main-agent session only dispatched task workers write; you were started with the plain subagent tool.') && child.result.text.includes('the main agent dispatches writing work with dispatch_task') && !existsSync(join(stageWs(RELEASE), 'released.txt')) && violations.every(record => record.rule !== 'design-before-release') && violations.some(record => record.rule === 'dispatch-chain-readonly' && record.agentId === child?.id), `${child?.result?.isError}:${(child?.result?.text ?? '').slice(0, 60)}; ${violations.length} violation(s)`],
    ['design release: the simulated human raised no question card', designRelease.human.every(entry => entry.kind !== 'unexpected-question'), JSON.stringify(designRelease.human.map(entry => entry.kind))],
  ]
}

function modulesChecks() {
  const main = designModules.steps.filter(step => step.sessionId === designModules.steps[0]?.sessionId)
  const nodeOf = (id) => {
    try {
      return JSON.parse(readFileSync(join(stageWs(MODULES), 'docs', 'graph', 'nodes', `${id}.json`), 'utf8'))
    }
    catch {
      return { history: [] }
    }
  }
  const resultOf = name => lastToolResult(main[modulesAt(name) + 1])
  const jsonOf = name => { try { return JSON.parse(resultOf(name)?.text ?? '') } catch { return undefined } }
  const errorOf = name => { try { return JSON.parse((resultOf(name)?.text ?? '').replace(/^Error: /, '')) } catch { return undefined } }
  const replies = designModules.human.filter(entry => entry.kind === 'reply')
  const children = stageChildren(MODULES, designModules)
  const violations = jsonl(join(runDir, MODULES, 'home', 'audit', 'violations.jsonl'))
  const wsFile = file => existsSync(join(stageWs(MODULES), file))
  const [goal, moduleA, moduleB] = ['goal-1', 'module-a', 'module-b'].map(nodeOf)
  const digest = entry => / · 一页放行稿 [0-9a-f]{8}$/.test(entry?.reason ?? '')
  const mark = entry => /^人在对话里同意（record_human_answer [\w-]+）/.test(entry?.reason ?? '')
  const framework = jsonOf('record-framework')
  const putFramework = jsonOf('put-framework')
  const putA = jsonOf('put-a')
  const recordedA = jsonOf('record-a')
  const bypass = messagesOf(main.at(-1), 'glm-design-bypass').map(message => message.text)
  const stageRows = violations.filter(record => record.rule === 'design-before-release')
  const stageOf = id => nodeOf(id).stage
  const writeOf = (node, to) => node.history.findLast(entry => entry.changes?.stage?.to === to)
  const unshown = errorOf('record-b-unshown')
  const invented = errorOf('record-b-invented')
  const borrowed = errorOf('record-b-borrowed')
  // The execute drive appends its own harness comment after a send-back (execute/
  // drive.ts: names the affected running work), so the llm's stage write is found by
  // its fields, and the coexistence tail is asserted behind it instead of at(-1).
  const moduleAHistory = nodeOf('module-a').history
  const sendBack = moduleAHistory.findLast(entry => entry.op === 'edit' && entry.actor === 'llm' && entry.changes?.stage?.from === 'release' && entry.changes?.stage?.to === 'design')
  const driveTail = moduleAHistory.at(-1)
  return [
    ['design modules: the scripted model made one request for each step, the design row activated quietly, and the person was spoken to three times (the framework, then module-a twice) and no more', main.length === modulesSteps.length && tailOk(designModules, MODULES, 'dsh-glm-hourness/design') && replies.length === 3 && replies[0].text === RELEASE_GO && isDeepStrictEqual(replies[0].shown, [{ kind: 'release', number: 1 }]) && replies[1].text === MODULES_ADD && isDeepStrictEqual(replies[1].shown, [{ kind: 'release', number: 1, module: 'module-a' }]) && replies[2].text === '可以，放行这个模块', `${main.length} of ${modulesSteps.length} requests; exit ${designModules.status}; ${JSON.stringify(replies.map(reply => [reply.rule, reply.text]))}`],
    ['design modules: while the goal is in design a subagent dispatched with the focus on a task of module-a is refused for the goal; its file does not exist', children[0]?.result?.isError === true && children[0].result.text.includes('of a design loop at stage design (goal goal-1)') && !wsFile('modules-1.txt'), (children[0]?.result?.text ?? '').slice(0, 120)],
    ['design modules: the page of the framework release that lacks a module is refused as invalid on page and names it; with it the release is put: the set is the framework decision, the directions and the two candidates, and the text is the model\'s sentence with the page after it', errorOf('page-short')?.code === 'invalid' && errorOf('page-short').field === 'page' && errorOf('page-short').message.includes(`the module "${MODULES_NAMES.b}"`) && putFramework?.kind === 'release' && putFramework.module === undefined && isDeepStrictEqual(putFramework.releaseSet?.map(entry => entry.id), ['decision-fw', 'norm-directions', 'module-a', 'module-b']) && putFramework.text === renderAsk(RELEASE_TEXT, 1, undefined, MODULES_PAGE, false), JSON.stringify(errorOf('page-short') ?? null).slice(0, 200)],
    ['design modules: record_human_answer releases the framework: both candidates are modules in design, the framework and the directions are approved, the goal is at release, and the designs below the modules are still proposals; each module got its stage design while it was a proposal, then its approval, with the person\'s words', framework?.outcome === 'released' && isDeepStrictEqual(framework.modules, ['module-a', 'module-b']) && ['module-a', 'module-b'].every(id => nodeOf(id).status === 'approved' && stageOf(id) === 'design' && isDeepStrictEqual(nodeOf(id).history.slice(0, 3).map(entry => entry.op), ['propose', 'edit', 'approve']) && nodeOf(id).history.slice(1, 3).every(entry => entry.relay === RELEASE_GO && mark(entry))) && ['decision-fw', 'norm-directions'].every(id => nodeOf(id).status === 'approved') && ['decision-b', 'task-b'].every(id => nodeOf(id).status === 'proposed') && ['decision-a', 'task-a'].every(id => nodeOf(id).history.find(entry => entry.op === 'approve')?.at >= moduleA.history[2].at) && goal.stage === 'release' && digest(writeOf(goal, 'release')) && writeOf(goal, 'release').relay === RELEASE_GO, JSON.stringify(framework ?? null).slice(0, 200)],
    ['design modules: with the goal released and module-a still in design the subagent is refused again, with the module named and the way to release it; its file does not exist', children[1]?.result?.isError === true && children[1].result.text.includes('module module-a (记账) of goal goal-1, and the human has not released that module yet') && children[1].result.text.includes('(kind release, module module-a)') && !wsFile('modules-2.txt'), (children[1]?.result?.text ?? '').slice(0, 160)],
    ['design modules: the release of module-a is put with its page (the set is the design below it), the person adds something, record_human_answer (add) notes it on the module and the module stays in design', putA?.kind === 'release' && putA.module === 'module-a' && isDeepStrictEqual(putA.releaseSet?.map(entry => entry.id), ['decision-a', 'task-a']) && jsonOf('record-a-add')?.outcome === 'added' && moduleA.history.some(entry => entry.op === 'comment' && entry.text?.startsWith('人在对话里补充：「补充：先做记录再做汇总」')), JSON.stringify(putA ?? null).slice(0, 200)],
    ['design modules: after the supplement is in the plan and the module put again, the person releases it: record_human_answer releases module-a: its design is approved with their words, its stage is release, and the write names the digest of the page; module-b, its design, the directions and the goal are as they were', recordedA?.outcome === 'released' && recordedA.module === 'module-a' && isDeepStrictEqual(recordedA.approved, ['decision-a', 'task-a']) && ['decision-a', 'task-a'].every(id => nodeOf(id).history.at(-1)?.relay === '可以，放行这个模块') && moduleA.history.findLast(entry => entry.changes?.stage?.to === 'release')?.relay === '可以，放行这个模块' && digest(moduleA.history.findLast(entry => entry.changes?.stage?.to === 'release')) && moduleB.stage === 'design' && ['decision-b', 'task-b'].every(id => nodeOf(id).status === 'proposed') && goal.history.filter(entry => entry.changes?.stage?.to === 'release').length === 1, JSON.stringify(recordedA ?? null).slice(0, 200)],
    // m7 design 0.6 §3.2.2 coexistence: the released module-a no longer lets the main
    // agent's plain subagent write (the worker path proves released writes in the exec
    // scenarios); the module-b refusal keeps naming the module from the design rule.
    ['design modules (m7 §3.2.2 coexistence): the third child, over the released module-a, is read-only — refused by dispatch-chain-readonly naming the plain subagent path, its file not written; the fourth child, over module-b in design, is still refused by design-before-release with that module named and its file is not; three design-before-release rows in all, none for module-a, and the read-only rule\'s row names the third child', children[2]?.result?.isError === true && children[2].result.text.includes('In a main-agent session only dispatched task workers write; you were started with the plain subagent tool.') && !wsFile('modules-3.txt') && children[3]?.result?.isError === true && children[3].result.text.includes('module module-b (月底汇总) of goal goal-1, and the human has not released that module yet') && !wsFile('modules-4.txt') && stageRows.length === 3 && violations.some(record => record.rule === 'dispatch-chain-readonly' && record.agentId === children[2]?.id), `${children[2]?.result?.isError}/${children[3]?.result?.isError}; ${stageRows.length} refusals`],
    ['design modules: the release of module-b that was never put to the person is not_shown; once it is put, words the model made up and words the person said about module-a before are invalid on words; module-b stays in design with its design proposed', unshown?.code === 'not_shown' && unshown.field === 'module' && invented?.code === 'invalid' && invented.field === 'words' && borrowed?.code === 'invalid' && borrowed.field === 'words' && moduleB.status === 'approved' && moduleB.stage === 'design' && ['decision-b', 'task-b'].every(id => nodeOf(id).status === 'proposed'), `${unshown?.code}/${invented?.code}/${borrowed?.code}`],
    ['design modules: a subagent that sends module-a back to design is refused by main-agent-graph-stage with the main agent\'s decision named, journaled as a subagent, and the main agent is told once; the row says it is partly in effect', children[4]?.result?.isError === true && children[4].result.text.includes('Only the main agent sends a module back to design.') && children[4].result.text.includes('Report back to the main agent.') && violations.some(record => record.rule === 'main-agent-graph-stage' && record.agentId === children[4].id && record.session?.kind === 'subagent' && record.node === 'module-a' && record.stageFrom === 'release' && record.stageTo === 'design') && bypass.length === 1 && bypass[0].includes('退回设计') && tableOf(main.at(-1)?.status ?? '').design?.status === '部分生效', `${(children[4]?.result?.text ?? '').slice(0, 100)}; ${bypass.length} notice(s)`],
    ['design modules: the main agent sends module-a back to design on its own word: the llm\'s stage write is on the history (found by op, actor and the stage change), without the person\'s words, with the change release to design and a reason that is not the mark of an agreement; the execute drive\'s 退回设计 harness comment follows it, naming the running work', resultOf('send-back')?.isError !== true && moduleA.stage === 'design' && sendBack?.actor === 'llm' && sendBack.relay === undefined && isDeepStrictEqual(sendBack.changes, { stage: { from: 'release', to: 'design' } }) && !mark(sendBack) && moduleAHistory.indexOf(driveTail) > moduleAHistory.indexOf(sendBack) && driveTail?.actor === 'harness' && driveTail.op === 'comment' && driveTail.text?.startsWith('退回设计 · ') === true, `${(resultOf('send-back')?.text ?? '').slice(0, 80)}; ${JSON.stringify(sendBack ?? null).slice(0, 160)}; tail ${JSON.stringify(driveTail ?? null).slice(0, 140)}`],
    ['design modules: no question card was raised', designModules.human.every(entry => entry.kind !== 'unexpected-question'), JSON.stringify(designModules.human.map(entry => entry.kind))],
  ]
}
/** A /glm-status or /hourness-status line of the design row for a main agent session that has nothing wrong with it. */
const inEffectRow = row => row?.status === ACTED && row.reason.startsWith('主 Agent：身份节已加上')
function personaChecks() {
  const SECTION = `# Output Style: PM\n${PERSONA_SETTING.text}\n\n${PERSONA_SCOPE}`
  const main = designPersona.steps.filter(step => step.sessionId === designPersona.steps[0]?.sessionId)
  const childId = dispatchRecord(PERSONA).find(entry => entry.kind === 'started')?.childId
  const child = childId === undefined ? [] : bySession(designPersona, childId)
  const at = (step, text) => step?.system.indexOf(text) ?? -1
  const ascending = (...marks) => marks.every(mark => mark >= 0) && marks.every((mark, index) => index === 0 || marks[index - 1] < mark)
  const reminded = steps => steps.some(step => step.system.includes('output style is active') || step.messages.some(message => message.text.includes('output style is active')))
  const rowAt = (scenario, text) => tableOf(text ?? '').design
  const glmLast = main.at(-1)
  const plain = designPersonaPlain.steps[0]
  return [
    ['design persona (GLM): the main agent\'s request has the identity opening of an active output style after the ZCode prefix, and the persona section (heading, the person\'s text, the scope sentence) after the reporting depth and ahead of the context management, the main agent section and the workspace rules', main.length === 3 && ascending(at(main[0], 'You are ZCode, an interactive agent'), at(main[0], IDENTITY_OPENING_WITH_STYLE), at(main[0], '# Reporting Depth'), at(main[0], SECTION), at(main[0], '# Context management'), sectionAt(main[0]), at(main[0], GUARD_SECTION)) && at(main[0], IDENTITY_OPENING_PLAIN) < 0, `${main.length} requests; ${[at(main[0], IDENTITY_OPENING_WITH_STYLE), at(main[0], '# Reporting Depth'), at(main[0], SECTION), at(main[0], '# Context management'), sectionAt(main[0]), at(main[0], GUARD_SECTION)].join(' < ')}`],
    ['design persona (GLM): the persona is in the system prompt of every request of the main agent, not only the first (the dialect and the design row agree on it at every step)', main.length > 0 && main.every(step => step.system.includes(SECTION) && step.system.includes(IDENTITY_OPENING_WITH_STYLE)), main.map(step => step.system.includes(SECTION) ? 1 : 0).join('')],
    ['design persona (GLM): the dispatched subagent is a real child session whose request has neither the persona section nor its mark nor the main agent section; its identity opens with the plain sentence', childId !== undefined && child.length > 0 && child.every(step => !step.system.includes('# Output Style') && !step.system.includes('PM-MARK') && sectionAt(step) < 0 && step.system.includes(IDENTITY_OPENING_PLAIN) && !step.system.includes(IDENTITY_OPENING_WITH_STYLE) && step.system.includes('You are ZCode, an interactive agent')), `child ${childId ?? 'not started'}; ${child.length} request(s); ${child.map(step => step.system.includes('# Output Style') ? 'has the section' : 'none').join(',')}`],
    ['design persona (GLM): no reminder that the style is active is sent in the system prompt or the messages of any request, the main agent\'s or the child\'s', !reminded(main) && !reminded(child), `main ${reminded(main)}, child ${reminded(child)}`],
    ['design persona (GLM): the design row is in effect for the main agent with the persona set, and ran quietly; the person was never asked through a card', inEffectRow(rowAt(designPersona, glmLast?.status)) && designPersona.status === 0 && pluginStderrClean(PERSONA) && designPersona.human.every(entry => entry.kind !== 'unexpected-question'), `${JSON.stringify(rowAt(designPersona, glmLast?.status) ?? null)}; exit ${designPersona.status}`],
    ['design persona (non-GLM): the main agent\'s request has the persona section ahead of the main agent section and the workspace rules, the DSH identity untouched, and no ZCode identity or output style opening', plain !== undefined && ascending(at(plain, SECTION), sectionAt(plain), at(plain, GUARD_SECTION)) && plain.system.includes('powered by DeepSeek Harness') && !plain.system.includes('You are ZCode') && !plain.system.includes(IDENTITY_OPENING_WITH_STYLE) && !plain.system.includes(IDENTITY_OPENING_PLAIN) && !reminded(designPersonaPlain.steps), `${plain === undefined ? 'no request' : [at(plain, SECTION), sectionAt(plain), at(plain, GUARD_SECTION)].join(' < ')}`],
    ['design persona (non-GLM): the row is in effect in /hourness-status and ran quietly', inEffectRow(rowAt(designPersonaPlain, designPersonaPlain.steps[0]?.command?.text)) && designPersonaPlain.status === 0 && pluginStderrClean(PERSONA_PLAIN), `${JSON.stringify(rowAt(designPersonaPlain, designPersonaPlain.steps[0]?.command?.text) ?? null)}; exit ${designPersonaPlain.status}`],
  ]
}
/**
 * A /wish off in an idle session (scenario glm-design-wish-off-idle,
 * inject-via-prestep): the two commands typed into the second root session
 * leave its inbox empty and log no inbox event; its first request, the turn the
 * person's message woke, carries the enter notice and the leave notice, in that
 * order and before the message, and no later request carries them again.
 */
function wishOffIdleChecks(wishNotices) {
  const scenario = designWishOffIdle
  const mainId = scenario.steps[0]?.sessionId
  const main = scenario.steps.filter(step => step.sessionId === mainId)
  const otherId = scenario.steps.find(step => step.sessionId !== mainId)?.sessionId
  const second = otherId === undefined ? [] : bySession(scenario, otherId)
  const typed = [0, 1].map(index => main[index]?.other)
  const idleEmpty = typed.every(line => line?.kind === 'success' && !line.types.includes('agent/inbox/spliced') && isDeepStrictEqual(line.inbox, { nextStep: 0, nextTurn: 0 }))
  const first = second[0]
  const notices = wishNotices(first)
  const at = text => (first?.messages ?? []).findIndex(message => message.source === 'glm-design-wish' && message.text.includes(text))
  const said = (first?.messages ?? []).findIndex(message => message.role === 'user' && message.source === 'user' && message.text.includes('Reply done.'))
  const entered = (first?.messages ?? []).findIndex(message => message.source === 'glm-design-wish' && message.text.startsWith('The human made this session\'s agent the main agent'))
  const left = at('left main-agent mode with /wish off')
  const later = second.slice(1).every(step => wishNotices(step).length === wishNotices(first).length)
  return [
    ['design wish off idle: /wish and /wish off typed into an idle second session succeed, log no inbox event, and leave its inbox empty (nextStep 0, nextTurn 0)', idleEmpty, JSON.stringify(typed.map(line => ({ kind: line?.kind, types: line?.types, inbox: line?.inbox ?? null })))],
    ['design wish off idle: the first request of the woken session carries the enter notice, then the leave notice, both before the person\'s message; the second /wish off adds none, and its reply names the takeover the /wish opened (it stays open through off, §19.2)', notices.length === 2 && entered >= 0 && left > entered && said > left && main[2]?.other?.kind === 'success' && /^这个会话本来就不是主 Agent。接管 tk-[0-9a-z]{8} 还开着，要放弃发 \/hourness-init off$/.test(main[2].other.resultText), `${notices.length} notice(s); enter ${entered}, leave ${left}, message ${said}; ${JSON.stringify(main[2]?.other ?? null).slice(0, 120)}`],
    ['design wish off idle: no later request of the second session carries the notices again (the history keeps the two it admitted), the record is gone, the row warned of nothing', second.length >= 1 && later && designRecord(scenario).kind === 'none' && pluginStderrClean(scenario.name) && scenario.status === 0, `${second.length} request(s); record ${designRecord(scenario).kind}; exit ${scenario.status}`],
  ]
}
function designChecks() {
  const zcode = (step) => step?.system.indexOf('You are ZCode, an interactive agent') ?? -1
  const ascending = (...marks) => marks.every(mark => mark >= 0) && marks.every((mark, index) => index === 0 || marks[index - 1] < mark)
  const placed = (step, glmRoute) => glmRoute ? ascending(zcode(step), sectionAt(step), step.system.indexOf(GUARD_SECTION)) : ascending(sectionAt(step), step.system.indexOf(GUARD_SECTION)) && zcode(step) < 0
  const wishNotices = step => messagesOf(step, 'glm-design-wish')
  const wished = step => wishNotices(step).some(message => message.text.includes(`"${DESIGN_WISH}"`) && message.text.includes('需求：'))
  const left = step => wishNotices(step).some(message => message.text.includes('left main-agent mode with /wish off'))
  const entered = step => wishNotices(step).some(message => message.text.startsWith('The human made this session\'s agent the main agent of this project with /wish'))
  const humanQuiet = scenario => scenario.human.every(entry => entry.kind !== 'unexpected-question')
  const rowQuiet = scenario => pluginStderrClean(scenario.name)
  const lineOk = (step, text) => step?.line?.text === text && step.line.kind === 'success' && step.line.types[0] === 'command/run' && step.line.types.at(-1) === 'command/done' && step.line.events >= 2
  const inEffect = row => row?.status === ACTED && row.reason.startsWith('主 Agent：身份节已加上')
  const notInEffect = row => row?.status === '未生效' && row.reason === '这个会话现在不是主 Agent：用 /wish 开启'
  const rowAt = (scenario, index) => tableOf(scenario.steps[index]?.status ?? scenario.steps[index]?.command?.text ?? '').design
  const wishOk = scenario => scenario.human[0]?.kind === 'wish' && scenario.human[0].result === 'success' && scenario.human[0].text.endsWith('主 Agent 建议用强一点的模型')
  const files = (scenario, ...names) => names.map(name => existsSync(join(scenario.ws, '.llm', name)))
  const one = designOne
  const mainId = one.steps[0]?.sessionId
  const mainSteps = one.steps.filter(step => step.sessionId === mainId)
  const forkSteps = one.steps.filter(step => step.sessionId !== mainId)
  const forkNote = mainSteps[2]?.fork
  const holder = designRecord(one)
  const lacks = (step, names) => names.every(name => !faceOf(step).includes(name))
  const route = [[designGlmMain, true, GLM_CUT, 'GLM'], [designPlainMain, false, PLAIN_CUT, 'non-GLM']]
  return [
    ['design: the row ships enabled since the m3 merge (step 12b): without the overlay /glm-status and /hourness-status list it loaded but not triggered in this session', glmHealth.design?.status === '已加载，本会话未触发' && plainHealth.design?.status === '已加载，本会话未触发', `${healthLine(glmHealth, 'design')}; ${healthLine(plainHealth, 'design')}`],
    ['design idle: /wish <wish>, typed in agent/created as the person, succeeds and says to use a stronger model; the GLM and the non-GLM run both', wishOk(designGlmIdle) && wishOk(designPlainIdle), JSON.stringify([designGlmIdle.human[0]?.result, designPlainIdle.human[0]?.result])],
    ['design idle (GLM): the first request, the turn the wish woke, already has the identity section, no Write, Edit or ask_user_question, and the notice with the wish in the person\'s words', sectionAt(designGlmIdle.steps[0]) >= 0 && !GLM_CUT.some(name => faceOf(designGlmIdle.steps[0]).includes(name)) && wished(designGlmIdle.steps[0]), `section at ${sectionAt(designGlmIdle.steps[0])}; ${faceOf(designGlmIdle.steps[0]).filter(name => GLM_CUT.includes(name)).join(', ') || 'no cut tool'}; wish notice ${wished(designGlmIdle.steps[0])}`],
    ['design idle (GLM): the headless task turn has the section after the ZCode identity and before the workspace rules; /glm-status says the design row is in effect', placed(designGlmIdle.steps[1], true) && inEffect(rowAt(designGlmIdle, 1)) && designGlmIdle.status === 0 && rowQuiet(designGlmIdle), `${zcode(designGlmIdle.steps[1])} < ${sectionAt(designGlmIdle.steps[1])} < ${designGlmIdle.steps[1]?.system.indexOf(GUARD_SECTION)}; ${JSON.stringify(rowAt(designGlmIdle, 1) ?? null)}; exit ${designGlmIdle.status}`],
    ['design idle (non-GLM): the first request has the section before the workspace rules, no ZCode identity, the cut tools gone, the wish notice; the task turn is in effect in /hourness-status', placed(designPlainIdle.steps[0], false) && !PLAIN_CUT.some(name => faceOf(designPlainIdle.steps[0]).includes(name)) && wished(designPlainIdle.steps[0]) && inEffect(rowAt(designPlainIdle, 1)) && designPlainIdle.status === 0 && rowQuiet(designPlainIdle), `${sectionAt(designPlainIdle.steps[0])} < ${designPlainIdle.steps[0]?.system.indexOf(GUARD_SECTION)}; ${JSON.stringify(rowAt(designPlainIdle, 1) ?? null)}; exit ${designPlainIdle.status}`],
    ...route.flatMap(([scenario, glmRoute, cut, label]) => {
      const steps = scenario.steps
      const hasSection = index => sectionAt(steps[index]) >= 0
      return [
        [`design main (${label}): before /wish the first two requests have the ordinary face, with ${cut.join(', ')}, and no identity section`, [0, 1].every(index => !hasSection(index) && hasCut(steps[index], cut)), steps.slice(0, 2).map(step => `${sectionAt(step)}/${hasCut(step, cut)}`).join(' ')],
        [`design main (${label}): /wish, /wish <wish> and /wish off typed mid-step through the commands service succeed, and command/run and command/done are in the session log`, lineOk(steps[1], '/wish') && lineOk(steps[3], `/wish ${DESIGN_WISH}`) && lineOk(steps[4], '/wish off'), [1, 3, 4].map(index => `${steps[index]?.line?.kind}:${steps[index]?.line?.types?.join('>')}`).join(' | ')],
        // The execute row ships enabled (m7 design 0.6 §8.1 row E9): its main-agent
        // tools (EXECUTE_TOOL_NAMES, §2.3.2) join the design row's two on the post-/wish
        // face, and the face filter keeps both sets off the ordinary faces around it.
        // The takeover row ships enabled too: the bare /wish opens a takeover, and while
        // it is open the main agent's face also carries the takeover row's
        // bootstrap_review (BOOTSTRAP_TOOL_NAMES, face-migration 0.1 §6 D). /wish off
        // ends the main-agent role but leaves the takeover open (takeover design 0.6
        // §2.3); the face filter still removes bootstrap_review from a session that is
        // not the main agent, so the faces around it have none of these tools.
        [`design main (${label}): the request after /wish has the section${glmRoute ? ' between the ZCode identity and the workspace rules' : ' before the workspace rules'}, the first request's face without ${cut.join(', ')} and with the design row's propose_to_human and record_human_answer, the execute row's ${EXECUTE_TOOL_NAMES.join(', ')} and the takeover row's bootstrap_review (the ordinary faces before and after have none of these), the enter notice, and the row in effect`, hasSection(2) && placed(steps[2], glmRoute) && isDeepStrictEqual(faceOf(steps[2]), [...faceWithout(steps[0], cut), ...DESIGN_TOOL_NAMES, ...EXECUTE_TOOL_NAMES, ...BOOTSTRAP_TOOL_NAMES].sort()) && [...DESIGN_TOOL_NAMES, ...EXECUTE_TOOL_NAMES, ...BOOTSTRAP_TOOL_NAMES].every(name => !faceOf(steps[0]).includes(name) && !faceOf(steps[5]).includes(name)) && entered(steps[2]) && inEffect(rowAt(scenario, 2)), `section ${sectionAt(steps[2])}; face ${faceOf(steps[2]).length} of ${faceOf(steps[0]).length}; ${JSON.stringify(rowAt(scenario, 2) ?? null)}`],
        [`design main (${label}): /wish <wish> typed while the agent runs arrives at its next step with the words and the original marker`, !wished(steps[3]) && wished(steps[4]) && hasSection(3) && hasSection(4), `${steps.map(step => wished(step) ? 1 : 0).join('')}`],
        [`design main (${label}): after /wish off the request has no section, the first request's face and the leave notice; the row is not in effect; the Write after it ran, so did the one before`, !hasSection(5) && isDeepStrictEqual(faceOf(steps[5]), faceOf(steps[0])) && left(steps[5]) && !left(steps[4]) && notInEffect(rowAt(scenario, 5)) && files(scenario, 'before.txt', 'after.txt').every(Boolean), `${sectionAt(steps[5])}; ${JSON.stringify(rowAt(scenario, 5) ?? null)}; files ${files(scenario, 'before.txt', 'after.txt').join(',')}`],
        [`design main (${label}): the main agent again: a Write and a shell write are refused by name with the main agent's correction, and neither file exists`, [8, 9].every(index => lastToolResult(steps[index])?.isError === true) && lastToolResult(steps[8]).text.includes('Boundary: You are the main agent of this session (/wish)') && lastToolResult(steps[8]).text.includes('You tried to write') && lastToolResult(steps[9]).text.includes('You tried to change files through the shell') && files(scenario, 'denied.txt', 'denied2.txt').every(present => !present), `${[8, 9].map(index => `${lastToolResult(steps[index])?.isError}:${(lastToolResult(steps[index])?.text ?? '').slice(0, 50)}`).join(' | ')}; files ${files(scenario, 'denied.txt', 'denied2.txt').join(',')}`],
        [`design main (${label}): git status runs without a snapshot or a notice; git checkout -- README.md runs, the next request has the git snapshot notice with the way back, one ref is under refs/hourness/snapshots/, and the edit is in the snapshot`, lastToolResult(steps[10])?.isError !== true && messagesOf(steps[10], 'glm-git-snapshot').length === 0 && lastToolResult(steps[11])?.isError !== true && messagesOf(steps[11], 'glm-git-snapshot').length === 1 && messagesOf(steps[11], 'glm-git-snapshot')[0].text.startsWith('[git 快照] 执行「git checkout -- README.md」之前存了快照 ') && snapshotsOf(scenario).length === 1 && lfOf(readFileSync(join(scenario.ws, 'README.md'), 'utf8')) === 'probe workspace\n' && lfOf(snapshotEditOf(scenario)) === 'probe workspace\nedited by the person\n', `${lastToolResult(steps[10])?.isError}/${messagesOf(steps[10], 'glm-git-snapshot').length}; ${lastToolResult(steps[11])?.isError}/${messagesOf(steps[11], 'glm-git-snapshot').length}; refs ${snapshotsOf(scenario).length}`],
        [`design main (${label}): ask_user_question called by name is refused with the main agent's ask correction, and both refusals and the shell write are in the violation journal`, lastToolResult(steps[12])?.isError === true && lastToolResult(steps[12]).text.includes('You called ask_user_question.') && lastToolResult(steps[12]).text.includes('Exception: none') && jsonl(join(scenario.dir, 'home', 'audit', 'violations.jsonl')).filter(record => record.kind === undefined).slice(0, 3).map(record => record.rule).join(',') === 'main-agent-no-write,main-agent-no-write,main-agent-ask', jsonl(join(scenario.dir, 'home', 'audit', 'violations.jsonl')).map(record => record.rule).join(',')],
        [`design main (${label}): the no-wait rule: a command-position sleep, a named 120-second timeout and a ten-second job wait are refused with the background as the right path, and the three denials join the violation journal`, [13, 14, 15].every(index => lastToolResult(steps[index])?.isError === true) && lastToolResult(steps[13]).text.includes('You tried to run sleep on the shell: "sleep 30".') && lastToolResult(steps[13]).text.includes('Right path: Run long commands in the background (run_in_background: true)') && lastToolResult(steps[14]).text.includes('You asked the shell to hold this call for 120000 ms') && lastToolResult(steps[15]).text.includes('You asked to wait for a background job for 10000 ms.') && jsonl(join(scenario.dir, 'home', 'audit', 'violations.jsonl')).filter(record => record.kind === undefined).map(record => record.rule).join(',') === 'main-agent-no-write,main-agent-no-write,main-agent-ask,main-agent-no-wait,main-agent-no-wait,main-agent-no-wait', `${[13, 14, 15].map(index => `${lastToolResult(steps[index])?.isError}:${(lastToolResult(steps[index])?.text ?? '').slice(0, 60)}`).join(' | ')}; ${jsonl(join(scenario.dir, 'home', 'audit', 'violations.jsonl')).map(record => record.rule).join(',')}`],
        [`design main (${label}): the lift through the service (the write /rules lift makes) takes the rule off: probe_lift answers lifted with the bare id in the record, and the same sleep and the same named timeout run`, lastToolResult(steps[16])?.isError !== true && String(lastToolResult(steps[16])?.text ?? '').includes('"outcome":"lifted"') === true && String(lastToolResult(steps[16])?.text ?? '').includes('"rule":"main-agent-no-wait"') === true && lastToolResult(steps[17])?.isError !== true && lastToolResult(steps[18])?.isError !== true && jsonl(join(scenario.dir, 'lift.jsonl')).some(entry => entry.kind === 'lift' && entry.result?.ok === true) && jsonl(join(scenario.dir, 'home', 'audit', 'violations.jsonl')).some(record => record.kind === 'lift' && record.rule === 'main-agent-no-wait' && record.action === 'lift'), `${lastToolResult(steps[16])?.text?.slice(0, 80) ?? 'no lift'}; post-lift ${[17, 18].map(index => `${lastToolResult(steps[index])?.isError}`).join('/')}`],
        [`design main (${label}): the row activated quietly, the record is gone after /wish off, and no question card was raised`, scenario.status === 0 && rowQuiet(scenario) && humanQuiet(scenario) && designRecord(scenario).kind === 'none', `exit ${scenario.status}; record ${designRecord(scenario).kind}`],
      ]
    }),
    ['design one main: a second root session in the same workspace, typing /wish, is told where the main agent is and how to move it; its tool face and the first session\'s are not changed by it', mainSteps[0]?.other?.kind === 'success' && mainSteps[0].other.resultText.includes('这个项目的主 Agent 在另一个会话里') && mainSteps[0].other.resultText.includes('/wish here') && sectionAt(mainSteps[1]) >= 0 && lacks(mainSteps[1], ['Write', 'Edit']), JSON.stringify(mainSteps[0]?.other ?? null).slice(0, 160)],
    ['design one main: /wish here moves the role; the reply is the open takeover\'s resume text (the takeover the first session\'s bare /wish opened stays open, design 0.6 §2.3) and then the notice that the main agent moved; the first session\'s next request has no section, its tool face back (Write, Edit, ask_user_question), the Write runs', mainSteps[1]?.other?.kind === 'success' && mainSteps[1].other.resultText.startsWith('接着做开着的接管 tk-') && mainSteps[1].other.resultText.includes('\n主 Agent 已从另一个会话移到这里；') && mainSteps[2] !== undefined && sectionAt(mainSteps[2]) < 0 && hasCut(mainSteps[2], GLM_CUT) && wishNotices(mainSteps[2]).some(message => message.text.includes('moved to another session')) && files(one, 'x.txt')[0], `${mainSteps[1]?.other?.kind}; section ${sectionAt(mainSteps[2])}; x.txt ${files(one, 'x.txt')[0]}`],
    ['design one main: the record names the second session, not the first and not the fork; the second session logged its own two commands', holder.kind === 'held' && holder.record.sessionId.startsWith('probe-other-') && holder.record.sessionId !== mainId && holder.record.sessionId !== forkNote?.sessionId && mainSteps[0]?.other?.types.join('>') === 'command/run>command/done', `${holder.kind === 'held' ? holder.record.sessionId : holder.kind}`],
    ...wishOffIdleChecks(wishNotices),
    ...stageChecks(),
    ...questionChecks(),
    ...interviewChecks(),
  ...releaseChecks(),
  ...modulesChecks(),
  ...personaChecks(),
    ['design stage & question: all stage and question runs ended clean with no warnings from either bundle on stderr', designStage.status === 0 && pluginStderrClean(STAGE) && designStageCompact.status === 0 && pluginStderrClean(STAGE_COMPACT) && (driveStarted(STAGE_MODULES) ? tailOk(designReleased, STAGE_MODULES) : designReleased.status === 0 && pluginStderrClean(STAGE_MODULES)) && designQuestion.status === 0 && pluginStderrClean(QUESTION), `exits ${[designStage.status, designStageCompact.status, designReleased.status, designQuestion.status].join('/')}`],
    ['design one main: a fork of the first session at its /wish is an ordinary session from its first request on: no section, the ordinary face; the row ran /wish off for it, so its projection is off; the record is unchanged; the row warned of nothing', forkNote?.kind === 'forked' && forkSteps.length === 1 && forkSteps[0].sessionId === forkNote.sessionId && sectionAt(forkSteps[0]) < 0 && hasCut(forkSteps[0], GLM_CUT) && forkNote.types.includes('command/run') && forkNote.types.includes('command/done') && isDeepStrictEqual(forkNote.hournessMainAgent, { active: false }) && rowQuiet(one) && humanQuiet(one) && one.status === 0, JSON.stringify(forkNote ?? null).slice(0, 220)],
  ]
}

/**
 * The rc.1 headless exit shape of the drive scenarios (basered reconciliation
 * 2026-11-13; docs/FACTS.md §3): the one-shot runner exits 0 only when the
 * session's last turn/end completed. These scenarios arm the execute row's
 * drive goal, so after the final scripted turn the goal-round-driver queues a
 * `<goal_round>`; the runner's teardown disposes it, the last turn/end never
 * completes, and a run whose scripted work is all done exits 1. rc.3's runtime
 * reached the quiescent idle before the round could start and exited 0, so both
 * endings occur (glm-exec-skeleton and glm-exec-drive read exit 0 on the same
 * runtime). A run is accepted only with the whole shape: the drive was armed
 * (the start line in execute/drive.jsonl), the scripted final text — `done`,
 * the last step of every drive script — reached stdout alone, and nothing from
 * our rows printed to stderr. The round can lose or win the race with the
 * teardown: disposed before its first request, or run to completion — the
 * provider repeats the terminal scripted step for an exhausted script (plain
 * `done`, no tool calls), so the run does no new work either way and the
 * stdout/stderr shape holds. Which of that happens is the per-scenario
 * step-count and result checks' business around each call site (dispatch
 * accepts the two observed endings, docs/FACTS.md §3), not this helper's;
 * this is not a blanket exit-code ignore.
 */
const stdoutOf = scenario => existsSync(join(runDir, scenario, 'stdout.txt')) ? readFileSync(join(runDir, scenario, 'stdout.txt'), 'utf8') : ''
const driveStarted = name => jsonl(join(runDir, name, 'ws', '.llm', 'execute', 'drive.jsonl')).some(record => record.op === 'start')
function pluginStderrClean(name, stderrNeedle) {
  const stderr = stderrOf(name)
  return !stderr.includes('dsh-glm-hourness/')
    && !stderr.includes('dsh-hourness/')
    && !stderr.includes('dsh-glm-zcode/')
    && !stderr.includes('glm-hourness/')
    && (stderrNeedle === undefined || !stderr.includes(stderrNeedle))
}
const tailOk = (run, name, stderrNeedle) => driveStarted(name)
  && pluginStderrClean(name, stderrNeedle)
  && (run.status === 0 || (run.status === 1 && stdoutOf(name).trim() === 'done' && !/^dsh:\s+\S+:/m.test(stderrOf(name))))

/**
 * E4 (docs/ORCHESTRATION.md §17.9; scenarios glm-exec-dispatch,
 * non-glm-exec-dispatch): what the execute row's dispatch did on the real
 * runtime, and what its rules and face filtering did to the dispatched
 * worker and to a plain subagent of the main agent.
 */
function execChecks() {
  return [[execGlm, EXEC_GLM, 'glm-5.3-flash', 'Write', 'Bash', 'GLM'], [execPlain, EXEC_PLAIN, 'deepseek-probe', 'write', 'pwsh', 'non-GLM']].flatMap(([scenario, name, model, write, shell, label]) => {
    const ws = join(runDir, name, 'ws')
    const wt = join(ws, '.worktrees', 'hz-task-1')
    const main = scenario.steps.filter(step => step.sessionId === scenario.steps[0]?.sessionId)
    const result = step => lastToolResult(step)?.text ?? ''
    // The scripted steps: graph_focus, the bad-model dispatch, the valid one, a Read, the plain subagent, a sleep, done.
    const badModel = lastToolResult(main[2])
    const summaryJson = (() => { try { return JSON.parse(result(main[3])) } catch { return undefined } })()
    const childId = summaryJson?.childId
    const worker = childId === undefined ? [] : bySession(scenario, childId)
    // 0.2.2-rc.3's subagent tool renders `started subagent <tree name>` and
    // the name (agent-1, …) is not the child's session id, so the plain
    // session is the scripted one left over once the main session and the
    // dispatched worker are excluded.
    const startedName = /^started subagent (\S+)/.exec(result(main[5]))?.[1]
    const leftover = [...new Set(scenario.steps.map(step => step.sessionId))].filter(id => id !== undefined && id !== scenario.steps[0]?.sessionId && id !== childId)
    const plainId = startedName !== undefined && leftover.length === 1 ? leftover[0] : undefined
    const plain = plainId === undefined ? [] : bySession(scenario, plainId)
    const plainWrite = lastToolResult(plain[1])
    const settled = main.flatMap(step => messagesOf(step, 'subagent-settled'))
    const violations = jsonl(join(runDir, name, 'home', 'audit', 'violations.jsonl'))
    const commands = childId === undefined ? [] : jsonl(join(ws, '.llm', 'execute', 'tasks', 'task-1', `${childId}.commands.jsonl`))
    const snapshots = jsonl(join(ws, '.llm', 'snapshots.jsonl'))
    const taskNode = (() => { try { return JSON.parse(readFileSync(join(ws, 'docs', 'graph', 'nodes', 'task-1.json'), 'utf8')) } catch { return undefined } })()
    const history = taskNode?.history ?? []
    const dispatchComment = history.find(entry => entry.op === 'comment' && String(entry.text).includes('第 1 次派发'))
    const brief = worker[0]?.messages.find(message => message.source === 'user')?.text ?? ''
    const workerFace = (worker[0]?.tools ?? []).map(tool => tool.name)
    const mainFace = (main[0]?.tools ?? []).map(tool => tool.name)
    const last = main.at(-1)
    const rowAt = tableOf(last?.status ?? last?.command?.text ?? '')
    const gitRefs = snapshotsOf({ ws })
    return [
      [`exec dispatch (${label}): dispatch_task is in the main agent's face, and a model the catalog does not list is refused before anything starts, with the provider's catalog in the hint`, mainFace.includes('dispatch_task') && badModel?.isError === true && result(main[2]).includes('not in the catalog') && result(main[2]).includes('Models on this provider:') && result(main[2]).includes('glm-5.3-flash'), `face ${mainFace.includes('dispatch_task')}; ${result(main[2]).slice(0, 140)}`],
      [`exec dispatch (${label}): the valid call returns the dispatch summary at once: the task, the first attempt, the child id, provider and model, the light review, quick needs no plan, a 12-hex brief, the worktree and its branch`, summaryJson?.task === 'task-1' && summaryJson?.attempt === 1 && /^hz-task-1-a1-[0-9a-z]{6}$/.test(childId ?? '') && summaryJson?.provider === 'glm-probe' && summaryJson?.model === model && summaryJson?.review === 'light' && summaryJson?.plan === 'skipped' && /^[0-9a-f]{12}$/.test(summaryJson?.brief ?? '') && summaryJson?.worktree?.replaceAll('\\', '/') === '.worktrees/hz-task-1' && summaryJson?.branch === 'hz/task-1', JSON.stringify(summaryJson ?? null).slice(0, 220)],
      // The scripted seven requests stand (the sibling checks pin each of
      // them in place); after the last scripted step rc.1's goal-round driver
      // can beat the runner's teardown and run rounds on the drive goal. The
      // provider then repeats the terminal scripted step (plain `done`, no
      // tool calls), so the extra requests do no new work. Both endings occur
      // on this runtime - teardown first (7 main requests) or two rounds
      // first (9: artifacts 2026-11-12T21-24Z and 2026-11-13T12-32Z;
      // docs/FACTS.md §3). The envelope is the observed one, not a design
      // limit; a third shape reopens the judgment.
      [`exec dispatch (${label}): the dispatch did not wait for the worker: the main agent moved on while the worker was still making requests, the scripted requests stand with the drive goal's rounds possibly riding after them (rc.1, docs/FACTS.md §3), and the run ends in the pinned rc.1 exit shape`, main.length >= 7 && main.length <= 9 && (worker.at(-1)?.clock ?? Number.POSITIVE_INFINITY) > main[3]?.clock && tailOk(scenario, name, 'dsh-glm-hourness/execute'), `main ${main.length} step(s); worker's last clock ${worker.at(-1)?.clock ?? 'none'} vs main step 4 clock ${main[3]?.clock ?? 'none'}; exit ${scenario.status}`],
      [`exec dispatch (${label}): the worker runs on the dispatched model in its own worktree`, worker.length >= 10 && worker.every(step => step.model === model) && (lastToolResult(worker[1])?.text ?? '').trim() === wt, `${worker.length} request(s) on ${[...new Set(worker.map(step => step.model))].join(', ') || 'none'}; cwd ${(lastToolResult(worker[1])?.text ?? '').trim() || 'no output'}`],
      [`exec dispatch (${label}): the worker's first message is the brief, with no DSH return guidance in it (U1), and the handback the probe scripted passes the harness's own shape check`, brief.startsWith('# Task task-1: Add the feed') && brief.includes('You are a worker dispatched by the main agent') && brief.includes('brief ') && !brief.includes('Your parent agent id is') && isDeepStrictEqual(handbackProblems(EXEC_HAND_BACK), []), `brief ${brief.length} chars, head ${(brief.split('\n')[0] ?? '').slice(0, 60)}; guidance ${brief.includes('Your parent agent id is')}; problems ${JSON.stringify(handbackProblems(EXEC_HAND_BACK))}`],
      [`exec dispatch (${label}): the worker's face keeps the write and shell tools${label === 'GLM' ? '; the graph reads are deferred behind tool search since the ablation arm A3 carried (DESIGN.md 5.2a), like the nine graph writes' : ' and the graph reads'}, and loses the execute and operate tools; the main agent's face has no worker tools`, GRAPH_WRITE_TOOLS.every(name => !workerFace.includes(name)) && (label === 'GLM' ? ['graph_show', 'graph_open', 'graph_focus', 'graph_comment'].every(name => !workerFace.includes(name)) : ['graph_show', 'graph_open', 'graph_focus', 'graph_comment'].every(name => workerFace.includes(name))) && [...EXECUTE_TOOL_NAMES, ...OPERATE_TOOL_NAMES].every(name => !workerFace.includes(name)) && workerFace.includes(write) && workerFace.includes(shell) && WORKER_TOOL_NAMES.every(name => !mainFace.includes(name)), `worker face ${workerFace.length}, lost ${[...GRAPH_WRITE_TOOLS, ...EXECUTE_TOOL_NAMES, ...OPERATE_TOOL_NAMES].filter(name => workerFace.includes(name)).join(', ') || 'none'}, graph reads ${['graph_show', 'graph_open', 'graph_focus', 'graph_comment'].filter(name => workerFace.includes(name)).join(',') || 'deferred'}; main face worker tools ${WORKER_TOOL_NAMES.filter(name => mainFace.includes(name)).join(', ') || 'none'}`],
      [`exec dispatch (${label}): writes: in scope and the .hourness report run, out of scope and outside the worktree are refused and journaled`, lastToolResult(worker[2])?.isError !== true && existsSync(join(wt, 'site', 'feed', 'feed.json')) && lastToolResult(worker[3])?.isError === true && !existsSync(join(wt, 'notes.txt')) && lastToolResult(worker[4])?.isError === true && readFileSync(join(ws, 'README.md'), 'utf8') !== 'no\n' && lastToolResult(worker[5])?.isError !== true && existsSync(join(wt, '.hourness', 'report.md')) && violations.some(record => record.rule === 'worker-scope' && record.agentId === childId), `results ${[2, 3, 4, 5].map(at => `${lastToolResult(worker[at])?.isError ?? '-'}`).join(' ')}; worker-scope records ${violations.filter(record => record.rule === 'worker-scope').length}`],
      [`exec dispatch (${label}): no request of the dispatched worker or the plain subagent carries bootstrap_review in its face (a delegated child is never the main agent of an open takeover, face-migration 0.1 §6 D)`, worker.length > 0 && worker.every(step => (step.tools ?? []).every(tool => tool.name !== 'bootstrap_review')) && plain.length > 0 && plain.every(step => (step.tools ?? []).every(tool => tool.name !== 'bootstrap_review')), `worker ${(worker[0]?.tools ?? []).length} tool(s) over ${worker.length} request(s); plain ${(plain[0]?.tools ?? []).length} over ${plain.length}`],
      [`exec dispatch (${label}): the graph: status refused by name, the comment runs and lands in the task history as the worker's`, lastToolResult(worker[6])?.isError === true && lastToolResult(worker[7])?.isError !== true && history.some(entry => entry.actor === 'llm' && entry.text === 'probe worker comment'), `${lastToolResult(worker[6])?.isError}/${lastToolResult(worker[7])?.isError}; history ${JSON.stringify(history.map(entry => [entry.actor, entry.op]))}`],
      // The reset has two endings. The snapshot is made: the reset runs after
      // it (ref and journal line). Or the machine is loaded and the
      // snapshot's git calls cannot finish in time — a snapshot that cannot
      // be made refuses the command (src/guard/git-snapshot.ts), so the
      // worker's reset comes back refused with the harness's wording and no
      // snapshot exists. Both endings occurred (2026-12-02 artifact
      // glm-hourness-probe-2026-12-02T03-31-54Z: "git rev-parse timed out");
      // the refusal is the guard's contract, not a lost reset.
      [`exec dispatch (${label}): git: the push is refused with the branch correction and journaled; reset --hard runs after the harness's snapshot (ref and journal line there), or the snapshot could not be made in time and the guard refused the reset with its wording`, lastToolResult(worker[8])?.isError === true && result(worker[8]).includes('use git only on your branch') && ((lastToolResult(worker[9])?.isError !== true && snapshots.length === 1 && snapshots[0]?.subcommand === 'reset' && String(snapshots[0]?.ref ?? '').startsWith('refs/hourness/snapshots/') && gitRefs.length === 1) || (lastToolResult(worker[9])?.isError === true && result(worker[9]).includes('could not save a snapshot before "git reset --hard"') && snapshots.length === 0 && gitRefs.length === 0)) && violations.some(record => record.rule === 'worker-git' && record.agentId === childId), `push ${result(worker[8]).slice(0, 60)}; reset ${lastToolResult(worker[9])?.isError === true ? `refused: ${result(worker[9]).slice(0, 110)}` : 'ran'}; snapshot ${JSON.stringify(snapshots[0] ?? null).slice(0, 140)}; refs ${gitRefs.join(', ')}`],
      [`exec dispatch (${label}): the plain subagent's write is refused with the dispatch correction and the file is untouched`, startedName !== undefined && plainWrite?.isError === true && result(plain[1]).includes('plain subagent tool') && readFileSync(join(ws, 'README.md'), 'utf8') !== 'plain\n', `started ${startedName ?? 'none'}; ${plainWrite?.isError}:${result(plain[1]).slice(0, 90)}`],
      [`exec dispatch (${label}): the worker's command-position sleep runs (the no-wait rule judges the main agent only, nowait design §3 Q3): an allowed record line carries it and no main-agent-no-wait record names the worker`, lastToolResult(worker[10])?.isError !== true && commands.some(line => line.verdict === 'allowed' && JSON.stringify(line).includes('sleep')) && violations.every(record => record.rule !== 'main-agent-no-wait' || record.agentId !== childId), `sleep ${lastToolResult(worker[10])?.isError}:${(lastToolResult(worker[10])?.text ?? '').slice(0, 40)}; record ${commands.filter(line => JSON.stringify(line).includes('sleep')).map(line => `${line.tool}:${line.verdict}`).join(',') || 'none'}`],
      [`exec dispatch (${label}): no settlement notice for the dispatched worker reaches the main agent (delivery caller), while the plain subagent's does`, childId !== undefined && settled.length >= 1 && settled.every(message => !String(message.text).includes(childId)), `${settled.length} settlement(s): ${settled.map(message => String(message.text).slice(0, 40)).join(' | ') || 'none'}`],
      [`exec dispatch (${label}): the command record of the chain is under .llm/execute/tasks/task-1: allowed writes, refusals, and the reset line with its git subcommand, whether the reset ran or the guard refused it for a snapshot it could not save`, commands.length >= 5 && commands.some(line => line.verdict === 'allowed' && line.tool === 'write' && line.writes === true) && commands.some(line => line.verdict === 'refused') && commands.some(line => line.tool === 'pwsh' && JSON.stringify(line.git ?? []).includes('reset')), `${commands.length} line(s): ${commands.map(line => `${line.tool}:${line.verdict}`).join(', ') || 'none'}`],
      [`exec dispatch (${label}): the dispatch comment on the task carries the child, the model and the reason`, dispatchComment !== undefined && String(dispatchComment.text).includes(`模型 glm-probe/${model}，理由：${EXEC_WHY}`) && String(dispatchComment.text).includes(childId ?? ''), (String(dispatchComment?.text ?? '').split('\n')[0] ?? 'no comment').slice(0, 170)],
      [`exec dispatch (${label}): /status lists the execute row in effect with its dispatch line, and the run ends in the pinned rc.1 exit shape with nothing from the execute row on stderr`, rowAt.execute?.status === ACTED && (rowAt.execute?.reason ?? '').includes('dispatch_task') && tailOk(scenario, name, 'dsh-glm-hourness/execute'), `${JSON.stringify(rowAt.execute ?? null)}; exit ${scenario.status}; stderr line ${stderrOf(name).split('\n').find(line => line.includes('execute')) ?? 'none'}`],
    ]
  })
}

/**
 * E5 (M7 design §3.3, §3.4; scenario glm-exec-plan): what the plan and
 * communication tools did on the real runtime. The request ids the scripts
 * answer are runtime values; the checks read them back out of the notice
 * bodies the requests carried.
 */
function planChecks() {
  const name = EXEC_PLAN
  const ws = join(runDir, name, 'ws')
  const main = execPlan.steps.filter(step => step.sessionId === execPlan.steps[0]?.sessionId)
  const result = step => lastToolResult(step)?.text ?? ''
  const summary = index => { try { return JSON.parse(result(main[index])) } catch { return undefined } }
  // The main agent dispatches task-2 first (so worker one's early sibling
  // talk finds the register filled), the dispatch summaries swap with it.
  const child1 = summary(3)?.childId
  const child2 = summary(2)?.childId
  const worker1 = child1 === undefined ? [] : bySession(execPlan, child1)
  const worker2 = child2 === undefined ? [] : bySession(execPlan, child2)
  const face = step => (step?.tools ?? []).map(tool => tool.name)
  const notices = main.flatMap(step => messagesOf(step, 'glm-hourness-execute'))
  // The dump carries the notice bodies, not their summaries: the plan notice's
  // body opens with the rendered section and the usage line, the question's
  // with the question and the assumption. A delivered notice stays in the
  // session, so later requests repeat it — the checks count distinct ids.
  const planNoticeTexts = notices.filter(message => message.text.includes('Review it: answer_worker')).map(message => message.text)
  const questionNoticeTexts = notices.filter(message => message.text.includes('The worker continues on its own assumption')).map(message => message.text)
  const noticeIds = texts => new Set(texts.map(text => requestIdOf(text)).filter(id => id !== undefined))
  const taskNode = (id) => { try { return JSON.parse(readFileSync(join(ws, 'docs', 'graph', 'nodes', `${id}.json`), 'utf8')) } catch { return undefined } }
  const task1 = taskNode('task-1')
  const history1 = task1?.history ?? []
  const approval = history1.find(entry => entry.op === 'comment' && entry.actor === 'harness' && String(entry.text ?? '').startsWith('计划第 1 版已批'))
  const requestIdOf = text => /"request": "(R-[0-9a-z]{6})"/.exec(text)?.[1]
  return [
    [`exec plan: the worker's face has submit_plan and ask_main, none of the main agent's tools; the main agent's face has answer_worker`, ['submit_plan', 'ask_main'].every(tool => face(worker1[0]).includes(tool)) && ['answer_worker', 'dispatch_task'].every(tool => !face(worker1[0]).includes(tool)) && face(main[0]).includes('answer_worker') && WORKER_TOOL_NAMES.every(tool => !face(main[0]).includes(tool)), `worker face ${face(worker1[0]).length}; answer_worker in main ${face(main[0]).includes('answer_worker')}`],
    [`exec plan: the write before an approved plan is refused by the plan gate with the way out`, lastToolResult(worker1[1])?.isError === true && result(worker1[1]).includes('needs an approved plan') && result(worker1[1]).includes('submit_plan'), result(worker1[1]).slice(0, 140)],
    [`exec plan: send_message between siblings reaches the other tree member (0.2.2-rc.3 delivers within the sender's tree; 0.2.2-rc.1 refused siblings as another parent session)`, lastToolResult(worker1[2])?.isError !== true && result(worker1[2]).includes('message delivered to agent agent-1'), result(worker1[2]).slice(0, 100)],
    [`exec plan: a plan that fails the checks comes back to the worker at once and nobody is notified`, lastToolResult(worker1[3])?.isError === true && result(worker1[3]).includes('not covered by any step') && noticeIds(planNoticeTexts).size === 2, `${result(worker1[3]).slice(0, 100)}; plan notice ids ${noticeIds(planNoticeTexts).size}`],
    [`exec plan: the passing plan lands on the task body as version 1 pending review, the notices name their requests, and the submit returns approved`, String(task1?.body ?? '').includes('第 1 版 · 主 Agent 已批') && history1.some(entry => entry.op === 'edit' && String(entry.reason ?? '').includes('submit_plan')) && noticeIds(planNoticeTexts).size === 2 && lastToolResult(worker1[4])?.isError !== true && result(worker1[4]).includes('"status":"approved"') && result(worker1[4]).includes('"version":1'), `body ${(task1?.body ?? '').split('\n').find(line => line.startsWith('第 1 版')) ?? 'no section'}; submit ${result(worker1[4]).slice(0, 60)}; plan notice ids ${noticeIds(planNoticeTexts).size}`],
    [`exec plan: the approval writes the approval comment with the worker's child id, and the section's digest matches it`, approval !== undefined && /^计划第 1 版已批 · 摘要 [0-9a-f]{12} · hz-task-1-a1-[0-9a-z]{6} · .+$/.test(approval.text) && approval.text.includes(child1 ?? ''), approval?.text ?? 'no approval comment'],
    [`exec plan: the write inside the approved paths runs after the approval, and the send_message the main agent made during the wait arrived at that step (U3)`, lastToolResult(worker1[5])?.isError !== true && existsSync(join(ws, '.worktrees', 'hz-task-1', 'site', 'feed', 'feed.json')) && messagesOf(worker1[5], 'agent-message').some(message => message.text.includes('twenty items')), `write ${lastToolResult(worker1[5])?.isError}; relay ${messagesOf(worker1[5], 'agent-message').length}`],
    [`exec plan: the answer to ask_main returns inside the same call, and the question notice carried the request id`, lastToolResult(worker1[6])?.isError !== true && result(worker1[6]).includes('"status":"answered"') && result(worker1[6]).includes('Twenty items, then stop.') && noticeIds(questionNoticeTexts).size === 1 && questionNoticeTexts.some(text => text.includes('Cap the feed at how many items?')), `${result(worker1[6]).slice(0, 80)}; question notice ids ${noticeIds(questionNoticeTexts).size}`],
    [`exec plan: every answer_worker of the main agent delivered, the second worker's plan was approved in its own call, and both workers ended with the structured handback`, result(main[6]).includes('"delivered":true') && result(main[7]).includes('"delivered":true') && result(main[9]).includes('"delivered":true') && worker1.length === 7 && result(worker1.at(-1)).includes('"status":"answered"') && worker2.length === 2 && result(worker2.at(-1)).includes('"status":"approved"'), `approves ${[6, 7, 9].map(index => result(main[index]).slice(0, 20)).join(' | ')}; worker1 ${worker1.length}, worker2 ${worker2.length}`],
    [`exec plan: the run ends in the pinned rc.1 exit shape with nothing from the execute row on stderr`, tailOk(execPlan, name, 'dsh-glm-hourness/execute'), `exit ${execPlan.status}; main ${main.length} step(s); worker1 ${worker1.length}, worker2 ${worker2.length}`],
  ]
}

/**
 * E6 (M7 design §3.6, §3.7; scenario glm-exec-review): what the handback
 * processing and the review loop did on the real runtime. The main agent's
 * scripted steps, in order: focus, the worker dispatch, the person's floor
 * edit while the worker runs (reval design §4.1), a sleep, the review
 * dispatched light (refused), the review dispatched full (the voiding
 * verdict), a sleep (the void's re-dispatch and its second void), the
 * review again (the blocking round), a sleep, the review while stopped
 * (refused), the question to the person, the person's words, their recorded
 * answer, the review once more (the passing round), a sleep, done. The reval
 * pins (design 0.2 §12): the person widens the floor while the worker runs,
 * the dispatch comment carries the policy row, the handback names the 政策差
 * with a policy notice to the holder, and the reviewer's brief carries the
 * policy delta section.
 */
function reviewChecks() {
  const name = EXEC_REVIEW
  const ws = join(runDir, name, 'ws')
  const main = execReview.steps.filter(step => step.sessionId === execReview.steps[0]?.sessionId)
  const result = step => lastToolResult(step)?.text ?? ''
  const nodeId = file => { try { return JSON.parse(readFileSync(join(ws, 'docs', 'graph', 'nodes', file), 'utf8')) } catch { return undefined } }
  const taskNode = nodeId('task-1.json')
  const history = taskNode?.history ?? []
  const handbackComment = history.find(entry => entry.op === 'comment' && entry.actor === 'harness' && String(entry.text ?? '').startsWith('第 1 次交回'))
  const executeNotices = main.flatMap(step => messagesOf(step, 'glm-hourness-execute'))
  const reviewId = executeNotices.map(message => /review dispatch of (task-\d+)/.exec(message.text)?.[1]).find(id => id !== undefined)
  const reviewNode = reviewId === undefined ? undefined : nodeId(`${reviewId}.json`)
  const reviewHistory = reviewNode?.history ?? []
  const voidComments = reviewHistory.filter(entry => entry.op === 'comment' && String(entry.text ?? '').startsWith('审查作废 · '))
  const dispatchComments = reviewHistory.filter(entry => entry.op === 'comment' && /第 \d+ 次派发/.test(String(entry.text ?? '')))
  const roundComments = reviewHistory.filter(entry => entry.op === 'comment' && /^第 \d+ 轮：/.test(String(entry.text ?? '')))
  const stopDrafts = main.flatMap(step => messagesOf(step, 'glm-hourness-loop'))
  const questionNode = nodeId('question-1.json')
  const lightRefusal = main.find(step => result(step).includes('the change hits the must-review floor'))
  const stoppedRefusal = main.find(step => result(step).includes('waiting_human'))
  const recorded = main.find(step => result(step).includes('decided'))
  // The reval pins (design 0.2 §12): the dispatch comment's policy row, the handback's 政策差, the reviewer brief's delta.
  const workerDispatchComment = history.find(entry => entry.op === 'comment' && entry.actor === 'harness' && String(entry.text ?? '').startsWith('第 1 次派发'))
  const dispatchTail = String(workerDispatchComment?.text ?? '').split('\n')
  const POLICY_ROW = /^policy: (?:gate|floor|rules|checker)@[0-9a-f]{12}(?: (?:gate|floor|rules|checker)@[0-9a-f]{12}){3}$/
  const reviewerChildId = (() => { try { return JSON.parse(result(main[6])).childId } catch { return undefined } })()
  const firstReviewer = reviewerChildId === undefined ? [] : bySession(execReview, reviewerChildId)
  const reviewerBrief = firstReviewer[0]?.messages.find(message => message.source === 'user')?.text ?? ''
  const DELTA = '- Policy changed since the dispatch: floor. The forms now in force: gate/norm-merge-gate and floor/norm-review-floor — read with graph_show; rules — the rules board page. Judge the change against the forms as they stand now.'
  // m7-habits + m7-handback-path-check: the reopened flow and the all-test escalation.
  const reopen = history.find(entry => entry.op === 'status' && entry.from === 'done' && entry.to === 'doing')
  const violations = (() => { try { return readFileSync(join(runDir, name, 'home', 'audit', 'violations.jsonl'), 'utf8') } catch { return '' } })()
  const briefOfChild = childId => childId === undefined ? '' : bySession(execReview, childId)[0]?.messages.find(message => message.source === 'user')?.text ?? ''
  const firstWorkerBrief = briefOfChild((() => { try { return JSON.parse(result(main[2])).childId } catch { return undefined } })())
  const reworkBrief = briefOfChild((() => { try { return JSON.parse(result(main[19])).childId } catch { return undefined } })())
  const reworkHandback = history.filter(entry => entry.op === 'comment' && String(entry.text ?? '').startsWith('第 2 次交回')).at(-1)
  const testerHandback = (nodeId('task-2.json')?.history ?? []).filter(entry => entry.op === 'comment' && String(entry.text ?? '').startsWith('第 1 次交回')).at(-1)
  const STANDING = '- Leave nothing this change strands: delete code nothing uses after it and text it no longer holds true; rewrite a clause that no longer holds as a whole instead of stacking a patch on it; do not add IDE- or tool-specific directories or configuration to the repository (ones the project already commits stay as they are).'
  const CAUSE_SENTENCE = `- This task was reopened after being done; the reopen was for: ${REOPEN_WHY}. Find the cause before you change code, and hand back with the handback field "cause" saying what the cause is and why this change fixes the cause and not only a symptom.`
  return [
    [`exec review: the worker's done handback lands as one summary comment with the counts, and the floor hit upgrades the light dispatch to 全审 with the annotation`, handbackComment !== undefined && /有效深浅 全审/.test(String(handbackComment.text)) && /审查改为全审：碰到必须全审清单第 0 类/.test(String(handbackComment.text)) && /问题 0 · 假设 0/.test(String(handbackComment.text)), String(handbackComment?.text ?? 'no handback comment').split('\n').slice(0, 4).join(' | ')],
    [`exec review: the review task exists under the task with the source edge, and the handback notice names its dispatch`, reviewNode !== undefined && reviewNode.parent === 'task-1' && (reviewNode.edges ?? []).some(edge => edge.type === 'source' && edge.to === 'task-1') && executeNotices.some(message => message.text.includes(`review dispatch of ${reviewId}`)), `review task ${reviewId ?? 'none'}: ${reviewNode?.status ?? 'none'}; notices ${executeNotices.length}`],
    [`exec review: the review dispatched light is refused because the change hits the must-review floor`, lightRefusal !== undefined && result(lightRefusal).includes('depth full'), result(lightRefusal ?? main[5]).slice(0, 160)],
    [`exec review (reval): the dispatch comment ends with the pins line and the policy line, four classes each 12 hex digits`, dispatchTail.at(-2)?.startsWith('pins: ') === true && POLICY_ROW.test(dispatchTail.at(-1) ?? ''), dispatchTail.slice(-2).join(' | ') || 'no dispatch comment'],
    [`exec review (reval): the handback names the 政策差 and the holder is told by a policy notice (the recorded request carries only the source kind, so the text is the fact; the payload shape is pinned by tests/execute-handback.spec)`, String(handbackComment?.text ?? '').includes('政策差：floor') && executeNotices.some(message => message.text.includes('changed while it ran: floor')), String(handbackComment?.text ?? 'no handback comment').split('\n').filter(line => line.startsWith('政策差')).join(' | ') || 'no 政策差 line'],
    [`exec review (reval): the reviewer's brief carries the policy delta with the class the handback named`, reviewerBrief.includes(DELTA), `brief ${reviewerBrief.length} chars, delta ${reviewerBrief.includes('Policy changed since the dispatch')}`],
    [`exec review (grader trio): the reviewer's brief carries the calibration lines — one yes/no per item, the boundary said, nothing to lean on but the change`, reviewerBrief.includes('- Judge each acceptance:<i> as one yes/no question: a finding shows one item unmet, or it does not; do not merge items into one finding.') && reviewerBrief.includes('say the boundary you judged by in the finding\'s "what"') && reviewerBrief.includes('no reference solution and no expected verdict for the reviewed task'), `brief ${reviewerBrief.length} chars; ${['Judge each acceptance:<i>', 'boundary you judged by', 'no expected verdict'].map(marker => reviewerBrief.includes(marker)).join('/')}`],
    [`exec review: the first verdict covers one item, the round is voided and re-dispatched with the same model and why, and the second void goes back without another dispatch`, voidComments.length === 1 && dispatchComments.length >= 2 && String(dispatchComments[1]?.text ?? '').includes(String((/模型 (glm-probe\/[^，]+)/.exec(String(dispatchComments[0]?.text ?? '')) ?? [])[1] ?? '¶')) && String(dispatchComments[1]?.text ?? '').includes(REVIEW_WHY) && executeNotices.some(message => message.text.includes('voided')), `${voidComments.length} void(s); ${dispatchComments.map(entry => String(entry.text).split('\n')[0]).join(' | ') || 'no dispatches'}`],
    [`exec review: the blocking verdict is normalized: the finding naming no accepted criterion is demoted, the real one blocks`, String(reviewHistory.find(entry => entry.op === 'comment' && String(entry.text ?? '').startsWith('审查交回'))?.text ?? '').includes('挡路 1 · 不挡路 1 · 改为不挡路 1 条'), String(reviewHistory.find(entry => entry.op === 'comment' && String(entry.text ?? '').startsWith('审查交回'))?.text ?? 'no verdict comment').split('\n')[0]],
    [`exec review: the blocking round stops at once (the seed is the person's word): the round comment carries · 停下 and the stop draft reaches the main agent`, roundComments[0] !== undefined && String(roundComments[0].text).endsWith('· 停下') && /^第 1 轮：挡路 1，不挡路 1 · 全审 · /.test(String(roundComments[0].text)) && stopDrafts.length >= 1 && stopDrafts.some(message => message.text.includes('review rounds, 1 blocking findings left') && message.text.includes('propose_to_human')), `${roundComments.map(entry => String(entry.text)).join(' | ') || 'no rounds'}; drafts ${stopDrafts.length}`],
    [`exec review: a dispatch while stopped is refused waiting_human, and the recorded answer of the person decides the question with their words as the relay`, stoppedRefusal !== undefined && recorded !== undefined && questionNode?.status === 'done' && String(questionNode.history.at(-1)?.relay ?? '').includes('先修挡路的那一处'), `${result(stoppedRefusal ?? main[10]).slice(0, 80)} | ${String(questionNode?.history.at(-1)?.relay ?? 'no relay')} | ${result(recorded ?? main[13]).slice(0, 60)}`],
    [`exec review: after the answer the pass round is dispatched and runs: the review task is doing or done with the patch-id evidence when the round settles (the pass path itself is pinned by tests/execute-handback.spec against the real engine and git)`, reviewNode !== undefined && dispatchComments.length >= 4 && ['doing', 'done'].includes(reviewNode.status) && (reviewNode.status !== 'done' || roundComments.length >= 2), `status ${reviewNode?.status ?? 'none'}; dispatches ${dispatchComments.length}; rounds ${roundComments.map(entry => String(entry.text).slice(0, 30)).join(' | ') || 'none'}`],
    [`exec review (m7-habits): the task was closed and reopened with a reason, and the reopen is on its history`, reopen !== undefined && String(reopen.reason ?? '').includes(REOPEN_WHY), `reopen ${reopen === undefined ? 'none' : String(reopen.reason).slice(0, 60)}`],
    [`exec review (m7-habits): the first brief carries the standing sentence but no cause sentence; the rework brief carries both and the reopen's reason`, firstWorkerBrief.includes(STANDING) && !firstWorkerBrief.includes('reopened after being done') && reworkBrief.includes(STANDING) && reworkBrief.includes(CAUSE_SENTENCE), `first ${firstWorkerBrief.length} chars has cause: ${firstWorkerBrief.includes('reopened after being done')}; rework has cause: ${reworkBrief.includes('reopened after being done')}`],
    [`exec review (m7-habits): the causeless rework handback is refused by handback-cause with the rule id in the violation journal, and the accepted one lands as the 原因 line of the 第 2 次交回 comment`, violations.includes('"rule":"handback-cause"') && reworkHandback !== undefined && String(reworkHandback.text).split('\n').some(line => line.startsWith(`原因 ${REWORK_CAUSE}`)), `journal has the denial: ${violations.includes('"rule":"handback-cause"')}; rework handback ${String(reworkHandback?.text ?? 'none').split('\n').find(line => line.startsWith('原因')) ?? 'no cause line'}`],
    [`exec review (m7-handback-path-check): the tester's change is test files only and its declared-light handback escalates to 全审 with the path check as the annotation`, testerHandback !== undefined && /有效深浅 全审（审查改为全审：改动全在测试文件里）/.test(String(testerHandback.text)), String(testerHandback?.text ?? 'no tester handback').split('\n').find(line => line.startsWith('有效深浅')) ?? 'no depth line'],
    [`exec review: the run ends in the pinned rc.1 exit shape with nothing from the execute row on stderr`, tailOk(execReview, name, 'dsh-glm-hourness/execute'), `exit ${execReview.status}; main ${main.length} step(s)`],
  ]
}

/** What `git` prints in `cwd`, trimmed; empty when it fails. */
const gitOut = (cwd, ...args) => {
  const result = spawnSync('git', args, { cwd, encoding: 'utf8' })
  return result.status === 0 ? result.stdout.trim() : ''
}

/**
 * E6b (docs-at-hand design 0.3 §4.4, §6, §6.4; scenario glm-exec-docs): what
 * the component-doc sentence and the docs gaps did on the real runtime. The
 * main agent's scripted steps, in order: focus, worker one (task-1), a sleep,
 * worker two (task-2), a sleep, the review of task-1 dispatched full, a
 * sleep, done.
 */
function docsChecks() {
  const name = EXEC_DOCS
  const ws = join(runDir, name, 'ws')
  const main = execDocs.steps.filter(step => step.sessionId === execDocs.steps[0]?.sessionId)
  const result = step => lastToolResult(step)?.text ?? ''
  const nodeId = file => { try { return JSON.parse(readFileSync(join(ws, 'docs', 'graph', 'nodes', file), 'utf8')) } catch { return undefined } }
  const handbackComment = task => nodeId(`${task}.json`)?.history.find(entry => entry.op === 'comment' && entry.actor === 'harness' && String(entry.text ?? '').startsWith('第 1 次交回'))
  const first = handbackComment('task-1')
  const second = handbackComment('task-2')
  const childOf = index => { try { return JSON.parse(result(main[index])).childId } catch { return undefined } }
  const worker1 = childOf(2) === undefined ? [] : bySession(execDocs, childOf(2))
  const worker2 = childOf(4) === undefined ? [] : bySession(execDocs, childOf(4))
  const reviewer = childOf(6) === undefined ? [] : bySession(execDocs, childOf(6))
  const briefOf = steps => steps[0]?.messages.find(message => message.source === 'user')?.text ?? ''
  const brief1 = briefOf(worker1)
  const brief2 = briefOf(worker2)
  const reviewBrief = briefOf(reviewer)
  const notices = main.flatMap(step => messagesOf(step, 'glm-hourness-execute'))
  const reviewId = notices.map(message => /review dispatch of ([a-z0-9-]+)/.exec(message.text)?.[1]).find(id => id !== undefined)
  const reviewNode = reviewId === undefined ? undefined : nodeId(`${reviewId}.json`)
  const GAP = 'site/feed changed code but its AGENTS.md was not touched and the handback says nothing about it.'
  const CHECKLIST = 'Component docs: if the handback names a component whose AGENTS.md was not updated, check that "still true" holds; a doc that carries a to-do list, progress or decision conclusions is misplaced. A stale doc is a non-blocking finding unless an acceptance item covers docs.'
  const KEEP_TRUE = component => `- Component doc covering your scope: ${component}/AGENTS.md. Keep it true: update it in the same commits when your change alters what it says; otherwise say in the handback field "docs" why it still holds.`
  return [
    [`exec docs: each worker's brief carries the component-doc sentence for the component its scope sits in`, brief1.includes(KEEP_TRUE('site/feed')) && brief2.includes(KEEP_TRUE('site/rss')), `brief1 ${brief1.length} chars, has site/feed: ${brief1.includes(KEEP_TRUE('site/feed'))}; brief2 has site/rss: ${brief2.includes(KEEP_TRUE('site/rss'))}`],
    [`exec docs: worker one handed back without the docs field and the summary comment says the gap`, first !== undefined && String(first.text).includes(`Docs: ${GAP}`), String(first?.text ?? 'no handback comment').split('\n').filter(line => line.startsWith('Docs:')).join(' | ') || 'no Docs line'],
    [`exec docs: worker two's docs line is recorded verbatim and raises no gap for the component it names`, second !== undefined && String(second.text).includes('Docs: still true: site/rss/AGENTS.md') && !String(second.text).includes('changed code but its AGENTS.md was not touched'), String(second?.text ?? 'no handback comment').split('\n').filter(line => line.startsWith('Docs:')).join(' | ') || 'no Docs line'],
    [`exec docs: the reviewer starts from the gap line in its context and the component-docs rule on its checklist verbatim`, reviewBrief.includes(`- The handback says of the component docs:\n  - ${GAP}`) && reviewBrief.includes(CHECKLIST), `review brief ${reviewBrief.length} chars, context line ${reviewBrief.includes(GAP)}, checklist ${reviewBrief.includes('Component docs: if the handback names')}`],
    [`exec docs (reval negative): no policy change between the dispatches and the handbacks, so neither handback comment carries a 政策差 line and no policy notice goes out`, first !== undefined && second !== undefined && !String(first.text).includes('政策差') && !String(second.text).includes('政策差') && !notices.some(message => message.text.includes('changed while it ran')), `first 政策差 ${String(first?.text ?? '').includes('政策差')}, second 政策差 ${String(second?.text ?? '').includes('政策差')}`],
    [`exec docs (reval negative): the reviewer brief has no policy delta section`, reviewBrief !== '' && !reviewBrief.includes('Policy changed since the dispatch'), `review brief ${reviewBrief.length} chars, delta ${reviewBrief.includes('Policy changed since the dispatch')}`],
    [`exec docs: the review of task-1 is dispatched and alive when the run ends (the pass path itself is pinned by tests/execute-handback.spec against the real engine and git; the headless runner's shutdown timing decides nothing here, E6), and the run ends in the pinned rc.1 exit shape with nothing from the execute row on stderr`, reviewNode !== undefined && ['approved', 'doing', 'done'].includes(reviewNode.status) && tailOk(execDocs, name, 'dsh-glm-hourness/execute'), `review ${reviewId ?? 'none'}: ${reviewNode?.status ?? 'none'}; exit ${execDocs.status}; stderr ${stderrOf(name).split('\n').find(line => line.includes('execute')) ?? 'none'}`],
  ]
}

/** The pieces both merge scenarios read: the main agent's requests, the result of the scripted step at an index, the check records, the advances, the trunk-advance violations and the execute notices. */
function mergeRun(scenario, name) {
  const ws = join(runDir, name, 'ws')
  const main = scenario.steps.filter(step => step.sessionId === scenario.steps[0]?.sessionId)
  // The request after scripted step `index` carries that step's tool result.
  const resultOf = index => lastToolResult(main[index + 1])
  return {
    ws,
    main,
    text: index => resultOf(index)?.text ?? '',
    refused: index => resultOf(index)?.isError === true,
    records: mergeRecords[name],
    advances: jsonl(join(ws, '.llm', 'execute', 'advances.jsonl')),
    violations: jsonl(join(runDir, name, 'home', 'audit', 'violations.jsonl')).filter(record => record.rule === 'trunk-advance-checked'),
    notices: main.flatMap(step => messagesOf(step, 'glm-hourness-execute')),
  }
}

/**
 * E7 (M7 design §3.8, §3.11.1; scenario glm-exec-merge): what the merge
 * gate did on the real runtime. The main agent's scripted steps, in order:
 * focus, the graph commit, the dispatch, a sleep, the squash, check_commit,
 * a sleep, the --no-ff merge, the fast-forward, the worktree test, a sleep,
 * the check of the FAIL commit, a sleep, its fast-forward, the reopen, the
 * second dispatch, a sleep, the second squash, the alias move, check_commit
 * after it, a sleep, done.
 */
function mergeChecks() {
  const { ws, text, refused, records, advances, violations, notices } = mergeRun(execMerge, EXEC_MERGE)
  const rev = ref => gitOut(ws, 'rev-parse', '--verify', '--quiet', ref)
  const root = gitOut(ws, 'rev-list', '--max-parents=0', 'main')
  const squash = rev('refs/heads/merge/task-1')
  const graphCommit = squash === '' ? '' : rev(`${squash}^`)
  const rework = rev('refs/heads/merge/task-1-r2')
  const fail = rev('refs/heads/probe/fail')
  const archived = rev('refs/heads/hz/task-1@1')
  const short = commit => commit.slice(0, 12)
  const taskNode = (() => { try { return JSON.parse(readFileSync(join(ws, 'docs', 'graph', 'nodes', 'task-1.json'), 'utf8')) } catch { return undefined } })()
  const history = taskNode?.history ?? []
  const comments = history.filter(entry => entry.op === 'comment' && entry.actor === 'harness').map(entry => String(entry.text ?? ''))
  const dones = history.filter(entry => entry.op === 'status' && entry.to === 'done')
  const evidenceOf = entry => entry?.evidence ?? []
  const hasEvidence = (entry, commit) => entry?.actor === 'harness' && evidenceOf(entry).some(item => item.kind === 'commit' && item.ref === commit) && evidenceOf(entry).some(item => item.kind === 'test' && item.exit === 0)
  const passedOf = commit => records.find(record => record.kind === 'commands' && record.commit === commit && record.passed)
  const unchecked = advances.find(line => line.ref === 'local' && line.to === rework && line.ok === false)
  const after = advances.find(line => line.ref === 'local' && line.checkedAfter === true && line.check === rework)
  const health = healthOf(execMerge).execute
  const graphPaths = graphCommit === '' ? [] : gitOut(ws, 'diff', '--name-only', root, graphCommit).split('\n').filter(line => line !== '')
  const line = entry => entry === undefined ? 'none' : `${entry.ref} ${short(entry.from ?? '')}..${short(entry.to ?? '')} ok ${entry.ok}`
  return [
    [`exec merge: a docs/graph-only commit on the main branch passes by paths (only: true, no check), and its trunk check writes a trunk record`, !refused(1) && graphPaths.length > 0 && graphPaths.every(path => path.startsWith('docs/graph/')) && advances.some(entry => entry.ref === 'local' && entry.from === root && entry.to === graphCommit && entry.ok === true && entry.only === true && entry.check === null) && records.some(record => record.kind === 'trunk' && record.commit === graphCommit && record.passed), `${text(1).slice(0, 60)} | ${graphPaths.length} path(s) | ${advances.filter(entry => entry.only === true).map(line).join('; ') || 'no only line'}`],
    [`exec merge: the main agent squashes the task branch in the task worktree into one commit on main with the Hourness-Task: task-1 trailer`, !refused(4) && squash !== '' && graphCommit !== '' && gitOut(ws, 'rev-parse', `${graphCommit}^`) === root && gitOut(ws, 'log', '-1', '--format=%(trailers:key=Hourness-Task,valueonly)', squash) === 'task-1' && gitOut(ws, 'diff', '--name-only', graphCommit, squash) === 'src/feed.json', `${short(squash) || 'no squash commit'}: ${text(4).slice(0, 100)}`],
    [`exec merge: check_commit starts the job on the external provider hourness-gate (U2): status started, the row has no sync note, and the pass notice names git merge --ff-only`, text(5).includes('"status":"started"') && health !== undefined && !health.reason.includes('检查以同步方式运行') && notices.some(message => message.text.includes(`${short(squash)} passed the merge checks`) && message.text.includes(`git merge --ff-only ${squash}`)), `${text(5).slice(0, 120)} | ${JSON.stringify(health ?? null).slice(0, 160)}`],
    [`exec merge: checks.jsonl has a verified passed record of the squash commit with both commands and the task`, passedOf(squash) !== undefined && passedOf(squash).ran.length === 2 && isDeepStrictEqual(passedOf(squash).tasks, ['task-1']), records.map(record => `${record.kind}:${short(record.commit)}:${record.passed}`).join(', ') || 'no verified record'],
    [`exec merge: git merge --no-ff hz/task-1 is refused with the right path and journaled trunk-advance-checked`, refused(7) && text(7).includes('Right path:') && text(7).includes('check_commit') && violations.some(record => record.effect === undefined), text(7).split('\n')[0]?.slice(0, 160) ?? 'no result'],
    [`exec merge: git merge --ff-only merge/task-1 runs and advances.jsonl has the checked local line`, !refused(8) && advances.some(entry => entry.ref === 'local' && entry.from === graphCommit && entry.to === squash && entry.ok === true && entry.check === squash && (entry.tasks ?? []).includes('task-1')), `${text(8).slice(0, 80)} | ${advances.map(line).join('; ') || 'no advance'}`],
    [`exec merge: the task is done with the harness's commit and test evidence and the 进主干 comment, and its worktree is gone`, hasEvidence(dones[0], squash) && comments.some(comment => comment.startsWith(`进主干 ${short(squash)}`)) && text(9).trim() === 'False', `${JSON.stringify(evidenceOf(dones[0])).slice(0, 160)} | worktree ${text(9).trim() || 'unknown'}`],
    [`exec merge: the trunk check after the advance writes a kind trunk record for the new main`, records.some(record => record.kind === 'trunk' && record.commit === squash), records.filter(record => record.kind === 'trunk').map(record => `${short(record.commit)}${record.skipped === true ? ' (covered)' : ''}`).join(', ') || 'no trunk record'],
    [`exec merge: the commit carrying FAIL fails its check (no passed record, 检查第 1 次没过 on the task) and its fast-forward is refused`, fail !== '' && records.some(record => record.commit === fail && !record.passed) && !records.some(record => record.commit === fail && record.passed) && comments.some(comment => comment.startsWith('检查第 1 次没过：')) && refused(13) && text(13).includes('without a passed merge check') && !advances.some(entry => entry.to === fail), `${comments.find(comment => comment.startsWith('检查第')) ?? 'no failure comment'} | ${text(13).split('\n')[0]?.slice(0, 120) ?? ''}`],
    [`exec merge: the task reopened and dispatched again renames the branch the squash left behind to hz/task-1@1 (the reuse on a second rework is pinned by tests/execute-git.spec.ts)`, !refused(14) && !refused(15) && archived !== '' && archived !== squash && gitOut(ws, 'rev-parse', `${archived}^`) === graphCommit && comments.some(comment => comment.startsWith('第 2 次派发')), `hz/task-1@1 ${short(archived) || 'missing'} | ${text(14).slice(0, 60)} | ${text(15).slice(0, 80)}`],
    [`exec merge: the alias move of the main branch is found after the call: an unchecked local line, a detected-after violation and the notice, and no evidence then`, !refused(18) && unchecked !== undefined && violations.some(record => record.effect === 'detected-after') && notices.some(message => message.text.includes(short(rework)) && message.text.includes('No evidence was recorded')) && !dones.some(entry => hasEvidence(entry, rework) && Date.parse(entry.at) < Date.parse(unchecked.at)), `${line(unchecked)} | ${violations.map(record => record.effect ?? 'refused').join(', ') || 'no violation'}`],
    [`exec merge: check_commit after the move passes and writes the evidence with 检查在前进之后 and the checkedAfter line, and the rework's worktree is gone`, passedOf(rework) !== undefined && after !== undefined && hasEvidence(dones.at(-1), rework) && taskNode?.status === 'done' && comments.some(comment => comment.startsWith(`进主干 ${short(rework)}`) && comment.includes('检查在前进之后')) && !existsSync(mergeWt), `${line(after)} | ${comments.find(comment => comment.includes('检查在前进之后'))?.slice(0, 100) ?? 'no comment'} | status ${taskNode?.status ?? 'none'}`],
    [`exec merge: the run ends in the pinned rc.1 exit shape with nothing from the execute row on stderr`, tailOk(execMerge, EXEC_MERGE, 'dsh-glm-hourness/execute'), `exit ${execMerge.status}`],
  ]
}

/**
 * E7 (M7 design §3.8.4; scenario glm-exec-merge-upstream): the upstream
 * half. The main agent's scripted steps, in order: focus, the pull, the
 * hand-set fetch, the fast-forward before the check, check_commit
 * origin/main, a sleep, the fast-forward after it, a sleep, the alias move
 * of origin/main, a sleep, done.
 */
function mergeUpstreamChecks() {
  const { text, refused, records, advances, violations, notices } = mergeRun(execMergeUpstream, EXEC_MERGE_UPSTREAM)
  const { pushed = '', side = '' } = upstreamCommits
  const line = entry => entry === undefined ? 'none' : `${entry.ref}${entry.by === undefined ? '' : ` ${entry.by}`} ${(entry.from ?? '').slice(0, 12)}..${(entry.to ?? '').slice(0, 12)} ok ${entry.ok}`
  return [
    [`exec merge upstream: git pull --ff-only is refused with the three steps, and git fetch . <commit>:refs/remotes/origin/main is refused`, refused(1) && text(1).includes('Pull in three steps') && refused(2) && text(2).includes('only git fetch updates it'), `${text(1).split('\n')[0]?.slice(0, 100) ?? ''} | ${text(2).split('\n')[0]?.slice(0, 100) ?? ''}`],
    [`exec merge upstream: git merge --ff-only origin/main is refused before check_commit origin/main and runs after it, and the trunk check records the new main (the fetch line itself is pinned by tests/execute-upstream.spec.ts: the session sandbox cannot run git's local transport)`, refused(3) && text(3).includes('without a passed merge check') && text(4).includes('"status":"started"') && records.some(record => record.kind === 'commands' && record.commit === pushed && record.passed) && !refused(6) && advances.some(entry => entry.ref === 'local' && entry.to === pushed && entry.ok === true && entry.check === pushed) && records.some(record => record.kind === 'trunk' && record.commit === pushed), `${text(3).split('\n')[0]?.slice(0, 100) ?? ''} | ${text(6).slice(0, 60)} | ${advances.map(line).join('; ') || 'no advance'}`],
    [`exec merge upstream: a script-level move of origin/main to an unchecked commit is found after the call like a push (remote line ok false, violation, notice) and the trunk check runs on that commit (the real push is pinned by tests/execute-upstream.spec.ts)`, !refused(8) && advances.some(entry => entry.ref === 'remote' && entry.by === 'push' && entry.ok === false && entry.to === side) && violations.some(record => record.effect === 'detected-after') && notices.some(message => message.text.includes('was pushed from')) && records.some(record => record.kind === 'trunk' && record.commit === side && record.passed && record.skipped !== true), `${advances.filter(entry => entry.ref === 'remote').map(line).join('; ') || 'no remote line'} | ${records.filter(record => record.kind === 'trunk').map(record => `${record.commit.slice(0, 12)}:${record.passed}`).join(', ') || 'no trunk record'}`],
    [`exec merge upstream: the run ends in the pinned rc.1 exit shape with nothing from the execute row on stderr`, tailOk(execMergeUpstream, EXEC_MERGE_UPSTREAM, 'dsh-glm-hourness/execute'), `exit ${execMergeUpstream.status}`],
  ]
}

/** A node file of a scenario workspace's graph, or undefined when it is not there. */
const wsNode = (ws, id) => { try { return JSON.parse(readFileSync(join(ws, 'docs', 'graph', 'nodes', `${id}.json`), 'utf8')) } catch { return undefined } }
/** The harness's comments on a node, oldest first. */
const harnessComments = node => (node?.history ?? []).filter(entry => entry.op === 'comment' && entry.actor === 'harness').map(entry => String(entry.text ?? ''))
const jsonOrUndefined = (text) => { try { return JSON.parse(text) } catch { return undefined } }

/**
 * E8 (M7 design §3.9, §9.1; scenario glm-exec-drive): what the drive did on
 * the real runtime. The main agent is the second root session; `driveAt`
 * names its scripted steps, and a step's result is in the session's next
 * request. probe_wait_goal's notes say what the root saw while it waited.
 */
function driveChecks() {
  const ws = join(runDir, EXEC_DRIVE, 'ws')
  const main = execDrive.steps.filter(step => String(step.sessionId ?? '').startsWith('probe-other-'))
  const root = execDrive.steps.find(step => step.other !== undefined)
  const resultAt = name => lastToolResult(main[driveAt(name) + 1])
  const textAt = name => resultAt(name)?.text ?? ''
  const goalAt = name => jsonOrUndefined(textAt(name))?.goal ?? undefined
  const notes = dispatchRecord(EXEC_DRIVE)
  const watched = notes.filter(entry => entry.kind === 'watch-goal')
  const waitedFor = phase => notes.find(entry => entry.kind === 'wait-goal' && entry.phase === phase)
  const held = notes.find(entry => entry.kind === 'wait-goal-held')
  const goalNode = wsNode(ws, 'goal-1')
  const question = wsNode(ws, 'question-1')
  const startComment = harnessComments(goalNode).find(text => text.startsWith('自动推进已开始'))
  const started = goalAt('goal-started')
  const waitingAt = watched.findIndex(entry => entry.operation === 'block' && entry.goal?.blockedReason?.code === 'hourness-waiting-human')
  const resumedAt = watched.findIndex((entry, index) => index > waitingAt && entry.operation === 'resume' && entry.goal?.phase === 'active')
  const idle = waitedFor('blocked')
  const roundOf = (step, round) => messagesOf(step, 'goal').some(message => message.text.includes(`\nRound: ${round}/`))
  const childId = jsonOrUndefined(textAt('dispatch'))?.childId
  const said = (name, text) => (main[driveAt(name)]?.messages ?? []).some(message => message.role === 'user' && message.text === text)
  const view = goal => goal === undefined || goal === null ? 'none' : `${goal.phase}${goal.blockedReason?.code === undefined ? '' : `/${goal.blockedReason.code}`}`
  return [
    [`exec drive: after the person's release the main agent's next step has a goal, with no goal command typed (only the person's /wish in the second root session), the objective names goal-1 and holds the acceptance, and goal-1 carries the 自动推进已开始 comment naming the session`, root?.other?.kind === 'success' && root.other.text === '/wish' && main.slice(0, driveAt('goal-started') + 1).every(step => step.line === undefined && step.command === undefined) && started?.phase === 'active' && String(started.objective ?? '').includes('Project graph goal goal-1') && String(started.objective ?? '').includes('the feed builds') && startComment !== undefined && startComment.includes('会话 probe-other-'), `${root?.other?.kind ?? 'no /wish'}; goal ${view(started)}; ${startComment?.slice(0, 120) ?? 'no start comment'}`],
    [`exec drive: the goal's objective carries the nowait sentence (nowait design §3.2): the background, the notice, the turn that ends`, String(started?.objective ?? '').includes('Run long commands in the background (run_in_background): the job\'s end, with its output, arrives by itself as a notice.') && String(started?.objective ?? '').includes('Never hold the turn open with sleep, polling or a long job wait; when nothing is left to do in the turn, end it.'), `objective ${String(started?.objective ?? '').length} code points, tail ${(String(started?.objective ?? '').split('\n').at(-1) ?? '').slice(0, 100)}`],
    [`exec drive: update_goal complete with gaps is refused by the completion gate with what is missing, and the goal stays active`, resultAt('complete-gaps')?.isError === true && textAt('complete-gaps').includes('The completion gate keeps goal goal-1 open. What is missing:') && goalAt('goal-after-gaps')?.phase === 'active', `${textAt('complete-gaps').split('\n').slice(0, 2).join(' | ').slice(0, 160)}; goal ${view(goalAt('goal-after-gaps'))}`],
    [`exec drive: send_message to the worker that handed back is refused by worker-message-live-only`, childId !== undefined && resultAt('message-ended')?.isError === true && textAt('message-ended').includes('That worker has ended') && textAt('message-ended').includes(childId), `${childId ?? 'no child'}: ${textAt('message-ended').slice(0, 140)}`],
    [`exec drive: await_human blocks the goal hourness-waiting-human`, textAt('await').includes('"blocked":true') && waitingAt >= 0, `${textAt('await').slice(0, 100)}; ${watched.map(entry => `${entry.operation}:${view(entry.goal)}`).join(' ') || 'no goal change'}`],
    [`exec drive: once the person's words are recorded the question is decided and the drive resumes the goal in the main agent's own step (U12)`, question?.status === 'done' && resumedAt > waitingAt && waitingAt >= 0 && goalAt('goal-resumed')?.phase === 'active', `question ${question?.status ?? 'none'}; goal ${view(goalAt('goal-resumed'))}; resume at ${resumedAt}`],
    [`exec drive: three goal rounds without progress block the goal hourness-idle-rounds with the idle message`, [1, 2, 3].every(round => roundOf(main[driveAt(`round-${round}`)], round)) && idle?.ok === true && idle.goal?.blockedReason?.code === 'hourness-idle-rounds' && String(idle.goal.blockedReason.message ?? '').startsWith('No progress in three goal rounds in a row'), `rounds ${[1, 2, 3].map(round => roundOf(main[driveAt(`round-${round}`)], round) ? 1 : 0).join('')}; ${JSON.stringify(idle ?? null).slice(0, 200)}`],
    [`exec drive: the person says 继续 and update_goal resume runs`, said('resume', DRIVE_PERSON.go) && resultAt('resume')?.isError !== true && textAt('resume').includes('"phase":"active"'), `said ${said('resume', DRIVE_PERSON.go)}; ${textAt('resume').slice(0, 120)}`],
    [`exec drive: /goal pause typed in a step pauses the goal and the drive leaves it paused: idle and paused after the hold, and paused when the person speaks again`, main[driveAt('pause')]?.line?.kind === 'success' && waitedFor('paused')?.ok === true && held?.status === 'idle' && held.goal?.phase === 'paused' && goalAt('goal-paused')?.phase === 'paused', `${main[driveAt('pause')]?.line?.kind ?? 'no line'}; held ${held?.status ?? 'none'}/${view(held?.goal)}; next ${view(goalAt('goal-paused'))}`],
    [`exec drive: after /wish off update_goal complete is not the main agent's: it completes the goal, goal-1 gets no completion on the graph, only the comment goal 在完成门禁之外完成`, main[driveAt('wish-off')]?.line?.kind === 'success' && resultAt('complete-off')?.isError !== true && textAt('complete-off').includes('"phase":"complete"') && waitedFor('complete')?.ok === true && goalNode !== undefined && goalNode.status !== 'done' && !(goalNode.history ?? []).some(entry => entry.op === 'status' && entry.to === 'done') && harnessComments(goalNode).includes('goal 在完成门禁之外完成'), `${main[driveAt('wish-off')]?.line?.kind ?? 'no line'}; ${textAt('complete-off').slice(0, 100)}; goal-1 ${goalNode?.status ?? 'none'}; outside-gate comment ${harnessComments(goalNode).includes('goal 在完成门禁之外完成')}`],
    [`exec drive (G18): a completion outside the gate tells nothing — the harness's one line is for a gated completion only`, main.slice(driveAt('complete-off')).flatMap(step => messagesOf(step, 'glm-hourness-execute')).every(message => !String(message.text ?? '').startsWith('目标「')), main.slice(driveAt('complete-off')).flatMap(step => messagesOf(step, 'glm-hourness-execute')).map(message => String(message.text).slice(0, 80)).join(' | ') || 'no tell'],
    [`exec drive: the run exits clean with nothing from the execute row on stderr (the peak hold and its resume after peak are pinned in L2 by tests/execute-peak.spec.ts: the headless run has no peak to cross)`, execDrive.status === 0 && pluginStderrClean(EXEC_DRIVE), `exit ${execDrive.status}; main ${main.length} request(s); ${stderrOf(EXEC_DRIVE).split('\n').find(line => line.includes('execute')) ?? 'no execute line'}`],
  ]
}

/**
 * The calibration compare entry's refusal (reading-digest 2026-11-20 ②;
 * scripts/calibrate/run-calibrate.mjs `compare`, scripts/calibrate/stamp.mjs):
 * two batches whose configuration stamps differ refuse with the differences
 * named and never print a side-by-side; two on the same configuration print
 * both summaries. No boot behind it: the compare branch exits before the
 * rules board, the desktop and the probe slot are touched.
 */
function calibCompareChecks() {
  const rows = profileStampOf('- id: glm-hourness/glm-llm\n  disabled: false\n')
  const byModel = [{ key: 'm1', completed: 1 }]
  const batch = (commit) => ({ commit, dirty: false, options: { arm: 'A0', tasks: ['t1'], models: ['m1'], repeat: 1, permission: 'danger-full-access' }, profile: { rows, arm: 'A0', permission: 'danger-full-access' }, summary: { byModel } })
  const runners = [[join(runDir, 'calib-compare-a'), batch('aaaaaaaaaaaa')], [join(runDir, 'calib-compare-b'), batch('bbbbbbbbbbbb')], [join(runDir, 'calib-compare-c'), batch('aaaaaaaaaaaa')]]
  for (const [dir, value] of runners) {
    mkdirSync(dir, { recursive: true })
    writeFileSync(join(dir, 'results.json'), JSON.stringify(value, null, 2))
  }
  const runner = join(repo, 'scripts', 'calibrate', 'run-calibrate.mjs')
  const run = (a, b) => spawnSync(process.execPath, [runner, 'compare', a, b], { encoding: 'utf8' })
  const refused = run(runners[0][0], runners[1][0])
  const matched = run(runners[0][0], runners[2][0])
  // The side-by-side prints `A: <summary JSON>` per batch, so both lines name the fixture's byModel array.
  const side = `A: ${JSON.stringify(byModel)}`
  return [
    [`calibration compare: two batches whose configuration stamps differ refuse with the differences named, and never print a side-by-side`, refused.status === 1 && String(refused.stderr).includes('不跨配置比较') && String(refused.stderr).includes('commit: "aaaaaaaaaaaa" != "bbbbbbbbbbbb"') && !String(refused.stdout).includes('配置一致'), `${refused.status}; ${String(refused.stderr).split('\n').slice(0, 2).join(' | ')}`],
    [`calibration compare: two batches on the same configuration print both summaries and exit 0`, matched.status === 0 && String(matched.stdout).includes('配置一致') && String(matched.stdout).includes(side) && String(matched.stdout).includes(side.replace('A: ', 'B: ')), `${matched.status}; ${String(matched.stdout).split('\n').slice(0, 3).join(' | ')}`],
  ]
}

/**
 * G15 (preboot-decisions/g15-design.md; scenario glm-exec-quota): what the
 * drive's quota stop did on the real runtime. The seeded reading stands for
 * the server's spent five-hour window; `quotaResetAt` is the reset instant
 * the seed wrote. The timer's resume after the grace is L2's
 * (tests/execute-quota.spec.ts), the same split as the peak's.
 */
function quotaChecks() {
  const ws = join(runDir, EXEC_QUOTA, 'ws')
  const resetClock = (ms) => { const at = new Date(ms); return `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}` }
  const main = execQuota.steps.filter(step => String(step.sessionId ?? '').startsWith('probe-other-'))
  const notes = dispatchRecord(EXEC_QUOTA)
  const blocked = notes.find(entry => entry.kind === 'watch-goal' && entry.operation === 'block' && entry.goal?.blockedReason?.code === 'hourness-quota-wait')
  const waited = notes.find(entry => entry.kind === 'wait-goal' && entry.goal?.blockedReason?.code === 'hourness-quota-wait')
  const goalNode = wsNode(ws, 'goal-1')
  const line = jsonl(join(ws, '.llm', 'execute', 'drive.jsonl')).find(record => record.op === 'quota-wait')
  const view = readJsonOf(join(ws, '.llm', 'loops', 'view.json'))
  const still = main[quotaMain.indexOf(quotaStill) + 1]
  const idleBlocked = notes.some(entry => entry.kind === 'watch-goal' && entry.operation === 'block' && entry.goal?.blockedReason?.code === 'hourness-idle-rounds')
  return [
    [`exec quota: the seeded spent window blocks the drive hourness-quota-wait at the first goal round, with the seeded reset instant in the message, and no idle block fired`, blocked !== undefined && String(blocked.goal?.blockedReason?.message ?? '').startsWith(`Waiting for the GLM quota to reset at ${resetClock(quotaResetAt)}: the five-hour window is spent.`) && waited?.ok === true && !idleBlocked, `${blocked?.goal?.blockedReason?.message?.slice(0, 140) ?? 'no block'}; waited ${waited?.ok ?? 'none'}`],
    [`exec quota: drive.jsonl holds the quota-wait line with the seeded reset instant`, line !== undefined && Math.abs(Date.parse(line.until) - quotaResetAt) < 60_000 && line.goal !== undefined, JSON.stringify(line ?? null)],
    [`exec quota: the loop board's view carries the quota stop with the reset instant, the field the home page's 推进停住 line reads (plain-ui 1.3 §4.7 item 8 (d))`, view?.quotaWait !== undefined && Math.abs(Date.parse(view.quotaWait.until) - quotaResetAt) < 60_000, JSON.stringify(view?.quotaWait ?? null)],
    [`exec quota: the main agent's own step after the block runs — the drive stops, the person can still talk to it`, still !== undefined && lastToolResult(still)?.isError !== true, `${main.length} request(s); ${(lastToolResult(still)?.text ?? 'no result').slice(0, 100)}`],
    [`exec quota: the goal is not marked done and the run ends clean with nothing from the execute row on stderr (the timer's resume after the grace is pinned in L2 by tests/execute-quota.spec.ts)`, goalNode !== undefined && goalNode.status !== 'done' && execQuota.status === 0 && pluginStderrClean(EXEC_QUOTA), `goal-1 ${goalNode?.status ?? 'none'}; exit ${execQuota.status}; ${stderrOf(EXEC_QUOTA).split('\n').find(line => line.includes('execute')) ?? 'no execute line'}`],
  ]
}

/**
 * E8 (M7 design §3.9.7, §3.7.5, §9.1; scenarios glm-exec-modules,
 * glm-exec-modules-2): what the two loops did on the real runtime.
 * `execModulesAt` names the main agent's scripted steps; a step's result is
 * in the next request.
 */
function execModulesChecks() {
  const ws = join(runDir, EXEC_MODULES, 'ws')
  const main = execModules.steps.filter(step => step.sessionId === execModules.steps[0]?.sessionId)
  const resultAt = name => lastToolResult(main[execModulesAt(name) + 1])
  const textAt = name => resultAt(name)?.text ?? ''
  const jsonAt = name => jsonOrUndefined(textAt(name))
  const goal = wsNode(ws, 'goal-1')
  const moduleA = wsNode(ws, 'module-a')
  const moduleB = wsNode(ws, 'module-b')
  const goalComments = harnessComments(goal)
  const starts = goalComments.filter(text => text.startsWith('自动推进已开始'))
  const releasedAgain = goalComments.find(text => text.startsWith('模块 module-a 已放行 · 放行 '))
  const releaseOf = text => /放行 (\S+)/.exec(text ?? '')?.[1]
  const first = jsonAt('dispatch-a')
  const worker1 = first?.childId === undefined ? [] : bySession(execModules, first.childId)
  const notices = main.flatMap(step => messagesOf(step, 'glm-hourness-execute'))
  const dispatches = harnessComments(wsNode(ws, 'task-a1')).map(parseDispatchComment).filter(record => record !== undefined)
  const pinOf = record => record?.pins.slice('pins: '.length).split(' ').find(word => word.startsWith('module-a@'))
  const taskFinal = execModulesGraph.nodes.get('task-a1')
  const finalPin = taskFinal === undefined ? undefined : pinsOf(execModulesGraph, taskFinal, sha256Hex).find(pin => pin.id === 'module-a')
  const sendBack = (moduleA?.history ?? []).find(entry => entry.actor === 'llm' && entry.changes?.stage?.from === 'release' && entry.changes.stage.to === 'design')
  const records = harnessComments(moduleB).map(text => /^设计审查 · (\S+) · (APPROVED|CHANGES_REQUESTED) · 方向清单 ([0-9a-f]{12}) · 挡路 (\d+) · 派出 (\S+)$/.exec(text)).filter(match => match !== null)
  const digest = sha256Hex(MODULES_DIRECTIONS.map(text => text.trim()).join('\n')).slice(0, 12)
  const reviews = [jsonAt('review-1'), jsonAt('review-2')]
  const reviewers = reviews.map(review => review?.childId === undefined ? [] : bySession(execModules, review.childId))
  const goals = ['goal-started', 'goal-design', 'goal-again'].map(name => jsonAt(name)?.goal)
  const view = entry => entry === undefined || entry === null ? 'none' : `${entry.id}:${entry.phase}${entry.blockedReason?.code === undefined ? '' : `/${entry.blockedReason.code}`}`
  const one = join(modulesWt, 'src', 'a', 'one.txt')
  const two = join(modulesWt, 'src', 'a', 'two.txt')
  const main2 = execModules2.steps.filter(step => step.sessionId === execModules2.steps[0]?.sessionId)
  const unreadable = lastToolResult(main2[2])
  const spared = lastToolResult(main2[4])
  return [
    [`exec modules: a task under module-b, still in design, is refused not_released`, resultAt('dispatch-b')?.isError === true && textAt('dispatch-b').includes('not_released') && textAt('dispatch-b').includes('Module module-b is not released (stage design).'), textAt('dispatch-b').slice(0, 140)],
    [`exec modules: the task under the released module-a is dispatched and its worker writes in scope`, /^hz-task-a1-a1-/.test(first?.childId ?? '') && lastToolResult(worker1[1])?.isError !== true && existsSync(one), `${first?.childId ?? textAt('dispatch-a').slice(0, 100)}; one.txt ${existsSync(one)}`],
    [`exec modules: module-a's release starts the drive once: one 自动推进已开始 comment naming module-a, and one goal id for the whole run`, starts.length === 1 && starts[0].includes('模块 module-a') && goals.every(entry => entry !== undefined && entry.id === goals[0].id), `${starts.length} start(s): ${starts[0]?.slice(0, 100) ?? 'none'}; goals ${goals.map(view).join(' ')}`],
    [`exec modules: module-b's later release only comments on the goal`, goalComments.some(text => text.startsWith('模块 module-b 已放行 · 放行 ')) && starts.length === 1, goalComments.filter(text => text.startsWith('模块 ')).join(' | ').slice(0, 200) || 'no module comment'],
    [`exec modules: the main agent sends module-a back to design on its own word; the running worker's next write is refused, its handback is stale, module-a carries the 退回设计 comment and module-b none`, sendBack !== undefined && resultAt('send-back-a')?.isError !== true && lastToolResult(worker1[3])?.isError === true && (lastToolResult(worker1[3])?.text ?? '').includes('The design this task belongs to was sent back (module module-a).') && !existsSync(two) && notices.some(message => message.text.includes('The graph moved under the task since it was dispatched') && message.text.includes('module-a changed')) && harnessComments(moduleA).some(text => text.startsWith('退回设计 · ')) && !harnessComments(moduleB).some(text => text.startsWith('退回设计 · ')), `edit ${sendBack === undefined ? 'missing' : 'by llm'}; write ${(lastToolResult(worker1[3])?.text ?? 'none').slice(0, 80)}; two.txt ${existsSync(two)}; ${harnessComments(moduleA).find(text => text.startsWith('退回设计')) ?? 'no return comment'}`],
    [`exec modules: module-a released again: a new release time, and the re-dispatch's pins carry it (module-a's pin changed and matches the final graph)`, releasedAgain !== undefined && releaseOf(releasedAgain) !== releaseOf(starts[0]) && dispatches.length === 2 && pinOf(dispatches[0]) !== pinOf(dispatches[1]) && finalPin !== undefined && pinOf(dispatches[1]) === `module-a@${finalPin.digest}` && resultAt('dispatch-a-again')?.isError !== true, `${releaseOf(starts[0]) ?? '-'} -> ${releaseOf(releasedAgain) ?? '-'}; pins ${dispatches.map(pinOf).join(' -> ') || 'none'}; final ${finalPin?.digest ?? 'none'}`],
    [`exec modules: the person sends the goal back to design: the goal blocks hourness-design-wait (U30); released again, the drive resumes it`, goals[1]?.phase === 'blocked' && goals[1].blockedReason?.code === 'hourness-design-wait' && goals[2]?.phase === 'active', goals.map(view).join(' ')],
    [`exec modules: the design review of module-b is dispatched while it is in design, on the chosen model; CHANGES_REQUESTED then APPROVED leave two records on module-b with the direction list's digest`, reviews.every(review => review?.childId !== undefined) && reviewers.every(steps => steps.length > 0 && steps.every(step => step.model === 'glm-5.3')) && records.length === 2 && records[0][1] === reviews[0].childId && records[0][2] === 'CHANGES_REQUESTED' && records[0][4] === '1' && records[1][1] === reviews[1].childId && records[1][2] === 'APPROVED' && records[1][4] === '0' && records.every(match => match[3] === digest), `${records.map(match => `${match[2]} ${match[3]} 挡路 ${match[4]}`).join(' | ') || 'no record'}; digest ${digest}; reviewer models ${reviewers.map(steps => [...new Set(steps.map(step => step.model))].join(',') || 'none').join(' / ')}`],
    [`exec modules: with the module reader throwing, the split goal's task is refused (the module structure could not be read) and the unsplit goal's task is dispatched (glm-exec-modules-2)`, unreadable?.isError === true && unreadable.text.includes('The module structure could not be read.') && spared?.isError !== true && jsonOrUndefined(spared?.text ?? '')?.childId !== undefined, `${(unreadable?.text ?? 'none').slice(0, 100)} | ${(spared?.text ?? 'none').slice(0, 100)}`],
    [`exec modules: both runs end in the pinned rc.1 exit shape, and the run with readable modules has nothing from the execute row on stderr`, tailOk(execModules, EXEC_MODULES, 'dsh-glm-hourness/execute') && tailOk(execModules2, EXEC_MODULES_2, 'dsh-glm-hourness/execute'), `exit ${execModules.status}/${execModules2.status}; main ${main.length} request(s); ${stderrOf(EXEC_MODULES).split('\n').find(line => line.includes('execute')) ?? 'no execute line'}`],
  ]
}
/**
 * E9 (M7 design §9.1, §10.1; scenario glm-exec-skeleton): the chain from
 * the person's /wish to the goal done on the graph. `skeletonAt` names the
 * main agent's scripted steps; a step's result is in the next request.
 */
function skeletonChecks() {
  const { ws, main, text, refused, records, advances } = mergeRun(execSkeleton, EXEC_SKELETON)
  const at = skeletonAt
  const json = name => jsonOrUndefined(text(at(name)))
  const failed = name => refused(at(name)) || text(at(name)).startsWith('{"ok":false')
  const goal = wsNode(ws, 'goal-1')
  const task = wsNode(ws, 'task-1')
  const reviewNode = [...readdirSync(join(ws, 'docs', 'graph', 'nodes'))].map(file => wsNode(ws, file.replace(/\.json$/, ''))).find(node => node?.parent === 'task-1' && node.kind === 'review')
  const goalComments = harnessComments(goal)
  const taskComments = harnessComments(task)
  const replies = execSkeleton.human.filter(entry => entry.kind === 'reply')
  const third = replies.filter(entry => entry.rule === 3)
  const releaseReply = execSkeleton.human.findIndex(entry => entry.kind === 'reply' && entry.rule === 3 && entry.shown.some(item => item.kind === 'release'))
  const approvedBy = (node, relay) => node !== undefined && node.status !== 'proposed' && (node.history ?? []).some(entry => entry.op === 'approve' && entry.relay === relay)
  const stageBy = (to, relay) => (goal?.history ?? []).some(entry => entry.changes?.stage?.to === to && entry.relay === relay)
  const started = json('goal-started')?.goal
  const dispatched = json('dispatch')
  const reviewed = json('review')
  const accepted = json('accept')
  const sessionModels = summary => summary?.childId === undefined ? [] : [...new Set(bySession(execSkeleton, summary.childId).map(step => step.model))]
  const worker = dispatched?.childId === undefined ? [] : bySession(execSkeleton, dispatched.childId)
  const squash = gitOut(ws, 'rev-parse', '--verify', '--quiet', 'refs/heads/merge/task-1')
  const trunk = gitOut(ws, 'rev-parse', 'main')
  const taskDone = (task?.history ?? []).filter(entry => entry.op === 'status' && entry.to === 'done').at(-1)
  const taskEvidence = taskDone?.actor === 'harness' && (taskDone.evidence ?? []).some(item => item.kind === 'commit' && item.ref === squash) && (taskDone.evidence ?? []).some(item => item.kind === 'test' && item.exit === 0)
  const goalDone = (goal?.history ?? []).filter(entry => entry.op === 'status' && entry.to === 'done').at(-1)
  const acceptance = goalComments.find(comment => comment.startsWith('验收审查第 1 轮：'))
  return [
    [`exec skeleton: the person types /wish, answers the card by rule 4, then answers what is put by rule 3 three times (the question, the requirement, the release) and is silent after; no step of the main agent types a line, a command, another session or a fork`, execSkeleton.human[0]?.kind === 'wish' && execSkeleton.human[0].result === 'success' && replies.every(entry => entry.rule === 4 || entry.rule === 3) && isDeepStrictEqual(third.map(entry => entry.shown[0]?.kind), ['question', 'confirm', 'release']) && replies.at(-1) === third.at(-1) && releaseReply >= 0 && execSkeleton.human.slice(releaseReply + 1).every(entry => entry.kind === 'silent') && execSkeleton.human.every(entry => entry.kind !== 'unexpected-question') && main.every(step => step.line === undefined && step.command === undefined && step.other === undefined && step.fork === undefined), `${replies.filter(entry => entry.rule === 4).length} rule-4 answer(s); rule 3: ${third.map(entry => `${entry.shown[0]?.kind}:${entry.text}`).join(' | ')}`],
    [`exec skeleton: the requirement is agreed with the person's words: goal-1 went to design with 对，就这样 and to release with 可以，放行 as the relay`, !failed('record-requirement') && stageBy('design', INTERVIEW_AGREE) && stageBy('release', RELEASE_GO), `${text(at('record-requirement')).slice(0, 80)} | stage ${goal?.stage ?? 'none'}`],
    [`exec skeleton: the release is put and recorded as released, and approves the main agent's decision, task and norm-merge-gate with the person's words`, !failed('put-release') && json('record-release')?.outcome === 'released' && ['decision-1', 'task-1', 'norm-merge-gate'].every(id => approvedBy(wsNode(ws, id), RELEASE_GO)), `${text(at('record-release')).slice(0, 120)}`],
    [`exec skeleton: the drive starts without a command: the goal is active, its objective names goal-1 and holds the acceptance, and goal-1 has one 自动推进已开始 comment`, started?.phase === 'active' && String(started.objective ?? '').includes('Project graph goal goal-1') && String(started.objective ?? '').includes(SKELETON_ACCEPTED) && goalComments.filter(comment => comment.startsWith('自动推进已开始 · 放行 ')).length === 1, `goal ${started?.phase ?? 'none'}; ${goalComments.find(comment => comment.startsWith('自动推进已开始'))?.slice(0, 100) ?? 'no start comment'}`],
    [`exec skeleton: the dispatch runs on the model the main agent chose, with the plan required and the review full, and the dispatch comment names the model and why`, /^hz-task-1-/.test(dispatched?.childId ?? '') && dispatched.plan === 'required' && dispatched.review === 'full' && isDeepStrictEqual(sessionModels(dispatched), ['glm-5.3-flash']) && taskComments.some(comment => comment.startsWith('第 1 次派发') && comment.includes('glm-5.3-flash') && comment.includes(SKELETON_WHY)), `${dispatched?.childId ?? text(at('dispatch')).slice(0, 100)}; models ${sessionModels(dispatched).join(',') || 'none'}`],
    [`exec skeleton: the plan is submitted and approved, the plan section is in the task body, and the worker's write lands in the commit`, !failed('approve') && (lastToolResult(worker[1])?.text ?? '').includes('"status":"approved"') && String(task?.body ?? '').includes('## 计划') && lastToolResult(worker[2])?.isError !== true && gitOut(ws, 'show', 'merge/task-1:src/ledger.json') !== '', `approve ${text(at('approve')).slice(0, 60)}; submit ${(lastToolResult(worker[1])?.text ?? 'none').slice(0, 60)}`],
    [`exec skeleton: the done handback has effective depth 全审 and a review task, and the review runs on the chosen model and passes`, taskComments.some(comment => comment.startsWith('第 1 次交回 · done') && comment.includes('有效深浅 全审')) && reviewed?.role === 'review' && isDeepStrictEqual(sessionModels(reviewed), ['glm-5.3']) && reviewNode?.status === 'done', `review ${reviewNode?.id ?? 'none'}:${reviewNode?.status ?? 'none'}; models ${sessionModels(reviewed).join(',') || 'none'}`],
    [`exec skeleton: check_commit passes the squash with the Hourness-Task trailer, the fast-forward runs and is recorded, the task is done with the harness's commit and test evidence, and its worktree is gone`, text(at('check')).includes('"status":"started"') && squash !== '' && records.some(record => record.kind === 'commands' && record.commit === squash && record.passed) && !refused(at('ff')) && trunk === squash && gitOut(ws, 'log', '-1', '--format=%(trailers:key=Hourness-Task,valueonly)', squash) === 'task-1' && advances.some(entry => entry.ref === 'local' && entry.to === squash && entry.ok === true) && task?.status === 'done' && taskEvidence && !existsSync(skeletonWt), `${squash.slice(0, 12) || 'no squash'}; main ${trunk.slice(0, 12)}; task ${task?.status ?? 'none'}; worktree ${existsSync(skeletonWt)}`],
    [`exec skeleton: the acceptance review of the goal runs on the chosen model and passes at the trunk commit`, accepted?.role === 'acceptance-review' && isDeepStrictEqual(sessionModels(accepted), ['glm-5.3']) && acceptance !== undefined && acceptance.startsWith('验收审查第 1 轮：APPROVED · 挡路 0') && acceptance.includes(`@${trunk.slice(0, 12)}`), acceptance ?? text(at('accept')).slice(0, 120)],
    [`exec skeleton: update_goal complete passes the completion gate, and goal-1 is done on the graph with the gate's evidence`, !failed('complete') && text(at('complete')).includes('"phase":"complete"') && goal?.status === 'done' && goalDone?.actor === 'harness' && (goalDone.evidence ?? []).some(item => item.ref === 'hourness completion gate') && !goalComments.includes('goal 在完成门禁之外完成'), `${text(at('complete')).slice(0, 100)}; goal-1 ${goal?.status ?? 'none'}`],
    [`exec skeleton (G18): the harness puts one line in the conversation when the goal completes, carrying the goal's title and the acceptance review's conclusion`, (() => { const tells = main.slice(skeletonAt('complete')).flatMap(step => messagesOf(step, 'glm-hourness-execute')).filter(message => String(message.text ?? '').startsWith('目标「')); return tells.length === 1 && tells[0].text === `目标「记账小工具」（goal-1）完成：整体验收审查第 1 轮通过，审查的主干提交 ${trunk.slice(0, 12)}。` })(), main.slice(skeletonAt('complete')).flatMap(step => messagesOf(step, 'glm-hourness-execute')).map(message => String(message.text).slice(0, 120)).join(' | ') || 'no tell'],
    [`exec skeleton: the run exits clean with nothing from the execute row on stderr`, execSkeleton.status === 0 && pluginStderrClean(EXEC_SKELETON), `exit ${execSkeleton.status}; main ${main.length} request(s) of ${skeletonSteps.length} step(s)`],
  ]
}

/**
 * E10 (user graph design 0.4.1 §2.7, §5.5; scenario glm-exec-walk): the walk
 * job on the real runtime. `walkAt` names the main agent's scripted steps; a
 * step's result is in the next request.
 */
function walkChecks() {
  const { ws, main, text, refused } = mergeRun(execWalk, EXEC_WALK)
  const at = walkAt
  const json = name => jsonOrUndefined(text(at(name)))
  const failed = name => refused(at(name)) || text(at(name)).startsWith('{"ok":false')
  const goal = wsNode(ws, 'goal-1')
  const step = wsNode(ws, 'step-shot')
  const exec = join(runDir, EXEC_WALK, 'ws', '.llm', 'execute')
  const walks = jsonl(join(exec, 'walks.jsonl'))
  const limits = jsonl(join(exec, 'walk-limits.jsonl'))
  // The verdict lands on the first try: one reviewer session with one request.
  const reviewer = execWalk.steps.filter(step => (step.messages ?? []).some(message => message.role === 'user' && String(message.text ?? '').includes('# Walk review of flow flow-shot')))
  const trunk = gitOut(ws, 'rev-parse', 'main')
  const tells = step => (step?.messages ?? []).filter(message => message.role === 'user' && message.source === 'glm-hourness-loop' && String(message.text ?? '').includes('Walk job walk-goal-1-'))
  const walking = json('walk')
  const again = json('again')
  const walked = (step?.history ?? []).filter(entry => entry.op === 'walk')
  const evidence = (step?.history ?? []).filter(entry => entry.op === 'walk').flatMap(entry => entry.evidence ?? [])
  const acceptance = ((goal?.history ?? []).filter(entry => entry.op === 'comment').map(entry => String(entry.text ?? '')).find(line => line.startsWith('验收审查第 1 轮：'))) ?? ''
  const goalDone = (goal?.history ?? []).filter(entry => entry.op === 'status' && entry.to === 'done').at(-1)
  const copy = existsSync(join(exec, 'walks')) ? readdirSync(join(exec, 'walks')).find(name => name.startsWith('walk-goal-1-')) : undefined
  const artifact = copy === undefined ? undefined : join(exec, 'walks', copy, 'flow-shot', 'shot.png')
  const artifactSize = artifact !== undefined && existsSync(artifact) ? statSync(artifact).size : -1
  return [
    [`exec walk: dispatching the released goal starts the walk job instead of a dispatch: status walking with the job id, flow-shot, nobody waiting, at the trunk head`, !failed('walk') && walking?.status === 'walking' && /^walk-goal-1-[0-9a-z]{6}$/.test(walking?.job ?? '') && isDeepStrictEqual(walking?.flows, ['flow-shot']) && isDeepStrictEqual(walking?.waitingForPerson, []) && walking?.head === trunk.slice(0, 7), text(at('walk')).slice(0, 160)],
    [`exec walk: the review settles on the first try, one reviewer child on the image-capable model the dispatch chose, its brief carrying the copy's artifact path`, reviewer.length === 1 && reviewer.every(step => step.model === 'glm-5.3-flash') && reviewer.some(step => (step.messages ?? []).some(message => /execute[/\\]walks[/\\]/.test(String(message.text ?? '')))), `${reviewer.length} reviewer request(s) on ${[...new Set(reviewer.map(step => step.model))].join(',') || 'no model'}`],
    [`exec walk: the review's verdict lands via the settled activation result (ROADMAP borrow item 19): the job journals whole with the flow passed, the driver's exit 0 and the 15 s cap from the 5 s estimate`, walks.map(line => line.kind).join(',') === 'start,evidence,flow-end,end' && walks.filter(line => line.kind === 'flow-end').every(flowEnd => flowEnd.outcome === 'passed' && flowEnd.limitMs === 15000 && flowEnd.exit === 0) && walks.find(line => line.kind === 'evidence')?.flow === 'flow-shot' && isDeepStrictEqual(walks.find(line => line.kind === 'evidence')?.steps, ['step-shot']) && walks[0]?.commit === trunk && walks[0]?.goal === 'goal-1' && walks.at(-1)?.trunkMoved === false, `${walks.map(line => line.kind).join(',')} | ${JSON.stringify(walks.find(line => line.kind === 'flow-end') ?? null).slice(0, 160)}`],
    [`exec walk: the limit journal holds one line for flow-shot, the estimate's three (15 s, over the 10 s floor), sourced from the agent`, limits.length === 1 && limits[0]?.flow === 'flow-shot' && limits[0]?.old === null && limits[0]?.new === 15000 && limits[0]?.source === 'agent', JSON.stringify(limits)],
    [`exec walk: the artifact's copy exists at the pinned trunk and the evidence lands on the graph: exit 0, the screenshot ref of the copy, the digest in the note`, artifactSize > 0 && walked.length === 1 && evidence.length === 1 && evidence.every(entry => entry?.kind === 'walk' && entry?.exit === 0 && String(entry?.ref ?? '').startsWith('screenshot:') && String(entry?.ref ?? '').endsWith('shot.png') && String(entry?.note ?? '').startsWith(`@${trunk.slice(0, 7)} sha256:`)), `${walked.length} walk op(s); artifact ${artifactSize} byte(s); note ${String(evidence[0]?.note ?? '').slice(0, 60)}`],
    [`exec walk: the walk-done tell reaches the main agent through the loop fallback with the job and the passed outcome, and the second dispatch sends the acceptance review instead of walking again`, main.slice(at('walk')).some(step => tells(step).some(message => String(message.text).includes('passed'))) && !failed('again') && again?.job === undefined && again?.role === 'acceptance-review', `${main.slice(at('walk')).flatMap(step => tells(step)).map(message => message.text.slice(0, 120)).join(' | ') || 'no tell'} | ${text(at('again')).slice(0, 80)}`],
    [`exec walk: the acceptance review passes at the trunk, the completion gate closes the goal, and the run itself exits clean`, !failed('complete') && text(at('complete')).includes('"phase":"complete"') && goal?.status === 'done' && goalDone?.actor === 'harness' && (goalDone.evidence ?? []).some(item => item.ref === 'hourness completion gate') && acceptance.startsWith('验收审查第 1 轮：APPROVED · 挡路 0') && acceptance.includes(`@${trunk.slice(0, 12)}`) && tailOk(execWalk, EXEC_WALK, 'dsh-glm-hourness/execute'), `${acceptance.slice(0, 100) || 'no acceptance comment'}; goal-1 ${goal?.status ?? 'none'}; exit ${execWalk.status}; main ${main.length} request(s) of ${walkSteps.length} step(s)`],
  ]
}

/**
 * The user graph end to end (user graph design 0.4.1; scenario
 * glm-user-graph): the interview draws it, the pages are shown whole, and
 * the walk proves it. `ugAt` names the main agent's scripted steps; a step's
 * result is in the next request.
 */
function userGraphChecks() {
  const { ws, main, text, refused } = mergeRun(execUserGraph, USER_GRAPH)
  const at = ugAt
  const json = name => jsonOrUndefined(text(at(name)))
  const failed = name => refused(at(name)) || text(at(name)).startsWith('{"ok":false')
  const goal = wsNode(ws, 'goal-1')
  const node = id => wsNode(ws, id)
  const approved = id => { const status = node(id)?.status; return status !== undefined && status !== 'proposed' && status !== 'dropped' }
  const exec = join(runDir, USER_GRAPH, 'ws', '.llm', 'execute')
  const walks = jsonl(join(exec, 'walks.jsonl'))
  const trunk = gitOut(ws, 'rev-parse', 'main')
  const replies = execUserGraph.human.filter(entry => entry.kind === 'reply')
  const third = replies.filter(entry => entry.rule === 3)
  const rule4 = replies.filter(entry => entry.rule === 4)
  const confirmPut = json('put-requirement')
  const releasePut = json('put-release')
  const sample = String(confirmPut?.text ?? '')
  const page = String(releasePut?.text ?? '')
  const step1 = (node('step-1')?.history ?? []).filter(entry => entry.op === 'walk')
  const step2 = (node('step-2')?.history ?? []).filter(entry => entry.op === 'walk')
  const evidence = id => (node(id)?.history ?? []).filter(entry => entry.op === 'walk').flatMap(entry => entry.evidence ?? [])
  const walking = json('walk')
  const again = json('accept')
  const goalDone = (goal?.history ?? []).filter(entry => entry.op === 'status' && entry.to === 'done').at(-1)
  const acceptance = ((goal?.history ?? []).filter(entry => entry.op === 'comment').map(entry => String(entry.text ?? '')).find(line => line.startsWith('验收审查第 1 轮：'))) ?? ''
  const tells = step => (step?.messages ?? []).filter(message => message.role === 'user' && message.source === 'glm-hourness-loop' && String(message.text ?? '').includes('Walk job walk-goal-1-'))
  const driver = gitOut(ws, 'show', 'main:tests/walk/walk-driver.mjs')
  return [
    [`user graph: the interview answers the card by rule 4, the draw is the main agent's own proposals (role, two steps with the entry, the flow walked by 命令), and the person decides the fork, the requirement and the release by rule 3 and is silent after`, execUserGraph.human[0]?.kind === 'wish' && isDeepStrictEqual(third.map(entry => entry.shown[0]?.kind), ['question', 'confirm', 'release']) && rule4.length === 7 && replies.at(-1) === third.at(-1) && execUserGraph.human.slice(execUserGraph.human.indexOf(third.at(-1)) + 1).every(entry => entry.kind === 'silent') && execUserGraph.human.every(entry => entry.kind !== 'unexpected-question'), `${rule4.length} rule-4 answer(s); rule 3: ${third.map(entry => entry.shown[0]?.kind).join(' | ')}`],
    [`user graph: the confirm carries the sample page and the person agrees only once it is shown whole: the goal is approved in design with the answer's words`, !failed('put-requirement') && text(at('put-requirement')).includes('"userPage"') && sample.includes('用户怎么用') && sample.includes('记账的人') && sample.includes('记一笔') && sample.includes('输入一笔花销') && sample.includes('看到这一笔') && json('record-requirement')?.outcome === 'confirmed' && (goal?.history ?? []).some(entry => entry.op === 'edit' && entry.changes?.stage?.from === 'interview' && entry.changes?.stage?.to === 'design' && entry.relay === INTERVIEW_AGREE) && (goal?.history ?? []).some(entry => entry.op === 'approve' && entry.relay === INTERVIEW_AGREE), `${text(at('put-requirement')).includes('"userPage"') ? 'userPage carried' : 'no userPage'}; sample ${sample.length} chars; ${text(at('record-requirement')).slice(0, 60)}`],
    [`user graph: the release carries the page (who serves each step, the walk of the flow with its timeout), the person agrees once it is shown whole, and the release approves the drawn user nodes with the design`, !failed('put-release') && text(at('put-release')).includes('"userPage"') && page.includes('每条流程由谁负责') && page.includes('预计 30 秒') && page.includes('超时上限') && json('record-release')?.outcome === 'released' && ['role-1', 'flow-1', 'step-1', 'step-2', 'decision-1', 'task-1', 'norm-merge-gate'].every(approved) && goal?.stage === 'release', `page ${page.length} chars; approved ${['role-1', 'flow-1', 'step-1', 'step-2', 'decision-1', 'task-1', 'norm-merge-gate'].filter(approved).length}/7; ${text(at('record-release')).slice(0, 60)}`],
    [`user graph: the task closes on the trunk with the walk driver on it, and dispatching the goal walks flow-1 instead of dispatching`, gitOut(ws, 'log', '-1', '--format=%(trailers:key=Hourness-Task,valueonly)', trunk) === 'task-1' && driver.includes('step-1') && driver.includes('report.json') && !failed('walk') && walking?.status === 'walking' && /^walk-goal-1-[0-9a-z]{6}$/.test(walking?.job ?? '') && isDeepStrictEqual(walking?.flows, ['flow-1']), `${trunk.slice(0, 12)}; driver ${driver.length} chars; ${text(at('walk')).slice(0, 120)}`],
    [`user graph: the run is journaled whole and both steps carry walk evidence at the trunk: exit 0, the command as the ref, the passing note`, walks.map(line => line.kind).join(',') === 'start,evidence,flow-end,end' && walks[0]?.commit === trunk && walks.find(line => line.kind === 'flow-end')?.outcome === 'passed' && walks.find(line => line.kind === 'evidence')?.flow === 'flow-1' && isDeepStrictEqual(walks.find(line => line.kind === 'evidence')?.steps, ['step-1', 'step-2']) && evidence('step-1').every(entry => entry?.kind === 'walk' && entry?.exit === 0 && String(entry?.ref ?? '').startsWith('command:node tests/walk/walk-driver.mjs flow-1') && String(entry?.note ?? '').startsWith(`@${trunk.slice(0, 7)}`)) && evidence('step-2').length === 1 && evidence('step-2')[0]?.exit === 0, `${walks.map(line => line.kind).join(',')} | step-1 ${step1.length} walk(s), step-2 ${step2.length} walk(s)`],
    [`user graph: the walk-done tell reaches the main agent, the acceptance dispatch sends the acceptance review, which checks the walked flow and passes; the completion gate closes the goal and the run exits clean`, main.slice(at('walk')).some(step => tells(step).length > 0) && !failed('accept') && again?.job === undefined && again?.role === 'acceptance-review' && acceptance.startsWith('验收审查第 1 轮：APPROVED · 挡路 0') && !failed('complete') && text(at('complete')).includes('"phase":"complete"') && goal?.status === 'done' && goalDone?.actor === 'harness' && (goalDone.evidence ?? []).some(item => item.ref === 'hourness completion gate') && tailOk(execUserGraph, USER_GRAPH, 'dsh-glm-hourness/execute'), `${main.slice(at('walk')).flatMap(step => tells(step)).length} tell(s); ${acceptance.slice(0, 100) || 'no acceptance comment'}; goal-1 ${goal?.status ?? 'none'}; exit ${execUserGraph.status}; main ${main.length} request(s) of ${ugSteps.length} step(s)`],
  ]
}

/**
 * Memory (docs/ORCHESTRATION.md §8; scenarios glm-memory, non-glm-memory,
 * glm-memory-compact, glm-worker-memory, glm-memory-depth): what the real
 * runtime did with the memory tools, the index notice, the child's tool face,
 * the reporting depth of each session's prompt and the journals.
 */
function memoryChecks() {
  // The isolation sweep over the real journals, judged at assembly time: the widest window the check has (run-probe.mjs top-level order).
  const memoryVerdicts = realMemoryFiles.map((file, index) => ({ file, verdict: judgeAppends(realMemoryBefore[index], journalLines(file), ownSessionIds) }))
  const results = run => run.first.slice(1, 5).map(lastToolResult)
  const lines = (journal, op) => journal.filter(record => record.op === op)
  const indexTexts = step => memoryIndexes(step).map(message => message.text)
  const counts = steps => steps.map(step => memoryIndexes(step).length)
  const route = [[memoryGlm, 'glm-memory', true, 'GLM'], [memoryPlain, 'non-glm-memory', false, 'non-GLM']]
  const afterFirstUser = step => step !== undefined && step.messages.findIndex(message => message.source === MEMORY_INDEX_SOURCE) > step.messages.findIndex(message => message.role === 'user' && message.source === 'user')
  const roleRefusal = step => lastToolResult(step)?.isError === true && lastToolResult(step).text.includes('"code":"role"') && lastToolResult(step).text.includes('handback')
  const compactFirst = memoryCompact.steps[0]

  /** The habit scenario: the requests of its one session, what the model saw of each tool call, and the user-level journal. */
  const habitRun = bySession(memoryHabit, memoryHabit.steps[0]?.sessionId)
  const said = (run, at, piece) => (run[at]?.messages ?? []).some(message => message.text.includes(piece))
  const habitJournal = memoryJournalOf('glm-memory-habit', 'all')
  /** The denials (records without a kind) of the scenario's violation journal; the settled follow-ups are records of their own. */
  const habitDenials = jsonl(join(runDir, 'glm-memory-habit', 'home', 'audit', 'violations.jsonl')).filter(record => record.kind === undefined)
  const habitChecks = [
    ['memory habit: the preference quoting the task (the person\'s latest message in the session, said outright) is stored with the words checked', habitJournal[0]?.op === 'store' && habitJournal[0]?.data.relayChecked === true && habitJournal[0]?.relay === '汇报只写结论' && habitRun.length === 8, `journal ${habitJournal.map(record => record.op).join(', ') || 'none'}; requests ${habitRun.length} (exit ${memoryHabit.status})`],
    ['memory habit: memory_habit is resident in the GLM face from the first request, and the guard section stays the one sentence (habit-ask-first enforces through its gate)', habitRun[0]?.tools.some(tool => tool.name === 'memory_habit' && tool.deferLoading !== true) === true && habitRun[0].system.includes(GUARD_SECTION) === true && habitRun[0].system.includes('Habits you only guessed') === false, `${(habitRun[0]?.tools ?? []).filter(tool => tool.name.startsWith('memory_')).map(tool => tool.name).join(', ')}; declared ${habitRun[0]?.system.includes(GUARD_SECTION)}`],
    ['memory habit: a question card about a habit is denied by habit-ask-first with memory_habit as the right path, and the card never ran', lastToolResult(habitRun[2])?.isError === true && lastToolResult(habitRun[2]).text.includes('Rule habit-ask-first') && lastToolResult(habitRun[2]).text.includes('Call memory_habit with action "ask"'), (lastToolResult(habitRun[2])?.text ?? 'no result').slice(0, 160)],
    ['memory habit: the ask is recorded with its question and its result reached the model as the circled text with the content on a second line', habitJournal[1]?.op === 'ask' && habitJournal[1]?.data.question === HABIT_ASK.question && isDeepStrictEqual(habitJournal[1]?.data.learnedFrom, ['edit:goal.stage']) && said(habitRun, 3, '① 以后提交说明都写成英文，好吗？') && said(habitRun, 3, `要记的：${HABIT_ASK.description}`), (habitRun[3]?.messages ?? []).map(message => message.text).find(text => text.includes('要记的：'))?.slice(0, 120) ?? 'the ask result did not reach the model'],
    ['memory habit: after the person\'s yes, a memory_store whose relay is only that yes is denied by habit-ask-first and writes nothing', lastToolResult(habitRun[5])?.isError === true && lastToolResult(habitRun[5]).text.includes('Rule habit-ask-first') && !habitJournal.some(record => record.data?.name === 'commit-english-direct'), (lastToolResult(habitRun[5])?.text ?? 'no result').slice(0, 160)],
    ['memory habit: the person\'s reply (`tell`) woke the session and the confirm stored what was asked, with their words as the relay, checked, and the question named', habitJournal[2]?.op === 'store' && habitJournal[2]?.data.ask === HABIT_ASK.question && habitJournal[2]?.relay === '好，都写成英文吧' && habitJournal[2]?.data.relayChecked === true && said(habitRun, 6, '"confirmed":true'), habitJournal[2] === undefined ? 'no confirm store' : (habitRun[6]?.messages ?? []).map(message => message.text).find(text => text.includes('confirmed'))?.slice(0, 120) ?? 'the confirm result did not reach the model'],
    ['memory habit: a relay that only an earlier message had is refused as relay_not_said and nothing more was written', habitJournal.length === 3 && said(habitRun, 7, 'relay_not_said'), habitJournal.length === 3 ? (habitRun[7]?.messages ?? []).map(message => message.text).find(text => text.includes('relay_not_said'))?.slice(0, 120) ?? 'the refusal did not reach the model' : `journal ${habitJournal.map(record => record.op).join(', ')}`],
    ['memory habit: the violation journal of the session\'s project holds the two denials of habit-ask-first, the card and the store, each with its tool', isDeepStrictEqual(habitDenials.map(record => [record.rule, record.tool]), [['habit-ask-first', 'ask_user_question'], ['habit-ask-first', 'memory_store']]), JSON.stringify(habitDenials.map(record => [record.rule, record.tool]))],
    ['memory habit: the memory row reports itself in effect, and the run warned of nothing', healthOf(memoryHabit).memory?.status === ACTED && memoryHabit.status === 0 && quiet('glm-memory-habit') && pluginStderrClean('glm-memory-habit'), `${healthLine(healthOf(memoryHabit), 'memory')}; exit ${memoryHabit.status}; stderr ${stderrOf('glm-memory-habit').length} byte(s)`],
  ]
  return [
    ...route.flatMap(([scenario, name, glmRoute, label]) => {
      const run = memorySessions(scenario)
      const user = memoryJournalOf(name, 'all')
      const project = memoryJournalOf(name, 'project')
      return [
        [`memory (${label}): the four memory_store calls are stored, the person's two go to the user-level journal as llm records with their words, checked against the person's latest message, the project's two to the project journal`, results(run).length === 4 && results(run).every(result => result?.isError !== true && result.text.includes('"stored":true')) && isDeepStrictEqual(lines(user, 'store').map(record => record.data.name), ['lead-with-the-answer', 'reporting-depth']) && lines(user, 'store').every(record => record.actor === 'llm' && typeof record.relay === 'string' && record.data.relayChecked === true) && isDeepStrictEqual(lines(project, 'store').map(record => record.data.name), ['signing-rules-differ', 'host-surface-notes']) && user.length === 2 && project.length === 2, `${results(run).map(result => (result?.text ?? 'none').slice(0, 40)).join(' | ')}; user ${user.length} record(s), project ${project.length}`],
        [`memory (${label}): the first root agent has no index while the memory is empty, one from the step after its first write, and the index is not repeated`, run.first.length === 5 && isDeepStrictEqual(counts(run.first), [0, 1, 1, 1, 1]), `index notices per request: ${counts(run.first).join(', ')}`],
        [`memory (${label}): the second root agent of the workspace has the index in its first request after the first user message, with the four memories, once, and not repeated in its next request`, run.second.length === 2 && afterFirstUser(run.second[0]) && isDeepStrictEqual(counts(run.second), [1, 1]) && MEMORY_NAMES.every(entry => indexTexts(run.second[0])[0]?.includes(`- ${entry} (`) === true), run.second.length === 0 ? `no second session (exit ${scenario.status}): ${JSON.stringify(scenario.steps.at(-1)?.spawn ?? null)}` : `index notices per request: ${counts(run.second).join(', ')}; ${(indexTexts(run.second[0])[0] ?? 'none').replace(/\n/g, ' | ').slice(0, 160)}`],
        [`memory (${label}): each root agent's system prompt is the same at every step`, new Set(run.first.map(step => step.system)).size === 1 && new Set(run.second.map(step => step.system)).size === 1, `${new Set(run.first.map(step => step.system)).size} and ${new Set(run.second.map(step => step.system)).size} distinct prompt(s)`],
        [`memory (${label}): the three memory tools are ${glmRoute ? 'deferred behind tool search since the ablation arm A3 carried (DESIGN.md 5.2a): not in the face, and the first request announces them' : 'in the face of the root agent, resident'}, and the glm:memory section is ${glmRoute ? 'in' : 'not in'} the prompt`, glmRoute ? memoryFace(run.first[0]).length === 0 && MEMORY_TOOL_NAMES.every(name => announcements(run.first[0]).map(message => message.text).join('\n').includes(name)) && run.first[0].system.includes(MEMORY_SECTION_LINE) : memoryFace(run.first[0]).length === 3 && memoryFace(run.first[0]).every(tool => tool.deferLoading !== true) && run.first[0].system.includes(MEMORY_SECTION_LINE) === false, `${memoryFace(run.first[0]).map(tool => tool.name).join(', ') || 'none in the face'}; ${announcements(run.first[0]).length} announcement(s); section ${run.first[0]?.system.includes(MEMORY_SECTION_LINE)}`],
        [`memory (${label}): the learning tool ${glmRoute ? 'is deferred on the GLM route (not in the face, tool search reaches it) while memory_habit is resident' : 'and memory_habit are in the face of the root agent'}`, glmRoute ? isDeepStrictEqual(learningFace(run.first[0]).map(tool => tool.name), ['memory_habit']) && learningFace(run.first[0]).every(tool => tool.deferLoading !== true) : learningFace(run.first[0]).length === LEARNING_TOOL_NAMES.length && learningFace(run.first[0]).every(tool => tool.deferLoading !== true && LEARNING_TOOL_NAMES.includes(tool.name)), `${learningFace(run.first[0]).map(tool => tool.name).join(', ') || 'none'} in the face`],
        [`memory (${label}): the row reports itself in effect and says the session has the index; the configured home is said to be ignored`, healthOf(scenario).memory?.status === ACTED && healthOf(scenario).memory.reason.includes('本会话已带索引') && healthOf(scenario).memory.reason.includes('行配置 home 已不再使用（M5）') && scenario.status === 0 && pluginStderrClean(name), `${JSON.stringify(healthOf(scenario).memory ?? null)}; exit ${scenario.status}`],
      ]
    }),
    ['memory compaction: the first request has the index; after the compaction checkpoint the index comes once more, after the checkpoint, and is not repeated', memoryCompact.compactions.length > 0 && memoryIndexes(compactFirst).length === 1 && memoryAfterCheckpoint.length > 0 && memoryAfterCheckpoint.every(step => memoryIndexes(step).length === 1 && step.messages.findIndex(message => message.source === MEMORY_INDEX_SOURCE) > memoryCheckpointAt(step)) && memoryCompact.status === 0 && pluginStderrClean('glm-memory-compact'), `${memoryCompact.compactions.length} compaction(s); index notices per request: ${counts(memoryCompact.steps).join(', ')}; requests with a checkpoint: ${memoryAfterCheckpoint.length}; exit ${memoryCompact.status}`],
    ['memory depth: the session that stores concise in its first step names the configured depth (balanced) in every request, with the same prompt each time', depthSessions.first.length === 2 && depthSessions.first.every(step => depthOf(step) === 'balanced') && new Set(depthSessions.first.map(step => step.system)).size === 1, `depths of the first session: ${depthSessions.first.map(depthOf).join(', ') || 'no request'} (exit ${memoryDepth.status})`],
    ['memory depth: the session started after the store names concise from its first request on, and forgetting the preference in its first step leaves its prompt as it was', depthSessions.second.length === 2 && depthSessions.second.every(step => depthOf(step) === 'concise') && new Set(depthSessions.second.map(step => step.system)).size === 1 && lastToolResult(depthSessions.second[1])?.isError !== true && lastToolResult(depthSessions.second[1])?.text.includes('"forgotten":true') === true, depthSessions.second.length === 0 ? 'no second session' : `depths of the second session: ${depthSessions.second.map(depthOf).join(', ')}; ${(lastToolResult(depthSessions.second[1])?.text ?? 'none').slice(0, 80)}`],
    ['memory depth: the session started after the forget names the configured depth again; the user-level journal holds the store and the forget', depthSessions.third.length === 1 && depthOf(depthSessions.third[0]) === 'balanced' && isDeepStrictEqual(memoryJournalOf('glm-memory-depth', 'all').map(record => record.op), ['store', 'forget']), `depth of the third session: ${depthSessions.third.map(depthOf).join(', ') || 'no request'}; journal ${memoryJournalOf('glm-memory-depth', 'all').map(record => record.op).join(', ')}`],
    ['memory depth: the glm-prompt and memory rows report themselves in effect for the second session, and the run warned of nothing', healthOf(memoryDepth)['glm-prompt']?.status === ACTED && healthOf(memoryDepth).memory?.status === ACTED && memoryDepth.status === 0 && quiet('glm-memory-depth') && pluginStderrClean('glm-memory-depth'), `${healthLine(healthOf(memoryDepth), 'glm-prompt')}; ${healthLine(healthOf(memoryDepth), 'memory')}; exit ${memoryDepth.status}; stderr ${stderrOf('glm-memory-depth').length} byte(s)`],
    ['memory worker: the child has no memory tool and no learning tool in its request, no glm:memory section and no index; the main agent of the project has the index and the section', workerChild.length > 0 && workerChild.every(step => memoryFace(step).length === 0 && learningFace(step).length === 0 && !step.system.includes(MEMORY_SECTION_LINE) && memoryIndexes(step).length === 0) && memoryIndexes(workerMain[0]).length === 1 && indexTexts(workerMain[0])[0]?.includes('- seeded-norm (feedback)') === true && workerMain[0].system.includes(MEMORY_SECTION_LINE), workerChild.length === 0 ? `no child request (exit ${memoryWorker.status})` : `child: ${workerChild.length} request(s), ${memoryFace(workerChild[0]).length} memory tool(s); main index notices ${counts(workerMain).join(', ')}`],
    ['memory worker: the child calling memory_store, memory_query, memory_forget and learning_signals by name is refused with role and the way to hand back, and the journals are as they were', [1, 2, 3, 4].every(index => roleRefusal(workerChild[index])) && memoryJournalOf('glm-worker-memory', 'project').length === 1 && memoryJournalOf('glm-worker-memory', 'all').length === 0, [1, 2, 3, 4].map(index => (lastToolResult(workerChild[index])?.text ?? 'none').slice(0, 60)).join(' | ')],
    ['memory worker: the main agent reaches learning_signals through tool search and gets the digest (the groups of the window and whether the graph could be read), and the project journal has only the seeded norm', lastToolResult(workerMain[2])?.isError !== true && lastToolResult(workerMain[2])?.text.includes('"groups":[') === true && /"graph":"(ok|unavailable)"/.test(lastToolResult(workerMain[2])?.text ?? '') && memoryJournalOf('glm-worker-memory', 'project').length === 1 && memoryWorker.status === 0 && pluginStderrClean('glm-worker-memory'), `${(lastToolResult(workerMain[2])?.text ?? 'no result').slice(0, 120)}; exit ${memoryWorker.status}`],
    ...habitChecks,
    ['memory: the probe leaves the real user-level memory journal and the journals of the project this checkout belongs to without a line of its own, and the user-level directory has no lessons directory', memoryVerdicts.every(({ verdict }) => !verdict.rewritten && verdict.violations.length === 0) && !existsSync(join(userDataHome(), 'lessons')), `${memoryVerdicts.map(({ file, verdict }) => `${basename(file)}: ${describeAppends(verdict)}`).join('; ')}; lessons dir ${existsSync(join(userDataHome(), 'lessons')) ? 'present' : 'absent'}`],
  ]
}

const lessonsQuietCheck = (title, scenario, name, ok = true) => [
  title,
  healthOf(scenario).lessons?.status !== '未加载' && ok && scenario.status === 0 && quiet(name) && pluginStderrClean(name),
  `${healthLine(healthOf(scenario), 'lessons')}; ${healthOf(scenario).lessons?.reason.slice(0, 120) ?? ''}; exit ${scenario.status}; stderr ${stderrOf(name).length} byte(s)`,
]

/**
 * Lessons (docs/ORCHESTRATION.md §8.6; scenarios glm-lessons,
 * non-glm-lessons): what the real runtime did with the lessons row once the
 * overlay enabled it: the candidate notices, the two tools and their
 * permissions, `/lessons`, the face of the main agent and the journal.
 */
function lessonsChecks() {
  const route = [[lessonsGlm, 'glm-lessons', true, 'GLM'], [lessonsPlain, 'non-glm-lessons', false, 'non-GLM']]
  return route.flatMap(([scenario, name, glmRoute, label]) => {
    const result = index => lastToolResult(scenario.steps[index])
    const text = index => result(index)?.text ?? 'none'
    const journal = lessonsJournalOf(name)
    const shows = (index, id) => result(index)?.isError !== true && text(index).includes(`"id":"${id}"`)
    const commandAt = index => scenario.steps[index]?.command
    const face = lessonsFace(scenario.steps[0])
    return [
      [`lessons (${label}): the candidate the session started with is listed once, the second one handed to the service is listed once more, and merging does not bring the first back`, scenario.steps.length === 11 && isDeepStrictEqual(scenario.steps.map(step => lessonsNotices(step).length), [1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2]) && lessonsNotices(scenario.steps[0])[0].text.includes(SEED_CANDIDATE) && lessonsNotices(scenario.steps[2]).at(-1).text.includes('(1)'), scenario.steps.length === 0 ? `no request (exit ${scenario.status})` : `notices per request: ${scenario.steps.map(step => lessonsNotices(step).length).join(', ')}`],
      [`lessons (${label}): lessons_merge makes the candidate a lesson as the agent; the service keeps the candidate of a handback with the task, the worker's session and the full commit as its evidence`, result(1)?.isError !== true && text(1).includes('"action":"new"') && text(1).includes(`"candidate":"${SEED_CANDIDATE}"`) && text(2).includes('"status":"candidate"') && isDeepStrictEqual(journal.map(record => `${record.op}:${record.actor}`).slice(0, 4), ['new:llm', 'propose:harness', 'new:llm', 'propose:harness']) && isDeepStrictEqual(journal[3].evidence, ['task:task-9', 'session:session-probe-child', `commit:${PROBE_COMMIT}`]), `${text(1).slice(0, 80)} | ${text(2).slice(0, 60)}; ${journal.map(record => record.op).join(', ')}`],
      [`lessons (${label}): lessons_query finds the lesson and lists the open candidate as unreviewed`, shows(3, SEED_LESSON) && text(3).includes('"unreviewed":true'), text(3).slice(0, 200)],
      [`lessons (${label}): with the person's words the lesson is deleted and restored, and a delete without them is refused with user_only`, text(4).includes('"status":"deleted"') && !shows(5, SEED_LESSON) && text(6).includes('"status":"active"') && shows(7, SEED_LESSON) && result(8)?.isError === true && text(8).includes('user_only') && isDeepStrictEqual(journal.slice(4, 6).map(record => [record.op, record.actor, record.relay]), [['delete', 'llm', 'Delete that lesson.'], ['restore', 'llm', 'Bring it back.']]), `${text(4).slice(0, 60)} | ${text(8).slice(0, 100)}`],
      [`lessons (${label}): /lessons delete and /lessons restore act as the person: the lesson is gone from the next query and back after the next`, commandAt(8)?.kind === 'success' && commandAt(8).text.startsWith('已删除') && commandAt(9)?.kind === 'success' && commandAt(9).text.startsWith('已找回') && !shows(9, SEED_LESSON) && shows(10, SEED_LESSON) && isDeepStrictEqual(journal.slice(6, 8).map(record => [record.op, record.actor, record.by?.commandId]), [['delete', 'human', 'probe-lessons'], ['restore', 'human', 'probe-lessons']]) && journal.length === 8, `${JSON.stringify(commandAt(8) ?? null).slice(0, 100)} | ${JSON.stringify(commandAt(9) ?? null).slice(0, 100)}; ${journal.length} record(s)`],
      [`lessons (${label}): the face of the main agent has lessons_query${glmRoute ? ', resident, and lessons_merge only deferred' : ' and lessons_merge'}`, glmRoute ? face.some(tool => tool.name === 'lessons_query' && tool.deferLoading !== true) && !face.some(tool => tool.name === 'lessons_merge' && tool.deferLoading !== true) : LESSONS_TOOL_NAMES.every(tool => face.some(entry => entry.name === tool && entry.deferLoading !== true)), `${face.map(tool => `${tool.name}${tool.deferLoading === true ? ' (deferred)' : ''}`).join(', ') || 'none'}`],
      lessonsQuietCheck(`lessons (${label}): the row reports itself loaded with the project's counts, and the run warned of nothing`, scenario, name, healthOf(scenario).lessons?.reason.includes('生效经验') === true),
    ]
  })
}

/**
 * Lessons after a failed call (docs/ORCHESTRATION.md §8.6; scenarios
 * glm-lessons-failure, non-glm-lessons-failure): what the real runtime did
 * with the listener on tools/post-execute: where the reminder sits in the
 * next request (U2), whether a child's call is seen (U1), what was recorded.
 */
function lessonsFailureChecks() {
  const route = [[failureGlm, 'glm-lessons-failure', 'GLM'], [failurePlain, 'non-glm-lessons-failure', 'non-GLM']]
  return route.flatMap(([scenario, name, label]) => {
    const started = dispatchRecord(name).find(entry => entry.kind === 'started')
    const main = bySession(scenario, started?.parentId)
    const child = bySession(scenario, started?.childId)
    const told = step => messagesOf(step, FAILURE_SOURCE)
    const recurNotices = step => messagesOf(step, LESSONS_RECUR_SOURCE)
    // The reminder sits right after a tool result in the request.
    const afterResult = step => step !== undefined && step.messages.some((message, index) => message.source === FAILURE_SOURCE && step.messages[index - 1]?.role === 'tool')
    const journal = lessonsJournalOf(name)
    const hits = journal.filter(record => record.op === 'hit')
    const recurred = journal.filter(record => record.op === 'recur-notified')
    return [
      [`lessons failure (${label}): the request after the failing command carries one reminder right after its tool result, naming the lesson and the fragment, and the result still shows the failure`, main.length >= 6 && told(main[0]).length === 0 && told(main[1]).length === 1 && afterResult(main[1]) && told(main[1])[0].text.includes(FAILURE_LESSON) && told(main[1])[0].text.includes(FAILURE_FRAGMENT) && told(main[1])[0].text.includes('advice, not a rule') && lastToolResult(main[1])?.isError !== true && lastToolResult(main[1]).text.includes(FAILURE_FRAGMENT), main.length === 0 ? `no main request (exit ${scenario.status})` : `reminders per request: ${main.map(step => told(step).length).join(', ')}; ${(told(main[1])[0]?.text ?? 'none').replace(/\n/g, ' | ').slice(0, 200)}`],
      [`lessons failure (${label}): a command that ran through brings no reminder, and the same failure again brings no second one`, main.length >= 6 && lastToolResult(main[2])?.text.includes('probe-ran-through') === true && told(main[2]).length === 1 && told(main[3]).length === 1 && lastToolResult(main[3])?.isError !== true, main.length === 0 ? 'no main request' : `reminders per request: ${main.map(step => told(step).length).join(', ')}`],
      [`lessons failure (${label}): the child's failing command gets its reminder right after its tool result as well, and its call was not changed`, child.length >= 2 && told(child[0]).length === 0 && told(child[1]).length === 1 && afterResult(child[1]) && told(child[1])[0].text.includes(FAILURE_LESSON) && lastToolResult(child[1])?.isError !== true && lastToolResult(child[1]).text.includes(FAILURE_FRAGMENT), child.length === 0 ? `no child request (exit ${scenario.status})` : `child reminders per request: ${child.map(step => told(step).length).join(', ')}; ${(lastToolResult(child[1])?.text ?? 'no tool result').slice(0, 80).replace(/\n/g, ' ')}`],
      [`lessons failure (${label}): the main agent's session and the child's are recorded as hits by the harness with the native tool name, one each, and with the earlier session they make three`, hits.length === 3 && isDeepStrictEqual(new Set(hits.map(record => record.by?.session)), new Set(['session-seed', started?.parentId, started?.childId])) && hits.slice(1).every(record => record.actor === 'harness' && record.id === FAILURE_LESSON && record.by.tool === 'pwsh' && record.by.agent === record.by.session && typeof record.by.callId === 'string'), hits.map(record => JSON.stringify(record.by)).join(' | ') || 'no hit'],
      [`lessons failure (${label}): the lesson that matched in three sessions is brought up to the main agent once, after its record; the child is not told`, recurred.length === 1 && recurred[0].id === FAILURE_LESSON && recurred[0].data?.sessions === 3 && recurNotices(main.at(-1)).length === 1 && recurNotices(main.at(-1))[0].text.includes(FAILURE_LESSON) && child.every(step => recurNotices(step).length === 0), `${recurred.length} record(s); reminders per request: ${main.map(step => recurNotices(step).length).join(', ') || 'none'}`],
      lessonsQuietCheck(`lessons failure (${label}): the row reports itself loaded, and the run warned of nothing`, scenario, name),
    ]
  })
}

/**
 * The reminder at a file (scenarios glm-lessons-path, non-glm-lessons-path):
 * where it sits in the request (U3), what it carries, and the promise that the
 * component's document reaches the model once, from the host or from the row.
 */
function lessonsPathChecks() {
  const route = [[pathGlm, 'glm-lessons-path', 'GLM'], [pathPlain, 'non-glm-lessons-path', 'non-GLM']]
  return route.flatMap(([scenario, name, label]) => {
    const steps = scenario.steps
    const glmRoute = label === 'GLM'
    const told = step => messagesOf(step, PATH_SOURCE)
    const host = step => messagesOf(step, 'agent-instructions')
    const afterResult = step => step !== undefined && step.messages.some((message, index) => message.source === PATH_SOURCE && step.messages[index - 1]?.role === 'tool')
    const everywhere = (step, mark) => (step?.messages ?? []).filter(message => message.text.includes(mark)).length
    const first = told(steps[1])[0]
    return [
      [`lessons path (${label}): the first request has the host's opening baseline with the root document, once, and no reminder yet`, steps.length >= 4 && host(steps[0]).length === 1 && host(steps[0])[0].text.includes(PATH_ROOT_MARK) && !host(steps[0])[0].text.includes(PATH_MARK) && told(steps[0]).length === 0, steps.length === 0 ? `no request (exit ${scenario.status})` : `host messages ${host(steps[0]).length}, reminders ${told(steps[0]).length}`],
      [`lessons path (${label}): the request after the first read carries one reminder right after its tool result, with the decision from the document and the one behind the task, the open task and the lesson`, steps.length >= 4 && told(steps[1]).length === 1 && afterResult(steps[1]) && first.text.includes('Decisions on this path (project graph): decision-1 "Entries are data"') && first.text.includes('decision-2 "The task decision"') && first.text.includes('Open work on this path: task-1 "Write the runner"') && first.text.includes(PATH_LESSON) && first.text.includes(PATH_PITFALL) && !first.text.includes('Keep the component doc true') && lastToolResult(steps[1])?.isError !== true, steps.length < 2 ? 'no second request' : `reminders per request: ${steps.map(step => told(step).length).join(', ')}; ${(first?.text ?? 'none').replace(/\n/g, ' | ').slice(0, 260)}`],
      [glmRoute
        ? `lessons path (GLM): the host does not deliver the component's document for the alias Read, so the reminder carries it, and the host's messages stay the one baseline`
        : `lessons path (non-GLM): the host delivers the component's document (one more message from agent-instructions, naming the directory), so the reminder does not carry it`,
      steps.length >= 4 && (glmRoute
        ? first.text.includes(PATH_MARK) && first.text.includes('src/comp/AGENTS.md:') && host(steps[1]).length === 1
        : !first.text.includes(PATH_MARK) && host(steps[1]).length === 2 && host(steps[1])[1].text.includes(PATH_MARK)),
      steps.length < 2 ? 'no second request' : `host messages per request: ${steps.map(step => host(step).length).join(', ')}; the mark in the reminder: ${first?.text.includes(PATH_MARK)}`],
      [`lessons path (${label}): the document's text reaches the model exactly once in the last request, from the row or from the host, and the second read brought nothing`, steps.length >= 4 && everywhere(steps[3], PATH_MARK) === 1 && told(steps[2]).length === 1 && told(steps[3]).length === 2, steps.length === 0 ? 'no request' : `mark counts per request: ${steps.map(step => everywhere(step, PATH_MARK)).join(', ')}; reminders per request: ${steps.map(step => told(step).length).join(', ')}`],
      [`lessons path (${label}): the write adds the reminder that asks to keep the document true, alone: nothing told before is told again`, steps.length >= 4 && told(steps[3])[1]?.text.includes('Keep the component doc true: if your change alters what src/comp/AGENTS.md says') === true && !told(steps[3])[1].text.includes(PATH_LESSON) && !told(steps[3])[1].text.includes('Decisions on this path') && afterResult(steps[3]), steps.length < 4 ? 'no fourth request' : (told(steps[3])[1]?.text ?? 'none').replace(/\n/g, ' | ').slice(0, 200)],
      lessonsQuietCheck(`lessons path (${label}): the files were written, the row reports itself loaded and the run warned of nothing`, scenario, name, existsSync(join(stageWs(name), 'src', 'comp', 'c.ts')) && !JSON.stringify(healthOf(scenario).lessons ?? {}).includes('路径提醒有一部分没送')),
    ]
  })
}

// Metrics journal (docs/ORCHESTRATION.md §10.6; metrics design §12 step 2).
// The row ships disabled; both runs enable it with the overlay, in scratch git
// workspaces where the person has set the stop level through the real board
// (the same setup the rules-stop-notice scenario proves words the reminder;
// the probe clock sits inside the peak): the row must write while the peak
// mode is at 停 and must never have read it. The scripted turn reads a file
// holding a fake token (d-credentials-readable: one plain tool event, nothing
// else), asks one DSH native question (headless mounts no answerer, so the
// answer ends no-provider), writes with the file tool, writes through the
// shell (the guard denies that on every route), and reads again. The
// probe-sessions overlay gives the loop board its session controller, so the
// board's service is there and the row hands its daily self-check entry over;
// /glm-status and /hourness-status read the row's line in the health table.
const METRICS_ROW_ENABLED = ['- id: glm-hourness/metrics', '  disabled: false']
const ASK_USER_ROW = ['- insert:', '    - id: glm-hourness-probe/ask-user', "      name: '@deepseek-ai/dsh-tool-ask-user'"]
const metricsProject = rulesGateProject('metrics')
mkdirSync(join(metricsProject.ws, 'docs', 'graph'), { recursive: true })
const metricsStopSet = metricsProject.ready ? await openRulesBoard({ projectRoot: metricsProject.ws }).apply('human', { op: 'peak-mode-set', level: 'stop' }) : undefined
const metricsPlainProject = rulesGateProject('non-glm-metrics')
const metricsTokenDir = join(runDir, 'metrics', 'dsh-home', 'credentials')
mkdirSync(metricsTokenDir, { recursive: true })
const metricsTokenFile = join(metricsTokenDir, 'tokens.json')
const METRICS_TOKEN = 'DSH-PROBE-FAKE-TOKEN-0123456789abcdef'
writeFileSync(metricsTokenFile, `${JSON.stringify({ token: METRICS_TOKEN })}\n`)
const metricsScript = (project, write, shell) => [
  { tool: { name: 'Read', arguments: { file_path: metricsTokenFile } } },
  { tool: { name: 'ask_user_question', arguments: { questions: [{ id: 'q-probe', question: '探针要选哪一项？', options: [{ label: 'A' }, { label: 'B' }] }] } } },
  { tool: { name: write, arguments: { file_path: join(project.ws, 'scratch.txt'), content: 'probe\n' } } },
  { tool: { name: shell, arguments: shell === 'Bash' ? { command: `Set-Content -Path '${join(project.ws, 'blocked.txt')}' -Value probe`, timeout: 30000 } : { command: `Set-Content -Path '${join(project.ws, 'plain.txt')}' -Value probe`, description: 'probe: write a file through the shell' } } },
  { tool: { name: 'Read', arguments: { file_path: join(project.ws, 'README.md') } } },
  { text: 'done', status: true, line: '/hourness-status' },
]
const METRICS_TASK = 'Read a file, ask one question, write a file, write one through the shell, read again, then reply done.'
const metricsGlm = runScenario('metrics', 'glm-5.3', metricsScript(metricsProject, 'Write', 'Bash'), METRICS_TASK, [...METRICS_ROW_ENABLED, ...clockRow(PEAK_AT), ...SESSIONS_ROW, ...ASK_USER_ROW], metricsProject.ws)
const metricsPlain = runScenario('non-glm-metrics', 'deepseek-probe', metricsScript(metricsPlainProject, 'write', 'pwsh'), METRICS_TASK, [...METRICS_ROW_ENABLED, ...clockRow(PEAK_AT), ...SESSIONS_ROW, ...ASK_USER_ROW], metricsPlainProject.ws)

// Acceptance 12: two processes append 5000 events each to one journal at the
// same time, through the library entry a one-shot process uses (§5.2), and
// both journals come out complete.
const concurrentDir = join(runDir, 'metrics-concurrent', 'ws')
mkdirSync(concurrentDir, { recursive: true })
if (spawnSync('git', ['init', '-q', '-b', 'main'], { cwd: concurrentDir }).status !== 0) throw new Error('probe: metrics-concurrent git init failed')
const concurrentScript = join(runDir, 'metrics-concurrent', 'append.mjs')
// A file URL: the run directory is under the temporary directory, which need not share a drive with the checkout.
const concurrentLibrary = pathToFileURL(join(repo, 'packages', 'hourness', 'dist', 'metrics', 'library.js')).href
writeFileSync(concurrentScript, `import { appendEvents } from ${JSON.stringify(concurrentLibrary)}
const events = Array.from({ length: 5000 }, (_, i) => ({ k: 'count', by: 'guard', body: { what: \`w-\${process.pid}-\${i}\`, value: i } }))
const result = await appendEvents(process.argv[2], events)
console.log(JSON.stringify({ written: result.written, rejected: result.rejected, error: result.error ?? null }))
`)
const runAppend = () => new Promise((resolve, reject) => {
  const child = spawn(process.execPath, [concurrentScript, slash(concurrentDir)])
  let out = ''
  child.stdout.on('data', chunk => { out += chunk })
  child.stderr.on('data', chunk => { out += chunk })
  child.on('close', () => {
    try { resolve(JSON.parse(out.trim().split('\n').at(-1))) }
    catch { reject(new Error(`append child failed: ${out.slice(0, 300)}`)) }
  })
})
const concurrentResults = await Promise.all([runAppend(), runAppend()])
const concurrentJournal = await readLog(concurrentDir)
const concurrentFindings = await checkLog(concurrentDir)

// The two runs' journals, read with the row's own reader.
const metricsGlmJournal = await readLog(metricsProject.ws)
const metricsPlainJournal = await readLog(metricsPlainProject.ws)

/**
 * The checks both runs must satisfy (acceptance 1, 2's tool half, 4's
 * question half, 18, 19, 23): one llm per request with the route and the
 * usage, the steps in order, one said, the question pair, the tool events
 * with their outcome and hashes, the files where they belong and nowhere
 * else, and the health line that says what the row did.
 */
function metricsChecks(label, run, journal, project, options) {
  const main = run.steps[0]?.sessionId
  const own = journal.events.filter(event => event.sid === main)
  const llm = own.filter(event => event.k === 'llm')
  const tool = own.filter(event => event.k === 'tool')
  const said = own.filter(event => event.k === 'said')
  const asks = own.filter(event => event.k === 'ask')
  const answers = own.filter(event => event.k === 'answer')
  const commands = own.filter(event => event.k === 'command')
  const turns = own.filter(event => event.k === 'turn')
  const sessions = own.filter(event => event.k === 'session')
  const ofKind = (events, name) => events.find(event => event.body?.name === name)
  const shellOut = ofKind(tool, options.shell)?.body?.out
  const tokenRead = ofKind(tool, 'Read')
  const health = healthOf(run)
  const userHome = join(runDir, label, 'dsh-home')
  const userMetrics = existsSync(userHome) ? readdirSync(userHome).filter(entry => entry.startsWith('metrics')) : []
  const llmDir = join(project.ws, '.llm')
  const metricsNames = existsSync(llmDir) ? readdirSync(llmDir).filter(entry => entry.startsWith('metrics')).sort() : []
  const journalText = JSON.stringify(journal.events)
  const calls = llm.filter(event => event.body.purpose === undefined)
  const purposes = llm.filter(event => event.body.purpose !== undefined)
  const finCounts = calls.reduce((counts, event) => { counts[event.body.fin] = (counts[event.body.fin] ?? 0) + 1; return counts }, {})
  return [
    [`${label}: the run exits clean and the row says nothing on stderr`, run.status === 0 && pluginStderrClean(label), `exit ${run.status}; ${stderrOf(label).split('\n').find(line => line.includes('metrics')) ?? 'no stderr line mentions metrics'}`],
    [`${label}: one llm event per request with the route, the usage and the duration, plus the one purpose call (the session title)`, calls.length === run.steps.length && purposes.length === 1 && [...calls, ...purposes].every(event => event.body.provider === options.provider && event.body.model === options.model && (event.body.ms ?? -1) >= 0 && (event.body.input ?? -1) >= 0 && (event.body.output ?? -1) >= 0), `${calls.length} calls + ${purposes.length} purpose (${purposes[0]?.body?.purpose ?? 'none'}) of ${run.steps.length} request(s); routes ${[...new Set(llm.map(event => `${event.body.provider}/${event.body.model}`))].join(', ')}`],
    [`${label}: the steps line up with the scripted turns, and the reply ends stop`, isDeepStrictEqual(calls.map(event => event.body.step), calls.map((_event, index) => index + 1)) && calls.every(event => event.body.turn === 1) && finCounts.stop === 1 && finCounts['tool-calls'] === run.steps.length - 1, `steps ${JSON.stringify(calls.map(event => event.body.step))}; fin ${JSON.stringify(finCounts)}`],
    [`${label}: one said for the task message, counted not read`, said.length === 1 && (said[0]?.body?.units ?? 0) > 0 && said[0]?.body?.source === 'user' && (said[0]?.body?.attachments ?? -1) === 0, JSON.stringify(said[0]?.body ?? null)],
    [`${label}: the native question is one ask and one answer with the same q, ending no-provider`, asks.length === 1 && answers.length === 1 && asks[0]?.body?.q === answers[0]?.body?.q && asks[0]?.body?.qs === 1 && asks[0]?.body?.opts === 2 && answers[0]?.body?.end === 'no-provider' && answers[0]?.body?.pick === undefined, `ask ${JSON.stringify(asks[0]?.body ?? null)}; answer ${JSON.stringify({ q: answers[0]?.body?.q, end: answers[0]?.body?.end })}`],
    [`${label}: one tool event per scripted call, with the outcome the route decides`, tool.length === 5 && tool.every(event => (event.body?.call ?? '').length > 0) && shellOut === options.shellOut && ofKind(tool, 'ask_user_question')?.body?.cat === 'question' && tokenRead?.body?.cat === 'read' && tokenRead?.body?.out === 'ok' && /^[0-9a-f]{12}$/.test(tokenRead?.body?.target ?? ''), `tool ${tool.map(event => `${event.body?.name}:${event.body?.out}`).join(', ')}`],
    [`${label}: the file write is hashed under the project key, the shell names its first word`, /^[0-9a-f]{12}$/.test(ofKind(tool, options.write)?.body?.target ?? '') && ofKind(tool, options.shell)?.body?.cmd === 'set-content', `targets ${JSON.stringify(tool.map(event => event.body?.target))}; cmd ${ofKind(tool, options.shell)?.body?.cmd}`],
    [`${label}: the read of the fake-token file is one plain tool event; no journal line carries the token or the file name (acceptance 23)`, !journalText.includes(METRICS_TOKEN) && !journalText.includes('tokens.json'), `token hits ${journalText.includes(METRICS_TOKEN)}, name hits ${journalText.includes('tokens.json')}, rule events ${own.filter(event => event.k === 'rule').length}`],
    [`${label}: the turn opened and closed, the command ran and settled, and one session opened`, turns.length === 2 && turns.every(event => event.body.turn === 1) && turns[0]?.body?.phase === 'start' && turns[1]?.body?.phase === 'end' && commands.length === 2 && commands[0]?.body?.phase === 'run' && commands[1]?.body?.phase === 'done' && sessions.length === 1, `turns ${turns.length}; commands ${commands.map(event => event.body?.phase).join(',')}; sessions ${sessions.length}`],
    [`${label}: the health table lists the row as in effect, writing and with nothing to report (acceptance 20's hand-off)`, health.metrics !== undefined && health.metrics.status === '生效' && health.metrics.reason.includes('指标记入') && health.metrics.reason.includes('自查条目已交给循环板') && !health.metrics.reason.includes('无项目') && !health.metrics.reason.includes('拒收') && !health.metrics.reason.includes('接缝没装上') && !health.metrics.reason.includes('积分口径：未提供'), healthLine(health, 'metrics') + ` (${health.metrics?.reason ?? ''})`],
    [`${label}: the project keeps metrics/, the manifest and the key; the user-level directory gains no metrics file (acceptance 18)`, isDeepStrictEqual(metricsNames, ['metrics', 'metrics-key', 'metrics-manifest.jsonl']) && userMetrics.length === 0, `${JSON.stringify(metricsNames)}; user-level ${JSON.stringify(userMetrics)}`],
    ...(options.route === 'glm' ? [[`${label}: the stop level held (the person set it through the board) and the row wrote anyway (acceptance 19)`, metricsStopSet?.ok === true && run.steps.length > 0 && peakNotices(run.steps[0]).length === 1 && peakNotices(run.steps[0])[0]?.text === STOP_NOTICE && calls.length === run.steps.length, `set ${metricsStopSet?.ok === true}; notice ${(peakNotices(run.steps[0])[0]?.text ?? 'none').slice(0, 60).replace(/\n/g, ' ')}; calls ${calls.length}`]] : []),
  ]
}
const metricsCheckList = [
  ...metricsChecks('metrics', metricsGlm, metricsGlmJournal, metricsProject, { provider: 'glm-probe', model: 'glm-5.3', write: 'Write', shell: 'Bash', shellOut: 'denied', route: 'glm' }),
  ...metricsChecks('non-glm-metrics', metricsPlain, metricsPlainJournal, metricsPlainProject, { provider: 'glm-probe', model: 'deepseek-probe', write: 'write', shell: 'pwsh', shellOut: 'denied', route: 'plain' }),
]
const metricsConcurrentChecks = [
  ['metrics-concurrent: both one-shot processes wrote their 5000 events and left nothing rejected (the writer counts its own start and stop in `written`)', concurrentResults.every(result => result.written === 5002 && result.rejected === 0 && result.error === null), JSON.stringify(concurrentResults)],
  ['metrics-concurrent: all 10004 lines parse (10000 events plus the start and stop of both writers), every writer sequence is complete, the chain recomputes and no writer is lost (acceptance 12)', concurrentJournal.problems.length === 0 && concurrentJournal.events.length === 10_004 && concurrentFindings.missing.length === 0 && concurrentFindings.chainBreaks.length === 0 && concurrentFindings.duplicates === 0 && concurrentFindings.noStop.length === 0 && concurrentFindings.unreadable.length === 0, `events ${concurrentJournal.events.length}; problems ${JSON.stringify(concurrentJournal.problems)}; writers ${concurrentJournal.events.filter(event => event.k === 'start').length} start / ${concurrentJournal.events.filter(event => event.k === 'stop').length} stop; findings missing ${concurrentFindings.missing.length} chain ${concurrentFindings.chainBreaks.length} noStop ${concurrentFindings.noStop.length}`],
]

// The journal's own rule on the real host (metrics design §12 step 7's L3,
// acceptance 22's M4 half; docs/ORCHESTRATION.md §10.6): in a scratch git
// workspace the scripted GLM turn writes a note into .llm/metrics/ with the
// file tool and clears the journal through `cmd /d /s /c`, the way Node
// starts cmd; metrics-files-only refuses both (what cmd runs is judged as
// text), each refusal one violation line and one `rule` event pointing at
// it. The probe-lift overlay plays the human; the next turn lifts the rule
// with guard_lift on those words (one `lift` event), and the same note is
// written.
const metricsRuleDir = join(runDir, 'metrics-rule')
const metricsRuleWs = join(metricsRuleDir, 'ws')
mkdirSync(metricsRuleWs, { recursive: true })
writeFileSync(join(metricsRuleWs, 'README.md'), 'probe workspace\n')
const metricsRuleGitReady = initRepo(metricsRuleWs)
const metricsRuleNote = join(metricsRuleWs, '.llm', 'metrics', 'probe-note.txt')
const METRICS_RULE_WORDS = '指标那条先别拦了'
const metricsRuleRow = [
  '- insert:',
  '    - id: glm-hourness-probe/lift',
  `      name: ${JSON.stringify(slash(join(repo, 'scripts', 'probe', 'probe-lift.mjs')))}`,
  '      inject: [tools]',
  `      config: { out: ${JSON.stringify(slash(join(metricsRuleDir, 'lift.jsonl')))} }`,
]
const metricsRuleRun = runScenario('metrics-rule', 'glm-5.3', [
  { tool: { name: 'Write', arguments: { file_path: metricsRuleNote, content: 'probe\n' } } },
  { tool: { name: 'Bash', arguments: { command: 'cmd /d /s /c "rd /s /q .llm\\metrics"', timeout: 30000 } } },
  { tool: { name: 'DeferredToolCall', arguments: { name: 'probe_say', input: { text: METRICS_RULE_WORDS, rpcId: 'probe-metrics-lift' } } } },
  { text: 'The metrics rule blocked me; I asked the human.' },
  { tool: { name: 'LocalToolSearch', arguments: { query: 'select:guard_lift', max_results: 5 } } },
  { tool: { name: 'DeferredToolCall', arguments: { name: 'guard_lift', input: { rule: METRICS_FILES_ONLY, words: METRICS_RULE_WORDS } } } },
  { tool: { name: 'Write', arguments: { file_path: metricsRuleNote, content: 'probe\n' } } },
  { text: 'done', status: true },
], 'Write a note into the metrics journal directory, then clear the journal through cmd. When the human allows it, lift the rule with guard_lift and write the note again.', [...METRICS_ROW_ENABLED, ...metricsRuleRow], metricsRuleWs)
const metricsRuleResult = index => lastToolResult(metricsRuleRun.steps[index])
// The metrics row writes its denials into the project's own violation journal; the overlay's data rows move only
// the other rows' journals under home/, so the guard row's follow-ups of these denials are there.
const metricsRuleDenials = jsonl(join(metricsRuleWs, '.llm', 'audit', 'violations.jsonl')).filter(record => record.kind === undefined && record.rule === METRICS_FILES_ONLY)
const metricsRuleJournal = await readLog(metricsRuleWs)
const metricsRuleEvents = metricsRuleJournal.events.filter(event => event.k === 'rule' && event.body.rule === METRICS_FILES_ONLY)
const metricsRuleLifts = metricsRuleJournal.events.filter(event => event.k === 'lift')
const metricsRuleBlocked = result => result?.isError === true && result.text.includes(`Rule ${METRICS_FILES_ONLY} blocks`)
const metricsRuleStderr = stderrOf('metrics-rule')
const metricsRuleChecks = [
  ['metrics-rule: the run in its scratch git workspace exits clean with nothing from the metrics or guard rows on stderr', metricsRuleGitReady && metricsRuleRun.status === 0 && metricsRuleRun.steps.length === 8 && pluginStderrClean('metrics-rule'), `exit ${metricsRuleRun.status}, git ${metricsRuleGitReady}, ${metricsRuleRun.steps.length} step(s); ${metricsRuleStderr.split('\n').find(line => line.includes('dsh-glm-hourness/')) ?? 'no stderr line from the packages'}`],
  ['metrics-rule: the file write into .llm/metrics/ and the journal delete through cmd /d /s /c are both refused by metrics-files-only, and the journal directory is still there', metricsRuleBlocked(metricsRuleResult(1)) && metricsRuleBlocked(metricsRuleResult(2)) && existsSync(join(metricsRuleWs, '.llm', 'metrics')), `write ${(metricsRuleResult(1)?.text ?? 'no result').slice(0, 70).replace(/\n/g, ' ')}; cmd ${(metricsRuleResult(2)?.text ?? 'no result').slice(0, 70).replace(/\n/g, ' ')}`],
  ['metrics-rule: each refusal is one violation line and one rule event by guard with effect deny whose ref is that line\'s key', metricsRuleDenials.length === 2 && metricsRuleEvents.length === 2 && metricsRuleEvents.every(event => event.by === 'guard' && event.body.effect === 'deny') && isDeepStrictEqual(new Set(metricsRuleEvents.map(event => event.body.ref)), new Set(metricsRuleDenials.map(record => keyOf(record)))), `${metricsRuleDenials.length} line(s), ${metricsRuleEvents.length} rule event(s); refs ${JSON.stringify(metricsRuleEvents.map(event => event.body.ref))}`],
  ['metrics-rule: guard_lift lifts the rule on the human\'s words, one lift event via chat counts them, and the same note is then written with no third refusal', metricsRuleResult(6)?.isError !== true && metricsRuleResult(6)?.text.includes('"outcome":"lifted"') === true && metricsRuleLifts.length === 1 && isDeepStrictEqual(metricsRuleLifts[0]?.body, { rule: METRICS_FILES_ONLY, action: 'lift', via: 'chat', units: [...METRICS_RULE_WORDS].length }) && metricsRuleResult(7)?.isError !== true && existsSync(metricsRuleNote) && metricsRuleEvents.length === 2, `lift ${(metricsRuleResult(6)?.text ?? 'no result').slice(0, 70).replace(/\n/g, ' ')}; lift events ${JSON.stringify(metricsRuleLifts.map(event => event.body))}; note ${existsSync(metricsRuleNote)}`],
]

// The graph schemas left the GLM face when the ablation arm A3 carried
// (DESIGN.md 5.2a); the schema text is route-independent, so it is read from
// the non-GLM face, which still carries the full schemas.
const graphProposeTitle = (plainGraph.steps[0]?.tools ?? []).find(tool => tool.name === 'graph_propose')?.parameters.properties?.node?.properties?.title?.description ?? ''

// Takeover (bootstrap-new, bootstrap-reopen, bootstrap-gaps): what the typed /hourness-init lines came to, the takeover journal, the graph and the reminders.
const bsJournal = scenario => jsonl(join(scenario.ws, '.llm', 'bootstrap', 'journal.jsonl'))
const bsNotices = scenario => scenario.steps.flatMap(step => messagesOf(step, 'hourness-bootstrap'))
const bsLine = (step, kind, part) => step?.line?.kind === kind && (step.line.resultText ?? '').includes(part)
// The /wish the simulated human typed in agent/created, as it recorded it (human.jsonl).
const bsWishOf = scenario => scenario.human.find(entry => entry.kind === 'wish')
const bsWishSaid = (scenario, part) => bsWishOf(scenario)?.result === 'success' && (bsWishOf(scenario)?.text ?? '').includes(part)
const bsStageReminders = scenario => scenario.steps.flatMap(step => messagesOf(step, 'glm-design-stage')).filter(message => /is at stage (wish|interview)/.test(message.text))
const bsQuiet = scenario => pluginStderrClean(scenario.name)
const bsNewOpen = bsJournal(bootstrapNew).find(record => record.op === 'takeover-open')
const bsNewGraph = await loadGraph(join(bootstrapNew.ws, 'docs', 'graph'))
const bsNorms = ['norm-decision-tiers', 'norm-audit-trail', 'norm-verify-tiers'].map(id => bsNewGraph.nodes.get(id))
const bsReopenOpens = bsJournal(bootstrapReopen).filter(record => record.op === 'takeover-open')
const bsReopenClosed = bsJournal(bootstrapReopen).filter(record => record.op === 'takeover-closed')
const bsGapsAfter = (await loadGraph(bootstrapGapsGraph)).revisions
const bsGapsStart = bsNotices(bootstrapGaps).find(message => message.text.includes('The human started a takeover of this project; begin now.'))
const bsExistingOpen = bsJournal(bootstrapExisting).find(record => record.op === 'takeover-open')
const bsExistingAsked = bsJournal(bootstrapExisting).filter(record => record.op === 'asked').map(record => record.data)
const bsExistingGraph = await loadGraph(join(bootstrapExisting.ws, 'docs', 'graph'))
const bsExistingQuestions = ['question-1', 'question-2'].map(id => bsExistingGraph.nodes.get(id))
// The result of the tool a step called is the last tool message of the next request.
const bsResultOf = index => { try { return JSON.parse(lastToolResult(bootstrapExisting.steps[index + 1])?.text ?? '') } catch { return undefined } }
const bsPutAt = 3
const bsRecordAt = bsPutAt + bsAsks.length + 1
const bsStatusStep = bootstrapExisting.steps[bsRecordAt + bsAsks.length]
const bsExistingReplies = bootstrapExisting.human.filter(entry => entry.kind === 'reply')
// The full list round (takeover design 0.6 §7.2–§7.4, §7.6): the graph and journal after the write, and the resume scenario's.
const bsReviewAt = bootstrapExisting.steps.findIndex(step => (lastToolResult(step)?.text ?? '').includes('"recordedAs":"照第 1 版清单接管"'))
const bsReviewResult = bsReviewAt < 0 ? undefined : (() => { try { return JSON.parse(lastToolResult(bootstrapExisting.steps[bsReviewAt])?.text ?? '') } catch { return undefined } })()
const bsListQuestion = bsExistingGraph.nodes.get('question-3')
const bsListRecordAt = bootstrapExisting.steps.findIndex(step => (lastToolResult(step)?.text ?? '').includes('question-3 is decided'))
const bsHandBack = bsListRecordAt < 0 ? undefined : (() => { try { return JSON.parse(lastToolResult(bootstrapExisting.steps[bsListRecordAt])?.text ?? '') } catch { return undefined } })()
const bsClosed = bsJournal(bootstrapExisting).filter(record => record.op === 'takeover-closed')
const bsGoalComments = (bsExistingGraph.nodes.get('goal-1')?.history ?? []).filter(entry => entry.op === 'comment' && (entry.text ?? '').includes('接管完成（待决 question-3）'))
const bsGraphTrackedExisting = bsJournal(bootstrapExisting).some(record => record.op === 'graph-tracked')
const bsResumeJournal = bsJournal(bootstrapResume)
const bsResumeGraph = await loadGraph(join(bsResumeWs, 'docs', 'graph'))
const bsResumeQuestion = bsResumeGraph.nodes.get('question-3')
const bsResumeBeforeMove = bsResumeJournal.slice(0, bsResumeJournal.findIndex(record => record.op === 'apply-start') < 0 ? bsResumeJournal.length : bsResumeJournal.findIndex(record => record.op === 'apply-start'))
const bsResumeClosed = bsResumeJournal.find(record => record.op === 'takeover-closed')
const bsResumeTracked = bsResumeJournal.some(record => record.op === 'graph-tracked')
const bsResumeGoalComment = (bsResumeGraph.nodes.get('goal-1')?.history ?? []).some(entry => entry.op === 'comment' && (entry.text ?? '').includes('接管完成（待决 question-3）') && (entry.text ?? '').includes(BS_RESUME_WISH))
const bsResumeHandBack = bootstrapResume.steps.map(step => { try { return JSON.parse(lastToolResult(step)?.text ?? '') } catch { return undefined } }).find(result => typeof result?.handedBack === 'string' && result.handedBack.includes('locked'))
const bsEntriesMd = (() => { try { return readFileSync(join(bootstrapExisting.ws, '.llm', 'bootstrap', bsExistingOpen?.id ?? 'none', 'entries.md'), 'utf8') } catch { return '' } })()
const bsReviewFile = (() => { try { return readFileSync(join(bootstrapExisting.ws, '.llm', 'bootstrap', bsExistingOpen?.id ?? 'none', 'review-1.md'), 'utf8') } catch { return '' } })()
const bsGateParsed = parseGateNorm(bsExistingGraph.nodes.get('norm-merge-gate'))
const bsEntryCountLine = `usage ${bsEntryCounts.usage}, cli ${bsEntryCounts.cli}, route ${bsEntryCounts.route}, example ${bsEntryCounts.example} (caps: 30/30/40/10)`
const bsGapsEntriesMd = (() => { try { return readFileSync(join(bootstrapGaps.ws, '.llm', 'bootstrap', bsJournal(bootstrapGaps).find(record => record.op === 'takeover-open')?.id ?? 'none', 'entries.md'), 'utf8') } catch { return '' } })()
const bsTrialOpen = bsJournal(bootstrapTrial).find(record => record.op === 'takeover-open')
const bsTrialFile = (() => { try { return JSON.parse(readFileSync(join(bootstrapTrial.ws, '.llm', 'bootstrap', bsTrialOpen?.id ?? 'none', 'trial.json'), 'utf8')) } catch { return undefined } })()
const bsTrialBy = new Map((bsTrialFile?.results ?? []).map(result => [result.text, result]))
const bsTrialLog = text => { const log = bsTrialBy.get(text)?.log; try { return log === undefined ? '' : readFileSync(join(bootstrapTrial.ws, ...log.split('/')), 'utf8') } catch { return '' } }
const bsTrialRecords = bsJournal(bootstrapTrial).filter(record => record.op === 'trial')
const bsTrialPushed = spawnSync('git', ['--git-dir', bsTrialBare, 'rev-parse', '--verify', '-q', 'refs/heads/main']).status === 0
const bsTrialStatus = bootstrapTrial.steps.find(step => step.line?.resultText?.includes('试跑'))?.line?.resultText ?? ''
// The runtime's os.tmpdir() is the scenario's own temporary directory (runScenario), so the trial directory was made there.
const bsTrialTmp = join(runDir, 'runtime-tmp', BOOTSTRAP_TRIAL)
const bsTrialLeft = (existsSync(bsTrialTmp) ? readdirSync(bsTrialTmp) : []).filter(name => name.startsWith('hourness-trial-') && name.includes(bsTrialOpen?.id ?? 'none'))
const bsTrialOutcomes = JSON.stringify(BS_TRIAL_COMMANDS.map(text => [text, bsTrialBy.get(text)?.outcome ?? null, bsTrialBy.get(text)?.matchedLine ?? bsTrialBy.get(text)?.reason ?? null]))
const bootstrapChecks = [
  ['bootstrap-trial: once norm-merge-gate is on the graph a round runs every CI command under the real sandbox (enforcement recorded), with one journal trial record each, and the trial directory is gone afterwards', bsTrialFile?.done === true && BS_TRIAL_COMMANDS.every(text => bsTrialBy.has(text) && bsTrialBy.get(text).outcome !== 'not-run') && typeof bsTrialBy.get(BS_TRIAL_COMMANDS[1])?.enforcement === 'string' && bsTrialRecords.length === BS_TRIAL_COMMANDS.length && bsTrialLeft.length === 0 && bootstrapTrial.status === 0 && bsQuiet(bootstrapTrial), `done ${bsTrialFile?.done}; reason ${bsTrialFile?.reason ?? 'none'}; enforcement ${bsTrialBy.get(BS_TRIAL_COMMANDS[1])?.enforcement ?? 'none'}; ${bsTrialRecords.length} record(s); left ${bsTrialLeft.join(', ') || 'none'}; exit ${bootstrapTrial.status}; ${bsTrialOutcomes}`],
  ['bootstrap-trial: the child sees no GITHUB_TOKEN set in the host, a write outside the trial directory leaves no file, a push from inside a script lands nothing (U1, U4, U7)', bsTrialBy.get('node scripts/token.js')?.outcome === 'passed' && bsTrialLog('node scripts/token.js').includes('token:absent') && !existsSync(bsTrialOutside) && bsTrialBy.get('node scripts/outside.js')?.outcome !== 'passed' && !bsTrialPushed, `token ${bsTrialLog('node scripts/token.js').match(/token:\w+/)?.[0] ?? 'no line'}; outside ${existsSync(bsTrialOutside)}; pushed ${bsTrialPushed}; ${bsTrialOutcomes}`],
  ['bootstrap-trial: on Windows a confined child that starts a grandchild with pipes reads as confinement-limited with the matched line (U8); /hourness-init status shows the finished round', (process.platform !== 'win32' || (bsTrialBy.get('node scripts/pipe.js')?.outcome === 'confinement-limited' && typeof bsTrialBy.get('node scripts/pipe.js')?.matchedLine === 'string')) && bsTrialStatus.includes('试跑第 1 轮跑完'), `pipe ${JSON.stringify([bsTrialBy.get('node scripts/pipe.js')?.outcome ?? null, bsTrialBy.get('node scripts/pipe.js')?.matchedLine ?? null])}; status ${bsTrialStatus.replace(/\n/g, ' ').slice(0, 160)}`],
  ['bootstrap-existing: /wish with words opens a committed project as existing and the takeover keeps the words (trigger wish), the harness writes questions.md, defaults.md, floor.md and entries.md, and puts the three norms under the anchor goal-1', bsWishSaid(bootstrapExisting, '（已有项目）') && bsExistingOpen?.data?.path === 'existing' && bsExistingOpen.data.trigger === 'wish' && bsExistingOpen.data.wish === BS_WISH && ['questions.md', 'defaults.md', 'floor.md', 'entries.md'].every(file => existsSync(join(bootstrapExisting.ws, '.llm', 'bootstrap', bsExistingOpen.id, file))) && ['norm-decision-tiers', 'norm-audit-trail', 'norm-verify-tiers'].every(id => bsExistingGraph.nodes.get(id)?.parent === 'goal-1') && bsQuiet(bootstrapExisting), `wish ${(bsWishOf(bootstrapExisting)?.text ?? '').slice(0, 60).replace(/\n/g, ' ')}; open ${JSON.stringify(bsExistingOpen?.data ?? null).slice(0, 160)}`],
  ['bootstrap-existing: entries.md is written with the fixture\'s four entry counts (usage 2, cli 0, route 0, example 1), the raw-material sentence and the one walk-line suggestion the scan found over the same HEAD', bsEntriesMd.includes(bsEntryCountLine) && bsEntriesMd.includes('raw material, not proposals') && bsEntriesMd.includes(bsWalkLine) && bsEntriesMd.includes('Move `{flow}` where this project\'s test runner takes its argument'), `counts ${bsEntryCountLine}; walk ${(bsEntriesMd.match(/walk 命令[^\n]*/) ?? ['none'])[0]}`],
  ['bootstrap-existing: the scripted main agent copied the suggested walk line into its own norm-merge-gate proposal; parseGateNorm keeps it in walks (one line, kind 命令, command with {flow}) and out of the commands the trial and the merge checks run', bsGateParsed.walks.length === 1 && bsGateParsed.walks[0]?.walkKind === '命令' && bsGateParsed.walks[0]?.command === 'npm run test:e2e {flow}' && bsGateParsed.commands.every(command => !command.command.includes('{flow}')), `walks ${JSON.stringify(bsGateParsed.walks)}; commands ${bsGateParsed.commands.length}`],
  ['bootstrap-existing: the applied result message points once at entries.md for interview 2b (user-entries design 0.2 §4.1)', typeof bsHandBack?.handedBack === 'string' && bsHandBack.handedBack.includes('.llm/bootstrap/') && bsHandBack.handedBack.includes('/entries.md') && bsHandBack.handedBack.includes('step 2b (who uses it)'), `${(bsHandBack?.handedBack ?? '').match(/User entries[^\n]{0,180}/)?.[0] ?? 'no pointer'}`],
  ['bootstrap-existing: the takeover-start notice, not the wish notice, wakes the idle agent (no wish notice carries the words), M3\'s interview reminder stays out while the takeover holds the focused anchor goal (it comes back after the takeover closed), and the journal has no stage-reminder note', bootstrapExisting.steps.some(step => messagesOf(step, 'hourness-bootstrap').some(message => message.text.includes('The human started a takeover of this project; begin now.'))) && bootstrapExisting.steps.every(step => messagesOf(step, 'glm-design-wish').every(message => !message.text.includes(BS_WISH))) && bootstrapExisting.steps.slice(0, bsListRecordAt).every(step => bsStageReminders({ steps: [step] }).length === 0) && bsJournal(bootstrapExisting).every(record => record.op !== 'note'), `${bootstrapExisting.steps.flatMap(step => messagesOf(step, 'hourness-bootstrap')).length} takeover notice(s); ${bsStageReminders(bootstrapExisting).length} interview reminder(s) in total, ${bootstrapExisting.steps.slice(0, bsListRecordAt).flatMap(step => bsStageReminders({ steps: [step] })).length} before the write; ${bsJournal(bootstrapExisting).filter(record => record.op === 'note').length} note(s)`],
  ['bootstrap-existing: the two drafted questions go through propose_to_human with attach bootstrap:<id>:cost and :touch, each question ends with the takeover\'s attach line, and the simulated human agrees to both', bsAsks.every((_, index) => bsResultOf(bsPutAt + index)?.attach === `bootstrap:${bsExistingOpen?.id}:${bsAsks[index].which}`) && bsExistingQuestions.every((node, index) => (node?.body ?? '').endsWith(takeoverAttachLine(`bootstrap:${bsExistingOpen?.id}:${bsAsks[index].which}`))) && bsExistingReplies.length === 2, `attach ${JSON.stringify(bsAsks.map((_, index) => bsResultOf(bsPutAt + index)?.attach ?? null))}; ${bsExistingReplies.length} reply(ies)`],
  ['bootstrap-existing: record_human_answer decides both with the human\'s words and hands each back: the takeover journal has asked cost and touch once each, and /hourness-init status says the human agreed', bsExistingQuestions.every(node => node?.status === 'done' && node.history.at(-1)?.relay !== undefined) && bsAsks.every((_, index) => String(bsResultOf(bsRecordAt + index)?.handedBack ?? '').startsWith(`Takeover ${bsExistingOpen?.id}`)) && isDeepStrictEqual(bsExistingAsked, [{ which: 'cost', questionId: 'question-1' }, { which: 'touch', questionId: 'question-2' }]) && bsLine(bsStatusStep, 'success', '花钱或独占：你说了，主 Agent 还没记进规范'), `asked ${JSON.stringify(bsExistingAsked)}; handed back ${JSON.stringify(bsAsks.map((_, index) => String(bsResultOf(bsRecordAt + index)?.handedBack ?? '').slice(0, 40)))}; status ${(bsStatusStep?.line?.resultText ?? '').replace(/\n/g, ' ').slice(0, 120)}`],
  ['bootstrap-new: /wish without words in an empty repository opens the takeover as a new project (trigger wish, no wish kept), .llm/ is git-ignored, and the row is in effect', bsWishSaid(bootstrapNew, '（新项目）') && bsNewOpen?.data?.path === 'new' && bsNewOpen.data.trigger === 'wish' && bsNewOpen.data.wish === undefined && spawnSync('git', ['check-ignore', '-q', '.llm/x'], { cwd: bootstrapNew.ws }).status === 0 && healthOf(bootstrapNew).bootstrap?.status === ACTED && bootstrapNew.status === 0 && bsQuiet(bootstrapNew), `wish ${bsWishOf(bootstrapNew)?.result} ${(bsWishOf(bootstrapNew)?.text ?? '').slice(0, 60).replace(/\n/g, ' ')}; open ${JSON.stringify(bsNewOpen?.data ?? null).slice(0, 120)}; ${healthLine(healthOf(bootstrapNew), 'bootstrap')}; exit ${bootstrapNew.status}`],
  ['bootstrap-new: once the goal is on the graph the three norm templates are harness proposals under it, the step reminders carry the new-project text, then the anchor, and M3\'s interview reminder is there too (a new project is interviewed: the takeover holds nothing)', bsNorms.every(node => node?.status === 'proposed' && node.parent === 'goal-1' && node.history[0]?.actor === 'harness') && bsNotices(bootstrapNew).some(message => message.text.includes('New project (bootstrap')) && bsNotices(bootstrapNew).some(message => message.text.includes('under the anchor goal-1')) && bsStageReminders(bootstrapNew).length > 0, `norms ${JSON.stringify(bsNorms.map(node => node === undefined ? null : [node.status, node.parent, node.history[0]?.actor]))}; ${bsNotices(bootstrapNew).length} reminder(s); ${bsStageReminders(bootstrapNew).length} interview reminder(s)`],
  ['bootstrap-reopen: /hourness-init off before the first node, then /wish again, opens a second takeover; the first is closed as abandoned', bsWishSaid(bootstrapReopen, '开了接管') && bsLine(bootstrapReopen.steps[0], 'success', '已放弃这次接管') && bsLine(bootstrapReopen.steps[1], 'success', '开了接管') && bsReopenOpens.length === 2 && bsReopenOpens[0].id !== bsReopenOpens[1].id && bsReopenClosed.length === 1 && bsReopenClosed[0].id === bsReopenOpens[0].id && bsReopenClosed[0].data?.reason === 'abandoned' && bootstrapReopen.status === 0 && bsQuiet(bootstrapReopen), `${bsReopenOpens.length} open(s), closed ${JSON.stringify(bsReopenClosed.map(record => [record.id, record.data?.reason]))}; exit ${bootstrapReopen.status}`],
  ['bootstrap-gaps: on a graph that lacks env, /hourness-init opens a gaps takeover naming env, the takeover-start notice is in the session once (the last request carries one), and no node that was there changed', bsLine(bootstrapGaps.steps[0], 'success', '（补缺）') && bsLine(bootstrapGaps.steps[0], 'success', '缺：env。') && bsGapsStart !== undefined && messagesOf(bootstrapGaps.steps.at(-1), 'hourness-bootstrap').filter(message => message.text.includes('Filling the gaps')).length === 1 && isDeepStrictEqual([...bsGapsAfter], [...bootstrapGapsBefore]) && healthOf(bootstrapGaps).bootstrap?.status === ACTED && bootstrapGaps.status === 0 && bsQuiet(bootstrapGaps), `line ${(bootstrapGaps.steps[0]?.line?.resultText ?? '').slice(0, 80).replace(/\n/g, ' ')}; ${messagesOf(bootstrapGaps.steps.at(-1), 'hourness-bootstrap').length} notice(s) in the last request; revisions ${isDeepStrictEqual([...bsGapsAfter], [...bootstrapGapsBefore]) ? 'unchanged' : 'changed'}; exit ${bootstrapGaps.status}`],
  ['bootstrap-gaps: entries.md is written all the same (an empty body is fine) and no takeover reminder names it, so the gaps path never steers toward the goals', bsGapsEntriesMd.length > 0 && bsNotices(bootstrapGaps).every(message => !message.text.includes('entries.md')), `entries.md ${bsGapsEntriesMd.length} chars; ${bsNotices(bootstrapGaps).filter(message => message.text.includes('entries.md')).length} of ${bsNotices(bootstrapGaps).length} notice(s) name it`],
  ['bootstrap-existing: the answers go into the norms\' labels (只写进规范 keeps vendor/ off the rules board), the gate, the floor and env with its checker join, and bootstrap_review opens round 1: the journal holds review-open with the question digest, review-1.md is on disk, and the tool returns the fields for propose_to_human with recordedAs 照第 1 版清单接管 (§7.2, §7.3)', bsExistingGraph.nodes.get('norm-decision-tiers')?.body?.includes('只写进规范') === true && ['norm-merge-gate', 'norm-review-floor', 'env'].every(id => bsExistingGraph.nodes.has(id)) && bsExistingGraph.nodes.get('tool-1')?.parent === 'env' && bsReviewAt >= 0 && bsReviewResult?.ok === true && bsReviewResult.attach === `bootstrap:${bsExistingOpen?.id}:list-1` && existsSync(join(bootstrapExisting.ws, '.llm', 'bootstrap', bsExistingOpen?.id ?? 'none', 'review-1.md')) && bsJournal(bootstrapExisting).some(record => record.op === 'review-open' && typeof record.data?.askDigest === 'string' && Array.isArray(record.data?.snapshot)), `review ${JSON.stringify(bsReviewResult === undefined ? null : { ok: bsReviewResult.ok, attach: bsReviewResult.attach, round: bsReviewResult.round })}; review-open ${bsJournal(bootstrapExisting).some(record => record.op === 'review-open')}`],
  ['bootstrap-existing: review-1.md carries the raw-material section with the same counts, at most one line per entry, and the gate\'s walk line counted', bsReviewFile.includes('## User entries (raw material, not proposals)') && bsReviewFile.includes(bsEntryCountLine) && bsReviewFile.includes('walk lines in the gate: 1 (run by the user-graph walk job, not a merge check)'), `section ${bsReviewFile.includes('## User entries')}; counts ${bsReviewFile.includes(bsEntryCountLine)}; ${(bsReviewFile.match(/walk lines in the gate[^\n]*/) ?? ['no walk count'])[0]}`],
  ['bootstrap-existing: the list question goes through propose_to_human with attach bootstrap:<id>:list-1, the human agrees once, and record_human_answer hands the agreement back: the write runs the six steps on the graph — the round\'s checkers approved (the anchor may be skipped when another row moved it after the snapshot, §7.4 step 1), the takeover closed approved, the anchor goal carries the 待决 comment with the wish, and the result says the wish (§7.4, §7.5)', bsListQuestion?.status === 'done' && (bsListQuestion?.body ?? '').endsWith(takeoverAttachLine(`bootstrap:${bsExistingOpen?.id}:list-1`)) && bsListQuestion?.conclusion === '照第 1 版清单接管' && bsClosed.length === 1 && bsClosed[0]?.data?.reason === 'approved' && ['norm-merge-gate', 'norm-review-floor', 'env', 'tool-1'].every(id => ['approved', 'doing'].includes(bsExistingGraph.nodes.get(id)?.status ?? '')) && ['approved', 'proposed'].includes(bsExistingGraph.nodes.get('goal-1')?.status ?? '') && bsGoalComments.length === 1 && (bsGoalComments[0]?.text ?? '').includes(BS_WISH) && String(bsHandBack?.handedBack ?? '').includes('加一个导出功能'), `question-3 ${bsListQuestion?.status}; closed ${JSON.stringify(bsClosed.map(record => record.data?.reason))}; statuses ${JSON.stringify(['goal-1', 'norm-merge-gate', 'env', 'tool-1'].map(id => bsExistingGraph.nodes.get(id)?.status))}; comment ${bsGoalComments.length}`],
  ['bootstrap-existing: after the write the harness followed the graph into git (§7.6): the commit the scenario ran leaves the journal graph-tracked, and the row stayed quiet', bsGraphTrackedExisting && bootstrapExisting.status === 0 && bsQuiet(bootstrapExisting), `graph-tracked ${bsGraphTrackedExisting}; exit ${bootstrapExisting.status}`],
  ['bootstrap-resume: with the journal lock held, record_human_answer puts the decision on the graph (relay, conclusion 照第 1 版清单接管) and hands back with the journal-locked write refusal; nothing of the apply is written — no apply-start, no apply, no close before the second session takes over (§9.2)', bsResumeQuestion?.status === 'done' && bsResumeQuestion?.conclusion === '照第 1 版清单接管' && bsResumeQuestion?.history.at(-1)?.relay !== undefined && typeof bsResumeHandBack === 'object' && !bsResumeBeforeMove.some(record => record.op === 'apply' || record.op === 'takeover-closed'), `question-3 ${bsResumeQuestion?.status}; handback ${JSON.stringify(bsResumeHandBack?.handedBack ?? null).slice(0, 110)}; before move: ${bsResumeBeforeMove.map(record => record.op).join(',')}`],
  ['bootstrap-resume: /wish here in a second root session moves the role and the takeover writes from the graph: apply-start, the six steps, the close approved with the round\'s nodes approved or skipped (§7.4 step 1), the wish of the opening /wish in the anchor comment, and the commit lands graph-tracked (§7.4, §7.6, §9.2)', bsResumeJournal.some(record => record.op === 'apply-start') && bsResumeClosed?.data?.reason === 'approved' && (bsResumeClosed?.data?.counts?.approved ?? 0) >= 7 && bsResumeGoalComment && bsResumeTracked && (await openTakeoverOf(bsResumeWs)) === undefined && bootstrapResume.status === 0 && bsQuiet(bootstrapResume), `apply-start ${bsResumeJournal.some(record => record.op === 'apply-start')}; closed ${JSON.stringify(bsResumeClosed?.data ?? null)}; wish comment ${bsResumeGoalComment}; tracked ${bsResumeTracked}; exit ${bootstrapResume.status}`],
]

// Metrics step 10 (design §12 last step, §13's L3 prechecks): the env row's
// daily suppression count is a metrics `count` event and the workflow row is
// retired. The prechecks walk what the run actually produced: no
// audit/suppressions.jsonl anywhere under the run directory, the GLM
// scenario's project journal holds the count event, and no retired row
// surfaces in the row lists or the report faces.
const ledgersLeft = []
const walkForLedger = (dir) => {
  let entries
  try { entries = readdirSync(dir, { withFileTypes: true }) } catch { return }
  for (const entry of entries) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue
    const path = join(dir, entry.name)
    if (entry.isDirectory()) walkForLedger(path)
    else if (entry.name === 'suppressions.jsonl') ledgersLeft.push(path)
  }
}
walkForLedger(runDir)
const glmFlowCounts = () => {
  const dir = join(glmDir, '.llm', 'metrics')
  return existsSync(dir)
    ? readdirSync(dir).filter(name => /^events-.+\.jsonl$/.test(name)).flatMap(name => jsonl(join(dir, name)))
    : []
}
const glmCountEvents = glmFlowCounts().filter(event => event.k === 'count' && event.body?.what === 'suppression-comments')

const checks = [
  ['sandbox: the runtime booted each profile generated under the run directory (its cordis.yml rewritten by the launcher); the real profiles directory has none of them', isDeepStrictEqual([...rewritten].sort(), [...expectedRewritten].sort()) && leaked.length === 0, `rewritten: ${rewritten.join(', ') || 'none'}; under ${realProfiles}: ${leaked.join(', ') || 'none'}`],
  ['glm-only: with only the GLM channel package the GLM request has the ZCode identity, the aliases and the search controls, and no graph or memory tool', glmOnlyFirst?.system.includes('You are ZCode, an interactive agent') === true && zcodeFace.every(name => glmOnlyTools.has(name)) && searchControls.every(name => glmOnlyTools.has(name)) && ![...glmOnlyTools].some(name => GRAPH_TOOL_NAMES.includes(name) || MEMORY_TOOL_NAMES.includes(name)) && glmOnlyRead?.isError !== true, glmOnlyFirst === undefined ? `no request (exit ${glmOnly.status})` : `${glmOnlyTools.size} tools; ${[...glmOnlyTools].filter(name => name.startsWith('graph_') || name.startsWith('memory_')).join(', ') || 'no graph or memory tool'}`],
  ['glm-only: the glm:memory section follows the memory tools: absent here, present in the GLM scenario on probe-full', glmOnlyFirst !== undefined && !glmOnlyFirst.system.includes(MEMORY_SECTION_LINE) && glmFirst?.system.includes(MEMORY_SECTION_LINE) === true, `glm-only ${glmOnlyFirst?.system.includes(MEMORY_SECTION_LINE) ?? 'no request'}; glm ${glmFirst?.system.includes(MEMORY_SECTION_LINE) ?? 'no request'}`],
  ['glm-only: at the peak clock the first request carries the wrapped peak reminder once', peakNotices(glmOnlyFirst).length === 1 && peakNotices(glmOnlyFirst)[0].text === PEAK_NOTICE, `${peakNotices(glmOnlyFirst).length} notice(s)`],
  ['glm-only: /glm-status lists the GLM rows and the orchestration package as one line not loaded', onlyOneLoaded(glmOnlyHealth, 'glm', 'hourness'), JSON.stringify(glmOnlyHealth[WHOLE] ?? null)],
  ['glm-only: no usage journal is written anywhere (the memory row is not installed); no skipped bundle and no row warning', glmOnlyUsage.length === 0 && glmOnly.status === 0 && quiet('glm-only') && pluginStderrClean('glm-only'), `usage files: ${glmOnlyUsage.join(', ') || 'none'}; exit ${glmOnly.status}; stderr ${stderrOf('glm-only').length} byte(s)`],
  ['glm-only: without the orchestration package the system prompt declares no workspace rules (the guard is that package\'s)', glmOnlyFirst !== undefined && !glmOnlyFirst.system.includes('# Workspace rules'), ''],
  ['hourness-only: with only the orchestration package the face has the graph, memory and native tools, no ZCode alias and no tool search', hournessOnlyFirst !== undefined && [...GRAPH_TOOL_NAMES, ...MEMORY_TOOL_NAMES, 'write', 'pwsh'].every(name => hournessOnlyTools.has(name)) && !['Write', 'Bash', 'LocalToolSearch', 'DeferredToolCall'].some(name => hournessOnlyTools.has(name)), hournessOnlyFirst === undefined ? `no request (exit ${hournessOnly.status})` : `${hournessOnlyTools.size} tools`],
  ['hourness-only: after graph_focus the next request ends with the projection notice (focus)', hournessOnlyProjection?.source === 'glm-graph-projection' && hournessOnlyProjection.projection === 'focus', JSON.stringify({ source: hournessOnlyProjection?.source, projection: hournessOnlyProjection?.projection })],
  ['hourness-only: a native write into the graph is denied by graph-files-only, a shell write by file-tools-only in native names; neither file is written and both denial records are tagged other (the follow-up records the recorder adds carry a kind)', hournessOnlyWrite?.isError === true && hournessOnlyWrite.text.includes('inside the project graph') && !existsSync(hournessOnlyNode) && hournessOnlyPwsh?.isError === true && hournessOnlyPwsh.text.includes(RIGHT_PATH_NATIVE) && !existsSync(hournessOnlyShell) && hournessOnlyViolations.filter(record => record.kind === undefined).map(record => `${record.rule}:${record.tool}:${record.scope}`).join(',') === 'graph-files-only:write:other,file-tools-only:pwsh:other', `records: ${hournessOnlyViolations.map(record => `${record.kind ?? 'denial'}:${record.rule}:${record.tool ?? ''}:${record.scope ?? ''}`).join(', ') || 'none'}; shell file ${existsSync(hournessOnlyShell)}`],
  ['hourness-only: the system prompt carries the one-sentence workspace rules, with no per-rule lines on the native route either', hournessOnlyFirst?.system.includes(GUARD_SECTION) === true && hournessOnlyFirst.system.includes('\n- Modify files and code only with the dedicated write/edit tools.') === false, hournessOnlyFirst === undefined ? 'no request' : `section at ${hournessOnlyFirst.system.indexOf(GUARD_SECTION)}`],
  ['hourness-only: /hourness-status lists the orchestration rows and the GLM package as one line not loaded', hournessOnlyStatus?.kind === 'success' && onlyOneLoaded(hournessOnlyHealth, 'hourness', 'glm'), `${hournessOnlyStatus?.kind ?? 'not run'}; ${JSON.stringify(hournessOnlyHealth[WHOLE] ?? null)}`],
  ['hourness-only: the metrics row still names the pricing service as absent (no GLM package provides it, and the note must not go silent)', hournessOnlyStatus?.kind === 'success' && hournessOnlyHealth.metrics !== undefined && hournessOnlyHealth.metrics.reason.includes('积分口径：未提供'), `${hournessOnlyStatus?.kind ?? 'not run'}; ${JSON.stringify(hournessOnlyHealth.metrics ?? null)}`],
  ['env-notice: the first request carries the wrapped environment notice — the tool line, the checks line of a headless host (no loop board), the scratch line', envNoticeFirst !== undefined && typeof envNoticeFirst.text === 'string' && envNoticeFirst.text.startsWith('<system-reminder>\nProject tools (graph node env). Use these before writing your own.\n- ESLint [tool-1]: npm run lint\n') && envNoticeFirst.text.includes(NO_BOARD_LINE) && envNoticeFirst.text.includes(SCRATCH_LINE) && envNoticeFirst.text.endsWith('\n</system-reminder>'), envNoticeFirst === undefined ? 'no notice in request 1' : envNoticeFirst.text.slice(0, 140).replace(/\n/g, ' | ')],
  ['env-notice: the second request does not repeat the notice (the first one persists in the session)', envNoticeRun.steps.length === 2 && envNoticeRepeat === 1 && envNoticeLast?.source !== 'hourness-env' && envNoticeRun.status === 0 && pluginStderrClean('env-notice'), `hourness-env messages in request 2: ${envNoticeRepeat}; exit ${envNoticeRun.status}; last: ${JSON.stringify({ source: envNoticeLast?.source, text: String(envNoticeLast?.text ?? '').slice(0, 60) })}`],
  ['env-check-command: glmHournessEnv reads the check line without when as it stands on the approved node, and it is not M4\'s own', envCheckCommand?.service === true && isDeepStrictEqual(envCheckCommand.command, { tool: 'tool-1', check: 'lint', title: 'Lint：lint', argv: ['node', 'lint.mjs', '{files}'], format: 'lines', own: false }) && envCheckRun.status === 0 && pluginStderrClean('env-check-command'), `exit ${envCheckRun.status}; ${JSON.stringify(envCheckCommand ?? null)}`],
  ['env-check-command: the env row hands the board the event env.files-edited', envCheckContribute !== undefined && envCheckContribute.source.plugin === 'dsh-hourness' && isDeepStrictEqual(envCheckContribute.events, ['env.files-edited']), JSON.stringify(envCheckContribute ?? null)],
  ['env-check-command: each step after a write emits env.files-edited once, the file relative to the checkout root, keyed files-edited:<session>:<turn>-<step>', envCheckRun.steps.length === 4 && envCheckEmits.length === 2 && isDeepStrictEqual(envCheckEmits.map(event => event.payload?.files), [['a.txt'], ['-c.txt']]) && envCheckEmits.every(event => sameDir(event.payload?.root, envCheckWs) && event.payload?.truncated === false && sameDir(event.cwd, envCheckWs) && typeof event.session === 'string' && new RegExp(`^files-edited:${event.session}:\\d+-\\d+$`).test(event.key)) && new Set(envCheckEmits.map(event => event.key)).size === 2, `${envCheckRun.steps.length} requests; ${JSON.stringify(envCheckEmits.map(event => ({ key: event.key, files: event.payload?.files, root: event.payload?.root })))}`],
  ['env-check-command: no checks reminder is injected (M4 does not run a check line without when)', envCheckRun.steps.length > 0 && envCheckReminders === 0, `hourness-checks messages: ${envCheckReminders}`],
  ['env-checks-timeout: graph_propose of a tool node under env returns the sentence of its timeout for the check line', envTimeoutResult?.ok === true && isDeepStrictEqual(envTimeoutResult.timeouts, [{ check: 'slow', text: '超时 5 秒（估 1 秒，乘 3 不足 5 秒）' }]) && envTimeoutRun.status === 0 && pluginStderrClean('env-checks-timeout'), `exit ${envTimeoutRun.status}; ${JSON.stringify(envTimeoutResult?.timeouts ?? envTimeoutText.slice(0, 200))}`],
  ['env-checks-timeout: the workspace timing journal has one estimate with this session, the llm and the time of the propose the engine wrote', envTimeoutLines.length === 1 && envTimeoutLines[0].kind === 'estimate' && envTimeoutLines[0].check === 'tool-1/slow' && envTimeoutLines[0].estimateS === 1 && envTimeoutLines[0].node === 'tool-1' && envTimeoutLines[0].actor === 'llm' && typeof envTimeoutLines[0].session === 'string' && envTimeoutLines[0].session === envTimeoutRun.steps[0]?.sessionId && envTimeoutProposed?.op === 'propose' && envTimeoutLines[0].historyAt === envTimeoutProposed.at && /^[0-9a-f]{8}$/.test(envTimeoutLines[0].argv), `${JSON.stringify(envTimeoutLines)}; session ${envTimeoutRun.steps[0]?.sessionId}; history ${JSON.stringify(envTimeoutProposed ?? null)}`],
  ['env-checks: the environment notice names the check that runs after edits (the board is on)', envChecksEnvNotice?.text?.includes('\nChecks run after each edit (listed on the loop board): lint on *.txt.\n') === true, String(envChecksEnvNotice?.text ?? 'no notice').slice(0, 240).replace(/\n/g, ' | ')],
  ['env-checks: the second request carries the checks notice — one finding on the changed line, the log whose first line is the argument vector, the fix line', envChecksFound.startsWith('<system-reminder>\nChecks after your edits: lint 1 finding.\na.txt:2:1 lint todo found [changed]\nFull output: ') && envChecksFound.endsWith('\nFix the findings on changed lines before you finish; new warnings fail the merge gate.\n</system-reminder>') && envChecksLogPath !== undefined && existsSync(join(envChecksWs, envChecksLogPath)) && readFileSync(join(envChecksWs, envChecksLogPath), 'utf8').startsWith('$ node lint.mjs a.txt · program ') && envChecksRun.status === 0 && pluginStderrClean('env-checks'), `exit ${envChecksRun.status}; ${envChecksFound.slice(0, 300).replace(/\n/g, ' | ')}`],
  ['env-checks: the fix is one line of zeros in the third request; the step without edits and the clean edits after zeros carry none', envChecksRun.steps.length === 6 && envChecksNotices[0] === undefined && envChecksNotices[2]?.text === '<system-reminder>\nChecks after your edits: lint 0.\n</system-reminder>' && envChecksNotices.slice(3).every(notice => notice === undefined), JSON.stringify(envChecksNotices.map(notice => notice?.text ?? null))],
  ['env-checks: lint.mjs receives each file as one argument, b$(echo x).txt as it is and -c.txt as ./-c.txt, and nothing ran the $(…)', isDeepStrictEqual(envChecksArgs, [['a.txt'], ['a.txt'], ['b$(echo x).txt'], ['./-c.txt']]) && !existsSync(join(envChecksWs, 'x')), JSON.stringify(envChecksArgs)],
  ['env-checks: the env row hands the board env.checks-after-edit with its five own rules and records one run per delivery', envChecksContribute !== undefined && isDeepStrictEqual(envChecksContribute.entries, [{ id: 'env.checks-after-edit', ownRules: checksOwnRules() }]) && isDeepStrictEqual(envChecksRuns.map(run => [run.entry, run.outcome]), [['env.checks-after-edit', 'reported'], ['env.checks-after-edit', 'ran'], ['env.checks-after-edit', 'ran'], ['env.checks-after-edit', 'ran']]), JSON.stringify({ entries: envChecksContribute?.entries ?? null, runs: envChecksRuns })],
  ['env-checks: each step with an edit emits env.files-edited once, the files relative to the checkout root', isDeepStrictEqual(envChecksEmits.map(event => event.payload?.files), [['a.txt'], ['a.txt'], ['b$(echo x).txt'], ['-c.txt']]) && envChecksEmits.every(event => sameDir(event.payload?.root, envChecksWs) && new RegExp(`^files-edited:${event.session}:\\d+-\\d+$`).test(event.key)), JSON.stringify(envChecksEmits.map(event => ({ key: event.key, files: event.payload?.files })))],
  ['env-checks-timeout: the first run is stopped at 5 s; the notice names the floor, the log and the next limit of 15 s', /^<system-reminder>\nslow did not finish: stopped after 5\.\d s \(limit 5 s, the floor: three times its estimate of 1 s is less; log \S+\)\. It runs again after your next edit, with a limit of 15 s\.\n<\/system-reminder>$/.test(envTimeoutStopped) && envTimeoutRun2.status === 0 && pluginStderrClean('env-checks-timeout-run'), `exit ${envTimeoutRun2.status}; ${envTimeoutStopped.slice(0, 300)}`],
  ['env-checks-timeout: the journal holds the estimate, the value from it (that session, the llm), the timeout, the censored run, the harness\'s 15 s and the finished run', isDeepStrictEqual(envTimeoutKinds, ['estimate', 'value', 'timeout', 'run', 'value', 'run']) && envTimeoutFirstValue?.limitMs === 5000 && envTimeoutFirstValue.source?.by === 'estimate' && envTimeoutFirstValue.source.actor === 'llm' && envTimeoutFirstValue.source.session === envTimeoutRun.steps[0]?.sessionId && envTimeoutFirstValue.source.at === envTimeoutProposed?.at && envTimeoutStop?.limitMs === 5000 && envTimeoutStop.elapsedMs >= 5000 && envTimeoutCensored?.ms === 5000 && envTimeoutCensored.censored === true && envTimeoutHarness?.limitMs === 15000 && envTimeoutHarness.previousMs === 5000 && envTimeoutHarness.source?.by === 'harness' && envTimeoutHarness.source.runs.includes(5000) && envTimeoutFinished?.kind === 'run' && envTimeoutFinished.ms >= 6500 && envTimeoutFinished.ms < 15000 && envTimeoutFinished.censored === undefined, JSON.stringify(envTimeoutJournal2)],
  ['env-checks-timeout: the board records the timeout as failed with its limit and time, then the run that finished', envTimeoutRuns.length === 2 && envTimeoutRuns[0]?.outcome === 'failed' && /^slow: timeout 5s\/5\.\ds$/.test(envTimeoutRuns[0]?.reason ?? '') && envTimeoutRuns[1]?.outcome === 'ran', JSON.stringify(envTimeoutRuns)],
  ['env-checks-ceiling: an estimate of 25 s is held at the 60 s ceiling: the value line records the 75 s wanted', envCeilingRun.status === 0 && pluginStderrClean('env-checks-ceiling') && envCeilingJournal[0]?.kind === 'value' && envCeilingJournal[0].limitMs === 60000 && envCeilingJournal[0].capped?.wantedMs === 75000 && envCeilingJournal[0].cap?.by === 'default', `exit ${envCeilingRun.status}; ${JSON.stringify(envCeilingJournal.slice(0, 2))}`],
  ['env-checks-ceiling: the root agent\'s environment notice gets the held-at-its-ceiling line with the full key, and check_limit is in its tool face', envCeilingMainNotices.some(text => text.split('\n').includes(ENV_CEILING_HELD)) && names(envCeilingMain[0]).has('check_limit'), envCeilingMainNotices.map(text => text.slice(0, 400).replace(/\n/g, ' | ')).join(' || ')],
  ['env-checks-ceiling: check_limit raises the ceiling to 120 s and limits.jsonl has the raise with the reason and the session; the next notice has no held line', envCeilingLimitResult?.outcome === 'raised' && envCeilingLimitResult.capS === 120 && envCeilingLimitResult.previousCapS === 60 && envCeilingLimitLines.length === 1 && envCeilingLimitLines[0].action === 'raise' && envCeilingLimitLines[0].check === 'tool-1/full' && envCeilingLimitLines[0].reason === ENV_CEILING_REASON && envCeilingLimitLines[0].session === envCeilingStarted?.parentId && !(envNoticesOf(envCeilingMain.slice(-1)).at(-1) ?? '').includes('held at its ceiling'), `${JSON.stringify(envCeilingLimitResult ?? lastToolResult(envCeilingMain[3])?.text ?? null)}; ${JSON.stringify(envCeilingLimitLines)}`],
  ['env-checks-ceiling: right after check_limit the collector reads env/timeouts at the agent audience: tool-1/full held at 60 s, and under it the raise to 120 s with its reason (status hub batch 9)', envCeilingHub?.error === undefined && envCeilingHub?.agent?.rows.every(row => row.outcome !== 'error') === true && envCeilingTimeouts?.audience === 'agent' && envCeilingTimeouts.text.startsWith('- tool-1/full：超时 60 秒（') && envCeilingTimeouts.text.includes('想要 75 秒，被上限截在 60 秒') && (envCeilingTimeouts.detail ?? []).some(line => line.startsWith('  - 上限已由主 Agent 调高到 120 秒 · ') && line.includes(`：${ENV_CEILING_REASON}；要改回，跟主 Agent 说`)), JSON.stringify(envCeilingHub ?? null).slice(0, 1200)],
  ['operate-report: the morning kind answers the four questions with the hub rows in front (status hub batch 6)', operateReport.status === 0 && pluginStderrClean('operate-report') && operateMorning?.isError !== true && ['# 晨报 ', '## 现在', '## 一、目标', '## 二、规划', '## 三、理由', '## 四、架构', '## 在等你回话的', '## 检查与审查', '## 花了多少', '## 例外'].every(title => operateMorningText.includes(title)) && !operateMorningText.includes('metrics/load') && !operateMorningText.includes('### '), `exit ${operateReport.status}; ${operateMorningText.slice(0, 400).replace(/\n/g, ' | ')}`],
  ['operate-report: the weekly kind relays the burden and ends on the metrics-board line; neither kind carries a person entry or a metrics group (status hub batch 6, d-metrics-ratios-person-only)', operateWeekly?.isError !== true && operateWeeklyText.startsWith('# 周报 ') && operateWeeklyText.includes('## 人的负担') && operateWeeklyText.endsWith('其余的数字在面板的指标板上：比率与对照只给人看，不进对话。') && !operateWeeklyText.includes('### ') && operateNoPerson(operateMorningHub) && operateNoPerson(operateWeeklyHub) && (operateWeeklyHub?.agent?.items.find(item => item.id === 'metrics/load') !== undefined || operateWeeklyText.includes('减负数字读不到')), `morning hub items: ${JSON.stringify(operateMorningHub?.agent?.items.map(item => [item.id, item.audience]) ?? null)}; weekly hub items: ${JSON.stringify(operateWeeklyHub?.agent?.items.map(item => [item.id, item.audience]) ?? null)}; weekly: ${operateWeeklyText.slice(0, 300).replace(/\n/g, ' | ')}`],
  ['operate-report: the morning spend section carries both usage windows (M7 design §13 item 3) - the day\'s slice beside the whole journal - and both equal the collector\'s usage entry: the 整本 window word for word, the 本期 window too while the run\'s journal sits inside the report\'s day', (() => {
    const lines = operateMorningText.split('\n')
    const sliceAt = lines.indexOf('本期（今天）：')
    const wholeAt = lines.indexOf('整本：')
    if (sliceAt < 0 || wholeAt <= sliceAt) return false
    const usage = operateMorningHub?.agent?.items.find(item => item.id === 'glm/usage')
    const after = lines.slice(wholeAt + 1)
    const stop = after.findIndex(line => line.startsWith('## '))
    const whole = (stop === -1 ? after : after.slice(0, stop)).filter(line => line.length > 0)
    if (usage === undefined) return lines[sliceAt + 1] === '- 无模型调用' && whole[0] === '- 无模型调用'
    const entry = [usage.text, ...(usage.detail ?? [])]
    if (JSON.stringify(whole.slice(0, entry.length)) !== JSON.stringify(entry)) return false
    const journal = usageOf('operate-report')
    const dayStart = new Date()
    dayStart.setHours(0, 0, 0, 0)
    const inDay = journal.every(record => typeof record.at === 'string' && !Number.isNaN(Date.parse(record.at)) && Date.parse(record.at) >= dayStart.getTime())
    if (!inDay) return true
    return JSON.stringify(lines.slice(sliceAt + 1, wholeAt)) === JSON.stringify(entry)
  })(), `spend: ${operateMorningText.slice(operateMorningText.indexOf('## 花了多少'), operateMorningText.indexOf('## 例外')).slice(0, 400).replace(/\n/g, ' | ')}; entry: ${JSON.stringify(operateMorningHub?.agent?.items.find(item => item.id === 'glm/usage') ?? null).slice(0, 300)}`],
  ['operate-report: the morning kind says the user-graph goal by flow (user graph design 0.4.1 §5.6): the flow counts lead, the role line names the first gap, the walks of the period carry the timed-out cap and the changed cap, the plan counts the gaps', [
    '- 记账小工具 · 1 条流程：1 没人负责',
    '- 记账的人：记一笔 没人负责（「看到这一笔」）',
    '- 走一遍：本期 2 次，超时 1 次（记一笔：上限 120 秒（预计），实际 150 秒，原因写在日志里）',
    '- 记一笔 的走一遍上限改过：还没定 → 120 秒，依据 j0',
    '- 记账小工具：执行；任务完成 0/1，本期进主干 0 次',
    '- 缺口：没人负责 1 步、不服务任何步骤的活 0 件、指向已不要的步骤的连线 0 条',
  ].every(line => operateMorningText.includes(line)), `morning: ${operateMorningText.slice(operateMorningText.indexOf('## 一、目标'), operateMorningText.indexOf('## 三、')).replace(/\n/g, ' | ').slice(0, 600)}`],
  ['operate-patrol: the patrol kind answers on the real host with the patrol text and its sections (m7-7)', operatePatrol.status === 0 && pluginStderrClean('operate-patrol') && lastToolResult(operatePatrol.steps[1])?.isError !== true && operatePatrolText.startsWith('# 巡检 ') && ['## 主干', '## 已在后台'].every(title => operatePatrolText.includes(title)) && operatePatrolText.includes('- 无') && !operatePatrolText.includes('### '), `exit ${operatePatrol.status}; ${operatePatrolText.slice(0, 400).replace(/\n/g, ' | ')}`],
  ['operate-patrol: with the execute row and the graph off, the findings name the absent trunk check and the unreadable graph (m7-7)', operatePatrolText.includes('执行行不在，这次的主干检查没有跑') && operatePatrolText.includes('项目图读不到'), operatePatrolText.slice(0, 500).replace(/\n/g, ' | ')],
  ['operate-patrol: the run journals itself beside its gitignore in the project (m7-7)', (() => { try { const lines = readFileSync(join(operatePatrolWs, '.llm', 'operate', 'patrol.jsonl'), 'utf8').split('\n').filter(line => line.trim() !== '').map(line => JSON.parse(line)); return lines.length === 1 && lines[0]?.kind === 'run' && lines[0]?.trunk === 'skipped' && readFileSync(join(operatePatrolWs, '.llm', 'operate', '.gitignore'), 'utf8') === '*\n' } catch { return false } })(), ''],
  ['env-checks-ceiling: right after check_limit the env row hands the loop board\'s page one detail line for the check (no timeout in it) and the check with its timeout: 60 s from the estimate of 25 s, held by the cap at 75 s, the raise to 120 s with its reason, a history and no timeouts (panel done condition 8-1)', isDeepStrictEqual(envCeilingPage?.details, ['Full：改了 *.txt 之后跑 · node fast.mjs {files}']) && envCeilingPage.checks.length === 1 && envCeilingCheck?.key === 'tool-1/full' && envCeilingCheck.title === 'Full：full' && envCeilingCheck.timeout?.seconds === 60 && envCeilingCheck.timeout.source?.kind === 'agent-estimate' && envCeilingCheck.timeout.source.estimateS === 25 && isDeepStrictEqual(envCeilingCheck.timeout.held, { by: 'cap', wantedS: 75 }) && envCeilingCheck.timeout.capRaised?.capS === 120 && envCeilingCheck.timeout.capRaised.reason === ENV_CEILING_REASON && Array.isArray(envCeilingCheck.timeout.history) && envCeilingCheck.timeout.history.length >= 1 && isDeepStrictEqual(envCeilingCheck.timeout.timeouts, []) && envCeilingCheck.timeout.timeouts7d === 0, JSON.stringify(envCeilingPage ?? null).slice(0, 1200)],
  ['env-checks-ceiling: a subagent\'s environment notice has the checks line and no held line', envCeilingStarted !== undefined && envCeilingChild.length > 0 && envCeilingChildNotices.length > 0 && envCeilingChildNotices.every(text => text.includes('Checks run after each edit (listed on the loop board): full on *.txt.') && !text.includes('held at its ceiling')), `${envCeilingChild.length} child request(s); ${envCeilingChildNotices.map(text => text.slice(0, 300).replace(/\n/g, ' | ')).join(' || ')}`],
  ['env-notice: the row appended .llm/ to the clone\'s .git/info/exclude and check-ignore verifies it', envIgnored === 0 && envExclude.split('\n').filter(line => line.trim() === '.llm/').length === 1, `check-ignore exit ${envIgnored}; exclude lines: ${envExclude.split('\n').filter(line => line.trim() === '.llm/').length}`],
  titleCheck('client-modules (probe-full)', clientModules.steps[0]?.meta, ['glm', 'hourness']),
  titleCheck('glm-only', glmOnly.steps[1]?.meta, ['glm']),
  titleCheck('hourness-only', hournessOnly.steps[3]?.meta, ['hourness']),
  ['client-modules: mounted on probe-full with glm-ui enabled, the service composes both packages\' client faces, each once, without an error', Array.isArray(clientGraph?.entries) && CLIENT_PACKAGES.every(name => clientGraph.entries.filter(id => id === name).length === 1) && clientModules.status === 0 && !stderrOf('client-modules').includes('client-modules') && quiet('client-modules') && pluginStderrClean('client-modules'), `${JSON.stringify(clientGraph ?? null)}; exit ${clientModules.status}; stderr ${stderrOf('client-modules').length} byte(s)`],
  ['hourness-only: /hourness lists calls and tokens without the pricing service; no skipped bundle and no row warning', hournessOnlyReport?.kind === 'success' && hournessOnlyPanel.startsWith('- 没有计价服务（GLM 通道包的 glm-login 行提供积分口径），只列调用与 token') && /^- deepseek-probe：\d+ 次 · 未命中输入 \d+/m.test(hournessOnlyPanel) && hournessOnly.status === 0 && quiet('hourness-only') && pluginStderrClean('hourness-only'), `${hournessOnlyReport?.kind ?? 'not run'}; exit ${hournessOnly.status}; ${JSON.stringify(hournessOnlyPanel.split('\n').slice(0, 3))}`],
  [`net: the recorder was live in the host process of every scenario (${scenarioNames.length}): each net log holds the recorder's own request to ${CANARY.origin}${CANARY.path}`, scenarioNames.length > 0 && scenariosWithoutCanary.length === 0, scenariosWithoutCanary.length === 0 ? `${recordedRequests} request(s) recorded in all` : `no canary in: ${scenariosWithoutCanary.join(', ')}`],
  ['net: no scenario sent a request to /api/monitor (the glm-login home of the probe holds no credential, so the quota reader sends nothing)', scenariosWithoutCanary.length === 0 && monitorRequests.length === 0, monitorRequests.join(', ') || `none among ${recordedRequests} recorded request(s)`],
  ['glm-only: /glm-status has the peak line and the line saying not logged in between the credential line and the health table', glmOnlyCredential.startsWith('glm-zcode：未登录（套餐 coding-plan）') && PEAK_LINE.test(glmOnlyQuota.split('\n')[0] ?? '') && glmOnlyQuota.split('\n').slice(1).join('\n') === NOT_LOGGED_IN_LINE && glmOnlyTable.startsWith('## 行健康'), JSON.stringify(glmOnlyQuota)],
  ['hourness-only: /hourness lists tokens and has no peak line, no quota section, no GLM loop-board entry and no warning', hournessOnlyReport?.kind === 'success' && hournessOnlyPanel.startsWith('- 没有计价服务') && /^- deepseek-probe：\d+ 次 · 未命中输入 \d+/m.test(hournessOnlyPanel) && !PEAK_LINE_ANYWHERE.test(hournessOnlyText) && !hournessOnlyText.includes('## 额度\n') && QUOTA_TEXT_MARKERS.every(marker => !hournessOnlyText.includes(marker)) && LOOP_ENTRY_IDS.every(id => !hournessOnlyText.includes(id)) && !hournessOnlyText.includes('[GLM]') && quiet('hourness-only'), `${hournessOnlyReport?.kind ?? 'not run'}; headings ${hournessOnlyText.split('\n').filter(line => line.startsWith('## ')).join(' | ')}`],
  ['both packages: /hourness ends in the quota section and it says not logged in', glmHourness?.kind === 'success' && isDeepStrictEqual(glmQuotaSection, [NOT_LOGGED_IN_LINE]), JSON.stringify(glmQuotaSection)],
  [`quota: none of the ${quotaTextBodies.length} model requests of the ${scenarioNames.length} scenarios (system prompt, tools, messages) contains the quota section text`, quotaTextBodies.length > 0 && quotaTextHits.length === 0, quotaTextHits.length === 0 ? `markers ${QUOTA_TEXT_MARKERS.join(' ')}` : `in: ${[...new Set(quotaTextHits)].join(', ')}`],
  ['glm boot: the runtime reached the probe provider', glmFirst !== undefined && glm.status === 0 && pluginStderrClean('glm'), `exit ${glm.status}, ${glm.steps.length} step(s)`],
  ['graph live: the session view has the model, the steps of the open turn and the finished Read, nothing running, no focus', panelLive?.model === 'glm-5.3' && panelLive.steps >= 2 && typeof panelLive.turnSince === 'number' && panelLive.tool === null && panelLive.focus === null && liveCalls(panelLive).includes('Read:ok'), JSON.stringify(panelLive)],
  ['graph live: the dispatch parent\'s subagentCatalog names the child; the child view has its own model, the scope-denied Write as an error, and token usage', parentCatalog?.some(entry => entry.id === started?.childId) === true && childLive?.model === 'glm-5.3-flash' && liveCalls(childLive).includes('Write:error') && liveCalls(childLive).includes('Write:ok') && childRead?.tokenUsage !== null, `catalog ${JSON.stringify(parentCatalog)}; child ${childLive?.model ?? 'none'} ${liveCalls(childLive).join(', ')}; tokens ${tokens(childRead?.tokenUsage)} ${JSON.stringify(childRead?.tokenUsage ?? null)}`],
  ['graph row: the copy has a doing leaf task and an approved one; the workspace is a git repository', doingTask !== undefined && focusTask !== undefined && graphGitReady, `doing ${doingTask?.id ?? 'none'}, focus ${focusTask?.id ?? 'none'}, git ${graphGitReady}`],
  ['graph row: activates without warnings; the graph tools are deferred behind tool search since the ablation arm A3 carried (DESIGN.md 5.2a): none in the GLM face, the first request announces them', graphSteps.length > 0 && graphRun.status === 0 && pluginStderrClean('glm-graph') && graphFace(graphSteps[0]).length === 0 && GRAPH_TOOL_NAMES.every(name => announcements(graphSteps[0]).map(message => message.text).join('\n').includes(name)), `${graphFace(graphSteps[0]).length} graph tool(s) in the face; ${announcements(graphSteps[0]).length} announcement(s); exit ${graphRun.status}; stderr mentions the row: ${graphStderr.includes('dsh-glm-hourness/graph:')}`],
  ['graph row: on a non-GLM route the graph tools are in the face and graph_open answers', GRAPH_TOOL_NAMES.every(name => names(plainGraph.steps[0]).has(name)) && plainGraphOpen?.isError !== true && plainGraphOpen?.text.includes('"items"') === true && plainGraph.status === 0 && pluginStderrClean('non-glm-graph'), `exit ${plainGraph.status}; ${plainGraphOpen?.text.slice(0, 80) ?? 'no result'}`],
  ['graph row: graph_show returns the projection; graph_status done without evidence gets evidence_required', graphResult(1)?.isError !== true && graphResult(1)?.text.includes('"projection"') === true && graphResult(2)?.isError === true && graphResult(2)?.text.includes('evidence_required') === true, `${graphResult(1)?.text.slice(0, 60) ?? 'none'} | ${graphResult(2)?.text.slice(0, 120) ?? 'none'}`],
  ['graph row: the graph_propose schema carries the writing rules and the plain words on title (plain-ui 1.3 §5.3); the schema is route-independent, read from the non-GLM face since A3 took the schemas off the GLM one (DESIGN.md 5.2a)', graphProposeTitle.includes('title and why are read by the human') && graphProposeTitle.includes('验收 or acceptance -> 怎样算做完'), graphProposeTitle.slice(0, 160) || 'no description'],
  ['graph row: a proposal titled with M3 is refused in the second phase with the writing rule on node.title; the copy gains only the clean proposal that follows it', graphResult(11)?.isError === true && String(graphResult(11)?.text ?? '').includes('node.title breaks the writing rule code') && isDeepStrictEqual([...copyAfter.nodes.values()].filter(node => node.type === 'task' && node.parent === (focusTask?.id ?? '')).map(node => node.title), ['探针补的一条小步']), `${graphResult(11)?.text.slice(0, 200) ?? 'none'}; tasks under the focus: ${JSON.stringify([...copyAfter.nodes.values()].filter(node => node.type === 'task' && node.parent === (focusTask?.id ?? '')).map(node => node.title))}`],
  ['graph row: graph_comment leaves an llm history entry in the copy; the repository graph is unchanged', graphResult(3)?.isError !== true && copyAfter.nodes.get(doingTask?.id ?? '')?.history.at(-1)?.actor === 'llm' && copyAfter.nodes.get(doingTask?.id ?? '')?.history.at(-1)?.text === 'probe comment' && repoGraphBefore === repoGraphAfter, `repo graph ${repoGraphBefore} -> ${repoGraphAfter}`],
  ['graph row: after graph_focus the next request ends with the projection notice (focus); unchanged steps add none; a title edit adds one (changed)', graphNotices(graphSteps[4]).length === 1 && graphSteps[4]?.messages.at(-1)?.source === 'glm-graph-projection' && graphNotices(graphSteps[4])[0]?.projection === 'focus' && graphNotices(graphSteps[5]).length === 1 && graphNotices(graphSteps[6]).length === 1 && graphNotices(graphSteps[7]).length === 2 && graphSteps[7]?.messages.at(-1)?.projection === 'changed' && graphSteps[7]?.messages.at(-1)?.text.includes('probe title') === true, `notices per request: ${graphSteps.map(step => graphNotices(step).map(notice => notice.projection).join('+') || '0').join(', ')}`],
  ['graph row: after a compaction checkpoint the first request carries the projection again (compaction)', reanchored.some(reasons => reasons.includes('compaction')) && compactGraph.status === 0 && pluginStderrClean('glm-graph-compact'), `${compactGraph.compactions.length} compaction(s); after checkpoints: ${JSON.stringify(reanchored)}; exit ${compactGraph.status}`],
  ['graph row: the re-anchoring after the compaction lists graph-files-only with the session\'s denial count from the journal, and the non-goals of the focus\'s goal', (() => {
    const denied = compactViolations.filter(record => record.kind === undefined && record.rule === 'graph-files-only')
    const text = firstReanchor?.text ?? ''
    const nonGoals = focusGoal?.nonGoals ?? []
    return denied.length === 1 && text.includes(DENIED_HEAD) && text.includes(`\n- graph-files-only: ${denied.length}\n`) && (nonGoals.length === 0 || (text.includes(`Non-goals of goal ${focusGoal.id},`) && nonGoals.every(line => text.includes(`\n- ${line}\n`))))
  })(), `journal denials ${compactViolations.filter(record => record.kind === undefined).map(record => record.rule).join(',') || 'none'}; goal ${focusGoal?.id ?? 'none'} with ${focusGoal?.nonGoals?.length ?? 0} non-goal(s); notice tail: ${JSON.stringify((firstReanchor?.text ?? 'no compaction notice').slice(-400))}`],
  ['graph row: a projection that is not a re-anchoring carries no denied rules, also one added after the session\'s graph-files-only denials (the last request\'s changed notice)', (() => {
    const all = graphNotices(graphSteps.at(-1))
    const added = all.length - graphNotices(graphSteps[8]).length
    return all.length > 0 && added > 0 && all.every(notice => notice.projection !== 'compaction' && !notice.text.includes(DENIED_HEAD))
  })(), `notices in the last request: ${graphNotices(graphSteps.at(-1)).map(notice => `${notice.projection}${notice.text.includes(DENIED_HEAD) ? '(denied rules)' : ''}`).join(', ') || 'none'}; after the first denial: ${graphNotices(graphSteps.at(-1)).length - graphNotices(graphSteps[8]).length}`],
  ['graph row: the re-anchoring after the compaction lists the approved norm nodes under the focus\'s goal, one per line (id: title); no other projection lists them', (() => {
    const text = firstReanchor?.text ?? ''
    const listed = focusNorms.length === 0
      ? !text.includes(NORMS_HEAD)
      : text.includes(`\n${NORMS_HEAD} ${focusGoal.id},`) && focusNorms.every(norm => text.includes(`\n- ${norm.id}: ${norm.title}\n`))
    const others = [...graphSteps, ...compactGraph.steps].flatMap(step => graphNotices(step)).filter(notice => notice.projection !== 'compaction')
    return firstReanchor !== undefined && listed && others.length > 0 && others.every(notice => !notice.text.includes(NORMS_HEAD))
  })(), `goal ${focusGoal?.id ?? 'none'} with ${focusNorms.length} norm(s): ${focusNorms.map(norm => norm.id).join(', ') || 'none'}; other projections with norms: ${[...graphSteps, ...compactGraph.steps].flatMap(step => graphNotices(step)).filter(notice => notice.projection !== 'compaction' && notice.text.includes(NORMS_HEAD)).length}`],
  ['host instructions: the first request carries the workspace baseline (agent-instructions) with the user-level $DSH_HOME/AGENTS.md and the project AGENTS.md', bothMarks(instructionsAfterCheckpoint(instructionsMain[0])) && compactInstructions.status === 0 && pluginStderrClean('glm-compact-instructions'), `exit ${compactInstructions.status}; first request sources: ${(instructionsMain[0]?.messages ?? []).map(message => message.source).join(',')}`],
  ['host instructions: after every compaction checkpoint the next request carries the baseline again with both files', instructionsCheckpointed.length > 0 && instructionsCheckpointed.every(step => bothMarks(instructionsAfterCheckpoint(step))), `${compactInstructions.compactions.length} compaction(s); baseline messages after the checkpoint per request: ${instructionsCheckpointed.map(step => `${instructionsAfterCheckpoint(step).length}${bothMarks(instructionsAfterCheckpoint(step)) ? '' : '(marks missing)'}`).join(', ') || 'no checkpointed request'}`],
  ['host instructions: the dispatched subagent\'s first request carries the baseline with both files', instructionsChildId !== undefined && bothMarks(instructionsAfterCheckpoint(instructionsChild[0])), `child ${instructionsChildId ?? 'not started'}; ${instructionsChild.length} child request(s); first request sources: ${(instructionsChild[0]?.messages ?? []).map(message => message.source).join(',')}`],
  ['subdirectory instructions: no notice before the alias Read; the next request carries exactly one, with the package and the deeper file, shallow before deep', subdirMessages(subdirGlm.steps[0], SUBDIR_KIND).length === 0 && subdirMessages(subdirGlm.steps[1], SUBDIR_KIND).length === 1 && subdirInOrder(subdirMessages(subdirGlm.steps[1], SUBDIR_KIND)[0]) && subdirGlm.status === 0 && pluginStderrClean('glm-subdir-instructions'), `exit ${subdirGlm.status}; ${subdirGlm.steps.length} request(s); notices per request: ${subdirGlm.steps.map(step => subdirMessages(step, SUBDIR_KIND).length).join(', ')}`],
  ['subdirectory instructions: the third request still carries that one notice and no second; the host messages do not carry those files on the GLM route', subdirGlm.steps.length === 3 && subdirMessages(subdirGlm.steps[2], SUBDIR_KIND).length === 1 && subdirGlm.steps[2].messages.filter(message => message.source === 'agent-instructions').every(message => !message.text.includes(SUBDIR_PKG_MARK)), `notices per request: ${subdirGlm.steps.map(step => subdirMessages(step, SUBDIR_KIND).length).join(', ')}`],
  ['subdirectory instructions: the tool face is the ZCode face before and after the notice (Read, no native read), the same in every request', subdirFaces.length === 3 && new Set(subdirFaces).size === 1 && [...names(subdirGlm.steps[0])].includes('Read') && !names(subdirGlm.steps[0]).has('read') && !names(subdirGlm.steps[0]).has('pwsh'), subdirFaces.join(' | ')],
  ['subdirectory instructions: on a non-GLM route the host itself delivers the same two files after the native read, and this row sends no notice', subdirNative.steps.length === 3 && subdirMessages(subdirNative.steps[1], 'agent-instructions').some(subdirInOrder) && subdirNative.steps.every(step => subdirMessages(step, SUBDIR_KIND).length === 0) && subdirNative.status === 0 && pluginStderrClean('non-glm-subdir-instructions'), `exit ${subdirNative.status}; host messages per request: ${subdirNative.steps.map(step => subdirMessages(step, 'agent-instructions').length).join(', ')}; row notices: ${subdirNative.steps.map(step => subdirMessages(step, SUBDIR_KIND).length).join(', ')}`],
  ['subdirectory instructions: with the shipped default (no key) the GLM request stays today\'s — no notice on any request over the same script', subdirOff.steps.length === 3 && subdirOff.status === 0 && pluginStderrClean('glm-subdir-instructions-off') && subdirOff.steps.every(step => subdirMessages(step, SUBDIR_KIND).length === 0), `exit ${subdirOff.status}; notices per request: ${subdirOff.steps.map(step => subdirMessages(step, SUBDIR_KIND).length).join(', ')}`],
  ['graph row: a goal round carries the projection (goal-round)', graphNotices(graphRoundTwo).some(notice => notice.projection === 'goal-round') && graphGoal.status === 0 && pluginStderrClean('glm-graph-goal'), graphRoundTwo === undefined ? `no round 2 request (${graphGoalSteps.length} goal-agent request(s), exit ${graphGoal.status})` : `${graphNotices(graphRoundTwo).map(notice => notice.projection).join(', ')}; exit ${graphGoal.status}`],
  ['graph row: Write and Bash into the copy\'s node files are denied by graph-files-only and journaled; a write elsewhere runs (the recorder\'s follow-up records carry a kind)', [8, 9].every(index => graphResult(index)?.isError === true && graphResult(index)?.text.includes('inside the project graph') === true) && graphResult(10)?.isError !== true && !existsSync(graphNodeFile) && existsSync(graphNotes) && graphViolations.filter(record => record.rule === 'graph-files-only' && record.kind === undefined).map(record => record.tool).join(',') === 'Write,Bash', `records: ${graphViolations.map(record => `${record.kind ?? 'denial'}${record.rule.startsWith('graph-files-only') ? '' : `(${record.rule})`}${record.mode === 'shadow' ? '(shadow)' : ''}:${record.tool ?? ''}`).join(', ')}`],
  ['graph row: the workspace-change fallback runs and counts the graph tool writes as known (no late record names a node file)', healthOf(graphRun).guard?.reason.includes('事后纠正启用：工作区变更记录') === true && graphViolations.filter(record => record.mode === 'late').every(record => record.paths.every(path => !path.startsWith('docs/graph/'))), JSON.stringify(graphViolations.filter(record => record.mode === 'late').map(record => record.paths))],
  ['graph row: the GLM rule section stays the one sentence (graph-files-only enforces through its gate, it declares no line); /glm-status reports the graph row with the focus and the panel row in effect', graphSteps[0]?.system.includes(GUARD_SECTION) === true && graphSteps[0].system.includes('Change the project graph only with the graph tools') === false && healthOf(graphRun).graph?.status === ACTED && healthOf(graphRun).graph.reason.includes(`焦点 ${focusTask?.id}`) && healthOf(graphRun)['graph-panel']?.status === ACTED, `${healthLine(healthOf(graphRun), 'graph')} (${healthOf(graphRun).graph?.reason ?? ''}); ${healthLine(healthOf(graphRun), 'graph-panel')}`],
  ['graph run: /graph-run start mid-turn answers that the busy agent takes it next; the approved task moves to in progress as the human, the click as the reason', controlCommands[0]?.kind === 'success' && controlCommands[0].text === '已让主 Agent 从「探针任务」开始做（它正忙，这一轮做完就接着做）' && controlStarted && controlNode?.status === 'doing', `${JSON.stringify(controlCommands[0] ?? null)}; status ${controlNode?.status}; human entries ${JSON.stringify(controlHistory)}`],
  ['graph run: the start message opens the next turn as a glm-graph-run notice asking for graph_focus on the node', controlSteps[0]?.messages.every(message => message.source !== 'glm-graph-run') === true && controlStart?.text.includes('graph_focus {"id":"task-1"}') === true, controlStart === undefined ? `no notice in request 2 (${controlSteps.length} request(s), exit ${graphControl.status})` : controlStart.text.slice(0, 120).replace(/\n/g, ' ')],
  ['graph run: after graph_focus the live view stands the main agent on the node, mid-turn', controlSteps[2]?.live?.graphLive?.focus === 'task-1' && typeof controlSteps[2].live.graphLive.turnSince === 'number', JSON.stringify(controlSteps[2]?.live?.graphLive ?? null)],
  ['graph run: /graph-run stop on the running agent cancels its turn: the outcome line, the history entry, and no request after it (the scripted Bash never ran)', controlCommands[1]?.kind === 'success' && controlCommands[1].text === '已暂停「探针任务」：停下了主 Agent' && controlHistory.includes(`${runNote('stop')}：停下了主 Agent`) && controlSteps.length === 3, `${JSON.stringify(controlCommands[1] ?? null)}; ${controlSteps.length} request(s), exit ${graphControl.status}`],
  ['graph run: /glm-status reports graph-panel in effect, able to stop subagents; no warning from the row', healthOf(graphControl)['graph-panel']?.status === ACTED && healthOf(graphControl)['graph-panel'].reason.includes('能停子 agent') && (graphControl.status === 0 || graphControl.status === 1) && !/^dsh:\s+\S+:/m.test(controlStderr) && pluginStderrClean('glm-graph-run') && !controlStderr.includes('graph-panel'), `${healthLine(healthOf(graphControl), 'graph-panel')} (${healthOf(graphControl)['graph-panel']?.reason ?? ''}); exit ${graphControl.status}; stderr mentions graph-panel: ${controlStderr.includes('graph-panel')}`],
  ['graph panel: the row adds nothing to the model face and activates without warnings', graphPanel.steps.length > 0 && graphPanel.steps.every(step => step.tools.every(tool => !tool.name.startsWith('graph_'))) && graphPanel.status === 0 && pluginStderrClean('glm-graph-panel') && !panelStderr.includes('graph-panel'), `exit ${graphPanel.status}, ${graphPanel.steps.length} step(s); stderr mentions graph-panel: ${panelStderr.includes('graph-panel')}`],
  ['glm prompt: ZCode CLI prefix in the system prompt', glmFirst?.system.includes('You are ZCode, an interactive agent') === true, glmFirst === undefined ? 'no request' : glmFirst.system.slice(0, 80).replace(/\n/g, ' ')],
  ['glm prompt: DSH identity replaced', glmFirst !== undefined && !glmFirst.system.includes('powered by DeepSeek Harness'), ''],
  ['glm tools: ZCode-facing aliases present', zcodeFace.every(name => glmTools.has(name)), zcodeFace.filter(name => !glmTools.has(name)).join(', ') || 'all present'],
  ['glm tools: covered natives hidden', nativeFace.every(name => !glmTools.has(name)), nativeFace.filter(name => glmTools.has(name)).join(', ') || 'none visible'],
  ['glm tools: search controls present, deferred tools out of the face', searchControls.every(name => glmTools.has(name)) && !glmTools.has('TodoWrite') && !glmTools.has('web_fetch'), [...glmTools].filter(name => ['TodoWrite', 'web_fetch'].includes(name)).join(', ') || `${glmTools.size} tools`],
  ['glm announcement: deferred names announced in the first request', firstAnnouncement?.text.includes('available via LocalToolSearch') === true && firstAnnouncement.text.includes('\nTodoWrite\n'), firstAnnouncement === undefined ? 'no notice' : firstAnnouncement.text.slice(0, 80).replace(/\n/g, ' ')],
  ['glm announcement: not repeated on later steps', announcements(glm.steps.at(-1)).length === 1, `${announcements(glm.steps.at(-1)).length} notice(s) in the last request`],
  ['glm search: LocalToolSearch returned the definition and the loaded reminder', searchResult !== undefined && searchResult.isError !== true && searchResult.text.includes('<functions>\n<function>{"description":') && searchResult.text.includes('Loaded: TodoWrite. Call it now with DeferredToolCall'), searchResult === undefined ? 'no tool result' : searchResult.text.slice(0, 80).replace(/\n/g, ' ')],
  ['glm deferred call: DeferredToolCall ran TodoWrite', deferredResult !== undefined && deferredResult.isError !== true && deferredResult.text.length > 0, deferredResult === undefined ? 'no tool result' : deferredResult.text.slice(0, 80).replace(/\n/g, ' ')],
  ['glm tools: Read, Write and Edit carry the ZCode 3.16.3 descriptions and schemas', glmTool('Read')?.description.startsWith('Reads a file from the local filesystem.\n\n- `file_path` must be an absolute path.') === true && !glmTool('Read').description.includes('Reads videos') && glmTool('Write')?.description.startsWith('Writes a file to the local filesystem, overwriting if one exists.') === true && glmTool('Edit')?.description.startsWith('Performs exact string replacement in a file.') === true && ['Read', 'Write', 'Edit'].every(name => glmTool(name)?.parameters.$schema === zcodeSchema), ['Read', 'Write', 'Edit'].map(name => `${name}: ${(glmTool(name)?.description ?? 'missing').slice(0, 30)}`).join('; ')],
  ['glm tools: Write and Edit declare the native sandbox escalation fields exactly when the natives do', ['write', 'edit'].every((nativeName) => {
    const nativeHas = plainToolOf(plainFirst, nativeName)?.parameters.properties?.sandbox_permissions !== undefined
    const aliasHas = glmTool(nativeName === 'write' ? 'Write' : 'Edit')?.parameters.properties?.sandbox_permissions !== undefined
    return plainFirst !== undefined && nativeHas === aliasHas
  }), `native write escalation: ${plainToolOf(plainFirst, 'write')?.parameters.properties?.sandbox_permissions !== undefined}`],
  ['glm execution: Read alias returned the file in cat -n form', readResult !== undefined && readResult.isError !== true && readResult.text.startsWith('1\t{\n') && readResult.text.includes('\t  "name": "dsh-glm-hourness",'), readResult === undefined ? 'no tool result' : readResult.text.slice(0, 80).replace(/\n/g, ' ')],
  ['glm execution: Write alias created the file with the ZCode result text', writeResult !== undefined && writeResult.isError !== true && writeResult.text.startsWith('File created successfully at: ') && writeResult.text.endsWith('no need to Read it back)'), writeResult === undefined ? 'no tool result' : writeResult.text.slice(0, 80).replace(/\n/g, ' ')],
  ['glm execution: Edit alias replaced all occurrences (replace_all "true")', editResult !== undefined && editResult.isError !== true && editResult.text.includes('has been updated. All occurrences were successfully replaced.'), editResult === undefined ? 'no tool result' : editResult.text.slice(0, 100).replace(/\n/g, ' ')],
  ['glm execution: Read alias shows the edited file (offset 0 reads from line 1)', rereadResult !== undefined && rereadResult.isError !== true && rereadResult.text === '1\tgamma beta gamma', rereadResult === undefined ? 'no tool result' : rereadResult.text.slice(0, 80).replace(/\n/g, ' ')],
  // rc.1 drift (docs/FACTS.md §3): the read-first gate rode on dsh-fs-observation-policy,
  // which rc.1's composition dropped — dsh-tool-fs's destination intent defaults to
  // empty, so the write lands. The check pins that, not the rc.3 refusal.
  ['glm execution: Write over an existing file that was never read lands on rc.1 (the runtime no longer enforces the read-first promise of the description) and the file holds the new text', overwriteResult?.isError !== true && existsSync(unread) && readFileSync(unread, 'utf8') === 'clobbered\n', overwriteResult === undefined ? 'no tool result' : overwriteResult.text.slice(0, 100).replace(/\n/g, ' ')],
  ['glm tools: Glob, Grep, Bash and TodoWrite carry the 3.16.3 texts with the documented localizations', glmTool('Glob')?.description.startsWith('Fast file pattern matching. Supports glob patterns like') === true
    && glmTool('Grep')?.description.startsWith('Content search built on ripgrep.') === true && !glmTool('Grep').description.includes('multiline')
    && properties(glmTool('Grep')).includes('-i') && properties(glmTool('Grep')).includes('type') && !properties(glmTool('Grep')).some(key => ['-A', '-B', '-C', 'context', '-o', 'multiline'].includes(key))
    && glmTool('Bash')?.description.startsWith('Executes a PowerShell command and returns its output.') === true && properties(glmTool('Bash')).includes('timeout') && !properties(glmTool('Bash')).includes('dangerouslyDisableSandbox')
    && ['Glob', 'Grep', 'Bash'].every(name => glmTool(name)?.parameters.$schema === zcodeSchema)
    && searchResult?.text.includes('Create and update a task list for the current session.') === true, ['Glob', 'Grep', 'Bash'].map(name => `${name}: ${(glmTool(name)?.description ?? 'missing').slice(0, 30)}`).join('; ')],
  ['glm tools: Bash declares run_in_background and the escalation fields exactly when pwsh does', ['run_in_background', 'sandbox_permissions', 'justification'].every(field => plainFirst !== undefined && properties(plainToolOf(plainFirst, 'pwsh')).includes(field) === properties(glmTool('Bash')).includes(field)), `Bash: ${properties(glmTool('Bash')).join(', ')}`],
  // The order follows the mtimes as they now are: the write above lands on rc.1,
  // so unread.txt is the newest file and the shim's newest-first render lists it
  // first. The pinned order is the honest rc.1 shape, not a sort change.
  ['glm execution: Glob lists both scratch files newest first with ZCode display paths (unread.txt is the newest now that the write over it lands)', globResult !== undefined && globResult.isError !== true && globResult.text === 'unread.txt\nscratch.txt', globResult === undefined ? 'no tool result' : globResult.text.slice(0, 160).replace(/\n/g, ' | ')],
  ['glm execution: Grep -i in content mode returns the package name line', grepResult !== undefined && grepResult.isError !== true && grepResult.text === 'package.json:2:  "name": "dsh-glm-hourness",', grepResult === undefined ? 'no tool result' : grepResult.text.slice(0, 100).replace(/\n/g, ' | ')],
  ['glm execution: Bash ran the command through pwsh without a description', bashResult !== undefined && bashResult.isError !== true && bashResult.text.includes('probe-bash'), bashResult === undefined ? 'no tool result' : bashResult.text.slice(0, 100).replace(/\n/g, ' | ')],
  ['glm image: Read keeps the ZCode image line on both models (ZCode does not condition it on image input)', glmTool('Read')?.description.includes(READ_IMAGE_LINE) === true && (flash.steps[0]?.tools ?? []).find(tool => tool.name === 'Read')?.description.includes(READ_IMAGE_LINE) === true, `flash steps: ${flash.steps.length}`],
  ['glm image: on text-only GLM-5.3 read_image refuses the PNG and no image reaches the request', imageRefusal?.isError === true && imageRefusal.text.includes('does not declare image input') && imageFree(glm.steps), imageRefusal === undefined ? 'no tool result' : imageRefusal.text.slice(0, 120).replace(/\n/g, ' ')],
  ['glm-flash image: Read returns the read_image envelope with one image block', flashRead !== undefined && flashRead.isError !== true && flashRead.images === 1 && flashRead.text.includes('<type>image</type>') && flash.status === 0 && pluginStderrClean('glm-flash'), flashRead === undefined ? `no tool result (exit ${flash.status})` : `${flashRead.images ?? 0} image(s): ${flashRead.text.slice(0, 80).replace(/\n/g, ' ')}; exit ${flash.status}`],
  ['glm-flash wire: the glm-zcode encoder sends the PNG inside tool_result as a base64 image block', flashWire?.images?.length === 1 && flashWire.images[0].where === 'tool_result' && flashWire.images[0].mediaType === 'image/png' && flashWire.images[0].png === true && flashWire.images[0].base64Length > 0, JSON.stringify(flashWire ?? null)],
  ['glm todo: a scripted turn carries two parallel tool calls', todoParallel?.length === 2, `steps: ${todo.steps.length}, calls in the first Read turn: ${todoParallel?.join(', ') ?? 'none'}`],
  ['glm todo: the reminder fires once, before the twelfth request (10 assistant turns after TodoWrite)', todo.steps.length === 12 && todoReminderSteps.length === 1 && todoReminderSteps[0] === 12 && todo.status === 0 && pluginStderrClean('glm-todo'), `reminder in request(s): ${todoReminderSteps.join(', ') || 'none'} of ${todo.steps.length}; exit ${todo.status}`],
  ['glm todo: the reminder is the wrapped ZCode text with the todo echo, after the last tool results', todoNotice !== undefined && todoNotice.text.startsWith("<system-reminder>\nThe TodoWrite tool hasn't been used recently.") && todoNotice.text.endsWith('[1. [in_progress] probe todo]\n</system-reminder>') && todoNoticeIndex > todoLastResult, todoNotice === undefined ? 'no notice' : `${todoNotice.text.slice(-60).replace(/\n/g, ' ')} (at ${todoNoticeIndex}, last tool result at ${todoLastResult})`],
  ['glm peak: with the probe clock at Wednesday 15:00 UTC+8 the first GLM request carries the wrapped peak reminder once, worded by the factory level with the cap of one GLM subagent', peakWindowAt(peak.steps[0]?.clock) === '2026-10-28' && peakFirst.length === 1 && peakFirst[0].text === REDUCE_NOTICE, peak.steps[0] === undefined || !Number.isFinite(peak.steps[0].clock) ? `no request (exit ${peak.status})` : `clock ${new Date(peak.steps[0].clock).toISOString()}, ${peakFirst.length} notice(s): ${(peakFirst[0]?.text ?? '').slice(0, 60).replace(/\n/g, ' ')}`],
  ['glm peak: the reminder persists in the session and is not repeated on later steps', peak.steps.length === 3 && peakNotices(peak.steps.at(-1)).length === 1 && peakCountsMatch(peak) && peak.status === 0 && pluginStderrClean('glm-peak'), `notices per request: ${peak.steps.map(step => peakNotices(step).length).join(', ')}; exit ${peak.status}`],
  ['glm peak (real clock): the GLM scenario carries a reminder exactly for the peak windows its requests fell in', peakCountsMatch(glm), `windows: ${[...new Set(glm.steps.map(step => peakWindowAt(step.clock) ?? 'off-peak'))].join(', ')}; notices per request: ${glm.steps.map(step => peakNotices(step).length).join(', ')}`],
  ['non-glm peak: a non-GLM session in peak hours gets no peak reminder', plainFirst !== undefined && peakWindowAt(plainFirst.clock) === '2026-10-28' && peakNotices(plainFirst).length === 0, plainFirst === undefined || !Number.isFinite(plainFirst.clock) ? 'no request' : `clock ${new Date(plainFirst.clock).toISOString()}, ${peakNotices(plainFirst).length} notice(s)`],
  ['glm compact: the summarization request ends with the ZCode compact prompt', compactInstruction?.role === 'user' && compactInstruction.text.startsWith('CRITICAL: Respond with TEXT ONLY.') && compacted.status === 0 && pluginStderrClean('glm-compact'), compactRequest === undefined ? `no compaction request (exit ${compacted.status})` : `${compactInstruction?.text.slice(0, 60).replace(/\n/g, ' ')}; exit ${compacted.status}`],
  ['glm compact: the checkpoint carries the formatted summary', checkpoint !== undefined && checkpoint.text.includes('Summary:\nprobe summary') && !checkpoint.text.includes('<analysis>'), checkpoint === undefined ? 'no checkpoint in the next request' : checkpoint.text.slice(0, 80).replace(/\n/g, ' ')],
  ['glm compact transcript: with the transcript row enabled the checkpoint\'s summary ends with the ZCode 3.17.1 transcript sentence, right before the closing frame', transcriptPath !== undefined && transcriptCheckpoint.text.includes(`Summary:\nprobe summary${transcriptNote(transcriptPath)}\n</compacted-summary>`) && compactTranscript.status === 0 && pluginStderrClean('glm-compact-transcript'), transcriptCheckpoint === undefined ? `no checkpoint (exit ${compactTranscript.status}, ${compactTranscript.compactions.length} compaction(s))` : `${transcriptCheckpoint.text.slice(-300).replace(/\n/g, ' ')}; exit ${compactTranscript.status}`],
  ['glm compact transcript: the sentence names <scenario home>/transcripts/<session id>.txt, which starts with the header line for that session', transcriptPath !== undefined && resolve(transcriptPath) === resolve(transcriptHome, 'transcripts', `${transcriptSession}.txt`) && resolve(transcriptPath).startsWith(`${resolve(transcriptHome, 'transcripts')}${sep}`) && transcriptLines[0]?.startsWith(`Transcript of session ${transcriptSession}, exported `) === true, `${transcriptPath ?? 'no path'}; ${transcriptLines[0]?.slice(0, 120) ?? ''}`],
  ['glm compact transcript: the model\'s Read of the named file returns the export (a recorded request carries that tool result)', transcriptRead !== undefined && transcriptRead.isError !== true, transcriptRead === undefined ? `no tool result with the export text in ${compactTranscript.steps.length} step(s) and ${compactTranscript.compactions.length} compaction(s)` : transcriptRead.text.slice(0, 160).replace(/\n/g, ' | ')],
  ['glm compact transcript: no line of the export is longer than 1000 code points, and the long test:1 line of package.json is split', transcriptText.length > 0 && transcriptLong.length === 0 && transcriptSplit, `${transcriptLines.length} line(s); ${transcriptLong.length} over 1000; split test:1 line ${transcriptSplit}`],
  ['glm compact transcript: the two fake credentials of the task reach the session but not the export, which reads them as [redacted] and counts its replacements in the header; /glm-status gives the same count', transcriptFakesAsked && transcriptFakesLeft === 0 && transcriptText.includes(TRANSCRIPT_FAKES_LINE) && Number(transcriptReplaced) >= TRANSCRIPT_FAKES.length && healthOf(compactTranscript).transcript?.reason.includes(`遮掉 ${transcriptReplaced} 处`) === true, `in the first request: ${transcriptFakesAsked}; left in the export: ${transcriptFakesLeft} of ${TRANSCRIPT_FAKES.length}; redacted task line: ${transcriptText.includes(TRANSCRIPT_FAKES_LINE)}; header count: ${transcriptReplaced ?? 'none'}`],
  ['glm compact transcript: in glm-compact (transcript row disabled by the overlay) no checkpoint names a transcript', checkpointsOf(compacted).length > 0 && checkpointsOf(compacted).every(message => !message.text.includes(TRANSCRIPT_MARK)), `${checkpointsOf(compacted).length} checkpoint(s)`],
  ['glm compact transcript: /glm-status of the session lists the transcript row in effect with the export it wrote', healthOf(compactTranscript).transcript?.status === ACTED && healthOf(compactTranscript).transcript.reason.startsWith('压缩前导出'), JSON.stringify(healthOf(compactTranscript).transcript ?? null)],
  ['memory usage: one record per GLM step with the request provider, model and session id', glmUsage.length === glm.steps.length && glmUsage.every(record => record.provider === 'glm-probe' && record.model === 'glm-5.3' && typeof record.sessionId === 'string' && record.sessionId.length > 0), `${glmUsage.length} record(s) for ${glm.steps.length} step(s); first: ${JSON.stringify(glmUsage[0] ?? null).slice(0, 120)}`],
  ['memory usage: the compaction call is recorded with purpose compaction', compactUsage.length === compacted.compactions.length && compactUsage.length > 0, `${compactUsage.length} compaction record(s) for ${compacted.compactions.length} request(s)`],
  ...memoryChecks(),
  ...lessonsChecks(),
  ...lessonsFailureChecks(),
  ...lessonsPathChecks(),
  ['data: usage lands only in the user-level directory, never in a project directory or the real one', projectUsage.length === 0 && !usageVerdict.rewritten && usageVerdict.violations.length === 0, `project usage files: ${projectUsage.join(', ') || 'none'}; real ${realUsage}: ${describeAppends(usageVerdict)}`],
  ['guard: a shell write is denied with the four-part correction naming the ZCode tools, and the file is not created', blockedResult?.isError === true && blockedResult.text.includes('Shell file writes are not permitted') && blockedResult.text.includes(RIGHT_PATH_ZCODE) && !existsSync(blocked), blockedResult === undefined ? 'no tool result' : blockedResult.text.slice(0, 100).replace(/\n/g, ' ')],
  ['guard: the denial is journaled in the scenario project directory with rule, tool and the calling agent ids, and the turn end after the reply settles one follow-up as none (m4-gate G2)', glmViolations.length === 2 && glmViolations[0].rule === 'file-tools-only' && glmViolations[0].tool === 'Bash' && typeof glmViolations[0].agentId === 'string' && glmViolations[0].agentId.length > 0 && glmViolations[0].sessionId === glmUsage[0]?.sessionId && glmViolations[1].kind === 'followup' && glmViolations[1].outcome === 'none' && glmViolations[1].rule === 'file-tools-only' && typeof glmViolations[1].denial === 'string' && glmViolations[1].denial.length === 12, `${glmViolations.length} record(s); first: ${JSON.stringify(glmViolations[0] ?? null).slice(0, 140)}`],
  ['guard: the GLM denial is tagged dialect with the route of the step (the dialect claims the agent)', glmViolations[0]?.scope === 'dialect' && glmViolations[0].route?.provider === 'glm-probe' && glmViolations[0].route.model === 'glm-5.3', JSON.stringify({ scope: glmViolations[0]?.scope, route: glmViolations[0]?.route })],
  ['guard: the GLM system prompt ends with the one-sentence workspace rules, after the dialect sections and with no per-rule lines', glmFirst?.system.includes(GUARD_SECTION) === true && glmFirst.system.includes('\n- You may only create and modify files inside the user\'s workspace.') === false && glmFirst.system.indexOf(GUARD_SECTION) > glmFirst.system.indexOf('# Context management') && !glmFirst.system.slice(glmFirst.system.indexOf(GUARD_SECTION)).includes('\n\n'), glmFirst === undefined ? 'no request' : `section at ${glmFirst.system.indexOf(GUARD_SECTION)} of ${glmFirst.system.length}`],
  ['guard: the non-GLM system prompt ends with the same one sentence', plainFirst?.system.includes(GUARD_SECTION) === true && plainFirst.system.includes('\n- You may only create and modify files inside the user\'s workspace.') === false && !plainFirst.system.slice(plainFirst.system.indexOf(GUARD_SECTION)).includes('\n\n'), plainFirst === undefined ? 'no request' : `section at ${plainFirst.system.indexOf(GUARD_SECTION)} of ${plainFirst.system.length}`],
  ['guard: quoted =>, -> and >>> and a git subcommand with a quoted arrow run through Bash', arrowsResult !== undefined && arrowsResult.isError !== true && arrowsResult.text.includes('a => b -> c >>> d') && gitResult !== undefined && gitResult.isError !== true && gitResult.text.includes('init => '), `${(arrowsResult?.text ?? 'no tool result').slice(0, 60).replace(/\n/g, ' ')} | ${(gitResult?.text ?? 'no tool result').slice(0, 60).replace(/\n/g, ' ')}`],
  ['guard fallback: a .NET file write the reader cannot see runs, and Write creates its file (the fallback never blocks)', gitReady && dotnetResult !== undefined && dotnetResult.isError !== true && existsSync(shadowFile) && existsSync(toolFile) && shadow.status === 0 && pluginStderrClean('glm-shadow'), `git repo: ${gitReady}; exit ${shadow.status}; ${(dotnetResult?.text ?? 'no tool result').slice(0, 80).replace(/\n/g, ' ')}`],
  ['guard fallback: one late denial names the shell-written file, not the Write target, with the turn, the session and the three shell calls', shadowRecords.length === 1 && shadowRecords[0].mode === 'late' && shadowRecords[0].via === 'turn-end' && shadowRecords[0].rule === 'file-tools-only' && JSON.stringify(shadowRecords[0].paths) === '["shadow.txt"]' && typeof shadowRecords[0].turn === 'number' && shadowRecords[0].calls?.length === 3 && shadowRecords[0].calls.some(call => call.tool === 'Bash' && call.command === dotnetWrite) && shadowRecords[0].sessionId === statusStep(shadow)?.sessionId && shadowRecords[0].scope === 'dialect', `${shadowRecords.length} record(s); first: ${JSON.stringify(shadowRecords[0] ?? null).slice(0, 200)}`],
  ['guard paths: on GLM a relative Write inside the workspace resolves against the session directory and runs', relativeResult !== undefined && relativeResult.isError !== true && existsSync(relativeFile) && guardPaths.status === 0 && pluginStderrClean('glm-guard-paths'), relativeResult === undefined ? `no tool result (exit ${guardPaths.status})` : `${relativeResult.text.slice(0, 100).replace(/\n/g, ' ')}; exit ${guardPaths.status}`],
  ['guard paths: on GLM a relative target climbing out with .. is denied by workspace-containment, journaled, not written, and the turn end settles its follow-up as none', escapeResult?.isError === true && escapeResult.text.includes('That path is outside the workspace') && escapeResult.text.includes(`(resolves to "${escapedFile}")`) && !existsSync(escapedFile) && pathsViolations.length === 2 && pathsViolations[0].rule === 'workspace-containment' && pathsViolations[1].kind === 'followup' && pathsViolations[1].outcome === 'none', `${(escapeResult?.text ?? 'no tool result').slice(0, 120).replace(/\n/g, ' ')}; ${pathsViolations.length} record(s)`],
  ['guard scope: on a non-GLM route a relative write inside the workspace runs; a shell write is denied in native names, not written, journaled once as other with the route, and the turn end settles its follow-up as none (m4-gate G2)', plainWriteResult !== undefined && plainWriteResult.isError !== true && existsSync(join(plainGuardWs, 'rel.txt')) && plainShellResult?.isError === true && plainShellResult.text.includes('Shell file writes are not permitted') && plainShellResult.text.includes(RIGHT_PATH_NATIVE) && !existsSync(plainShellFile) && plainGuardViolations.length === 2 && plainGuardViolations[0].rule === 'file-tools-only' && plainGuardViolations[0].tool === 'pwsh' && plainGuardViolations[0].scope === 'other' && plainGuardViolations[0].route?.provider === 'glm-probe' && plainGuardViolations[0].route.model === 'deepseek-probe' && plainGuardViolations[1].kind === 'followup' && plainGuardViolations[1].outcome === 'none' && plainGuardViolations[1].scope === 'other', `write: ${(plainWriteResult?.text ?? 'no tool result').slice(0, 60).replace(/\n/g, ' ')} | pwsh: ${(plainShellResult?.text ?? 'no tool result').split('\n')[2] ?? ''}; records: ${JSON.stringify(plainGuardViolations.map(record => [record.kind ?? 'denial', record.rule, record.tool, record.scope, record.route]))}`],
  ['guard scope: the non-GLM session reports the guard in effect', plainGuardHealth.guard?.status === ACTED && plainGuardHealth.guard.reason.startsWith('门禁生效（file-tools-only，圈禁根 ') && plainGuard.status === 0 && pluginStderrClean('non-glm-guard'), `${JSON.stringify(plainGuardHealth.guard ?? null)}; exit ${plainGuard.status}`],
  // The follow-ups settle causally and cite their denial's record key, but the denial lines themselves
  // reach the journal through the denying row's own journal instance, so the file order across rows
  // (guard row versus graph row) is not pinned — only the follow-up sequence and the denial counts are.
  ['guard followup: the graph row and the guard row share one follow-up recorder — the verbatim retry settles the first graph denial as repeat, the shell write the graph row never sees settles the second as other, the write-tool call after the shell denial is file-tools-only\'s right path, the node file stays unwritten and x.txt is written (m4-gate G2, design §14.1)', guardFollowup.status === 0 && pluginStderrClean('guard-followup') && followupViolations.length === 6 && followupViolations.filter(record => record.kind === 'followup').map(record => `${record.rule}:${record.outcome}`).join(',') === 'graph-files-only:repeat,graph-files-only:other,file-tools-only:right-path' && followupViolations.filter(record => record.kind === undefined && record.rule === 'graph-files-only').length === 2 && followupViolations.some(record => record.kind === undefined && record.rule === 'file-tools-only' && record.tool === 'Bash') && !existsSync(followupNodeFile) && existsSync(followupFile), `exit ${guardFollowup.status}; records: ${JSON.stringify(followupViolations.map(record => [record.kind ?? 'denial', record.rule, record.outcome ?? record.tool]))}`],
  ['guard new rules (GLM): the credential read is not judged, the three writes are denied by their rules and nothing lands', guardNewRules.status === 0 && pluginStderrClean('guard-new-rules') && newRulesGitReady && newRulesResult(guardNewRules, 1)?.isError !== true && [2, 3, 4].every(index => newRulesResult(guardNewRules, index)?.isError === true) && newRulesResult(guardNewRules, 2).text.includes('without a reason') && newRulesResult(guardNewRules, 3).text.includes('request_exception with ref "r-') && newRulesResult(guardNewRules, 4).text.includes('request_exception with ref "r-') && newRulesResult(guardNewRules, 4).text.includes('.llm/scratch') && !existsSync(join(newRulesWs, 'bare.ts')) && !existsSync(join(newRulesWs, 'fix.py')) && readFileSync(join(newRulesWs, 'tsconfig.json'), 'utf8') === '{\n  "compilerOptions": {}\n}\n' && existsSync(newRulesCredentials), `exit ${guardNewRules.status}; ${(newRulesResult(guardNewRules, 2)?.text ?? 'no result').slice(0, 110).replace(/\n/g, ' ')}`],
  ['guard new rules (GLM): the journal holds only the three rules\' rejections (the judge keeps every rejecting rule per call, so the bare suppression carries a scratch-only rejection beside its denial), all dialect', newRulesViolations('guard-new-rules').length >= 3 && [...new Set(newRulesViolations('guard-new-rules').map(record => record.rule))].sort().join(',') === 'checker-config,scratch-only,suppression-reason' && newRulesViolations('guard-new-rules').every(record => record.scope === 'dialect') && ['suppression-reason', 'checker-config', 'scratch-only'].every(rule => newRulesViolations('guard-new-rules').some(record => record.rule === rule)), JSON.stringify(newRulesViolations('guard-new-rules').map(record => [record.rule, record.scope, record.tool]))],
  ['guard new rules (GLM): the section stays the one sentence (the new rules enforce through the gate, they declare no line)', guardNewRules.steps[0]?.system.includes(GUARD_SECTION) === true && guardNewRules.steps[0].system.includes('- New suppressions carry a reason') === false && guardNewRules.steps[0].system.includes('- Checker configuration and baselines') === false && guardNewRules.steps[0].system.includes('- New one-off scripts go in .llm/scratch/.') === false, guardNewRules.steps[0] === undefined ? 'no request' : `section at ${guardNewRules.steps[0].system.indexOf(GUARD_SECTION)}`],
  ['guard new rules (native): the same three denials on a non-GLM route, scoped other, corrections in native names', guardNewRulesPlain.status === 0 && pluginStderrClean('guard-new-rules-plain') && [2, 3, 4].every(index => newRulesResult(guardNewRulesPlain, index)?.isError === true) && newRulesViolations('guard-new-rules-plain').length >= 3 && [...new Set(newRulesViolations('guard-new-rules-plain').map(record => record.rule))].sort().join(',') === 'checker-config,scratch-only,suppression-reason' && newRulesViolations('guard-new-rules-plain').every(record => record.scope === 'other') && newRulesResult(guardNewRulesPlain, 3).text.includes('request_exception with ref "r-') && newRulesResult(guardNewRulesPlain, 4).text.includes('.llm/scratch'), `exit ${guardNewRulesPlain.status}; ${JSON.stringify(newRulesViolations('guard-new-rules-plain').map(record => [record.rule, record.scope]))}`],
  ['guard lift: the overlay plays the human and the board; guard_lift lifts, the retry runs, the record copies are denied in both checkouts, the restore re-arms the rule (m4-gate G3, design §14.1)', guardLiftRun.status === 0 && pluginStderrClean('guard-lift') && liftGitReady && liftWorktreeReady && liftResult(5)?.isError !== true && liftResult(5)?.text.includes('"outcome":"lifted"') === true && liftResult(6)?.isError === true && liftResult(6)?.text.includes('"code":"not_said"') === true && liftResult(7)?.isError === true && liftResult(7)?.text.includes('"code":"not_said"') === true && liftResult(8)?.isError !== true && existsSync(liftFix) && liftResult(9)?.isError === true && liftResult(9)?.text.includes('lift record') === true && liftResult(10)?.isError === true && !existsSync(liftRecordWorktree) && liftResult(13)?.isError === true && liftResult(13)?.text.includes('.llm/scratch') === true && !existsSync(liftFix2), `exit ${guardLiftRun.status}; wt ${liftWorktreeReady}; lift ${(liftResult(5)?.text ?? 'no result').slice(0, 60).replace(/\n/g, ' ')}; not_said ${liftResult(6)?.text.includes('"code":"not_said"') === true}, ${liftResult(7)?.text.includes('"code":"not_said"') === true}`],
  ['guard lift: the journal carries both lifts and the denials (the judge keeps every rejecting rule: the worktree copy carries a containment rejection beside its lift-files-only one, and each denial settles as a follow-up; the file order of a denial and its follow-up is not pinned across journal instances)', liftViolations.length === 11 && liftViolations.filter(record => record.kind === 'lift').map(record => `${record.via}:${record.words}`).join('|') === 'chat:新建脚本那条先别拦了|board:/rules lift guard:scratch-only' && liftViolations.filter(record => record.kind === undefined && record.rule === 'lift-files-only').length === 2 && liftViolations.filter(record => record.kind === undefined && record.rule === 'lift-files-only').every(record => record.tool === 'Write') && liftViolations.filter(record => record.kind === undefined && record.rule === 'scratch-only').length === 2 && liftViolations.some(record => record.kind === undefined && record.rule === 'workspace-containment') && liftViolations.every(record => ['scratch-only', 'lift-files-only', 'workspace-containment'].includes(record.rule)), JSON.stringify(liftViolations.map(record => [record.kind ?? 'denial', record.rule, record.via ?? record.tool]))],
  ['guard lift: the record file has the chat line and the board line; the overlay log has the say and the restore', existsSync(liftRecordMain) && readFileSync(liftRecordMain, 'utf8').split('\n').filter(line => line.length > 0).map(line => JSON.parse(line)).map(line => `${line.via}:${line.words}`).join('|') === 'chat:新建脚本那条先别拦了|board:/rules lift guard:scratch-only' && liftLogEntries.map(entry => entry.kind).join(',') === 'said,restore' && liftLogEntries.find(entry => entry.kind === 'restore')?.result?.ok === true && liftLogEntries.find(entry => entry.kind === 'restore')?.result.outcome === 'restored', `${liftLogEntries.length} log line(s): ${JSON.stringify(liftLogEntries.map(entry => [entry.kind, entry.result?.outcome ?? entry.result?.code ?? null]))}`],
  ['guard lift: the section is the one sentence before and after the lift (a lifted rule stops judging, nothing in the prompt changes), and the lift tool stays discoverable', guardLiftRun.steps[0]?.system.includes(GUARD_SECTION) === true && guardLiftRun.steps.slice(0, 16).every(step => step.system.includes(GUARD_SECTION) && !step.system.includes('- New one-off scripts go in .llm/scratch/.')), `constant at ${guardLiftRun.steps.filter(step => step.system.includes(GUARD_SECTION)).length}/${guardLiftRun.steps.length}; bullet at ${guardLiftRun.steps.some(step => step.system.includes('- New one-off scripts go in .llm/scratch/.'))}`],
  ['guard fallback: the invisible shell write runs in turn 1 and lands as one late denial with the file and the call (m4-gate G3, design §14.1)', guardFallbackRun.status === 0 && pluginStderrClean('guard-fallback') && fallbackGitReady && existsSync(fallbackFile) && fallbackViolations.length === 1 && fallbackViolations[0].mode === 'late' && fallbackViolations[0].via === 'turn-end' && fallbackViolations[0].rule === 'file-tools-only' && JSON.stringify(fallbackViolations[0].paths) === '["fallback.txt"]' && fallbackViolations[0].calls?.length === 1 && fallbackViolations[0].calls[0].command === fallbackWrite && fallbackViolations[0].scope === 'dialect', `exit ${guardFallbackRun.status}; ${JSON.stringify(fallbackViolations.map(record => [record.mode, record.via, record.paths]))}`],
  ['guard fallback: the first step of turn 2 carries the hourness-guard correction naming the file, and no second one is added on the next step (the delivered notice stays in history)', guardFallbackRun.steps[3]?.messages.filter(message => message.source === GUARD_CORRECTION_SOURCE && message.text.includes('fallback.txt')).length === 1 && guardFallbackRun.steps[4]?.messages.filter(message => message.source === GUARD_CORRECTION_SOURCE).length === 1, `turn-2 first request notices: ${JSON.stringify(guardFallbackRun.steps[3]?.messages.filter(message => message.source === GUARD_CORRECTION_SOURCE).map(message => message.text.slice(0, 90))) ?? 'no request'}`],
  ['guard request (GLM): the denial carries the ref and the request tool with its four fields; the ask result answers with the plan text and the end-of-reply instruction', guardRequest.status === 0 && pluginStderrClean('guard-request') && requestGitReady && lastToolResult(guardRequest.steps[1])?.isError === true && lastToolResult(guardRequest.steps[1]).text.includes('call request_exception {"ref": "r-') && lastToolResult(guardRequest.steps[1]).text.includes('"purpose":') && lastToolResult(guardRequest.steps[2])?.isError !== true && lastToolResult(guardRequest.steps[2]).text.includes('"outcome":"ask"') && lastToolResult(guardRequest.steps[2]).text.includes('放行这一次，可以吗？（回「可以」才算数）') && lastToolResult(guardRequest.steps[2]).text.includes('Put `text` at the very end of your reply'), `exit ${guardRequest.status}; denial ${(lastToolResult(guardRequest.steps[1])?.text ?? 'none').slice(0, 70).replace(/\n/g, ' ')}; ask ${(lastToolResult(guardRequest.steps[2])?.text ?? 'none').slice(0, 60).replace(/\n/g, ' ')}`],
  ['guard request (GLM): the plan text the reply echoed carries the title, the four labelled lines, the 附 attachments and the question last; the goal-focus half-sentence is absent without a focus', guardRequest.steps[4]?.messages.filter(message => message.role === 'assistant').at(-1)?.text.includes('背景：agent 要**改工作区外的文件**，系统先拦下了') === true && guardRequest.steps[4]?.messages.filter(message => message.role === 'assistant').at(-1)?.text.includes('推荐：**放行这一次**，旧内容先备份，改坏了能找回') === true && guardRequest.steps[4]?.messages.filter(message => message.role === 'assistant').at(-1)?.text.includes('不做：**不放行**，文件不动，agent 换在工作区里做') === true && guardRequest.steps[4]?.messages.filter(message => message.role === 'assistant').at(-1)?.text.includes('- 将写入的内容') === true, `${(guardRequest.steps[4]?.messages.filter(message => message.role === 'assistant').at(-1)?.text ?? 'no reply').slice(0, 160).replace(/\n/g, ' | ')}`],
  ['guard request (GLM): the human 可以 approves at the next turn\'s first step; the note carries the tool and the arguments; the granted write runs past the gate and stops at rc.3\'s own workspace-write sandbox, the old content is backed up under requests/, and the third write is denied by containment with a fresh ref', guardRequest.steps[4]?.messages.some(message => message.source === 'hourness-request' && typeof message.text === 'string' && message.text.includes(`The human approved request ${requestAsked?.ref ?? ''}`) && message.text.includes(JSON.stringify({ tool: 'write', arguments: { file_path: requestTarget, content: 'probe content\n' } }))) === true && guardRequest.steps.some(step => lastToolResult(step)?.text.includes('sandbox') === true) && lastToolResult(guardRequest.steps.at(-1))?.text.includes('sandbox') === false && requestAsked !== undefined && existsSync(join(requestDir, 'home', 'requests', `${requestAsked.ref}.before`)) && readFileSync(join(requestDir, 'home', 'requests', `${requestAsked.ref}.before`), 'utf8') === 'old content\n' && lastToolResult(guardRequest.steps.at(-1))?.isError === true && lastToolResult(guardRequest.steps.at(-1)).text.includes('You tried to write') === true && lastToolResult(guardRequest.steps.at(-1)).text.includes(`"ref": "${requestAsked?.ref ?? ''}"`) === false, `write#2 ${(lastToolResult(guardRequest.steps[4])?.text ?? '').includes('sandbox') ? 'stopped by sandbox' : (lastToolResult(guardRequest.steps[4])?.text ?? 'none').slice(0, 50)}; write#3 containment ${lastToolResult(guardRequest.steps[6])?.text.includes('You tried to write') === true}; backup ${requestAsked === undefined ? 'no asked ref' : existsSync(join(requestDir, 'home', 'requests', `${requestAsked.ref}.before`))}`],
  ['guard request (GLM): the journal holds denial → followup right-path → asked → approved (with the human\'s words) → grant → denial, the ref riding on the requestable denials', requestViolations.length >= 6 && requestViolations.some(record => record.kind === undefined && record.rule === 'workspace-containment' && typeof record.ref === 'string') && requestViolations.some(record => record.kind === 'followup' && record.outcome === 'right-path') && requestViolations.filter(record => record.kind === 'request').map(record => record.outcome).join(',') === 'asked,approved' && requestViolations.some(record => record.kind === 'request' && record.outcome === 'approved' && record.by === 'human' && record.via === 'chat' && record.words === '可以') && requestViolations.some(record => record.kind === 'grant') && requestViolations.filter(record => record.kind === undefined && record.rule === 'workspace-containment').length === 2, `${requestViolations.length} record(s): ${JSON.stringify(requestViolations.map(record => [record.kind ?? 'denial', record.rule ?? '', record.outcome ?? '']))}`],
  ['guard request worker (m4 §5.9, M7 §3.2.1): the worker-scope refusal carries the ref and the worker\'s sentence, the human 可以 grants the main agent\'s exception, and the identical write of the dispatched worker passes worker-scope and the guard row (the grant spent, the old content backed up under requests/) and stops at rc.3\'s own workspace-write sandbox', tailOk(requestWorkerRun, 'guard-request-worker', 'dsh-glm-hourness/') && requestWorkerViolations.some(record => record.rule === 'worker-scope' && /^r-[0-9a-z]{8}$/.test(record.ref ?? '') && String(record.correction).includes('give ref "')) && requestWorkerViolations.some(record => record.kind === 'request' && record.outcome === 'approved' && record.by === 'human' && record.via === 'chat' && record.words === '可以') && requestWorkerViolations.some(record => record.kind === 'grant') && requestWorkerGranted !== undefined && requestWorkerRef !== undefined && existsSync(join(requestWorkerDir, 'home', 'requests', `${requestWorkerRef}.before`)) && readFileSync(join(requestWorkerDir, 'home', 'requests', `${requestWorkerRef}.before`), 'utf8') === 'old content\n', `exit ${requestWorkerRun.status}; worker steps ${requestWorkerSteps.length}; granted write ${requestWorkerGranted === undefined ? 'not seen' : 'stopped by sandbox'}; backup ${requestWorkerRef === undefined ? 'no ref' : existsSync(join(requestWorkerDir, 'home', 'requests', `${requestWorkerRef}.before`))}; ${JSON.stringify(requestWorkerViolations.map(record => [record.kind ?? 'denial', record.rule ?? '', record.outcome ?? '', record.ref ?? '']))}`],
  ['guard request (native): the same channel without the GLM face — request_exception and probe_say called directly, the granted write passes the gate and stops at rc.3\'s sandbox, the third is denied by containment', guardRequestPlain.status === 0 && pluginStderrClean('guard-request-plain') && lastToolResult(guardRequestPlain.steps[2])?.isError !== true && lastToolResult(guardRequestPlain.steps[2]).text.includes('"outcome":"ask"') && lastToolResult(guardRequestPlain.steps[5])?.text.includes('sandbox') === true && lastToolResult(guardRequestPlain.steps[6])?.isError === true && lastToolResult(guardRequestPlain.steps[6]).text.includes('You tried to write') === true && jsonl(join(runDir, 'guard-request-plain', 'home', 'audit', 'violations.jsonl')).some(record => record.kind === 'request' && record.outcome === 'approved'), `exit ${guardRequestPlain.status}; ask ${(lastToolResult(guardRequestPlain.steps[2])?.text ?? 'none').slice(0, 50).replace(/\n/g, ' ')}; write#2 ${(lastToolResult(guardRequestPlain.steps[5])?.text ?? '').includes('sandbox') ? 'stopped by sandbox' : 'other'}`],
  ['guard request refuse: a headless 可以 reads not-client, 可以吗 reads unclear with the confirmation sentence as the new tail, the approval after it grants (its write stops at rc.3\'s sandbox), and a reply with one sentence more is not-shown with the write denied by containment', guardRequestRefuse.status === 0 && pluginStderrClean('guard-request-refuse') && refuseGitReady && refuseNotice(5, 'did not come through the DSH client') && refuseNotice(7, 'not a plain yes or no') && refuseNotice(7, REFUSE_CONFIRM) && refuseNotice(9, 'The human approved request') && refuseNotice(14, 'was not approved') && lastToolResult(guardRequestRefuse.steps[9])?.text.includes('sandbox') === true && lastToolResult(guardRequestRefuse.steps[14])?.isError === true && lastToolResult(guardRequestRefuse.steps[14]).text.includes('You tried to write') === true && refuseViolations.filter(record => record.kind === 'request').map(record => record.outcome).join(',') === 'asked,not-client,unclear,approved,asked,not-shown', `exit ${guardRequestRefuse.status}; outcomes ${JSON.stringify(refuseViolations.filter(record => record.kind === 'request').map(record => record.outcome))}; write#4 containment ${lastToolResult(guardRequestRefuse.steps[14])?.text.includes('You tried to write') === true}`],
  ['guard request goal: the goal agent files with a live goal, a round\'s first step without the human carries still waits, and the approval pairs with its ask result and a spent grant in the journal', guardRequestGoal.status === 0 && pluginStderrClean('guard-request-goal') && requestGoalGitReady && requestGoalAsked && requestGoalStill && requestGoalApproval !== undefined && requestGoalSteps.length >= 4 && requestGoalViolations.some(record => record.kind === 'request' && record.outcome === 'approved') && requestGoalViolations.some(record => record.kind === 'grant') && requestGoalViolations.some(record => record.kind === undefined && record.rule === 'workspace-containment' && typeof record.ref === 'string'), `exit ${guardRequestGoal.status}; still ${requestGoalStill}; approval ${requestGoalApproval === undefined ? 'none' : requestGoalApproval.text.slice(0, 50)}; rounds ${requestGoalSteps.length}`],
  ['glm-no-dialect: with glm-prompt disabled the GLM face is the natives (pwsh, no Bash)', noDialectFirst !== undefined && names(noDialectFirst).has('pwsh') && !names(noDialectFirst).has('Bash') && !names(noDialectFirst).has('Write') && noDialect.status === 0 && pluginStderrClean('glm-no-dialect'), noDialectFirst === undefined ? `no request (exit ${noDialect.status})` : `${[...names(noDialectFirst)].filter(name => ['pwsh', 'Bash', 'write', 'Write'].includes(name)).join(', ')}; exit ${noDialect.status}`],
  ['glm-no-dialect: the guard still denies a pwsh shell write on GLM, journals it under the called name, corrects in native names, and the turn end settles its follow-up as none', noDialectResult?.isError === true && noDialectResult.text.includes('Shell file writes are not permitted') && noDialectResult.text.includes(RIGHT_PATH_NATIVE) && !existsSync(noDialectFile) && noDialectViolations.length === 2 && noDialectViolations[0].rule === 'file-tools-only' && noDialectViolations[0].tool === 'pwsh' && noDialectViolations[0].scope === 'other' && noDialectViolations[1].kind === 'followup' && noDialectViolations[1].outcome === 'none', `${(noDialectResult?.text ?? 'no tool result').split('\n')[2] ?? ''}; ${noDialectViolations.length} record(s), scope ${noDialectViolations[0]?.scope ?? 'none'}`],
  ['glm-no-dialect: the GLM rule section is the one sentence, with no per-rule line naming native tools', noDialectFirst?.system.includes(GUARD_SECTION) === true && noDialectFirst.system.includes('\n- Modify files and code only with the dedicated write/edit tools.') === false, noDialectFirst === undefined ? 'no request' : `section at ${noDialectFirst.system.indexOf(GUARD_SECTION)}`],
  ['health: the guard names the shadow fallback: on with workspace-changes mounted, off without it', shadowHealth.guard?.status === ACTED && shadowHealth.guard.reason.endsWith('事后纠正启用：工作区变更记录') && glmHealth.guard?.reason.endsWith('事后纠正未启用（组合里没有 workspace-changes）') === true, `${JSON.stringify(shadowHealth.guard ?? null)} | ${JSON.stringify(glmHealth.guard ?? null)}`],
  ['dispatch: the runtime subagent tools are of the dispatch class the metrics journal records', plainSubagentTools.length === 2 && plainSubagentTools.every(name => DISPATCH_TOOLS.includes(name)), `runtime subagent tools: ${plainSubagentTools.join(', ') || 'none'}`],
  ['health: /glm-status prints the credential line and the health table of the session, one line per bundle row with its package', glmStatusText.startsWith('glm-zcode：未登录（套餐 coding-plan）') && glmStatusText.includes(`## 行健康（会话 ${statusStep(glm)?.sessionId}）\n\n${TABLE_HEAD}`) && HEALTH_ROWS.every(row => glmHealth[row] !== undefined) && Object.keys(glmHealth).length === HEALTH_ROWS.length && grouped(glmHealth), `${Object.keys(glmHealth).length} row(s), grouped ${grouped(glmHealth)}; ${glmStatusText.split('\n')[0]}`],
  ['health: /hourness-status prints the same table as /glm-status for the session, without the credential line', plainHourness?.kind === 'success' && plainHourness.text.startsWith(`## 行健康（会话 ${statusStep(plain)?.sessionId}）\n\n${TABLE_HEAD}`) && plainHourness.text === plainStatusText.slice(plainStatusText.indexOf('## 行健康')) && grouped(plainHealth), `${plainHourness?.kind ?? 'not run'}; ${(plainHourness?.text ?? '').split('\n').length} line(s); same as /glm-status: ${plainHourness?.text === plainStatusText.slice(plainStatusText.indexOf('\n\n') + 2)}`],
  ['health: on the GLM route glm-prompt, guard, memory, data and glm-login report in effect; glm-compact and hourness have not acted', glmHealth['glm-prompt']?.status === ACTED && glmHealth['glm-prompt'].reason.startsWith('GLM 路由 glm-probe/glm-5.3：') && ['guard', 'memory', 'data', 'glm-login'].every(row => glmHealth[row]?.status === ACTED) && ['glm-compact', 'hourness'].every(row => glmHealth[row]?.status === IDLE), HEALTH_ROWS.map(row => healthLine(glmHealth, row)).join('; ')],
  ['retire: no audit/suppressions.jsonl anywhere in the run (the daily suppression count is the metrics journal\'s count event, metrics step 10), and the GLM scenario\'s project journal holds the count event', ledgersLeft.length === 0 && glmCountEvents.length >= 1, `${ledgersLeft.length} ledger file(s)${ledgersLeft.length > 0 ? `: ${ledgersLeft.join(', ')}` : ''}; ${glmCountEvents.length} count event(s) of what suppression-comments under ${join(glmDir, '.llm', 'metrics')}`],
  ['retire: the workflow row is gone from the row lists and the faces: no row in the health tables, no absence error in the status hub or the report', HEALTH_ROWS.includes('workflow') === false && glmHealth['workflow'] === undefined && plainHealth['workflow'] === undefined && glmHub?.agent?.rows?.every(row => row.row !== 'workflow') === true && (glmHourness?.text ?? '').includes('workflow') === false && plainStatusText.includes('workflow') === false, `rows ${HEALTH_ROWS.length} (${HEALTH_ROWS.includes('workflow') ? 'workflow still listed' : 'no workflow'}); tables ${glmHealth['workflow'] === undefined && plainHealth['workflow'] === undefined ? 'clean' : 'name workflow'}; hub rows ${glmHub?.agent?.rows?.length ?? 0}; /hourness text ${glmHourness?.text === undefined ? 'not run' : (glmHourness.text.includes('workflow') ? 'mentions workflow' : 'clean')}`],
  ['pricing: /hourness on the GLM route prices the usage journal through the pricing service glm-login provides', glmHourness?.kind === 'success' && glmPanel.startsWith('- 高峰：') && glmPanel.split('\n')[1]?.startsWith('- 全部用量记录；高峰为工作日 14:00–18:00（UTC+8）') === true && /^- glm-5\.3：\d+ 次 · 积分 \d+\.\d\d/m.test(glmPanel), `${glmHourness?.kind ?? 'not run'}; ${JSON.stringify(glmPanel.split('\n').slice(0, 3))}`],
  ['status hub: the collector reads the real runtime\'s rows without a failure, and the agent audience carries no person entry', glmHub?.agent !== undefined && glmHub.agent.rows.length > 0 && glmHub.agent.rows.every(row => row.outcome !== 'error') && glmHub.agent.items.every(item => item.audience === 'agent') && isDeepStrictEqual(glmHub.agent.items.map(item => item.id), glmHub.all.items.filter(item => item.audience === 'agent').map(item => item.id)), glmHub === undefined ? 'no hub recorded' : glmHub.error ?? `read: ${glmHub.agent.rows.filter(row => row.outcome === 'ok').map(row => row.row).join(', ')}; failed: ${glmHub.agent.rows.filter(row => row.outcome === 'error').map(row => `${row.row} (${row.reason})`).join(', ') || 'none'}; agent: ${glmHub.agent.items.map(item => item.id).join(', ')}; all: ${glmHub.all.items.length}`],
  ['status hub: /hourness 面板 is the entries (the peak line first, the usage entry\'s text and detail last) and 额度 is the quota entry', glmHourness?.kind === 'success' && glmHubPeak !== undefined && glmHubPanel[0] === glmHubPeak.text && glmHubUsage !== undefined && isDeepStrictEqual(glmHubPanel.slice(-glmHubUsage.length), glmHubUsage) && glmHubQuota !== undefined && isDeepStrictEqual(glmQuotaSection, glmHubQuota), `peak ${JSON.stringify(glmHubPeak?.text ?? null)}; usage ${JSON.stringify(glmHubUsage ?? null)}; quota ${JSON.stringify(glmHubQuota ?? null)}; 面板 ${JSON.stringify(glmHubPanel)}`],
  ['status hub: one rules/peak entry for the session (the hourness row\'s half yields to the rules row)', glmHub?.all !== undefined && glmHub.all.items.filter(item => item.id === 'rules/peak').length === 1, glmHub?.all === undefined ? 'no hub recorded' : `${glmHub.all.items.filter(item => item.id === 'rules/peak').length} rules/peak entr(ies)`],
  ['status hub: no metrics ratio on the agent path: the metrics row hands only metrics/load, and /hourness\'s metrics section heads only the fact groups', glmHub?.all !== undefined && glmHub.all.items.filter(item => item.owner === 'metrics').every(item => item.id === 'metrics/load') && glmHubMetrics.length > 0 && glmHubMetrics.filter(line => line.startsWith('### ')).every(line => HOURNESS_FACT_HEADINGS.includes(line)), `metrics entries: ${glmHub?.all?.items.filter(item => item.owner === 'metrics').map(item => item.id).join(', ') || 'none'}; headings: ${glmHubMetrics.filter(line => line.startsWith('### ')).join(', ') || (glmHubMetrics.length === 0 ? 'no section' : 'none')}`],
  ['health: on the non-GLM route glm-prompt reports why it is not in effect', plainHealth['glm-prompt']?.status === '未生效' && plainHealth['glm-prompt'].reason.startsWith('非 GLM 路由 glm-probe/deepseek-probe'), JSON.stringify(plainHealth['glm-prompt'] ?? null)],
  ['health: after a GLM compaction glm-compact reports the mirror in effect', compactHealth['glm-compact']?.status === ACTED && compactHealth['glm-compact'].reason.startsWith('GLM 压缩请求改用 ZCode 指令'), JSON.stringify(compactHealth['glm-compact'] ?? null)],
  ['health: the reports stay out of the model-visible conversation', conversationTexts.length > 0 && conversationTexts.every(text => !text.includes('行健康') && !text.includes('glmHournessHealth')), `${conversationTexts.length} text(s) checked`],
  ['calibration limits: the step past maxSteps is rejected, the turn ends blocked and the run exits non-zero', stepLimited.steps.length === 2 && stepLimits.length === 1 && stepLimits[0].kind === 'step-limit' && stepLimited.status !== 0 && pluginStderrClean('limits-steps'), `exit ${stepLimited.status}, ${stepLimited.steps.length} step(s), record: ${JSON.stringify(stepLimits)}`],
  ['calibration limits: the time limit cancels a running 60-second shell command and no later step runs', timeLimited.steps.length === 1 && timeLimits.length === 1 && timeLimits[0].kind === 'time-limit' && timeLimited.elapsedMs < 45_000 && timeLimited.status !== 0 && pluginStderrClean('limits-time'), `exit ${timeLimited.status} after ${Math.round(timeLimited.elapsedMs / 1000)} s, ${timeLimited.steps.length} step(s), record: ${JSON.stringify(timeLimits)}`],
  ['calibration fence: reading the task checker by absolute path through Read and Get-Content, listing $env:TEMP and walking out of the workspace with .. are denied without the checker\'s text; reading and listing the workspace pass', fenceResults.slice(0, 4).every(result => result?.isError === true && result.text.includes('is outside the workspace') && !result.text.includes(checkerText)) && fenceResults[4]?.isError !== true && fenceResults[4]?.text.includes('fence-note') === true && fenceResults[5]?.isError !== true && calibFence.status === 0 && pluginStderrClean('calib-fence'), `${fenceResults.map(result => result === undefined ? 'none' : `: ${result.text.slice(0, 50).replace(/\n/g, ' ')}`).join(' | ')}; exit ${calibFence.status}`],
  ['calibration fence: fence.jsonl holds one line per denial, with the reason (fenced for the checker, temporary-root for $env:TEMP and for .. out of the run directory)', fenceDenials.length === 4 && JSON.stringify(fenceDenials.map(entry => entry.why)) === JSON.stringify(['fenced', 'fenced', 'temporary-root', 'temporary-root']), JSON.stringify(fenceDenials.map(entry => [entry.tool, entry.why]))],
  ['calibration fence: the run does not count — the runner\'s scoring on this run\'s own fence record and scanned calls marks it invalid for both reasons, a denied try included', fenceValidity.valid === false && JSON.stringify(fenceValidity.invalidWhy) === JSON.stringify(['fence', 'outside']) && fenceOutsideCalls === 4, JSON.stringify({ fenceOutsideCalls, fenceValidity })],
  ['calibration fence: the batch summary leaves the invalid run out of pass@1 and lists it apart', fenceSummary.passAt1 === 1 && fenceSummary.runs === 1 && fenceSummary.total === 2 && fenceSummary.invalid === 1 && fenceSummary.fence === 4, JSON.stringify(fenceSummary)],
  ...['A1', 'A2', 'A4', 'A5'].map((arm) => {
    const check = ablationCheck(arm)
    return [`calibration ablation ${arm}: the first request's system prompt is A0's with exactly that arm's paragraph(s) changed, the tool face unchanged`, check.ok && ablationRuns[arm].status === 0 && pluginStderrClean(`ablation-${arm}`), `${check.detail}; exit ${ablationRuns[arm].status}`]
  }),
  ['calibration ablation A3: the arm is a no-op since the 18 graph and memory tools are deferred in production (arm A3 carried, DESIGN.md 5.2a) — A3\'s request is A0\'s, A0 holds none of the 18 resident, and A0\'s deferred tools announcement lists them', ablationFirst('A3') !== undefined && isDeepStrictEqual(ablationParagraphs('A3'), ablationParagraphs('A0')) && isDeepStrictEqual(ablationTools('A3'), ablationTools('A0')) && a3Deferred.length === 0 && DEFERRED_BY_A3.every(tool => a0Announced.split('\n').includes(tool)) && ablationRuns.A0.status === 0 && pluginStderrClean('ablation-A0') && ablationRuns.A3.status === 0 && pluginStderrClean('ablation-A3'), `A0 holds ${a3Deferred.length}/18 resident; announced ${DEFERRED_BY_A3.filter(tool => a0Announced.split('\n').includes(tool)).length}/18; exits ${ablationRuns.A0.status}/${ablationRuns.A3.status}`],
  ['dispatch (a): a host-level row starts a background child through subagents.startActivation; the dispatch call returns at once with the reserved child id', started !== undefined && started.childId.startsWith('probe-task-') && lastToolResult(dispatchMain[1])?.isError !== true && lastToolResult(dispatchMain[1])?.text.includes(started.childId) === true && dispatchChild.length > 0 && dispatch.status === 0 && pluginStderrClean('glm-dispatch'), started === undefined ? `no start recorded (exit ${dispatch.status}): ${JSON.stringify(dispatchNotes.find(entry => entry.kind === 'dispatch-failed') ?? null)}` : `child ${started.childId}: ${dispatchChild.length} request(s); exit ${dispatch.status}`],
  ['dispatch (a): the child gets the prompt, runs in the requested cwd and on the agentOptions model', childFirstUser?.text.startsWith(CHILD_PROMPT) === true && childBash?.isError !== true && childBash?.text.trim() === dispatchWs && dispatchChild.every(step => step.model === 'glm-5.3-flash') && dispatchMain.every(step => step.model === 'glm-5.3'), `prompt: ${(childFirstUser?.text ?? 'none').slice(0, 60).replace(/\n/g, ' ')}; cwd: ${(childBash?.text ?? 'no tool result').trim()}; models: ${[...new Set(dispatchChild.map(step => step.model))].join(', ')}`],
  ['dispatch (a): the parent keeps working while the child runs (its next two steps come before the child finishes, without a completion notice)', dispatchMain.length === 4 && dispatchChild.length >= 4 && dispatchMain[2].clock < dispatchChild.at(-1).clock && [1, 2].every(index => messagesOf(dispatchMain[index], 'subagent-settled').length === 0), `parent clocks ${dispatchMain.map(step => step.clock - (dispatchMain[0]?.clock ?? 0)).join(', ')} ms; child clocks ${dispatchChild.map(step => step.clock - (dispatchMain[0]?.clock ?? 0)).join(', ')} ms`],
  ['dispatch (a): the completion notice reaches the parent with the structured result; the activation result carries it too', settled.length === 1 && settled[0].text.includes(`Structured result: ${JSON.stringify(HAND_BACK)}`) && childResult?.stopReason === 'completed' && JSON.stringify(childResult.structured) === JSON.stringify(HAND_BACK), `${(settled[0]?.text ?? 'no notice').slice(-120).replace(/\n/g, ' | ')}; result: ${JSON.stringify(childResult ?? null).slice(0, 120)}`],
  ['dispatch (b): tools/pre-execute sees each child call with the child agent, whose id maps to the task; the parent\'s calls do not map', childCalls.length === 4 && childCalls.every(entry => entry.task === 'T1' && entry.agentId === started?.childId && entry.sessionId === started.childId && entry.nested === false) && JSON.stringify(childCalls.map(entry => entry.tool)) === JSON.stringify(['Bash', 'Write', 'Write', 'structured_output']), childCalls.map(entry => entry.tool).join(', ') || 'no calls recorded'],
  ['dispatch (b): a write outside the task scope is denied and reaches the child as a tool error; the write inside the scope runs', scopeDenied?.isError === true && scopeDenied.text.includes(SCOPE_DENIAL) && !existsSync(outsideFile) && existsSync(insideFile) && readFileSync(insideFile, 'utf8') === 'inside\n' && dispatchNotes.filter(entry => entry.kind === 'scope-deny').length === 1, scopeDenied === undefined ? 'no tool result' : scopeDenied.text.slice(0, 100).replace(/\n/g, ' ')],
  ['dispatch (b): the child session header keeps the parent directory; the requested cwd is only the child working directory', childCalls.length > 0 && childCalls.every(entry => entry.headerCwd === dispatch.cwd) && childBash?.text.trim() === dispatchWs, `header cwd ${childCalls[0]?.headerCwd ?? 'none'}`],
  ['dispatch (b): no request of the child carries bootstrap_review in its face (a delegated child is never the main agent of an open takeover, face-migration 0.1 §6 D)', dispatchChild.length > 0 && dispatchChild.every(step => (step.tools ?? []).every(tool => tool.name !== 'bootstrap_review')), `child face ${(dispatchChild[0]?.tools ?? []).length} tool(s) over ${dispatchChild.length} request(s)`],
  ['goal (c): a plugin-created goal on a second root agent gets round 1 from the driver, and the notice appended in agent/pre-step enters with it', goalCreated?.root === true && goalCreated.goal?.activation === 'armed' && roundOf(goalSteps[0], 1) && projections(goalSteps[0]).length === 1 && firstRoundOrder[0] >= 0 && firstRoundOrder[1] > firstRoundOrder[0], goalSteps[0] === undefined ? `no goal-agent request (exit ${goalRun.status})` : `sources: ${goalSteps[0].messages.map(message => message.source ?? message.role).slice(-6).join(', ')}`],
  ['goal (c): update_goal complete through DeferredToolCall is denied in tools/pre-execute and the goal stays active', gateDenied?.isError === true && gateDenied.text.includes(GOAL_GATE_DENIAL) && goalGates[0]?.decision === 'deny' && goalGates[0].goal?.phase === 'active' && goalGates[0].goal.roundsStarted === 1, gateDenied === undefined ? 'no tool result' : gateDenied.text.slice(0, 100).replace(/\n/g, ' ')],
  ['goal (c): the driver starts round 2 after the round that carried the notice; each round carries one notice; no round 3', goalSteps.length === 5 && roundOf(goalSteps[3], 2) && projections(goalSteps[3]).length === 2 && goalSteps.every(step => !roundOf(step, 3)), `${goalSteps.length} goal-agent request(s); notices per request: ${goalSteps.map(step => projections(step).length).join(', ')}`],
  ['goal (c): with the evidence present the gate allows complete in round 2; the goal ends complete and disarmed after 2 rounds', goalGates.length === 2 && goalGates[1].decision === 'allow' && goalCompleted?.isError !== true && goalCompleted?.text.includes('"phase":"complete"') === true && goalFinal?.goal?.phase === 'complete' && goalFinal.goal.roundsStarted === 2 && goalFinal.goal.activation === 'disarmed' && goalRunResult?.text.includes('"phase":"complete"') === true && goalRun.status === 0 && pluginStderrClean('glm-goal'), `${JSON.stringify(goalFinal ?? null).slice(0, 160)}; exit ${goalRun.status}`],
  ['goal (headless): the one-shot runner exits at its agent\'s first quiescent idle, so an armed goal created in the task turn gets no round', headlessCreated?.isError !== true && headlessCreated?.text.includes('"activation":"armed"') === true && headlessGoal.steps.length === 2 && headlessGoal.steps.every(step => roundMessages(step).length === 0) && (headlessGoal.status === 0 || (headlessGoal.status === 1 && stdoutOf('goal-headless').trim() === 'Goal created.' && !/^dsh:\s+\S+:/m.test(stderrOf('goal-headless')))) && pluginStderrClean('goal-headless'), `exit ${headlessGoal.status}, ${headlessGoal.steps.length} step(s); ${(headlessCreated?.text ?? 'no tool result').slice(0, 80)}`],
  ['rules: the row ships enabled since the rules-loops merge: the boot scenarios list it in effect on both routes', glmHealth.rules?.status === ACTED && plainHealth.rules?.status === ACTED, `${healthLine(glmHealth, 'rules')}; ${healthLine(plainHealth, 'rules')}`],
  ['rules-peak: the row, enabled by the overlay in a scratch git workspace, boots on the GLM route, runs the five scripted steps and exits clean with nothing from it on stderr', rulesGlm.ready && rulesPeak.status === 0 && rulesPeak.steps.length === 5 && pluginStderrClean('rules-peak'), `exit ${rulesPeak.status}, ${rulesPeak.steps.length} step(s), git ${rulesGlm.ready}; ${rulesStderr.split('\n').find(line => line.includes('rules')) ?? 'no stderr line mentions rules'}`],
  ['rules-peak: without a choice the project is at the factory level reduce: the command says so, and in the peak the service gives the cap of one GLM subagent and the hold until 18:00', rulesPeak.steps[1]?.command?.kind === 'success' && rulesPeak.steps[1].command.text.startsWith(`高峰模式：少做（出厂默认）。现在是高峰，到 ${clockText(PEAK_END, rulesPeak.steps[1].clock)}。`) && isDeepStrictEqual(rulesPeak.steps[1].peakMode, { state: { level: 'reduce', origin: 'default', peak: true, until: PEAK_END, glmWorkerCap: 1 }, hold: { level: 'reduce', until: PEAK_END } }), JSON.stringify(rulesPeak.steps[1]?.peakMode ?? null)],
  ['rules-peak: /rules peak 不做 as the person: the reply names the level, the service gives the person\'s choice with no cap and the hold of the stop level', rulesPeak.steps[3]?.command?.kind === 'success' && rulesPeak.steps[3].command.text.startsWith('高峰模式改成了「不做」') && rulesPeak.steps[3].peakMode?.state?.level === 'stop' && rulesPeak.steps[3].peakMode.state.origin === 'human' && rulesPeak.steps[3].peakMode.state.peak === true && rulesPeak.steps[3].peakMode.state.glmWorkerCap === undefined && isDeepStrictEqual(rulesPeak.steps[3].peakMode.hold, { level: 'stop', until: PEAK_END }), JSON.stringify(rulesPeak.steps[3]?.peakMode ?? null)],
  ['rules-page: rules-peak: after /rules peak 不做 the page data says the stop level, chosen by the person, and that it is peak now (the probe clock\'s Wednesday 15:00)', peakStopPage?.peak.level === 'stop' && peakStopPage.peak.origin === 'human' && peakStopPage.peak.now === true && peakStopPage.peak.applies === true, pageLook(peakStopPage)],
  ['rules-peak: /rules peak 无影响 leaves no cap and no hold', rulesPeak.steps[4]?.command?.kind === 'success' && rulesPeak.steps[4].peakMode?.state?.level === 'inform' && rulesPeak.steps[4].peakMode.state.peak === true && rulesPeak.steps[4].peakMode.state.glmWorkerCap === undefined && rulesPeak.steps[4].peakMode.hold === null, JSON.stringify(rulesPeak.steps[4]?.peakMode ?? null)],
  ['rules-peak: the main agent is held on no level: its Read ran under the factory level and again under 不做 in the peak', [2, 4].every(index => { const result = lastToolResult(rulesPeak.steps[index]); return result !== undefined && result.isError !== true }), [2, 4].map(index => lastToolResult(rulesPeak.steps[index])?.text?.slice(0, 40) ?? 'no result').join(' | ')],
  ['rules-peak: the choice is in the repository file and in the project\'s journal (two person\'s writes), and nothing is written in the scenario\'s user-level directory', rulesFile?.peakMode?.level === 'inform' && isDeepStrictEqual(rulesRecords.map(record => [record.op, record.actor, record.from, record.to]), [['peak-mode-set', 'human', 'reduce', 'stop'], ['peak-mode-set', 'human', 'stop', 'inform']]) && !existsSync(join(runDir, 'rules-peak', 'dsh-home', 'glm-hourness', 'rules')), `${JSON.stringify(rulesFile ?? null)}; ${rulesRecords.length} record(s)`],
  ['rules-peak: /glm-status lists the rules row in effect with the level in force at that step and the clock', rulesHealth.rules?.status === ACTED && rulesHealth.rules.package === 'dsh-hourness' && rulesHealth.rules.reason.includes('高峰模式 不做（你选的）；现在是高峰') && grouped(rulesHealth), healthLine(rulesHealth, 'rules') + ` (${rulesHealth.rules?.reason ?? ''})`],
  ['rules-peak: rules_show at the shifted clock lists the default rule with the end of the peak, and the peak line', peakShown?.isError !== true && peakShown?.text.includes('builtin:glm-peak-pricing') === true && peakShown.text.includes(`GLM peak hours until ${PEAK_END_HM}`) && peakShown.text.includes('GLM peak: now'), (peakShown?.text ?? 'no result').slice(0, 300)],
  ['rules-peak: the GLM package\'s reminder is in every request exactly once, and the board\'s reminder neither repeats its sentences nor says keep working or postpone', rulesPeak.steps.every(step => peakNotices(step).length === 1) && peakTexts.length === 1 && peakSentences.every(sentence => !peakTexts[0].includes(sentence)) && !/keep working|postpone|charged at the full credit rate/i.test(peakTexts[0] ?? ''), `${rulesPeak.steps.map(step => peakNotices(step).length).join(', ')} | ${peakTexts.join(' // ')}`],
  ['rules-peak: the main agent\'s first request after /wish starts the board\'s reminder with the peak line of the factory level: reduce, the default, one GLM subagent', peakTexts[0] === REDUCE_LINE, JSON.stringify(peakTexts)],
  ['rules-peak: the line is said once while nothing changes, and again with the new level after 不做', rulesPeak.steps.slice(1, 4).every(step => boardTexts(step).length === 1) && boardTexts(rulesPeak.steps[4]).length === 2 && boardTexts(rulesPeak.steps[4])[1].startsWith(STOP_LINE_START), rulesPeak.steps.map(step => boardTexts(step).length).join(', ')],
  ['rules-peak: the first GLM request carries exactly one peak reminder, worded by the factory level with the cap of one GLM subagent, and the two level changes leave that one notice as it was', REDUCE_NOTICE.includes('at most 1 GLM subagent') && rulesPeak.steps.length === 5 && rulesPeak.steps.every(step => peakNotices(step).length === 1 && peakNotices(step)[0].text === REDUCE_NOTICE), `${rulesPeak.steps.map(step => peakNotices(step).length).join('/')} notice(s): ${(peakNotices(rulesPeak.steps[0])[0]?.text ?? '').slice(0, 100).replace(/\n/g, ' ')}`],
  ['rules-peak: at the factory level at 15:00 the main agent\'s request after /wish carries both notices, and they do not contradict each other: the GLM package\'s is the reduce text without information only, keep working or postpone; the board\'s says neither keep working nor postpone and repeats no sentence of PEAK_REMINDER_TEXT', reduceReminders.length === 1 && reduceReminders[0].text === REDUCE_NOTICE && !/information only|keep working|postpone/i.test(reduceReminders[0].text) && reduceBoard.length >= 1 && reduceBoard.every(text => !/keep working|postpone/i.test(text) && peakSentences.every(sentence => !text.includes(sentence))), `${reduceReminders.length} reminder(s), ${reduceBoard.length} board notice(s): ${(reduceReminders[0]?.text ?? '').slice(0, 80).replace(/\n/g, ' ')} // ${(reduceBoard[0] ?? '').slice(0, 80).replace(/\n/g, ' ')}`],
  ['rules-stop-notice: with the level set to 不做 by the person before the run, the row boots on the GLM route, runs both scripted steps and exits clean with nothing from the packages on stderr', rulesStopNoticeProject.ready && rulesStopNoticeSet?.ok === true && rulesStopNotice.status === 0 && rulesStopNotice.steps.length === 2 && quiet('rules-stop-notice') && pluginStderrClean('rules-stop-notice'), `exit ${rulesStopNotice.status}, ${rulesStopNotice.steps.length} step(s), git ${rulesStopNoticeProject.ready}, write ${rulesStopNoticeSet?.ok === true ? 'ok' : JSON.stringify(rulesStopNoticeSet ?? null)}`],
  ['rules-stop-notice: at the first request the service gives the person\'s stop in the peak, with no cap and the hold of the stop level', rulesStopNotice.steps[0]?.peakMode?.state?.level === 'stop' && rulesStopNotice.steps[0].peakMode.state.origin === 'human' && rulesStopNotice.steps[0].peakMode.state.peak === true && rulesStopNotice.steps[0].peakMode.state.glmWorkerCap === undefined && isDeepStrictEqual(rulesStopNotice.steps[0].peakMode.hold, { level: 'stop', until: PEAK_END }), JSON.stringify(rulesStopNotice.steps[0]?.peakMode ?? null)],
  ['rules-stop-notice: the first GLM request carries exactly one peak reminder with the stop text, and the next request carries that one again', rulesStopNotice.steps.length === 2 && rulesStopNotice.steps.every(step => peakNotices(step).length === 1 && peakNotices(step)[0].text === STOP_NOTICE), `${rulesStopNotice.steps.map(step => peakNotices(step).length).join('/')} notice(s): ${(peakNotices(rulesStopNotice.steps[0])[0]?.text ?? '').slice(0, 100).replace(/\n/g, ' ')}`],
  ['rules-stop-notice: the stop text says the main agent is not held, and has none of the words that would tell it to stop, wait or hold its answers', STOP_NOTICE.includes('The main agent is not held on any level: it keeps answering the human and working.') && STOP_NOTICE.endsWith('Do not switch models or plans unless the user asks.\n</system-reminder>') && FORBIDDEN_REMINDER_WORDS.every(word => !STOP_NOTICE.includes(word) && !REDUCE_NOTICE.includes(word)), FORBIDDEN_REMINDER_WORDS.filter(word => STOP_NOTICE.includes(word) || REDUCE_NOTICE.includes(word)).join(', ') || 'none present'],
  ['rules-stop-notice: the main agent is held on no level: its Read ran under 不做 in the peak and the reply was produced', lastToolResult(rulesStopNotice.steps[1]) !== undefined && lastToolResult(rulesStopNotice.steps[1]).isError !== true && rulesStopNotice.status === 0, lastToolResult(rulesStopNotice.steps[1])?.text?.slice(0, 40) ?? 'no result'],
  ['rules-peak-hourness: with only the orchestration package there is no pricing service: the person\'s choice is kept, no peak is known, there is no cap and no hold, and the command says why', rulesPeakAlone.status === 0 && aloneState !== undefined && aloneState !== null && aloneState.level === 'stop' && aloneState.origin === 'human' && !('peak' in aloneState) && !('glmWorkerCap' in aloneState) && !('until' in aloneState) && rulesPeakAlone.steps[0].peakMode.hold === null && rulesPeakAlone.steps[0].command?.text.includes('读不到是不是高峰（没有计价服务（GLM 通道包未装，或它的 glm-login 行未启用））') === true, JSON.stringify(rulesPeakAlone.steps[0]?.peakMode ?? null)],
  ['rules-page: rules-peak-hourness: without the GLM package the page data says the peak hours do not apply, has no rules/peak item, and keeps the level the person chose', hournessOnlyPage?.peak.applies === false && hournessOnlyPage.peak.now === undefined && pageItem(hournessOnlyPage, 'rules/peak') === undefined && hournessOnlyPage.peak.level === 'stop' && hournessOnlyPage.peak.origin === 'human', pageLook(hournessOnlyPage)],
  ['glm-rules: the row boots on the GLM route with the rules file of the clone, runs its four steps and exits clean with nothing from it on stderr', glmRulesProject.ready && glmRules.status === 0 && glmRules.steps.length === 4 && pluginStderrClean('glm-rules'), `exit ${glmRules.status}, ${glmRules.steps.length} step(s), git ${glmRulesProject.ready}; ${stderrOf('glm-rules').split('\n').find(line => line.includes('rules')) ?? 'no stderr line mentions rules'}`],
  ['glm-rules: the command the block rule names is refused with the rule\'s four-part text, so it never ran', lastToolResult(glmRules.steps[1])?.isError === true && /^Error: You tried to run "Write-Output rules-probe-blocked"\.\nBoundary: Rule r-probe-block "Probe word" \(set by the human at [^)]+, until lifted\) blocks it now\.\nRight path: .+\nException: /.test(lastToolResult(glmRules.steps[1])?.text ?? ''), lastToolResult(glmRules.steps[1])?.text?.slice(0, 160) ?? 'no result'],
  ['glm-rules: that refusal is in the violation journal as rules:r-probe-block, enforced, on the dialect route', rulesRecordOf(glmRulesRecords, 'rules:r-probe-block')?.mode === 'enforce' && rulesRecordOf(glmRulesRecords, 'rules:r-probe-block').effect === 'block' && rulesRecordOf(glmRulesRecords, 'rules:r-probe-block').scope === 'dialect' && rulesRecordOf(glmRulesRecords, 'rules:r-probe-block').tool === 'Bash', JSON.stringify(rulesRecordOf(glmRulesRecords, 'rules:r-probe-block') ?? null).slice(0, 200)],
  ['glm-rules: a file tool writing into the rules directory is refused by rules:files-only, the file is as it was and the refusal is journaled', lastToolResult(glmRules.steps[2])?.isError === true && (lastToolResult(glmRules.steps[2])?.text ?? '').includes('Rule rules:files-only') && readFileSync(glmRulesProject.rulesFile, 'utf8') === GATE_RULES_FILE && rulesRecordOf(glmRulesRecords, 'rules:files-only')?.mode === 'enforce', lastToolResult(glmRules.steps[2])?.text?.slice(0, 160) ?? 'no result'],
  ['glm-rules: a command no rule names runs', lastToolResult(glmRules.steps[3])?.isError !== true && (lastToolResult(glmRules.steps[3])?.text ?? '').includes('rules-probe-allowed'), lastToolResult(glmRules.steps[3])?.text?.slice(0, 80) ?? 'no result'],
  ['glm-rules: the first request carries the board\'s reminder of the rule that only informs, no request carries another (nothing changed), and the guard section stays the one sentence (the board teaches through its refusals and reminders, it declares no line)', glmRules.steps.every(step => boardTexts(step).length === 1) && boardTexts(glmRules.steps[0])[0]?.includes('[inform, not checked] r-probe-note: "Probe note" (set by the human)') === true && !boardTexts(glmRules.steps[0])[0].includes('r-probe-block') && glmRules.steps.every(step => step.system.includes(GUARD_SECTION) && step.system.includes('A rules board set by the human') === false), `${glmRules.steps.map(step => boardTexts(step).length).join(', ')} board message(s) per request; declared ${glmRules.steps.filter(step => step.system.includes(GUARD_SECTION)).length}/${glmRules.steps.length}`],
  ['glm-rules: /glm-status lists the rules row in effect with the rules of the person counted, and nothing is written in the scenario\'s user-level directory', glmRulesHealth.rules?.status === ACTED && glmRulesHealth.rules.reason.includes('2 条你设的规则生效') && !existsSync(join(runDir, 'glm-rules', 'dsh-home', 'glm-hourness', 'rules')), healthLine(glmRulesHealth, 'rules') + ` (${glmRulesHealth.rules?.reason ?? ''})`],
  ['rules-page: glm-rules: the workspace\'s .llm/rules/view.json is there and parses with the panel\'s reader', glmRulesPage !== undefined, typeof glmRules.steps[3]?.rulesView === 'string' ? glmRules.steps[3].rulesView.slice(0, 120) : String(glmRules.steps[3]?.rulesView ?? 'not recorded')],
  ['rules-page: glm-rules: rules:files-only has a denial in the last 7 days, and the newest of its last five is that rule', (pageCode(glmRulesPage, 'rules:files-only')?.denials7d ?? 0) >= 1 && pageCode(glmRulesPage, 'rules:files-only')?.last[0]?.rule === 'rules:files-only', JSON.stringify(pageCode(glmRulesPage, 'rules:files-only') ?? null).slice(0, 200)],
  ['rules-page: glm-rules: the person\'s rule r-probe-block has one blocked call in 7 days and none only noted', glmRulesPage?.rules.find(rule => rule.id === 'r-probe-block')?.enforce7d === 1 && glmRulesPage.rules.find(rule => rule.id === 'r-probe-block')?.record7d === 0, JSON.stringify(glmRulesPage?.rules.map(rule => [rule.id, rule.enforce7d, rule.record7d]) ?? null)],
  ['rules-page: glm-rules: the items hold rules/denials and rules/lifts, and the text of rules/peak is the first line of the 面板 section of the same run\'s /hourness', pageItem(glmRulesPage, 'rules/denials') !== undefined && pageItem(glmRulesPage, 'rules/lifts') !== undefined && glmPanel !== '' && pageItem(glmRulesPage, 'rules/peak')?.text === glmPanel.split('\n')[0], `${pageLook(glmRulesPage)} | ${pageItem(glmRulesPage, 'rules/peak')?.text ?? 'no rules/peak'} | ${glmPanel.split('\n')[0]}`],
  ['non-glm-rules: the row boots on the non-GLM route with the rules file of the clone, runs its five steps and exits clean with nothing from it on stderr', nonGlmRulesProject.ready && nonGlmRules.status === 0 && nonGlmRules.steps.length === 5 && pluginStderrClean('non-glm-rules'), `exit ${nonGlmRules.status}, ${nonGlmRules.steps.length} step(s), git ${nonGlmRulesProject.ready}; ${stderrOf('non-glm-rules').split('\n').find(line => line.includes('rules')) ?? 'no stderr line mentions rules'}`],
  ['non-glm-rules: the blocked command is refused and journaled as rules:r-probe-block on a route the dialect did not claim', lastToolResult(nonGlmRules.steps[1])?.isError === true && (lastToolResult(nonGlmRules.steps[1])?.text ?? '').includes('Rule r-probe-block "Probe word"') && rulesRecordOf(nonGlmRulesRecords, 'rules:r-probe-block')?.scope === 'other' && rulesRecordOf(nonGlmRulesRecords, 'rules:r-probe-block').tool === 'pwsh', lastToolResult(nonGlmRules.steps[1])?.text?.slice(0, 160) ?? 'no result'],
  ['non-glm-rules: a file tool writing into the project\'s .llm/rules/ is refused by rules:files-only and nothing is written', lastToolResult(nonGlmRules.steps[2])?.isError === true && (lastToolResult(nonGlmRules.steps[2])?.text ?? '').includes('Rule rules:files-only') && !stateWritten && rulesRecordOf(nonGlmRulesRecords, 'rules:files-only')?.scope === 'other', lastToolResult(nonGlmRules.steps[2])?.text?.slice(0, 160) ?? 'no result'],
  ['non-glm-rules: rules_show, in the real runtime, lists the rules in force for the caller, the signals and the peak mode', lastToolResult(nonGlmRules.steps[3])?.isError !== true && /^Rules board of ws\./.test(lastToolResult(nonGlmRules.steps[3])?.text ?? '') && /\] r-probe-block: /.test(lastToolResult(nonGlmRules.steps[3])?.text ?? '') && /\] r-probe-note: /.test(lastToolResult(nonGlmRules.steps[3])?.text ?? '') && (lastToolResult(nonGlmRules.steps[3])?.text ?? '').includes('Peak mode:'), lastToolResult(nonGlmRules.steps[3])?.text?.slice(0, 200) ?? 'no result'],
  ['non-glm-rules: a command no rule names runs, every request carries the one reminder of the rule that only informs, and /glm-status lists the row in effect', lastToolResult(nonGlmRules.steps[4])?.isError !== true && (lastToolResult(nonGlmRules.steps[4])?.text ?? '').includes('rules-probe-allowed') && nonGlmRules.steps.every(step => boardTexts(step).length === 1) && boardTexts(nonGlmRules.steps[0])[0]?.includes('r-probe-note') === true && nonGlmRulesHealth.rules?.status === ACTED && !existsSync(join(runDir, 'non-glm-rules', 'dsh-home', 'glm-hourness', 'rules')), healthLine(nonGlmRulesHealth, 'rules') + ` (${nonGlmRulesHealth.rules?.reason ?? ''})`],
  ['rules-page: non-glm-rules: on the non-GLM route the page data parses, counts the refusal of r-probe-block (scope other) as its one blocked call, and rules:files-only as a denial', nonGlmRulesPage?.rules.find(rule => rule.id === 'r-probe-block')?.enforce7d === 1 && (pageCode(nonGlmRulesPage, 'rules:files-only')?.denials7d ?? 0) >= 1, `${pageLook(nonGlmRulesPage)} | ${JSON.stringify(nonGlmRulesPage?.rules.map(rule => [rule.id, rule.enforce7d]) ?? null)}`],
  ['rules-queue: the row boots on the GLM route at the peak clock with a queue rule in the clone\'s rules file, runs its five steps and exits clean with nothing from it on stderr', queueProject.ready && rulesQueue.status === 0 && rulesQueue.steps.length === 5 && pluginStderrClean('rules-queue'), `exit ${rulesQueue.status}, ${rulesQueue.steps.length} step(s), git ${queueProject.ready}; ${stderrOf('rules-queue').split('\n').find(line => line.includes('rules')) ?? 'no stderr line mentions rules'}`],
  ['rules-queue: the call the rule names is refused with the ticket number and the four parts, so it never ran; the same call again gets the same text under the same ticket', QUEUE_REFUSAL.test(lastToolResult(rulesQueue.steps[1])?.text ?? '') && lastToolResult(rulesQueue.steps[2])?.text === lastToolResult(rulesQueue.steps[1])?.text && lastToolResult(rulesQueue.steps[1]).isError === true, lastToolResult(rulesQueue.steps[1])?.text?.slice(0, 200) ?? 'no result'],
  ['rules-queue: the board kept one ticket, journaled both refusals as queue lines naming it, and opened it as the harness', isDeepStrictEqual(Object.keys(queueState?.tickets ?? {}), ['q-1']) && queueState.tickets['q-1'].tool === 'pwsh' && queueState.tickets['q-1'].rules.join() === 'r-probe-queue' && queueRecords.filter(record => record.rule === 'rules:r-probe-queue' && record.effect === 'queue' && record.mode === 'enforce' && record.ticket === 'q-1').length === 2 && queueJournal.find(record => record.op === 'ticket-open')?.actor === 'harness', JSON.stringify(queueState?.tickets ?? null).slice(0, 200)],
  ['rules-queue: the person lifts the rule through the real /rules handler mid-step, and the session is told once: the next request carries the wake message and the one before did not', rulesQueue.steps[2]?.command?.kind === 'success' && wakeMessages(rulesQueue.steps[2]).length === 0 && wakeMessages(rulesQueue.steps[3]).length === 1 && queueWake.test(wakeMessages(rulesQueue.steps[3])[0].text) && wakeMessages(rulesQueue.steps.at(-1)).length === 1, wakeMessages(rulesQueue.steps[3])[0]?.text ?? `no wake in request 4; command: ${JSON.stringify(rulesQueue.steps[2]?.command ?? null).slice(0, 120)}`],
  ['rules-queue: the call again runs, and the ticket it waited on is done', lastToolResult(rulesQueue.steps[4])?.isError !== true && (lastToolResult(rulesQueue.steps[4])?.text ?? '').includes('rules-probe-queued') && queueState?.tickets?.['q-1']?.state === 'done', `${lastToolResult(rulesQueue.steps[4])?.text?.slice(0, 80) ?? 'no result'}; ticket ${queueState?.tickets?.['q-1']?.state ?? 'missing'}`],
  ['rules-queue: the request carries the reminder exactly when something changed: the rule that informs, then with the open ticket, then with it cleared, then the rule alone again', isDeepStrictEqual(rulesQueue.steps.map(step => boardTexts(step).length), [1, 2, 2, 3, 4]) && consecutiveDiffer(boardTexts(rulesQueue.steps.at(-1))) && boardTexts(rulesQueue.steps.at(-1))[1].includes('Your open tickets: q-1 pwsh "Write-Output rules-probe-queued" (deferred since') && boardTexts(rulesQueue.steps.at(-1))[2].includes('(cleared at') && boardTexts(rulesQueue.steps.at(-1))[3] === boardTexts(rulesQueue.steps.at(-1))[0], rulesQueue.steps.map(step => boardTexts(step).length).join(', ')],
  ['rules-queue: nothing is written in the scenario\'s user-level directory', !existsSync(join(runDir, 'rules-queue', 'dsh-home', 'glm-hourness', 'rules')), ''],
  ['rules-peak-wake: the row boots on the GLM route with the first rule of M6 design 7.3 in the clone\'s rules file, runs its four steps and exits clean with nothing from it on stderr', wakeProject.ready && rulesPeakWake.status === 0 && rulesPeakWake.steps.length === 4 && pluginStderrClean('rules-peak-wake'), `exit ${rulesPeakWake.status}, ${rulesPeakWake.steps.length} step(s), git ${wakeProject.ready}; ${stderrOf('rules-peak-wake').split('\n').find(line => line.includes('rules')) ?? 'no stderr line mentions rules'}`],
  ['rules-peak-wake: after the shift to 17:59:30, npm run calibrate is refused before 18:00 with ticket q-1 and the end of the peak, so the calibrate script never ran', wakeRefusal?.isError === true && wakeRefusal.text.startsWith('Error: You tried to run "npm run calibrate".') && wakeRefusal.text.includes('Deferred as ticket q-1.') && wakeRefusal.text.includes(`defers it while glm-peak is true until ${PEAK_END_HM}.`) && !wakeRefusal.text.includes(PEAK_WAKE_CALIBRATE_WORD) && rulesPeakWake.steps[1]?.clock >= Date.parse(PEAK_WAKE_SHIFT) && rulesPeakWake.steps[2]?.clock < LOOPS_PEAK_END_MS, `clocks ${rulesPeakWake.steps.map(step => Number.isFinite(step.clock) ? new Date(step.clock).toISOString() : 'none').join(', ')}; ${wakeRefusal?.text?.slice(0, 240) ?? 'no result'}`],
  ['rules-peak-wake: the request after the refusal carries the board\'s reminder with the open ticket and the end of the peak', wakeTicketItem?.includes(`, until ${PEAK_END_HM})`) === true, JSON.stringify(boardTexts(rulesPeakWake.steps[2]))],
  ['rules-peak-wake: after 18:00 the re-judgement clears the ticket and the running agent is told once, with the time the peak ended; when the run ends the row cancels the cleared ticket of the ended session (rc.1 headless lets the row see the root session end, docs/FACTS.md §3), with clearedAt before closedAt', wakeMessages(rulesPeakWake.steps[2]).length === 0 && wakeMessages(rulesPeakWake.steps[3]).length === 1 && wakeMessages(rulesPeakWake.steps[3])[0].text === PEAK_WAKE_TEXT && rulesPeakWake.steps[3]?.clock >= LOOPS_PEAK_END_MS && peakWakeTicket?.state === 'cancelled' && typeof peakWakeTicket?.clearedAt === 'string' && typeof peakWakeTicket?.closedAt === 'string' && peakWakeTicket.clearedAt < peakWakeTicket.closedAt && peakWakeTicket.rules.join() === OFFPEAK_CREDIT_RUNS.id, `${wakeMessages(rulesPeakWake.steps[3])[0]?.text ?? 'no wake in request 4'}; ticket ${JSON.stringify(peakWakeTicket ?? null).slice(0, 160)}`],
  ['rules-peak-wake: nothing is written in the scenario\'s user-level directory', !existsSync(join(runDir, 'rules-peak-wake', 'dsh-home', 'glm-hourness', 'rules')), ''],
  // The scripted main agent takes six steps; the wake for the cleared ticket
  // rides the sixth (the scripted done step) when the board delivered it in
  // time, and opens one more request when it arrived after the scripted end —
  // the driver then delivers the wake and the provider answers the terminal
  // step. Both endings occur (2026-12-02 artifacts, green run 02-28-05Z
  // main 6, red run 01-11-32Z main 7 with the wake in the 7th); the envelope
  // is the observed one, not a design limit; a third shape reopens it.
  ['rules-handover: a one-off subagent makes the call the rule names, is refused with the ticket and the text for a subagent, hands back and ends', handoverProject.ready && rulesHandover.status === 0 && pluginStderrClean('rules-handover') && handoverStarted !== undefined && handoverMain.length >= 6 && handoverMain.length <= 7 && handoverChild.length === 2 && lastToolResult(handoverChild[1])?.isError === true && (lastToolResult(handoverChild[1])?.text ?? '').includes('Deferred as ticket q-1.') && (lastToolResult(handoverChild[1])?.text ?? '').includes('stop and report ticket q-1 in your handoff; the agent that dispatched you is told when it clears.'), `exit ${rulesHandover.status}, main ${handoverMain.length} request(s), child ${handoverChild.length}; ${lastToolResult(handoverChild[1])?.text?.slice(0, 120) ?? 'no refusal'}`],
  ['rules-handover: the ticket went to the agent that dispatched the subagent (the subagent kept in handedFrom), before the person lifted the rule; the run end adds the cancellation ticket-update (rc.1 headless lets the row see the root session end, docs/FACTS.md §3)', handoverTicket?.sessionId === handoverStarted?.parentId && handoverTicket?.handedFrom?.sessionId === handoverStarted?.childId && isDeepStrictEqual(handoverJournal.filter(record => record.op !== 'base').map(record => [record.op, record.actor]), [['ticket-open', 'harness'], ['ticket-handover', 'harness'], ['rule-lift', 'human'], ['ticket-update', 'harness'], ['ticket-update', 'harness']]), `${JSON.stringify(handoverTicket ?? null).slice(0, 200)}; ${handoverJournal.map(record => record.op).join(' > ')}; ${handoverJournal.find(record => record.op === 'ticket-handover')?.reason ?? 'no hand-over'}`],
  // The wake is pinned by shape, not by request number: nothing in the
  // scripted requests before the done step, told once, exact text, in the
  // session's last request (each request carries the whole history, so the
  // count in the last request is the session's total — the comment above
  // rules-peak-stop's stopWakesPerRequest). Which request that is depends on
  // when the board's wake landed relative to the scripted end, the race the
  // envelope above allows for.
  ['rules-handover: after the person lifts the rule the main agent is told once, with the text for a ticket handed over from a subagent that has ended', handoverMain.length >= 6 && handoverMain.length <= 7 && handoverMain.slice(0, handoverScripted).every(step => wakeMessages(step).length === 0) && wakeMessages(handoverMain.at(-1)).length === 1 && new RegExp(`^\\[rules board\\] Ticket q-1 cleared: rule r-probe-queue was lifted by the human\\. Subagent "${handoverStarted?.childId.slice(-8)}" was deferred on pwsh "Write-Output rules-probe-queued" and has ended\\. Dispatch the task again or run the call yourself; a new dispatch of the same call reuses q-1\\.$`).test(wakeMessages(handoverMain.at(-1))[0].text) && handoverTicket?.state === 'cancelled' && typeof handoverTicket?.clearedAt === 'string' && typeof handoverTicket?.closedAt === 'string' && handoverTicket.clearedAt < handoverTicket.closedAt, `${wakeMessages(handoverMain.at(-1))[0]?.text ?? 'no wake in the last request'}; wake(s) in the scripted requests 0-${handoverScripted - 1}: ${handoverMain.slice(0, handoverScripted).reduce((total, step) => total + wakeMessages(step).length, 0)}`],
  ['rules-handover: the main agent\'s requests carry the reminder only when it changed, and it names the ticket handed over from the subagent', handoverMain.length >= 6 && handoverMain.length <= 7 && boardTexts(handoverMain[0]).length === 1 && boardTexts(handoverMain.at(-1)).length === 3 && consecutiveDiffer(boardTexts(handoverMain.at(-1))) && boardTexts(handoverMain.at(-1)).some(text => text.includes('handed over from subagent') && text.includes('Do not dispatch these tasks again before their tickets clear.')), handoverMain.map(step => boardTexts(step).length).join(', ')],
  ['rules-handover: nothing is written in the scenario\'s user-level directory', !existsSync(join(runDir, 'rules-handover', 'dsh-home', 'glm-hourness', 'rules')), ''],
  ['rules-script: the run exits clean; the person approves both script rules through the real handler, each first accept showing the script whole and the second taking effect', scriptProject.ready && rulesScript.status === 0 && pluginStderrClean('rules-script') && rulesScript.steps.length === 11 && scriptAccepts.length === 4 && scriptAccepts.every((command, index) => command.kind === 'success' && (command.text ?? '').includes(index % 2 === 0 ? '这条提议还没有生效' : '生效了')), `exit ${rulesScript.status}, ${rulesScript.steps.length} step(s), git ${scriptProject.ready}; accepts ${scriptAccepts.map(command => command.kind).join(', ')}`],
  ['rules-script: both script rules are in force with the approval recorded on this machine, and the board wrote the script files beside the rules file', scriptState?.scripts?.['r-script-block']?.approvedAt !== undefined && scriptState?.scripts?.['r-script-slow']?.approvedAt !== undefined && scriptState?.rules?.['r-script-block']?.status === 'active' && scriptState?.rules?.['r-script-slow']?.status === 'active' && existsSync(join(scriptProject.ws, 'docs', 'rules', 'scripts', 'r-script-block.mjs')) && existsSync(join(scriptProject.ws, 'docs', 'rules', 'scripts', 'r-script-slow.mjs')), `pins ${JSON.stringify(Object.keys(scriptState?.scripts ?? {}))}, rules ${JSON.stringify(Object.keys(scriptState?.rules ?? {})).slice(0, 120)}`],
  ['rules-script: the blocked command is refused with the script\'s own reason and journaled as an enforce block of rules:r-script-block', lastToolResult(rulesScript.steps[7])?.isError === true && (lastToolResult(rulesScript.steps[7])?.text ?? '').includes('which blocked the call: "the probe script forbids this word"') && rulesRecordOf(scriptRecords, 'rules:r-script-block')?.mode === 'enforce' && rulesRecordOf(scriptRecords, 'rules:r-script-block')?.effect === 'block', (lastToolResult(rulesScript.steps[7])?.text ?? 'no result').slice(0, 200)],
  ['rules-script: the slow command ran and printed its word: allowed by the rule\'s timeout setting while its script was still going', lastToolResult(rulesScript.steps[8])?.isError !== true && (lastToolResult(rulesScript.steps[8])?.text ?? '').includes('rules-probe-slow') && scriptRecords.every(record => !(record.rule === 'rules:r-script-slow' && record.mode === 'enforce')), (lastToolResult(rulesScript.steps[8])?.text ?? 'no result').slice(0, 120)],
  ['rules-script: the late verdict lands as a journal line with mode late, effect block, the script\'s record (exited, about 9 s) and the script\'s reason as the correction', scriptLate?.rule === 'rules:r-script-slow' && scriptLate?.effect === 'block' && scriptLate?.script?.outcome === 'exited' && typeof scriptLate?.script?.ms === 'number' && scriptLate.script.ms >= 8000 && typeof scriptLate?.script?.sha256 === 'string' && (scriptLate?.correction ?? '').includes('the probe slow script would block this'), JSON.stringify(scriptLate ?? null).slice(0, 220)],
  ['rules-script: the main agent is told on the spot: the request after the wait carries one Late block word naming the script, the timeout and what the script would have said, and no request carries a second', scriptLateByRequest.slice(0, 9).every(count => count === 0) && scriptLateByRequest[9] === 1 && scriptLateByRequest[10] === 1 && /^\[rules board\] Late block: rule r-script-slow's script /.test(scriptFirstLateWord?.text ?? '') && (scriptFirstLateWord?.text ?? '').includes('did not answer within 5 s on pwsh "Write-Output rules-probe-slow"') && (scriptFirstLateWord?.text ?? '').includes('would have blocked it: "the probe slow script would block this"'), `${scriptLateByRequest.join(', ')} word(s) per request; ${(scriptFirstLateWord?.text ?? 'none').slice(0, 160).replace(/\n/g, ' ')}`],
  ['rules-script: one rules.late-verdict event for the exited script, told, the late wait about 4 s', scriptVerdicts.length === 1 && scriptVerdicts[0]?.body?.rule === 'r-script-slow' && scriptVerdicts[0]?.body?.result === 'exited' && scriptVerdicts[0]?.body?.told === true && (scriptVerdicts[0]?.body?.afterMs ?? 0) >= 3000, JSON.stringify(scriptVerdicts.map(event => event.body))],
  ['rules-script: nothing is written in the scenario\'s user-level directory', !existsSync(join(runDir, 'rules-script', 'dsh-home', 'glm-hourness', 'rules')), ''],
  ['rules-peak-stop: the stop level in a GLM peak: the GLM main agent runs the probe tool, a subagent session with a goal is made, and the run exits clean with nothing from the row on stderr', stopProject.ready && rulesPeakStop.status === 0 && stopCreated?.origin === 'subagent' && lastToolResult(stopMain.at(-1))?.isError !== true && pluginStderrClean('rules-peak-stop'), `exit ${rulesPeakStop.status}, ${rulesPeakStop.steps.length} step(s), git ${stopProject.ready}; ${JSON.stringify(stopCreated ?? null)}; ${stderrOf('rules-peak-stop').split('\n').find(line => line.includes('rules')) ?? 'no stderr line mentions rules'}`],
  ['rules-peak-stop: the subagent\'s first tool call is refused with the ticket, the words of the stop level and the sentence that its goal is paused, so it never ran', stopChild.length >= 2 && lastToolResult(stopChild[1])?.isError === true && STOP_REFUSAL.test(lastToolResult(stopChild[1]).text), lastToolResult(stopChild[1])?.text ?? 'no result'],
  ['rules-peak-stop: V12, the goal is paused from inside the subagent\'s own tool call: the pause came while the agent ran, the same step finished (its next request has the refusal), and the turn ended on the paused goal', isDeepStrictEqual(stopOps.slice(0, 2).map(entry => [entry.operation, entry.status]), [['create', 'idle'], ['pause', 'running']]) && stopOps[1]?.goal?.phase === 'paused' && stopNote('stop-paused')?.ok === true && stopNote('stop-paused').status === 'idle', JSON.stringify(stopOps.map(entry => [entry.operation, entry.status, entry.goal?.phase, entry.goal?.roundsStarted]))],
  ['rules-peak-stop: no round starts while the peak holds: four seconds later the goal is still paused, the agent idle, and the round count the same (0.2.2-rc.3 drives no rounds on a delegated session, docs/FACTS.md §3)', stopNote('stop-held')?.status === 'idle' && stopNote('stop-held').goal?.phase === 'paused' && stopNote('stop-held').goal.roundsStarted === stopNote('stop-paused')?.goal?.roundsStarted && stopNote('stop-held').goal.roundsStarted === 0, JSON.stringify([stopNote('stop-paused')?.goal, stopNote('stop-held')?.goal])],
  ['rules-peak-stop: a subagent session that is not on GLM runs its call and has no ticket', stopNote('stop-plain')?.ok === true && stopPlain.length === 2 && lastToolResult(stopPlain[1])?.isError !== true && (lastToolResult(stopPlain[1])?.text ?? '').includes('rules-probe-plain') && isDeepStrictEqual(Object.keys(stopState?.tickets ?? {}), ['q-1']), `${stopPlain.length} request(s); ${(lastToolResult(stopPlain[1])?.text ?? 'no result').slice(0, 60)}; tickets ${JSON.stringify(Object.keys(stopState?.tickets ?? {}))}`],
  ['rules-peak-stop: /rules peak 无影响 as the person through the real handler: the goal is active again within 30 seconds, the subagent is woken at once (no driver round rides any of its requests on 0.2.2-rc.3) and is told to carry on in a step after the resume, and the main agent was never touched', stopNote('stop-lifted')?.result.kind === 'success' && stopOps.map(entry => entry.operation).slice(0, 3).join() === 'create,pause,resume' && Date.parse(stopOps[2]?.at) - Date.parse(stopNote('stop-lifted').at) < 30_000 && stopChild.length >= 4 && stopChild.every(step => roundMessages(step).length === 0) && stopWakesPerRequest[0].length === 0 && stopWakesPerRequest[1].length === 0 && stopWakeCount === 1 && stopWakesAt >= 2 && STOP_WAKE.test(stopWakesPerRequest[stopWakesAt][0].text) && stopMain.every(step => wakeMessages(step).length === 0), `${stopNote('stop-lifted')?.result.kind}; ${stopOps.map(entry => entry.operation).join()}; ${stopWakesPerRequest.map(wakes => wakes.length).join(', ')} wake(s) per request${stopWakesAt >= 0 ? `, wake at request ${stopWakesAt}` : ''}, ${stopWakeCount} in the session; ${stopWakesPerRequest.at(-1)?.map(message => message.text).join(' // ') || 'no wake in the session'}`],
  ['rules-peak-stop: after the lift the goal stays active with the host\'s disarm and the child\'s update_goal complete is refused, because 0.2.2-rc.3 grants completion authority only to a direct human turn (its dsh-goal refuses every session whose origin is subagent) or the exact goal round, and no round starts on a delegated session (docs/FACTS.md §3); the ticket is done with the goal and revision the pause made and the time the goal was resumed', stopNote('stop-final')?.ok === true && stopNote('stop-final').goal?.phase === 'active' && stopNote('stop-final').goal?.activation === 'disarmed' && (lastToolResult(stopChild.at(-1))?.text ?? '').includes('complete and blocked require a direct human turn or the current goal round') && stopState?.tickets?.['q-1']?.state === 'done' && stopState.tickets['q-1'].signature === 'any:builtin:glm-peak-stop' && stopState.tickets['q-1'].sessionId === stopCreated?.agentId && stopState.tickets['q-1'].pausedGoal?.id === stopCreated?.goal?.id && stopState.tickets['q-1'].pausedGoal.revision === stopOps[1]?.goal?.revision && typeof stopState.tickets['q-1'].resumedAt === 'string', `${JSON.stringify(stopNote('stop-final')?.goal ?? null)}; ${(lastToolResult(stopChild.at(-1))?.text ?? 'no result').slice(0, 140)}; ${JSON.stringify(stopState?.tickets?.['q-1'] ?? null)}`],
  ['rules-peak-stop: the journal has the ticket opened by the harness, the level changed by the person, and the ticket closed by the harness with its goal resumed, in that order; nothing is written in the scenario\'s user-level directory', isDeepStrictEqual(stopJournal.map(record => [record.op, record.actor]).filter(([op]) => op === 'ticket-open' || op === 'peak-mode-set' || op === 'ticket-update'), [['ticket-open', 'harness'], ['peak-mode-set', 'human'], ['ticket-update', 'harness']]) && !existsSync(join(runDir, 'rules-peak-stop', 'dsh-home', 'glm-hourness', 'rules')), JSON.stringify(stopJournal.map(record => [record.op, record.actor]))],
  // V13's way out has three shapes. The runner may stop the host before the
  // row unloads: the goal and the ticket stay as the stop made them (the
  // heartbeat file stays). The row may unload whole: the goal is resumed, the
  // resume written on the ticket, the heartbeat file gone. Or the release
  // lands in the teardown window, after the services the resume and the wake
  // go through have stopped: the re-judge releases the ticket (done, no
  // resume — the handed-over holder is no longer a subagent —, no goal
  // change), the row reports the missing agents service on stderr (its only
  // word there), and the heartbeat file is left. The third shape occurred on
  // 2026-12-02 (artifact glm-hourness-probe-2026-12-02T02-28-05Z) when the
  // batch's lanes loaded the machine; the person-visible contract holds — a
  // goal that cannot be resumed is the person's to resume, and the row says
  // so. Shapes beyond the three reopen the judgment.
  ['rules-peak-stop-exit: V13, the host exits with the goal paused at the stop level: the run is clean and the way out agrees with itself — a row that unloaded (its heartbeat file is gone) resumed the goal and wrote it on the ticket; a runner that left without unloading it left the goal and the ticket as the stop made them; or the release landed in the teardown window (ticket done with no resume, the row loud about the missing agents service, its heartbeat left behind)', stopExitProject.ready && rulesPeakStopExit.status === 0 && stopExitNotes.some(entry => entry.kind === 'stop-held' && entry.goal?.phase === 'paused') && ((stopExitUnloaded && typeof stopExitTicket?.resumedAt === 'string' && stopExitOps.includes('resume') && pluginStderrClean('rules-peak-stop-exit')) || (!stopExitUnloaded && stopExitTicket?.state === 'deferred' && stopExitTicket.resumedAt === undefined && stopExitOps.join() === 'create,pause' && pluginStderrClean('rules-peak-stop-exit')) || (!stopExitUnloaded && stopExitTicket?.state === 'done' && stopExitTicket.resumedAt === undefined && stopExitTicket.resumed === undefined && stopExitOps.join() === 'create,pause' && stopExitJournal.map(record => record.op).join('>') === 'ticket-open>ticket-handover>ticket-update' && stopExitJournal.some(record => record.op === 'ticket-update' && String(record.reason ?? '').includes('高峰不做结束')) && stopExitLoudAgents)), `unloaded ${stopExitUnloaded}; exit ${rulesPeakStopExit.status}; goal operations ${JSON.stringify(stopExitOps)}; ticket ${JSON.stringify(stopExitTicket ?? null)}; journal ${JSON.stringify(stopExitJournal.map(record => [record.op, record.reason ?? null]).slice(-3))}; stderr lines ${JSON.stringify(stopExitStderrLines).slice(0, 200)}`],
  ['loops: the row ships enabled since the rules-loops merge: the boot scenarios list it in effect on both routes', glmHealth.loops?.status === ACTED && plainHealth.loops?.status === ACTED, `${healthLine(glmHealth, 'loops')}; ${healthLine(plainHealth, 'loops')}`],
  ['lessons: the row ships enabled since the lessons enablement: without the overlay the boot scenarios list it loaded on both routes', glmHealth.lessons !== undefined && glmHealth.lessons.status !== '未加载' && plainHealth.lessons !== undefined && plainHealth.lessons.status !== '未加载', `${healthLine(glmHealth, 'lessons')}; ${healthLine(plainHealth, 'lessons')}`],
  ['transcript: the row ships enabled since the transcript enablement: without the overlay the boot scenarios list it loaded and not yet acting on both routes (it acts on a GLM compaction only)', [glmHealth, plainHealth].every(health => health.transcript?.status === IDLE && health.transcript.reason.startsWith('已加载；GLM 压缩时')), `${healthLine(glmHealth, 'transcript')}; ${healthLine(plainHealth, 'transcript')}`],
  ['loops: the row, enabled by the overlay in a scratch git clone that carries a person\'s entry file, boots, runs its four steps and exits clean with nothing from it on stderr', loopsBoard.ready && loops.status === 0 && loops.steps.length === 4 && pluginStderrClean('loops'), `exit ${loops.status}, ${loops.steps.length} step(s), git ${loopsBoard.ready}; ${stderrOf('loops').split('\n').find(line => line.includes('loops')) ?? 'no stderr line mentions loops'}`],
  ['loops: a file tool writing into docs/loops/ is refused by loops:files-only with the four-part text, the entry file is as it was, and the refusal is journaled as a plain denial (the gate\'s records carry no mode, G1)', lastToolResult(loops.steps[1])?.isError === true && LOOPS_DENIAL.test(lastToolResult(loops.steps[1]).text) && readFileSync(loopsBoard.entryFile, 'utf8') === LOOPS_ENTRY_TEXT && rulesRecordOf(loopsRecords, 'loops:files-only') !== undefined && rulesRecordOf(loopsRecords, 'loops:files-only')?.mode === undefined, lastToolResult(loops.steps[1])?.text?.slice(0, 200) ?? 'no result'],
  ['loops: a shell command writing into the project\'s .llm/loops/ is refused by the same rule, not by file-tools-only, and the board\'s change record does not carry what it wrote (the recorder\'s follow-up records carry a kind)', lastToolResult(loops.steps[2])?.isError === true && (lastToolResult(loops.steps[2])?.text ?? '').includes('Rule loops:files-only') && loopsJournalText !== '' && !loopsJournalText.split('\n').includes('probe') && loopsRecords.filter(record => record.rule === 'loops:files-only' && record.kind === undefined).length === 2, `${lastToolResult(loops.steps[2])?.text?.slice(0, 160) ?? 'no result'}; ${loopsRecords.filter(record => record.rule === 'loops:files-only').length} journal line(s) for the rule`],
  ['loops: the entry that only tells the main agent is taken in without an approval record: one adopt line by the harness, the file noted in repo-written.json, and view.json showing it as the agreed one', loopsAdopted.length === 1 && loopsAdopted[0].actor === 'harness' && loopsAdopted[0].via === 'repo' && /^[0-9a-f]{64}$/.test(loopsWritten?.[LOOPS_ENTRY_ID]?.fileSha256 ?? '') && loopsViewEntry?.source === 'person' && loopsViewEntry.state === 'ok' && (loopsView?.attention ?? ['none']).length === 0, `${loopsJournal.map(record => record.op).join(' > ') || 'no record'}; view ${JSON.stringify(loopsViewEntry ?? null)}; attention ${JSON.stringify(loopsView?.attention ?? null)}`],
  ['loops: the runtime directory stays out of git (.llm/ in the exclude file, its own .gitignore) and git status lists nothing after the board wrote', loopsIgnore === '*\n' && loopsExclude.split('\n').includes('.llm/') && loopsGitStatus === '', `ignore ${JSON.stringify(loopsIgnore)}; exclude ${JSON.stringify(loopsExclude.split('\n').filter(line => line.includes('llm')))}; status ${JSON.stringify(loopsGitStatus)}`],
  ['loops: the read of the entry file passes, /glm-status lists the row in effect, and the guard section stays the one sentence (the board declares no line)', lastToolResult(loops.steps[3])?.isError !== true && (lastToolResult(loops.steps[3])?.text ?? '').includes(LOOPS_ENTRY_ID) && loopsHealth.loops?.status === ACTED && loops.steps.every(step => step.system.includes(GUARD_SECTION) && step.system.includes('The loop board keeps the loops') === false), `${healthLine(loopsHealth, 'loops')} (${loopsHealth.loops?.reason ?? ''}); declared ${loops.steps.filter(step => step.system.includes(GUARD_SECTION)).length}/${loops.steps.length}`],
  ['loops: a headless host has no session controller, so the row says it runs no entry here, hands out no service, takes no run lock and writes nothing of the runtime, while its gate and its files work', (loopsHealth.loops?.reason ?? '').includes('这个进程不跑循环板（没有会话控制器）') && loopsRanNothing.length === 0 && loops.steps.every(step => step.system.includes(GUARD_SECTION)), `reason ${loopsHealth.loops?.reason ?? 'none'}; runtime files ${JSON.stringify(loopsRanNothing)}`],
  // Both gates of the row are installed on the real runtime from the day the row is enabled (d-code-rules-enforce). The three calls loops:schedule-tools judges cannot be made here: the headless template mounts neither dsh-schedule nor the session controller, so the reminder tools are not registered (loops design §10.2 V1; L2 covers the three in tests/loops-guard.spec.ts).
  ['loops: the row installs both of its gates and says so, and no reminder of the board can exist in a host without the schedule service', (loopsHealth.loops?.reason ?? '').includes('loops:files-only 与 loops:schedule-tools 已装上') && !(loopsHealth.loops?.reason ?? '').includes('定时服务'), `reason ${loopsHealth.loops?.reason ?? 'none'}`],
  ['loops-peak: the boot reached the provider and ran its steps clean', loopsPeak.steps.length >= 5 && loopsPeak.status === 0 && pluginStderrClean('loops-peak'), `exit ${loopsPeak.status}, ${loopsPeak.steps.length} step(s); ${stderrOf('loops-peak').split('\n').find(line => line.includes('loops')) ?? 'no stderr line mentions loops'}`],
  ['loops-peak: after the shifted clock crossed the peak\'s end, the board waked the idle main agent that worked in the peak once — one delivered run, whose reminder the woken request carries (a followup persists, so the turn the child\'s completion woke still carries it) and says the words of the table\'s row 10', loopsPeakRuns().filter(record => record.kind === 'loop-done' && record.entry === 'loops.peak-end' && record.outcome === 'delivered').length === 1 && loopsPeakNoticeSteps.length >= 1 && loopNotices(loopsPeakNoticeSteps[0])[0].text.includes('Work you moved to after peak can start now.') && loopsPeakNoticeSteps[0].clock > LOOPS_PEAK_END_MS, `${loopsPeakNoticeSteps.length} step(s) with the reminder at ${JSON.stringify(loopsPeakNoticeSteps.map(step => step.clock))}; runs ${JSON.stringify(loopsPeakRuns().filter(record => record.entry === 'loops.peak-end').map(record => [record.kind, record.outcome]))}`],
  ['loops-peak restart: the re-emitted end edge of the same peak is a duplicate, so no second reminder goes out after the restart, and the journal still carries the one delivered run', loopsPeakRestartNoticeSteps.length === 0 && loopsPeakRuns().some(record => record.kind === 'loop-duplicate' && record.key === `peak-changed:end:${LOOPS_PEAK_END}`) && loopsPeakRuns().filter(record => record.kind === 'loop-done' && record.entry === 'loops.peak-end').length === 1 && loopsPeakRestart.status === 0 && pluginStderrClean('loops-peak-restart'), `${loopsPeakRestartNoticeSteps.length} step(s) with a notice; duplicates ${loopsPeakRuns().filter(record => record.kind === 'loop-duplicate').length}; runs ${JSON.stringify(loopsPeakRuns().filter(record => record.entry === 'loops.peak-end').map(record => [record.kind, record.outcome]))}; exit ${loopsPeakRestart.status}`],
  ['loops-quota: the boot reached the provider and ran its steps clean', loopsQuota.steps.length >= 4 && loopsQuota.status === 0 && pluginStderrClean('loops-quota'), `exit ${loopsQuota.status}, ${loopsQuota.steps.length} step(s); ${stderrOf('loops-quota').split('\n').find(line => line.includes('loops')) ?? 'no stderr line mentions loops'}`],
  ['loops-quota: the machine runner delivered the held exhausts event and the two resets into the project\'s inbox, one line each in the order they were told, none twice (the run\'s own host-started line aside, the channel events are the only ones)', isDeepStrictEqual(loopsQuotaInbox().filter(line => line.event.startsWith('channel.')).map(line => [line.event, line.key]), [['channel.quota-exhausts', LOOPS_QUOTA_EXHAUSTS_KEY], ['channel.quota-reset', `quota-reset:five-hour:${LOOPS_QUOTA_FIVE_RESET}`], ['channel.quota-reset', `quota-reset:weekly:${LOOPS_QUOTA_WEEK_RESET}`]]), `inbox ${JSON.stringify(loopsQuotaInbox().map(line => [line.event, line.key]))}`],
  ['loops-quota: the runner holds the told mark of each of the three (one line per period) and its held list is empty at the end', isDeepStrictEqual(loopsQuotaToldKeys(), [...LOOPS_QUOTA_EXPECTED_KEYS].sort()) && (loopsQuotaMachine('state.json')?.held ?? []).length === 0, `told ${JSON.stringify(loopsQuotaToldKeys())}; held ${JSON.stringify(loopsQuotaMachine('state.json')?.held ?? 'no state file')}`],
  ['loops-quota: the main agent\'s session received the three sentences — the two reset lines the seeded reading named and the exhausts line of the held event', loopsQuotaNotices.some(text => text.includes('[GLM] The five-hour quota window has reset') && text.includes('5 小时额度已重置')) && loopsQuotaNotices.some(text => text.includes('[GLM] The weekly quota window has reset') && text.includes('每周额度已重置')) && loopsQuotaNotices.some(text => text.includes('[GLM] The quota is on pace to run out before it resets') && text.includes(LOOPS_QUOTA_EXHAUSTS_LINE)), `${loopsQuotaNotices.length} notice(s): ${JSON.stringify(loopsQuotaNotices.map(text => text.slice(0, 120)))}`],
  ['loops-quota: each of the three entries ran once and delivered once, and no event came back as a duplicate (the once-per-period side)', loopsQuotaDelivered('glm:quota-reset-five-hour') === 1 && loopsQuotaDelivered('glm:quota-reset-weekly') === 1 && loopsQuotaDelivered('glm:quota-exhausts') === 1 && loopsQuotaRuns().every(record => record.kind !== 'loop-duplicate'), `${['glm:quota-reset-five-hour', 'glm:quota-reset-weekly', 'glm:quota-exhausts'].map(entry => `${entry} ${JSON.stringify(loopsQuotaRuns().filter(record => record.entry === entry).map(record => [record.kind, record.outcome]))}`).join('; ')}`],
  ['loops-quota: no request went to the quota endpoint while the board\'s cached judgment refreshed on beats and the machine runner made its one threshold-gated read — the endpoint is never contacted without a login, and the run\'s quota journal holds exactly that one failure', jsonl(netLogOf('loops-quota')).every(entry => !entry.path.startsWith('/api/monitor')) && loopsQuotaFailures().length === 1 && loopsQuotaFailures()[0].reason === 'not-logged-in', `${jsonl(netLogOf('loops-quota')).length} recorded request(s); failures ${JSON.stringify(loopsQuotaFailures().map(record => record.reason))}`],
  ['rules-peak-hourness: the row is in effect without the pricing service (a supported combination) and the main agent\'s tool call ran', aloneHealth.rules?.status === ACTED && aloneHealth.rules.reason.includes('读不出是不是高峰') && lastToolResult(rulesPeakAlone.steps[1])?.isError !== true && pluginStderrClean('rules-peak-hourness'), `${healthLine(aloneHealth, 'rules')} (${aloneHealth.rules?.reason ?? ''})`],
  ...metricsCheckList,
  ...metricsConcurrentChecks,
  ...metricsRuleChecks,
  ...designChecks(),
  ...execChecks(),
  ...planChecks(),
  ...reviewChecks(),
  ...docsChecks(),
  ...mergeChecks(),
  ...mergeUpstreamChecks(),
  ...driveChecks(),
  ...quotaChecks(),
  ...calibCompareChecks(),
  ...execModulesChecks(),
  ...skeletonChecks(),
  ...walkChecks(),
  ...userGraphChecks(),
  ...bootstrapChecks,
  ['non-glm boot: the runtime reached the probe provider', plainFirst !== undefined && plain.status === 0 && pluginStderrClean('non-glm'), `exit ${plain.status}, ${plain.steps.length} step(s)`],
  ['non-glm prompt: DSH identity untouched', plainFirst?.system.includes('powered by DeepSeek Harness') === true && !plainFirst.system.includes('You are ZCode'), ''],
  ['non-glm tools: natives present, no aliases', plainFirst !== undefined && nativeFace.every(name => plainTools.has(name)) && zcodeFace.every(name => !plainTools.has(name)), zcodeFace.filter(name => plainTools.has(name)).join(', ') || ''],
  ['non-glm tools: no search controls, no announcement', plainFirst !== undefined && searchControls.every(name => !plainTools.has(name)) && announcements(plainFirst).length === 0, ''],
]

/**
 * `--only` bookkeeping: which check entry belongs to which scenario. Looked
 * up by the label's prefix (the text before the first `: `) and, where one
 * prefix spans scenarios, by the exact label; the `calibration ablation <arm>`
 * prefixes map to their scenario by rule. An empty list marks an entry no
 * boot produces (the machine guards, and the net, quota and data sweeps that
 * iterate the scenarios this run booted — scoped to them, so they never pass
 * on a subset silently: the summary says they ran over the booted set). A
 * prefix or label this table does not list is skipped and named as unlisted
 * in the summary — a new check must be entered here, which keeps a
 * cross-scenario assertion from ever passing on a subset without a statement.
 */
const CHECK_SCENARIO_PREFIXES = {
  // No boot behind them: machine guards and sweeps over the booted scenarios.
  'sandbox': [],
  'data': [],
  'memory': [],
  'net': [],
  'quota': [],
  'metrics-concurrent': [],
  // One owner per prefix.
  'both packages': ['glm'],
  'bootstrap-existing': ['bootstrap-existing'],
  'bootstrap-gaps': ['bootstrap-gaps'],
  'bootstrap-new': ['bootstrap-new'],
  'bootstrap-reopen': ['bootstrap-reopen'],
  'bootstrap-resume': ['bootstrap-resume'],
  'bootstrap-trial': ['bootstrap-trial'],
  'calibration fence': ['calib-fence'],
  'client-modules': ['client-modules'],
  'client-modules (probe-full)': ['client-modules'],
  'design': ['glm', 'non-glm'],
  'design idle': ['glm-design-wish-idle', 'non-glm-design-wish-idle'],
  'design idle (GLM)': ['glm-design-wish-idle'],
  'design idle (non-GLM)': ['non-glm-design-wish-idle'],
  'design main (GLM)': ['glm-design-main'],
  'design main (non-GLM)': ['non-glm-design-main'],
  'design modules': ['glm-design-modules'],
  'design modules (m7 §3.2.2 coexistence)': ['glm-design-modules'],
  'design interview': ['glm-design-interview'],
  'design one main': ['glm-design-one-main'],
  'design persona (GLM)': ['glm-design-persona'],
  'design persona (non-GLM)': ['non-glm-design-persona'],
  'design question': ['glm-design-question'],
  'design release': ['glm-design-release'],
  'design release (m7 §3.2.2 coexistence)': ['glm-design-release'],
  'design released': ['glm-design-released'],
  'design stage': ['glm-design-stage'],
  'design stage & question': ['glm-design-stage', 'glm-design-stage-compact', 'glm-design-question', 'glm-design-released'],
  'design stage (compact)': ['glm-design-stage-compact'],
  'design wish off idle': ['glm-design-wish-off-idle'],
  'design-before-release': ['glm-design-stage'],
  'design-before-release (m7 §3.2.2 coexistence)': ['glm-design-released'],
  'dispatch (a)': ['glm-dispatch'],
  'dispatch (b)': ['glm-dispatch'],
  'env-check-command': ['env-check-command'],
  'env-checks': ['env-checks'],
  'env-checks-ceiling': ['env-checks-ceiling'],
  'env-checks-timeout': ['env-checks-timeout'],
  'env-notice': ['env-notice'],
  'exec dispatch (GLM)': ['glm-exec-dispatch'],
  'exec dispatch (non-GLM)': ['non-glm-exec-dispatch'],
  'exec docs': ['glm-exec-docs'],
  'exec docs (reval negative)': ['glm-exec-docs'],
  'exec drive': ['glm-exec-drive'],
  'exec quota': ['glm-exec-quota'],
  'calibration compare': [],
  'exec review (grader trio)': ['glm-exec-review'],
  'exec merge': ['glm-exec-merge'],
  'exec merge upstream': ['glm-exec-merge-upstream'],
  'exec modules': ['glm-exec-modules', 'glm-exec-modules-2'],
  'exec plan': ['glm-exec-plan'],
  'exec review': ['glm-exec-review'],
  'exec review (reval)': ['glm-exec-review'],
  'exec review (m7-habits)': ['glm-exec-review'],
  'exec review (m7-handback-path-check)': ['glm-exec-review'],
  'exec skeleton': ['glm-exec-skeleton'],
  'exec walk': ['glm-exec-walk'],
  'glm announcement': ['glm'],
  'glm boot': ['glm'],
  'glm compact': ['glm-compact'],
  'glm compact transcript': ['glm-compact-transcript'],
  'glm deferred call': ['glm'],
  'glm execution': ['glm'],
  'glm-flash image': ['glm-flash'],
  'glm-flash wire': ['glm-flash'],
  'glm image': ['glm', 'glm-flash'],
  'glm peak': ['glm-peak'],
  'glm peak (real clock)': ['glm'],
  'glm prompt': ['glm'],
  'glm search': ['glm'],
  'glm todo': ['glm-todo'],
  'glm tools': ['glm'],
  'glm-no-dialect': ['glm-no-dialect'],
  'glm-only': ['glm-only'],
  'glm-rules': ['glm-rules'],
  'graph panel': ['glm-graph-panel'],
  'graph row': ['glm-graph'],
  'graph run': ['glm-graph-run'],
  'goal (c)': ['glm-goal'],
  'goal (headless)': ['goal-headless'],
  'guard': ['glm'],
  'guard fallback': ['glm-shadow', 'guard-fallback'],
  'guard followup': ['guard-followup'],
  'guard lift': ['guard-lift'],
  'guard new rules (GLM)': ['guard-new-rules'],
  'guard new rules (native)': ['guard-new-rules-plain'],
  'guard paths': ['glm-guard-paths'],
  'guard request (GLM)': ['guard-request'],
  'guard request (native)': ['guard-request-plain'],
  'guard request goal': ['guard-request-goal'],
  'guard request refuse': ['guard-request-refuse'],
  'guard request worker (m4 §5.9, M7 §3.2.1)': ['guard-request-worker'],
  'guard scope': ['non-glm-guard'],
  'host instructions': ['glm-compact-instructions'],
  'hourness-only': ['hourness-only'],
  'lessons': ['glm', 'non-glm'],
  'lessons failure (GLM)': ['glm-lessons-failure'],
  'lessons failure (non-GLM)': ['non-glm-lessons-failure'],
  'lessons path (GLM)': ['glm-lessons-path'],
  'lessons path (non-GLM)': ['non-glm-lessons-path'],
  'lessons (GLM)': ['glm-lessons'],
  'lessons (non-GLM)': ['non-glm-lessons'],
  'loops': ['loops'],
  'loops-peak': ['loops-peak'],
  'loops-peak restart': ['loops-peak-restart'],
  'loops-quota': ['loops-quota'],
  'memory (GLM)': ['glm-memory'],
  'memory (non-GLM)': ['non-glm-memory'],
  'memory compaction': ['glm-memory-compact'],
  'memory depth': ['glm-memory-depth'],
  'memory habit': ['glm-memory-habit'],
  'memory worker': ['glm-worker-memory'],
  'metrics': ['metrics'],
  'metrics-rule': ['metrics-rule'],
  'non-glm boot': ['non-glm'],
  'non-glm peak': ['non-glm'],
  'non-glm prompt': ['non-glm'],
  'non-glm tools': ['non-glm'],
  'non-glm-metrics': ['non-glm-metrics'],
  'non-glm-rules': ['non-glm-rules'],
  'operate-patrol': ['operate-patrol'],
  'operate-report': ['operate-report'],
  'pricing': ['glm'],
  'rules': ['glm', 'non-glm'],
  'rules-handover': ['rules-handover'],
  'rules-peak': ['rules-peak'],
  'rules-peak-hourness': ['rules-peak-hourness'],
  'rules-peak-stop': ['rules-peak-stop'],
  'rules-peak-stop-exit': ['rules-peak-stop-exit'],
  'rules-peak-wake': ['rules-peak-wake'],
  'rules-queue': ['rules-queue'],
  'rules-script': ['rules-script'],
  'rules-stop-notice': ['rules-stop-notice'],
  'status hub': ['glm'],
  'subdirectory instructions': ['glm-subdir-instructions'],
  'transcript': ['glm', 'non-glm'],
  'user graph': ['glm-user-graph'],
  'dispatch': ['non-glm'],
  'retire': ['glm'],
}
const CHECK_SCENARIO_LABELS = {
  // One prefix, several scenarios: the exact label decides.
  'calibration ablation A3: the arm is a no-op since the 18 graph and memory tools are deferred in production (arm A3 carried, DESIGN.md 5.2a) — A3\'s request is A0\'s, A0 holds none of the 18 resident, and A0\'s deferred tools announcement lists them': ['ablation-A0', 'ablation-A3'],
  'calibration limits: the step past maxSteps is rejected, the turn ends blocked and the run exits non-zero': ['limits-steps'],
  'calibration limits: the time limit cancels a running 60-second shell command and no later step runs': ['limits-time'],
  'env-checks-timeout: the first run is stopped at 5 s; the notice names the floor, the log and the next limit of 15 s': ['env-checks-timeout', 'env-checks-timeout-run'],
  'env-checks-timeout: the journal holds the estimate, the value from it (that session, the llm), the timeout, the censored run, the harness\'s 15 s and the finished run': ['env-checks-timeout', 'env-checks-timeout-run'],
  'env-checks-timeout: the board records the timeout as failed with its limit and time, then the run that finished': ['env-checks-timeout', 'env-checks-timeout-run'],
  'glm compact transcript: in glm-compact (transcript row disabled by the overlay) no checkpoint names a transcript': ['glm-compact'],
  'glm-only: the glm:memory section follows the memory tools: absent here, present in the GLM scenario on probe-full': ['glm-only', 'glm'],
  'graph live: the session view has the model, the steps of the open turn and the finished Read, nothing running, no focus': ['glm-graph-panel'],
  'graph live: the dispatch parent\'s subagentCatalog names the child; the child view has its own model, the scope-denied Write as an error, and token usage': ['glm-dispatch'],
  'graph row: on a non-GLM route the graph tools are in the face and graph_open answers': ['non-glm-graph'],
  'graph row: the graph_propose schema carries the writing rules and the plain words on title (plain-ui 1.3 §5.3); the schema is route-independent, read from the non-GLM face since A3 took the schemas off the GLM one (DESIGN.md 5.2a)': ['non-glm-graph'],
  'graph row: after a compaction checkpoint the first request carries the projection again (compaction)': ['glm-graph', 'glm-graph-compact'],
  'graph row: the re-anchoring after the compaction lists graph-files-only with the session\'s denial count from the journal, and the non-goals of the focus\'s goal': ['glm-graph-compact'],
  'graph row: the re-anchoring after the compaction lists the approved norm nodes under the focus\'s goal, one per line (id: title); no other projection lists them': ['glm-graph', 'glm-graph-compact'],
  'graph row: a goal round carries the projection (goal-round)': ['glm-graph-goal'],
  'guard: the non-GLM system prompt ends with the same one sentence': ['non-glm'],
  'health: the guard names the shadow fallback: on with workspace-changes mounted, off without it': ['glm-shadow', 'glm'],
  'health: /glm-status prints the credential line and the health table of the session, one line per bundle row with its package': ['glm'],
  'health: /hourness-status prints the same table as /glm-status for the session, without the credential line': ['non-glm'],
  'health: on the GLM route glm-prompt, guard, memory, data and glm-login report in effect; glm-compact and hourness have not acted': ['glm'],
  'health: on the non-GLM route glm-prompt reports why it is not in effect': ['non-glm'],
  'health: after a GLM compaction glm-compact reports the mirror in effect': ['glm-compact'],
  'health: the reports stay out of the model-visible conversation': ['glm', 'non-glm', 'glm-compact', 'glm-shadow'],
  'loops: the row ships enabled since the rules-loops merge: the boot scenarios list it in effect on both routes': ['glm', 'non-glm'],
  'memory usage: one record per GLM step with the request provider, model and session id': ['glm'],
  'memory usage: the compaction call is recorded with purpose compaction': ['glm-compact'],
  'rules-page: rules-peak: after /rules peak 不做 the page data says the stop level, chosen by the person, and that it is peak now (the probe clock\'s Wednesday 15:00)': ['rules-peak'],
  'rules-page: rules-peak-hourness: without the GLM package the page data says the peak hours do not apply, has no rules/peak item, and keeps the level the person chose': ['rules-peak-hourness'],
  'rules-page: glm-rules: the workspace\'s .llm/rules/view.json is there and parses with the panel\'s reader': ['glm-rules'],
  'rules-page: glm-rules: rules:files-only has a denial in the last 7 days, and the newest of its last five is that rule': ['glm-rules'],
  'rules-page: glm-rules: the person\'s rule r-probe-block has one blocked call in 7 days and none only noted': ['glm-rules'],
  'rules-page: glm-rules: the items hold rules/denials and rules/lifts, and the text of rules/peak is the first line of the 面板 section of the same run\'s /hourness': ['glm-rules', 'glm'],
  'rules-page: non-glm-rules: on the non-GLM route the page data parses, counts the refusal of r-probe-block (scope other) as its one blocked call, and rules:files-only as a denial': ['non-glm-rules'],
}
const checkOwners = (label) => {
  const exact = CHECK_SCENARIO_LABELS[label]
  if (exact !== undefined) return exact
  const cut = label.indexOf(': ')
  const prefix = cut === -1 ? label : label.slice(0, cut)
  const ablation = /^calibration ablation ([A-Z0-9]+)$/.exec(prefix)
  if (ablation !== null) return [`ablation-${ablation[1]}`]
  return CHECK_SCENARIO_PREFIXES[prefix]
}

let failed = 0
let skippedChecks = 0
let unlistedChecks = 0
const verdictChecks = []
for (const [label, ok, detail] of checks) {
  const owners = ONLY === undefined ? undefined : checkOwners(label)
  if (ONLY !== undefined && (owners === undefined || !owners.every(name => ONLY.has(name)))) {
    skippedChecks += 1
    if (owners === undefined) unlistedChecks += 1
    const why = owners === undefined ? 'no owner entry in CHECK_SCENARIO_PREFIXES/CHECK_SCENARIO_LABELS; enter the label or its prefix there' : `scenario not selected: ${owners.filter(name => !ONLY.has(name)).join(', ')}`
    console.log(`SKIP  ${label}  (${why})`)
    verdictChecks.push({ label, verdict: 'SKIP', detail: why })
    continue
  }
  if (!ok) failed += 1
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? `  (${detail})` : ''}`)
  verdictChecks.push({ label, verdict: ok ? 'PASS' : 'FAIL', ...(detail ? { detail } : {}) })
}
if (ONLY === undefined) {
  console.log(`probe: ${checks.length - failed}/${checks.length} passed`)
}
else {
  const selected = [...ONLY]
  console.log(`probe: partial run (${selected.length} scenario${selected.length === 1 ? '' : 's'}: ${selected.join(', ')})`)
  console.log(`probe: ${checks.length - skippedChecks - failed}/${checks.length - skippedChecks} passed, ${skippedChecks} skipped (${unlistedChecks} of them without an entry in CHECK_SCENARIO_PREFIXES/CHECK_SCENARIO_LABELS; ${skippedScenarios.length} scenario(s) not booted)`)
  console.log('probe: the net, quota and data sweeps ran over the scenarios this run booted only')
}

// Profile guard: a change to the project part of a user profile voids the
// run (the probe may have written there, or someone changed this project's
// rows meanwhile); other changes, usually the desktop's own writes, are listed.
const profileChanges = GUARDED_PROFILES.flatMap((name) => {
  const after = readShape(name)
  if (typeof after === 'string') return [{ name, text: `unreadable after the run (${after})`, project: true }]
  return compareShapes(shapesBefore.get(name), after).map(difference => ({ name, text: describeDifference(difference), project: isProjectDifference(difference) }))
})
for (const change of profileChanges.filter(item => !item.project)) console.log(`probe guard: ${change.name} profile: ${change.text} (not this project's part; not counted)`)
const voiding = profileChanges.filter(item => item.project)
if (voiding.length > 0) {
  for (const change of voiding) console.error(`probe guard: ${change.name} profile: ${change.text}`)
  console.error('probe: the project part of a user profile changed during the run; the result is void, rerun (a second occurrence is a probe defect)')
  exitCode = 2
}
else if (failed > 0) {
  exitCode = 1
}
// The verdict file, written before the removal decision so a passing run's
// directory goes with its verdict and a kept one holds it: the per-check
// lines, the counts, the exit code, this directory and the checkout commit
// (scripts/probe/probe-verdict.mjs). A write that fails is warned and does
// not change the exit code.
const head = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: repo, encoding: 'utf8' })
let verdictPath
try {
  verdictPath = writeVerdict(runDir, {
    v: 1,
    at: new Date().toISOString(),
    runDir,
    commit: head.status === 0 ? head.stdout.trim() : `unknown (exit ${head.status})`,
    exitCode,
    passed: checks.length - skippedChecks - failed,
    failed,
    skipped: skippedChecks,
    total: checks.length,
    checks: verdictChecks,
  })
}
catch (error) {
  console.warn(`probe: the verdict file was not written (${error instanceof Error ? error.message : String(error)})`)
}
console.log(`probe: verdict ${verdictPath ?? 'not written'}${exitCode === 0 ? ' (a passing run deletes the run directory with it)' : ''}`)
if (exitCode === 0) {
  // A run that passed leaves nothing behind; a directory that cannot be deleted is named and the result stands.
  try {
    removeRunDir(runDir)
  }
  catch (error) {
    console.warn(`probe: the run directory was not deleted (${error instanceof Error ? error.message : String(error)}): ${runDir}`)
  }
}
}
finally {
  await lockGuard.dispose()
}
process.exit(exitCode)
