# docs-drift 车道进度：a8fb8d5c..main 的文档对账

分支 `zc/docs-drift`（工作树 `.worktrees/zc-docs-drift`），基点 main `2d2aae41`。
范围：`git log a8fb8d5c..main` 的每一笔行为改动，逐笔读 diff、对照
`docs/*.md` 与两个包的 `README`，以代码与测试实读为准（提交说明只作索引）。

## 对账表

判定：一致 / 过期（整条重写）/ 缺（补进应有的小节）。

| 提交 | 行为（实读 diff/代码） | 文档位置 | 判定与处置 |
| --- | --- | --- | --- |
| `6a950473` P0 修复 | `abandoned` 接管不写 `state.closed`（只有 `approved` 留 closed 记录，graphCheck 不再对废弃接管提醒） | `HANDOFF.md` §11 | 一致（§11 已记） |
| 同上 | 图目录在 `.llm/` 内跳过「图未进 git」提醒；main-agent no-write 与 scratch 判定按检出的公共根（`checkoutRootOf`）；`.llm/scratch/` 自清理删除放行（`isPureScratchDelete`） | `ORCHESTRATION.md` §6.4 规矩表、`HANDOFF.md` §11 | 一致（两处都已记） |
| 同上 | `personaName` 干净区隔离：`readPersona` 传出名字，`proposalRecordRefusal` 拒含人设名的 `title/proposal/reason/notTaken`；PERSONA_SCOPE 改写点名干净区 | `ORCHESTRATION.md` §3.1 人设条、`DESIGN.md` §2.3 design 行 | DESIGN 已有「传出 personaName」句；§3.1 缺图字段拒绝 → **缺，补 §3.1** |
| 同上 | G15 计时修复：`waitTimer` 只清自己的取消柄；`quotaWaitOf` 过期的 `limited.until` 让位于窗口重置点 | `ORCHESTRATION.md` §17.13 G15 条 | 设计条款在；补「过期恢复时刻让位」半句 → **过期，补** |
| 同上 | 补丁默认禁用宿主 `agent-team`/`tool-agent-team` | `DESIGN.md` §2.3 execute 行 | 一致 |
| `5e8411f0` 双路由 | 平齐双路由、2 模型目录、StartPlan 故障转移 | `DESIGN.md` §2.3 glm-llm 行、§4.5、§4.7；`packages/glm/README.md` | 一致 |
| `b447acd8` UI 细化 | 对比度、焦点、图标 | `HANDOFF.md` §11 | 一致 |
| `e1cf6a71` 面板与派发偏好 | 子智能体监看面板（`graphLive` v5、`hournessExecuteBoard`、`live-board.json`）、StartPlan 优先、`/dispatch-mode` 三档 | `ORCHESTRATION.md` §2.10 表、§17.9；`DESIGN.md` §2.3 ui/execute 行 | 基本一致；`DESIGN.md` §2.4a 投影清单缺 `hournessExecuteBoard` → **缺，补** |
| `1bc8da20` docs 同步 | （该提交本身是同步） | — | 一致 |
| `f7564484` glm/guard 修复 | Start Plan 余额 `X-Device-Mid`、响应字段多形状、HTTP 200 JSON `code:1005/1113/1308/1309/1310` 空吞改按模型冷却切换、SSE error 帧上抛；Start Plan 子代理 `sessionType: main`（消除 405/3012）；guard `request_exception` Step 5a 按 `form !== 'notice'` 判人的消息 | `HANDOFF.md` §11；`DESIGN.md` §4.5 | §11 已记；§4.5 状态行「待真网回归实测」已过期，200-JSON 与按模型冷却缺 → **过期+缺，改 §4.5** |
| `d8443b76` execute 修复 | `covers()` 认 `acceptance:<i> <证据文字>`（防数字前缀误伤）；任务/模块/目标审查简报把验收（与方向）清单逐条编号列出，`checked` 要求句改「每条一条 `acceptance:<i> <证据>`」；`redispatch` 保留 `provider` 与 `reasoningEffort`；结算与标定完成后冲刷 `live-board.json` | `ORCHESTRATION.md` §17.7、§17.11、§17.9 | 均缺 → **缺，补三处** |
| `15295fcf` live-board 回填 | 重启时从磁盘回填已结算派发与作业，遗留 `running` 标 `lost`/`aborted`，坏文件降级 | `ORCHESTRATION.md` §17.9 | 缺 → **缺，补**（§11 已有一句） |
| `95fb6b2c` docs 同步 | （同上） | — | 一致 |
| `5f04b3d7` task-5 | 速率与撑不到判定进共享层 `src/shared/quota.ts`（`quotaRateOf`/`quotaEnduranceOf`/`QuotaEnduranceRule`；阈值与窗长归调用方） | `DESIGN.md` §4.7；`ORCHESTRATION.md` §11.3 | 两处都缺 → **缺，补**（decision-2 落点） |
| `a5ae479c` rc.5 重基线 | 桌面运行时 0.2.2-rc.5，探针 633/635（两条红归因并发写流水）；`desktopNextOnboarding` 键在 rc.5 消失 | `HANDOFF.md` §11（已记）；`HANDOFF.md` §1 运行时行仍写 rc.3 现行；`DEVELOPMENT.md` §4 与 `FACTS.md` §3 仍写「与桌面版运行时一致（rc.1）」 | **过期：改 HANDOFF §1、DEVELOPMENT §4、FACTS §3 补行** |
| `9bd2243a` task-7 | 通道事件 3 → 5（增 `channel.quota-reset`、`channel.quota-exhausts`）；机器级判四件；`channelEntries` 额度可读时 4 → 7 条目（机器级 5 条）；循环板视图带额度判定段（60 秒复用，自不发起请求）；`/hourness` 额度一节带判定行（撑不到/用得太少/待数据） | `ORCHESTRATION.md` §18 序、§18.4、§18.5、§18.7、§18.9；§11.3 | **过期：§18 五处整条重写；§11.3 补判定行** |
| `97358024` | `src/shared/pricing.ts` 的 `ServiceLookup` 改从 `cordis-min` 导入（客户端编译无 Node 类型，纯编译层） | — | 一致（无行为条款欠） |
| `7bd065aa` task-6 | GLM 药丸双环（5 小时/每周）与对话框额度大图：解析 `/glm-status` 额度文本、用量流水尾读 facts、跑共享判定上色 | `ORCHESTRATION.md` §13 呈现表 pill 行；`DESIGN.md` §2.3 glm-ui 行 | 两处都缺 → **缺，补** |
| `82886367` task-9 | AGENTS.md 代码节加根因条款 | `AGENTS.md` | 一致（就是文档本身） |
| `d9dd798c`/`3451a79a`/图提交/两笔合并 | 报告、测试删除、图渲染、合并带入（task-6/task-9 已上表） | — | 一致 |

顺带发现（非本批欠账，未动，仅记录）：

- `HANDOFF.md` §3 loops 行「行自己带三个事件和四项条目」：第五项默认条目
  `loops.unsynced-daily` 在 `8fe0546e`（范围之前）加入，§18.5 已写五项。早于
  `a8fb8d5c`，不在本车道范围。
- `ORCHESTRATION.md` §18.5「五项默认条目（LOOP_DEFAULTS…）」把 peak 两条并进
  `LOOP_DEFAULTS` 名下，代码里 `LOOP_DEFAULTS` 是三条、peak 两条跟计价服务
  （§18.5 自己的后半与 §18.12 也这么说）。同上，早于范围。
- `HANDOFF.md` §8 指标行「见 §10 第 13 条」是死引用：§10 没有 13 条，退役条款在
  `ORCHESTRATION.md` §10.6 末条。已在本次改为指向 §10.6。

## 已做的文档改动

- `ORCHESTRATION.md`：§3.1 人设条补图字段拒绝；§11.3 额度一节补判定行与共享层
  判定；§11.4 「M7 尚未实现」句重写；§13 表 pill 行补双环与对话框；§17.7 审查
  简报补编号验收清单；§17.9 StartPlan 条补回填与冲刷；§17.11 补 covers 证据文
  字、redispatch 保留 provider/effort；§18 序补 task-7 账；§18.4 两处（服务成员
  「还没有」、通道条目 4→7）；§18.5 两处（通道事件 3→5、peak-end 过期句）；
  §18.7 视图补额度段；§18.9 机器级整段重写（两件→四件、逐拍加重置与速度两步、
  尾注「没有做的」更正）。
- `DESIGN.md`：§2.3 design 行 attach 三板句、loops 行「尚未实现」句（同意条目
  的工具与 `loops:` 分派已合入）、glm-ui 行药丸双环句；§2.4a 投影清单补
  `hournessExecuteBoard`；§4.5 双路由状态行与 200-JSON/按模型冷却；
  §4.7 补共享层判定条款。
- `HANDOFF.md`：§1 运行时行改 rc.5；§2 spec 数与标定题数（3→6）；§3 design 行
  attach 句；§8 M7 行补 m7-10（在做，分支 `hz/m7-10`）；§8 指标行死引用改指
  `ORCHESTRATION.md` §10.6。
- `DEVELOPMENT.md` §4：devDependencies 钉版与装机版本的偏差写明（rc.1 钉、装机
  rc.5、导出未更新）。
- `FACTS.md` §3：补一行 rc.5 装机事实（来源 task-1 车道记录），rc.1 导出行不动。
- `packages/hourness/README.md`：行表补 `operate` 行（ships disabled）；execute
  行描述补 StartPlan 优先与派发偏好、实时子智能体板；行数措辞改「16 host rows
  and a client face」（英文与中文两段）。

## 未做

- 不改 `AGENTS.md`（task-9 的落点本身，已一致）、不改 `ROADMAP.md`（其 rc.3 字
  样全是带日期的历史记录）、不动 `docs/graph/`（红线）。
- 全量探针未跑（任务书：文档改动不必）；门禁只跑 build 与 preflight。
