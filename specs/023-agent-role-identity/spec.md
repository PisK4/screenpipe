<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Feature Specification: 智能体身份与对话归属

**Feature Branch**: `feature/agent-role-identity`
**Created**: 2026-11-22
**Status**: Draft
**Input**: User description: "把 Preset 提升为有名字、头像、专长的智能体（左栏管理、开始对话、编辑），新对话固定智能体，Bob 为显式默认，内置头像取自用户提供的截图拼图，另支持用户本机图片；任务指派与归档为后续切片。"

**前置切片**：[024-agent-terminology](../024-agent-terminology/spec.md)。本规格中的标识符与持久化键均指 024 完成后的命名（`AIAgent`、`aiAgents`、`agentId`、`agent:` 等）。024 未合入前不得开工。

## Baseline & Scope

- **代码基线**：`b9126e439fb1a189e0ec2c297eef4afa602931c8`（`Master-2`）；实施基线为 024 合入后的 `Master-2`。
- **所属阶段**：本地全开放版（保留内置 AI、自选 Provider、HTTP/CLI/MCP 与本地历史）。
- **覆盖模块**：
  - 设置与持久化：`apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx`、`apps/screenpipe-app-tauri/src-tauri/src/store.rs`
  - 设置页导航：`apps/screenpipe-app-tauri/app/(main)/settings/page.tsx`、`apps/screenpipe-app-tauri/lib/settings-sections.ts`
  - 智能体编辑与选择器：`apps/screenpipe-app-tauri/components/settings/agents.tsx`、`apps/screenpipe-app-tauri/components/rewind/agents-selector.tsx`（024 改名后）
  - 会话与聊天展示：`apps/screenpipe-app-tauri/lib/chat-storage.ts`、`apps/screenpipe-app-tauri/components/hooks/use-chat-conversations.ts`、`apps/screenpipe-app-tauri/components/standalone-chat.tsx`、`apps/screenpipe-app-tauri/components/chat-sidebar.tsx`、`apps/screenpipe-app-tauri/components/chat/standalone/composer-controls-row.tsx`
  - 主窗口入口：`apps/screenpipe-app-tauri/app/(main)/home/page.tsx`
  - 删除与重分配兼容：`apps/screenpipe-app-tauri/lib/agent-deletion.ts`（024 改名后）
  - 头像资源与 IPC：`apps/screenpipe-app-tauri/public/images/agent-avatars/`、`apps/screenpipe-app-tauri/src-tauri/src/`（新增头像模块）
- **来源与前序规格**：
  - 用户 2026-11-21 至 2026-11-22 的方案讨论、确认与截图输入。
  - [Agent Role 方案](inputs/agent-role-design.md)（讨论稿副本，基线 `Master-2@b9126e439`）。
  - SDD 001 `specs/001-local-ai-provider-defaults/`：`AIPreset` 与 `AIConnection` 分离、连接迁移与配置状态。
- **已确认决定**：
  1. 智能体是对话可选用的 AI 使用身份；任务指派（Activity、每日总结、会议、Pipe、Workflows）与智能体归档属于后续切片，本轮不改后台选择规则。
  2. 一条新对话固定一个智能体；换智能体时新开一条，不自动继承旧对话内容或执行会话。
  3. 新装默认智能体为 Bob（现有 `local-ai` 种子的显示身份）；「默认对话智能体」采用显式设置，不再等同于「上次选择」。
  4. 内置头像使用用户提供的截图拼图切割产物（5 行 × 7 列，共 35 个，见 `assets/avatars/`）；用户也可从本机选择图片，导入后成为应用内素材。
  5. `id` 保持不变；改名只改显示名。旧会话、Pipe 配置与 CLI/MCP 对 ID 的引用不因本轮改变语义。
  6. **设置页拆分**：LLM provider（连接、凭据、模型目录与启用）与智能体（身份、提示词、默认）分属两个页面，同组不同页；用户先配置 provider，再创建智能体。
  7. **Bob 的默认提示词**改写为生活助手语气，保留 `.pi/skills` 加载指令与全部内置工具；只影响新装与空列表补种，不覆盖既有用户的提示词。
  8. **至少保留一个智能体**：不允许删光；最后一个的删除入口不可用。存储健康判定与补种逻辑保持现状。
  9. **选择器只暴露身份**：头像 + 显示名 + 极简状态点；不显示 provider、模型名、默认徽章与管理按钮。
- **待定事项**：
  1. 内置头像素材对外发布的授权确认。本地实现与验收不受阻；公开分发或随安装包发布前需确认素材权利归属并记录决定。
- **非目标**：任务智能体指派与「用于」反查、智能体归档/移除、导入导出、团队共享、头像生成、公共 API/CLI/MCP 改名（归 024）、跨智能体上下文继承、`aiConnections` 结构变更、智能体市场。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 从智能体入口开始一次有身份的对话 (Priority: P1)

用户打开主窗口，在左栏看到「智能体」；列表以头像、名称和一句专长呈现，默认智能体 Bob 排在最前。选择智能体进入详情，看到「开始对话」「编辑智能体」；开始对话后在既有 Chat 中提问，回答使用该智能体的提示词与所选模型。

**Why this priority**：这是把配置项变成可理解身份的最小闭合路径；没有它，后续任务指派没有可用的载体。

**Independent Test**：在浏览器 mock（`bun run dev:web`）用合成设置打开 `/home`，进入智能体列表，选择 Bob，开始对话并发送一条合成消息；断言会话绑定 Bob 的 ID，侧栏与面板显示 Bob 的头像和名字，旧 ID 未被改写。

**Acceptance Scenarios**：

1. **Given** 新装仅有未配置的 Bob，**When** 打开智能体详情，**Then** 显示「配置模型」入口并跳转到 provider 页；录制、查询与既有历史照常可用，不阻塞进入 Chat。
2. **Given** 智能体 A 与 B 共用同一模型和连接，**When** 从 A 的会话切换到 B，**Then** 创建新的会话；A 的会话保持 A 的绑定，不继承 A 的消息、附件或执行会话。
3. **Given** 某会话已有用户消息，**When** 再次打开该会话，**Then** 恢复其自身智能体，不被当前全局选择覆盖。

### User Story 2 - 改名与头像不破坏引用 (Priority: P1)

用户把默认智能体改名为「小码酱」、更换头像、填写专长。旧会话、旧 Pipe 配置与既有 CLI/MCP 用法仍指向同一 `id`；历史会话仍可打开并显示新名字。

**Why this priority**：现有编辑把名称直接写入 ID，且保存时把消失的 ID 当作删除；若不在本轮拆开，改名会造成历史与任务引用漂移。

**Independent Test**：合成设置中含 `id: "local-ai"` 的智能体与一条引用它的会话；改名、换头像、保存后重启读取，断言 ID 不变、会话可打开、显示名为新名字。

**Acceptance Scenarios**：

1. **Given** 旧配置引用 `local-ai`，**When** 显示名改为中文，**Then** ID 仍为 `local-ai`，旧会话与 Pipe 引用仍解析到该智能体。
2. **Given** 显示名与另一智能体同名（忽略大小写与首尾空白），**When** 保存，**Then** 明确报错且不覆盖另一智能体。
3. **Given** 显示名为空，**When** 保存，**Then** 回退到旧 ID（可读化）或自动生成名，不出现空标题。

### User Story 3 - 内置头像与本机图片 (Priority: P2)

用户从内置头像集（截图切割产物）中挑选，或从本机选择 PNG/JPEG/WebP 图片。导入后头像在智能体列表、详情、聊天面板与选择器中一致显示；源文件被移动、重命名或删除后仍可显示。

**Why this priority**：头像是指认智能体的主要线索；没有可靠的素材来源与导入规则，身份化会退化成改名换皮。

**Independent Test**：在隔离数据根中导入一张合成 PNG，替换智能体头像，重启 App 后仍显示；导入损坏文件与超限文件被拒绝且旧头像不变；删除源文件后头像仍显示。

**Acceptance Scenarios**：

1. **Given** 内置头像网格，**When** 选择其中一个，**Then** 立即显示并持久化头像引用，不写入图像字节到 `store.bin`。
2. **Given** 本机合法图片，**When** 导入，**Then** 生成应用内头像素材，配置只保存引用；源文件后续移动不影响显示。
3. **Given** 损坏、伪装格式或超限文件，**When** 导入，**Then** 拒绝并保留旧头像，提示可操作原因。
4. **Given** 用户取消文件选择，**When** 返回编辑器，**Then** 旧头像与表单其他内容不变。

### User Story 4 - 先配置 provider，再创建智能体 (Priority: P1)

用户进入设置，看到「模型与密钥」和「智能体」两个独立页面。先在前者添加连接、填好凭据、勾选启用的模型；再到后者创建智能体并选择其中一个已启用的模型。没有可用模型时，智能体页给出直达配置的入口。

**Why this priority**：两块内容的心智模型差异极大（服务端凭据 vs 有身份的助手）；混在一页会让用户不知道「模型」属于谁。

**Independent Test**：在空设置下打开设置页，断言两个 section 独立可达；provider 页空时智能体页显示配置引导；配置一个连接并启用模型后，智能体编辑器能选到该模型。

**Acceptance Scenarios**：

1. **Given** 无任何连接，**When** 打开智能体页，**Then** 显示「先去配置模型」入口，且不阻止查看与编辑已有智能体。
2. **Given** 已启用两个模型，**When** 在智能体编辑器选择模型，**Then** 只能从该连接已启用的模型中选择。
3. **Given** 深链 `?section=ai`，**When** 打开，**Then** 落在 provider 页；旧书签不失效。

### Edge Cases

- 旧记录缺少 `displayName`、`avatar`、`specialty`：运行时回退，不批量改写存储。
- 头像文件缺失、不可读或头像 ID 非法：显示兜底图案/首字，不回写配置、不删除智能体。
- 显示名包含 emoji、组合字符或超长文本：列表截断展示，详情显示完整值；保存按统一长度规则校验。
- 两个智能体共用同一头像或同一连接：允许；修改共享连接时仍按既有引用关系提示。
- 旧会话 `agentId` 指向已不存在的智能体：会话仍可在全局历史打开，显示「智能体已移除」与旧 ID 兜底名，不自动改派。
- 旧会话、新会话、草稿同时打开：只有草稿允许改选智能体；发送首条消息时锁定。
- 内置头像素材缺失或损坏：该内置项不展示；其余内置项与导入头像不受影响。
- 头像导入写入失败、磁盘不足或权限被拒：保留旧头像并提示；不产生半写入的可见头像。
- 只剩一个智能体：删除入口不可用并说明原因，而不是点击后报错。
- 升级用户：智能体列表与旧聊天已由 024 的破坏性升级重置/移走，本规格不再有「保留旧名称/旧 prompt/旧选择」的分支。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**：智能体列表与详情以显示名为唯一展示名；缺少显示名时回退到可读化的旧 ID。`id` 创建后不可由用户编辑，旧记录 ID 不变。
- **FR-002**：显示名接受 Unicode（含中文、emoji）；保存时 trim，执行长度上限与忽略大小写的重名校验；空显示名按 FR-001 回退，不产生空标题。
- **FR-003**：智能体持久化头像引用：内置头像 ID（`builtin:rNcM`）或本机导入头像 ID（`local:<uuid>`）；不持久化源文件路径、图像字节或 base64 到 `store.bin`。
- **FR-004**：`specialty` 为纯展示文案，只用于列表/详情帮助人识别；不参与自动路由、模型选择或任务派发；为空时列表不显示该行。
- **FR-005**：新会话在发送首条用户消息时记录智能体绑定；复用 024 后的 `agentId` 字段作为会话引用。绑定一经形成，不被后续全局选择、`chat-agent-restore`、删除重分配或跨窗口恢复改写。
- **FR-006**：草稿允许改选智能体；已形成会话的输入区在选择其他智能体时改为「用 X 开新对话」动作，不直接改写当前会话。
- **FR-007**：打开已绑定会话时恢复其自身智能体，不改变「默认对话智能体」设置。
- **FR-008**：新增显式的「默认对话智能体」设置，与「上次选择」分离。普通入口开新对话使用该默认；从智能体页发起使用所选智能体；打开历史不改写它。新装与 024 升级后由种子 `makeDefaultAgents()` 写入 `"local-ai"`（Bob）；字段缺失时执行一次性初始化——恰有一个 `defaultAgent === true` 则写入其 ID，零个或多个则保持空；指向已不存在的智能体时按空处理，并在首次新对话时请用户选择，不猜测。
- **FR-009**：编辑器拆分「显示名」与「ID」：显示名可编辑；ID 只读展示，并提供「复制 ID」供高级用法。
- **FR-010**：智能体选择器只显示头像、显示名与极简状态点；不显示 provider、模型名、默认徽章与编辑/复制/设默认/删除按钮。不可执行的智能体保留在列表中并以状态点区分（未配置、待修复），悬停或聚焦时给出原因，不静默替换。
- **FR-011**：内置头像集为截图切割产物（5 行 × 7 列，`r1..r5` × `c1..c7`，35 个，220×220 PNG），随应用静态资源打包；选择后立即生效。素材清单与坐标记录在本规格 `assets/`。
- **FR-012**：本机图片导入只接受按内容识别的 PNG/JPEG/WebP；限制输入字节、像素尺寸与解码内存；统一裁切为方形并缩放，重编码为去除元数据的 PNG；写入每用户应用目录，文件仅所有者可读写。
- **FR-013**：本机头像通过窄 IPC 读取：入参只接受头像 ID，不接受路径；仅对本机导入头像返回有上限的图像字节；内置头像走静态资源，不经过该 IPC。
- **FR-014**：头像存放目录不得位于已授权的 asset 协议 scope、运行时追加的数据目录授权范围或本地 HTTP 可服务的静态目录内；不新增 asset grant、HTTP 路由或静态挂载。路径校验失败时导入 fail closed 并提示。
- **FR-015**：导入失败、取消、超限或格式不符时不改变旧头像、不产生可见的半成品；替换成功后旧的本机头像文件可清理，清理失败不影响保存结果。
- **FR-016**：智能体与连接的引用关系保持既有语义：多个智能体可共享连接与模型；智能体身份不持有连接凭据；修改共享连接时仍能看到受影响的智能体。
- **FR-017**：至少保留一个智能体：仅剩一个时删除入口不可用并说明原因；既有删除入口保持「唯一默认」不变量，Pipe 配置的重分配行为维持现状。删除智能体不得改写已绑定会话的智能体。
- **FR-018**：旧会话仅凭 `agentId` 关联时按「上次使用」或「旧配置关联」展示，不计入该智能体的已绑定会话；新会话的绑定与旧关联在数据与展示上可区分。
- **FR-019**：新增 UI 文案走现有 i18n 机制（zh-CN 与英文均可呈现）；local edition 默认 `zh-CN`，E2E 断言英文文案时须固定 locale。中文统一用「智能体」，英文用 Agent。种子的 `displayName`/`specialty` 属于用户可编辑的持久化数据，按创建时 locale 生成一次，不做运行时翻译；其余界面文案必须 i18n。
- **FR-020**：设计约束：彩色只用于头像本身与状态点；头像不扩散为装饰、不生成 emoji 文案；选中/焦点状态沿用现有中性信号；亮暗主题均可辨认。
- **FR-021**：设置导航新增「智能体」section（id `agents`），与「模型与密钥」（id `ai`）同组不同页；`ai` 保留连接、凭据、模型目录与启用；`agents` 承载智能体列表、编辑器与默认对话智能体；既有 `ai-settings`（AI features）保持不变，最终 AI 组为 `ai-settings`、`ai`、`agents`。旧深链 `?section=ai` 仍落在 provider 页。
- **FR-022**：provider 页无可用连接或未启用模型时，智能体页与编辑器给出直达配置的入口；不阻止查看、改名与删除已有智能体。
- **FR-023**：Bob 的默认提示词为生活助手语气（像一个人，而非工具说明），保留 `.pi/skills` 按需加载指令与既有 markdown 本地路径规则；只用于新装与空列表补种，不覆盖既有用户的提示词。提示词不获得额外数据访问或外发权限。
- **FR-024**：选择器的管理操作（编辑、复制、设为默认、删除、新建）统一移到智能体页；选择器仅保留选择与「新建」入口。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 设置 `aiAgents` 数据格式（024 后） | `AIPreset` 仅含 `id`、prompt、provider、url、model、`apiKey`、limits、`connectionId`、`acpAgent`、`defaultPreset`；`store.rs:1780` 与 `use-settings.tsx:85` 一致 | 增量字段 `displayName`、`avatar`、`specialty`，均有默认值/可缺省；其余字段与序列化名不变 | 024 改名后的 `store.bin` 可直接读取；旧格式数据已在 024 升级时按丢失清单重置，本规格不读旧键；不回写或重命名旧 `id` |
| 会话文件 `chats/<id>.json` | `agentId`（024 后）为「最后使用的智能体」，可被改选与删除重分配覆盖（`lib/chat-storage.ts:816`） | 新会话的 `agentId` 为固定绑定；已形成会话不被覆盖 | 024 改名后的会话文件格式；024 升级已把旧聊天整体移出数据根，因此本规格只面对新格式文件；外部导入的会话可以没有 `agentId`，显示未指定，不新增必填字段 |
| 设置导航 | `ai` 一个 section 同时渲染连接面板与智能体卡片（`components/settings/ai-presets.tsx:2603`） | 拆为 `ai`（provider）与 `agents`（智能体） | 旧深链、`settings-nav-*` 选择器与 `lib/settings-sections.ts` 同步更新 |
| 选择器行 | 勾选 + provider logo + 名字 + Default 徽章 + provider 标签 + 模型名 + 四个管理按钮（`components/rewind/ai-presets-selector.tsx:2461-2510`） | 勾选 + 头像 + 显示名 + 状态点 | 调用点 props 语义不变；不可用状态仍可辨识 |
| 智能体编辑器名称字段 | 编辑器把「名称」直接写 `id`，校验只允许 ASCII（`components/settings/ai-presets.tsx:1353`、`lib/utils/validation.ts:476`） | 显示名与 ID 分离；显示名接受 Unicode 并做重名校验 | 已有 ID 仍满足旧规则；旧调用方按 `id` 解析不受影响 |
| 删除与重分配 | 保存时把消失的 ID 视为移除，并把对话、Pipe 与活动默认改派到替代默认（`lib/ai-preset-deletion.ts:36`） | 对话不再被改派；Pipe 等既有后台引用行为不变；最后一个不可删 | 旧配置仍可读；删除结果对用户可见且可解释 |
| 选择器调用点 | Activity、会议内 Chat、Live View、Workflows、Pipe 链、Chat 共用 `AIPresetsSelector` 或其变体 | 展示头像+显示名+状态点；行为仍按各场景自己的选择规则 | 本轮不改后台选择规则 |
| 本机头像 IPC | 无头像导入/读取命令；asset scope 为 `$APPDATA/**`、`$HOME/.screenpipe/**`（`src-tauri/tauri.conf.json:115`） | 新增导入与读取两个命令；目录在 scope 外；不扩大 scope | 生成的绑定与 TypeScript 类型同步提交；旧命令不受影响 |
| HTTP / CLI / MCP | 智能体、Pipe、CLI/MCP 参数与 ID 语义 | 不改 | 现有用法继续工作；不新增公共智能体管理接口 |

### Migration & Recovery Boundaries

- **保留与迁移**：本规格无 schema 迁移。键名改名由 024 完成，旧聊天记录由 024 移出数据根，两者都不可逆：升级后智能体列表只有默认 Bob，旧会话不在应用内出现，本规格不为旧数据提供恢复。新字段可缺省。Bob 的显示身份与新提示词只对**新装与升级后重新生成的默认智能体**生效；不覆盖用户后来改过的名字、提示词、默认与任务引用。显式「默认对话智能体」在新装与升级后初始化指向 Bob。
- **恢复要求**：设置写入沿用现有串行队列、加密与 last-good/previous 快照；头像文件写入失败或配置保存失败时保留旧值。头像文件缺失时只降级展示，不触发配置重写。不得删除或改写已执行 migration；不得移动或清空用户数据目录。
- **数据保护**：头像导入先写临时文件、校验成功后再原子替换；不为测试清空用户头像目录；不把图像字节写入 `store.bin` 或会话文件。
- **安全边界**：头像目录权限仅所有者；IPC 拒绝非法 ID、路径与越界读取，不跟随符号链接/重解析点读取目标；头像目录不可被 asset 协议或本地 HTTP 读取；录制、Pause、PII 释放、单写者 SQLite 与调用方认证不受影响。智能体提示词不获得额外数据访问或外发权限。

### Key Entities *(include if feature involves data)*

- **Agent（复用 `AIPreset`，024 后为 `AIAgent`）**：稳定 `id`、显示名、头像引用、专长、prompt、模型与连接引用、默认标记。本轮新增显示名、头像、专长；生命周期仍为设置列表项。
- **Avatar Asset**：内置头像（静态资源，ID `builtin:rNcM`）或本机导入头像（应用目录文件，ID `local:<uuid>`）。本机文件可被替换或清理；配置只保存引用。
- **Default Chat Agent**：显式设置项，指向一个可执行或待修复的智能体；新装指向 Bob；与后台任务默认分离。
- **Chat Conversation Binding**：会话与智能体的固定关联；由首条用户消息形成，随会话文件持久化。无 `agentId` 的会话（外部导入）显示为未指定，可与固定绑定区分展示。
- **Settings Section**：`ai`（provider）与 `agents`（智能体）两个独立页面，同组不同页。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**：在浏览器 mock 的合成环境里，用户可从左栏「智能体」选中一个智能体并发出首条消息，全程无需查看或输入 ID、provider 或 model 标识；该路径可重复演示并留有截图。
- **SC-002**：改名、换头像、改专长后，旧会话与既有 Pipe 引用的解析结果不变（回归测试 100% 断言原 ID）。
- **SC-003**：头像导入矩阵（三格式成功、损坏、伪装、超限、取消、源文件删除、重启恢复）全部符合预期；失败用例不改变旧头像。
- **SC-004**：已绑定会话在切换选择、打开历史、删除重分配后仍保持原智能体（回归测试断言）。
- **SC-005**：相关 Vitest、`bun run typecheck`、`bun run bindings:check` 与头像原生单测通过；未新增 DB writer、未扩大 asset scope、未改动录制热路径。
- **SC-006**：设置页中 provider 与智能体分属两个可独立进入的 section；只剩一个智能体时删除入口不可用；选择器行不含 provider 与模型文本。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md`。
- **对应关系**：US1 → 浏览器 mock 路径与截图；US2 → 设置/会话/删除重分配回归；US3 → 原生导入单测、隔离重启与失败矩阵；US4 → 设置导航与空状态；SC-005/006 → 命令与退出状态。精确命令在 `plan.md` 的 Validation Plan 中确定。
- **环境要求**：浏览器 mock 证明 React 行为与状态展示；隔离数据根证明持久化与重启恢复；原生入口 `bun run test:tauri` 证明 IPC 与导入管线；真实 App 与人工截图证明头像显示与亮暗主题。合成数据不能替代真实用户数据证明。
- **完成条件**：适用检查通过并记录版本、命令、退出状态与相关未提交 diff；failed、blocked、not-run 必须保留，不能由任务勾选或 Converged 替代。

## Assumptions

- 截图拼图可稳定切割为 5 行 × 7 列、220×220 的 35 个头像；产物已在 `assets/avatars/`，坐标清单见 `manifest.json`。内置素材的对外发布授权按「待定事项 1」处理。
- 既有 `tauri-plugin-dialog`（`=2.6.0`）与 `image`（`0.25.5`）可用于原生选择与解码；导入限制以原生单测证明。
- 头像目录选择在 `app_data_dir` 之外的同级或 home 目录；实现时以规范化路径校验证明不在 asset scope 与本地 HTTP 服务范围内。
- 会话文件与设置写入的现有并发/CAS 机制足以承载一个新增可选字段；不新增数据库表或第二写者。
- 旧会话去重（`lib/chat-dedup.ts`）以首条用户消息的 id+timestamp 为身份，不同智能体即使开场文字相同也不会被合并；本轮保持该规则并补回归。
- 本轮不验证独立 Web Workflows、生产 Provider、云同步或其他 OS 的完整链路；这些属于后续切片。