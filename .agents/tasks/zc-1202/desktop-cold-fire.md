# 桌面冷火：02:30 夜间巡检投递到冷会话（desktop-cold-fire）

HANDOFF §8 循环板行「冷会话到点投递随 L4」、图节点 `m7-7` 批注「冷会话 02:30 投递桌面核实待批」。本批次在隔离实例上核实一件事：**到 02:30，夜间巡检的时间条目把叫醒投递进它的目标会话，回合开始。** 不登录、不复制凭证，所以回合会在第一次模型调用处按「还没登录 GLM」收场——这是预期，要记的是投递本身：几点几分、投进哪个会话、叫醒的文字、循环板上那条时间条目之后怎么写。零代码改动。

红线、隔离实例配方、工具、收尾与 `.agents/tasks/zc-1202/desktop-l4-a.md` 相同，逐条照做；工具复用 `.llm/desktop-l4-b0/`（setup-l4b0.mjs 已启用 operate 行，start.ps1 的标记参数改成 `--glm-hourness-coldfire`，端口先确认 9361 空闲）。scratch 用新的根目录，不碰前两批的。主检出只写 `.agents/tasks/desktop-cold-fire/` 与 `.llm/desktop-cold-fire/`；不 build、不测试；dist 的 commit 与 HEAD 不等这一条豁免（记明）。

## 先读

- `src/operate/index.ts`（三条时间条目怎么交给循环板）、`src/loops/harness.ts`、`bind.ts`、`deliver.ts`、`run.ts`、`trigger.ts`（时间条目到点怎么变成投递、目标会话怎么定、「冷会话」在代码里指什么）、`src/operate/patrol.ts`（巡检回合要主 Agent 做什么——没登录时第一步就会停，记下停在哪一步）。
- `.agents/tasks/desktop-l4-a/progress.md` 第 7 项（三条时间条目在循环板上长什么样）、`.agents/tasks/desktop-l4-b0/progress.md`（起会话、读会话流、composer 形状）。

## 步骤

1. 取桌面锁（`--holder zc/desktop-cold-fire`），建 scratch，起实例，预置 onboarding 完成态（同前两批）。
2. 按代码读到的目标会话规则准备「冷会话」：通常是在工作区 ws-a 里建一个会话、不发任何话（或按代码要求的方式让它成为目标），让它闲着。记下会话 id（`data-conversation-session`）与工作区标签。
3. 循环板页读一次：三条时间条目在列，「夜间巡检」的下次时刻是今天 02:30（记 DOM 文本与 `view.json` 里对应字段）。
4. 等到 02:25 再读一次（条目未变），02:29 起每 30 秒读一次目标会话的会话流与循环板，直到 02:45 或读到投递为止。等待用后台任务，不要前台长 sleep。
5. 读到投递时记：投递时刻（DOM 时间戳或 `drive.jsonl`/`dispatch` 记录里的 at）、投进哪个会话、用户侧消息的逐字文字、回合的收场卡片文字（预期「还没登录 GLM」）、循环板条目的新文本（上次跑过 / 出错的原因）。也读工作区 ws-a 的 `.llm/loops/`、`.llm/execute/` 下当天的记录文件，把投递与叫醒的记录行摘出来。
6. 02:45 仍没有投递也算结果：记下循环板条目、宿主日志（`desktop-out.txt`/`desktop-err.txt`）里 02:30 前后的行、`.llm/loops/` 下的记录，写「未投递」与看到的线索，不改代码、不猜原因。

## 记录与交回

`.agents/tasks/desktop-cold-fire/progress.md`：环境（同前两批的写法）、目标会话规则的代码依据（文件与行）、02:25 前的条目快照、投递的时间线（每 30 秒一次的读数摘录）、证据文件路径、收尾。交回报告一句话回答「02:30 的巡检有没有投进冷会话、回合有没有开始」，再给时间线与证据路径；红线与异常；收尾状态。
