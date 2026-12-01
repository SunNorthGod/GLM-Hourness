# quota-circle 运行记录（task-6，2026-11-21）

任务：task-6「GLM 按钮圆圈与大图」。车道 hz/task-6，worktree
`.worktrees/hz-task-6`。数据通路与检查方式经主 Agent 拍板（ask_main 回话）：
通路 A——客户端从 hournessMemory 投影 userJournal 推导 `<userHome>`，
workspaceFiles 有界读 `audit/usage.jsonl` 尾部取 GLM 用量事实，
quotaRateOf/quotaEnduranceOf 在客户端跑，读不到如实「待数据」；检查按 rc3-ui
先例（新 spec 进 tests/ 挂 test:3＋免锁隔离实例桌面点验），不改
scripts/probe。

## 决策与依据

- 环色档只用 GLM_LOOP_DEFAULTS 里 `glm:quota-low` 一张表（usedPercent 80、
  exhaustsWithinMinutes 60），不立第二张阈值表。
- 判定档（撑不到/用太少）由本车道定：exhaustPercent 100、lightPercent 50，
  注释在 ui/src/glm-quota.ts。
- 用量事实读界：整读、由 workspaceFiles 的整读上限（32 MiB）兜底（判定只数
  窗口期内的记录，旧行只花解析）；只读；读失败、空、格式不符一律「待数据」，
  不刷屏。
- /glm-status 挂载即读一次（每次应用运行一次，与首次打开共享 statusRead），
  走宿主 60 秒缓存，不新增上游请求。
- UI 编译链去 Node 化（主 Agent 照准的越界一行修复）：ui/src 值引用
  src/shared/quota.ts（共享判定）后，pricing.ts 的
  `import type { ServiceLookup } from './dsh-min.ts'` 把 dsh-min 的
  `node:crypto` 拽进 ui/tsconfig（types: []）的编译，TS2307 唯一错；
  改从 './cordis-min.ts' 取（dsh-min 本就是 re-export，语义零变化）。
  后续任何 UI 值引用 src 文件都会撞同一堵墙：链上文件必须无 Node 内建导入，
  node 依赖走 dsh-min 的文件只能被宿主侧引用。单列 commit。

## 桌面点验（免锁隔离实例，rc5 配方）

- 配方来源：`.worktrees/hz-task-1/.agents/tasks/rc5-rebaseline/scratch/`
  （setup.mjs / start.ps1 / check.mjs / teardown.mjs），教训 L-50b06d
  （截图挂起：bringToFront＋超时，挂起跳过标注）、L-d06090（合成鼠标点不动
  改 Runtime.evaluate 的 element.click()）。
- 起前核对：进程表无本车道标记实例、CDP 端口 9383 空闲。

### 本车道发现的点验配方增补（记给下一批桌面批次）

1. **rc.5 onboarding 覆盖层等待窗口可见**：欢迎层的继续按钮在
   `document.hidden` 时 `disabled`——窗口被其他窗口遮挡时一切点击形态
   （el.click / mouse 序列 / pointer 序列 / CDP 真鼠标）都无效。本车道在
   check.mjs 里对**本车道自己的实例窗口**（按命令行标记＋独立
   user-data-dir 识别，从不碰主人的主实例）做 Win32
   SetWindowPos(HWND_TOPMOST)＋SetForegroundWindow 后再点。**2026-11-21
   18:59 主 Agent 传令立即停止：主人报告鼠标键盘被碰**——TOPMOST 抢了主人
   焦点。该做法按主 Agent 指令废弃：下一批桌面批次应改用不抢焦点的方案
   （例如把实例窗口挪到屏幕边缘并只在点击瞬间短暂 raise，或改走
   headless 能覆盖的路径），本车道未再验证。
2. **dock 圆钮在会话视图才挂载**：空白会话是开场屏（无 dock）；rc3-ui 的
   dock 证据也是发过一条消息后的会话内。check.mjs 用 insertText → reload
   （草稿进应用态）→ 信任 Enter 的配方发一条短消息（真实 GLM flash 调用，
   本车道共消耗约 5 次小调用）。
3. **用量事实字段名**：usage.jsonl 的 TokenUsage 是 lm-min 词表
   （`inputTokens/outputTokens/cacheReadTokens/totalTokens`），不是
   dsh.ts 里 session 投影的 `uncachedInputTokens` 词表。
4. **客户端读用户级流水必须把 `remote.workspaceFiles` 列进 inject**
   （L-86a26e 的整链规则；只声明根 `remote` 会在取属性时报
   without inject）。
5. **scratch 凭证副本要保持可写（0644）**：/glm-logout 删除该文件；只读
   副本让登出静默失败、环永远到不了「待数据」态。

### 已完成的点验证据（停止令之前；shots 与 shots/data-state/）

- 登录态：GLM 按钮双环渲染（外圈 5 小时、内圈周），挂载自动读数后
  title「额度：5 小时已用 54%，每周已用 69%」，弧长与余量一致、颜色为
  正常档；对话框大图四行俱全（已用/余量、重置、预估、结论），结论为真实
  共享判定——「撑得到：…约 63%」「撑不到：…约 101%」（weekly，
  exhaustPercent 100 命中）；窄 dock（480px）与宽窗（1400px）两形态
  label『GLM』宽 63px、无横向溢出；控制台错误仅已知环境噪声（9231
  ingest 断连）。
- 未登录态：双环退化为两道灰轨（arcs 0）、title「额度：未登录 GLM」，
  对话框显示「额度：未登录 GLM；运行 /glm-login」——「待数据」态成立。
- **点验整体标注：随下一批桌面批次，等主 Agent 安排**。停止令后本车道
  未再进行任何桌面/CDP 交互；隔离实例已杀净（进程 0 残留、9383 端口
  释放），scratch home 留在
  `%TEMP%\glm-hourness-qc-20261121T1710`（按 rc5 纪律不删用户数据目录）。
- 证据边界：logout 走对话框的双击确认在本环境始终未生效（凭证删除由
  脚本等价完成），登出链路的 UI 层验证留给下一批。

## 写域越界修复（均经主 Agent ask_main 照准，单列/说明见提交）

- `src/shared/pricing.ts`：ServiceLookup 改从 './cordis-min.ts' 取
  （UI 编译链去 Node 化最小修复，见上文）。
- `scripts/packages.mjs`：glm 包 client.sources 登记
  'ui/src/glm-quota.ts'（preflight 目录表的既定流程）。
