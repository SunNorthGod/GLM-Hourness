# 写法检查切到第二阶段任务书

先读 `.agents/tasks/zc-1202/common.md`。

## 背景

`src/graph/plain.ts` 的 `PLAIN_PHASE` 现为 1（违反写法规则只警告、照常写入）。plain-ui
设计 1.3 §5.3 与 `docs/ORCHESTRATION.md` §2.9 定了切到 2（违反即拒绝），切换是单独一个
提交，回退就是改回常量。前提两条：没关闭的节点都已改写；每个写人读字段的入口有契
约测试。面板 17 条对账（`.agents/tasks/m8/plain17-audit-2026-12-02.md`）点名两条节点标
题还带「M7」（`docs-at-hand-gen`、`docs-at-hand-sync`）。编排方按人 2026-12-02 的委托
开工；人可推翻。

## 要做

1. **盘点**：读引擎里读图时对没关闭节点的写法提示（`src/graph/engine.ts` 用
   `nodePlainIssues` 的那一处）与 `src/graph/plain.ts` 的规则，用一次性脚本（放
   `%TEMP%`，不留在仓库）对 `docs/graph/nodes/*.json` 列出全部违反处：没关闭节点的
   `title` 与 `why`，问题的 `proposal` / `notTaken`（`conclusion` 两阶段都只警告，不
   算）。清单写进进度文件，每条带规则名、字段路径、原句。
2. **改写**（图操作，一笔提交）：逐条改到通过——标题与 `why` 用这个项目的使用者能
   懂的话，说做成后有什么不同、为什么做；编号、id、代码名、版本号与英文状态词放进
   `body`。走图 CLI 的 `edit`（`title`、`why` 是 llm 可改字段），`reason` 里写原句。
   2026-12-02 新立的 `zc-*` 与 `d-*` 节点多半带代码名（`NO_ADAPTER`、`GLM-5.4`、
   `4.1.2`、`M7` 一类），一并改写。改完 `npm run -s graph:render`。标题改动会影响面
   板上「做完 N 还剩 M」一类的计数与 spec 里钉着的字面：按实读改期望，不放宽断言。
3. **契约测试**：对照 §5.3 列的入口（图 CLI、图工具、面板模板的 `generated`、
   `propose_to_human`）核 `tests/` 里各有 `plainPhase: 2` 的用例；缺的补上。
4. **切换**（单独一笔）：`PLAIN_PHASE` 改 2；`docs/ORCHESTRATION.md` §2.9 讲阶段的
   那句与 plain-ui 一页稿里讲阶段的句子同批改到现状。
5. **验证**：门禁三道全绿；全量探针一次。探针场景若钉着带警告写入的行为，按实读改
   期望。

## 不在本车道

- 面板文案与控件（`zc/panel-fixes` 在做）；`design.md` 们的历史文本不改。
- 「晨报用量两扇窗」等要人定的事。

## 工作区

工作树 `.worktrees/zc-plain-phase2`，分支 `zc/plain-phase2`，日志前缀 `pp2`。改写那
笔提交与切换那笔分开，交回时各报哈希——主检出侧图的批注提交可能与改写冲突，编排方
按你的清单在主检出重放。
