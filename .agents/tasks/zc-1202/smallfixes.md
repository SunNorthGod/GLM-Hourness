# task-13 任务书：委派子会话面裁剪补漏

先读 `.agents/tasks/zc-1202/common.md`。

## 背景

图节点 `task-13`（已批准，父节点 `hourness`）。task-8 的核查报告
`.agents/tasks/subagent-face-audit/report.md` §3.2 发现：`src/bootstrap/index.ts`
约 313–318 行对 `origin === 'subagent'` 直接返回不裁剪，于是所有委派子会话的工具
面都带着 `bootstrap_review`，与面迁移设计 `.agents/tasks/face-migration/design.md`
§6 D（「只留有开着接管的主 Agent」）及 `src/shared/tool-names.ts` 的注释矛盾。
面不是边界（工具体已按调用者拒），这是面噪音。

## 要做

- 该分支改为同样移除 `bootstrap_review`（委派子会话不可能是主 Agent）。实读确认
  这个 early-return 当初为什么在（注释、设计、相关 spec），确认反转不会误伤别的
  面。
- 验收（图节点原文）：
  1. 委派子会话（origin subagent）的工具面不再出现 `bootstrap_review`；
  2. 主 Agent（开着接管）的面保留 `bootstrap_review`，探针既有检查不红；
  3. build、preflight、相关单测绿。
- L2：找到钉 bootstrap 面的 spec 补用例（两种 origin 各一支）。
- L3：既有场景（`glm-dispatch`、`glm-exec-dispatch` 等，它们的 `requests.jsonl`
  逐请求记了工具面）加检查「worker / 子会话面无 `bootstrap_review`」，登记进
  `CHECK_SCENARIO_PREFIXES` / `CHECK_SCENARIO_LABELS`。
- 文档：`docs/ORCHESTRATION.md` §3 与面迁移设计里若有与此相反的句子，整条改到与
  现状一致；没有就不加。

## 工作区

工作树 `.worktrees/zc-smallfixes`，分支 `zc/smallfixes`，日志前缀 `sfx`。全量探针
收尾跑一次。
