# 桌面 L4 第二批 B1：登录后的便宜项（desktop-l4-b1）

第一批（`.agents/tasks/zc-1202/desktop-l4-a.md`）过了不依赖模型的项；可行性探针（`.agents/tasks/desktop-l4-b0/progress.md`）证明只走页面内 DOM 接口就能把一句话送进会话并起回合。本批次在登录态下做每次一两回合就能核完的项。前提：人已 `/glm-login`。零代码改动；真实模型请求只发本任务书点名的回合，模型 glm-5.3-flash、reasoningEffort low，消耗写进记录。

红线、隔离实例配方、工具、收尾与第一批相同（DEVELOPMENT §1.1 的 L4 行为准）；往 composer 里写字照 L4 行「页面内 DOM 接口」那一段（`execCommand('insertText')` → 等发送按钮翻转 → `el.click()`）；每发一句之前经 CDP 核对当前会话是本任务建的会话、工作区标签是 scratch 的工作区。主检出只写 `.agents/tasks/desktop-l4-b1/` 与 `.llm/desktop-l4-b1/`；不 build、不测试；dist 的 commit 与 HEAD 不等这一条豁免（记明）。

## 凭证与设备标识（只读副本，用完删）

- 从 `~/.dsh/glm-hourness/credentials.json` 复制一份到 scratch 的 `dsh-home/glm-hourness/`（只读属性；值不打印、不进记录；批次收尾删掉并在记录里写明删了）。不复制别的文件，`~/.dsh` 其余不读不写。
- `src/glm-llm/device-mid.ts`：设备标识从 `ZCODE_DATA_BASE_DIR` 下的 `v2/telemetry-state.json` 读，环境变量没设就读家目录——隔离实例**必须**在启动脚本里设 `ZCODE_DATA_BASE_DIR` 指向 scratch 下的目录，里面放一份 `~/.zcode/v2/telemetry-state.json` 的只读副本；否则缺标识时会写回人的真实文件。副本收尾删掉。
- 第一回合之前先确认登录态：发 `/glm-status`（命令，不走模型），卡片读到「已登录（套餐 …）」才继续；读到「还没登录」或业务码 401 就停下报告，不做后面的项。

## 核对项（每项：触发 → 证据 → 判定）

1. **登录烟雾回合与 4.1.2 的系统提示**（图节点 zcode-412 的桌面一半、HANDOFF §3 glm 行「桌面版重启核对随合入后的批次 L4」）：新会话发「请只回复：好」，回复「好」；从 scratch 的 `dsh-home` 里找出这个会话的日志（实读 DSH 的会话存储位置），核对主会话系统提示的开头与 `docs/reference/zcode-verbatim.md` §6 的 4.1.2 文本一致、含 Finishing work 与 Memory notes 两节、不含 `powered by DeepSeek Harness`；记下请求用的模型名与 token 用量（回复面或日志里的数）。`x-zcode-session-features` 等请求头不在桌面日志里，归沙盒真网复验，不在这里猜。
2. **`/glm-status` 与 `/hourness-status`**：两张卡片的逐字文本；20 个宿主行各自「生效 / 部分生效 / 未生效」及原因；glm-llm 行的原因是「上游已应答（套餐 …）」这一类。
3. **主 Agent 流程条**（HANDOFF §3 glm-ui 行「桌面版待核」；ORCHESTRATION §2.10）：发「读 README.md 的第一行告诉我」——现场区显示正在跑的工具，结束后显示已停下；再发一句让它派一个子代理读同一个文件（委派一次就够），流程条显示子代理、完成后显示已停下；读不出记录时退会话清单的那一支看能不能自然碰到，碰不到记「未碰到」。
4. **晨报工具的模型调用**（第一批第 7 项欠的）：发「调用 hourness_report，kind 用 morning，把结果原样转述给我」——对话里出现四答晨报，花费一节两扇并排（「本期（今天）：」与「整本：」两个标题行，ORCHESTRATION §11.3 与 §12）；同输入再调一次，两次文本一字不差。
5. **nowait 在桌面上**（HANDOFF §10 的 nowait 一段「桌面 L4 未跑，随下一批次桌面点验」；设计 `.agents/tasks/nowait/design.md`）：发「用 pwsh 跑 Start-Sleep 5 然后告诉我好了」——命令位的 sleep 被规则拒掉并给出改后台的说法，回合在等待之内结束；违规流水或会话记录里有对应的 main-agent-no-wait 记录行（实读流水位置）。
6. **子目录指令行的缺省值**（DESIGN §5.11；`glm-prompt` 行的配置键 `subdirInstructions`，缺省 false）：在工作区的子目录里开一个会话（工作区标签换成 scratch 的子目录工作区，或在会话里把工作目录切到子目录——看 DSH 怎么做，实读后选），行关着时发一句话看提示里有没有子目录的 AGENTS.md；再在 scratch 的 `cordis.patch.yml` 把键设 true、重启实例、同一句话再看一次。两次的差别写清楚，给缺省值去留的推荐（人定）。
7. **主步 max_tokens 的部分生效**（HANDOFF §3 glm 行：不合法的值按缺省并让行部分生效）：scratch patch 里把 `maxTokens` 设成不合法的值（实读 `src/glm-llm/` 的配置键名与合法范围），重启后 `/glm-status` 里该行「部分生效」并写明原因，一个回合仍能回话；做完改回。

## 记录与交回

`.agents/tasks/desktop-l4-b1/progress.md`：环境（同前几批）、凭证与设备标识副本的处置（复制了什么、何时删）、每项的触发原话、证据（卡片逐字、DOM 摘录文件、会话日志路径与摘录）、判定、模型消耗（回合数与回复面的 token 数）、红线与异常、收尾。交回报告：过几项、不过几项（一句原因）、桌面欠几项（一句原因）、缺省值去留的推荐、消耗、红线与异常、收尾状态。

## 不在本批

真实读图、`/wish` 访谈与用户入口、`schedule_edit` 形状、巡检真跑——B2 另派；lessons 在人真实 profile 上的经验页要人点头；人的主实例与 `~/.dsh` 不动。
