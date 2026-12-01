# loops-sweep-churn lane brief

Desktop L4 batch (`.agents/tasks/desktop-l4-rc3/progress.md`) observation 3.
Repo main at `2818d130`.

## Observation (desktop evidence, scratch rc.3 instance)

持臂/拆臂的拍（beat）上，板对 DSH 提醒的清理失败刷屏：行健康累计
「有 N 条没删」+ 板页出现 16 条重复行；自动化任务页事后无存活孤儿。根因未查。
车道只记录归因（loops 绑定/对账一侧），未修。证据在
`.llm/l4rc3/`（车道目录）与 progress.md。

背景约束（已有定案，不得推翻）：
- 孤儿清理只删绑在本项目持有者会话上的任务（62bb7d7b 的收窄）。
- rc.1/rc.3 契约：edit+expectedUpdatedAt、status 三态、conflict 删了重建
  （`.agents/tasks/schedule-recon/findings.md`）。
- 双板互删洪水已修（HANDOFF §5 第 31 条），本观察是另一个形状：清理失败刷屏
  + 板页重复行，事后无孤儿——疑似「删了但宿主报失败」或「重试风暴」或
  「页面把已删的重复画出来」，三选一先证伪。

## Task

1. 复现：headless 探针或临时 profile 里造持臂→拆臂（改触发、摘除、持有者消
   失各至少一支），抓行健康、journal、metrics loop-* 与 DSH 侧任务列表的逐拍
   序列。桌面证据里的 16 条重复先在复现里对上形状。
2. 根因：实读 src/loops/ 的 bind/reconcile/remove 与 view 组装，把「清理失败
   的 N 条」与「页面重复行」各追到一个判定点。判定这是缺陷还是设计内行为：
   若是缺陷，修在根上（一次拍只报一次、失败要有去向而不是累计刷屏，具体按实
   读定）；若是设计内，写清为什么页面上会出现重复行，在哪一侧该收。
3. L2 钉住复现里的形状；探针地板 ≥620/620；docs（ORCHESTRATION §18.10 相关
   段）与行为同批改。
4. 桌面 L4 批次的这一观察在收口时回注 `.agents/tasks/desktop-l4-rc3/progress.md`
   一行结论（只追加，不改历史）。

## Discipline (non-negotiable)

- Worktree `.worktrees/loops-churn -b loops-churn`（junction 主检出
  node_modules，退役先 rmdir）；门禁日志写主检出 `.llm/logs/lch-*.log`，退出码
  直传；棘轮 69/18/1；探针锁 runner 自管、绝不手动删锁、跑前清
  GIT_CONFIG_COUNT/GIT_CONFIG_KEY_0/GIT_CONFIG_VALUE_0；分支推 origin
  （https_proxy=http://127.0.0.1:7890），不推 main 不合并 main。
- 不碰 .worktrees/ablation-trial、.worktrees/comms-split；不碰主检出跟踪文件；
  不碰人的 ~/.dsh；桌面只许读 desktop-l4-rc3 的证据目录，不开新实例；不碰人
  的鼠标键盘。
- 进度记 .agents/tasks/loops-sweep-churn/progress.md 随分支提交；文件与 commit
  零人设零语气词。一件事一个提交。
