# ZCode 逐字原文档案

> 状态：参考原文。2026-10-27 迁入本仓库（来源 `.llm/docs/05-zcode-verbatim.md`，原样导入见提交 `f2e0b36`）；2026-10-30 随基线换到 ZCode 3.17.1 重写（项目图 `zcode-3171-follow`）；**2026-12-02 随基线换到 ZCode 4.1.2 整份重写（项目图 `d-zcode-412`，编排方按人 2026-12-02 的委托执行，旧文见 git 历史）**。正文中「02 文档」指 `zcode-tool-schemas.md`，「手册」指 `zcode-capabilities.md`，两者记的是 3.16.3 及更早的形态。本文件记录的 CLI 前缀、身份节、官方安全声明、Harness 块与 4.1.2 pristine 副本逐字一致（这些文本自 3.17.1 起未变），代码里的镜像在 `src/glm-prompt/verbatim.ts` 与 `src/glm-prompt/zcode-harness-text.ts`，逐字门禁按 4.1.2 副本检查。其余方言文本的复核见 `../DESIGN.md` §5.9。

证据源分级（2026-12-02）：

- **pristine 4.1.2**：`reference/zcode-4.1.2/zcode.cjs`（15,913,634 字节，MD5 `BB2138D2D0B5806A5A96FE6A4B4DD47B`）：官方原文权威源，逐字门禁只读它。来源是装机目录的 `zcode.cjs.orig-4120.bak`，审计已与更新器 pending 安装器抽取件对过 MD5（`.agents/tasks/zcode-drift/findings-2026-12-02.md` §0/§1）。
- **pristine 3.17.1**：`reference/zcode-3.17.1/zcode.cjs`（15,405,921 字节，MD5 `331AB13D0CB2E9504EA25420FF9AE663`）：留作对照，不再作门禁源。
- **pristine 3.16.3**：`reference/zcode-3.16.3/zcode.cjs`（MD5 `51257C0D11DA7DC56C157D92E7048146`）与 pristine 3.15.1（`C:\Users\29596\Desktop\Project\Zcode\zcode-patch\pristine-3151\zcode.cjs`，15,126,820 字节，MD5 `87225203a43f8009e403c57532922f4c`）：只作对照。
- **ZCode 源码** `reference/ZCode`（3.16.2）：可读参考。它仍含后续版本已删的 3.16.3 文本，门禁不读它。
- **本机安装版** `C:\Program Files\ZCode\resources\glm\zcode.cjs`：随自动更新变化（2026-12-02 装机 = 上游 4.1.2 + 用户补丁），用户也打过补丁，只能当用户改动与机制的参照，不得当官方原文。

**重大勘误（2026-10-27）**：此前从安装版提取的「逆向授权」安全声明是**用户的 ZCode 补丁**（也是用户全局 AGENTS.md 工程环境声明的英文原文），不是官方文案。官方安全段（buildSecurityNotice，pristine 3.15.1 `Ydo`，3.17.1 `nBo`，4.1.2 同文）是标准授权安全测试声明（见 §1）。设计修正：start-plan 档用 OFFICIAL；coding-plan 档替换为 USER。代码层：verbatim.ts 双常量 SECURITY_NOTICE_OFFICIAL / SECURITY_NOTICE_USER，identity.ts 按 variant 组装。

## 1. SECURITY_NOTICE 官方原文（3.17.1 `nBo`，与 3.16.3、pristine 3.15.1 相同；4.1.2 逐字未变）

```
IMPORTANT: Assist with authorized security testing, defensive security, CTF challenges, and educational contexts. Refuse requests for destructive techniques, DoS attacks, mass targeting, supply chain compromise, or detection evasion for malicious purposes. Dual-use security tools (C2 frameworks, credential testing, exploit development) require clear authorization context: pentesting engagements, CTF competitions, security research, or defensive use cases.
```

## 1a. SECURITY_NOTICE 用户变体（安装版补丁，用户工程环境声明英文原文）

见 `src/glm-prompt/verbatim.ts` SECURITY_NOTICE_USER（六段：逆向授权 / 本地可逆目标 / 术语非恶意推定 / 默认已授权 / 生产系统谨慎 / 拿不准问一句）。仅用于 coding-plan 档替换；基线换钉不改这条定案。

## 2. HARNESS 节（3.17.1 `SDn`，buildHarnessBlock；4.1.2 同文）：逐字原文

```
# Harness
 - Text you output outside of tool use is displayed to the user as Github-flavored markdown in a terminal.
 - Tools run behind a user-selected permission mode; a denied call means the user declined it — adjust, don't retry verbatim.
 - <系统轮分支> Hooks may intercept tool calls; treat hook output as user feedback.
 - Prefer the dedicated file/search tools over shell commands when one fits. Independent tool calls can run in parallel in one response.
 - Reference code as `file_path:line_number` — it's clickable.
```

系统轮分支按 `midConversationSystem !== false` 选（ContextBuilder 配置，桌面缺省为真）：

- 真：`The system may send updates, reminders, or modifications to rules via mid-conversation system turns. These are system-controlled, unlike function results.`
- 假：`` `<system-reminder>` tags in messages and tool results are injected by the harness, not the user. ``

与 3.16.3 的差别：每条 bullet 以一个空格开头（` - `，3.16.3 为 `- `）；系统轮那条在 3.16.3 只有「真」那一句。这一条在包里由 ` - `、三元分支与尾句拼成，渲染后的整行不是包里的连续子串，门禁按片段检查（`../DESIGN.md` §5.9）。条数：3.16.3、3.17.1 与 4.1.2 都是五条，手册 §10.3 记的「六条」不对。

## 3. Identity 节组装结构（3.17.1 `fBa` / `wDn`；4.1.2 结构与文本未变）

`[["", 开头句二选一, "", SECURITY_NOTICE(nBo)].join("\n"), "", buildHarnessBlock(mid)].join("\n")`。

- 开头句：OutputStyle 激活时为 `pBa`「You are an interactive agent that helps users according to your "Output Style", which describes how you should respond to user queries.」，否则为 `dBa`「You are an agent working with the user toward their goals, using your own judgment along the way.」。3.16.3 分别为「You respond to the user according to the active Output Style below while using ZCode's tools and instructions.」与「You are an interactive ZCode agent that helps users with software engineering tasks.」。
- CLI 前缀单独成节（`uBa`）：`You are ZCode, an interactive agent`（3.16.3 为 `You are ZCode, an interactive coding agent`）。
- 本仓库 `buildIdentitySection` 的拼接不带开头那个空行（DSH 的节由宿主拼接），其余同构；start-plan 的 `ZCODE_SYSTEM.stableSections[0]` 带它，逐字节同 3.17.1（4.1.2 同文）。

## 4. 方言基线钉定（2026-12-02）

**训练分布基线 = ZCode 4.1.2 pristine 包**（编排方 2026-12-02 按人的委托换钉，项目图 `d-zcode-412`；可单独回退的提交序列见该批次进度）。此前的基线是 3.17.1（2026-10-30，项目图 `d-zcode-3171`：「你就彻底都换成新版zcode，工程环境声明那个照旧」；再此前是 3.16.3，2026-10-27 按 02 文档的协议采样钉定，后改为以 3.16.3 安装包为准，`../DESIGN.md` §5.9）。例外是 coding-plan 档的安全声明替换为用户的工程环境声明（§1a），换钉不改。ZCode 源码 master 的演进只作机制参考。

换钉的依据（`.agents/tasks/zcode-drift/findings-2026-12-02.md`）：上游 3.18.2 → 3.19.1 → 4.0.0 → 4.1.2 四跳对 502 项逐字条目只缺 5 项（2 项旧例句漂移 + 3 项 3.19.1 引入的工具描述句），签名与请求面零漂移。换钉做了五件事：镜像五句跟新、门禁对照源换 `reference/zcode-4.1.2`、`ZCODE_APP_VERSION` 跟到 4.1.2（单独提交，真网验证归编排方）、4.1.2 新增段的跟进与不跟（§6）、文档与文案收口。

2026-10-27 版本在这里列的 master 差异（DeferredToolCall 包装、注册表元数据、增删公告文案）已由安装包的实读取代：3.16.3 的 local 模式已有 LocalToolSearch 与 DeferredToolCall，3.17.1 只改了增删公告（`../DESIGN.md` §5.7、§5.10）。

## 5. 后续待录

- WorkflowActorIdentity（3.17.1 `kDn`，工作流 actor 的身份节）：本项目不发，未录原文。

## 6. 不跟 4.1.2 的地方

4.1.2 相对 3.17.1 的新增里，本通道跟了 Finishing work 与 Memory notes（§4；判定的证据都出自 pristine `reference/zcode-4.1.2/zcode.cjs` 实读，镜像与门禁随批）。不跟的各一条理由：

- **Total Tokens 段**（4.1.2 `VYo`/`CPt`，文本为常量 `<total_tokens>15000000 tokens left</total_tokens>`，段名 "Total Tokens"）：(a) 组装条件是 ZCode 自己的用户配置 `totalTokensReminder === true`，DSH 没有这个配置面，通道要发就得自己造开关；(b) 常量断言 15,000,000 tokens 的余量，本通道没有这个事实——GLM 目录窗口 1,000,000，通道缺省声明 512,000，发它就是假话。不跟，DSH 的用量与余量由本项目的额度行（quota）提供。
- **Skills 增量公告**（4.1.2 `Coi` collectSkillsListingAttachment：按指纹增量公告 skills_listing 附件，3.17.1 的整表「Skills」meta_user 段被删）：这是 ZCode 运行时的收集器机制，不是提示词文本，镜像它等于给方言行加一套运行时；DSH 的技能经自己的 skill loader/catalog 列出（`dsh-skill` / `dsh-tool-skill` 实读），本通道的技能面是 localize ⑤ 的 DSH 本地化注记（`SKILLS_NOTE_DSH`），两边的「技能怎么列」都不假。且 session-guidance 的技能 bullet 在 3.17.1 与 4.1.2 逐字相同（`xBo` 与 `UYo`），没有文本要跟。不跟。
- **Bash 背景句的前台 sleep 子句**（4.1.2 背景句续接「Foreground `sleep` of 25 seconds or more is blocked; to wait on a condition, run an until-loop with `run_in_background`.」）：这是 ZCode 4.1.2 的运行时策略（`validateBashForegroundSleep`，`xLn=25`）；装机 DSH 运行时 0.2.2-rc.5 的 pwsh 执行器没有前台 sleep 规则（`dsh-tool-pwsh` / `dsh-pwsh-local` 实读，逐调用新进程，只有 timeout 缺省与上限）。整句保留在镜像里（门禁按片段对照 4.1.2），发射只保留通知句（`BASH_BACKGROUND_LINE_DSH`，经 aliases.ts 的 BASH_LOCALIZED_LINES 换入）；通知句在 DSH 成立：后台 pwsh 任务跨回合运行，结算经 dsh-tool-jobs 的完成投递送达（忙时注入下一步，闲时按缺省 wakeup 开新回合）。
- **上游增长、未镜像（不构成我方缺失）**：Bash 描述新增的 adb 句与 gh `@name` 句（本通道不控 adb，gh 句是上游提示增长）、Read 的 device/process 拒读分支（`DEVICE_FILE`，本通道的 Read 别名按扩展名前置拒绝，不做设备文件分支）、工具增删公告的新段（恢复/失效来源标注与 MCP 拒绝原因表）、思考签名拒绝的新分类串（在响应/重试面，不在请求组装面）、`readReplyLanguage` 回复语言钩子、会话特征 `site_deploy` / `workflow_auto_attempt`（本通道无触发条件）。各记一行于 `../FACTS.md` §1。

## 7. 不跟基线的地方：输出风格的取舍（M3 历史定案，2026-11-01 录入）

主 Agent 的人设（设计行 `glm-hourness/design` 的 `persona` 设置，`docs/ORCHESTRATION.md` §3.1）在系统提示词里是一节 `hourness:output-style`（`src/shared/output-style.ts`），GLM 路由上由 `src/glm-prompt/assembly.ts` 的 `rewriteDialectSections` 摆放（`docs/DESIGN.md` §5.2）。ZCode 对输出风格的做法与它有三处不同，取舍是项目图 `m3-main-persona` 一步定的（M3 附录 §2.7）；这一节的 3.17.1 事实读自 pristine 3.17.1 副本，取舍与版本无关，换钉不重估。

ZCode 的事实（pristine 3.17.1 副本；4.1.2 未复核输出风格处理，本节不据此下 4.1.2 的结论）：

- 系统提示词的组装里没有 Output Style 一节。风格激活时只换身份节的开头句：`fBa` 激活时用 `pBa`，否则用 `dBa`（§3）。`docs/reference/zcode-capabilities.md` 记的「Environment、Output Style、Context management」是 3.16.x 的次序。
- 风格正文由 `n8o` 生成：`# Output Style: ${name}`、一个换行、风格文字去掉首尾空白，中间没有空行。它作为上下文条目 `output_style_instructions` 只在主回合（`taskType` 为 `main_turn`）下发。
- 另有一条 `output_style` 条目，正文由 `r8o` 生成：`${name} output style is active. Remember to follow the specific guidelines for this style.`

本项目照基线的地方：身份节的开头句在组装带人设一节时用 `pBa`（`IDENTITY_OPENING_WITH_STYLE`，逐字门禁已钉住），否则用 `dBa`；节的标题行与正文写法照 `n8o`，标题后单换行，风格文字去掉首尾空白。

不跟的三处，每处一句理由：

- (1) 风格正文放在系统提示词的一节里（GLM 路由上在 `glm:context-management` 之前；ZCode 在这里没有节，选这里是因为 3.16.3 在这里，且这一节在会话内不变，放在动态内容之前不破坏提示词缓存），不作为主回合的上下文条目 `output_style_instructions`。理由：验收要求主 Agent 会话的系统提示词带人设一节，DSH 的节在每一步都在，不只主回合。
- (2) 不加 `r8o` 的每回合提醒。理由：正文每一步都在系统提示词里，ZCode 的提醒是为只在主回合下发的条目补的，这里加它只多花每回合的 token。
- (3) 正文后面多一句范围说明：`This style applies to your replies to the human only. Text you put into tool calls (graph nodes, briefs for subagents) and anything written to files stays plain.` 理由：只让人设管对人说的话，子 agent 的简报、图节点与写进文件的东西保持朴素（验收第 2 条）。这一句是本项目的文字，不是 ZCode 的。

## 8. 压缩续接的原文路径一句（3.17.1 `Bxt`，4.1.2 `DPt`，同文；2026-11-05 录入，任务 `compact-recall`；换钉复核 2026-12-02）

`DPt(e, t = {})`（pristine 4.1.2 `zcode.cjs` 14515–14519 行；3.17.1 为 `Bxt`，14380–14389 行）组压缩后的续接消息：开头一句「This session is being continued from a previous conversation that ran out of context. The summary below covers the earlier portion of the conversation.」，空一行接摘要 `e`，再按选项依次追加：`t.transcriptPath`、`t.replStateCleared`、`t.suppressFollowup`、`t.preservedMessagesKept`。`transcriptPath` 一支在 14517–14519 行，追加的是两个换行加下面这一句，`${t.transcriptPath}` 换成路径：

```
If you need specific details from before compaction (like exact code snippets, error messages, or content you generated), read the full transcript at: ${t.transcriptPath}
```

镜像文件 `src/glm-prompt/zcode-compact-text.ts` 的 `transcriptNote(路径)` 返回这两个换行加这一句，逐字门禁按片段检查它；`tests/compact-row.spec.ts` 从副本里按 `return t.transcriptPath&&(n+=` 那一段抽出模板正文，断言两者逐字节相同。

两处与基线不同：

- 位置：本项目把这一句接在 GLM 压缩摘要（「Summary:」之后的正文）末尾，落在 DSH 检查点外框 `<compacted-summary>` 里面、`</compacted-summary>` 之前；ZCode 接在它自己的续接消息里，那条消息的开头句与另外三个选项本项目不用（检查点外框归 `compaction-basic`，`../DESIGN.md` §5.6）。
- 生产路径：4.1.2 包里 `DPt` 只有一个调用处，14878 行 `DPt(St,{preservedMessagesKept:b.length>0,suppressFollowup:!0})`，不传 `transcriptPath`（3.17.1 的 `Bxt` 同形，14730 行）。所以这句文本是原文，但在正式流量里不出现；ZCode 给 hooks 写的 `transcript.jsonl` 只作导出文件形状的参照，本项目的导出格式是自己的（`../DESIGN.md` §2.4「会话原文」）。
