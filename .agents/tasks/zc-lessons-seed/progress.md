# lessons-seed 车道进度（2026-12-02）

任务：`.agents/tasks/m5/lessons-seed.json`（21 条种子经验）入库，消灭「每个新工作树
复制种子文件」的反复坑。工作树 `.worktrees/zc-lessons-seed`，分支 `zc/lessons-seed`，
基线 main `2d2aae41`。

## 1. 实读取舍

- `tests/lessons-seed.spec.ts`：夹具读取 `seedPath()` 先取本检出路径，缺失时经
  `git rev-parse --git-common-dir` 回落主检出（6a950473 加，为 worktree 服务）。
  spec 头注释写明「不入库（编排方从设计写出），缺失即检出 setup error」。
- 来源提交 `aef9d431`（S11 lessons-4）：「operations file is written by the
  orchestrator from design 4.8 and stays out of git」。设计 `.agents/tasks/m5/
  design.md` §4.8（0.6 定稿）：编排者把 §4.8 的表写成操作文件放在
  `.agents/tasks/<实施运行>/` 下、不入库，经命令行导入。即「不入库」是设计决定，
  理由是「文件由设计稿一次性导出」；不是 `.agents/tasks/**` 白名单缺失的历史原因
  （白名单 `!.agents/tasks/**/*.md|svg` 当时已在）。
- 文件自 2026-11-02 写成后冻结（ms8-progress 记录主检出与 worktree 副本 SHA-256
  一致 e10a3247…41910）；本项目 `.llm/lessons.jsonl` 的 seq 1–21 即这 21 条。
  导入目的早已完成，文件现在的唯一角色是 `tests/lessons-seed.spec.ts` 的固定
  夹具（每轮门禁都跑）。
- DSH 侧执行行建工作树的代码（`src/execute/git.ts`）不处理这个文件——它只在
  `.hourness/` 下建派发工作树，.agents 夹具不在其职责内；各车道靠手工复制或
  spec 的回落路径解决（L-79a259、C-167314、common.md 第 15–16 行）。
- 方案取舍：选方案一（入库）。设计稿导出这一点站得住的场合是「两份真相会漂移」，
  但 ① 设计 §4.8 是冻结的历史定稿（改动走 §15 版本记录），不是会被随手改的活文档；
  ② spec 本身钉住内容（21 条、第 7/15 条措辞、第 1/19 条走真命令行），漂移会在
  门禁红出来；③ 方案二（缺文件时跳过）保留坑的成因，是打补丁。依据记于此。

## 2. 改动（提交 3f964ba2）

- `.gitignore`：白名单加 `!.agents/tasks/m5/lessons-seed.json`，带注释。
- `.agents/tasks/m5/lessons-seed.json`：入库，字节与各车道复制的版本一致
  （SHA-256 e10a3247bba0dd22570188f689d49c67e396b64e3500bb53506b2d83b2441910）。
- `tests/lessons-seed.spec.ts`：删 `seedPath()` 的 git-common-dir 回落（夹具随
  检出分发后死代码），删 `spawnSync`/`dirname` 导入；头注释与缺文件报错文案改按
  「入库夹具」陈述；断言保留（缺文件 = 检出不完整的明确报错）。
- `docs/HANDOFF.md` §3 `lessons` 行：补一句种子操作文件入库、复制步骤退役。
- 任务书预期的 `docs/DEVELOPMENT.md`、HANDOFF 里的「每个新工作树复制种子文件」
  说明：实读（grep 全 docs/）不存在——复制指令只活在 `.gitignore` 时代的经验板
  （L-79a259）、各车道 progress/review 记录与本批 common.md §工作区。历史记录
  不改写；common.md 是编排方文件未动，见 §5。
- `design.md` §4.8 的「不入库」句保留：它是设计 0.6 冻结文本对当时导入流程的
  记录；现行规则在 .gitignore 注释与 HANDOFF。

## 3. 验证

- 全新工作树不复制：`git worktree add --detach .worktrees/zc-lessons-seed-verify
  zc/lessons-seed`（提交后建，无 node_modules），直接
  `node --experimental-strip-types --no-warnings tests/lessons-seed.spec.ts`
  → 3/3 过，exit 0（`.llm/logs/lss-fresh-worktree.log`）。临时工作树验完即删
  （无未提交状态；车道工作树 `.worktrees/zc-lessons-seed` 保留）。
- 门禁（worktree，日志 `.llm/logs/lss-*.log`）：
  - `npm run build` exit 0；
  - `npm run preflight` exit 0（2 包 22 行）；
  - `npm test` 首跑 exit 1：`tests/guard-scratch-worker.spec.ts` 用例 6 在清理
    临时目录时报 `ENOTEMPTY`（本改动不沾的 Windows 临时目录竞态，同 L-2d68e6
    形态）；单跑该 spec 10/10 绿，全量复跑 exit 0——4085 ok、249 个 spec 段
    全部 fail 0。定性：环境 flake，非回归。
  - 棘轮持平：eslint 57 / knip 18 / jscpd 1；逐字 502/0；gitleaks 零泄露
    （入库 JSON 过密钥扫描）。
- 探针（收 `GIT_CONFIG_*` 后 `node scripts/probe/run-probe.mjs --only glm-lessons`）：
  排队等 probe-runner 车道的两把锁后拿到锁，17/17 过、618 跳过，exit 0。全量
  探针不跑（本改动不碰探针，任务书如此定）。
- 无新 spec 文件，`package.json` 测试链不动；knip 的 unused-files 不新增。

## 4. 遗留与交接

- 本批 common.md「工作区」第 2 步（复制 lessons-seed.json 进工作树）随本改动
  过时：合入后新检出自带文件。common.md 由编排方维护，车道不改，提请编排方在
  收批时删该步；经验板 L-79a259 的「跑测前复制」fix 同理待编排方收并（spec 的
  回落路径已在本提交删除，worktree 不再需要它）。
- 主检出 `.agents/tasks/m5/lessons-seed.json` 保持未跟踪（本分支的 .gitignore
  改动合入前，主检出的 ignore 规则不变，文件继续不可见；合入后会显示为
  untracked，可由编排方删除或留作冗余副本）。
- 分支推 origin，合并与推送 main 归编排方。
