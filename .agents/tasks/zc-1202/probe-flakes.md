# 探针运行间非确定性专项（zc-probe-flakes）

先读 `.agents/tasks/zc-1202/common.md`。

## 背景

2026-12-02 十条车道合入 main（`30a14d9d`）的过程中，全量探针出了三类只在运行间
出现的红，都不是产品缺陷，但每次都要人去归因：

1. **rules 两场景的抖动**：`rules-handover`（主 Agent 请求数按 6 取序号错位、唤醒行
   不在最后一条；stderr 见规则行降级「宿主没有 agents 服务」）与
   `rules-peak-stop-exit` 的 V13。两条车道的记录：`.agents/tasks/zc-panel-fixes/
   progress.md`（建议给该场景配 `SESSIONS_ROW` 或放宽序号取数）与
   `.agents/tasks/zc-bootstrap-entries/progress.md`（两轮之间 rules 代码逐字节相同，
   并行探针在跑）。
2. **`non-glm-exec-dispatch` 在并行负载下两条红**（push 被拒的措辞、命令记录多了
   refused），空机器定向复跑过。
3. **ablation 产物目录在运行中被清空**：主检出全量探针（12:51 起）的 `ablation-A0`…
   `A5` 六个目录在 13:12:54 到 13:13:01 被清空——连 Temp 下更早的两个探针 run 目录
   的 `ablation-A*` 也同一时刻被清；那一刻系统 Temp 里出现 `glm-logout-err-*`、
   `glm-status-err-*`、`graph-reopen-*` 等测试夹具目录，说明有一条测试链在并行
   跑。仓库里没有清空 Temp 下探针 run 的代码（`removeRunDir` 只删传入的目录）。
  空机器定向复跑 15/15 过。

## 要做

1. **先复现、再归因、最后修**。每条都写清：触发条件（并行度、时序、环境）、根因
   在哪一行、修法为什么在根上。归不了因的红按 DEVELOPMENT.md §7 的规矩记档，
   不放宽断言。
2. 对 1：定向 `--only rules-handover` 与 `--only rules-peak-stop-exit` 各跑 10 次
  （机器空闲时），统计红的形状；读场景脚本，找出请求序号与唤醒行位置依赖时序
   的断言，改成钉形态（参照 `zc/flake-handback` 的做法：钉顺序与形状，不钉被饿
   死的秒数与序号）。
3. 对 2：同样 10 次定向 + 一次人为加负载（另起一个探针场景并行）的复现，归因后
   改断言或场景配置。
4. 对 3：读 `scripts/probe/run-probe.mjs` 的 ablation 场景（`ablationRow`、
   `ablationRecord`、`runScenario`）与 `scripts/calibrate/ablation.mjs`，查 ablation
   产物的写入路径与生命周期；在仓库里找有没有谁会清空 Temp 下
   `glm-hourness-probe-*` 的子目录（spec、scripts、DSH 宿主的清理）；找不到就在
   进度文件里把复现办法与排除过程写清，交回编排方。能给 ablation 产物换个不被
   清的位置（例如 `runtime-tmp/<场景>` 之外的场景目录内更深的路径）就换，并说明
   为什么新位置不会被同一个清理碰到。

## 不在本车道

- 产品代码（`src/`）的行为改动。断言改钉形态可以，改被测行为不行。
- 新增场景。

## 验证

每条修法在定向 10 次里 0 红；门禁三道全绿；全量探针一次。数字写进进度文件。

## 工作区

工作树 `.worktrees/zc-probe-flakes`，分支 `zc/probe-flakes`，日志前缀 `pfl`。
