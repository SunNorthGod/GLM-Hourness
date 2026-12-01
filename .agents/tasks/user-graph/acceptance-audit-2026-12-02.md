# 项目用户图：验收逐条对账与收尾清单（2026-12-02 只读车道）

基线：main `2d2aae41`。只读核对，没有跑 build、test、探针，没有写图。
验证层级：本表的「实读」指逐行读了源码与 spec 断言；L3 一栏的核对方式是实读
`scripts/probe/run-probe.mjs` 的场景脚本与检查标签（没有重跑探针）；L3 的最近
一次全量数字取自 `docs/HANDOFF.md` §10 第 10 条（611/611，2026-11-17 复核落账
修复之后）。L4（桌面版）没有跑过，逐条写明欠什么。

文件路径相对仓库根。设计指 `.agents/tasks/user-graph/design.md` 0.4.1。

## 一、46 条验收逐条对账（设计 §1.4）

结论计数：**成立 42、成立但证据弱 3、不成立 1**。弱的是第 24、33、45 条，
不成立的是第 39 条，理由见各行。

### U1 数据格式（第 1–8 条）

| # | 结论 | 证据 | 备注 |
| --- | --- | --- | --- |
| 1 | 成立 | golden：`tests/graph-store.spec.ts:225`（load/write 逐字节往返）；`tests/graph-user-format.spec.ts` 的 golden 覆盖全部入库节点文件（含 2026-11-21 后入库的 18 个用户节点文件） | |
| 2 | 成立 | `src/graph/validate.ts:12,45-52`（V1，错误带 file 与 field `parent`）；`tests/graph-user-format.spec.ts` | |
| 3 | 成立 | `src/graph/validate.ts:71-75`（V3 目标侧：step、同目标 rootOf）；`src/graph/format.ts:515`（源侧只许 feature/task）；`tests/graph-user-format.spec.ts` | |
| 4 | 成立 | `src/graph/validate.ts:77-86`（V4 next 落点）；`src/graph/format.ts:257-265,518-519`（`when` 单行、≤`USER_LIMITS.when`=40 码点、只在步骤的 next 上） | |
| 5 | 成立 | `src/graph/validate.ts:61`（depends 目标不是用户节点）、`:67`（用户节点的 source 只指 question）；`src/graph/format.ts:524`（depends 源侧） | |
| 6 | 成立 | `src/graph/schema.ts:115`（`USER_STATUSES` 四种）；读入 `src/graph/format.ts:510`；写入 `src/graph/engine.ts:882-884`（`bad_transition`，hint 逐字合设计） | |
| 7 | 成立 | `src/graph/schema.ts:119,127`（`WALK_REF_PATTERN`、`WALK_NOTE_PATTERN`）、`:316-318`（`isPassingEvidence` 对 walk 返回假）；`src/graph/format.ts:283-297,536-537`（V7 读入）；`src/graph/mutation.ts:127-141`（写入只认 walk 操作）；`tests/graph-user-format.spec.ts` | |
| 8 | 成立 | `src/graph/walk-spec.ts:11-80`（`parseWalkLine`、`walkCommandsOf`、`WALK_SECONDS_LIMIT`=1800）；`tests/graph-user-format.spec.ts` | |

### U2 引擎与工具（第 9–15 条）

| # | 结论 | 证据 | 备注 |
| --- | --- | --- | --- |
| 9 | 成立 | `src/graph/engine.ts`（propose 按转述判 approved/proposed）；`tests/graph-user-engine.spec.ts:52-58` | |
| 10 | 成立 | `src/graph/engine.ts:945`（已批准用户节点的形状是人的）；权限矩阵 `tests/graph-user-engine.spec.ts:61-103` | |
| 11 | 成立 | W1–W5 只查本次新增或改动：`src/graph/engine.ts:233,374,464-492`；存量坏连线不挡写入与新增长被拒：`tests/graph-user-engine.spec.ts:140-147` 等；恢复不查、`kind→review` 被拒在 engine.ts:492 | |
| 12 | 成立 | `src/graph/engine.ts:1022-1031`（`planRelink`：≤8 项、重复/跨流程/非步骤各拒、`stale_revision`、保留项不查 live）；历史记真实 unlink/link 且同时同因：`tests/graph-user-engine.spec.ts:171-194` | |
| 13 | 成立 | L2 过真实 `main-agent-graph-relay`（talk.ts personSaid）：`tests/graph-user-engine.spec.ts:229-256`；link/unlink 二连写第二次被拒的反例同文件；L3 链路（`glm-user-graph`）的人回话全程走真实核对 | |
| 14 | 成立 | `src/graph/engine.ts` `planWalk`（harness 禁 person:、带转述 llm 只许 person:conversation、不带转述 forbidden、须 live 已批准步骤、1–5 条证据、`WALK_NOTE_PATTERN`、节点只留最近 10 条）；`tests/graph-user-engine.spec.ts`、`tests/execute-walk.spec.ts` | |
| 15 | 成立 | `src/shared/tool-names.ts:13`（两份名单含 graph_relink、graph_walk）；`src/execute/faces.ts`（`GRAPH_WRITE_TOOLS` 由名单派生）；`src/guard/execute-rules.ts:96`（十一名）；对照测试 `tests/contracts.spec.ts:348-351`（写工具 ⊆ 两份名单，漏名单先坏测试）；L3 `glm-exec-dispatch` 的工具面断言按 `GRAPH_WRITE_TOOLS` 全集核对（run-probe.mjs:4791） | 设计的字面「从九个改成十一个」以派生集合实现，语义相同 |

### U3 推导与缺口（第 16–26 条）

| # | 结论 | 证据 | 备注 |
| --- | --- | --- | --- |
| 16 | 成立 | `tests/graph-user-state.spec.ts:59-125`（夹具逐行、缺口恰为 交押金 unserved / 导出 orphan / 登记赔偿 failed / 搜书还书 no-test）、`:279`（flow:no-test 边界与叶子收窄两例）、夹具不 live 三节点不改输出 `:112` | |
| 17 | 成立 | `tests/graph-user-state.spec.ts:148`（七状态各一例、判定次序） | |
| 18 | 成立 | `tests/graph-user-state.spec.ts:163`（outdated；别条流程的 serves 与 comment/walk 不算） | |
| 19 | 成立 | `tests/graph-user-state.spec.ts:127,186,202`（live 四态四型、废流程/角色/步骤的连带、最后一步废弃 → `step:next-dropped` 且保留连线的写入不修缺口） | |
| 20 | 成立 | `src/graph/user-graph.ts:196-246`（serversOf/leavesOf）；`tests/graph-user-state.spec.ts:127`（借阅任务级与账号模块级两 layouts） | |
| 21 | 成立 | `tests/graph-user-state.spec.ts:222,259`（五款判定、review 不算活、`服务：无` 豁免、孤儿父不单列） | |
| 22 | 成立 | `tests/graph-user-state.spec.ts:316`（入口 0/2 条、回到入口不报、环终止、深度优先序） | |
| 23 | 成立 | `tests/graph-store.spec.ts:199`（用户节点不改变开发图进度数与图写入往返） | |
| 24 | 成立但证据弱 | `src/graph/projection.ts:109-116`（serves/servedBy/next/previous）；`tests/graph-user-state.spec.ts:340` | 流程入口投在 `next` 字段（投影文案「Starts at」），没有设计字面的独立 `entry` 字段（impl-plan 差异表已记）；语义等价，文档要改 |
| 25 | 成立 | `src/graph/stage.ts:227`（releaseSet 只收 live 用户提议）；source→question 由 `src/graph/validate.ts:67` 兜住；`tests/graph-stage.spec.ts` 需求卡与放行门禁用例（:112,140） | |
| 26 | 成立 | `tests/graph-user-state.spec.ts:365-385`（被拒/被废流程下的 proposed 步骤不进 needsOf 与 graph_open.proposals）；`src/graph/plain-view.ts:490-492`、`src/graph/tools.ts:675-679`；撤稿整条路（逐个 reject + 真实转述核对）：`tests/graph-user-engine.spec.ts:283` | |

### U4 访谈与放行（第 27–31 条）

| # | 结论 | 证据 | 备注 |
| --- | --- | --- | --- |
| 27 | 成立 | `src/graph/stage.ts:128-147`（需求卡第 9 项 flows、`CARD_LABELS` 含 用户流程）；`tests/graph-stage.spec.ts:112`、`tests/design-user-graph.spec.ts:118-139`（gate_unmet 缺项文案、有角色时「无」不生效） | |
| 28 | 成立 | `src/design/propose.ts:118,137-143`（结果正文带 `userPage:{stable,state}`）；`src/design/record.ts:616-622`（整段给人看过 + 只重渲 stable 比较，「页在给你看之后变了」→ not_shown）；`src/design/talk.ts:103,235`（Shown 记 userPage）；`tests/design-user-graph.spec.ts:78-152`；无终端用户一行：`src/graph/user-graph.ts:711-712` | |
| 29 | 成立 | 六项 `userReleaseItems`：`src/graph/user-graph.ts:746-803`；接三处门禁：`src/graph/stage.ts:294-334`（单次五项、大循环六项）、`:371-397`（module:serves）；页尾三段与 8000 码点：`tests/design-user-graph.spec.ts:142-160,240-290`（现状变了同意有效、标题/归属/命令变了失效） | |
| 30 | 成立 | `src/graph/stage.ts:371-397`；`tests/design-user-graph.spec.ts:275`（步骤集合/标题变了失效、任务推进有效） | |
| 31 | 成立 | `src/design/stage-notice.ts:181-189,204-205,338-357`（访谈 2b、设计、放行后三处 + 缺口行）；不变不重注：`tests/design-user-graph.spec.ts:335` | |

### U5 执行、走一遍与晨报（第 32–40 条）

| # | 结论 | 证据 | 备注 |
| --- | --- | --- | --- |
| 32 | 成立 | `src/execute/brief.ts:443-474`（服务步骤段 + kind:test 的走一遍约定段）；`tests/execute-brief.spec.ts` | |
| 33 | 成立但证据弱 | 作业主体全落地：`src/execute/walk.ts`（walkBlockers:162、pendingWalks:214、`WALK_JOB_MS`:59=45min、`:954` 预算规则、首条必走、not_run 下次接走、事件 walk-done:1028、三振:975-991、对账 reconcileWalks、`WALK_JOB_MS<GATE_WAIT_MS` 钉在 `tests/execute-walk.spec.ts:292`）；派发面 `src/execute/dispatch.ts:513-564`（walk_unready/walk_model_no_images/waitingForPerson/head）；L2 `tests/execute-walk.spec.ts` 20+ 例；L3 `glm-exec-walk` 8 检查全绿（run-probe.mjs:5291-5297） | 两处与设计不符：①预算公式只有命令超时上限（walk.ts:954 `elapsed + limit.ms`），没有加截图/终端类的 `WALK_REVIEW_MS` 与写证据时限——复核慢时占锁可超设计声称的界；②`WALK_WRITE_MS`（60 秒写证据时限）不存在，stale_revision 改为至多三次重试。设计的三个对应假时钟用例（复核计入预算、复核不返回占锁界、写证据到时停手）前两个没有、第三个换了机制。风险实际低（探针里复核秒级落账），但不变量与设计不同 |
| 34 | 成立 | 一条规则的五款：`src/execute/walk.ts` stepExits/writeFlowEvidence；`tests/execute-walk.spec.ts:179,539,562,578`（矛盾、缺报告、超时各一例） | |
| 35 | 成立 | walk-review 按审查者登记、边界沿用：`src/execute/walk.ts:679-757`（`WALK_REVIEW_SCHEMA` 合设计合同、重试、`WALK_REVIEW_MS`）；无图片模型拒 `walk_model_no_images`：`src/execute/walk.ts` modelTakesImages（目录 `inputModalities`，ROADMAP 借用项 18 已核实）；`tests/execute-walk.spec.ts:646-773,888` | 真实模型看图判读仍是 L4（A6 后半；`read_image` 走附件存储挂载，headless 探针放不了真图，桌面构图才有） |
| 36 | 成立 | `src/execute/walk.ts:352`（limitOf：3 倍、最近三次最慢、10 秒–30 分钟界）、walk-limits.jsonl/walks.jsonl 落账；`tests/execute-walk.spec.ts:167,578`；L3 检查「limit journal holds one line」（run-probe.mjs:5294） | |
| 37 | 成立 | `src/execute/dispatch.ts:526-528`（waitingForPerson + hint 带 head 提交）；`src/graph/tools.ts` graph_walk 生成证据与 @提交、note 取原话首行截 200；`tests/execute-walk.spec.ts:118`（person 拆分） | |
| 38 | 成立 | `src/graph/user-graph.ts:805`（userCompletionItems）；接 `goalCompletion`：`src/graph/execute-stage.ts:431-435`（covers 抛错即拒，fail closed）；covers 计算 `src/execute/walk.ts` buildCovers + `src/execute/drive.ts` walkCoversOf；`tests/execute-walk.spec.ts:292,837` | |
| 39 | 不成立 | `src/report/four-answers.ts`（m7-6 已合入）全文件无 用户/流程 字样；`src/workflow/morning-report.ts` 是 m4 收菜报告，不是 §5.6 的载体 | 晨报按流程写从 U5a 顺延到现在，载体 four-answers.ts 已在 main 上但没加这一段。缺口，归代码车道 |
| 40 | 成立 | 同一步骤三振停下：`src/execute/walk.ts:975-983`（hourness.stopped，kind acceptance，rounds 3）；`tests/execute-walk.spec.ts:620` | |

### U6 面板（第 41–44 条）

| # | 结论 | 证据 | 备注 |
| --- | --- | --- | --- |
| 41 | 成立（L2）；L4 待桌面批次 | `ui/src/graph/user-view.ts:25,361`（SPLIT_WIDTH=760，split/single）；`ui/src/graph/UserView.tsx:4-5,157,203`（切换、联动）；高亮边框加字不只靠颜色、状态用字写出：`tests/graph-user-view.spec.ts:58,114,142` | L4 欠：真实面板两种宽度、真机的联动与滚入视野，归桌面批次 |
| 42 | 成立 | `ui/src/graph/user-view.ts:350`（标记只取 gapsOf 的 work:orphan，两种原因文案）；`tests/graph-user-view.spec.ts:105` | |
| 43 | 成立 | `ui/src/graph/Home.tsx:27-31`（homeFlowLine 先行）；`tests/graph-user-view.spec.ts:39,146` | |
| 44 | 成立 | 无写入控件静态检查：`tests/graph-panel-model.spec.ts:303`（ui/src/graph 全目录无 commands.execute 与 apply import）；needsOf 保留「本身或祖先不 live 不算等批准」：`src/graph/plain-view.ts:490-492` | 设计写的「U3 临时过滤、U6 去掉」整段没发生：面板 1.1 的 needsOf 先合入，按阶段的临时过滤从未落地（impl-plan 差异表已记），文档要改 |

### U7 探针与文档（第 45–46 条）

| # | 结论 | 证据 | 备注 |
| --- | --- | --- | --- |
| 45 | 成立但证据弱 | `glm-user-graph` 6 检查全绿（run-probe.mjs:5335-5340）：访谈画图（规则 4 七问 + 岔路卡）、确认与放行附页并整段给人看过、派活、命令走一遍、逐步证据、walk-done tell、验收审查、目标完成；最近全量 611/611（HANDOFF §10 第 10 条） | 设计第 45 条的点名的三个中段变化（加一步走真实转述核对、删一步、逐个 graph_reject 撤未批准流程）不在 L3 场景里；它们在 L2 已钉（`tests/graph-user-engine.spec.ts:249,283`、`tests/graph-user-state.spec.ts:375`）。L3 补不补由编排方定（低收益） |
| 46 | 成立 | `docs/ORCHESTRATION.md` §2.2（类型表:166）、§2.3（:213）、§2.5（:128-136）、§2.6（:213）、§2.9（:263 harness walk）、§4.2/§4.8（:135）、§17.7/§17.15（gate-norm walk 行、走一遍作业，:1870,1951）；`docs/HANDOFF.md` §8 用户图行与 §10 第 8、10 条 | 同批更新属实；「人工核对」这半由本表完成 |

## 二、§11 请求逐条核现状

原批注底稿在同目录 `graph-ops-design.json`。多数请求已由 U4–U6、U5b 自己带落地；
仍要办的下文「缺口」，仍需要写图的批注全文草拟在 `graph-ops-2026-12-02.json`
（只起草，未写图；它对下列节点取代 `graph-ops-design.json` 的对应条）。

| 节点 | §11 要点 | 现状 | 证据 / 缺口 |
| --- | --- | --- | --- |
| `m3` | 九处 | **全部落地** | 需求卡第 9 项 `src/graph/stage.ts:136-147`；userPage/Shown/给人看过 `src/design/propose.ts`、`record.ts:616-622`、`talk.ts:103`；三处门禁 `src/graph/stage.ts:294-397`；阶段提醒 `src/design/stage-notice.ts`；两份工具名单 `src/shared/tool-names.ts:13`；releaseSet `:227`；起点规则未放宽（relink 绕开） |
| `m7` | 十一项 | **八项落地，三项未** | 落地：①简报步骤段与走一遍约定（brief.ts:443-474）；③走一遍作业全家（walk.ts）；④完成门禁第 8 条（execute-stage.ts:431-435）；⑤三档句与派发缺口行（drive.ts:117、notice.ts:150-168）；⑧bad_task 钉住（execute-brief.spec.ts:98-108）；⑨gate-norm 认并跳 walk 行（gate-norm.ts:26-70）；⑪名单十一 + 对照（execute-rules.ts:96、contracts.spec.ts:348-351）。未落地：⑥晨报按流程（=验收 39 不成立）；⑦只交了 `execute.walk`（`src/shared/metrics.ts:239`），`execute.walk-timeout` 没有；⑩norm-review-floor 节点第二条清单没有 validate/projection/user-graph/walk-spec/user-live 五个文件（节点文件里无这些名字）——这条是人的清单，要走 M7 周报路线或直接问人 |
| `rules` | 核对过不用改 | **结论仍成立** | 本特性没有新增 guard 规则；写入拒绝都在引擎（engine.ts）；拦路事件不变。原批注可原样写图（新 JSON 里带了一条更短的等价记录） |
| `schedules` | 两处 | **①未按原文办、②已过时** | `execute.tasks-closed` 的固定文字没加句（`src/execute/entries.ts:213-219`）；取代它的是新增默认条目 `execute.walk-done`（entries.ts:237-241）：走一遍结束叫醒主 Agent 再派。原批注「走一遍通知不是循环板条目」已反——`hourness.walk-done` 现在就是循环板事件 + 缺省条目。批注要重写（新 JSON 已带） |
| `m4` | 三件 | **全部未落地** | ①`src/graph/reopen.ts` 的重开计数不看走一遍失败；等效保护在 walk.ts 的三振（连续三次走不通 → hourness.stopped），对齐轮定要不要再并入 M4 的第三次修复计数。②walk 行仍指命令原文（gate-norm.ts:36），是否进环境工具节点 M4 未定，walkCommandsOf 未改。③guard 无 `tests/walk/**`、`.hourness/walk/` 的例外（grep 无命中）；实践影响真实存在：探针里 quick dispatch 因 scratch-only 不能新建 .mjs，走「预提交到主干」绕开（progress.md 批 5） |
| `metrics` | 四个种类 | **落地一个** | `execute.walk` 在 `src/shared/metrics.ts:239`；`execute.walk-timeout`、`design.user-graph`、`report.user-gaps` 均无（超时现在只进 walks.jsonl 与 walk-limits.jsonl，不进指标流水） |
| `m8-plain-language` | 面板 1.1 一组 | **大半落地，两处缺** | 落地：用户怎么用页、首页流程行、needsOf 两半、三种「上次看之后」行（plain-view.ts:570-639）、词表与状态字（labels.ts USER_STATE_LABELS、graph-user-view.spec:187）。缺：`remainingOf` 不数本身或祖先已废弃/被取代——`src/graph/plain-view.ts:95-103` 只滤节点自身的 dropped/superseded，不看祖先，dropped 特性下 doing 的任务仍被数进首页进度（设计 §2.9 预言的原样）；`mockup-flows.svg` 不存在 |
| `bootstrap` | 用户入口扫描 | **未落地** | 接管行 2026-11-12 出厂（HANDOFF §8），`src/bootstrap/` 的扫描没有「README 用法、子命令、路由、页面」列举给画用户图当原料的功能 |
| `orch` | 文档清单 + design-context | **一半落地** | ORCHESTRATION 各节已随实现改（验收 46）；`.agents/tasks/design-context.md` 没有「用户图」一节（grep 无命中）——归编排方 |
| `user-journey` | 搬法（§14） | **节点已收线，搬不搬待人定** | 节点 2026-11-01T16:24Z dropped（人同意「收掉、残余并进 user-graph、图上留记录」，relay「按你说的来」）；journey.md 定位内部对照文档。原批注「现在不搬…搬之前 journey.md 仍是来源」已过时。U8 材料见下节 |
| `user-graph` | 设计状态 | **原批注过时** | 三问人已答（2026-11-02，`d-user-graph-released`）、实现 2026-11-14 合入、复核落账修复 2026-11-17（HANDOFF §10 第 10 条）。要新批注记录对账结论与剩余项（新 JSON 已带） |

## 三、收尾清单：这个特性要关单还差哪几件

按归口排；括号里是验收条号或 §11 出处。

**代码车道（都可小批做，一件事一个提交）**

1. 晨报按流程写：`src/report/four-answers.ts` 加每流程一行 + 走一遍一行，L2 用例（验收 39，§11 m7 ⑥）。这是唯一「不成立」条。
2. 走一遍作业预算对齐设计：预算公式加 `WALK_REVIEW_MS`（截图/终端类）与新增 `WALK_WRITE_MS`，或如实改设计 §2.7 第 4 步并写明现实现的界；补对应假时钟用例（验收 33 的一半，§2.7 第 4 步）。
3. `execute.walk-timeout` 指标事件（§11 m7 ⑦、metrics）。
4. `remainingOf` 不数祖先已废弃/被取代（plain-view.ts leafWorkOf 改用 liveOf 口径）+ 用例（§11 m8，dropped 特性下 doing 任务被数进首页进度）。
5. （可选）L3 场景 `glm-user-graph` 补三个中段变化：加一步（真实转述核对）、删一步、逐个 reject 撤未批准流程（验收 45 的点名项；L2 已钉，不补要记录取舍）。

**桌面批次（攒一批，按 risk-shared-desktop 常设授权）**

6. 面板页两种宽度、真机联动与滚入视野（验收 41 的 L4 半）。
7. 真实模型看图判读：walk-review 复核对真实截图说图上字（验收 35、A6 后半；headless 放不了真图，HANDOFF §8 已列）。

**编排方**

8. 写 §11 批注进图：用 `graph-ops-2026-12-02.json`（取代 graph-ops-design.json 的对应条；m3/rules 两条记录性批注可一并写）。
9. `.agents/tasks/design-context.md` 加「用户图」一节（§11 orch；摘要文本在新 JSON 的 orch 批注里）。
10. 文档车道：design.md 与现状不符的句子（第五节清单）整条重写或删。

**人（对话里定）**

11. U8 办不办、怎么办（下节；user-journey 节点已收线是前提变化）。
12. norm-review-floor 第二条清单加不加五个文件（§11 m7 ⑩；走 M7 周报路线或直接问）。

**对齐轮（设计的下一稿带上，不挡关单）**

13. m4 三件：走一遍失败计入第三次修复、walk 行是否进环境工具节点、scratch-only 对 `tests/walk/**` 与 `.hourness/walk/` 的例外（§11 m4）。
14. metrics 三种类：walk-timeout / design.user-graph / report.user-gaps（§11 metrics；指标流水设计已放行实现，加种类是加法）。
15. bootstrap 用户入口扫描（§11 bootstrap）。

## 四、U8 搬家草稿的可行性（§14）

**前提变化（先读这条）。** 图节点 `user-journey` 已于 2026-11-01T16:24Z 废弃
（人同意，relay「按你说的来」，理由记「收线…残余并进 user-graph、图上留记录」；
journey.md 定位内部对照文档，不放行、不进 docs/）。而 design §14、impl-plan 顺延
表与 HANDOFF §8 仍把 U8（把 journey.md 搬成项目自己的用户图，主 Agent 和人在对话
里做一次）列为待办。两个状态不矛盾但有张力：收线收的是「插件使用流程」这个文档
特性，残余折进用户图——折的方式正是 §14 的搬法。**第一个要人定的岔路就是：§14
的搬还办不办**（办 / 不办只留 journey.md 当对照 / 缩小成只画 hourness 一侧）。

**规模（照 §14 对应表对 journey.md 0.6 实数）。**

- 角色 2 个：glm-house 下「用 GLM 通道的人」（S1、S2 两条流程）；hourness 下「用
  编排层做项目的人」（S3–S10）。
- 原料条目：各阶段「用户做什么 + 用户看到什么」合计约 68 条（S1 4、S2 5、S3 8、
  S4 9、S5 8、S6 6、S7 11、S8 9、S9 4、S10 4；「系统自己做什么」全不搬，按 §14
  归服务者一侧的任务与验收）。只留用户可观察的、每条流程压到 8 步以内后，估
  **55–70 步**。
- 流程 11–14 条：十阶段各一条，S7 拆 2–3 条（推进与暂停 / 高峰与规则 / 规矩与
  脚本），S4（新项目 vs 接管）与 S6（分不分模块、大循环 vs 模块放行）的岔路是否
  各自成流程由人定。与设计 §14 估的「约 14 条流程、80 步」同量级，取上限要看岔路
  拆法。
- serves 60–90 条：每步 1–3 个〔模块〕标签。标签 → 节点映射全部存在：
  GLM 通道→glm-house 下通道特性、编排层各行→hourness 下对应特性、M3→`m3`、
  M4→`m4`、M5→`m5`、M6→`m6`、M7→`m7`、规则板→`rules`、循环板→`schedules`、
  面板→`m8-plain-language`、新手引导→`onboarding`、接管项目→`bootstrap`、
  指标流水→`metrics`。GLM 通道具体连哪个特性节点要人指（glm-house 的子树里挑）。

**搬的时候必须人先定的岔路。**

1. 办不办（前提，见上）。
2. 单一事实源：§14 说「步骤列表在图上，journey.md 保留叙述、条目改指向节点」，
   收线记录说「journey.md 留作内部对照文档」——两说合成一句：图是事实源，
   journey.md 冻结为 0.6 对照稿还是继续跟着改。
3. 8 步上限的压缩：S7 怎么拆、S4/S6 的岔路成流程还是 `when` 分支。
4. §5 的五类失败（额度用完、高峰、崩溃重启、方案被否、审查不过）进哪条流程的
   `when`，还是各自成流程。
5. 缺口表残余怎么搬：0.6 第二轮仍开着的 G1、G11、G13、G14、G15、G18、G21、G24、
   G25、G26、G28 里，「没有哪份设计写这一格」的变成没人负责的步骤，「设计之间
   对不上」的仍写成对设计的批注（§14 的规则）。搬之前按 2026-12-02 的盘面把已关
   的格子剔掉（例如 G15/G18 的实现已先后落地）。
6. 走法：起初全部 `你来走`（§14）；有 L3 探针格子的流程（派活、合入、走一遍）
   以后改 `命令`——逐条流程定，放行页会把这些命令原文给人看。
7. 「没有终端用户」不适用：glm-house 与 hourness 都有真实用户（人），都要画。

**草稿生成办法（不写图、不建节点）。** 由一个代码车道（或编排方会话）照 §14
对应表把 journey.md §3 的每条「用户做什么 / 用户看到什么」映射成提议草稿：一个
JSON 数组，元素是 role/flow/step 的 `graph_propose` 形状（id、title、parent、
acceptance、edges）加 serves/next 连线，每步一句用户的话；压缩与拆分按上面 3、4
的定案预填，人在对话里改。主 Agent 拿草稿在对话里逐个 `graph_propose`（自己的
草稿不带转述），人在面板与对话里批准；放行走 U4 的门禁（需求卡第 9 项、确认页、
放行页都已在 main 上）。生成可以是手工也可以是一次性脚本；一次性脚本不留在仓库
（仓库规则）。

## 五、设计文档与现实不符的句子（给文档车道，不改文件）

1. **§7.5（行 1011–1013）**：「U1 至 U3 合入之后还没有谁写用户节点」的窗口保证
   已过期——第一个写入者（U4）已写，`docs/graph/nodes/` 现有 18 个用户节点文件
   （role-1/2、flow-1..4、step-1..12）；钉这个窗口的测试已随 `3451a79a`（2026-11-21）
   整条删除（时点窗断言，第一个写入者按设计出现后永假；golden 与无用户图的钉子都在）。
2. **§1.4 第 26 条、§3.7、D27、§9 的 L2 行、§10.1 U3/U6 行**：「面板的临时过滤
   （按阶段），U6 去掉」——从未落地。面板 1.1 的 `needsOf` 先合入，两半过滤
   （按阶段 + 本身或祖先不 live）直接在 `src/graph/plain-view.ts:490-492` 落地。
3. **§1.4 第 24 条、§3.7**：流程入口投影写的是独立 `entry` 字段——实现投在
   `next` 字段（投影文案「Starts at」），没有 `entry` 字段（impl-plan 差异表已记）。
4. **§2.7、§3.6、§1.4 第 16 条**：`walkSpecOf(flow, commands)` 作为导出函数——
   U5b 时作为死导出删除（dispatch 读 `FlowView.spec`），user-graph.ts 里只剩私有
   `walkSpecFromIndex`；设计的函数名与导出面不符。
5. **§1.4 第 33 条、§2.7 第 4 步、§8.1、D24**：流程预算 = 命令上限 + `WALK_REVIEW_MS`
   + `WALK_WRITE_MS`——实现只有命令上限（walk.ts:954），`WALK_WRITE_MS` 常量不存在，
   写证据的到时停手改为 stale_revision 至多三次重试；对应占锁最坏界的算式与两个
   假时钟用例随之不成立（见验收 33 行）。
6. **§1.4 第 39 条、§5.6、§10.1 U5a/U5b、§11 m7 ⑥**：晨报按流程写——未实现；
   载体 `src/report/four-answers.ts` 已在 main（设计写它「不在 main」的 A10 语境
   也过时）但没有用户图的行。
7. **§14、§11 user-journey 行**：「由主 Agent 和人在对话里做一次」「搬之前
   journey.md 照旧是来源」——节点已收线（2026-11-01，人同意），这两个句子的前提
   要按收线记录重写。
8. **§11 schedules 行**：「走一遍作业完成的通知走 check 事件的同一条路，不是循环板
   条目」——已反：`hourness.walk-done` 是循环板事件，`execute.walk-done` 是缺省条目
   （entries.ts:237-241）。
9. **§1.4 第 44 条、§11 m8 行**：「U3 先做按阶段的临时过滤，needsOf 合入后去掉」——
   临时过滤从未存在，两半都在 needsOf。
10. **§15**：A5（真实转述核对）、A6 前半（目录标图片输入，ROADMAP 借用项 18）、
    A10（文件名）都已有实读或探针答案，可整表标注核实结果，免得下次当未核实读。

## 六、对账方法的边界

- 全部证据实读自 main `2d2aae41` 的工作树；没有跑任何门禁、测试或探针，spec 的
  「过」是读断言与 HANDOFF/progress 的门禁记录（2026-11-14 合入、2026-11-17 修复
  两批都写了 exit 0 与棘轮持平）推的，不是本次重跑。
- L3 数字 611/611 取自 HANDOFF §10 第 10 条（2026-11-17）；此后 main 又进了别的
  车道的提交，本对账没有重跑验证。
- 图节点状态（m4 done、metrics done、user-journey dropped 等）实读自
  `docs/graph/nodes/*.json` 的 status 字段与历史。
