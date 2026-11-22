<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Contract: 破坏性改名

**范围**：桌面 App、CLI、HTTP `/pipes` 与随包 skills 文档中 `preset` → `ai_agent` 的键、命令与文件映射。既有 `agent:` / `agent` 继续表示 Agent CLI（默认 `pi`），两者不得同名。本轮不含任何兼容层。字段语义见 [data-model.md](data-model.md)。

## 总则

旧名字一律不解析。没有别名、没有双键、没有弃用期、没有迁移函数。旧版 App 打开新数据同样允许失败。

## 持久化

### `store.bin`

```jsonc
// 升级前
{ "settings": {
  "aiPresets": [ { "id": "local-ai", "defaultPreset": true, "prompt": "…" } ],
  "activitiesAiPresetId": "local-ai",
  "chatHistory": { "conversations": [ { "presetId": "local-ai" } ] },
  "enterpriseAiPresetPolicy": { … },
  "aiConnections": [ { "id": "c1", … } ]
} }
// 升级后（首次启动保存）
{ "settings": {
  "aiAgents": [ { "id": "bob", "defaultAgent": true, "prompt": "…" } ],
  "activitiesAiAgentId": "bob",
  "chatHistory": { "conversations": [], "historyEnabled": true },
  "aiConnections": [ { "id": "c1", … } ],
  "preAgentChatsCleanup": "done"
} }
```

- `aiPresets` 不读、不迁移；升级后只有补种的默认智能体。
- `aiConnections` 键名不变，条目与凭据原样保留。
- 其余设置字段原样保留；`chatHistory.conversations` 清空，`historyEnabled` 等字段保留。
- 首次改写前生成 `store.pre-agent.bin`（存在则加序号），只供人工恢复。
- `preAgentChatsCleanup` 只在旧格式首次启动时写入，用于清理重试；成功后为 `done`，不参与旧键解析。

### 会话文件 `chats/<id>.json`

`presetId` → `agentId`。旧字段不解析。升级时整个 `chats/` 目录改名为 `chats.pre-agent/`（目标已存在则用 `chats.pre-agent.2/` 等序号）；`store.bin` 内的 `chatHistory.conversations` 清空，`historyEnabled` 等字段保留。不逐文件解析。清理失败保留 `preAgentChatsCleanup: "pending"`，下次启动重试。

### `ai_preset_fallback.json` → `ai_agent_fallback.json`

旧文件不读取、不删除；新状态只写新文件。升级后熔断状态归零。

### `workflows-model.json`

`{ "mode": "preset:<id>" }` 不再识别，视为未设置；写入只用 `agent:<id>`。

## Pipe frontmatter

```yaml
# 旧文件（用户磁盘，不重写，字段被忽略）
preset: ["Primary", "Fallback"]

# 新文件
ai_agent: ["Primary", "Fallback"]

# 既有字段保持原语义（Agent CLI，默认 pi）
agent: pi
```

- 只解析 `ai_agent`；`agent` 仍是 Agent CLI，两者不得同名。
- 旧字段被忽略后 Pipe 回退到自身 model/provider 配置，不报错。
- 不修改用户磁盘上的 `pipe.md`。

## HTTP `/pipes`

| 方向 | 接受 | 输出 |
|---|---|---|
| 请求 config | `ai_agent`（单字符串或数组） | — |
| 请求中的 `preset` | 显式拒绝或过滤 | — |
| 请求中的 `agent` | 仍表示 Agent CLI | — |
| 响应 config | — | `ai_agent` |

- 该破坏性变更必须写进对外接口文档；`preset` 不得被当作未知字段写入 `config.config` 再落盘。
- 已知外部调用方须在 PR 中列出。

## CLI

| 基线 | 目标 | 备注 |
|---|---|---|
| `screenpipe pipe models list` | `screenpipe pipe agents list` | 无别名；旧命令报未知子命令 |
| `pipe models show <id>` | `pipe agents show <id>` | 输出字段改 `ai_agent` |
| `pipe models create/update/set-default/delete` | `pipe agents` 同名子命令 | 参数说明全部改 Agent |

- `--json` 输出的智能体引用键名同步改 `ai_agent`；这是破坏性变更。

## 随包文档

- `crates/screenpipe-core/assets/skills/screenpipe-cli/SKILL.md`：`preset:` 示例 → `ai_agent:`；`pipe models list` → `pipe agents list`。
- 仓库生成副本 `.claude/skills/screenpipe-cli/SKILL.md` 同步；`.pi/skills/` 只是运行时提示词路径，不在本仓库同步。
- `GLOSSARY.md`：`AI preset` 条目改为 `Agent`，保留 `_Avoid_` 提示。

## 不做的事

- 不写迁移、不写 alias、不写双键、不留 CLI 别名。
- 不批量改写 `pipe.md`、`workflows-model.json`。
- 不删除旧的 `ai_preset_fallback.json`（留着无害，避免误删用户目录文件）。
- 不改变凭据存储位置、加密方式或 `last-good` 快照命名。

## 回归断言

1. 旧 `store.bin`（明文/加密）启动后：`aiAgents` 只有默认项；`aiConnections` 逐字相等；其他设置逐字相等；文件未被快照替换；`store.pre-agent.bin` 可读。
2. 再次启动无写入差异（没有迁移可重跑）；清理成功后不再二次清理。
3. 旧聊天记录：`chats/` 不存在，`chats.pre-agent/` 含原文件；`chatHistory.conversations` 为空且 `historyEnabled` 不变；会话列表为空；清理失败时 `pending` 重试。
4. 旧 `pipe.md` 可解析且字节不变；新文件写 `ai_agent:`；`agent: pi` 语义不变。
5. 旧 `workflows-model.json` 不导致崩溃。
6. HTTP 只接受 `ai_agent`；`preset` 被拒绝或过滤，且不落盘。
7. CLI 只有新命令；旧命令报错。
8. 空 `aiAgents` 数组沿用既有补种行为。
9. `git grep -i preset` 在 FR-015 的路径范围内、排除允许清单后无智能体实体名命中。
