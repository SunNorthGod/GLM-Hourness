# 循环板叫醒的结果对账任务书

先读 `.agents/tasks/zc-1202/common.md`。

## 背景

真火归因（`.agents/tasks/zc-1202/no-adapter-2026-12-02.md`，证据链
`.agents/tasks/docs-at-hand/real-fire-2026-12-02.md` §1.3）：2026-11-30 起 18:05 的
`loops.unsynced-daily` 提醒投递成功，但回合在一个没装 GLM 通道的第二宿主里以
`no adapter registered for provider "glm-zcode"` 收场；循环板记成 delivered、指标流水
停写，两边都看不见这次失败。报告点了三处：D1 投递记录不带宿主标识；D2 schedule 带
归属、无束宿主不替跑（宿主一侧，本仓库做不了，只记进 FACTS）；D3 回合报错时循环板与
指标双盲。本任务做 D1 与 D3。图节点 `zc-loop-wake-outcome`。编排方按人 2026-12-02 的
委托开工；人可推翻。

## 前置已在 main

`zc/loop-reason` 已合入（合并 e4da6214）：`src/loops/records.ts` 的 `RUN_REASONS` 收编了
dream 与 selfcheck 的跳过词。你以本地 main 为基，同一文件上接着改。

## 要做（一件事一个提交）

1. **投递记宿主**：loop-done 的投递记录加宿主标识（进程号、启动时刻、profile），记法照
   指标流水既有的 id 形字段（`src/metrics/schema.ts` §4.4：只放数与引用，不放文字）。
   先实读投递记录现在写在哪、哪些读方消费，字段只加不改。
2. **叫醒结果对账**：行启动时与每次循环 tick 时，核对记为已投递、投向持位会话的最近
   一次叫醒——那个回合若以报错收场，改记为「叫醒失败」，行健康与指标各出一条。回合结
   果怎么拿：先读官方契约（`reference/deepseek-harness` 的类型或源码）有没有回合结束 /
   出错的事件可订阅；有就走事件，不自己解会话日志。没有事件就停手，把可行方案（含只读
   读会话存储的办法）写进进度文件交回，由编排方定。
3. **文档**：`docs/ORCHESTRATION.md` §18（投递记录与行健康）同批；`docs/FACTS.md` 记
   D2 一条（schedule 存储按 DSH_HOME 全局共享、bundle 按 profile 装载，两个宿主共用
   一份 DSH_HOME 时定时投递会落到没装通道的那个）。
4. **L2**：宿主标识写进投递记录；对账的三支（回合正常 / 回合报错 / 找不到回合记录不
   改账）各有用例；指标种类若新增或改字段，schema 闭表的 spec 跟上。

## 不在本车道

- 宿主定时器的归属（DSH 一侧）；页面上新造句式；`fillQuotaBoard` 与额度停住行（别的
  车道改过，别碰）。

## 验证

门禁三道全绿；全量探针一次（按实读改期望、不放宽断言）。

## 工作区

工作树 `.worktrees/zc-loop-wake`，分支 `zc/loop-wake`，日志前缀 `lwk`。
