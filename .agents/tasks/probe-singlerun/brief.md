# probe-singlerun lane brief

QoL: a single-scenario re-run entry for the L3 probe. Repo main at `2818d130`.

## Scope

`scripts/probe/run-probe.mjs` gains `--only <name>[,<name>...]`:

- Runs only the named scenarios (with their checks); the default (no flag)
  stays the full suite, byte-identical behavior. Unknown scenario name → exit
  2 with the closest matches listed; never a partial silent run.
- The summary and exit code must be unambiguous about partiality: print
  `partial run (N scenarios: <names>)` and exit 0 only when every selected
  check passes. Never present a partial green as the floor.
- Cross-scenario checks (e.g. the `projectUsage` sweep over all scenarios at
  run-probe.mjs:3911, the "任何场景都没有发往 /api/monitor" audit, quota
  output checks spanning package combos) must be scoped to the selected set
  or skipped, and the summary must say which cross-scenario checks were
  skipped. No cross-scenario assertion may silently pass on a subset.
- Probe lock stays runner-managed (`scripts/probe/probe-lock.mjs`); `--only`
  claims the same slot and honors the same takeover/release protocol. No
  second lock mode.
- Evidence dirs stay in the system temp dir per DEVELOPMENT §3; nothing moves.
- Docs: one row in `docs/DEVELOPMENT.md` §3 (the probe command paragraph).
  Mention the MSYS pitfall neighbor fact if a natural place exists (DEVELOPMENT
  §7 already records the `/loops` argv mangling; do not duplicate it).

## Verification

1. `npm run -s probe -- --only <cheap-scenario>` on 2–3 cheap scenarios
   (e.g. `hourness-only`, `client-modules`): selected checks green, exit 0,
   summary says partial.
2. `--only nosuchscenario` → exit 2, closest matches listed.
3. Full suite once at landing: 620/620 (floor must not move).
4. Gates: build → preflight → test all green; ratchets 69/18/1 unchanged.

## Discipline (non-negotiable)

- Worktree: `git worktree add .worktrees/probe-singlerun -b probe-singlerun`
  （从 main 当前 HEAD 起）。依赖：`cmd /c mklink /J node_modules <主检出绝对路
  径>\node_modules`；退役时先 `rmdir node_modules`（只删链接本身）。
- 不碰 `.worktrees/ablation-trial`、`.worktrees/comms-split`；不碰主检出跟踪
  文件；不改人的 `~/.dsh`；不碰人的鼠标键盘；不碰桌面版。
- 门禁日志写主检出 `.llm/logs/ps-*.log`（build/preflight/test/probe 各一份），
  绝不写进 worktree；退出码直传。
- 探针锁 runner 自管，绝不手动删锁；跑前清
  `GIT_CONFIG_COUNT / GIT_CONFIG_KEY_0 / GIT_CONFIG_VALUE_0`；与其他探针相撞时
  等待重试。
- 一件事一个提交（实现一笔、docs 一笔可合并为一笔）；分支推 origin
  （`https_proxy=http://127.0.0.1:7890`）；不推 main、不合并 main。
- 进度记 `.agents/tasks/probe-singlerun/progress.md` 随分支提交；文件与 commit
  零人设零语气词。
- 警惕：`npm run -s probe -- --help` 之类此前被证实会真跑探针（--help 陷阱），
  新旗标的参数解析先写死帮助文本路径，别让未知旗标落到「当作场景名」以外的
  语义。
