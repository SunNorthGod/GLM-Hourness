# zc-docs-1202b 车道进度（2026-12-02）

任务书 `.agents/tasks/zc-1202/docs-1202b.md`（十车道合入后的 HANDOFF 与 ORCHESTRATION
对账）。工作树 `.worktrees/zc-docs-1202b`，分支 `zc/docs-1202b`，基点 main `ba8e3529`。
只改 `docs/HANDOFF.md`、`docs/ORCHESTRATION.md` 与本进度文件；没碰代码与 `docs/graph/`。

## 逐处改动（文件、条款、依据）

1. `docs/HANDOFF.md` §3 `loops` 行：
   - 「行自己带三个事件和四项条目」改「三个事件和五项默认条目（…每天 18:05 的下班
     检查…）」——依据 `src/loops/events.ts`（三个事件）与 `src/loops/defaults.ts`
     `LOOP_DEFAULTS` 五项（含 `loops.unsynced-daily`）。
   - 行尾追加 2026-12-02 四条车道的合入段：原因码收编（合并 `e4da6214`，
     `RUN_REASONS` 加 `no-project`/`no-transcripts`/`no-candidates`/`settled`/`clean`，
     实读 `src/loops/records.ts`）；`fillQuotaBoard` 异步整读用量流水（合并 `7322edfa`，
     实读 `src/loops/index.ts:393-426` 的 `open`/`readFile`/`close` 与
     `quotaUsageFactsOfText`）；`quotaWait` 与首页「推进停住」行（合并 `7bcabfb2`，
     实读 `src/loops/view.ts:185,505` 与 `src/loops/boards.ts:309-358`）；投递宿主章与
     叫醒对账（合并 `fb3a58e7`，实读 `src/loops/wake.ts` 头注与 `WAKE_TURN_WINDOW_MS`）。
   - 原文同一行里「三个事件」经实读本来就对（`loops.host-restarted`、
     `loops.waiting-on-human`、`loops.file-changed`），未改。
2. `docs/HANDOFF.md` §3 `guard` 行：行尾追加 scratch-only 的走一遍目录豁免
   （`tests/walk/`、`.hourness/walk/`，工作区根与其登记工作树）与合入后的两笔守卫
   hotfix（`90a49ec0` 每个根算它自己；`575b6765` 工作树列表判定时实时读）。依据
   `src/guard/scratch.ts` 实读（`WALK_TEST_DIR`/`WALK_OUT_DIR`、`walkPrefixesOf` 在
   判定时调用、文件头注两段豁免说明）与 `git log`。
3. `docs/HANDOFF.md` §3 `design` 行：「未做、留给后面的（写法检查第一阶段…切到第二
   阶段等…）」整句重写为「写法检查已上线第二阶段」（合并 `9fd605c7`）。依据
   `src/graph/plain.ts:25` 的 `PLAIN_PHASE: 1 | 2 = 2` 实读与 ORCHESTRATION §2.9
   现行文本。
4. `docs/HANDOFF.md` §8 面板与新手引导（`m8-plain-language`）行：「仍要等的」段整段
   重写——移出已落地的三件（第 17 条代码一半 `moduleStateOf` 读 `derivedStage`、
   推进停住一行、写法检查第二阶段），记入 `zc/panel-fixes` 合并 `7bcabfb2` 的面板
   补齐（回话行、说重点折叠词、建图按钮、提示句、`liveOf` 口径）；「第 17 条真图
   核对」保留，注明代码一半已齐。依据 `zc/panel-fixes/progress.md` 十笔提交清单与
   `zc/panel-fixes.md` 任务书。
5. `docs/HANDOFF.md` §8 用户图行：在「还缺」前插入 2026-12-02 `zc/ug-code` 合并
   `789db7a1` 的收口段（四答晨报按流程写、走一遍预算 `budgetMs` 与 `WALK_WRITE_MS`、
   `execute.walk-timeout` 闭表 24/3/96、`operate-report` 六行检查）。依据
   `zc/ug-code/progress.md` 三项判定与 `src/metrics/kinds/execute.ts` 实读。
6. `docs/HANDOFF.md` §5 新增第 32 条：flake-handback 的四例计时断言改钉形状
   （合并 `489c357c`）。依据 `zc/flake-handback/progress.md` 的四节判定与提交清单。
7. `docs/HANDOFF.md` §11 纪律行与等待清单两处：桌面锁（`scripts/desktop/lock.mjs`，
   `DEVELOPMENT.md` §1.1 L4 行已由该车道改好，实读核对）；「面板第二阶段随面板线」
   移出等待清单（已上线）。依据 `zc-desktop-lock/progress.md` 与 DEVELOPMENT.md
   §1.1 现行文本。
8. `docs/ORCHESTRATION.md` §18.5「第 13、14 项」条：`loops.deps-after-merge`
   「此刻没有谁声明，列为灰显」改准——执行行声明的 `hourness.trunk-advanced`、
   `hourness.outside-advance`（`src/execute/entries.ts:37,39,103,115`），执行行
   2026-11-07 起默认启用（`packages/hourness/cordis.patch.yml` 实读仅 operate、
   `agent-team`、`tool-agent-team` 带禁用）。同条目的 peak 两项归属经实读本来就准
   （`loops.peak-start` `self` 条目、`by: 'glm-hourness/rules'`，`src/loops/
   defaults.ts:93`；循环板只记 `delegated` 一条运行，`src/loops/run.ts:604-627`；
   GLM 会话的高峰提醒是 `glm-prompt` 行自己的步 notice，
   `src/glm-prompt/peak-reminder.ts`，与循环板这条无关——任务书点名的「归属」实读
   后原文无须改），未改。
9. `docs/ORCHESTRATION.md` §18.9 原因码分组的「投递」一组补 `wake-failed`
   （`RUN_REASONS` 实读在位，指向 §18.10 的对账条目）。§18.10 正文两条
   （宿主章、叫醒对账）已随 `fb3a58e7` 的 cb3e4c16 落在 main，与 `zc/loop-wake`
   行为逐条对照（窗口 15 分钟、三条投递路、跨宿主不改账、
   `loop-wake-failed` 字段表）无出入，未再改。

## 核对后未改的行

- §3 `glm-prompt` 行「GLM 会话进入高峰时段时收到一条提醒（§11.4）」：与
  `peak-reminder.ts` 一致，未改。
- §8 接管行的用户入口批：`zc/bootstrap-entries` 的段落已在 main（合并 `89f4ea41`
  随行文），任务书说「核对即可」，核对一致，未改。
- `docs/DEVELOPMENT.md` 桌面验证行：`zc/desktop-lock` 已整段重写（实读 L4 行含
  acquire/release 与锁尺寸），未改。
- ORCHESTRATION §16 规则表、§17.9、§18.7、§2.9、§10.6、§17.15：`zc/scratch-walk`、
  `zc/panel-fixes`、`zc/plain-phase2`、`zc/ug-code` 各车道已按行为同批写好（grep
  实证 `tests/walk`、`quotaWait`、`PLAIN_PHASE = 2`、`execute.walk-timeout` 在位），
  未改。
- §2 的 spec 数、§8 指标行「90 种闭表」等更早时点的快照句：带日期的历史记录，任务书
  未点名，不动。

## 门禁

文档改动，跑任务书指定的三道（`lessons-docs.spec.ts` 等读文档的 spec 在链上，
实查只吃假路径，不读本文）；不跑探针。日志在主检出 `.llm/logs/dcb-build.log`、
`dcb-preflight.log`、`dcb-test.log`，末行退出码。

- build：exit 0
- preflight：exit 0
- test：exit 0（顶层 `ok` 4158 条、`not ok` 0 条；`# fail 0`）

日志各拷一份到 `%TEMP%\glm-hourness-logs-1202\` 并记 SHA-256：

| 日志 | SHA-256 |
| --- | --- |
| `dcb-build.log` | `5e11a3ab29d6828c461d133b46f537354906c2d2e9bca5ee03dd2cd877949dde` |
| `dcb-preflight.log` | `91dde3eefd8cb030fed1c79397a4190a36754db0274b98f2d41ca295bb25ba2b` |
| `dcb-test.log` | `cc8438227c7a033e377bb7752bef4a29e9a3d3efe12e483377fc30cfdb6243b8` |

## 提交（基点 main `ba8e3529`，交回时 main 未前进，未 rebase）

- `4d93164e` HANDOFF §3 loops 行（五项默认条目 + 四车道合入段）
- `3f0f21a0` HANDOFF §3 guard 行（走一遍豁免与两笔 hotfix）
- `c81016ad` HANDOFF 其余对账（design 行、§8 两行、§5 第 32 条、§11 两处）
- `17c5c4c1` ORCHESTRATION §18.5 deps 灰显句改准（peak 归属实读后原文即准，未改）
- `14e50504` ORCHESTRATION §18.9 补 wake-failed（§18.10 其余与 loop-wake 无出入）
- `fb03f6c2` §5 第 32 条措辞校准（三例计时、一例清理竞态）
- 本进度文件（最后一笔）
