# zc-calib-stamp 进度

任务书：`.agents/tasks/zc-1202/calib-stamp.md`（标定配置戳补「模型代与思考档」）。
分支 `zc/calib-stamp`，工作树 `.worktrees/zc-calib-stamp`，基于 main `a6bfeaca`。
（common.md 写的基线 `2d2aae41` 在开工时已前进；glm54 车道已合入，目录 `GLM_MODELS`
现为 glm-5.4 / glm-5.3 / glm-5.3-flash 三个 id，工作树直接建在新 main 上。）

## 做了什么

- `src/glm-llm/models.ts`：新增导出 `GLM_DEFAULT_EFFORT = 'high'`，`src/glm-llm/zcode.ts`
  的 `resolveModel` 改用它声明 `defaultEffort`（同一个字面量收口到一处；
  DESIGN.md §4.6 的「缺省 high」不变，行为不变）。
- `scripts/calibrate/stamp.mjs`：
  - `generationOf(model)`：模型代从目录推（按小写匹配目录条目，从目录 id 提取
    `/^glm-(\d+\.\d+)/`；`glm-5.3-flash` → `5.3`）。目录外的 id 记 `null`（未记），
    不猜目录不认识的代号。
  - `modelArmStampOf(model)`：`{id, generation, effort}`；effort 取
    `GLM_DEFAULT_EFFORT`（通道声明的缺省档；标定运行器不设档，每次请求的
    `output_config.effort` 就是它）。
  - `configOf` 加 `modelArms`（读 `profile.models`，缺省 `null`）；
    `configDiff` 加模型臂比对（与行组合同法，按 id 排序后比、顺序无关；
    两批都没记时不拒绝，记了对没记拒绝）。
  - 目录常量从 `packages/glm/dist/glm-llm/models.js` 引（scripts 引 glm-llm 的
    现行引法，同 `run-calibrate.mjs` 引 credits、`ablation.mjs` 引 dist）。
- `scripts/calibrate/run-calibrate.mjs`：每次运行的 `profile` 与整批
  `results.json` 的 `profile` 各加 `models`（运行记自己那一个臂，整批记
  `--models` 全部臂）；既有键一个没动。
- `tests/calibrate-compare.spec.ts`：加 4 组用例（代号的纯函数含目录外 id、
  臂戳形状、configOf 读 modelArms、configDiff 的顺序无关/记对未记/双旧批次）；
  `configOf({})` 期望加 `modelArms: null`。现有 8 例变 13 例，全过。
- `docs/ORCHESTRATION.md` §10.5.1：记分口径的配置戳句与 compare 键清单改到现状；
  「环境」行的配置身份枚举加模型臂。
- `docs/DESIGN.md`：实读核对，没有讲标定结果文件格式的段落（§4.6 讲的是线上的
  档位映射，行为未变），按任务书条件不改。

## 字段形状（结果文件）

- 每次运行 `result.json`：`profile: { rows, arm, permission, models: [{id, generation, effort}] }`
  （`models` 恰一个元素，本次运行的模型臂）。
- 整批 `results.json`：`profile: { rows, arm, permission, models: [...] }`
  （`models` 覆盖整批跑过的每个模型臂）。
- compare 读方：`configOf().modelArms`；旧文件缺 `profile.models` 读成 `null`。

## 门禁

- `npm run build`：exit 0（`.llm/logs/cst-build.log`）。
- `npm run preflight`：exit 0，22 行组合（`.llm/logs/cst-preflight.log`）。
- `npm test`：见 `.llm/logs/cst-test.log` 末行（结果记录在最终交回报告）。
- 棘轮 eslint 57 / knip 18 / jscpd 1，全未动（check-lint 单跑确认 ok）。
- 三份日志各拷 `%TEMP%\glm-hourness-logs-1202\`，SHA-256 记在交回报告。

## 没做与原因

- 不真跑标定与消融（任务书「不在本车道」；不发真实请求）。
- 探针不跑（任务书：不碰探针与运行时，全量探针不必跑；本车道未新增探针场景）。
- 推送：分支推 origin 由本车道做；main 的推送归编排方。
