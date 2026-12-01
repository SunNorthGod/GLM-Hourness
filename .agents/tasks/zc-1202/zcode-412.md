# 基线换钉任务书：ZCode 3.17.1 → 4.1.2

先读 `.agents/tasks/zc-1202/common.md`。

## 背景与依据

- 审计：`.agents/tasks/zcode-drift/findings-2026-12-02.md`（装机 = 上游 4.1.2 + 用户
  补丁；502 项逐字条目对 4.1.2 缺 5 项；签名与请求面零漂移；§4 给了跟进方案）。
- 钉点清单：`.agents/tasks/zcode-drift/pin-inventory-2026-12-02.md`（§1 版本钉点
  V1–V12、§3 测试夹具：每一处都带文件:行）。
- 决定：编排方按人 2026-12-02 的委托（「还有zcode最近也更了不少，新模型也上了。
  你记得追」「下面你就自己推进就好了，不用等我」）把基线钉从 3.17.1 换到 4.1.2。
  依据：漂移只有五句示意与描述文本，请求形状没动，现在换最稳；GLM-5.4 随 4.x 一
  起发，留在旧文本上谈不上追新模型。这是按委托做的决定，人可推翻——所以每一笔都
  要能单独回退。
- 干净的上游副本已放好：`reference/zcode-4.1.2/zcode.cjs`（15,913,634 字节，
  MD5 `bb2138d2d0b5806a5a96fe6a4b4dd47b`，来源是装机目录里的 `orig-4120.bak`，审
  计已与安装器抽取件对过 MD5）。开工先自己核一遍 MD5。`reference/` 不入库，工作树
  经 `scripts/reference-dir.mjs` 读主检出的那一份。

## 要做（一件事一个提交）

1. **逐字镜像五项**（审计 §2 有新旧原文）。每一项都要判「跟 / 不跟」，依据是这句
   话在 DSH 上成不成立，不只做文本替换：
   - `src/toolsearch/zcode-text.ts` 两处例句（TodoWrite → TaskStop）：跟。
   - `src/glm-prompt/zcode-tool-text.ts` 的 Read 二进制句、`BASH_WORKDIR_LINE`、
     `BASH_BACKGROUND_LINE`：实读 DSH 的 shell 与读文件工具的现行行为（装机运行时
     0.2.2-rc.5 的导出在 `%LOCALAPPDATA%\Programs\DeepSeek Harness\resources\`，
     只读抽取到 `%TEMP%`；更早的导出在 `reference/dsh-desktop-*`）——工作目录跨调用
     是否保留、前台 `sleep` 怎么处理、`run_in_background` 的通知形状。成立即跟；
     不成立的那一句不跟（不发这一句，照「Command output 一行在 DSH 上不成立」的先
     例），并把理由写进 `docs/reference/zcode-verbatim.md` 的「不跟 4.1.2 的地方」。
     判断拿不准的，写明证据弱在哪，不硬判。
2. **对照副本换钉**：`scripts/check-verbatim.mjs` 的 `REFERENCE_BUNDLE`、
   `tests/compact-row.spec.ts` 里的副本路径、`src/glm-prompt/verbatim.ts` 头注的
   MD5、`tests/check-verbatim.spec.ts` 等钉着旧路径与旧读数的地方。门禁要报出条目数、
   已知偏差与受检行数（行数会因不跟的句子变少，如实报）。
3. **版本常量**：`src/glm-llm/identity.ts` 的 `ZCODE_APP_VERSION` 改 `'4.1.2'`，连同
   钉着 `3.17.1` 的 spec 断言（审计 §4 W2 列了五个 spec，钉点清单 §3 另有行号）。
   **单独一笔提交**：这个值进签名材料与 OAuth 参数，真网验证由编排方在合入后跑，
   不过就只回退这一笔。
4. **文档与文案整条重写**（旧文本留 git 历史，不叠补丁）：`docs/reference/
   zcode-verbatim.md` 整份（来源分级、钉定定案、「不跟 4.1.2 的地方」、压缩续接原
   文），`tests/design-persona.spec.ts` 里钉着旧节标题的断言，`AGENTS.md` 的基线条
   款（仓库规则，换基线的一部分，编排方授权改这一条），`docs/DESIGN.md` §4.2、§4.8、
   §5.9 的版本陈述，`docs/FACTS.md`（加 4.1.2 的事实行：上游版本轨迹、五句漂移、请
   求面零漂移、目录 revision 47、子代理默认降档、会话特征新增、内置包清单首个基
   线），`docs/HANDOFF.md`、`docs/DEVELOPMENT.md`、`docs/CHARTER.md`、
   `docs/ROADMAP.md`、`README.md`、`THIRD-PARTY-NOTICES.md` 的来源版本，两个包
   `locale/` 里写「ZCode 3.17.1」的行描述。改完 `grep -rn "3\.17\.1"` 在 src、
   packages、scripts、README 里应只剩出处注记。
5. 上游 4.1.2 的新增里本通道不跟的（会话特征 `site_deploy`、`workflow_auto_attempt`、
   思考签名拒绝的新分类串、Bash 的 adb 句），在 FACTS 里记一行「不跟的理由」就够，
   不写代码。

## 不在本车道

- GLM-5.4 进模型目录与子代理默认降档：另一条车道（会改 `models.ts`、`credits.ts`、
  `zcode-wire.ts` 的官方 id 表与 `glm-zcode.spec.ts` 的目录断言——你改 `glm-zcode.
  spec.ts` 时只动 UA 与版本那几处）。
- 真网验证（编排方做）。本车道不发真实模型请求。

## 验证

门禁三道全绿；全量探针一次（探针的 glm 场景里有头序与 UA 的检查，版本串变了可能
要跟着改——按实读改期望，不放宽断言）；棘轮不变；`check-verbatim` 的三个读数写进
报告。

## 工作区

工作树 `.worktrees/zc-zcode-412`，分支 `zc/zcode-412`，日志前缀 `z412`。
