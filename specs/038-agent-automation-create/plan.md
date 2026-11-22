# Implementation Plan: Agent 自动化可视新建与任务面中文化

**Branch**: `feature/agent-automation-design` | **Date**: 2026-11-23 | **Spec**: [spec.md](spec.md)
**Input**: `specs/038-agent-automation-create/spec.md`
**代码基线**: `16eb547adee7a3c47e78a4d7e7821ca7b5e3f378`。当前 worktree HEAD 与该 SHA 一致；另有未提交的设计文档与 spec（`docs/features/pipes.md`、`docs/features/README.md`、`docs/features/agent.md`、`GLOSSARY.md`、`AGENTS.md`、`specs/038-agent-automation-create/`）。这些是设计输入，不是运行时改动，也不构成本轮实现授权。

> `setup-plan.sh` 输出的 `BRANCH=038-agent-automation-create` 是规格目录标识，不是 Git 分支；实际分支是 `feature/agent-automation-design`。

## Summary

本轮把任务（Pipe）从“只能通过聊天创建”补成“可视新建 + 可读可搜 + AI 辅助”的最小完整闭环，分三个可独立验证的切片：

1. **术语、显示名与翻译**：新增可选顶层 `PipeConfig.title`，列表与搜索读取 `title ?? name`；21 条内置任务中文化；任务面错译与硬编码英文修正；用旧英文 fixture 做逐字迁移与机器令牌守卫。
2. **可视新建**：新增 `POST /pipes/create` 与 `PipeCreateDialog`；`NEW` 在空列表也显示；显示名派生 ASCII 标识并处理冲突；触发时机复用 `PipeTriggerPicker` / `PipeScheduleBuilder`；Agent 复用 `AgentsSelector`；直接创建后选中新任务。
3. **AI 路径**：把创建/优化知识收敛到一份中文 `authoring-prompt.ts`；「交给 AI 完善」先以 `enabled: false` 落盘再跳 Chat；Optimize 携带当前配置并中文化正文。

复用现有 `PipeManager`、`parse_frontmatter`、`ensure_pipe_write_allowed`、`atomic_write`、`load_pipes`、`install_builtin_pipes`、`is_bundled_builtin_pipe`，复用 `AgentsSelector`、`PipeTriggerPicker`、`PipeScheduleBuilder`，不新增运行时依赖，不改 `src-tauri` 命令，不做数据库迁移。三个切片都改 `pipes-section.tsx` 或 `PipeConfig`，因此按 ① → ② → ③ 顺序集成，不标成可并行。

## Technical Context

- **模块与路径**：
  - 任务界面：`apps/screenpipe-app-tauri/components/settings/pipes-section.tsx`，新建 `components/settings/pipe-create-dialog.tsx`，新建 `lib/pipes/create-task.ts`，新建 `lib/pipes/authoring-prompt.ts`。
  - 复用界面：`components/settings/pipe-trigger-picker.tsx`、`components/settings/pipe-schedule-builder.tsx`、`components/rewind/agents-selector.tsx`、`lib/team-pipes.ts` 的标识校验。
  - Chat：`components/chat/schedule-prompt-dialog.tsx`、`components/chat/standalone/hooks/use-chat-window-events.ts`。
  - Core：`crates/screenpipe-core/src/pipes/mod.rs`；内置资产 `crates/screenpipe-core/assets/pipes/`；新增旧英文 fixture `crates/screenpipe-core/assets/pipes-legacy/`。
  - Engine：`crates/screenpipe-engine/src/pipes_api.rs`。
  - 文案：`apps/screenpipe-app-tauri/scripts/i18n/catalogs/zh-CN.json`。
  - 文档：`docs/features/pipes.md`、`docs/features/agent.md`、`docs/features/README.md`、`GLOSSARY.md`、`AGENTS.md`。
- **语言与依赖**：TypeScript/React/Next + Bun/Vitest；Rust workspace 的 `screenpipe-core`、`screenpipe-engine`。前端已有 `yaml@^2.8.1` 用于 frontmatter 序列化；Rust 已有 `serde_yaml`。不新增依赖。`regex` 在 core 中是可选依赖，本轮不启用；静态守卫用 Vitest/Node 实现。
- **接口与调用方**：
  - `POST /pipes/create`，请求 `{ name, content }`，成功 `{ success: true, name }`；错误返回明确状态与 `{ error, error_code? }`。调用方是 `pipes-section.tsx` / `create-task.ts`。
  - `PipeConfig.title: Option<String>`（Rust）与 `title?: string`（前端本地 `PipeConfig` 接口，不是 Tauri 生成绑定）；`parse_frontmatter`、`serialize_pipe`、列表、搜索、详情、Optimize 读取。
  - `PipeManager::create_pipe(name, content)`；`install_builtin_pipes()` 内新增旧英文副本迁移；`is_bundled_builtin_pipe` 同时识别当前中文与旧英文 fixture。
  - `AgentsSelector` 受控模式：`controlledAgentId`、`onControlledSelect`、`allowNone`、`noneLabel`、`agentFilter`、`allowAcpAgents`。预选值通过设置中的显式默认对话 Agent `chatDefaultAgentId` 解析，不按名字匹配，不硬编码 Bob 的 ID。
  - `PipeTriggerPicker` 新增可选 `onTriggerChange`：存在时只更新本地草稿，不向尚未创建的任务 POST；详情页保持原持久化路径。日程仍走 `PipeScheduleBuilder` / `onSaveSchedule`。
  - `ChatPrefillData` 与 `navigateHomeAndPrefill`：AI 路径用 `context` 放完整任务草案，`displayLabel` 只放摘要；不声称完整 `context` 一定在界面可见。
- **数据与部署**：任务数据仍是本地 `~/.screenpipe/pipes/<name>/pipe.md`；没有数据库 schema 迁移，没有 OS 权限、录制、暂停或隐私过滤改动。创建接口是本地 HTTP 用户动作，复用现有写入准入与限额；`atomic_write` 保持原子写入，不改变 SQLite 单 writer 约束。
- **验证工具**：`bun run typecheck`、`bun run test:vitest <targeted paths>`、`bun run dev:web`（Browser Mock）、`bun run dev:web:live`（真实 engine HTTP/WS）、`cargo test -p screenpipe-core pipes::`、`cargo test -p screenpipe-engine pipes_api::`。不跑原生构建、不跑 `src-tauri` 裸命令、不使用机器级构建队列。
- **性能与资源约束**：迁移在启动时执行 21 次逐字内容比较，随后立即 `load_pipes()`；不在调度热路径增加工作。创建是一次排他目录创建、一次原子写入和一次重载；没有需要编造的性能数字。

## Constitution Check

规划前与设计完成后均按 `.specify/memory/constitution.md` 与 `AGENTS.md` 核对。

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线与阶段明确；后续建议未被当作授权 | 规格固定在基线 `16eb547`，明确三个切片与 FR/SC；本轮只产出 plan/research/data-model/contracts/quickstart，不实现产品代码。 |
| 复用现有模块；兼容、迁移和恢复路径明确 | 复用 `PipeManager`、`parse_frontmatter`、`ensure_pipe_write_allowed`、`atomic_write`、`load_pipes`、`install_builtin_pipes`、`AgentsSelector`、`PipeScheduleBuilder`。`title` 可选，旧文件缺省回退目录名；旧英文内置按逐字 fixture 迁移，用户编辑与 tombstone 保留。 |
| 适用的录制持久化、单 writer、隐私与资源约束已覆盖 | 不改录制、OS 授权、暂停、PII 或 SQLite；创建只写任务目录并复用 `atomic_write`；失败只清理本次创建的临时文件/空目录；不覆盖既有任务。 |
| 本地 eval 和目标平台验证进入任务，原生检查使用官方队列 | 前端用 Vitest + Browser Mock，Rust 用普通 crate 测试；不新增 Tauri 命令，因此不需要原生构建或队列。若后续任务意外需要原生检查，按 `AGENTS.md` 的封装脚本执行，不裸跑 Cargo/Tauri。 |
| 需求、任务与验收对应；未执行和阻塞不会算通过 | Validation Plan 按 FR/SC 映射到命令或人工场景；`acceptance.md` 记录 SHA、diff、时间、退出状态；21 条内置任务只做静态守卫与人工审阅，不写“已验证运行”。 |

补充的术语与行为边界：用户可见名是「Agent 自动化」，代码标识继续是 Pipe；`ai_agent`（AIAgent 身份）与 `agent`（CLI 后端）不合并；`enabled` 只约束自动调度，不阻止手动运行；通知复选框表达意愿，详情页开关仍是权限权威入口。

**设计完成后复核**：Phase 0/1 产物（research、data-model、contracts、quickstart）没有引入新的原则偏离。新增复杂度只有三项，均记录在 Complexity Tracking；没有新增依赖、没有数据库迁移、没有 `src-tauri` 命令、没有录制/隐私/单 writer 改动。范围、迁移与验收映射保持与 spec 一致。

## Project Structure

### Documentation (this feature)

```text
specs/038-agent-automation-create/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/
│   └── pipes-create.md
├── quickstart.md
├── tasks.md
└── acceptance.md          # 实现阶段生成，记录真实执行证据
```

### Source Code (repository root)

| 路径 | 创建/修改/删除 | 责任与影响 |
|---|---|---|
| `crates/screenpipe-core/src/pipes/mod.rs` | 修改 | 新增 `PipeConfig.title`；新增 `create_pipe`；新增旧英文 fixture 常量与迁移；扩展 `is_bundled_builtin_pipe`；补单元测试。 |
| `crates/screenpipe-core/assets/pipes/**/pipe.md` | 修改 | 仅 `BUNDLED_BUILTIN_PIPES` 的 21 条中文化，保留目录名与机器令牌；`ai-prompt-journal`、`workflow-*/output.md`、`legacy-*.md`、`legacy-workflow-prompts/**` 保持英文。 |
| `crates/screenpipe-core/assets/pipes-legacy/**/pipe.md` | 创建 | `BUNDLED_BUILTIN_PIPES` 21 条的翻译前英文逐字副本；只用于迁移匹配与令牌守卫基线，不参与运行时展示。 |
| `crates/screenpipe-engine/src/pipes_api.rs` | 修改 | 新增 `create_pipe` handler、请求类型与 HTTP 测试；返回 400/409/500。 |
| `crates/screenpipe-engine/src/server.rs` | 修改 | 在 `/:id` 之前注册 `POST /pipes/create`，与 `/install`、`/favorites`、`/schedule/preview` 同组；不改变现有路由。 |
| `apps/screenpipe-app-tauri/components/settings/pipes-section.tsx` | 修改 | `NEW` 始终可见并打开模态框；删除旧 `creating` 详情面板与 `startPipeGeneration` 创建路径；列表/详情显示 `title ?? name`；搜索两者；接入设置中的 Agent 默认值；创建后选中；修正任务面文案（`NEW`、`Run now`、`Optimize`、`Config`、`Advanced`、`Runtime`、`Task definition` 未包 `ui()`）。 |
| `apps/screenpipe-app-tauri/lib/dev/browser-engine-mock.ts` | 修改 | 新增可变 pipes 列表与 `POST /pipes/create`（重名 409）；否则 `dev:web` 下创建“成功但看不见”。 |
| `apps/screenpipe-app-tauri/components/chat-sidebar.tsx`、`apps/screenpipe-app-tauri/app/(main)/home/page.tsx` | 修改 | 任务入口改用新键 `ui("Agent automations")`；不改共用的 `"Automations"` 词典条目，避免影响其他文案。 |
| `apps/screenpipe-app-tauri/lib/hooks/use-pipes.ts`、`apps/screenpipe-app-tauri/lib/hooks/use-running-pipes.ts`、`apps/screenpipe-app-tauri/components/settings/notification-pipe-controls.tsx`、`apps/screenpipe-app-tauri/components/standalone-chat.tsx` | 修改 | 四处标题读取从 flatten extras（`p.config.config?.title`）改为类型化 `p.config.title`，否则新增字段后这些位置读不到标题。 |
| `apps/screenpipe-app-tauri/components/settings/pipe-create-dialog.tsx` | 创建 | 五字段表单、最终标识展示、通知复选框、两个提交动作、错误与加载状态。 |
| `apps/screenpipe-app-tauri/lib/pipes/create-task.ts` | 创建 | 显示名到 ASCII 标识、冲突后缀、frontmatter/正文组装、通知行、客户端校验。 |
| `apps/screenpipe-app-tauri/lib/pipes/authoring-prompt.ts` | 创建 | 共享中文 authoring 知识、创建草案上下文、Optimize 上下文；不含创建/安装/启用动作。 |
| `apps/screenpipe-app-tauri/components/settings/pipe-trigger-picker.tsx` | 修改 | 新增可选 `onTriggerChange`；草稿模式不 POST、不调用 `applyOptimistic`；详情页行为不变。 |
| `apps/screenpipe-app-tauri/components/settings/pipe-schedule-builder.tsx` | 复用 | 新表单复用受控日程构建器；除非测试暴露缺口，否则不改。 |
| `apps/screenpipe-app-tauri/components/rewind/agents-selector.tsx` | 复用 | 受控单选、`allowNone`、非 ACP 过滤、配置状态点；不改可执行性判断。 |
| `apps/screenpipe-app-tauri/components/chat/schedule-prompt-dialog.tsx` | 修改 | 改用共享 authoring 知识；删除本地 `PIPE_CONTEXT` 与已废弃技能注释；保留 Chat 的创建/安装/启用动作尾部。 |
| `apps/screenpipe-app-tauri/scripts/i18n/catalogs/zh-CN.json` | 修改 | 任务列表、详情、配置、新建表单、通知相关中文条目；修正 `NEW`、`Run now` 等错译。 |
| `apps/screenpipe-app-tauri/lib/pipes/__tests__/create-task.test.ts` | 创建 | 标识派生、后缀、frontmatter、通知行、空/非法输入。 |
| `apps/screenpipe-app-tauri/lib/pipes/__tests__/authoring-prompt.test.ts` | 创建 | 上下文包含全部字段、草案、实际 API 地址；知识模块无动作尾部。 |
| `apps/screenpipe-app-tauri/components/settings/__tests__/pipe-create-dialog.test.tsx` | 创建 | 空列表入口、必填、Agent 预选、通知、直接创建与 AI 路径参数。 |
| `apps/screenpipe-app-tauri/scripts/i18n/__tests__/builtin-pipe-tokens.test.ts` | 创建 | 21 条当前与旧英文 fixture 的机器令牌集合一致；自然语言/输出标题允许变化。 |
| `docs/features/pipes.md`、`docs/features/agent.md`、`docs/features/README.md`、`GLOSSARY.md`、`AGENTS.md` | 修改 | 实现后把状态从 partial/draft 更新为实际状态，保持现状与目标分离；同步术语与入口。 |

## Implementation & Dependencies

### 切片 ①：术语、显示名与翻译

1. **旧英文基线**：在翻译前把当前 21 条 `assets/pipes/**/pipe.md` 逐字复制到 `assets/pipes-legacy/**/pipe.md`；不重排、不改行尾。新增 `LEGACY_BUNDLED_BUILTIN_PIPES` 常量（`include_str!`）。
2. **显示名**：在 Rust `PipeConfig` 加 `title: Option<String>`（`serde(default, skip_serializing_if = "Option::is_none")`），并在 `update_config` 增加 `"title"` 分支——没有它，配置接口写 `title` 会被 `KNOWN_FIELDS` 从 extras 删掉而类型化字段仍为空，标题静默丢失。前端本地 `PipeConfig` 加 `title?: string`。改列表、详情、搜索为 `title ?? name`，并把四处从 extras 读标题的调用方（`use-pipes.ts`、`use-running-pipes.ts`、`notification-pipe-controls.tsx`、`standalone-chat.tsx`）改为读类型化字段。旧文件里的顶层 `title:` 从此进入类型化字段，不再落进 flatten extras；这是期望行为，不做迁移。
3. **中文化**：只翻译 `BUNDLED_BUILTIN_PIPES` 列出的 21 条资产的 `title`、正文自然语言和输出标题；保留 API 路径、HTTP 方法、JSON 键、CLI 命令、`Api(...)`、frontmatter 键与 `kind` 值。保持英文原样的文件：`workflow-discovery/output.md`、`workflow-review/output.md`（`workflow_catalog.rs` 消费的机器合同）；`ai-prompt-journal/`（不在 `BUNDLED_BUILTIN_PIPES` 内）；`workflow-discovery/legacy-v1.md`、`legacy-before-notifications.md`、`legacy-workflow-prompts/**`（`builtin_migrations.rs` 的迁移锚点）。资产翻译后，`crates/screenpipe-core/src/pipes/mod.rs` 里从当前资产切片英文锚点的测试（如 `explicit_install_migrates_existing_meeting_speaker_rules_end_to_end`）与 `apps/screenpipe-app-tauri/lib/automation-pipe-evals.test.ts` 的英文 `toContain` 断言必须改为使用旧英文 fixture 或机器令牌断言，不能删掉测试意图。`meeting-summary` 与 `automate-my-work` 在 TS 侧还有硬编码英文 prompt 副本（`lib/utils/meeting-context.ts`、`lib/summary-templates.ts`），本轮不同步翻译，验收需记录这一已知不一致。
4. **迁移与识别**：在 `install_builtin_pipes()` 内按固定顺序处理已存在文件：① 等于当前内置内容 → 跳过；② 等于旧英文 fixture → 一次性写中文并 `continue`；③ 否则跑现有修复链，但 `builtin_migrations` 的替换来源改用旧英文 fixture（新增 `legacy_bundled_prompt()`），让英文副本先在英文谱系内收敛；④ 修复结果等于旧 fixture → 再翻译，否则按现有行为写回英文。这样不会把中文片段注入英文文档，也没有“两次启动才翻译”的窗口。用户改过的副本不碰；缺失文件继续遵守 tombstone；迁移已存在文件不清理 tombstone；写失败保留旧文件并记录，下次启动重试。`is_bundled_builtin_pipe` 同时接受当前内容与旧 fixture，确保迁移前未编辑副本不计入用户限额。修复链无法收敛的旧英文副本仍保持英文并计为用户任务，这是与现状一致的已知限制，验收需记录。
5. **任务面文案与守卫**：修正 `NEW`、`Run now` 等错译，把 `Optimize`、`Config`、`Advanced`、`Runtime`、`Task definition` 等硬编码英文接入中文词典，并补齐已包 `ui()` 但词典缺条目的 `Task details`；新建表单文案也走同一词典。Vitest 守卫按机器令牌集合比对当前资产与旧 fixture，不要求整段代码块逐字不变。

依赖：1.1 必须先于 1.2（fixture 必须是翻译前原文）；1.2 必须先于 1.3 的守卫最终通过；1.1 与 1.3 都改 `pipes-section.tsx`，按顺序提交，不并行改同一文件。

### 切片 ②：可视新建

1. **core create**：`PipeManager::create_pipe(name, content)` 复用 `validate_pipe_identifier`、`parse_frontmatter`、`ensure_pipe_write_allowed(name, None)`、`atomic_write`。先 `create_dir_all(pipes_dir)`（受信父目录），再对 `<pipes_dir>/<name>` 做排他 `create_dir`；`AlreadyExists` 直接返回冲突，不先 `exists` 再创建。写入成功后 `remove_tombstone`，再 `load_pipes()` 并核对内存中确实出现该 name；若未出现，保留已写文件并返回“已保存但未加载”的 500，不删除任务。
2. **API**：新增 `POST /pipes/create` handler。非法标识、解析失败、写入准入/限额 → 400；目录/文件/符号链接已存在 → 409；写入或重载失败 → 500。在 `server.rs` 的 pipe router 中把 `/create` 放在 `/:id` 之前注册，与 `/install`、`/favorites`、`/schedule/preview` 同组。既有 `/pipes/install` 不变。这是本仓库第一个返回非 200 状态的 pipe handler——现有 handler 都是 `Json<Value>` + 200、错误只靠 body，所以新 handler 必须返回 `impl IntoResponse`/`Response`，否则状态码发不出去；`pipe_setup_failure()` 只给 `error_code` 不给状态，409 需在 handler 里单独判 `AlreadyExists`。
3. **客户端组装**：`create-task.ts` 负责 `title` 必填、描述必填、标识派生（ASCII 小写、折叠分隔符、长度上限、空则 `task-YYYYMMDD-HHmm`）、冲突后缀（`-2`、`-3`，最多 10 次；409 时刷新列表后一律换下一个后缀并保留用户输入）、frontmatter/正文组装、通知行只在勾选时追加并使用当前 `apiBase`。定时写 `schedule_config`，事件写 `trigger`，都没有写 `schedule: manual`；直接创建写 `enabled: true`，通知复选框不写 `permissions`。
4. **表单**：`PipeCreateDialog` 包含显示名、描述、触发时机、Agent、完成后通知；触发时机打开 `PipeTriggerPicker`，其 `onTriggerChange` 只更新本地草稿；Agent 用 `AgentsSelector` 受控单选，`agentFilter` 排除 ACP，`allowNone`，初始值从 `chatDefaultAgentId` 解析（不存在、为 null 或 ACP → 空），非「可执行」仍可选。表单不新增置灰或拦截。
5. **列表整合**：`NEW` 去掉 `filteredPipes.length > 0` 条件；空列表示例改为填充表单而不是直接跳 Chat；删除 `creating` 详情面板、`startPipeGeneration` 创建路径（4 个调用点）和 `PIPE_CREATION_PROMPT`；创建成功后刷新列表、选中并展开新任务，toast 显示最终标识。
6. **Browser Mock**：`lib/dev/browser-engine-mock.ts` 必须补 `/pipes/create` 与可变 pipes 列表。现状是未知 POST 一律返回 `{success:true}` 而 `/pipes` 恒返回同一条固定任务，不补 mock 的话 `dev:web` 下创建会“成功但看不见”，组件测试与手工验收都会假通过。

依赖：2.1 与 2.2 可并行（core vs 前端纯函数），2.3 依赖两者；2.3 与切片 ① 共享 `pipes-section.tsx`，必须在 ① 合并后开始。

### 切片 ③：AI 路径

1. **共享知识**：新建 `authoring-prompt.ts`，保存中文的 screenpipe/Pipe 知识、`pipe.md` 格式、connections、context header、search API、artifacts、格式规则。模块只存知识；`schedule-prompt-dialog.tsx` 自己拼“创建/安装/启用”动作，新建表单的 AI 路径自己拼“编辑已有任务、用 config API 写回、确认后启用”动作，Optimize 自己拼执行记录/session 检查。
2. **创建草案上下文**：表单点击「交给 AI 完善」时先用同一 create API 以 `enabled: false` 落盘，再 `navigateHomeAndPrefill`。`context` 包含共享知识、标识/文件路径、显示名、触发时机、Agent、通知意愿、完整 `pipe.md` 草案和“不要重新创建”的要求；`prompt` 用描述原文；`displayLabel` 用摘要。Agent 写回用 `POST /pipes/:name/config` 的 `raw_content`；用户确认后才启用，并核对 `load_local_overrides` 的本机覆盖值。
3. **Optimize**：保留现有 `Optimize` 按钮、执行记录与 session 检查；前置当前 `title`、触发时机、Agent、connections、通知权限；正文中文化；命令、URL、参数名、字段名、路径保持原样；使用当前实例 `apiBase`。
4. **清理**：删除 `pipes-section.tsx` 的 `PIPE_CREATION_PROMPT`、`schedule-prompt-dialog.tsx` 的 `PIPE_CONTEXT` 和“mirrors ... / screenpipe-pipe-creator”注释；避免出现第二份知识来源。

依赖：3.1 先于 3.2/3.3；3.2 与 3.3 都改 `pipes-section.tsx`，顺序提交；切片 ③ 在 ② 之后开始。

### 提交与集成

每个 Task 单独 commit；三个切片从最新 `Master-2` 建 worktree，但 ②、③ 在 ①、② 合并后再创建，避免同一文件冲突。合并进 `Master-2` 用 `--no-ff`；不 push，除非用户明确要求。

## Migration & Recovery

- **旧英文内置迁移**：
  - 只对 `name` 相同且本地内容与 `assets/pipes-legacy/<name>/pipe.md` 逐字一致的副本执行一次 `atomic_write`，写入当前中文内容。
  - 用户编辑过的副本字节不同，保持原样，继续按用户任务计数；不得用哈希或模糊匹配替代逐字比较。
  - 缺失文件继续遵守 tombstone；迁移已存在文件不清理 tombstone，不复活已删除任务。
  - 写失败时保留旧文件并记录；下次启动重试；不删除用户目录、不删除 tombstone。
  - `is_bundled_builtin_pipe` 同时识别当前中文与旧英文，覆盖“迁移尚未成功”的窗口，使未编辑旧副本仍不计入用户限额。
- **启动顺序**：`install_builtin_pipes()` 在 `load_pipes()` 之前调用（App 的 `server_core.rs` 与 standalone 的 `screenpipe-engine.rs` 都是此顺序）；迁移放入前者即可保证扫描前完成。
- **创建失败**：
  - 排他 `create_dir` 失败于 `AlreadyExists` → 409；不覆盖、不删除既有目录。
  - `atomic_write` 失败 → 只移除本次创建的临时文件和空目录；不触碰任何既有任务。
  - `load_pipes()` 扫描失败被现有实现吞掉并返回 `Ok`，因此 handler 必须核对内存中是否出现新 name；未出现时返回 500 且保留完整文件，刷新/重启后可恢复。
  - 客户端 409：先刷新列表，一律换下一个后缀并保留用户输入。不得仅凭“同名已存在”判定本次创建成功——同名存在通常意味着另一个客户端写入了不同内容；失败方选中它就会丢弃自己的输入，AI 路径还会把别人的任务当成自己的草案继续改。只有能验证请求身份（同一次提交的重试令牌）且服务端确认该任务由本次请求写入时，才视为已创建并选中。宁可让冲突可见，也不覆盖。
- **AI 草案**：以 `enabled: false` 落盘；用户离开不自动删除；确认后通过配置/启用接口写回；本机覆盖值可能遮住 `pipe.md` 的 `enabled`，启用路径必须按现有 UI 的覆盖语义处理。
- **无数据库迁移、无 OS 权限变更、无不可逆用户数据改写**。不得用清空数据根作为测试回退。

## Validation Plan

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期结果 | 证据位置 |
|---|---|---|---|---|
| FR-001/002/004/009、SC-001/002/003 | `cd apps/screenpipe-app-tauri && bun run test:vitest components/settings/__tests__/pipe-create-dialog.test.tsx`；`bun run dev:web` 手工检查 | Browser Mock | 空列表 `NEW` 可见；五字段与必填生效；创建后选中/展开；列表与搜索读 `title ?? name` | `acceptance.md` 的 UI 条目 |
| FR-003、FR-013、SC-002/006 | `bun run test:vitest lib/pipes/__tests__/create-task.test.ts`；`cargo test -p screenpipe-core create_pipe` | 前端纯函数 + Rust `tempfile` 数据根 | 中文名得到合法 ASCII 标识；冲突 `-2`/`-3`；非法/已存在/符号链接被拒绝；无半写入 | `acceptance.md` 的创建接口条目 |
| FR-005、FR-014 | `bun run test:vitest lib/pipes/__tests__/create-task.test.ts` | 前端纯函数 | 无触发写 `schedule: manual`；定时/事件字段正确；通知行只在勾选时出现；未勾选不写权限规则 | `acceptance.md` 的通知/触发条目 |
| FR-006 | Vitest Agent 预选用例（合成 `chatDefaultAgentId`）+ 已安装 App 手工核对实际绑定 | 合成 Agent + 用户本机设置 | 默认对话 Agent 存在且非 ACP 时预选；缺失/null/ACP 留空；非「可执行」仍可选 | `acceptance.md` 的 Agent 条目；实际绑定标为本地验收 |
| FR-007/008/016、SC-005 | `bun run test:vitest lib/pipes/__tests__/authoring-prompt.test.ts`；`bun run dev:web:live` 手工走 AI 路径 | 真实 engine HTTP + 本地 Agent | 草案 `enabled: false`；上下文含全部字段与草案；写回走 config API；确认前不启用；Optimize 含当前配置与执行检查 | `acceptance.md` 的 AI 路径条目 |
| FR-010/011、SC-003/004 | `bun run test:vitest scripts/i18n/__tests__/builtin-pipe-tokens.test.ts`；人工审阅 21 条；`bun run dev:web` 检查任务列表与模板/首页卡片两个入口 | 当前资产 + 旧英文 fixture | 机器令牌集合一致；中文标题/正文可读；`meeting-summary` 的 `## Summary` 仍为英文；可见入口标题为中文而可见性过滤不变；不实际运行内置任务 | `acceptance.md` 的翻译条目 |
| FR-012、SC-008 | `bun run typecheck`；任务面 `rg` 扫描 + 人工审阅 | Browser Mock + 源码 | 范围内硬编码英文与明显错译修正；范围外文案不变 | `acceptance.md` 的文案条目 |
| FR-015、SC-006 | `cargo test -p screenpipe-core legacy_builtin` | `tempfile` 数据根 + 21 条 fixture | 未编辑旧副本迁移；用户编辑保留；tombstone 不复活；旧未编辑副本仍识别为内置；写失败保留旧文件 | `acceptance.md` 的迁移条目 |
| FR-017、SC-007 | `cargo test -p screenpipe-core pipes::`；`cargo test -p screenpipe-engine pipes_api::`；现有前端相关 Vitest；手工运行/权限/通知/安装/Workflows 检查 | 隔离数据根 | 手动运行、`enabled` 语义、权限、详情页通知开关、安装接口、Workflows 名称不回归 | `acceptance.md` 的回归条目 |

按实际风险选择已有回归、合同、集成或实机验证，不盲跑全仓库。相关 eval 必须在本地真实执行；队列/缓存不可用或原生检查缺失时记录 `blocked`，不用裸 Cargo/Tauri 绕过。翻译任务只做静态守卫与人工审阅，不实际运行 21 条内置任务。`acceptance.md` 记录被测 SHA、相关未提交 diff、执行时间、退出状态和剩余缺口。

## Complexity Tracking

| 新增复杂度 | 必要性 | 替代方案与影响 |
|---|---|---|
| 保留 21 条旧英文 `pipes-legacy` fixture | FR-015 要求逐字识别未编辑旧副本，且同一 fixture 可作为翻译令牌守卫基线；哈希或模糊匹配不足以证明“未编辑”。 | 只存哈希：实现更小，但无法满足逐字一致，误覆盖风险不可接受。按目录保留静态副本，成本仅限静态资产。 |
| `PipeTriggerPicker` 增加 `onTriggerChange` 草稿模式 | 新建时任务尚不存在，不能复用详情页的直接 POST 路径；加一个可选回调比复制整个选择器更小、更不易漂移。 | 复制选择器：会引入第二套触发器 UI 与持久化逻辑，违背单一来源。 |
| `title` 作为类型化顶层字段 | 列表/搜索/详情需要稳定显示名，且不能强迫改名目录；可选字段保持旧文件兼容。 | 用 flatten extras 读 `config.title`：无类型、易与用户自由字段冲突，无法作为产品字段。 |

本轮没有其他原则偏离。三个切片共享 `pipes-section.tsx` 与 `PipeConfig`，因此不宣称可无冲突并行；按 ① → ② → ③ 顺序集成。
