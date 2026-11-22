<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Tasks: 智能体身份与对话归属

**Input**: `specs/023-agent-role-identity/` 的 [spec.md](spec.md)、[plan.md](plan.md)、[data-model.md](data-model.md)、[contracts/agent-avatar-ipc.md](contracts/agent-avatar-ipc.md)、[quickstart.md](quickstart.md)。
**Prerequisites**: [024-agent-terminology](../024-agent-terminology/tasks.md) 已合入 `Master-2`；本文件中的路径与标识符均指 024 之后的命名。
**代码基线**: `b9126e439fb1a189e0ec2c297eef4afa602931c8`

## Format & Evidence

- 任务格式：`- [ ] T001 [P] [US1] 动作、准确路径、FR/SC 对应项和完成证据`。
- `[P]` 只用于文件与状态都互不冲突且无未完成依赖的任务。
- 新字段全部可缺省，禁止批量写回旧记录；删除与绑定规则见 data-model 的不变量。
- 勾选表示工作完成；验收结果必须写入 `acceptance.md`。

## Phase 1: 范围与前置条件

- [x] T001 确认 024 已合入 `Master-2`，并记录本切片基线：`cd apps/screenpipe-app-tauri && TZ=UTC bun run test:vitest lib components/settings components/rewind`、`bun run typecheck`、`bun run bindings:check` 的退出码与失败清单，写入 `specs/023-agent-role-identity/acceptance.md` 的「基线」段，对应 SC-005。
- [x] T002 [P] 核对头像素材：`specs/023-agent-role-identity/assets/avatars/` 的 35 个 PNG 与 `manifest.json` 行/列一一对应、尺寸一致；不一致则停止并记录，对应 FR-011、SC-003。

## Phase 2: Foundational（阻塞所有用户故事）

- [x] T003 [P] 在 `apps/screenpipe-app-tauri/src-tauri/src/store.rs` 的 `AIAgent` 增加 `display_name`、`avatar`、`specialty`，三处都写 `#[serde(default)]`，并分别显式写 `#[serde(rename = "displayName")]`、`#[serde(rename = "avatar")]`、`#[serde(rename = "specialty")]`（`AIAgent` 容器没有 `rename_all`，不显式 rename 会生成 snake_case）；在 `Settings` 增加 `chat_default_agent_id: Option<String>`（`#[serde(rename = "chatDefaultAgentId")]`）；不改既有字段与序列化名，对应 FR-001、FR-002、FR-008。
- [x] T004 [P] 新增 `apps/screenpipe-app-tauri/lib/agent-role.ts`：显示名回退（空 → 可读 ID）、重名校验（忽略大小写与首尾空白）、`builtin:rNcM` 与 `local:<uuid v4>` 的 ID 校验；非法值回退而不是抛错，对应 FR-002、FR-003、FR-004。
- [x] T005 [P] 在 `apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx` 同步 `AIAgent` 三个新字段、`chatDefaultAgentId`、`makeDefaultAgents()` 的 Bob 身份（`displayName: "Bob"`、`specialty: "通用工作助手"`、`avatar: "builtin:r2c7"`）与 `chatDefaultAgentId: "local-ai"` 种子，并保证 `normalizeSettingsArrays` 与 `assertValidAiAgentUpdate` 对缺省字段不报错，对应 FR-001、FR-008、FR-023。
- [x] T006 [P] 改写 `apps/screenpipe-app-tauri/lib/default-ai-agent.json`：第一人称生活助手语气、简短口语；保留 `.pi/skills` 按需加载指令与 markdown 本地路径规则；不改 `allowed_tools`、不改 `buildSystemPrompt()`，对应 FR-023。
- [x] T007 运行 `cd apps/screenpipe-app-tauri && bun run bindings:generate` 并提交 `lib/utils/tauri.ts`；`bun run bindings:check` 通过。依赖 T003，对应 FR-001。

## Phase 3: User Story 1 - 从智能体入口开始一次有身份的对话 (Priority: P1)

**Goal**: 左栏智能体入口、列表与详情可用；新会话在首条消息时固定绑定；默认对话智能体与「上次选择」分离。对应 FR-005、FR-006、FR-007、FR-008、FR-010、FR-018、FR-024。
**Independent Test**: `bun run dev:web` 打开 `/home` → 智能体 → Bob → 开始对话 → 发送；会话文件出现 `agentId` + `agentBinding: "fixed"`，选择器只显示头像/名字/状态点。
**Dependencies**: T003–T007。

- [x] T008 [US1] 在 `apps/screenpipe-app-tauri/app/(main)/home/page.tsx` 增加左栏「智能体」入口，并新增 `apps/screenpipe-app-tauri/components/agent-roles/`（列表：头像/名称/专长/搜索/新建；详情：开始对话、编辑、对话分区），复用现有按钮、输入与焦点约束，对应 FR-001、SC-001。
- [x] T009 [US1] 在 `apps/screenpipe-app-tauri/components/hooks/use-chat-conversations.ts`、`components/standalone-chat.tsx`、`lib/chat-storage.ts` 实现固定绑定：首条用户消息写入 `agentId` 与 `agentBinding: "fixed"`；已绑定会话的发送路径不再用当前选择覆盖；无 `agentId` 的导入会话显示未指定；`chat-agent-restore` 只恢复展示不写默认；`agentId` 指向已删除智能体时显示「智能体已移除」与旧 ID 兜底，不自动改派，对应 FR-005、FR-006、FR-018。
- [x] T010 [US1] 在 `apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx` 与 Chat 入口读取 `chatDefaultAgentId`：普通入口开新对话用它，从智能体页发起用所选智能体，打开历史不改写它；字段缺失时一次性初始化（恰有一个 `defaultAgent === true` → 写入其 ID，否则保持空）；缺失或指向已删除智能体时保持空并提示选择；新装与 024 升级后的种子直接写入 `"local-ai"`，对应 FR-008。
- [x] T011 [US1] 在 `apps/screenpipe-app-tauri/components/rewind/agents-selector.tsx` 把行内容收敛为勾选、头像、显示名、状态点；移除 provider 标签、模型名、Default 徽章与四个管理按钮；保留「新建智能体」入口；不可用项用 `isAgentConfigured()` 判定并加 `title`/`aria-label`；同步 Activity、会议内 Chat、Live View、Workflows、Pipe 链的调用点 props，对应 FR-010、FR-024、SC-006。
- [x] T012 [US1] 补测试并执行浏览器 mock 验收：`lib/__tests__/agent-role.test.ts`、`lib/__tests__/chat-agent-binding.test.ts`、`lib/__tests__/chat-default-agent.test.ts`、`components/rewind/agents-selector.test.tsx`；`SCREENPIPE_WEB_PORT=1427 SCREENPIPE_I18N_MODE=cached bun run dev:web` 截图三条路径。结果写入 `acceptance.md` U3/U4/U5/U10，对应 SC-001、SC-004、SC-006。

## Phase 4: User Story 2 - 改名与头像不破坏引用 (Priority: P1)

**Goal**: 显示名与 ID 分离；删除不再改写会话绑定；「至少一个智能体」保持。对应 FR-009、FR-016、FR-017。
**Independent Test**: 改名后重启，ID 与 Pipe/CLI 引用不变；删除一个智能体后，已绑定会话仍指向原 ID。
**Dependencies**: T003–T007。

- [x] T013 [US2] 在 `apps/screenpipe-app-tauri/components/settings/agents.tsx` 实现编辑器：显示名（Unicode、emoji、长度、重名校验）与只读 ID + 复制；头像选择（内置网格 + 本机导入入口）；专长；保存时不再用名称覆盖 ID，对应 FR-009、FR-002。
- [x] T014 [US2] 在 `apps/screenpipe-app-tauri/lib/agent-deletion.ts` 停止改写会话 `agentId`，保留 Pipe 与活动默认的重分配、唯一默认与「至少一个」守卫（两处 `length <= 1`、`assertValidAiAgentUpdate`、`normalizeSettingsArrays`、Rust `backfill_default_agent`、`store_json_has_agents` 均不改），对应 FR-017、FR-016。
- [x] T015 [US2] 补测试并执行：`TZ=UTC bun run test:vitest components/settings/__tests__/agents-identity.test.tsx components/settings/__tests__/agents-connection-binding.test.tsx lib/agent-deletion.test.ts lib/__tests__/chat-storage.test.ts components/settings/__tests__/agents-delete-last.test.tsx`；改名后重启读取断言 ID 不变；删除智能体后已绑定会话仍指向原 ID 并显示「智能体已移除」。结果写入 `acceptance.md` U1/U2/U8，对应 SC-002。

## Phase 5: User Story 3 - 内置头像与本机图片 (Priority: P2)

**Goal**: 35 个内置头像可用；本机 PNG/JPEG/WebP 经窄 IPC 导入，重启与源文件删除后仍可显示。对应 FR-011、FR-012、FR-013、FR-014、FR-015、FR-020。
**Independent Test**: 隔离数据根导入合成 PNG → 重启 → 删除源文件，头像仍显示；损坏/超限/取消均保留旧头像。
**Dependencies**: T003–T007；T002。

- [x] T016 [P] [US3] 复制 35 个 PNG 到 `apps/screenpipe-app-tauri/public/images/agent-avatars/avatar-r{1..5}c{1..7}.png`，新增 `apps/screenpipe-app-tauri/lib/agent-avatar.ts` 提供 `builtin:` → 静态路径映射与缺失回退，并新增 `apps/screenpipe-app-tauri/lib/__tests__/agent-avatar.test.ts`；列表、详情、选择器、会话行统一使用，对应 FR-011、FR-020、SC-003。
- [x] T017 [US3] 新增 `apps/screenpipe-app-tauri/src-tauri/src/agent_avatars.rs`：`import_agent_avatar`（Rust 侧原生单选、按内容嗅探 PNG/JPEG/WebP、≤8 MiB、≤4096²、256×256 PNG、丢弃元数据、`~/.screenpipe-avatars/` 下 `.<uuid>.tmp` 原子 rename、0700/0600）与 `read_agent_avatar`（只接受 `local:<uuid v4>`，拒绝符号链接与越界，返回 `tauri::ipc::Response` 字节）；在 `src-tauri/src/main.rs` 增加 `mod agent_avatars;`；按 [contracts/agent-avatar-ipc.md](contracts/agent-avatar-ipc.md) 的错误码实现，对应 FR-012–FR-015。
- [x] T018 [US3] 运行 `bun run bindings:generate` 更新 `lib/utils/tauri.ts`；在编辑器接入导入/读取：`read_agent_avatar` → Blob → `URL.createObjectURL`，组件卸载或替换时 `revokeObjectURL`，失败显示首字占位且不改配置，对应 FR-013、FR-014、SC-003。
- [x] T019 [US3] 补并执行测试：`cd apps/screenpipe-app-tauri && bun run test:tauri agent_avatars:: -- --nocapture` 覆盖三格式、损坏、伪装、超限、取消、路径越界、重启读取；结果写入 `acceptance.md` U7，对应 SC-003。

## Phase 6: User Story 4 - 先配置 provider，再创建智能体 (Priority: P1)

**Goal**: 设置页拆成「模型与密钥」与「智能体」两页，provider 优先。对应 FR-021、FR-022。
**Independent Test**: 空设置下两页独立可达；provider 为空时智能体页给出配置入口；`?section=ai` 落在 provider。
**Dependencies**: T008、T013。

- [x] T020 [US4] 在 `apps/screenpipe-app-tauri/lib/settings-sections.ts` 增加 `agents`，在 `app/(main)/settings/page.tsx` 的 `navGroups` 增加「智能体」，让 `ai` 只渲染连接面板；**保留既有 `ai-settings`（AI features）section 不变**，最终 AI 组为 `ai-settings`、`ai`、`agents` 三项；拆分 `searchIndex` 为 provider、agents 与既有 AI features 三份，避免搜索把智能体字段指到 provider 页；旧深链 `?section=ai` 仍落 provider，对应 FR-021。
- [x] T021 [US4] 在 `apps/screenpipe-app-tauri/components/agent-roles/` 与 `apps/screenpipe-app-tauri/components/settings/agents.tsx` 加入无连接/无启用模型时的「先去配置模型」入口，不阻止查看与编辑已有智能体；模型下拉只列该连接已启用模型，对应 FR-022。
- [x] T022 [US4] 更新并执行 `lib/settings-sections.test.ts`、`components/settings/__tests__/settings-navigation.test.tsx`、`e2e/tests/settings-navigation.js`；浏览器 mock 截图两页与空状态，结果写入 `acceptance.md` U9，对应 SC-006。

## Phase 7: 收尾与交付

- [x] T023 核对 `specs/023-agent-role-identity/spec.md`、`plan.md`、`tasks.md` 与实现一致；确认 FR-019（i18n）覆盖所有新增文案、未新增必填字段、未改写历史 `id`，结论写入 `specs/023-agent-role-identity/acceptance.md`。
- [x] T024 执行回归：`bun run typecheck`；`TZ=UTC bun run test:vitest components/settings components/chat components/rewind lib/__tests__`；与 T001 基线比对。结果写入 `acceptance.md` SC-005。
- [x] T025 按 `specs/023-agent-role-identity/quickstart.md` 场景 4 在真实 App 验证导入→重启→删除源文件（隔离数据根，不读正式实例），结果写入 `specs/023-agent-role-identity/acceptance.md`；原生或环境受限时记录 `blocked` 并说明原因（本轮记录 blocked）。
- [ ] T026 若准备 PR：从 `specs/023-agent-role-identity/acceptance.md` 摘入 T019、T024、T025 的精确命令与结果，附浏览器 mock 截图与原生录屏；提交/推送按用户授权单独执行。

## Dependencies & Execution Order

- T001 → T002 → T003/T004/T005/T006（可并行）→ T007。
- US1：T008 与 T009 可并行；T010 依赖 T009；T011 独立；T012 依赖 T008–T011。
- US2：T013 与 T014 可并行（文件不重叠）；T015 依赖两者。
- US3：T016 独立；T017 依赖 T003；T018 依赖 T007、T017；T019 依赖 T018。
- US4：T020 依赖 T008、T013；T021、T022 依赖 T020。
- 收尾依赖全部用户故事。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证任务与证据 |
|---|---|---|
| FR-001–004 | T003、T004、T005 | T012、T015 → acceptance.md U1 |
| FR-005–007、FR-018 | T009 | T012 → U4 |
| FR-008 | T003、T005、T010 | T012 → U5 |
| FR-009 | T013 | T015 → U2 |
| FR-010、FR-024 | T011 | T012 → U10 |
| FR-011、FR-020 | T002、T016 | T012（截图）、T015 |
| FR-012–015 | T017、T018 | T019 → U7 |
| FR-016、FR-017 | T009、T014 | T015 → U8 |
| FR-019 | T008–T011、T013、T020、T021 | T023 |
| FR-021、FR-022 | T020、T021 | T022 → U9 |
| FR-023 | T005、T006 | T012（新装 mock） |
| SC-001 | T008–T011 | T012 → 截图 |
| SC-002 | T013、T014 | T015 |
| SC-003 | T002、T016–T018 | T019、T025 |
| SC-004 | T009 | T012 |
| SC-005 | T024 | 与 T001 基线比对 |
| SC-006 | T011、T020 | T012、T022 |

## Blocked & Remaining Work

- T025：原生文件面板（`NSOpenPanel`）无法由 WebDriver/System Events 自动化，记录 blocked 并给出人工复核步骤；等价证据见 `acceptance.md` T025。若后续要自动化，需要 XCUITest 或为测试注入文件选择器接口。
- 头像素材的授权问题在公开分发前需另行确认，不阻塞本地开发。
