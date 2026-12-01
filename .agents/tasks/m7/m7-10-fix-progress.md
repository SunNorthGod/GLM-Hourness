# m7-10 修复轮（task-17 六条）进度 · 分支 hz/m7-10

2026-12-02。开工先变基：`864fef9d`（只重渲染 graph.svg）与 main 冲突，按任务书丢弃；`db1a5a4c` 变基为 `772c3a43`（基线 main `2d2aae41`），package.json 冲突解成 `ui-quota-ring` 与 `calibrate-score` 都在 `test:3`。

## 六条处置（各注明验证层）

1. 挡路（`env.desktop` 读 `VersionInfo.ProductVersion`，各 rc 读成同一个 `0.2.2.0`）：改读 `VersionInfo.FileVersion`。本机 `DeepSeek Harness.exe` 只读查询（未启动）：ProductVersion `0.2.2.0`、FileVersion `0.2.2-rc.5`。`scripts/calibrate/run-calibrate.mjs` 的读取与注释、`scripts/sandbox.mjs` 的 `desktopExe` 注释、`docs/ORCHESTRATION.md` §10.5.1「环境」行随改。验证：字段取值实读 + 门禁。
2. pass^K 分母收进计入运行不足 k 次的格：`summarize` 只把计入运行满 k 次的格收进 `passK`（`cells`/`passed`/`rate`），有计入运行但不足 k 次的格单列 `passK.short`；无计入运行的格照旧不出现。L2：`tests/calibrate-score.spec.ts` 改两处期望、新增 short 分支用例与满格失败用例。
3. 收尾行「N/M completed」把无效、环境错、停在边界的运行算进分子分母：新增导出 `countedRunsOf`（与 `summarize` 共用的「计入」判式），收尾行改经它计数，注记（invalid/infra/boundary）保持。L2：`countedRunsOf` 用例。
4. 文档过期：ORCHESTRATION 1274 「每次运行的 `bounds`」→`env.bounds`；1277 「`result.json` 记 `arm`」→配置戳 `profile` 记 `arm`；§10.5.3 标题写明「候选标定题：」标签由主 Agent（或编排者）手写、harness 还不写复盘节点（`src/execute/drive.ts` D5，M7 设计 §3.15/P5 未落地）；HANDOFF 27 三个任务→六个（带集别）、163 M7 行补 `m7-10`（真跑按 M7 设计 §12 时机另排）。验证：逐处实读改后文本。
5. 两道回归题基线未记：ORCHESTRATION §10.5.1 集别句后补——`bugfix-shell-redirect` 消融批 A0 两档 9/11（`glm-5.3` 5/5、`glm-5.3-flash` 4/6，`.agents/tasks/ablation/results.md:21,24`）与 2026-11-15 真跑 2/2；`graph-memory-reuse` 只在 A3 臂真跑过一次（`glm-5.3`，完成，`DESIGN.md` §5.2a 采纳核验）；并注明两条基线不饱和。验证：源文件实读（表格行与 DESIGN 行核对）。
6. `tests/glm-metrics.spec.ts` 并发 `view()` 竞态：第二个调用改在第一次起读之后发出（等 `gate.release` 被赋值并断言），starter 不再由竞态决定。验证：单 spec 连跑 8 次（16 用例/次）全绿 + 全链绿。

## 门禁（工作树 `.worktrees/hz-m7-10`，日志在主检出 `.llm/logs/`，副本在 `%TEMP%\glm-hourness-logs-1202\`）

第一轮（变基到 main `2d2aae41` 后，`m10f-*.log`）：build exit 0、preflight exit 0、test exit 0（TAP 合计 4130/4130/0；棘轮 eslint 57 / knip 18 / jscpd 1 持平）；全量探针 `node scripts/probe/run-probe.mjs`（先 `unset GIT_CONFIG_COUNT GIT_CONFIG_KEY_0 GIT_CONFIG_VALUE_0`）**637/637 passed，exit 0**，`calibration fence` 四行核对全 PASS（含任务书点名的两行：判无效、不进汇总）；排队等了两把探针锁（编排方两批在跑）后自取。

变基（main 进到 `78590848`：docs-drift、lessons-seed、design-context-ug、图落地批；与 main 唯一冲突 `docs/HANDOFF.md` 两处已解：tests 行取 main 的 249 spec 数与本车道的集别分组，M7 行保留「修复轮在分支 `hz/m7-10`，未合入」的现状并带真跑待排）。重跑门禁（`m10f2-*.log`）：build exit 0、preflight exit 0、test exit 0（TAP 合计 4130/4130/0；棘轮 57/18/1 持平）。探针不重跑：main 的推进不碰 `scripts/probe/`、`scripts/calibrate/` 与探针读取的任何文件（探针检查面不变），docs 与图节点变化不影响探针场景（场景用自建夹具，探针源码只在小节注释里提 docs）。

## 未做 / 边界

- 不跑标定（不发真实模型请求）；`env.desktop` 的新读法要等真跑批次才落值，本批只验证了读取方式与本机取值。
- M7 行在 HANDOFF 里仍写「未合入」：合入由编排方做，届时该行随合并批再更新。
