# 桌面锁缺口：出方案（只读 + 设计稿）

先读 `.agents/tasks/zc-1202/common.md`。只读代码与文档：不改 `src/`、`tests/`、
`docs/`；在主检出不跑构建 / 测试 / 探针。产出是一份设计稿与一份给图用的提议草稿。

## 背景

图节点 `risk-8`「自举后没人能占桌面锁」（父节点 `goal-1`）：桌面锁文件在主检出
`.llm/desktop-lock/`，自举后工人被工作树边界拒绝写它，主 Agent 又不写文件——锁的
设计假设了会写文件的编排方（ZCode 侧）。rc.5 体检的工人实碰（`.agents/tasks/
rc5-rebaseline/progress.md` §4 发现 1、§5），临时路是不碰全局锁、用独立 scratch
home 与独立端口。节点原文：「根治要重设计：锁要么挂到图上，要么交给某个服务行」。

另有一条硬约束：规则 `docs/rules/rules.json` 的 `r-desktop-no-input`（2026-11-24
人批），以及 2026-11-21 的事故——某车道为了点得动自己实例的按钮，对自己的窗口做
了置顶与抢前台，人报告鼠标键盘被碰，被叫停（`.agents/tasks/quota-circle/
progress.md`「桌面点验」一节）。方案要把这条一并收进来：隔离实例的点验怎样做到
**不抢焦点、不注入输入**也能走完需要的那几步。

## 要查清

1. 现状：谁读谁写 `.llm/desktop-lock/`（`grep -rn "desktop-lock" src scripts
   tests docs`）；锁的形状、过期判定、与两把探针锁（`scripts/probe/probe-lock.mjs`）
   的关系；工人的写域规则（`worker-scope`、guard 的 `src/guard/execute-rules.ts`）
   为什么拒它；执行行合入门禁（`installTrunkGate`、`gate-lock.ts`）代持锁的先例。
2. 需求：自举后谁会起隔离实例（审查的 L4、goal 验收里的「桌面点验」、接管的
   B10 式流程）；同一时刻只许一个实例；实例的凭证副本用完即删；无 `#32770` 残留。
3. 方案（至少两个，给推荐）：
   - 甲：锁挪到工人都写得出的位置（各 worktree 之外的可写目录，例 `%TEMP%` 下的
     项目键目录——项目根算法 `src/data/project-root.ts` 的 `projectOf` 现成）；
   - 乙：由某个服务行代持——工人在自己的写域里起一把「意图」，宿主行换成全局锁；
   - 丙：锁挂到图上（节点原文的一个选项）——评估它和「图只记进度」的边界。
   每个方案写：改动面、失败预案（进程死了锁怎么办）、与探针锁纪律的一致性、桌面
   点验的免焦点做法（例：预置 rc.5 的 onboarding 完成状态、只走页面内 DOM 触发、
   不 `bringToFront`，截图够不着的步骤如实记「桌面欠」）。
4. 对已有定案的影响：`d-desktop-direct-use`、`d-desktop-cdp-only`、
   `d-parallel-lanes-desktop-free`、`risk-shared-desktop`。

## 交回

`.agents/tasks/bootstrap/desktop-lock-design-2026-12-02.md`：现状 → 需求 → 方案
对照表 → 推荐与理由 → 实施拆步（每步的文件、测试、验证层）→ 要人定的事。另给
编排方一份一句话的提议草稿（立任务用）。证据带文件:行，推断写明是推断。
