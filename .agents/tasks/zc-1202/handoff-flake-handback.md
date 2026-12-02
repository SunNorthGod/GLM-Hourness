# 交接单：三条偶发红的根因（zc/flake-handback）

先读 `.agents/tasks/zc-1202/common.md`，再读原任务书 `.agents/tasks/zc-1202/
flake-handback.md`。前一位车道在 2026-12-02 03:57 因套餐用量上限中断；它手里有三条
偶发，修到一半，工作树里有没提交的改动。你接着做完。

## 三条偶发

1. `tests/execute-handback.spec.ts:914`「验收作废重派保留理由」——高负载下红过一次，
   断言 `the re-dispatch did not keep the reason`（:929），单跑 28/28。原任务书要它量复现率、
   二分测试竞态还是产品缺陷（产品若存在「派发已激活、记录未落」的窗口就修在根上）。
2. `tests/guard-scratch-worker.spec.ts` 用例 6 清理临时目录 `ENOTEMPTY`（Windows 竞态；
   经验板 L-2d68e6 同族）——要求找共用的清理助手、在一处加有界重试（ENOTEMPTY /
   EBUSY / EPERM，win32），不在每个 spec 里各打一个补丁。
3. `tests/env-checks.spec.ts:165`「真的 sleeper 到上限被停」——编排方诊断出两种形态：
   (a) 杀进程加收尾约 1 秒，通知写「stopped after 6.0 s」，测试正则只认 `5\.\d`；
   (b) 杀进程加收尾超过 `src/env/runner.ts:75` 的 `KILL_SETTLE_MS = 1_500`，`:593` 的等待
   窗口先到，这一步拿不到停下的通知（设计上推到下一步）。在已推的上一版 main 上同样
   复现，不是回归。判根：形态 (a) 是测试（elapsed 是墙钟、天然 ≥ 上限；保留精确的
   `limit 5 s` 与日志里的 `ms: 5000, censored: true`）；形态 (b) 判产品的收尾预算对满载
   机器是不是太紧，还是测试该接受推迟的形态——改产品常量就单独一笔、注释写理由。

## 工作树现状

- 工作树 `.worktrees/zc-flake-handback`，分支 `zc/flake-handback`，没有提交，落后本地
  main 34 笔。未提交的改动：`package.json`（多半是把新 spec 登进测试链）、
  `tests/execute-handback.spec.ts`、`tests/guard-scratch-worker.spec.ts`、
  `tests/panel-helpers.ts`、新文件 `tests/tmp-dir.ts` 与 `tests/tmp-dir.spec.ts`（带重试
  的共用临时目录助手）。先读这些改动，按原任务书的标准判它们是修在根上还是盖了一层，
  再决定留不留；留的按一条偶发一笔提交。
- 前一位车道的测量记录没找到专门的日志前缀；在主检出 `.llm/logs/` 里找 2026-12-02
  02:00–04:00 之间写的、名字带 handback / scratch / env-checks 的日志。找不到数字就
  重新量（量法照原任务书），不编。
- 本地 main 的 `package.json` 已经变了（test:2 多 probe-isolation、test:3 多
  calibrate-score），变基时登记都留。

## 剩下要做

1. 读未提交改动，留的提交；变基到本地 main。
2. 第 3 条按上面的诊断修（先量，再改）。
3. 门禁三道全绿；改到 `src/env/runner.ts` 就跑一次全量探针，只改测试就不必。
4. 进度文件写进工作树 `.agents/tasks/zc-flake-handback/progress.md`：每条的复现率、
   根因判定、修法、修后的复测数字。
5. 推分支到 origin，交回。

## 纪律

- 等后台任务的完成通知，别轮询；同一份代码已经过了的门禁不重跑。
- 不发真实模型请求，不碰 `.llm/probe-lock*`。
- 干净区：文件、提交说明、进度文件里不写人设与语气词。
