# m4-reqcard lane brief

Graph node `m4-request-card`（guard 申报通道接决策卡）。Repo main at `2818d130`.

## Contract

The node's ten acceptance clauses are the contract, verbatim — read them with
`npm run -s graph -- show m4-request-card` (they are long; do not paraphrase).
Node body summary: 工作区圈禁拒绝之后，agent 经申报通道写明目标路径或命令、目
的、可逆性与影响面、考虑过的替代；人批准只放行当次，再次调用仍被拒。

Binding node comment (2026-10-29): 原定复用的 `src/design/cards.ts` 与
`human-writes.ts` 已不存在。按 `d-chat-not-cards`，出工作区的申报也该是主
Agent 在对话里提、人回话、harness 核对原话（`src/design/talk.ts` 的
`personSaid` 可直接用）；「批准只放行当次」的执行另设计。

Docs same batch: `docs/ORCHESTRATION.md` §5（同步卡的出工作区场景）与 §6.1（申
报通道），`docs/ROADMAP.md` M4 同批加这一条。

## Shaping guidance (not a substitute for the clauses)

- Ten clauses span: 申请编号与纠偏文本（1）、申请工具的方案文字与「正忙/暂不
  可用」（2）、批准的判定与一次性放行窗口（3）、放行唯一来源（4）、放行时重
  新核对目标与备份（5）、重启语义与违规记录（6）、GLM 与非 GLM 路由（7）、M7
  worker 的 ask_main 路与 M7 写入范围拦下的边界（8）、自动推进的停与恢复、2
  小时过期（9）、会话日志与面板「需要你」（10）。
- Clause 3 的批准判定复用 `personSaid` 同源思路时注意：这里只认紧跟方案文字
  的最后一条助手消息之后的客户端输入恰为同意词，与 propose_to_human 的
  record_human_answer 是两条不同的路，不要混用一个机制；哪些算「可以一类的
  同意词」按现行 talk.ts 的同意词表取集，缺的补进同一张表。
- Clause 8/9 的 M7 交互实读 `src/execute/` 的派发、worker 面与自动推进（drive）
  现行代码再接，不猜接口。
- 先写一页设计补记（本任务目录 `design.md`，M4 设计 `.agents/tasks/m4/design.md`
  的 addendum 或独立小节），把十个条款落到模块与数据结构（申请账本放进程内存
  还是落盘：clause 6 说重启即清，指向内存账 + 违规流水留痕），过一遍再动手。
- 分批提交（一件事一个提交）：设计补记、纠偏与编号、申请工具与方案文字、批
  准与放行、M7 路与自动推进、docs。每批过 build/preflight/test。
- L2 覆盖每条验收的判定分支；L3 探针场景新增（glm 路由一条走通申请→批准→放
  行→再拒；non-glm 一条最小验证），写进 run-probe.mjs；地板从 620 往上长。

## Discipline (non-negotiable)

- Worktree: `git worktree add .worktrees/m4-reqcard -b m4-reqcard`（从 main 当
  前 HEAD 起）。依赖：`cmd /c mklink /J node_modules <主检出绝对路径>\node_modules`
  （junction 主检出的 node_modules）；退役时先 `rmdir node_modules`（只删链接
  本身）。
- 不碰 `.worktrees/ablation-trial`、`.worktrees/comms-split`；不碰主检出的跟
  踪文件；不改人的 `~/.dsh`；不碰人的鼠标键盘；本车道不碰桌面版。
- 门禁序 `npm run build` → `npm run preflight` → `npm test`，退出码直传；每道
  日志写主检出 `.llm/logs/rc-build.log`、`rc-preflight.log`、`rc-test.log`（绝
  不写进 worktree）。
- 棘轮只减不增：eslint 69 / knip 18 / jscpd 1。
- 落地前全量探针：地板 620/620；探针锁 runner 自管（scripts/probe/probe-lock.mjs），
  绝不手动删锁；跑前清 `GIT_CONFIG_COUNT / GIT_CONFIG_KEY_0 / GIT_CONFIG_VALUE_0`；
  证据目录留系统临时目录；与探针锁相撞时等待重试。
- 一件事一个提交；分支推 origin（`https_proxy=http://127.0.0.1:7890`，允许改
  写）；不推 main、不合并 main。git 身份报错只清自己 shell 的
  `GIT_CONFIG_GLOBAL` / `GIT_CONFIG_NOSYSTEM`。
- 进度记 `.agents/tasks/m4-reqcard/progress.md` 并随分支提交；文件与 commit
  零人设零语气词。
