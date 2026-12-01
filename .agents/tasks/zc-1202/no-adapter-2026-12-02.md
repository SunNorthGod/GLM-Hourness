# NO_ADAPTER 归因报告（zc-1202 只读车道，2026-12-02）

只读车道：未改任何跟踪文件、未写图、未跑 build/test/探针、未起桌面实例、未连 CDP、
未写 `~/.dsh` 任何内容、未拷任何凭证文件。会话日志用
`.llm/desktop-l4-w1/tools/read-session.mjs` 同款读法（fzstd 解压，只读）逐份扫描；
本文引用不含任何凭证形字段（凭证文件只确认过 mtime，未读内容）。
标注约定：〔实读〕= 本轮直接读到的文件/字段/行号；〔推断〕= 由多条实读事实推出的
判断，附推导依据；〔查不到〕= 现有落盘证据不足以回答，如实写缺。

---

## 0. 结论（先读这节）

**glm-zcode 的 adapter 大概率没有被破坏。** 三次 `no adapter registered for provider
"glm-zcode"`（turns 81/82/83）的投递不是桌面宿主投的，而是 11-30 12:44 起新建的
`web` profile 宿主投的。那个 profile 的 bundle 清单只有 `@deepseek-ai/dsh-base`、
`@deepseek-ai/dsh-web-app`、`@local/classroom-rollcall`（〔实读〕
`~/.dsh/profiles/web/package.json`），既没有 dsh-glm-zcode 也没有 dsh-hourness；
它通过**全局共享**的 `~/.dsh/storages/schedule.json` 与 `~/.dsh/sessions/` 接走了
loops.unsynced-daily 的投递，回合于是运行在一个根本没装 GLM 通道与编排层的宿主里：

- `glm-zcode` 在它的 LLM seam 上没有 adapter → NO_ADAPTER（宿主
  dsh-llm 的注册表查找失败，`reference/dsh-desktop-0.2.2-rc.1/dsh-llm/lib/index.js:2269`）；
- ZCode 人设提示词消失（没有 glm-prompt 行）；
- hourness 工具面与提醒整体消失（没有 hourness 行）；
- loops 记账与 metrics 流水停写（投递宿主没有 loops/metrics 行）。

推理强度：〔推断，高置信〕。turn 82/83 的请求里出现了 `rollcall` 工具，而
classroom-rollcall 全 `~/.dsh` 只装在 web profile（〔实读〕find 全树仅
`~/.dsh/profiles/web/node_modules/@local/classroom-rollcall` 一处）——这三回合的
服务宿主是 web profile 宿主，这条链是硬的。turn 81 单独看还存在「桌面宿主但两束
全灭」的备选解释，被 82/83 与下述指纹（workspace-write 预设、deepseek-flash 默认
模型、无桌面 boot 记录）压倒。桌面宿主侧的 glm 行自 11-30 后从未被任何真实请求
经过，其完好性是推断而非实读坐实（见 §2.6）。

**不是**：宿主升级（桌面 DSH 0.2.2-rc.5 自 11-18 未变）、装机 ZCode 升级（4.1.2
是 12-01 13:40 才装，晚于故障起点约 25 小时；4.0.0 自 11-22 起在装且 11-25 正常）、
profile 行被禁用（`disabled: false` 在案且未再改）、模型 id 出目录、provider 名
不一致、凭证失效（凭证文件 10-29 起未动，且凭证只影响请求期不影响注册）。

**任务书前提修正**：任务书问「这九天里宿主侧什么变了」——实查结果是桌面宿主侧
（宿主版本、profile、bundle dist、凭证）**什么都没变**（逐项见 §2）；变的是 DSH
home 里多了一个第二宿主。dist 的运行时版本串（四天 metrics 流水全是
`0.3.1+95fb6b2.dirty`）钉死了桌面宿主 11-21 至 11-30 用的是同一份 11-21 中午构建的
dist，最后一次成功 GLM 请求（11-25 03:17:57，turn 79）与首次失败（11-30 12:45:18,
turn 81）之间该 dist 无任何重建。

---

## 1. 时间线（全部本地时间 +08:00，关键处附 UTC）

| 时刻 | 事件 | 证据 |
| --- | --- | --- |
| 11-18 19:34 | 桌面 DSH 0.2.2-rc.5 安装（此后未再更新） | `%LOCALAPPDATA%/Programs/DeepSeek Harness/resources/app.asar` mtime〔实读〕；`resources/runtime/primary-runtime/runtime.json` `desktopVersion: 0.2.2-rc.5`〔实读〕 |
| 11-21 中午 | 主检出最后一次 build，dist = main@95fb6b2（dirty） | 四天 metrics 流水 `v` 字段全为 `0.3.1+95fb6b2.dirty`〔实读〕；`.llm/logs/` 无 11-21 03:05 之后的 build 日志〔实读〕；95fb6b2 = `git show -s 95fb6b2`（11-21 12:13 docs 提交，main 祖先实查通过） |
| 11-21 03:47 | 持位会话 session-02bc89c4 创建，绑定 provider glm-zcode / model glm-5.3-flash；/glm-status 显示 glm-llm 行生效 | 会话 seq 11/24/27〔实读〕 |
| 11-25 01:01 | `cordis.patch.yml` 被改写（agent-default-model 切到 glm-5.3）；同分钟 turn 66 投递（补 11-24 occurrence）成功，回合完成 | 文件 mtime〔实读〕；会话 turn 66 system message 01:01:56〔实读〕；ME2 台账 |
| 11-25 03:17:57 | **最后一次成功的 GLM 请求**（turn 79，provider glm-zcode / model glm-5.3，usage 395,701 tokens）；turn 80 随即 blocked | 会话 seq 3092/3105/3106/3113〔实读〕 |
| 11-25 白天至 11-30 12:44 | 机器关机/未用：`~/.dsh` 全树零文件变动、主检出 `packages/` `src/` 零文件变动 | find -newermt 双向夹逼〔实读〕；11-25..11-28 的 occurrence 无投递记录（ME2） |
| 11-30 12:44:34 | **web profile 创建**（pnpm-workspace.yaml） | 文件 mtime〔实读〕 |
| 11-30 12:45:18.476 | 欠投的 11-29 10:05Z occurrence 被投递（messageId 7aca4cc0…，targetSessionId session-02bc89c4）→ turn 81，29 ms 内 finish error NO_ADAPTER | `~/.dsh/storages/schedule.json` deliveryHistory.records[4]〔实读〕；会话 seq 3114-3129〔实读〕；turn 81 上下文：系统提示为宿主通用模板（非 ZCode 人设）、glm+hourness 全部工具被 tool-registry 移除（seq 3125 完整清单）、仅 ask_user_question 常驻 |
| 11-30 12:47:20 | 空会话 session-e31d59ea（GLM-Hourness 项目）创建，permission preset **workspace-write** | 会话 4 行〔实读〕；桌面 profile 的默认预设是 danger-full-access（profile patch `defaultPreset`），workspace-write 指纹指向非桌面宿主 |
| 11-30 12:54:22.728 | 桌面宿主启动（`hourness.host-started` 事件携带该时间戳），12:54:41-47 落补记账：loop-done、dream-nightly skip、metrics.selfcheck、execute.reconcile | `.llm/loops/events.jsonl` 末两条〔实读〕；`.llm/metrics/events-2026-11-30.jsonl` n=1..13〔实读〕 |
| 11-30 13:21:11 | classroom-rollcall 经 plugin-manager pnpm 操作装入 web profile | `~/.dsh/profiles/web/.plugin-manager/logs/operation-X17pBU/pnpm.log`〔实读〕；web `package.json` mtime 同秒 |
| 11-30 18:05:00.569 | occurrence 11-30 10:05Z 投递 → turn 82 NO_ADAPTER；**rollcall 工具出现在工具登记**（seq 3138 tool-addition） | schedule.json records[5]〔实读〕；会话 seq 3131-3141〔实读〕 |
| 12-01 13:40 | 装机 ZCode 桌面更新为 4.1.2（与通道包无注册期耦合，见 §2.5） | zcode-drift findings §1（其来源链已核）+ 本轮 `resources/glm/zcode.cjs` mtime 未复核，以该 findings 为准 |
| 12-01 16:56-17:11 | 另一项目的会话用 provider **deepseek-account** / model deepseek-flash 请求成功（turn 1 completed，421 行） | 该项目 session-53c8f614〔实读〕；deepseek-flash 是 web profile 的 agent-default-model〔实读 web patch〕 |
| 12-01 18:05:00.533 | occurrence 12-01 10:05Z 投递 → turn 83 NO_ADAPTER；schedule.json 最后一次写 18:05:00.543 | schedule.json records[6] + mtime〔实读〕；会话 seq 3143-3152〔实读〕 |
| 11-30 12:54 之后至今 | 桌面宿主再无 boot：无新 `hourness.host-started`、`.llm/loops/view.json` 的 at 停在 11-30T04:54:40Z、无 events-2026-12-01.jsonl | 三处实读交叉 |

---

## 2. 任务书五问逐项

### 2.1 宿主版本与装载状态

- 桌面 DSH 现版本 **0.2.2-rc.5**（`resources/runtime/primary-runtime/runtime.json`
  `desktopVersion`），app.asar mtime 2026-11-18 19:34——与 11-25 前比**没有变**〔实读〕。
- 启动日志：**查不到**。`~/.dsh/logs/` 只有 desktop-next 的 2026-10-26 旧文件
  （desktop-next.log 6.7 KB、mtime 10-26），桌面宿主装载期的 warn/error 只进控制台、
  不落盘；`~/.dsh` 全树 11-20 之后仅有的一份插件操作日志是 web profile 的
  （`profiles/web/.plugin-manager/logs/operation-X17pBU/pnpm.log`）。桌面 profile 的
  `.plugin-manager/logs/` 最后一次操作是 10-29 20:43（operation-6tU682）〔实读〕——
  11-30 没有人在桌面 profile 上做过插件管理操作。
- 两行各自的状态（旁证重建）：11-30 12:54:22 桌面宿主 boot 时 **glm-hourness 各行
  激活**（host-started 事件、补记账、reconcile 都出自 `glm-hourness/execute` 与
  `glm-hourness/loops`）；**glm-zcode 各行未获验证**——那次 boot 之后没有任何 GLM
  请求经过桌面宿主，glm-prompt 的人设面、glm-llm 的 adapter 均无直接观察点。
  12:45:18 的 turn 81 与其后两回合的投递宿主（见 §0）不含这两束。

### 2.2 行状态（装机 profile vs 仓库 patch）

`~/.dsh/profiles/desktop/cordis.patch.yml`〔实读，mtime 11-25 01:01，此后未改〕：

- `glm-hourness/glm-prompt`：`disabled: false`，config reportingDepth balanced +
  skills true + env（cwd/platform/shell/osVersion/isGitRepository）。
- `glm-hourness/memory`、`glm-hourness/hourness`：`home` 指向主检出 `.llm`。
- `glm-hourness/glm-llm`：**`disabled: false`**——覆盖了 bundle 出厂禁用
  （`packages/glm/cordis.patch.yml:23` `disabled: true`），行是启用的。
- `agent-default-model`：`provider: glm-zcode, model: glm-5.3, reasoningEffort: max`。
- 无 glm-login/glm-compact/glm-ui 覆盖项（走 bundle 默认，均为启用）。

对照仓库 `packages/glm/cordis.patch.yml`（12-30 05:45 起的 link 装机所读即工作区
当前文件）与 `packages/hourness/cordis.patch.yml`（17 行数据行 + operate 行
`disabled: true` 出厂禁用 + agent-team/tool-agent-team 禁用；§6 已核 operate 与本
缺陷的交互——在 NO_ADAPTER 修好前启用 operate 只会复现「投递成功、turn 报错」，
且现在明确了：只要第二宿主在跑，投递本身也到不了桌面宿主）。

**行状态支排除**：行没有禁用、没有配置缺失、没有版本钉问题；patch 与 bundle 的
行 id 匹配（glm-hourness/<row> 命名跨 split 不变）。

### 2.3 注册链路与分支排除

注册点：`src/glm-llm/index.ts:113` `registrarOf(ctx)(providers, adapter)`，providers
默认 `[CODING_PLAN_PROVIDER, START_PLAN_PROVIDER]` = `['glm-zcode','glm-start-plan']`
（`src/shared/route.ts:31`）。注册面全静态：

- `providerInfo`（`src/glm-llm/zcode.ts:459`）返回常量形状，不会抛；
- `providerRetryPolicy`（zcode.ts:467）返回 undefined（宿主走缺省重试策略）；
- `listModels`（zcode.ts:494）是静态表 `GLM_MODELS` 的映射，不做活取；
- ZcodeAdapter 构造是纯对象装配；apply 内其余步骤（faces/startPlanStatus/health）
  全部 fail-open。注册失败唯一出口是 try/catch（index.ts:112-119）：打 warn
  `registering adapter for glm-zcode failed: <reason>` + 行健康 degraded，行仍在。

逐支排除（对照 `reference/dsh-desktop-0.2.2-rc.1/dsh-llm/lib/index.js:1842-1887`
registerAdapter/prepareRoutes 的拒收条件）：

| 分支 | 判定 | 依据 |
| --- | --- | --- |
| 配置缺失降级 no-op | 排除 | 行 config 为空走 Schema 默认；且 glm-prompt（无配置依赖）的人设面同批消失，指向包级未激活而非单行降级 |
| 凭证失效 | 排除 | 凭证只影响请求期（DESIGN 契约「missing credential fails the stream」）；`~/.dsh/glm-hourness/credentials.json` mtime 10-29 未动；11-22 的 /glm-status 输出两套餐已登录 |
| 版本门 | 排除 | 包内无对宿主版本的门（契约对照 rc.3/rc.1 类型层）；同一宿主二进制 11-21..11-25 跑同一 dist 成功 |
| provider 名不一致 | 排除 | 会话请求的 provider 字符串 `glm-zcode`（turn 81 request/header seq 3124）= CODING_PLAN_PROVIDER = 注册名；profile 未覆盖 provider |
| 宿主接口改名 | 排除 | 宿主 11-18 起未变；同宿主同 dist 11-25 03:17 注册成功 |
| 宿主拒收（DUPLICATE_ADAPTER / INVALID_ADAPTER） | 排除 | 拒收条件全部落在上述静态面上，启动注册的重复/形状条件不可能随时间自变 |

真正的机理层结论：**三次失败回合的服务宿主根本没有装载这两个 bundle**（web
profile），因此「注册没发生、行仍在」在失败宿主上是平凡的——行在那个宿主的配置里
本来就不存在。桌面宿主上「行在、注册没发生」的分支，没有任何证据表明发生过。

### 2.4 持位会话

- session-02bc89c4 绑定：provider **glm-zcode**；model 创建时（11-21 seq 24）为
  **glm-5.3-flash**，11-25 01:01 起（profile 切换）为 **glm-5.3**，两形态都有成功
  请求（11-21 turn 1 起；11-25 turn 79）。
- 目录核对：`src/glm-llm/models.ts:29-30` 暴露 `glm-5.3` 与 `glm-5.3-flash`，
  两个 id 都在目录内；`OFFICIAL_GLM_MODEL_IDS` 的小写 id 集 3.17.1→4.1.2 不变
  （zcode-drift findings §3.3）。**会话绑了目录外 id 的假设排除**——且 NO_ADAPTER
  是 provider 层错误，发生在模型解析之前。
- 11-30 后会话只被投递唤醒（81/82/83），零动作零出声；会话日志里没有任何新的
  request/header 变化（三次都是 provider glm-zcode / model glm-5.3）。

### 2.5 ZCode 升级的牵连

通道包不依赖装机 ZCode 的文件或端口于 apply/注册期：

- apply 是离线装配（index.ts:76-126，无网络、无外部文件读取，凭证目录只是路径解析）；
- 注册面静态（§2.3）；
- 与装机 ZCode 的唯一交点是请求期 deviceMid：`src/glm-llm/zcode.ts:277` 的
  `readRoutingDeviceMid`（`device-mid.ts`，读 `<base>/.zcode/v2/telemetry-state.json`，
  无则按 3.16.3 逻辑生成）——这是每次请求组装身份头时读的，不影响注册。
- 时间顺序上 4.1.2 安装（12-01 13:40）晚于首次故障（11-30 12:45）约 25 小时；
  11-22 装的 4.0.0 在 11-25 全程正常。

**结论：无证据支持 ZCode 升级与 NO_ADAPTER 有关**。zcode-drift 车道的 W0-W5
（基线钉、逐字文本、版本常量、GLM-5.4 目录、子代理降档）与本缺陷互不影响，
维持其原决策清单即可。

### 2.6 查不到的（如实）

1. 三次投递各自是哪个宿主进程投的——schedule.json 的 deliveryHistory 记录只有
   scheduledAt/deliveredAt/messageId/targetSessionId/prompt，**没有宿主标识字段**
   〔实读〕。web-宿主投递的判定是会话侧指纹（rollcall 工具、workspace-write 预设、
   deepseek-flash）推出的。
2. 11-30 18:05 与 12-01 18:05 时桌面宿主是否在运行——无桌面 boot 记录（12-01 确定没有；
   11-30 晚间无法判定），无法回答「桌面宿主若在跑为何没抢到投递」。
3. 桌面宿主上 glm 行 11-30 之后的实际状态——没有任何 GLM 请求经过，无直接观察点。
4. 桌面宿主装载期的 warn/error 原文——控制台不落盘（§2.1）。

---

## 3. 最小修法

**NO_ADAPTER 本身不需要改 dsh-glm-zcode / dsh-hourness 的代码**——桌面装机侧的
行、dist、凭证、宿主、profile 全部处于与 11-25 正常态一致的状态。要修的是
「第二宿主经全局 storages/sessions 接走循环投递」这一运行形态。

改人的部分（只写步骤，不动手；需要人在场或桌面批次）：

1. 停掉 web profile 的宿主进程（或以后把第二宿主放到独立 DSH home：设置
   `DSH_HOME` 指向新目录后启动，使 storages/sessions 与桌面完全分离）。
2. 刷新/重启桌面宿主，确认无新错误（AGENTS.md 规则 5 的口径）。
3. 等下一个 18:05 投递（或桌面批次里手动触发一次），确认：回合正常完成、
   `.llm/metrics/events-*.jsonl` 出现新行（版本串会变为 `0.3.1+2d2aae4.dirty`——
   12-02 01:22 门禁构建已把 dist 换代，属预期，不是回归）、loops 记账恢复。

改代码的部分（缺陷，建议编排方立节点；与前述 real-fire §1.3 的 NO_ADAPTER 缺陷
节点合并处理）：

- D1 投递台账补宿主标识：schedule.json 的 deliveryHistory 记录加投递宿主的
  profile 名或 boot id。没有它，这次排障只能靠会话指纹反推。
- D2 循环投递归属：schedule 携带创建宿主/装载行的归属信息，未装载对应 loop 行的
  宿主跳过投递并留下一条可见记录（而不是静默替跑）；或至少投递前校验目标
  provider 的 adapter 已注册，失败时出声。
- D3 turn 以 NO_ADAPTER（或任何 error）结束时，循环板与 metrics 目前完全无感
  （loop-done 由桌面宿主补记账时也看不出回合失败）。与 §1.3 已记缺陷合并。
- 另记一条操作风险（非根因）：桌面装机以 `link:` 直连主检出 `packages/*/dist`，
  主检出任何一次 build 都会改变桌面下次启动加载的代码（本次 12-02 01:22 门禁
  构建已把 95fb6b2 换成 2d2aae4）。共享工作区与装机耦合，值得在
  DEVELOPMENT/HANDOFF 记一句，由编排方定。

## 4. 验证办法

Headless 临时沙盒（不需要桌面，不碰 `~/.dsh`；按 DEVELOPMENT.md §3，探针锁规矩
照 common.md）：

- V1 用临时 profile 复刻桌面装机形状（bundles 含 dsh-glm-zcode/dsh-hourness，
  patch 同款行），headless 启动后跑 `/glm-status`（不发真实模型请求），断言
  glm-llm 行健康为「生效 / 已注册路由 glm-zcode」。这验证桌面那份 dist 与行配置
  本身能注册——支撑 §0「桌面侧未破坏」的结论。
- V2（可选，复现机制）：同一 DSH home 下起第二个不同 profile 的宿主，观察循环
  schedule 被无束宿主接走、turn 以 NO_ADAPTER 结束——把本报告的推断升级成
  可复现实验。

必须桌面批次：

- D-a 重启桌面宿主后在持位会话跑 `/glm-status` 看行健康表（glm-llm 生效），
  再走一条真实 GLM 请求确认端到端。
- D-b 关掉第二宿主后等/触发一次 18:05 投递，核 metrics journal 与 loops 记账恢复。
- D-c 若采纳 D1-D3 缺陷修复，其验收天然在桌面批次（投递归属、无束宿主跳过、
  失败出声）。

## 5. 本车道没做的事与原因

- 未跑 build/test/探针（任务书禁令；门禁与探针归编排方，探针锁在占用中）。
- 未起任何桌面实例、未连 CDP、未写 `~/.dsh`、未拷凭证文件（红线）。
- `fsutil behavior query disablelastaccess`、`stat` atime 两条痕迹线试过后放弃：
  atime 已被 12-02 02:15 的探针读取覆写，不能作证据（如实记录）。
- web profile 与另一项目的会话文件只做了引用级读取（preset、provider、行数），
  未展开内容分析——超出本任务书范围。
