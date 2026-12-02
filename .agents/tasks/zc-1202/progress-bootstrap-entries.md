# 车道进度：zc/bootstrap-entries（2026-12-02 批，接管扫描列用户入口）

工作树 `.worktrees/zc-bootstrap-entries`，分支 `zc/bootstrap-entries`，已 rebase 到 main `4d7bc85b`
（task-13/m7-10/glm54/probe-runner 合入后）。
任务书 `.agents/tasks/zc-1202/bootstrap-entries-impl.md`；设计依据 `user-entries-design-2026-12-02.md`
0.2（两轮评审：CHANGES_REQUESTED→APPROVED WITH NOTES）。

## 做了什么

- 新纯模块 `src/bootstrap/entries.ts`：四类入口判据（README 用法段 usage、bin 子命令 cli、
  五家文件式路由 route、examples 目录与 demo/example/playground 候选 example），usage/cli
  按行首词互斥（cli 文字去掉 `$`/`>` 提示符），按 id（SHA-256 前 12 位）兜底去重先到先得；
  封顶总 80（30/30/40/10），超出按跟踪表文件顺序取前 N、其余只计数并进 `truncated` 的
  `entries:<kind>`；文字过 `redactSecrets`、超 120 码点截断加 `…`；e2e 词表（整词
  `e2e|integration|playwright|cypress|puppeteer`，独立一份、不与 `looksCostly` 合并）在候选
  （含展开文字）与 usage 行并集里恰命中一条时给 `` `walk 命令 $ <文字> {flow}` `` 建议；
  `entriesMarkdown` 写 `entries.md`（空结果正文「（无）」）。
- `scan.ts`：`ScanResult` 加可选 `entries`；`collectEntries` 在候选之后用同一 `read()`（HEAD
  或工作区）与路径池跑；`fitScan` 溢出次序改为先砍 `docs.files`、再整体去掉 `entries`
  （`truncated` 记 `entries`）、再对半砍候选；`ScanOutput` 加 `entriesMd`（fit 之前算好的草稿）。
- `runtime.ts`：`prepare` 在 `writeScan` 之后恒写 `entries.md`；`reviewDeps` 加 `entries`
  （从 `scan.json` 读回，读不到为 undefined）。
- `notice.ts`：`existingText` 文件清单加一行（60 字符）、提议 `norm-merge-gate` 的第 4 步加
  walk 半句（52 字符）；`newText` 第 3 句加同形半句；补缺路不加（gapsText 明令不提目标）。
- `present.ts`：`listFull` 在 Commands 之后加原料节（计数行、至多 20 行、其余只计数、
  walk 行计数）；`ListView` 加 `entriesFound`、`FullView` 加 `entries` 与 `walkLines`；
  `notTakenOf` 加「读到的用户入口没有画进图，画哪些等访谈」候选；`resultMessage` applied
  分支在愿望句之后加指路一句。
- `review.ts`：`viewOf` 的 nodes 映射解析正文 `入口：` 行（至多三条）填进现成的 `— <source>`
  位；`walkLines` 取 `parseGateNorm(...).walks.length`；`bootstrapReviewTool` 读 entries 挂进
  视图并算 `entriesFound`；`ReviewDeps` 加必需成员 `entries`。
- L2：新 `tests/bootstrap-entries.spec.ts`（16 例，挂 `test:3` 链、插在同族 spec 旁）；
  `bootstrap-row.spec.ts` 的提醒断言扩新行、长度注释更新；`bootstrap-paths.spec.ts` 补
  提醒新行断言；`bootstrap-review.spec.ts` 的 `reviewDepsOf` 补 `entries`、`listFull` 断言补
  原料节。
- 探针（`scripts/probe/run-probe.mjs`，独立提交）：夹具加 README 用法段与 `examples/demo.js`，
  用同一 HEAD 的真代码断言计数（usage 2 / cli 0 / route 0 / example 1）与恰一条 walk 建议；
  `bsRoundTail` 的门禁验收抄上建议行；`bootstrap-existing` 加 4 条检查（entries.md 计数与
  建议行、parseGateNorm 的 walks 恰一条且不在 commands、收尾消息指路句、review-1.md 原料节），
  `bootstrap-gaps` 加 1 条检查（entries.md 照写、提醒不提）；`bsListAsk` 补 `entriesFound`
  使脚本问句与运行时逐字一致；既有检查的子串/计数断言未放宽。
- 设计 0.6 同批修订：§3.3（读什么表加用户入口一行、输出清单加 entries.md、限额段写封顶与
  溢出次序）、§5.1（已有项目模板加行与半句、新项目模板半句、补一段长度账与三条路的覆盖
  说明）、§7.3（listFull 原料节与入口段、notTaken 新候选及其位置）、§7.4（applied 加指路句），
  §20 加「0.6（用户入口批）」修订行；版本号未动。
- `docs/ORCHESTRATION.md` §19：扫描抽取加用户入口一条、草稿文件与提醒加行、§19.5 加原料节
  与入口段一条、notTaken 位置与收尾指路句、两处 L2 清单行；`docs/HANDOFF.md` §8 接管行同批。

## 与方案稿 0.2 的三处偏离（实读证据，交回报告同报）

1. 提醒两处加行比 0.2 的字面短（60+52，0.2 记 83+54）：同一 L2 夹具的已有项目提醒基准实测
   2,879（0.2/评审记 2,845；`git log 2d2aae41..main -- src/bootstrap/notice.ts` 为空，基准
   漂移不在 notice.ts 本行），0.2 字面落地 3,018，越过 `tests/bootstrap-row.spec.ts:503`
   钉住的 ≤ 3,000；上限不抬高，按钉住的数把字面收窄（现值 2,992）。完整措辞保留在
   `entries.md` 文件头与 `review-<n>.md` 节标题（无上限约束的两处）。
2. `notTaken` 新候选的位置：0.2 写「候选表末尾追加」，但现表末位是无条件兜底（非补缺路的
   「没自动开工…」恒成立），末尾追加永远轮不到、是死分支；实现放在条件候选（changed /
   leftOutChecker / leftOut）之后、兜底之前，`entriesFound > 0` 时成立。设计 0.6 §7.3 与
   §20 修订行按实现写。
3. `usage` 判据「行首词等于某个脚本名」的来源按第 2 轮评审备注钉死：根清单（根
   `package.json`）`scripts` 的名字，从清单候选（origin manifest、根路径）取，`entries.ts`
   注释与 L2 用例写明；行首词命中 `bin` 名归 cli 的互斥照 0.2。
4. （补充，不算偏离的裁定）`pages/**`、`src/pages/**` 里 `_` 前缀段（Next/Nuxt 私有文件夹
   约定）与无扩展名文件不出路由条目；`src/routes/**` 只认 `+page.*`。L2 反例钉住。

## 门禁与探针记录（最终）

- 提交序列（rebase 后）：`2636c9fa` 实现 → `c0114d07` 探针 → `6a3bf3f9` 进度 → `d3fb245c`
  探针修复（walk 建议行原样进门禁提议，见下）。rebase 只 `package.json` 一步手工解
  （test:2 取 main 的 probe-isolation；test:3 保留 bootstrap-entries、找回 main 的
  calibrate-score），`tests/bootstrap-row.spec.ts` 与 `run-probe.mjs` 自动合；钉住的
  ≤ 3,000 断言还在（现为 `tests/bootstrap-row.spec.ts:509`）。
- 三道门禁（rebase 后的树）：build EXIT=0、preflight EXIT=0、test EXIT=0（4,158 通过 /
  0 失败，含 `bootstrap-entries.spec.ts` 16 例）。日志 `.llm/logs/bse-{build,preflight,test}.log`，
  SHA-256 在 `%TEMP%\glm-hourness-logs-1202\`（build `0578c570…`、preflight `fdf1f004…`、
  test `1d0b052f…`）。
- 全量探针第 1 轮（`.llm/logs/bse-probe-run1.log`，run 目录 01-37-47Z，commit `6a3bf3f9`）：
  641 PASS / 4 FAIL / EXIT=1。归因：2 FAIL 是 `env-checks-timeout` 真睡眠计时
  （elapsedMs 5985 进位成「stopped after 6.0 s」，经验板 C-fdee98/L-2d68e6 的已知高载
  flake 族；env 模块本批未动）；2 FAIL 是本车道脚本错——`bsRoundTail` 给已自带反引号的
  建议行又包一层，`parseGateNorm` 的单层剥引把整行读成 prose（walks []; commands 1；
  review-1.md 无 walk 计数），`d3fb245c` 改为原样喂行。
- 全量探针第 2 轮（`.llm/logs/bse-probe.log`，run 目录 02-28-05Z，verdict.json commit
  = `d3fb245c`）：644 PASS / 1 FAIL / EXIT=1。本批全部 6 条 entries/walk 检查 PASS
  （entries.md 计数与建议行、门禁 walks 恰一条含 {flow} 且不在 commands、收尾指路句、
  review-1.md 原料节与 walk 计数、gaps 的 entries.md 照写且提醒不提）。唯一 FAIL 是
  `rules-peak-stop-exit` V13——同一检查第 1 轮 PASS，两次运行间 rules 代码逐字节相同，
  且两轮期间 orchestrator 的全量探针在并行跑（Temp 有 01:59/02:08/02:28/02:37/02:52
  五个其他 run 目录），归因高载 flake、不在本批改动面内；由 orchestrator 在 main 的
  静默档合并门禁裁决。
- 登记情况：扩既有场景（bootstrap-existing/gaps 的检查），未新增场景 id，
  `CHECK_SCENARIO_PREFIXES` / `CHECK_SCENARIO_LABELS` 不需要新条目。
- 备注：`d3fb245c` 只动 `scripts/probe/run-probe.mjs` 一行（不在 build/preflight 面；
  test:1 的 check-lint 覆盖 scripts/，该行只是去掉一层字符串拼接），三道门禁的数字
  来自其前一提交的树；main 合并门禁会全量复跑覆盖。
