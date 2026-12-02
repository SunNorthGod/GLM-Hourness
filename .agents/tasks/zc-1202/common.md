# 2026-12-02 批次公共纪律（每条车道开工前必读）

仓库 `C:\Users\29596\Desktop\Project\GLM-Hourness`，main 在 `30a14d9d`（已推两个远端；推送
main 由编排方做）。仓库规则见根 `AGENTS.md`，流程见 `docs/DEVELOPMENT.md`。开工先读项目
经验板 `.llm/lessons.jsonl`（按与本车道相关的关键词挑读），再读本车道的任务书。

## 工作区（写代码的车道）

- 在主检出根建工作树：`git worktree add .worktrees/<车道> -b <分支> main`。然后把
  主检出的 `node_modules` 以目录联接（junction）挂进工作树：写成 `.ps1` 文件用
  `powershell -NoProfile -File` 跑（`New-Item -ItemType Junction -Path
  <工作树>\node_modules -Target <主检出>\node_modules`）。**不要**在 Git Bash 里
  内联 `cmd //c` 带路径的命令（MSYS 会吃掉路径）。
- **主检出是共享工作区**：不改它的跟踪文件、不在里面切分支、不合并 main、不推
  main。工作树与分支交回后保留，退役由编排方做——车道不删工作树，不对
  `node_modules` 用 robocopy /MIR（联接会被穿到主检出）。
- 分支推 origin（`https_proxy=http://127.0.0.1:7890 git push -u origin <分支>`，
  自己的分支允许 `--force-with-lease`）。
- 交回前 `main` 若已前进：`git rebase main`，解完冲突重跑门禁。
- 不碰 `.worktrees/ablation-trial`、`.worktrees/comms-split`，以及 `.worktrees/` 下
  已无分支的残骸目录（`hz-*`、`zc-ug-code`、`zc-bootstrap-entries`）。

## 门禁与探针

- 门禁顺序 `npm run build` → `npm run preflight` → `npm test`，日志重定向到主检出
  `.llm/logs/<前缀>-*.log`（工作树里的日志会随落地消失），退出码直传并追加到日志
  末行（不接管道）。每份日志写完拷一份到 `%TEMP%\glm-hourness-logs-1202\` 并记
  SHA-256。日志文件名不带冒号（`test1.log`，不是 `test:1.log`）。
- 探针：跑前 `unset GIT_CONFIG_COUNT GIT_CONFIG_KEY_0 GIT_CONFIG_VALUE_0`；全量
  `node scripts/probe/run-probe.mjs`，开发中用 `--only <场景名>` 定向跑，**全量只在
  收尾跑一次**（两把探针锁，多车道排队）。锁由 runner 自管：绝不手动删
  `.llm/probe-lock*`；锁被占就等或稍后重试。现行检查集 653 项（DSH 0.2.2-rc.5）；
  红项先归因，归不了因就是缺陷。新增检查必须登记进 `run-probe.mjs` 的
  `CHECK_SCENARIO_PREFIXES` / `CHECK_SCENARIO_LABELS`，否则 `--only` 部分跑时会被
  跳过并点名。
- **交回前全量探针必须跑成一次，数字写进进度文件**（「N/653，exit 0」或红项逐条
  归因）。用量上限、环境被打断等原因跑不成，就在交回报告第一行写明「全量探针未
  跑成」——本批有两条车道没跑成就被合入，主检出第一次全量探针查出 8 条红。
- 棘轮 eslint 57 / knip 18 / jscpd 1，只减不增。新 spec 文件登进 `package.json` 的
  `test:1/2/3` 链。改图节点不需要（见下）。
- 探针与标定不并行；本批车道**不发真实模型请求**、不跑标定、不读不拷凭证文件。
- 等后台任务的完成通知，不轮询；同一份代码已经过了的门禁不重跑。

## 红线

- 不碰 `~/.dsh`（只读可以，不改不写）；不碰桌面应用、人的鼠标键盘与任何运行中的
  会话；不起桌面隔离实例（桌面点验由编排方另排批次）。规则
  `docs/rules/rules.json` 的 `r-desktop-no-input`：含 CDP 鼠标键盘合成事件的命令
  一律禁止。
- 不写项目图 `docs/graph/`（图写入归编排方）；手改 `graph.svg` 也不要——确需重渲染
  用 `npm run -s graph:render`。写法检查自 2026-12-02 起在第二阶段：节点的 title、
  why、提案、未取之路、结论里出现里程碑号、节号、节点 id、文件名、错误码或词表外
  的术语，写入直接拒绝。
- 测试与文件里不放真实密钥。

## 收尾

- 一件事一个提交；提交说明照 `git log` 的现行风格。**干净区**：文件、提交、进度
  记录里零人设零语气词。
- 进度记 `.agents/tasks/<车道>/progress.md`，随分支提交。
- 任务书前提若实读后发现不成立：停下报告缺口（缺什么、从哪来），不硬造。
- 最终报告：每项结论写明验证到哪一层（实读代码 / L2 / L3），门禁与探针的退出码
  与数字，提交清单，没做的事与原因。坏消息先事实后语气，失败如实报。
