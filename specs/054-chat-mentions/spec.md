# Feature Specification: Chat 提及子系统职责归位

**Feature Branch**: `feature/refactor-054-chat-mentions`
**Created**: 2026-11-27
**Status**: Specified
**Input**: 承接 039 全仓职责重构，把 `lib/chat-utils.ts` 中唯一的 `@/#/$/~/` 提及子系统（约 857 行）原文归位到 `lib/chat/mentions.ts`；保持全部既有导出名、解析结果、建议顺序与 i18n 文案。

## Baseline & Scope

- **代码基线**：`d6fde452d23f91460fd79c8cc72d38beabcc1ec1`（本地 Master-2，053 集成后），从该提交建独立 worktree；开始时 clean。
- **所属阶段**：本地全开放版前端的行为保持结构重构，不增加采集或外发能力。
- **覆盖模块**：`apps/screenpipe-app-tauri/lib/chat-utils.ts`（1256 行）。该文件现有四个并列职责：
  1. 注入内容/标题过滤（`isInjectedTitleSourcePrompt` 等，39–121）；
  2. chat prefill 与跨窗口投递（`ChatPrefillData`、`waitForChatReady`、`showChatWithPrefill` 等，123–337）；
  3. shortcut 展示（`formatShortcutDisplay`，339–397）；
  4. `@MENTION SYSTEM`（400–1256，含时间范围解析、`parseMentions`、app/tag/skill/command 建议与 composer 引用）。

  本片只把第 4 组（连同其专属 import）原文迁入 `lib/chat/mentions.ts`；`chat-utils.ts` 保留前三组，并以显式 `export` / `export type` 逐名重导出原提及导出。
- **来源与前序规格**：039 研究 `14b02b63481333ee5e86ba80f3468052b4eec810`；`docs/refactoring/queue.json` 中 C041 的 `slice.scope`；047 为同类前端"父文件显式重导出"先例。
- **已确认决定**：头段与尾段双向零引用（已静态核验：头段 28 个顶层定义无一出现在尾段，尾段 25 个导出无一出现在头段）；尾段零 `import` 语句；`msg`、`englishUiMessage`、`UiMessage`、`BUILTIN_COMPOSER_COMMANDS`、`ComposerCommandId` 只被尾段使用，随迁；`emit`、`listen`、`getCurrentWindow`、`commands`、`useChatStore` 只被头段使用，留在父文件。因此切点是干净的单向依赖，不需要放宽可见性或新增抽象。
- **待定事项**：无影响范围的关键歧义。若机械迁移后 `bun run typecheck` 或四组测试出现任何差异，先报告并保留失败日志，不改产品行为去凑通过。
- **非目标**：不改任何解析规则、正则、时间边界、建议排序、去重、标签文案、i18n key 或 `msg()` 调用；不改调用方、不改测试文件位置与内容；不新增抽象、配置、依赖或测试；不拆第 1–3 组；不动 `lib/composer-commands.ts`、Rust/Tauri 与 `packages/`。不关闭完整 C041 或 039；不改 049–053 材料。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 输入框里的 @ 提及行为完全不变 (Priority: P1)

用户在与 AI 对话的输入框里键入 `@`、`#`、`$`、`~` 或 `/`，看到同样的候选列表、同样的时间范围解析、同样的标签描述；按回车插入的文本与改造前逐字相同。维护者可以在一个文件里找到全部提及解析与建议知识，不必在 prefill 与快捷键代码之间翻找。

**Why this priority**: 提及是聊天主输入路径；任何排序、去重或文案漂移都会直接改变用户看到和发送的内容。
**Independent Test**: 用既有 4 个测试文件（共 80 项）在迁移前后各跑一次，全部通过且用例数不变；`bun run typecheck` 前后均 0 错误；静态核验父文件与子文件导出集合一致。

**Acceptance Scenarios**:

1. **Given** 输入 `@slack`，**When** 取建议，**Then** 返回的 app 建议顺序、`tag`、`description` 与迁移前逐字一致。
2. **Given** 输入 `~last week` 一类时间范围，**When** 解析，**Then** `start`/`end`/`label`/`sourceToken` 与迁移前一致，跨月与跨年边界不变。
3. **Given** 输入含 `$skill` 与 `#tag` 的混合文本，**When** 归一化为模型输入，**Then** `cleanedInput`、`skillReferences`、`context` 与迁移前一致。
4. **Given** 任意原有 `import { … } from "@/lib/chat-utils"` 调用方，**When** 编译，**Then** 不需要改一行即可通过，导入名与类型完全可用。

### Edge Cases

- 空输入、只有触发字符、触发字符在行中/行首/行尾：沿用既有正则与判定，不重解释。
- 时区与本地日界：`startOfLocalDay`/`endOfLocalDay` 原文不动。
- 大小写与别名匹配（`normalizeAppTag`、`APP_MAPPINGS`）：原文不动。
- `/` 命令项携带 `commandId`，属动作而非文本插入：`COMPOSER_COMMAND_SUGGESTIONS` 与 `MentionSuggestion.commandId` 类型保持原样。
- 头段已有的 `listen` import（父文件第 12 行，第 259 行有实际使用）：保持原样，不因迁移顺带删除或新增 lint 处理。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 迁移后 `lib/chat-utils.ts` 仍导出全部 25 个提及导出（9 个 type/interface + 16 个值），名称、种类（`type` 与值）与迁移前一致，调用方零改动。
- **FR-002**: `lib/chat/mentions.ts` 以原文逐字承载 400–1256 行的全部实现，包括 banner 注释、正则、常量表与函数体；除文件头三行与 import 区外不得改写。
- **FR-003**: 父文件对提及导出的保留方式为逐名显式 `export { … } from "./chat/mentions"` 与 `export type { … } from "./chat/mentions"`；禁止 `export *`。
- **FR-004**: 父文件保留第 1–3 组职责的字节不变（除 import 区必要的增删），`formatShortcutDisplay` 与 prefill/注入过滤函数签名不变。
- **FR-005**: 迁移不改变任何解析结果、建议顺序、去重、文案与 i18n 调用点；`msg()` 与 `englishUiMessage` 的调用位置数量不变。
- **FR-006**: 四个既有测试文件（`lib/chat-utils.test.ts`、`lib/__tests__/chat-utils.test.ts`、`lib/__tests__/chat-utils-title-filter.test.ts`、`components/__tests__/global-chat-mentions.test.ts`）字节不变，80 项全部通过。
- **FR-007**: `bun run typecheck`（`tsc --noEmit`）在迁移前后均 0 错误；全仓对 `@/lib/chat-utils` 的 43 处导入路径不变。
- **FR-008**: 生产改动只涉及两个路径：`lib/chat-utils.ts`（修改）与 `lib/chat/mentions.ts`（新增）。其余源码、测试、配置与 049–053 材料保持原字节。
- **FR-009**: 不新增 `export *`、不新增 barrel 文件、不新增依赖、不新增测试；`gt.config.json` 的 `lib/**` 覆盖已包含新文件，不产生新的受跟踪 localization 产物。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 导出面 | `chat-utils.ts` 导出 25 个提及符号，43 个文件从该路径导入 | 符号改由 `lib/chat/mentions.ts` 定义，父文件逐名重导出 | 导入名、`type` 种类、路径全部不变 |
| 提及实现 | 400–1256 行，含 `parseMentions`、`normalizeComposerMentionsForModel`、4 组 suggestion builder、`filterMentionSuggestions` | 原文迁入私有目录文件 | 逐字搬运，不改逻辑与注释语言 |
| 父文件其余职责 | 注入/标题过滤、prefill/跨窗口投递、shortcut 展示 | 留在父文件 | 除 import 区外字节不变 |
| import 归属 | `msg`/`englishUiMessage`/`UiMessage`/`BUILTIN_COMPOSER_COMMANDS`/`ComposerCommandId` 仅尾段使用 | 随尾段迁走 | 父文件不再保留这些 import |
| 测试面 | 4 文件 80 项，静态通过 | 同 4 文件同 80 项 | 测试文件不改、不移动 |

### Migration & Recovery Boundaries

- **保留与迁移**：只移动 TypeScript 源码，不迁移用户数据、配置、localization 产物或历史记录。
- **恢复要求**：迁移是纯文本搬运，`git checkout -- lib/chat-utils.ts && rm lib/chat/mentions.ts` 即可完整回退；迁移失败时保留工作区原文，不用改写测试或类型来掩盖差异。
- **数据保护**：不触碰聊天记录、用户库、设置文件或任何运行时状态。
- **安全边界**：不改变权限、网络、凭据或 PII 处理；不新增后台工作；本片不涉及录制写入路径。

### Key Entities

- **提及（mention）**：以 `@`/`#`/`$`/`~`/`/` 触发的一段文本及其解析结果（时间范围、内容类型、app、tag、skill、command）。
- **建议项（MentionSuggestion）**：候选项，含 `tag`、`description`、`category`，`/` 项另有 `commandId`。
- **模型输入上下文（ComposerMentionContext）**：归一化后交给模型的时间范围、skill 引用与标签集合。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 迁移前后各跑一次同一组 4 个测试文件，均为 80 passed / 0 failed，测试文件字节不变（FR-006）。
- **SC-002**: 迁移前后 `bun run typecheck` 各一次 exit 0、0 错误（FR-007）。
- **SC-003**: 父文件导出集合与迁移前逐名相等（25 项，含种类），且不含 `export *`；子文件不含父文件第 1–3 组的任何定义（FR-001、FR-003、FR-004）。
- **SC-004**: 生产 diff 仅两个路径，其余全部固定；全仓 43 处 `@/lib/chat-utils` 导入路径零改动（FR-008、FR-009）。
- **SC-005**: 证据逐项区分运行通过、未运行与阻塞；只登记局部实施/验收/集成，不把 C041 完整候选或 039 写成已完成。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md`；冻结 manifest 与独占日志在 `evidence/`。
- **对应关系**：FR-002/005 由子文件全文核验与 `msg()`/`englishUiMessage` 调用点计数承接；FR-001/003/004 由父文件导出集合与字节核验承接；FR-006/007 由两轮 vitest 与两次 typecheck 承接；FR-008/009 由固定文件 hash 与 `gt.config.json` 核验承接；SC-005 由逐 Task 提交与日志审计承接。
- **环境要求**：bun 1.4.4 与 `apps/screenpipe-app-tauri/node_modules`（复用既有安装，不下载）；vitest 以 `--no-cache` 单轮运行；临时 `TMPDIR`；Seatbelt 禁网；不读取真实用户数据、凭据或 Keychains。
- **完成条件**：适用检查真实运行并记录版本、命令、退出码与范围；冻结后不改 runner/manifest/固定文件。T001 before 成功立即独立 commit，T002 after 成功立即独立 commit；集成与总账另核，不 push 或安装。

## Assumptions

- 静态核验已确认头尾两段双向零引用、尾段零 `import`，因此切点是单向依赖；实际编译与测试由 after 证据确认，不以假设代替运行。
- 43 个调用方全部经由 `@/lib/chat-utils` 或相对路径导入，无 `import * as` 与 `require`，因此显式重导出足以保持兼容。
- `lib/chat/` 已有大量同目录模块与相对导入先例，新文件沿用该布局，不引入新目录约定。
- 本片不改变用户可见行为，所以不改 `docs/features/` 功能说明；只更新 SDD 与独立重构总账。App/native、E2E、Windows/Linux 与真实聊天会话保持 not-run。
