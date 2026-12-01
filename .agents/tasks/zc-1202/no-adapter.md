# NO_ADAPTER 只读归因任务书

先读 `.agents/tasks/zc-1202/common.md`。本车道**只读**：不改跟踪文件、不写图、不跑
build / test / 探针、不起任何桌面实例、不连 CDP、不拷任何凭证文件。`~/.dsh` 只读。

## 背景

`.agents/tasks/docs-at-hand/real-fire-2026-12-02.md` §1.3（证据 ME2、ME3）：桌面宿主上
18:05 的 `loops.unsynced-daily` 提醒投递六次，前三次主 Agent 都被唤醒并按提醒只读查
git；**11-30 12:45（本地）起的三次投递成功、回合立即报错**
`no adapter registered for provider "glm-zcode"`（NO_ADAPTER），主 Agent 零动作，metrics
流水与 loops 记账自 11-30T04:54:47Z 停写。上一次正常是 11-25 01:01（本地，turn 66）。

要回答的是：这九天里宿主侧什么变了，glm-zcode 的 adapter 为什么没注册，修哪里。

## 要查（逐项给证据：文件路径、行号或字段、时间戳；查不到就写查不到）

1. **宿主版本与装载状态**：桌面 DSH 现在的版本号（装机目录、`~/.dsh` 里的版本标记、
   日志均可），与 11-25 前比有没有变；启动日志里 11-30 12:45 前后插件装载的报错或警告
   （glm-zcode 与 glm-hourness 两行各自的状态）。
2. **行状态**：`~/.dsh/profiles/desktop/cordis.patch.yml` 里两个 glm 行的条目（禁用、配置
   缺失、版本钉）；与仓库 `packages/glm/cordis.patch.yml`、`packages/hourness/
   cordis.patch.yml` 对照。装机 profile 是人的，**不改**。
3. **注册链路**：在本仓库源码里找 glm-zcode 的 adapter 在哪里注册（`src/glm-llm/` 与
   `packages/glm/` 下，`apply` 期哪一步调宿主的注册接口），列出会让「注册没发生、但插件
   行仍在」的每一个分支（配置缺失降级 no-op、凭据失效、版本门、provider 名不一致、
   宿主接口改名）。逐个用日志或文件证据排除或坐实。
4. **持位会话**：`session-02bc89c4` 绑的 provider / model 是什么；该 model id 现在是否还
   在通道目录里（`src/glm-llm/models.ts`、`zcode-wire.ts` 的官方 id 表）。会话绑了一个
   目录外的 id 也会表现为这条错。
5. **ZCode 升级的牵连**：装机 ZCode 已是 4.1.2（11-30 前后自动更新过）。通道包依赖装机
   ZCode 的文件或端口的话（OAuth 回调、PAT 校验、本地端口），升级会不会让 `apply` 走进
   降级分支；有证据才下结论。

## 交回

报告写 `.agents/tasks/zc-1202/no-adapter-2026-12-02.md`（不入库）：归因结论（实读坐实 /
推断 / 查不到，分开写）、最小修法（改代码还是改人的 profile——改 profile 的那部分只写
步骤，不动手）、验证办法（哪些能在临时 profile 的 headless 沙盒里验、哪些必须桌面批次）。
读到的凭证形字段一律不抄进报告。

工作区：不需要工作树；日志不产生。若必须跑只读脚本，脚本放 `%TEMP%`，不留在仓库。
