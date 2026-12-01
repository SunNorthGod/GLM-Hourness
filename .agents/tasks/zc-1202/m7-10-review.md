# m7-10 修复轮独立复审任务书

先读 `.agents/tasks/zc-1202/common.md`。本复审**只读**：不改跟踪文件、不写图、不跑
build / test / 探针、不发真实模型请求、不起任何桌面或 headless 实例；只写一份复审报告。

## 复审什么

分支 `origin/hz/m7-10`（两笔：`b38dbdfc` 第一轮本体「练习题只查有没有改坏」；
`41ff928f` 修复轮）。它是任务 `task-17`（审查）第 1 轮六条发现的修复，按 `question-50`
的推荐项做的（修完独立复审，复审不过就停下问人）。主检出 main 在 `f7bd42fd`，分支
基点在 `78590848`，评审以 `git diff main...origin/hz/m7-10` 为准（先 fetch）。

## 对照着读

- 第 1 轮审查的六条发现：图节点 `task-17`（`docs/graph/nodes/task-17.json`）2026-11-24
  的两条批注，与 `.agents/tasks/m7/` 下第 1 轮审查的落盘记录（找 2026-11-24 的
  review 文件）。
- 修复车道的进度与取舍：`.agents/tasks/m7/m7-10-fix-progress.md`（在分支上）。
- 设计：`.agents/tasks/m7/design.md` §10.5（标定：pass@1 / pass^K、计入与不计入、infra、
  复盘）、§3.15 与 D5（复盘节点）、§12（真跑时机）；`docs/ORCHESTRATION.md` §10.5.x。
- 代码：`scripts/calibrate/score.mjs`、`run-calibrate.mjs`、`scripts/sandbox.mjs`、
  `scripts/probe/run-probe.mjs` 的 calib-fence 检查、`tests/calibrate-score.spec.ts`、
  `tests/glm-metrics.spec.ts`、六个 `tests/calibration/*/task.json`。

## 评的清单

1. **六条逐条**：每条是修在根上还是盖了一层——指给证据（文件:行）。挡路的那条
   （`env.desktop` 改读 `FileVersion`）：读代码确认它只做只读查询、取值字段对；本机
   exe 的版本信息可用 PowerShell 只读查询核对（不启动它）。
2. **第一轮本体没被修坏**：越界读取让整次运行作废且不进汇总；infra 另列；pass@1 与
   pass^K 按题集分；`passK.short` 的语义（计入不足 k 次的格单列、零计入格不出现）与
   `countedRunsOf` 和 `summarize` 共用一份「计入」判式——读实现核。
3. **glm-metrics 竞态**：修法是测试侧等首次起读后再发第二个 `view()`。判：产品侧
   有没有竞态（两个读者同时起读时 `gate.release` 的设定次序会不会丢），还是只有测试
   的次序假设错了。产品侧有竞态就挡。
4. **文档与行为一致**：§10.5.1 环境行、§10.5.3 标题与「候选标定题」标签的写法、
   HANDOFF 的 m7-10 行与六任务集分组——有没有把没做的事写成做了。
5. **探针检查**：calib-fence 新增或改动的检查有没有放宽既有断言；登记是否合规。
6. **范围**：有没有任务书没要的改动夹带进来。

## 交回

报告写 `.agents/tasks/m7/review-m7-10-round2.md`：结论（APPROVED / APPROVED WITH
NOTES / CHANGES REQUESTED），发现按 F1、F2… 编号，每条带严重度（挡 / 不挡）、证据
（文件:行）与建议改法。六条逐条给「已修 / 部分修 / 未修」的判定。没有发现就写没有。

工作区：不需要；日志不产生。
