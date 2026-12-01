# metrics-retire lane brief

Metrics implementation step 10 (retirement) per `.agents/tasks/metrics/design.md`
§12 第 10 步、§15 表（「M4 的压制计数」行）、§13 的 L3 预检。Repo main at
`826422cd`. 这是 metrics 十步的最后一步；前置（M3 第 10 步、M7 E4/P2、M4
G1–E4）已全部合入，F11 的冲突窗口已过。

## Scope

1. **`suppressions.jsonl` 退役**：M4 的压制注释账本
   `<projectHome>/audit/suppressions.jsonl` 不再落盘——每日压制计数已改为
   metrics 流水的 `count` 事件（env 行，已上线）。删 `src/env/suppressions.ts`
   的写文件路径与晨报读它的一处（`journalEarliest` 的账本来源改读流水或删）；
   status-hub 的 `env/suppressions` 条目（`src/env/status.ts`）改从流水算或按
   设计保留引用形态——先实读现行为再动，改完条目与晨报同源（status-hub 的
   「报告与条目同一份计算」约束不破）。旧账本文件不迁移不读，留在原地由人删
   （docs 写一句）。
2. **`workflow` 行退役**：派遣决策流水已完全并入 metrics（设计 §15「唯一完全
   并进来的是派遣决策流水」）。整行退役：`src/workflow/` 删净、
   `cordis.patch.yml` 去行、locale 标题去、`HOURNESS_ROWS`（tool-names.ts）
   去 `workflow`、contracts/preflight 的行清单、README 行表、行健康表引用
   （`/glm-status`、`/hourness-status` 的 21 行表述与测试）、读
   `glmHournessWorkflow` 服务的消费者逐一迁移（M3 design-mode 的决策记录、
   面板/晨报的引用——先 grep 全部消费者再动手，别猜）。行退役后宿主行
   17 → 16，全仓行数表述与测试同步。事件侧确认 `workflow.decision` 类记录
   在 metrics 闭表里的替代形态已在（M3 指标接线已交 dispatch 类事件）。
3. **L3 预检**（设计 §13）：探针加第 10 步的两条核对——场景运行后
   `<home>/audit/suppressions.jsonl` 不再产生、行健康表不含 workflow 行且
   晨报/面板不报它的缺席为错误。地板从 624 往上长。
4. **docs 同批**：ORCHESTRATION.md（env 行、workflow 引用节）、DESIGN.md
   §2.4a/§2.5（行数与账本）、HANDOFF §3 行表、README 行表；被取代的条款整条
   重写不叠补丁。

## Implementation notes

- 消费者迁移是本步的真正风险面：`grep -rn "glmHournessWorkflow\|workflow"`
  全仓先做一遍，把每个消费者的去向写进 design 补记再动手；metrics 已接的
  dispatch 事件形状对照 `src/metrics/kinds/`，不够算的字段按 §4.2 补事件而非
  留旧账本。
- 退役即删净：不留注释掉的旧实现、不设兼容开关（设计允许的过渡路径只有
  「旧文件留在原地」这一条）。
- 分批提交：设计补记 → suppressions 退役 → workflow 行退役 → L3 预检 →
  docs。每批 build/preflight/test 全绿。

## Discipline (non-negotiable)

- Worktree `.worktrees/metrics-retire -b metrics-retire`（junction 主检出
  node_modules，退役时先拆）；门禁日志写主检出
  `.llm/logs/mr-{build,preflight,test,probe}.log`，退出码直传；棘轮
  eslint 69 / knip 18 / jscpd 1 只减不增。
- 落地前全量探针 ≥624/624：探针锁 runner 自管，绝不手动删锁；跑前清
  `GIT_CONFIG_COUNT / GIT_CONFIG_KEY_0 / GIT_CONFIG_VALUE_0`；与其他班撞锁
  时等待重试。
- 分支推 origin（`https_proxy=http://127.0.0.1:7890`，允许改写）；不推 main
  不合并 main；不碰 `.worktrees/ablation-trial`、`.worktrees/comms-split`；
  不碰主检出跟踪文件；不碰桌面；不碰人的鼠标键盘与 `~/.dsh`。
- 进度记 `.agents/tasks/metrics-retire/progress.md` 随分支提交；文件与
  commit 零人设零语气词。
