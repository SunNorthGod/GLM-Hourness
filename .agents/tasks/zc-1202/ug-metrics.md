# 用户图的三个指标种类补齐：剩余两种（zc-ug-metrics）

先读 `.agents/tasks/zc-1202/common.md`。

## 背景

用户图设计 0.4.1 §8.1 定了四个指标种类：`execute.walk`、`execute.walk-timeout`、
`design.user-graph`、`report.user-gaps`，字段只放 id 与整数。前两种已在 main
（`src/shared/metrics.ts`：`execute.walk` 随用户图落地，`execute.walk-timeout` 随
`zc/ug-code` 合入，合并 789db7a1）。2026-12-02 的验收对账
（`.agents/tasks/user-graph/acceptance-audit-2026-12-02.md`）查到后两种没有落地。
图节点 `zc-ug-metrics` 已批准。

## 要做（一件事一个提交）

1. `design.user-graph`：按 §8.1 的时刻与字段交事件。先实读 §8.1 原文，再读
   `src/design/` 里对应时刻的代码（访谈答用户怎么用、确认与放行附用户页）与
   `src/metrics/schema.ts` 的闭表规矩（种类表、字段型、正文的规范序），照
   `execute.walk` 的接法（`src/shared/metrics.ts` 的种类表、`src/metrics/kinds/`、
   交事件处的 `metricsWhere`）接上。
2. `report.user-gaps`：晨报生成时按 §8.1 交一条（缺口的报表有了原料才交）。
   `src/report/` 的晨报入口在 `four-answers.ts` 与 `src/report/index.ts`；晨报按
   流程写的那一行已随 `zc/ug-code` 合入，读它取缺口的数。
3. L2：`tests/metrics-schema.spec.ts` 的闭表跟上；两个种类各一支用例钉时刻与字段
   （整数值、id 形字段、无文字）；`tests/execute-metrics.spec.ts` 或同族的 spec 加
   交事件的用例。
4. `docs/ORCHESTRATION.md` §10.6 同批；`docs/FACTS.md` 不动。

## 不在本车道

- 晨报用量一节的两扇窗（车道 `zc/morning-windows` 在改 `src/report/four-answers.ts`
  的用量段；你只读它取缺口的数，不改那段文字）。
- 面板与页面。

## 验证

门禁三道全绿；全量探针一次（按实读改期望、不放宽断言）。数字写进进度文件。

## 工作区

工作树 `.worktrees/zc-ug-metrics`，分支 `zc/ug-metrics`，日志前缀 `ugm`。
