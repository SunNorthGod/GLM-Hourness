# goal-2 验证收口任务书

先读 `.agents/tasks/zc-1202/common.md`。

## 背景

图节点 `goal-2`「额度一眼可见：圆圈与重置提醒」已放行，两条实现都在 main：
task-6 GLM 按钮双环与对话框大图（合入 `2d2aae41`，车道记录
`.agents/tasks/quota-circle/progress.md`）、task-7 循环板三样提醒（`9bd2243a`）。
goal-2 验收第 5 条是「探针与桌面点验各过一轮」。task-7 的审查（节点 `task-15`）
留下四条不挡路项，其中文档四段归文档车道，其余归本车道。

## 要做

1. **L3 探针场景：循环板三样提醒**（两条重置、撑不到）。task-7 验收括号写的
   「探针钉住」还不存在。用种子状态钉：机器级事件进收件箱、主 Agent 会话收到
   那一句、一期只投一次。先读 `src/loops/` 里机器级运行者与 `glm-login` 的
   `loopDefaults`，再读既有 `loops*` 场景怎么搭台。
2. **L3：圆圈，headless 够得着的部分**。task-6 的检查方式当时定为「spec 进 tests/
   挂 test:3 + 桌面点验」，没进探针。实读 headless 探针里客户端行是否加载；够得
   着就钉（例：额度读取不新增 `/api/monitor` 请求，只有 60 秒缓存那一次——探针
   已有网络记录行 `scripts/probe/probe-net.mjs`）；够不着就在报告里写明「headless
   不可达，由 `tests/ui-quota-ring.spec.ts` 与 2026-11-21 的桌面证据覆盖」，**不造
   覆盖**。
3. **代码两处**（task-15 审查原文在 `docs/graph/nodes/task-15.json` 的 history）：
   - `src/loops/index.ts` 的 `fillQuotaBoard` 在 60 秒缓存边界上同步 `readFileSync`
     整本用量流水（宿主事件循环内）——改走异步整读（照 `src/loops/machine.ts`
     `usageAll` 的形状），失败缺席语义不变；
   - 同文件 `loopsStatusItemsOf` 的 JSDoc 收尾 `*/` 与函数签名挤在同一行。
4. 文档：ORCHESTRATION §18.4 / §18.7 / §18.9 / §11.4 四段由文档车道整段重写，
   本车道不改；上面第 3 条若改变了文档描述的行为，在报告里点名要改哪句。

桌面点验**不在本车道**（编排方另排批次；圆圈已有 2026-11-21 的桌面证据）。

## 工作区

工作树 `.worktrees/zc-goal2-verify`，分支 `zc/goal2-verify`，日志前缀 `g2v`。全量
探针收尾跑一次；地板会因新检查上长，报告写明新地板数。
