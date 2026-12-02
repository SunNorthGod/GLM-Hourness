# 车道进度:zc-zcode-412(基线换钉 ZCode 3.17.1 → 4.1.2)

分支 `zc/zcode-412`,工作树 `.worktrees/zc-zcode-412`。基点 main `2d2aae41`;
两次 rebase:第一次到当时的 main `7ff5ec38`(唯一冲突 `docs/HANDOFF.md`
项目概况行,取 main 的 rc.5 运行时措辞 + 本车道 4.1.2 基线措辞),第二次到
main `4d7bc85b`(任务批次 13、m7-10 校准、glm54、probe-runner 合入后的 tip;
唯一冲突 `docs/FACTS.md` §1 表尾,见下),每次解冲突后重跑全部门禁。

## 第二次 rebase(到 main 4d7bc85b)的记录

- 冲突只有 `docs/FACTS.md` §1 表尾:glm54 车道按公共源取证加了两行 4.1.2
  (官方 id 表 GLM-5.4 表首、子代理默认降档),本车道的换钉提交也加了同主题
  行——本车道行是超集(同引 `findings-2026-12-02.md`,多出规则细节与来源链),
  解法取本车道整块,glm54 两行的事实全数包含,不产生重复行。
- 事故与修复:解决 FACTS 冲突时漏删了块尾的 `>>>>>>>` 标记行就 `git add`
  继续,rebase 完成后发现(grep 全树只剩这一处标记)。修法:删标记行后
  `git reset --soft HEAD~3` 按原提交边界重做三笔(docs/design-context/
  health.spec),`git diff 旧tip 新tip` 只剩标记行删除,树内容无其他变化。
- glm54 交集复核:`src/glm-llm/models.ts` 的「`zcode-3171-follow` 既定做法」
  引用的是项目图历史节点名(通道自带规则、不依赖宿主目录),与 DESIGN §4.6
  的同一表述一致,不改;`tests/glm-zcode.spec.ts` 的 UA 钉两处用
  `ZCODE_APP_VERSION` 常量、两处 4.1.2 字面量是本车道所改,无冲突;
  glm54 的 5.4 请求体用例与本车道改动无行交集,rebase 自动合并。
- 交接说明的「503 items」是主检出(main)侧门禁的条目数;本车道门禁按
  自己的条目集实印,文档以实印为准(见下「门禁与探针」)。

## 编排方补充指令(两条,均按指令执行)

1. **公共源车道补充(发车后收到)**:4.0.0 起系统提示组装新增三段(Finishing
   work、Memory notes、Total tokens)且 Skills 改为指纹增量公告。要求对 pristine
   4.1.2 副本逐项取证,判「跟 / 不跟」:稳定字面量且在 DSH 成立的跟(镜像 + 条目
   集,门禁条目数随之上浮并如实报);动态、宿主依赖或在 DSH 不成立的不跟并记
   `docs/reference/zcode-verbatim.md`。判不了的标「未定」,不许猜。
   执行结果见下「新增四段的判定」。
2. **文档车道补充(发车后收到)**:`.agents/tasks/design-context.md` 的
   「## ZCode baseline (d-zcode-3171, human 2026-10-30)」整节重写为 4.1.2 基线,
   决策 id `d-zcode-412`,保留 2026-10-30 的来源注记,不动其他节(另一车道在加
   用户图节,rebase 时保两边——实际时序:该节在 rebase 前已合入 main,本车道的
   基线节改写在 rebase 之后落,无冲突);glm54 车道在 `models.ts`/`zcode-wire.ts`/
   `credits.ts`/`tests/glm-zcode.spec.ts` 加 glm-5.4——本车道对
   `tests/glm-zcode.spec.ts` 只动了 UA 与版本钉的断言,文件层面无交集,
   rebase 时 main 上尚未见该车道合入;逐字条目数以本车道门禁实跑读数为准
   (520 / 0 / 314,以门禁实印为准;先前记录 519 是诊断期的旧读数误记,已更正),
   不沿用审计的 502。

## 提交清单(第二次 rebase 后的现行哈希)

| 提交 | 内容 |
| --- | --- |
| `50b81d6b` | 逐字门禁对照源换 `reference/zcode-4.1.2`(MD5 核对 `bb2138d2d0b5806a5a96fe6a4b4dd47b`,15,913,634 B),五句漂移镜像跟新;Read 二进制句、BASH_WORKDIR_LINE、BASH_BACKGROUND_LINE 整句换 4.1.2 文,ToolSearch 两处例句 TodoWrite→TaskStop;背景句的前台 sleep 子句不发射(镜像保留,发射用 DSH 真前缀 `BASH_BACKGROUND_LINE_DSH`,经 aliases.ts 的本地化映射);workdir 句照旧走本地化改写;tests/aliases、toolsearch、compact-row、check-verbatim 随改 |
| `57cefec0` | 4.1.2 新增段跟进(仅 coding-plan 档):Finishing work 逐字(`FINISHING_WORK`,loadItems 新条目);Memory notes 逐字行进镜像(`ZCODE_MEMORY_NOTES_LINES`),目录条件句经 localize 账本改写为 memory tools 事实,随 glm:memory 同一 face 门控;Total tokens 与 skills 增量公告不跟(理由在 zcode-verbatim.md §6);dialect-wiring、glm-prompt spec 随改 |
| `3aa67eb5` | `ZCODE_APP_VERSION` → `'4.1.2'`(单独一笔,真网验证归编排方,不过回退这笔);fail-closed 行健康消息同步;glm-zcode/glm-transport/glm-signing/glm-project-token 的 UA 与版本钉随改 |
| `819b558d` | 文档与文案整条重写:`docs/reference/zcode-verbatim.md` 全份(4.1.2 权威源与来源链、钉定定案、§6「不跟 4.1.2 的地方」、输出风格取舍改为「不跟基线的地方」历史节、压缩续接改 `DPt` 14515–14519/调用处 14878);AGENTS.md 基线条款;DESIGN §1/§4.2/§4.8/§5.9;FACTS 权威源行整行重写 + 4.1.2 事实行(装机归属与补丁、漂移审计、请求面零漂移、目录 revision 47 与 id 表 23 项、子代理默认降档、会话特征与上游增长不跟清单、新增段跟进/不跟、rc.5 shell/read/skill 行为、内置包清单首个基线;glm54 侧同主题两行被本车道超集行取代);HANDOFF 概况与行状态;DEVELOPMENT 换基线条款;CHARTER §3.1;README;THIRD-PARTY-NOTICES 根与两包拷贝;两包 LICENSE/package.json/README;四份 locale 描述;hourness patch 的 transcript 行注释;design-persona.spec 断言改新节标题并把新增两节补进摆放钉表;src/design/persona.ts 出处指针 |
| `d2a4c79e` | design-context.md 的 ZCode baseline 节改写为 d-zcode-412(单独落,避开用户图节) |
| `1ee55cf4` | health.spec 的失败消息钉随版本常量(版本常量笔漏网,全量 npm test 抓到后补) |
| `d0bd538d` | 吸收 main 后的表述同步:门禁实印 520/0/314(先前 519 为误记,新旧树同印),DESIGN §5.9 换 520 且镜像文件清单补 `zcode-memory-text.ts`;`OFFICIAL_GLM_MODEL_IDS` 注记改为门禁读 4.1.2 副本(23 项) |

## 五句漂移的判定(证据:pristine 4.1.2 副本实读 + 装机 DSH 0.2.2-rc.5 运行时抽取实读)

| 项 | 判定 | 依据 |
| --- | --- | --- |
| ToolSearch select 例句(`select:TaskStop,…`) | 跟 | 查询形式的示例;3.17.1 的同一句本就点名非 DSH 的 MCP 工具(`mcp__byob__browser_navigate`),先例如此;查无此名时检索响亮失败(NO_MATCHING_DEFERRED_TOOLS) |
| ToolSearch example 块(`Example (TaskStop is deferred…)`) | 跟(带注记) | 任务书预判「跟」;已核 DSH rc.5 无 TaskStop(subagent-control 是 list_agents/wait_agent/send_message/interrupt_agent)——示例句的「TaskStop is deferred」在 DSH 字面为假,但它是调用约定的格式演示,模型误调会得到响亮的 deferredToolNotAvailable 拒绝;门禁要求 4.1.2 文本,保留 TodoWrite 旧例反而偏离 4.x 训练分布。注记已写进镜像头注与 zcode-verbatim.md |
| Read 二进制句 | 跟 | 新文(`Use a skill … or a shell command or script that can read the format.`)在本通道成立:Read 别名对拒绝扩展集前置抛出这句话(shell 可读二进制格式;skill 子句是条件式,不断言技能存在) |
| Bash 工作目录句 | 镜像跟,发射保持本地化改写 | 4.1.2 文(`cd` 仅主会话携带)对 ZCode 成立;DSH pwsh 逐调用新进程(`dsh-tool-pwsh`/`dsh-pwsh-local` 实读,`-NoProfile`),句子在 DSH 不成立,沿用 3.17.1 以来的 BASH_LOCALIZED_LINES 改写(改写值复核仍真:cwd 不跨调用、无用户 profile) |
| Bash 背景句 | 镜像跟整句,发射只保留通知句 | 前半(跨回合运行、退出 re-invoke、会收到通知)在 DSH 成立:dsh-tool-jobs 完成投递(忙时注入下一步,闲时缺省 wakeup 开新回合);前台 sleep 子句是 ZCode 4.1.2 运行时策略(`validateBashForegroundSleep`,xLn=25),rc.5 pwsh 执行器无 sleep 规则——不发射,理由记 zcode-verbatim.md §6 |

## 新增四段的判定(编排方补充 1)

| 项 | 4.1.2 事实(pristine 副本实读) | 判定 |
| --- | --- | --- |
| Finishing work(`pcc`,段名 "Finishing Work") | 稳定字面量,标题行+单行正文;非 workflow actor 且非自定义系统提示时组装,位次在 Context management 之后 | **跟**:纯行为文本,无宿主事实断言,逐字镜像(`FINISHING_WORK`),coding-plan 档 order 2450 |
| Memory notes(`fcc`,段名 "Memory Notes") | 稳定字面量数组(14 行);非 workflow actor 无条件组装,第二条把保存规则条件在 ZCode 的记忆目录上 | **跟(一句账本改写)**:14 行进镜像(`ZCODE_MEMORY_NOTES_LINES`,门禁逐行查 4.1.2);「directory for saving memories」在 DSH 不成立(记忆走 memory 工具,`dsh-skill` 侧实读),该句经 localize 改写为工具事实;整节随 glm:memory 的 face 门控(4.1.2 原生条件内嵌在句子里,本通道以门控承载同一语义);位次 order 2460 |
| Total tokens(`VYo`/`CPt`) | 稳定常量 `<total_tokens>15000000 tokens left</total_tokens>`;组装条件 `config.totalTokensReminder === true`(ZCode 用户配置) | **不跟**:(a) 条件是 ZCode 宿主配置面,DSH 无此项,通道发它得自造开关;(b) 15,000,000 断言对本通道为假(GLM 目录窗口 1,000,000,通道缺省声明 512,000)。理由记 zcode-verbatim.md §6 |
| Skills 增量公告(`Coi` 指纹收集器,整表 Skills meta_user 段删除) | 运行时附件收集器;session-guidance 的技能 bullet 经比对 3.17.1 `xBo` 与 4.1.2 `UYo` 逐字相同 | **不跟**:ZCode 运行时收集器机制,非提示词文本;DSH 技能经自己的 skill loader/catalog 列出(`dsh-skill`/`dsh-tool-skill` 实读),通道技能面是 localize ⑤ 的本地化注记;bullet 文本无变化,无文本可跟。理由记 zcode-verbatim.md §6 |

上游增长未镜像(ADB 句、gh `@name` 句、Read DEVICE_FILE 分支、增删公告新段、
思考签名拒绝新分类串、`readReplyLanguage`、`site_deploy`/`workflow_auto_attempt`)
各记一行于 FACTS §1,理由汇于 zcode-verbatim.md §6 末条。

## 门禁与探针

- `npm run build` EXIT=0;`npm run preflight` EXIT=0;`npm test` 结果见下
  (全链)。换基到 main `4d7bc85b` 后的全量跑:第一次挂在
  `tests/execute-modules.spec.ts` 的 drive 用例(断言 466 行 `false == true`),
  第二次挂在 `tests/execute-peak.spec.ts` 的 idle-rounds 用例(期望
  `hourness-idle-rounds` 实得 undefined),第三次挂在 `tests/rules-script.spec.ts`
  的进程树超时用例——三处全是真实计时/子进程的 execute/rules rig 用例,三个
  不同位置,与本车道改动无文件交集(本车道只动 glm-prompt/glm-llm 镜像与
  版本常量);三个 spec 单跑全绿(execute-modules 27/27、execute-peak 6/6)。
  归因:机器负载——编排方确认当时九条车道并发跑全链与探针(88–99% CPU),
  各车道的真实计时断言互相打红;与既有 lessons 的 env-checks sleeper 红
  (期望 5.x 秒实跑 6.0 秒)同类。四个 spec 单跑/复跑全绿,未改任何测试。
  按编排方指示:正在跑的那一轮之后不再起新的全量、红了也不重跑——该轮
  (第五次全量)直接全绿:build EXIT=0、preflight EXIT=0、npm test EXIT=0、
  全程 0 个 not ok;随后立即起探针。
  日志 SHA-256(temp 拷贝与主检出 `.llm/logs/` 同内容):build
  `44d476ea…`、preflight `fdf1f004…`、test `13af51b1…`(全表
  `%TEMP%\glm-hourness-logs-1202\z412-sha256.txt`)。
  旧基(7ff5ec38)时期的一次全量绿与 env-checks flake 记录仍在 git 历史的
  早期进度里;期间另一漏网钉(health.spec 失败消息)由全量抓出并补提交。
- check-verbatim 读数:**520 verbatim / 0 known deviations / 314 lines checked**
  (对照 reference 4.1.2;换钉前基线 502/0/301;增量 = 背景句在插值点切成两片、
  sleep 阈值常量 25、DSH 发射前缀、FINISHING_WORK、memory notes 14 行)。
  更正:先前两处 519 的记录是误记——换基前后两棵树的门禁输入逐字节相同,
  用 5a40c0f5 的 scripts+src 快照带同一份副本实跑同样印 520/0/314,
  以最终树实跑读数为准;819b558d 提交正文里的 519 是当时记下的旧读数,
  提交消息不改,文档以 520 为准。
- 棘轮不变:eslint 57 suppressed / knip 18 / jscpd 1(7 重复行)。
- 探针:全量一次(结果行见下,跑前 unset GIT_CONFIG_COUNT/GIT_CONFIG_KEY_0/
  GIT_CONFIG_VALUE_0;探针锁被其他车道在跑的 runner 占有时排队等待,未手动动锁)。
  第一次探针(pid 63668,probe-lock-2)在 03:51 随车道的 5 小时用量帽一起被杀,
  没有产出判定行,日志无 EXIT 行;锁由 runner 自行接管,未手动动锁。
  最终探针在门禁全绿后立即起跑(10:43:49 排队等锁,约 11:15 结束,
  EXIT=0):**probe: 640/640 passed**(下限 635,现集 640 项);verdict
  落 run 目录,passing run 随判定删除 run 目录(verdict 行记于
  `.llm/logs/z412-probe.log` 末尾)。探针日志拷贝 SHA-256 `264bd809…`。
- 日志:主检出 `.llm/logs/z412-{build,preflight,test,probe}.log`,拷贝与
  SHA-256 在 `%TEMP%\glm-hourness-logs-1202\`(build `32a53129…`、preflight
  `2516f840…`、test `3ee24b19…`;probe 拷贝随跑随补)。

## 没做与如实

- GLM-5.4 进目录/计价/官方 id 表:不在本车道(编排方指 glm54 车道);本车道对
  glm-zcode.spec 只动 UA 与版本断言。
- 真网验证(`ZCODE_APP_VERSION` 进签名材料与 OAuth 参数):编排方合入后跑;
  不过了只回退 `2dc781b4`。
- 增量公告收集器、Total tokens、思考签名拒绝新分类串、`readReplyLanguage`:
  不跟,理由如上,未写代码。
- design-context.md 只动基线节;用户图节(另一车道)原样保留。
- 工作树 `node_modules` 联接与 `.agents/tasks/m5/lessons-seed.json` 按纪律处理
  (seed 文件在 main 上已转跟踪,worktree 由 git 提供,拷贝步骤已无必要)。
