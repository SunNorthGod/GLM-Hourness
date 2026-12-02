# 桌面冷火：02:30 夜间巡检投递到冷会话（desktop-cold-fire）

车道 zc/desktop-cold-fire，2026-12-03。主检出 main `4f1bf1a`（HEAD
`4f1bf1aa0f380c10d39298b9f876f37aab9a118c`，2026-12-03 00:40:43 +08:00），工作树干净
（`git status --porcelain --untracked-files=no` 为空）。`packages/glm/dist/build-info.json`
与 `packages/hourness/dist/build-info.json` 的 `commit` 均为 `e365afa`（`dirty: false`），
**不等于 HEAD**——按任务书该条豁免（HEAD 比 dist 多几笔只改文档的提交），记明于此。
零代码改动；本目录与 `.llm/desktop-cold-fire/` 是本车道仅有的两处主检出写入。

## 结论一句话

**投了，回合也开了。** 02:30 的夜间巡检时间条目由 DSH 宿主定时服务在
`deliveredAt = 2026-12-02T18:30:00.121Z`（本地 02:30:00.121，+08）投进冷会话
`session-b9ee3922-bb6a-46ec-bf03-5cdc544960c2`（投递前该会话不在任何进程里开着，
transcript 只有会话头一行），回合 1 于 02:30:00.106 开始，第一次模型调用
（glm-zcode/glm-5.3-flash）在 02:30:00.216 按「还没登录 GLM」失败，回合
02:30:00.218 以 error 收场——与任务书的预期收场一致。会话 UI（对话页签）里
叫醒渲染成「自动化任务 · 02:30」折叠卡，展开即叫醒全文；其下是「处理失败」卡。

附带发现（夹具构成的边界，非产品缺陷）：目标会话的 agent 在投递瞬间被宿主复活
创建，design 行 `alignOnCreation`（src/design/index.ts:376-393,612，review R4）
随创建删掉了持有者记录（该会话从未跑过 /wish、模式 off）——循环板从此读不到
holder，02:30:00.059 起为 `none/mode-off`，02:31:52 按 `no-holder` 把四条 DSH 提醒
全部删除。所以循环板自己没有记下这一次投递（无 `loop-done delivered`、条目仍显示
「还没跑过」，下一时刻顺延到 12-04 02:30），叫醒的对账（wake 对账、wake-failed 纠正）
也没有发生。真实的 /wish 主 Agent 会话（模式 on）不在此列；本批按红线不能打 /wish，
故用种子记录走到这一步，把边界实测了出来。

## 环境

- 装机桌面版：0.2.2-rc.5（`DeepSeek Harness.exe` FileVersion；`resources/app.asar`
  209,083,008 字节，mtime 2026-11-18T11:34:12Z，与前两批逐字节一致，批次全程未变，
  `desktop-out.txt` 无 `Executing:` 行，只有一次「Checking for update / not available」）。
- 桌面锁：exit 0，token 前 8 位 `28d3f6a7`（holder `zc/desktop-cold-fire`，00:46 取得）。
- scratch 根目录：`%TEMP%\glm-hourness-coldfire-20261203`（setup-coldfire.mjs 建自
  `.llm/desktop-l4-b0/setup-l4b0.mjs`；不复制凭证，`~/.dsh` 全程未读未写；onboarding
  预置同前两批：`cordis.patch.yml` 的 `ui-settings-account` step done/skipped；operate
  行启用；agent-default-model glm-zcode/glm-5.3-flash/low；danger-full-access）。
  与 l4b0 配方的差异：profile 名 `dsh-profile-coldfire`、工作区标题 `coldfire-a/b`、
  ws-a 预建空 `docs/graph` 目录（持有者记录的项目键要经 realpath 解析）。
  scratch 内的 `dsh-home/.anonymous-user-id`、`dsh-home/.credentials.yaml` 是宿主
  自己生成的设备身份文件（非复制），批次全程未读未改。
- CDP 端口：9361（起实例前 netstat 确认空闲）。
- 标记参数：`--glm-hourness-coldfire`；独立 `--user-data-dir` 与 `DSH_HOME`（scratch 内）。
- 实例：run1 pid 16636（00:47:15 起）、run2 pid 59868（00:53:32 起）、run3 pid 55496
  （00:59:49 起，批次主要时间在 run3）。均为隐藏主窗口启动，`document.hidden` 全程 true
  （挪窗在屏后仍为 true，同前两批）。

## 目标会话规则的代码依据

- `src/operate/index.ts:330-360`（`handOver` → `loopsService.contribute`，三条时间条目
  交循环板）与 `src/operate/entries.ts:44-55`（`operate.patrol`：`when {kind:'daily',
  time:'02:30'}`、`tell-main`、`wake: true`）。
- `src/loops/bind.ts:78-81`（`timeEntries`：tell-main 且非 event/command 的时间条目各成
  一条 DSH 提醒）、`:264`（目标会话 = `holder.session`）、`:395-407`（`create`：
  `schedule.create({ title, prompt, timing, target: { kind: 'session', sessionId: session } },
  session)`，explicit session 目标，不用宿主默认的 new_once）。
- 主 Agent 会话由持有者记录定：`src/loops/holder.ts:108-111`（`holderRecordFor` →
  `holderFileOf(holderHome(ctx), dir)`）；`src/graph/main-agent-holder.ts:37-57`
  （项目键 = realpath(graphDir) 的 sha256 前 16 hex，graphDir = 图行的
  `dirFor(projectRoot)` = `<projectRoot>/docs/graph`，src/graph/index.ts:97 +
  src/graph/tools.ts:68-71；记录落在 `<DSH_HOME>/glm-hourness/main-agent/`，
  src/shared/data-home.ts:75-77）；记录形状 `src/shared/holder-record.ts:10-29`。
- 会话开着时模式判定挡在前面：`src/loops/holder.ts:133-149,162-164`（会话在本进程
  开着且主 Agent 投影读到 off → holder `none/mode-off`，提醒不建）；不在本进程（冷）
  → `unknown` → 记录作准 → holder `ok`。这也是「冷会话」在本代码里的可操作定义：
  `deliver.ts:241-248` 的 `agentsOf(ctx)?.get(session)` 拿不到、要经
  `sessionController.resolveAgent` 复活才算得着。
- DSH 到点投递由宿主做（rc.1 dsh-schedule：`createUserMessage(source kind 'schedule')`
  + `agent.followup` + `sessions.flush` 确认；投递经 `resolveAgent` 复活冷会话，
  `src/loops/deliver.ts:151-175` 注释引 schedule:1576）。板侧兜底投递：`bind.ts:62`
  `NOT_DELIVERED_MS` 5 分钟、`:492-559` `afterDue`。
- 板侧对账：`src/loops/run.ts:1245-1286`（`reconcileWakes` → `loop-wake-failed`）。
- 记录落盘：项目指标流水 `ws-a/.llm/metrics/events-<UTC 日>.jsonl`（`loop-*` 事件）；
  板状态与视图 `ws-a/.llm/loops/state.json`、`view.json`（src/loops/store.ts:85-104）；
  DSH 定时任务存储 `<DSH_HOME>/storages/schedule.json`（rc.1 dsh-schedule
  `storageDomain.open`，table tasks，实测文件）。

## 夹具

- 持有者记录（代替 /wish——红线禁往 composer 写字）：
  `dsh-home/glm-hourness/main-agent/5be296eda6d8a8c0.json`，`{version:1,
  sessionId: session-b9ee3922…, graphDir: <ws-a>/docs/graph,
  since: 2026-12-02T16:57:48.400Z, commandId: coldfire-fixture: …}`，形状同
  `holderRecordOf`；写法 `holder-record.mjs`（键算法与 src 同源）。
- 目标会话：`session-b9ee3922-bb6a-46ec-bf03-5cdc544960c2`——run1 开机时宿主自己在
  coldfire-a 工作区建的会话，从未发过话（红线禁输入），落盘于
  `dsh-home/sessions/--…-ws-a--/session-b9ee3922…/`。工作区标签 coldfire-a。
  项目图：ws-a/docs/graph 一个 goal（human 提议即批准、doing），真引擎写
  （seed-graph.mjs），目的只是让首页面板出全脚手架。

## 工具脚本与红线 grep

`.llm/desktop-cold-fire/`：setup-coldfire.mjs、start.ps1、cdp.mjs（复用 l4b0 原件，
只用 Runtime.evaluate / Page.captureScreenshot / Page·Runtime·Log.enable /
Target.getTargets(HTTP) / Browser.close 一次）、holder-record.mjs、set-default-ws.mjs、
seed-graph.mjs、poller.mjs（30 秒一拍观察器）、watch-storage.mjs（schedule.json
只读快照器）、dump-transcript.mjs（会话 transcript 的多帧 zstd 解包）、
check-installed-version.ps1、check32770.ps1、stop-monitor.ps1、stop-lane-tools.ps1、
list/move/raise/restore/show-window*.ps1、dump-procs.ps1（复用前两批原件）、
probe/j-*.js（页面内只读/页面内点击的 eval 脚本）。
对整套 `grep -n "Input\.\|bringToFront\|SetForegroundWindow\|HWND_TOPMOST\|SendInput\|
SendKeys\|mouse_event\|PostMessage" *.mjs *.ps1 probe/*.js` 输出为空（grep-redline.txt，
多次复查均 exit=1）。点击全部页面内 `el.click()`/`dispatchEvent`；窗口操作只对自己
实例（pid 55496）的窗口、带 NOACTIVATE 旗标（SW_SHOWNOACTIVATE + SetWindowPos
SWP_NOACTIVATE + HWND_TOP 抬 z 序一次，截图用）。

## 经过（时间线，本地 +08）

- 00:46 取锁；00:47:15 run1 起。开机面板可达、onboarding 预置生效，宿主自建
  coldfire-a 会话 b9ee3922（sessions/ 落盘确认）。
- 00:50:30 写持有者记录（会话当时开着）→ 板拍后 holder `none/mode-off`（提醒不建，
  holder.ts:162-164 的设计行为）。
- 00:51 种最小项目图；view.json 三条时间条目在列，`operate.patrol`
  `next: 2026-12-02T18:30:00.000Z`（= 本地 12-03 02:30）。
- 00:53:27 `Browser.close`（一次）→ 5 秒内退出、无 #32770；00:53:32 run2 起：宿主
  恢复 coldfire-a + b9ee3922 → design 行 `alignOnCreation` 随 agent/created 删掉
  记录（`design.holder-moved {how:'lapsed'}` 16:53:37Z 入流水；00:55 文件消失实测）。
  切到 coldfire-b 工作区（宿主为 ws-b 自建 e76d8561）也不行：切工作区不卸 ws-a
  会话的 agent，holder 仍 `mode-off`（00:58:37 实测）。
- 方案修正：关机时让 coldfire-b 当活动工作区 + workspace.json 的
  `defaultWorkspaceId` 改指 ws-b（set-default-ws.mjs，scratch 数据改动）。
  00:59:28 `Browser.close`（一次）→ 秒退、无 #32770；00:59:49 run3 起：开机只恢复
  coldfire-b + e76d8561，b9ee3922 保持冷态，记录在盘上存活。
- 01:00:52 板拍 holder `ok`（session b9ee3922），四条提醒绑成（`loops.unsynced-daily`、
  `operate.morning`、`operate.weekly`、`operate.patrol`，全部 target 该冷会话）。
  `schedule.json` 落盘四条任务；夜间巡检行：`循环板 · 夜间巡检`、daily
  02:30:00 Asia/Shanghai、`scheduledAt 2026-12-02T18:30:00.000Z`、
  prompt = 「Loop board: operate.patrol (default of dsh-hourness). Change it on the
  loop board, not here.」+「Scheduled patrol (hourness). Call hourness_report with
  kind "patrol". For each finding that is planned work, act on it or dispatch it;
  keep matters for the person for your next batch. Do not write files.」
- 02:05 / 02:26 两次投递前快照：任务页 DOM「循环板 · 夜间巡检｜每天 02:30 下次计划
  时间：12月3日 02:30（28 分钟后 → 4 分钟后）」、transcript 仍只有会话头一行、
  holder ok、bindings 4。02:26:18 起 poller 每 30 秒一拍（poll1–poll25）。

## 02:30 时间线（全部时刻为实测，本地 +08；源：schedule.json 回执、
transcript、`ws-a/.llm/metrics/events-2026-12-02.jsonl`、removed-tasks.jsonl、
poll.jsonl、watch-storage.jsonl）

- 02:26:18–02:29:48 poll1–8：一切未变（events 12 行、holderLine 无、view 27 条目）。
- 02:30:00.000 定时刻（occurrence_at）。
- 02:30:00.027 `session {}` ——宿主复活冷会话（resolveAgent，agent 创建）。
- 02:30:00.059 `loop-holder none/mode-off` ——design 行的 R4 清理已在创建路径里删了
  持有者记录；循环板这一拍读到的 holder 已是 none。
- 02:30:00.072 `design.holder-moved {how:'lapsed', from: b9ee3922}` ——记录删除事件。
- 02:30:00.104 叫醒消息 splice 进复活会话的 inbox（target next-turn，
  source kind "schedule"，messageId `dcae3323-6bf4-4f0f-bc1b-7eaeb1493975`）。
- 02:30:00.106 `turn/start`（turn 1）——回合开始。
- 02:30:00.121 宿主回执 `deliveredAt`（flush 确认后落 schedule.json；快照器
  02:30:03.4 抓到，hasDelivery=true）。
- 02:30:00.198 `user/message` append——叫醒文字逐字：
  `[SCHEDULE REMINDER BATCH]\nThis is a scheduled message from the user\nreminders_json:
  [{"schedule_id":"schedule-9c335914-6eb3-4f47-a185-ab8bb3684862",
  "occurrence_at":"2026-12-02T18:30:00.000Z","reminder_prompt":"Loop board:
  operate.patrol (default of dsh-hourness). Change it on the loop board, not here.\n
  Scheduled patrol (hourness). Call hourness_report with kind \"patrol\". For each
  finding that is planned work, act on it or dispatch it; keep matters for the person
  for your next batch. Do not write files."}]`
- 02:30:00.216 `llm {turn:1, step:1, glm-zcode/glm-5.3-flash, ms:12, fin:error}` ——
  第一次模型调用失败（未登录，凭证库为空）。
- 02:30:00.218 `turn/end {end:'error'}`，错误逐字：「还没登录 GLM：点输入框下方的
  GLM 按钮登录；glm-zcode: not logged in — run /glm-login (the credential store is
  empty)」，code UNKNOWN。
- 02:30:18 poll9：流水 12→18 行（投递与回合的记录）；02:30:48 poll10 同。
- 02:30:52.200 板拍 holder `none/no-record`（记录已不在）。
- 02:31:52.198–.258 板第二拍：四条 DSH 提醒按 `no-holder` 删除
  （`loop-task-delete` ×4，`deleted:true`，含 `operate.patrol schedule-9c335914`）；
  `removed-tasks.jsonl` 同秒四行；bindings 清空。宿主向会话 splice 四条
  `[SCHEDULE CHANGE] change: deleted` 告知（transcript seq 21–24）。
- 02:33 view.json：`operate.patrol` `next` 顺延为 `2026-12-03T18:30:00.000Z`
  （12-04 02:30）；holder 行「还没有主 Agent：在输入框打 /wish」。条目本身没有
  「上次跑过」——循环板没有记下这次投递（投递回执的读取路径在 holder ok 之后，
  而记录在投递瞬间就被 R4 清理删了）。
- 02:34–02:39 UI 取证：把 ws-a 的会话从侧栏树打开（期间一次「新建会话」点击在
  coldfire-b 建了新空会话 8bf27be6——该会话的 composer GLM 徽章自动跑了一次
  /glm-status 命令，`glm.quota-read not-logged-in` 4ms，无模型请求；02:35:14 入
  流水）。目标会话 UI：「对话」页签下叫醒渲染为「自动化任务 · 02:30」折叠卡，
  展开后「这条通知触发了本轮回复。」+ 叫醒全文逐字；其下「处理失败 / 已注入上下文 /
  本轮运行失败 还没登录 GLM… / UNKNOWN」卡；页脚「1 轮 1 步」。
  截图 shots/coldfire-trace-0237.png（轨迹页签）与
  shots/coldfire-chat-expanded-0239.png（对话页签、卡展开）。
- 02:37:18 poll23 `wakeSeen=true`（卡展开后「Scheduled patrol」进页面文本）。
- 02:38–02:45 poll24–25 后 poller 到期自停；schedule.json 终态 0 任务。

## 循环板条目前后文本（view.json 的对应字段）

- 投递前（view-pre-0200.json / view-pre-0205.json）：`{id:'operate.patrol',
  title:'夜间巡检', state:'active', trigger:'time', next:'2026-12-02T18:30:00.000Z',
  when:'每天 02:30', does:'告诉主 Agent', from:'项目编排带来的 · 只能看'}`；无 last。
- 投递后（view-post-0233.json）：同条目 `next:'2026-12-03T18:30:00.000Z'`，仍无 last
  （没有「上次跑过」）；`holder.line = '还没有主 Agent：在输入框打 /wish'`。

## 红线与异常

- 红线零触碰：无 CDP 输入合成（Input.* 全程未用）、无系统输入注入、无置顶
  （TOPMOST）、无抢前台（SetForegroundWindow）、无 Page.bringToFront；点击全走
  页面内 DOM；`~/.dsh` 未读未写；人的进程、鼠标键盘未碰；窗口操作只对自己实例
  窗口且带不激活旗标；主检出只写了本任务目录与 `.llm/desktop-cold-fire/`；未
  build、未测试、未提交；`%TEMP%` 旧 scratch（l4a、l4b0）未碰；另一车道的探针
  进程（若出现）未碰。
- 异常两起，均已定位：
  1. run2 开机宿主删了夹具记录（design 行 alignOnCreation，R4 清理）——按代码定位
     后改用「关机前把活动工作区切到 ws-b + defaultWorkspaceId 指向 ws-b」绕开；
     它同时是本批的主要发现（见结论）。
  2. 截图一次 20 秒超时（窗口 z 序被人的窗口盖回，captureScreenshot 挂起）——重抬
     HWND_TOP（NOACTIVATE）后即返回；文本证据全走 DOM/文件，不受影响。

## 收尾

- 02:45 poller 到期自停（25 拍）；monitor 由 stop-monitor.ps1 停；watch-storage.mjs
  （pid 17932）由本车道精确按命令行停（evidence/stop-watcher.txt）。
- 02:46:09 `Browser.close` 一次（close-final.txt），之后每 5 秒 check32770.ps1 只读查
  pid 55496：**出现标题「DeepSeek Harness」、类名 #32770 的退出确认框**
  （close-final-watch-1.txt 起至 24 拍 ≈ 02:46:14–02:48 全部
  `ownDialog32770=True`）。按红线立即停手：不代点、不重发 Browser.close、不杀进程。
  成因与 DEVELOPMENT §1.1 L4 行记载一致——「空闲会话收件箱里排着的消息也算」：
  目标会话的 step mailbox 里存着四条 02:31:52 splice 进来的 `[SCHEDULE CHANGE]
  deleted` 告知（回合已以错误收场、会话空闲，无人消费），宿主关机前确认会被中断。
- 02:48 起状态：实例 pid 55496 带确认框存活，等人在框上点「退出」或「取消」；
  本车道不再动作。
- 桌面锁：**未释放**（按规矩等人点完确认框才算用完）。holder
  `zc/desktop-cold-fire`，token `28d3f6a7-6ae2-4ca1-859d-c2e1531b704c`（前 8 位
  `28d3f6a7`）；编排方在人点完确认框、实例退出核对后用
  `node scripts/desktop/lock.mjs release --token <完整 token>` 释放，或等申明印章
  6 小时过期自动判死接管。
- scratch 根目录 `%TEMP%\glm-hourness-coldfire-20261203` 保留（含全部证据原件、
  user-data-dir 本机记录；与前几个桌面车道同例不清理）。
- 控制台账（run1+run3 两段 console-log.jsonl，41,730 条）：已知宿主噪音 41,564
  （ws://127.0.0.1:9230/ingest 连接失败、dsh-app://app/plugins/events 周期失败），
  其余 166 条全部是 `Runtime.executionContextCreated`；0 异常、0 console 错误、
  0 条来自本仓两包代码。
- run3 全程无自动更新事件（desktop-out.txt 无 `Executing:`）。

## 产物

- 记录：本文件。
- 投递回执：`.llm/desktop-cold-fire/evidence/schedule-snap-0-pre.json`（投递前全文）、
  `schedule-snap-1-010122.json`、`schedule-snap-2-023003.json`（回执：
  deliveredAt/messageId/targetSessionId/prompt 逐字）、`schedule-snap-final-0240.json`
  （删除后 0 任务）。
- 会话原文：`evidence/transcript-pre.jsonl` / `transcript-pre-0205.jsonl`（仅会话头）、
  `transcript-post-0232.jsonl`（25 行全文）、`transcript-key.txt`（turn 起止与错误）、
  `transcript-wake.txt`（叫醒 splice + user/message 逐字）、`transcript-splices.txt`
  （四条 SCHEDULE CHANGE deleted）。
- 循环板：`evidence/b9-bindings-out.json`（holder ok + 四绑定）、`state-pre-0205.json`、
  `state-post-0233.json`、`view-pre-0200.json`、`view-pre-0205.json`、
  `view-post-0233.json`、`removed-tasks-post-0233.jsonl`（四行 no-holder）、
  `journal-post-0231.txt`、`journal-final-tail.txt`、`poll.jsonl`（25 拍时间线）、
  `watch-storage.jsonl`。
- UI：`evidence/b10-*`（任务页三条+一条在列）、`b12-tasks-0226-out.json`、
  `b13-where2-out.json`（任务页「没有已开启的自动化任务」）、`b14-conv-out.json`、
  `b15-body-all-out.json`、`b16-body2-out.json`、`b17-body-out.json`（卡展开后全文）、
  `shots/coldfire-trace-0237.png`、`shots/coldfire-chat-expanded-0239.png`。
- 工具与台账：`.llm/desktop-cold-fire/`（脚本、grep-redline.txt、setup/start/close
  日志、console-log.jsonl、cdp-log.jsonl、close-watch-*.txt）。
