# 桌面 L4 第二批可行性探针:只走页面内 DOM 接口起一个回合(desktop-l4-b0)

车道 zc/desktop-l4-b0,2026-12-03。主检出 main `77e43ab`,工作树干净
(`git status --porcelain --untracked-files=no` 为空)。`packages/glm/dist/build-info.json`
与 `packages/hourness/dist/build-info.json` 的 `commit` 均为 `e365afa`(dirty: false),
不等于 HEAD——本探针按任务书豁免该条(HEAD 比 dist 多几笔只改文档的提交),记明于此。
零代码改动;本目录与 `.llm/desktop-l4-b0/` 是本车道仅有的两处主检出写入。

## 结论一句话

**能。** 只走页面内 DOM 接口(无 CDP `Input.*`、无系统输入、不按 Enter),能把一句话
送进隔离实例 rc.5 桌面版的会话并起一个回合;两条页面内 DOM 路都成立——
`document.execCommand('insertText')`(路 A)与 `dispatchEvent(new InputEvent('beforeinput'))`
(路 C),发送用 `el.click()`。没有凭证,回合按预期以鉴权失败收场,失败卡片文字完整可读。

## 环境

- 装机桌面版:0.2.2-rc.5(exe FileVersion;`resources/app.asar` 209,083,008 字节、
  mtime 2026-11-18T11:34:12Z,与第一批逐字节一致,批次全程未变;
  `desktop-out.txt` 无 `Executing:` 行,只有一次「Checking for update / not available」)。
- 桌面锁:exit 0,token 前 8 位 `c57bcba0`(holder `zc/desktop-l4-b0`);
  收尾 release exit 0。
- scratch 根目录:`%TEMP%\glm-hourness-l4b0-20261203`(setup-l4b0.mjs 建自第一批
  setup-l4a.mjs,仅改 profile 名与 patch 头注释;不复制凭证,`~/.dsh` 全程未读未写;
  onboarding 预置同第一批:`cordis.patch.yml` 的 `ui-settings-account` step done;
  operate 行启用;agent-default-model glm-zcode/glm-5.3-flash/low;danger-full-access)。
- CDP 端口:9361(起实例前 netstat 确认空闲;收尾后仅客户端 TIME_WAIT,无 LISTENING)。
- 标记参数:`--glm-hourness-l4b0`;独立 `--user-data-dir` 与 `DSH_HOME`(scratch 内)。
- 实例 pid 21728,00:20:xx(本地)启动,主窗口原样隐藏,`document.hidden` 全程 true。

## 脚本与红线 grep

`.llm/desktop-l4-b0/`:第一批八个脚本原样复制(cdp.mjs、show/move/raise/restore-window、
check32770、stop-monitor、list-windows、window-rects),改两处——setup-l4b0.mjs(profile 名、
patch 头注释)、start.ps1(`--glm-hourness-l4b0`)。探针 JS 在 `.llm/desktop-l4-b0/probe/`:
p01 普查、p02 新会话、pz-prepare 基线准备、pa1/pa2 路 A(execCommand,pa2 带 0/300/1000/
3000/6000ms 时点快照)、pb1 路 B(原生 setter,带形状前提检查)、pc1/pc2 路 C(beforeinput,
pc2 带基线门)、p20 发送、p21 会话流快照、p22 任意串查流、dump-procs.ps1 收尾进程转储。

改完后对整套 `grep -n "Input\.\|bringToFront\|SetForegroundWindow\|HWND_TOPMOST\|SendInput\|SendKeys\|mouse_event\|PostMessage" *.mjs *.ps1`
输出为空(exit=1,无匹配)。CDP 只用了 Runtime.evaluate、Page.captureScreenshot、
Page/Runtime/Log.enable、Target.getTargets(HTTP /json/list)与一次 Browser.close;
点击全部页面内 `el.click()`;窗口操作只对自己实例(pid 21728)的窗口。

## composer 与发送按钮的 DOM 形状(rc.5 实测,本批新数据)

- composer:`div[contenteditable="true"][role="textbox"]`,class `GRgSLq_input`,
  placeholder/aria-label「描述你想要构建的内容, / 调用指令, @ 文件或对话」。
  **rc.5 是 contenteditable DIV**——rc.3 的记录(plain DIV,contenteditable=false,
  `.agents/tasks/desktop-l4-new/progress.md`)已过时。
- 发送按钮:`button[aria-label="发送消息"]`(class `GRgSLq_primary`),原生 `disabled`
  属性(无 aria-disabled);空 composer 时 disabled=true。
- 编辑器内容结构:composer 内 `P > SPAN`。

## 三条路 × 两条件结果矩阵

| 路 | hidden(实例原样,主窗隐藏) | 在屏(show+挪+抬 z 序,document.hidden 仍 true) |
| --- | --- | --- |
| A `execCommand('insertText')` | **成** | **成**(时序逐帧同 hidden) |
| B 原生 value setter + input 事件 | N/A:composer 非 input/textarea,任务书前提不满足 | N/A(同) |
| C `InputEvent('beforeinput')` | **成** | **成**(同 hidden) |

### 路 A(execCommand)读数(pa2 时点快照,hidden 与在屏各一次)

- 注入前:composer 空、按钮 disabled=true。
- `execCommand('insertText', false, 'l4b0 探针:测一句话能不能进会话起回合')` 返回 true。
- 时点读数(hidden 与在屏完全一致):t0(≈50ms)文本仍空、按钮仍禁用;
  **t300(≈300ms)文本全量在(composerTextMatches=true)、按钮 disabled=false**;
  t1000/t3000/t6000 稳定。即 flush 延迟 50–300ms,两条件无差别。

### 路 C(beforeinput)读数(pc2,带基线门,hidden 与在屏各一次)

- 基线门:composer 空、按钮禁用才派发(残留场合明确 skip,见「残留」节)。
- `dispatchEvent(new InputEvent('beforeinput', {inputType:'insertText', data:…, bubbles, cancelable}))`
  → **notCanceled=false:应用 preventDefault 接管了编辑**(编辑器监听 beforeinput 并自管状态)。
- 400ms 读数:composer 文本=注入文本(`l4b0 探针C:beforeinput路`)、按钮 disabled=false;
  2000ms 稳定。

### 路 B(N/A 记录)

composer 是 contenteditable DIV,`el.tagName` 既非 TEXTAREA 也非 INPUT,原型 setter 路
的前提不存在(hidden、在屏各记一次,probe/pb1-setter.js 返回 notApplicable + 形状)。

## 起回合的端到端判据读数(路 A hidden 首次发送;其余四次同构)

1. 发送前:按钮 disabled=false(注入翻转后),composer 文本=探针文本逐字。
2. `el.click()` 发送按钮(页面内;不按 Enter)。
3. 约 10 秒后读流:
   - **会话流出现这条用户消息(逐字)**:「l4b0 探针:测一句话能不能进会话起回合」,
     元素链 SPAN`_plainRun_fbulu_6` → SPAN → SPAN`_2STzOG_root` → **DIV`_bubble_1sgyj_1`**
     → DIV`LOmM4q_userStack` → DIV`LOmM4q_userRow`(用户消息气泡);侧栏出现同名会话条目。
   - **回合开始且以预期鉴权失败收场**,出错卡片文字:
     「处理失败」/「已注入上下文」/「本轮运行失败 还没登录 GLM:点输入框下方的 GLM 按钮
     登录;glm-zcode: not logged in — run /glm-login (the credential store is empty)」/ UNKNOWN;
     页脚「1 轮 1 步」。这就是「拿不到项目令牌时失败即停的界面呈现」(HANDOFF §5 第 26 条
     只在 L2 覆盖的路径)的桌面版实录。
   - **composer 清空、发送按钮回到 disabled=true**。
4. 五次发送(路A-hidden、路A残留-hidden、路C-hidden、路A-在屏、路C-在屏)五个回合,
   全部同构成立;证据:watch1-4.json、watch2.json、p22-routeC-stream.json(「2 轮 2 步」)、
   pa2-onscreen 链后的 send4、p22-onscreen-C.json(00:32 卡片)。
5. 截图 `shots/b0-onscreen.png`:两条探针消息 + 两张「处理失败」卡片 + composer 空 +
   按钮灰色禁用态,全部可见。

## hidden 与在屏两种条件的差别

- 实例原样启动即 `document.hidden=true`。经 `show-main-window.ps1`(SW_SHOWNOACTIVATE +
  SetWindowPos)与 `raise-window.ps1`(HWND_TOP + SWP_NOACTIVATE)挪窗在屏后,
  **`document.hidden` 仍为 true**(外部挪窗不触发 Electron 可见性事件,与第一批一致);
  「在屏条件」实为「窗口在屏 + document.hidden=true」的混合态。真正的 hidden=false 在本批
  红线下不可达(禁 Page.bringToFront 与 SetForegroundWindow,应用无页面内「显示窗口」入口)。
- 注入、flush 时序、发送、回合在两条件下逐帧一致:**页面内 DOM 注入路径完全不依赖窗口
  可见性**。
- 条件差别只在截图:窗口被人的窗口遮住时 `Page.captureScreenshot` 挂起(实测一次 20 秒
  超时),抬 z 序后立即返回(121,804 字节);批次其余读取全走 DOM,不依赖截图。

## 发现(供后续车道)

1. **旧结论不适用于页面内 DOM 路**:rc5-rebaseline 的「composer 文本注入只进 DOM 不进
   应用状态」实测的是 CDP `Input.insertText`(合成输入);本批两条页面内 DOM 路都进了
   应用状态(按钮 disabled→enabled 为判据)。DEVELOPMENT §1.1 L4 行「composer 注入实测
   进不了应用状态(rc.5)」一句对「页面内 DOM 路」不成立,建议下次改文档时把该句的
   适用范围收窄到 CDP 合成输入(本批不改文档)。
2. **flush 延迟**:execCommand 同步返回 true,但 DOM 文本与按钮翻转在 50–300ms 后才可见
   (hidden 一样)。同步快照会误判「没进去」;判据读取要么带延时,要么等按钮翻转。
3. **残留行为**:注入未发送的文本跨「新会话」保留在 composer(编辑器状态不随会话切换
   重置);hidden 下 `execCommand('selectAll')+'delete'` 清理 4 秒不 flush,可靠的复位
   手段是把残留发送掉(发送后必清空、按钮必回禁用)。
4. 控制台:全程 3,358 条事件——noise 3,286(两类已知宿主噪音:ws://127.0.0.1:9230/ingest
   连接失败、dsh-app://app/plugins/events 5 分钟失败),real 72 条全部是
   Runtime.executionContextCreated;**0 异常、0 console 错误、0 条来自本仓两包**。

## 红线与异常

- 红线零触碰:无 CDP 输入合成、无系统输入注入、无置顶(TOPMOST)、无抢前台、无
  Page.bringToFront;点击全走 `el.click()`;`~/.dsh` 未读未写;人的进程未碰;主检出
  只写了本任务目录与 `.llm/desktop-l4-b0/`;未 build、未测试、未提交。
- 异常一起(非红线、非本车道):收尾巡查发现 DeepSeek 进程数一度为 3(均非本实例
  pid 树),复查只剩 1 个(pid 20120),命令行为
  `bin.js --profile probe-full --patch %TEMP%\glm-hourness-probe-2026-12-02T16-19-47…\probe.patch.yml "Reply done."`
  ——**另一条车道的无头探针**,与本实例无关,按红线不碰,转储留证
  `.llm/desktop-l4-b0/residual-procs.txt`;其后该进程也自行退出,全机归零。

## 收尾

- 00:33:26(本地)经浏览器 websocket 发一次 `Browser.close`,不等回应不重发;
  5 秒后第一次采样即 `alive=False`(pid 21728),六次采样一致;无 `#32770` 确认框、
  无自有顶层窗口;user-data-dir 无 lockfile/Singleton 残留;9361 无 LISTENING。
- 全机 DeepSeek Harness 进程数归零(00:35 前后);人的主实例全程未运行、未碰。
- 桌面锁:token `c57bcba0…` release exit 0。
- scratch 根目录 `%TEMP%\glm-hourness-l4b0-20261203` 保留(与前几个桌面车道同例:
  lane 一次性目录在临时区,含 user-data-dir 本机记录与会话数据,不清理)。

## 产物

- 记录:本文件。
- 探针脚本:`.llm/desktop-l4-b0/probe/`(p01–p22、pz、pa/pb/pc、dump-procs.ps1)。
- 截图:`.llm/desktop-l4-b0/shots/b0-onscreen.png`(在屏状态全貌:两条探针消息、
  两张失败卡片、composer 空与按钮禁用态)。
- 判据读数 JSON:`.llm/desktop-l4-b0/`(e01-out/e01-onscreen 普查、pa1-hidden、
  pa2-hidden/pa2-onscreen 时点快照、pb1-hidden/pb1-onscreen、pc1-hidden、
  pc1-hidden-clean、pc2-hidden/pc2-onscreen、prep-*(基线)、send2–send5、
  watch1-1..4、watch2、watch3、watch5、p22-routeC-stream、p22-onscreen-C、
  showwin-b0、raise-b0、close-watch-1..6、residual-procs、cdp-log.jsonl、
  console-log.jsonl)。
