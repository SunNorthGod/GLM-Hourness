# 设计上下文稿加「用户图」一节任务书

先读 `.agents/tasks/zc-1202/common.md`。

## 背景

`.agents/tasks/user-graph/graph-ops-2026-12-02.json` 的 orch 条：用户图设计 0.4.1 §11 对
其他特性的请求里，只剩这一件没办——`.agents/tasks/design-context.md`（每条设计车道开头
都读的稿）没有「用户图」一节，以后的设计不知道有这张图、也不知道碰到用户可见的流程时
该怎么做。

## 要做

1. 读 `.agents/tasks/design-context.md` 的现有节（写法：每节一段到几段，引用节点 id 与
   设计稿版本，不展开教程），读 `.agents/tasks/user-graph/design.md` 0.4.1 与图节点
   `user-graph`（`docs/graph/nodes/user-graph.json`）。
2. 加一节「用户图」（标题带出处，照既有节的写法），内容限设计者必须知道的：
   - 一张图两面：用户图与项目图存成一张图，看成两面；节点 role、flow、step，连线
     next（步骤到步骤，流程到第一步即入口）与 serves，证据 walk。
   - 步骤与流程的状态推出不存。
   - 走通要 harness 写的走一遍证据；走法命令来自人批过的 `norm-merge-gate` 的 walk
     行，不来自流程正文。
   - 放行之后改用户图（含标题、走法种类、出边、怎样算做成）要人的原话，同一句原话对
     每个节点只写一次；步骤出边用 `graph_relink`。
   - 设计读到用户图时先读节点 `user-graph` 与设计 0.4.1。
   - 设计碰到用户可见的流程时做什么：在「给别的特性的请求」里写清要哪个模块配合
     （§11 的做法），不在自己的设计里另画一套。
   每一句都对照 0.4.1 原文与现行代码核一遍，核对不到的句子不写。
3. 稿里若有与现行实现不符的旧句（例如 ZCode 基线一节写 3.17.1），不在本车道：基线
   换钉车道（`zc/zcode-412`）在改，别动那一节。

## 验证

`npm run build` 与 `npm run preflight` 退出码 0（文档门禁在内）；文档改动不必跑全量
测试与全量探针。

## 工作区

工作树 `.worktrees/zc-dc-ug`，分支 `zc/design-context-ug`，日志前缀 `dcu`。
