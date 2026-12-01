# zc-panel-fixes 进度（2026-12-02）

任务书 `.agents/tasks/zc-1202/panel-fixes.md`：面板 17 条对账的 8 个代码项。基线
main `2d2aae41`，交回前变基到 main `78590848`（docs 对账车道先合，ORCHESTRATION
§18.7 一处冲突两边都留：取 main 的措辞，额度停住两处插入重放），分支
`zc/panel-fixes`，工作树 `.worktrees/zc-panel-fixes`。下列哈希为变基后的。

## 提交（一件事一个提交）

1. `af1ec998` remainingOf／leafWorkOf 改 `liveOf` 口径（自身与祖先都滤废弃与被取
   代），spec 加 dropped/superseded 特性下任务的用例（用户图对账 §11 m8 一条）。
2. `d9f77dc4` moduleStateOf 接 `derivedStage`：放行后 execute/merge 读「在开发」，
   decompose 仍「放行了」；删 341 行等 E1b 注释；`graph-plain-view.spec.ts` 夹具给
   module-b 挂 doing 任务、断言改四种状态（条 17 / D5）。
3. `02287cc4` 额度停住（条 8h / D3）：`LoopsView.quotaWait`（`view.ts`
   `quotaWaitOfJournal` 读 `<exec>/drive.jsonl` 还站着的 `quota-wait` 行：until 在
   未来、没有被同目标 `resume`/`pause` 应答）；`boards.ts` 每次 show 读账本；
   `loopsHomeLine` 阶梯在 holder 状态之后加「推进停住：<约几点> 重置，之后自己接
   上」；探针 `glm-exec-quota` 加 view.json 的 `quotaWait` 检查（标签沿用已登记前
   缀 `exec quota:`，无需新登记）。`src/loops/index.ts` 没动（goal-2 验证车道在改
   fillQuotaBoard）。
4. `3c76073b` 建一张项目图按钮（条 14 / D4）：`NoGraphCard` 接管行在（/wish 已注
   册，`buildGraphButtonShown`）时经 `WishButtons` 渲染主按钮；点击走 M3 WishCard
   start 同一条路——把 `/wish ` 写进输入框（`draftPlan` 的 copy 退路照旧）；卡
   片自己不执行命令。选型写在 NoGraphCard.tsx 注释。
5. `b1d8e20e` 首页 NeedCard 每件下面渲染回话行（条 6 / D2），渲染 spec 加断言。
6. `0d3d8836` 「说重点」（条 5 / D1）：`plainFoldWord`（`ui/src/graph/model.ts`）
   折起「讲细点」、展开「说重点」；`Folded`（展开/收起→讲细点/说重点）与四处
   `<details>` 展开面（RulesPage、ScriptDetails、metrics 板、LoopsPage）改走
   `PlainDetails`（summary 文本随开合变化，真文本、读屏读得出；只改显示）。
   LessonsPage 与删掉条目分组的 `<details>` 用模型标题，不是讲细点面，不动。
7. `264c779d` 两处没图 /wish 提示句换设计句「在对话里发 /wish：主 Agent 先看一遍
   这个项目再接手」（D7；Panel.tsx 与 NoGraphCard）。
8. `8ef1d58e` onepage-done.md 条 6 三种事改四种事，加出工作区申报，字照
   `m8-plain-language.json` 验收第 6 条（D8）。
9. `d14ec6e8` ORCHESTRATION.md 对齐四处：首页进度 liveOf 口径、每件一行回话、折叠
   两词、§18.7 view.json 字段与 homeLine 阶梯的额度停住一步。DESIGN.md 没有相应
   条款（模块状态词与面板折叠词不入 DESIGN），未改。
10. `f59a62eb` 修门禁红：boards.ts 不再 import `execute/drive-log.ts`（行与行的表
    分离，`tests/loops-registry.spec.ts` 钉住），账本由板自己按文件读，判定的字
    段不变。

## 验证层级

- D5/D3/D2/D1/D4/remainingOf：L2（新用例或改断言，逐一跑过该 spec 全绿）。
- 探针：`glm-exec-quota` 场景加一条检查（L3），全量探针变基后跑一次，结果见
  `.llm/logs/pfx-probe.log` 与收尾报告。
- 桌面（L4）一律没碰：本车道不起桌面实例（common.md 红线）。

## 门禁记录与 env-checks 偶发红的归因

- `npm run build` exit 0、`npm run preflight` exit 0（变基后最终树，日志
  `pfx-build.log`、`pfx-preflight.log`）。
- `npm test` 两次 exit 1，同一处：`tests/env-checks.spec.ts` 的「a real sleeper is
  stopped at its limit」——5 秒真睡被停时断言只收 `5.\d` 秒，实跑 6.1 / 6.0 / 6.2
  秒（全量链两次、单跑一次各超）。该 spec 单跑在机器空闲时全绿过一次（18/18）。
- 归因：并发 flake，不是本车道回归。依据：测试与其对象代码相对 main 逐字节相同
  （`git diff main -- src/env tests/env-checks.spec.ts` 为空）；同一时刻 main 检出
  跑同一 spec 同样 17/18 红；机器当时被 probe-runner 的长跑与多车道门禁压着。与
  经验板 L-2d68e6 记的同一族（同文件 18 例一红）。按那条经验不当作回归修（不改
  断言容差，归 FACTS/经验板记录，由编排方转）。
- knip 18 / jscpd 1 / eslint 57 三道棘轮持平（`check-lint.mjs` 全绿）。

## 没做的事与原因

- `PLAIN_PHASE = 2` 的切换与两条节点标题：编排方做（任务书「不在本车道」）。
- `four-answers.ts`、`walk.ts`：另一条车道在改。
- `loops/index.ts` 的 fillQuotaBoard：另一条车道（goal-2 验证）在改；本车道对
  boards.ts 的改动不经过它，变基时无冲突面。
- 文档对账车道在重写的段落：本车道只动了上述四处行为直接对应的句子，冲突时
  两边都留（任务书验证节）。
