# 周读任务书（2026-12-02）

先读 `.agents/tasks/zc-1202/common.md`。研究型车道：不改代码、不合并、不推 main、
不跑构建 / 测试 / 探针。

## 背景

每周工程阅读（图节点 `reading-digest`）。上一轮是 2026-11-20
（`.agents/tasks/reading-digest/2026-11-20.md`），到期两次没读，窗口是 11-21 到
12-02。

## 来源（节点正文的规定）

- Anthropic Engineering（https://www.anthropic.com/engineering）与 Anthropic
  Research 中的 agent 文章；
- OpenAI Cookbook 的 agents 专题（https://cookbook.openai.com/topic/agents）与
  OpenAI 的 agent 指引。

前几轮补过的来源可以继续读并注明是补充来源：arXiv 的 agent / harness 方向、
DeepSeek 团队博客（DSH 是宿主）、智谱与 ZCode 的工程文章（GLM 是本项目的通道）。
上一轮记过：Anthropic 索引可直接抓，Cookbook 站 403 时走 GitHub 镜像。

## 每篇

- 转述摘要 + 链接；引用不超过 30 个词；
- 对照面：harness、guard、项目图、压缩、记忆、派发、评测与标定——写清对本项目
  有什么用、和本项目定案冲突的地方（冲突要点名是哪条定案，例如 d-chat-not-cards、
  d-ui-look-not-operate、探针地板纪律）；
- 值得改的提成待决或提议交给人，不直接改代码。

## 本轮多看一眼的方向

上游在动：模型换代（5.4）、客户端更新。若有三家写到「模型换代时 agent 的回归
怎么做」（评测集、基线钉、逐字文本跟进），优先读并写对照。

## 交回

`.agents/tasks/reading-digest/2026-12-02.md`，沿用上一轮的格式（每篇一节：标题、
链接、转述摘要、对照结论、读到了哪层）。读不到的如实记（付费墙 / 404 / 只有标
题），不编造内容。最后给编排方一份清单：篇数、每篇一句对照结论、值得提成的待决
与提议。
