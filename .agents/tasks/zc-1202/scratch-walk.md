# 走一遍产出目录的 scratch-only 例外任务书

先读 `.agents/tasks/zc-1202/common.md`。

## 背景

`.agents/tasks/user-graph/graph-ops-2026-12-02.json` 的 m4 条第三件：用户图设计 0.4.1
§2.7 给 `tests/walk/**`（端到端测试代码）与 `.hourness/walk/`（harness 的产出目录）留
了 scratch-only 的例外，守卫源码没有这两条路径的豁免。实际影响见过：探针里 quick
dispatch 因 scratch-only 不能新建 `.mjs`，走法驱动脚本只能预提交到主干再跑。

## 要做

1. 读设计 0.4.1 §2.7（例外的原文与范围）与守卫：`src/guard/scratch.ts` 的
   `scratchOnly`（107 行起，m4-gate G3）、`src/guard/index.ts:421` 附近既有的那一处豁免
   （M7 设计 0.6 §3.2.1：执行行为登记工人的计划文件担保）、`src/guard/catalog.ts:38`
   的条目文案。
2. 按设计原文加例外：路径只放行到设计写的范围（项目检出内的 `tests/walk/**` 与
   `.hourness/walk/`；范围怎么随工作树走，照 `workspaceRoots` 的既有口径），范围外照
   旧被挡。设计若对范围写得不够清楚（例如只说了目录名没说相对谁），取最窄的一种并
   在 `design.md` 修订记录里补一条。
3. 用例钉两边：这两个目录下的新建放行；同名目录在别处（草稿区外、工作树外）照挡；
   目录下的非脚本文件按 scratch-only 原规则（它只管「新建脚本」）。相关 spec 在
   `tests/guard-*.spec.ts`。
4. 探针里那处「预提交驱动脚本到主干」的绕法若在本仓库的探针脚本里
   （`scripts/probe/run-probe.mjs`，quick dispatch 场景），例外落地后去掉绕法、改回
   现场新建；找不到这处绕法就如实写进进度文件。
5. 文档：`docs/ORCHESTRATION.md` 讲 scratch-only 的段落（§17 的 G3 一带）补例外一句；
   规则目录的条目文案（`catalog.ts`）若列了例外，同批改。

## 不在本车道

- m4 条的另两件（第三次修复计数并不并入走不通的停下、走法命令进不进环境工具节点）
  ：由对齐轮定，不动。

## 验证

门禁三道全绿；全量探针一次（探针运行器车道 `zc/probe-runner` 在改 `run-probe.mjs`
的收尾写文件部分，你若也要动它，变基时两边都留）。

## 工作区

工作树 `.worktrees/zc-scratch-walk`，分支 `zc/scratch-walk`，日志前缀 `scw`。
