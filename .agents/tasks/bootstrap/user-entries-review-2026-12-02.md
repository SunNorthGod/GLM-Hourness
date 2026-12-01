# 接管扫描列出用户入口：方案稿独立评审（2026-12-02）

结论：**CHANGES REQUESTED**。挡 1 条（F1），不挡 5 条（F2–F6）。

评审对象：`.agents/tasks/bootstrap/user-entries-design-2026-12-02.md`（第 1 稿）。
评审基准：main `fe18655e`。方案稿写的 `2d2aae41` 是 `fe18655e` 的祖先，且
`2d2aae41..fe18655e` 不触碰 `src/bootstrap/`、`src/execute/gate-norm.ts`、
`src/graph/walk-spec.ts`、`src/design/stage-notice.ts`、`src/graph/stage.ts`、
`src/graph/proposal.ts`、`tests/bootstrap-row.spec.ts`（`git diff --stat` 为空），
两处的实读结论相同。设计对照：`.agents/tasks/bootstrap/design.md` 0.6、
`impl-plan.md`、`.agents/tasks/user-graph/design.md` 0.4.1（§2.7、§2.8、§5.1、
§5.4、§5.5、§11）、`.agents/tasks/user-graph/graph-ops-2026-12-02.json` id
`bootstrap` 批注。全程只读：没跑 build、test、探针，没发模型请求，没改跟踪文件。

## 挡

### F1 提醒加行会撞破已钉住的步 notice 长度上限，验证清单没有接

严重度：挡。

证据：

- 方案 §2.5 给 `existingText` 的文件清单后加的整行（照抄计量）：236 字符
  （id 用 11 字符形如 `tk-abcdefgh` 时）；§6.3 给提醒第 4 步（
  `src/bootstrap/notice.ts:207`，提议 `norm-merge-gate` 那条）加的半句：156 字符。
- 同一条已有项目提醒 today 在 L2 夹具里最长 2,845 字符
  （`tests/bootstrap-row.spec.ts:501` 注释），同一测试在 `:503` 断言
  `text.length <= 3000`——这个 3,000 是 impl-plan §7 Q4 选项 A 定下的上限
  （impl-plan §7 Q4「处理」与 `:502` 注释），设计 0.6 §5.1 自己写的还是 2,500。
- 两处加行落在同一条提醒上：2,845 + 236 + 156 ≈ 3,237；只算 §2.5 一行也有
  ≈ 3,081。两条都超 3,000，L2 必红。
- 方案 §8.1 的 `notice.ts` 一条只写了「提醒文字仍无 `peak`/`pause`/`hold`
  （既有 L2 断言扩到新行）」，没有提长度断言；方案全文没有出现 3,000 这个数。

建议改法：把两处加行写短——§2.5 的括号里「raw material … not proposals」保留、
「do not propose role/flow/step nodes」一句删掉（它和 `INTERVIEW_YIELD`
（notice.ts:28）与 entries.md 文件头那句重复，§2.4 已写文件头带这句），
§6.3 的半句压到一半以内；改完在 §8.1 的 `notice.ts` 条目里加「已有项目提醒
全文 ≤ 3,000 字符（impl-plan §7 Q4）」一条 L2。不选「抬高 3,000」：那是
Q4 刚钉过的数，第三次动它就要按仓库规则先停下来重查根因。

## 不挡

### F2 `viewOf` 的出处写错文件，节点字段枚举不全，且「与 `出处` 同位」今天没有实体

严重度：不挡（不改设计，改文字；实现派单前必须更正，否则实现者会找错文件）。

证据：

- 方案 §5 写「`viewOf` 的 nodes 映射加解析正文 `入口：` 行（现映射只带
  title/type/parent/acceptance，`present.ts:270`）」。`viewOf` 在
  `src/bootstrap/review.ts:218`，nodes 映射在 `review.ts:270`；
  `present.ts:270` 是 `DetailCommand` 接口的收尾括号。
- 现映射实际带 `id, title, type, parent, acceptance, duplicate`
  （review.ts:270），方案漏了 id 与 duplicate（结论不受影响：本来就没有正文解析）。
- `FullView.nodes` 的类型已声明可选 `source`（`present.ts:466`），
  `listFull` 也渲染它（present.ts:496），但 `viewOf` 从不填——`出处` 那一段
  今天永远不出现；`出处：` 在 `src/` 里没有任何读取方（grep 为空），它只是
  设计 0.6 §5.2 给主 Agent 的正文写法约定。所以「`入口` 与 `出处` 同位」
  实际是「`入口` 成为 nodes 里第一个被填充的正文解析字段」。
- 另两处引用笔误一并改：方案 §1 末段「（§9.2）」应为其自己的 §9.1；
  §1 表第 3 行的 `present.ts:482-527` 只覆盖 `listFull`（482 起），
  `listAsk` 在 379、`commandsDetail` 在 439，宜分行标注。

建议改法：§5 的括号改为「（`review.ts:218` 的 `viewOf`、`:270` 的 nodes 映射；
现映射带 id/title/type/parent/acceptance/duplicate，不解析正文）」，
并把「与 `出处` 同位」改为「沿用 `listFull` 节点行的现有 `— <source>` 位
（present.ts:496；该位今天无人填充）」。

### F3 `usage` 与 `cli` 两类判据重叠，同一条 README 行会产生两条同 id 入口，稿内没有去重规则

严重度：不挡。

证据：方案 §2.2 中 `usage` 的判据含「行首词等于 `bin`/脚本名（见 `cli`）」，
`cli` 的判据是「用法段的行首词等于某个 `bin` 名」——同一行 `libctl import …`
两类都命中；`id` 是文字的 SHA-256 前 12 位（方案 §2.2，同
`src/bootstrap/extract.ts:71`），两类各写一条时 id 相同、kind 不同，
`entries.md` 与清单原料节会出现两次。

建议改法：§2.2 表加一句去重或优先规则（例如：行首词命中 `bin` 名的行归
`cli`，`usage` 跳过；或同一接管内按 id 去重、kind 取先到者），
并在 §8.1 的 `entries.ts` 一条里加对应正反例。

### F4 指路缝在三条路的覆盖不对称：`new` 路永远没人指 `entries.md`，`gaps` 路收尾却指

严重度：不挡。

证据：

- 方案 §4.1 的指路句加在 `resultMessage` 的 `applied` 分支
  （`src/bootstrap/present.ts:549-558`，`applied` 分支实测在 549 起，
  愿望交回句在 556）。`applied` 只发生在清单同意之后，即 `existing` 与
  `gaps`；`new` 路的规范随大循环放行（设计 0.6 §7.5），不走这条消息。
- 于是 `new` 路上 `entries.md` 照写（方案 §2.5「三条路都做」）但没有任何
  提醒或结果消息指向它——§2.5 给的理由（新项目没有存量入口可读）通常成立，
  但「通常」之外的情形（判路第 4 条的 git 仓库、有 README 无代码）稿内没交代。
- `gaps` 路的提醒不加行（方案 Q3，理由成立：`gapsText` 明令
  「Do not read the history and do not propose goals」，notice.ts:183），
  但收尾的 `applied` 指路句对 gaps 同样生效，与 Q3「不把主 Agent 往目标上引」
  的理由有一处表面张力——收尾在清单同意之后，不算违规，值得一句说明。

建议改法：§2.5 或 §4.1 补两句：`new` 路无人指路是有意的（通常为空文件，
判路第 4 条的例外由主 Agent 读项目时自己发现）；`gaps` 收尾指路是有意的
（那时接管已关，提入口不再与「不提目标」冲突）。

### F5 「integration 在 looksCostly 在用」的形态与源码有出入

严重度：不挡（结论成立，实现照词表抄时别写成整词）。

证据：方案 §6.1 与 §10.2 A4 说词表沿用 `looksCostly` 已在用的
`e2e`、`integration` 两词。`src/bootstrap/defaults.ts:243-244`：
`COST_EXACT` 含 `e2e`（整词），`integration` 不是整词，是
`COST_PREFIX` 里的前缀 `integrat`（token 开头命中即算，defaults.ts:251）。

建议改法：§6.1 加半句「`integration` 在 `looksCostly` 里是前缀
`integrat`（defaults.ts:244），本词表按整词/正则抄即可」，避免实现者
误以为那里有一张同形词表。

### F6 设计 0.6 自身文字要随实现同批改，稿内没有明说

严重度：不挡。

证据：方案 §11 的接缝总表把每个改动点对到 0.6 的节（§3.3 读什么表、
§5.1 提醒、§7.3 报告、§7.4 结果消息表），但没有一句写「0.6 的这些节
随实现同批改文字」。仓库规则是文档与行为改动同一批提交；任务书要求
「要改的，方案里得明说是对设计的修订并给理由」。§11 现在读起来更像
「挂钩位置说明」而非修订清单，实现者可能只改代码不改设计稿。

建议改法：§11 表前加一句：实现批次同批修订 design.md 0.6 的
§3.3（读什么表加一行、输出清单加 entries.md）、§5.1（已有项目模板加一行、
新项目第 3 句加半句）、§7.3（listFull 内容清单加原料节与 walk 行计数、
notTaken 候选加一条）、§7.4（结果消息表 applied 加一句），版本号不动、
§20 加修订行；理由：这四处都是对已放行文字的加法，不改六步、问话形状
与权限边界。

## 核对为正确的（抽样全对，列要点）

- §1 表十行的「现行」陈述全部与源码相符：扫描不读文档内容
  （scan.ts:540-550，`docs` 只记路径与 `lstat` 字节数）；命令候选只来自
  根清单、CI、任务文件、钩子工具（scan.ts:498-517，extract.ts 的
  `idOf`＝SHA-256 前 12 位在 extract.ts:71）；`listFull` 现形状
  （present.ts:482-527）；已有项目提醒列 `scan.json`/`history.tsv`/`files.txt`
  且提议顺序 1–6 无入口（notice.ts:193-219）；访谈 2b 的问句与画法来自
  M3 一侧（stage-notice.ts:96-107 的 `flows` 条、`:181` 的
  `USER_INTERVIEW_LINE`、stage.ts:143-148 的 `flows` hint）；
  访谈只走聊天（stage-notice.ts:78 末句逐字相符）；walk 行被解析并跳过
  （gate-norm.ts:27-37、84-88、150-153；`walkCommandsOf` 认
  WALK_KINDS、要求 `{flow}`、同种类第一条生效，walk-spec.ts:11、72-95）；
  试跑只吃 `parseGateNorm(...).commands`（trial-plan.ts:120；
  review.ts:190、236 同）；收尾已带愿望交回句（present.ts:556）；
  接管行出厂启用（HANDOFF §8 的表行，2026-11-12，`7176e503`）。
- §1 的两条否定结论成立：`src/bootstrap/` 不写任何 `AGENTS.md`
  （grep 为空），任务书那个牵连例子不存在；真正的同批文档是
  `docs/ORCHESTRATION.md` §19「接管项目」（:2131）。
- walk 行建议的形式与现行一致：`GATE_LINE_FORMS` 已含
  `` `walk <kind> $ <command>` ``（gate-norm.ts:36），方案按现行形式设计、
  把任务书的缩写读法写明（§10.1 末条），判断正确。
- 安全性质（§6.4）成立：walk 行进 `walks` 不进 `commands`，试跑
  （trial-plan.ts:118-123）、`commandsDetail`（present.ts:439-440 只拼
  `view.commands`）、`checkRound` 的命令与 5,000 码点检查
  （review.ts:321、379-381）都碰不到它；`{flow}` 缺失走
  `walkCommandsOf` 的 skipped（walk-spec.ts:84-86），缺口
  `flow:no-walk` 有现成兜底（src/graph/user-graph.ts:489）。
- 与用户图设计的缝（任务书清单 2）：「人没答的入口默认不成流程」与
  对账批注后半句、§5.1「人说的话里的流程与步骤原样用人的词」一致；
  Q5 接口路由与 §2.8「后台服务或接口，调用方是用户」一行一致；
  §4.2 的「先猜后让人改」引文与 §5.1 原文相符。
- 六件人定事：六条的推荐都站得住，反方各有交代（Q4 与「不编凑数命令」
  的既定取舍一致；Q3 与 notice.ts:183 的明令一致）；没有发现该列而
  漏列的岔路。F3 的去重与 F4 的指路覆盖是实现细节，不到人定那一层。
- 验证设计（任务书清单 4）：L2 的条目具体到能派单（判据正反例、封顶、
  脱敏、截断、fitScan 次序、notTaken 优先级与 `proposalRecordRefusal`
  的 60 码点线——`PROPOSAL_LIMITS.line = 60` 在 src/graph/proposal.ts:28，
  notTaken 的候选次序结构在 present.ts:367-375，末尾追加即最低优先级，
  均核实）；L3 扩既有场景不改 `CHECK_SCENARIO_PREFIXES`，既有探针断言
  全是子串/计数式（run-probe.mjs:5734-5741），加行不破、无放宽；
  现有 L2 对提醒文字的断言是 `match`/`includes`（tests/bootstrap-paths.spec.ts:155-156 等），
  「增量行是加法，子串断言不破」成立——长度断言除外（F1）。
- 范围（任务书清单 5）：没有顺手塞进任务书外的东西；`notTaken` 记法、
  补缺路提醒、多包仓库 `bin`（A1 带兜底）都覆盖了；`fitScan` 溢出次序、
  ORCHESTRATION §19、e2e 词表与 `looksCostly` 不合并（§9.4，playwright
  不在 `COST_EXACT`/`COST_PREFIX`，defaults.ts:243-244，合并确会多拦）——
  三处牵连都核过。`ensureIgnored` 覆盖整个 `.llm/`（setup.ts:96 →
  src/data/llm-ignore.ts:40）、`prepare` 是草稿写入方（runtime.ts:495-500）、
  `MAX_DOCS` 500（scan.ts:47）、`PATHS_SHOWN` 6（notice.ts:80）、
  `clean`＝`redactSecrets`（scan.ts:177）、`read()` 的 HEAD/工作区来源规则
  （scan.ts:454-476）各条与 §2.1、§2.3、§2.4 的引用一致。
- 前提核对（§10.1）：`2d2aae41` 一带源码实读支持全部六条；「步骤→入口」
  的批注取代关系与 graph-ops-2026-12-02.json id `bootstrap` 与
  user-graph §11 `bootstrap` 行的原文相符。

## 给编排方的一句话

F1 修掉（两处加行写短 + §8.1 补长度断言）、F2 的引用更正之后，本稿可以
进评审通过态；F3–F6 随下一稿顺手带上即可，都不挡派单方向。

## Round 2（2026-12-02，对 0.2 修订稿，只看改动部分）

结论：**APPROVED WITH NOTES**。F1–F6 全部落实；无新的挡条，两条备注不挡。

核对基准仍是 main `fe18655e`（本轮 `git status`/`git log` 确认 `src/`、`tests/`、
`scripts/` 无未提交改动、HEAD 未动；修订稿是纯设计文件改动）。

### F1（挡）→ 已解决

- §2.5 的加行现为 `- <dir>/entries.md (user entries; raw material, not proposals)`，
  `<dir>` 按 L2 夹具的 11 位 id（`tk-abcdefgh`，`ATTACH_PATTERN` 的
  `tk-[0-9a-z]{8}`，src/bootstrap/service.ts）展开后实测 **83** 字符；
  §6.3 的半句 `entries.md may name a walk line; add it or say why not` 实测 **54** 字符。
  合计 137，作者账面 136（§2.5）——差 1，来自四舍五入，成立。
- 2,845（tests/bootstrap-row.spec.ts:501 注释的夹具现值）+ 137 = **2,982 ≤ 3,000**，
  余量 18 字符；该断言对三条路都跑，`new` 路加半句后约 1,780（impl-plan §7 Q4：
  新项目最长 1,724）、`gaps` 不加行，都不构成新约束。
- §8.1 的 `notice.ts` 条目已补「**已有项目提醒全文 ≤ 3,000 字符**——
  `tests/bootstrap-row.spec.ts:503` 的既有断言必须接住 §2.5 与 §6.3 的两处新文字」，
  并两处（§2.5、§8.1）写明「3,000 是 impl-plan §7 Q4 选项 A 钉过的上限，本稿不提议
  抬高它」。全文没有抬高上限的字句。已核对。

### F2（不挡）→ 已解决

§5 改为「`review.ts:218` 的 `viewOf` 给 nodes 映射（`:270`）加解析……现映射带
id/title/type/parent/acceptance/duplicate 六样，不解析任何正文」——与
src/bootstrap/review.ts:218、:270 逐字相符；「落在它现成的 `— <source>` 位
（present.ts:496）：`source` 字段今天已声明、渲染，但没人填充」与
src/bootstrap/present.ts:466（声明）、:496（渲染）、review.ts:270（无人填充）相符；
「`出处：` 在 `src/` 里没有读取方」与第 1 轮 grep 为空的结论一致。
§1 表第 3 行的行号（`listAsk` 379、`commandsDetail` 439、`listFull` 482-527）
与 §1 末段的「见本稿 §9.1」均已改正。已核对。

### F3（不挡）→ 已解决

§2.2 的 `usage` 判据加「行首词命中 `bin` 名的行不归本类（归 `cli`）」，
与 `cli` 的判据互斥；兜底去重「同一接管内按 id 去，kind 取先到者」成文；
§8.1 加了「同一行行首词命中 bin 名时只出 `cli` 一条、`usage` 不出」与
「按 id 的兜底去重各一正一反」两组用例。已核对。

### F4（不挡）→ 已解决

§2.5 与 §4.1 补的两条说明与源码及流程相符：`applied` 只经 `acceptProposal`
的 `list-<n>` 交回产生（present.ts:549 起的分支），即 `existing` 与 `gaps`；
`new` 路的规范随大循环放行（设计 0.6 §7.5），不走这条消息——「有意的空缺」成立。
`gapsText` 的明令「Do not read the history and do not propose goals」
（notice.ts:183）确实只写在 `propose`/`review` 阶段的提醒里；收尾时流水已追到
`apply-start`、写完即 `takeover-closed`（设计 0.6 §7.4 第 6 步），「收尾指路
不与 Q3 相抵」的理由成立。已核对。

### F5（不挡）→ 已解决

§6.1、§9.4、§10.2 A4 三处都改成「那里 `e2e` 是整词、`integration` 是前缀
`integrat`（defaults.ts:244，token 开头命中即算）；本词表按整词抄，不复用不合并」，
与 src/bootstrap/defaults.ts:243-244、250-252 一致；A4 还写明整词比前缀更窄。已核对。

### F6（不挡）→ 已解决

§11 开头明示「这是对已放行设计的修订清单，不是挂钩位置说明（仓库规则：文档与行为
改动同一批提交）」，四处落点核对无误：§3.3（「读什么」表 + 输出清单 +
1 MiB 限额段，design.md 0.6 :404-438）、§5.1（已有项目模板文件清单 :538-539、
新项目模板第 3 句 :564）、§7.3（`listFull` 内容清单 :886、`notTaken` 候选 :882）、
§7.4（结果消息表 `applied` 行 :973）；版本号不动、§20 加修订行，与 0.6 的
既往修订惯例一致。「四处都是加法，不改六步写入、问话形状与权限边界」属实：
六步仍是六步（第 4 步只加半句、不增删不排序），`listAsk` 模板未动，
`norm-merge-gate` 验收仍只有人的权限能改，`entries.md` 是只读数据文件。已核对。

### 备注（不挡，两处）

1. 数字漂移：§2.5 记 81/55（合计 136）、§11 记 84/56，实测 83/54（合计 137）。
   三种算法下都 ≤ 3,000，L2 断言会钉真值；建议下一稿统一为「实测 83 + 54」或
   就写「约 140」。
2. `usage` 判据里的「行首词等于某个脚本名」在 v2 拆分后没有了定义来源
   （v1 是「`bin`/脚本名（见 `cli`）」，`bin` 名已划归 `cli`）。「脚本名」指
   根清单 `scripts` 的名字还是别的，§2.2 加半句即可消除；L2 的正反例也能兜住。

### 本轮没做的事

只复核六个发现对应的改动；第 1 轮已核为正确的 §1 其余各行、§6.4 的安全性质、
六件人定事的推荐，修订稿未触碰（卷首声明与逐行比对一致），没有重审。
