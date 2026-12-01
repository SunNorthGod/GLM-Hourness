# m4-review-fixes lane brief

The m4 closing review (`.agents/tasks/m4-final-review/review.md`, merged at
`2766989b`) recorded three non-blocking defects. Fix all three; each is tiny.
Repo main at `4e557c69`.

## Fixes (one commit each)

1. **D1（文档偏差）**：条款 1 的「声明列出未撤下规则」半句被人批准的 A2 采纳
   取代（`95cb4aaa`，DESIGN.md §5.2a 有 2026-11-10/13 批准记录）。找到该条款
   文档（review.md D1 行指认的位置；onepage-done 或 ORCHESTRATION §6.4 相应
   行），把半句改为与 A2 现状一致的表述。整句重写，不叠补丁注记。
2. **D2（低）**：`src/guard/lift.ts:306` 成功文案仍说「steps 不再列规则」，
   A2 后该变化不存在——删该从句，文案与现行行为一致。有钉这句文案的测试就
   同批改。
3. **D3（低）**：三张规则表 id 并集唯一缺单一断言——`tests/contracts.spec.ts`
   补一个并集唯一断言（实值无交集，断言防将来撞车）。

## Gates

build / preflight / test 全绿（退出码直传）；全量探针 ≥626/626；棘轮
eslint 57 / knip 18 / jscpd 1 不动。

## Discipline

- Worktree `.worktrees/m4fx -b m4fx`（junction 主检出 node_modules，退役先
  拆）；门禁日志写主检出 `.llm/logs/mfx-*.log`；探针锁 runner 自管、跑前清
  GIT_CONFIG_COUNT/GIT_CONFIG_KEY_0/GIT_CONFIG_VALUE_0。
- 分支推 origin（`https_proxy=http://127.0.0.1:7890`）；不推 main 不合并
  main；不碰 `.worktrees/ablation-trial`、`.worktrees/comms-split`；不碰主检
  出跟踪文件；不碰桌面；不碰人的鼠标键盘与 `~/.dsh`。
- 进度记 `.agents/tasks/m4-review-fixes/progress.md` 随分支提交；文件与
  commit 零人设零语气词。
