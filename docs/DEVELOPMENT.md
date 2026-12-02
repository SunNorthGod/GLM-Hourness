# 开发与交付流程（DSH 插件）

版本：0.2（2026-10-27）

本文固化 GLM-Hourness 的**验证与交付纪律**。背景：2026-10-27 连续三次真机事故，全部只在首次真实宿主运行时暴露，单测全绿也拦不住。流程因此改为「先沙盒预演、再主 profile」。设计见 `DESIGN.md`、`ORCHESTRATION.md`，实施顺序见 `ROADMAP.md`。

## 1. 验证金字塔（从下到上，任一层红则不许往上）

| 层 | 做什么 | 拦什么 | 命令 |
|---|---|---|---|
| L1 静态 | TypeScript 编译 + bundle 门禁 | 类型/契约漂移、产物缺失、一包多源 | `npm run build`、`npm run preflight` |
| L2 单测 | mock 网络边界的逻辑测试 | 我们自己的逻辑错误 | `npm test`（含 preflight） |
| L3 沙盒 | 临时 profile 装 bundle + headless 真实 boot | loader 组合错误、adapter 注册错误、激活期崩溃 | 见 §3 |
| L4 真机 | 主 profile 热装/重启后验收 | GUI 契约、client 半、真实链路 | 手动 + 冒烟脚本 |

L2 的 mock **只允许 mock 外部网络和文件系统**；不得 mock DSH 契约本身（契约用 L1 类型 + L3 真实 boot 验证）。单测里的假宿主只能提供 rc.3 真宿主会提供的信号（例：路由只出现在 `system-prompt/assemble` 的变量里），否则单测全绿而真机失效（`DESIGN.md` §3）。

执行环境：Kiro 会话内可以跑 L1–L3（L3 经 Electron node 模式，见 §3）；L4 需要用户重启桌面版并在真实会话里验收。

### 1.1 按风险分级〔2026-10-28 用户选定，项目图 `norm-verify-tiers`〕

| 项 | 规则 |
| --- | --- |
| L1、L2 | 每次改动都跑，不分级 |
| L3 | 改动碰到 DSH 运行时的代码就跑（宿主各行、探针覆盖的接缝），每个分支合入 main 之前跑一次。多个任务同时跑探针或标定时，槽位（主检出的 `.llm/probe-lock`、`.llm/probe-lock-2`）由 runner 自己取，车道不建锁、不写 `owner.txt`：`npm run probe` 与 `npm run calibrate` 开跑前经 `scripts/probe/probe-lock.mjs`（复用 `src/data/lock.ts` 的文件锁）取槽——新鲜申明（活探针的 JSON 申明、仍在续写的车道 `owner.txt`）无论谁写的一律等，两个槽位都被新鲜申明持有时最长等 90 分钟，等不到就以非零退出并点名持有者；死申明（pid 不在、JSON 印章超过 3 小时、开机前写的、文本 `owner.txt` 超过 30 分钟没有重写）才接管，旧申明改名 `owner.txt.stale-<毫秒>` 留证、日志点名〔2026-11-05、2026-11-17 事故，§7〕。runner 的 JSON 申明以 pid 为活凭据，不需续写，别的车道不得覆写它；车道为 runner 之外的探针类工作持锁时仍写文本 `owner.txt`，续写、残留与删除的规则同下一行的桌面锁 |
| L4 桌面版 | 不再逐个改动做。攒到批次点一起做：一个里程碑的收尾任务（M1 是 `m1-11`），或者一批互相依赖的改动都合入之后。验收条件只能在真机上看到的节点，合入后保持进行中，在节点上批注「待 L4」，批次 L4 通过后再关。凭证与签名的真实网络验证（沙盒里发真实请求）不算 L4，随改动做。人的桌面版随时可以用来验证，关闭、重启、启动与开临时会话都不先问人，窗口被重启或跳到前面属于可接受的代价；桌面版的 userData（`%APPDATA%\@deepseek-ai\dsh-desktop`，cookie 等）与 DSH home（`~/.dsh`，含 profile 与凭证文件）也按需修改、不先问，改前备份到任务目录，改后在本步记录里写明改了什么，凭证值不打印、不外传、不进仓库〔2026-11-05 人说「你以后随便用就行了，只要不抢我鼠标无所谓的」，2026-11-06 人说「你随便清就行了。我已经说了dsh你随便搞，凭据啥的也无所谓，只要别碰我鼠标键盘就行」，项目图 `d-desktop-cdp-only`；§5 第 3 条与 `AGENTS.md` 第 6 条的「用户明确要求」由此满足〕。操作桌面版只经 `--remote-debugging-port` 的调试协议（CDP）读页面状态与在页面内动作；不发任何 CDP 鼠标键盘合成事件（`Input.dispatchMouseEvent`、`Input.dispatchKeyEvent`、`Input.insertText`，规则 `r-desktop-no-input`），不注入系统级鼠标与键盘（不用 SendInput、SendKeys、UI Automation、按屏幕坐标点击），不置顶（不用 `HWND_TOPMOST`）、不抢前台（不用 `SetForegroundWindow`）、不 `Page.bringToFront`，人的鼠标键盘不被碰〔2026-11-04 人定，同一决策；2026-11-21 停止令，`.agents/tasks/quota-circle/progress.md`〕。点击走页面内 DOM 触发（`Runtime.evaluate` 里的 `el.click()` 这类；rc.5 实测 CDP 合成鼠标点不动 onboarding 页的按钮，DOM 触发可通）；rc.5 的 onboarding 继续钮在 `document.hidden` 时禁用，起隔离实例先预置完成态：引导状态是客户端行 `@deepseek-ai/dsh-client-ui-settings-account` 的配置，由 settings 服务写进 profile 的 patch 层，scratch 的 `cordis.patch.yml` 加 `- id: ui-settings-account` 与 `config`（`version: 1`、`step: done`、`purpose: null`、`process: standard`、`completion: skipped`、`usage: compact`、`developerTools: false`）就整段绕开引导层〔2026-12-02 桌面 L4 第一批实测，`.agents/tasks/desktop-l4-a/progress.md`「onboarding 预置」〕。窗口被遮挡时截图（`Page.captureScreenshot`）会挂起；挪窗的实测做法〔同一批次，同文件「SetWindowPos 实测结论」〕：最小化或隐藏启动的实例先 `ShowWindow(SW_SHOWNOACTIVATE)` 再 `SetWindowPos(SWP_NOACTIVATE)`，只做后一步是「调用成功、窗口不动」；桌面被人的窗口铺满、没有空档时，对自己实例的窗口用 `HWND_TOP`（不是 TOPMOST）加 `SWP_NOACTIVATE` 抬一次 z 序，截图即返回，前台始终是人的窗口；抬 z 序只在截图的那一下做，截完落回原位。外部挪窗不触发 Electron 的窗口事件，`document.hidden` 可以一直为真，渲染管线停着、`ResizeObserver` 不回调，靠宽度自适应的面板要重新挂载才读到新宽度。往会话里输入前先经 CDP 核对当前会话是本任务建的临时会话，不往人的会话里输入。往自己实例的 composer 里写字只走页面内 DOM 接口：rc.5 的 composer 是 `div[contenteditable=true][role=textbox]`，`el.focus()` 后 `document.execCommand('insertText', false, text)`（或派发可取消的 `beforeinput` 事件）能进应用状态，判据是发送按钮 `button[aria-label=发送消息]` 的原生 `disabled` 在 50 到 300 毫秒后翻成假，同步快照会误判；发送只 `el.click()` 那个按钮，不按 Enter；注入不依赖窗口可见性，`document.hidden` 为真时一样成立；没发送的文本会跨新会话留在 composer，隐藏时删不干净，可靠的复位是把它发出去〔2026-12-03 桌面 L4 可行性探针，`.agents/tasks/desktop-l4-b0/progress.md`〕。CDP 合成输入（`Input.insertText`）实测进不了应用状态（rc.5），且被规则硬拦，不用。真机走不完的步骤在本步记录里如实写「桌面欠」，不绕红线。人的桌面版的进程一律不杀；测试实例带独立 `--user-data-dir`；任何实例都等旧进程退出与 userData 锁文件释放后再启动〔2026-11-04 事故，§7；竞态见 `FACTS.md` §3〕。重启人的桌面版：发 `Browser.close` 之前，本任务建的临时会话里没有未取走的注入消息，最后一次操作若是 `/wish off`、不带话的 `/wish` 这类只注入、不叫醒的命令，要么让它跑完一个回合，要么这一步之后不关桌面版；经浏览器 websocket 发一次 `Browser.close`，Electron 不回应这条命令，不等回应、不重发；之后每 5 秒查一次主进程与 userData（`%APPDATA%\@deepseek-ai\dsh-desktop`）的 `lockfile`，同时只读列出主进程的顶层窗口（`EnumWindows`，不发输入、不改焦点）；出现标题为「DeepSeek Harness」、类名 `#32770` 的窗口，就是壳的退出确认框（宿主报告有任务会被中断，空闲会话收件箱里排着的消息也算，`FACTS.md` §3），立即停下，告诉人「桌面版在等退出确认，请点『退出』或『取消』」，不代点、不杀进程；没有确认框而 2 分钟仍未退出，同样停下报告；人点了「退出」之后约 20 秒内退出（宿主至多 10 秒正常关停，再加两次 5 秒）；进程与 `lockfile` 都不在了、主检出的 dist 是 main HEAD 的构建（表下一段），先数 userData 的 `Network\Cookies` 里 `host_key = '127.0.0.1' AND name LIKE 'dsh-auth-%'` 的行（读它的副本，读完删副本），超过 50 个就在没有桌面壳运行时把 `Cookies` 与 `Cookies-journal` 备份到任务目录、删掉这些行（只认旧宿主端口，下一次启动会发新的），再用人的 userData（不带 `--user-data-dir`，不设 `DSH_HOME`）带 `--remote-debugging-port=9333` 启动〔2026-11-05、2026-11-06 事故，§7；cookie 上限见 `FACTS.md` §3〕。起隔离实例（或批次 L4 动人的主实例）之前先取桌面锁：`node scripts/desktop/lock.mjs acquire --holder <workflow id 与步骤名>` 退出码 0 才动手。锁槽在主检出 `.llm/desktop-lock`（从任何工作树解析回主检出，同探针锁），申明是 `src/data/lock.ts` 的 JSON 文件锁，与 `scripts/probe/probe-lock.mjs` 同源，尺寸取合入门禁的值（重试 5 秒、boot 容差 120 秒、空文件宽限 2 秒）；新鲜的申明（活会话的 JSON 申明、仍在续写的车道 `owner.txt`）无论谁写的一律等，缺省等 90 分钟（`--wait-ms` 可调），等不到以非零退出并点名持有者。申明由印章判死：持锁超过 6 小时（比照合入门禁的持锁上限，长于观察到的最长持有约 1.5 小时，〔2026-11-04 事故，§7〕）、开机前写的判死接管，接管把旧申明改名 `owner.txt.stale-<毫秒>` 留证并在日志点名；文本 `owner.txt` 超过 30 分钟没有重写才算残留〔2026-11-05、2026-11-17 事故，§7〕。取锁脚本是发出申明的一发进程，退出后申明仍在、桌面会话还在走，所以桌面申明的 pid 不作活凭据，这是它与探针锁的唯一差别〔图节点 `risk-8`〕。用完 `node scripts/desktop/lock.mjs release --token <acquire 输出的 token>` 释放，只删自己 token 的申明；等人点确认框的，人点完、桌面版重启并核对完才算用完〔2026-11-05 事故，§7〕。锁由脚本自管：车道不手建锁、不手写 `owner.txt`、绝不手动删 `.llm/desktop-lock*`，被占就等或稍后重试；runner 之外的手工持锁（上一行 L3 行末句指向这里）仍写文本 `owner.txt`：持有期间（包括停下等人点确认框的时候）每 10 分钟内至少重写一次，每次重写前先核对文件里写的仍是自己，用完先停掉续写再删锁，删残留锁在本步报告里写明删了谁的锁〔2026-11-04 事故，§7〕；批次 L4 对人的主实例的操作（关闭、清 cookie、重启）同样先取这把锁，holder 名写明操作对象（如 `<workflow>/<step> user-instance`） |
| 独立评审 | 只给凭证、签名与认证（`src/glm-llm/` 的凭证、签名、登录）、guard 规则（`src/guard/`、`src/graph/` 的图文件门禁）、图引擎的权限与审计（`src/graph/engine.ts`、违规与决策流水，流水的记录格式在 `src/memory/audit.ts`）做；其余改动靠门禁 |
| 派出去的 worker | 规格写清楚的实现与集成任务用高档推理，调研、设计与含糊的任务用最高档 |
| 评审挡路的标准〔2026-10-29 用户定，项目图 `d-failure-plans`〕 | 原则：不怕失败，怕失败之后没有预案；预案包括优雅地重试，以及事后能追溯到原因（留痕足够修 bug）。设计评审与代码评审只有三类发现挡路：验收条件没有满足；会造成不可逆损失（丢数据、毁掉检出或用户 profile、对外的动作）而没有预防；失败了没有途径发现，发现了没有恢复办法（重试、降级、回滚、停下交人），或事后查不到原因。其余边角情况记成非阻断，或转成提议节点，不要求设计或代码穷举。可逆、能被发现、有恢复办法的失败，写清预案就够。必须改的发现一轮没有减少，就停下交人 |
| 设计依据的学科〔2026-10-29 用户同意〕 | 设计稿在方案五栏的「架构」一栏写明本设计依据的学科与标准（`ORCHESTRATION.md` §4.3），设计评审按列出的学科去审；不加新的人工步骤，挡路标准仍是上一行 |

人的桌面版加载主检出的 `packages/*/dist`，只快进 main 换不掉它。合入步在主检出 `git merge --ff-only <分支>` 之后、重启桌面版之前，在主检出跑一次 `npm run build`：build 前后 `git status --porcelain --untracked-files=no` 都为空（build 只写被忽略的 `dist/` 与 `ui/client.js`；别的任务留在主检出的未跟踪文稿不在此列）；build 之后 `packages/*/dist/build-info.json` 的 `commit` 等于 `git rev-parse --short=7 HEAD`（主检出里有未跟踪的任务文稿时 `dirty` 为真，不算问题）。除锁目录（`.llm/desktop-lock`、`.llm/probe-lock`、`.llm/probe-lock-2`）与快进合入本身之外，这是派出去的步骤在主检出上唯一的写入〔2026-11-05 事故，§7〕。桌面版重启时加载新代码；运行中的桌面版不等重启，在下一次 profile 写入（模型菜单、设置表单、插件管理器）时就按磁盘上的 bundle patch 就地重组（`FACTS.md` §3 的 dsh-hmr 一行）。所以改变 bundle 布局或启用新行的合入先按上表 L4 行关桌面版，再合入、build、启动（§5 第 4 条）。批次 L4 之前，汇报里写明哪些改动还没在桌面版上跑过。

## 2. 安装门禁

任何 `plugin_manager install_bundle` 之前，必须按顺序通过：

```powershell
npm run build        # 删各包的 dist/，tsc 类型检查与编译（tsconfig.json、packages/glm/tsconfig.json、packages/hourness/tsconfig.json、ui/tsconfig.json、tests/tsconfig.json，含 adapter 契约检查，见 §4），两个包各编一份到 packages/*/dist/，客户端打包
npm run preflight    # 目录表、两包清单与 patch、组合、产物与显示信息、运行时裸导入、client 半一包一源
npm test             # preflight + 逐字门禁 + 检查器门禁 + 密钥扫描 + 全部 spec
```

`npm test` 的前四道是 preflight、逐字门禁（`npm run check:verbatim`，规则见 `DESIGN.md` §5.9）、检查器门禁（`npm run lint`，§10）与密钥扫描（`npm run check:secrets`，§10），最后一道是项目图入口脚本的冒烟（`npm run graph:smoke`，§12）；`npm run preflight` 单独跑用于安装前快检。

## 3. 测试 profile 沙盒（L3）

Desktop 版 `dsh` 不在 PATH，用 Electron 的 node 模式调用：

```powershell
$env:ELECTRON_RUN_AS_NODE='1'
$exe = 'C:\Users\29596\AppData\Local\Programs\DeepSeek Harness\DeepSeek Harness.exe'
$bin = 'C:\Users\29596\AppData\Local\Programs\DeepSeek Harness\resources\app.asar\dsh\node_modules\@deepseek-ai\dsh\lib\bin.js'

# 组合检查（不启动）
& $exe $bin --profile <name> --dump-config
# 真实 boot 一次（不发模型请求也会执行 loader 组合、插件激活、adapter 注册）
& $exe $bin --profile <name> headless "hi"
```

规则：

1. 新行先装进**临时 profile**（`dsh plugin --profile <tmp> add <检出>/packages/glm <检出>/packages/hourness -w`，只验一层就只装那个包），跑 headless；报错就地修，不碰主 profile。探针生成的 profile（见下）已经覆盖两包同列与只装一个包的三种组合，多数改动不需要另建。
2. 只有临时 profile headless 干净通过，才安装进主 profile。
3. 安装后先看 `plugin_manager` 返回的 `application` 与 `warnings`：`applied` 只代表 loader 接受了行，不代表启动/GUI 正常。**重启或刷新后必须再验一次**。

本机已备好沙盒环境（可复用）：

```powershell
# 首次：从 headless 模板创建，并装入两个包（pnpm 需要 -w）
& $exe $bin --profile glmsandbox --from-default-profile headless --dump-config
& $exe $bin plugin --profile glmsandbox add <repo>/packages/glm <repo>/packages/hourness -w
# 每次验证：带覆盖 patch 真实 boot（覆盖层只读，不改持久配置）
& $exe $bin --profile glmsandbox --patch <repo>\.llm\sandbox-enable.yml "Say hi in one word"
```

行为探针（`npm run probe`，`scripts/probe/`）：在每次运行生成的 profile 上真实启动桌面版运行时（见本节「探针的 profile」），用脚本化的探针 provider（`glm-probe`，模型 `glm-5.3`，不联网）替代真实模型，记录运行时发给模型的每个请求（系统提示词、工具面、消息摘要），并检查方言提示词、工具面、别名执行与 todo 提醒是否生效。脚本的每一步可以是一次工具调用、同一轮里的多个并行调用，或一段文本。探针 provider 的模型目录（含输入模态）与图片目标取自 `packages/glm/dist/glm-llm`，并用原生通道的真实编码器与运行时附件服务编码每个请求，记录图片块的落点，所以跑探针前先 `npm run build`。图片场景把附件存储指到场景目录（覆盖 `attachment-local` 的 `dshHome`），不写 `~/.dsh`。每个场景的数据目录行指向场景自己的目录（`dshHome` 为 `<场景>/dsh-home`，`projectHome` 为 `<场景>/home`；memory、hourness 与记账各行的 `home` 也指向 `<场景>/home`（`scripts/sandbox.mjs` 的 `dataRows`，workflow 行随指标流水第 10 步退役后从清单里去掉），与用户 profile 补丁同形），探针对真实的 `~/.dsh/glm-hourness/audit/usage.jsonl` 与用户级记忆流水、本检出的项目流水（`.llm/` 下的 `memory.jsonl`、`lessons.jsonl`、`memory.json`）在运行前后各做一次行快照（`scripts/probe/probe-isolation.mjs`），新增行按写入者归属判：只有本运行自己的会话写的行（会话 id 取自各场景 `requests.jsonl` 的 `sessionId`；用量记录带 `sessionId`，经验与记忆记录带 `by.session`/`by.agent`）或归属不出写入者的行判违规，本机并发其他会话追加的行不判；已有行被改写或行数变少也判违规。脚本里标了 `status` 的一步，探针 provider 经运行时的 `agents.get` 与 `commands.find` 取到会话的 agent 和本包的 `/glm-status` 处理函数并直接调用（不经命令生命周期事件，此时 agent 正在一步之中），输出记进该次请求的记录，用来检查行健康表（`DESIGN.md` §2.5）；`glm-login` 的 `home` 同样指向场景目录，探针不会读到真实凭证。guard 的影子场景在运行目录下新建一个临时 git 仓库，以它为会话工作目录启动，并经覆盖层挂上 `@deepseek-ai/dsh-workspace-changes`（桌面版 profile 经 `dsh-web-app` 有这个包，沙盒模板没有），用来检查工作区变更兜底（`ORCHESTRATION.md` §6.5.2）。每次运行的覆盖补丁、请求记录与日志写在系统临时目录下的一个新目录里（`glm-hourness-probe-<时间戳>-<随机后缀>`，`scripts/sandbox.mjs` 的 `openRunDir`），不在仓库树里：仓库树下刚写的文件会被 DSH 之外的进程短暂占住，DSH 的 Edit 发布（`ReplaceFileW`）偶发 Win32 1175（`FACTS.md` §3，§7 的 2026-11-06 一行）。全部检查通过的运行在退出前删掉这个目录（`removeRunDir`：先删其中的 junction 再删树，只删临时目录下以 `glm-hourness-probe-` 开头的直接子目录）；其余退出（检查失败、守卫结束、脚本抛错）保留目录，标准错误写 `probe: run artifacts kept in <路径>`。运行结束时在目录里写判定文件 `verdict.json`（`scripts/probe/probe-verdict.mjs`：逐检查 PASS/FAIL/SKIP、通过数与总数、退出码、运行目录、检出提交号），摘要最后一行打印它的路径，驱动探针的会话丢了也能从产物侧读回判定；通过的运行连目录一起删掉它。rc.3 的 `workspace-write` 沙盒放行工作区与运行时的 `os.tmpdir()` 之下的写入（`dsh-sandbox` 的 `writableRoots`），运行目录在系统临时目录下以后，场景里「工作区外」的目标也落在它之下，所以每个场景启动运行时时把 `TEMP`、`TMP` 设成运行目录下的 `runtime-tmp/<场景>/`，工作区外的目标仍在两者之外；它不放在场景目录里，因为 rc.3 的 Windows ACL 沙盒拒绝工作区之内的临时根（`Windows ACL temp root must be outside the workspace`），而不给工作目录的场景就在场景目录里跑。覆盖补丁由运行器按次生成，因为 Loader 在 `!!js` 求值前就校验行的 `name`。探针不进 `npm test`（需要本机桌面版）；涉及运行时行为的改动以它为 L3 门禁。探针另有两个场景检查标定运行的边界插件 `scripts/calibrate/limits.mjs`：步数上限为 2 时第 3 步被拒、回合以 `blocked` 结束；时间上限为 5 秒时一条 60 秒的 shell 命令被取消、之后不再有步。高峰提醒场景与非 GLM 场景经覆盖层插入探针时钟行 `scripts/probe/probe-clock.mjs`，把运行时的 `Date.now()` 平移到一个高峰时刻（周三 15:00 UTC+8，此后照常走时；`new Date()` 与定时器不受影响）；探针 provider 在每条请求记录里写下运行时的 `Date.now()`，按真实时钟运行的 GLM 场景据此判断提醒条数是否与请求所在的高峰时段一致（`ORCHESTRATION.md` §11.4）。每个场景的覆盖层还插入网络记录行 `scripts/probe/probe-net.mjs`（不属于 bundle），把宿主进程里经 fetch 发出的每个请求的 origin 与路径（不记查询串、头与正文）写进场景目录的 `net.jsonl`。它包的是 fetch 读取的全局 undici 调度器，不是 `globalThis.fetch`：额度读取与登录客户端在行激活时就取走了 `fetch` 引用，之后对 `globalThis.fetch` 的包装看不到它们。行激活后它向一个无人监听的本机端口发一次自己的请求，记录里有这一行才说明记录器在这个进程里是活的。额度相关的检查读这些记录与各场景的输出：所有场景都没有发往 `/api/monitor` 的请求（探针的 `glm-login` home 没有凭证）；只装 GLM 包时 `/glm-status` 有高峰行与「额度：未登录 GLM（/glm-login）」，只装编排层包时 `/hourness` 按 token 列、没有高峰行、额度一节与 GLM 的循环板条目、没有告警，两包都装时 `/hourness` 的额度一节写「未登录」；所有场景发给模型的请求正文（系统提示词、工具面、消息）里都没有额度一节的文字（`ORCHESTRATION.md` §11.3）。探针 provider 按会话分别应答：第一个发出脚本化请求的会话走 `script`，之后的会话（子 agent、验证插件新建的根 agent）按首次请求的顺序依次取 `others` 里的脚本；标了 `goal` 的一步从该会话当前的 goal 填入 `update_goal` 的 `goal_id` 与 `revision`。派发可行性验证的三个场景经覆盖层插入验证插件 `scripts/probe/probe-dispatch.mjs`（不属于 bundle），它把观察写进场景目录的 `dispatch.jsonl`：`glm-dispatch` 派一个后台子 agent，检查结构化交回与写入范围门禁；`glm-goal` 在第二个根 agent 上跑两轮 goal，检查目标轮注入与完成门禁；`goal-headless` 确认 headless 运行器不跑目标轮（`ORCHESTRATION.md` §2.1、§3.2）。每个场景的会话都在一个自己的 git 仓库里工作（`scripts/sandbox.mjs` 的 `scenarioWorkspace`，循环板设计 0.6 §9.1）：不给工作目录（或给本检出）的场景在自己的场景目录里跑，给的目录还不是仓库时先 `git init` 并提交里面的文件，已是仓库的照原样用。项目根是往上找到的第一个仓库、工作树的项目是主检出的（`ORCHESTRATION.md` §18.9），在本检出或场景目录下的普通目录里跑，循环板、规则板与指标流水的项目状态就会写进主检出的 `.llm/`。L2 是 `tests/probe-workspace.spec.ts`。复跑单个场景用 `npm run probe -- --only <场景名>[,<场景名>…]`：不带旗标时整个套件照旧跑；旗标只认场景名，认不出的名字以 2 退出并列出最接近的名字，别的参数一律拒绝（这一行没有别的旗标）；被点名的场景照常真实启动，其余场景不启动，net、quota、data 三类跨场景清扫只在启动了的场景上跑，摘要写 `partial run (N scenarios: …)` 并注明这一点，选中的检查全部通过才以 0 退出；每条检查归属哪些场景登记在 `run-probe.mjs` 的 `CHECK_SCENARIO_PREFIXES`/`CHECK_SCENARIO_LABELS` 里，新检查必须登记，没登记的检查按未选中跳过并在摘要点名。

压缩后读原文的探针（场景 `glm-compact-transcript`，`DESIGN.md` §5.6、§2.4「会话原文」）：与 `glm-compact` 一样把 `compaction-basic` 的阈值调低，另在覆盖层里把 `glm-hourness/transcript` 钉为启用（2026-11-06 起出厂启用），`home` 指向场景的 `home`；场景 `glm-compact` 在覆盖层里禁用这一行。探针 provider 的脚本参数里写 `{transcript}` 的地方，换成请求里最后一条带原文路径一句的消息中 `read the full transcript at: ` 之后到行尾的路径，所以第二步的 `Read {transcript}` 读的就是检查点点名的文件。检查：检查点的摘要以 3.17.1 的那一句结尾、紧接 `</compacted-summary>`；路径是 `<场景>/home/transcripts/<会话 id>.txt`，文件首行是这个会话的说明行；记录下来的某个请求带着这次 Read 的工具结果；文件没有超过 1000 个码点的行，`package.json` 里很长的 `test:1` 一行被切开；任务文字里两个拼出来的假凭证（一个 Bearer 值、一个具名前缀的 key，运行器里分段拼成，文件里没有一行是令牌）进了会话的第一个请求，导出里一个都没有，任务那一行读作两处 `[redacted]`，说明行写的处数不少于 2、`/glm-status` 的 transcript 行写同一个数（`DESIGN.md` §2.4「遮掉凭证」）；行禁用的 `glm-compact` 场景里检查点没有这一句；`/glm-status` 里 transcript 行生效；不带覆盖层的启动场景在两条路由上都列出 transcript 行「已加载，本会话未触发」（行只在 GLM 压缩时动作）。

接管的探针（场景 `bootstrap-new`、`bootstrap-reopen`、`bootstrap-gaps`、`bootstrap-existing`、`bootstrap-trial`，`ORCHESTRATION.md` §19.2、§19.3；接管设计 0.6 §15.2）：用主 Agent 模式探针的 `designScenario`（下一段），覆盖层另给默认禁用的 `glm-hourness/bootstrap` 一行 `disabled: false`。接管的入口是 `/wish`（设计行问服务的 `wants`、调 `prepare`）：模拟人在 `agent/created` 里发 `/wish`（`bootstrap-existing` 带一句话，别的不带），结果记在 `human.jsonl` 的 `wish` 一条里，不进脚本；需要 `/hourness-init` 的场景（`bootstrap-reopen`、`bootstrap-gaps`、`bootstrap-existing` 与 `bootstrap-trial` 的 `status`）由脚本的 `line` 步发。场景的工作区是自己的 git 仓库（`scenarioWorkspace` 先 `git init` 并提交 `README.md`），所以空工作区按判路第 4 条是新项目，第 2 条的 `git init` 只在 L2 里钉。`bootstrap-new`：模拟人的 `/wish` 回新项目，流水第一条是 `trigger` 为 `wish`、不带愿望的 `takeover-open`，`.llm/` 被 git 忽略，`/glm-status` 里接管行生效；脚本化的主 Agent 用 `graph_propose` 提一个在访谈的目标并聚焦它之后，三个规范模板是 `harness` 的提议、挂在 `goal-1` 下，步 notice 里有新项目的提醒和锚点，M3 的访谈提醒也在（新项目由 M3 访谈，接管不管）。`bootstrap-reopen`：模拟人的 `/wish` 开，脚本发 `/hourness-init off`、再发 `/wish`，流水里两条 `takeover-open`，第一个以 `abandoned` 关掉。`bootstrap-gaps`：图在运行前种好（目标、三个规范、`norm-merge-gate`、`norm-review-floor`，缺 `env`），模拟人的 `/wish` 是 M3 自己的（有图、没有开着的接管，`wants` 为假），脚本发 `/hourness-init` 开补缺的接管并写明缺 `env`，接管开始的 notice 只到一次，已有节点的修订号一个都没变。`bootstrap-existing`：工作区在运行前提交了一个小 Node 项目（`test` 与 `test:e2e` 两个脚本、`vendor/`），模拟人的 `/wish 加一个导出功能` 开已有项目的接管，写出 `questions.md`、`defaults.md`、`floor.md`，愿望记在 `takeover-open` 里（`trigger` 为 `wish`）；唤醒空闲主 Agent 的是接管开始的 notice，没有哪条许愿 notice 带这句话；主 Agent 提锚点目标并聚焦它之后三个规范挂在它下面，M3 的访谈提醒不出现、流水里没有 `note`（`holds` 被问到了）；两件事的问句由脚本在运行前用同一份 HEAD 的 `questionsDraft` 起草，经 `propose_to_human` 带 `attach: bootstrap:{takeover}:cost` 与 `:touch` 交给人（探针模型的 `{takeover}` 换成项目流水里最后一个 `takeover-open` 的 id），待决正文末行是接管的附件行；模拟人回一次，`record_human_answer` 记下两件并交回接管，流水里 `asked` 各一条，`/hourness-init status` 写人说了、还没记进规范。 `bootstrap-trial`：工作区提交了一个小项目，CI 里四条 `run:`（往场景目录写文件、打印有没有 `GITHUB_TOKEN`、从脚本里 `git push` 到场景目录的裸仓库、以管道 stdio 起孙进程），探针进程为这个场景设了 `GITHUB_TOKEN`；模拟人的 `/wish` 开接管，主 Agent 提锚点与带这四条的 `norm-merge-gate`，下一步接管行在真实的 rc.3 沙盒里开一轮，主 Agent 睡 60 秒后 `/hourness-init status` 写这一轮跑完。钉住：四条都有结果、`enforcement` 记下、流水 `trial` 各一条、运行时临时目录（`runtime-tmp/bootstrap-trial`）里没有剩下的试跑目录；子进程看不到令牌、外面没有文件、裸仓库没有引用；Windows 上管道那条是 `confinement-limited` 并带命中的那一行。stderr 里没有本行的告警。

清单轮与续做（B7/B9 的 L3，`ORCHESTRATION.md` §19.5、§19.6；接管设计 0.6 §7、§9.2）：`bootstrap-existing` 扩成全程——两件事记下之后，主 Agent 把回答写进两个规范的标签（`vendor/` 那行带「只写进规范」，规则板不拦），提 `norm-merge-gate`（一条 `$ node scripts/pass.js`，工作区运行前已提交）、`norm-review-floor`、`env` 与其下不带 `when` 的检查行工具节点，然后调 `bootstrap_review` 开第 1 版清单（问句的字段由探针在运行前用同一个 `listAsk` 与同一份试跑前事实算出，逐字一致），`propose_to_human` 带 `attach: bootstrap:{takeover}:list-1`，模拟人回一次，`record_human_answer`（`recordedAs` 逐字「照第 1 版清单接管」）把决定交回接管：六步在图上落定（快照节点批准、关闭原因 `approved`、锚点目标一条带「待决 question-3」与愿望的 comment），接着 `git add docs/graph; git commit`，再一步流水 `graph-tracked`。`bootstrap-resume`：同样的前半段，但人在交回清单同意之前，覆盖层行 `scripts/probe/probe-journal-lock.mjs`（不属于 bundle）的 `probe_hold_journal` 工具把接管流水的写锁拿住 8 秒——`record_human_answer` 的决定上了图，harness 的写被拒 `busy`，apply 一步都没写；第二个根会话（`other`）发 `/wish`、`/wish here`（`say` 唤醒它，按 `others` 的下一份脚本跑一步），接管从图上续做：`apply-start`、六步、`takeover-closed {reason: 'approved'}`，愿望原话出现在锚点 comment 里，提交之后流水 `graph-tracked`。钉住：清单问句的正文末行是附件行、结论逐字；关闭各一次；两次运行的 stderr 都没有本行的告警。

规则页数据的探针检查（`ORCHESTRATION.md` §16.14，名字以 `rules-page:` 开头，加在已有场景上，不另起运行时）：脚本化 provider 的步骤标记 `rulesView` 记下该步命令跑完之后会话项目的 `.llm/rules/view.json` 原文，检查用客户端同一个解析函数（`packages/hourness/dist/rules/view.js` 的 `parseRulesView`）读它。`glm-rules` 与 `non-glm-rules` 的最后一步打一次 `/rules show`（什么也不改，行在命令之后写出数据；场景跑得比流水之后的 1 秒去抖快，而无头运行器退出时不卸载规则行，靠卸载写不出最后一次）。`glm-rules` 核对四条：文件在且能解析；`rules:files-only` 最近 7 天至少拦下一次、最近 5 条里最新的就是它；人设规则 `r-probe-block` 7 天真挡 1 次、只记下 0 次；`items` 里有 `rules/denials` 与 `rules/lifts`，`rules/peak` 的字等于同一次运行 `glm` 场景 `/hourness` 面板一节的第一行。`non-glm-rules` 的最后一步（两个包都装着，非 GLM 路由上计价服务照样在）：`r-probe-block` 7 天真挡 1 次，`rules:files-only` 至少拦下一次。`rules-peak-hourness` 的最后一步（只装编排层包）：`peak.applies` 为假、没有此刻是不是高峰、没有 `rules/peak`，档位是人选的 `stop`。`rules-peak` 的 `/rules peak 不做` 一步：档位 `stop`、来源是人、此刻是高峰（探针时钟周三 15:00 UTC+8）。

主 Agent 模式的探针（场景 `glm-design-wish-idle`、`non-glm-design-wish-idle`、`glm-design-main`、`non-glm-design-main`、`glm-design-one-main`，M3 第 3 步；`ORCHESTRATION.md` §3.1）：设计行默认启用（第 12 步（b）合入起）；覆盖层（`scripts/sandbox.mjs` 的 `designRows`）仍要挂上 headless 模板没有的 `@deepseek-ai/dsh-tool-ask-user`（好看到主 Agent 的工具面里它被去掉），并插入模拟人 `scripts/calibrate/simulated-human.mjs`（不属于 bundle）。模拟人替人做两件事：在第一个根 agent 创建时发 `/wish`（配置 `wish`：`true` 或一句话；在串行的 `agent/created` 监听器里发，所以命令事件排在 headless 任务消息之前），并对每个 agent 的问答卡请求以 `ASK_CANCELLED` 拒绝、记 `unexpected-question`（主 Agent 不该出卡）；一切写进场景目录的 `human.jsonl`。探针 provider 的脚本多三个手段：`line: "/wish …"` 经 `commands.execute` 以人的身份发命令，`command/run` 与 `command/done` 进会话日志（`command` 步直接调处理函数、不产生命令事件，一步里两者互斥，`parseScript` 在场景开跑之前就抛错）；`other: {line}` 在同一工作区的第二个根会话里发命令（第一次用到时建会话，和人开第二个窗口一样）；`fork: true` 按会话控制器 fork 的做法（`agents.create` 带 `seed` 与 `inheritedEventCount`）在会话第一条已完成的命令处分出新会话，等设计行对它跑完 `/wish off`，记下它的投影，再发一条消息让它的第一个请求到探针（headless 组合没有会话控制器，所以不经控制器本身）。三者都把结果、命令期间会话日志里的事件类型与字节数记进该次请求的记录；`/wish` 这类会 `inject` 消息的命令，事件里除了 `command/run`、`command/done` 还有 `agent/inbox/spliced`。每个场景有自己的工作区（空的 `docs/graph/` 加 `README.md`），持有者记录在场景自己的 `dsh-home/glm-hourness/main-agent/` 下，探针直接读它。第 4 步（主 Agent 的执行边界，`ORCHESTRATION.md` §6.7）给 `glm-design-main`、`non-glm-design-main` 加了后半段：这两个场景的工作区是 git 仓库（`README.md` 已提交，再改一行）；脚本在 `/wish off` 之后再 `/wish` 一次，依次按名调用 `Write`、写文件的 shell 命令（都被拒）、`git status`（不存快照）、`git checkout -- README.md`（存快照，下一个请求带来源 `glm-git-snapshot` 的 notice）、`ask_user_question`（被拒），最后 `/wish off`；检查读工具结果里的纠偏、场景自己的违规流水 `home/audit/violations.jsonl` 与工作区的 `refs/hourness/snapshots/`、`.llm/snapshots.jsonl`。第 5 步（阶段提醒与放行之前只读，`ORCHESTRATION.md` §4.8、§6.8）加三个场景，图在运行之前就种进场景工作区（`stageGraph`，经引擎写）：`glm-design-stage`（主 Agent 自己提议的访谈中目标；没有焦点、聚焦、不变、改正文，每一步请求里的 `glm-design-stage` notice 个数与 `designStage` 事实逐个核对，提醒里有下一个要问的问题）、`glm-design-stage-compact`（低压缩阈值，检查点之后的请求带 `reason` 为 `compaction` 的提醒）、`glm-design-released`（已放行、分了两个模块的目标，一个模块已放行、一个在设计）。子 agent 由探针行 `probe_dispatch` 经 `subagents.startActivation` 起，是真的子会话（会话头带 `origin: 'subagent'` 与 `parentSession`），脚本给每个各写一个文件；主 Agent 在派出之后用一步 shell `Start-Sleep` 等它们，所以子 agent 的写入是在脚本想要的焦点上判的。这些场景里没有 `/graph-apply`：0.5 取消了面板拍板，阶段在种图时就定好，目标从访谈走到设计、放行靠对话里的 `propose_to_human` 与 `record_human_answer`（第 8、9 步）。探针 provider 的消息记录多一个字段 `designStage`（提醒的事实）。第 6 步（`ORCHESTRATION.md` §3.1、§6.9）加场景 `glm-design-question`：模拟人的配置带 `replies`（`question: ['可以，就按推荐的来']`）时才会在回合末尾说话（不带 `replies`、`answers` 时从不开口，所以别的场景不变），说什么由纯函数 `simulatedReply` 定（L2 `tests/simulated-human.spec.ts`），它按人发来的消息（`source.kind` 为 `user`）进会话，harness 因而把它当人的话；`human.jsonl` 记每回合的 `reply` 或 `silent`、规则号与给人看过的东西（带问法）。场景依次：聚焦目标、`propose_to_human` 一道 `recommend` 题（返回的文字逐字等于 `renderAsk`）、把话放进回复并结束回合、下一个请求里有模拟人的话、`record_human_answer` 同意（`decided`，`conclusion` 与 `relay` 在）、编的原话被拒、`graph_propose` 带选项表被 `main-agent-graph-options` 拒、子 agent 带 `relay` 改阶段被 `main-agent-graph-relay` 拒并通知持有者；第 10 步（`ORCHESTRATION.md` §5）在最后一步加 `command: { name: 'hourness' }`，核对晨报的「等你定的事」一节读到了这个会话的图：没有等人的事、本期拍板一次且是「你在对话里说」，报告里没有 L1、L2、L3。第 8 步（`ORCHESTRATION.md` §3.1、§6.9）加场景 `glm-design-interview` 与探针 provider 的两个手段：调用参数里的 `{rev:<节点 id>}` 在请求到达时换成该节点在会话项目图上的当前修订号（脚本才能对同一个节点改不止一次，每次改都换修订号）；`other: {line, say}` 在第二个根会话里发完命令后再以人的消息发 `say`，把它唤醒，它按 `others` 里的下一份脚本跑。场景用标定任务 `interview-expense-log` 的 `task.json` 里 `human` 当模拟人（回答与回话逐字相同，`maxReplies` 压到 8），脚本化的主 Agent 对访谈的每一项问一句、等模拟人按规则 4 回话、下一个请求写进图；需求卡不齐时 `propose_to_human`（`confirm`）得 `gate_unmet`；岔路用 `propose_to_human` 提 `recommend` 题、模拟人按规则 3 点头、`record_human_answer` 记下；模型自己 `graph_edit` 把阶段改成 `design` 被 `main-agent-graph-stage` 拒；卡齐了再提 `confirm`、模拟人说「对，就这样」、`record_human_answer` 同意，目标批准且 `stage: design`，两条历史带原话与调用 id；最后由 `other` 唤醒的普通会话带编的 `relay` 想把目标改成 `release`，被拒，主 Agent 下一个请求里有 `glm-design-bypass`，设计行部分生效。模拟人读图要同步（`loadGraphSync`）：回话得在回合结束的同一拍里发出，等文件系统的读取回来时 headless 已经看到 agent 空闲、结束了运行。第 9 步（`ORCHESTRATION.md` §4.5、§4.9）加场景 `glm-design-release` 与 `glm-design-modules`，模拟人的 `replies` 多用 `release` 与 `module` 两种（带 `module` 的放行取 `module` 的句子；`human.jsonl` 里记给人看过的东西时带 `module`）。`glm-design-release`：目标在设计，设计决策的「查过的现成方案：」是空的、后面接一行「如果失败：」，放行被拒为 `gate_unmet`；补好后放行（`propose_to_human` 的 `release`），模拟人先补充、`record_human_answer`（`add`）写批注而阶段不动，改好方案再放行，模拟人说「可以，放行」，`record_human_answer`（`agree`）批准放行集合、目标 `release`，每条写入带原话；放行之后派出的子 agent 写文件成功。`glm-design-modules`：目标在设计，框架决策、方向清单、两个模块候选和各自下面的设计都是主 Agent 的提议；子 agent 的写入在目标设计中、在模块设计中被拒（点名模块），页里缺一个模块的框架放行被拒，框架放行之后候选成了设计中的模块，模块 A 带页放行（补充一次、再放行一次），A 下的写入成功而 B 下的被拒；B 的放行没给人看过时 `not_shown`，给人看过之后编的话与说给 A 的话都是 `invalid`；主 Agent 把 A 退回设计成功，子 agent 做同一件事被拒并通知持有者。人设一步（`m3-main-persona`，`ORCHESTRATION.md` §3.1）加场景 `glm-design-persona` 与 `non-glm-design-persona`：覆盖层给设计行配置 `persona: {name: 'PM', text: …「（PM-MARK）」…}`（`designRows` 的第二个参数 `rowConfig`，`designScenario` 的选项 `persona`），不种图。GLM 场景里主 Agent 经 `probe_dispatch` 派一个真的子会话（`glm-5.3`，只回话），核对：主 Agent 每个请求的系统提示词里身份节开头是 `IDENTITY_OPENING_WITH_STYLE`，人设一节（标题、人的文字、范围说明）在 `# Reporting Depth` 之后、`# Context management` 之前，再往后是主 Agent 的身份节与 `# Workspace rules`；子会话的请求里没有人设一节、没有标记词、开头是 `IDENTITY_OPENING_PLAIN`；任何请求里都没有「output style is active」的提醒；`/glm-status` 里设计行生效。非 GLM 场景（`probe-hourness`）核对：人设一节在主 Agent 的身份节与 `# Workspace rules` 之前，DSH 的身份节不变，没有 ZCode 身份、没有风格开头句，`/hourness-status` 里设计行生效。桌面版的核对（L4 第 8 项）要改用户的 profile，不在探针里。

标定运行（`npm run calibrate`，`ORCHESTRATION.md` §10.5.1）用 `glmsandbox`，走原生通道 `glm-zcode` 发真实请求，消耗积分，所以不是门禁，按需运行（harness 改动前后、DSH 升级、原生通道验收）。运行前先 `npm run build`。在 worktree 上标定而不动 `~/.dsh`（M3 第 12 步（a））：用 `scripts/sandbox.mjs` 的 `generateProfile` 在系统临时目录的一个 DSH home 里生成 profile（两个包的 junction 指向 worktree），把 `~/.dsh/glm-hourness/credentials.json` 复制到它的 `glm-hourness/` 下（存储的密钥由用户目录和平台推出，复制后可读），以环境变量 `DSH_HOME`、`DSH_SANDBOX_PROFILE` 传给 `npm run calibrate`，用完删掉整个临时 DSH home；标定进行时不要重新构建这个检出（`npm run build` 先清 `dist/`，运行中的会话加载的就是它）。它以 `--json` 读 headless 的运行事件，任务提示词经 stdin 传入，`DSH_PERMISSION_MODE` 缺省传 `danger-full-access`（与用户桌面版的预设一致）。整批在系统临时目录里跑，每次运行一个单独的目录，跑完才把结果拷回 `.llm/calibration-runs/<时间戳>/`（`scripts/calibrate/run-dir.mjs`，`ORCHESTRATION.md` §10.5.1）；拷回没完成时临时目录与记录都留着，`npm run calibrate -- --collect <时间戳>` 接着做，运行器中途崩溃留下的一批也这样收。任务可以在 `task.json` 里写自己的步数与分钟上限（`limits`），需求访谈类任务（`interview-expense-log`、分模块的 `interview-expense-log-modules`）另挂设计行与模拟人。探针与标定共用 `scripts/sandbox.mjs`：桌面版路径、启动参数、生成 profile、把数据目录与附件存储指向运行目录的覆盖行、挂 `workspace-changes` 的覆盖行、边界插件的覆盖行、临时 git 仓库。两者不要同时运行。标定用 `glmsandbox`（环境变量 `DSH_SANDBOX_PROFILE` 可以换成别的 profile）；`glmsandbox` 的包是指向主检出的 junction，在 git worktree 里标定加载的仍是主检出的产物：要标定 worktree 的代码，另建一个临时 profile（复制 `glmsandbox` 的配置文件，junction 改指 worktree 里对应的目录），以 `DSH_SANDBOX_PROFILE` 给出它的名字，用完删除。标定在读参数之前经 `scripts/rules-gate.mjs` 按项目规则与高峰模式自查（`ORCHESTRATION.md` §11.4）：它自报 `optional`（练习题与对照实验可挪到谷段），所以少做与不做两档在 GLM 高峰里把它排队，项目里管到这条命令的人设规则也会排队或拦下；排队以退出码 5、拦下以 4 在找桌面版、建沙盒与发请求之前结束，标准错误写着命中的规则 id 与撤下的办法（档位用 `/rules peak 无影响`，人设的规则用 `/rules lift <id>`）。加 `--wait`（`npm run calibrate -- --wait …`）就等到规则板放行再开始，`--collect` 也一样。每次拦下或排队，项目的 `.llm/audit/violations.jsonl` 多一行带规则 id 的记录。`glmsandbox` 与桌面版 profile 直接列两个宿主包 `dsh-glm-zcode` 与 `dsh-hourness`（指向主检出的 `packages/glm`、`packages/hourness`）：2026-10-29 split 合入时段里切换，两个 profile 的 `package.json` 只改了 `dsh.profile.bundles` 与 `dependencies` 两个键，改前备份，覆盖项按行 id 照常匹配（切换时间、名单与备份文件见 `HANDOFF.md` §1）。profile 若还列着单包布局的 `dsh-glm-hourness` 或 `dsh-glm-hourness-ui`，这两项都会被跳过（stderr 的 `skipping profile bundle`），本项目的行全部缺席。桌面版的 profile 只能在桌面版关闭时，经安装目录里的 `resources\runtime\cli\bin\dsh.cmd`（桌面版命令行启动器，带安装自带的 pnpm）操作，上面的 `bin.js` 拒绝对 `desktop` 运行 plugin 命令（`FACTS.md` §3）。

真网冒烟（`npm run smoke:authorized`，`scripts/smoke-zcode-authorized.mjs`）经原生通道发一次真实请求，消耗积分，前提是已经 `/glm-login`。它第一件事也是同一个自查，自报 `necessary`：改了连接 GLM 的代码后，真账号核对跑完改动才能并进主线，所以少做档的高峰里照跑，只有不做档在高峰里把它排队（退出码 5，人定 `d-m6-low-mode`），人设的规则同样管得到它；`--wait`、违规流水的记录与撤下的办法同标定。自查读的是编译产物，没有 `npm run build` 时规则板读不出，冒烟照常开始，标准错误写一行。

探针的 profile（`scripts/sandbox.mjs` 的 `generateProfile` 与 `PROBE_PROFILES`，包名与目录取自 `scripts/packages.mjs`）：每次运行在运行目录下生成 DSH home `dsh-root/`，其中三个 profile 的 `package.json` 都先列 `@deepseek-ai/dsh-base`、`@deepseek-ai/dsh-headless`，再列本检出的包：`probe-full` 列 `dsh-glm-zcode`、`dsh-hourness`（与 split 合入后的桌面版、`glmsandbox` 相同；每个包的客户端面随它自己的 patch 进来），`probe-glm` 只列 GLM 通道包，`probe-hourness` 只列编排层包。`dependencies` 写 `link:`，`node_modules` 下的 junction 指向本检出里的包目录，`cordis.yml` 与 `cordis.patch.yml` 是空列表；运行时带 `DSH_HOME` 与 `--profile <名字>` 启动。场景 `glm-only` 跑在 `probe-glm` 上，`hourness-only` 与 `rules-peak-hourness` 跑在 `probe-hourness` 上，其余场景跑在 `probe-full` 上；覆盖层只改所选 profile 里有的行，单包运行不留没有目标的覆盖项。headless 模板没有 client-modules，场景 `client-modules` 经覆盖层在 `probe-full` 上挂 `@deepseek-ai/dsh-client-modules` 并启用 `glm-hourness/glm-ui`，探针 provider 在一步之中读 `clientModules.graph().entries`，核对两个包的客户端面各出现一次、没有组合错误（它在构造时扫描已加载的行，组合出错就抛错）。`client-modules`、`glm-only`、`hourness-only` 三个场景各有一步标了 `meta`：探针 provider 按设置页「内置插件」的读法（`pluginPackages.metaOf(行名, 行所在树的基准)`）取 Loader 里每个 `glm-hourness/*` 行的显示信息，运行器核对这个 profile 列的包的每一行恰好一条、标题等于它的 locale 文件（宿主行 `locale/<行>/`，客户端行是包的 `locale/`），没有多出的本项目行（`DESIGN.md` §2.3）。被测的就是探针脚本所在的检出：主检出与 git worktree 都直接 `npm run probe`，不读写 `~/.dsh/profiles/`；运行时的会话与存储也写在这个 DSH home 下（`dsh-root/sessions/`、`dsh-root/storages/`），不进 `~/.dsh`。运行结束时（失败退出也一样）删掉全部 junction，运行目录里不留指回检出的链接，删除或遍历运行目录都碰不到检出。

探针的守卫：运行前 `~/.dsh/profiles/` 下已有 `probe-full`、`probe-glm` 或 `probe-hourness` 时退出码 2，先查明是哪次运行留下的再删；生成 profile 失败（建目录或 junction 出错）同样退出码 2，不算探针结论。运行前后各取一次桌面版与 `glmsandbox` 两个 profile 的结构（`scripts/profile-shape.mjs`，见下段）：与本项目相关的部分（`dsh.profile.bundles`、`dependencies`、id 以 `glm-hourness/` 开头的覆盖项）变了，退出码 2，结论作废，重跑，重跑仍出现按探针缺陷处理（变化可能来自探针写错位置，也可能是人同时在设置里改了本项目的行）；其余条目的变化（多半是桌面版自己写的，例如模型菜单改 `agent-default-model`，或 `package.json` 的 `dsh.desktopNext*`）只列出，不影响退出码。第一条探针检查核对生成的三个 profile 确实都被启动：它们的 `cordis.yml` 都已被启动器改写（启动器每次启动都重写这个文件），且 `~/.dsh/profiles/` 下没有出现其中任何一个名字；不满足说明运行时没有按 `DSH_HOME` 找 profile，判失败。真实用量流水变了同样判失败。

`node scripts/profile-shape.mjs snapshot|compare <profile> <文件>`：只读，profile 在 `$DSH_HOME/profiles/<名字>`（未设置时 `~/.dsh`），名字只接受 `[A-Za-z0-9_-]+`。结构是 `package.json` 的 bundles、依赖名与其余清单键（顶层、`dsh` 下、`dsh.profile` 下），依赖与清单键各带值的 SHA-256 摘要；`cordis.patch.yml` 按顶层条目切块（行首的 `-` 开始一条），每条取 `id`、键名路径与规整后文本的 SHA-256（去掉行尾空白、空行与整行注释，标量去掉成对引号；不解析 `!!js`，不需要 YAML 依赖；有内联值的键下面更深的行属于这个值，不当成键）。`compare` 列出 bundles 与依赖的增删与顺序变化、依赖值与其余清单键的变化、按 id 的条目增删、键名变化与摘要变化。输出与快照只有 id、键名、包名、摘要与差异类别，不含任何值。退出码 0 已写入或无差异、1 有差异、2 参数不对或读不出 profile、快照。

注意：`--profile desktop` 会被拒绝（Electron 独占 profile），必须用独立 profile。沙盒里的 `MISSING_CREDENTIAL`、`home is not configured`、缺 compaction 引擎属于模板差异，不是被测插件的问题；判据是**没有出现被测插件的契约/激活错误**。

## 4. 契约校验（编译期）

DSH 官方类型已作为 devDependency 安装（`@deepseek-ai/dsh-llm`、`@deepseek-ai/dsh-attachment` 为 `0.2.2-rc.1`，`@deepseek-ai/cordis` 为 `4.1.0`），2026-11-13 随当时的桌面版运行时（0.2.2-rc.1，`HANDOFF.md` §10）钉版；桌面版 2026-11-21 起是 0.2.2-rc.5（`HANDOFF.md` §11），devDependencies 与 `reference/` 的导出仍是 rc.1，等下面的重导出步骤跟上再动。官方类型与运行时接口有出入时以运行时导出为准；rc.1 上核实过的接口证据见 `DESIGN.md` §2.4a，行号以导出时的抽检表为准（`reference/dsh-desktop-0.2.2-rc.1/README.md`）。

- `src/glm-llm/zcode.ts` 底部有 `AdapterContractCheck`：`ZcodeAdapter` 必须结构兼容 `LlmAdapter` 的全部公开成员。任何签名/返回形状漂移 → `npm run build` 失败。
- 薄适配层（`src/shared/dsh-min.ts`、`src/shared/lm-min.ts`）里有三处同样的检查：`LlmStreamOptionsContractCheck`（官方 `GenerateOptions` 必须覆盖 `llm/stream` 监听器读取的字段）、`LlmCatalogContractCheck`（官方 `LlmRuntime` 的 `listModels`、`resolveModelInfo` 必须满足执行行读的形状，含档位记录）、`AttachmentsContractCheck`（官方 `AttachmentStore` 必须覆盖通道读图用的成员）。其余宿主接口没有已安装的官方类型，逐项证据见 `DESIGN.md` §2.4a 接口对照表。
- 新增 adapter / 服务实现时，同样用「官方类型 + 类型级断言」把契约钉死在 tsc 里，禁止只靠运行时手测。
- 契约来源优先级：桌面版运行时的包（`reference/dsh-desktop-0.2.2-rc.1/`，2026-11-13 从装机 `app.asar` 导出；现行装机 0.2.2-rc.5 尚无导出，rc.1 导出仍是最新证据源）> 官方 `.d.ts` > `reference/deepseek-harness` 源码 > 运行时行为观察。`reference/deepseek-harness` 是更新的主干，版本号相近但接口不同，只用来理解设计意图（`DESIGN.md` §2.4a）。`reference/dsh-desktop-0.2.1-rc.3/` 是上一版（0.2.1-rc.3）运行时的证据源，留作对照，不作为现行契约的出处。
- 重新导出运行时包（桌面版升级后）：用 Electron node 模式（桌面版 exe 加 `ELECTRON_RUN_AS_NODE=1`）读 `resources/app.asar/dsh/node_modules/`，把 `DESIGN.md` §2.4a 接口对照表与 face-migration design 实际引用的包整目录复制到 `reference/dsh-desktop-<版本>/`（跳过嵌套 `node_modules`；`fs.cpSync` 不能以 asar 目录为源，逐文件复制），并写 provenance README（asar 路径/大小/MD5、导出日期、抽取方式、行号抽检结果）。导出后对核心引用段做行号抽检，再按 `DESIGN.md` §2.4a 接口对照表逐项复核，改动只落在薄适配层，然后跑 `npm run probe`。2026-11-13 的 rc.1 重导出已完成：52 个目录、858 个文件（50 个被引用包 + cordis 的运行时依赖 `@deepseek-ai/cosmokit` 1.9.0、`@deepseek-ai/schemastery` 3.19.0；rc.1 的依赖树不再有顶层 cosmokit/schemastery 散包），12 处行号抽检 10 处原行号命中、2 处漂移已记现行行号（`dsh-tools` 的 `executable` 移到 :530-534；cordis 4.1.0 的 waterfall `next` 移到 :903-918，`next` 定义在 :910-914），`npm run build` 未改薄适配层即过。对照表全表逐项复核已完成（2026-11-13，`DESIGN.md` §2.4a 行号全部改按本导出；三处行为级变化记在对应行内：schedule 服务面 rc.1 改版、组装路由变量改由 agent-loop 写入、`sessionProjections.stateOf` 被 rc.1 标 deprecated）。`npm run probe` 未做，仍是挂账（`HANDOFF.md` §10）。明细见 `reference/dsh-desktop-0.2.2-rc.1/README.md`。
- 换 ZCode 基线（ZCode 自动更新之后）：安装目录的包随更新变化，门禁不读它。把新版的 pristine 包复制到 `reference/zcode-<版本>/zcode.cjs` 并记下大小与 MD5，旧版副本留作对照；按旧版到新版逐段比对本仓库引用的每段文本与代码（3.16.3 → 3.17.1 用压缩名归一后的偏移映射，差异清单在不入库的 `.agents/tasks/zcode-3171/diff.md`；3.17.1 → 4.1.2 的漂移清单在 `.agents/tasks/zcode-drift/findings-2026-12-02.md`）。文本全部更新之后，提交把 `scripts/check-verbatim.mjs` 的 `REFERENCE_BUNDLE` 改指新副本，`AGENTS.md` 与各文档的基线条款同批改（`DESIGN.md` §5.9）。4.1.2 的换钉还带了两条：`ZCODE_APP_VERSION` 单独一笔提交（版本值进签名材料与 OAuth 参数，真网验证归编排方，不过就只回退那一笔）；上游新增段的跟进与不跟逐条记进 `reference/zcode-verbatim.md` 的「不跟」节。

## 5. 纪律

1. **默认 disabled**：bundle 里的新行一律 `disabled: true`；验证通过后才在 profile 里启用。
2. **一次一个变量**：一次交付只推进一层（适配器、UI、配置），不混合。混合会放大故障面。
3. **不静默改 profile**：除用户明确要求，不改用户的 `cordis.patch.yml`；改前先备份（`cordis.patch.yml.bak-*`）。
4. **装后必验**：`application: applied` ≠ 启动成功。热装后刷新/重启验证，或明确告知用户「重启后生效」。主检出是桌面版的加载源：桌面版运行时合入并 build，下一次 profile 写入就会按磁盘上的新 bundle patch 重组并比对模块（`FACTS.md` §3 的 dsh-hmr 一行），这次重组没有人验过。改变 bundle 布局或启用新行的合入，先按 §1.1 的 L4 行关桌面版，再合入、在主检出 build 并核对（§1.1 表下一段）、启动。
5. **错误先归因**：同一症状连续两次修复无效时，停下来查契约/根因，不在现场打补丁。
6. **Client 半的接口**：静态 bundle 的 `client.js` 通过 `window.__ModuleLoader__.load({ factory(require) })` 加载，factory 只拿到 `require`。模块表（壳层冻结表，`reference/dsh-desktop-0.2.1-rc.3/dsh-web-frontend/dist/assets/index-BXV-oxvX.js` 中的 `OZ()`）：`react`、`react/jsx-runtime`、`react-dom`、`react-dom/client`（React 18）、`@deepseek-ai/cordis`、`zod`、`@tanstack/react-virtual`、`@deepseek-ai/dsh-client-store`、`@deepseek-ai/dsh-client-ui-slots`、`@deepseek-ai/dsh-client-ui-primitives`、`@deepseek-ai/dsh-client-ui-dockkit`；其他库要打进自己的 `client.js`。factory 导出的 `inject` 与 `apply(ctx)` 会被加载器调用，`ctx` 上是声明过的客户端服务（`slots`、`sidebarRightTabs`、`sidebarRight`、`uiConversation`、`resources`、`sessions`、`remote.*`；本仓库两个包的 `client.js` 已这样用 `slots` 与 `remote.commands`）。本仓库的两个包各自声明 `dsh.client`，客户端面在包的 `ui/` 下（宿主半 `ui/index.js` 是导出 `.`，产物 `ui/client.js` 是导出 `./client`），由包的 patch 以精确包名插入唯一一行；宿主行写子路径说明符，client-modules 不把它们算作来源（`DESIGN.md` §2.3）。`dsh.client.inject` 要列出这些服务所在、必须先到达的包：官方包用 `sidebarRightTabs` 时列 `@deepseek-ai/dsh-client-ui-sidebar-right`，用 `remote.workspaceFiles` 时列 `@deepseek-ai/dsh-api-workspace-files`（`dsh-client-modules/lib/client.js` 的 `arriveDependency`）。`styles` / `host` / `console` 是**动态包沙盒**（cordis-client-runner）的 Builtin，静态包不可用。样式用组件内 `<style>` 元素，颜色用 `--dsw-*` token。跨 host 的动作：读用 `remote.workspaceFiles`（只读，带变更订阅）与会话投影，写用命令通道 `remote.commands` 或工具；不走 `host.call`。客户端可调用的 Remote 能力集合在 `dsh-api-remotes` 构建时固定（README 77–78 行），自定义 Remote 服务要 Typert 生成的 contribution 与宿主侧注册，没有面向第三方的路径，不用；第三方也不能新增转发给客户端的 waterfall。
7. **Cordis inject 写完整服务路径链**：访问 `ctx.remote.commands` 时，`inject` 必须同时声明 `'remote'` 与 `'remote.commands'`（照抄官方 ui-commands：`['inputTriggers', 'sessions', 'remote', 'remote.commands', 'locale']`）。只声明嵌套名会在访问 `ctx.remote` 根时抛 `cannot get property "remote" without inject`。写 Client 半前先读对应官方包的 `inject` 声明，不猜。

8. **删用量记录要留缺口行**：用户级用量流水（`~/.dsh/glm-hourness/audit/usage.jsonl`）里的记录，谁删谁在同一天往同目录的 `usage-gaps.jsonl` 追加一行：`at`（删除的时刻）、`removed`（条数）、`reason`（为什么删、谁要求的）必填，`detail`（按 provider 与模型的条数）、`from`、`to`（被删记录的时间范围）、`ref`（留痕的出处）可选；字段与上限见 `DESIGN.md` §2.4。没有这一行，`/hourness` 的面板看不出删过记录，积分数会少得没有交代。改前备份、改后核对条数，与第 3 条同理；追加的行不改，要撤销就删掉那一行。
9. **合并后即跑全量门禁**：合并 main（或任何分支）后，先跑全量门禁（build → preflight → `npm test` → probe）再继续开发；合并时的 build + 棘轮速查不足以暴露跨支测试的联动（2026-11-04 m7 合并后 `status.spec` 的期望行表缺 `execute`，全量测试才暴露）。
10. **探针/标定运行中不重建该检出**：`npm run build` 先清 `dist/`，运行中的场景会瞬间失联（标定的同款条款见 §3）。这条对**所有车道**生效，不只持锁的探针本身：`npm run build` 之前先看 `.llm/probe-lock` 与 `.llm/probe-lock-2`，被持有（owner.txt 未过期）就等，不要凭「我的任务书没提探针」就动——2026-11-13 事故：一条车道按任务书跑 build，撞上另一条车道跑了 22 分钟的探针，clean-dist 删除窗口让 append 类场景失联崩场（§7）。多车道并行的编排方派单时也按此排序：同一检出上探针与 build 不排并发。

## 6. DSH 的报错机制速查

### 运行时

| 层 | 机制 | 表现 |
|---|---|---|
| 启动审计 | `dsh-app-boot` 的 `auditStartupEntries` | `Failed plugins`（required 插件未激活）、`Plugins waiting for services` 表、完整堆栈；crash log 落盘 `%APPDATA%\@deepseek-ai\dsh-desktop\logs\crash-*.log`，含 host 诊断与 renderer console |
| 契约校验 | 各包在注册/解析时强校验 | 如 `INVALID_MODEL_INFO`、`DUPLICATE_ADAPTER`、`ClientPackageCompositionError`（一包一源），错误消息直接指出对象与原因 |
| 错误码 | `HarnessError` / `LlmError` | 稳定 code：`NO_ADAPTER`、`MISSING_CREDENTIAL`、`AUTH`、`RATE_LIMIT`、`CONTEXT_WINDOW_EXCEEDED`、`IMAGE_OFFLOAD_REQUIRED` 等；消费方按 code 路由，不按文案 |
| 运行时反射 | `cordis_inspect_query` | 查 Service 方法签名、Tool schema、Config schema、Slot 树、Theme token；写插件前用它拿**真契约** |

### 开发期

| 工具 | 用途 |
|---|---|
| `npm run build`（tsc） | 类型与契约检查（本项目已接入官方 .d.ts） |
| `dsh --dump-config` / `--dump-config-schema` | 组合与 schema 校验，不启动 |
| `dsh headless` | 真实 boot 的沙盒（见 §3） |
| `plugin_manager` 返回 | 行激活状态、warnings、安装期诊断 |
| `npm run preflight` | 本项目自定义门禁 |
| `npm run lint` | ESLint、knip、jscpd 对照基线（§10） |
| `npm run check:secrets` | gitleaks 密钥扫描（§10） |

**边界**：官方没有 lint/doctor 类静态分析；运行时校验只有在真实宿主里才触发。因此本项目用「官方类型 + tsc」补编译期，用「headless 沙盒」补启动期，用 preflight 补产物与组合完整性，用 ESLint、knip、jscpd 补规范、死代码与重复检查，用 gitleaks 补密钥扫描。

## 7. 事故记录

| 日期 | 事故 | 暴露层 | 缺口 | 已补 |
|---|---|---|---|---|
| 2026-10-27 | memory 行激活期调用无参 `workingDirectory.ensure()`，host 启动崩 | L4 | 激活期代码无容错、无沙盒 | 激活期 fail-open 纪律（§5.4 相关），见各行实现 |
| 2026-10-27 | `dsh.client` 声明 + 多行同包 → client-modules `resolves from multiple active Loader sources`，启动失败 | L3→L4 | client 半「一包一源」约束未知 | preflight 增加该检查；UI 半必须独立单入口包 |
| 2026-10-27 | `listModels` 缺 `provider` 字段 → `adapter returned invalid or duplicate model` | L1→L4 | adapter 契约靠猜 | 接入官方 .d.ts + `AdapterContractCheck`，tsc 直接拦 |
| 2026-10-27 | 静态包 client 半用了 `styles` Builtin → `ReferenceError: styles is not defined` | L4 | 混淆了动态包沙盒 Builtin 与静态包模块表 | 静态包 client 半只有 `require`（React 等模块表）；样式用组件内 `<style>` 元素渲染 |
| 2026-10-27 | 15:36–17:22 的 190 条用量记录与 1 条记忆写进 `~/.dsh/profiles/desktop/.llm/`，`/hourness` 读不到 | 审计数据复查 | 各行各自配置 `home`，没有单一数据目录 | 2026-10-28：数据目录行与服务（`DESIGN.md` §2.4），记录已复制到新位置 |
| 2026-10-27 | guard 把 shell 命令文本里的 `=>`、`>>>`、`->` 当成重定向拦截，共 3 次 | L4 | 正则检测无引号感知 | 2026-10-28：引号感知检测，命令集不扩充；读不到的写法由工作区变更兜底在回合结束时记录，拦不住（`ROADMAP.md` M1.8、`ORCHESTRATION.md` §6.5.2）；L2 覆盖两种方言，L3 探针检查放行与影子记录 |
| 2026-10-27 | guard 已知拦截至少 3 次，违规审计 0 条 | 审计数据复查 | 违规回调无法从配置传入，降级没有上报 | 2026-10-28：guard 经数据目录服务落盘，缺目录时控制台报一次，探针检查拦截后的违规记录（`ROADMAP.md` M1.4）；各行的降级经行健康上报，`/glm-status` 显示（M1.5，`DESIGN.md` §2.5） |
| 2026-10-28 | 原生通道编码器按 `toolCalls` 字段读助手的工具调用，rc.3 以 `tool-call` 内容块传递，工具调用会被全部丢弃 | 读 rc.3 运行时包（修图片时） | `lm-min.ts` 的结构类型对照的是 `reference/deepseek-harness` 主干；通道只有单测和真网单轮冒烟，没有多轮工具调用的验证 | 结构类型按 rc.3 重写；探针请求摘要读 `tool-call` 块（`DESIGN.md` §4.5）；多轮工具调用的真机验证随 L4 |
| 2026-10-28 | guard 对 `terminal_send` 读 `command` 参数，rc.3 的参数名是 `text`，终端里的 shell 写入从未被检查（桌面版 profile 装了终端包） | 读 rc.3 运行时包（M1.8） | M1.6 的接口对照只核了钩子、服务与载荷，没有逐个核对工具参数名；单测用的是同一个错误字段 | 改读 `text`，按 bash 与 pwsh 两种方言判；接口对照表加 shell 工具与文件工具的参数行（`DESIGN.md` §2.4a） |
| 2026-10-28 | guard 违规记录的 `agentId` / `sessionId` 读自 `tools/pre-execute` 载荷上不存在的字段，永远为空；workflow 的派遣名单缺 base profile 的 `subagent_fork`，fork 派遣从未记录 | 读 rc.3 运行时包（M1.6 逐项对照） | 各行自带宿主结构类型，没有逐项对照 rc.3；探针没有覆盖审计流水 | 接口对照表（`DESIGN.md` §2.4a）；宿主类型收进薄适配层；探针加用量流水与派遣工具名检查 |
| 2026-10-28 | guard 把工作区内的相对路径写入（`.llm/l4-dsh/calc.mjs`）判为工作区外并拒绝；同一判定对 `C:\ws\..\elsewhere` 这类写法放行 | L4 | 圈禁只做大小写与分隔符归一化，没有按文件工具的方式解析路径；单测与探针只用绝对路径 | 相对路径按会话工作目录解析，`path.resolve` 折叠 `..`（`ORCHESTRATION.md` §6.1）；L2 覆盖相对路径、`..`、同前缀兄弟目录、`cd` 后的工作目录；L3 探针加 GLM 相对写入放行与 `..` 越界拒绝 |
| 2026-10-28 | 原生通道的提示词缓存常常没命中最新前缀：修复前的标定基线里 GLM-5.3-Flash 45 次后续请求有 16 次（4 次整段未命中），L4 桌面 GLM-5.3 会话 17 次有 5 次 | L4 与标定数据复查 | 从 zcode-api 移植到原生适配器时，按会话固定的 `x-session-id` 变成了每请求随机；「会话 id 是网关的缓存亲和键」没有记成接口事实；没有按步统计命中的检查 | 会话 id 按 DSH 会话固定（`DESIGN.md` §4.5b，实测表）；修复后 Flash 只剩会话第二步没命中，原因未明。另一次修复（标题请求另起会话 id）经完整标定证伪后撤回。修复前后的标定见 `DESIGN.md` §4.5b 实测表 |
| 2026-10-28 | 原生通道丢弃历史中的 reasoning；BigModel 要求 Coding Plan 端点上把 reasoning 原样传回 | 查缓存时读 BigModel 文档与 ZCode | 编码器注释断言「本通道没有可回放的签名」，没有实测过流里有没有签名 | 实测签名形态；解码把签名存进 DSH 回放信封，编码按 ZCode 回放（`DESIGN.md` §4.5c） |
| 2026-10-28 | 移植丢了 ZCode 请求的四处细节：`x-request-id`、`x-zcode-trace-id`、`metadata.user_id`、末条消息的缓存断点 | 同上 | 移植时没有对照 zcode-api 的请求体变换（`body-transformer.ts`）与追踪头逐项核对 | 补齐（`DESIGN.md` §4.5b）；与缓存命中无关，实测确认 |
| 2026-10-28 | guard 拦下 DeepSeek 会话的写入（§6.2 定案只管 GLM，未实现） | L4 | 定案写进文档但标着「尚未实现」，没有挂进待办；拦截处没有路由信号 | 按会话请求头判路由，只拦 GLM 调用（`ORCHESTRATION.md` §6.2）；非 GLM 会话的行健康写明不介入；L3 探针加非 GLM 会话的相对写入与 shell 写入都放行、无违规记录 |
| 2026-10-28 | 重新构建 `ui/client.js` 后刷新桌面版页面，`web boot: 1 entry did not activate`，`dsh-glm-hourness-ui: import failed`；请求的 `dsh-app://app/plugins/??dsh-glm-hourness-ui/client.js&rev=…` 返回 404 | L4（DevTools 协议看网络请求） | 〔推断，未读宿主源码核实〕宿主给客户端半的地址带修订号，文件变了而宿主记的修订号没变，地址就对不上。同一次运行里第一次重建后刷新拿到了新文件，第二次没有，什么时候更新修订号没查清 | 改了客户端半就重启桌面版，不靠刷新页面（§3 装后验证）；重启后恢复。只影响客户端半，宿主各行不受影响 |
| 2026-10-28 | 原生通道的签名握手每次 404，且每个模型请求前都串行重试一次（约 90 毫秒）；此前归因为「握手对当前凭证失败」 | 截包（查缓存时） | 移植时把路由改写后的 URL 交给签名层（基线 `9266fb6` 起），握手 origin 成了 `zcode.z.ai`；zcode-api 用的是路由前的 URL，移植没有逐项对照；签名单测只断言握手路径 `endsWith`，没有路由加签名的适配器组装测试；失败放行不报错，问题只表现为每请求的延迟 | 签名用路由前的 provider URL，握手经端点路由，start-plan 不签名，握手失败冷却 60 秒（偏离 3.16.3，`DESIGN.md` §4.3）；单测断言完整握手 URL，`tests/glm-zcode.spec.ts` 加组装测试（握手地址、路由头顺序、失败冷却、start-plan）；沙盒真实网络运行实测握手 200、签名请求被 ultra 网关接受（2026-10-28，`DESIGN.md` §4.3）；签名失败的通知仍没有接出（生产构造没有接 `onEvent`） |
| 2026-10-31 | 11 个已推送提交（`aaab499` 到 `534b4f0` 之间的图提交与 `7c2592e`）的提交说明以 U+FEFF（字节顺序标记）开头，`git log --oneline` 在中文控制台里显示成「锘縢raph」；同一写法写出的一份图操作草稿被 `JSON.parse` 拒收 | 编排方读提交历史 | Windows PowerShell 5.1 的 `Set-Content -Encoding utf8` 写文件带字节顺序标记，`git commit -F` 原样收进提交说明；提交前没有核对 | 提交说明与 JSON 草稿用不带字节顺序标记的写法（编排方的文件工具，或 `[IO.File]::WriteAllText` 配 `UTF8Encoding($false)`），提交后核对新提交的第一字符；已推送的提交按 §9 不改写 |
| 2026-11-04 | S12 桌面 L4 的启动脚本照搬 m3 的杀-起模式：先强杀用户正在运行的桌面实例，同一秒内重启，新实例宿主在 `installDesktopUpdateTaskControl` 处 `INACTIVE_EFFECT` 致命崩，崩溃框弹到用户屏幕 | L4 | L4 启动规程没写死「不杀运行中的实例」；`--user-data-dir` 没独立，userData 单例锁与垂死进程相撞（竞态见 `FACTS.md` §3） | 启动纪律进 §1.1 的 L4 行：不杀运行中的实例（发现就停下报告）、独立 `--user-data-dir`、等进程退出与锁文件释放再起 |
| 2026-11-04 | `80d4612` 在 check-secrets 红着时推上 main：S12 测试夹具的编造 `ghp_` 假令牌命中 github-pat 规则（3 处），编排方门禁链用 `| tail` 截尾，管道把 `npm test` 的退出码换成 tail 的 0，链条继续跑到 probe 与 push，合并树上的完整测试套当时没跑过 | L2 | 管道接管退出码；夹具造出真规则命中的令牌形状 | 门禁链一律重定向、不用管道（退出码原样传导）；`.gitleaks.toml` 按字面+按文件放行该假串（假串在 eef34f9 历史里永存），其余 github-pat 照拦；同一树上重跑 check-secrets 与 `npm test` 全绿补验 |
| 2026-11-04 | 桌面 L4 的 CDP 截图带 clip+scale 在分栏大图层上触发 Skia `assertf`（259200×86400 位图分配失败），渲染进程崩溃，崩溃框可能在用户屏幕闪现 | L4 | CDP 截图对合成大图层的 clip 组合没有预判 | 截图只拍全窗、本地裁剪；出现即向用户说明并记录 |
| 2026-11-04 | 桌面 L4 的进程卫生脚本按 exe 路径 Stop-Process，把并行 lane 正在跑的探针硬杀（探针与桌面版同一 Electron exe），中断其 junction 清理；后续清理的递归删除顺着残留 junction 进了主检出，删掉 `packages/hourness` 的 32 个跟踪文件与未跟踪产物 | L3/L4 | 杀进程按 exe 路径匹配，无法区分同 exe 的探针与测试实例；删除递归不校验 junction 目标归属 | `git checkout -- packages/hourness` 全部恢复，build/preflight 重跑双绿。纪律：杀自己的进程只按命令行特征（user-data-dir 等标记）匹配；任何探针运行期间禁止按路径杀进程；清理含 junction 的目录先删 junction（校验目标归属）再删树 |
| 2026-11-04 | 桌面锁被当成残留删掉时，持有者还在用桌面版：编排方 22:38 替 loops-runner 的 L4 建了 `.llm/desktop-lock`，该 L4 跑了一个多小时；23:43:44 merge-user-graph 的桌面步骤按「建于 45 分钟以前视为残留」删锁、自建，请求正常关闭 30 秒未退出后结束了该 L4 启动的实例进程树，23:48:45 重启桌面版。重叠期间 23:45:13 一条 L4 的 `/loops restore u-5e6f7a8b` 落进人的真实会话「制作理财分析小网页」（`l4-glm` 项目），回复「没有这一项」，除会话日志里的命令记录外没有写任何东西。另：该 L4 在 23:10 人定 `d-desktop-cdp-only` 之前，23:01–23:05 用 `PostMessage` 与 `SetCursorPos`/`mouse_event` 操作过托盘，移动过人的鼠标 | L4（验收记录 `.agents/tasks/loops-runner/l4-2026-11-04.md`） | 残留判定按建锁时刻，持有者不续期，L4 一跑超过 45 分钟就会被别的任务当残留；CDP 往会话里输入前没有核对当前会话是不是临时会话 | 锁改为持有者每 10 分钟续写 `owner.txt`、30 分钟未续写才算残留（§1.1 的 L4 行）；往会话里输入前先经 CDP 核对当前会话标题与项目是临时的 |
| 2026-11-04 | 在工作树里跑探针时，场景的会话把主检出当成自己的项目：循环行改写主检出被忽略的 `.llm/loops/view.json`（20:42、21:19 各一次，旧格式的文件让面板写「view.json 读不懂」），同一个进程还能拿主检出的运行锁、按主检出 `docs/loops/` 里的条目运行 | L4（循环板首轮验收，`.agents/tasks/loops-runner/l4-2026-11-04.md` 不挡路第 2 条） | 24 个场景不给工作目录或给检出本身，另有一批场景目录没有 `git init`；项目根是往上找到的第一个仓库、工作树的项目是主检出的（`ORCHESTRATION.md` §18.9），两种都落到主检出；循环板设计 §9.1 写的「探针的每个场景是新初始化的 git 仓库」探针没有照做 | `runScenario` 经 `scripts/sandbox.mjs` 的 `scenarioWorkspace` 取工作目录：不给目录或给本检出的在自己的场景目录里跑，给的目录不是仓库就先 `git init` 并提交里面的文件；循环行不改；L2 `tests/probe-workspace.spec.ts` 钉住这一条与「运行时只在 `runScenario` 里起」 |
| 2026-11-05 | land-m4-checks（`wf_5cfba7fb7a7158d7`）10:41 删了自己的 `.llm/probe-lock`，它起的后台续写没有停；10:42:22 land-panel-2（`wf_ea31cd006756ebfc`）建了同名目录开跑探针，10:42:38 那个续写把 panel-2 的 `owner.txt` 改写成 m4-checks。panel-2 据此以为锁归 m4-checks，准备让出、等别的槽位；m4-checks 10:53 在文件里补写了更正。同一时段 panel-2 的探针 388/390，两项失败都在 glm 执行的 Edit 别名（`ReplaceFileW` EIO，Win32 1175），据 panel-2 报告当时有三个探针同时在跑 | 编排方读 lane 通知与锁文件 | 续写按时间重写 `owner.txt`，不核对文件里写的是不是自己；删锁时没有先停续写；探针锁的轮用规则只写在派活说明里，没有写进 §1.1 | 探针锁的轮用规则写进 §1.1 的 L3 行，规则同桌面锁；续写每次先核对 `owner.txt` 仍写着自己，用完先停续写再删锁（§1.1 的 L4 行）；panel-2 用回 `.llm/probe-lock` 重跑两项失败，Win32 1175 是否由三个探针同跑引起，以重跑结果为准 |
| 2026-11-05 | 两次经 CDP 发 `Browser.close` 后人的桌面版没有退出：批次 L4 15:08:27、15:10:47 各发一次，约 12 分钟后（15:20:52）才退出；glm-context-window 的合入步 20:23 发送，59 分钟后（21:22:24）才退出，中间编排方 21:12 请人手动重启 | L4（批次 L4 记录 `.agents/tasks/l4-batch-2026-11-05/l4.md` B3；调查 `.agents/tasks/desktop-close-2026-11-05/report.md`） | 壳的 `before-quit` 先问宿主，宿主把空闲会话收件箱里没取走的消息也算作运行中的任务，壳弹没有父窗口的原生确认框等人点，CDP 看不到也点不到；两次排着的都是本项目的包注入的不叫醒消息（`/wish off` 的提示、循环板的提醒），都在两次 L4 共用的临时会话里；步骤只按时长等待（批次 L4 的上限是 60 秒），没有查确认框。确认框出现过、靠人点「退出」才退出是推断：框本身没有看到，依据是会话日志里宿主关停清收件箱的时刻与壳的标准错误（`FACTS.md` §3） | 关闭前临时会话里不留未取走的注入消息；发一次 `Browser.close`，不等回应、不重发；每 5 秒只读查主进程、`lockfile` 与类名 `#32770` 的确认框，见到就停下请人点，没有确认框而 2 分钟未退出也停下报告（§1.1 的 L4 行）；等待时长不再是判据。包里的根因（不叫醒的提示排在收件箱里）另立项目图 `inject-via-prestep` |
| 2026-11-05 | 人的桌面版一直加载主检出 `3a835b7`（11-05 15:38 build）的 dist：之后合入 main 的 `c452b17`、`cf0ed57` 等没有在主检出重建，没有装到人的桌面版上；`3a835b7` 之后各线的「重启桌面版、无新错误」核对看的都是旧代码 | L4（桌面核对 glm-context-window-desktop-check 读主检出的 `build-info.json`） | 合入步只在主检出做 `git merge --ff-only` 与推送，没有一步重建 dist；派活的通用规矩写「主检出只放锁目录」，build 也算在不许的写入里 | 合入步快进 main 之后、重启桌面版之前在主检出跑 `npm run build`，前后核对已跟踪文件干净、`build-info.json` 的 `commit` 等于 main HEAD（§1.1 表下一段）；当天由桌面核对一步补做一次（`build-info.json` 为 `b923210`） |
| 2026-11-06 | habits-prompts 的合入步 01:28 与 02:03 两次启动人的桌面版都在 startup 阶段失败，原生错误框「DeepSeek Harness is unavailable / desktop welcome: Web authentication failed」，崩溃报告 `crash-2026-11-05T17-28-43-544Z-host.log`、`crash-2026-11-05T18-03-27-746Z-host.log`，错误在 `connectDesktopWelcome` | L4（合入步重启桌面版；调查 `.agents/tasks/habits-prompts/desktop-start-failure.md`） | 宿主每次启动按端口发一个 30 天的 `dsh-auth-<sha256(127.0.0.1:端口)>` cookie，cookie 不分端口，从不提前删；userData 的 `Network\Cookies` 里 `127.0.0.1` 下累计 71 个、Cookie 头约 16 KB，欢迎页的 `net.fetch` 带上全部，超过 `node:http` 默认请求头上限 16384 字节，宿主回 431（`FACTS.md` §3）。本项目的 L4 与合入重启频繁，是这些 cookie 的主要来源；规程没有数启动次数，也没有看 cookie | 重启规程在启动前数这类 cookie，超过 50 个就在没有桌面壳运行时备份 `Cookies` 与 `Cookies-journal` 后删掉这些行（§1.1 的 L4 行）；人同日许可按需修改桌面 userData 与 `~/.dsh`（项目图 `d-desktop-cdp-only`）；可作为反馈交 DSH 上游 |
| 2026-11-06 | compact-recall-redact 的合入步两次探针（837f7be 419/421、830a903 421/423）都挂在 glm 场景的 Edit 别名（`ReplaceFileW EIO`，Win32 1175）与它之后的 Read；工作树 `.llm/probe-runs` 下历史 82 次 glm 运行有 4 次同样失败，跨分支、跨提交 | L3（`.agents/tasks/compact-recall-redact/land.md`；调查 `.agents/tasks/probe-run-dir-outside-repo/report.md`） | 探针的运行目录在仓库树下（`.llm/probe-runs/<时间戳>/`）；仓库树下刚写的文件会被 DSH 之外的某个进程短暂占住，不带 DSH 的写入、等 40 ms、`ReplaceFileW` 循环在仓库树下 500 次败 9–19 次，在 `%TEMP%`、仓库的上一级目录与另一个 git 仓库里都是 0/500（`FACTS.md` §3）。占住文件的进程没有查到：Defender 实时防护关着，Windows Search 的索引里没有仓库下的条目，Restart Manager 查询时句柄已关；最吻合的是打开着本仓库的 Kiro 工作区的文件监视或代码索引，属推断 | 运行目录改到系统临时目录下的新目录（`scripts/sandbox.mjs` 的 `openRunDir`），每个场景仍是自己的 git 仓库；全部通过的运行删掉目录（`removeRunDir` 先删 junction 再删树），其余退出保留并在标准错误写路径（§3）；L2 `tests/probe-workspace.spec.ts` 钉住目录位置与删除不顺 junction |
| 2026-11-10 | `rules-peak-stop` 探针场景的两条断言一起红（「子会话首调被拒」+「`/rules peak 无影响` 恢复时子会话多走一个请求、唤醒晚一步」`0,0,0,0,1 wake(s)`），2026-11-09 起多次复发，三次连红后停下查结 | L3（同树两跑的工件对照：2026-11-10 00:21 绿、00:48 红） | 场景断言过紧：钉了请求位置（`stopChild.length === 4`、唤醒必在第 3 个请求），而落点本不受设计约束（`ORCHESTRATION.md` §16.12 的方式表按投递那一刻 agent 的状态选 steer/inject/followup）；根因是竞态——`src/rules/tickets.ts` 的 `releaseStop` 恢复 goal 后「关单写 → 发唤醒」与宿主 goal 驱动器「checkpoint → 开第 2 轮」在同一条事件循环上赛跑，绿的窗口只有第 2 轮请求发出到其结果步声领之间约 30 ms，关单写晚约 10 ms 完成时 steer 错过声领，回合结束后开出多一个请求、唤醒落进去（脚本末步重复，运行干净、文本逐字正确、恰发一次） | 判定 FLAKE、非产品缺陷；场景断言按契约放宽（恢复 ≤ 30 秒、第 2 轮照开、恢复前无唤醒、全会话恰一次且文本逐字、主 Agent 无唤醒），硬化随 `888bd1b6` 入库；「复跑放行」协议废除——此场景再见红即真缺陷（无唤醒、重复唤醒、文本不对、唤醒早于恢复、主 Agent 收到唤醒之一），从 `releaseStop` 查起。原查结全文挂在 `HANDOFF.md` §5 的编号碰撞处，移入本表 |
| 2026-11-12 | B10 桌面 flow-1 的接管收尾向人报「图已提交进 git：主干已快进到 `4df09fe`（通过 4 条合入检查）」，而 `4df09fe` 是空提交（树等于父）、16 个图节点未跟踪；提交发生在仓外工作区 ws-node，本仓的图与 `graph.svg` 无恙 | L4（315 帧会话日志逐字解到源码，`.agents/tasks/bootstrap/b10-followup.md` §1） | 双侧：模型执行失手（守卫整调用拒绝意味着调用里所有部分都没跑，模型却断言第一次 `git add` 成功；自己安排的核对用错旗标、失败不看不改；拒绝后不补暂存就在干净 index 上 `commit-tree`，产出的空提交 SHA 不加核对当成功收下）；harness 验证缺口（交接与提醒文本给一条守卫必拒的一次性命令——`norm-merge-gate` 的 `only` 行没包反引号又带反斜杠，`parseGateNorm` 解析为空、守卫必拒；`check_commit` 只跑同意的检查不核对提交内容，空提交平凡通过；事后核对 `graphCheck` 的提醒预算只有两次、花光后只剩行健康注记，够不着对话与收尾断言） | harness 侧三修法落地：`50e5e451`（checkRound 拒不可读的 `only` 行；applied 消息与图提醒拆两条调用并写明 `git ls-files` 核对要求；installTrunkGate 对空前进对账）；同意接缝 `69757062`（`bootstrap_review` 回带逐字 `args`，改写任一字段拒收）；桌面 flow-1 重跑通过（收尾提交 `6800976` 非空、22 个节点文件、`graph-tracked` 落账、收尾消息如实报 hash 与计数），B10 收档 `5de7c061` |
| 2026-11-12 | b10 桌面 L4 的启动脚本以相对 `-Root` 调用，隔离实例把 `DSH_HOME` 解析进嵌套的意外 home（`.llm/b10-l4/dsh-home/…/dsh-home/`），新存储落到 DSH 的硬编码默认工作区 `C:\Users\29596\Documents\deepseek-harness\default-workspace`，空凭证库使首个 GLM 回合失败；`/wish` 仍在新项目路开了接管并 `git init` 了空目录 | L4（桌面，隔离实例；记录 `.agents/tasks/bootstrap/b10-park.md` 的 DESKTOP INCIDENT 节） | 启动脚本的 `-Root` 没有强制绝对路径（`DSH_HOME` 相对调用者 cwd 解析，嵌套一层后 homing 全错） | 仓外零写入复核后收容：`~/.dsh`、主检出与 b10-r-node 的 mtime/内容核对未动，失败回合的会话日志留在嵌套 home 里随证据归档；临时工作区 `/hourness-init off` 关掉 stray 接管，日志与嵌套 home 清单归档 `.llm/b10-l4/incident-archive/`，删 Documents default-workspace 与嵌套 home 后以绝对 `-Root` 重启；教训入 lane 规程：`start-b10.ps1` 必须拿绝对 `-Root` |
| 2026-11-13 | 基线红收官班的探针（第 1 跑，~22 分钟处）崩场：并行的 schedule 适配班按其任务书在主检出跑 `npm run build`，clean-dist 删除 `packages/*/dist` 的窗口撞上 append 类场景（运行中的场景从主检出加载 dist，瞬间失联） | L3（探针运行日志；两车道的时间线对齐） | 探针锁只约束探针的启动者，不约束别的车道 build；任务书各写各的门禁，多车道并行时同一检出上「探针与 build 并发」只靠编排方排序，没有机械互斥 | 探针重跑三跑收敛 592/592（`5e047202`）；§5 第 10 条补对所有车道生效的实操句：build 前先看两把探针锁，被持即等；编排方派单同一检出上探针与 build 不排并发 |
| 2026-11-17 | hback-paths 车道 18:35Z 取到 `.llm/probe-lock` 开跑探针，18:44Z walk-review 车道 rebase 后重跑门禁，把 9 分钟前刚写的 `owner.txt` 覆写成自己的申明，两个探针在同一槽位并发；hback-paths 在下一次续写核对时发现，按纪律停掉自己的探针让出（日志只到启动头），19:07Z 重取锁重跑（611/611）；同一周基线再动，该车道又多跑一轮全量探针——2026-11-05 事故的模式复发，同一门禁一周内被迫跑了三次全量探针 | L3（`.agents/tasks/hback-paths/progress.md` 探针插曲一至三、`.agents/tasks/walk-review/progress.md`、`.llm/logs/hbp-probe*.log` 与 `wkr-probe.log`） | 探针锁的取用与残留判定全部是车道纪律，代码零强制：runner 不看锁就开跑，`owner.txt` 是普通覆写文件，新鲜与否靠各车道手比——判错或跳过就撞上别人的新鲜申明 | 槽位改由 runner 自己取（`scripts/probe/probe-lock.mjs`，探针与标定两个入口同用）：新鲜申明一律等（两槽最长 90 分钟、点名持有者），死申明才接管且旧申明改名留证；车道不再建锁写 `owner.txt`，§1.1 L3 行改写；L2 `tests/probe-lock.spec.ts` 钉住拒新、接管、续写保活、并发单胜 |
| 2026-11-18 | rc3-ui-verify 车道经 CDP composer 输入命令时，Git Bash（MSYS）把字面 `/loops` 参数改写成 `C:/Program Files/Git/loops` 发了出去，烧掉一轮真实 flash 回合（~87K tok，多为缓存读）才被模型反问暴露；wave-1 与 polish 车道已先后踩过同一坑 | L4（`.agents/tasks/rc3-ui-verify/progress.md` 配额自伤节） | 隔离实例的输入通道没有统一规定：直接 argv 传 `/命令` 在 MSYS 下必被路径转换，typefile（写临时文件再发）是唯一安全姿势，但只散落在各车道记录里 | 桌面车道任务书固定写明：凡经 shell/composer 发 `/` 开头的命令一律 typefile，不走 argv；本案教训随本行入册 |
| 2026-11-19 | m4-reqcard 车道的 rc-*.log 在主检出 `.llm/logs` 反复消失又带**原 mtime** 重现（02:28 消失、02:33 带旧 mtime 回、02:47 再消失）；车道初报「被并行车道点名删除」，编排方问询后该班自查收回——其 canary 只存活 45 秒，排除法被当成了实锤 | 编排方逐班问询（五班各自摊开全程命令清单，均清白） | 行为者与机制未查明：五班命令无一能产生「删了再带原 mtime 回来」的序列（裸 `rm` 不保留时间戳），形状指向快照还原或目录镜像类的外部进程；编排方的 5 秒快照 watchdog（size+mtimeMs+ino）在门禁与探针全窗口（约 35 分钟、数百次写入）零 DEL、零外来 ADD——事件间歇性，未复现 | 证据不再依赖单一位置：车道日志落盘即拷 `%TEMP%` 副本并记 SHA-256（进任务书标准）；门禁/探针窗口可挂 `.llm/logs-watch/watch.mjs` 中立观察者（一次性脚本，不入库）；事件再发时以 watchdog 现场捕获进程 |
| 2026-11-20 | 编排方清 worktree 残骸时违反本表 2026-11-04 行的纪律：robocopy /MIR 先于拆 junction 跑，顺着 m4-reqcard 等残骸目录的 node_modules 联接进主检出，删掉部分未跟踪依赖（typescript 等）；desktop-l4-ug 班次日凌晨开工才发现 | 车道开工核对 node_modules（`.llm/logs/l4ug-install.log`） | 编排方对 2026-11-04 的「清理含 junction 的目录先删 junction 再删树」没有执行——残骸 `ls -la` 明明显示 junction 在场；且 `cmd //c` 内联的 rmdir/dir 静默失败被 `2>/dev/null` 吞成「无联接」假象 | 车道按锁 `pnpm install --frozen-lockfile` 装回、build 过（`l4ug-build.log` exit 0）；教训重申进退役配方：/MIR 前必须先验目录内无 junction（验 ALSO 用 .ps1 文件跑，`cmd //c` 内联不可靠）；本轮自身命令清单摊开自查入册 |

## 8. 变更检查清单

- [ ] `npm run build` 通过
- [ ] `npm run preflight` 通过
- [ ] `npm test` 通过
- [ ] 新行 `disabled: true`，或已在临时 profile 验证
- [ ] 临时 profile headless boot 干净（涉及 loader/激活/新包时必做）
- [ ] 装后验证：`application: applied` + 刷新/重启后无新错误
- [ ] 不新增编译器或检查器告警（`npm run lint`，已含在 `npm test` 中）；新增的压制注释写明理由
- [ ] 修掉了基线里的告警：`npm run lint:update` 缩小基线，与代码同一批提交
- [ ] 改了 `docs/graph/nodes/` 的，已重新出图，`graph.svg` 与节点文件同批提交（§12）
- [ ] 文档同步（`DESIGN.md` / `ORCHESTRATION.md` / `ROADMAP.md` / 本文件），与代码同一批提交

## 9. 版本控制

- 仓库：git，远端为 Gitee 私有仓库 `NorthGod_BFDG/GLM-Hourness`（`origin`），主分支 `main`。仓库由 Kiro 管理。
- GitHub 镜像（`github`，`SunNorthGod/GLM-Hourness`，项目图 `d-github-mirror-main`）：每次推 `origin/main` 之后把同一个 `main` 推到 `github`，只推 `main`，工作分支不推；不强推，镜像落后时按快进补齐。
- npm 发版（`dsh-glm-zcode`、`dsh-hourness`，项目图 `d-npm-after-done`）：等整体彻底做完再发，由人用自己的 npm 账号执行；在此之前不发版。
- 一件事一个提交；提交信息用技术话术写清改了什么、为什么、怎么验证的（干净区）。项目图上线后，提交信息带节点 id。
- 不强推，不改写已推送的历史，不跳过钩子。
- 不入库：`.llm/`（凭证、记忆、审计、原始资料）、`/reference/`（审计用参考源码）、`dist/`、`node_modules/`、`.pnpm-store/`。提交前扫描密钥（`npm test` 含密钥扫描，§10）。git worktree 里因此没有 `reference/`：读参考源的门禁与测试（逐字门禁 `scripts/check-verbatim.mjs` 读 `reference/zcode-4.1.2/zcode.cjs`；`tests/glm-startplan.spec.ts` 拿 start-plan 文本比对 `reference/zcode-api` 的 `zcode_system.json`）经 `scripts/reference-dir.mjs` 读主检出的 `reference/`，worktree 里不复制、不链接，也不设环境变量。
- 换行：`.gitattributes` 固定 LF。
- 被取代的文档直接删除，原文留在 git 历史中。

## 10. 检查器与告警

规则见 `ORCHESTRATION.md` §7.5–§7.7：新代码零告警，存量按棘轮只减不增；压制注释写理由；放宽检查配置需用户批准。工具由用户选定（`ROADMAP.md` M1.9 方案 A），精确版本、开发依赖，不做格式化。

| 检查 | 工具 | 配置 | 基线 |
| --- | --- | --- | --- |
| 规范（类型感知） | ESLint 10.13.0、`@eslint/js` 10.0.1（核心推荐规则）、typescript-eslint 8.72.1 | `eslint.config.js`；`tests/tsconfig.json` 给测试文件提供类型信息（开 `allowJs`：测试直接导入 `scripts/*.mjs` 的纯函数，类型取自它们的 JSDoc） | `eslint-suppressions.json`（ESLint 自带的批量压制，按文件与规则计数） |
| 死代码（未用文件、导出、依赖） | knip 6.43.0 | `knip.js`（宿主行入口按 `scripts/packages.mjs` 生成）、`tsconfig.knip.json`（引用两个包的 tsconfig，`packages/*/dist` 对回 `src/`） | `knip-baseline.json`（按类型、文件、名称，不含行号） |
| 重复 | jscpd 5.4.2 | `.jscpd.json` | `.jscpd-baseline.json`（jscpd 自带的克隆指纹） |
| 密钥 | gitleaks 8.30.1（独立二进制，§11） | 默认规则；仓库根现有 `.gitleaks.toml`，仅按路径与哈希放行 `tests/memory-habit.spec.ts` 中的测试用假 token 夹具（3 处） | 无，任何发现都失败 |

- `npm run lint`（`scripts/check-lint.mjs`，已接入 `npm test`）：三项各自对照基线。基线之外的新发现使门禁失败；基线里已经不再出现的条目也使门禁失败，并提示运行 `npm run lint:update`。ESLint 这两种失败由它的批量压制自己给出（多出的违规退出码 1，未修剪的压制退出码 2）；knip 没有基线功能，由脚本比对清单；jscpd 的新克隆由它自己的基线判定，失效的指纹由脚本按数量判定。
- `npm run lint:update`：把基线缩到当前状态（ESLint `--prune-suppressions`、knip 重写清单、jscpd `--update-baseline`）。存在任何新发现时拒绝写入，所以基线只减不增。基线文件缺失时按当前状态新建；删掉基线再重建等于接受全部现有告警，需用户批准（`ORCHESTRATION.md` §7.6）。
- 修掉基线里的告警后，代码改动与 `npm run lint:update` 的基线变化同一批提交。
- 包边界〔2026-10-29，split 第 1 步；第 5 步补包名、包目录与行〕：`scripts/packages.mjs` 是「哪个 `src/` 目录属于哪个包、每个包插哪些行」的唯一出处（GLM 通道包 `dsh-glm-zcode`，`packages/glm`，`glm-llm`、`glm-prompt`、`toolsearch`；编排层包 `dsh-hourness`，`packages/hourness`，`data`、`guard`、`memory`、`report`、`graph`、`rules`、`execute`、`design`、`loops`、`lessons`、`metrics`、`env`、`operate`、`bootstrap`〔workflow 目录随指标流水第 10 步退役删除〕；公共库 `shared`）。`PACKAGES` 的顺序就是 profile 里两个包的顺序。`eslint.config.js` 按它生成 `no-restricted-imports`：一个包的源码不得导入另一个包的目录，`src/shared/` 不得导入任何包目录，类型导入同样禁止（tsc 会把越界的文件一起编进产物，不报错）。规则用 `regex`，`^(?:\.\./)+(?:src/)?(?:<另一个包的目录>)(?:/|$)`，与文件深度无关；代价是同名目录会误判，所以 `npm run preflight` 先做目录表自检：目录、包键、包名、包目录与行 id 不重复、每行的模块落在本包的源码目录里、`shared` 不归任何包、`src/` 下每个顶层目录都有归属、登记的目录都存在、包目录与 `src/shared/` 之下没有名为 `src` 或与另一个包顶层目录同名的目录（`tests/preflight.spec.ts`）。客户端源码〔split 第 6 步〕：表里每个包的 `client.sources` 列出 `ui/src/` 下属于它的文件与目录，`ui/src/` 下每个文件恰好属于一个客户端包；一半客户端源码不得导入另一个包的宿主目录，也不得导入另一半的文件或目录（第二个 `regex`：`^(?:\./|(?:\.\./)+)(?:<另一半的名字>)(?:/|\.[a-z.]+$|$)`，名字不带扩展名），表自检同样拒绝两半之间、一半与另一个包宿主目录之间的同名。上线时演示过一次：在未提交的改动里让 GLM 客户端入口导入 `./graph/tab.tsx` 与 `../../src/report/index.ts`、让面板的 `ui/src/graph/tab.tsx` 导入 `../channel.js` 与 `../../../src/glm-llm/zcode.ts` 的类型，四处都报 `no-restricted-imports`，还原后全绿。测试与脚本不受边界约束。上线时演示过一次：在未提交的改动里给 `src/glm-llm/auth/jwt.ts` 加一条到 `../../graph/` 的类型再导出、给 `src/graph/projection.ts` 加一条到 `../toolsearch/` 的类型再导出、给 `src/shared/route.ts` 加一条到 `../graph/` 的再导出，三处都报 `no-restricted-imports`，还原后全绿。
- 逐字门禁的导入规则（`DESIGN.md` §5.9）：镜像文件只在开头的导入块里写单行导入；值导入只许来自其他镜像文件，`import type` 只许来自 `src/shared/`；导入块之后不得再有导入语句。门禁只去掉导入块里的语句行，不放宽任何文本的检查。
- 范围：`src/`、`tests/`、`scripts/`、`ui/` 与根目录配置文件；不查 `packages/*/dist/`、`packages/*/ui/client.js`（构建产物）、`reference/`、`.llm/`、`.agents/`、`.worktrees/`、`.pnpm-store/`。`src/shared/schemastery.ts` 是 vendored 上游代码（文件头写明来源），不进 ESLint 与 jscpd，knip 照常检查对它的引用。配置上的取舍见 `ORCHESTRATION.md` §7.7。
- 基线（2026-10-28，删除历史调试脚本目录 `scripts/dev/`、升级 TypeScript 5.9.3 之后，项目图 `m1-followups`）：ESLint 303 条，分布在 36 个文件（`tests/` 246、`src/` 57）；按规则：`no-unnecessary-type-assertion` 174、`require-await` 76、`no-base-to-string` 15、`no-unsafe-member-access` 12、`unbound-method` 8、`no-unsafe-assignment` 7、`no-unsafe-argument` 4、`no-unsafe-return` 4，其余 3 条分属 2 条规则。knip 22 条：11 个未用导出、11 个未用导出类型（其中 3 个是编译期契约检查类型）。jscpd 3 处克隆，26 行。门禁上线时（提交 `33345dd`）是 ESLint 317 条、knip 35 条、jscpd 7 处 75 行，其中 ESLint 11 条、knip 9 条（9 个未用文件）、jscpd 4 处来自 `scripts/dev/`；TypeScript 5.9 的 Web Crypto 类型让测试里一处 `no-unsafe-argument` 不再出现。
- 门禁上线时演示过一次：临时加一条 `debugger`、一个未用导出、一段复制的函数，并删掉一处被压制的类型断言，三项检查都失败，`npm run lint:update` 拒绝写入、knip 与 jscpd 的基线文件不变；撤回后全绿。
- jscpd 5 是原生二进制，在本机写不进 `%TEMP%`（拒绝访问），门禁让它把 JSON 报告写到 `.llm/checks/`，读完即删。
- `npm run check:secrets`（`scripts/check-secrets.mjs`，`npm test` 里紧接检查器门禁）：gitleaks 扫 HEAD 可达的提交，再扫已跟踪文件的未提交改动（暂存区、工作区各一次）；未跟踪与被忽略的文件（`.llm/` 里的凭证等）不读。历史只到 HEAD，结果只取决于本检出，不受同仓库其他分支与工作树影响；gitleaks 读的是 `git log -p`，合并提交自身的改动不在其中。输出里的密钥一律遮盖。误报只在仓库根的 `.gitleaks.toml` 里按路径与正则精确放行；环境变量 `GITLEAKS_CONFIG`、`GITLEAKS_CONFIG_TOML` 不传给 gitleaks，行内 `gitleaks:allow` 注释不生效。找二进制的顺序：`GITLEAKS_PATH`、`%LOCALAPPDATA%\Programs\gitleaks\gitleaks.exe`、PATH；找不到就失败并提示安装方法（§11），不跳过。上线时（2026-10-28）HEAD 上 87 个非合并提交无发现，按 gitleaks 默认范围（全部引用）扫一次也无发现，所以没有 `.gitleaks.toml`。演示过一次：暂存的新文件与已跟踪文件的未暂存改动里各放一个随机生成的 GitHub token 形状字符串，两处都报出、门禁失败；`.llm/` 下的同样内容不报。

## 11. 依赖更新

`npm run deps:check`（`scripts/deps-check.mjs`）运行 `pnpm outdated` 与 `pnpm audit`，逐条写出处理方式，不改任何文件。没有待办时退出码 0，有待办时 1，pnpm 报不出结果时 2。它的输出是定期巡检（`ORCHESTRATION.md` §12）的一项输入。

处理规则：

1. 补丁与次版本升级：一次一个提交，过全部门禁（build、preflight、`npm test`；动到运行时会加载的依赖再加 `npm run probe`），提交信息写明升级前后的版本与变更要点。
2. 主版本升级：作为决策交给用户（决策分级第 4 类，`ORCHESTRATION.md` §2.9.1），不自行升级。
3. `@deepseek-ai/*`（`cordis` 与 `dsh-*`）钉在桌面版运行时所带的版本，不跟注册表走，只在桌面版升级时一起动：按 §4 重新导出 `reference/dsh-desktop-<版本>/`，按 `DESIGN.md` §2.4a 接口对照表逐项复核，再跑 `npm run probe`。现行钉的版本（`dsh-attachment`、`dsh-llm` 为 `0.2.2-rc.1`，`cordis` 为 `4.1.0`）是装机运行时 0.2.2-rc.1 所带的版本（`reference/dsh-desktop-0.2.2-rc.1/`），2026-11-13 随重导出从 rc.3 时代的 `0.2.1-rc.3` / `4.0.5` 跟动，`npm run build` 与 preflight 全绿；对照表全表复核已完成（2026-11-13，见 §4），`npm run probe` 未做（§4）。注册表上已有更新的预发布版（如 `0.2.2-rc.2`），不跟，下一次桌面版升级前 `@deepseek-ai/*` 不另动。只经这些包进入本仓库的安全公告同样随桌面版处理。
4. 新增依赖一律精确版本（`pnpm add -D -E <包>@<版本>`），任何新增先问用户。
5. pnpm 的 store：本仓库的 `node_modules` 链接自仓库内的 `.pnpm-store/`（不入库），与本机全局 store 不同，所以 `pnpm add`、`pnpm update` 要在仓库根目录带 `--store-dir .pnpm-store`，否则报 `ERR_PNPM_UNEXPECTED_STORE`。`pnpm install --frozen-lockfile` 目前失败：根 `package.json` 的 `peerDependencies` 不在锁文件里（M1.9 之前即如此），尚未处理。
6. 升级检查器后重跑 `npm run lint`：新版规则带来的新告警按新代码处理，修掉；修不掉的交给用户决定，不扩大基线。
7. gitleaks（§10）不经 pnpm：本机装在 `%LOCALAPPDATA%\Programs\gitleaks\gitleaks.exe`，8.30.1（2026-10-28，项目图 `q-gitleaks`）。安装或升级：从 https://github.com/gitleaks/gitleaks/releases 下载最新版的 `gitleaks_<版本>_windows_x64.zip` 与 `gitleaks_<版本>_checksums.txt`，zip 的 SHA-256 与 checksums 文件里对应的一行一致才解压到该目录；装在别处时用 `GITLEAKS_PATH` 指向它。`npm run deps:check` 不报它的新版本，定期巡检时看 releases 页，升级按第 1、2 条处理，升级后重跑 `npm run check:secrets`。

2026-10-28 的结果：`typescript` 5.7.2 → 7.0.2 是主版本升级（typescript-eslint 8.72.1 只支持低于 6.1 的 TypeScript；5.x 线最新为 5.9.3），用户 2026-10-28 选先升到 5.9.3（项目图 `q-typescript`），已升，精确版本 `5.9.3`（`m1-followups`）。5.9 的 DOM 类型把 Web Crypto 的 `BufferSource` 限定为 ArrayBuffer 上的视图，签名模块的两个字节函数改为声明 `Uint8Array<ArrayBuffer>`，面板的修订号计算对远端字节先复制再求摘要。`pnpm audit` 报 1 条高危：zod 4.4.3（GHSA-mrhx-c7xc-m3w5，4.6.6 修复），只经 `@deepseek-ai/dsh-llm` 进入本仓库，那是只用于类型检查的开发依赖，随桌面版处理（0.2.2-rc.1 的 `dsh-llm` 仍钉 4.4.3，未解除）。

## 12. 项目图

设计见 `ORCHESTRATION.md` §2.6–§2.13，本项目的图在 `docs/graph/`（`nodes/` 是节点文件，`graph.svg` 是渲染结果）。引擎在 `src/graph/`，命令入口在 `scripts/graph/`，只用 Node 22 内置模块，经 `--experimental-strip-types` 直接从源码运行，不用先 build。`--dir` 默认是本仓库的 `docs/graph`。

| 命令 | 作用 |
| --- | --- |
| `npm run -s graph -- [--dir 图目录] show <id>` | 读一个节点的投影，JSON 输出 |
| `npm run -s graph -- [--dir 图目录] open` | 待办与决策队列，JSON 输出 |
| `npm run -s graph -- [--dir 图目录] <op> --file <请求文件>` | 以 `llm` 身份执行一次写操作（`ORCHESTRATION.md` §2.9），请求文件存为 UTF-8；退出码 0 成功、1 引擎拒绝、2 用法或输入错误 |
| `npm run graph:render -- [--dir 图目录] [--out 文件] [--root id] [--focus id] [--collapse id]…` | 出图，默认写 `<图目录>/graph.svg`；`--root`（子树）与 `--focus`（投影）只能给一个；图有校验错误照常出图，错误列在 stderr |
| `npm run graph:smoke` | 入口脚本的冒烟：在临时图上以独立进程跑命令行（批注、`open`、`show`）与出图，核对修订号、批注与图片；`npm test` 的最后一道 |

规则：

1. LLM（包括在 Kiro 里开发本仓库时）只经命令行写节点文件，不直接编辑（`ORCHESTRATION.md` §2.7）；在 DSH 里图行启用后，guard 规则 `graph-files-only` 拦直接写图目录。手改的文件下一次读就生效，但不留历史；改出校验错误时整张图拒绝写入，直到改回或用 git 还原。
2. 改了 `docs/graph/nodes/` 就运行 `npm run graph:render`，`graph.svg` 与节点文件同批提交。`npm test` 检查节点文件没有校验问题、`graph.svg` 与渲染器的输出逐字节相同，没重新出图会失败。
3. 读 JSON 输出用 `npm run -s`，否则 npm 先往 stdout 打两行命令回显。Windows PowerShell 5.1 下写请求一律用 `--file`：经管道送 stdin 时 `--` 被吞、中文变问号，参数里的 JSON 会丢引号（`ORCHESTRATION.md` §2.10）。
4. 试写不要用 `docs/graph`：复制到临时目录，命令加 `--dir`。
5. 引擎与命令行不碰 DSH，改它们只需过 `npm run build`、`npm run preflight`、`npm test`，不需要 `npm run probe`。接触 DSH 的是编排层包 `dsh-hourness` 里的图行（`src/graph/index.ts`、`tools.ts`、`reminder.ts`、`row-health.ts`，它提供给 guard 行的服务 `src/graph/service.ts`，以及它注册的门禁规则 `src/guard/graph-files.ts`，行 `glm-hourness/graph`，`ORCHESTRATION.md` §2.5、§2.7、§2.10）与面板行（`src/graph/panel-row.ts`、`live.ts`）：L2 在假宿主 `tests/fake-rc3.ts` 上，L3 是探针场景 `glm-graph`、`non-glm-graph`、`glm-graph-compact`、`glm-graph-goal`、`glm-graph-panel` 与派发场景里的现场检查，改了这些文件要跑 `npm run probe`。两行都默认启用（2026-10-28 经 L3、L4）。

## 13. 规则板命令行

设计见 `ORCHESTRATION.md` §16.10。库入口是 `src/rules/check.ts` 的 `checkCall`，命令行在 `src/rules/cli.ts`，入口脚本是 `scripts/rules/cli.mjs`，经 `--experimental-strip-types` 直接从源码运行，不用先 build。它在 DSH 之外、自己的进程里跑，只读规则板：不能加、改、解除规则，`check` 只判定不写。身份固定为 `llm`。项目默认是当前目录，按 git 仓库根找（主检出与它的工作树是同一个项目）。

| 命令 | 作用 |
| --- | --- |
| `npm run -s rules -- show [--project 目录] [--rules-dir 目录]` | 项目的规则板：高峰模式、`glm-peak` 的读数与来源、生效的规则、开着的等待单、项目的信号；JSON 输出，`text` 是给 agent 看的那份文字，退出码 0 |
| `npm run -s rules -- check --tool 工具名 --args 文件 [--project 目录] [--session id] [--model 提供方/模型] [--role main-agent\|root\|subagent] [--stage 阶段] [--signal glm-peak=true\|false] [--glm-spend optional\|necessary] [--peak-until ISO 时刻] [--waited-ms 毫秒]` | 对一个假设的工具调用判定（`--args` 是调用参数的 JSON 对象文件，至多 256 KiB，存为 UTF-8），输出 `CheckResult`；退出码 0 放行（含只告知、只记录）、4 拦截、5 排队 |

退出码 1 是项目的规则板状态读不出，2 是命令行不合（标准错误一行写哪一项、为什么，标准输出为空）。
规则：
1. `check` 不写规则板的任何文件（仓库里的规则目录，`.llm/rules/` 下的状态、流水、心跳），也不取锁；每次判定向指标出口交一条 `rules.check`，出口现在什么都不做（`ORCHESTRATION.md` §16.10）。
2. `glm-peak` 命令行读不到计价服务：用 `--signal glm-peak=true|false` 给，否则读这个项目 45 秒内更新过的宿主心跳（宿主写心跳随规则行加入），都没有就是读不出，规则按各自的失败做法判。只有 `glm-peak` 能这样给；项目状态里的开关与检测器的信号不能给，要改用规则页或 `/rules on|off`。
3. 角色、模型、会话、阶段只取命令行给的；没给的那一项读不出，要求它的规则不命中，结果的 `subjects` 写出。
4. 带脚本的规则：人同意过的（哈希对得上、有批准时刻）由 `check` 经共用执行器起进程跑，退出 2 拦下（退出码 4）、3 排队（5），其余按条目的 `onError`；没批准的当作脚本未批准，不起进程。`check` 自己不写规则板的任何文件，脚本在项目目录里按自己的写法写什么是它的事。
5. 试写用 `--project` 指向临时的 git 仓库（`git init`，或只建一个 `.git` 目录），不要对本仓库的 `docs/rules` 做实验。读 JSON 输出用 `npm run -s`。
6. 命令行与库不碰 DSH，改它们只需过 `npm run build`、`npm run preflight`、`npm test`，不需要 `npm run probe`；L2 是 `tests/rules-check.spec.ts`（含以独立进程跑 `show`、`check`）与 `tests/rules-metrics.spec.ts`。

## 14. 经验命令行

经验板（`ORCHESTRATION.md` §8.6）的命令行，用来在 DSH 会话之外把经验写进一个项目的 `.llm/lessons.jsonl`，第一批经验就是这样进去的。代码在 `src/lessons/cli.ts`，入口在 `scripts/lessons/cli.ts`，只用 Node 22 内置模块，经 `--experimental-strip-types` 直接从源码运行。项目是 `--cwd` 给的文件夹（缺省是 npm 启动时所在的文件夹，`INIT_CWD`）所属的项目：在 git 仓库里就是仓库根（工作树回到主检出），不在仓库里只认已有 `.llm/` 的文件夹；用户主目录与盘符根不是项目。第一次写之前 `.llm/` 先加进该仓库的 `.git/info/exclude`。

| 命令 | 作用 |
| --- | --- |
| `npm run -s lessons -- [--cwd 文件夹] show` | 列出生效的经验与开着的候选，JSON 输出 |
| `npm run -s lessons -- [--cwd 文件夹] apply --file <请求文件>` | 以 `llm` 身份按 `lessons_merge` 的规则写一组请求；请求文件是 JSON 列表，每项是一个 `lessons_merge` 的参数（`new` 为主，写法见 `ORCHESTRATION.md` §8.6）；不带 `--file` 时从 stdin 读。退出码 0 全部写成或已有、1 有请求没写成、2 用法或输入错误 |

规则：

1. `apply` 逐项报告：`applied` 写成的，`skipped` 同签名的经验已经有（所以同一个文件可以再导一次，不会多出重复），`failed` 不合格的与原因。已经写进去的不回滚。
2. 请求里像密钥的文字、不合语法的证据和出处照 `lessons_merge` 的规则拒绝，拒绝的内容不落盘。
3. Windows PowerShell 5.1 下请求文件用 UTF-8 存，一律用 `--file`；读 JSON 输出用 `npm run -s`。
4. 试写不要对本仓库：对本工作树的路径，项目根会解析到主检出，写进主检出的 `.llm/`。在一个带自己 `.git` 的临时文件夹里用 `--cwd`，或让规格用临时目录。
5. 改命令行或经验的纯函数层只需过 `npm run build`、`npm run preflight`、`npm test`；改经验行（`src/lessons/index.ts`、`tools.ts`、`service.ts`、`notices.ts`、`import.ts`、`commands.ts`、`failure.ts`、`path.ts`）要再跑 `npm run probe`：L3 场景是 `glm-lessons`、`non-glm-lessons`、`glm-lessons-failure`、`non-glm-lessons-failure`、`glm-lessons-path`、`non-glm-lessons-path`。

## 15. 拦截命令行

拦截与撤下（`ORCHESTRATION.md` §6.5）的命令行，用来在 DSH 会话之外读一个项目的违规流水：晨报、命令行与规则板读同一份统计 `ruleStats`（`src/guard/measure.ts`），数字不会分叉。库入口是 `src/guard/cli.ts`，入口脚本是 `scripts/guard/cli.mjs`，经 `--experimental-strip-types` 直接从源码运行，不用先 build，只用 Node 内置模块。只读：没有撤下命令，撤下只经 `guard_lift` 与规则板的 `/rules lift`（m4-gate G3）。项目目录按 `--home`，否则当前目录的 `.llm`。

| 命令 | 作用 |
| --- | --- |
| `npm run -s guard -- records [--since 14d] [--rule <id>] [--show] [--home <目录>]` | 列出流水里的记录：键（`recordKey`，跟进记录引用的就是它）、时刻、规则、类别（`classifyRecord`）、来源 `scope` 与工具的 JSON；`--show` 才带命令与目标，`--rule <id> --show` 列出这条规则每次拦下的完整记录。退出码 0 |
| `npm run -s guard -- stats [--since 14d] [--home <目录>]` | `ruleStats` 的表：每条规则的拦下次数（按 `scope` 分）、跟进四类计数、最近一次拦下的样子；整个项目的缺口合计 `unrecorded`。JSON 输出，退出码 0 |

退出码 2 是用法或目录不对（标准错误一行写哪一项、为什么，标准输出为空）。`--since` 接 ISO 时刻或 `14d` 这样的天数。
规则：
1. 流水文件缺了按空的读：只有 `--home` 指到的目录不存在或不是目录才算目录不对。
2. 命令行不写任何文件，不取锁，不碰 DSH；改它只需过 `npm run build`、`npm run preflight`、`npm test`。L2 是 `tests/guard-measure.spec.ts`（`ruleStats`）与 `tests/guard-followup.spec.ts`；L3 场景 `guard-followup`。

## 16. 指标命令行

设计见 `ORCHESTRATION.md` §10.6（指标设计 0.7 §7.5）。库入口在 `src/metrics/cli.ts`，入口脚本在 `scripts/metrics/cli.ts`，经 `--experimental-strip-types` 直接从源码运行，不用先 build，只用 Node 22 内置模块。读写的指标流水位于项目根的 `.llm/metrics/`（项目按 `--project` 解析，缺省为当前目录）。

| 命令 | 作用 |
| --- | --- |
| `npm run -s metrics -- summary [选项]` | 按事实组计算并输出指标汇总（支持 `--from`、`--to`、`--tz`、`--basis`、`--json`） |
| `npm run -s metrics -- verify [选项]` | 校验流水并对照图历史、用量流水、超时账与清单四项（`checkLog` + 四项对账） |
| `npm run -s metrics -- compare --by <v\|model\|host\|role> [选项]` | 按版本、模型、宿主或角色分组对比 |
| `npm run -s metrics -- prune --before <YYYY-MM-DD> [--project 目录]` | 清理指定日期之前的流水日文件 |
| `npm run -s metrics -- backfill-graph [--project 目录]` | 从项目图历史补写历史图事件到流水（写入者 `bf-<HEAD 前 7 位>`） |

常用选项：`--project <目录>`（默认当前目录）、`--from <ISO>`、`--to <ISO>`、`--tz <±HH:MM>`（默认 `+08:00`）、`--basis '<文件>:<行数>[,...]'`、`--json`。

退出码：`0` 干净或成功，`1` `verify` 存在发现或执行失败，`2` 参数不合法或目录不在有效项目内。
规则：
1. 只读命令（`summary`、`verify`、`compare`）不写指标流水，也不取写锁；`prune` 与 `backfill-graph` 只写对应项目的 `.llm/metrics/`。
2. 读 JSON 输出用 `npm run -s`；试写用临时 git 项目目录加 `--project`，不要对本仓库 `.llm/metrics/` 做实验。
3. 命令行与计算模块不碰 DSH，改它们只需过 `npm run build`、`npm run preflight`、`npm test`；L2 在 `tests/metrics-{read,calc,library}.spec.ts`。
