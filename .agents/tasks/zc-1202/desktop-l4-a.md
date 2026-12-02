# 桌面 L4 第一批：不依赖登录的面板项（desktop-l4-a）

本批次只做桌面版（隔离实例）上不依赖模型、不依赖 GLM 登录态的核对。零代码改动；产物是记录与证据。规矩以 `docs/DEVELOPMENT.md` §1.1 的「L4 桌面版」行为准，本任务书只摘与本批次有关的部分；两者有出入以 DEVELOPMENT 为准。

## 红线（逐条照做，违反任何一条立即停手并在记录里写明）

- 只经自己实例的 `--remote-debugging-port` 走调试协议（CDP）。**不发**任何 CDP 鼠标键盘合成事件（`Input.dispatchMouseEvent`、`Input.dispatchKeyEvent`、`Input.insertText`），**不**注入系统级鼠标与键盘（不用 SendInput、SendKeys、UI Automation、按屏幕坐标点击、`mouse_event`、`PostMessage`），**不**置顶（不用 `HWND_TOPMOST`）、**不**抢前台（不用 `SetForegroundWindow`）、**不** `Page.bringToFront`（规则 `r-desktop-no-input`，`docs/rules/rules.json`）。点击只走页面内 DOM 触发（`Runtime.evaluate` 里的 `el.click()`、`dispatchEvent` 这类）。
- 人的桌面版进程一律不杀、不碰；人的 `~/.dsh` 不读不拷不写（本批次不需要任何凭证，不复制凭证文件）。需要往输入框里打字才能走到的步骤一律不做，在记录里写「桌面欠：<原因>」，不绕红线。
- 动实例之前先取桌面锁：`node scripts/desktop/lock.mjs acquire --holder zc/desktop-l4-a`，退出码 0 才动手；用完 `node scripts/desktop/lock.mjs release --token <acquire 输出的 token>`。不手建锁、不手写 `owner.txt`、不手动删 `.llm/desktop-lock*`。
- 主检出里除本任务目录（`.agents/tasks/desktop-l4-a/`）与 `.llm/desktop-l4-a/`（都被忽略或不入库）之外不写任何文件；不跑 `npm run build`、`npm test`、探针。
- 关闭：经浏览器 websocket 发**一次** `Browser.close`，不等回应、不重发；之后每 5 秒只读查一次自己实例的主进程是否还在、顶层窗口里有没有标题「DeepSeek Harness」、类名 `#32770` 的确认框（`EnumWindows`，不发输入、不改焦点）；出现确认框就停下，在记录里写明并交给编排方转告人；2 分钟没退出也停下报告。绝不杀自己实例之外的任何进程；自己实例的进程在 2 分钟后仍在也不杀，写明 pid 交编排方。
- 实例只用绝对路径的 `-Root`（2026-11-12 事故）。自己的 `--user-data-dir`、自己的 `DSH_HOME`、自己的 CDP 端口（建议 9361，先确认没被占用）、一个别人没有的启动参数标记（如 `--glm-hourness-l4a`）。
- 不发真实模型请求：不起任何会话回合。启动参数与环境变量照 `.llm/desktop-l4-bat/start.ps1` 的清法（剔除编辑器变量、`GIT_CONFIG_*`、`DSH_*` 后再设自己的 `DSH_HOME`）。

## 开工前核对

1. 主检出 `git status --porcelain --untracked-files=no` 为空；`packages/glm/dist/build-info.json` 与 `packages/hourness/dist/build-info.json` 的 `commit` 都等于 `git rev-parse --short=7 HEAD`。不等就停下报告，不要自己 build。
2. 记下装机桌面版版本（`%LOCALAPPDATA%\Programs\DeepSeek Harness\resources\app.asar` 的版本，或 `desktop-out.txt` 首行）；预期 0.2.2-rc.5。
3. 取桌面锁。
4. 装机版可能在任何时刻自动更新并用 `--updated /S --force-run` 重启自己，2026-11-17 一次更新杀掉了正在跑的隔离实例（`.agents/tasks/panel-l4-11-13/progress.md`「环境事件」）。遇到实例突然消失，先看 `desktop-out.txt` 末尾有没有 `Executing:` 一行，记下，再决定重起还是停。

## 隔离实例配方

沿用 `.llm/desktop-l4-bat/setup.mjs`（2026-11-18）的 scratch 树：`%TEMP%` 下的绝对根目录，`dsh-home/profiles/desktop/` 的 `package.json`（bundles 清单照抄）、`pnpm-workspace.yaml`、`cordis.yml`、`cordis.patch.yml`，`node_modules` 下两个指向主检出 `packages/glm`、`packages/hourness` 的 junction；`storages/workspace.json` 登记一两个 git 工作区；自己的 `user-data-dir`。改动三处：

- **不复制凭证**：删掉 setup.mjs 末尾复制 `credentials.json`、`device-mid.txt`、`.credentials.yaml`、`.anonymous-user-id` 的那一段。
- **onboarding 预置完成态**：rc.5 的 profile 键 `desktopNextOnboarding` 已不起作用，引导状态在客户端行 `@deepseek-ai/dsh-client-ui-settings-account`（rc.1 的 `reference/dsh-desktop-0.2.2-rc.1/dsh-web-app/cordis.patch.yml` 里 id 为 `ui-settings-account`，不带 config）的设备本地配置（字段 `version/step/purpose/process/completion`，见装机包里的 `docs/config-catalog.md` §dsh-client-ui-settings-account；`.agents/tasks/rc5-rebaseline/progress.md` 第 4 节第 2 条）。rc.5 的「继续」钮在 `document.hidden` 时禁用，靠点按走不完。装机包是 `%LOCALAPPDATA%\Programs\DeepSeek Harness\resources\app.asar`，仓库里没有 asar 库、`.llm/tmp-asar` 是 0.2.1-rc.3 的旧抽取：自己写一个只读抽取（asar 布局：开头 16 字节是四个小端 uint32，JSON 目录在偏移 16、长度是第四个，文件数据从 `8 + 第二个` 开始，每个文件按目录项的 `offset/size` 读），把 `docs/config-catalog.md` 的那一节和该行的包目录抽到 `.llm/desktop-l4-a/asar/` 读；按目录写明的形状把 `step` 预置成完成态——能经 patch 层的 config 预置就写进 scratch 的 `cordis.patch.yml`，只能落在设备本地文件就照包里读到的落点写。记录里写明预置了什么、依据哪一段。
- **operate 行启用**：patch 层保留 `- id: glm-hourness/operate` `disabled: false`（第 6 批落地后它出厂禁用，人还没有在自己的 profile 上启用）。

夹具（形状以源码为准，写夹具前先读对应源码，记录里写依据）：

- 工作区 A：git 仓，带一张小的项目图（`docs/graph/` 下几个节点：一个 doing、一个 blocked、一个 done，照 `docs/graph/nodes/*.json` 的形状抄，用 `node --experimental-strip-types --no-warnings scripts/graph/cli.ts` 在这个工作区里 propose 更稳）。
- 指标流水：`.llm/metrics/events-<日期>.jsonl` 与 `.llm/metrics-manifest.jsonl`（`src/metrics/writer.ts`、`src/metrics/read.ts`），放十来条已知种类、已知数字的事件。
- 循环板：`.llm/execute/drive.jsonl` 里的 `quota-wait` 行（`src/loops/view.ts` 的 `quotaWaitOfJournal`）与变更记录；`view.json` 由宿主自己写，不手写。
- 检查超时：`limits.jsonl`（`src/env/status.ts`）放两行，最后一行是现行上限。
- 接管扫描：`scan.json` 带 `entries`，`entries.md` 草稿（`src/bootstrap/entries.ts`、`src/bootstrap/present.ts`）。

## 工具（自己写，放在 `.llm/desktop-l4-a/`）

旧的 `.llm/desktop-l4-bat/cdp.mjs`、`.llm/l4rc3/cdp.mjs` 都用 `Input.*` 与 `Page.bringToFront`，**不能照搬**。写一个新的驱动，只含：

- `eval <file.js…>`：`Runtime.evaluate`（`returnByValue`、`awaitPromise`），同时收 `Runtime.consoleAPICalled`、`Runtime.exceptionThrown`、`Log.entryAdded`，已知宿主噪音（`ws://127.0.0.1:9230/ingest`、`dsh-app://app/plugins/events`）单独计数。
- 点击：页面内找元素（按精确文本或选择器）后 `el.click()`；只响应 pointerdown/mousedown 的控件用 `dispatchEvent(new PointerEvent(...))`、`new MouseEvent(...)` 在页面内补；都不通就记「桌面欠」。
- `shot <file.png>`：`Page.captureScreenshot` 带 20 秒超时。窗口被遮挡时它不返回（rc.3、rc.5 都如此）；试一次 `SetWindowPos` 带 `SWP_NOACTIVATE` 把自己实例的窗口挪到屏幕上不与人窗口重叠的位置再截一次，结果（成或不成）写进记录——DEVELOPMENT 把这一步标为「推断，待下批桌面批次实测」，本批次就是那下批。缩放窗口同理（需要改宽度时）。文本判定一律走 DOM 读取，截图只是补充。
- `close`：一次 `Browser.close`。
- `#32770` 巡查与「主进程是否还在」的小脚本（PowerShell 加 `EnumWindows`）。

写完先对整套脚本 `grep -n "Input\.\|bringToFront\|SetForegroundWindow\|HWND_TOPMOST\|SendInput\|SendKeys\|mouse_event\|PostMessage"`，结果为空才运行；把 grep 输出贴进记录。

## 核对项（每项：夹具 → 触发 → DOM 证据 → 判定；过 / 不过 / 桌面欠）

1. **起实例与面板可达**：侧栏「项目图」页签挂载，首页（「正在做」）文本可读；控制台除已知噪音外 0 错误、0 条提到 `glm-hourness`/`dsh-hourness`/`dsh-glm-zcode`。这一项不过，后面的项都不用做，先报告。
2. **用户图面板两种宽度**（HANDOFF §8 用户图行「桌面版 L4：面板页两种宽度」；验收 41 的 L4 半，`.agents/tasks/user-graph/acceptance-audit-2026-12-02.md` 第 85 行与第 131 行）：`ui/src/graph/user-view.ts` 的 `SPLIT_WIDTH = 760`，面板容器宽 ≥ 760 走 `split` 布局、否则 `single`，`ui/src/graph/UserView.tsx` 负责切换与联动。工作区 A 的图里要有一个带用户图的目标（用户图由 `userGraphOf(graph, goal)` 从 `docs/graph/nodes/` 里的用户类节点推导，类型见 `src/graph/schema.ts` 的 `USER_TYPES`，形状照 `tests/graph-user-view.spec.ts` 与 `tests/design-tools-helpers.ts` 的 `drawUserGraph`），两种布局各读一次几何：容器宽、各列宽、有没有横向溢出（`scrollWidth > clientWidth`）、文字有没有被截断的行内元素数；`split` 下点一个节点看联动（另一半滚到对应位置、`scrollIntoView` 后目标在容器视野内）。改宽度的办法：优先页面内（侧栏宽度若是本地设置就改它再重载），否则用带 `SWP_NOACTIVATE` 的 `SetWindowPos` 缩放自己实例的窗口。两种宽度各截一张图（截不到写原因）。
3. **指标板与流水行**（HANDOFF §8 指标行「第 9 步批次 L4」）：指标板页读出的分组与数字等于夹具的合计；流水行列出的种类与条数等于夹具。
4. **规则板的超时行**（`env/timeouts`，`src/env/status.ts`）：读到的上限是 `limits.jsonl` 最后一行。
5. **循环板额度停住行**（HANDOFF §3 loops 行 `quotaWait`；`src/loops/view.ts`、`src/loops/boards.ts`）：首页「推进停住：<时刻> 重置，之后自己接下波」一行在，时刻等于夹具；`view.json` 里 `quotaWait.until` 等于同一时刻（`view.json` 由宿主写，等它写出来再读，等不到记「宿主未写」）。
6. **接管入口**（HANDOFF §8 接管行「用户入口批」）：扫描材料里的用户入口在接管页或提醒里指路 `entries.md`；清单与提醒的字与夹具一致。走到接管页若必须经输入框，记「桌面欠」。
7. **operate 行启用核对**（HANDOFF §3 状态板块行「L4 桌面核对在第 6 批之后」）：启用后启动无新错误；插件管理器里该行显示启用。晨报工具本身要模型调用，不在本批。
8. **首页其余 2026-12-02 补齐项**（`zc/panel-fixes`，HANDOFF §8 面板行）：首页进度的「在开发/待放行/在开发中」读数与夹具图一致；「建一张项目图」按钮在空图工作区出现；「说重点」折叠词能把一段折起再展开。

## 记录

`.agents/tasks/desktop-l4-a/progress.md`：装机版本、dist 的 commit、锁的 token（只记前 8 位）、scratch 根目录、端口、标记参数；onboarding 预置了什么；工具 grep 输出；逐项的触发方式、DOM 证据（摘录 + 证据文件路径）、判定；`SetWindowPos` 实测结论；控制台错误计数；收尾（`Browser.close` 时刻、`#32770` 有无、进程是否退出、锁是否释放、scratch 根目录留着还是删了）。截图与 DOM 导出放 `.llm/desktop-l4-a/`。

交回报告：过几项、不过几项（每条一句原因）、桌面欠几项（每条一句原因）、`SetWindowPos` 结论、有没有碰到任何红线或异常。

## 不在本批

需要 GLM 登录态或模型会话的项（真实图片判读、主 Agent 流程条、`/wish` 访谈与 2b 猜测引用、`subdirInstructions` 缺省值、`schedule_edit` 工具参数形状、nowait、冷会话到点投递、lessons 在人真实 profile 上的经验页）——等 `/glm-login` 之后另派。代码改动、文档改动、图文件都不动；查出缺陷只记录，交编排方立项。
