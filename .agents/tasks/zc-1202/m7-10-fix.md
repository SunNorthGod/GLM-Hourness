# m7-10 修复轮任务书

先读 `.agents/tasks/zc-1202/common.md`。

## 背景

图节点 `m7-10`「练习题只查有没有改坏」的第一轮实现已在分支 `hz/m7-10`
（`864fef9d` + `db1a5a4c`），独立审查（节点 `task-17`，报告
`.llm/execute/reports/hz-m7-10-a1-nt240s.md` 与 `docs/graph/nodes/task-17.json` 的
history）判 CHANGES_REQUESTED：挡路 1 条、不挡路 5 条。图上 `question-50` 的推荐项
是「按挡路项再修一轮」，本车道就是这一轮。

## 工作区（已存在，复用）

- 工作树 `.worktrees/hz-m7-10`，分支 `hz/m7-10` @ `db1a5a4c`，干净；它自带
  `node_modules`（真目录），不用挂联接。
- 先变基到 main（现 `2d2aae41`）：`864fef9d` 只重渲染了 `graph.svg`，与 main 冲突
  就**丢弃这一笔**（main 的 svg 已是现行），不手改 svg。变基后重跑门禁。
- 分支推 origin（远端还没有这条分支）。日志前缀 `m10f`。

## 修什么

逐条读 task-17 的六条发现原文，全修（挡路项必修，不挡路项同轮修掉）：

1. **挡路**：`scripts/calibrate/run-calibrate.mjs` 的 `env.desktop` 读的是
   `VersionInfo.ProductVersion`（本机得 `0.2.2.0`，各 rc 版读成同一个值）。改读能
   分开 rc 号的字段（`FileVersion`，本机 `0.2.2-rc.5`），或两个字段都记；
   `docs/ORCHESTRATION.md` 里对应的「exe 的 ProductVersion」随改。实读确认字段的
   取值方式后再改。
2. `scripts/calibrate/score.mjs` 的 pass^K 分母收进了计入运行不足 k 次的格。
3. `run-calibrate.mjs` 收尾行的「N/M completed」把无效、环境错、停在边界的运行算
   进分子分母。
4. 文档过期：ORCHESTRATION 的 `bounds` / `arm` 位置、HANDOFF 的标定题数与 M7 行；
   §10.5.3 写「已实现」但「候选标定题：」标签在 `src/` 里没有写入方也没有读取方
   ——文档要如实写现状，不把没有的机制写成有。
5. 两道归回归题的基线没记（§10.5.1）。
6. `tests/glm-metrics.spec.ts` 的并发 `view()` 竞态偶发红（修测试的等待次序）。

过时的条款整条重写，不在旧条款上叠补丁。

## 验证

- L2 钉每处判定分支（`tests/calibrate-score.spec.ts` 等）；门禁三道全绿；全量探针
  一次（地板 635，`calib-fence` 场景两行核对保持 PASS）。
- **不跑标定**（不发真实模型请求）；`env.desktop` 的取值用本机
   `DeepSeek Harness.exe` 只读核对一次（文件版本信息查询，不启动它）。

## 交回

进度追加到 `.agents/tasks/m7/` 下本车道自己的记录文件（不改别人的）。报告写明
六条各自的处置与验证层，留待独立复审。
