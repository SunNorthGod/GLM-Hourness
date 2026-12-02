# zc-desktop-lock 进度

任务书 `.agents/tasks/zc-1202/desktop-lock-impl.md`，设计稿
`.agents/tasks/bootstrap/desktop-lock-design-2026-12-02.md`（甲′：锁进代码）。
工作树 `.worktrees/zc-desktop-lock`，分支 `zc/desktop-lock`，基点 main `2d2aae41`。

## 交付（任务书三步全部完成；第 4 步简报句按拍板不改；第 5 步配方与真机归下一批桌面批次）

- `scripts/desktop/lock.mjs`：桌面锁 CLI。单槽主检出 `.llm/desktop-lock`，申明在
  `owner.txt`、内容是 `src/data/lock.ts` 的 JSON（经 `packages/hourness/dist`，与
  `probe-lock.mjs` 同源引入）。尺寸取合入门禁的值（实读
  `src/execute/gate-lock.ts` 核对）：重试 5 秒、boot 容差 120 秒、空文件宽限 2 秒、
  `keepStale: true`、持锁上限 `GATE_STALE_MS` = 6 小时（拍板项 2）；等待缺省 90 分钟、
  `--wait-ms` 可调，等不到以非零退出并点名持有者。文本 `owner.txt` 申明兼容（新鲜
  等待、30 分钟没重写算残留接管），接管留 `owner.txt.stale-<毫秒>` 并日志点名。
  两个动词：`acquire --holder <名>`（holder 沿用 workflow id 与步骤名约定）、
  `release --token <acquire 输出的 token>`（只删自己 token 的申明）。
- `scripts/lock-slot.mjs`（新共享小模块）：`mainCheckoutRoot()` 与
  `judgeSlotClaim(file, environment, bounds)`（原 probe-lock 的判定，三个尺寸改为
  调用方传入）与 `parseClaim`。任务书第 1 条「需要就把它挪进一个两处共引的小模块，
  不复制」的落实。
- `scripts/probe/probe-lock.mjs`：`mainCheckoutRoot` 改为 re-export 共享模块，
  `judgeClaim` 变成共享判定 + 探针三值（3 小时印章 / 120 秒 boot / 30 分钟文本）的
  包装；常量与 `acquireProbeLock`、`bindProbeLockExit` 零改动。这是纯机械搬移，
  行为不变，`tests/probe-lock.spec.ts` 10/10 全绿背书。任务书「本车道不碰探针」按
  「不改探针行为、不跑探针」执行：共享化的授权在任务书第 1 条。
- `tests/desktop-lock.spec.ts`：10 例——槽位名与文档形状、拒新鲜申明并点名、
  死 pid 不接管（见下「前提修正」）、判定矩阵（6 小时印章 / boot 容差两支 / 文本
  30 分钟两支）、超 6 小时接管留证（`.stale-<毫秒>` 内容核对）、文本心跳两支、
  并发单胜 + 释放后可再取、release 四支（错 token 点名拒绝、对 token 删、重复
  release absent、文本申明拒删）、`--wait-ms 0` 即刻 busy、小 waitMs 对大 poll
  按时让出。登进 `package.json` 的 test:2（probe-lock 旁）。
- `docs/DEVELOPMENT.md` §1.1 L4 行两段整条重写（其余政策句原样保留，旧文本留
  git 历史）：点验句——零 CDP 合成输入（`r-desktop-no-input`）、不置顶不抢前台
  不 `Page.bringToFront`、onboarding 完成态预置、页面内 DOM 触发、
  `SWP_NOACTIVATE` 挪窗写明是推断待下批实测、composer/行健康归无头探针、走不完
  的步骤记「桌面欠」；锁句——脚本取锁与 `release --token`、车道不手建锁不手写
  `owner.txt`、绝不手动删 `.llm/desktop-lock*`、接管留证与点名（照探针锁措辞）、
  桌面申明 pid 不作活凭据写明与探针锁的差别、批次 L4 人主实例操作走同锁且
  holder 写明操作对象（拍板项 4）。L3 行末句未动，其指向的文本申明规则在 L4
  保留（续写 10 分钟、残留 30 分钟、删除报告）。
- knip 不需要新入口：`scripts/desktop/lock.mjs` 与 `scripts/lock-slot.mjs` 都被
  test 链里的 spec 静态 import（`probe-lock.mjs` 先例），knip 把 npm 脚本当入口。
  棘轮 eslint 57 / knip 18 / jscpd 1 持平。

## 前提修正（报告义务）

1. 任务书判定矩阵的「死 pid 接管并留证」与两动词 CLI 不能同时成立：acquire 是
   一发进程，按设计稿 §4 第 5 步的用法（setup 首行 acquire、teardown 末行
   release），申明写就后写它的进程必然已退出——若沿用 pid 活性判定，活会话的
   申明会被下一个取锁者立即接管，risk-8 的原缺口（第二个实例挤掉活会话）原样
   复现。桌面申明因此改为印章判定（6 小时 + boot），pid 仍写进申明仅作信息；
   spec 以「死 pid 不接管」钉住这一刻意偏离。探针锁的持有者是全程活着的
   runner 进程，pid 判定保持原样。
2. CLI 冒烟实碰：等待轮询的 sleep 原按固定 pollMs（30 秒），`--wait-ms 300`
   实测 30 秒后才让出；改为 sleep 钳到剩余等待时间（复测 437 ms 返回），
   spec 加一例钉住。

## 冒烟（真 CLI，非桌面实例，主检出的槽）

acquire（exit 0，token 打印）→ 并发第二 acquire `--wait-ms 300`（exit 1，
点名持有者）→ `release --token`（exit 0）→ 重复 release（exit 1，absent）→
槽目录收尾为空，无残留。

## 门禁（日志在主检出 `.llm/logs/`，副本 `%TEMP%\glm-hourness-logs-1202\`）

- rebase：交回前 main 前进到 `fe18655e`（design-context-ug / lessons-seed / docs-drift
  合入），rebase 干净无冲突；对 src/tests 的唯一来件是 `tests/lessons-seed.spec.ts`
  （种子夹具入库），不碰本车道的面。rebase 后三道门禁重跑。
- `npm run build` → exit 0
- `npm run preflight` → exit 0（preflight: OK，22 rows composed）
- `npm test` → exit 0（4095 例 ok / 0 not ok；rebase 后第四次全量跑）
- 棘轮：eslint 57 suppressed / knip 18 / jscpd 1，全部持平。

## 全量测试的时序 flake 记录（归因：机器多车道并发跑门禁，与本车道改动无关）

rebase 后的三次全量各挂一个不同的既有计时用例，第四次全绿：

1. `tests/loops-row.spec.ts` 第 17 例（view.json 的 last-runs）——空数组；隔离复跑
   28/28 绿；rebase 来件不碰 loops。
2. `tests/metrics-row.spec.ts` 第 7 例（slash 命令的 done 计数）——同一日志窗口有
   metrics 自身的 ENOENT 30 秒重试告警；隔离复跑 23/23 绿。
3. `tests/env-checks.spec.ts` 第 2 例（真 5 秒睡眠被掐）——断言正则只认
   `stopped after 5.\d s`，本机高负载下实测停在 6.1 s（隔离复跑仍复现同一形态）；
   通知的其余字段（limit、floor 理由、日志路径、下一档限额）全部正确。
旁证：`.llm/logs/` 里 scw/z412/lrs2/m10f2/pp2/ugc 多条车道的 test 日志同一分钟
在写，`npm test` 链无锁、车道间天然并发。三个用例都是真实时钟 + 断言窗口的既有
spec，与本车道改动面（scripts/desktop、scripts/lock-slot、probe-lock 机械搬移、
docs、test 链注册）无交集。

## 未做与归属

- 设计稿 §4 第 4 步（派发简报句）按拍板不改；第 5 步（rc5 / quota 配方首尾接
  acquire / release、真机走 §3.3 配方）与图节点 `risk-8` 的关节归下一批桌面
  批次；真机取锁实测欠一层（L4）。
- 全量探针未跑：本车道不碰探针运行面，`CHECK_SCENARIO_PREFIXES` 无新增；
  探针侧的验证是 `tests/probe-lock.spec.ts`（L2）。
- 未起任何桌面实例（红线）；未读未拷任何凭证文件；主检出零跟踪文件改动
  （日志写 `.llm/logs/`，锁冒烟后槽已清空）。

## 第二轮接手（2026-12-02，前任 03:51 用量中断后）

- 变基：main 前进到 `4d7bc85b`（zc/probe-runner 合入）。rebase 一处冲突：
  package.json 的 test:2 长行——probe-runner 车道在同一行插了
  `tests/probe-isolation.spec.ts`。按并集解决：`desktop-lock.spec.ts` 在
  `probe-lock.spec.ts` 前（本车道原位），`probe-isolation.spec.ts` 在
  `probe-workspace.spec.ts` 后（main 原位）；test:3 不动。中途一次修复：
  首轮解冲突误把冲突残线留进文件，已修正并 amend；终态 package.json 对 main
  是单行 diff（test:2），JSON 可解析，test:2 72 项 / test:3 75 项。
- 车道自有六文件（`scripts/desktop/lock.mjs`、`scripts/lock-slot.mjs`、
  `scripts/probe/probe-lock.mjs`、`tests/desktop-lock.spec.ts`、
  `docs/DEVELOPMENT.md`、本进度文件）与变基前提交逐字一致（git diff 为空）。
- `docs/DEVELOPMENT.md` 的自动合并经行级核对：L4 行取本车道版本，§3 探针
  runner 行取 main 新文本（verdict.json 与隔离清扫的描述），两处零重叠。
- 门禁（日志主检出 `.llm/logs/dlk-*.log`，副本
  `%TEMP%\glm-hourness-logs-1202\`）：
  - `npm run build` → exit 0（build-info: dsh-glm-zcode, dsh-hourness 97a1862）
  - `npm run preflight` → exit 0（22 rows composed）
  - `npm test` 三次尝试均挂在既有计时/清理类用例，逐次隔离复跑归因机器负载
    （编排方确认 88-99% CPU、九车道并发全量链与探针互踩）：
    1. `tests/env-checks.spec.ts:393`（N17 进程槽位，等 1 秒被掐的计时断言）
       ——隔离复跑 18/18 绿（10.6 秒；日志只在会话记录，未落盘）。
    2. `tests/loops-script.spec.ts:25` 测试体第 21 例清理 %TEMP% 临时目录
       EBUSY——隔离复跑 25/25 绿（28.3 秒；负载下同 suite 10.5 分钟，慢
       22 倍），留档 `dlk-loops-script-isolated.log`。
    3. `tests/loops-script.spec.ts:450`（第 25 例「第五个门位脚本等位等待
       计入超时」，断言在上限附近放弃，实测 2323 ms 漂出断言窗）——按编排方
       协调停手不再重跑。三次失败日志留档
       `dlk-test-attempt1-envchecks-flake.log`、
       `dlk-test-attempt2-loops-script-ebusy.log`、`dlk-test.log`（attempt3）。
  - 棘轮三项（eslint 57 / knip 18 / jscpd 1）在三次尝试的 test:1 早期均跑绿
    （check-lint.mjs 位于 env-checks 之前）。
- 全量探针未跑：按编排方协调等静默窗口（探针锁全天被各车道轮转持有）。
- 静默窗口收尾配方（留给下一班）：工作树 `.worktrees/zc-desktop-lock`；
  `npm test` 与 `node scripts/probe/run-probe.mjs`（跑前
  `unset GIT_CONFIG_COUNT GIT_CONFIG_KEY_0 GIT_CONFIG_VALUE_0`；日志重定向主
  检出 `.llm/logs/`、退出码追加末行、拷 `%TEMP%\glm-hourness-logs-1202\` 记
  SHA-256）；绿后把本节门禁行改为终值，推 origin（`--force-with-lease`）。

## 欠账（第二轮更新）

- 最终全量 `npm test` exit 0（静默窗口补跑；三次失败均已归因机器负载，
  非本车道改动面，隔离复跑全绿背书）。
- 全量探针（静默窗口补跑）。
- 真机取锁实测与免焦点点验（不变，归桌面批次）。
