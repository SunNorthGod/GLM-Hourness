# m7-10 修复轮独立复审（第 2 轮）· 分支 `origin/hz/m7-10`

2026-12-02。复审对象：`git diff main...origin/hz/m7-10`（合并基点 `78590848`，两笔：`b38dbdfc` 第一轮本体、`41ff928f` 修复轮）。复审只读：实读分支版代码与文档、本机只读 PowerShell 查询 exe 版本信息（未启动 exe）、读 `.llm/logs/m10f*.log`；未跑 build / test / 探针，未发模型请求。行号均指分支版文件。

## 结论

**APPROVED WITH NOTES**。第 1 轮六条全部修在根上（六修，零部分修零未修），无挡路发现。三条不挡路注记见 F1–F3，均可随合并批处理，不要求修复轮再动。

验证层：除注明处，逐条实读分支代码与文档；`env.desktop` 的字段取值经本机只读查询核实；门禁与探针数字读 `.llm/logs/` 日志核实（L3 记录，非本车道重跑）。

## 发现

### F1（不挡）HANDOFF 的 spec 数在分支上差一

`docs/HANDOFF.md:27` 写「249 个 spec」；分支实际有 250 个（本车道新增 `tests/calibrate-score.spec.ts`）。进度文件说明该行取的是变基时 main 的数字；合入后若无合并批更正将差一。

建议：合并批更新 HANDOFF 时随 M7 行一并改成合并后的实数。

### F2（不挡）分支基点落后 main 四笔，探针地板数字随合并再定

分支变基到 `78590848` 后 main 进到 `f7bd42fd`（`a226ad76` bootstrap-face 加了 3 条探针检查、改 `scripts/probe/run-probe.mjs` 与 `src/bootstrap/index.ts`，与分支内容无文件冲突，`f7bd42fd` 是合并提交）。合入前照惯例再变基；分支记的 637/637 只对其自身基点成立，合并后地板以合并批的重跑为准。

建议：编排方按现行流程变基 + 重跑门禁即可，无需修复轮动作。

### F3（不挡）门禁所测树与推送尖的差只在进度文件

门禁日志（`.llm/logs/m10f2-*.log`、`m10f-probe.log`）的 build 戳是 `95dddaf9`，推送尖是 `41ff928f`；两树 `git diff` 仅差 `.agents/tasks/m7/m7-10-fix-progress.md`（门禁小节措辞重写），代码、测试、文档逐字节一致，门禁结论对推送内容有效。

建议：无需动作，记录在案。

## 第 1 轮六条逐条判定

| # | 第 1 轮发现 | 判定 | 证据（分支版） |
| --- | --- | --- | --- |
| 1 | 挡路：`env.desktop` 读 `ProductVersion`，各 rc 同值 | **已修** | `scripts/calibrate/run-calibrate.mjs:226-233` 改读 `(Get-Item -LiteralPath '<exe>').VersionInfo.FileVersion`，读不到为 null 加 warn，非 win32 为 null；`scripts/sandbox.mjs:61-62` 导出 `desktopExe`；`docs/ORCHESTRATION.md:1291` 环境行随改并写明两字段取舍。实读代码确认 `Get-Item` 是只读查询、不启动 exe，`-LiteralPath` 加单引号转义（`replaceAll("'", "''")`）。本机只读核对（未启动 exe）：FileVersion `0.2.2-rc.5`、ProductVersion `0.2.2.0`，与分支注释和文档的取值一致，FileVersion 能分开 rc 号 |
| 2 | pass^K 分母收进计入不足 k 次的格 | **已修** | `scripts/calibrate/score.mjs:109-137`：格按计入运行分组，`full` 只收满 `repeat` 次的格进分母（`cells`/`passed`/`rate`），有计入运行但不足 k 次的格单列 `passK.short`（`score.mjs:121,135`，仅 short>0 时出现键），零计入格不进 `cells` 故不出现；L2 `tests/calibrate-score.spec.ts` 钉住 short 分支、满格失败格、空汇总 null、逐格 pass^K。按集分开报：`run-calibrate.mjs:499` `summary.bySet` |
| 3 | 收尾「N/M completed」把无效/环境错/边界算进分数 | **已修** | 新导出 `countedRunsOf`（`score.mjs:92-94`，计入判式唯一出处），`summarize` 内部（`score.mjs:110`）与收尾行（`run-calibrate.mjs:526-528`）共用同一判式；边界、无效、环境错改在分数后作注记，另加 `CAVEAT` 一行（`run-calibrate.mjs:528`，`results.json` 的 `caveat` 在 494，compare 输出在 141）。L2 钉 `countedRunsOf` |
| 4 | 文档过期：bounds、arm、HANDOFF 两处、§10.5.3 标题 | **已修** | `ORCHESTRATION.md:1274`「每次运行的 `bounds`」→`env.bounds`；:1277「`result.json` 记 `arm`」→配置戳 `profile` 记 `arm`（`run-calibrate.mjs:442` 每次运行 `profile: {rows, arm, permission}`，`configOf` 读 `options.arm` 不受影响）；`HANDOFF.md:27` 六任务带集别分组、:163 M7 行补 `m7-10`（如实写「修复轮在分支、未合入」，真跑按 M7 设计 §12 时机另排）；`ORCHESTRATION.md:1312` §10.5.3 标题写明「候选标定题：」今天由主 Agent（或编排者）手写、harness 还不写复盘节点。核实：`src/execute/drive.ts:27`「D5: comment only, no retro node」属实；`候选标定题` 在 `src/`、`scripts/` 无写入方读取方；`src/graph/tools.ts:300` 的 propose 描述确有「in-progress 下的任务直接批准」；引用提交 `29211edf`、`22990cdd` 存在且主题对得上 |
| 5 | 两道回归题归集基线未记 | **已修** | `ORCHESTRATION.md:1271`（现有任务段末「集别与来源」）：shell-redirect 消融批 A0 两档 9/11（glm-5.3 5/5、flash 4/6）——与 `.agents/tasks/ablation/results.md` 的 A0 两行逐字核对一致；2026-11-15 真跑 2/2——与 HANDOFF 指标行「4/4 两题」一致；graph-memory-reuse 仅 A3 臂真跑一次（glm-5.3，完成）——与 `docs/DESIGN.md:702` 的采纳核验行一致；并写明两条基线不饱和 |
| 6 | glm-metrics 并发 `view()` 偶发红 | **已修**，且产品侧无竞态 | `tests/glm-metrics.spec.ts:218-226`（分支版）：第二个 `view()` 改在等 `gate.release` 被赋值并断言「第一次起读」之后发出。产品侧实读 `src/glm-llm/quota.ts:340-352`：`readDue` 从第二次 `inflight` 复查（343）到赋值（350）在同一条微任务续体内同步完成，两个并发调用不可能都落到起读，后到者必联乘（join）并保留起读者的 asker（339 注释即契约）；「join 保留 starter」是设计行为，丢的只是测试原来的次序假设。修复位置正确，产品不动 |

## 第一轮本体未被修坏（任务书第 2 项）

- 越界读取作废且不进汇总：`run-calibrate.mjs:446-448` 每次运行算 `validityOf({fence: fenceDenied, outsideCalls: outside.length})`（拦下即无效）；`countedRunsOf` 把 `valid === false` 挡在均数与通过率外，汇总单列 `invalid` 计数，收尾行带「invalid (out-of-fence read, out of the summary)」注记。
- infra 另列：`infraOf`（`score.mjs:56-62`）分 `spawn`/`no-steps`/`checker` 三类，单列计数、收尾行注记、退出码仍以「任一运行 steps=0」判 1（响）。`taskFieldProblems` 在锁与桌面读取之前校验（`run-calibrate.mjs:213-215`）。
- pass@1 与 pass^K 按题集分：`summary.bySet`（`run-calibrate.mjs:499`）；`passK` 语义与 `countedRunsOf` 共用判式，见上表第 2、3 条。
- 逐笔核对：`git diff b38dbdfc 41ff928f` 只含六条的修复与进度文件，无第一轮行为被回退。

## 探针检查（任务书第 5 项）

- 新增两条检查（`scripts/probe/run-probe.mjs:6012-6013` 一带）：判 `validityOf` 对本场景真实圈禁记录与扫描结果得 `invalidWhy: ['fence','outside']`、越界调用数 4；`summarize` 把无效运行挡在 `passAt1` 外并单列。判定数据来自真跑场景的 `fence.jsonl` 与事件流，非替身值。
- 未放宽既有断言：两条既有 fence 检查逐字未动；场景构造参数逐项等价（只把步与 places 抽成 `fenceSteps`/`fencePlaces` 复用）。
- 登记合规：两条标签前缀 `calibration fence` 落在既有 `CHECK_SCENARIO_PREFIXES['calibration fence'] → ['calib-fence']`，无无主标签。
- 日志核实：`.llm/logs/m10f-probe.log` 637/637 passed、`PROBE_EXIT=0`，四条 `calibration fence` 全 PASS；`m10f2-build.log` `BUILD_EXIT=0`、`m10f2-preflight.log` `PREFLIGHT_EXIT=0`、`m10f2-test.log` `TEST_EXIT=0`、TAP 尾行 `# fail 0`。

## 范围（任务书第 6 项）

改动 16 个文件全部对着六条 + 现行纪律：`package.json` 是新 spec 进 `test:3` 链（棘轮要求），进度文件是纪律要求，其余见上表。无图写入、无任务书外夹带。

## 没做的事

- 未跑 build / test / 探针、未发模型请求、未起任何实例：任务书定为只读，门禁数字全部引自分支自己落的日志。
- 未核对 `env.desktop` 在真实标定批次上的落值：真跑按 M7 设计 §12 时机另排，本批无人要求。
