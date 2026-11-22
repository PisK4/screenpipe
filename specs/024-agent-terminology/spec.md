<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Feature Specification: 术语统一 —— Preset → Agent（破坏性改名）

**Feature Branch**: `feature/agent-terminology`
**Created**: 2026-11-22
**Status**: Draft
**Input**: 用户决策：「Preset 这个词就不要暴露在前端 UI 界面了，最彻底的是把底层的代码也改掉」/「不要再用 Preset 了，我们默认旧版本也是直接破坏性升级也是可以的」/「不需要再保留一个版本周期、旧命令」/「不要兼容旧版本其实是：老数据丢了也无所谓」。

**后续切片**：[023-agent-role-identity](../023-agent-role-identity/spec.md) 依赖本规格完成。

## Baseline & Scope

- **代码基线**：`b9126e439fb1a189e0ec2c297eef4afa602931c8`（`Master-2`）。
- **所属阶段**：本地全开放版。
- **问题**：`preset` 一词在 UI 与代码中同时指「AI 使用身份」（用户可见）与「模型+提示词的配置项」（实现细节）。用户要求统一为 Agent。
- **规模（实测，2026-11-22，本 worktree）**：`git grep -i preset -- . ':!docs' ':!specs'` 命中 347 个文件、6539 行；大小写敏感为 320 个文件、3638 行。早先记录的 283 文件/6193 行口径不可复现；精确命令、分目录统计与标识符计数以 T001 写入 `acceptance.md` 的数值为准。用户可见文案 57 条仍需按 T008 复测。
- **来源**：用户 2026-11-22 的术语决策；`GLOSSARY.md` 中 AI preset / AI connection 的既有定义。
- **已确认决定**：
  1. UI 英文统一用 **Agent**，中文用 **智能体**。
  2. 底层代码、持久化键、CLI 命令名一并改名，不保留旧名字。
  3. **不留任何兼容层**：不读旧键、不写旧键、不做一次性数据迁移、CLI 不留旧命令别名与弃用周期、HTTP 不接受旧字段。
  4. **升级时主动删除旧数据**：旧智能体键、旧聊天记录一并清除，不保留、不迁移、不回显。用户已明确接受（「老数据丢了也无所谓」「旧聊天记录直接删除就好」）。
  5. 丢失范围仅限智能体数据与聊天记录；连接、录制设置、快捷键、语言必须保留（见「升级丢失清单」）。
  6. ACP 侧 "Coding agent" / "Agent harness" 的既有叫法与智能体侧的 Agent 不冲突：它们是智能体的后端类型字段，不是另一套身份。
  7. **`pipe.md` 的智能体引用键使用 `ai_agent:`**：现有 `agent:` 字段表示 Agent CLI（默认 `pi`），继续保留原语义；两者不得同名。HTTP `/pipes` config 同步使用 `ai_agent`。
  8. **破坏性清理前保留恢复点**：升级前把 `store.bin` durable 备份为 `store.pre-agent.bin`；这不是迁移或兼容层，只用于人工恢复。
- **非目标**：智能体身份、头像、对话绑定等行为改动（归 023）；`aiConnections` 结构变更；公共 REST 接口版本化；团队共享协议。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 界面里不再出现 Preset (Priority: P1)

用户浏览设置、选择器、聊天侧栏、Pipe 编辑器、CLI 帮助与 skills 文档时，看到的都是「智能体 / Agent」，不再有「预设 / Preset」。

**Independent Test**：在浏览器 mock 中遍历设置页与所有选择器调用点，断言页面文本不含 "Preset"/"预设"；`git grep -i preset` 在用户可见产物中无命中。

**Acceptance Scenarios**：

1. **Given** 全新安装，**When** 用户打开设置与选择器，**Then** 全部使用 Agent / 智能体，没有旧词。
2. **Given** 旧版 `store.bin`（含 `aiPresets`）、旧会话目录与旧 `pipe.md`，**When** 新版启动，**Then** 应用正常进入，智能体列表只剩默认智能体，连接与其余设置不变，旧聊天记录已移出数据根。

### User Story 2 - 升级行为可预期，不波及其他数据 (Priority: P1)

用户升级后丢掉智能体配置和旧聊天记录，但不会连带丢掉模型连接、录制设置或快捷键。

**Independent Test**：用升级 fixture（旧 `store.bin` + 旧会话目录 + 旧 `pipe.md` + 旧熔断文件 + 旧工作流偏好）启动，对比升级前后每个字段。

**Acceptance Scenarios**：

1. **Given** 旧 `store.bin` 中有 3 个 `aiPresets` 与 2 条 `aiConnections`，**When** 新版首次启动，**Then** 智能体只剩默认智能体；`aiConnections` 的 2 条记录与全部字段逐字不变。
2. **Given** 旧 `store.bin` 中的录制、快捷键、语言、隐私设置，**When** 新版首次启动，**Then** 这些字段逐字不变。
3. **Given** 旧会话目录 `chats/` 与 `store.bin` 内的 `chatHistory`，**When** 新版首次启动，**Then** 会话列表为空，旧记录不再出现在界面上，也不再被任何代码路径读取。
4. **Given** 旧 `pipe.md` 含 `preset:` 字段，**When** Pipe 运行，**Then** 该字段被忽略且不报错，Pipe 按自身 model/provider 配置运行，磁盘文件字节不变。
5. **Given** 旧 `workflows-model.json` 含 `preset:<id>`，**When** 打开工作流，**Then** 视为未设置，用户重新选择；不崩溃。

### Edge Cases

- 旧 `store.bin` 不满足新的健康判定（没有 `aiAgents`）：恢复路径必须**不**用旧快照覆盖它——旧快照同样没有新键。结果是补种默认智能体后保存一次，其余字段原样。
- 加密 `store.bin`：解密后走同一条路径；不得因判定失败而重置整个设置。
- 旧 `pipe.md` 只被忽略字段，不被改写、不被批量迁移；用户手写文件保持原字节。
- 用户在旧版 App 打开被新版写过的数据：允许失败，不是兼容目标。
- 旧熔断状态文件 `ai_preset_fallback.json`：直接不再读取，熔断状态归零（可接受，记录在丢失清单）。
- 旧聊天记录清理失败（目录被占用、权限不足、`chats.pre-agent/` 已存在）：不阻塞启动，记录日志并在下次启动重试。重试由 `settings.extra["preAgentChatsCleanup"]` 的 `pending`/`done` 标记驱动（首次识别旧格式时写入 `pending`），不依赖 `aiAgents` 是否已保存；若 `chats.pre-agent/` 已存在，本次 `chats/` 改名为带序号的目标（如 `chats.pre-agent.2/`），不得覆盖既有目录；不得删除 `chats/` 以外的任何文件。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**：前端标识符统一：`AIPreset` → `AIAgent`、`aiPresets` → `aiAgents`、`presetId` → `agentId`、`defaultPreset` → `defaultAgent`、`isPresetConfigured` → `isAgentConfigured`；模块文件（`ai-preset-deletion.ts`、`ai-presets.tsx`、`ai-presets-selector.tsx`、`preset-appearance.ts` 等）同步改名。
- **FR-002**：Rust 标识符与序列化键统一：`AIPreset` → `AIAgent`、`ai_presets` → `ai_agents`、`preset_id` → `agent_id`、`default_preset` → `default_agent`；`#[serde(rename)]` 与 TS 类型一致。
- **FR-003**：用户可见文案统一为 Agent / 智能体；57 条含 preset 的文案全部改写，i18n 目录（`apps/screenpipe-app-tauri/scripts/i18n/catalogs/zh-CN.json`）同步，不保留旧词条。
- **FR-004**：持久化键直接改名，**不读旧键、不写旧键、无迁移代码**：
  - `store.bin`：`aiPresets` → `aiAgents`、`defaultPreset` → `defaultAgent`、`activitiesAiPresetId` → `activitiesAiAgentId`、`enterpriseAiPresetPolicy` → `enterpriseAiAgentPolicy`；`chatHistory.conversations` 不再解析旧 `presetId`，随后由 FR-013 清空。
  - 会话文件 `chats/<id>.json`：`presetId` → `agentId`，旧字段不解析。**旧会话文件不再保留**（见 FR-013）。
  - 工作流偏好：`preset:<id>` → `agent:<id>`，旧前缀不识别。
  - 熔断状态文件：`ai_preset_fallback.json` → `ai_agent_fallback.json`，旧文件不读取。
- **FR-005**：`pipe.md` frontmatter 只解析 `ai_agent:`；旧的 `preset:` 作为未知字段被忽略，不报错、不改写用户文件、不提供 alias；既有 `agent:` 字段（Agent CLI，默认 `pi`）语义不变，两者不得同名。
- **FR-006**：HTTP `/pipes` 配置只接受 `ai_agent` 键，响应只写 `ai_agent`；`agent` 继续表示 Agent CLI，不得改作智能体引用。收到 `preset` 时必须显式拒绝或过滤，不能落入 `config.config` 兜底后写回 `pipe.md`。需在文档中明确该破坏性变更。
- **FR-007**：CLI `screenpipe pipe models *` 直接改名为智能体命令组（`pipe agents *`）；子命令 `list/show/create/update/set-default/delete` 语义不变；**不保留旧命令别名、不设弃用期**，旧命令直接报错。帮助文本与 skills 文档同步。
- **FR-008**：随包分发的指令产物同步更新：`crates/screenpipe-core/assets/skills/screenpipe-cli/SKILL.md` 中的 `preset:` 示例与命令名；仓库生成副本 `.claude/skills/screenpipe-cli/SKILL.md`（`.pi/skills/` 只是运行时提示词路径）；`GLOSSARY.md` 的 AI preset 条目改写为 Agent。
- **FR-009**：升级行为必须有测试覆盖：旧 `store.bin` 启动后智能体为默认值、连接与其他设置逐字不变、`chats/` 已移出且 `chatHistory.conversations` 为空而 `historyEnabled` 不变、旧 `pipe.md` 不报错、旧工作流偏好不崩溃、清理失败可重试、备份文件可读。
- **FR-010**：除升级清理（FR-013）外本轮不改行为：删除、重分配、默认选择、后台任务选择、去重规则全部保持现状；健康判定改为检查 `aiAgents` 后保持「非空即健康」语义。
- **FR-011**：代码中不保留 `preset` 作为**智能体实体名**的任何残留（标识符、注释、文件名、错误信息、alias、迁移函数）；仅允许出现在历史文档、测试 fixture、本规格的变更说明，以及活动范围/摘要/Snooze 等无关领域的既有名词中（见 FR-015）。
- **FR-012**：健康判定改名后，升级路径不得触发快照还原覆盖：旧格式 store 既没有新键、其快照也没有新键，恢复路径应走「无健康快照 → 记录警告 → 由补种逻辑写入默认智能体」这一既有分支，不得替换 `store.bin`。
- **FR-013**：升级清理：首次识别旧格式（解密后的 JSON 中不存在 `aiAgents` 键）时，写入 `settings.extra["preAgentChatsCleanup"] = "pending"`，把 `chats/` 改名为 `chats.pre-agent/`（已存在则用 `chats.pre-agent.2/` 等序号，不得覆盖），把 `chatHistory.conversations` 置空并保留 `historyEnabled` 等其余字段；成功后标记 `done`。失败不阻塞启动，下次启动按 `pending` 重试；文件系统只允许改动 `chats/` 与 `chats.pre-agent*`，设置只允许改动 `chatHistory.conversations` 与该清理标记。
- **FR-014**：升级前恢复点：在首次改写旧格式 `store.bin` 前，用既有 durable 写入把原文件复制为 `store.pre-agent.bin`；该文件只供人工恢复，不被应用读取、不参与健康判定，不覆盖既有同名文件（存在则加序号）。
- **FR-015**：验收判据按范围计算：`git grep -i preset` 只对 T010 列出的实现路径生效，并允许测试 fixture、历史文档、规格与本规格替换清单；活动范围、摘要、Snooze 等领域无关的 `Preset` 名词（`RangePreset`、`CategoryPreset`、`SnoozePreset`、`BaseRecommendedPreset` 等）不改名，必须在 `acceptance.md` 列出允许清单。

### 升级丢失清单

| 数据 | 升级后 | 说明 |
|---|---|---|
| 智能体列表（名称、提示词、专长、模型、连接绑定、默认标记） | 丢失，补种默认智能体 | `aiPresets` 不再解析 |
| 会话 → 智能体归属 | 丢失 | `presetId` 不再解析 |
| **全部旧聊天记录**（`chats/` 与 `chatHistory.conversations`） | **删除**：`chats/` 移出数据根，`chatHistory.conversations` 清空 | 升级时一次性清理，不迁移、不回显；`historyEnabled` 等其余字段保留 |
| 后台任务的智能体选择（`activitiesAiPresetId`） | 丢失，回到默认 | 键改名 |
| 企业策略 `enterpriseAiPresetPolicy` | 丢失 | 键改名 |
| Pipe 的 `preset:` 引用 | 忽略（新键为 `ai_agent:`），Pipe 回退自身 model/provider | 不重写文件 |
| 工作流模型偏好 `preset:<id>` | 视为未设置 | 需重选 |
| 熔断状态 `ai_preset_fallback.json` | 归零 | 旧文件不读 |
| `store.bin` 恢复点 | 生成 `store.pre-agent.bin` | 只供人工恢复，不参与运行 |
| **模型连接与 API key（`aiConnections`）** | **保留** | 键未变 |
| **其余所有设置（录制、快捷键、语言、隐私等）** | **保留** | 字段未变 |

### Current & Target Contract

| 合同面 | 基线 | 目标 | 兼容要求 |
|---|---|---|---|
| TS 类型与字段 | `AIPreset`、`aiPresets`、`presetId` | `AIAgent`、`aiAgents`、`agentId` | 无 |
| Rust 结构与序列化 | `AIPreset`、`ai_presets` | `AIAgent`、`ai_agents` | 无 |
| `store.bin` | `aiPresets` 等 | `aiAgents` 等 | 旧键不读；其余字段必须原样 |
| 会话文件 | `presetId` | `agentId` | 旧字段忽略；升级时 `chats/` 整体移出数据根 |
| `pipe.md` | `preset:` | `ai_agent:` | 只认新键；`agent:` 保留 Agent CLI 语义 |
| HTTP `/pipes` | `preset` 键 | `ai_agent` 键 | 只认新键；旧键必须显式拒绝或过滤 |
| CLI | `pipe models *` | `pipe agents *` | 无别名 |
| 熔断状态文件 | `ai_preset_fallback.json` | `ai_agent_fallback.json` | 旧文件不读 |
| skills 与 GLOSSARY | `preset:` 示例 | `ai_agent:` 示例 | 随包更新 |

## Key Entities

- **Agent**：`preset` 的统一后名称；承载 prompt、模型、连接引用与默认标记。
- **丢失边界**：升级时被丢弃的旧键集合。它是本轮唯一允许的数据损失，且必须精确等于上表。

## Success Criteria *(mandatory)*

- **SC-001**：设置、选择器、聊天侧栏、Pipe 编辑器、CLI 帮助与 skills 文档中搜索 "Preset"/"预设" 无用户可见命中。
- **SC-002**：升级 fixture 启动后，丢失项与「升级丢失清单」逐条相符；保留项逐字相等（`aiConnections`、录制、快捷键、语言、隐私设置，含 `chatHistory.historyEnabled`）；`chats/` 已改名为 `chats.pre-agent/`，`chatHistory.conversations` 为空，会话列表为空；`store.pre-agent.bin` 存在且可读取。
- **SC-003**：旧 `pipe.md` 与新 `pipe.md` 都能运行，旧文件字节不变；旧 `workflows-model.json` 不导致崩溃；旧 `preset:` 不落入 HTTP `config.config`。
- **SC-004**：既有测试全绿（含 T001 实测的约 178 个含 preset 测试文件改名后）；`bun run typecheck`、`bun run bindings:check`、`cargo test` 相关 crate 通过。
- **SC-005**：行为零变化：删除/重分配/默认选择/去重/健康判定/后台任务选择的回归结果与基线一致。
- **SC-006**：旧格式 `store.bin` 不会被快照还原覆盖——升级后文件仍包含升级前的其他设置字段；且 `store.pre-agent.bin` 保留升级前原文。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md`。
- **基线证据**：改名**前**在干净 worktree 运行并记录：`bun run test:vitest`、`bun run typecheck`、`cargo test -p screenpipe-core`、`bun run bindings:check` 的退出码与失败清单。
- **升级证据**：升级 fixture 的前后对比（脱敏）：`store.bin` 字段 diff、`store.pre-agent.bin` 原文存在、`aiConnections` 逐字比对、`chats.pre-agent/` 存在且 `chats/` 不存在、`chatHistory.conversations` 为空且 `historyEnabled` 不变、旧 `pipe.md` 运行日志。
- **完成条件**：failed、blocked、not-run 必须保留。

## Assumptions

- 约 320–347 个命中文件中，大部分是机械改名，可由脚本 + 人工复核完成；风险集中在持久化键与跨 crate 契约。
- `SettingsStore` 的 serde 未使用 `deny_unknown_fields`，旧键在反序列化时被忽略而不是让整份设置解析失败——这是「只丢智能体」成立的前提，需在 U1 用测试固定。
- `src-tauri` 不在 Cargo workspace 内，原生测试走 `bun run test:tauri` 官方队列。
- 本轮不涉及云端同步协议；若团队共享 payload 需改名，另开切片。