# 晨报的用量一节两扇窗并排（zc-morning-windows）

先读 `.agents/tasks/zc-1202/common.md`。

## 背景

状态板块第 6 批落了四答晨报，「用量（今天）」一节是本期切片；面板的用量清单是
整本流水的账，两处并列时数对不上。M7 设计 §13 ③ 把它留给人定，人 2026-12-02 答
「两扇并排（推荐）」。图节点 `zc-morning-windows` 已批准。

## 要做（一件事一个提交）

1. 四答晨报的「用量（今天）」一节改成两扇并排：本期一扇（怎么花的不变），整本
   一扇照面板的用量清单口径。两扇同源于状态采集器的用量条目
   （`collectStatus(..., 'agent')`，`src/report/status.ts` 与 `src/report/panel.ts`
   的 `usageStatusItems`）——先实读面板那一扇现在怎么算、读哪个条目，晨报的整本
   一扇照抄同一条目，不另算。
2. 本期一扇的文字不变（纯函数，同输入一字不差的性质保住）。
3. L2：`tests/four-answers.spec.ts` 加用例——两扇都在、本期一扇与改前逐字相等、
   整本一扇与收集器的用量条目逐字相等。
4. 探针场景 `operate-report` 的晨报检查跟上两扇（两条数字都与收集器的用量条目
   相等）；新增检查按 `CHECK_SCENARIO_PREFIXES` 登记。
5. `docs/ORCHESTRATION.md` 晨报一节同批（M7 设计 §13 ③ 的「待定」句改成已定）。

## 不在本车道

- 面板的用量清单（不改）；用户图的缺口报表（车道 `zc/ug-metrics` 只读晨报的
  缺口数，会碰 `src/report/four-answers.ts` 的另一段——你只动用量段，变基时两边
  都留）。
- `/hourness` 命令的面板文字。

## 验证

门禁三道全绿；全量探针一次。数字写进进度文件。

## 工作区

工作树 `.worktrees/zc-morning-windows`，分支 `zc/morning-windows`，日志前缀 `mwin`。
