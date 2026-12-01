# desktop-l4-rc3 lane brief

Verification lane, no code changes, no merges, no pushes. Accumulated rc.3
desktop L4 batch. Repo main at `2818d130` (built dist required).

## Launch recipe (adapted from .agents/tasks/desktop-l4-bat/progress.md)

- Desktop runtime `@deepseek-ai/dsh-desktop/0.2.2-rc.3` (Electron 44.7.0 /
  Chrome 152). Claim the desktop lock first: create `.llm/desktop-lock/`
  (repo main checkout) with `owner.txt` (lane, pid, time); delete at teardown.
- Isolated instance ONLY: port 9356, marker `--glm-hourness-l4rc3`, scratch
  root `%TEMP%\l4rc3\` (dsh-home + user-data-dir + ws-* under it, deleted at
  teardown except evidence). Credentials/device-mid/.credentials.yaml/
  anonymous-id COPIED read-only into the scratch home, DELETED at teardown
  with a recursive name-scan verification. CDP only; never system mouse or
  keyboard; never touch the person's running desktop session or profile.
- Profile shape as l4bat (b10-shape: dsh-base + dsh-web-app + both our
  packages + 9 experimental; patch turns glm-llm on, flash/low,
  danger-full-access; per-check row toggles listed below), junctions to this
  checkout's packages.
- Build first per DEVELOPMENT §5 (locks empty check, then `npm run build`,
  exit 0, log to main checkout `.llm/logs/l4rc3-build.log`).
- Window notes from l4bat hold: the instance minimizes/hides itself; use
  poke-show tricks (relaunch exe with SAME --user-data-dir; ShowWindow
  SW_RESTORE on your own pid's MainWindowHandle); screencast returns stale
  frames when hidden — always pair screenshots with DOM text extraction.
- Teardown: Browser.close; NO #32770 dialog expected (stop and report if one
  appears); credential copies deleted and verified; evidence stays under
  `%TEMP%\l4rc3\` plus main checkout `.llm/l4rc3/` notes.
- Never kill desktop processes by exe path; command-line marker match or CDP
  Browser.close only.

## Checks (work in this order; per-check PASS/FAIL with evidence paths)

1. **schedule_edit 参数形状核实**（rc.1 时代 UNVERIFIED 遗留，src/loops/guard.ts
   按 `args.id` 顶层读法有注释标注）。方法：只读提取装机 rc.3 asar 里
   dsh-tool-schedule 的工具 schema（Electron node mode 解到临时目录），与
   guard 的读法逐字段对照；结论写进 progress.md，形状不符时只记录（缺陷另开，
   本车道不改代码）。
2. **/loops accept 两步与 /loops reject**：scratch ws 里 /wish 成为主 Agent 后
   loop_propose 提一项；走 `/loops accept` 两步（第一步后 30 分钟窗内第二步），
   字节落盘与脚本哈希钉住；再提一项走 `/loops reject`；流水 ops 序列核对
   （propose/accept/reject）。注意 l4bat 教训：普通会话不是主 Agent，
   loop_propose 会 forbidden，先 /wish。
3. **m4-checks 桌面 L4**：env 行启用（profile patch 打开），ws 里触发一次文件
   写，核对检查条目真的跑（view.json/规则板页明细、行健康），检查失败与通过
   两种呈现任取其一即可，但要真跑不是只看页面。
4. **dtm 规则页维护后的超时行**：rules_propose 提一条 script 规则（带
   estimateSeconds），/rules accept 两步装上，触发一次（慢调用或正常调用），
   核对规则板页超时行的四来源、取值史与超时记录呈现
   （582efa5b；`.llm/rules/timing.jsonl` 有 run/value/timeout 行）。
5. **metrics L4（第 9 步）**：指标行启用；核对 (a) 指标板页渲染 view.json
   （homeLine 三句、九组板块），(b) `/glm-status` 里 metrics 行说明带
   「额度：已提供」（metrics-pricing 响应式修复 ① 的桌面核对欠账），(c) ws 的
   `.llm/metrics/` 流水在真实会话里落行。
6. **status-hub L4（第 6 批之后）**：operate 行启用（l4bat 配方已开）；核对
   operate.morning / operate.weekly 两条时间条目在循环板上；`/hourness` 的
   「面板」「额度」两节逐字来自条目（agent 档无 person 条目）。
7. **M7 L4 余项**：(a) hourness_report {kind:'morning'} 在 scratch ws 出四答晨
   报（fourAnswers），(b) 面板第 17 条真图核对：ws 图上放一个带方向清单的目
   标（graph CLI 造），面板首页的方向清单与 M7 derivedStage 呈现核对
   （m8 条件 17）。patrol spot 与 m7-7 已由 l4bat 关掉，不用重跑。
8. **lessons path reminder 桌面 L4**：ws 里种子一条经验（lessons CLI 或工具）
   + 组件目录放一个 AGENTS.md；GLM 会话 read/write/edit 该目录下文件成功后，
   核对提醒行带路径匹配经验、组件 AGENTS.md 决策的图上现状、开着的活；宿主
   未送达组件 AGENTS.md 时正文补上的那支至少核一侧（4b7b202c / 6fff4c29）。
9. **loops.unsynced-daily 板面核对**：/loops 板上该默认条目在、下次 18:05、
   tell-main + wake 标记对（defaults.ts 的字面）。真火由编排方 18:05 后在人的
   桌面另行观察，不在本车道。

Checks 3/4/6/7 涉及真实会话回合；flash/low 已够。预算意识：真实 GLM 回合尽量
少而准（l4bat 全批 8 个回合）；每回合前把要核对的断言写全，避免烧轮次。

## Discipline (non-negotiable)

- 不碰 `.worktrees/ablation-trial`、`.worktrees/comms-split`；不碰主检出跟踪
  文件（允许 `npm run build` 产 dist 与本任务目录 progress.md）；不改人的
  `~/.dsh` profile（只读复制凭证，用完即删）；不碰人的鼠标键盘；人的桌面会话
  只读。
- 探针本车道不跑（无探针锁需求）；门禁日志写主检出 `.llm/logs/l4rc3-*.log`。
- 进度记 `.agents/tasks/desktop-l4-rc3/progress.md`（随分支提交到
  `desktop-l4-rc3` 分支，推 origin，`https_proxy=http://127.0.0.1:7890`）；
  文件与 commit 零人设零语气词。
- 汇报：每检查 PASS/FAIL + 证据路径 + 真实回合数 + 提交号；发现缺陷只记录并
  归因，不开修复班（缺陷清单交编排方派单）。
- MSYS 陷阱：给页面送 `/loops` 这类斜杠命令一律 typefile（`.agents/tasks/m2-panel/cdp.mjs`
  的 evalfile/typefile），不走 argv。
