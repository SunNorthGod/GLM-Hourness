# 仓库钉点清点:ZCode 基线与 GLM 模型(2026-12-02)

只读清点车道 `zc-1202`,main `2d2aae41`。每条 file:line 都经 grep 定位后实读源文件;
pristine 包内部行号、装机 bundle 的事实引自 `docs/FACTS.md` 与
`.agents/tasks/zcode-drift/findings.md`(L3,引用)。验证层标注:〔实读〕= 本车道读源码;
〔L3〕= 引用已入库文档/审计。

前置事实〔L3〕:装机 ZCode 已自动更新到 3.18.2;2026-11-11 与 2026-11-13 两轮逐字基线
复核结论:502 项逐字条目对 pristine 3.17.1 / 上游 3.18.0 / 上游 3.18.2 三方 500/502 一致,
仅 LocalToolSearch 描述两处示例字面量上游由 TodoWrite 换成 TaskStop,用户补丁零触碰;
定案「3.17.1 pristine 钉定继续有效,不换基线」(FACTS.md:71、:73)。本清单给出将来换基线
或加 GLM-5.4 时各自要动的完整位置。

---

## 1. 版本钉点(ZCode 3.17.1)

### 1.1 行为钉点

| # | 位置 | 内容 | 换基线 | 钉它的门禁 / spec | 连带 |
| --- | --- | --- | --- | --- | --- |
| V1 | `src/glm-llm/identity.ts:29`〔实读〕 | `ZCODE_APP_VERSION = '3.17.1'`,全仓唯一版本常量 | **必改** | `tests/glm-zcode.spec.ts:340-341`、`:531` 硬编码 `ZCode/3.17.1`;`:490` 文案「按 3.17.1 不发送」;`:170` 用常量(不随值红) | 下述六处消费方全部随常量走,改一处即全改:UA/X-ZCode-App-Version(`identity.ts:92,118`)、OAuth redirect `app_version`(`auth/oauth.ts:111,136`)、PAT 铸造 `clientVersion`(`zcode.ts:330`)、签名 `X-Client-Version` 与签名串(`zcode.ts:785`、`signing.ts:263`)、端点路由配置请求(`endpoint-routing.ts:122-126`)、start-plan 余额 `app_version`(`start-plan-balance.ts:188,192`)。上游 3.18.x 装机包内无版本字面量,版本由桌面宿主注入(findings.md §1)——**新基线该发什么版本号需取证,不能猜** |
| V2 | `scripts/check-verbatim.mjs:38`〔实读〕 | `REFERENCE_BUNDLE = ['zcode-3.17.1', 'zcode.cjs']`,门禁唯一对照源 | **必改**(换基线 = 新 pristine 副本入库 `reference/` + 改此行) | `npm test` 的 test:1 链第一段(`package.json:28`) | 条目集 502 项全部对新副本重验;`KNOWN_DEVIATIONS`(:41)现为空,只减不增;当前门禁读数 502 verbatim / 0 deviation / 301 lines(findings.md §2,HANDOFF.md:220) |
| V3 | `scripts/check-verbatim.mjs:49` 列出的 7 个镜像文件〔实读〕 | `src/toolsearch/zcode-text.ts`、`src/glm-prompt/zcode-tool-text.ts`、`zcode-harness-text.ts`、`zcode-memory-text.ts`、`zcode-compact-text.ts`、`src/glm-llm/zcode-wire.ts`、`src/shared/zcode-notice.ts`;每个字面量(≥13 字符行)都是逐字声明 | **可能要改**:按 findings.md §3,3.18.0/3.18.2 下只有 `toolsearch/zcode-text.ts` 的两处示例字面量上游移动(TodoWrite→TaskStop),其余 6 文件零触碰 | 同 V2;`tests/check-verbatim.spec.ts` 另钉导入规则与 start-plan 三段文本受检(spec:21-25) | 若决定跟 3.18 措辞,只改 zcode-text.ts 两处;不跟则镜像不动。条目数不变(同条目改内容) |
| V4 | `src/glm-prompt/verbatim.ts`〔实读〕 | `CLI_PREFIX`、`IDENTITY_OPENING_WITH_STYLE/PLAIN`、`SECURITY_NOTICE_OFFICIAL`、`DYNAMIC_BEHAVIOR`、`TODO_REMINDER_BODY/ECHO_HEADER`;头注记 pristine 副本 MD5 `331AB13D…`(:3) | **可能要改**(两轮复核:内容至 3.18.2 未变,仅 MD5/头注随新副本更新) | 门禁 V2 逐行检查;`tests/glm-prompt.spec.ts`、`tests/aliases.spec.ts:52` 等 | MD5 行(:3)与 `docs/reference/zcode-verbatim.md` 开头同批改(两文件头注互指) |
| V5 | `src/glm-llm/zcode-system.ts`〔实读〕 | `ZCODE_SYSTEM_TEXT`:cliPrefix、stableSections、dynamicSections 跟 3.17.1;desktopContext、environment、contextPrefix 故意保留 3.16.3 形(DESIGN §4.8) | **可能要改**(文本至 3.18.2 未变;换基线需对新副本重验) | 门禁 V2 的 `start-plan stable/dynamic section` 条目;`tests/check-verbatim.spec.ts:21-25`;`tests/glm-startplan.spec.ts:24` 读 sidecar `reference/zcode-api/src/proxy/zcode_system.json` 比对 | 改文本要与 sidecar JSON 同批;`tests/glm-startplan.spec.ts:41,49` 断言 poweredBy 行含模型名 |
| V6 | `tests/compact-row.spec.ts:119`〔实读〕 | 直接 `readFileSync(join(referenceDir(), 'zcode-3.17.1', 'zcode.cjs'))`,从副本抽 `Bxt` 模板逐字节比对 | **必改**(随 V2 换子目录名) | 该 spec 本身(zcode-verbatim.md §7) | `referenceDir()` 经 `scripts/reference-dir.mjs` 解析(worktree 读主检出的 reference) |
| V7 | `docs/reference/zcode-verbatim.md`〔实读〕 | 基线钉定档案:来源分级、§4 钉定定案、§6「不跟 3.17.1 的地方」三条、§7 压缩续接原文 | **必改**(换基线整份重写,旧文进 git 历史) | `tests/design-persona.spec.ts:340-341` 断言文件含「不跟 3.17.1 的地方」一节及三条偏差——**节标题字符串里带 3.17.1,换基线该 spec 必同步改** | §6 三条偏差是本项目对基线的主动偏离清单,换基线要逐条重估(3.18 是否引入 output-style 节等,未取证) |
| V8 | 版本陈述文档〔实读 grep 计数〕 | `docs/DESIGN.md`(68 处 3.17.1,§4.2:403 版本常量、§4.8 一致性总表:607-652、§5.9 门禁:878-880)、`docs/FACTS.md`(22 处,:13-20 装机与权威源分级、:39-40 目录与 max_tokens、:56-63 3.17.1 逐项事实、:70-73 漂移审计)、`docs/HANDOFF.md`(11)、`AGENTS.md:17` 基线条款、`README.md:3,10,59`、`THIRD-PARTY-NOTICES.md:11,18,151`、`docs/CHARTER.md`(2)、`docs/ROADMAP.md`(1)、`docs/DEVELOPMENT.md`(3) | **必改**(换基线时按「条款整条重写」更新) | `docs/FACTS.md` 本身是外部事实账;THIRD-PARTY-NOTICES 是许可披露(逐字文本的来源版本) | AGENTS.md 的基线条款是仓库规则,改它属编排方决定 |

### 1.2 UA 里的 SDK 版本段(随客户端 bundle,不随版本号)

| # | 位置 | 内容 | 换基线 | 钉它的门禁 | 连带 |
| --- | --- | --- | --- | --- | --- |
| V9 | `src/glm-llm/zcode-wire.ts:62-67`〔实读〕 | `PROVIDER_UTILS_VERSION '4.0.27'`、`ANTHROPIC_SDK_VERSION '3.0.81'`、`AI_VERSION '6.0.193'`(AI SDK 段,3.16.3/3.17.1 同值,FACTS.md:34) | **可能要改**:上游 3.18.x 是否 bump AI SDK 未取证 | `tests/glm-zcode.spec.ts:340-341,531` 硬编码完整 UA 链 | UA 构造链不变,只换常量值;段序有 spec 钉(:306、:325 排序断言) |
| V10 | `src/glm-llm/headers.ts:17`〔实读〕 | `ANTHROPIC_VERSION = '2023-06-01'`(anthropic-version 头) | 不用改(除非上游换协议版本;无任何证据) | `tests/glm-zcode.spec.ts` 头断言 | — |

### 1.3 Start Plan 端点(网关契约,与客户端基线解耦)

| # | 位置 | 内容 | 换基线 | 说明 |
| --- | --- | --- | --- | --- |
| V11 | `src/glm-llm/start-plan-balance.ts:16-17,192`、`src/glm-llm/zcode.ts:54`〔实读〕 | `/api/v1/zcode-plan/billing/balance?app_version=` 与 `/api/v1/zcode-plan/anthropic`(ZCode 3.19.1 端点形状,DESIGN §4.8) | 不用改 | 网关底层契约(缺提示词块拒收 3012/405),与客户端版本号无关;`app_version` 参数取 V1 常量 |
| V12 | 3.16.3 残留〔实读 grep `3\.16\.3` src/tests/scripts/packages〕 | 全部是出处注释(headers.ts、signing.ts、endpoint-routing.ts、token-budget.ts、zcode-wire.ts 的 3.16.3 字符偏移、aliases/search-alias/read-alias 的描述来源注),无功能性 3.16.3 常量;`zcode-system.ts` 的 desktopContext/environment/contextPrefix 是唯一保留 3.16.3 **文本**的地方(V5) | 不用改 | 注释过时属文档债,换基线批次顺带改写;`docs/reference/zcode-capabilities.md`、`zcode-tool-schemas.md` 两份参考手册记 3.16.3 及更早形态(zcode-verbatim.md 开头已声明),只作对照 |

## 2. 模型钉点

### 2.1 目录、规则与请求形状

| # | 位置 | 内容 | 加 GLM-5.4 | 换基线 | 钉它的门禁 / spec | 连带 |
| --- | --- | --- | --- | --- | --- | --- |
| M1 | `src/glm-llm/models.ts:28-31`〔实读〕 | `GLM_MODELS`:glm-5.3(纯文本)、glm-5.3-flash(文本+图像);向 DSH 暴露的全部目录,双路由共用 | **必改**(目录加行;模态按 5.4 实情声明) | 可能要改(若上游目录规则变) | `tests/glm-channel.spec.ts:19-21`(两路由目录恰为这两个 id)、`tests/glm-zcode.spec.ts:61-66`(模态映射、512k 窗口)、`tests/contracts.spec.ts:64` | 消费方自动跟随:`listModels`(`zcode.ts:494-496`)、`resolveModel`(`zcode.ts:498-513`)、Start Plan「全目录空」判定(`zcode.ts:623` 用 `GLM_MODELS.every`)、`glmInputModalities`。加行即双路由同时可派 |
| M2 | `src/glm-llm/models.ts:55-61`〔实读〕 | `GLM_53_RULE`(contextWindow 1,000,000 / maxOutputTokens 128,000 / efforts low-high-max / optionPatch thinking+effort)+ `GLM_53_MATCH = /^.*glm-5\.3.*$/iu`;来源是 ZCode 内置目录 revision 33 的 `.*glm-5\.3.*` 规则(FACTS.md:38-39,revision 43 同值) | **可能要改→多半必改**:5.4 不匹配现 regex → `zcodeModelRule` 返回 undefined → 请求退 DSH 值(无 thinking/output_config 映射、无 128k 上限)。若 5.4 同族配置,扩 regex 或加一条规则;上游目录对 5.4 的规则未取证 | 可能要改(基线目录 rule 变) | `tests/glm-zcode.spec.ts:645`(官方大小写+thinking+output_config)、`:728`(max_tokens 128000/20000/5000 三档)、`:739-754`(窗口数学、配置 1,000,000 等价目录值) | 直连链:`anthropic.ts:323` mergeOptionPatch、`zcode.ts:921` 官方大小写 `zcodeWireModelId` |
| M3 | `src/glm-llm/zcode-wire.ts:76-80`〔实读〕 | `OFFICIAL_GLM_MODEL_IDS`:22 个官方 id(逐字镜像 ZCode `Cpr` @526343,FACTS.md:37) | **可能要改**:仅当 ZCode 自己的清单加 5.4(取证定) | 同左 | 门禁 V2 按镜像文件逐片查,但 MIN_LINE=13 只钉 ≥13 字符的 id(如 GLM-4.1V-Thinking-FlashX);`'GLM-5.3'`(7 字符)等短 id 不在门禁行检范围 | `zcodeWireModelId`(`models.ts:77-82`)用它做大小写规范;5.4 不在表内则 wire 上原样发小写 |
| M4 | `src/glm-llm/models.ts:70`〔实读〕 | `GLM_CONTEXT_WINDOW = { default: 512_000, min: 128_000, max: 1_000_000 }`(人定 512k,2026-11-05,DESIGN §4.6) | 不用改(除非 5.4 窗口不同且要单独声明;当前每模型同值) | 不用改 | `tests/glm-zcode.spec.ts:752-754`(缺省 512k);`src/glm-llm/index.ts:69` schema 边界由此常量生成 | 主步 max_tokens 公式取 `min(行配置, 目录 1,000,000)`(`zcode.ts:506`)——M2 不改时 5.4 声明 512k、上限随 DSH |
| M5 | `src/glm-llm/models.ts:9-16`〔实读〕 | `GLM_REASONING_EFFORTS` low/high/max、`GLM_DEFAULT_MAX_TOKENS = 32000` | 不用改(5.4 若同分布) | 不用改(32000 是 ZCode 基线常量 `Rqa`,FACTS.md:40) | `resolveModel` 全模型返回(`zcode.ts:511-507`) | — |
| M6 | `src/glm-llm/token-budget.ts:25-33`〔实读〕 | ZCode max_tokens 公式常量:32000/20000/5000/headroom 1000/3 字符每 token | 不用改 | **需复核**:公式 3.17.1 与 3.16.3 同(P9o,FACTS.md:40);3.18.x 未取证 | `tests/glm-zcode.spec.ts:728` 三档断言 | — |
| M7 | `src/glm-llm/credits.ts:26-29`〔实读〕 | `CREDIT_RATES`:glm-5.3 {6.9,1.7,24}、glm-5.3-flash {2.3,0.56,8}(FACTS.md §2.4) | **必改**(拿到 5.4 系数才加;没系数时 `creditRate()` 返回 undefined → 计价服务对该模型不计积分,降级不出错) | 不用改 | `tests/credits.spec.ts:34` 断言键集恰为两模型 | 标定 runner 默认模型表自动跟随:`scripts/calibrate/run-calibrate.mjs:87` `default: [...CREDIT_RATES.keys()].join(',')` |

### 2.2 路由、派发与 Start Plan

| # | 位置 | 内容 | 加 GLM-5.4 | 钉它的门禁 / spec | 说明 |
| --- | --- | --- | --- | --- | --- |
| M8 | `src/shared/route.ts:31,34,42-44`〔实读〕 | provider id `glm-zcode`/`glm-start-plan`;`isGlmModel` = 小写前缀 `glm` | 不用改(前缀匹配,5.4 自动属 GLM 族) | `tests/contracts.spec.ts`(方言服务一致性) | 方言路由按模型族,按模型分支只有这一处 |
| M9 | `src/execute/dispatch.ts:474-500`〔实读〕 | Start-Plan-first 自动路由:未指定 provider 的 GLM 派发查 Start Plan 目录(`catalogOf(START_PLAN_PROVIDER)` → listModels)命中即派 glm-start-plan,不可用回退 glm-zcode | 不用改(目录驱动,M1 加行即覆盖 5.4) | `tests/execute-models.spec.ts`、`tests/execute-attempts.spec.ts`(glm-5.3 字面量为夹具值) | 按**模型**切换的分支只有:目录是否含该 id、`startPlanStatus(model)` 的按模型空额度冷却 |
| M10 | `src/execute/dispatch-mode.ts:12-63`〔实读〕 | `/dispatch-mode` 三档 eco/adaptive/burn,提示文案模型无关(「lighter/stronger models」) | 不用改 | `tests/execute-row.spec.ts` 等 | 默认 adaptive(`execute/index.ts:144`);持久化在项目 `dispatch-mode.json` |
| M11 | `src/shared/start-plan-status.ts:11,24-36`〔实读〕 | 服务名 `glmHournessStartPlan`;`status(model?)` 快照 | 不用改 | `tests/execute-quota.spec.ts` 等消费方 spec | 生产方 `glm-llm/index.ts:110,184-192`;按模型冷却键为模型 id 小写(`zcode.ts:575,577`),通用 |
| M12 | Start Plan 按模型授权〔实读 `tests/glm-startplan.spec.ts:123-134,222`〕 | 余额 `capabilities` 里 `model:<id>` 解析出可用模型表 | 不用改(解析通用;5.4 是否获授由服务端定) | `tests/glm-startplan.spec.ts:134,222` | 夹具里出现 `model:glm-5.2` 证明解析不限于 5.3 族 |

### 2.3 UI、locale、README、探针、标定

| # | 位置 | 内容 | 加 GLM-5.4 / 换基线 | 钉它的门禁 |
| --- | --- | --- | --- | --- |
| M13 | `src/ui/src/channel.js:48,738,758`(源)与构建产物 `packages/glm/ui/client.js:473,1169,1197`〔实读〕 | `MODELS_TEXT = 'GLM-5.3 · GLM-5.3-Flash'`、路由与模型行、模型选择说明 | **必改**(加模型);`client.js` 由 `npm run build` 的 `scripts/build-ui.mjs` 重产,不改手写产物 | `tests/ui-quota-ring.spec.ts`、`tests/ui-client-primitives.spec.ts`(夹具值) |
| M14 | `packages/glm/locale/glm-llm/en.json:4`、`zh.json:4`〔实读〕 | 行描述含「GLM-5.3 与 GLM-5.3-Flash 优先走 Start Plan…」 | **必改**(加模型) | 无直接 spec;设置页展示 |
| M15 | `packages/glm/locale/zh.json:4`、`en.json:4`、`glm-prompt/zh.json:4`、`glm-prompt/en.json:4`〔实读〕 | 包与行描述含「ZCode 3.17.1」措辞 | 换基线**必改** | 无 spec;与 README 同批 |
| M16 | `README.md:3,10`〔实读〕 | 「GLM 以 ZCode 3.17.1 的训练分布住进 DSH」「提示词与工具面镜像 ZCode 3.17.1」 | 换基线必改 | 无 |
| M17 | `scripts/probe/run-probe.mjs`〔实读〕 | `runScenario(name, model, …)`:每个场景把模型 id 写进探针 profile 的 `agent-default-model`(provider `glm-probe`);85 处 `'glm-5.3'` + 38 处 `'glm-5.3-flash'` 字面量;flash 场景 glm-flash(:662)、glm-dispatch 子代理(:1372) | 不用改(探针验证方言在现行模型上的表现;加 5.4 覆盖=可选新场景) | 探针地板 635/635(common.md);`CHECK_SCENARIO_PREFIXES` 登记制 |
| M18 | `scripts/calibrate/run-calibrate.mjs:11,87,175-176`〔实读〕 | `--models` 缺省 = `CREDIT_RATES` 键集;标定题 `tests/calibration/*`(bugfix-csv-quotes 等五题)模型无关(grep 'model' 仅注释命中) | 加模型不用改(默认表自动含 5.4,系数进 CREDIT_RATES 后);首次 5.4 标定由编排方排期,不与本批并行 | `tests/calibrate-*.spec.ts` |

### 2.5 未找到(按模型分支的其他逻辑)

- **按模型分支的签名/头逻辑:未找到**。identity/headers/signing 全部模型无关;thinking
  签名按 provider+model 绑定是通用比较(`src/glm-llm/anthropic.ts:237-240`〔实读〕),
  不含模型清单。搜过:`model` 于 identity.ts / headers.ts / signing.ts。
- **peak 提醒、quota 文案里的模型名:未找到**。grep `'glm-5.3'` 于
  `src/glm-llm/loop-defaults.ts`、`src/glm-prompt/peak-reminder.ts`、`quota*.ts`、
  `login-row.ts` 零命中;峰值文案按档位写,不点模型。
- **`glm-5.4` / `GLM-5.4`:全仓 0 命中**(grep `glm-5\.4`,src/tests/scripts/docs/packages)。
- **上游对 GLM-5.4 的目录规则、UA SDK 段、版本号注入方式:未取证**(需桌面/装机取证,
  不在本车道范围;见 §4 车道 A)。

## 3. 测试与夹具:哪些随基线变

| 文件〔实读〕 | 随 ZCode 基线变 | 不随基线变 |
| --- | --- | --- |
| `tests/glm-zcode.spec.ts` | :340-341、:531 UA 硬编码 `ZCode/3.17.1 …`;:490 「按 3.17.1 不发送」文案;:61-66 目录/模态/窗口;:306,319-325 头序与 session-features 位次;:645-690 请求体形状(大小写、thinking、标题非流式);:728,739-754 max_tokens/窗口 | 头名集合、签名块、双路由形状(结构断言用常量或形状) |
| `tests/compact-row.spec.ts:118-119` | 直接读 pristine 副本路径逐字节比对 `Bxt` 模板 | — |
| `tests/check-verbatim.spec.ts` | 断言 start-plan 三段文本都在受检条目(:21-25);导入规则用例 | 导入规则的合成用例 |
| `tests/design-persona.spec.ts:340-341` | 断言 zcode-verbatim.md「不跟 3.17.1 的地方」节标题与三条偏差——节标题含版本号 | 人设节内容断言 |
| `tests/glm-startplan.spec.ts:24,41,49` | 读 `reference/zcode-api/src/proxy/zcode_system.json` sidecar 比对;poweredBy 行含模型名 | 余额/故障转移结构 |
| `tests/glm-fixtures.ts` | fake PAT 平面(注释记 3.16.3 形状:HS256 JWT、Ed25519 握手、bigmodel.cn 端点)——服务端契约夹具,客户端换基线通常不动;若上游换铸造端点/字段才动 | 凭证存储、quota journal 双 |
| `tests/glm-channel.spec.ts:19-21` | 目录恰为 `['glm-5.3','glm-5.3-flash']` | 注册结构 |
| `tests/credits.spec.ts:34` | CREDIT_RATES 键集恰为两模型 | 峰谷数学 |
| `tests/fake-rc3.ts` | **不随 ZCode 基线变**:它是 DSH 装机运行时(0.2.2-rc.1 形状)的测试双,随 DSH 版本走 | — |
| 其余含 `'glm-5.3'` 字面量的 spec(tests/ 下共 47 个文件、277 处,含上表已列者) | 多数为任意夹具值(换任意模型字符串不断言),仅上表所列是硬钉 | — |

规模数:`'glm-5.3'` 字面量在 tests/ 共 277 处、47 个文件〔grep 计数〕;
`scripts/probe/run-probe.mjs` 123 处。

## 4. 拆单建议:「追上新基线 + 加 GLM-5.4」

先决事实:3.18.0/3.18.2 两轮审计已证明逐字文本 500/502 一致,且已定案「不换基线」。
下面的拆单按「将来真要换」与「加 5.4」两条线写;A 是两条线共用的前置。

| 车道 | 范围 | 涉及文件 | 验收标准 | 验证层 | 依赖 |
| --- | --- | --- | --- | --- | --- |
| A 基线取证(串行前置) | 实读当前装机的上游 bundle:版本号注入方式(`__ZCODE_VERSION__`)、UA SDK 三段是否 bump、OFFICIAL_GLM_MODEL_IDS 是否加 5.4、内置目录对 `.*glm-5\.4.*` 的规则(窗口/输出上限/efforts/选项映射)、max_tokens 公式、session-features 增删、output-style 机制变化 | 无代码改动;证据写 `docs/FACTS.md` 新行 + findings 续节 | FACTS 新行带实读符号与偏移;每个问题有答案或标「未核」 | L3(装机实读) | 需要装机访问与恢复件,桌面操作归编排方批次;本仓库门禁链不依赖它 |
| B 逐字镜像跟新 | 按 A 结论:两处 LocalToolSearch 示例字面量(跟/不跟 3.18 措辞二选一)、V2 REFERENCE_BUNDLE、新 pristine 副本入库、V6 spec 路径、V4 MD5 头注、V7 zcode-verbatim.md 整份重写、V5 zcode-system.ts(若文本变)、V8 文档条款重写 | §1 各行文件;`reference/`(不入库,主检出放置) | `npm run build`→`preflight`→`npm test` 全绿;check-verbatim 报 N verbatim / 0 deviation;KNOWN_DEVIATIONS 只减不增;`tests/design-persona.spec.ts`、`tests/compact-row.spec.ts` 随批改 | L2(门禁+spec)+ 门禁链 | A |
| C 版本常量换钉 | V1 `ZCODE_APP_VERSION` 改值;V9 SDK 段常量(若 bump);`tests/glm-zcode.spec.ts` 三处硬编码断言与 :490 文案;UA 链其余 spec 断言核对 | `identity.ts`、`zcode-wire.ts`、`glm-zcode.spec.ts` | L2 全绿;UA 断言与新值一致;探针 glm 场景(头序断言)不红 | L2 + 探针 | A;与 B 无文件交集可并行(除 glm-zcode.spec.ts 与 B 无冲突,B 不动它) |
| D GLM-5.4 上目录 | M1 目录行(模态按取证)、M2 规则/regex(若同族)、M3 官方 id 表(若上游加)、M7 计价系数(拿到才加)、M13/M14 UI 与 locale 文案、glm-channel/credits/glm-zcode 三 spec 断言更新 | `models.ts`、`zcode-wire.ts`、`credits.ts`、`src/ui/src/channel.js`、locale、三 spec | L2 全绿;新模型两路由可派(listModels→dispatch 自动路由冒烟);无系数时计价降级路径有 spec | L2;标定与真网由编排方另排 | A(目录取证);与 B/C 并行性:与 C 共享 `zcode-wire.ts`/`glm-zcode.spec.ts`,宜 C 先或同车道做 |
| E 文案与文档收口 | M15 locale 3.17.1 措辞、M16 README、`AGENTS.md:17` 基线条款、DESIGN/FACTS 版本陈述条款重写(整条重写不叠补丁)、THIRD-PARTY-NOTICES 来源版本 | locale、README、AGENTS.md、docs/ | `grep -rn '3\.17\.1' src/ packages/ README.md` 仅剩出处注释与 FACTS 历史行;文档条款与行为同批 | L1(grep)+ 评审 | B(结论定了才写) |

棘轮影响:eslint 57 / knip 18 / jscpd 1 只在新增重复文本时可能触 jscpd(镜像文件新增长句时
留意);check-verbatim 条目数会随新增受检文本上浮(442→444→502 的先例),条目数不是棘轮,
KNOWN_DEVIATIONS 名单才是。

## 5. 没做的事与原因

- 未跑 build/test/probe(编排方门禁链在主检出运行;common.md 与任务书均禁止)。
- 未读 pristine 包内部与装机 bundle(取证归车道 A / 桌面批次;本车道只读仓库内文件,
  `reference/` 下 15 MB bundle 未逐段读,包内行号引自 FACTS/findings)。
- 未碰任何跟踪文件;本报告是唯一新增文件(`.agents/tasks/zcode-drift/` 下 .md 不在
  .gitignore 排除范围,`.gitignore:13` 的否定规则放行)。
