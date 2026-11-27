# Implementation Plan: Chat 提及子系统职责归位

**Branch**: `feature/refactor-054-chat-mentions` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)
**Input**: `specs/054-chat-mentions/spec.md`
**代码基线**: `d6fde452d23f91460fd79c8cc72d38beabcc1ec1`；与 spec 相同，尚无产品 diff。

## Summary

把 `apps/screenpipe-app-tauri/lib/chat-utils.ts` 第 400–1256 行的 `@MENTION SYSTEM` 原文逐字迁入新建 `apps/screenpipe-app-tauri/lib/chat/mentions.ts`，父文件用逐名显式 `export`/`export type` 重导出全部 25 个旧提及导出，保留注入过滤、prefill 投递与 shortcut 三组职责。先冻结 4 个测试文件 80 项与父文件导出面，再机械搬运，两个 Task 逐个提交。

## Technical Context

- **模块与路径**：`apps/screenpipe-app-tauri/lib/chat-utils.ts`（改）、`apps/screenpipe-app-tauri/lib/chat/mentions.ts`（新增）。
- **语言与工具链**：TypeScript（`strict`，`moduleResolution: bundler`，`paths: {"@/*": ["./*"]}`）；vitest 1.6.1 + jsdom；bun 1.4.4 只用于包管理脚本，本片不新增依赖。
- **依赖复用**：`apps/screenpipe-app-tauri/node_modules` 已存在（2026-11-24 安装，1.5 GiB，`bun.lock` 与基线一致）。worktree 内以符号链接指向它，不执行 `bun install`、不下载。vitest 与 tsc 均从该目录调用。
- **Interface**：父文件对外导出面逐名不变——9 个类型/接口（`ParsedMentions`、`ParseMentionsOptions`、`ComposerTimeRangeContext`、`ComposerSkillReference`、`ComposerMentionContext`、`NormalizeComposerMentionsOptions`、`MentionSuggestion`、`MentionTrigger`、`FilterMentionSuggestionsOptions`）与 16 个值（`normalizeComposerMentionsForModel`、`parseMentions`、`mentionSuggestionIdentity`、`resolvePinnedMentionIndex`、`buildChatMentionSuggestions`、`skillMentionKey`、`buildComposerSkillReferences`、`buildSkillMentionSuggestions`、`TIME_RANGE_MENTION_SUGGESTIONS`、`normalizeAppTag`、`buildAppMentionSuggestions`、`buildTagMentionSuggestions`、`COMPOSER_COMMAND_SUGGESTIONS`、`findComposerMention`、`replaceComposerMentionAtCursor`、`filterMentionSuggestions`）；另有既有的 `export type { ComposerCommandId }` 行原样保留。
- **调用方**：43 个文件从 `@/lib/chat-utils`（或相对路径）导入，其中提及符号的调用方为 `use-chat-mentions.ts`、`use-pi-send-transport.ts`、`standalone-chat.tsx`、`pi-types.ts`、`use-split-chat-actions.ts`、`global-chat-mentions.test.ts` 等；无 `import * as`，无 `require`。全部零改动。
- **数据与部署**：无 schema、migration、部署变化；不读写用户数据。
- **验证工具**：本片独立 Python runner（`scripts/checks.py`）做静态核验与固定文件 hash；测试与类型检查调用既有 vitest/tsc。不改 047–053 的任何材料或 runner。
- **性能与资源约束**：无新增运行时开销；迁移只改变模块解析位置。不新设性能 SLA。

## Constitution Check

规划前与设计完成后两次自查结论相同，无原则偏离。

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围/基线/授权 | spec 固定 SHA 与两个产品路径；整轮授权只覆盖行为保持、本地 Task 提交与有界 no-ff |
| 复用/兼容/恢复 | 逐名显式重导出，调用方零改动；不引入 barrel 或 `export *` |
| 录制/单writer/隐私/资源 | 本片纯前端模块归位，不触碰录制、SQLite、网络与凭据路径 |
| 本地 eval/平台 | 既有 node_modules、禁网、临时 TMPDIR；E2E/App native 明确 not-run |
| 需求/任务/验收 | T001 冻结 80 项与导出面；T002 同组 after；局部状态不提高完整候选 |

## Project Structure

### Documentation

`specs/054-chat-mentions/` 仅 spec、plan、tasks、quality checklist、quickstart、acceptance、`scripts/checks.py` 与 `evidence/`。无新数据模型或外部合同，不生成 research/data-model/contracts 空壳。

### Source Code

| 路径 | 操作 | 责任与影响 |
|---|---|---|
| `apps/screenpipe-app-tauri/lib/chat-utils.ts` | T002 删第 400–1256 行、改 import 区、加重导出 | 保留三行 header、注入过滤、prefill、shortcut；不再直接定义提及符号 |
| `apps/screenpipe-app-tauri/lib/chat/mentions.ts` | T002 新增 | 三行 header + 5 项 import + 原提及段全文 |
| 4 个既有测试文件 | 不改 | 字节固定，作为前后同名验收 |
| 43 个 caller | 不改 | 路径与符号全部保持 |

## Implementation & Dependencies

### 结构判断与替代

`chat-utils.ts` 的四组职责里，只有提及子系统具备单向边界：头段 28 个顶层定义无一出现在尾段，尾段 25 个导出无一出现在头段，尾段零 `import`。其余三组彼此共享 `emit`/`getCurrentWindow`/`commands`/`useChatStore`，拆开需要额外 import 搬运而无收益。删除拟集中 Module 后，时间范围解析、app 映射表、建议排序与去重知识仍须分散回 prefill 文件，因此不是 pass-through；本片只改善 Locality，不宣称 Interface 缩小。

拒绝的替代：把 `chat-utils.ts` 整体改名或拆成三个文件会改动 43 个调用方路径；建 `lib/chat/index.ts` barrel 属于新增 Interface；把提及符号改为从新文件直接导入需要改 6 个调用方文件，收益是少一层重导出但增加 diff 面。

### T001：冻结导出面与 80 项 before

runner 子命令：

| 子命令 | 作用 |
|---|---|
| `self-check` | 校验四个唯一 marker、可逆还原、导出集合提取、日志格式拒绝逻辑 |
| `baseline` | 断言 branch=`feature/refactor-054-chat-mentions`、HEAD=`d6fde452d`、`lib/chat-utils.ts` blob=`0c35cfb37d2ddfbee1e1a922678d334d3c35009b`；运行 typecheck + 4 文件测试；固定文件清单 hash |
| `freeze` | 单次生成 `evidence/manifest.json`：父文件完整原文、expected 父/子全文、25 项导出名单（含种类）、80 项测试全名、固定文件 hash、runner SHA；拒绝重冻 |
| `before <log>` | 在同一环境重跑 typecheck + 4 文件测试，独占日志 |
| `audit-log <log>` | 只读审计：文件名顺序、80 项全名、唯一 RESULT、无 Traceback/FAILED |

**marker（各唯一）**：

1. `// @MENTION SYSTEM - Time, Content Type, and App filters` —— 尾段起点，向前含其上一行 `// ====…` 分节线与其后一个空行；
2. `// MENTION SUGGESTIONS for autocomplete dropdown` —— 尾段内部二级分节，仅用于校验完整性；
3. `import { msg } from "gt-react";` —— 尾段专属 import 组起点；
4. `export type { ComposerCommandId } from "@/lib/composer-commands";` —— 父文件既有 re-export 行，迁移后保留位置不变。

**切点精确定义**：父文件保留第 1–398 行（含第 397 行 `}` 与第 398 行空行），第 399 行空行起至文件末（858 行，含末尾换行）整体迁出。父文件新内容 = 第 1–398 行 + 空行 + 重导出块；子文件 = 三行 header + 空行 + import 块 + 空行 + 迁移段。

**子文件 import 块**（仅 5 项，均为尾段实际使用）：

```ts
import { msg } from "gt-react";
import { englishUiMessage, type UiMessage } from "@/lib/i18n/message";
import {
  BUILTIN_COMPOSER_COMMANDS,
  type ComposerCommandId,
} from "@/lib/composer-commands";
```

**父文件 import 区**：删除 `msg`、`englishUiMessage`/`UiMessage`、`BUILTIN_COMPOSER_COMMANDS`/`ComposerCommandId` 两个 import 语句；保留 `emit, listen`、`getCurrentWindow`、`commands`、`useChatStore` 与既有 `export type { ComposerCommandId } from "@/lib/composer-commands";` 行。

**固定文件集合**：`apps/screenpipe-app-tauri` 下全部已跟踪 `lib/**/*.ts(x)`（排除 `lib/chat-utils.ts` 与新增 `lib/chat/mentions.ts`）、4 个测试文件、`tsconfig.json`、`vitest.config.ts`、`vitest.setup.ts`、`package.json`、`bun.lock`、`../../gt.config.json`；`components/` 下 43 个 caller 中属于 components 的 30 个文件；`specs/049-*`–`specs/053-*` 全部已跟踪材料。

**测试名单（80 项，4 文件）**：

| 文件 | 项数 |
|---|---|
| `lib/chat-utils.test.ts` | 21 |
| `lib/__tests__/chat-utils.test.ts` | 6 |
| `lib/__tests__/chat-utils-title-filter.test.ts` | 13 |
| `components/__tests__/global-chat-mentions.test.ts` | 40 |

命令为 `node node_modules/vitest/vitest.mjs run --no-cache --config vitest.config.ts --reporter=json --outputFile=<tmp>/r.json <4 文件>`，再以 JSON 校验 `numTotalTests==80`、`numFailedTests==0`、`numPendingTests==0` 与逐文件项数。`tsc --noEmit` 单独一次 exit 0。Seatbelt 禁网、临时 `TMPDIR`、显式 env 白名单；不设 `HOME` 改写（node 需要 `~/.nvm`），只禁网络与真实 Keychains。

冻结后不改 runner、manifest、测试或固定文件，立即提交 T001（同时写 acceptance，不伪填自身 SHA）。

### T002：原文归位与同组 after

按 manifest 的 expected 全文写两个文件，不手改任何提及逻辑、注释或格式化。随后 `verify` → `after` → `audit-log` → `git diff --check`，全部通过后更新 acceptance/tasks 并立即提交 T002。

`verify` 断言：父/子文件全文与 manifest 逐字相等；25 项导出名单与种类相等；父文件不含 `export *`；父文件不再出现 `msg(`、`englishUiMessage`、`BUILTIN_COMPOSER_COMMANDS`；子文件不含头段任何定义名；固定文件零漂移；`git diff --name-only BASE -- apps packages crates` 仅两个路径。

## Migration & Recovery

无用户数据、配置或部署迁移。回退方式：`git checkout -- apps/screenpipe-app-tauri/lib/chat-utils.ts` 并删除 `lib/chat/mentions.ts`。迁移失败时保留失败日志与未完成标记，不改测试或类型去凑通过。

## Validation Plan

所有命令由 Python subprocess 显式 `cwd=<本片绝对根>` 启动；不依赖默认 shell cwd。

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期结果 | 证据 |
|---|---|---|---|---|
| FR-001..009 | `python3 -I -B specs/054-chat-mentions/scripts/checks.py self-check` | 原实现 | marker/可逆/导出提取/拒绝伪输出自检通过 | acceptance |
| 基线 | 同 runner `baseline specs/054-chat-mentions/evidence/baseline.log` | 原实现 | branch/HEAD/blob 正确，typecheck 0 错误，80 项通过 | baseline.log |
| 冻结 | 同 runner `freeze` | 原完整父文件与固定集合 | manifest 只创建一次，拒绝覆盖 | manifest.json |
| FR-006/007 | 同 runner `before specs/054-chat-mentions/evidence/before.log` | 原实现 | typecheck exit 0；80 passed / 0 failed / 0 pending | before.log |
| FR-001/003/004/008 | 同 runner `verify` | 两目标全文、固定文件 | 精确匹配、导出面相等、固定文件无漂移 | acceptance |
| FR-002/005 | 同 runner `verify` 内的原文包含与调用点计数 | 父/子全文 | 迁移段在子文件中逐字存在且顺序不变 | acceptance |
| FR-006/007 | 同 runner `after specs/054-chat-mentions/evidence/after.log` | 归位后的实现 | typecheck exit 0；同 80 项通过 | after.log |
| SC-005 | 同 runner `audit-log <before或after绝对日志>` | 只读本片日志 | 完整名单/顺序/唯一 RESULT | acceptance |
| 集成 | 双父/tree/merge-tree/限定路径与主 checkout WIP 状态及 hash | 实际主线，仅 Git/文件 | 产品树与已验收 feature 一致，WIP 不变 | 后续独立登记 |

隔离：`/usr/bin/sandbox-exec` 注入 `(deny network*)` 与 Keychains 拒读；env 只含 `PATH`（node 与系统路径）、`TMPDIR`、`LANG`/`LC_ALL`、`CI=1`；不继承 provider/服务凭据。日志独占 `open('x')`、单句柄。

未运行：App/native、E2E、真实聊天会话与真实模型调用、Windows/Linux、真实用户数据/凭据/PII 链、性能。not-run 不冒充 blocked 或 passed。
