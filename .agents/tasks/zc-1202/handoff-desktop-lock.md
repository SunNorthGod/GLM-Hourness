# 交接单：桌面锁改成代码取锁（zc/desktop-lock）

先读 `.agents/tasks/zc-1202/common.md`，再读原任务书 `.agents/tasks/zc-1202/
desktop-lock-impl.md` 与方案稿 `.agents/tasks/bootstrap/desktop-lock-design-2026-12-02.md`。
前一位车道在 2026-12-02 03:51 因套餐用量上限中断，工作树完好；你接着做完。

## 工作树现状

- 工作树 `.worktrees/zc-desktop-lock`，分支 `zc/desktop-lock`，一笔提交 `5f997b2e`
  （`scripts/desktop/lock.mjs` 取主检出 `.llm/desktop-lock` 槽位，取锁、释放、死判与
  接管和探针锁同一套做法），树干净，落后本地 main 2 笔。
- 前一位车道的日志在主检出 `.llm/logs/`：`dlk-build.log`、`dlk-preflight.log`、
  `dlk-test.log`。它当时反复重跑是因为机器满载把计时型用例打红（`env-checks` 的真
  sleeper、`guard-scratch-worker` 的临时目录清理），不是改动的错；现在机器空了
  （负载 10% 以下）。先读日志看门禁走到哪一步。

## 剩下要做

1. 变基到本地 main（`git rebase main`）。
2. 门禁三道（build、preflight、test 三段）按 common.md 跑；全量探针一次。
3. 进度文件写进工作树 `.agents/tasks/zc-desktop-lock/progress.md`：每条验收做到哪、
   真机上做不完的步骤如实记「桌面欠」（取锁与免焦点点验随桌面批次补证）。
4. 推分支到 origin，按原任务书交回。

## 纪律

- 等后台任务的完成通知，别轮询；同一份代码已经过了的门禁不重跑。
- 不起任何桌面实例，不碰 `~/.dsh`，不碰 `.llm/probe-lock*`。
- 干净区：文件、提交说明、进度文件里不写人设与语气词。
