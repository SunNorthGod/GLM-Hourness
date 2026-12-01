# GLM-5.4 上目录任务书

先读 `.agents/tasks/zc-1202/common.md`。

## 背景与依据

三路摸底已到齐，读这三份（证据都带来源与层级）：

- `.agents/tasks/zcode-drift/findings-2026-12-02.md` §3.3、§3.7：装机 ZCode 4.1.2 的官
  方 id 表已加 `GLM-5.4`（表首），下发目录 revision 47 的套餐清单 GLM-5.4 排首位
  （coding-plan：GLM-5.4|GLM-5.3|GLM-5.3-Flash；start-plan：GLM-5.4|GLM-5.3-
  Flash|GLM-5.2|GLM-5-Turbo）；**上游目录对 5.4 没有任何 modelRule**（窗口与输出上
  限走缺省，只有 API 兜底 `.*glm-5.*` 给思考映射）。4.1.2 新增：coding-plan 账号、父
  模型是 GLM-5.3/5.4 时，内置子代理选「默认」自动用 GLM-5.3-Flash。
- `.agents/tasks/zcode-drift/public-2026-12-02.md` §1：GLM-5.4 于 2026-11-23 上线
  GLM Coding Plan 全档，模型 id `glm-5.4`，按量 API 未开放；上下文 1M、最大输出
  128K、输入含图像；官方建议客户端窗口 512000（与包里 `GLM_CONTEXT_WINDOW` 的缺省
  一致）；思考参数与 5.3 同名（`thinking.type` + `output_config.effort`），差别在服务
  端映射（关闭思考映射 low，档位仍是 low/high/max）；积分系数 GLM-5.4 = 4.6 / 1.1 /
  16（5.3 是 6.9 / 1.7 / 24）。
- `.agents/tasks/zcode-drift/pin-inventory-2026-12-02.md` §2：模型钉点 M1–M18，每一
  处带文件:行。

决定：编排方按人 2026-12-02 的委托（「新模型也上了。你记得追」「下面你就自己推进
就好了，不用等我」）把 GLM-5.4 加进通道包。现行通道只暴露 `glm-5.3` 与
`glm-5.3-flash`，而 `GLM_53_MATCH` 只认 5.3——5.4 现在会静默退回 DSH 的缺省值（没有
思考映射、没有输出上限）。这是按委托做的决定，人可推翻。

## 要做（一件事一个提交）

1. **目录与规则**（`src/glm-llm/models.ts`）：`GLM_MODELS` 加 `glm-5.4`（文本与图像输
   入）。规则取官方事实：窗口 1,000,000、最大输出 128,000、档位 low/high/max、
   `thinking` + `output_config.effort` 的选项映射与 5.3 同一形状——5.4 与 5.3 共用一
   条规则还是各写一条，实读后定，别复制出第二张一样的表。在代码注释里写清来源
   （官方模型页与 Coding Plan「如何切换模型」页），并写明**这与上游目录不同**：上游
   对 5.4 没有规则、走缺省，本通道带规则是为了不让 5.4 落到 DSH 的缺省值上（通道自
   带规则、不依赖宿主目录，是 `zcode-3171-follow` 的既定做法）。
2. **官方 id 表**（`src/glm-llm/zcode-wire.ts` 的 `OFFICIAL_GLM_MODEL_IDS`）：`GLM-5.4`
   加在表首，照 4.1.2 上游包的样子；头注里记来源版本。
3. **积分系数**（`src/glm-llm/credits.ts` 的 `CREDIT_RATES`）：加 `glm-5.4` 一行
   4.6 / 1.1 / 16。Flash 的限时减半（2026-11-24 至 12-24）**不进常量**——在
   `docs/FACTS.md` 的计价一节记这一条与截止日，写明活动窗内实收是记录值的一半、活
   动结束自动回到现值。GLM-5.4「有周限额的用户可用额度是 5.3 的 1.5 倍」官方没给公
   式，同样只记进 FACTS，不做面板口径。
4. **文案与界面**：`src/ui/src/channel.js` 的 `MODELS_TEXT` 与模型说明行、
   `packages/glm/locale/*/json` 里点到模型的行描述，加上 GLM-5.4。构建产物
   `packages/glm/ui/client.js` 由构建重产，不手改。
5. **spec**：`tests/glm-channel.spec.ts`（目录恰为两个 id → 三个）、
   `tests/credits.spec.ts`（键集）、`tests/glm-zcode.spec.ts`（模态、窗口、思考与
   output_config 的请求体——给 5.4 加用例，645 行与 728 行那两组照 5.3 的写法各钉一
   次）、`tests/contracts.spec.ts`。标定运行器的缺省模型表取 `CREDIT_RATES` 的键集，
   加了 5.4 之后缺省表会跟着多一个模型——确认 `tests/calibrate-*.spec.ts` 里钉着缺省
   表的断言，按实情改。
6. **子代理默认降档**（单独一笔；`src/execute/dispatch-mode.ts`、`src/execute/
   dispatch.ts`）：上游 4.1.2 的做法是父模型为 GLM-5.3/5.4 且没点名模型时子代理缺省
   GLM-5.3-Flash。先读 `/dispatch-mode` 三档（eco / adaptive / burn）现在的定义，找有
   没有干净的落点：有（比如某一档本来就规定「没点名的派发用更轻的模型」）就只改那
   一处缺省并钉测试；没有，或者要新造机制，就**不动代码**，把方案写进进度文件交回，
   由编排方另立任务。`d-main-agent-models`（子 agent 用什么模型由主 Agent 选，包括审
   查）不让动：只在主 Agent 没点名时才走缺省。
7. **文档**：`docs/FACTS.md` 加 GLM-5.4 的事实行（来源、层级、日期），`docs/DESIGN.md`
   里讲模型目录的段落整条改到现状，README 若点了模型名一并改。**只动讲模型与计价的
   段落**——另一条车道正在把 ZCode 基线从 3.17.1 换到 4.1.2，会重写这些文档里的版
   本陈述；变基冲突时两边都留。

## 不在本车道

- ZCode 基线换钉（另一条车道在做：逐字镜像五句、对照副本、版本常量）。你改
  `tests/glm-zcode.spec.ts` 时只动目录、模态、窗口与请求体那几组断言。
- 真网验证：GLM-5.4 经通道的真请求（窗口、思考、图像输入、计价入账）由编排方在合
  入后串行跑。本车道不发真实模型请求、不跑标定。

## 验证

门禁三道全绿；全量探针一次（探针场景把模型 id 写进 profile，5.4 加进目录后 Start
Plan 优先路由等目录驱动的检查可能受影响，按实读改期望、不放宽断言）；棘轮不变。

## 工作区

工作树 `.worktrees/zc-glm54`，分支 `zc/glm54`，日志前缀 `g54`。
