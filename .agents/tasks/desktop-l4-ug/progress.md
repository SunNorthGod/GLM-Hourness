# desktop-l4-ug lane progress (2026-11-20 execution)

Lane: desktop-l4-ug (main checkout @ 826422cd, built dist 826422c dirty=true —
untracked task docs only, per §5 not a problem; tracked files clean before and
after). Verification-only desktop L4 batch on rc.3, 5 checks in brief order.
Isolated instance only: port 9357, marker `--glm-hourness-l4ug`, scratch root
`%TEMP%\l4ug\` (dsh-home + user-data-dir + ws-a..ws-c), desktop lock
`.llm/desktop-lock/owner.txt` claimed before any instance start, deleted at
teardown. No probes run (no probe lock taken).

Install note: node_modules was found incomplete (typescript and .bin missing —
state predates this lane); `pnpm install --frozen-lockfile` restored it
(`.llm/logs/l4ug-install.log`, exit 0) before the §5 build
(`.llm/logs/l4ug-build.log`, exit 0, build-info `826422c`).

Instance: `@deepseek-ai/dsh-desktop/0.2.2-rc.3` (Electron 44.7.0 / Chrome 152),
started 00:41+08 via `.llm/l4ug/start-l4ug.ps1`. Profile b10-shape as
desktop-l4-rc3 (dsh-base + dsh-web-app + both packages + 9 experimental; patch:
glm-zcode flash/low, danger-full-access, glm-llm enabled), junctions to this
checkout's packages, 3 scratch workspaces ws-a..ws-c git-inited, credential
copies read-only (sizes 1374/36/551/37 B, same as rc3), values never printed.
Three instance starts in total (initial / phase 2 / phase 3 below), every stop
was `Browser.close` with NO #32770 dialog and lockfile released.

Patch phases (scratch home only, never the person's profile):
- phase 1 (initial): no `subdirInstructions`, no `contextWindow`.
- phase 2 (restart): `glm-hourness/glm-llm config.contextWindow: 256000`,
  `glm-hourness/glm-prompt config.subdirInstructions: true`.
- phase 3 (restart): `contextWindow: 99999` (invalid branch); phase-2's
  glm-prompt block later removed in place via dsh-hmr (no restart) for the
  check-4 control — the in-place patch change took effect.

Seeding before sessions: ws-c `src/comp/AGENTS.md` with marker
`COMP-SUBDIR-MARK-4e8f21` + `src/comp/a.ts` (check 4). ws-b got a minimal
approved goal `goal-1` via the graph CLI mid-check-3 (the panel's needsOf needs
a graph; the plain session files the request). ws-a's user graph came from the
real interview, not seeds.

## Checks (brief order)

1. **U6 面板「用户怎么用」页两种宽度 — PASS**。ws-a 经 `/wish` 三回合访谈
   （tk-j7rwjbvd）：goal-1 + 2 角色（记账的人、看账的人）+ 2 流程（记一笔
   3 步、看月底汇总 2 步）全部入图（均为 proposed——主 Agent 自写、未转述），
   需求卡 confirm 回话「对，就这样…」后 record_human_answer 通过，目标
   confirmed（设计阶段）。核实（验收 41–44 的桌面半边）：
   - (a) 两种宽度都渲染。窄档：面板容器 575 px（<760）单列 +
     「用户视角 / 开发视角」切换（`.glmg-uv-switch` 两个 filter 按钮，无
     `.glmg-uv-cols`），证据 `shots/c1-userview-narrow.png` + DOM
     `shots/c1-userview-narrow-dom.txt`。宽档：面板全屏后 detail 层 1519 px
     （uv 根 1491 px ≥760）两列并排（`.glmg-uv-cols`，section aria-label
     用户视角/开发视角 各一，无切换按钮），开发视角如实写「这个目标下还没有
     特性和任务」，证据 `shots/c1-userview-wide.png` + DOM。步骤节点页：
     面包屑 + 「谁在做它：还没人负责」+ 为什么/怎样算完成/最近发生，
     `shots/c1-step-node.png` + DOM。
   - (b) 首页效果是先用户图行「2 条流程：2 待你定 ›」、开发进度退到下一行
     「做完 0 件，没有剩下的」；「上次看之后」区渲染（「你在对话里确认了…」
     等），`shots/c1-home-postconfirm-dom.txt` + `shots/c1-home-mid-interview.png`。
   - (c) 访谈中需要你页只列 confirm 一件事，图上 9 个 proposed 用户节点草稿
     一件都不铺「等批准」——过滤即面板 1.1 needsOf（确认 44 条的保留项）。
     证据：访谈中 home 文本（需要你 · 1，唯一条目是 confirm 问话）。
   图状态副本 `.llm/l4ug/c1-graph-nodes/`（18 个节点文件）。
2. **U7 walk 真实图片判读（stretch）— 有界 PASS + 残余记录**。真实截图落盘
   走通：桌面面板页截图存进 `ws-c/evidence/userview-shot.png`（120092 B），
   GLM 会话 Read 该图后逐字引出图内文字（页标题「用户怎么用 · 桌面 l4ug
   核验（ws-a）」、步骤行「「记一笔」的第 2 步…没人负责」）并描述布局配色
   （深色主题、左侧导航、两栏）——模型真的读到了图。会话日志里工具结果带
   `{"type":"image","attachment":{"attachmentId":"sha256:636e7d6b…"}}`
   （桌面附件存储挂载；`image/jpeg 2700x1500, 125533 bytes` 元数据），
   证据 `.llm/l4ug/c2-image-evidence.txt`。glm-5.3-flash 目录声明
   `inputModalities ['text','image']`（src/glm-llm/models.ts），walk 的
   `walk_model_no_images` 拒绝路对 flash 不触发。
   **残余**：截图走法作业本身未上桌面——`startWalkJob` 只从目标验收派发进
   （`src/execute/dispatch.ts:473` reviewedTrunk 路），需要放行阶段、服务
   连线、norm-merge-gate walk 行整链，超出 stretch 预算；作业机制与「复核
   落账走 `await activation.result`」由探针 glm-exec-walk 覆盖（2026-11-17
   复核侧修复重钉）。交编排方定要不要补一次桌面全链。
3. **申报卡面板呈现（m4-request-card 第 10 条桌面半边）— PASS + 缺陷 1**。
   ws-b 普通会话（无 /wish，面板 requests 走当前会话投影）：Write 工作区外
   `l4ug-outside\escape.txt` 被 guard 拒（workspace-containment，拒绝原文在
   会话日志）；agent 经 request_exception 出申报（ref r-6jzanzjf，题目 +
   背景/推荐/疑问/不做四行 + 附 + 问话，`.llm/l4ug/c3-ask.txt`）；面板首页
   申报卡呈现（需要你 · 1，题目行 + 四行 + 回话指引行「还没有主 Agent：在
   输入框打 /wish」，`shots/c3-request-card-home.png` + DOM）——ws-b 先经图
   CLI 种了最小 approved 目标（面板 needsOf 需要 graph）。lane 经 CDP composer
   以人身份回同意词「可以」：`violations.jsonl` 落 request approved
   （words 可以、by human、via chat）+ grant 记录（signature
   6d058e5209b4fb0c，`.llm/l4ug/c3-violations.jsonl`）。放行语义：模型按
   原键序重发同一次 Write → 放行一次成功（文件落盘 26 B）→ 紧接着完全相同
   的第二次调用被重新拦截（新 ref r-bxn8tn6o）——一次性放行成立
   （`.llm/l4ug/c3-retry.jsonl`）。approved 关闭提醒后面板收起（需要你 · 0，
   `shots/c3-panel-after-approved.png`）。NeedsPage 入口仅在 >3 件时出现
   （1 件时首页卡即呈现，与 plain-ui 现行一致）。
4. **glm-subdir-instructions 真会话 — PASS，缺省值建议：保持 false**。
   真支（`subdirInstructions: true`）：新会话 Read `src/comp/a.ts` 后下一
   请求带 user 通知，`source.kind = glm-subdir-instructions`、
   `dirs = [ws-c\src\comp]`、正文含宿主措辞「Additional instructions from:
   src\comp\AGENTS.md」与组件 AGENTS.md 全文（标记词在场，381 字符），
   agent 复述确认（`.llm/l4ug/c45-evidence.jsonl`）。对照支（缺省 false，
   dsh-hmr 摘掉配置就地生效）：同配方重跑，0 条该来源通知。**缺省值建议
   保留 false（报告 §7 的 C）**，三条理由：(i) 组件 AGENTS.md 正文在 GLM 路
   已由经验行路径提醒送到（两个会话都实测到「Docs and lessons at hand for
   src/comp/a.ts」带全文），开启后同一文件正文在同回合重复两次（实测），
   多一条 user 消息 + 首触断缓存前缀换不来增量信息；(ii) ZCode 3.17.1 不送
   子目录指令，缺省关保持请求对齐；(iii) 要宿主对齐的 profile 自己设 true，
   dsh-hmr 就地生效、不需要重启。
5. **glm-context-window 申报窗口 — PASS（两支）**。真支（256000）：
   `/glm-status` 行说明带「上下文窗口 256000」（glm-llm 行激活文案，
   `.llm/l4ug/c5-glmstatus-raw.txt`）；新会话 `request/context` 事件记录
   `{"provider":"glm-zcode","model":"glm-5.3-flash","contextWindow":256000}`
   ——DSH 收到的申报窗口。不合法支（99999，< min 128000）：行状态
   「部分生效」，说明「…上下文窗口 512000）；上下文窗口配置 99999 不是
   128000 到 1000000 之间的整数，按缺省 512000」（`.llm/l4ug/c5-dones.txt`）；
   同会话首个请求 `request/context` 记录 512000，路由继续工作——按缺省 +
   部分生效 + 出声，三件俱在。

## 缺陷与发现清单（只记录归因，不修）

1. **缺陷｜guard 放行签名对参数键序敏感**：`src/guard/request.ts:57-63`
   `signatureOf` 文档写 canonical JSON，实现是 `{ ...source }` 保序展开 +
   `JSON.stringify`——键序不归一。实测：批准（r-6jzanzjf）送达后 agent 重试
   同参数同值调用，但参数键序颠倒（content 在前、file_path 在后），哈希变
   化，批准未消耗、按全新申报处理（新 ref r-o3ri536p）；让模型按原键序重发
   后放行精确消耗一次，二次同调被拒。归因：`signatureOf` 的「规范化」不含
   键排序（canonical JSON 应含）。证据 `.llm/l4ug/c3-turn4.jsonl`、
   `c3-retry.jsonl`、`c3-violations.jsonl`。
2. **发现｜面板 dock 宽度上限 576 px，两列阈值 760 在 dock 内不可达**：宿主
   grid 第三列 `minmax(0px, 576px)`（窗口 1280 与 1800 都一样），dock 内
   容器最多 575 px。「用户怎么用」两列在桌面可达的路是应用自带的「全屏」按
   钮把面板铺满窗口（detail 层 1519 px）——宽度证据两条都是这么取的。归因
   区域：宿主侧栏布局（非 hourness 行）；要不要给面板更宽容器或调阈值交
   编排方。
3. **观察｜面板工作区绑定滞后**：会话切到另一工作区（ws-a→ws-b）后面板图
   快照仍停在前一工作区，需要手动重开面板页签（或点「重新读取」）才跟上。
   根因未查。
4. **观察｜工作区树行点击语义**：行的 `onClick` 是 `onToggle`（展开/收起子
   行，app.asar 实读），切换工作区靠行 hover 后的「在 X 中新建会话」按钮或
   打开它的会话。rc3 车道的 `row.click()` 切换配方在当前构建不成立（本车道
   改用新建会话按钮）。归因区域：宿主侧栏。
5. **观察｜命令结果的 UI 呈现**：`/glm-status` 经 composer typefile+Enter
   执行成功（command/run + command/done 都在日志），但会话视图停留在空会话
   hero，结果不出现在可见区；读数一律走会话日志。可能与重启后会话恢复状态
   有关，未追根。
6. **残余｜截图 walk 全链未上桌面**：见检查 2 的残余记录，交编排方。

## 预算

真实 GLM 回合 10 个（全部 glm-5.3-flash low）：ws-a 3（/wish、九问一次给全
（2m44s）、confirm）；ws-b 3（越界请求、同意处理 12s、原键序重试指令）；
ws-c 4（子目录真支读图引用、99999 相位「你好」、对照支读图、图片判读）。
/glm-status、/wish 的命令事件与图 CLI 种子不耗模型回合。面板渲染、宽度
量测、日志读取全部本地。额度读数：01:21 面板 5 小时 max、每周未到峰值。

## 收尾状态（teardown）

- 实例退出：三次 start、三次 `Browser.close`，全部无 #32770 对话框、
  lockfile 释放、进程清空（最后一次 17:33Z 核验记录在案）。
- 凭证副本已删并递归名扫描核净：credentials.json / device-mid.txt /
  .credentials.yaml / .anonymous-user-id 四名全 `%TEMP%\l4ug`（含
  user-data-dir）无命中。人的 `~/.dsh` 只读复制，值未打印。
- 桌面锁 `.llm/desktop-lock/owner.txt`（及 claimed-at.txt）随收尾删除，
  持有期间每相位改写。
- 证据：主检出 `.llm/logs/l4ug-build.log`、`.llm/logs/l4ug-install.log`、
  `.llm/l4ug/`（shots/ 9 张截图与 DOM 文本、c1-graph-nodes/、c3-*/c4-*/c5-*
  日志摘录、cdp 日志、车道脚本）；`%TEMP%\l4ug\` 整树（会话日志、三相位
  patch、ws 内证据）留待复查后删除。
- 主检出跟踪文件零改动（build 产物 dist 与本任务目录除外）；
  `.worktrees/ablation-trial`、`.worktrees/comms-split` 未触碰；
  不合并、不推 main。
