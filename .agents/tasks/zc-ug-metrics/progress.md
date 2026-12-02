# zc-ug-metrics 车道进度

任务：用户图剩余两个指标种类（`design.user-graph`、`report.user-gaps`），图节点
`zc-ug-metrics`，任务书 `.agents/tasks/zc-1202/ug-metrics.md`。工作树
`.worktrees/zc-ug-metrics`，分支 `zc/ug-metrics`，基点 main `ba8e3529`。

## 规格（实读来源）

- 图节点 `docs/graph/nodes/zc-ug-metrics.json` 的 body：`design.user-graph` 在
  确认、放行、做完三时刻各一条（roles/flows/steps/unserved/orphanModules/phase），
  `report.user-gaps` 在晨报生成时一条（unserved/orphan/failed/outdated）。
- 设计 0.4.1 全文实读：两个种类只在 §11 的 metrics 请求行点名（「四个种类」，
  §8.1 是失败预案表，`execute.walk` 出现在其记录列）；字段表设计 0.4.1 没写，
  以节点 body 与 graph-ops-2026-12-02.json 的 metrics 批注为准。
- 本车道补的一个决定：`design.user-graph` 在批注的六个字段之外加了 `goal`
  （id 型）。三个时刻的快照要按目标分组读，兄弟 design.* 种类全部带 goal，
  `execute.walk` 也带；不加则「放行后加步骤的次数」无从对账。已写进闭表注释
  与 ORCHESTRATION §10.6。
- 相应的决定二：`report.user-gaps` 按批注的「晨报生成时一条」做成每次晨报调用
  一条、四项为各开着目标用户图缺口之和（不带 goal 字段）；项目图读不出时不交
  （缺席，不写造出来的零），与 `operate.dora` 的缺席口径一致。

## 落点（实读后接的线）

- `src/shared/metrics.ts`：`DesignBodies` 加 `design.user-graph`；新增
  `ReportBodies`（`report.user-gaps`）；`EmittedEvent` 并入。词汇源头注释补
  「user graph design 0.4.1 §11」。
- 闭表：`src/metrics/kinds/design.ts` 加一行（phase/goal 为 id，五个计数为
  int）；新文件 `src/metrics/kinds/report.ts`（四项全 int），编译期契约检查
  同现有各表；`kinds/index.ts` 并入 `REPORT_KINDS`。
- `design.user-graph` 三时刻：
  - 确认：`src/design/record.ts` 的 `confirm()`，`outcome === 'confirmed'` 时；
  - 放行：`release()`，`module === undefined && outcome === 'released'` 时
    （分模块目标的框架放行算目标放行；单个模块的放行不算）；
  - 做完：`src/execute/drive.ts` 两处完成写入成功后（reconcile 与完成门禁凭据），
    经 `designMetricSink(deps.lookup)` 交，`by: design`，与 `git.snapshot` 由
    guard 交同一条路；goalChanged 一处的图重读包 try/catch，读不出只丢事件、
    不挡 completionTell。
  - 构造在 `src/design/metrics.ts` 的 `userGraphEvent`：无用户图或推导抛错的
    目标不交（undefined，不造零）。
- `report.user-gaps`：计数在 `src/report/four-answers.ts` 的 `userGapCounts`
  （与晨报流程块同源的 `userViews`；failed 取 `step:failed` 缺口，outdated 取
  `flowWord === OUTDATED_LABEL` 的流程）；交点在 `src/operate/index.ts`
  `kind === 'morning' && 'nodes' in graph` 时，`by: operate`，只进流水不进晨报
  正文；用量段一字未动（zc/morning-windows 车道的写域）。

## L2

- `tests/metrics-schema.spec.ts`：design 名单加 `design.user-graph`，新 pin
  `report` 名单，总数 98。
- `tests/design-metrics.spec.ts`：确认时刻一支（画了用户图：1/1/2、unserved 2、
  orphanModules 0；无用户图：不交）、放行时刻一支（每步有人负责：unserved 0）。
- `tests/execute-drive.spec.ts`：做完时刻一支（真实引擎 + rig，目标落 done 后
  经指标服务恰好一条 `design.user-graph`，by design，五个计数全对）。
- `tests/four-answers.spec.ts`：`userGapCounts` 表驱动一支（四类计数、
  全走通读零、无用户图目标不计）。
- `tests/report-metrics.spec.ts`：晨报交一条（by operate、四项、周报不交）、
  图读不出不交。
- 助手沉淀进 `tests/design-tools-helpers.ts`：`drawUserGraph`、`engineWrite`、
  `shownTo`、`agreeRecord`（design-user-graph 原地改用，design-metrics 新用例
  复用）；`tests/execute-drive-rig.ts` 暴露 `designMetrics`（服务级捕获）。

## 门禁与探针（2026-12-02 收尾数字）

- build：exit 0（`.llm/logs/ugm-build1.log`）。
- preflight：exit 0（`ugm-preflight1.log`）。
- 全量 `npm test`：exit 0，4163 通过、0 失败（`ugm-test1.log`）。
- 棘轮：eslint 57 / knip 18 / jscpd 1，与基线持平（中途新增用例被 jscpd 棘轮
  拦下 4 个克隆，已并掉：show/record 助手提进 helpers、计数用例改表驱动）。
- 定向探针：`operate-report` 14/14 exit 0、`glm-user-graph` 16/16 exit 0
  （`ugm-probe-operate-report.log`、`ugm-probe-glm-user-graph.log`）。
- 全量探针：653/653，exit 0（`ugm-probe-full1.log`）。
- 日志拷贝与 SHA-256：`%TEMP%\glm-hourness-logs-1202\`
  （build `289fa6d2…`、preflight `a5252b60…`、test `4e864146…`、探针全量
  `4fd65516…`、两把定向 `42aee449…` 与 `98641797…`）。
- rebase：收尾时 main 已前进到 `496973dd`（docs 车道：HANDOFF、
  ORCHESTRATION §18.5/§18.9、另一车道的进度文件），rebase 干净
  （`62e234b7`），rebase 前后 `src/`、`tests/` 逐字节一致——门禁与探针所见
  内容不变，按「同一份代码已经过了的门禁不重跑」沿用上面的数字。

## 提交

- `62e234b7`（rebase 后）= 本车道一件事：两个种类 + 三时刻与晨报交点 + 闭表
  + L2 + ORCHESTRATION §10.6 同批。
- 进度文件（本文件）随分支单独一笔。

## 已知边界

- 探针现役场景没有任何一个同时启用设计行/报告行与需要核对新事件的检查，本次
  未加 L3 检查（设计未点名要；L2 已钉时刻与字段）。operate-report 场景的晨报
  现在会在项目流水里多出一条 `report.user-gaps`，现役检查不数流水种类，不受影响。
