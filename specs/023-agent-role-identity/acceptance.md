<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Acceptance: 智能体身份与对话归属（023）

**Feature**: `specs/023-agent-role-identity/`
**执行环境**: macOS arm64（Darwin 27.0.0），bun、vitest、Rust stable 工具链经 PATH 显式加入。
**日期**: 2026-11-22

本文只记录实际执行过的命令与结果；failed、blocked、not-run 保留原样，不用任务勾选替代。

## 基线与流程偏差（T001）

**HEAD**: `ccc5477b72f0bb2866cdcec686fbfe49fb9a35d3`（`feature/agent-role-identity`，0 behind / 3 ahead `Master-2`）。

**流程偏差**：T001 原文要求「确认 024 已合入 `Master-2`」。按用户 2026-11-22 的明确指令，023/024/025 先在当前 worktree 实现，完成后再合并；因此本轮把前置解释为「024 代码已存在于当前 worktree」（`fc5fa21f9`），不等待合入。该偏差不改变 023 的命名与持久化前提。

| 命令 | 退出码 | 结果 |
|---|---|---|
| `cd apps/screenpipe-app-tauri && TZ=UTC bun run test:vitest lib components/settings components/rewind` | 0 | 351 passed files；3842 passed tests；0 failed |
| `cd apps/screenpipe-app-tauri && bun run typecheck` | 0 | 无输出 |
| `cd apps/screenpipe-app-tauri && bun run bindings:check` | 0 | `specta_bindings::tests::tauri_bindings_are_current ... ok` |

基线失败清单：无。

## T002 头像素材核对

命令：用 Python 读取 `assets/avatars/manifest.json` 与全部 PNG 头（`python3 -I`，只读）。

结果：

- `manifest.json` 共 35 条，ID 唯一，恰好覆盖 `r1c1..r5c7`，无缺失、无多余。
- 35 个文件名与 `id` 一一对应（`avatar-rNcM.png`）。
- 全部 PNG 魔数正确，实际像素均为 220×220；`sourcePx` 也均为 220×220。
- 核对错误：无。

状态：passed。

## T004 显示名与头像引用纯逻辑

命令：`cd apps/screenpipe-app-tauri && TZ=UTC bun run test:vitest lib/__tests__/agent-role.test.ts`

结果：exit 0；1 passed file，9 passed tests（显示名中文/emoji/空/超长/重名/首字，内置与本机头像语法、非法值回退）。状态：passed。

## T003 持久化字段

命令：`cd apps/screenpipe-app-tauri && bun run test:tauri store::tests:: -- --nocapture`

结果：exit 0；`store::tests` 103 passed / 0 failed。`AIAgent` 新增 `displayName`/`avatar`/`specialty`（均 `#[serde(default)]` + 显式 rename），`SettingsStore` 新增 `chatDefaultAgentId`；默认种子写入 Bob 身份。状态：passed。

## T005 设置类型与 Bob 种子

改动：`AIAgent` 三个可选字段、`Settings.chatDefaultAgentId`、`makeDefaultAgents()` 的 Bob 身份（`displayName: "Bob"`、`avatar: "builtin:r1c1"`、`specialty: "通用工作助手"`）、`DEFAULT_SETTINGS.chatDefaultAgentId: "local-ai"`，以及仅在字段缺失时执行的一次性初始化（显式 `null` 保留）。

命令：`cd apps/screenpipe-app-tauri && bun run typecheck`

结果：exit 0，无输出。状态：passed（行为断言见 T012 的 `chat-default-agent.test.ts`）。

## T006 Bob 默认提示词

改动：`lib/default-ai-agent.json` 改为第一人称生活助手语气（简短口语），保留 `.pi/skills` 按需加载指令与 markdown 尖括号本地路径规则；`allowed_tools` 与 `buildSystemPrompt()` 未改。只被新装种子与空列表补种读取，不覆盖既有 prompt。

状态：passed（文件内容审阅；运行时断言见 T012 的新装 mock）。

## T007 绑定生成

命令：`cd apps/screenpipe-app-tauri && bun run bindings:generate`；随后 `bun run bindings:check`。

结果：exit 0；`lib/utils/tauri.ts` 新增 `displayName?`/`avatar?`/`specialty?` 与 `chatDefaultAgentId?`，`tauri_bindings_are_current` 通过。状态：passed。

## T009 固定会话绑定

改动：`ChatConversation.agentBinding?: "fixed"`（设置类型、`chat-storage`、`chat-store`）；`saveConversation` 在首条用户消息时写入 `agentId` + `agentBinding: "fixed"`，已绑定会话的保存不再用当前选择覆盖；打开历史只恢复展示，不再 `updateConversationFlags({ agentId })`；删除智能体时 `reassignConversationAgent` 跳过固定绑定；聊天选择器对已绑定会话改为「用 X 开新对话」。

命令：`cd apps/screenpipe-app-tauri && bun run typecheck`；`TZ=UTC bun run test:vitest lib/__tests__/chat-storage.test.ts lib/__tests__/load-conversation-hydration.test.tsx lib/agent-deletion.test.ts lib/active-agent.test.ts`

结果：typecheck exit 0；4 passed files，68 passed tests。状态：passed。

## T010 默认对话智能体接入

改动：`usePiSessionLifecycle` 接受 `chatDefaultAgentId`，从未选择过时优先精确匹配该 ID；显式 `null` 或指向已删除项保持未选中；普通入口新建对话通过 `onNewConversationAgent` 切回默认智能体。

命令：`cd apps/screenpipe-app-tauri && bun run typecheck`

结果：exit 0。状态：passed（专项断言见 T012 的 `chat-default-agent.test.ts`）。

## T011 选择器只暴露身份

改动：
- `lib/agent-role.ts` 增加 `isAgentConfigured()` 与 `agentAvailability()`（`ready` / `unconfigured` / `repair`）；`settings/agents.tsx` 改为复用同一份判定。
- `components/rewind/agents-selector.tsx`：行内容收敛为勾选 + 头像 + 显示名 + 状态点；移除 provider 标签、模型名、Default 徽章、编辑/复制/设默认/删除按钮；保留「新建智能体」入口。触发按钮同步为头像 + 显示名 + 状态点，删除无人调用的 `showModelOnly` / `providerIconOnly` 分支与 `recommendedAgents` 死代码。
- 新增 `components/agent-roles/agent-avatar.tsx`：内置头像走静态资源，缺失时首字占位；本机头像读取在 T018 接入。
- 调用点同步：Activity、会议内 Chat、Live View（两处）、Composer 移除 `showModelOnly`/`providerIconOnly`；Workflows、Pipe 链未传这些 props，行为不变。e2e 改以 `agent-selector-trigger` 定位。

命令与结果：

```bash
cd apps/screenpipe-app-tauri
TZ=UTC bun run test:vitest components/rewind/agents-selector.test.tsx \
  components/meeting-notes/meeting-chat-panel.test.tsx \
  components/chat/standalone/composer-controls-row.test.tsx \
  components/activity-ledger.test.tsx \
  components/settings/__tests__/live-view-ai-composer.test.tsx
# 5 files / 153 tests passed, exit 0

TZ=UTC bun run test:vitest lib/__tests__/agent-role.test.ts \
  components/workflows/workflow-model-selector.test.tsx \
  components/settings/pipe-agent-chain.test.tsx \
  components/settings/__tests__/brain-overview.test.tsx
# 4 files / 79 tests passed, exit 0

TZ=UTC bun run test:vitest components/settings/agents.test.tsx \
  components/settings/__tests__/agents-connection-binding.test.tsx \
  components/settings/__tests__/agents-legacy-cloud.test.tsx \
  components/settings/__tests__/agents-team-share.test.tsx \
  components/settings/__tests__/live-view-model-dropdown.test.tsx
# 5 files / 29 tests passed, exit 0

bun run typecheck
# exit 0
```

覆盖：行内不出现 provider/模型/Default/管理按钮；可执行无状态点；`local-ai` 空种子为 `unconfigured`、宿主旧配置为 `repair`，两者均可选中并带 `title`/`aria-label`；触发按钮显示头像与显示名。状态：passed。浏览器 mock 截图留在 T012。

## T008 左栏智能体入口与列表/详情

改动：
- `lib/utils/sidebar-nav-layout.ts` 的 `SIDEBAR_NAV_ORDER` 增加 `agents`（Chat 之后）；`app/(main)/home/page.tsx` 增加 `ALL_SECTIONS`、侧栏 def 与 `renderMainSection` 分支。
- 新增 `components/agent-roles/agent-roles-section.tsx`：列表按默认优先排序，支持按显示名/ID/专长搜索；详情含头像、显示名、专长、只读 ID、「开始对话」「编辑智能体」与对话分区（仅显示绑定到该智能体的会话，旧无 `agentBinding` 的标记 `Last used`）。
- 「开始对话」经 `chat-start-with-agent` 事件让 Chat 在新会话上选用该智能体；`use-chat-window-events` 增加监听。「编辑智能体」通过 `open-settings` 打开现有编辑器；T020 拆出 `agents` section 后改指向。
- `components/command-palette.tsx` 补齐 `go_agents` 映射与图标。

命令与结果：

```bash
cd apps/screenpipe-app-tauri
TZ=UTC bun run test:vitest components/agent-roles/agent-roles-section.test.tsx
# 3 tests passed, exit 0

TZ=UTC bun run test:vitest lib/utils/__tests__/sidebar-nav-layout.test.ts \
  components/__tests__/sidebar-nav-list.test.tsx components/__tests__/command-palette.test.tsx
# 3 files / 52 tests passed, exit 0

bun run typecheck
# exit 0
```

覆盖：默认智能体置顶；按专长搜索；切换详情后只显示该智能体的会话；旧绑定显示 `Last used`；开始对话与打开会话回调；编辑入口事件。状态：passed。浏览器 mock 截图留在 T012。

## T016 内置头像静态资源

改动：
- 35 个截图切割 PNG 从 `specs/023-agent-role-identity/assets/avatars/` 复制到 `public/images/agent-avatars/avatar-r{1..5}c{1..7}.png`。
- 新增 `lib/agent-avatar.ts` 的 `staticAgentAvatarSrc()`：`builtin:rNcM` → 静态路径；本机引用与非法值返回 null，由 `AgentAvatar` 回退首字。
- `AgentAvatar` 已用于智能体列表、详情、选择器与会话行；会话行优先显示已绑定智能体的头像，未绑定仍显示导入来源/终端图标。

命令与结果：

```bash
cd apps/screenpipe-app-tauri
ls public/images/agent-avatars | wc -l
# 35
file public/images/agent-avatars/avatar-r1c1.png
# PNG image data, 220 x 220, 8-bit/color RGBA, non-interlaced

TZ=UTC bun run test:vitest lib/__tests__/agent-avatar.test.ts
# 2 tests passed, exit 0

TZ=UTC bun run test:vitest components/agent-roles/agent-roles-section.test.tsx \
  components/rewind/agents-selector.test.tsx \
  components/__tests__/chat-sidebar-focus.test.tsx \
  components/__tests__/chat-sidebar-archive-all.test.tsx \
  components/__tests__/chat-sidebar-grouping.test.ts
# 5 files / 123 tests passed, exit 0

bun run typecheck
# exit 0
```

状态：passed。本机头像读取（`local:`）留给 T017/T018。

## T012 浏览器 mock 验收（U3/U4/U5/U10）

**测试命令与结果**

```bash
cd apps/screenpipe-app-tauri
TZ=UTC bun run test:vitest lib/__tests__/agent-role.test.ts \
  lib/__tests__/chat-agent-binding.test.ts \
  lib/__tests__/chat-default-agent.test.ts \
  components/rewind/agents-selector.test.tsx
# exit 0；4 passed files，57 passed tests
```

覆盖：显示名/头像引用/状态判定；固定绑定（首条消息写入、已绑定不被覆盖、删除不改派、旧会话不改派）；默认对话智能体的一次性初始化与歧义处理；选择器行只含勾选/头像/显示名/状态点，`ready`/`unconfigured`/`repair` 均可选中并带说明。状态：passed。

**浏览器 mock 截图**

启动：`cd apps/screenpipe-app-tauri && SCREENPIPE_WEB_PORT=1427 SCREENPIPE_I18N_MODE=cached bun run dev:web`（mock 模式，默认场景）。

| 路径 | 操作与观察 | 截图 |
|---|---|---|
| `/home?section=agents` | Bob 置顶，头像 `avatar-r1c1.png`、显示名、专长「通用工作助手」、空心状态点（`title="No model configured"`）；搜索「通用」命中 `['Bob通用工作助手']`；详情含 64px 头像、专长、只读 ID `local-ai`、「Start chat」「Edit agent」与空会话分区 | [u3-agents-list-detail.png](evidence/u3-agents-list-detail.png) |
| 详情 →「Start chat」 | 新会话在默认 mock（新装种子 `chatDefaultAgentId: "local-ai"`）下自动选中 Bob；未配置状态显示空心点与 `No Model Selected` 配置入口 | [u5-default-agent-new-install.png](evidence/u5-default-agent-new-install.png) |
| 输入区选择器 | 行内容只有勾选、头像、显示名与状态点：`[{testid: "ai-agent-option-local-ai", text: "Bob", title: "No model configured"}]`，有「Create new agent」，无 provider、模型名、Default 徽章或管理按钮 | [u10-selector-identity-only.png](evidence/u10-selector-identity-only.png) |
| `/home?mockProvider=valid-local` | 发送消息后 mock 回复；拦截 `plugin:fs|write_text_file` 载荷，会话 JSON 为 `{agentId: "browser-dev-local-agent", agentBinding: "fixed"}`；Recents 行显示智能体首字头像，输入区触发按钮显示头像 + 名称 + 无状态点（ready） | [u4-chat-bound-agent.png](evidence/u4-chat-bound-agent.png) |

**限制（not-run）**：浏览器 mock 的 `plugin:fs|read_text_file/read_dir` 只返回固定 fixture，新建会话的写入不会进入 mock 目录，因此「返回智能体列表后详情分区出现新会话」在 mock 内不可观察；该分区过滤由 `components/agent-roles/agent-roles-section.test.tsx` 覆盖，磁盘读取与绑定字段由 `lib/__tests__/chat-agent-binding.test.ts`、`lib/__tests__/chat-storage.test.ts` 覆盖。浏览器 mock 的界面语言取系统 locale（本次为英文），专长与 mock 提示仍为中文。

结论：SC-001 的浏览器路径可完成到发送；「回详情分区出现会话」受上述 mock 只读限制无法观察；SC-004 由写入载荷加上下方补丁测试覆盖；SC-006 由选择器测试与截图覆盖。原生数据根的重启读取留给 T025。状态：passed（含 not-run 项）。

## T009 补丁：固定绑定同步到内存与后台保存

浏览器 mock 抓取写入载荷时发现：`saveConversation` 只把 `agentBinding: "fixed"` 写入磁盘，未同步到 chat-store；选择器的改派保护读取 `sessions[id].agentBinding`，因此首条消息后、重载前仍可能改派当前会话。`pi-event-router` 的后台保存也未携带 `agentId`/`agentBinding`，会在正常保存路径把磁盘上的绑定抹掉。

改动：

- `components/hooks/use-chat-conversations.ts`：保存后的 store patch 同步 `agentId` 与 `agentBinding`。
- `lib/stores/pi-event-router.ts`：后台保存采用同一绑定语义（已有绑定优先 → store → 含用户消息且已有 `agentId` 时锁定），并同步回 store。
- 新增行为测试：首条用户消息保存后 store 立即可读 `fixed`、当前选择变化不改写；后台保存保留/锁定绑定。

命令与结果：

```bash
cd apps/screenpipe-app-tauri
TZ=UTC bun run test:vitest lib/__tests__/save-conversation-race.test.tsx \
  lib/__tests__/pi-event-router.test.ts lib/__tests__/chat-agent-binding.test.ts
# exit 0；3 passed files，75 passed tests

bun run typecheck
# exit 0
```

状态：passed。

## T013 编辑器：显示名、ID、头像与专长

改动：

- `components/settings/agents.tsx` 新增 `AgentIdentityFields`，连接模式与旧 provider 模式共用：
  - 显示名可编辑，复用 `validateAgentDisplayName`（≤40 字符、忽略大小写与首尾空白重名）；空值保存时按可读 ID 回退并持久化。
  - ID 只读展示 + 复制按钮（复制到剪贴板并提示）；更新沿用原 ID，新建/复制才生成一次稳定 ID，保存不再用名称覆盖 ID。
  - 35 个内置头像网格（`builtin:rNcM`）与移除入口；本机导入按钮在 T017/T018 接通前保持禁用并注明原因。
  - 专长为可选展示文案，保存时 trim，空值不写。
- 复制智能体时清空 ID 与显示名，避免重名与沿用原 ID。
- 既有测试同步：`Agent Name` 断言改为 `Display name`；旧 Cloud 改名用例断言 ID 只读且保持 `screenpipe-cloud`；字段保持用例接受按可读 ID 回退写入的 `displayName`。

命令与结果：

```bash
cd apps/screenpipe-app-tauri
TZ=UTC bun run test:vitest components/settings/agents.test.tsx \
  components/settings/__tests__/agents-connection-binding.test.tsx \
  components/settings/__tests__/agents-legacy-cloud.test.tsx \
  components/settings/__tests__/agents-team-share.test.tsx \
  lib/__tests__/agent-role.test.ts
# exit 0；5 passed files，39 passed tests

bun run typecheck
# exit 0
```

状态：passed。改名后重启读取、重名拒绝与头像持久化的专项断言留给 T015。

## T014 删除不再改派会话

改动：

- `lib/agent-deletion.ts` 移除会话改派：不再按 `listConversations` 重写 `reassignConversationAgent`，不再重写 `settings.chatHistory.conversations[].agentId`，也不再 patch 内存会话的 `agentId`。
- 保留 Pipe `ai_agent` 链重分配、`activitiesAiAgentId` 重分配、活动选择（localStorage）重分配、唯一默认 / 至少一个的既有守卫，以及成功后的 `AGENT_REASSIGNMENT_EVENT`。
- `lib/agent-deletion.test.ts` 同步：断言旧会话 ID 原样保留，删除会话写盘失败用例（不再存在该步骤）。

```bash
cd apps/screenpipe-app-tauri
TZ=UTC bun run test:vitest lib/agent-deletion.test.ts \
  lib/__tests__/chat-storage.test.ts \
  components/chat/standalone/hooks/__tests__/pi-agent-switch.test.tsx
# exit 0；3 passed files，76 passed tests

bun run typecheck
# exit 0
```

状态：passed。「仅剩一个智能体时删除入口不可用」的 UI 断言留给 T015。

## T015 回归断言（U1/U2/U8，SC-002）

改动：

- `components/settings/agents.tsx` 的智能体卡片标题与删除/设默认对话框改为 `agentDisplayName(agent)`（缺省回退 `readableAgentName`），移除仅供 ID 展示的 `formatAgentName`；旧 ID 仍作为标题 `title` 保留，便于悬停识别。
- 新增 `components/settings/__tests__/agents-identity.test.tsx`：
  - 改名只写 `displayName`，保存后以持久化值重新渲染，列表与编辑器仍读到原 ID `local-ai` 且 ID 字段只读。
  - 空/纯空白显示名保存回退为可读 ID；头像 `builtin:r2c3` 持久化；ID 复制写入剪贴板；重名（忽略大小写与首尾空白）与 41 字符均拒绝保存。
- 新增 `components/settings/__tests__/agents-delete-last.test.tsx`：仅剩一个智能体时删除按钮禁用且 `title` 说明「At least one AI agent is required」；多智能体删除默认项后仍恰好一个默认。
- `lib/agent-deletion.test.ts` 断言删除后会话 `agentId` 原样保留；`components/chat/standalone/hooks/__tests__/pi-agent-switch.test.tsx` 断言固定绑定会话在智能体被删后显示「This agent was removed (…)…」且不可发送，不改派。

命令与结果：

```bash
cd apps/screenpipe-app-tauri
TZ=UTC bun run test:vitest components/settings/__tests__/agents-identity.test.tsx \
  components/settings/__tests__/agents-connection-binding.test.tsx \
  lib/agent-deletion.test.ts \
  lib/__tests__/chat-storage.test.ts \
  components/settings/__tests__/agents-delete-last.test.tsx
# exit 0；5 passed files，56 passed tests

TZ=UTC bun run test:vitest components/settings/agents.test.tsx \
  components/settings/__tests__/agents-legacy-cloud.test.tsx \
  components/chat/standalone/hooks/__tests__/pi-agent-switch.test.tsx
# exit 0；3 passed files，55 passed tests

bun run typecheck
# exit 0
```

结论：

- U1（数据字段与纯逻辑）：改名、空名回退、头像引用与 ID 稳定性在持久化后重新读取仍成立。
- U2（编辑器）：显示名校验、ID 只读复制、头像与专长字段均按 FR-001/FR-009 工作。
- U8（删除与重分配兼容）：会话保留原 `agentId` 与 `agentBinding`，UI 显示智能体已移除；仅剩一个智能体时不可删除并说明原因。对应 SC-002。

状态：passed。唯一未覆盖的是真实应用重启（T025 负责）；本任务用持久化设置重新渲染模拟读取路径。

## T017/T018/T019 本机头像 IPC 与前端接入（U7，SC-003）

改动：

- 新增 `src-tauri/src/agent_avatars.rs`：
  - `import_agent_avatar`：Rust 侧原生单选对话框（png/jpg/jpeg/webp 过滤），源路径不进入 WebView；内容嗅探仅接受 PNG/JPEG/WebP；输入 ≤8 MiB、解码尺寸 ≤4096²、解码内存 ≤256 MiB；居中裁切为 256×256 并重编码 PNG（丢弃源元数据）；`.<uuid>.tmp` 写入后原子 rename，unix 下目录 0700、文件 0600。
  - `read_agent_avatar`：只接受规范小写 `local:<uuid v4>`；拒绝符号链接、非普通文件、越界路径与 >2 MiB 文件；返回 `tauri::ipc::Response` 原始 PNG 字节。该命令刻意不带 `#[specta::specta]`，因为 `Response` 无法生成 TS 类型；前端用 `invoke` 直接调用。
  - 头像根固定 `~/.screenpipe-avatars/`，读取/导入前校验其不是符号链接且与 `~/.screenpipe`、解析后的数据目录、`app_data_dir` 互不包含。
- `bun run bindings:generate` 仅新增 `commands.importAgentAvatar` 与 `ImportAgentAvatarResult`（12 行），无其他漂移。
- `components/agent-roles/agent-avatar.tsx`：`local:` 头像经 `read_agent_avatar` → Blob → `URL.createObjectURL`，卸载/替换时 revoke；加载失败回退首字占位且不改配置。所有列表、详情、选择器、会话行继续共用该组件。
- `components/settings/agents.tsx`：「Choose from computer」启用，接入 `commands.importAgentAvatar()`；成功写入 `local:<uuid>`，取消与错误保留旧头像；错误码映射为固定文案。

命令与结果：

```bash
cd apps/screenpipe-app-tauri
PATH="/opt/homebrew/opt/rustup/bin:$PATH" bun run test:tauri agent_avatars:: -- --nocapture
# exit 0；6 passed；0 failed
# 覆盖：三格式导入、损坏/伪装/超大/超尺寸、临时根存储后重新读取（等价重启）、
# 非法 ID（含 v1 与大小写同义）、符号链接、取消/导入结果序列化、受保护目录不重叠。

PATH="/opt/homebrew/opt/rustup/bin:$PATH" bun run bindings:check
# exit 0；1 passed

bun run typecheck
# exit 0

TZ=UTC bun run test:vitest components/settings/__tests__/agents-identity.test.tsx \
  components/agent-roles/__tests__/agent-avatar.test.tsx
# exit 0；2 passed files，11 passed tests

TZ=UTC bun run test:vitest components/agent-roles/agent-roles-section.test.tsx \
  components/rewind/agents-selector.test.tsx components/settings/agents.test.tsx
# exit 0；3 passed files，59 passed tests
```

说明：

- 本机 `cargo` 不在默认 PATH，命令通过 `PATH="/opt/homebrew/opt/rustup/bin:$PATH"` 交给既有 `test:tauri` / `bindings:*` 封装与机器级队列执行，未改用裸 cargo。
- 原生文件选择对话框本身不在自动化范围内；真实 App 的导入→重启→删除源文件在 T025 验证。
- 读取失败（文件缺失/损坏/越界）只影响头像展示，不修改设置或会话数据。

状态：passed（自动化范围）。T025 负责真实 App 端到端。

## T020/T021 设置分组与配置模型入口（U9，SC-006）

改动：

- `lib/settings-sections.ts` 的 `SettingsSection` 增加 `"agents"`；AI 组固定为 `ai-settings`（AI features）、`ai`（模型与密钥）、`agents`（智能体）三页，`ALL_SETTINGS_SECTIONS` 同步。
- `app/(main)/settings/page.tsx`：导航新增 `agents`（Bot 图标），`ai` 渲染 `AIConnectionsPanel`，`agents` 渲染 `AIAgents`，`ai-settings` 保持原面板；旧深链 `?section=ai` 仍落在模型与密钥页。
- `components/settings/agents.tsx`：移除内嵌的 `AIConnectionsPanel`；新增页面级 `configure-model-cta`（无任何启用模型时显示）与编辑器内 `editor-configure-model-cta`，均链接 `/settings?section=ai`；不阻止查看、改名、删除已有智能体。智能体详情在不可执行时提供 `Configure models` 按钮。
- 设置搜索索引按 provider / agents / AI features 拆分，`components/settings/ai-connections-panel.tsx` 导出自己的 `searchIndex`。

浏览器 mock 截图（`SCREENPIPE_WEB_PORT=1428 bun run dev:web`）：

- `evidence/u9-models-keys.png`：AI 组中 Models & keys 与 Agents 为两个独立入口；provider 页显示添加 LLM provider 与「无已启用模型」提示。
- `evidence/u9-agents-empty-models-cta.png`：Agents 页顶部出现 `Configure models` 入口，同时 Bob 卡片与编辑入口仍可用。

命令与结果：

```bash
cd apps/screenpipe-app-tauri
TZ=UTC bun run test:vitest lib/settings-sections.test.ts \
  components/settings/__tests__/settings-navigation.test.tsx \
  components/settings/__tests__/agents-configure-models-cta.test.tsx
# exit 0；3 passed files，26 passed tests

TZ=UTC bun run test:vitest components/settings
# exit 0；65 passed files，478 passed tests
```

`settings-navigation.test.tsx` 断言三个入口分别渲染 `section-settings-ai`、`section-settings-agents`、`section-settings-ai-settings`，且 `?section=ai` 不再落智能体页。`agents-configure-models-cta.test.tsx` 断言无连接/模型全停用时显示入口、有启用模型时隐藏，且两种状态下编辑器都可打开。

状态：passed。SC-006 的分组与入口部分满足；E2E 见 T022。

## T022 设置分组 E2E（U9，SC-006）

更新：

- `e2e/tests/settings-navigation.js` 的 section 列表加入 `agents`，并注明 `ai` 是 provider 页、`agents` 是独立智能体页。该文件不在当前 `e2e/wdio.conf.ts` 的采集范围（`specs: e2e/specs/**/*.spec.ts`），实际执行证据来自下面的 spec。
- `e2e/specs/settings-sections.spec.ts`：`SETTINGS_SECTIONS` 中 `ai` 只匹配 provider 关键词；新增 `agents`；把原「AI agents」用例拆成「Models & keys 与 Agents 分离」和「Agents 页渲染」两个用例，并各保存截图。spec 通过 `pinEnglishUiLocale()` 固定英文 locale。

命令与结果：

```bash
cd apps/screenpipe-app-tauri
bun run build:tauri:e2e
# exit 0；增量构建 2m 24s（首次完整构建 5m 16s）
strings -a src-tauri/target/debug-dev/screenpipe-app | rg -qi webdriver
# exit 0；确认最终二进制包含 E2E WebDriver 插件

env -u SCREENPIPE_DEV_USE_PROD_DATA SCREENPIPE_I18N_MODE=cached \
  SCREENPIPE_E2E_PERSIST_APP_LOGS=true \
  bun run wdio run e2e/wdio.conf.ts --spec e2e/specs/settings-sections.spec.ts
# exit 0；1 spec file passed；29 passing (27.9s)
```

其中与 U9/SC-006 直接相关的通过项：

- `keeps models and keys separate from the agents page`：`section-settings-ai` 存在且不含 `section-settings-agents`，provider 关键词命中。
- `navigates to the Agents page and renders agent controls`：`section-settings-agents` 存在并渲染。
- `loads Settings > ai|agents|ai-settings via the sidebar nav`：三个入口分别可进入。
- 真实 App 截图：`evidence/u9-e2e-models-and-keys.png`、`evidence/u9-e2e-agents.png`（隔离数据根，`env -u SCREENPIPE_DEV_USE_PROD_DATA`）。

第一次尝试的失败与原因（保留记录）：

- 首次 `wdio` 以 `WebDriver server did not start on port 4445 within 60000ms` 失败。检查发现 `target/debug-dev/screenpipe-app` 已被随后的原生 `cargo test`（`bindings:check`）重新链接成不带 `--features e2e` 的二进制：启动日志只有 dev isolation banner，`strings` 中无 `webdriver`，而 `deps/` 里仍留有 e2e 链接产物。
- 处理：先重新 `bun run build:tauri:e2e`，构建后校验二进制含 `webdriver`，紧接着运行 wdio，未再穿插任何原生构建/测试。生产实例在跑不会干扰 E2E，因为 `e2e` feature 会编译掉 single-instance 插件。
- 另：本机全局环境有 `SCREENPIPE_DEV_USE_PROD_DATA=1`，E2E 运行必须 `env -u SCREENPIPE_DEV_USE_PROD_DATA`，否则会指向正式 profile。

状态：passed。

## T023 规格一致性与 i18n 核对

核对对象：`spec.md`（FR-001–FR-024、SC-001–SC-006）、`plan.md`（文件清单与 Validation Plan）、`tasks.md`（T008–T022 与 Requirement Coverage）。

实现与规格一致：设置分组、默认对话智能体、固定会话绑定、身份编辑、头像引用、删除不变量均落在 `plan.md` 列出的文件内；未新增 DB writer、asset grant、HTTP 路由或静态挂载（`tauri.conf.json`/capabilities 无 023 相关改动），绑定生成仅新增本机头像导入命令与类型。

FR-019（i18n）核对：

- 新增界面文案全部走既有 `useGT()` / `msg()` / `gt()`，未引入裸文案。抽查命令与结果：

```bash
cd apps/screenpipe-app-tauri
rg -c 'ui\(' components/agent-roles/agent-roles-section.tsx components/settings/agents.tsx
# 19 / 127
rg -n 'gt\(' "app/(main)/settings/page.tsx" | head -3
# AI 组导航标签均由 gt() 包装（含新增 Agents）

# 构建期提取（gt 编译产物，gitignored）确认新文案已进入提取源：
for s in 'Configure models' 'No model configured' 'Built-in avatars' \
         'Shown in lists and chats' 'At least one AI agent is required'; do
  rg -c -F "$s" .localization/source/en.json
done
# 每条均为 1
```

- 对 023 提交范围内新增的 `.tsx` 做“裸 JSX 文案/裸属性文案”扫描，仅命中测试 mock 文案；toast 的 `title`/`description` 均以 `ui()` 包装。
- local edition 仍默认 `zh-CN`（`use-settings.tsx` 未改该分支）；zh-CN 缺翻译时按既有机制回退英文，不影响呈现。E2E 断言英文文案时用 `pinEnglishUiLocale()` 固定 locale（`settings-sections.spec.ts:94`），运行日志 `resolved:"en"`。
- 种子 `displayName: "Bob"`、`specialty: "通用工作助手"` 是持久化用户数据，按 data-model 的字面值只在创建时写入一次，不做运行时翻译；其余界面文案均 i18n。

未新增必填字段：

- TS：`displayName?`、`avatar?`、`specialty?` 均为可选；`chatDefaultAgentId?` 可选。
- Rust：三个身份字段与 `chat_default_agent_id` 均 `#[serde(rename = ..., default)]`（`store.rs:1808/1811/1814/1446`），缺省不阻塞读取。
- 归一化测试覆盖空列表补种、订阅状态切换与旧 Cloud 记录不被改写。

未改写历史 `id`：

- 编辑器只读展示 ID，保存按 `p.id === agent.id` 原地替换，ID 不来自可编辑输入（`components/settings/agents.tsx:745`）。
- 空 `aiAgents` 才补种 `local-ai`；已有记录（含自定义 prompt/model）在订阅变化与重新读取时逐字段保留（`settings-collection-normalization.test.ts` 的 seed preservation 用例）。
- 删除智能体只过滤列表与默认标记，不改写会话 `agentId`/`agentBinding`；T015 断言删除后绑定不变并显示已移除。

结论：spec/plan/tasks 与实现一致，FR-019 覆盖新增文案，未新增必填字段，未改写历史 `id`。状态：passed。

## T024 回归（SC-005）

命令与结果（2026-11-22，当前 worktree）：

```bash
cd apps/screenpipe-app-tauri
bun run typecheck
# exit 0；无输出

TZ=UTC bun run test:vitest components/settings components/chat components/rewind lib/__tests__
# exit 0；209 passed files，2043 passed tests，0 failed

PATH="/opt/homebrew/opt/rustup/bin:$PATH" bun run bindings:check
# exit 0；specta_bindings::tests::tauri_bindings_are_current ... ok（1 passed）

PATH="/opt/homebrew/opt/rustup/bin:$PATH" bun run test:tauri agent_avatars:: -- --nocapture
# exit 0；6 passed（同 T019，本机头像 IPC 覆盖导入、失败矩阵、重启等价读取）
```

与 T001 基线比对：

- T001 记录的基线为 351 files / 3842 tests（当时尚未实现 T008+）。实现后、修正测试种子期望后，同一基线范围（`lib components/settings components/rewind`）复跑为 359 files / 3878 tests，exit 0；新增用例均来自本规格。
- T024 的回归范围把 `lib` 收窄为 `lib/__tests__` 并加入 `components/chat`，因此文件/用例总数不与基线直接相减；判定标准是同一批既有文件无新增失败。结果 0 failed，未发现回归。
- `typecheck`、`bindings:check` 与头像原生单测均通过；未新增 DB writer、未扩大 asset scope、未改动录制热路径（与 T023 的核对一致）。

状态：passed。

## T025 真实 App 导入→重启→删除源文件

状态：blocked（原生文件选择器无法在当前环境自动化）。

2026-11-22 复核：宿主进程现在有 Accessibility/Automation 授权（System Events 能读取 screenpipe 窗口标题，025 的 OS 标题验收已用到）。再次尝试自动化 T025：

- 从 WebView 触发 `import_agent_avatar`（不等待），再用 System Events 轮询 `screenpipe` 与 `openAndSavePanelService` 进程的窗口/sheet，并尝试 ⇧⌘G 输入路径。
- 结果：原生面板不出现在 System Events 的窗口列表里；命令保持 pending，wdio 在应用模态面板未关闭时无法结束，最终只能终止本轮。
- 结论：macOS 的 Open 面板由独立服务承载，当前 WebDriver/System Events 组合仍无法可靠定位与操作；不再把这条实验路径留在仓库（临时 spec 已删除），也不加产品测试后门。
- 若后续要自动化，需要改用 macOS 原生 UI 测试框架（XCUITest）或为测试单独包一层可注入的文件选择器接口——两者都超出本轮范围。

原因：

- 导入入口调用 `tauri-plugin-dialog` 的原生 `blocking_pick_file`，打开的是 WebView 之外的 macOS `NSOpenPanel`。`e2e/wdio.conf.ts` 通过 `tauri-plugin-webdriver` 只能驱动 WebView DOM 与 `executeAsync`，不能定位或点击原生面板。
- 用 AppleScript/System Events 模拟按键需要本机授予 Accessibility/Automation 权限；首次尝试时没有该授权，且点击坐标可能落到正在运行的正式实例窗口上。2026-11-22 复核时授权已具备，但面板仍不可见（见上），因此未采用该方式。
- 没有为 E2E 增加绕过原生对话框的测试后门；产品代码未因验收改动。
- 真实 App 的隔离启动与设置页导航已由 T022 验证（`env -u SCREENPIPE_DEV_USE_PROD_DATA`，独立数据根）。剩余未自动化的一步仅是「点击 Choose from computer → 在原生面板选文件」。

已覆盖的等价证据：

- `stores_and_reads_after_restart_without_source_file`：写入后只从磁盘重新读取，不依赖进程内状态；源文件不参与读取（T019 原生 6 tests）。
- `agent-avatar.test.tsx`：IPC → Blob URL、卸载 revoke、读取失败回退首字，均不修改配置。
- 导入失败矩阵（损坏、伪装、超限、取消）在原生测试中断言旧头像不变。

人工复核步骤（真实 App，隔离数据根）：

1. `SCREENPIPE_DATA_DIR=$(mktemp -d) ./src-tauri/target/debug-dev/screenpipe-app`（先确认二进制含 `--features e2e` 或用正常 debug 构建；不要指向正式数据）。
2. 设置 → Agents → 编辑智能体 → Choose from computer，选择一张 PNG/JPEG/WebP。
3. 退出并重启 App，确认头像仍显示。
4. 删除原始图片文件，再次重启，确认头像仍显示（应用只读取 `~/.screenpipe-avatars/<uuid>.png`）。
