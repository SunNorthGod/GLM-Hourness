# zc-smallfixes 运行记录（task-13,2026-12-02）

任务：task-13「委派子会话面裁剪补漏」。车道 zc/smallfixes,worktree
`.worktrees/zc-smallfixes`,main 基线 `2d2aae41`。输入:task-8 核查报告
`.agents/tasks/subagent-face-audit/report.md` §3.2。

## 根因确认（实读）

- `src/bootstrap/index.ts` 面源 removals 的早退 `origin === 'subagent' →
  NO_REMOVALS` 是面迁移批次 D(`13e9db75`)引入 wire 层时新写的;批次 D 之前的
  assemble 期监听器没有这一支(对非保留面一律去掉 REVIEW_TOOL)。早退与三处文本
  矛盾:同函数上方的注释、face-migration design 0.1 §6 D/批次表
  「bootstrap_review 只留有开着接管的主 Agent」、`src/data/main-agent.ts:55`
  (`isMainAgentFor` 对 origin subagent 直接判非主 Agent)。
- 反转不误伤别的面:removals 集合只含 `bootstrap_review`
  (`REVIEW_REMOVALS`);memory/lessons 的子会话裁剪是独立 source,集合不相交。
- 辅证:接管行的步 notice(installStepNotice)对 origin subagent 不装
  (`src/bootstrap/index.ts:226`),所以子会话的 `runtime.faceKeeps` 永远是
  undefined——子会话不可能走到「保留」分支,唯一正确答案是 REVIEW_REMOVALS。
- 保留的 NO_REMOVALS 一支只剩 `live?.session === undefined`(宿主没有的会话
  按无裁剪算,face-policy 契约的既有降级)。

## 改动

- `src/bootstrap/index.ts`:删去早退里的 origin 分支,补一行注释。
- `tests/bootstrap-row.spec.ts`:新 wire face 组,两支用例(委派子会话面无
  bootstrap_review + 宿主没有的会话按无裁剪;开着接管的主 Agent 保留)。此前
  没有 spec 钉 bootstrap 面,本组即钉子;走既有 `glmHournessFaces` 注册表 +
  `wireFace`,与 memory-row.spec 的既有模式一致。
- `scripts/probe/run-probe.mjs`:加三条检查——glm-dispatch 子会话逐请求面无
  bootstrap_review;glm-exec-dispatch GLM/非 GLM 的 worker 与普通子会话逐请求
  面无 bootstrap_review。标签走已登记前缀 `dispatch (b)`、
  `exec dispatch (GLM)`、`exec dispatch (non-GLM)`,--only 可选中,未新增
  登记条目(前缀已有,一条前缀一个属主,新增只会重复)。
- 文档核对:ORCHESTRATION §3 与面迁移设计里没有「委派面保留 bootstrap_review」
  的句子(§3.1 面条目只写 design 行;§19.2 只写工具体;DESIGN §2.4a pre-step
  行与现状态一致);面迁移设计的批次表本来就写着正确规则,无需改。

## 门禁与探针

- build 0(`sfx-build.log`)、preflight 0(`sfx-preflight.log`)、npm test 0
  (4123 测试全过,含新增两支,`sfx-test.log`);棘轮 eslint 57 / knip 18 /
  jscpd 1 持平(check-lint 在 test:1 内)。rebase 前后各跑一遍,数字相同
  (区间不动产品码)。日志 SHA-256 已记 `%TEMP%\glm-hourness-logs-1202\`
  (归档的是 rebase 后的最终一轮)。
- 全量探针(收尾一次,probe-lock-2,`sfx-probe.log`):636/638,exit 1。2 红:
  `rules-handover` 首查、`rules-peak-stop-exit` V13。
- 归因:负载时序,非本车道。证据——(1) 三条新检查全过(子会话面 15 件/4 请求,
  worker 面 18(G)/40(非G)件,均无 bootstrap_review);(2) 两条红是 rules 行
  检查,与本改动无交集;(3) 同两场景在本分支隔离复跑
  (`sfx-probe-attrib.log`,--only rules-handover,rules-peak-stop-exit)
  16/16 全过,含两条原红。失败形态:rules 行在 headless 宿主往 stderr 打
  「宿主没有 agents 服务…」(tickets.ts:215/462/522)被 pluginStderrClean
  记为不干净;V13 的票在跑得慢时被高峰结束自动关闭(state done 而非
  deferred)。全量 118 场景串行 + 1 号锁并发跑分时才现形。
- 对照说明:common.md 写的地板 635/635 不含本车道新增 3 检;等载干净跑的
  期望值是 638/638(635 旧 + 3 新)。

## 交回

- 提交一个:本分支顶提交「bootstrap-face: a delegated subagent's wire face
  loses bootstrap_review」(main 于车道中途前进到 `fe18655e`,rebase 后重跑
  门禁;区间只动文档、图节点记录与 tests/lessons-seed.spec.ts,不碰本车道
  三个文件)。
- 未做:main 无反向句子,文档零改动(任务书允许「没有就不加」);不发真实模型
  请求、不跑标定、未碰 `~/.dsh` 与桌面(红线遵守)。
