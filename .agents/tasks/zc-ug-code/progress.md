# 车道进度：用户图代码收尾（zc/ug-code）

任务书 `.agents/tasks/zc-1202/ug-code.md`，纪律 `.agents/tasks/zc-1202/common.md`。
本车道前一位在 2026-12-02 03:52 因套餐用量上限中断；本棒接手后的全部工作基于变基后
的提交。三笔提交（变基前 `9484e504` / `3c85f250` / `aad07701`，变基后
`9c3485e8` / `92de62b2` / `d449f995`，range-diff 全 `=`，内容零漂移）。

## 变基

- `git rebase main` 一次通过，零冲突（merge base `f7bd42fd` → 落后 16 笔，落到
  main `4d7bc85b`）。车道与 main 唯一同时改动的文件是 `scripts/probe/run-probe.mjs`
  与 `docs/ORCHESTRATION.md`，两侧改动文本不相交，rebase 自动合入；实读确认
  main 侧的 verdict/probe-verdict/isolation 改动与车道侧的 operate-report 种子与
  检查共存于同一文件。

## 第 1 项：验收第 39 条（晨报按流程写）—— 成立

设计 0.4.1 §5.6 的每一款都落在 `src/report/four-answers.ts`（实读）：

- 目标行先报流程计数（`flowCountLine`，次序 `FLOW_COUNT_WORDS` 按样例）；
- 每角色一行，每条流程一个状态词，有缺口的流程在括号里点第一个缺口
  （`firstGapWord` 取 `ug.gaps` 的既有次序，即 §2.6 缺口表的次序；括号里的字取
  §6.5 晨报列：固定短语 `GAP_FIXED_WORDS`，其余是节点标题加「」）；
- `work:orphan` 单列一行「不服务任何步骤的活」，服务的步骤被废弃的括号注明
  （`orphanLine`）；`step:next-dropped` 单列一行（`nextDroppedLines`）；
- 本期走通另列一行（`walkedThisPeriod`，按步骤最近一次 walk 落在期内判）；
- 走一遍一行：期内次数、超时次数，超时的点名流程、上限秒数与来源（预计/实测，
  `limitSource` 读 `walk-limits.jsonl`）、实际耗时（`walkLine` 读 `walks.jsonl`，
  两个读取器 `readWalkLines` / `readLimitLines` 由 `src/execute/walk.ts` 导出，
  `src/operate/index.ts` 的 report 行接进 `FourAnswersInput`）；
- 本期超时值有变的流程各一行旧值 → 新值与依据（`limitChangedLines`）；
- 图推导抛错的目标一行「用户图读不出：<原因>」，退回原样的普通行（§8.1）；
- 没有用户图的目标渲染逐字不变（`goalLines` 只对 `ug.present` 的目标加流程块，
  开发行照旧跟在后面）；「规划」多一行缺口计数（`gapCountLine`）。
- 给人看的字：L2 对整份报告断言 `plainWordsIn(text)` 为空（含新流程块的目标）。

证据：

- L2 `tests/four-answers.spec.ts` 新增四例：流程块领先与角色行逐字钉住、走一遍行
  与上限改过行（含来源与依据）、本期走通与无用户图目标逐字不变、要重走与期内窗。
  同图同记录渲染逐字相同（L2 钉）。
- L3 探针 `operate-report` 场景种了一个带用户图的目标（一角一流程两步一任务）与
  walks.jsonl / walk-limits.jsonl 各一份（一次通过、一次超时），新增一条检查逐字
  钉六行（流程计数、角色行、走一遍行、上限改过行、开发行、缺口计数行）；检查在
  `CHECK_SCENARIO_LABELS` 的 `operate-report` 名下，`--only` 可选中。

## 第 2 项：验收第 33 条（走一遍预算）—— 设计对、实现改，改后与设计一致

先读 §2.7 第 3、4 步、D24 与修订记录第 6 条（评审第三轮的发现 6），再读
`src/execute/walk.ts`，逐条判定：

| # | 对账发现 | 判定 | 依据与动作 |
| - | - | - | - |
| ① | 预算公式只有命令超时上限（`elapsed + limit.ms`） | 设计对、实现该改 | §2.7 第 4 步与 D24 写明「一条流程的预算是命令上限加（截图、终端类）`WALK_REVIEW_MS` 加 `WALK_WRITE_MS`，占锁最坏不超过 max(45 分钟, 准备时间加第一条流程的预算)」；旧实现让终端/截图流程在临近 45 分钟时仍可开始，复核与写证据把持锁顶过 D24 的界。实现改为 `budgetMs = limit.ms + reviewMs + WALK_WRITE_MS`（reviewMs 只对截图、终端两种），开始规则用预算判定 |
| ② | `WALK_WRITE_MS`（60 秒写证据时限）不存在 | 设计对、实现该改 | §2.7 第 3 步「写这条流程的证据总共不超过 `WALK_WRITE_MS`（60 秒）：到时还没写的步骤同样留给对账，作业不等」；新增常量 60 秒，`writeFlowEvidence` 逐步骤之间查截止线：第一条必写，过线的步骤留对账并在作业报告点名 |
| ③ | `stale_revision` 至多三次重试 | 不成立（实现与设计同款） | §2.7 第 3 步原文「读最新的 `rev` 再写，最多三次；仍失败的留着，由对账补写」——共享的 `writeWithRetry`（`src/execute/retry.ts`，三次重试间隔 200/800/2000ms，每次重读修订号）正是这条；对账去重（同 `reason` 不重写）在 `writeStepEvidence` 里。两侧都不用改 |

修订记录第 6 条（design.md 修订记录）要求的三个假时钟用例：

1. 命令流程后接终端流程、计入复核后第二条不开始——新测试钉住（同一时刻表下，
   终端流程 `not_run`、命令流程照常开始；`WALK_REVIEW_MS`/`WALK_WRITE_MS` 值一并
   断言）；
2. 复核替身永不返回、在 `WALK_REVIEW_MS` 到时中止标 `review_failed`——既有测试
   `tests/execute-walk.spec.ts`（per-flow walk-review timeout 一例）在；
3. 写证据的假图一直 `stale_revision` 到 `WALK_WRITE_MS` 停手、未写的留给对账——
   新测试钉住（第一步必写、第二步留对账、点名报告、journal 无 evidence 行、
   `hourness.walk-done` 照发）。

design.md 本身不改：三项判定里没有一条是「实现对、设计该改」。

## 第 3 项：指标事件 `execute.walk-timeout`（m7 ⑦）—— 成立

- 种类闭表 `src/metrics/kinds/execute.ts` 加 `execute.walk-timeout`，字段
  `goal`/`job`/`flow`（id）加 `limitMs`/`elapsedMs`（int），无文字字段——与设计
  §11 m7 行⑦、metrics 行「字段只放 id 与整数」一致；`src/shared/metrics.ts` 的
  `ExecuteBodies` 同步。
- 实读清点闭表：execute.* 24 种（含 `execute.walk` 与 `execute.walk-timeout`）、
  operate.* 3 种、共 96 种，与文档改后的数目一致。
- 交事件在 `walkFlow` 里 `runLine` 报超时处（`timedOut` 为真时一次），id 过
  `toMetricsId`。
- 测试：`tests/metrics-schema.spec.ts` 的闭表清单加该种类（注释记 24 种）；
  `tests/execute-metrics.spec.ts` 的走一遍场景加一条挂死驱动流程，断言
  `execute.walk-timeout` 事件的字段；`tests/execute-walk.spec.ts` 断言超时 rides
  指标流水。
- 文档：`docs/ORCHESTRATION.md` §10.6 的种类计数改正为 24/3/96（改前文本已漂移：
  写 21/2/92，与闭表实际不符）；§17.15 点名新事件（id 与毫秒数）。

## 门禁与探针

门禁三道在变基后的代码上重跑（旧 `ugc-*.log` 是中断前一轮：build/preflight 过、
test 过、探针没跑——不算数）：

| 门 | 日志（主检出 `.llm/logs/`） | 结果 |
| - | - | - |
| `npm run build` | `ugc2-build.log` | exit=0（build-info 戳 `d449f99`） |
| `npm run preflight` | `ugc2-preflight.log` | exit=0（2 包 17 源目录，22 行组合） |
| `npm test` | `ugc2-test.log` | exit=0；4148 过 / 0 败 / 0 跳过（251 份 spec 的分块汇总全零败） |

日志各拷一份到 `%TEMP%\glm-hourness-logs-1202\` 并记 SHA-256
（build `64786294…`、preflight `a5252b60…`、test `38bcf28b…`）。

探针（全量一次，收尾）——**未完成，按编排方 2026-12-02 的协调暂停，等安静窗口**：

- 第一次尝试（`ugc2-probe.log`）：等锁后认领槽 1（2026-12-02 10:08），运行中被
  环境中止，没跑完——不算数；残留锁由后继 runner 按 probe-lock 协议接管（槽目录
  里有 `owner.txt.stale-1796178515889` 留证）。
- 第二次尝试（`ugc2-probe2.log`）：10:31 起排队等另外两个 runner（当时机器饱和，
  九条车道同时跑全量链与探针），从未认领槽、从未跑场景；按编排方协调指令停止。
- 全量探针的判定行与数字待安静窗口补跑；门禁三道已绿，没有待归因的红项。

## 没做的事

- 任务书「不在本车道」四条都没动：`src/graph/plain-view.ts`、U8、「必须全审的
  改动」清单、design.md 与现状不符的其余句子。
- 没发真实模型请求、没起桌面实例、没跑标定；探针锁与沙箱由 runner 自管。
- 主检出的跟踪文件零改动；日志与备份都在 `.llm` 与用户临时目录。
