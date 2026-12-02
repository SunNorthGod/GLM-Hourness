# 文档对账：十车道合入后的 HANDOFF 与 ORCHESTRATION（zc-docs-1202b）

先读 `.agents/tasks/zc-1202/common.md`。本车道只改 `docs/` 与 `.agents/tasks/`。

## 背景

2026-12-02 十条车道合入 main（`30a14d9d`）：flake-handback、panel-fixes、loop-wake、
bootstrap-entries、zcode-412、plain-phase2、goal2-verify、scratch-walk、desktop-lock、
ug-code，另有主检出两笔守卫 hotfix（`90a49ec0`、`575b6765`）。多数车道改了自己
那一段，但 `docs/HANDOFF.md` §3 的状态行与 §8 的表、`docs/ORCHESTRATION.md` §18
有几处停在合入前的样子。各车道交回的内容在 `.agents/tasks/<车道>/progress.md`，
图节点的批注在 `docs/graph/nodes/<节点>.json` 的 history 里。

## 要做（一件事一个提交）

1. **HANDOFF §3 `loops` 行**按 main 现状重写：默认条目五项（`loops.unsynced-daily`
   加入后不是四项）；投递记录带记账进程的宿主章、叫醒回合报错改记 wake-failed
   （`zc/loop-wake`，ORCHESTRATION §18.10）；额度停住的 `quotaWait` 与首页行
  （`zc/panel-fixes`，§18.7）；`fillQuotaBoard` 走事件循环读用量流水（`zc/goal2-
   verify`）；运行原因码收编 dream 与 selfcheck 的跳过词（`zc/loop-reason`）。
2. **HANDOFF §3 `guard` 行**（或在它该在的那一行）记 scratch-only 的 walk 目录例外
   与两笔 hotfix（`src/guard/scratch.ts`：例外放行 `tests/walk/` 与
   `.hourness/walk/`，工作树列表改判时实时读）。
3. **HANDOFF §3 与 §8** 对今天其余几条车道对账：面板第二阶段写法检查上线
  （`src/graph/plain.ts` 的 `PLAIN_PHASE = 2`，`m8-plain-language` 行）、首页与折叠词
  等面板补齐（`zc/panel-fixes`）、用户入口批（`zc/bootstrap-entries` 已写，核对即
   可）、走一遍的预算与 `execute.walk-timeout`（`zc/ug-code`）、桌面锁脚本
  （`zc/desktop-lock`，DEVELOPMENT 的桌面验证行已改）、计时断言的形态改法
  （`zc/flake-handback`，可在 §5 已知问题加一条）。已经对的行不动。
4. **ORCHESTRATION §18.5** 的 peak 两项归属：原文写 `loops.peak-start`「`self`，由
   规则行做」——对照 `src/loops/defaults.ts`、`src/loops/peak.ts` 与
   `src/glm-prompt/peak-reminder.ts` 实读现在是谁交、谁做，把归属写准（`.agents/
   tasks/zc-1202/loop-reason.md` 与 `.agents/tasks/zc-loop-reason/progress.md` 是
   线索）。
5. **ORCHESTRATION §18.9 / §18.10** 若与 `zc/loop-wake` 的行为有出入，按行为改。

规矩：被取代的条款整条重写，不在旧句上叠补丁；每处改动写明依据（哪个提交、哪
段代码）。拿不准的行宁可留着并在进度文件里列出，不改。

## 不在本车道

- 代码；图文件（`docs/graph/` 归编排方）；M7 设计 §13 的「待人定」（人已答，由
  `zc/morning-windows` 改 ORCHESTRATION 的晨报一节）。

## 验证

`npm run build`、`npm run preflight`、`npm test` 三道（文档有 spec 在读：
`lessons-docs.spec.ts`、`lessons-path.spec.ts` 等）；不跑探针。

## 工作区

工作树 `.worktrees/zc-docs-1202b`，分支 `zc/docs-1202b`，日志前缀 `dcb`。
