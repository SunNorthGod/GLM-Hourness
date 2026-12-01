# 接管扫描列用户入口：方案稿独立评审任务书

先读 `.agents/tasks/zc-1202/common.md`。本评审**只读**：不改跟踪文件、不写图、不跑
build / test / 探针、不发真实模型请求；只写一份评审报告。

## 评什么

方案稿 `.agents/tasks/bootstrap/user-entries-design-2026-12-02.md`（设计车道
2026-12-02 出稿，未入库）。背景：用户图设计 0.4.1 §5.1、§2.7 与 §11 的 bootstrap
条对接管的请求——接管扫描顺带列出用户入口、导入的待做活能对上入口时在清单里标出、
端到端测试入口随 `norm-merge-gate` 建议 walk 行。接管本身不写用户节点。

## 对照着读

- `.agents/tasks/bootstrap/design.md`（现行版）与 `.agents/tasks/bootstrap/
  impl-plan.md`：方案不得改已放行的接管六步、报告节次与权限边界；要改的，方案里得
  明说是对设计的修订并给理由。
- `.agents/tasks/user-graph/design.md` 0.4.1 §2.7（走法与 walk 行的形式）、§2.8（谁算
  用户）、§5.1、§5.4、§5.5、§11。
- 现行代码：`src/bootstrap/`（`scan.ts`、`present.ts`、`notice.ts`、`review.ts`、
  `trial-plan.ts` 等）、`src/execute/gate-norm.ts`、`src/graph/walk-spec.ts`、
  `src/design/stage.ts`、`stage-notice.ts`。方案里每条「现行是什么样」的陈述都要
  对源码核一遍（带行号）。

## 评的清单

1. **事实对不对**：方案引用的现行实现（扫描步骤、报告文件名、问话形状、`fitScan`
   的溢出次序、`parseGateNorm().commands` 的消费者）逐条核源码。
2. **设计与设计的缝**：有没有越过已放行的接管设计而不自知；walk 行建议的形式与
   §2.7 的 `walk <种类> $ <命令，含 {flow}>` 一致否；「人没答的入口默认不算流程」
   与「画哪些由人在访谈里定」一致否。
3. **要人定的六件**：每件的推荐站不站得住，理由有没有漏掉反方；有没有该列而没
   列的岔路。
4. **验证设计**：L2 / L3 / L4 各验什么写得够不够具体到能派单；探针场景的改法会不会
   放宽既有断言。
5. **范围**：方案有没有顺手塞进任务书没要的东西；有没有该做而漏的（例如 `notTaken`
   的记法、补缺路提醒、多包仓库的 `bin`）。

## 交回

报告写 `.agents/tasks/bootstrap/user-entries-review-2026-12-02.md`：结论（APPROVED /
APPROVED WITH NOTES / CHANGES REQUESTED），发现按 F1、F2… 编号，每条带严重度
（挡 / 不挡）、证据（文件:行）与建议改法。没有发现就写没有，不凑数。

工作区：不需要；日志不产生。
