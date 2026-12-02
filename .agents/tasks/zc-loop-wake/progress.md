# zc-loop-wake 车道进度（2026-12-02）

任务书：`.agents/tasks/zc-1202/loop-wake-outcome.md`（投递记宿主 D1、叫醒结果对账 D3、
docs、L2）。工作树 `.worktrees/zc-loop-wake`，分支 `zc/loop-wake`，日志前缀 `lwk`。
以本地 main `e4da6214`（含 zc/loop-reason 合并）为基。

## 结论

1. **D1 已做**（提交 441e1030）：运行时的 `record` 给每条带 `delivery` 的 `loop-done`
   补 `pid`、`startedAt`（本进程开始跑该项目的时刻）、`profile`（rc.3 app-boot
   `ProfileContext.name`，经 `toMetricsId` 整形；宿主不经 profile 启动时无此字段）。
   章只盖在记账上：`delivery: 'dsh'` 的回执可能是别的宿主投的，记录写的是记账进程的
   身份——台账答得了「谁写的记录」，答不了「谁投的」（后者归宿主侧 D2，已记 FACTS）。
   字段只加不改：`DoneRecord`、`shared/metrics.ts` 的 `LoopBodies['loop-done']`、
   `kinds/loops.ts` 的闭表都是加可选字段；现有读方（calc 的 outcome 计数、view 的
   recentOf、records 的 runEvents）不读这三个字段，行为不变。
2. **D3 已做**（提交 ce9562c7）：回合结果走官方事件——宿主上下文的 `session/event`
   （rc.3 `packages/core/session/src/index.ts:890–907`，`commit` 同步通知观察者），
   `turn/end` 带 rc.3 agent-loop 构造的结构化 reason（`agent.ts:403–415`，error 带
   `{message, code}`），本仓库 metrics/graph/guard 三行已订阅同款事件，契约不是猜的。
   新模块 `src/loops/wake.ts`：折读器（每会话最近 8 个回合，事件形状异常不抛不改）+
   `wakeVerdict`（叫醒的回合 = 投递到达后 15 分钟窗口内起的第一个本进程见过开始的
   回合）。bind 在三条投递路（afterDue 宿主回执、ended 一次性回执、板兜底自投）记
   `delivered` 时把叫醒报给运行时；每一拍对账：error → 追加 `loop-wake-failed` 指标
   记录（entry/run/turn/code/messageId，id 与数字）+ `state.last` 改 `failed`/
   `wake-failed` + 行健康 `loops-wake:<entry>` 一句 degraded（下次投递正常自动收回）
   + 页面文字「投到了，但那一回合以报错收场」；completed → 不改；窗口内没有本进程
   见过开始的回合 → 不改账（跨宿主、跨重启的回合看不见：`turn/end` 只在回合所跑的
   进程里发布）。
3. **文档**（提交 cb3e4c16）：`ORCHESTRATION.md` §18.10 加两条（宿主标识、叫醒对账，
   含边界）；`FACTS.md` §3 记 D2 一条（schedule 存储随 DSH_HOME 全局共享、bundle 按
   profile 装载，第二宿主接走投递且 deliveryHistory 无宿主标识；宿主侧归属是挂账）。

## 官方契约引用（先读后用，未猜字段）

- `session/event`：rc.3 `packages/core/session/src/index.ts` 555（种子事件不发布）、
  890–907（`commit` 逐观察者同步发布 `(session, event)`）；`turn/start`/`turn/end`：
  rc.3 `packages/core/agent-loop/src/agent.ts` 329、403–415。
- `profileContext`：rc.3 `packages/boot/app-boot/src/profile-context.ts` 15–37
  （`ProfileContext.name`，declare module Context，「Present only in a profile
  launched by dsh」）；装机形状旁证 `reference/dsh-desktop-0.2.2-rc.1/dsh-base/
  cordis.patch.yml:22` 与 `dsh-web-app/cordis.patch.yml:39`（`ctx.get('profileContext')
  ?.name`）。
- 回执的 `deliveredAt`：`src/shared/dsh-min.ts:920`（`lastDelivery`，rc.1/rc.3 面，
  本仓库既有类型）。

## 设计决定与取舍

- 事件路由优先（任务书指令）：`session/event` 存在且已是本仓库三行的既用事件，不自己
  解会话日志。代价是对账只覆盖「本进程跑的回合」：另一宿主投递的叫醒（事故本体）本进程
  看不见 turn/end，不改账——这条边界写进 §18.10 与 FACTS 的 D2，宿主侧归属是根治处。
- 「改记为叫醒失败」的实现：流水只追加（writer 契约不重写），所以改账 = 新增
  `loop-wake-failed` 记录 + `state.last`（页面的最近一次运行）改成 `failed`/
  `wake-failed`。不加 `loop-done` 第二条：runEvents 会把一个 run 数两次。
- 配对窗口 15 分钟（`WAKE_TURN_WINDOW_MS`）：投递 → 复活 → 回合开始 normally 秒级；
  窗口外开始的回合不算叫醒的，防止把人后来的报错回合记到叫醒头上。
- D1 的章盖在 `record` 一处而不是三条 bind 投递点：所有带 delivery 的 loop-done
  （含 run.ts 兜底执行器、deferred 重跑）都盖上，无重复块（jscpd 棘轮）。
- 不做：`rerunPeakEnd` 的高峰叫醒不进对账（bind 的三条路是任务书点名的投递记录；
  高峰终局的投递走 deliver() 同路，但记录与对账口径不同，留待编排方决定是否扩展）；
  index.ts 的 profileContext 接线 6 行无单测（toMetricsId 整形与盖章已由
  loops-wake.spec 的 stamps 支覆盖）。

## 门禁与探针（编排方 2026-12-02 的静默槽指示后的中间状态：整链与探针待重跑）

- build：`.llm/logs/lwk-build.log` 退出码 0（最终状态 8c0da031 上重跑）。
- preflight：`.llm/logs/lwk-preflight.log` 退出码 0（22 rows composed；跑在 lint 修正
  之前，preflight 只看目录表与行，不受其后改动影响）。
- test：整链跑过一次，停在 test:1 的 lint 步——8 条 eslint 错误（`.llm/logs/
  lwk-test.log` 退出码 1；`reconcileWakes` 无 await 的 async、spec 里 6 处多余断言/
  断言与一处 let）。已在 8c0da031 修净，`scripts/check-lint.mjs` 单独重跑退出码 0
  （`.llm/logs/lwk-lint-fix.log`；eslint 57 抑制、knip 18、jscpd 1，全在棘轮地板）。
  受影响的三支 spec 单独重跑全绿：loops-wake 7/7、metrics-schema 10/10、
  loops-bind 25/25。test:1→3 整链与全量探针按编排方指示待静默槽。
- 探针（全量一次）：未跑（静默槽等待；run-probe 会自己在锁上排队，到点直接跑）。
- 日志拷贝与 SHA-256：见下节。

## 日志拷贝（`%TEMP%\glm-hourness-logs-1202\`）

| 日志 | 大小（字节） | SHA-256 |
| --- | --- | --- |
| `lwk-build.log` | 433 | `b783f02319d46464…`（全串 `b783f02319d4646483c9080c7d6d926679b8d023b4b8376700795621be230437`） |
| `lwk-preflight.log` | 261 | `a5252b601c817b1d…`（全串 `a5252b601c817b1dde880885b4034ea06dc799eec4a82a8e017c70746144aac7`） |
| `lwk-test.log` | 1999 | `ee264977bb8b1750…`（全串 `ee264977bb8b17503b9682c613840ba8428d1c1857c6e8872a871958a1196dae`） |
| `lwk-lint-fix.log` | 123 | `f980e80b052e3d1e…`（全串 `f980e80b052e3d1eddbb4b41a9d7c694c846435aa68ae6dd4d71ac9dc28da3a2`） |

## 提交

- 441e1030 D1：投递记录带记账进程的宿主标识（7 files）。
- ce9562c7 D3：叫醒结果对账 + `loops-wake.spec.ts`（13 files；spec 已登 test:1 链）。
- cb3e4c16 docs：ORCHESTRATION §18.10 两条 + FACTS §3 D2。
- 8c0da031 lint 修正 + 本进度文件（reconcileWakes 改同步、spec 去多余断言）。

## 没做 / 边界（如实）

- 跨宿主投递的叫醒对不了账（回合跑在别的进程，`session/event` 只在本进程发布）——
  这是 D2 的宿主侧问题，FACTS 已记；本车道按任务书只做包侧能做的。
- 宿主定时器的归属、页面句式、`fillQuotaBoard` 与额度停住行：任务书排除，未碰。
- 本车道未发真实模型请求、未跑标定、未读未拷凭证、未写 `~/.dsh`（只读了只读车道已
  落盘的归因报告）、未起桌面实例、未碰探针锁（锁由 runner 自管）。
