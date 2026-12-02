# goal2-verify 运行记录(zc-1202 goal-2 验证收口,2026-12-02)

任务书 `.agents/tasks/zc-1202/goal2-verify.md`。工作树 `.worktrees/zc-goal2-verify`,
分支 `zc/goal2-verify`,基于 main `2d2aae41`,批次中段 rebase 到 `main@a6bfeaca`
(glm54、m7-10、smallfixes 合入,零冲突),收尾前再 rebase 到 `main@4d7bc85b`
(task-13、probe-runner 等合入,零冲突,提交 09d0febf…d56d2d34),门禁与探针
以 4d7bc85b 上的树为准。

## 做了什么

1. task-15 审查项 acceptance:0:`src/loops/index.ts` 的 `loopsStatusItemsOf`
   JSDoc 收尾 `*/` 拆回独立一行(纯格式)。
2. task-15 审查项 acceptance:1:`fillQuotaBoard` 的整本用量流水读取从
   `readFileSync` 改为 `open`/`readFile`/`close` 的异步整读(照
   `machine.ts` `usageAll` 的形状),失败仍记空串、缺席语义不变;
   `readFileSync` 导入移除,新增 `node:fs/promises` 的 `open`。
3. task-7 三样提醒的 L3 探针场景 `loops-quota`(run-probe.mjs):
   - 种子:glm-login home 的 `audit/quota.jsonl` 一条 reading(两条
     TOKENS_LIMIT,五小时窗与每周窗的重置时刻都在开机之前,份额压在
     额度快用完条目的 80 之下,所以恰好三样;`nameWindows` 按 5h2m 界
     命名 five-hour / weekly);机器级运行者 `state.json` 预置一条 held
     的 `channel.quota-exhausts`(at 取 setup 时刻,真钟下不能是固定
     过去时刻,满一天会作废)。
   - 场景:scripted agent 以 `/wish` 成为主 Agent(步 notice 写
     last-step),用两段 `ping -n 63 127.0.0.1` 把回合撑过循环板的两拍
     (壳层 sleep 与 >30s 命名超时会被 main-agent-no-wait 拒,merge
     场景的 ping 等待是同形先例):第 1 拍把 held 事件与两条重置投进
     项目收件箱、三条目 tell-main 送进会话;第 2 拍的 told 记号挡住
     重投(一期一次);等待结束后的模型请求带三句原文。
   - 六条检查登记在 `CHECK_SCENARIO_PREFIXES` 的 `loops-quota` 前缀下:
     boot 干净;收件箱 channel.* 恰三行且键与顺序确定(execute 行的
     host-started 行不在其中);told.json 恰三记号且 held 清空;会话
     请求带三句 tell 原文;三条目各 delivered 一次且无 loop-duplicate;
     净日志零 `/api/monitor` 且 quota 流水恰一条 not-logged-in
     failure(机器级阈值只放行那一次真实读,第 2 拍读到等待请求自己
     的用量后发起)。
   - `loopsPeakRuns` 参数化为 `loopRunsOf(ws)`(jscpd 棘轮不允许重复块)。
4. 圆圈(task-6)headless 可达性结论:渲染与交互层 headless 不可达
   (dock 圆钮只在会话视图挂载,headless 无浏览器);由
   `tests/ui-quota-ring.spec.ts`(挂 test:3)与 2026-11-21 的桌面证据
   (`.agents/tasks/quota-circle/progress.md`:登录态双环与对话框大图、
   未登录态灰轨)覆盖。headless 够得着的部分已由 loops-quota 场景钉住:
   板侧额度判定(read:false 缓存 + 机器级一次阈值内读)全程零
   `/api/monitor` 请求。

## 撑不到事件的派生为何种子化(实读结论,非猜测)

`channel.quota-exhausts` 的派生在机器级 `quota()` 里,要求
`view.failure === undefined`;无凭证探针里 `usageAuthorization` 以
not-logged-in 失败,`fail()` 把 failure 记在当下时刻,`compose()` 里
failure 晚于最近 reading 就进视图 → `ok = false`。让 reading 晚于 failure
(未来时刻)又会被 `now - lastReading < afterUsageMinutes` 挡住,读取根本
不发起。两条路都封死,headless 派生不可达;派生本身由 L2
`tests/loops-machine.spec.ts` 钉,场景注释里写明。两条重置不受此限:它们
走 `resets()`(缓存视图,不发请求),全程真实派生。

## 调试记录(两轮定向探针的红与归因)

- 第 1 轮 5 项红:壳层 `Start-Sleep -Seconds 62` 被 main-agent-no-wait
  拒(run 只活了约 2 秒,60 秒的拍一次没响,机器级从未越过条目门);
  artifacts 里 `stopped after 5.x` 类错误原文留档。
- 第 2 轮 2 项红:种子五小时窗 85% 跨过额度快用完条目的 80,机器级
  第 2 拍读数后把第四条提醒(quota-low)也派了出来;收件箱还有
  execute 行的 host-started 一行。改为 60% 种子 + channel.* 过滤。
- 第 3 轮 16/16 全绿,exit 0。

## 门禁

- 最终树(4d7bc85b 上,d56d2d34):`npm run build` exit 0
  (`.llm/logs/g2v-build3.log`);`npm test` exit 0
  (`.llm/logs/g2v-test3.log`:preflight 22 行(5+17)、check-verbatim
  503 逐字 0 偏差、4096+ 条用例零 `not ok`、251 个汇总块全 `# fail 0`;
  env-checks 的 sleeper 用例本次绿,前夜的红按机器负载归因不再成立)。
- 第一次 rebase(a6bfeaca)后:build exit 0(`g2v-build2.log`);
  `npm test`(g2v-test2.log)跑到半程车道因 5 小时配额帽死亡,无
  TEST-EXIT 行,作废不作为门禁证据。
- rebase 前(同内容改动,旧基 2d2aae41):build / preflight / 全量
  test 均 exit 0;棘轮 eslint 57 suppressed、knip 18 baseline、
  jscpd 1 clone(基线,未增;首轮 jscpd 红是 loopsQuotaRuns 重复
  loopsPeakRuns 的块,参数化为 loopRunsOf(ws) 后消除)。
- 日志拷 `%TEMP%\glm-hourness-logs-1202\`,SHA-256:build2
  `21f481526247147e9ae3b088296c25b3a96f17f5ab37ad6ec192f411059eacda`,
  build3 `9039dfd9232582fffefa0cba2a582fa1b9315c6afc0f89e0b4ec6eca51294ffe`,
  test2 `0da72bc7aa792ac4cc3fd953689e2fc78ce181194cda4ece152586e9738a9de8`,
  test3 `f73d5c1cbaea64c847bf9a74614a2ce945428e10be04899f203acd711153bfde`,
  probe-only3 `cfb55fa71b7f5b8aeaba3259598bca88ab1fa874db5395046a77cd108a9c5b07`,
  probe-full `910adb6e77b7def87149454372888663af4a60ba6ea0bd564e8305f6b60105ec`。

## 探针

- 定向 `--only loops-quota`:第 3 轮 16/16,exit 0
  (`.llm/logs/g2v-probe-only3.log`)。
- 全量(最终树):646/646 全过,exit 0,verdict.json 随通过的 run
  删除(`.llm/logs/g2v-probe-full.log`)。新地板 646。对 main 的
  diff 数出本车道恰增 6 条检查(6 条 loops-quota + 1 行前缀登记),
  故 main@4d7bc85b 地板推为 640;resume 时预期 641(635+6)的差值
  是合入车道带来的检查增长,与本车道无关。

## 文档欠账(不动,归文档车道)

ORCHESTRATION §18.4 / §18.7 / §18.9 / §11.4 四段整段重写。本车道两处代码
改动不新增欠账:文档没有描述填充读取方式的句子(60 秒缓存的既有句子说的
是工作树缓存与规则板),JSDoc 为纯格式。
