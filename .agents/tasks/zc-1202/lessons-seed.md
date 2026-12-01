# 经验种子文件进仓库任务书

先读 `.agents/tasks/zc-1202/common.md`。

## 背景

`.agents/tasks/m5/lessons-seed.json`（21 条种子经验，11 KB）按 `.gitignore` 规则
（`.agents/tasks/**/*` 只放行 `*.md` 与 `*.svg`）不入库。`tests/lessons-seed.spec.ts`
把它当作检出的必备文件：缺了就红（文件头注释写明「缺文件是检出的 setup error」）。
结果是每个新工作树都要手工从主检出复制一份——rc.5 重基线车道（`.agents/tasks/
rc5-rebaseline/progress.md` §5）、2026-11-20 的多条车道都踩过，本批的公共纪律里也
还得写这一步。这是个反复出现的坑，要修在根上。

## 要做

1. 实读取舍：读 `tests/lessons-seed.spec.ts`、M5 设计 `.agents/tasks/m5/design.md`
   §4.8 与相关提交（`git log -- tests/lessons-seed.spec.ts
   .agents/tasks/m5/lessons-seed.json`），弄清「不入库」当初的理由（是设计上的决
   定，还是 `.agents/tasks/**` 当时尚未纳入版本库留下的历史原因）。DSH 侧执行行建
   工作树的代码（`src/execute/` 里建工作树的分支）有没有处理这个文件，也查。
2. 定方案并实现，倾向：**测试夹具就该在仓库里**——在 `.gitignore` 加一条放行
   （`!.agents/tasks/m5/lessons-seed.json`），`git add -f` 入库，spec 头注释与
   `docs/DEVELOPMENT.md`、HANDOFF 里「每个新工作树复制种子文件」的说明整条改掉。
   若实读发现当初有站得住的不入库理由（例如内容由设计稿生成、会有两份真相），
   就改走另一条：让 spec 在文件缺失时给出明确的跳过提示而不是红，并把生成办法
   写进文档。二选一，在进度文件里写明依据。
3. 验证：在一个**全新工作树**里不复制任何文件，直接跑
   `node --experimental-strip-types --no-warnings tests/lessons-seed.spec.ts` 必须绿
   （方案一）；门禁三道全绿；探针不必跑全量（本改动不碰探针），跑
   `--only glm-lessons` 确认经验行场景不受影响。

## 工作区

工作树 `.worktrees/zc-lessons-seed`，分支 `zc/lessons-seed`，日志前缀 `lss`。
