# guard-sig-canonical lane brief

Desktop L4 batch (`.agents/tasks/desktop-l4-ug/progress.md`) defect 1. Repo
main at `826422cd`.

## Defect

`src/guard/request.ts:57-63` — the request release signature. Documentation
says canonical JSON; the implementation spreads the args object
(order-preserving) and stringifies. A model retry with the SAME parameters
but reordered keys produces a different signature → the approval is not
consumed, the retry is booked as a new request (desktop evidence: r-6jzanzjf
approved via chat, reordered retry r-o3ri536p treated as a new ask; original
key order consumed fine).

## Task

1. 实读 `signatureOf` 与它的文档、批准消耗的比对点（`src/guard/request.ts`、
   `request-service.ts` 的 markInUse/consume），把键序敏感的整个面找全（签名
   输入还有哪些字段拼进串、有没有别的同类拼接）。
2. 根修：签名输入按文档做成 canonical（递归键排序或只取白名单字段的固定
   顺序——按设计的本意选，canonical JSON 是写明的契约）。注意别把「不同参数
   就该是新申报」的语义改坏：canonical 化只消除键序这一种无关差异。
3. L2 钉住：同参数不同键序的同签名消耗一次放行；不同参数仍是不同申报。
   旧账兼容：内存账本重启即清（设计 §5.6），无迁移问题，写明即可。
4. 门禁全绿 + 全量探针 ≥624/624。

## Discipline (non-negotiable)

- Worktree `.worktrees/guard-sig -b guard-sig`（junction 主检出 node_modules，
  退役先拆）；门禁日志写主检出 `.llm/logs/gs-*.log`，退出码直传；棘轮
  69/18/1；探针锁 runner 自管、绝不手动删锁、跑前清 GIT_CONFIG_*。
- 分支推 origin（`https_proxy=http://127.0.0.1:7890`）；不推 main 不合并
  main；不碰 `.worktrees/ablation-trial`、`.worktrees/comms-split`；不碰主检
  出跟踪文件；不碰桌面；不碰人的鼠标键盘与 `~/.dsh`。
- 进度记 `.agents/tasks/guard-sig-canonical/progress.md` 随分支提交；文件与
  commit 零人设零语气词。一件事一个提交。
