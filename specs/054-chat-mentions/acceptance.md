# 054 Chat 提及子系统局部验收

## 当前状态与基线

- 日期：2026-11-27。
- 分支：`feature/refactor-054-chat-mentions`；worktree：`.claude/worktrees/feature+chat-mentions`。
- 代码基线：`d6fde452d23f91460fd79c8cc72d38beabcc1ec1`，开始时 clean；`lib/chat-utils.ts` blob `0c35cfb37d2ddfbee1e1a922678d334d3c35009b`。
- T001 已完成并本地提交（SHA 见下方提交记录，不在提交内容中自填）。
- 只读 analyze：9 项 FR、5 项 SC 均映射两个串行 Task，无阻断。规格质量 16/16，不表示代码验收。
- T001 只增加 `specs/054-chat-mentions/` 下的 runner、质量清单、quickstart、acceptance 与冻结证据；两个产品路径、43 个 caller、测试文件与 047–053 材料均未改。

## 实施前静态调查（T001 依据）

| 检查 | 结果 |
|---|---|
| 提及段边界 | 父文件第 399 行空行起至文件末（第 400–1256 行为内容，共 858 行含末尾换行）；第 400 行是 `// ====` 分节线，第 401 行是唯一 `// @MENTION SYSTEM - Time, Content Type, and App filters` |
| 头尾交叉引用 | 头段 28 个顶层定义无一出现在尾段；尾段 25 个导出无一出现在头段；尾段零 `import` 语句 |
| 导出面 | 9 个 type/interface + 16 个值 = 25 项 |
| import 归属 | `msg`、`englishUiMessage`、`UiMessage`、`BUILTIN_COMPOSER_COMMANDS`、`ComposerCommandId` 仅尾段使用；`emit`、`listen`、`getCurrentWindow`、`commands`、`useChatStore` 仅头段使用；`listen` 在父文件第 259 行确有使用（并非未用 import） |
| 调用方 | 43 个文件从 `@/lib/chat-utils` 或相对路径导入；无 `import * as`、无 `require` |
| 依赖复用 | `apps/screenpipe-app-tauri/node_modules` 已存在（2026-11-24，1.5 GiB），`bun.lock` 与基线逐字节相同；worktree 以符号链接复用，未执行 `bun install` |

## 已执行的检查（T001）

| 检查 | 命令 | 结果 |
|---|---|---|
| runner 自检 | `python3 -I -B specs/054-chat-mentions/scripts/checks.py self-check` | exit 0：`SELF-CHECK: markers/reversible slice/25 exports/head-tail separation passed` |
| 基线 | 同 runner `baseline specs/054-chat-mentions/evidence/baseline.log` | exit 0：branch/HEAD/blob 断言通过；80 passed / 0 failed / 0 pending；`tsc --noEmit` exit 0；产品 diff 为空 |
| 冻结 | 同 runner `freeze` | exit 0：manifest 单次创建，拒绝重冻；80 项全名 + 1311 个固定文件 + runner SHA |
| 正式 before | 同 runner `before specs/054-chat-mentions/evidence/before.log` | exit 0：同 80 项通过，typecheck 0 错误 |
| 日志审计 | 同 runner `audit-log`（baseline 与 before 各一次） | 两次 exit 0：文件顺序、80 项全名与顺序、唯一 RESULT、无 Traceback/FAILED |

环境：macOS；node v24.19.0；vitest 1.6.1；`/usr/bin/sandbox-exec` 注入 `(deny network*)` 与 Keychains 拒读；临时 `TMPDIR`；env 仅 `PATH`/`TMPDIR`/`LANG`/`LC_ALL`/`CI`/`NO_COLOR`；`--no-cache` 不写共享 vite 缓存。未改写 `HOME`（node 安装位于其下），这是与 047–053 Rust runner 的差异，已在日志 ISOLATION 行注明。

- manifest SHA256 = `33536a99bfb6db41991fbda3e6d8db4854ea20eeb5606710b966b3b7231ace15`
- baseline 日志 SHA256 = `d3cc984873bd27bce3453f9fee3b916c9794eab8fb9c3c1e066d22f40e76ff10`
- before 日志 SHA256 = `a22e3bb600e51a2994f0613294439f71aabbdc3436b245c97277a6cc108b9cf4`
- runner SHA256 = `b7b47a70b73ba612d683878e05bf18b18bf4cf373e331cfbe327432f00f2b581`

冻结前的两次 runner 缺陷由我自己造成，均在测试启动后才发现：

1. 首版 `strip_head_imports` 只删两行 import，遗留第 11 行空行，父文件头部多出一个空行。改为整块删除。
2. 首版日志只写 4 个文件计数，没有 80 项全名，`audit-log` 无法发现用例改名。改为 `CASE: <文件> :: <全名>` 逐条记录并在审计中逐条比对。

两次修正都发生在 `freeze` 之前；`baseline.log` 是重跑后的最终版本，首版日志已删除（当时尚未提交、无历史价值）。

## 未运行与限制

- App/native、E2E、真实聊天会话与真实模型调用均 not-run。
- Windows/Linux、真实用户数据/凭据/PII 链、性能均 not-run。
- `tsc --noEmit` 覆盖 `apps/screenpipe-app-tauri` 的 `include` 集合（排除 `**/__tests__/**` 与 `*.test.*`），测试文件的类型正确性由 vitest 的 esbuild 转译承担，不是 tsc 检查结果。
- 本片只验收 C041 的提及子系统局部；C041 完整候选、`chat-utils.ts` 剩余三组职责与 039 整轮仍未关闭。没有 push、PR、安装、发布或删除 worktree。

## T002 记录

T001 实际提交 SHA：`2500cbdaa02dcf5f28e08ad881a7dd940e7889b4`（提交信息 `test(054): 冻结chat-utils提及子系统80项合同与before`）。

| 检查 | 命令 | 结果 |
|---|---|---|
| 机械写入 | 按 `evidence/manifest.json` 的 `expected_parent` / `expected_child` 原样写出，未手改解析、排序、文案或格式化 | 父文件 16055 字节、子文件 27701 字节 |
| 全文核验 | `python3 -I -B specs/054-chat-mentions/scripts/checks.py verify` | exit 0：`VERIFIED: parent/child 与冻结全文一致；25 项导出面相等；固定文件无漂移；产品仅两路径` |
| 归位后测试 | 同 runner `after specs/054-chat-mentions/evidence/after.log` | exit 0：80 passed / 0 failed / 0 pending；`tsc --noEmit` exit 0 |
| 日志审计 | 同 runner `audit-log`（before 与 after 各一次） | 两次 exit 0：名单/顺序/唯一 RESULT/无失败标记 |
| 空白与冲突 | `git diff --check` | exit 0，无输出 |

- after 日志 SHA256 = `a80cceca7d507dd52f075b7ce5afc71af816ad84db4c4260811defa53367390a`
- 父文件 SHA256 = `8f14945628d638403a4e9f7489cad589d2f4ec6cc3fd1432a5ca05a84f572978`（`git diff --stat`：32 insertions / 860 deletions）
- 子文件 SHA256 = `d087d2eb9342997c0cbe0e8dd4a3d516b862efb9185b24557869efa8689bd255`
- 父文件 import 区：删除 `msg`、`englishUiMessage`/`UiMessage`、`BUILTIN_COMPOSER_COMMANDS`/`ComposerCommandId` 两个 import 语句；`emit, listen`、`getCurrentWindow`、`commands`、`useChatStore` 与既有 `export type { ComposerCommandId }` 行保留原位。
- 冻结后 runner、manifest、测试与固定文件均未改动（`verify` 的 runner SHA 与固定文件 hash 比对通过）。

未验边界同 T001：App/native、E2E、真实聊天会话与模型调用、多平台、真实用户数据/凭据/PII、性能均 not-run。本片只完成 C041 提及子系统局部；`chat-utils.ts` 其余三组职责、C041 完整候选与 039 整轮仍未关闭。
