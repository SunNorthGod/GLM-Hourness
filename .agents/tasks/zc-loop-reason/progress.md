# zc-loop-reason 车道进度（2026-12-02）

任务书 `.agents/tasks/zc-1202/loop-reason.md`；证据
`.agents/tasks/docs-at-hand/real-fire-2026-12-02.md` §5（`memory.dream-nightly`
四次跳过全部落账 `plugin-reason`，真实原因进不了流水）。工作树
`.worktrees/zc-loop-reason`，分支 `zc/loop-reason`，基线 main `2d2aae41`。

## 1. 两条路的取舍（选了收编）

- 路线 B（保留码表、插件原文另放自由文本字段）走不通：指标流水的字段表
  （`src/metrics/schema.ts` §4.4 的类型语法）只有 `int/num/bool/id/id[]/int[]/map/`
  枚举/一层 `rec`（成员限 `int/bool/id`），没有文字型；`loop-done` 的种类表
  （`src/metrics/kinds/loops.ts`）不认未知键。加自由文本要么扩语法、要么破
  §1.6「记数与引用，不记文字」，任务书明令两种都不许放宽既有字段约束。页面
  「最近跑过的」读的也是流水（`recentRecords`），流水放不进文字，页面同样读不到。
- 路线 A 的条件成立：被证据点名的生产方都是本仓库自己的代码、词集封闭——
  `runDream`（`src/memory/loop-entry.ts`）的跳过词四个：`no-project`、
  `no-transcripts`、`no-candidates`、`settled`（外加错误动作的 `action-missing`，
  已在表里）；`metrics.selfcheck`（`src/metrics/index.ts`）干净跳过是 `clean`。
  实读全部生产方（`grep "outcome: 'skipped'|'failed'"`）后，其余 harness 动作
  （execute 的 drive/trunk-check、loop-link）交的是成句的话，设计本来如此
  （`run.ts` `recordRun` 注释：行的原因是它的话，记录留码），不成码、不收编，
  继续落 `plugin-reason`（`tests/loops-run.spec.ts`、`tests/loops-peak.spec.ts`
  的既有断言原样成立）。
- 落点只在 `src/loops/records.ts` 的 `RUN_REASONS` 加一组五个词；四个映射点
  （`run.ts:1007/1011/1319`、`peak.ts:210`）的 `reasonCode` 调用零改动——词进表
  即被放行。页面文字不动：`view.ts` 的 `outcomeText` 只对 `refused`
  （`REFUSED_WORDS`）与 `suppressed`+`self-loop` 按 reason 分支，`skipped` 没有
  reason 分支，任务书限定只有已按 reason 分支的写法才跟词、不新造句式，
  所以「这次不用跑」保持原样，真实原因在流水记录里读。

## 2. 改动（提交 f27a95b1、8195fb80）

- `src/loops/records.ts`：`RUN_REASONS` 加「本仓库行自己的 harness 动作的跳过码」
  一组：`no-project`、`no-transcripts`、`no-candidates`、`settled`、`clean`；表头
  doc 注释补一句收编依据（生产方是自己的代码、词集封闭）。
- `tests/loops-records.spec.ts`：加一例钉住映射——dream 的五个词
  （`action-missing` 加四个新词）与 `clean` 过 `reasonCode` 原样保留、带它们的
  `skipped` `loop-done` 流水照收；未知词落 `plugin-reason` 的断言既有用例已在
  （`graph/invalid：节点不在`、中文句、undefined）。
- `docs/ORCHESTRATION.md`（行为同批）：§18.9 的码表分组里把收编写明（2026-12-02
  起，跳过的真实原因落进流水；表外原因词一律 `plugin-reason`）；§18.13 的拍
  条款补四个跳过码与「页面文字不变」。docs-drift 车道未动 §18.9 这一段
  （`git diff main...zc/docs-drift` 实查），变基无冲突面。
- `src/operate/index.ts:264` 与 `packages/hourness/cordis.patch.yml` 的 operate 行
  注释：「两条时间条目」改三条（`operate.patrol` 2026-11-16 加入，
  `src/operate/entries.ts` 实读三条）。任务书写的「index.ts 头注」实读已是三条，
  过期的是 264 行的交接处注释；patch.yml 两处照改。全仓 grep 无第三处
  「两条时间条目」。

## 3. 验证

- 门禁（工作树，日志在主检出 `.llm/logs/lrs-*.log`，副本在
  `%TEMP%\glm-hourness-logs-1202\`）：基线 main `2d2aae41` 上 build `exit=0`
  （SHA-256 076413db…34a02）、preflight `exit=0`（a5252b60…aac7）、test
  `exit=0`（d32db50d…95f3，4122/4122 全过、0 fail 0 skip）。
- 变基两次。第一次：main 前进到 `f7bd42fd`（zc/smallfixes 并入），`git rebase
  main` 零冲突；进来的改动与本车道文件只在 `docs/ORCHESTRATION.md` 的 §18 头行
  相交（task-7 的实现注记），原因码段与 §18.13 实查未被它碰。第二次（配额暂停
  复工后）：main 到 `4d7bc85b`（task-13、m7-10、glm54、zc/probe-runner 并入；
  `run-probe.mjs` 加 verdict.json 与按写者判的隔离断言，test 链各进一个新
  spec），再次零冲突，原因码段与 §18.13 仍未被进来的 diff 触及（实查
  `git diff f7bd42fd..main -- docs/ORCHESTRATION.md` 里无 RUN_REASONS/
  no-transcripts/18.13 行）。两次变基后车道四处编辑都完整。
- 变基后的 test 链红了三跑，每跑各红一例，全部归因并发负载（编排方的探针当时
  两把锁都在跑）：
  - lrs2（f7bd42fd 树）：`tests/env-checks.spec.ts:165`——真实进程 5 s 限停在
    6.2 s，断言要 `5.\d s`；单跑五次三绿两红，红的是同一断言。与经验板
    L-2d68e6（task-7 实碰的同一例并发 flake，单跑与复跑全量均绿）同形；
    glm54 车道的进度（main 上的 642fe114）也把同一例红归因机器负载。
  - lrs3（同树）：`tests/execute-modules.spec.ts:466` 一例红（rig 的 wake 收集
    断言），单跑即绿；进来的 diff 没有 execute 文件。
  - lrs4（同树）：又是 env-checks 同一断言（6.4 s）。
  - 本车道改动不经过 env 与 execute 路径；静默窗（编排方只占一把锁、负载
    <10%）复跑全量 lrs5：`exit=0`，4143/4143 全过（4122 基数 + 合入车道新
    spec 的 21 例），0 fail 0 skip。终版门禁以 lrs5 为准。
- 探针：全量一次，`node scripts/probe/run-probe.mjs`（工作树内，stdout/stderr
  重定向 `.llm/logs/lrs-probe.log`，先 unset 三个 GIT_CONFIG_*）；跑前探针锁被
  runner 的全量占着（owner.txt holder=probe-runner），由 runner 自身等锁协议排队。
  结果见下节（§4）。注意：探针跑在 `2d2aae41` 的树上（排队时 main 还没前进），
  用的是 runner 重构前的版本；之后 main 上的 zc/probe-runner 改了 runner 本身
  （verdict.json、按写者判隔离），它由编排方自己的全量探针验证，本车道改动与
  runner 无关（探针没有钉 `plugin-reason` 或 loop-done reason 的检查，重构后
  的 `run-probe.mjs` 实查仍无），按「全量只在收尾跑一次」不重跑。

## 4. 探针结果与棘轮

- 全量探针一次（工作树内跑，`node scripts/probe/run-probe.mjs`）：`635/635 passed`，
  PASS 635、FAIL 0、SKIP 0，`exit=0`。锁：先等 runner 的两把锁，随后认领
  `probe-lock-2` 跑完（锁协议内行为，未手碰锁文件）。日志
  `.llm/logs/lrs-probe.log`（SHA-256 c4aa8f38…2d54，副本在
  `%TEMP%\glm-hourness-logs-1202\`）。探针没有钉 `plugin-reason` 的检查
  （`grep plugin-reason scripts/probe/` 实查为空），无需改期望。
- 终版门禁数字（4d7bc85b 树，lrs5）：build `exit=0`（1d920cb8…7b606）、
  preflight `exit=0`（a5252b60…aac7）、test `exit=0`（a565e3ec…a432，
  4143/4143）。
- 棘轮：check-lint（eslint 抑制表 / knip 基线 / jscpd 指纹）随 test:1 通过，
  本车道没有新增发现，基线未动。

## 5. 没做的事与原因

- 页面与 `view.json` 文案零改动（含 ui/）：`skipped` 没有 reason 分支，任务书
  限定不加新句式；真实原因可从流水记录读出。
- `metrics.selfcheck` 出错分支（`skipped`、原因是异常文本）不收编：词不成集，
  继续落 `plugin-reason`；这是异常路径，任务书的「未知词仍落 plugin-reason」
  由测试钉住。
- `fillQuotaBoard` 与额度停住行未碰（goal-2 验证车道、面板修复车道在改）。
- 未推送由编排方决定（common.md：门禁链在跑，推送归编排方）。
