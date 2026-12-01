# GLM-5.4 上目录车道进度（zc/glm54，2026-12-02）

工作树 `.worktrees/zc-glm54`，基点 main `2d2aae41`，日志前缀 `g54`。
证据：`.agents/tasks/zcode-drift/` 三份（findings / public / pin-inventory，2026-12-02）。

## 已做（提交顺序；变基后的哈希）

1. `58147d21` — `src/glm-llm/models.ts`：`GLM_MODELS` 加 `glm-5.4`（text+image，排首，
   照上游 4.1.2 套餐清单的次序）。规则不复制第二张表：`GLM_53_RULE` 改名 `GLM_RULE`，
   5.3 与 5.4 各带一条匹配（`GLM_53_MATCH` / `GLM_54_MATCH`）共用同一规则对象；
   5.3 的来源仍是内置目录 `.*glm-5\.3.*` 规则，5.4 的来源是官方模型页与「如何切换模
   型」页（1M / 128K / low-high-max / `thinking.type` + `output_config.effort`）。
   注释写明与上游目录的差异（4.1.2 revision 47 对 5.4 无规则，通道自带规则是
   `zcode-3171-follow` 的既定做法）。
2. `5003b80a` — `src/glm-llm/zcode-wire.ts`：`OFFICIAL_GLM_MODEL_IDS` 加 `GLM-5.4`
   在表首（22 → 23，照 4.1.2 上游包），头注记来源版本与逐字门禁的对照源。
3. `95b2bf38` — `src/glm-llm/credits.ts`：`CREDIT_RATES` 加 `glm-5.4` 4.6 / 1.1 / 16
   （排首，键序随目录）。Flash 限时减半（2026-11-24 至 12-24）与 5.4 周额度 1.5 倍
   不进常量，记进 `docs/FACTS.md` §2.4（含截止日与「活动结束自动回到现值」「官方未
   给公式、不进面板口径」）。
4. `19b98aae` — `ui/src/channel.js`：`MODELS_TEXT`、路由与模型行、模型选择说明行加
   GLM-5.4；`packages/glm/locale/glm-llm/{en,zh}.json` 行描述加 GLM-5.4。构建产物
   `packages/glm/ui/client.js` 由 build 重产，未手改。
5. `04a93424` — specs：`tests/glm-channel.spec.ts`（两路由目录恰为三 id）、
   `tests/credits.spec.ts`（键集恰为三模型 + 5.4 系数数学）、`tests/glm-zcode.spec.ts`
   （模态映射三模型；645 组照 5.3 写法给 5.4 钉官方大小写 `GLM-5.4` + thinking
   enabled + `output_config.effort` max + 标题档 low；728 组给 5.4 钉 max_tokens
   128000 / 20000 / 5000 三档；声明窗口 512000 三模型）。`tests/contracts.spec.ts` 与
   `tests/calibrate-*.spec.ts` 实读核对：无目录键集或缺省模型表断言，未改（contracts
   与 calibrate-compare/calibrate-metrics 在改动后实跑 exit 0 佐证）；标定运行器缺省
   模型表取 `CREDIT_RATES` 键集，自动跟随，无需改。
6. `b55b1dd0` — docs：`docs/FACTS.md` §1 加 4.1.2 id 表 / revision 47 / 5.4 无
   modelRule / 上游子代理默认降档四条事实行（带来源与层级）；§2.2 加 GLM-5.4 模型
   参数行（含服务端映射差别、标准 API 未开放不能外推）；`docs/DESIGN.md` §1 汇总
   表、§4.5 官方大小写、§4.6 目录 / 规则 / 模态 / 思考四条、§4.8 目录偏离行改到现状。
   README 无模型名与计价段落，未动（版本陈述归换钉车道）。

## 未动代码的决定：子代理默认降档（任务书第 6 项）

上游 4.1.2：coding-plan 账号、父模型 GLM-5.3/5.4、子代理未点名模型时缺省
GLM-5.3-Flash（`resolveSubagentDefaultFlashSelection`，findings §3.7）。

实读结论：**没有干净的落点，未动代码。**

- `src/execute/dispatch.ts` 的 `dispatch_task` 把 `model` 定为必填参数
  （`required: ['id', 'model', 'why']`；`parseModelArgs` 对缺 model 直接拒）。本包
  不存在「没点名模型」的派发路径：主 Agent 每次派发都点名模型并给理由
  （`src/execute/models.ts` 头注：「The main agent names the model and gives the
  reason on every dispatch; the harness picks no default and ranks no model」）。
- `/dispatch-mode` 三档（eco / adaptive / burn，`src/execute/dispatch-mode.ts`）是
  给主 Agent 的提示文案与 live-board 状态行，不参与任何代码层的模型解析；没有
  「某一档本来就规定没点名的派发用更轻的模型」的现成机制。
- 全 `src/` 无 `glm-5.3-flash` 缺省值（grep 仅 credits.ts / models.ts 的费率与目录
  字面量）；上游默认降档作用于宿主原生 Agent 工具无 `model` 参数的场景，本包派发
  不走那条路径；装机用户补丁在自带模型时压制上游默认（findings §3.8 hunk 10）。
- `d-main-agent-models`（子 agent 用什么模型由主 Agent 选，包括审查）不允许动；要
  落这条上游行为只能把 `model` 改为可选并新造「缺省解析」机制（读父模型、判
  coding-plan 账号、回填 `glm-5.3-flash`、输出里说明缺省来源），属新机制不是改缺省。

**交编排方的方案草案**（供另立任务，未实施）：

- 方案 A（贴上游语义）：`dispatch_task.model` 改可选；缺省解析放在
  `dispatchTool.execute` 取参处——`rawModel === undefined` 且主 Agent 路由 provider
  属 coding-plan 且 `mainModelOf(agent)` 规范化后属 {`glm-5.3`, `glm-5.4`} 时回填
  `glm-5.3-flash`，并在 summary 与派发批注的 `why` 处注明「未点名，按上游 4.1.2
  缺省降档」。触点：`src/execute/dispatch.ts`（参数与解析）、`src/execute/models.ts`
  （`parseModelArgs` 放宽 + 新纯函数 `defaultFlashFallback(parentModel, provider)`）、
  工具 schema 描述、`tests/execute-models.spec.ts` / `tests/execute-attempts.spec.ts`
  新用例。风险：改变「model 必填、why 必填」的工具面契约，主 Agent 提示词（examples）
  与探针多个场景假设 model 必填（bad-model 拒绝路径、why 缺失拒绝路径都要重钉）。
- 方案 B（不动工具面）：只在 eco 档的提示文案里点名「省额度时子代理可点名
  `glm-5.3-flash`」，纯文案。零机制风险，但没有自动缺省。
- 建议编排方先问人要不要这条：上游这条规则省的是 1.5 倍套餐扣减的额度，而本包的
  Start-Plan-first 自动路由已在免费额度可用时把派发引到 start-plan，重叠期收益未知。

## 验证记录

- 门禁（工作树内跑，日志在主检出 `.llm/logs/`，每份已拷
  `%TEMP%\glm-hourness-logs-1202\` 并记 SHA-256）：
  - `npm run build` → exit 0（`g54-build.log`）
  - `npm run preflight` → exit 0（`g54-preflight.log`；22 rows composed）
  - `npm test` → exit 0，4085 ok / 0 fail（`g54-test.log`）
- 变基：收尾前 main 前进 `2d2aae41` → `7ff5ec38`（本批各车道任务记录与图节点、
  lessons-seed spec、hourness README；与本车道文件零交集，src/ 逐字节不变），`git
  rebase main` 无冲突；变基后重跑 build / preflight（exit 0）与 `npm test`
  （`g54-test-rebase.log`）。
- 变基后 `npm test` 的一例红与归因（坏消息先事实）：`tests/env-checks.spec.ts:165`
  「a real sleeper is stopped at its limit」一例红（17/18），其余全绿。这是真时钟
  用例：5 秒上限，断言只容许「stopped after 5.\d s」；实测三次 6.0 / 6.2 / 6.4 s，
  另一次 step 窗口过载后 notice 为空。归因：机器负载下的真实进程停止延迟，非本车道
  改动——(a) 同一用例在主检出 `7ff5ec38`（零本车道改动）单跑同红（实测 6.0 s）；
  (b) 本车道 diff 不含 src/env、src/loops、执行器任何文件；(c) 本车道变基前全量门禁
  在同一 src 内容上全绿（4085 ok / 0 fail）；(d) 经验板 #79（C-fdee98）、#84
  （L-2d68e6）已记录该 spec 对机器负载敏感（全量链偶发 17/18，单跑与复跑绿）。本批
  多车道并发（十余个 node 进程）是当前负载源。变基后两次全量复跑（
  `g54-test-rebase.log`、`g54-test-rebase2.log`）均只这一例红、其余全绿；不再空转
  复跑，等机器空闲由编排方门禁链复验（src 内容与变基前全绿那次逐字节一致）。
- 逐字门禁单独实跑：OK，503 verbatim / 0 known deviations / 301 lines（棘轮不动；
  条目数 502 → 503 是新增受检字面量 `'GLM-5.4'`（< 13 字符，0 行受检，空过），
  KNOWN_DEVIATIONS 仍为空）。
- 探针：收尾全量一次，`node scripts/probe/run-probe.mjs`，跑前
  `unset GIT_CONFIG_COUNT GIT_CONFIG_KEY_0 GIT_CONFIG_VALUE_0`，stdout 落盘
  `g54-probe.log`。**635/635 passed，exit 0**，地板达成，目录驱动的检查（含
  exec dispatch 的目录提示检查）在第三款模型进目录后无一红，期望未放宽。
- 本车道不发真实模型请求、不跑标定、未读未拷凭证文件。
