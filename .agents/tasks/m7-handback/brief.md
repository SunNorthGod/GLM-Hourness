# m7-handback lane brief

Two graph nodes, one lane, one branch. Repo main at `2818d130` (both remotes).

## Scope

1. `m7-habits`（返工的活先查原因再改，交回写明原因）
2. `m7-handback-path-check`（子 agent 交回时，确认它改的是该改的文件）

Node text and acceptance clauses are the contract — read them from the graph
(`npm run -s graph -- show m7-habits` / `show m7-handback-path-check`), pasted
below for convenience.

### m7-habits (verbatim)

依据报告 `.agents/tasks/habits-framework/report.md` 3.1 的 H4b、H3/H5 与 H1。
任务书（renderBrief）：节点重开过时 Constraints 加一句先找原因、交回写明原因
以及这次为什么修的是原因，附上一次重开的理由；常驻一句删掉这次改动之后没人
用的代码与不再成立的文字、条款过时整条重写、不往仓库里加 IDE 或工具专用的目
录与配置（项目已经提交的照旧）。交回：schema 加可选 `cause`；节点重开过而
cause 为空时拒收，提示写出原因再交回；这条登进 EXECUTE_RULES（enforce），拦
下带规则 id 进违规流水，一句话或 /rules lift 能撤；收下的 cause 以批注写到
节点上。审查：重开过的活，审查任务书带上 cause，只修了表现时记不挡路的发现，
不改 d-failure-plans 的三类。

Acceptance:
- 重开过的节点的任务书有先查原因那句与上一次重开的理由，没重开过的没有；常
  驻那句在；任务书长度在上限之内
- 重开过、没写原因的交回被拒并带规则 id 记进违规流水，写了的收下并把原因批
  注到节点上；首次建造不要求；这条规则在规则板上能撤
- 审查任务书带上原因，只修了表现记为不挡路的发现，不改变判定；
  ORCHESTRATION.md 与 M7 设计同批改；L2 钉住，L3 执行探针有重开过的节点的场
  景，改动在 main 上

### m7-handback-path-check (verbatim)

M7 交回处理读出改动清单之后加一道确定性核对：改动全在测试文件里，或验收条
件里反引号写出的路径一个都没被改时，有效审查深浅升为全审并批注原因。判定只
用已读出的改动清单，与 floorHits 同一处、同样从严。局限：只认反引号里的路
径。依据见每周阅读 2026-11-05 报告 C2（`.agents/tasks/reading-digest/2026-11-05.md`）。

Acceptance:
- 交回的改动全在测试文件里，或验收里反引号写出的路径一个都没改时，审查深浅
  升为全审，升级原因写进批注；其余交回不受影响
- L2 钉住两种升级与一种不升级的情形，L3 探针 glm-exec-review 通过，改动在
  main 上

## Implementation notes

- "等 M7 合入 main 后开工" 的前置已满足（M7 E0–E9 已在 main，执行行默认启用）。
- 起点：`src/execute/`（brief 组装、handback 判定与审查深浅、EXECUTE_RULES 表
  在 src/execute/ 与 src/rules/ 的现行接法）。先实读现行 renderBrief、handback
  settlement、review-brief 组装与 floorHits 的位置，再动手；验收里「与
  floorHits 同一处、同样从严」是定位锚。
- 规则 id 与撤下：EXECUTE_RULES enforce 条目照 m4 lift 机制的现行样式（参考
  `d-defaults-readonly` 例外清单的接法，DESIGN_LIFTS 只在 nowait 用过，见
  `src/design/` 与 docs/ORCHESTRATION.md §16 的现行登记表）。
- 两个节点两批提交（一件事一个提交）；docs（ORCHESTRATION.md 相关节 + M7 设
  计 `.agents/tasks/m7/design.md` 或现行设计文件）与行为同批改。
- L3：glm-exec-review 场景补重开过的节点的场景与全审升级断言（run-probe.mjs）；
  地板从 620 往上长，全绿即可。

## Discipline (non-negotiable)

- Worktree: `git worktree add .worktrees/m7-handback -b m7-handback`（从 main
  当前 HEAD 起）。依赖：`cmd /c mklink /J node_modules <主检出绝对路径>\node_modules`
  （junction 主检出的 node_modules）；退役时先 `rmdir node_modules`（只删链接
  本身，绝不 robocopy 穿过它）。不用 pnpm install。
- 不碰 `.worktrees/ablation-trial`、`.worktrees/comms-split`；不碰主检出的跟
  踪文件；不改人的 `~/.dsh`；不碰人的鼠标键盘。
- 门禁序 `npm run build` → `npm run preflight` → `npm test`，退出码直传不许被
  管道吞；每道日志写主检出 `.llm/logs/hb-build.log`、`hb-preflight.log`、
  `hb-test.log`（worktree 里的日志退役即丢，一律写主检出绝对路径）。
- 棘轮只减不增：eslint 69 / knip 18 / jscpd 1，不许涨。
- 落地前全量探针（`npm run probe`）：地板 620/620；探针锁由
  scripts/probe/probe-lock.mjs 的 runner 自管（.llm/probe-lock 与
  .llm/probe-lock-2），绝不手动删锁；跑之前清
  `GIT_CONFIG_COUNT / GIT_CONFIG_KEY_0 / GIT_CONFIG_VALUE_0`。探针证据目录留
  系统临时目录。与探针锁相撞时等待重试，不绕锁。
- 一件事一个提交；分支推 origin（Gitee，`https_proxy=http://127.0.0.1:7890`，
  分支每轮改完就推，允许改写）；不推 main、不合并 main。git 报 Author identity
  unknown 时只从自己的 shell 清 `GIT_CONFIG_GLOBAL` / `GIT_CONFIG_NOSYSTEM` 后
  重做，不改任何 git 配置。
- 进度记 `.agents/tasks/m7-handback/progress.md` 并随分支提交；commit 与文件
  零人设零语气词。
- 环境事实：本机 node v22（`--experimental-strip-types` 脚本按 DEVELOPMENT §3）；
  桌面 runtime 0.2.2-rc.3（本车道不碰桌面）。
