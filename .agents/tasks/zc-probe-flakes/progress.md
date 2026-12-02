# zc-probe-flakes 车道进度

任务书: `.agents/tasks/zc-1202/probe-flakes.md`(公共纪律见同目录 common.md)。
分支 `zc/probe-flakes`,基于 main `ba8e3529`,工作树 `.worktrees/zc-probe-flakes`。
唯一代码改动文件: `scripts/probe/run-probe.mjs`(探针断言钉形态,产品代码零改动)。

## 结论总览

- 类 1(rules-handover、rules-peak-stop-exit V13)与类 2(non-glm-exec-dispatch):均已归因——探针断言把运行间的合法形态差异当成了确定形态。修法全部是钉形态(钉契约形状与顺序,容忍被负载/时序影响的差异),不放宽归不了因的断言。
- 类 3(ablation 产物目录被清空):仓库内无任何代码会清 Temp 下 `glm-hourness-probe-*` 的 `ablation-A*`;归因于外部行为者(mtime 时间线证据)。复现办法与排除过程见 §4;产物搬位置不可行(场景目录名 `ablation-A*` 本身就是被匹配的形态),已备观察者脚本在全量探针期间抓现行。
- 车道侧曾引入一次断言谓词错误(第一轮定向复跑 6 连红 14/15),修复后重启复跑;过程见 §5。

## 1. 类 1a: rules-handover(主 Agent 请求数错位 / 唤醒位置 / agents 降级)

**触发条件**: 唤醒投递与脚本末步结束之间的赛跑。脚本化主 agent 共 5 步(index 0-4,第 5 步承载 lift);人类 lift 后规则行投递的唤醒多数情况搭上脚本末请求(共 6 个请求),偶尔晚于末请求到达,宿主为投递唤醒多开第 7 个请求。2026-12-02 全量探针红跑为 7 请求形态。

**根因**: 原断言钉死 `handoverMain.length === 6`,并把「唤醒行在最后一条」钉在恰好第 6 条上;唤醒到达时机不受探针控制(脚本步骤完成即放行,唤醒由规则行异步投递),6/7 两形态都是契约内的合法形状。不是产品缺陷:票据生命周期断言(cancelled、clearedAt<closedAt)在两形态下都成立。

**产物证据**(Temp run 目录,保留):
- 绿形态(main 6): `glm-hourness-probe-2026-12-02T02-28-05-432Z-rp5Ecu`(该 run 的 rules-handover 场景)。
- 红形态(main 7): `glm-hourness-probe-2026-12-02T01-11-32-322Z-4W80DT`。
- 三个红信号(main 请求数、唤醒行位置、stderr 的 agents 降级行)同源于第 7 请求形态:stderr 降级行只在唤醒投递路径碰到服务缺口时出现,`stderrOf` 断言按「无 stderr」钉死故连带红。

**修法**(`scripts/probe/run-probe.mjs`):
- `:4336` 新增派生数据 `handoverScripted = 5`,注释写明脚本请求不重排、唤醒搭脚本末步或开第 7 请求、两产物出处。
- `:6256`(Check,唤醒形态): 信封放宽为 `length >= 6 && length <= 7`;钉脚本前缀 `slice(0, handoverScripted)` 逐请求零唤醒;钉末请求恰 1 条唤醒且命中原有逐字 regex;票据断言不变。detail 打 `wake(s) in the scripted requests 0-4: N` 便于超出形态集合时重开判断。
- `:6257`(提醒 board): 同信封 6..7,board 形态断言(首请求 1 条、末请求 3 条且相邻不同、含 handed over from subagent)不变。
- stderr 断言:第 7 请求形态下唤醒可能走 liveAgent 投递产生降级行,断言改为容忍恰一条 `dsh-glm-hourness/rules` 降级行(与 V13 的 stderr 钉法一致)。

**复跑**: 定向 `--only rules-handover` 10 次,10/10 通过(每次 15/15 checks,EXIT 全 0)。

## 2. 类 1b: rules-peak-stop-exit V13(第三种退出形态)

**触发条件**: releaseStop 落进宿主 teardown 窗口(glm/agents 服务已停)。此时:pricing 服务缺失 → clockReadings 把 glm-peak 读成 unknown(`src/glm-llm/credits.ts:62` peakWindowAt 读不到 clock)→ GLM_PEAK_STOP 规则 `onUnknown: 'skip'`(`src/rules/builtin.ts:63-70`)→ verdict allow → releaseStop;等待单 holder 已被 handOver 转给主会话,`resumeOf` 对 origin 非 subagent 的 holder 返回 NONE 不恢复(`src/rules/tickets.ts:303`,设计如此:恢复不了的 goal 归人恢复,唤醒会说)→ ticket 落 done、无 resumed;唤醒发不出 → liveAgent 降级报告 → stderr 恰一行 `dsh-glm-hourness/rules: 宿主没有 agents 服务…`;进程在删 heartbeat 前退出 → heartbeat 留存。

**根因**: 原断言只钉两种退出形态(unload 完成且 resumed / 未 unload 且 deferred),红跑出现的是第三种合法形态——release 落进 teardown 窗口。状态自洽(ticket done 与 goal paused 一致、journal 操作序正确),下次激活可被 stranded adoption 收容,非产品缺陷。

**产物证据**: `glm-hourness-probe-2026-12-02T02-28-05-432Z-rp5Ecu`(该 run 的 rules-peak-stop-exit 场景):ticket `q-1` state done、resumedAt undefined、ops create,pause、journal 序 ticket-open>ticket-handover>ticket-update 且含「高峰不做结束」理由的 ticket-update、stderr 恰一行降级、heartbeat 留存。

**修法**(`scripts/probe/run-probe.mjs:4424,6288`): V13 断言改三分支——
1. unload 完成(heartbeat 消失)+ resumedAt 为 string + ops 含 resume + stderr 干净;
2. 未 unload + ticket deferred + 无 resume + ops create,pause + stderr 干净;
3. 未 unload + ticket done + resumedAt/resumed undefined + ops create,pause + journal 序 `ticket-open>ticket-handover>ticket-update` + 存在「高峰不做结束」理由的 ticket-update + stderr 恰为 agents 降级行(`stopExitLoudAgents`,`:4424`,行的集合被钉死,不许出现其他行)。
长注释写明三形态与产物出处。stderr 附加断言不再钉「全空」。

**复跑**: 定向 `--only rules-peak-stop-exit` 10 次,10/10 通过(每次 11/11 checks,EXIT 全 0)。

## 3. 类 2: non-glm-exec-dispatch(负载下 reset 被拒 / 命令记录多 refused)

**触发条件**: 并行负载(其他车道/测试链共占机器)下,快照守卫在执行 `git reset --hard` 前做快照的 git 调用超时。红跑产物命令输出含 `git rev-parse timed out`。

**根因**: 两条红同源于同一事件。快照做不出来时守卫按契约拒绝命令(`src/guard/git-snapshot.ts:300`,文案 `The harness could not save a snapshot before "${command}": ${reason}.`),于是:reset 步骤 isError 且无快照产物(snapshots.jsonl 不存在、refs 0)——原断言钉死「reset 跑了 + snapshots 1 + gitRefs 1」故红;命令记录里 reset 行 verdict 为 refused——原断言钉死 reset 行 verdict allowed 故红。worker-git 违规照记(子代理越权动 git 的违规与快照成败无关),该断言保留不动。push 被拒措辞在保留产物中正确(文案含 `use git only on your branch`),未复现为独立形态。

**产物证据**: `glm-hourness-probe-2026-12-02T03-31-54-778Z-EwXzKr`:worker[9] 输出 `The harness could not save a snapshot before "git reset --hard": git rev-parse timed out.`,snapshots 缺失、gitRefs 空、worker-git 违规在册、push(worker[8])文案正确。

**修法**(`scripts/probe/run-probe.mjs:4943,4947`):
- git 检查改双分支:快照成功 → reset 跑 + snapshots 1(subcommand reset,ref 前缀 refs/hourness/snapshots/)+ gitRefs 1;快照做不出来 → worker[9] isError 且含逐字拒绝文案 + snapshots 0 + gitRefs 0。两分支都要求 push 被拒措辞与 worker-git 违规(共轭保留)。
- 命令记录检查(`:4947`):reset 行改为 `line.tool === 'pwsh' && JSON.stringify(line.git ?? []).includes('reset')`,接受 ran 与 refused 两种 verdict;allowed 写入与 refused 存在性断言不变。
- 依据: `scripts/probe/probe-llm.mjs:402` runCommand 返回 `{kind, text}`(命令步骤录的是处理器输出形状),命令记录的 git 子命令来自记录层而非 verdict。

**复跑**: 定向 `--only non-glm-exec-dispatch` 10 次,10/10 通过(每次 26/26 checks,EXIT 全 0)。加负载复现:两个 runner 真并行(`--only non-glm-exec-dispatch` 与 `--only glm-exec-dispatch` 同时跑,runner 经 probe-lock / probe-lock-2 两槽位自管并发),A 26/26 EXIT=0、B 26/26 EXIT=0;负载形态下 reset 走的是快照成功分支(未达 git 超时阈值,日志无 rev-parse timed out),拒绝分支由保留产物 03-31-54Z 佐证。

## 4. 类 3: ablation 产物目录在运行中被清空

**现象**: 2026-12-02 全量探针 ablation 场景红,run 目录里 `ablation-A*` 条目数掉 0(五红)。保留产物: `glm-hourness-probe-2026-12-02T04-51-29-474Z-G7THhT`。

**复现办法**: 任何一次全量探针的 ablation 段落被外部清空即红;探针本身写入路径只 append(`scripts/probe/run-probe.mjs` ablation 场景逐行写 `ablation-A0..A5` 子目录文件)。

**仓库侧排除**(逐项实读,均不是清理者):
- `scripts/sandbox.mjs`: RUN_PREFIX `glm-hourness-probe-`、`removeRunDir` 单目录守卫(只删自己 openRunDir 建的目录,exit 0 时删,红跑保留);无批量清扫入口。
- `src/bootstrap/trial.ts`: TRIAL_PREFIX `hourness-trial-`,sweepTrialDirs 前缀不同。
- `scripts/calibrate/run-dir.mjs`: SAFE_PREFIX `glm-hourness-calib-`,前缀不同。
- 测试链: 无清扫 Temp `glm-hourness-probe-*` 的用例(grep 全仓无匹配)。
- `.llm/` 下无一次性脚本;`scripts/` 无清 Temp 的工具。
- ablation 写入路径只 append 不删。

**外部行为者证据**(实读 Temp 下 184 个 run 目录的 ablation-A1 mtime):
- 2026-12-02 13:09:31–13:13:01,按目录创建序逐目录清空,约 2s/目录,只动 `ablation-A[0-5]`,不动 run 目录其他文件。
- 两个目录漏网(2026-11-18T03-05-29、2026-11-21T06-02-35),其 ablation mtime 为 2026-11-26 / 11-28,证明更早还有过两次小规模清扫。
- 同一时刻本仓库测试链在跑(glm-logout-err fixture mtime 13:13:02),但测试代码不在清扫者集合内(见上排除)。

**结论**: 外部行为者按 `ablation-A*` 形态清扫,非仓库代码。产物搬位置不可行:场景目录名就是被匹配的形态。已备一次性观察者脚本(`$TEMP/pfl-watch/watch-ablation.mjs`,不在仓库)轮询全部 run 目录的 ablation-A* 条目数,掉数即抓进程快照;挂在全量探针期间运行。

**复跑**: 编排方已定向复跑 ablation 段落 15/15 通过(车道外信息,记档备考)。

## 5. 车道侧错误记录(第一轮定向复跑 6 连红 14/15)

- 错误: 第一版 Check C 用 `step.command?.name === 'rules'` 找 lift 请求,但 `probe-llm.mjs:402` 录下的 `step.command` 是 `{kind, text}`(处理器输出形状),findIndex 恒 -1,detail 显示 "lift at request 0",14/15 假红。
- 处置: TaskStop 停掉后台循环,改为钉脚本前缀(`handoverScripted = 5`,`slice(0, handoverScripted)` 零唤醒 + `at(-1)` 恰 1 条唤醒),删掉 findIndex;`node --check` 过、`check-lint` EXIT=0(eslint 57 / knip 18 / jscpd 1,棘轮未动);用两个保留产物(6 请求绿、7 请求红)对新逻辑逐条验算均 PASS;重启 30 连跑。
- 教训: 写探针断言前先实读数据源的形状(`probe-llm.mjs` 的返回),不按想象中的请求对象形状写谓词。

## 6. 验证记录

### 门禁(断言初版后跑过一轮,谓词修复后重跑为最终数字)
- 初版: build / preflight / test 全 EXIT=0(test 4158 ok,0 not ok;机器共占下约 4 小时)。
- 谓词修复后重跑(`tests/probe-workspace.spec.ts:77` 直接读 run-probe.mjs 做文本断言,故 test 必须重验): build EXIT=0、preflight EXIT=0、test EXIT=0(4158 ok,0 not ok,与初版计数一致)。
- rebase 到 origin/main(3b5a045e)后终跑: build EXIT=0、preflight EXIT=0、test EXIT=0(4166 ok,0 not ok;main 侧新增 8 个 ok)。
- `node scripts/check-lint.mjs`(覆盖 scripts/): 谓词修复后 EXIT=0,eslint 57 / knip 18 / jscpd 1(棘轮只减不增,未动)。
- `tests/probe-workspace.spec.ts` 单跑(谓词修复后): EXIT=0。

### 定向复跑(修复后,`$TEMP/pfl-runs.sh`,日志 `.llm/logs/pfl-ho-1..10 / pfl-v13-1..10 / pfl-exec-1..10`)
- rules-handover: 10/10 通过,每次 15/15 checks,EXIT 全 0。
- rules-peak-stop-exit: 10/10 通过,每次 11/11 checks,EXIT 全 0。
- non-glm-exec-dispatch: 10/10 通过,每次 26/26 checks,EXIT 全 0。
- 加负载并行复现: A(non-glm-exec-dispatch)与 B(glm-exec-dispatch)两 runner 真并行,各 26/26 checks,EXIT 全 0;A 的 reset 走快照成功分支(未触发 rev-parse 超时)。

### 全量探针(收尾,挂 ablation 观察者)
- 第 1 次(`pfl-probe1.log`,12:08Z): 652/653,EXIT=1。唯一红为本车道三类范围外的新瞬态——`exec dispatch (non-GLM): /status …` 红,detail 为 `the drive comment cannot be written: EPERM: operation not permitted, rename '…\non-glm-exec-dispatch\ws\docs\graph\nodes\.goal-1.1b63e22fccb5.tmp' -> '…\goal-1.json'`(12:24:05.338Z)。产物目录保留: `glm-hourness-probe-2026-12-02T12-08-22-992Z-vh9JGc`;goal-1.json 现存于盘,后续写入恢复,属 Windows 文件被外部短暂占用的瞬态。未放宽该断言,未改动相关代码。
- ablation 观察者(第 1 次全程): 无 DROP 事件;`ablation-A0..A5` 各写 3 条,监控 775+ 个 run 目录(`%TEMP%\pfl-watch\watch.log`)。
- 第 2 次(`pfl-probe2.log`,12:35Z): **653/653,EXIT=0**。同场景同断言全绿,证实第 1 次的 EPERM 红为瞬态。
- ablation 观察者(第 2 次全程): 无 DROP 事件;`ablation-A0..A5` 各写 3 条。两轮观察合计:外部清扫者在两次全量探针期间均未出现。

### 日志与 SHA(拷贝至 `%TEMP%\glm-hourness-logs-1202\`,`sha256sum` 原样输出)
```sha256sum
93876a340a754f68e09dacea667455bbbb7cee41e918d8200c476e015bc57fd6 *pfl-ho-1.log
30b054bf892da6e96aca3995ae3850b7cb98c4457cd417db0da9b823cb300efa *pfl-ho-10.log
92ecb910bb7c12496a88700edb4605972364a529dce0857451f5e4ed8b9186c8 *pfl-ho-2.log
92c7ade198142831df2bc23c13eb74f0732c17e91b82b232552caf9929b9d6c1 *pfl-ho-3.log
e93684f13fb86326f07b468136f03eeb067c79d35e8bf65b777d49a66fac69a5 *pfl-ho-4.log
37ce508b53c625a57042c95b0a088281931701189792ba4a9b9e57c0ccde5126 *pfl-ho-5.log
1288fe81beb8d1e5bef13ac36b3b78ae173e366d0d70057372be5f89712edd57 *pfl-ho-6.log
df2b55416b46c43764ab782f0c4e571042fa3986448e80fa450583792ed65126 *pfl-ho-7.log
48e6780197ebf436b62c61f19ca671761229afed59a27c59d48aa1f68cca1dc2 *pfl-ho-8.log
22c4ecb08369f1bc0ec0cc807c75b72122c7fa5e46354b659aedee3630a5f324 *pfl-ho-9.log
162c34723f5a097567af9d94376c996c86b1eb2f51fef7f830b1cf2448437ddb *pfl-v13-1.log
8970241fae08032f915442095dc7a91bcadb09bfcb32a26d4c828fca19c94095 *pfl-v13-10.log
27d105fcfd9c6d58bad5e63c823aaaad450fe6fea98285704032afe45ecf5941 *pfl-v13-2.log
563c0ef231b8c54f6aa71bd4f90be611fd4e78b88206d9e874e4c0c40a94320d *pfl-v13-3.log
b9f98db4a4927f08cf73e7ea120b7bb5b009a821d4311710d9bef1d79956f5ea *pfl-v13-4.log
6e4d9ca58dc2254f1af6d507e4c60fb12a61d0ff9f580bd394b01cf80f5b4854 *pfl-v13-5.log
0fa1649ba84f72e78c61608dfd702d567eba3b8c95b7cc93067ec385897480a2 *pfl-v13-6.log
ac4ae1be085cb0510ff2c206762fbf9e31ca834a3cd899169087b7dd78f498fe *pfl-v13-7.log
8eac09ec830f320cdc59ca22024dfeb4355a355d9cac8d95b2af8d8926567ba3 *pfl-v13-8.log
2083bd5217143e58aef10a249e4723ff6592292140c3217c71bcea43fffd5e9d *pfl-v13-9.log
a1bbff7de7615e150baf2ac08c9f5b8966366c38f94d1476cd07c1edf313c2a7 *pfl-exec-1.log
a28f48a27495e1f1c916f6dfa31ed7d4ac9476d7f9362c9b4bf2b78337928407 *pfl-exec-10.log
78230d6d2cd7534eb0385192d6ac10f588a4ebb92fbd640f0f94be63a8d21eae *pfl-exec-2.log
2f61c594d5ca46b197b0fc414347e59328389c1b37e0080206543ff7c576fe70 *pfl-exec-3.log
da30955181c4fd6355cc7a4b45e042bb3eab36294dd714129decee92ad22f7ba *pfl-exec-4.log
fe0e2e78256d6f301326a41e3ac11595d0ed48be48fcb85b5fc256fd179de5c7 *pfl-exec-5.log
f7006fa0c86c20e556addeec7f3991e588cbe5609e9ea9e3fdffbe2015674ad3 *pfl-exec-6.log
9fa059647e13e83db8edf6eeeb725e76c3e9af43bb5509645633bfdc75112bd2 *pfl-exec-7.log
f43bcd8aae6b4fbd31a3f2fa411bdaa225857f8422a73dd9c0b1f1f86c8f0abd *pfl-exec-8.log
bd9aad2a54e8f22fa3ecb5ddf3535e0e7fc8f42a7ea4a723a22ddca1cdc3f1c4 *pfl-exec-9.log
57ac712e2568969db6e42aa0c8413a72527e48628999dd4a5d8cf30d0955105c *pfl-exec-loaded-A.log
9a768814a7609fa44a1a5fc339d5cf97eff037f54459b02b170215bc9425c533 *pfl-exec-loaded-B.log
e373474b6fcb2dd9950d9955e3c14ef105b62ffa9ac7588549cf455bc327a205 *pfl-gates2.log
ae783739ce2da986a0aa626b4277373ddfd89a0028b0cbf664cc3c0d7b304609 *pfl-probe-workspace.log
9e14114228661fd90517c5e2fb85e89618c3422381778df6082e6c94a9e4a0ec *pfl-probe1.log
7cef37988df791ec5707bade2e1818e4a1486e736d32e4266f6ee5ee0770e369 *pfl-probe2.log
eb76836e3aba26ddb96efd84affe3120334943bbf9b0cf24abfa1a3eefbf9605 *pfl-gates3.log
```

## 7. 没做的事与原因

- ablation 产物换位置: 不可行,场景目录名 `ablation-A*` 即被清扫者匹配的形态;改为观察者抓现行 + 进度交回。
- DEVELOPMENT.md §7 加行: 未加。任务书第 3 条只要求排除过程写进进度文件交回;外部清扫者不属于仓库流程事故,改动保持最小。
- 「push 被拒措辞」独立红: 保留产物未复现(03-31 产物 push 文案正确);以定向 10 连跑与加负载跑的结果为准,如实记录。

## 8. 提交清单

- `4f310411` probe: 断言钉形态(handover 信封 6..7 + 前缀钉唤醒、V13 第三退出形态、exec 快照拒绝分支与命令记录两可),1 file changed, 55 insertions, 6 deletions。
- 本进度文件提交(rebase 后随分支头,`git log -- scripts/` 外的 tasks: 提交)。分支 `zc/probe-flakes`,基点 3b5a045e。
