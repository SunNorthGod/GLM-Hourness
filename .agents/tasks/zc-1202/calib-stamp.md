# 标定配置戳补「模型代与思考档」任务书

先读 `.agents/tasks/zc-1202/common.md`。

## 背景

周读 2026-12-02（`.agents/tasks/reading-digest/2026-12-02.md` §1 第 2、3 条与 §3 表第 3
行）：GLM-5.4 是本通道的换代事实，标定与消融结果文件的环境配置要记模型代与思考档，
否则跨代结果不可比；三个来源都指向它。m7-10（练习题只查有没有改坏）已合入 main
（56f94729），配置戳在 `scripts/calibrate/stamp.mjs` 与 `run-calibrate.mjs`（约 440–442
行写入 `profile: { rows, arm, permission }`，约 497 行汇总处同形）。编排方按人
2026-12-02 的委托开工；加法改动，人可推翻。

## 要做（一件事一个提交）

1. **读清现状**：配置戳现在记什么（提交号、profile 行、arm、permission）、结果文件
   （summary 与逐次 run）各在哪写、哪些读方消费（`scripts/calibrate/*.mjs`、
   `tests/calibrate-*.spec.ts`、ablation 脚本）。
2. **加字段**：环境配置加 `models`——每个跑过的模型臂记模型 id、模型代、思考档。
   模型代与思考档从既有事实推：id 来自臂的配置；代号用纯函数从 id 推（如
   `glm-5.3-flash` → `5.3`），表只认 `src/glm-llm/models.ts` 已知的目录（看 scripts/
   怎样引 src，照既有的引法）；思考档取臂实际用的 thinking / effort 设置。读方对旧
   结果文件要容错（字段缺省即视为未记），写入只加不改既有键。
3. **钉**：`tests/calibrate-*.spec.ts` 加用例——代号的纯函数（目录内各 id、目录外的
   id 怎么记）、戳里有 models、旧文件缺字段能读。
4. **文档**：`docs/ORCHESTRATION.md` §10.5.1 讲配置戳的句子同批改到现状；
   `docs/DESIGN.md` 若讲了结果文件格式一并改。

## 不在本车道

- 真跑标定与消融（真实请求、消耗积分）；换 5.4 的重跑排期。

## 验证

门禁三道全绿；不碰探针与运行时，全量探针不必跑。

## 工作区

工作树 `.worktrees/zc-calib-stamp`，分支 `zc/calib-stamp`，日志前缀 `cst`。
