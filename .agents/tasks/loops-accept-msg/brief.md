# loops-accept-msg lane brief

Desktop L4 batch (`.agents/tasks/desktop-l4-rc3/progress.md`) defect 1. Repo
main at `2818d130`.

## Defect

`MESSAGES.board`（src/loops/tools.ts）教人打 `/loops accept u-…`（entry id），
而命令只认 `lp-…`（src/loops/commands.ts:25 一带）——照板面消息原样输入得到
用法错误。桌面实证在 desktop-l4-rc3 的检查 2。

## Task

1. 实读两处的现行语义：`/loops accept` 两步命令到底认什么 id（proposal 记录
   id），`loop_propose` 之后板面与投影各拿得到什么 id。找出消息文本与命令解析
   从哪一刻起分叉（git log 两侧）。
2. 根上修：板面消息教的一定是命令真实认的形式。若 proposal 在不同面上有两个
   合法 id（entry id 与 proposal id），先判定哪一个是该给人看的，统一到一侧；
   不做「两个都收」的宽容解析，除非实读证明两步窗核对本来就按双 id 记账。
3. L2 钉住消息文本与命令解析的一致（照消息原文走一遍两步 accept 的替身用例）；
   涉及的现有 spec 同步改。docs 若有提到 id 形式的地方（ORCHESTRATION §18.7
   的 /loops 段）同批核一遍。
4. 门禁全绿 + 全量探针 ≥620/620（地板不动）。

## Discipline (non-negotiable)

- Worktree `.worktrees/loops-accmsg -b loops-accmsg`（junction 主检出
  node_modules，退役先 rmdir）；门禁日志写主检出 `.llm/logs/lam-*.log`，退出码
  直传；棘轮 69/18/1；探针锁 runner 自管、绝不手动删锁、跑前清
  GIT_CONFIG_COUNT/GIT_CONFIG_KEY_0/GIT_CONFIG_VALUE_0；分支推 origin
  （https_proxy=http://127.0.0.1:7890），不推 main 不合并 main。
- 不碰 .worktrees/ablation-trial、.worktrees/comms-split；不碰主检出跟踪文件；
  不碰人的 ~/.dsh；不碰桌面；不碰人的鼠标键盘。
- 进度记 .agents/tasks/loops-accept-msg/progress.md 随分支提交；文件与 commit
  零人设零语气词。一件事一个提交。
