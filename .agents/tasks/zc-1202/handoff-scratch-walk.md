# 交接单：走一遍产出目录的 scratch-only 例外（zc/scratch-walk）

先读 `.agents/tasks/zc-1202/common.md`，再读原任务书 `.agents/tasks/zc-1202/
scratch-walk.md`。前一位车道在 2026-12-02 03:57 因套餐用量上限中断，工作树完好；你接
着做完。

## 工作树现状

- 工作树 `.worktrees/zc-scratch-walk`，分支 `zc/scratch-walk`，一笔提交 `1d48aed0`
  「wip: lane work」，树干净，落后本地 main 16 笔。这笔里有：`src/guard/scratch.ts` 的
  例外、`tests/guard-new-rules.spec.ts` 的用例、`scripts/probe/run-probe.mjs`（探针里
  quick dispatch 预提交驱动脚本的绕法去掉了）、`docs/ORCHESTRATION.md`、
  `.agents/tasks/user-graph/design.md` 的修订行，以及进度文件
  `.agents/tasks/zc-scratch-walk/progress.md`——先读进度文件看它做到哪。
- 前一位车道的日志在主检出 `.llm/logs/`：`scw-build.log`、`scw-preflight.log`、
  `scw-test.log`、`scw-test-a1/a2/a3/b1/b2.log`、`scw-canary-1/2.log`。

## 剩下要做

1. 读进度文件与日志，核对任务书每一条做到没有；差的补上。
2. 那笔「wip」按一件事一笔提交拆开重写（分支是自己的，允许改写）：守卫例外与用例一笔，
   探针绕法的去除一笔，文档与设计修订一笔，进度文件一笔。
3. 变基到本地 main（`git rebase main`）。main 上 `scripts/probe/run-probe.mjs` 变了
   （收尾写 verdict.json、隔离断言按写入者判、另两条车道加的检查），`package.json`
   测试链各多一个 spec；两边都留。
4. 门禁三道全绿；全量探针一次。
5. 推分支到 origin，按原任务书交回（例外的确切范围与设计出处、绕法找到没有、门禁与
   探针数字、提交清单）。

## 纪律

- 等后台任务的完成通知，别轮询；同一份代码已经过了的门禁不重跑。
- 不发真实模型请求，不碰 `.llm/probe-lock*`。
- 干净区：文件、提交说明、进度文件里不写人设与语气词。
