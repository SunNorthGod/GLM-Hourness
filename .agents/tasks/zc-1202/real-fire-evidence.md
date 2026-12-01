# 真火证据核查：docs-at-hand 四件与两条夜间条目（只读）

先读 `.agents/tasks/zc-1202/common.md`。只读：不改任何跟踪文件，不写图，不改
`~/.dsh` 下任何东西（只读可以）。在主检出**不跑** `npm run build` / `npm test` /
探针。

## 背景

图上有几个节点一直在「等真火」。桌面侧 2026-11-21 到 11-30 开过机，编排方在项目
指标流水里已经看到：

- `loops.unsynced-daily`（每日 18:05 漏提交漏推送提醒）在 11-21 18:05、11-22
  18:05 准点投递（`loop-done` 记 `delivered`、`delivery: dsh`），11-25 01:01 与
  11-30 12:54 各有一次（其中一次带 `late: true`）；
- `memory.dream-nightly` 四次都是 `loop-done {outcome: "skipped", reason:
  "plugin-reason"}`，历时 2–4 毫秒；
- `operate.patrol`（02:30 夜间巡检）没有任何运行记录。

证据来源（都在主检出 `.llm/` 下，不入库）：`.llm/metrics/events-2026-11-2*.jsonl`
与 `events-2026-11-30.jsonl`（每行有 `run`、`messageId`、`trigger`）、
`.llm/loops/state.json`、`.llm/loops/runs.jsonl`、`.llm/loops/events.jsonl`。需要看
投递出去的原文时，只读会话日志（`~/.dsh/sessions/<工作区>/`，rc.1 起是
`session.v4.jsonl.zstd`，解压读法见 `.llm/desktop-l4-w1/tools/read-session.mjs`），
**输出前遮盖凭证类字段**。

## 要做

1. **`docs-at-hand-daily`**（验收 3 条）：逐条给证据。第 3 条「桌面版到点叫醒空闲的
   主 Agent」——找出 18:05 那几次投递落在哪个会话、主 Agent 那一步做了什么（只读
   查 git 之后有没有出声、有没有提交或推送——验收要求「干净不出声，不提交不推
   送」，当时主检出有未提交的图改动，提醒内容对不对）。
2. **`docs-at-hand-path`**（验收 3 条）：第 2 条的 L2 / L3（`glm-lessons-path`、
   `non-glm-lessons-path`）在当前 main 上对应的 spec 与探针检查名；桌面 L4 有没有
   人在真实运行里留过证据（经验行的路径提醒在 11-21 之后的真实会话日志里出现过
   吗）。
3. **`docs-at-hand-gen`、`docs-at-hand-sync`**（各 2 条）：节点批注写着 11-10 已并
   入 main，等的是 L3 随执行探针（`glm-exec-docs`）与桌面 L4；核对当前树上的
   spec / 探针检查名，桌面部分如实写欠。
4. **`memory.dream-nightly` 为什么每次都跳过**：读 `src/memory/` 里这条默认条目的
   实现，列出它的跳过条件；再从流水或状态文件里找这四次各自的跳过原因（只记了
   `plugin-reason` 的话就如实说「原因码没有落盘」），判断是不是设计内的行为。若
   是缺陷或可观测性缺口，写成缺陷，**不修**。
5. **`operate.patrol` 为什么没跑**：`operate` 行出厂默认禁用——只读核对真实桌面
   profile（`~/.dsh/profiles/desktop/cordis.patch.yml`）里这一行的现状；写出 02:30
   真火需要的前提（谁启用、启用后循环板上会多哪条、风险），供人定。不启用。
6. **父节点 `docs-at-hand`**（验收 2 条）照上面的结果给结论。

## 交回

`.agents/tasks/docs-at-hand/real-fire-2026-12-02.md`：逐节点逐条的证据表。每个节点
给结论：现在可以关单（列出可引用的证据：提交号用 `git log` 实查的 7–40 位哈希、
事件的时间与 `run` / `messageId`）/ 还欠什么、欠的那件事谁来做。**不写图**，关单
由编排方办。读不到的如实记，不把「没找到记录」写成「没发生」。
