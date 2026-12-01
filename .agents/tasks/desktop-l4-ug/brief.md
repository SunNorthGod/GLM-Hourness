# desktop-l4-ug lane brief

Verification lane, no code changes, no merges, no pushes (progress.md + task
docs only). Accumulated desktop L4 batch: user-graph U6/U7, request-card panel
display, subdir-instructions, context-window. Repo main at `826422cd` (built
dist required).

## Launch recipe (same as .agents/tasks/desktop-l4-rc3/progress.md)

- Desktop runtime 0.2.2-rc.3, Electron 44.7.0. Claim `.llm/desktop-lock/`
  owner.txt first (lane, pid, time); delete at teardown.
- Isolated instance ONLY: port 9357, marker `--glm-hourness-l4ug`, scratch
  root `%TEMP%\l4ug\` (dsh-home + user-data-dir + ws-* under it). Credentials/
  device-mid/.credentials.yaml/anonymous-id COPIED read-only into the scratch
  home, DELETED at teardown with recursive name-scan verification. CDP only;
  never system mouse/keyboard; never touch the person's desktop or profile.
- Profile b10-shape (both our packages + experimental; glm-zcode flash/low,
  danger-full-access; row toggles per check below). Junctions to this
  checkout's packages. Build per §5 first (log `.llm/logs/l4ug-build.log`).
- Window tricks from l4rc3 hold: instance hides itself; poke-show (relaunch
  exe same --user-data-dir; ShowWindow SW_RESTORE on own pid); screencast
  stale when hidden — pair screenshots with DOM text. Slash commands into the
  page via typefile ONLY (MSYS mangles argv).
- Teardown: Browser.close; #32770 = stop and report (orchestrator resolves
  owned instances); credential copies deleted and verified; evidence stays
  under `%TEMP%\l4ug\` + main checkout `.llm/l4ug/`; progress.md committed on
  branch `desktop-l4-ug`, pushed to origin (proxy).

## Checks (in this order; per-check PASS/FAIL with evidence)

1. **U6：面板「用户怎么用」页两种宽度**：ws 里经 /wish 走访谈画一张用户图
   （interview-expense-log 形状的最小用户图即可：角色+流程+步骤各几个），
   放行后核对 (a) 窄 dock 与宽 dock 两种宽度下「用户怎么用」页渲染
   （user-view 页签、流程进度行、步骤节点页「谁在做它」），(b) 首页的用户
   图行与「上次看之后」新行，(c) 需要你页对用户节点草稿的过滤（访谈中不铺
   「等批准」）。截图两种宽度各一套 + DOM 文本。这是 U6 的 L4（设计 §10
   U6 行、验收 41–44）。
2. **U7：walk 真实图片判读（stretch，前三项都过再上）**：在带用户图的 ws
   里派一件走一遍作业，证据用真实截图文件（先在 ws 里造页面/终端状态并截
   图落盘，作为 walk 证据路径写进任务）；核对 walk-review 复核子会话真的
   读到了图片（GLM-5.3-Flash 走 Anthropic base64 块，附件存储挂载在桌面有）
   且裁决落账（`await activation.result` 那条路），`hourness.walk-done`
   带判定，证据副本摘要进图。若复核侧读图失败，收集证据原样记录
   （缺陷清单交编排方，不修）。预算意识：这一项真实回合多，前三项控制在
   少回合，此项失败允许记录后收工。
3. **申报卡面板呈现（m4-request-card 第 10 条的桌面半边）**：ws 里触发一次
   工作区圈禁拒绝（写工作区外的文件），agent 经 request_exception 出方案
   文字；lane 以人身份经 CDP composer 回同意词；核对放行一次成功、二次同调
   被拒、面板首页/需要你页的申报卡呈现（题目+四行加粗）、`request:{ref,...}`
   关闭提醒后面板收起。截图 + journal 记录。
4. **glm-subdir-instructions 真会话**：scratch patch 里 `subdirInstructions:
   true`，组件目录放 AGENTS.md，新开 GLM 会话读该目录下文件；核对系统提示
   带子目录说明节、缺省关（不带 true 的第二 profile 或对照会话无此节）。
   结论记下：缺省值去留的建议（现缺省 false）。
5. **glm-context-window 重启核对**：glm-llm 行配 `contextWindow`（如
   256000），重启实例后核对 /glm-status 的行说明与新会话的模型声明
   （DSH 收到的 context window）；不合法值按缺省并部分生效的那支抽验一个。

真实 GLM 回合预算：检查 1 约 4–6 回合、3 约 3–4、4–5 各 1–2；flash/low 已够。
每回合前把断言写全。检查 2 若上，单独记回合数。

## Discipline (non-negotiable)

- 不碰 `.worktrees/ablation-trial`、`.worktrees/comms-split`；不碰主检出跟踪
  文件（dist 与本任务目录 progress.md 除外）；不改人的 `~/.dsh`（只读复制凭
  证，用完即删）；不碰人的鼠标键盘；人的桌面会话只读。
- 探针不跑；门禁日志写主检出 `.llm/logs/l4ug-*.log`；进度记
  `.agents/tasks/desktop-l4-ug/progress.md` 随分支提交推 origin
  （`https_proxy=http://127.0.0.1:7890`）；文件与 commit 零人设零语气词。
- 汇报：每检查 PASS/FAIL + 证据路径 + 真实回合数；缺陷只记录归因不开修复班。
