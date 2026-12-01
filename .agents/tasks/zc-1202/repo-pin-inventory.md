# 仓库钉点清点任务书（只读）

先读 `.agents/tasks/zc-1202/common.md`。本车道只读代码与文档，不改任何跟踪文件，
不跑构建 / 测试 / 探针（编排方的门禁链正在主检出里跑）。

## 背景

上游两件在动：ZCode 客户端更新、GLM 上了 5.4。跟进实现要开工，得先知道本仓库
里哪些地方钉着 ZCode 版本、哪些地方钉着模型清单，换基线或加模型时各自要动什
么、被哪道门禁钉着。本车道出一张地图，编排方按它拆实现车道。

## 要清点（每项给文件:行）

1. **版本钉点**：所有写死或依赖 ZCode 3.17.1（以及残留的 3.16.3）的位置——
   `src/glm-llm/identity.ts`、`headers.ts` 的常量；`src/glm-prompt/` 的逐字镜像
   文件与 `scripts/check-verbatim.mjs` 的条目集；`reference/` 路径依赖；
   `docs/reference/zcode-verbatim.md`、`docs/DESIGN.md` §4.8 / §5、`docs/FACTS.md`
   里的版本陈述；测试里的契约钉（`tests/contracts.spec.ts` 等）。
2. **模型钉点**：所有写死模型 id 或模型清单的位置——`src/glm-llm/models.ts`、
   `credits.ts`；`src/shared/` 里按模型分支的逻辑（上下文窗口、图片模态、签名、
   计价）；执行行的派发偏好与 Start Plan 路由（`/dispatch-mode` 三档、按模型切
   换、`glmHournessStartPlan`）；探针脚本里的模型选择；标定题与标定运行器的模型
   参数；locale 文案与 README 里的模型名。
3. **每处钉点**：换基线 / 加模型时它是必改、可能要改、还是不用改；被哪道门禁或
   哪个 spec 钉着（给出 spec 名与断言要点）；改了会有什么连带（例如逐字门禁的
   条目数 502、已知偏差 0、棘轮数字）。
4. **测试与夹具**：`tests/fake-rc3.ts`、`tests/` 下与请求形状、头、模型目录相关
   的夹具，哪些会随基线变。
5. **拆单建议**：把「追上新基线 + 加 GLM-5.4」拆成可以并行的实现车道，每条写范
   围、涉及文件、验收标准、验证层、与其他车道的先后依赖。

## 交回

`.agents/tasks/zcode-drift/pin-inventory-2026-12-02.md`：表格为主。没查到的地方写
「未找到」并写明搜过哪些关键词，不猜。
