<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Data Model: 智能体身份与对话归属

**基线**：`b9126e439`；实施基线为 [024](../024-agent-terminology/spec.md) 合入后。对应 [spec.md](spec.md) FR-001–FR-024。沿用 024 后的 `Settings.aiAgents`、`Settings.aiConnections`、会话文件与 `store.bin`，不新增第二套库或数据库表。

## Agent（024 后为 `AIAgent`）

| 字段 | 基线 | 本轮 |
|---|---|---|
| `id` | 稳定引用；旧记录如 `local-ai` | 不变；创建后不可由用户编辑；新建由应用生成稳定 ID（如 `agent-<短 uuid>`），仍满足旧字符规则 |
| `displayName?` | 无 | 新增。展示名；可选；trim 后 1–40 字符；接受 Unicode；忽略大小写的唯一性校验 |
| `avatar?` | 无 | 新增。头像引用，语法见下；可选 |
| `specialty?` | 无 | 新增。纯展示文案；可选；建议 ≤ 60 字符；不参与路由 |
| `prompt` | 既有 | 不变；编辑仍写入此字段；Bob 的默认值本轮改写 |
| `provider`、`url`、`model`、`apiKey`、`connectionId` | 既有；见 SDD 001 | 不变；本轮不改连接解析。智能体不持有凭据 |
| `maxTokens`、`maxContextChars` | 既有 | 不变 |
| `defaultAgent`（024 后） | 既有；后台（每日总结/首启总结）读取 | 语义不变；不改为聊天专用 |
| `acpAgent` | 既有 | 不变；ACP 智能体仍走自己的适配器与权限 |

**显示名规则**

1. 列表、详情、选择器、会话行统一用 `displayName` 展示。
2. 缺失、空串或仅空白时回退到可读化旧 ID（复用现有名称格式化逻辑）。
3. 保存时 trim；超过 40 字符拒绝；与另一智能体显示名忽略大小写相同则拒绝。
4. 允许 emoji 与组合字符；不做字形规范化以外的改写；列表可截断，详情显示完整值。
5. 空显示名保存按回退规则生成并持久化，避免出现空标题。

**头像引用语法**

| 形式 | 示例 | 含义 |
|---|---|---|
| `builtin:rNcM` | `builtin:r2c7` | 内置素材，`N∈1..5`、`M∈1..7`；对应 `public/images/agent-avatars/avatar-rNcM.png` |
| `local:<uuid v4>` | `local:5f0c…` | 本机导入素材，位于头像根目录 `~/.screenpipe-avatars/<uuid>.png` |
| 缺失/非法 | — | 展示首字/中性占位，不回写配置 |

- 不持久化源文件路径、图像字节或 base64。
- 非法引用只在展示层回退；不删除智能体、不重写设置。

## Chat Conversation Binding

| 字段 | 基线 | 本轮 |
|---|---|---|
| `agentId?`（024 后） | 「最后使用的智能体」，可被改选、恢复与删除重分配覆盖 | 新会话为固定绑定；024 升级已移走旧聊天，无 `agentId` 的只剩外部导入会话，显示未指定 |
| `agentBinding?` | 无 | 新增可选标记 `"fixed"`；首条用户消息写入时设置。缺失表示旧「上次使用」语义 |
| `kind` | `chat` / `pipe-watch` / `pipe-run` | 不变；Pipe 会话仍按既有规则展示 |
| `importedFrom` | 外部导入来源 | 不变；导入会话不推断智能体归属 |

**绑定规则**

1. 草稿（无用户消息）允许改选智能体；发送首条用户消息时确定并写入 `agentId` + `agentBinding: "fixed"`。
2. 已绑定会话：输入区改选智能体不修改当前会话，改为「用 X 开新对话」。
3. 打开旧会话只恢复展示，不写 `chatDefaultAgentId`；窗口内的「上次选择」记忆键只服务当前窗口的草稿与选择器恢复。
4. 删除智能体后：已绑定会话保留原 `agentId` 与标记，展示「智能体已移除」与旧 ID 兜底；Pipe 配置仍按既有逻辑重分配。
5. 去重：`lib/chat-dedup.ts` 的身份包含首条用户消息 id + timestamp，不同智能体不会被合并；不修改该规则。

## Default Chat Agent（设置项）

| 字段 | 含义 |
|---|---|
| `chatDefaultAgentId: string \| null` | 新装为 `local-ai`（Bob）。普通入口开新对话使用该智能体；智能体页发起使用所选智能体；打开历史不改写它 |
| 初始化 | 字段缺失时一次性初始化：恰有一个 `defaultAgent === true` → 取该 ID；零个或多个 → 保持 `null`，首次新对话要求用户明确选择 |
| 与后台分离 | 不修改 `defaultAgent`；每日总结、首启总结、Activity、Pipe、Workflows 的既有选择规则不变 |

## Settings Section

| section id | 承载内容 | 备注 |
|---|---|---|
| `ai` | LLM provider：连接、协议、凭据、模型目录与启用 | 旧深链与 `settings-nav-ai` 继续指向此处 |
| `agents` | 智能体列表、编辑器、默认对话智能体 | 新增；同属导航「AI」组 |

## 头像文件与生命周期

- **目录**：`~/.screenpipe-avatars/`（惰性创建）；unix 下目录 0700、文件 0600。
- **文件名**：`<uuid v4>.png`，不接受用户提供的文件名。
- **写入**：先写 `.<uuid>.tmp`，校验并 `rename` 原子替换；失败清理临时文件。
- **读取**：仅经 `read_agent_avatar`；校验 ID 语法、规范化路径位于头像根内、拒绝符号链接与越界；返回有上限的 PNG 字节。
- **缺失/损坏**：展示占位；不触发配置重写或智能体删除。
- **孤儿文件**：本轮在替换时不强制清理；后续归档切片按引用计数清理。启动时尽力清理残留临时文件。

## 状态与展示派生

沿用 SDD 001 的配置状态（未配置/待修复/可执行），仅在展示层增加：

| 展示状态 | 判定 | 行为 |
|---|---|---|
| 未配置 | 智能体为 `local-ai` 种子且无连接、空模型 | 允许保存与编辑；主操作给出「配置模型」入口；不发起请求 |
| 待修复 | 选择失效、连接缺失、模型缺失/禁用、协议不支持等 | 保留选择并给出修复入口；不静默换智能体 |
| 可执行 | 解析到有效连接与启用模型（或 ACP 合同满足） | 可开始对话 |
| 智能体已移除（历史） | 会话引用的 `agentId` 不在当前列表 | 只读展示；不自动改派 |
| 旧配置关联（历史） | 会话有 `agentId` 但无 `agentBinding` | 显示「上次使用」；不计入固定绑定列表 |

选择器（FR-010）只显示头像、显示名与状态点：可执行无点，未配置/待修复显示点并以 `title`/`aria-label` 说明。不显示 provider、模型名与默认徽章。

## 迁移与不变量

1. 三个新字段与 `agentBinding` 均可缺省；读取时补默认，不批量回写。
2. 不重命名、不重排、不删除任何既有 `id`；不重写 `url`/`model`/`apiKey`/`connectionId`/`defaultAgent`。
3. 新装 `makeDefaultAgents()`：`id: "local-ai"`、`displayName: "Bob"`、`specialty: "通用工作助手"`（按创建时 locale 生成，作为用户数据不做运行时翻译）、`avatar: "builtin:r2c7"`、新提示词；`chatDefaultAgentId: "local-ai"`。Rust 侧三个新字段必须显式 `#[serde(rename = "displayName"/"avatar"/"specialty")]`，因为 `AIAgent` 容器没有 `rename_all`。
4. 升级用户：智能体列表已由 024 重置，得到与第 3 条相同的默认智能体；本规格没有「保留旧名称/旧 prompt」的分支。
5. 至少保留一个智能体：两处 `length <= 1` 守卫、`assertValidAiAgentUpdate`、`normalizeSettingsArrays`、Rust `backfill_default_agent` 与 `store_json_has_agents` 全部保持现状。
6. 设置写入失败保留 last-good/previous；头像文件失败不改变配置引用。
7. 既有 migration（SDD 001 连接迁移）不改写、不重跑用于回退；024 的改名不是 migration，不参与回退。

## 需要覆盖的断言

- 显示名：中文、emoji、空、超长、重名、空白 trim。
- 头像引用：两种合法形式、缺失、非法前缀、越界行列、UUID 非法。
- 会话：草稿改选、首条消息锁定、旧会话只读恢复、删除后保留原引用、同开场不同智能体不合并。
- 设置：默认初始化（0/1/多个候选）、打开历史不改默认、Bob 仅新装出现、既有用户提示词不被覆盖。
- 设置页：`ai` 与 `agents` 各自可达、旧深链落在 provider、空 provider 时给配置入口。
- 选择器：行内无 provider/模型/管理按钮；三种状态点可辨识且有无障碍名称。
- 删除：多智能体时可删且不出现多个默认；仅剩一个时删除入口不可用。
- 头像 IPC：三格式成功、损坏/伪装/超限/取消、源文件删除后读取、路径遍历/符号链接拒绝、权限位。
