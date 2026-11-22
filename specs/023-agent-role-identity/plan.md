<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Implementation Plan: 智能体身份与对话归属

**Branch**: `feature/agent-role-identity` | **Date**: 2026-11-22 | **Spec**: [spec.md](spec.md)
**Input**: `specs/023-agent-role-identity/spec.md`
**代码基线**: `b9126e439fb1a189e0ec2c297eef4afa602931c8`；实施基线为 [024-agent-terminology](../024-agent-terminology/plan.md) 合入后的 `Master-2`。本 worktree 仅有本规格目录（未提交）。

## Summary

复用 024 改名后的 `AIAgent` 作为载体，增量保存显示名、头像引用与专长；不改连接结构、不建第二份库。新会话在发送首条消息时固定智能体，已形成会话不被改选、恢复事件或删除重分配覆盖。新增显式「默认对话智能体」，与后台继续使用的 `defaultAgent` 分开。设置页把 LLM provider 与智能体拆成两个 section：用户先配连接与启用模型，再创建智能体。Bob 的默认提示词改写为生活助手语气，保留 `.pi/skills` 加载与全部内置工具。内置头像使用截图切割产物（35 个 PNG，随应用静态打包）；本机图片经原生单选与窄 IPC 导入、读取，图像文件存放在现有 asset scope 之外，配置只保存 ID。选择器只暴露头像、名字与状态点。

## Technical Context

- **模块与路径**：`apps/screenpipe-app-tauri`（Next.js + React 前端、Tauri 原生壳）；`lib/hooks/use-settings.tsx`、`lib/chat-storage.ts`、`lib/agent-deletion.ts`（024 改名后）、`components/settings/agents.tsx`、`components/rewind/agents-selector.tsx`、`components/hooks/use-chat-conversations.ts`、`components/standalone-chat.tsx`、`app/(main)/home/page.tsx`、`app/(main)/settings/page.tsx`、`lib/settings-sections.ts`、`src-tauri/src/store.rs`，新增 `src-tauri/src/agent_avatars.rs`。文件名统一按 024 改名后的 `agent` 记法引用。
- **语言与依赖**：TypeScript/Bun/React；Rust/Tauri `2.11.2`、`tauri-plugin-dialog =2.6.0`、`image 0.25.5`（均已在基线依赖中，不新增 crate）。测试沿用 Vitest、Bun test、Cargo test 与浏览器 mock。
- **接口与调用方**：`AIAgent`（024 后）同时存在于 Rust（`store.rs`）、TS（`use-settings.tsx`）与生成的 `lib/utils/tauri.ts`；新增字段必须三处一致。会话 `agentId` 由 `use-chat-conversations.ts`、`standalone-chat.tsx`、`chat-storage.ts` 写入。新增两个 Tauri 命令，经 `tauri-helper` 扫描注册，生成绑定。
- **数据与部署**：设置继续存于加密 `store.bin`（串行写队列、last-good/previous）；会话继续存于数据目录 `chats/<id>.json`；头像文件位于 `~/.screenpipe-avatars/<uuid>.png`（0700/0600），不在 asset scope（`$APPDATA/**`、`$HOME/.screenpipe/**`）或本地 HTTP 静态目录内。不新增数据库表或 DB writer。
- **验证工具**：`bun run test:vitest`、`bun run test:bun`、`bun run typecheck`、`bun run dev:web`（浏览器 mock）、`bun run test:tauri`（官方原生队列）、`bun run bindings:check`；真实 App E2E 仅在需要原生边界时使用 `build:tauri:e2e`。
- **性能与资源约束**：头像导入为用户主动操作，不在录制/编码/音频回调节奏上；输入上限 8 MiB，解码上限 4096×4096，输出 256×256 PNG；不增加逐帧分配或后台轮询。

## Constitution Check

规划前与设计完成后均按 `.specify/memory/constitution.md` 与 `AGENTS.md` 核对。

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线与阶段明确；后续建议未被当作授权 | spec 记录基线、已确认决定、待定事项与非目标；任务指派/归档/导入导出明确排除；讨论稿仅作输入。 |
| 复用现有模块；兼容、迁移和恢复路径明确 | 复用 024 改名后的 `AIAgent`、连接解析、设置写入队列、会话文件与选择器；新字段可缺省；无 schema 迁移；删除重分配只收紧对话部分。 |
| 适用的录制持久化、单 writer、隐私与资源约束已覆盖 | 不触及采集、音频、SQLite；头像文件独立、限制大小、0700/0600、scope 外；设置失败保留 last-good。 |
| 本地 eval 和目标平台验证进入任务，原生检查使用官方队列 | Validation Plan 给出 vitest/typecheck/bindings/test:tauri/dev:web 的精确命令；原生构建只走官方队列。 |
| 需求、任务与验收对应；未执行和阻塞不会算通过 | 每个实现单元映射 FR/US；acceptance.md 区分 passed/failed/blocked/not-run。 |

## Project Structure

### Documentation (this feature)

```text
specs/023-agent-role-identity/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/agent-avatar-ipc.md
├── quickstart.md
├── checklists/requirements.md
├── inputs/agent-role-design.md
└── assets/avatars/            # 35 个 220×220 PNG + manifest.json
```

`tasks.md`、`acceptance.md` 在后续 `/speckit-tasks` 与本轮实施/验收时生成。

### Source Code (repository root)

| 路径 | 创建/修改/删除 | 责任与影响 |
|---|---|---|
| `apps/screenpipe-app-tauri/lib/agent-role.ts` | 新增 | 纯函数：显示名校验/重名、头像引用语法、兜底名与首字、绑定标记判断。无 I/O，供设置页、侧栏、选择器与测试共用。 |
| `apps/screenpipe-app-tauri/lib/agent-avatar.ts` | 新增 | 内置头像清单（r1c1…r5c7 → 路径）、`local:` 头像的 Blob URL 加载与释放（调用读 IPC）、失败回退。 |
| `apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx` | 修改 | `AIAgent` 增量字段；`Settings.chatDefaultAgentId`；`makeDefaultAgents()` 的 Bob 身份；升级时默认初始化。仅增量，不重写文件。 |
| `apps/screenpipe-app-tauri/src-tauri/src/store.rs` | 修改 | `AIAgent` 增加 `display_name`/`avatar`/`specialty`（serde default）；`Settings` 增加 `chat_default_agent_id`。不改变既有字段与序列化名。 |
| `apps/screenpipe-app-tauri/src-tauri/src/agent_avatars.rs` | 新增 | `import_agent_avatar`（原生选择、内容嗅探、限制、重编码、原子写入、权限）与 `read_agent_avatar`（按 ID 返回 PNG 字节）；路径策略校验；单元测试。 |
| `apps/screenpipe-app-tauri/src-tauri/src/main.rs` | 修改（一行级） | 增加 `mod agent_avatars;`。命令注册由 `tauri-helper` 扫描，不手改 handler 列表。 |
| `apps/screenpipe-app-tauri/lib/utils/tauri.ts` | 生成 | `bindings:generate` 产物，与 Rust 同批提交；以 `bindings:check` 验证。 |
| `apps/screenpipe-app-tauri/app/(main)/settings/page.tsx`、`lib/settings-sections.ts` | 修改 | 新增 `agents` section 与导航项；`ai` 只保留 provider；`renderSection` 分流；搜索索引拆分。 |
| `apps/screenpipe-app-tauri/components/settings/agents.tsx`（024 前的 `ai-presets.tsx`） | 修改 | 拆出智能体列表/编辑器；显示名（Unicode、重名校验）、只读 ID + 复制、头像选择（内置网格 + 本机导入）、专长；保存时不再用名称覆盖 ID。 |
| `apps/screenpipe-app-tauri/components/rewind/agents-selector.tsx`（024 前的 `ai-presets-selector.tsx`） | 修改 | 行内容改为头像 + 显示名 + 状态点；移除 provider、模型名、Default 徽章与四个管理按钮；保留选择与新建入口。调用点 props 语义不变。 |
| `apps/screenpipe-app-tauri/components/chat-sidebar.tsx`、`components/chat/standalone/composer-controls-row.tsx`、`components/chat/chat-tab-strip.tsx` | 修改 | 会话与当前智能体的身份展示；已绑定会话切换动作为「用 X 开新对话」。 |
| `apps/screenpipe-app-tauri/components/hooks/use-chat-conversations.ts` | 修改 | 首条用户消息时写入固定绑定标记；打开历史只恢复显示，不写默认；创建/恢复路径不再用当前选择覆盖已绑定会话。 |
| `apps/screenpipe-app-tauri/components/standalone-chat.tsx` | 修改 | 发送时锁定智能体；已绑定会话改选智能体走新会话；保存会话时保留绑定标记。 |
| `apps/screenpipe-app-tauri/lib/chat-storage.ts` | 修改 | 透传 `agentBinding`；保留 CAS/merge 语义；移除对已绑定会话的改派路径。 |
| `apps/screenpipe-app-tauri/lib/agent-deletion.ts`（024 前的 `ai-preset-deletion.ts`） | 修改 | 继续重分配 Pipe 与活动默认；停止改写会话 `agentId`；维持「至少一个智能体、唯一默认」不变量。 |
| `apps/screenpipe-app-tauri/lib/active-agent.ts`（024 前的 `active-ai-preset.ts`） | 修改/保留 | 记忆键继续服务窗口内上次选择；新对话的初始智能体改读 `chatDefaultAgentId`，不再把记忆键当默认。 |
| `apps/screenpipe-app-tauri/app/(main)/home/page.tsx`、新增 `components/agent-roles/` | 修改/新增 | 左栏「智能体」入口、列表（搜索/新建）、详情（开始对话/编辑/对话分区）。复用现有按钮、输入、对话框与焦点约束。 |
| `apps/screenpipe-app-tauri/lib/default-ai-agent.json`（024 前的 `default-ai-preset.json`） | 修改 | Bob 的默认提示词：生活助手语气，保留 `.pi/skills` 加载指令与 markdown 本地路径规则。Rust `include_str!` 与前端共享同一份。 |
| `apps/screenpipe-app-tauri/public/images/agent-avatars/avatar-r{1..5}c{1..7}.png` | 新增 | 35 个内置头像（从 `specs/023-agent-role-identity/assets/avatars/` 复制），220×220；由 Next 静态资源提供。 |
| `apps/screenpipe-app-tauri/lib/__tests__/agent-role.test.ts` 等 | 新增/修改 | 见 Validation Plan。 |

## Implementation & Dependencies

按可独立验收的交付单元执行；`U1` 是所有后续单元的类型与纯逻辑前置。同文件变更不并行。

1. **U1 数据字段与纯逻辑**（FR-001–004、009、018）
   - `AIAgent` 三处同步增加 `displayName?`、`avatar?`、`specialty?`；Rust 使用 `#[serde(default)]`，TS 类型可选。
   - `lib/agent-role.ts`：`displayName` trim/长度（1–40 字符）/大小写不敏感唯一性；`avatar` 引用解析（`builtin:rNcM`、`local:<uuid>`）；空名回退到可读化旧 ID；首字兜底。
   - `lib/__tests__/agent-role.test.ts` 覆盖中文/emoji/空/超长/重名/非法头像 ID。
2. **U2 编辑器**（FR-001、002、004、009、020；依赖 U1、U6）
   - 名称字段拆为「显示名」可编辑 + 「ID」只读（复制按钮）；保存逻辑改为保留 `id`，仅新建时生成。
   - 头像区：内置头像网格（35 项，懒加载，亮暗主题下边框沿用现有 token）、「从本机选择」按钮、清除回退。
   - 专长输入；`specialty` 为空时不显示该行。
3. **U3 智能体入口与详情**（US1；FR-005、006、007；依赖 U1、U4）
   - 主窗口左栏新增「智能体」；列表默认 Bob 置顶，支持按显示名/专长搜索；详情含「开始对话」「编辑智能体」与对话分区。
   - 对话分区区分「已绑定」与「旧配置关联」；旧关联只读展示，不计入固定绑定。
   - 复用现有对话框/焦点循环与空状态；不新增独立窗口。
4. **U4 会话固定绑定**（FR-005–007、018；依赖 U1）
   - 会话文件新增可选 `agentBinding?: "fixed"`；首条用户消息写入时设置并持久化 `agentId`。
   - 打开历史：仅恢复展示；`chat-agent-restore` 不再写默认；无 `agentId` 的会话（外部导入）显示未指定。
   - 已绑定会话在输入区改选智能体时，改为创建新会话；草稿允许直接改选。
   - 回归：两个智能体同一开场文字不被去重合并（`lib/chat-dedup.ts` 身份规则不变）。
5. **U5 默认对话智能体**（FR-008；依赖 U1、U4）
   - `Settings.chatDefaultAgentId: string | null`（Rust `chat_default_agent_id`，显式 `#[serde(rename = "chatDefaultAgentId")]`）。
   - 新装与 024 升级后的种子直接写入 `"local-ai"`（Bob）；字段缺失时一次性初始化：恰有一个 `defaultAgent === true` → 写入其 ID，零个或多个 → 保持 `null`；字段已存在但指向不存在的智能体时按空处理，在首次新对话时请用户选择。
   - 新对话入口读取该设置；智能体页发起使用所选智能体；打开历史与窗口内上次选择不改写它。
6. **U6 内置头像资源与展示**（FR-011、020；依赖 U1）
   - 35 个 PNG 从 spec assets 复制到 `public/images/agent-avatars/`，文件尺寸与清单核对。
   - `lib/agent-avatar.ts` 提供稳定映射；列表、详情、选择器、会话行统一使用同一组件与回退。
7. **U7 本机头像 IPC**（FR-012–015；依赖 U1；与 UI 并联）
   - Rust：`import_agent_avatar` 打开原生单选（Rust 侧持有路径，不经 WebView），内容嗅探 + 限制 + 方形裁切 + 256×256 PNG + 原子写入 + 0700/0600；返回 `local:<uuid>` 或取消。
   - Rust：`read_agent_avatar(avatarId)` 仅接受 `local:` 合法 ID，校验规范化路径在头像根内、拒绝符号链接与越界，返回 `tauri::ipc::Response` 的 PNG 字节；内置头像不经过该命令。
   - 路径策略：头像根为 `~/.screenpipe-avatars`；导入前校验其规范化路径不落在 `app_data_dir`、`~/.screenpipe`、运行时自定义数据目录或任何 asset scope 内，否则 fail closed。
   - 生成绑定：`bun run bindings:generate` → `lib/utils/tauri.ts`；`bindings:check` 验证。
8. **U8 删除与重分配兼容**（FR-017；依赖 U4）
   - `saveWithAgentReassignment`：Pipe 重分配、活动默认、唯一默认不变量保持；对话文件与内存会话保留原 `agentId`（已删除智能体按兜底展示）。
   - **保留「至少一个」**：两处 `length <= 1` 守卫保留；仅剩一个时删除入口不渲染并说明原因；`assertValidAiAgentUpdate`、`normalizeSettingsArrays`、Rust `backfill_default_agent` 与 `store_json_has_agents` 均不改。
   - 更新 `lib/agent-deletion.test.ts` 与相关 Chat 回归；明确记录这是一次有意的行为收紧。
9. **U9 设置页拆分**（FR-021、022；依赖 U1、U2）
   - `lib/settings-sections.ts` 增加 `agents`；`app/(main)/settings/page.tsx` 的 `navGroups` 增加「智能体」并让 `ai` 只渲染 `<AIConnectionsPanel />`；既有 `ai-settings`（AI features）保持不变，最终 AI 组为 `ai-settings`、`ai`、`agents`。
   - 智能体页承载列表、编辑器与默认对话智能体；搜索索引 `searchIndex` 拆成 provider、agents 与既有 AI features 三份，避免搜索把智能体字段指到 provider 页。
   - provider 页无连接或未启用模型时，智能体页与编辑器显示「先去配置模型」入口。
   - 同步 `lib/settings-sections.test.ts` 与 `e2e/tests/settings-navigation.js`；旧深链 `?section=ai` 仍落在 provider 页。
10. **U10 选择器简化**（FR-010、024；依赖 U1、U6）
    - 每行只留：勾选、头像、显示名、状态点。移除 provider 标签、模型名、Default 徽章、编辑/复制/设默认/删除按钮。
    - 保留底部「新建智能体」入口；管理操作统一指向智能体页。
    - 不可执行项用现有 `isAgentConfigured()` 判定，显示状态点并以 `aria-label`/`title` 说明原因。
11. **U11 Bob 默认提示词**（FR-023；依赖 U1）
    - 改写 `lib/default-ai-agent.json`（024 前为 `default-ai-preset.json`）：第一人称生活助手语气、简短口语；保留 `.pi/skills` 按需加载指令与 markdown 本地路径规则。
    - 不改 `allowed_tools`（仍为 `None`，即全部内置工具可用）；不改 `buildSystemPrompt()`。
    - 只影响新装与空列表补种；不覆盖既有用户的 `prompt`。
12. **U12 回归与验收证据**（SC-001–006）
    - 浏览器 mock 路径截图（智能体入口、设置页两个 section、选择器行）；隔离数据根重启验证；原生导入单测；`bindings:check`、`typecheck`、定向 vitest、`test:tauri`；证据写入 `acceptance.md`。

**FR/SC 覆盖对账**：FR-001–004 见 U1；FR-005–007 见 U3/U4；FR-008 见 U5；FR-009 见 U2；FR-010 见 U10；FR-011 见 U6；FR-012–015 见 U7；FR-016（智能体与连接引用语义不变）由 U1 的增量字段约束保证——不触碰 `connectionId` 解析，并由 U2 的编辑器回归断言；FR-017 见 U8；FR-018 见 U4；FR-019（i18n）由 U2/U3/U5/U9/U10 的新文案经既有 `ui()` 机制覆盖；FR-020 见 U2/U6/U10；FR-021、022 见 U9；FR-023 见 U11；FR-024 见 U10。SC-001 见 U12；SC-002 由 U2 与 U8 回归断言；SC-003 由 U6（素材完整性）与 U7（导入矩阵）覆盖；SC-004 见 U4；SC-005、006 见 U12。

## Migration & Recovery

- **字段兼容**：三个新字段与 `agentBinding` 均可缺省；读取时补默认，不批量写回。`store.bin` 结构版本不变，沿用现有加密、串行写队列与 last-good/previous。
- **默认初始化**：仅在 `chatDefaultAgentId` 缺失时执行一次；恰有一个 `defaultAgent` 则写入其 ID；否则保持 `null`，在首次新对话时请用户选择。不修改 `defaultAgent` 本身，后台（每日总结/首启总结）行为不变。
- **Bob 种子**：`makeDefaultAgents()` 为新装 `local-ai` 提供 `displayName: "Bob"`、`specialty: "通用工作助手"`、内置头像引用与新提示词；024 的破坏性升级同样会重置到这份种子，本规格不为旧数据提供保留分支。
- **提示词变更边界**：`lib/default-ai-agent.json` 只被种子构造与「列表为空补种」读取；没有「未改动种子 → 覆盖」的迁移。升级用户的智能体列表已被 024 重置，因此他们得到的也是这份新提示词；本规格不再为旧 prompt 提供保留分支。
- **头像文件**：目录惰性创建；导入写 `.<uuid>.tmp` 后原子 rename，启动时尽力清理残留临时文件；替换成功不强制清理旧文件（本轮允许孤儿文件，后续归档切片补引用计数清理），失败不影响设置保存。
- **回滚/降级**：移除新增字段不会使旧版本无法读取设置（serde/TS 均忽略未知字段）；头像文件与配置引用不一致时只降级显示，不删除智能体。不得为回退删除或改写已执行 migration，不得移动或清空用户目录。
- **不可逆边界**：本轮不删除任何既有数据；「已绑定会话不再随智能体删除改派」是行为收紧，实施前在变更说明与 UI 文案中明确。

## Validation Plan

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期结果 | 证据位置 |
|---|---|---|---|---|
| U1 显示名/头像引用/回退（FR-001–004） | `cd apps/screenpipe-app-tauri && TZ=UTC bun run test:vitest lib/__tests__/agent-role.test.ts` | 纯函数与合成数据 | 中文/emoji/空名/重名/非法 ID 全部按规则 | acceptance.md U1 |
| U2 编辑器（FR-009） | `TZ=UTC bun run test:vitest components/settings/__tests__/agents-identity.test.tsx components/settings/__tests__/agents-connection-binding.test.tsx` | jsdom + 合成设置 | 改名不动 ID；重名报错；头像选择持久化引用 | acceptance.md U2 |
| U3/US1 智能体入口（SC-001） | `SCREENPIPE_WEB_PORT=1427 SCREENPIPE_I18N_MODE=cached bun run dev:web` → `/home` → 智能体 → Bob → 开始对话 → 发送 | 浏览器 mock + 合成 fixture | 路径可完成；显示头像/名字；会话绑定 Bob | acceptance.md U3（截图） |
| U4 会话绑定（FR-005–007、SC-004） | `TZ=UTC bun run test:vitest lib/__tests__/chat-agent-binding.test.ts components/__tests__/chat-sidebar-grouping.test.ts` | 合成会话文件（含 024 版无 `agentBinding` 的会话、外部导入会话） | 已绑定不被改选/恢复/重分配覆盖；无 `agentId` 的导入会话显示未指定 | acceptance.md U4 |
| U5 默认智能体（FR-008） | `TZ=UTC bun run test:vitest lib/__tests__/chat-default-agent.test.ts` | 合成设置：无/一个/指向不存在 | 初始化与歧义处理符合规则；打开历史不改默认 | acceptance.md U5 |
| U6 内置头像（FR-011、020） | `TZ=UTC bun run test:vitest lib/__tests__/agent-avatar.test.ts`；浏览器 mock 亮/暗截图 | 35 个素材 + mock | 映射完整；缺失回退；亮暗可辨 | acceptance.md U6 |
| U7 头像 IPC（FR-012–015） | `cd apps/screenpipe-app-tauri && bun run test:tauri agent_avatars:: -- --nocapture` | 原生队列 + fixture 字节（PNG/JPEG/WebP/损坏/超限） | 成功/拒绝/取消/原子写入/权限/路径策略 | acceptance.md U7 |
| U7 绑定一致性 | `bun run bindings:check`；改动命令后先 `bun run bindings:generate` | 官方原生队列 | 无漂移；`lib/utils/tauri.ts` 与 Rust 一致 | acceptance.md U7 |
| U8 删除兼容（FR-017） | `TZ=UTC bun run test:vitest lib/agent-deletion.test.ts lib/__tests__/chat-storage.test.ts components/settings/__tests__/agents-delete-last.test.tsx` | 合成 Pipe/会话；单智能体与多智能体 | 对话不被改派；Pipe 仍重分配；最后一个不可删且给出原因 | acceptance.md U8 |
| U9 设置拆分（FR-021、022、SC-006） | `TZ=UTC bun run test:vitest lib/settings-sections.test.ts components/settings/__tests__/settings-navigation.test.tsx`；浏览器 mock 截图 | 空 provider / 已启用模型 | 两个 section 独立；旧深链落在 provider；空状态给入口 | acceptance.md U9（截图） |
| U10 选择器（FR-010、024、SC-006） | `TZ=UTC bun run test:vitest components/rewind/agents-selector.test.tsx` | 合成智能体：可执行/未配置/待修复 | 行内无 provider/模型/管理按钮；状态点可辨识 | acceptance.md U10 |
| U11 Bob 提示词（FR-023） | `TZ=UTC bun run test:vitest lib/hooks/__tests__/settings-collection-normalization.test.ts lib/chat/__tests__/system-prompt.test.ts`；新装 mock 打开 Chat | 新装种子 vs 024 重置后的 fixture | 两者都用新提示词；不存在覆盖旧 prompt 的代码路径 | acceptance.md U11 |
| 类型与相关目录回归（SC-005） | `bun run typecheck`；`TZ=UTC bun run test:vitest components/settings components/chat lib/__tests__` | 本地 | 退出码 0；无新增失败 | acceptance.md SC-005 |
| 隔离重启与真实 App（US3） | 按 `docs/macos-dev-builds.md` 构建隔离 E2E 或用 `bun run dev:tauri`；导入→重启→断开源文件 | 隔离数据根；不读取正式实例 | 头像持久化；源文件删除后仍显示 | acceptance.md US3（人工项） |

原生队列或缓存不可用时记录 `blocked`，不以裸 Cargo/Tauri 绕过；浏览器 mock 结果不描述为原生验证。

## Complexity Tracking

| 新增复杂度 | 必要性 | 替代方案与影响 |
|---|---|---|
| 一个原生头像模块（2 个命令） | 本机图片不能放入 `store.bin`（会膨胀加密快照），也不能放在现有 asset scope 内；窄 IPC 是同时满足持久化与读取限制的最小方式 | 仅内置头像（不做上传）可省掉该模块，但不满足本轮本机图片需求 |
| 35 个静态头像素材（约 1.1 MB） | 用户明确要求使用截图切割产物作为内置头像 | 生成或外链头像会引入授权/网络依赖；不采用 |
| 会话新增 `agentBinding` 标记 | 需要区分「固定绑定」与无标记的历史/导入会话，否则历史归属无法可靠展示 | 仅凭 `agentId` 无法区分，会在 UI 上误导 |
| 设置新增一个 section | provider 与智能体的心智模型差异大；混在一页会让用户不知道模型属于谁 | 不拆则保留现有 3.8k/月的两页往返困惑，且新身份无处安放 |

## 后续切片

- `docs/superpowers/plans/2026-11-22-agent-alma-borrow-roadmap.md`：Alma P0/P1 借鉴项的归属。本规格只做身份；Agent Flow、composer 控制密度、窗口标题状态归 025，委派路由归 026，分层模型 / 记忆 / 工作区面板各自单独切片。