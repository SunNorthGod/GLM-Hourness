# zc-scratch-walk 进度

任务书：`.agents/tasks/zc-1202/scratch-walk.md`（走一遍产出目录的 scratch-only 例外）。
证据基线：`.agents/tasks/user-graph/graph-ops-2026-12-02.json` 的 m4 条第三件；
`design.md` 0.4.1 §2.7 与 §11 m4 ③（「scratch-only 不把 tests/walk/** 当草稿，
.hourness/walk/ 是产出目录」）。工作树 `.worktrees/zc-scratch-walk`，分支
`zc/scratch-walk`，日志前缀 `scw`。

## 落地

- `src/guard/scratch.ts`：`scratchOnly` 加走一遍目录豁免，常量
  `WALK_TEST_DIR = 'tests/walk'`、`WALK_OUT_DIR = '.hourness/walk'`。
  - 范围：直接位于工作区根或其仓库登记工作树（`src/data/project-root.ts` 的
    `cachedWorktrees` 共享读法，主检出与每个工作树是一个项目）之下的这两处。
    只放行主检出挡不住实际影响：工人在任务工作树里写走一遍测试，命令在门禁
    工作树里跑，两处都在工作树里。
  - 豁免只在「新建脚本」一支生效（`createsFile` 与脚本扩展名判定照旧在前）；
    非脚本文件本就不判，编辑既有文件照旧。M7 的 `approvedScope` 担保先判，
    豁免在其后，范围外照旧走同扩展名与拒绝支。
  - 设计原文只写目录名、没写相对谁，按任务书取最窄可用口径并把说明补进
    `design.md` 修订记录（0.4.1 追记一条）。
- `tests/guard-new-rules.spec.ts`：新例一枚钉两边——`tests/walk/`、
  `.hourness/walk/` 下的新建脚本放行；工作区根的登记工作树里放行；非脚本
  文件照原规则放行（本就不判）；`sub/tests/walk/` 与另一个检出里的同名目录
  照拒（12/12 全绿；新常量由该例引用，knip 回到基线 18）。
- `scripts/probe/run-probe.mjs`：两处「驱动脚本预提交到主干」的绕法去掉，
  改回现场新建（quick dispatch 工人经豁免现场写）：
  - `glm-exec-walk`：`walk-shot.mjs` 挪到 `tests/walk/`，walk 行改指
    `node tests/walk/walk-shot.mjs {flow}`，task-1 的 `writeScope` 加
    `tests/walk/walk-shot.mjs`，worker 脚本前置一枚 Write 轮现场写驱动；
    铺底阶段不再写盘、不再预提交。
  - `glm-user-graph`：`src/walk-driver.mjs` 同样挪到 `tests/walk/`，walk 行、
    `writeScope`、worker 前置 Write 轮同上；检查改读
    `main:tests/walk/walk-driver.mjs` 与
    `command:node tests/walk/walk-driver.mjs flow-1`。
  - 变基注意：zc/probe-runner 车道在改本文件的收尾写文件部分，与本车道改的
    场景铺底段（约 3840 至 4025 行）与检查段不重叠，两边都留。
- `docs/ORCHESTRATION.md`：§16 规则表 scratch-only 行与 §17.9 豁免段各补一句
  （M7 豁免之后的第二处豁免，含范围与 L2 位置）。
- `src/guard/catalog.ts`：不改——条目文案没有列豁免（M7 那处也没列），照任务
  书「若列了例外，同批改」的条件不动。
- `tests/guard-scratch-worker.spec.ts`：不改——M7 计划担保的 10 例全绿，
  行为未变。

## 门禁

- `npm run build` exit 0（`.llm/logs/scw-build.log`）。
- `npm run preflight` exit 0（`scw-preflight.log`）。
- `npm test`：首跑挂一处既有 flake——`tests/guard-scratch-worker.spec.ts`
  收尾清临时目录 ENOTEMPTY；`zc/lessons-seed` 车道当天更早的
  `.llm/logs/lss-test.log`（未改动的同份 spec）同形状，先于本车道存在；
  单跑三轮全绿。全量重跑结果见 `scw-test.log` 末行。
- 全量探针：收尾一次，结果待填。

## 未办

- m4 条另两件（第三次修复计数不并入走不通的停下、走法命令进不进环境工具
  节点）：对齐轮定，本车道不动（任务书「不在本车道」）。
