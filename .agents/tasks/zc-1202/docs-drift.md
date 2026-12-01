# 文档对账任务书：a8fb8d5c 之后的行为改动

先读 `.agents/tasks/zc-1202/common.md`。

## 背景

自举前后（2026-11-21 起）main 上落了一批改动，其中几笔有意欠着文档。仓库规则
「文档与行为改动同一批提交」「被取代的条款整条重写」。本车道把这批欠账对平。
只改 `docs/*.md` 与包的 `README`，不改代码。

## 范围

`git log a8fb8d5c..main` 的每一笔行为改动（含 `9bd2243a` task-7、`5f04b3d7`
task-5、`a5ae479c`、`d8443b76`、`15295fcf`、`95fb6b2c` 及两笔合并带入的执行行
改动）。逐笔读 diff，对照 `docs/ORCHESTRATION.md`、`docs/DESIGN.md`、
`docs/FACTS.md`、`docs/HANDOFF.md`、`docs/DEVELOPMENT.md`、两个包的 `README`，
判定「文档说的」与「代码做的」是否一致。

已知欠账（起点，不是全集）：

- task-15 审查（`docs/graph/nodes/task-15.json` history）指认的四段：
  ORCHESTRATION §18.4（仍写三个通道事件，代码四个）、§18.7、§18.9（仍写「账号一
  级的两件事」与两条目，代码七条目、板带额度判定段、晨报带判定行）、§11.4。
- task-5 把速率与撑不到判定放进共享层 `src/shared/quota.ts`（decision-2 的落
  点），设计文档要有对应条款。
- `HANDOFF.md` §2 写标定题三个（现在六个）；§8 M7 行没有 m7-10（m7-10 还在分支
  上，这一处写「在做」即可，不要写成已合入）。
- 执行行的派发偏好 `/dispatch-mode` 三档（eco / adaptive / burn）、Start Plan 配额
  耗尽按模型切换、实时子智能体监看面板（`graphLive` v5、`hournessExecuteBoard`、
  `live-board.json` 回填）——逐项查文档有没有、写得对不对。
- 2026-11-21 那批 P0 修复（`abandoned` 接管不写 `state.closed`、worktree 公共目
  录判定、`personaName` 干净区隔离、G15 配额计时修复等）。
- DSH 运行时已到 0.2.2-rc.5：文档里仍写 rc.3 为现行基线的地方。

## 做法

- 先出对账表（提交 → 行为 → 文档位置 → 一致 / 过期 / 缺），放进进度文件。
- 过期的整条重写，旧文本留 git 历史；不在旧条款上叠「补充：」。缺的写到它该在
  的节里，不新开「变更记录」。
- 事实以代码为准：拿不准的行为读代码与测试确认，不照提交说明抄。
- 文风照全局规则的中文写作要求：删填充词、不凑三项、不长句套长句。

## 工作区

工作树 `.worktrees/zc-docs-drift`，分支 `zc/docs-drift`，日志前缀 `dds`。文档改动
跑 `npm run build`、`npm run preflight`（有逐字门禁与文档门禁），全量探针不必。
