# ZCode 装机包漂移审计任务书（只读）

先读 `.agents/tasks/zc-1202/common.md`。本车道**只读不改**：不改 `src/`、`tests/`、
`docs/`；在主检出**不跑** `npm run build` / `npm test` / 探针（编排方的门禁链正在
主检出里跑，并行构建会冲掉产物）。一次性脚本与抽取物放
`%TEMP%\glm-hourness-zdrift-1202\`，不放仓库。

## 背景

项目基线钉在 ZCode 3.17.1（决策 `d-zcode-3171`；逐字文本只认 pristine 副本
`reference/zcode-3.17.1/zcode.cjs`）。装机版随自动更新在变、并被用户打过功能补丁。
上一轮审计在 2026-11-11（`.agents/tasks/zcode-drift/findings.md`，方法照它做），
当时装机 3.18.0、502 项逐字条目 500 项不变。人 2026-12-02 说 ZCode 近期更新很
多、要求跟进；图上挂账 `risk-9`（上游双更新）。本车道给跟进实现提供事实底稿。

## 要查清

装机位置 `C:\Program Files\ZCode\resources\`（只读；绝不动运行中的应用与任何
文件）：

1. **版本与两段差异的归属**：应用版本（`app.asar` 内 `package.json`）、agent 包
   `glm\zcode.cjs` 的大小 / MD5 / 修改时间、`.bak` 轨迹。分出上游差异
   （pristine 3.17.1 → 最新上游副本）与用户补丁（装机包 vs 最新上游副本）。用户
   最近的 `.bak` 是哪一版、有没有比上一轮更新的上游副本，如实记。
2. **逐字条目**：用仓库自己的条目集（`scripts/check-verbatim.mjs` 的 `loadItems()`，
   做法照上一轮 findings §2）对最新上游副本与装机包各跑一遍，列出动了的两类
   条目：哪些是上游改的（给出 3.17.1 文本与新文本的位置和差异要点），哪些是用户
   补丁碰的。
3. **逐字之外，为跟进方案服务的面**（逐项给证据：装机包里的位置与摘录）：
   - 身份与归因头、版本常量（对照 `src/glm-llm/identity.ts`、
     `src/glm-llm/headers.ts`）：`clientVersion`、归因头、User-Agent、
     `x-zcode-session-features` 之类有没有变；
   - 请求体形状：思考 / 推理参数、`max_tokens`、各模型的上下文窗口、缓存相关头；
   - 模型目录：模型 id（含 5.4 一系）、上下文窗口、输入模态、计价或倍率表；
   - 工具面：工具清单、延迟工具、别名的 schema，与仓库方言层对照；
   - 压缩提示词、记忆节、系统提示各节的结构性变化；
   - `resources\glm\packages\` 下的内置技能与子包：名称、一句话用途、较上一轮新增
     或删除的；
   - 子代理 / 派发相关（`sessionType`、`querySource`、并发上限等）——本仓库的
     执行行靠这些形状派活。
4. **跟进方案**：把「要追上装机版，dsh-glm-zcode 需要改什么」拆成可以各自落地的
   工作项，每项写：涉及文件、要动的测试与门禁（逐字门禁 502 这个数会怎么变）、
   验证层（L2 / L3 / 真网）、风险（签名与 1.5 倍套餐扣减取决于请求与 ZCode 一
   致，见 `docs/DESIGN.md` §4.8、`risk-signing`）、是否要人先拍板（基线钉换版是
   人的决策）。标出哪些工作项可以并行。

## 交回

`.agents/tasks/zcode-drift/findings-2026-12-02.md`：结论先行（版本、动了多少、
最大风险），再分节给证据。每条结论写明是实读到的还是推断。查不到的如实记，不编。
