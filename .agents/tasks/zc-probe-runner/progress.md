# probe-runner 车道进度（zc-1202）

工作树 `.worktrees/zc-probe-runner`，分支 `zc/probe-runner`，基点 main
`2d2aae41`，交回前已 rebase 到 `fe18655e`（rebase 无冲突；rebase 区间只动
docs、tasks、lessons-seed spec 与图节点，未动 src/scripts）。

## 交付

1. **判定落盘**（任务书 §1）：
   - 新模块 `scripts/probe/probe-verdict.mjs`：`writeVerdict(runDir, verdict)`
     写 `<runDir>/verdict.json`（temp + rename，防半文档），`readVerdict(file)`
     读回（半文档、非 v:1 文档抛错）。运行结束时、退出码定案后、运行目录
     删除判定前写入：逐检查 PASS/FAIL/SKIP 行（label/verdict/detail）、
     passed/failed/skipped/total、exitCode、runDir、检出提交号（`git
     rev-parse HEAD` 于 `repo`，git 失败记 `unknown (exit N)`）、时间戳。
     汇总最后一行打印 `probe: verdict <path>`；通过运行随运行目录一起删除
     （现行「通过即删」语义不变，文件头注释写明）。无 `--log` 开关。
2. **隔离断言按归属判**（任务书 §2）：
   - 新模块 `scripts/probe/probe-isolation.mjs`（纯函数）：`completeLines`
     （去无换行的尾行，同 src/data/journal.ts 的在读规则）、
     `writerIdsOf`（usage 的 `sessionId`、记录 origin 的
     `by.session`/`by.agent`；tool/callId/commandId 不算写入者）、
     `judgeLine`（own/foreign/unattributed 三支）、`judgeAppends`（前后
     快照逐行对齐；前缀被改写或行数变少判 rewritten）、`describeAppends`
     （证据行：rewritten / 他会话行数 + 违规行号与前 5 个归属说明，超出
     计数）。
   - `run-probe.mjs`：两条断言从 size/mtime 印记比较改为行快照 + 归属
     判定。自有会话集合 = 本次运行各场景 `requests.jsonl` 的全部
     `sessionId`（含 dispatch 子会话、spawn/fork/other 根会话）。
     - data 断言（用量只落用户级目录）：真实 `audit/usage.jsonl` 新增行
       按归属过滤；rewritten 或 own/unattributed 新增行才红。
     - memory 断言（真实用户级记忆流水与检出项目流水原样）：四个文件
       （用户级 `memory/memory.jsonl` + 项目 `.llm/{memory.jsonl,
       lessons.jsonl, memory.json}`）同法判定；`用户级目录无经验目录`
       子句保持原样。
   - 归属不出的新增行判违规（宁严不松），证据行写 `line N unattributed`。
     依据：runner 与每个场景会话的写入都带会话 id，无名写入 = 泄漏或未知
     写入者。已知代价：并发 `lessons-cli`（by.tool 无 session）或人手
     写入的行会红，证据行可归因。
3. **L2**（任务书 §3）：`tests/probe-isolation.spec.ts`（进 test:2 链），
   10 例：writerIdsOf 边界；judgeLine 三支（自己写的算、别人写的不算、
   归属不出判违规）；judgeAppends 逐行判定与行号、rewritten 三态、空
   before 全量判定；completeLines 尾行；describeAppends 计数与 5 行封顶；
   verdict 写出（字段逐项、无 temp 残留）与读回（往返一致、半文档与
   错版本拒读）。
4. `scripts/probe/probe-lock.mjs` 未动（任务书 §4）。

## 流水格式实读依据

- usage 行：`{at, sessionId, provider, model, purpose?, usage}`
  （src/memory/audit.ts UsageRecord；src/memory/index.ts 由
  llm/stream options 写入）。实读本机真实 `audit/usage.jsonl` 2349 行，
  全部带 sessionId，无坏行。
- 经验/记忆行：`{v, seq, at, actor, relay?, by?, op, id, ...}`，
  `by` 的 origin 键 session/agent/tool/callId/commandId
  （src/data/record.ts ORIGIN_KEYS）；会话写入一律带 by.session
  （lessons tools/service/commands、learning 的 learn-notified 均实读）。

## 门禁

rebase 前后各跑一轮，棘轮 57 / 18 / 1 两轮全不变：

- 第一轮（基点 2d2aae41）：build 0、preflight 0、npm test 0
  （4095 例全过）。首轮 lint 抓出 preserve-caught-error 一处，已修
  （readVerdict 补 cause）。
- 第二轮（rebase 到 fe18655e 后）：build 0、preflight 0；npm test 在
  test:3 的 `execute-reconcile.spec.ts` 一例上红
  （「a lost dispatch with nothing to read back…」，`restart entry tells
  the holder` 断言）——归因：本机当时两个全量探针并发，机器 100% 负载的
  负载型闪红；该 spec 单跑 12/12 绿（两轮全过），同代码第一轮全链绿。
  test:3 单独重跑 exit 0（1172/1172）；test:1/test:2 第二轮全绿。
- 日志（第二轮）：`pbr-build.log`、`pbr-preflight.log`、`pbr-test.log`
  （含闪红现场）、`pbr-test3-rerun.log`；均已拷
  `%TEMP%\glm-hourness-logs-1202\`，SHA-256 见 `pbr-sha256.txt`。

## 探针

全量探针一次（排队等过两把探针锁后开跑），在 rebase 后的树上：

- 结果：635/635 通过，退出码 0，无 probe guard 行。地板 635 达标。
- 判定文件：运行结束时写出并由摘要最后一行打印
  `probe: verdict C:\Users\29596\AppData\Local\Temp\glm-hourness-probe-2026-12-01T19-03-08-258Z-RgURic\verdict.json
  (a passing run deletes the run directory with it)`；本次通过，
  verdict.json 按现行语义随运行目录一起删除（退出码非 0 的运行会留档）。
- data 断言证据行（无并发会话写入窗）：
  `PASS data: usage lands only in the user-level directory, never in a
  project directory or the real one (project usage files: none; real
  C:\Users\29596\.dsh\glm-hourness\audit\usage.jsonl: 0 append(s) by other
  sessions, none of this run)`。
- memory 断言证据行（同窗）：
  `PASS memory: the probe leaves the real user-level memory journal and
  the journals of the project this checkout belongs to without a line of
  its own, and the user-level directory has no lessons directory
  (memory.jsonl: 0 append(s) …; memory.jsonl: 0 …; lessons.jsonl: 0 …;
  memory.json: 0 …; lessons dir absent)`。
- 「并发会话」实况未在本轮复现（窗口内真实文件零新增行），foreign 分支
  由 L2 纯函数用例覆盖（`tests/probe-isolation.spec.ts`：他人会话写的行
  不违规、同一行在自有会话集合下判 own 的对照用例）；如实标注。

## 未做

- 「并发会话」实况未复现（本车道无法在探针窗内稳定制造外部写入），
  由 L2 纯函数用例覆盖 foreign 分支；报告如实标注。
