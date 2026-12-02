# zc-metrics-window 进度

分支 `zc/metrics-window`，基点 main `80df3172`。工作树 `.worktrees/zc-metrics-window`。

## 根因

`src/metrics/read.ts` 的 `journalFiles` 拿文件名的 UTC 日期与窗口端点 instant 的日期前缀
比较（`dateOf` = 前 10 字符），窗口端点被截成日期。指标板「最近 7 天」的 `to` 是明天本地
零点，UTC+8 上是当天 16:00Z，`dateOf(to)` = 今天，当天的 `events-<日期>.jsonl` 整份不读；
「前 7 天」同样丢窗尾。出处：`.agents/tasks/desktop-l4-a/progress.md` 第 3 项、
`docs/HANDOFF.md` §5 第 33 条、图节点 `zc-metrics-window`。

## 规格来源（实读）

- 任务书 `.agents/tasks/zc-1202/metrics-window.md`；纪律 `.agents/tasks/zc-1202/common.md`
  （其中的基点与探针数字是上一批的，以任务书为准）。
- 图节点 `docs/graph/nodes/zc-metrics-window.json`（验收三条）。
- `src/metrics/read.ts`（journalFiles、readLog、checkLog、scanFile、lostJournalFiles、
  countEventsSync）；`src/metrics/calc.ts`（`inWindow` 72 行的字符串比较、factsFor/scoresFor
  对输入事件的使用）；`src/metrics/board-view.ts`（boardWindows 的端点=当地零点的 UTC
  时刻、boardView 对 findings 的两处消费）；`src/metrics/index.ts`（defaultSelfcheck 667–670、
  defaultBoardRead 699–705、findingsOf 182–191）；`src/metrics/cli.ts`（verify 277–291、
  summary 351–366、coveredBytes）；`src/loops/records.ts`（recentRecords 309–328、
  runEvents 346–369）；`src/metrics/writer.ts`（utcDateOf 按事件 `at` 落日文件）；
  `src/metrics/library.ts`；`src/metrics/kinds/design.ts`；`src/shared/metrics.ts`
  （HOST_ONLY_KINDS、METRICS_BY、DesignBodies）；`scripts/probe/run-probe.mjs`
  （metrics 场景与 metricsChecks、CHECK_SCENARIO_PREFIXES、quota 扫描 4474 行）。

## 改动与依据

1. `src/metrics/read.ts`
   - `journalFiles` 过滤改按 instant 相交：新增 `dayJoins(date, from, to)`，文件日 D 覆盖
     `[D 00:00Z, D+1 00:00Z)`，整段不晚于 `from`（`D+1 00:00Z <= from`）或整段不早于
     `to`（`D 00:00Z >= to`）才跳过；`from`/`to` 缺省时全读不变（不可解析的端点同样视为
     不设限）。依据：任务书第 1 条、验收第 1 条。
   - `readLog` 给了 `from`/`to` 时返回的事件 `at` 落在 `[from, to)`；比较用字符串序，与
     `calc.inWindow` 同一口径。窗外的行照读、计入 `basis`（每文件读到的行数），problems
     照报，只是不进 `events`。依据：任务书第 2 条。
   - `checkLog` 的发现逻辑不动：文件集随 `journalFiles` 变宽（窗头、窗尾各可能多一份），
     发现按文件整份报。`noStop` 的判据是「调用方的 `now` 下安静超过 10 分钟」
     （QUIET_MS）：板（index.ts 702）与自查（669）都已传行钟，还在写的写入者（最后一条
     距 `now` 不足 10 分钟）不会报。实读消费方后未加「活进程」判定：板面对 findings 的
     消费是 calc 覆盖组「丢失与拒收」里的「未正常退出 N」与 board-view 的「无法读取」，
     还在写的已被安静判据排除；闲而未退的写入者本来就是 §5.4 的发现，自查与健康此前
     已如此上报（desktop-l4-a 第 3 项「唯一 noStop 是宿主自己的 writer，活进程未停，属
     预期」同此口径），板面从「缺读不显示」变为如实显示。
   - 注释同步：`ReadLogOptions.from`、`journalFiles`、`readLog`、`checkLog` 的 doc 改成
     新口径；`dateOf` 保留（`lostJournalFiles` 对 prune 的 `before` 仍按日期比，与文件
     窗口无关）。
2. 文档同批（被取代的条款整条重写）：
   - `docs/ORCHESTRATION.md` §10.6「读取与核对」一条整句重写：文件按 UTC 日与窗口
     相交、给了窗口 events 只含窗内事件、checkLog 同口径取文件整份报、安静判据拿调用方
     的钟；注明 2026-12-02 前的旧口径丢了窗尾。
   - `.agents/tasks/metrics/design-0.4.md` §7.1 第 1 步整条重写（相交口径与边界式），
     第 6 步补「给了 from/to 时 events 只含窗内事件、窗外行计入 basis」一句；其余条款
     未动。
   - `docs/HANDOFF.md` §5 第 33 条：「修法未做」改为已修与落点。
3. 消费方核对（实读，不改代码）：
   - `src/loops/records.ts` 316/350：窗口是 UTC 日期串，日界与新过滤恰好对齐，文件集
     与事件集逐字节不变；`tests/loops-status.spec.ts`（recentRecords/runEvents 的消费方）
     全绿。
   - `src/metrics/cli.ts` 351：`--from/--to` 给出时读窗与算窗一致；verify、backfill、
     `src/report/morning-report.ts` 都是无窗全读，行为不变。
   - 探针 metrics 场景（run-probe.mjs 5718–5767）按无窗 `readLog` 断言种类计数，不按
     依据行断言窗口，无需改；`tests/probe-workspace.spec.ts` 钉的是 runScenario 的沙盒
     接线文本，本车道未动它。

## L2 用例

`tests/metrics-read.spec.ts` 加四支：

1. 窗口 `to` 落在当天 16:00Z（UTC+8 下午的板窗）读到当天的日文件：basis 含昨天与今天
   两份、事件 6 条全在窗内。
2. 前一段窗口的窗尾文件不再丢：窗尾日文件整份读、basis 记全部 3 行、20:00Z 的行不进
   该窗 events。
3. 给窗口时事件只在 `[from, to)`：basis 含窗头那份文件且计全部行数（窗外行在内）、
   无窗时 3 条全回。
4. checkLog 的窗口读到窗尾日文件整份（unreadable 报到当天文件第 2 行）；同一写入者在
   `now` 前 5 分钟写的（还在写）不报 noStop，闲 1 小时后才报。

`tests/metrics-board.spec.ts` 加一支：假 `now` 钉在 UTC+8 下午 16:00（2026-11-04T08:00Z，
不读钟），经 `appendEvents`（真写入器，行钟同钉）写当天 14:00 的一条
`design.proposal-shown`，`boardWindows`+`readLog`+`checkLog`+`boardView` 全链路断言：
basis 含 `events-2026-11-04.jsonl`、事件在窗内、板上「问你几次」当窗「1 次」。

既有第一支的标题改为按相交口径（断言不变，仍过）。

## 门禁

`unset GIT_CONFIG_COUNT GIT_CONFIG_KEY_0 GIT_CONFIG_VALUE_0` 后在基点 `80df3172` 上跑：

- `npm run build` → 主检出 `.llm/logs/mwin2-build1.log`，exit 0。
- `npm run preflight` → `mwin2-preflight1.log`，exit 0。
- `npm test` → `mwin2-test1.log`，exit 0，4171 通过、0 失败。
- 棘轮：eslint 57 suppressed、knip 18、jscpd 1（与基线持平）。

变基到最新 main 后若 `src/`、`tests/`、`scripts/` 逐字节一致则沿用以上数字，不一致重跑
（结果见下「变基」一节）。

## 探针

- 定向 `node scripts/probe/run-probe.mjs --only metrics` → `mwin2-probe-metrics.log`：
  21/22 过、631 skipped、exit 1。唯一红：`quota: none of the 0 model requests of the
  1 scenarios (system prompt, tools, messages) contains the quota section text`。
  归因：run-probe.mjs 的 quota 扫描在 4474 行取各场景 `requests.jsonl`，而 metrics 场景
  5686 行才 boot，`--only metrics` 下扫描体为 0、该检查要求 > 0，是部分跑的构造性红。
  对照：主检出（main `77e43abd` 的 dist，不含本车道改动）跑同一 `--only metrics` →
  `mwin2-probe-metrics-mainref.log`：同样 21/22、同一红、exit 1。非本车道回归。
- 全量 `npm run probe` → `mwin2-probe-full.log`：653/653 过、exit 0（653 PASS、0 FAIL；
  通过的跑把运行目录连同 verdict 一起删了）。

## 日志拷贝与 SHA-256

拷到 `%TEMP%\glm-hourness-logs-1202\`（文件名不含冒号）：

- `mwin2-build1.log`
  `b8a30322722d3ffe53315a4cd852bce909ae0607d4f21b351fc91cd7b8fe7533`
- `mwin2-preflight1.log`
  `42be04e6fefbbcd44da85b0e513bb2db08ddfdc66688f1247c7f27491b74aa3e`
- `mwin2-test1.log`
  `edaba7559055928cd87c615544e73af05eb188ab73dfb202b52814edaac06dbd`
- `mwin2-probe-metrics.log`
  `fd41acf58154021c3febb2121c620de54cc7ac4a01839041188594942a74beb6`
- `mwin2-probe-metrics-mainref.log`
  `e6784958312da19635f1218d1c604fa7887cfedfd7cf30e93a2e15ea803c4e12`
- `mwin2-probe-full.log`
  `b27962f3bad4b344fb82956a05200c397c4eaabf14873d187fe9330754713ec7`

## 没做与原因

- 探针 metrics 场景的断言不改：它按无窗 `readLog` 断言，与文件窗口口径无关（任务书
  第 5 条「若按旧口径断言依据行」的前提不成立）。
- `tests/probe-workspace.spec.ts` 不改：钉的文本未被本车道触碰。
- 窗口定义（明天本地零点）、文件命名、写入侧、`CALC_VERSION` 不动：任务书「不在本
  车道」；记账口径没变，不加一。
- checkLog 未加「活进程」判定：`now`+10 分钟安静判据已排除还在写的写入者；再加判定
  会把 §5.4 的真实发现（闲而未退）藏掉。

## 提交清单

- COMMIT_CODE metrics: the reader's file filter takes the files whose UTC day
  intersects the window, readLog returns only in-window events, the docs follow
- COMMIT_PROGRESS tasks: zc-metrics-window progress
