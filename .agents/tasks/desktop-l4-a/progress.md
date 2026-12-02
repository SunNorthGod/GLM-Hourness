# 桌面 L4 第一批：不依赖登录的面板项（desktop-l4-a）

车道 zc/desktop-l4-a，2026-12-02。主检出 main `e365afa`，工作树干净
（`git status --porcelain --untracked-files=no` 为空），`packages/glm/dist/build-info.json`
与 `packages/hourness/dist/build-info.json` 的 `commit` 均为 `e365afa`。零代码改动；
本目录与 `.llm/desktop-l4-a/` 是本车道仅有的两处主检出写入。

## 环境

- 装机桌面版：0.2.2-rc.5（`DeepSeek Harness.exe` 的 FileVersion；`resources/app.asar`
  209,083,008 字节，mtime 2026-11-18T11:34:12Z，批次全程未变，无自动更新事件，
  `desktop-out.txt` 无 `Executing:` 行）。
- dist 的 commit：`e365afa`（两包一致，`dirty: false`）。
- 桌面锁：`node scripts/desktop/lock.mjs acquire --holder zc/desktop-l4-a`，exit 0，
  token 前 8 位 `e224c498`（22:49 取得）。
- scratch 根目录：`%TEMP%\glm-hourness-l4a-20261202`（setup-l4a.mjs 建）。
- CDP 端口：9361（起实例前 `netstat` 确认空闲）。
- 标记参数：`--glm-hourness-l4a`；独立 `--user-data-dir` 与 `DSH_HOME`（scratch 内）。
- 实例 pid 54688，22:49:59 启动。实例以最小化、隐藏主窗口的方式启动（Win32 层
  可见窗 45357048 在 (633,285) 1295x829，渲染器所属窗 18944916 `visible=False`）。
  23:32:26 `Browser.close` 干净退出（第一次收场，为触发指标板重算，见第 3 项），
  23:32:45 同 scratch 同参数重启，新 pid 26168；onboarding 预置在第二次启动同样
  生效（无引导层）。控制台账分两段：console-log-run1.jsonl（54688）、
  console-log.jsonl（26168）。

## onboarding 预置

rc.5 的引导状态在客户端行 `@deepseek-ai/dsh-client-ui-settings-account` 的设备本地
配置（asar 抽取 `docs/config-catalog.md` §dsh-client-ui-settings-account，第 633–677 行；
形状同包 `src/onboarding-settings.ts` 的 `OnboardingProgress`：`version/step/purpose/
process/completion/usage/developerTools`）。settings 服务把它写进 profile patch
（`dsh-settings` src/index.ts:243 的 legacy 导入与 ：292 `documentPath =
profileContext.patchPath`；`dsh-config-editor` src/index.ts:34 `documentPath =
profileContext.patchPath`）——即 scratch profile 的 `cordis.patch.yml`。因此预置走
patch 层，scratch 的 `cordis.patch.yml` 加：

```yaml
- id: ui-settings-account
  config:
    version: 1
    step: done
    purpose: null
    process: standard
    completion: skipped
    usage: compact
    developerTools: false
```

字段值取包内 `DesktopOnboardingController.finish('skipped')` 落盘的形状（process
standard、usage compact、developerTools false）。rc.3 时代的 profile 键
`desktopNextOnboarding` 在 rc.5 已不存在（config catalog 无此键），未写。实测：
首启没有任何引导覆盖层、没有「开始设置」页，主界面直接可达——patch 预置成立，
rc.5-rebaseline 记录的「应用内走完欢迎页」这一步整段绕开。

## 与 desktop-l4-bat 配方的差异（setup-l4a.mjs）

1. 不复制凭证：删掉 setup.mjs 末尾复制 `credentials.json`、`device-mid.txt`、
   `.credentials.yaml`、`.anonymous-user-id` 的一段；`~/.dsh` 全程未读未写。
2. onboarding 预置（见上节）替代 `desktopNextOnboarding`。
3. `- id: glm-hourness/operate  disabled: false` 保留（第 6 批后出厂禁用）。
   另保留 agent-default-model（glm-zcode/glm-5.3-flash/low）与 permission presets
   （danger-full-access），与 l4bat 相同。

## 夹具（形状依据）

全部经真实现写入，一次成形后未再改动（除下文指标一节的追加）：

- 项目图（ws-a/docs/graph，经 `openEngine` 的 apply，actor 语义与
  `tests/design-tools-helpers.ts` 相同）：goal-1（human 提议即批准，status doing，
  stage release）＋ norm-directions、decision-fw（框架）＋ 四个模块覆盖
  `moduleStateOf` 的四种状态（module-a execute+doing 子任务→在开发；module-b
  design→设计中；module-c release→放行了；module-d execute+done→做完了）＋
  用户图（role-1/flow-1/step-1/step-2，`flow-1 next→step-1`，照
  `drawUserGraph`）＋ task-a1（doing，serves step-1）、task-a2（approved，serves
  step-2）。22:51 追加 env 分支（feature id `env`）与工具节点 tool-1（acceptance
  一条 `` `check npm-test lines 40 $ npm test` ``，键 `tool-1/npm-test`），为核对项 4
  的检查行。人提议的节点落地即 approved，无需 approve 步（引擎规则）。
- 指标流水（ws-a/.llm/metrics/，真 `openWriter`+`nodeMetricsFs`，close 写 stop）：
  11 条已知事件——design.answer-recorded ×4（3 agree + 1 edit，均非委派）、
  llm ×3（glm-5.3 两步、glm-5.3-flash 一步）、tool ×3（shell ok / write ok /
  web error）、rule ×1（deny）。`at` 首轮写的是当天 14:4xZ，后见「指标板」一节
  的窗口边界问题，另以新 writer id 把同一组事件追加到 events-2026-12-01.jsonl
  （03:59Z 前后，本地 12-01 上午，见下）。
- 循环板（ws-a/.llm/execute/drive.jsonl）：一条
  `{op:'quota-wait', proc, at, goal:'goal-1', until: 2026-12-02T20:48:25.975Z,
  code:'insufficient_quota'}`（`quotaWaitOfJournal` 只读 op/at/goal/until）。
- 检查超时（ws-a/.llm/env-checks/）：timing.jsonl 三行（run×2 + value×1，
  value.limitMs 120000、source ceiling）；limits.jsonl 两行 raise（120 → 240），
  最后一行是现行上限（`checkTimeouts`/`timeoutLines` 的形状见 `src/env/status.ts`）。
- 接管材料（ws-a/.llm/bootstrap/tk-l4a-fixture/）：scan.json 带
  `entries`（usage/cli/route/example 各 1，`ScanEntries` 形状）、entries.md 由
  `entriesMarkdown` 生成（计数行 + 四节 + 出处，逐字段与
  `src/bootstrap/entries.ts:301` 一致）。
- ws-b：空图工作区（git 仓，无 docs/graph）。

## 工具脚本与红线 grep

脚本全在 `.llm/desktop-l4-a/`：asar-extract.mjs（只读抽取装机 asar）、setup-l4a.mjs、
fixtures.mjs、add-tool-node.mjs、add-metrics-dec1.mjs、verify-journal.mjs、
expected-board.mjs、compare-board.mjs、cdp.mjs（eval/shot/close/monitor）、
start.ps1、move-window.ps1、restore-window.ps1、raise-window.ps1、
show-main-window.ps1、stop-monitor.ps1、check32770.ps1、find-32770.ps1、
list-windows.ps1、list-all-windows.ps1、window-rects.ps1、
check-installed-version.ps1。
对整套脚本 `grep -n "Input\.\|bringToFront\|SetForegroundWindow\|HWND_TOPMOST\|SendInput\|SendKeys\|mouse_event\|PostMessage" *.mjs *.ps1`
输出为空（grep-redline.txt：仅一行 `grep-exit=1 (1 = no match)`）。CDP 只用了
Runtime.evaluate、Page.captureScreenshot、Page/Runtime/Log.enable 与一次
Browser.close；点击全部是页面内 `el.click()`；窗口操作只对自己实例的窗口。

## 逐项结果

### 1. 起实例与面板可达 — 过

- 「新会话」DOM 点击建会话；右栏经「打开右侧边栏」按钮打开，「项目图」由右栏
  开始页的 guide 条目点击进入，页签挂载（`[role=tab]` 项目图 selected=true）。
- 首页五节可读：效果是（goal 行 + 流程进度行 + 模块行）、需要你 · 1、现在、
  怎么做 · 接下来、最近一天；页脚板链接齐全。全文见
  `.llm/desktop-l4-a/evidence/c1-panel.json`。
- 三条读数与 `expected.json`（夹具同源函数计算）逐字一致：「1 条流程：1 待你定」
  「做完 1 件，还剩 4 件；其中 2 块还没细分成小步」「4 个模块：1 个在开发 ·
  1 个放行了 · 1 个设计中 · 1 个做完了」。
- 控制台：全程只有两类已知宿主噪音——`ws://127.0.0.1:9230/ingest` WebSocket
  连接失败（隔离 home 没有 inspector 桥的 worker，rc5-rebaseline 记录的同类噪音；
  本机端口是 9230。日志条目的 url 字段是发起方所在加载帧的 bundle 名单，列出
  全部客户端包，含本仓两个包的名字——噪音不是本包代码发出的）与
  `dsh-app://app/plugins/events` 每 5 分钟 `net::ERR_FAILED`。除此以外 0 错误、
  0 异常、0 条来自本仓两包代码的条目。

### 2. 用户图面板两种宽度 — 过（SetWindowPos 实测结论见下节）

- 单列（容器 547px < 760）：`layout=single`，一列用户视角，行 role-1/flow-1/
  step-1/step-2，0 个截断行内元素，无横向溢出（evidence/c2-single-geometry.json）。
- 分栏（容器 1367px ≥ 760）：`layout=split`，两列 744 + 609，用户视角/开发视角
  并排，0 截断、0 溢出（evidence/c2-split-geometry3.json）。
- 联动：分栏下点 step-1（输入一笔花销），step-1 标 selected、开发视角的 task-a1
  （它的服务者）标 linked 且 `scrollIntoView` 后在容器视野内（top 407，inView
  true），module-a/task-a2/module-b/c/d 标 faded，出现「选中了「输入一笔花销」」
  横条——与 `expected.json` 的 `splitSelectedStep` 逐字段一致
  （evidence/c2-linkage.json）。
- 截图：单列 shots/c2-single.png、分栏 shots/c2-split.png、选中态
  shots/c2-split-selected.png。三张全部拿到（窗口在屏后 captureScreenshot 正常
  返回，未见 rc.3/rc.5 记录的挂起）。

### SetWindowPos 实测结论（DEVELOPMENT §1.1 L4 行的「推断，待实测」项）

结论：**挪窗能解除遮挡、让 `Page.captureScreenshot` 返回；但三个前提要在记录里
钉住，其中两个 DEVELOPMENT 的原句没覆盖。**

1. 实例不是最小化、主窗口可见时：纯 `SetWindowPos(SWP_NOACTIVATE|SWP_NOZORDER)`
   挪动成功（API 返回真），渲染器的 `innerWidth/innerHeight` 跟随，但
   `screenX/screenY/outerWidth/outerHeight` 与 `document.hidden` 不更新——
   Electron 不把外部 Win32 挪动当成自己的窗口事件。
2. 实例最小化/隐藏启动时（本批次实际情况）：`SetWindowPos` 对最小化窗口只写
   还原矩形，窗口不动；必须先 `ShowWindow(SW_SHOWNOACTIVATE)` 还原（不激活、
   不抢前台），再 `SetWindowPos`。只做 SetWindowPos 一步时窗口「API 成功、
   实际没动」。
3. 本机桌面被人的两个窗口（NetMem、ZCode）完整平铺，无空档；挪到任意位置仍被
   完全遮挡时，`HWND_TOP`（非 TOPMOST）+ `SWP_NOACTIVATE|SWP_NOMOVE|SWP_NOSIZE`
   抬 z 序后窗口在屏，`Page.captureScreenshot` 即返回（20 秒内），尽管
   `document.hidden` 仍为 true。DEVELOPMENT 原句「挪出遮挡」在无空档桌面上
   实际是「抬 z 序」，激活始终没有发生（前台一直是人的窗口）。
4. 本实例以隐藏窗口方式启动，`document.hidden` 全程 true：页面的渲染管线暂停，
   **ResizeObserver 不回调**——面板页对容器变宽的响应（`UserView.tsx` 的宽度
   state）停在旧值。核对项 2 的分栏是靠「重新挂载页面」（返回 + 再进用户怎么用，
   挂载时读一次 clientWidth）达成的。对后续车道：窗口在屏但 hidden 时，依赖
   ResizeObserver 的 UI 不会自适应，需要 remount 或真实可见性。
5. 逐次操作记录：setwindowpos-1（纯挪，最小化窗口，API 成功未动）、-2
   （SW_SHOWNOACTIVATE+挪，动了还原矩形）、-3（再挪一次）、-4（HWND_TOP 抬，
   窗口尚小未达效果）、-5（show-main-window：对渲染器所属窗 + 可见窗一起
   show+挪，`innerWidth` 1676 到位）、-6（HWND_TOP 再抬，截图可用）。

### 3. 指标板与流水行 — 过（修复夹具日期后）

发现（先记）：首算的 view.json 是「依据：（空）」空板。根因是读侧的文件级窗口
过滤与本地日窗口的组合：`boardWindows` 的当前窗 `to` 是「明天本地零点」
（UTC+8 = 当天 16:00Z），`readLog.journalFiles` 排除 `date >= dateOf(to)` 的文件，
当天 UTC 日期的 `events-2026-12-02.jsonl` 整份被排除——「最近 7 天」当前窗在
UTC+8 永远读不到今天写的事件（今天的事件明天才进窗）。这是读侧行为，不是夹具
缺陷；本批次不改产品代码，夹具照读侧边界重写：以新 writer id（链独立）把同一组
11 条事件追加进 `events-2026-12-01.jsonl`（at 2026-12-01T03:59Z 前后，本地 12-01
上午，在当前窗内且文件日期 < `dateOf(to)`），append-only，原文件一字未动；
`verify-journal`（真 readLog/checkLog）两份文件 30 条事件、0 unreadable、
0 missing、0 chainBreaks、0 lostFiles（唯一 noStop 是宿主自己的 writer，活进程
未停，属预期）。
- 触发：`scheduleBoard` 只在事件到达时调用且每项目限流 1 小时（`BOARD_EVERY_MS`，
  内存态），而空白 UI 会话不产生任何宿主指标事件（宿主 writer 自激活的 4 条后
  零写入，见 events-2026-12-02.jsonl 的 15d548da），限流等过期也没有事件会进来。
  实测有效触发是**重启自己的隔离实例**：重启清掉内存限流，激活期事件
  （start/session/loop-holder/count）走 sink 即触发重算。23:32:26 `Browser.close`
  干净退出后 23:32:45 重启，view.json 于 23:32:50 重算（激活后 5 秒），依据行
  「events-2026-12-01.jsonl 1–13 行」。
- 比对：`compare-board.mjs` 对 expected-board.json（同源 `boardView` 离线算）
  逐行比较 **match=true、0 diffs**（evidence/board-compare.json）。关键行：
  「原样同意 75.0%（4 次里 3 次）」「每步 glm-5.3 步数 2；用时中位 800ms；
  token 中位 1190」「每步 glm-5.3-flash 步数 1」「结果分布 ok 2、error 1」
  「出错率按类别 web 100.0%」「每步工具调用 中位 1」。
- 页面：指标板页 DOM 读数与 view.json 一致——「你的负担」「你怎么回的」「问法」
  「每一步（按模型）」「工具」「派出去的任务」「拦截之后」「积分」「记录范围」
  九组全渲染，页头「12 月 2 日 23:33 算的 · 最近 7 天 / 前 7 天」，讲细点里的
  依据行与丢失行同源（evidence/c3-metrics-page.json）。流水文件与条数的读出
  走「依据」行（events-2026-12-01.jsonl 1–13 行）与「记录范围」组的丢失行。
  截图 shots/c3-metrics-board.png。
- 已知遗留（记录不改错）：明天起当前窗会同时读到 12-01 与 12-02 两份夹具文件，
  重复计数（两份 writer id 不同、各自成链，checker 无红）；scratch 夹具，随
  scratch 存留。

### 4. 规则板/报告的超时行 — 数据过，可见面桌面欠

- 夹具：timing.jsonl value 行 limitMs 120000；limits.jsonl 两行 raise，最后一行
  240（同源 `timeoutLines` 离线输出两行：「- tool-1/npm-test：超时 120 秒（没有
  估计，用上限）· 近 7 天没有超时」「- 上限已由主 Agent 调高到 240 秒 ·
  2026-12-02：夹具第二次调高，最后一行是现行上限；要改回，跟主 Agent 说」
  （expected.json timeoutLines）——「读到的上限是 limits.jsonl 最后一行」在计算
  层成立。
- 查证可见面：`env/timeouts` 条目（owner 'env'）不进规则板 view（rules view 的
  items 只收 `owner === 'rules'`，src/rules/index.ts composeViews）；它只进晨报与
  周报（four-answers.ts:575、weekly.ts:114）。循环板的检查格（面板 8-1 的四来源
  超时行）走 env 行经 registry 的 `checks` 交接，写进循环板 view.json——但
  循环板 view 只在项目「跑起来」时重写（agent/created 或每 60 秒节拍；项目
  10 分钟没有会话/主 Agent 就停跑，state.json 冻结在 23:01），空白会话不产生
  agent 事件。图里的检查行（tool-1/npm-test）已备好，走到可见面需要主 Agent
  回合——桌面欠：起会话回合被本批红线禁止。
- 依据文件：evidence/c4-loops-env-expanded.json（env 循环条目的讲细点展开，
  只有它自己的规矩，无检查格——view 冻结在 22:51）。

### 5. 循环板额度停住行 — 过

- 首页「现在」节：`推进停住：12月3日 04:48 重置，之后自己接上 ›`，时刻等于夹具
  until 2026-12-02T20:48:25.975Z（UTC+8 = 12月3日 04:48）。字与
  ui/src/loops/model.ts:155 一致。
- view.json `quotaWait.until` = `2026-12-02T20:48:25.975Z`，逐字相等（宿主写的
  loops view，22:51 落盘）。
- 循环板页整页渲染正常（条目、到点做的、高峰行），截图 shots/c5-loops-board-full.png。
  证据：evidence/c1-panel.json（首页行）、evidence/c5-loops-page.json、
  ws-a/.llm/loops/view.json。

### 6. 接管入口 — 夹具过，可见面桌面欠

- 夹具（scan.json 带 entries、entries.md 草稿）已就位且形状与
  `entriesMarkdown`/`ScanEntries` 逐字段一致（见「夹具」节）。
- 可见面：提醒加行、review-<n>.md 原料节、访谈 2b 引用、收尾消息指路——全部
  只在接管开轮后存在；开接管要 `/wish` 或 `/hourness-init`（composer 输入）或
  主 Agent 回合。桌面欠：进入接管页/提醒需要 composer 输入或模型回合，本批
  红线禁止。

### 7. operate 行启用核对 — 过

- 插件管理器（侧栏「插件」→「Hourness 编排层」）：行「报告」
  （glm-hourness/operate）开关 checked=true、状态「运行中」；16 行全部运行中
  （evidence/c7-operate.json、c7-plugins.json）。
- 启用后启动无新错误（见第 1 项控制台结论）。
- 循环板上 operate 行的三条时间条目在列：晨报（每天 08:30）、周报（每周一
  09:00）、夜间巡检（每天 02:30），均「还没跑过 · 下次 …」
  （evidence/c5-loops-page.json）。晨报工具本身的模型调用不在本批。

### 8. 首页其余补齐项 — 过

- 进度读数：「做完 1 件，还剩 4 件；其中 2 块还没细分成小步」（追加 env 分支前，
  evidence/c1-panel.json）→ 追加后「做完 1 件，还剩 5 件；其中 3 块还没细分成
  小步」，两态都与夹具图同源函数一致（remainingOf 口径：模块行四状态也逐字一致）。
- 「建一张项目图」按钮：l4a-b（空图工作区）新会话的开场出现 NoGraphCard
  （aria-label 还没有项目图），卡内按钮逐字「建一张项目图」，提示行「在对话里发
  /wish：主 Agent 先看一遍这个项目再接手。」（evidence/c8-card-buttons.json）。
  卡片显示一次后写本机记录键 `glm-hourness.nograph.v1:<ws-b>`（5 秒后抑制再显）；
  验证时删过一次该键重显——按钮的路由与 M3 WishCard 同一条路（把 `/wish ` 写进
  输入框），本批未点击执行。
- 「说重点」折叠词：循环板 env 条目的 `PlainDetails`，summary「讲细点」点击展开，
  summary 变「说重点」且内容可读（「为什么有它：改完文件马上知道有没有新问题」
  与五条它自己的规矩）；再点「说重点」折回，`details.open=false`、summary 回
  「讲细点」——折起与展开同一控件往返成立（evidence/c4-loops-env-expanded.json、
  c8-fold2.json）。

## 红线与异常

- 红线零触碰：无 CDP 输入合成、无系统输入注入、无置顶、无抢前台、无
  Page.bringToFront；点击全走 `el.click()`；人的进程、鼠标键盘、`~/.dsh` 未碰；
  主检出只写了本任务目录与 `.llm/desktop-l4-a/`。
- 异常两起，都已定位：
  1. 开跑前 `check32770.ps1`（旧版，全进程扫描）报 `dialog32770=True`——查明是
     一闪而过的他人进程对话框（find-32770.ps1 复扫为 0，本实例两个顶层窗均非
     #32770），旧脚本判据过宽，已收紧为只认自己 pid 的 #32770；无确认框事件。
  2. 指标板首算空窗（读侧文件级窗口过滤，见第 3 项）。
- 实例全程未遇自动更新（desktop-out.txt 无 `Executing:`）。

## 收尾

- 第一次收场（为指标板重算重启，见第 3 项）：23:32:26 经浏览器 websocket 发一次
  `Browser.close`，不等回应不重发；5 秒轮询第一次采样（23:32:26）即
  `alive=False`——秒级退出，无 `#32770` 确认框，无进程残留。
- 第二次启动 23:32:45（pid 26168）。23:34:45 发一次 `Browser.close`，23:34:50
  轮询 `alive=False`——约 5 秒退出，无 `#32770` 确认框。
- 端口：9361 无 LISTENING（仅客户端侧 TIME_WAIT 残余，自行消散）。
- 进程：全部 DeepSeek Harness 进程数为 0，无任何实例残留（人的主实例本就未运行，
  全程未碰）。
- 桌面锁：23:35 用 acquire 输出的 token release，exit 0，
  `.llm/desktop-lock/owner.txt` 已删（lock-release.txt）。
- scratch 根目录 `%TEMP%\glm-hourness-l4a-20261202` 保留（含夹具、view.json、
  user-data-dir 本机记录与证据期望值，是本记录多处引用的事实源；与前几个桌面
  车道同例，lane 一次性目录在临时区，不清理）。
- 控制台总数（两段）：run1（54688，约 57 分钟）ingest 噪音 20,920 条、events
  流失败 345 条、其余 0；run2（26168，约 2 分钟）ingest 61 条、其余 0。零异常、
  零本包错误。

## 产物

- 记录：`.agents/tasks/desktop-l4-a/progress.md`（本文件）。
- 截图：`.llm/desktop-l4-a/shots/`（c1-home-current.png、c2-single.png、
  c2-split.png、c2-split-selected.png、c5-loops-board-full.png、
  c3-metrics-board.png）。
- DOM 证据：`.llm/desktop-l4-a/evidence/`（c1 面板全文、c2 两种宽度几何与联动、
  c4 循环板 env 条目展开、c5 循环板页、c7 插件页与 operate 行、c8 建图按钮与
  折叠、expected-board.json、board-compare.json、setwindowpos-1..6、
  window-inventory/rects、check32770-practice、dialog-owners）。
- asar 抽取：`.llm/desktop-l4-a/asar/`（config-catalog.md 的
  §dsh-client-ui-settings-account 与该行包的 src/、package.json、lib/index.js）。
- CDP 台账：`.llm/desktop-l4-a/cdp-log.jsonl`（每步方法）、console-log.jsonl
  （全程控制台采集）、last-eval.json、各 eNN-out.json。
- 夹具期望值：scratch 根 `expected.json`（userView 单/分栏/选中、progressLine、
  moduleRowText、quotaWait、timeoutLines）与 `expected-board.json`（指标板全组）。
