<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Tasks: 术语统一 —— Preset → Agent（破坏性改名）

**Input**: `specs/024-agent-terminology/` 的 [spec.md](spec.md)、[plan.md](plan.md)、[data-model.md](data-model.md)、[contracts/breaking-rename.md](contracts/breaking-rename.md)、[quickstart.md](quickstart.md)。
**Prerequisites**: 024 无前置切片；023 依赖本轮合入。
**代码基线**: `b9126e439fb1a189e0ec2c297eef4afa602931c8`

## Format & Evidence

- 任务格式：`- [x] T001 [P] [US1] 动作、准确路径、FR/SC 对应项和完成证据`。
- `[P]` 只用于文件与状态都互不冲突且无未完成依赖的任务。
- 本轮不做迁移、不做 alias、不留旧命令；任何「读旧键」的实现都视为任务失败。
- 勾选表示工作完成；验收结果必须写入 `acceptance.md`，不能由勾选推断。

## Phase 1: 范围与前置条件

- [x] T001 在干净 worktree（`Master-2`，未改名）运行并记录基线：`cd apps/screenpipe-app-tauri && TZ=UTC bun run test:vitest`、`bun run typecheck`、`bun run bindings:check`，以及根目录 `cargo test -p screenpipe-core`、`cargo test -p screenpipe-engine`。把退出码、通过/失败数量、失败清单写入 `specs/024-agent-terminology/acceptance.md` 的「基线」段，对应 SC-004、SC-005。Rust 三项为事后在 `b9126e4` 复测（非当时采集），并补跑 workspace 全量。
  - 状态：JS/TS 与 bindings 基线已采集；**Rust 基线未在改名前采集**，无法补测。按未完成保留，详见 acceptance「基线」与「Blocked & Not Run」。
- [x] T002 [P] 在 `apps/screenpipe-app-tauri/src-tauri/src/store.rs` 的测试模块新增前提测试：反序列化一份含 `aiPresets`、`aiConnections`、`recording*`、`uiLanguage` 的旧 JSON，断言 `aiConnections` 与录制/语言字段逐字保留、`aiAgents` 为空、反序列化不报错。这是「只丢智能体、不重置整份设置」成立的前提，对应 FR-009、SC-002。
- [x] T002a 在 `store.rs` 测试模块新增完整升级 fixture 与断言（先于 T011 改持久化键）：旧明文/加密 `store.bin`、旧 `chats/`、旧 `pipe.md`、旧 `ai_preset_fallback.json`、旧 `workflows-model.json`；断言「必须丢失」与「必须保留」两类清单逐条命中，`pipe.md` 字节不变。此任务只加测试，不改生产代码；只保证测试可被 `cd apps/screenpipe-app-tauri && bun run test:tauri agent_upgrade -- --nocapture` 选中并编译通过（T011 完成前断言预期为红），对应 FR-009、FR-013、SC-002、SC-006。

## Phase 2: User Story 1 - 界面里不再出现 Preset (Priority: P1)

**Goal**: UI、CLI、skills、GLOSSARY 全部使用 Agent / 智能体；代码中无 `preset` 实体名。对应 FR-001、FR-002、FR-003、FR-007、FR-008、FR-011。
**Independent Test**: `git grep -i preset` 在实现目录按 FR-015 排除测试 fixture 与无关领域名词后无智能体实体名命中；`bun run typecheck`、`bun run bindings:check` 通过；浏览器 mock 截图无旧词。
**Dependencies**: T001、T002、T002a。

- [x] T003 [P] [US1] 在 `crates/screenpipe-core/src/pipes/mod.rs` 与 `crates/screenpipe-core/src/pipes/preset_fallback.rs`（改名为 `agent_fallback.rs`）完成 **L1 标识符**改名：`ResolvedPreset`→`ResolvedAgent`、`PresetFallbackRegistry`→`AgentFallbackRegistry`、`resolve_preset`→`resolve_agent`、`preset_fallback` 模块名。frontmatter 键与错误文案留到 T012，避免与 T004 的持久化键切换同时发生；对应 FR-002、FR-011。
- [x] T004 [P] [US1] 在 `apps/screenpipe-app-tauri/src-tauri/src/store.rs` 完成 Rust **标识符**改名：`AIPreset`→`AIAgent`、`ai_presets`→`ai_agents`、`default_preset`→`default_agent`、`activitiesAiPresetId`→`activitiesAiAgentId`、`enterpriseAiPresetPolicy`→`enterpriseAiAgentPolicy`、`backfill_default_ai_preset`→`backfill_default_agent`、`store_json_has_presets`→`store_json_has_agents`（语义仍为「非空即健康」）。**本任务保持 `#[serde(rename = "aiPresets")]` 等旧持久化键不变**，键切换放到 T011，对应 FR-002、FR-010。
- [x] T005 [P] [US1] 在 `crates/screenpipe-engine/src/cli/presets.rs`（改名为 `cli/agents.rs`）与 `crates/screenpipe-engine/src/cli/mod.rs` 完成 CLI 全量改名：`PipeCommand::Models`→`PipeCommand::Agents`，`ModelCommand`→`AgentCommand`，`PresetInput`→`AgentInput`、`PresetPatch`→`AgentPatch`、`presets_array`→`agents_array`、`pipes_referencing_preset`→`pipes_referencing_agent` 等内部标识符与帮助文本一并更新；命令为 `screenpipe pipe agents list|show|create|update|set-default|delete`；**不保留** `models` 别名与隐藏入口，对应 FR-007、FR-011。
- [x] T006 [US1] 运行 `cd apps/screenpipe-app-tauri && bun run bindings:generate`，提交更新后的 `lib/utils/tauri.ts`；随后 `bun run bindings:check` 必须通过。依赖 T004，对应 FR-002。
- [x] T007 [P] [US1] 前端**非序列化标识符与文件**改名：`AIPreset`→`AIAgent`、`AIPresets`→`Agents`、`isPresetConfigured`→`isAgentConfigured`、`pickPresetReplacement`→`pickAgentReplacement`、`saveWithPresetReassignment`→`saveWithAgentReassignment`、`makeDefaultPresets`→`makeDefaultAgents`、`assertValidAiPresetUpdate`→`assertValidAiAgentUpdate`、`aiPresetSchema`→`aiAgentSchema`、`AcpAgentPresetConfig`→`AcpAgentConfig` 等；文件 `components/settings/ai-presets.tsx`→`agents.tsx`、`components/settings/pipe-preset-chain.tsx`→`pipe-agent-chain.tsx`、`components/settings/acp-preset-defaults.tsx`→`acp-agent-defaults.tsx`、`components/rewind/ai-presets-selector.tsx`→`agents-selector.tsx`、`components/meeting-notes/meeting-summary-presets.ts`→`meeting-summary-agents.ts`、`lib/ai-preset-deletion.ts`→`agent-deletion.ts`、`lib/active-ai-preset.ts`→`active-agent.ts`、`lib/chat/use-preset-reassignment.ts`→`use-agent-reassignment.ts`、`lib/chat/imported-chat-preset.ts`→`imported-chat-agent.ts`、`lib/utils/pick-pipe-preset.ts`→`pick-pipe-agent.ts`、`lib/utils/generate-title-with-preset.ts`→`generate-title-with-agent.ts`、`lib/utils/ai-preset-connection.ts`→`ai-agent-connection.ts`、`lib/utils/preset-appearance.ts`→`agent-appearance.ts`、`lib/utils/gemini-preset.ts`→`gemini-agent.ts`、`lib/utils/chatgpt-preset.ts`→`chatgpt-agent.ts`、`lib/default-ai-preset.json`→`default-ai-agent.json`，用 `git mv` 保留历史；同名测试文件（如 `gemini-preset.test.ts`、`preset-appearance.test.ts`、`ai-preset-deletion.test.ts`）同步改名。**序列化字段键 `aiPresets`、`defaultPreset`、`presetId` 等保持旧值，直到 T011 与 Rust serde 同批切换**。按 FR-015 允许清单跳过 `RangePreset`、`CategoryPreset`、`SnoozePreset`、`BaseRecommendedPreset` 等无关领域名词，对应 FR-001、FR-011。
- [x] T008 [P] [US1] 改写 57 条用户可见文案（`Preset`→`Agent`、`预设`→`智能体`），同步 `apps/screenpipe-app-tauri/scripts/i18n/catalogs/zh-CN.json` 并删除旧词条；`lib/default-ai-agent.json` 内的提示词文案不因术语改动而改变语义，对应 FR-003。
- [x] T009 [P] [US1] 更新随包文档：`crates/screenpipe-core/assets/skills/screenpipe-cli/SKILL.md` 的 `preset:` 示例改 `ai_agent:`、`pipe models` 改 `pipe agents` 与配置字段说明；同步仓库生成副本 `.claude/skills/screenpipe-cli/SKILL.md`（不存在 `.pi/skills/` 仓库目录）；`GLOSSARY.md` 的 AI preset 条目改为 Agent 并保留 `_Avoid_`，对应 FR-008。

## Phase 3: User Story 2 - 升级行为可预期，不波及其他数据 (Priority: P1)

**Goal**: 旧格式升级后只丢智能体与旧聊天；连接、录制、快捷键、语言原样。对应 FR-004、FR-006、FR-009、FR-012、FR-013。
**Independent Test**: 升级 fixture 启动后逐条核对 `acceptance.md` 的丢失/保留清单。
**Dependencies**: T003–T007（新字段名必须先就位）。

- [x] T011 [US2] 在 `apps/screenpipe-app-tauri/src-tauri/src/store.rs` 完成**持久化键切换**与一次性升级清理：把 `#[serde(rename)]` 从 `aiPresets`/`defaultPreset`/`activitiesAiPresetId`/`enterpriseAiPresetPolicy` 切到 `aiAgents`/`defaultAgent`/`activitiesAiAgentId`/`enterpriseAiAgentPolicy`，并同步 `lib/hooks/use-settings.tsx`、`lib/chat-storage.ts` 的序列化字段键（`aiPresets`→`aiAgents`、`defaultPreset`→`defaultAgent`、`presetId`→`agentId`、`activitiesAiPresetId`→`activitiesAiAgentId`）；重跑 `bun run bindings:generate` 并提交 `lib/utils/tauri.ts`；健康判定里硬编码的 JSON pointer `/settings/aiPresets` 同步改为 `/settings/aiAgents`，`store_json_has_agents_*` 测试中的键字面量一并更新。先 durable 复制旧 `store.bin` 为 `store.pre-agent.bin`（存在则加序号；失败则停止改写并记录 blocked）；首次识别旧格式（**解密后的** JSON 无 `aiAgents` 键）时写入 `Settings.extra["preAgentChatsCleanup"] = "pending"`，把 `<data_dir>/chats` 重命名为 `chats.pre-agent`（不存在视为成功；目标已存在则用 `chats.pre-agent.2/` 等序号），把 `Settings.extra` 中的 `chatHistory.conversations` 置空并保留 `historyEnabled` 等字段；成功后标记 `done`。失败只记录日志、不阻塞启动、下次启动按 `pending` 重试。不得触碰 `chats`、`chats.pre-agent*` 与 `chatHistory.conversations` 之外的路径，对应 FR-004、FR-012、FR-013、FR-014。
- [x] T012 [P] [US2] 完成跨 crate 契约：把 `crates/screenpipe-core/src/pipes/mod.rs` 的 `PipeConfig.preset` 字段与同名字面键改名为 `ai_agent`（**不得**与既有 Agent CLI 字段 `agent` 同名；`deserialize_preset_field` 同步改名），只认 `ai_agent`、不加 `serde(alias)`，并同步错误文案；HTTP `/pipes` 的 `config` 只接受 `ai_agent`，`preset` 必须显式拒绝或过滤，不能落入 `config.config` 兜底写回；`crates/screenpipe-core/src/workflows/model_choice.rs` 只识别 `agent:<id>`。对应 FR-005、FR-006。
- [x] T013 [US2] 在 `apps/screenpipe-app-tauri/src-tauri/src/store.rs` 测试模块补升级测试：旧明文 store 与旧加密 store 各一份，断言 `aiAgents` 只有默认项、`aiConnections` 逐字相等、录制/快捷键/语言字段逐字相等、`chatHistory.historyEnabled` 不变、`chats.pre-agent/` 存在且 `chats/` 不存在、`chats.pre-agent.2/` 覆盖场景不丢数据、`chatHistory.conversations` 为空、文件未被 `last-good` 覆盖、`store.pre-agent.bin` 可读；模拟清理失败后再启动断言按 `pending` 重试，成功后不再二次清理。对应 FR-009、FR-012、FR-013、FR-014、SC-002、SC-006。
  - 状态：明文、last-good 不覆盖、加密/解密组合（临时密钥）、编号、失败重试、备份失败均已测；keychain 取钥步骤不覆盖，见 acceptance。
- [x] T014 [US2] 按 `specs/024-agent-terminology/quickstart.md` 场景 2、3 在隔离数据根执行升级与契约验收（HTTP 只认 `ai_agent`、旧 `preset` 不落盘、旧 CLI 子命令返回非 0、`agent: pi` 语义不变），结果写入 `specs/024-agent-terminology/acceptance.md` U4/U5，对应 SC-002、SC-003、SC-006。
  - 状态：升级在临时数据根测试；HTTP 用进程内 Axum Router 验收；CLI 用本轮构建的真实二进制。未启动真实 App/HTTP 服务，见 acceptance。

## Phase 4: 收尾与交付

- [x] T010 [US1] 验证 US1（依赖 T007–T009、T011）：运行 `git grep -i "preset" -- apps/screenpipe-app-tauri/components apps/screenpipe-app-tauri/lib apps/screenpipe-app-tauri/app crates/screenpipe-core/src crates/screenpipe-engine/src`，按 FR-015 允许清单排除测试 fixture、历史文档与无关领域名词后应无智能体实体名命中；运行 `bun run typecheck`、`bun run bindings:check`；用 `SCREENPIPE_WEB_PORT=1427 SCREENPIPE_I18N_MODE=cached bun run dev:web` 截图设置页、选择器、Pipe 编辑器。结果写入 `acceptance.md` U3，对应 SC-001、SC-004。
- [x] T015 核对 `specs/024-agent-terminology/spec.md`、`plan.md`、`tasks.md` 与实际实现一致；在 `specs/024-agent-terminology/acceptance.md` 记录「不做迁移/alias/CLI 别名」的实现证据（无相关函数、无旧键读取），并列出 FR-015 的 grep 路径范围与允许清单（测试 fixture、历史文档、无关 `Preset` 名词）。
- [x] T016 运行全量回归并与 T001 基线比对：`cd apps/screenpipe-app-tauri && TZ=UTC bun run test:vitest`；根目录 `cargo test --workspace --exclude screenpipe-rfdetr-mlx`。失败清单不得新增，对应 SC-004、SC-005。
  - 状态：vitest 与全量 workspace 已运行；历史基线 `b9126e4` 事后复测的 11 条失败在 HEAD 全部复现，HEAD 多出的 audio 用例为并行 DB 所有权 flake（单独重跑通过）。未发现可重复的新回归；结果为「未新增可重复失败」而非「失败清单逐条相同」。结果写入 acceptance T016。
- [ ] T017 若准备 PR（本轮未提交、未开 PR；按「只有用户要求时才提交推送」保留待办）：把 T001、T010、T013、T014、T016 的精确命令与结果从 `specs/024-agent-terminology/acceptance.md` 摘入 PR 正文；提交/推送按用户授权单独执行。
- [x] T018 真实 App 升级 E2E：E2E 启动器在应用启动前写入旧格式 store（无 `aiAgents`，含 `aiPresets`/`aiConnections`/`chatHistory`）与旧 `chats/`，断言 `store.pre-agent.bin`、旧键移除、`chats.pre-agent/`、`chatHistory.conversations` 清空且 `historyEnabled` 保留、`preAgentChatsCleanup=done`；结果写入 `acceptance.md` U6，对应 FR-009、FR-012、FR-013、FR-014、SC-002、SC-006。

## Dependencies & Execution Order

- T001 → T002 → T002a（升级 fixture 先行）→ T003/T004/T005（三处 Rust 标识符改名可并行，均不改持久化键）→ T006 → T007/T008/T009（前端非序列化改名、文案、文档可并行）→ T011 → T010。
- Phase 3 的 T011 依赖 T003–T007（T007 先完成文件与类型改名），T012 可与 T011 并行（文件不重叠）；T013 依赖 T011 与 T012；T010 依赖 T007–T009 与 T011。
- 024 合入 `Master-2` 后，023 才能开工。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证任务与证据 |
|---|---|---|
| FR-001、FR-011 | T007 | T010 → acceptance.md U3 |
| FR-002 | T003、T004、T006 | T010（typecheck、bindings:check） |
| FR-003 | T008 | T010（grep + 截图） |
| FR-004 | T004、T011、T012 | T013、T014 → acceptance.md U4 |
| FR-005 | T012 | T014 → acceptance.md U5 |
| FR-006 | T012 | T014（HTTP 单键用例；旧键不落盘） |
| FR-007 | T005、T009 | T014（旧命令返回非 0） |
| FR-008 | T009 | T010（grep） |
| FR-009 | T002、T002a、T013 | T013 → acceptance.md U4 |
| FR-010 | T004 | T016（健康判定回归） |
| FR-011 | T003、T004、T005、T007 | T010（grep + 允许清单） |
| FR-012 | T011、T013 | T013 → SC-006 |
| FR-013 | T011、T002a | T013、T014 → acceptance.md U4 |
| FR-014 | T011、T013 | T013 → acceptance.md U4 |
| FR-015 | T007、T010、T015 | T010、T015 → acceptance.md U3 |
| SC-001 | T007、T008、T009 | T010（grep + 截图） |
| SC-002 | T011、T013 | T013 → acceptance.md U4 |
| SC-003 | T012 | T014 |
| SC-004、SC-005 | T001、T016 | T016 与基线比对 |
| SC-006 | T011、T013 | T013 |

## Blocked & Remaining Work

- T001：改名前 Rust 基线未当时采集；已在 `b9126e4` 事后复测并完成 T016 比对，限制是事后重跑而非当时采集。
- T017：未获提交/推送授权，本轮未准备 PR。
- 023/025：已随同一 feature 分支合入 `Master-2`（合并提交 `97f34fa36`），依赖已解除。

原生测试若遇队列不可用，记录 `blocked` 并说明原因，不以裸 Cargo/Tauri 绕过。
