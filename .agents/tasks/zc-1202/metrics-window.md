# 指标读侧的窗口过滤：窗尾那份文件要进窗（zc-metrics-window）

先读 `.agents/tasks/zc-1202/common.md`（纪律照旧；里面的基点与探针集数字是上一批的，以本任务书为准）。图节点 `zc-metrics-window`。

## 背景（2026-12-02 桌面 L4 第一批查出，`.agents/tasks/desktop-l4-a/progress.md` 第 3 项；HANDOFF §5 第 33 条）

`src/metrics/read.ts` 的 `journalFiles`（约 99–125 行）按文件名的 UTC 日期挑文件：`date < dateOf(from)` 或 `date >= dateOf(to)` 就跳过。`dateOf` 取 instant 的前十个字符，所以窗口端点被截成了日期。指标板「最近 7 天」的 `to` 是明天本地零点，在 UTC+8 是当天 16:00Z，`dateOf(to)` 就是今天，当天的 `events-<日期>.jsonl` 整份不读——今天写的事件要到明天才进板；「前 7 天」同样丢掉窗尾那份。`readLog`（171 行起）与 `checkLog`（283 行起）都经它；`src/metrics/index.ts` 669、701、702 行是指标板的调用点，`src/metrics/cli.ts` 351、353 行是命令行的调用点，`src/loops/records.ts` 316、350 行是循环板记录的调用点（那里用的是 UTC 日的窗口，不受影响，但改了过滤要确认它不变）。

`src/metrics/calc.ts` 的 `inWindow`（72 行）已经按 `at` 在 `[from, to)` 里筛事件，所以板面的数字只数窗内事件；缺的是今天那份文件根本没被读进来。

设计 `.agents/tasks/metrics/design-0.4.md` §7.1 第 1 步写的是「日期落在 `[from, to)` 的文件」，`docs/ORCHESTRATION.md` §10.6 的「读取与核对」一条写的是「按文件日期取窗口」——实现与文档一致，是设计把窗口截成了日期，在 UTC+8 上丢了窗尾。

## 要做

1. **过滤改成按 instant 相交**：文件日 D 覆盖 `[D 00:00Z, D+1 00:00Z)`；整段不晚于 `from`（`D+1 00:00Z <= from`）或整段不早于 `to`（`D 00:00Z >= to`）才跳过。`from`/`to` 缺省时的行为不变（全读）。多读进来的文件（窗头、窗尾各可能多一份）由下游按 `at` 筛。
2. **`readLog` 的契约补一句并落实**：给了 `from`/`to` 时返回的事件 `at` 落在 `[from, to)`（窗外的行读了、计入 `basis` 的行数，但不进 `events`——`basis` 仍是「每个文件读到多少行」，依据行照旧列出读过的文件）。命令行 `metrics read` 与循环板记录的输出因此只含窗内事件；核对循环板记录（UTC 日窗口）前后逐字节一致。
3. **`checkLog` 的窗口**同样按相交取文件；它的发现（缺行、链断、没正常退出的写入者）按文件整份报，窗尾那份从今天起会被报——看 `src/metrics/index.ts` 的指标板怎么消费 findings，别让「今天还在写的写入者」变成板上的红字（`now` 参数与「活进程」的判定怎么配合，实读后定）。
4. **文档同批**：`docs/ORCHESTRATION.md` §10.6 那一条整句重写成新的口径；`.agents/tasks/metrics/design-0.4.md` §7.1 第 1 步整条重写（不改历史条款的其他部分）；`docs/HANDOFF.md` §5 第 33 条把「修法未做」改成落地的提交。
5. **L2**：`tests/metrics-read.spec.ts` 加三支——`to` 落在当天 16:00Z 的窗口读到当天的文件；前一段窗口的窗尾文件不再丢；`readLog` 给窗口时事件只在窗内而 `basis` 含窗头那份文件。`tests/metrics-calc.spec.ts` 或 `metrics-board.spec.ts` 加一支：板面「最近 7 天」在 UTC+8 的当天下午能看到当天的事件（用假的 `now`，不读钟）。`tests/probe-workspace.spec.ts` 若钉了 run-probe 的相关文本，跟着改。探针 `metrics` 场景若按旧口径断言依据行，按新口径改断言并写明依据。

## 不在本车道

窗口本身的定义（明天本地零点）、文件命名、写入侧、`calc` 的算法与 `CALC_VERSION`（口径没变，不加一）。

## 验证

门禁三道（build、preflight、test）exit 0，日志前缀 `mwin2`；全量探针一次写进进度文件（`.llm/probe-lock*` 由 runner 取，不手动建删）；定向 `--only metrics` 先跑一次。不发真实模型请求，不碰 `~/.dsh`，不跑桌面。

## 工作区

工作树 `.worktrees/zc-metrics-window`，分支 `zc/metrics-window`，基点 main `11836298`。一件事一个提交；交回前变基到最新 main，变基后 `src/`、`tests/` 逐字节一致就沿用门禁数字，不一致重跑。进度文件 `.agents/tasks/zc-metrics-window/progress.md`。
