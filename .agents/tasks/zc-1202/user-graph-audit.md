# 项目用户图：验收逐条对账与收尾清单（只读）

先读 `.agents/tasks/zc-1202/common.md`。只读：不改 `src/`、`ui/`、`tests/`、`docs/`、
`docs/graph/`；在主检出**不跑** `npm run build` / `npm test` / 探针。

## 背景

图节点 `user-graph`（做中，父节点 `orch`）的实现已全部合入 main（UG0–UG7 与走一
遍作业 U5b，记录在 `.agents/tasks/user-graph/progress.md`、`impl-plan.md` 与
`docs/HANDOFF.md` §8 用户图一行）。设计 `.agents/tasks/user-graph/design.md` 0.4.1
的 §1.4 有 46 条验收条件，§11 是对其他设计的请求（写着「自举之后办」，批注草稿在
`graph-ops-design.json`），§14 是 `user-journey` 的搬法（U8，「由主 Agent 和人在对
话里做一次」）。自举已经发生，没有人回头对过账。

## 要做

1. **46 条验收逐条对账**（设计 §1.4）：成立 / 成立但证据弱 / 不成立，附当前 main
   （`2d2aae41`）上的证据（文件:行、spec 名、探针场景与检查标签）。只能桌面核对
   的条（面板页两种宽度、真实图片判读）写明 L2 / L3 覆盖到哪、桌面还欠什么。
2. **§11 的请求逐条核现状**：对 `m3`、`m7`、`rules`、`schedules`、`m4`、`metrics`、
   `m8-plain-language`、`bootstrap`、`orch`、`user-journey`、`user-graph` 的每一项，
   查它在当前树上是否已经实现（多数应由 U4–U6、U5b 自己带落地了）；已实现的写证据，
   没实现的列为缺口；仍需要在节点上留批注的，把批注全文草拟出来（一个 JSON 数组，
   每项 `{"op":"comment","id":"<节点>","text":"…"}`，写进
   `.agents/tasks/user-graph/graph-ops-2026-12-02.json`）——**只起草，不写图**。
3. **U8 搬家草稿的可行性**：读 `.agents/tasks/user-journey/journey.md`，照 §14 的对
   应表估算规模（角色、流程、步骤、`serves` 连线各多少），列出搬的时候必须人先定
   的岔路（例：单一事实源选哪处、步骤上限 8 的压缩、哪些分岔成流程），并写出草稿
   的生成办法。**不生成节点、不写图**；产出是给编排方与人那次对话用的准备材料。
4. 设计文档自身与现状不符的句子（§7.5 的窗口检查已随 `3451a79a` 删掉等），列出来
   给文档车道，不改文件。

## 交回

`.agents/tasks/user-graph/acceptance-audit-2026-12-02.md`：两份逐条表 + 缺口清单 +
U8 准备材料 + 给编排方的收尾清单（这个特性要关单还差哪几件、各自归谁：代码车道 /
桌面批次 / 人）。同目录的 `graph-ops-2026-12-02.json` 是批注草稿。
