# 桌面锁代码化任务书

先读 `.agents/tasks/zc-1202/common.md`。

## 背景

图节点 `risk-8`「自举后没人能占桌面锁」。方案稿
`.agents/tasks/bootstrap/desktop-lock-design-2026-12-02.md`（只读车道 2026-12-02 出
的，证据带文件:行）——结论：缺口不在锁放哪，在「谁来写」；工人对工作树之外的
Write 一律被 `worker-scope` 拒，但派生脚本内部的写不经判定（探针 runner 取锁走
的就是这条通道）。编排方已定采纳**甲′：锁进代码**——把探针锁那套（`src/data/
lock.ts` + `scripts/probe/probe-lock.mjs`，经两起事故硬化）搬给桌面锁。

编排方已定的四件取舍（照做，不另开方案）：

1. 采纳甲′；乙（服务行代持）留作备选不做；丙（锁挂图上）否决。
2. 持锁上限 6 小时（同 `GATE_STALE_MS` 的取法）。
3. 派发简报里「不起桌面版」那句（`src/execute/brief.ts` 约 500 行）**不改**：工人起
   隔离实例仍由编排方逐次批，不给常设通道。
4. 批次 L4 对人主实例的操作以后也走这把锁（holder 名写明操作对象）。

## 要做（方案稿 §4 的第 1–3 步；第 4 步不做，第 5 步是任务目录里的配方与真机验证，
不在本车道）

1. **`scripts/desktop/lock.mjs`**：单槽 `.llm/desktop-lock`；申明用与探针同源的
   `acquireLock`（照 `probe-lock.mjs` 现在怎么引它就怎么引）；重试、boot 容差、空文件
   宽限取合入门禁的参数，持锁上限 6 小时，接管留 `.stale-<毫秒>`；等待缺省 90 分钟、
   `--wait-ms` 可调，等不到以非零退出并点名持有者；两个动词 `acquire --holder <名>` 与
   `release`（只释放自己的 token）。主检出根的定位复用探针的 `mainCheckoutRoot()`——
   需要就把它挪进一个两处共引的小模块，不复制。旧的文本 `owner.txt` 申明兼容（新鲜的
   等待、30 分钟没重写算残留），与 `docs/DEVELOPMENT.md` L3 行末那句互相引用、不改它。
2. **`tests/desktop-lock.spec.ts`**：判定矩阵照 `tests/probe-lock.spec.ts`（拒新鲜申
   明、死 pid 接管并留证、boot 容差、超 6 小时印章接管、文本申明的两支、并发只出一个
   赢家、release 只删自己的）。登进 `package.json` 的 test 链；新脚本按仓库惯例登记进
   knip 的入口（棘轮 knip 18 不许涨）；有钉脚本清单的 spec（`tests/script-gate.spec.ts`
   之类）一并跟上。
3. **`docs/DEVELOPMENT.md` 的桌面验证一行整条重写**（锁句 + 点验句）：取锁与释放走
   脚本、车道不手建锁不手写 `owner.txt`、「绝不手动删锁」与接管留证的报告义务照探针锁
   的措辞；点验不发任何 CDP 鼠标键盘合成事件（规则 `r-desktop-no-input`）、不置顶、
   不抢前台、不 `Page.bringToFront`；可用的免焦点做法写进去（预置 rc.5 的 onboarding
   完成态、页面内 DOM 触发；窗口挪动要带 `SWP_NOACTIVATE` 是方案稿的推断，文档里写成
   「待下批桌面批次实测」）；composer 与行健康类核验归无头探针，真机走不完的步骤如实
   记「桌面欠」。旧文本留 git 历史，不叠补丁。
4. 方案稿 §4 第 1 步写的「值取 gate 的参数」请实读 `src/execute/gate-lock.ts` 核对后
   再取，不照抄本任务书。

## 验证

L2 全绿；门禁三道全绿。**不起任何桌面实例**（红线）；本车道不碰探针与产品运行时，全量
探针不必跑。真机取锁的实测归下一批桌面批次，报告里写明欠这一层。

## 工作区

工作树 `.worktrees/zc-desktop-lock`，分支 `zc/desktop-lock`，日志前缀 `dlk`。
