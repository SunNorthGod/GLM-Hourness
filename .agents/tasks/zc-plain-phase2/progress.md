# plain-phase2 车道进度（zc-1202）

写法检查切到第二阶段（plain-ui 1.3 §5.3）。工作树 `.worktrees/zc-plain-phase2`，
分支 `zc/plain-phase2`，原基点 `fe18655e`，交回前已 rebase 到本地 main
`4d7bc85b`（前位车道 2026-12-02 03:57 因用量上限中断，本车道接续）。

## 提交

1. 改写笔 `9fe6086d`（rebase 后 amend 过，含下述 zc-no-adapter 的重放）。
2. 切换笔 `f71897ad`（含探针 graph 行的第二阶段期望与追加的干净 propose）。

## 盘点

改写前的盘点（基点 `fe18655e`，规则按 `src/graph/plain.ts`，范围：未关闭节点的
`title` 与 `why`、提议式待决的 `proposal` / `notTaken`；`conclusion` 两阶段都只
警告，不在范围内）。共 7 处违规，全部在 7 个节点的 `title` / `why` 上，没有
question 的 `proposal` / `notTaken` 命中：

| 规则 | 数 | 字段路径 | 节点 | 原句 |
| --- | --- | --- | --- | --- |
| code | 4 | node.why | d-glm54 | 5.4 已上 Coding Plan 全档；现规则只认 5.3，5.4 会静默落到宿主缺省 |
| code | | node.title | docs-at-hand-gen | 组件文档的生成：简报与接管（等 M7） |
| code | | node.why | zc-scratch-walk | 设计 §2.7 给 tests/walk/** 与 .hourness/walk/ 留了例外，守卫源码没有；探针里见过实际影响 |
| code | | node.why | zc-ug-metrics | 设计 §8.1 的四个种类只落地一个；晨报按流程写之后才有原料交 report.user-gaps |
| identifier | 1 | node.why | zc-design-context-ug | 以后的设计都读 design-context.md，没有这一节就不知道画用户图 |
| id | 1 | node.why | zc-glm54 | 决策 d-glm54 的实现 |
| length | 1 | node.title | zc-no-adapter | 桌面 glm-zcode adapter 未注册（NO_ADAPTER）：归因与修复（42 字超长） |

改写全部走图 CLI 的 `edit`（`title`、`why` 是 llm 可改字段），每条 `reason` 引原句；
改完 `npm run -s graph:render`。改写后盘点为零。

## 变基与重放

main 在分支分出后动了图：`zc-no-adapter` 加归因批注、`zc-design-context-ug` 关单
（done）、新开 `zc-loop-wake-outcome`（approved）。变基冲突三处（`graph.svg`、
`zc-no-adapter.json`、`zc-design-context-ug.json`），一律保 main 侧，未手工合并
JSON；随后：

- `zc-no-adapter`：仍开单（doing），用图 CLI `edit` 把改写好的标题原样重放
  （why 没动过），复渲染 svg，amend 进改写笔。
- `zc-design-context-ug`：main 上已 done，读入不查，改写不重放。
- `zc-loop-wake-outcome`：实读盘点通过（title 24 字、无 code/id/identifier 命中），
  不需要改写。
- 变基后盘点：149 个未关闭节点，0 处违规（提交说明按此改准）。

## 契约用例（§5.3 入口对照）

- 图 CLI：`tests/graph-cli.spec.ts` 新增用例——钉 `PLAIN_PHASE === 2`，脏
  `propose` / `edit` 以 `invalid` 拒绝且带字段路径（`node.title`、`set.why`）、
  图不变；干净 `edit` 无警告落盘。
- 图工具：`tests/graph-tools.spec.ts`——钉 `PLAIN_PHASE === 2`，`graph_propose`
  违规以 `invalid` 拒绝带字段路径与 hint；`graph_edit` 只改正文的提醒（reminder）
  照旧只警告；`graph_comment` 不查。
- 引擎：`tests/graph-engine.spec.ts` 两支第一阶段用例钉 `plainPhase: 1`
  （警告写穿、human 不查、转述也查、body-only 提醒）；既有第二阶段用例
  （拒绝带字段路径、不落盘、提醒与 conclusion 只警告）保持。
- `propose_to_human`：`tests/propose-to-human.spec.ts` 既有 §5.3 前置 (c)
  契约（范例问句在第二阶段过引擎且无警告）。
- 面板模板 `generated`：`tests/graph-plain-view.spec.ts` 的 `clean` 断言全覆盖；
  该检查按设计不随阶段切换（模板自写的字恒查），无阶段可钉。

随 Phase 2 必改的既有夹具（不放宽断言）：`bootstrap-review.spec.ts` 的
「没验收的目标」→「没定完成标准的目标」（验收在换词表上，proposed 状态会拒）；
`graph-engine.spec.ts` 模块用例的标题从带父 id 改为「小步」（id 规则会拒）。

## 文档

- `docs/ORCHESTRATION.md` §2.9：写法规则行改为「2026-11-05 起第一阶段，2026-12-02
  切到第二阶段」；检查顺序行改为「违反即拒绝，conclusion 只警告」；阶段句改写为
  现状并写明回退只动常量。
- `.agents/tasks/plain-ui/onepage-done.md` 第 9 条：改为「2026-12-02 起直接拒绝
  （在那之前先给过一阵警告）」。

## 探针

`scripts/probe/run-probe.mjs` 的 graph 行检查改为第二阶段期望：M3 标题的
`graph_propose` 以 `node.title breaks the writing rule code` 拒绝、副本图节点数
不变（写入为零）；原「第一阶段带回警告」的断言与 `graphProposeWarnings` 助手删除。
main 侧同期改动（verdict.json、隔离断言按写入者判、另两条车道加的检查）全部保留。

第一次全量（2026-12-02T02:37Z 起，`.llm/logs/pp2-probe.log`）637/640，三红。
其中一次更早的尝试在拿到 probe-lock-2 后被外部中止（日志留档
`pp2-probe-attempt1-killed.log`；stale 锁按协议由后续运行接管，未动锁文件）。
三红归因：

1. `graph row: a projection that is not a re-anchoring carries no denied rules…`
   ——本车道切换所致，已修。该检查假定 M3 那笔 propose 写进去（第一阶段）后末请求
   多一条 changed 投影；第二阶段拒绝、不落盘，「首次 graph-files-only 拒绝之后
   新增投影」的前提落空（`added` 0）。修复：场景在该 propose 之后补一笔干净的
   `graph_propose`（`探针补的一条小步`，写进去），拒绝的「不落盘」断言从整图节点数
   改为「焦点下任务标题恰为干净那条」（不放宽）；拒绝结果仍落 step 11，原
   `graphResult(11)` 不动。投影通知按会话累计历史计，干净写紧跟末请求即恢复
   `added = 1`。
2. 与 3. `env-checks-timeout` 的「5 秒停」「板块记录」两项——高载漂移，非缺陷。
   全量跑时另一条车道的探针在另一把锁上并发；5 秒的停表 8.8 秒才落地（脚本 7 秒
   自行跑完 exit 0），通知为空。判定依据：机制侧检查全过（journal 六种齐全、
   censored 5000、第二次跑 7 秒正常）；定向跑（机器无并发探针）两项全过，实测
   5.4 秒停、`slow: timeout 5s/5.4s`、通知在。与经验板 L-2d68e6 同族。

定向验证（`--only`，各 20/20 与 15/15 过）：
`.llm/logs/pp2-probe-graph.log`、`.llm/logs/pp2-probe-envtimeout.log`。

收尾全量（改完探针脚本后一次，`unset GIT_CONFIG_COUNT GIT_CONFIG_KEY_0
GIT_CONFIG_VALUE_0` 后 `node scripts/probe/run-probe.mjs`，输出落
`.llm/logs/pp2-probe.log`）：

- `probe: 640/640 passed`，exit 0；判定行 `probe: verdict …\verdict.json`
  （通过运行随运行目录一起删除）。较旧地板 635 多出的 5 项是 main 上其他车道
  新增的检查。

## 门禁

三轮。第一轮在切换笔初稿上（探针修复落盘前），全绿。探针三红归因修掉
`run-probe.mjs` 一处后，为让门禁对应最终提交栈，重跑第二轮：build 与 preflight
过，test 挂 9 例，全在 `tests/script-gate.spec.ts` 的 peak 族——归因为环境事件，
非代码缺陷：规则板从 `packages/hourness/dist/rules/check.js` import，链上
`dist/loops/trigger.js` 被上一次 build 写坏（文件长度与正常产物一致、30237 字节，
开头一段是乱码，与主检出 11:17 的同产物逐字节不同；`node --check` 按文件本身
解析能过，import 图在坏文件处炸 `Invalid or unexpected token`，gate 降级为
「rules board not available」）。用 `vm.SourceTextModule` 逐文件独立编译扫全
dist：367 个文件里只有 trigger.js 一个真坏，其余 116 个的报错全是被它连累。
源码 `src/loops/trigger.ts` 没动过（git 干净）。处理：重 build 覆盖 dist，第三轮
三道整链重跑（`-3` 后缀日志）。

- 第一轮：build exit 0、preflight exit 0、test exit 0（4143/4143 过、0 失败
  0 跳过，251 个 spec 汇总行求和）。
- 第二轮：build exit 0、preflight exit 0、test exit 1（script-gate 9 例，
  上述归因）。
- 第三轮（重 build 覆盖坏产物后）：build exit 0、preflight exit 0、test exit 1
  一例——`tests/metrics-rules.spec.ts` acceptance 22 的断言全过，收尾清自己的
  临时目录 `rmdirSync` 报 `EBUSY`（Windows 下子进程占用或杀软扫描新文件的高载
  flake）；单跑该 spec 0 失败（L-2d68e6 的处置：单跑定性）。
- 第四轮：编排方通知停止重跑（本车道 test 与主检出的全量探针并行互相加负载，
  再跑不会更干净），已停。终数由主检出合入门禁覆盖。
- 日志都在主检出 `.llm/logs/pp2-*.log`，已拷 `%TEMP%\glm-hourness-logs-1202\`。
  SHA-256（第一轮 build/preflight/test 与探针四份）：
  - build `be9adade9a2e1be59608d3ee859d26ffa2743f455e0048c9a7f27c44874001a9`
  - preflight `a5252b601c817b1dde880885b4034ea06dc799eec4a82a8e017c70746144aac7`
  - test `eb96af7ced284fd36cbb011c8a6740649ceab814e4a4dbcb3f578e1d70dde8e7`
  - probe（收尾全量）`96c1c67603b92d84e183485961dea2218f0867fcc5ef80e7b0093597ef9cc6f8`
  - probe 定向 graph `03b4654a39ec1a0e6d553776e8375a5bec81a5978d3e992065dbcc2f7e893f94`
  - probe 定向 env-timeout `1cbc8a205a8abae73cf94d15984efad4e710b87b8c797468b48badd59991f584`
  - probe 被杀尝试留档 `7c6b3b1a499d5c0fcb12f045f65c62902f80e165cf42a24260a2f1f4efc7eed5`
  - 第二、三轮日志（`pp2-build2/preflight2/test2/build3/preflight3/test3` 与
    被停的 `pp2-test4`）同在两处目录，未逐份记哈希。

## 不在本车道（未做）

- 面板文案与控件（`zc/panel-fixes` 在做）；`design.md` 们的历史文本未动。
- 「晨报用量两扇窗」等要人定的事未动。
- zc-design-context-ug 的改写未随 rebase 保留（main 已关单，读入不查；节点页
  标题维持 main 上的原句）。
