# 接管扫描列用户入口：实现任务书

先读 `.agents/tasks/zc-1202/common.md`。

## 依据

- 方案稿 `.agents/tasks/bootstrap/user-entries-design-2026-12-02.md` **0.2**（已过两轮独立
  评审：第 1 轮 CHANGES REQUESTED，第 2 轮 APPROVED WITH NOTES，评审报告
  `.agents/tasks/bootstrap/user-entries-review-2026-12-02.md`）。
- 方案稿「要人定的事」六件，编排方按人 2026-12-02 的委托取方案推荐：① 封顶总 80
  （usage 30 / cli 30 / route 40 / example 10）；② `notTaken` 加一句「读到的用户入口没有
  画进图，画哪些等访谈」，最低优先级；③ 补缺路提醒不提入口；④ walk 行建议不做成
  `bootstrap_review` 的硬检查；⑤ 接口路由（`app/api/**`）算入口，带 `[api]` 前缀；
  ⑥ 人没答的入口默认不算流程。人可推翻。
- 设计：`.agents/tasks/bootstrap/design.md` 0.6、`.agents/tasks/user-graph/design.md`
  0.4.1（§2.7、§2.8、§5.1、§5.4、§5.5、§11）。

## 要做（一件事一个提交，次序照方案稿的 §10）

1. 新纯模块 `src/bootstrap/entries.ts`：四类来源的判据与反例（方案 §2），互斥与按 id
   去重，脱敏沿用 `redactSecrets`，封顶照上表；纯函数，L2 先行。
2. 接进扫描：`scan.json.entries` 与恒写的 `entries.md` 草稿；`fitScan` 的溢出次序跟着
   改，entries 不能被静默挤掉（方案 §3）。
3. 报告与问话：`review-<n>.md` 加一节；访谈 2b 只在收尾结果消息里指一次 `entries.md`
   （方案 §4）；提醒加行按 §2.5 的长度账，**`tests/bootstrap-row.spec.ts:503` 的
   ≤ 3,000 断言必须接住，不抬上限**。第 2 轮评审的两条备注一并办：长度数字三节统一
   为实测 83 / 54；`usage` 判据里「行首词等于某个脚本名」在拆分后写明脚本名来源。
4. 待做活对入口：正文 `入口：<id>` 标签进清单全文，对不上不写、不加检查（方案 §5）。
5. walk 行建议：e2e 词表恰好一条命中时建议 `` `walk 命令 $ <候选文字> {flow}` ``，人随
   清单按原文批；walk 行不进 `commandsDetail`、试跑不跑它（方案 §6）。
6. 设计 0.6 同批修订：§3.3、§5.1、§7.3、§7.4 四处加法，§20 加修订行；版本号不动
   （方案 §11 的清单）。
7. L2：`tests/bootstrap-{paths,review,row,...}.spec.ts` 按方案 §8.1 补用例（含互斥与去重
   的正反例、封顶、溢出、≤ 3,000）。L3：扩探针既有场景 `bootstrap-existing`，脚本化主
   Agent 学会抄建议行；新检查登记进 `CHECK_SCENARIO_PREFIXES` / `CHECK_SCENARIO_LABELS`
   的办法照 common.md。
8. 文档：`docs/ORCHESTRATION.md`「接管项目」一节与 `docs/HANDOFF.md` 相应行同批。

## 不在本车道

- 面板新控件；`/wish` 访谈的问话形状；`norm-merge-gate` 的 walk 行解析（只产建议）。
- 探针运行器的收尾写文件（`zc/probe-runner` 在改 `run-probe.mjs` 的那一部分）——你若
  也要动它，变基时两边都留。

## 验证

门禁三道全绿；全量探针一次（按实读改期望、不放宽断言）。交回时逐项对方案稿的 §8
验证表报：做了的、没做的与原因。

## 工作区

工作树 `.worktrees/zc-bootstrap-entries`，分支 `zc/bootstrap-entries`，日志前缀 `bse`。
