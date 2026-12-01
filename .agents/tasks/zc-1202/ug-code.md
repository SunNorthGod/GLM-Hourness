# 用户图代码收尾任务书

先读 `.agents/tasks/zc-1202/common.md`。

## 背景

`.agents/tasks/user-graph/acceptance-audit-2026-12-02.md`（46 条验收对账：成立 42、证
据弱 3、不成立 1）把用户图特性还差的代码件点了出来。设计是
`.agents/tasks/user-graph/design.md` 0.4.1。编排方按人 2026-12-02 的委托开工；人可
推翻。

## 要做（一件事一个提交）

1. **验收第 39 条：晨报按流程写**（对账里唯一不成立的一条）。设计 §5.6 写了晨报怎
   样按用户流程说进度，并加一行走一遍的情况；载体 `src/report/four-answers.ts` 已在
   main，但没有用户图的行。照设计实现：有用户图的目标按流程写（每条流程的状态、
   走通了没有、卡在哪一步），没有用户图的目标行为不变；字过面板写法规则
   （`src/graph/plain.ts`，给人看的话不带内部术语）。L2 在 `tests/four-answers.spec.ts`
   一类的地方加用例；探针 `operate-report` 场景若钉着晨报的节次，按新行为改期望并加
   检查。
2. **验收第 33 条：走一遍作业的预算与设计对齐**。对账发现 `src/execute/walk.ts` 约
   954 行的预算公式只有命令超时上限，没加截图 / 终端类的复核时限；设计里的
   `WALK_WRITE_MS`（写证据 60 秒）常量不存在；`stale_revision` 改成了至多三次重试。
   先读设计 §2.7 与 D24，再读实现：逐项判「实现对、设计该改」还是「设计对、实现该
   改」。判前者就在 `design.md` 的修订记录里补一条并改正文（写明依据）；判后者就改
   实现并钉测试。两样都不成立（只是写法不同、不变量等价）就只在报告里说明。不许
   留着设计与实现各说各话。
3. **指标事件 `execute.walk-timeout`**（设计对 m7 的请求⑦只落了一半）：照设计 §8.1
   与 §10.6 加进指标种类的闭表（`src/metrics/schema.ts`、`kinds/`），在走一遍作业超
   时处交事件；字段只放 id 与整数。相关 spec（指标 schema 的闭表断言、走一遍的
   spec）跟着改；`docs/ORCHESTRATION.md` §10.6 的种类表加一行。

## 不在本车道

- `src/graph/plain-view.ts`（`remainingOf` 的祖先口径、「在开发」的接线）：面板修复
  车道在做。
- U8（把 `user-journey` 搬成用户图节点）：要人先定办不办，不动。
- 「必须全审的改动」清单加不加五个文件：人的清单，不动。
- `design.md` 里与现状不符的其余句子（对账列了十条）：文档车道改，你只改与上面三项
  直接相关的句子。

## 验证

门禁三道全绿；全量探针一次（`glm-exec-walk`、`glm-user-graph`、`operate-report` 这
几个场景最可能受影响，按实读改期望、不放宽断言）。

## 工作区

工作树 `.worktrees/zc-ug-code`，分支 `zc/ug-code`，日志前缀 `ugc`。
