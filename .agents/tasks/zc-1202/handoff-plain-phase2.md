# 交接单：写法检查切到第二阶段（zc/plain-phase2）

先读 `.agents/tasks/zc-1202/common.md`，再读原任务书 `.agents/tasks/zc-1202/
plain-phase2.md`。前一位车道在 2026-12-02 03:57 因套餐用量上限中断；盘点与改写已提交，
切换那笔做到一半没提交。你接着做完。

## 工作树现状

- 工作树 `.worktrees/zc-plain-phase2`，分支 `zc/plain-phase2`，落后本地 main 23 笔。
- 已提交 `2cd4e251`：七个没关闭的节点按写法规则改写了 `title` 与 `why`
  （`d-glm54`、`docs-at-hand-gen`、`zc-design-context-ug`、`zc-glm54`、`zc-no-adapter`、
  `zc-scratch-walk`、`zc-ug-metrics`）并重渲了 svg。
- 未提交（切换那笔做到一半）：`src/graph/plain.ts`（`PLAIN_PHASE`）、`src/graph/engine.ts`、
  `docs/ORCHESTRATION.md`（§2.9 讲阶段的句子）、`.agents/tasks/plain-ui/onepage-done.md`、
  `scripts/probe/run-probe.mjs`、四个 spec（`bootstrap-review`、`graph-cli`、`graph-engine`、
  `graph-tools`）。先读这些改动，再往下做。

## 变基时的图冲突怎么解

main 的图在这条分支分出之后动过：`zc-no-adapter` 与 `docs-at-hand-daily` 加了归因批注，
`zc-design-context-ug` 已关单（done），还新开了 `zc-loop-wake-outcome`。变基时
`docs/graph/nodes/*.json` 若冲突，**一律保留 main 那一侧的文件**，再用图命令行把分支上
改好的 `title`、`why` 重新写进去（`edit` 操作，`title` 与 `why` 是 llm 可改字段），
不要手工合并 JSON；改完 `npm run -s graph:render`。main 上新出现的没关闭的节点也在
盘点范围内，按同一套规则改写。`run-probe.mjs` 在 main 上变了（收尾写 verdict.json、
隔离断言按写入者判、另两条车道加的检查），两边都留。

## 剩下要做

1. 变基到本地 main，按上面的办法解图的冲突。
2. 把切换那笔做完并单独提交（改写那笔与切换那笔分开）；盘点清单留在进度文件里。
3. 门禁三道全绿；全量探针一次。
4. 进度文件写进工作树 `.agents/tasks/zc-plain-phase2/progress.md`：按规则名的盘点计数、
   改写了哪些、补了哪些契约用例、门禁与探针数字、两笔提交的哈希。
5. 推分支到 origin，交回。

## 纪律

- 等后台任务的完成通知，别轮询；同一份代码已经过了的门禁不重跑。
- 不发真实模型请求，不碰 `.llm/probe-lock*`。
- 干净区：文件、提交说明、进度文件里不写人设与语气词。
