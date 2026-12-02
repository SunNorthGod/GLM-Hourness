# zc-morning-windows 车道进度（2026-12-02）

任务书 `.agents/tasks/zc-1202/morning-windows.md`：四答晨报的花费一节两扇并排（M7 设计 §13 ③，人 2026-12-02 答「两扇并排」）；图节点 `zc-morning-windows`。分支 `zc/morning-windows`，工作树 `.worktrees/zc-morning-windows`，基点 main `ba8e3529`，交回前变基到 main `00f3e516`（zc/ug-metrics 与收尾文档对账并入）。车道提交一个：`24df8d24`（变基后）。

## 落了什么

- `src/report/four-answers.ts`：花费一节两扇。`usage` 输入在场时先出标题行「本期（今天）：」，其下用 `usagePanelOf`/`usagePanelLines`（`basis: false`，`scope` 为 `usageScope` 缺口行）按报告自己的 `inPeriod` 窗取本期记录渲染——与 `/hourness` 报告「用量（今天）」一节同一套函数与字；空期写「- 无模型调用」加缺口行。之后标题行「整本：」，其下逐字是收集器的 `glm/usage` 条目（text+detail）。`usage` 缺省（调用方带不来流水，如无数据行）保持改前单扇形状，status.spec 的同源断言因此原样成立。无钟表无随机，同输入同文本保住。
- `src/operate/index.ts`：morning kind 读用量流水整本（`readUsage`：可解析行；文件缺失或读不了=空；无路径=undefined）、缺口文件（`gapLines(parseGaps(...), now, {}, sinceMs)`）与计价服务（`pricingService`，服务抛错每工具告警一次）传入 `fourAnswers`。整本扇不在此重算。
- `tests/four-answers.spec.ts`：两扇用例——本期扇等于面板函数对同期记录的输出、也等于 `morningReport` 对同输入的「用量（今天）」节（改前逐字）；整本扇等于条目逐字；无计价时说明行随行；空期加缺口行。既有单扇断言（`usage` 缺省）原样保留并通过。
- `tests/operate-row.spec.ts`：接线用例——真临时 userHome 写流水、提供数据行与计价服务，断言两扇都在、全流水在报告当日时两扇都等于条目行；`hostWith` 加 `extra` 服务参数，旧用例不动。
- `scripts/probe/run-probe.mjs`：operate-report 的晨报用量检查改为两扇检查——整本扇逐字等于收集器条目；本期扇在探针流水全落在报告当日时也逐字相等（运行跨日时退化为只查整本扇，红项可归因为跨日而非缺陷）。检查沿用 `operate-report:` 前缀，无新场景，`CHECK_SCENARIO_PREFIXES`/`CHECK_SCENARIO_LABELS` 无需新增。
- `docs/ORCHESTRATION.md` 三处同批：§11.3 面板段的「等 M7…再定」句改已定并指向 §12；§12 计划段的花费一句改两扇落地；§12 四答晨报段的「两扇窗口径待人定」句改已定并写明落点与标题行，`/hourness` 切四答文本仍标待做。

## 变基

main 前进到 `00f3e516`（并入 zc/ug-metrics、zc/docs-1202b 等）后 `git rebase main`。冲突两处，均只是 import 行（ug-metrics 给四答与运维行加了 `userGapCounts`），两边都留；语义面干净——他们的 `report.user-gaps` 是渲染后进指标流水的计数，不进报告文本，与本车道的两扇各走各路。变基后门禁三道与全量探针全部重跑（见下）。

## 与任务书/节点正文的一处出入（实读代码后修正方向）

任务书与节点正文说「四答晨报的『用量（今天）』一节在现在的本期切片旁加整本一扇」。实读：四答晨报的花费一节自状态板块第 6 批（4acd7abf）落地起就是整本条目（`hubEntryLines(input.status, 'glm/usage')`，标题「花了多少」）；本期切片（标题「用量（今天）」）在 `/hourness` 的 `morningReport` 里。§13 ③ 的终点（两扇并排、本期扇的字不变、整本扇照条目）不受影响，实现按「在整本扇旁加本期扇」落：方向与任务书字面相反，终点一致。`/hourness` 报告未动。

## 契约决定（评审可重点看）

`usage` 输入定为「调用方读的整本流水，报告自己按 `inPeriod` 切本期」——与四答报告对 checks/advances/walks 三本账的既有惯例一致（调用方给整本，报告自切窗）。第一版定为「调用方先切好本期」，被自己的 L2 用例打回（test1 红 1 项），修在根上后 `readPeriodUsage` 收敛为 `readUsage`。`morningReport` 的契约（其调用方先切）未动。

## 门禁与探针（日志在主检出 `.llm/logs/`，备份 `%TEMP%\glm-hourness-logs-1202\`）

以变基后代码为准（*2/*3 系列是变基前对旧基点跑的同码门禁，数字在变基前版本上，作废留档）：

- build：`mwin-build3.log`，exit 0
- preflight：`mwin-preflight3.log`，exit 0
- test：`mwin-test3.log`，exit 0，TAP ok 4166 / not ok 0（含 ug-metrics 并入的 5 个新用例）；棘轮 eslint 57（压制）/ knip 18 / jscpd 1，全平
- 全量探针：`mwin-probe2.log`，653/653，exit 0；operate-report 的两扇检查 PASS（真运行时里两扇数字都等于收集器条目）
- 变基前留档：build2/preflight2 exit 0、test2 exit 0（4161 ok / 0 fail）、probe1 653/653；test1 exit 1（红 1 项，本车道第一版契约被自己的用例打回，见上）
- SHA-256（备份件，终版）：build `a068ca40…`，preflight `42be04e6…`，test `0ae8b230…`，probe `c417b02f…`

## 没做的事

- 面板的用量清单与 `/hourness` 命令文本（含「面板」节）：任务书不在本车道，未动。
- `DESIGN.md` §2.6 批次叙述里的「两扇窗的口径由 M7…时定」与 `HANDOFF.md` 的「还缺」句：口径已定后这两处陈述过时；本轮 main 已并入收尾文档对账车道（zc/docs-1202b），其覆盖面以那批为准，本车道未再动，交回报告点名。
- 不发真实模型请求、不跑标定、不读不拷凭证、不碰 `~/.dsh`：全程未违。
