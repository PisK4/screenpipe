<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Data Model: 术语统一

**基线**：`b9126e439`。描述 `preset` → `agent`（智能体实体）与 `preset:` → `ai_agent:`（Pipe 引用）的字段、键与文件映射，以及升级时的丢失边界。行为规则见 [023 的 data-model](../023-agent-role-identity/data-model.md)。

## 标识符映射

| 基线 | 目标 | 层 |
|---|---|---|
| `AIPreset`（Rust/TS 类型） | `AIAgent` | L1 |
| `ai_presets` / `aiPresets` | `ai_agents` / `aiAgents` | L1 + L3 |
| `preset_id` / `presetId` | `agent_id` / `agentId` | L1 + L3 |
| `default_preset` / `defaultPreset` | `default_agent` / `defaultAgent` | L1 + L3 |
| `activitiesAiPresetId` | `activitiesAiAgentId` | L3 |
| `enterpriseAiPresetPolicy` | `enterpriseAiAgentPolicy` | L3 |
| `isPresetConfigured`、`pickPresetReplacement`、`saveWithPresetReassignment` 等 | `isAgentConfigured`、`pickAgentReplacement`、`saveWithAgentReassignment` | L1 |
| `ResolvedPreset`、`resolve_preset`（core） | `ResolvedAgent`、`resolve_agent` | L1 |
| `preset_fallback` 模块 | `agent_fallback` | L1 + L3（文件名） |

## 键改名

无兼容列：所有旧键、旧字段、旧文件名在升级后都不再解析。

| 存储 | 旧 | 新 | 旧值处理 |
|---|---|---|---|
| `store.bin` → `settings` | `aiPresets` | `aiAgents` | 忽略（智能体列表丢失） |
| 同上 | `defaultPreset`（数组项内） | `defaultAgent` | 随条目一起丢失 |
| 同上 | `activitiesAiPresetId` | `activitiesAiAgentId` | 忽略，回默认 |
| 同上 | `chatHistory.conversations[].presetId` | `agentId` | 忽略；随后 `conversations` 清空（FR-013） |
| 同上 | `enterpriseAiPresetPolicy` | `enterpriseAiAgentPolicy` | 忽略 |
| `chats/<id>.json` | `presetId` | `agentId` | 不再解析；整个 `chats/` 在升级时移出数据根 |
| `workflows-model.json` | `mode: "preset:<id>"` | `mode: "agent:<id>"` | 旧前缀视为未设置 |
| `ai_preset_fallback.json` | 文件名与内容键 | `ai_agent_fallback.json` | 不读取，不删除 |
| `pipe.md` frontmatter | `preset:` | `ai_agent:` | 未知字段忽略，不重写文件；`agent:` 保留 Agent CLI 语义 |
| HTTP `/pipes` config | `preset` | `ai_agent` | 旧键显式拒绝或过滤，不得落入 `config.config` 写回 |

## 升级状态

只有两种状态。没有「迁移中」或「半迁移」。

| 状态 | 判定 | 行为 |
|---|---|---|
| 旧格式 | `settings.aiAgents` 不存在 | 先 durable 备份 `store.pre-agent.bin`；写入 `extra["preAgentChatsCleanup"]="pending"`；`chats/` → `chats.pre-agent/`（已存在则加序号）；清空 `chatHistory.conversations` 并保留 `historyEnabled`；补种默认智能体；保存一次并标记 `done` |
| 新格式 | `aiAgents` 存在（含空数组） | 正常加载；不再执行清理 |
| 清理失败 | `preAgentChatsCleanup == "pending"` | 不阻塞启动；下次启动重试；不依赖 `aiAgents` 是否已保存 |

空数组仍按既有语义处理：补种逻辑保持现状（`backfill_default_ai_preset` → `backfill_default_agent` 后行为不变）。

## 升级丢失边界（唯一允许的损失）

**丢失**：智能体条目（id、名称、prompt、专长、模型、连接绑定、默认标记）、会话归属、全部旧聊天记录（`chats/` 文件与 `chatHistory.conversations`）、`activitiesAiPresetId`、企业策略、Pipe 的 `preset:` 引用、工作流偏好、熔断状态。

**保留**：`aiConnections`（连接与凭据，键名未变）、其余全部设置字段（录制、快捷键、语言、隐私，含 `chatHistory.historyEnabled`）、`pipe.md` 与 `workflows-model.json` 的磁盘字节。

**移走但不销毁**：`chats/` 整体改名为 `chats.pre-agent/`，不出现在应用内，可人工找回；升级前的 `store.bin` 另存为 `store.pre-agent.bin`。

## 不变量

1. 改名不改变任何非智能体字段的语义与存储位置。
2. 不触碰加密方式、`store.bin` 写入队列与快照命名（`last-good` / `last-good.prev`）。
3. 不批量改写用户磁盘上的文件。
4. 健康判定语义不变：非空即健康；只把检查的键换成 `aiAgents`。
5. 旧格式 store 不会被快照还原覆盖（旧快照同样不满足健康判定）。
6. `preset` 不作为智能体实体名出现在实现代码中；仅历史文档、测试 fixture、本规格与 FR-015 允许清单中的无关领域名词可有。
7. 首次改写旧 `store.bin` 前必须留下 `store.pre-agent.bin`；备份失败时停止升级改写。
8. 清理重试由 `extra["preAgentChatsCleanup"]` 驱动，不以 `aiAgents` 是否存在为条件；目标目录已存在时加序号，绝不覆盖。

## 需要覆盖的断言

- 旧 `store.bin`（明文与加密两种）启动后：`aiAgents` 只有默认项；`aiConnections` 逐字相等；录制/快捷键/语言/隐私字段逐字相等；`store.bin` 未被快照替换；`store.pre-agent.bin` 可读且等于升级前原文。
- 旧聊天记录：`chats/` 不存在，`chats.pre-agent/` 含原文件；`chatHistory.conversations` 为空对象/数组，`historyEnabled` 不变；会话列表为空。
- 新装与已升级：不创建 `chats.pre-agent/`，不清空 `chatHistory`。
- 清理失败（目录被占用 / `chats.pre-agent/` 已存在）：启动不阻塞，日志有记录；下次启动按 `pending` 完成；目标已存在时不丢原文件。
- 旧 `pipe.md`：可解析、可运行；文件字节不变；`agent: pi` 不被误当智能体引用。
- 新 `pipe.md`：`ai_agent:` 生效。
- 旧 `workflows-model.json`：不崩溃，视为未设置。
- 空 `aiAgents` 数组：保持既有补种行为。
- `git grep -i preset` 在 FR-015 的路径范围内、排除允许清单后无智能体实体名命中。
