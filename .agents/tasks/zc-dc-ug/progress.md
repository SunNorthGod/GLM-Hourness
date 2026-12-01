# Lane zc-dc-ug progress (2026-12-02)

Task: `.agents/tasks/zc-1202/design-context-ug.md` — add a "User graph" section to
`.agents/tasks/design-context.md`, closing the orch request left open by the
user-graph design 0.4.1 §11 reconciliation
(`.agents/tasks/user-graph/graph-ops-2026-12-02.json`, orch entry: "剩一件：
.agents/tasks/design-context.md 加一节「用户图」，让以后的设计都读到").

Workspace: worktree `.worktrees/zc-dc-ug`, branch `zc/design-context-ug`, created on
main `2d2aae41`; `node_modules` junctioned from the main checkout via
`.llm/logs/dcu-junction.ps1` (New-Item -ItemType Junction, run with
`powershell -NoProfile -ExecutionPolicy Bypass -File`, plain execution policy
denied the unsigned script); `.agents/tasks/m5/lessons-seed.json` copied into the
worktree per the batch discipline as it stood (main `fe18655e` later dropped that
step when the seed became tracked; the copy is inert). Branch rebased onto main
`b0966b4f` before handback with no conflicts; gates rerun on the rebased base.

## Change

`.agents/tasks/design-context.md`: one section appended at the end, in the file's
existing heading style, six bullets:

1. One graph, two views; node types role/flow/step; `next` (step-to-step with
   `when` on branches; flow-to-first-step is the explicit entry) and `serves`;
   evidence kind `walk` on steps; pure functions in src/graph/user-graph.ts and
   src/graph/walk-spec.ts.
2. Step and flow states derived, not stored; user nodes never carry doing/done.
3. Walked means harness-written evidence; the flow's 走法 line names kind and
   seconds only; commands live in norm-merge-gate's acceptance as
   `walk <kind> $ <command with {flow}>` lines, not in the flow body; the main
   agent records only a person's own walk via graph_walk with their words.
4. After release, changes (steps/flows add/drop/reorder, titles, acceptance,
   walk kind) take the person's words; serves links, seconds and body prose do
   not; one relay sentence writes each node once, so a step's out-edges go in
   one graph_relink.
5. A design reading the user graph starts from node user-graph and design 0.4.1;
   the node wins.
6. A design touching a user-visible flow names the cooperating feature in its
   requests-to-other-designs section (§11 way), does not draw its own flow set;
   flows are drawn once in the interview.

## Verification level

Every sentence was checked before writing; nothing unverifiable was written.

- Design 0.4.1 (`.agents/tasks/user-graph/design.md`), read at the cited
  sections: §2.1 (one graph two views, serves the only cross edge, panel splits),
  §2.2 (node types and parents, stored statuses, never doing/done), §2.3 (next
  semantics, explicit entry, when wording), §2.5 (derived states, pure module),
  §2.7 (walk kinds, harness-only evidence, command source, relay rule for llm),
  §3.4 and §4.2 (post-release permission table, one relay sentence per node,
  graph_relink for out-edges, serves/seconds/body exempt), §5.1 (interview
  draws the flows, step 2b), §11 (requests mechanism), §12 D13, D21, D22, D23
  (agent-decided directions backing bullets 3, 4), §1.6 direction-list row
  (post-release person's words).
- Code, read on main `2d2aae41` (identical tree in the worktree): 
  `src/graph/walk-spec.ts` (WALK_KINDS, parseWalkLine, walkCommandsOf, header
  note "the harness never executes text the main agent can rewrite"),
  `src/execute/gate-norm.ts` (walk lines recognized and skipped by check_commit
  and patrol), `src/shared/tool-names.ts` (GRAPH_TOOL_NAMES contains
  graph_relink and graph_walk), `src/guard/main-agent-graph.ts` (relay check on
  GRAPH_TOOL_NAMES minus reads; judgeRelay start-of-history rule),
  `src/graph/engine.ts` (LLM_EDITABLE excludes acceptance; relay machinery),
  `src/graph/user-graph.ts` (userGraphOf, stepsServedBy, userReleaseItems,
  userCompletionItems, derived-state types).
- The orch summary sentence set (bullet sources) matches the orch entry text in
  `graph-ops-2026-12-02.json`; bullet 5's reading order comes from that entry
  plus the file's own "the node wins" rule, not from design prose.
- The graph node `docs/graph/nodes/user-graph.json` was read; release date
  2026-11-02 in the heading is the person's reply recorded there ("按你推荐的来吧",
  ③ release with the known cost, d-user-graph-released).

## Gates

Limited by the brief to build and preflight; full test chains and the probe are
out of scope for this lane (the probe lock is held by the main checkout run).

- `npm run build` log: main checkout `.llm/logs/dcu-build.log`
- `npm run preflight` log: main checkout `.llm/logs/dcu-preflight.log`
- Exit codes appended to each log's last line and mirrored to
  `%TEMP%\glm-hourness-logs-1202\` with SHA-256 recorded in the handback.

## Not done

- Full `npm test` and probe: out of scope per the brief; the lessons-seed and
  graph-render worktree pitfalls therefore did not apply.
- `docs/graph/` untouched (graph writes belong to the orchestrator).
- The ZCode baseline section of design-context.md still says 3.17.1; updating it
  belongs to lane `zc/zcode-412` per the brief — left alone.

## Commits

- docs: design-context gains a user-graph section (user-graph design 0.4.1 §11 orch request)
- docs(zc-dc-ug): lane progress
