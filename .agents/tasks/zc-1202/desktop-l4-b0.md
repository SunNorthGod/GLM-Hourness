# 桌面 L4 第二批的可行性探针：不开输入合成能不能起一个回合（desktop-l4-b0）

第二批桌面项（真实读图、主 Agent 流程条、`/wish` 访谈、`schedule_edit` 形状、nowait、冷会话到点投递）都要在隔离实例里起模型回合。DEVELOPMENT §1.1 的 L4 行把 composer 归给了无头探针，依据是「composer 注入实测进不了应用状态（rc.5）」加 `Input.insertText` 被规则硬拦。本探针只回答一个问题：**只走页面内 DOM 接口，能不能把一句话送进会话并起一个回合。** 不需要登录、不发真实模型请求（没有凭证，回合会失败，失败本身就是要看的信号之一）。零代码改动。

红线、工具、收尾与第一批任务书 `.agents/tasks/zc-1202/desktop-l4-a.md` 完全相同，逐条照做；工具直接复用 `.llm/desktop-l4-a/` 的（cdp.mjs、setup-l4a.mjs、start.ps1、show-main-window.ps1、move-window.ps1、raise-window.ps1、restore-window.ps1、check32770.ps1）。scratch 用新的根目录（别动 `%TEMP%\glm-hourness-l4a-20261202`，它是第一批记录的事实源），profile 不复制任何凭证。

## 要试的路（按顺序，每条记成或不成与依据）

在一个新会话里，先 `el.focus()` 让 composer 拿到页面内焦点（这不是系统焦点），再：

1. **contenteditable 的 `document.execCommand('insertText', false, text)`**——浏览器自己的编辑命令，会真的改 DOM 并触发 `input` 事件，React 的受控输入通常接得住。
2. composer 是 `textarea` 或 `input` 时：用原型上的原生 setter 写 `value`，再 `dispatchEvent(new Event('input', {bubbles: true}))`——React 的值追踪器认这一种。
3. 都不进应用状态时，试 `dispatchEvent(new InputEvent('beforeinput', {inputType: 'insertText', data: text, bubbles: true, cancelable: true}))`，看应用自己有没有处理。

文本进入 composer 的判据不是 DOM 里有字，而是**应用状态里有字**：发送按钮从禁用变成可用（或它的 `aria-disabled` 变假）。然后 `el.click()` 发送按钮（不按 Enter）。再记：

- 会话流里出现这条用户消息（文本逐字）；
- 回合开始：出现助手消息或出错卡片（没有凭证时预期是鉴权失败——记下卡片上的字与控制台里的错误种类，这一条顺手就是「拿不到项目令牌时失败即停的界面呈现」，HANDOFF §5 第 26 条列为只在 L2 覆盖的路径）；
- composer 清空、发送按钮回到禁用。

每条路试完重开一个新会话，避免上一条的残留影响判断。`document.hidden` 为真时先试一次，不行就把窗口挪到屏上（第一批的 `show-main-window.ps1` 做法）再试一次，两次分别记。

## 不做

- 不用任何 CDP `Input.*`、不用 `Page.bringToFront`、不用系统级输入；
- 不复制凭证、不读 `~/.dsh`、不碰人的实例；主检出里只写 `.agents/tasks/desktop-l4-b0/` 与 `.llm/desktop-l4-b0/`；不 build、不测试。

## 记录与交回

`.agents/tasks/desktop-l4-b0/progress.md`：每条路的脚本、判据读数（发送按钮状态前后、会话流里有没有这条消息、出错卡片的字）、hidden 与在屏两种条件各一次的结果；收尾同第一批（一次 `Browser.close`、锁释放、进程 0 残留）。交回报告一句话回答「能不能起回合」，再给成的那条路的最小脚本片段与不成的那些的原因。
