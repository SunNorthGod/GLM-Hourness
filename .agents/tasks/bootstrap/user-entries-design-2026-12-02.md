# 接管扫描列出用户入口：方案稿（2026-12-02）

版本：0.2（2026-12-02）。第 1 稿经独立评审（`user-entries-review-2026-12-02.md`）判
CHANGES_REQUESTED（挡 1 条 F1，不挡 5 条 F2–F6），本版逐条修订；评审抽核为正确的部分
（§1 现状表、六件人定事的推荐）未动。0.2 的改动（括号里是答的发现）：

- 已有项目提醒的加行与 walk 半句各写短一截，预算写明：夹具现值 2,845 字符
  （`tests/bootstrap-row.spec.ts:501` 注释）加两处新文字约 136 字符，仍 ≤ 3,000（`:503`
  的断言）；3,000 是 impl-plan §7 Q4 选项 A 钉过的上限，不抬高；§8.1 的 L2 清单补上这条
  长度断言（F1）。删掉的「不要提议角色/流程/步骤节点」一句与 `INTERVIEW_YIELD`
  （notice.ts:28）及 `entries.md` 文件头重复；walk 半句里「按项目运行器改参数」一句
  §6.2 已写在 `entries.md` 的建议段里，不重复。
- 出处更正：`viewOf` 在 `review.ts:218`（nodes 映射 `:270`，现带
  id/title/type/parent/acceptance/duplicate，不解析正文）；`入口` 段落落在 `listFull`
  节点行现成的 `— <source>` 位（`present.ts:496`，该位今天声明了没人填）；§1 两处引用笔误
  （本稿自己的 §9.1；表第 3 行的分节行号）（F2）。
- `usage` 与 `cli` 判据改为互斥，另有按 id 的兜底去重；§8.1 加对应正反例（F3）。
- 指路缝的三条路覆盖不对称写明：`new` 路无人指路是有意的，`gaps` 路收尾指路是有意的
  （F4）。
- e2e 词表与 `looksCostly` 的关系改准：那里的 `integration` 是前缀 `integrat`
  （`defaults.ts:244`），本词表按整词抄（F5）。
- §11 前加明示：实现批次同批修订 design.md 0.6 的 §3.3、§5.1、§7.3、§7.4 四处文字
  （版本号不动、§20 加修订行），列出每处改什么（F6）。

对应请求：用户图设计 0.4.1 §11 `bootstrap` 行（原文见 §10.1），
2026-12-02 对账批注（`.agents/tasks/user-graph/graph-ops-2026-12-02.json` id `bootstrap`）判「未落地，
随 bootstrap 的对齐轮或下一稿办」。本稿就是那「下一稿」的材料；实现任务由编排方在评审通过后另立。
依据：`.agents/tasks/bootstrap/design.md` 0.6（现行版）、`.agents/tasks/user-graph/design.md` 0.4.1、
main 源码实读（`src/bootstrap/`、`src/execute/gate-norm.ts`、`src/graph/walk-spec.ts`、`src/graph/stage.ts`、
`src/design/stage-notice.ts`、`src/bootstrap/trial-plan.ts`，main `2d2aae41` 一带；评审基准
`fe18655e` 与它之间的差异不触碰本稿引用的任何文件）。引用层级标注：
〔实读〕读过源码；〔设计〕只依据设计文本。

范围：只有设计。不改产品代码、已跟踪文件、`docs/graph/`、`~/.dsh`。本稿不改 M3、M7、规则板、循环板的
任何文件（它们已放行，`d-freeze-until-dogfood`）；需要它们配合的地方都写成批注请求（§10.3）。

## 0. 摘要

接管扫描新增一步「顺带列出用户入口」：纯函数从已有扫描材料里抽出四类入口——README 用法段里的命令行、
命令行子命令、文件式路由的路径、示例脚本——写进 `scan.json` 的 `entries` 与草稿文件
`.llm/bootstrap/<id>/entries.md`。入口只是画用户图的原料：接管的提醒带一句指路，清单全文
（`review-<n>.md`）列一节给人看，接管照旧不写任何用户节点（角色、流程、步骤）。导入的待做活正文可带
`入口：<id>` 标签对上入口，清单全文随之显示；对不上就不写。扫描认出端到端测试入口时，草稿给出一条
`walk 命令 $ … {flow}` 行的建议，主 Agent 照抄或改写进它自己提的 `norm-merge-gate`，随清单（已有项目）
或大循环放行（新项目）由人按原文批准；walk 行不进 `commandsDetail`、试跑不跑它（实读钉住）。入口递进
访谈 2b 只有一条缝：接管收尾的结果消息指一次 `entries.md`，之后愿望目标的访谈走到 2b 时主 Agent
照「先猜后让人改」的既有问法从这份文件里取料；人没提的入口不成流程。不新增面板、不新增工具、
不新增节点类型、不新增 attach 种类、不问人新的问题。

## 1. 现状对账

| 事实 | 层级 | 出处 |
| --- | --- | --- |
| 扫描不读文档内容：`docs` 只记路径与字节数（`lstat`），README 正文 harness 不读 | 实读 | `src/bootstrap/scan.ts:540-550` |
| 命令候选只来自清单、CI、任务文件、钩子工具；没有用户入口一类 | 实读 | `scan.ts:498-517`、`extract.ts` |
| 接管报告＝清单问话（`listAsk`，`present.ts:379`）+ 命令原文（`commandsDetail`，`:439`）+ 全文 `review-<n>.md`（`listFull`，`:482-527`），写 `.llm/bootstrap/<id>/` | 实读 | bootstrap 设计 0.6 §2.5 存放表 |
| 已有项目提醒列 `scan.json`、`history.tsv`、`files.txt` 三个数据文件；提议顺序 1–6 里没有入口 | 实读 | `src/bootstrap/notice.ts:193-219`（`existingText`） |
| 访谈 2b 的问句与画法来自 M3 一侧：`INTERVIEW_STEPS` 的 `flows` 条、`USER_INTERVIEW_LINE`、需求卡 `flows` 项的 hint | 实读 | `src/design/stage-notice.ts:96-107、181`；`src/graph/stage.ts:143-148` |
| 访谈问句只走聊天，不走 `propose_to_human`（`INTERVIEW_METHOD` 明文） | 实读 | `stage-notice.ts:78` |
| `norm-merge-gate` 的 walk 行 `walk <kind> $ <command>` 被解析并跳过：不算命令也不算说明文字；`walkCommandsOf` 只认 `WALK_KINDS` 四种且命令须含 `{flow}`，同种类第一条生效 | 实读 | `src/execute/gate-norm.ts:27-37、84-88、150-153`；`src/graph/walk-spec.ts:11-14、72-95` |
| 试跑只跑 `parseGateNorm(gate).commands`；walk 行永远不会被试跑 | 实读 | `src/bootstrap/trial-plan.ts:120` |
| 接管收尾的结果消息已带「愿望交回」缝：`The human's wish … propose its goal as in interview step 1` | 实读 | `present.ts:556-557`（`resultMessage` 的 `applied`） |
| 接管行已出厂启用（2026-11-12，HANDOFF §8/§10） | 实读 | `docs/HANDOFF.md` §8 接管行 |

结论：对账批注说的四处缺口（扫描列入口、待做活对入口、walk 行建议、入口进报告）在实现里都不存在，
批注前提成立。任务书举的牵连例子「接管报告写进 `AGENTS.md` 的节次」不成立：接管不写任何
`AGENTS.md`（设计 0.6 与 `src/bootstrap/` 实读均无）；真正的同批文档缝是 `docs/ORCHESTRATION.md`
的「接管项目」节（见本稿 §9.1）。

## 2. 扫描：来源、判据、封顶

### 2.1 新增纯模块 `src/bootstrap/entries.ts`

输入是扫描已读到的材料，不新增执行面：README 正文走 `scan.ts` 现成的 `read()`（有提交时
`git show HEAD:<路径>`，与命令候选同一来源规则，bootstrap 设计 0.6 §3.3「命令的来源只认 HEAD」；
没有提交时读工作区）；路由与示例只看 `git ls-files` 的路径表；子命令看 `package.json` 的
`bin` 字段与 README 用法段行。沿用既有约束：不 `require` 项目文件、不起 `git` 以外的进程、
单文件 1 MiB、合计 20 MiB、整个扫描 15 秒（`SCAN_DEADLINE_MS`），超限的项进 `truncated`。
写出的每条文字过 `clean`（`redactSecrets`，同候选与提交主题）。

### 2.2 四类来源与判据

每条入口 `{id, kind, text, source: {file, line?}}`；`id` 取文字的 SHA-256 前 12 位（同候选）；
`text` 是一行，超过 120 个码点截断加 `…`。

| kind | 来源 | 判「这是用户入口」 | 反例（不算） |
| --- | --- | --- | --- |
| `usage` | 根下 `README*`（扫描已列）；读正文，切出标题命中 `^(用法\|使用\|使用说明\|命令行\|快速开始\|usage\|getting started\|quick start\|cli\|commands)$`（不分大小写）的小节，取其中围栏代码块的行 | 行首是 `$` 或 `>`，或行首词等于某个脚本名；行首词命中 `bin` 名的行不归本类（归 `cli`，见下） | 安装段（`npm install …`，标题不命中）；CI 配置里的命令（来源已属候选）；正文散文；测试命令行 |
| `cli` | `package.json` 的 `bin`（字符串或表，逐个取）；没有 `bin` 时本类为空 | 用法段的行首词等于某个 `bin` 名，第二个词记为子命令；带参数的行整行保留 | 只有旗标的行（`--help`）；`vendor/`、`node_modules/` 下的同名文件（不在扫描池里，天然排除）；库项目没有 `bin` 就没有本类 |
| `route` | 文件式路由的路径约定，只认五家：`app/**/page.*`（Next App Router）、`pages/**`（Next Pages、Nuxt、Astro、Gatsby 的常见布局）、`src/routes/**`（SvelteKit）、`src/pages/**`、`app/api/**/route.*`（Next 接口路由） | 路径机械换算成路由文字（`index` → `/`，`[id]` → `/:id`，段名原样）；接口路由的 `text` 前缀 `[api] ` | 配置式路由（React Router、Vue Router 的代码文件，正则抓字符串噪音大，留给主 Agent 读）；`app/api` 以外的非页面文件；组件目录里的片段 |
| `example` | 顶层 `examples/`、`example/`、`samples/` 下直接层级的文件；以及候选里名字命中 `demo\|example\|playground` 的脚本 | 文件写成 `示例 <相对路径>`；脚本沿用候选的 `text` 与 `source` | `__fixtures__`、测试夹具；`test/` 下的示例性文件；`vendor/` 下的示例 |

判据的共同底线来自用户图设计 0.4.1 §2.8：用户是从产品外面碰它的一方，入口是在产品边界上
能被碰到的东西；内部模块、数据结构、函数不是入口。`usage` 与 `cli` 的判据按上面互斥：
同一条 README 行的行首词命中 `bin` 名时归 `cli`、`usage` 跳过，不会两处各出一条。兜底规则：
同一接管内按 `id`（文字的 SHA-256 前 12 位，同 `extract.ts:71`）去重，kind 取先到者——
防的是后续扩来源时同文字从两处进来。接口路由按 §2.8「后台服务或接口」一行算
边界（调用方是用户），加 `[api] ` 前缀只是标记，2b 访谈时由人定它算不算流程。

配置式路由不抓的理由：五家之外每家一套正则，抓错一次就是一条假入口混进访谈；主 Agent 读项目时
本来就在读这些代码（接管提醒的读项目段），漏掉的由它补，补在对话里、成本一条回复。

### 2.3 封顶与摘要

一次接管总计 80 条，单类上限 `usage` 30、`cli` 30、`route` 40、`example` 10；超出按跟踪表的
文件顺序取前 N，其余只计数。摘要写法与现有限额一致（`MAX_DOCS` 500、`PATHS_SHOWN` 6 同一路数）：
`scan.json.entries` 带每类的 `{found, listed}` 计数，超限加 `truncated` 一条 `entries:<kind>`。
`fitScan` 的 1 MiB 溢出路径在砍 `docs.files` 之后、对半砍候选之前先整体去掉 `entries`，同样记
`truncated`（现路径见 `scan.ts:574-586`，改动一处）。

理由：入口是访谈的背景料，不是清单；80 条装得下一页，超出部分主 Agent 需要时会自己去读文件
（`entries.md` 的头部写明总数与每类计数，指向来源文件）。

### 2.4 输出与存放

- `scan.json` 加可选字段 `entries`（`ScanResult.version` 保持 1：只加不改，无消费方分支）。
- 草稿文件 `.llm/bootstrap/<id>/entries.md`，与 `defaults.md`、`questions.md`、`floor.md` 同目录同性质：
  给主 Agent 读的数据，不进任何提示词（bootstrap 设计 0.6 §3.3 末段）。头部是四类计数与「这些是
  原料，不是提议；画哪些由人在访谈里定」一句，正文按类分节，每条一行 `id · text · 出处 file:line`。
  什么都不 found 时也写这个文件（正文一行「（无）」）：提醒与结果消息指它的路径，文件恒在，
  不用判存在。
- 写入方与目录：`prepare` 在扫描之后写，进 `.llm/`（不进 git，`ensureIgnored` 已覆盖整个目录），
  符合 §2.5 存放表「扫描文件……在项目的 `.llm/bootstrap/<接管 id>/`」一行，不改存放规则。

### 2.5 各条路都扫，提醒只有已有项目带

扫描与 `entries.md` 三条路都做（`new`、`existing`、`gaps` 同一段代码，`new` 通常抓不到东西）。
已有项目提醒（`existingText`）在文件清单后加一行：

```text
- <dir>/entries.md (user entries; raw material, not proposals)
```

长度的账（F1）：这一行约 81 字符（`<dir>` 展开 `.llm/bootstrap/<11 位 id>` 计），加上 §6.3
给第 4 步的半句约 55 字符，落在同一条已有项目提醒上；L2 夹具里这条提醒现值最长 2,845 字符
（`tests/bootstrap-row.spec.ts:501` 注释），合计约 2,981，仍在 `:503` 断言的 ≤ 3,000 之内。
3,000 是 impl-plan §7 Q4 选项 A 定下的上限，
本稿不提议抬高；被删掉的「do not propose role/flow/step nodes」一句与提醒里已有的
`INTERVIEW_YIELD`（`notice.ts:28`）和 `entries.md` 文件头那句重复（§2.4）。

新项目与补缺的提醒不加行（补缺提醒本来就不许提目标，§5.8）。三条路的指路覆盖是有意不对称的：
`new` 路的提醒与收尾都不指 `entries.md`——它通常是空文件，判路第 4 条的例外情形（git 仓库、
有 README 还没有代码）主 Agent 读项目时自己就能发现，不为它加缝；`gaps` 路提醒不加行
（`gapsText` 明令不提目标，`notice.ts:183`），但收尾指路对它生效（§4.1），那是有意的。

## 3. 入口在接管报告里的样子

「接管报告」沿用现形状，不新造面板、不加问话：

1. 清单问话（`listAsk`）不动。入口是「从扫描读得出的」，按 §5.4 末条的原则不问人。
2. `commandsDetail` 不动：入口不是「同意之后会跑的命令」，walk 行建议也不进这里（§6.4）。
3. `review-<n>.md`（`listFull`）加一节，排在「Commands」之后：

   ```markdown
   ## User entries (raw material, not proposals)

   usage 4, cli 9, route 12, example 2 (caps: 30/30/40/10)
   - <id> [usage] `$ libctl import books.csv` — README.md:57
   - <id> [cli] `libctl export --format csv` — README.md:61
   - <id> [route] `/books/:id` — app/books/[id]/page.tsx
   - <id> [route] [api] `/api/books` — app/api/books/route.ts
   …（至多 20 行，其余只计数）
   ```

4. `notTaken` 加一条最低优先级的候选：`读到的用户入口没有画进图，画哪些等访谈`（`notTakenOf`
   的候选表末尾追加；记录字段一行 60 码点内，过 `proposalRecordRefusal`）。它是有意的不做，
   与「没自动开工」同类。

「清单里标出」的含义到此为止：人看全文时能看到读到了哪些入口、哪些待做活自称对上了入口；
清单问话与命令原文保持原样，同意的对象不变。

## 4. 入口怎样递进访谈 2b

### 4.1 唯一的递进缝：收尾结果消息指一次路

`resultMessage` 的 `applied` 分支在愿望交回那句之后加一句：

```text
User entries read during the takeover are in .llm/bootstrap/<id>/entries.md; when an interview
reaches step 2b (who uses it), offer your guess from that file.
```

这条缝够用的原因：接管收尾之后主 Agent 会遇到两次访谈——交还的愿望目标（结果消息明说
`propose its goal as in interview step 1`，该目标走 `wish`→`interview` 阶段）与此后人许的新目标。
两次的 2b 都由 M3 的阶段提醒问（`INTERVIEW_STEPS` 的 `flows` 条），提醒不带文件指针，也不该带：
M3 已放行，2b 的问法与 hint 归 M3 一处（本稿不改 `src/design/`、`src/graph/stage.ts` 的任何字）。
主 Agent 拿着结果消息里指过的路径，读到文件就是背景料。

覆盖面的两处说明（F4）：`applied` 只发生在清单同意之后，即 `existing` 与 `gaps` 两条路；
`new` 路的规范随大循环放行批准（设计 0.6 §7.5），不走这条消息，也就没有指路句——这是
有意的空缺，理由见 §2.5（`new` 路的文件通常为空，例外由主 Agent 读项目时自己发现）。
`gaps` 路收尾同样指路，与 Q3「补缺提醒不提目标」不相抵：那条明令管的是 `propose` 阶段的
提醒（`notice.ts:183`），收尾时清单已同意、接管已关（或正在写完），此刻提入口不再把
主 Agent 往目标上引。

### 4.2 问话形状不变：作为背景附上，不让人勾选

勾选（`propose_to_human` 带选项）在访谈里走不通：访谈问句只走聊天（`INTERVIEW_METHOD` 明文
「These interview questions are asked in chat, not through propose_to_human」），且 2b 的既定形状
是「先猜后让人改」——用户图设计 0.4.1 §5.1：「主 Agent 先从人前面说过的话里猜，写成
『我猜用它的有……，对吗？』让人改；什么线索也没有时才问一个开放的问题」。入口把「人前面
说过的话」之外的第一条线索补上了：主 Agent 的猜测从 `entries.md` 取材（「我猜用它的有
命令行的馆员（`libctl import`、`libctl export`），和管理员（后台 `/admin`），对吗？」），
人改哪个词、删哪条，画的就是哪条。加问法、加形状都是对 M3 的请求，本稿不开。

### 4.3 人没答的入口默认不成流程

不成。用户图的原料是人的话：§5.1「人说的话里的流程与步骤原样用人的词」；接管批注的后半句
「接管本身不写用户节点（画哪些由人在访谈里定）——这一半按设计成立」。入口只在两个地方
存在：`entries.md` 与 `review-<n>.md` 的原料节。人访谈时没提的入口不画，也不留标记；
之后人随时可以说「把 `libctl export` 也画上」，那是访谈里的一句新话，走同一条路。

## 5. 导入的待做活怎样对上入口

- 谁对：主 Agent 在读项目、提里程碑与任务时对（它同时读得到 `entries.md` 与路线图/TODO/issue
  标题）。harness 不做语义匹配，也不做模糊匹配：两边的机械键（入口的 `source` 对节点的
  `出处：` 行）只在同一文件同一行附近才相等，拿它当唯一判据会把「同文件不同行」全漏掉。
- 怎么标：对上的节点正文加一行 `入口：<id>`（或 `入口：<文字，至多 40 码点>`），与 `出处：`
  同一写法 family。一个节点至多标三条；多条时入口更像目标级的事，主 Agent 该拆节点。
- 报告里怎么显示：`review.ts:218` 的 `viewOf` 给 nodes 映射（`:270`）加解析正文 `入口：`
  行——现映射带 id/title/type/parent/acceptance/duplicate 六样，不解析任何正文；
  `listFull` 的节点行随之多 ` — 入口 <…>` 一段，落在它现成的 `— <source>` 位
  （`present.ts:496`）：`FullView.nodes` 的 `source` 字段今天已声明、渲染，但没人填充，
  `出处：` 在 `src/` 里也只是设计 0.6 §5.2 给主 Agent 的写法约定、没有读取方——所以
  `入口` 将成为 nodes 里第一个被填充的正文解析字段，不是「与 `出处` 同位」的第二个。
- 对不上时：不写。清单全文的入口原料节已把两边都摆给人看，覆盖与否一眼可见；不编「未匹配」
  记号（同 §5.5「不替项目编一条凑数的命令」的道理）。
- `bootstrap_review` 不查这个标签：它是给人看与给访谈用的原料标记，不是同意对象的一部分；
  加检查就是加一条 `gate_unmet` 路径，换不来人的任何决定。

## 6. 端到端测试入口 → `norm-merge-gate` 的 walk 行建议

### 6.1 认出「端到端测试入口」

判据用词表，不用解析：候选（含 npm 系展开文字）与 `usage` 行并集里命中
`e2e|integration|playwright|cypress|puppeteer`（不分大小写）的，算 e2e 候选；`e2e` 与
`integration` 两个词借自 `looksCostly` 在用的词表，但形态不同——那里 `e2e` 是整词、
`integration` 是前缀 `integrat`（`defaults.ts:244`，token 开头命中即算）；本词表是
`entries.ts` 自己的一份，按整词抄，不复用也不合并那两张表（§9.4），再加 `playwright`、
`cypress`、`puppeteer` 三个框架名。
并集里这样的命令只有一条时，`entries.md` 给出建议行；零条或多条时只列「找到 N 条像端到端
测试的命令」，不给建议（多条时选哪条是项目的事，harness 不猜）。

### 6.2 建议行长什么样

```
`walk 命令 $ <候选文字> {flow}`
```

`walk 命令 $ …` 是 `GATE_LINE_FORMS` 的一形，`parseGateNorm` 认得并归进 `walks`（不算命令、
不算说明文字）；`walkCommandsOf` 只要求命令里含 `{flow}`，`{flow}` 在走一遍作业运行时换成
流程节点 id（用户图设计 0.4.1 §2.7：「`{flow}` 换成流程的节点 id」）。参数的位置与写法
（`-- --flow {flow}` 还是尾参）各运行器不同，harness 不猜：建议行把 `{flow}` 直接缀在末尾，
`entries.md` 同一段写明「主 Agent 按这个项目的测试运行器改参数位置，人批准的是改完的原文」。
建议行的种类恒为 `命令`：`截图`、`终端` 要项目里有对应形态的证据，扫描判不出来，不猜。

### 6.3 递给谁、谁批

- 已有项目：提醒的第 4 步（提议 `norm-merge-gate` 那条，`notice.ts:207`）加半句——
  `entries.md may name a walk line; add it or say why not`（约 55 字符，长度预算见 §2.5；
  「按项目的测试运行器改参数位置」不进提醒，§6.2 已写在 `entries.md` 的建议段里）。
  主 Agent 把行抄进它自己提的
  `norm-merge-gate`（它自己的提议，批准前可改），`bootstrap_review` 的十道检查不新增对 walk 行
  的检查（§6.5）；人随整份清单按原文同意——用户图设计 §2.7 的既定机制：「命令写在规范节点
  `norm-merge-gate` 的 acceptance 里……人批过什么命令会被 harness 执行是现成的机制」。
- 新项目：随大循环放行批准 `norm-merge-gate`（同一次同意），建议行同样写在提醒里
  （`newText` 的第 3 句后加半句，新项目一般没有 e2e，多半不出这半句的内容）。
- 放行之后改 walk 行要人的原话：`norm-merge-gate` 的验收只有人的权限能改，这是用户图 §2.7
  写明的既有约束，本稿沿用，不加新机制。

### 6.4 安全性质（实读钉住）

- walk 行不是命令：`checkRound`、`commandsDetail`、`trial-plan` 都只吃 `parseGateNorm(...).commands`
  （`trial-plan.ts:120`、`review.ts:190、236`），`walks` 不在其中。建议行进了门禁也不会被试跑、
  不会被合入前检查跑——它由走一遍作业在流程放行后才跑，那时命令是人批过的原文。
- 不进 `commandsDetail`（「同意之后会跑的命令」的标题必须保持为真）：`review-<n>.md` 的
  Commands 节已按 `detailLine` 列 commands，walk 行如果不在 commands 里就自然不出现在这里；
  全文加一行计数（`walk lines in the gate: N (run by the user-graph walk job, not a merge check)`），
  让人知道门禁里躺着几条不跑的行。
- 建议≠写入：主 Agent 不抄，walk 行就不存在；抄错 `{flow}` 缺了，`walkCommandsOf` 记
  skipped，流程真要走时缺口 `flow:no-walk` 会说原因（用户图 §2.7 的既有兜底），不前移成
  接管的门槛。

### 6.5 不加检查的理由

给 `bootstrap_review` 加「建议行必须在门禁里」的硬检查，会把一条 walk 行强加给可能永远不画
用户图的项目；`walkCommandsOf` 对它一生返回空，命令躺在门禁里没人跑。软着陆（提醒 + 摘要里
交代为什么不抄）已经把决定权交回人：人读全文时看得到建议与主的取舍。

## 7. 要人定的事

| # | 事 | 推荐 | 一句理由 |
| --- | --- | --- | --- |
| Q1 | 封顶数（总 80，30/30/40/10） | 照 §2.3 采用 | 只是个常量，超了再改不改语义 |
| Q2 | `notTaken` 加「入口没画进图」一条 | 加（最低优先级） | 有意的不做应当着人的面写出来，成本一句话 |
| Q3 | 补缺路要不要在提醒里提入口 | 不提 | 补缺提醒明令不提目标，提入口会把主 Agent 往目标上引 |
| Q4 | walk 行建议要不要做成 `bootstrap_review` 的硬检查 | 不做，保持提醒+全文两处软提示 | 硬检查把 walk 行强加给不画用户图的项目，违背「不编凑数命令」的既定取舍 |
| Q5 | 接口路由（`app/api/**`）算不算入口 | 算，加 `[api]` 前缀 | 用户图 §2.8 把接口的调用方当用户，删掉这半类会让服务形态的项目没有原料 |
| Q6 | 人没答的入口是否默认记成流程 | 不记 | 「画哪些由人在访谈里定」是批注里按设计成立的那一半，不动它 |

## 8. 验证

### 8.1 L2（新增与改动的纯函数，登记进 `package.json` 的 `test:1/2/3` 链）

- `entries.ts`：四类判据各一组正反例（§2.2 表逐行；配置式路由的代码文件不出入口；`[api]`
  前缀；`bin` 表形态；README 无用法段）；`usage`/`cli` 的互斥与去重（同一行行首词命中
  `bin` 名时只出 `cli` 一条、`usage` 不出；按 id 的兜底去重各一正一反）；封顶（每类与总数、
  超限计数进 `truncated`）；脱敏（带令牌的行被遮）；120 码点截断；空结果文件头。
- `scan.ts`：`entries` 进 `scan.json`、`fitScan` 溢出次序（先 docs、再 entries、再对半候选），
  夹具仓库实扫（有提交走 HEAD、无提交走工作区）。
- `present.ts`：`listFull` 的新节（有/无入口、超 20 条只计数）；`notTakenOf` 新候选的优先级
  （排在现有全部之后）与记录检查（60 码点内、过 `proposalRecordRefusal`）；`resultMessage`
  applied 分支的新句。
- `notice.ts`：`existingText` 新行的出现与不出现（`new`/`gaps` 不加）；提醒文字仍无
  `peak`/`pause`/`hold`（既有 L2 断言扩到新行）；**已有项目提醒全文 ≤ 3,000 字符**——
  `tests/bootstrap-row.spec.ts:503` 的既有断言必须接住 §2.5 与 §6.3 的两处新文字
  （夹具现值 2,845，两处合计约 136，预算见 §2.5）；3,000 是 impl-plan §7 Q4 选项 A
  钉过的上限，本稿不提议抬高它。
- `defaults.ts`：e2e 词表命中与不命中、恰好一条与多条。
- 既有测试面：`tests/bootstrap-paths.spec.ts`、`bootstrap-review.spec.ts` 里对提醒与
  `listFull` 的断言补新行（增量行是加法，子串断言不破）。

### 8.2 L3（探针，扩既有场景，不新增场景 id，不动 `CHECK_SCENARIO_PREFIXES`）

`bootstrap-existing` 夹具加 `examples/` 目录与 README 用法段：断言 `entries.md` 存在且四类计数
正确；`review-1.md` 有原料节与入口计数；脚本化主 Agent 在 `norm-merge-gate` 提议里带上建议的
walk 行（模拟人同意后）`parseGateNorm` 的 `walks` 里有一条含 `{flow}`；收尾结果消息含
`entries.md` 指路句。`bootstrap-gaps` 断言提醒无入口行、`entries.md` 照写。

### 8.3 L4（桌面，随下一次 bootstrap 桌面批次）

- 夹具工作区走一遍已有项目路：人看到的 `review-<n>.md` 原料节排版可读（DevTools 截图对照）；
- 收尾之后向主 Agent 问「这个项目谁会用」，观察它在 2b 的猜测引用 `entries.md` 的条目；
- 桌面日志无本包新错误。

## 9. 牵连（任务书没提到的）

1. 任务书举的「接管报告写进 `AGENTS.md` 的节次」不存在：设计 0.6 与 `src/bootstrap/` 均不写
   `AGENTS.md`（实读）。真正的同批文档是 `docs/ORCHESTRATION.md`「接管项目」节（§16 文档同批
   清单里点名的那节）：扫描读什么、提醒带什么、报告列什么，三句随实现同批改。
2. `fitScan` 的溢出次序要跟着改（§2.3）：不改的话大项目里 `entries` 会在候选对半砍之后才被
   隐式挤掉，`truncated` 说不出原因。
3. `entries.md` 是 `.llm/bootstrap/<id>/` 的新文件，提醒的文件清单、`/hourness-init status`
   不需要提它（status 只报状态不报原料）；但收尾结果消息指路之后，该目录在接管关闭后仍要
   留着——今天的设计本就不删（§2.5 存放表），无改动，写明是给实现者的提醒。
4. e2e 词表扩了三个框架名，`looksCostly` 本身不动（花钱或独占的判据不变），两处词表保持
   各自一份，不合并——判据不同（那边 `integration` 是前缀 `integrat`，`defaults.ts:244`；
  这边按整词），合并会让「花钱」多拦 playwright。
5. 模拟人/探针的脚本化主 Agent 要学会抄建议行，否则 `bootstrap-existing` 的新断言立不起来
   （§8.2）；这是探针夹具的改动，不是产品行为。
6. 用户图 §11 `bootstrap` 行原文写「导入的待做活能对上**步骤**时在清单里标出」；接管时不存在
   任何步骤（用户节点全靠访谈后画），2026-12-02 对账批注已改写为「入口」，本稿按「入口」
   设计。§11 那一格以批注为准，不必再改设计文件。
7. `route` 类的五家约定写在常量里，新框架是加法（同 §5.5「以后加生态只加表的一行」的路数）。

## 10. 开放问题与对设计的核对

### 10.1 任务书前提的核对结果

- 「扫描没有列出用户入口这一步」：成立（§1 表）。
- 「接管报告」= 清单问话 + `commandsDetail` + `review-<n>.md`，写 `.llm/bootstrap/<id>/`：
  与实现一致（§1 表）。
- 「接管本身不写用户节点——这一半按设计成立」：成立，本稿全篇保持（§4.3）。
- 任务书牵连举例「接管报告写进 `AGENTS.md` 的节次」：不成立，见 §9.1；按车道纪律如实报，
  不硬造这个缝。
- 用户图 §11 `bootstrap` 行的「步骤」措辞：与对账批注的「入口」不一致，见 §9.6；本稿按批注。
- 任务书把 walk 行建议写成「命令形 `$ <入口，含 {flow}>`」：设计 0.4.1 §2.7 与 `GATE_LINE_FORMS`
  的现行形式是 `` `walk <种类> $ <命令，含 {flow}>` ``（`$` 形是合入前检查，walk 行不是），
  本稿按现行形式设计（§6.2）；任务书那一句按缩写读。

### 10.2 未核实的假设

| # | 假设 | 在哪一层核实 | 不成立时 |
| --- | --- | --- | --- |
| A1 | `bin` 字段的三种形态（字符串、对象、workspaces 成员的 `bin`）用现成 `JSON.parse` 路径都能取到 | L2 夹具 | 只取根清单的 `bin`，成员的留空并在文件头注明 |
| A2 | 五家文件式路由的路径约定在真实项目里足够常见（Next/Nuxt/SvelteKit/Astro/Gatsby） | L3 与下一次桌面批次前的夹具 | 删掉不验证的那家，其余照旧；约定外的主 Agent 补 |
| A3 | README 用法段在 15 秒扫描预算内读得完（每文件 1 MiB 上限 × 根下至多几个 README） | L2 夹具 + 大仓实测一次 | 超时项进 `truncated`，`entries.md` 写「README 没读完」 |
| A4 | e2e 词表在真实项目上的误报率可接受（`integration` 按整词抄，比 `looksCostly` 的前缀 `integrat` 更窄，§6.1） | 桌面批次观察一次 | 词表收窄到 `e2e` 与三个框架名 |

### 10.3 对已放行设计的请求（只记批注，随对齐轮办；本稿不改它们的文件）

- 无。M3（2b 问法与 hint）、M7（`GATE_LINE_FORMS` 已含 walk 形）、规则板、循环板都不需要动。
  唯一的跨文件读写是接管行自己改自己的 `present.ts`、`notice.ts`、`scan.ts`、`defaults.ts`。

## 11. 与 bootstrap 设计 0.6 的接缝总表

实现批次同批修订 `.agents/tasks/bootstrap/design.md` 0.6 的四处文字——这是对已放行设计的
修订清单，不是挂钩位置说明（仓库规则：文档与行为改动同一批提交）。四处都是加法，不改
六步写入、问话形状与权限边界，版本号不动，§20 加一行修订记录：

| 0.6 的节 | 同批改什么 |
| --- | --- |
| §3.3 | 「读什么」表加一行（README 正文读法与四类入口判据）；输出清单加 `entries.md`；限额段写封顶与溢出次序 |
| §5.1 | 已有项目模板的文件清单加指路一行（§2.5 的 84 字符行）；新项目模板第 3 句加 walk 半句（§6.3 的 56 字符句同形） |
| §7.3 | `listFull` 的内容清单加原料节与 walk 行计数，节点行的显示位加 `入口` 段（`出处` 位今天声明了没人填，§5）；`notTaken` 候选表加「入口没画进图」一条（最低优先级） |
| §7.4 | 结果消息表 `applied` 的文字加指路一句（§4.1） |

| 改动点 | 文件 | 对应 0.6 的节 |
| --- | --- | --- |
| 扫描读 README 正文、抽入口 | `src/bootstrap/entries.ts`（新）、`scan.ts` | §3.3（读什么表加一行）、§2.5 存放表不变 |
| `entries.md` 草稿 | 同上，写出处在 `prepare` | §3.3 输出清单、§5.1 提醒的文件清单 |
| 提醒加一行 | `notice.ts` 的 `existingText`（`newText` 半句） | §5.1 |
| 报告加一节与 notTaken 候选 | `present.ts` 的 `listFull`、`notTakenOf`、`viewOf`（review.ts） | §7.3 |
| 待做活 `入口：` 标签进全文 | `review.ts` 的 `viewOf`、`present.ts` 的 `listFull` | §7.3 节点行的 `出处` 位 |
| walk 行建议与提醒半句 | `defaults.ts`（词表）、`entries.ts`（建议行）、`notice.ts` | §5.5（候选的用法）、§7.2（不加检查） |
| 收尾指路一句 | `present.ts` 的 `resultMessage` | §7.4 结果消息表 |

## 12. 修订记录

- 2026-12-02：第 1 稿（车道 zc-1202/bootstrap-entries，只读仓库后写成；未经评审）。
- 2026-12-02：0.2。按独立评审（`user-entries-review-2026-12-02.md`，CHANGES_REQUESTED，
  挡 1 F1、不挡 5）修订，逐条见卷首「0.2 的改动」；F1 的长度账与 L2 断言、F3 的判据互斥
  与去重、F4 的指路覆盖说明、F5 的前缀形态、F6 的同批修订清单全部落进正文；评审抽核为
  正确的 §1 现状表与六件人定事未动。
