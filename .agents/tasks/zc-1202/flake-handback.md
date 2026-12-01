# 偶发红根因任务书：验收作废重派的理由断言

先读 `.agents/tasks/zc-1202/common.md`。

## 现象

主检出 main `2d2aae41` 跑全量 `npm test` 时，`tests/execute-handback.spec.ts:914` 的
用例「an acceptance verdict on another commit is voided and re-dispatched with the
same model and reason; …」红了一次（日志 `.llm/logs/zc1202-test.log` 第 20778 行，
断言在 `:929`：`the re-dispatch did not keep the reason`）。同一检出单独重跑该
spec 两次都是 28/28。当时机器负载很高（十几条车道并行跑构建与测试）。测试断言
的那条批注以「第 2 次派发 · 」开头、含「理由：why this model」。

同类的先例：`9c396b4d` 修过 `tests/probe-lock.spec.ts` 的偶发（25 跑 1 挂，
mkdtemp 随机后缀撞了槽位名守卫），做法是量出复现率、找到根因、修在根上。

## 要做

1. **先量**：在负载下反复跑这个 spec，量出复现率（例：同时起几个吃 CPU 的进程，
   跑 40–60 次，记录挂率与挂时的断言）。先例的探针运行器 `--only` 不适用于单测，
   直接循环 `node --experimental-strip-types --no-warnings
   tests/execute-handback.spec.ts`。
2. **找根因**（二分到是测试的竞态还是产品的缺陷）：
   - 测试在 `rig1.starts.length === 2` 与 `processed(childId)` 之后就读图
     （`harnessTexts(await rig1.goal())`）。查「第 2 次派发」批注是在 `starts.push`
     之前还是之后写的、是不是异步落盘；子 agent 已经起跑而批注还没写进去的窗口
     有多大。
   - 若产品一侧存在「派发已激活、记录未落」的窗口（进程在这中间崩溃会留下一次没
     有记录的派发），那是产品缺陷，修在根上（记录先于激活，或激活失败时回滚记
     录），给 L2 钉住这个次序。
   - 若窗口不存在、只是测试等错了信号，就改测试等真正的信号（例：等那条批注出
     现，而不是等 `starts` 的长度），不改断言的强度。
3. 同一 spec 里用同样「等 starts 长度后立刻读图」写法的用例逐个看，有同样竞态的
   一并改，列在进度文件里。
4. 验证：修后在同样的负载下再跑同样的次数，挂率归零；门禁三道全绿；全量探针不
   必跑（本改动不碰探针与产品运行时的话），若改了产品代码就跑一次全量。

## 工作区

工作树 `.worktrees/zc-flake-handback`，分支 `zc/flake-handback`，日志前缀 `fkb`。
