# 桌面锁重设计（zc-1202 只读车道，2026-12-02）

对应图节点 `risk-8`（自举后没人能占桌面锁，父 `goal-1`）。本文只读代码与文档后写成，
不改任何跟踪文件。证据带文件:行；推断单独标明。验证层记号：L1 = 本文实读源码，
L2 = 单元 spec，L3 = 无头探针，L4 = 真机桌面。

## 1. 现状

### 1.1 桌面锁零代码，纯车道纪律

- `grep -rn "desktop-lock" src scripts tests docs` 命中全部在 docs（`docs/DEVELOPMENT.md:26`、
  `docs/DEVELOPMENT.md:32`）与 `docs/graph/nodes/`；src、scripts、tests 零命中（L1）。
  桌面锁今天只有一段文字协议（`docs/DEVELOPMENT.md:26` L4 行）：目录
  `.llm/desktop-lock/`，`owner.txt` 写持有者（workflow id 与步骤名），持有期间每 10 分钟
  内续写、每次续写前核对文件仍是自己，用完先停续写再删锁；超过 30 分钟没有重写才算残留，
  删残留锁要在报告里写明删了谁的。主检出的锁目录现在是空的（实测 `ls .llm/desktop-lock/`，
  无 owner.txt）。
- 与两把探针锁的关系：探针锁走的是同一段纪律的老路，2026-11-17 覆写事故后把取锁搬进了
  runner 代码（`docs/DEVELOPMENT.md:188` 事故行；`scripts/probe/probe-lock.mjs:1-31` 文件头
  原话「the whole protocol was lane discipline … and nothing in code refused a fresh claim」）。
  现行探针锁（L1）：两个槽位固定在主检出 `.llm/probe-lock`、`.llm/probe-lock-2`
  （`probe-lock.mjs:39`），槽位定位用 `git rev-parse --git-common-dir` 从任何工作树解析回
  主检出根（`probe-lock.mjs:64-70`）；申明是 `src/data/lock.ts` 的 JSON 文件锁
  （`{pid, startedAt, at, token, boot, holder}`，`src/data/lock.ts:103-110`），活凭据是 pid，
  不需续写；JSON 印章超过 3 小时、开机前写的（boot 容差 120 秒）、pid 已死，判死接管；
  旧式文本 `owner.txt` 按 mtime 判，30 分钟没重写才算残留——车道在 runner 之外持锁仍写
  文本申明（`docs/DEVELOPMENT.md:25` L3 行末句）；接管把旧申明改名
  `owner.txt.stale-<毫秒>` 留证，「删了谁的锁」的报告义务自动化（`probe-lock.mjs:24-31,
  151-153`）。两个入口同用一把锁模块：探针 runner 与 M7 合入门禁都调
  `src/data/lock.ts`（`src/data/lock.ts:17-23` 文件头「this is the one file-lock module of
  the repository」；`src/execute/gate-lock.ts:36`）。
- 合入门禁代持锁的先例（L1）：`<root>/.llm/execute/gate.lock`，由执行行代码取
  （`acquireGateLock`，`src/execute/gate-lock.ts:95-140`；调用点 `src/execute/check.ts:631`、
  `src/execute/walk.ts:916`）。取值：重试 5 秒、等待 60 分钟、持锁超过 6 小时算 stale、
  boot 容差 120 秒、空文件宽限 2 秒、接管留 `.stale-<毫秒>`（`gate-lock.ts:39-54`）。
  它证明：宿主侧（harness 代码）在主检出的 `.llm/` 下持锁是既有事实，`.llm/execute/`
  目录实存且在写（实测列目录：advances.jsonl、checks.jsonl、drive.jsonl 等）。

### 1.2 工人为什么写不了锁（缺口机制）

- 派发链的每类调用在执行行 `tools/pre-execute` 受检（`src/guard/execute-rules.ts:455-638`，
  安装在 `:455`，prepend）。worker-scope 判定顺序（`src/guard/execute-rules.ts:129-177`）：
  先判 `target === undefined`——目标解析出工作树根（`repoRelative`，`src/execute/scope.ts:98-106`）
  之外或落在 `.git` 里时为 undefined——直接拒「你只写自己的工作树」（`:141-144`）；写域
  名单 `within(allowed, target)` 在这之后（`:168-175`）。所以带工作树的工人对
  `.llm/desktop-lock/` 的 Write 调用，无论写域名单写不写这条路径，都在第一道就被拒。
  rc5-rebaseline 实碰原话「工人的 Write 工具按 worktree 边界拒绝写它（即便写域名单含此
  路径），壳文件命令也被拦」（`.agents/tasks/rc5-rebaseline/progress.md:107-111`）；
  经验板 L-04abb1 给的「写进 writeScope」修法因此不够（该教训自身场景是派发无工作树的
  早期形态）。这是 L1（代码）+ L3 之外的实碰记录（工人运行记录）。
- 第二道：guard 行的工作区包含规则 `workspaceContainment(config.workspaceRoots, …)`
  拦工作区外的 shell 与文件工具调用（`src/guard/index.ts:118`；规则构造
  `src/guard/rules.ts:92`）。「壳文件命令也被拦」由此来（L1）。
- 豁免接缝只认人：工人越界写被拒时执行行问请求服务（`src/guard/execute-rules.ts:565-593`），
  但 grant 的批准只来自人自己的客户端消息（`src/guard/request-service.ts:510-550`，设计
  §5.6「只认人」）。桌面验证每次为取锁问人，违背 `d-desktop-direct-use`（验证不必先问人，
  图节点）。
- 吊诡处：guard 判的是命令文本与文件工具调用，看不见被派生进程自己做的写。rc5-rebaseline
  与 quota-circle 两条车道都在工作树里跑整套桌面配方脚本（setup.mjs / start.ps1 / check.mjs /
  teardown.mjs，`.agents/tasks/rc5-rebaseline/progress.md:45-53`、
  `.agents/tasks/quota-circle/progress.md:30-36`），进程表核对、起实例、CDP 检查、拆场全程
  无人拦。探针锁也正是靠这个通道由 runner 自己取槽（`docs/DEVELOPMENT.md:25`）。（推断：
  派生进程内部行为不经 pre-execute 判定，证据是上述两条车道与探针 runner 的实际运行。）
  所以「锁放哪」不解决缺口，「锁由谁写」才解决：手工工具调用写不了，代码（脚本）写得。
- 主 Agent 不受 worker-scope 管（它不在派发登记表里，`src/guard/execute-rules.ts:473-481`），
  它的工作区含项目根时可以直接写 `.llm/desktop-lock/`（推断：guard 行的 workspaceRoots
  覆盖项目根，`.llm/` 在其中；未实测主 Agent 写锁）。risk-8 说「主 Agent 又不写文件」是
  编排分工的事实，不是能力边界。

### 1.3 免焦点做法的现有约束与材料

- 红线规则 `docs/rules/rules.json` 的 `r-desktop-no-input`（active，action block，
  `gate.tool-call` 事件，命令匹配 `Input\.dispatch(Mouse|Key)Event|Input\.insertText`）：
  CDP 的鼠标键盘合成事件一律拦，理由记着 2026-11-21 人红线「程序不许碰人的鼠标键盘」。
  页面内 DOM 触发（`Runtime.evaluate` 的 `el.click()`）不在匹配内，可走（L1 实读规则 JSON）。
- 2026-11-21 停止令（quota-circle）：对本车道实例窗口做
  SetWindowPos(HWND_TOPMOST)+SetForegroundWindow 后点 onboarding 继续钮，人报告鼠标键盘
  被碰，主 Agent 叫停并废弃该做法（`.agents/tasks/quota-circle/progress.md:43-49`）。教训
  L-614ae7：rc.5 onboarding 覆盖层的继续按钮在 `document.hidden` 时 disabled，窗口被遮挡时
  一切点击形态无效，「任何 TOPMOST/焦点抢占都被桌面零输入红线禁止」。
- 免焦点可用的三块材料（L1 实读 + 车道实碰记录）：
  1. 预置 onboarding 完成态：rc.3 的 profile 键 `desktopNextOnboarding` 在 rc.5 已不存在，
     rc.5 的 onboarding 状态在 `dsh-client-ui-settings-account` 的设备本地配置
     （version/step/purpose/process/completion），setup 预置 `step: done` 可跳过首启引导
     （经验板 C-da7008 / L-edd219；rc5-rebaseline `progress.md:112-118`）。引导层消失后，
     `document.hidden` 门控的继续钮这个坑整段绕开。
  2. DOM 触发：CDP 合成鼠标点不动 onboarding 页按钮、`el.click()` 可通
     （rc5-rebaseline `progress.md:86-88`）。
  3. 截图：`Page.captureScreenshot` 在隐藏/遮挡窗口上永久挂起（rc5-rebaseline
     `progress.md:84-85`）。免焦点的出路（推断，待下批桌面批次实测）：隔离实例窗口用
     `SetWindowPos` 带 `SWP_NOACTIVATE` 挪到屏幕边缘使其可见——挪动与缩放不激活、不抢焦点，
     与 TOPMOST/SetForegroundWindow 的差别正是 2026-11-21 停止令禁的那一步；窗口可见则
     `document.hidden` 为假、截图不挂。quota 车道的原建议方向相同（「把实例窗口挪到屏幕
     边缘」）。
- composer 注入：`Input.insertText` 被红线硬拦，且 rc.5 实测注入不进应用状态、逐字符
  keyDown 发送后不落记录（rc5-rebaseline `progress.md:88-90`）。composer / 行健康类核验
  归无头探针，桌面侧做不到的步骤如实记「桌面欠」（quota-circle `progress.md:74-79` 的
  先例：点验整体标注、证据边界写明）。

## 2. 需求

自举后起隔离实例的四类场景（L1）：

1. 任务级桌面点验（rc3-ui 先例）：任务验收只能在真机看的部分，派出的车道按主 Agent
   拍板的配方起隔离实例（quota-circle task-6、rc5-rebaseline task-1 都是这一类）。配方
   要素：独立 scratch home（%TEMP% 下一次性目录）、junction 指向本工作树的两包 dist、
   独立 `--user-data-dir`、独立 CDP 端口、命令行标记（`--glm-hourness-rc5rb` 等）、
   起前核对进程表无其他车道实例且端口空闲（rc5-rebaseline `progress.md:46-49`）。
2. 批次 L4 与合入步（`docs/DEVELOPMENT.md:26` L4 行、m7 设计
   `.agents/tasks/m7/design.md:909`「L4 的步标 L4-batch 攒到批次……同一时间一个持有者」）：
   由主 Agent 的合入步做，对象是人的主实例（CDP 关闭、cookie 清理、重启），自举前由编排方
   持锁，自举后这条写入路径归主 Agent（§1.2）。
3. goal 验收里的桌面核对：`goal-1` acceptance 第 5 条明确「lessons 与 onboarding 桌面核对」
   属于「等真机」的节点，不提前开工（`docs/graph/nodes/goal-1.json`）。
4. 接管的 B10 式桌面流：接管行 L4 的三流走隔离实例（`docs/HANDOFF.md:193`；rc3-ui L4
   「隔离 rc.3 实例，B10 式 scratch home，凭证只读复制用完即删」，`docs/HANDOFF.md:202`）。

硬性要求（任务书给定，均有现行依据）：

- 同一时刻只许一个隔离实例：rc5 起前核对「进程表无其他隔离实例（仅人的主实例与本次
  查询进程自身）」（rc5-rebaseline `progress.md:46-48`）；任何实例等旧进程退出与 userData
  锁文件释放后再启动（`docs/DEVELOPMENT.md:26`）。
- 实例的凭证副本用完即删：rc3-ui「凭证只读复制用完即删」（`docs/HANDOFF.md:202`）、
  B10 收容清理「凭证副本已删」（`docs/HANDOFF.md:193`）、quota 的脚本等价删除
  （quota-circle `progress.md:78-79`）。
- 无 `#32770` 残留：拆场时 CDP `Browser.close` 后核对进程表 0 残留、端口关闭、无退出
  确认框（rc5-rebaseline `progress.md:79-80`）；`Browser.close` 之后见到 `#32770` 立即停下
  请人点，不代点不杀进程（`docs/DEVELOPMENT.md:26`、图节点 `d-desktop-cdp-only`）。

## 3. 方案对照

### 3.1 对照表

| | 甲′：锁进代码（推荐） | 乙：服务行代持 | 丙：锁挂图上 | 甲（任务书原文：挪 %TEMP%） |
| --- | --- | --- | --- | --- |
| 一句话 | 探针锁的成套做法搬到桌面锁：`scripts/` 下一个小模块，主 Agent、工人车道、接管流都用脚本取锁 | 工人在自己写域写「意图」，宿主某行轮询意图、代取全局锁、发回凭据 | 桌面占用记成图节点/字段，由图工具写 | 换个所有进程都「可写」的目录 |
| 改动面 | 新脚本 `scripts/desktop/lock.mjs`（约百行，复用 `src/data/lock.ts` 与 `probe-lock.mjs` 的 `mainCheckoutRoot`）；新 spec；DEVELOPMENT.md §1.1 L4 行改写 | 新服务成员（如 `glmHournessExecute` 加 desktop 成员）+ 意图文件协议 + 轮询/计时器 + 凭据文件 + 清理；改动面横跨执行行与派发简报 | 图格式与引擎、worker-graph-readonly 的交互、图历史膨胀 | 看似最小，实际不成立（见 3.4） |
| 工人能不能走到 | 能：车道脚本 `node scripts/desktop/lock.mjs acquire --holder hz-task-6` 是普通 shell 调用，不经 worker-scope（§1.2 通道，rc5/quota 已实跑同型脚本） | 能，但有轮询延迟，且宿主行降级/关闭时意图无人认领，工人卡死等凭据 | 不能：工人对图只读（worker-graph-readonly，`src/guard/execute-rules.ts:95-97, 349-357`），丙案根本没解决原始缺口 | 不能：Write 到 %TEMP% 同样在工作树外，`execute-rules.ts:141-144` 照拒；位置不是缺口，写入通道才是 |
| 进程死了锁怎么办 | JSON 申明带 pid：pid 不在即死，下一取锁者接管；boot 变了（容差 120 秒）接管；持锁超上限接管；接管改名 `.stale-<毫秒>` 留证（`src/data/lock.ts:221-228, 271-289`） | 行死了无人代持：锁文件还在但意图永远批不下来，恢复要人工清意图文件；比甲′多一层死法 | 图写入走修订核对流水，锁需要的心跳重写与图写入模型不匹配，死锁清理无现成机制 | 同甲′（若走脚本）；若仍手工写，同今天：无判定，靠人比 mtime |
| 与探针锁纪律一致性 | 完全同源：同一把锁模块、同一套判定（JSON 印章 3 小时上限按 gate 值放宽到桌面场景）、文本 `owner.txt` 兼容（新鲜文本申明照等、30 分钟残留照接管），「绝不手动删锁」延伸到第三把锁 | 两套协议并存：意图文件一套、锁文件一套，L3 行末句「车道为 runner 之外的探针类工作持锁仍写文本 owner.txt，规则同桌面锁」要再改一次 | 背离 CHARTER §9：运行时状态进 `.llm/` 不进 git；心跳进图历史违背「一处动作只记一个事实源」 | 换位置破坏「三把锁都在主检出 `.llm/`」的单一模型（d-no-run-cap 节点正是这么列的），且 %TEMP% 清理器可能动在用文件 |
| 免焦点点验 | 三方案同一套（见 3.3），甲′在文档里一并改写 L4 行的点验句 | 同左 | 同左 | 同左 |
| 新信任假设 | 无：派生脚本通道是探针 runner 与两条 rc.5 车道已走通的既有通道 | 行作为受信中间人：行健康、轮询节奏、凭据生命周期都是新组件 | 无 | 无 |

### 3.2 为什么推荐甲′

1. 它直接复用仓库里已经造好并经过事故硬化的一套机制（2026-11-05、11-17 两起探针锁事故
   的全部修法：`src/data/lock.ts` + `probe-lock.mjs` + `tests/probe-lock.spec.ts` 的判定
   矩阵），新代码只有一个薄入口。m7 设计 §3.8.3 与 M5 先例已确立「每个机制只造一次」
   （`src/data/lock.ts:17-23`、`src/execute/gate-lock.ts:36`）。
2. 三类持有者（工人车道、主 Agent 合入步、将来的接管桌面流）走同一个入口，不再有
   「编排方特权写入」这一假设——risk-8 的根因正是这个假设失效。
3. 失败预案是现成的：pid/boot/印章三重死判 + 接管留证 + token 校验释放
   （`src/data/lock.ts:221-297`），拿到桌面场景只需要一个持锁上限值。
4. 与既有纪律无缝：文本 `owner.txt` 申明仍被判定兼容（`probe-lock.mjs:99-101`），主 Agent
   手工持锁的旧习惯不会立刻失效，迁移可以逐场景做。

### 3.3 三案共用的免焦点点验配方（写进 L4 行改写）

起场：写 `dsh-client-ui-settings-account` 设备本地 `step: done` 跳过首启引导；独立
`--user-data-dir`、独立端口、命令行标记；`node scripts/desktop/lock.mjs acquire` 取锁成功
才起实例。检查：页面内 DOM 触发（`Runtime.evaluate` 的 `el.click()`），不发任何 CDP
`Input.*`（红线硬拦）；截图前把实例窗口用 `SWP_NOACTIVATE` 挪到屏幕边缘使其可见，不
TOPMOST、不 `SetForegroundWindow`、不 `Page.bringToFront`。收场：`Browser.close` 一次不重发；
每 5 秒查进程与 userData `lockfile`，只读列窗口（`EnumWindows`）；见 `#32770` 停下请人；
凭证副本删净；`node scripts/desktop/lock.mjs release` 释放。composer / 行健康类核验归无头
探针；真机仍走不完的步骤，在任务记录里写「桌面欠」，不绕红线。

### 3.4 对任务书甲案原文的裁定

「挪到工人写得出的位置（%TEMP% + `projectOf`）」不成立：`projectOf`
（`src/data/project-root.ts:98-103`）解决的是「哪个项目」，不解决「谁能写」——工人对
%TEMP% 的 Write 调用与对主检出 `.llm/` 的 Write 调用一样在工作树外，同一道
`execute-rules.ts:141-144` 拒掉。锁在主检出 `.llm/` 的位置也不是缺口的一部分：探针两把锁
就在那里，runner 用 `git rev-parse --git-common-dir`（`probe-lock.mjs:64-70`）从任何工作树
定位主检出，机制现成。结论：位置保留，写入通道改代码——这就是甲′。
`projectOf` 键控的 %TEMP% 方案留作唯一备选场景：将来若出现多项目同机并行抢一台机器的
桌面，跨项目锁才需要脱离仓库。

### 3.5 乙案与丙案的完整评估

- 乙（服务行代持）：能走通，但每一环都比甲′重——意图文件协议、轮询节奏、凭据回传、
  行降级时的语义（行关了意图算不算拒绝？）都要新定；宿主进程（桌面实例或无头实例）
  一关，代持就死，而锁文件本身是惰性状态、不依赖任何进程活着。它唯一的收益是工人不写
  工作树外的派生脚本，而这条通道（探针 runner、rc5/quota 配方）已经是既定做法且两次
  实跑通过。留作备选：若人不愿仓库里多一个脚本入口，再启用。
- 丙（锁挂图上）：双重不成立。机制上，工人对图只读，丙案把「工人写不了锁」换成「工人
  写不了图」，原始缺口原样保留；边界上，图是意图层（CHARTER §2「图画意图，不画实现」），
  运行时状态明文归 `.llm/`（CHARTER §9，且 `.llm` 清单里点名「心跳」），跟踪文件里的
  心跳重写会弄脏 git status、撞上合入门禁的「build 前后 porcelain 为空」检查
  （`docs/DEVELOPMENT.md:32`），并按「处处留痕」把每次心跳记进节点历史（CHARTER §7.1
  条款 11）。risk-8 节点原文把「挂到图上」列为选项之一，本文建议把该选项裁定为不采用。

## 4. 实施拆步

每步一件事一个提交；新 spec 登进 `package.json` 的 `test:1/2/3` 链；棘轮 eslint 57 /
knip 18 / jscpd 1 只减不增；桌面验证攒批次（本仓库红线，本车道不跑）。

1. **锁模块与 CLI**：新 `scripts/desktop/lock.mjs`。单槽 `.llm/desktop-lock`；申明用
   `acquireLock`（`packages/hourness/dist/data/lock.js`，与探针同源）；值取 gate 的参数
   （重试 5 秒、boot 容差 120 秒、空文件宽限 2 秒、`keepStale: true`），持锁上限取
   `GATE_STALE_MS` = 6 小时（观察到的桌面持有含等人点确认框最长约 1.5 小时——
   `docs/DEVELOPMENT.md:177` 该 L4 跑了一个多小时——6 小时在最长会话之上；待拍板项 2）；
   等待缺省 90 分钟同探针，`--wait-ms` 可调；等不到以非零退出并点名持有者。CLI 两个动词
   `acquire --holder <id>` / `release`，holder 名沿用「workflow id 与步骤名」的现行约定。
   主检出根定位复用 `probe-lock.mjs` 导出的 `mainCheckoutRoot()`（若嫌跨目录 import，把该
   函数挪进一个共享小模块，探针与桌面两处引同一份，避免复制）。验证层：L2。
2. **spec**：新 `tests/desktop-lock.spec.ts`，矩阵照 `tests/probe-lock.spec.ts`：拒新鲜
   JSON 申明、死 pid 接管且旧申明改名留证、boot 容差、超 6 小时印章接管、文本申明新鲜
   等待 / 30 分钟残留接管、并发单胜、release 只删自己的 token。登记 `package.json`
   test 链；跑 build → preflight → test 三道门禁。验证层：L2。
3. **文档同批**：`docs/DEVELOPMENT.md:26`（L4 行）的锁句整段重写——取锁与释放由
   `scripts/desktop/lock.mjs` 做，车道不手建锁不手写 `owner.txt`（文本申明兼容句保留，
   与 L3 行末句互相引用不动）；「绝不手动删」与接管留证、报告义务照探针锁的措辞；点验
   句按 3.3 的免焦点配方改写（跳引导预置、DOM 触发、`SWP_NOACTIVATE` 挪窗、composer 归
   无头）。文档与行为同批提交（仓库规则）。
4. **简报句（待拍板项 3）**：`src/execute/brief.ts:500` 现句「Do not start or restart the
   DeepSeek Harness desktop app; desktop checks are batched」。若拍板把工人隔离实例例外
   成文，改为：人的主实例禁令不变；持本锁并带独立 user-data-dir、命令行标记与独立端口的
   隔离验证实例允许。验证层：L2（简报文本若有钉住的 spec 跟着改；无则文档级 + 下批 L4）。
5. **配方落地**：rc5 / quota 两套任务目录配方在 setup 与 teardown 首尾各加一次
   acquire / release 调用（任务目录文件，不入库）；下一批桌面批次用真实隔离实例按 3.3
   走一遍（验证层：L4，对象是本批自己的隔离实例，零焦点抢占）。图节点 `risk-8` 在 L4
   过后凭证据关节点。
6. **探针不动**：桌面不进探针面，`CHECK_SCENARIO_PREFIXES` 无新增；探针锁本身零改动。

## 5. 要人定的事

1. **采纳哪案**：推荐甲′（锁进代码）。备选乙（服务行代持）；丙（挂图）建议明确否决。
2. **持锁上限 6 小时**是否合适（影响接管激进度；现观察最长持有约 1.5 小时）。
3. **工人隔离实例例外是否写进简报**（实施第 4 步）：写进则工人桌面点验有常设通道；
   不写则维持「主 Agent 逐案拍板」的 rc3-ui 先例。
4. **批次 L4 的人主实例操作是否也走本锁**：建议走——一把锁两种持有者，holder 名写明
   操作对象（`<wf>/<step> user-instance` 或 `lane-instance`），避免两套串行规则。

## 6. 给编排方的一句话提议草稿

> 立一条任务：把桌面锁改成像探针锁那样的代码取锁——新增 `scripts/desktop/lock.mjs`
> （复用 `src/data/lock.ts` 与探针的 `mainCheckoutRoot`）、配 L2 spec、同批重写
> `DEVELOPMENT.md` §1.1 L4 行（含免焦点点验配方：预置 onboarding 完成态、DOM 触发、
> `SWP_NOACTIVATE` 挪窗），关闭 risk-8；丙案（锁挂图）与「挪 %TEMP%」两路已评估不采用。

## 7. 证据与验证层清单

- L1 实读：`src/data/lock.ts`、`scripts/probe/probe-lock.mjs`、`src/execute/gate-lock.ts`、
  `src/guard/execute-rules.ts`、`src/execute/scope.ts`、`src/guard/index.ts`、
  `src/guard/rules.ts`、`src/guard/request-service.ts`、`src/data/project-root.ts`、
  `src/bootstrap/service.ts`、`src/execute/brief.ts`、`docs/rules/rules.json`（r-desktop-no-input）、
  `docs/DEVELOPMENT.md` §1.1/§7、`docs/CHARTER.md` §2/§7/§9、`docs/graph/nodes/`
  （risk-8、risk-shared-desktop、d-desktop-direct-use、d-desktop-cdp-only、
  d-parallel-lanes-desktop-free、d-no-run-cap、goal-1）、`.agents/tasks/m7/design.md`、
  `.agents/tasks/rc5-rebaseline/progress.md`、`.agents/tasks/quota-circle/progress.md`、
  `docs/HANDOFF.md` §10-11、`.llm/lessons.jsonl`（C-89f6c8、L-04abb1、C-da7008、L-edd219、
  C-d5f8f9、L-614ae7）、`.llm/desktop-lock/` 与 `.llm/execute/` 实地列目录。
- 工人运行时的实碰结论（worker-scope 拒锁、免锁路配方可行）取自 rc5-rebaseline 与
  quota-circle 的运行记录（工人在真实 rc.5 桌面上的 L4 级运行）。
- 推断（已标明）：派生进程内部写不经 pre-execute 判定（§1.2，依据是探针 runner 与两条
  车道的实跑）；主 Agent 写 `.llm/` 在其工作区内可过 guard 行（§1.2）；`SWP_NOACTIVATE`
  挪窗可解截图挂起（§1.3，待下批桌面批次实测）。
- 本车道未做：无构建、无测试、无探针、无桌面实例、无图写入、无对跟踪文件的修改
  （zc-1202 公共纪律只读车道条款）。
