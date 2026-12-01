# 循环行跳过原因落账任务书

先读 `.agents/tasks/zc-1202/common.md`。

## 背景

`.agents/tasks/docs-at-hand/real-fire-2026-12-02.md` §5：`memory.dream-nightly` 四次运行全
部落账 `skipped, reason: plugin-reason`，真实原因（按代码与文件系统推断是
`no-transcripts`）在流水、state、页面里都查不到；`metrics.selfcheck` 两次同样被吞。根因
在 `src/loops/records.ts` 的 `reasonCode`：插件自报的原因词不在封闭码表 `RUN_REASONS`
里，一律落 `plugin-reason`。循环板页面只见「这次不用跑」，真火排障只能靠耗时反推。

## 要做（一件事一个提交）

1. **原因词落账**。先读 `records.ts`、`src/memory/loop-entry.ts:110-169`（dream 的五个
   原因词）、`src/metrics` 里 selfcheck 的原因词、循环板 view 与页面取 reason 的地方
   （`src/loops/view.ts`、`ui/src/loops/`），再读 `docs/ORCHESTRATION.md` §18 对 run 记录
   与原因码的条款。两条路选一条，写清依据：
   - 把本仓库自己插件的原因词收编进码表（生产方是自己的代码、词集封闭，就收编）；
   - 或保留封闭码表，把插件原文随 run 记一处自由文本（码表是给 id 形约束用的，自由文本
     另放字段）。
   两种都不许放宽既有字段约束来迁就。同批让「为什么跳过」能从 run 记录读出来；页面
   文案只有在既有写法函数已经按 reason 分支时才跟着加词，不新造句式。
2. **过期注释**：`src/operate/index.ts` 头注与 `packages/hourness/cordis.patch.yml` 的
   operate 行注释仍写两条时间条目，`src/operate/entries.ts` 实际交三条（patrol 是
   2026-11-16 加的）。改成三条。

## 验证

L2：`tests/loops-*.spec.ts` 加用例钉住新映射（dream 五词、selfcheck 的词、未知词仍落
`plugin-reason`）。门禁三道全绿；全量探针一次（钉着 `plugin-reason` 的场景按实读改期
望、不放宽断言）。`docs/ORCHESTRATION.md` §18 与行为同批改；文档对账车道
（`zc/docs-drift`）已交回，若它改过同一段，变基时两边都留。

## 不在本车道

- `src/loops/index.ts` 的 `fillQuotaBoard`（goal-2 验证车道在改）、`src/loops/view.ts`
  的额度停住行（面板修复车道在改）。你若也要动 `view.ts`，只动取 reason 的那一处。

## 工作区

工作树 `.worktrees/zc-loop-reason`，分支 `zc/loop-reason`，日志前缀 `lrs`。
