# 面板修复批任务书（17 条对账的代码项）

先读 `.agents/tasks/zc-1202/common.md`。

## 背景

`.agents/tasks/m8/plain17-audit-2026-12-02.md`（面板 17 条逐条对账：成立 9、证据弱
5、不成立 3）与 `.agents/tasks/user-graph/acceptance-audit-2026-12-02.md`（用户图 46
条对账）列出了「条款说有、树上没有」的地方。编排方按人 2026-12-02 的委托（「下面
你就自己推进就好了，不用等我」）定：条款字面清楚的一律按条款补代码；对账报告里标
「要人定」的几件，在这里的取舍是——条 5 补控件、条 6 首页每件都补回话行、D7 按设
计句改字、D8 对照稿跟验收。人可推翻。

## 要做（一件事一个提交；证据位置见对账报告的缺陷清单 D1–D8）

1. **条 17（D5）**：`src/graph/plain-view.ts` 的 `moduleStateOf` 接上
   `src/graph/execute-stage.ts` 的 `derivedStage`——放行之后在执行、在合入的模块显示
   「在开发」，删掉约 341 行那句「等 E1b」的注释；`tests/graph-plain-view.spec.ts`
   385 行附近的断言跟着改。本仓库真图没有方向清单，验证用临时图夹具。
2. **条 8(h)（D3）**：额度用完、自动推进停住时，首页「现在」多一行。引擎侧已有数
   据（`src/shared/quota.ts` 的 `quotaWaitOf` 带重置时刻，`src/execute/drive.ts` 的
   `quotaBlock`）；缺的是循环板的 view 写出与页面渲染：`src/loops/view.ts` 写出停住
   事实，`ui/src/loops/model.ts` 的 `loopsHomeLine` 阶梯加一行，写法照设计
   `.agents/tasks/plain-ui/design.md` §1.4 第 8 条（d）：「推进停住：<约几点>重置，之
   后自己接上」。读不到重置时刻或停住状态时不出这一行。能在探针的额度停等场景
   （`glm-exec-quota`）里加检查就加，登记进 `CHECK_SCENARIO_PREFIXES` /
   `CHECK_SCENARIO_LABELS`。
3. **条 14（D4）**：`ui/src/guide/NoGraphCard.tsx` 加「建一张项目图」按钮，只在接管
   行装着时出现。按设计 §6.6：执行 /wish 或把内容写进输入框——实读 `ui/src/wish/
   WishCard.tsx` 现在怎么做的，走同一条路；面板自己不执行命令。选了哪种写进代码注
   释。
4. **条 6（D2）**：`ui/src/graph/Home.tsx` 的 NeedCard 每一件下面都渲染回话那一行
   （现在只有第一件有）。
5. **条 5（D1）**：补「说重点」。条款是「每一项都能『讲细点』展开、『说重点』收
   起，这两个按钮只改显示」——凡有「讲细点」的展开面，收起的控件名字统一成「说重
   点」（`details` / `summary` 的原生切换可以用样式或文本随开合变化，选改动最小、
   读屏也读得出的一种），只改显示、不写任何东西。
6. **D7**：`ui/src/graph/Panel.tsx` 333 行附近与 NoGraphCard 的两句 /wish 提示，换成
   设计定的字：「在对话里发 /wish：主 Agent 先看一遍这个项目再接手」。
7. **D8**：`.agents/tasks/plain-ui/onepage-done.md` 第 6 条的「三种事」改成四种事，
   与节点验收（2026-11-20 加了出工作区申报）一致。
8. **用户图对账的一条**：`src/graph/plain-view.ts` 约 95–103 行的 `remainingOf` 只滤节
   点自身的废弃与被取代，没滤祖先的——已废弃的特性下面还在做的任务现在会被数进
   首页进度。改成判定同 `liveOf`（自身与祖先都算），补用例。

## 不在本车道

- 写法检查第二阶段（`PLAIN_PHASE = 2`）的切换与两条节点标题的改写：编排方做（标题
  改完才切）。你别动 `src/graph/plain.ts` 的那个常量。
- `src/report/four-answers.ts`、`src/execute/walk.ts`：另一条车道在改。
- `src/loops/index.ts` 的 `fillQuotaBoard`：另一条车道（goal-2 验证）在改成异步读。
  你若也要动这个文件，变基冲突时两边都留。
- 桌面核对：攒批次，本车道不起任何桌面实例。

## 验证

每一项有 L2 钉住行为（新 spec 或既有 spec 加用例）；门禁三道全绿；全量探针一次。
这些行为在 `docs/ORCHESTRATION.md`、`docs/DESIGN.md` 里有相应条款的，同批改到与行
为一致——文档对账车道正在重写别的段落，冲突时两边都留。

## 工作区

工作树 `.worktrees/zc-panel-fixes`，分支 `zc/panel-fixes`，日志前缀 `pfx`。
