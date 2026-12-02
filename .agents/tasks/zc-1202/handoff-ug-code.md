# 交接单：用户图代码收尾（zc/ug-code）

先读 `.agents/tasks/zc-1202/common.md`，再读原任务书 `.agents/tasks/zc-1202/ug-code.md`。前一位
车道在 2026-12-02 03:52 因套餐用量上限中断，工作树完好；你接着做完。

## 工作树现状

- 工作树 `.worktrees/zc-ug-code`，分支 `zc/ug-code`，三笔提交，树干净：
  - `9484e504` 晨报按用户流程写（设计 0.4.1 §5.6）
  - `3c85f250` 走一遍的预算计入复核与写证据、到截止线停写（§2.7 第 4 步）
  - `aad07701` 指标事件 `execute.walk-timeout`
- 落后本地 main 16 笔。main 上已合入 task-13、m7-10、GLM-5.4、探针运行器四条：
  `package.json` 测试链各多一个 spec（test:2 的 probe-isolation、test:3 的
  calibrate-score），`scripts/probe/run-probe.mjs` 收尾写 verdict.json、隔离断言按写入者
  判，`docs/ORCHESTRATION.md` §10.5 改过，HANDOFF 的 spec 数改成 250。
- 前一位车道的日志在主检出 `.llm/logs/`：`ugc-build.log`、`ugc-preflight.log`、
  `ugc-test.log`、`ugc-probe.log`——先读它们看门禁与探针各走到哪一步；没跑完的不算数。

## 剩下要做

1. 变基到本地 main（`git rebase main`）；冲突两边都留。
2. 门禁三道重跑（变基后的代码才算数）；全量探针一次。
3. 进度文件写进工作树 `.agents/tasks/zc-ug-code/progress.md`：三项各自的判定与证据、
   走一遍预算那项「改设计还是改实现」逐条的依据、门禁与探针数字。
4. 推分支到 origin，按原任务书交回。

## 纪律

- 等后台任务的完成通知，别轮询；同一份代码已经过了的门禁不重跑。
- 不发真实模型请求，不起任何桌面实例；探针锁由运行器管，等它，不碰 `.llm/probe-lock*`。
- 干净区：文件、提交说明、进度文件里不写人设与语气词。
