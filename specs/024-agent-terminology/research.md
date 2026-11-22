<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Research: 术语统一

**基线**：`b9126e439`。结论来自静态代码核对；未启动应用。

## D1 改名范围与分层

- **Decision**：分三层（标识符与文案 / 持久化键 / 跨 crate 契约），按风险从低到高推进，每层独立验收。
- **Rationale**：`git grep -i preset` 实测约 320–347 文件、3638–6539 行，绝大多数是纯标识符，改了不影响运行时；会改变用户数据的是持久化键与跨 crate 契约。混在一起改，测试红了分不清是哪类问题。
- **Alternatives**：一次性全局 sed——编译能过，但升级行为无人验证。

## D2 「破坏性升级」的边界

- **Decision**：不写迁移、不读旧键、不留 alias。升级后智能体配置丢失，回到默认智能体（`local-ai`；Bob 显示身份由 023 提供）。
- **Rationale**：用户 2026-11-22 明确「老数据丢了也无所谓」「旧版本直接破坏性升级也是可以的」，并否决了「再保留一个版本周期」的过渡方案。保留迁移代码意味着长期维护两套键名，与「统一术语」的目的相反。
- **Alternatives**：一次性可重入迁移——被用户否决；双键长期并存——代码里永远留着 preset。

## D3 丢失范围的实测边界

- **Decision**：把损失精确限定在「智能体」相关键；`aiConnections` 与其余设置必须原样保留，并写测试固定。
- **Rationale**：`AIPreset`（`store.rs:1780`）与 `aiConnections` 是两个独立键，前者改名不会影响后者；`SettingsStore` 未使用 `deny_unknown_fields`，因此旧键在反序列化时被忽略，而不是让整份设置解析失败。用户在意的「老数据」是智能体，不是账号级连接配置。
- **Alternatives**：不做保留性断言——一旦 serde 行为变化，升级会静默清空全部设置，这类事故不会被任何现有测试发现。

## D4 健康判定与快照恢复

- **Decision**：`store_json_has_presets` → `store_json_has_agents`，只检查 `aiAgents`，语义保持「非空即健康」。
- **Rationale**：该函数决定是否写 last-good 与是否从快照恢复（`store.rs:343`、`491`、`527`、`615`）。旧格式 store 与其快照都不含 `aiAgents`，`read_healthy_snapshot` 返回 None，`maybe_restore_from_snapshot` 走 `store.rs:618-627` 的「无健康快照 → 警告 → false」分支，不会替换文件；随后补种默认智能体并保存。也就是说：只认新键不会引发快照覆盖，反而必须依赖这条既有分支。
- **Alternatives**：健康判定读旧键——等于保留兼容层，被否决。

## D5 `pipe.md` 只认新字段

- **Decision**：智能体引用 frontmatter 键改为 `ai_agent`，不加 `serde(alias = "preset")`；旧字段按未知键忽略。既有 `agent`（Agent CLI）字段保持原语义。
- **Rationale**：`pipe.md` 是用户手写与社区分发的文件。忽略未知键不会报错，Pipe 会回退到自身 model/provider 配置继续运行；而 alias 会让 `preset` 这个词永久留在解析器里。
- **Alternatives**：alias——被否决；批量改写用户文件——不可逆且影响仓库外文件。

## D6 HTTP 与 CLI 的破坏性边界

- **Decision**：HTTP `/pipes` 只接受 `ai_agent`，旧 `preset` 显式拒绝或过滤；CLI `pipe models` 直接改名 `pipe agents`，无别名、无弃用期。
- **Rationale**：用户明确「不需要再保留一个版本周期，旧命令」。HTTP 侧 `preset` 作为未知字段被忽略，不会 500，但也不再生效；这一点必须写进对外文档。
- **Alternatives**：别名一个周期——被否决；HTTP 双键——被否决。

## D7 随包文档

- **Decision**：`crates/screenpipe-core/assets/skills/screenpipe-cli/SKILL.md` 的 `preset:` 示例与 `pipe models list` 命令同步改名；`GLOSSARY.md` 的 AI preset 条目改写。
- **Rationale**：这些是发给下游 Agent 的指令产物；不同步会让 Agent 教用户敲不存在的命令。
- **Alternatives**：只在文档注明「preset 已改名」——下游 Agent 读到的仍是旧示例。

## D8 ACP 命名不冲突

- **Decision**：ACP 的 "Coding agent"、"Agent harness"、`acpAgent` 保持原样。
- **Rationale**：它们是智能体的后端类型字段（选择 Claude Code / Codex 等适配器），不是另一套身份。用户已确认 Bob 与 Claude Code 是两个智能体的名字，不冲突。
- **Alternatives**：改成 Code harness——无收益，且会让 ACP 文档与上游术语脱节。

## D9 旧聊天记录不再保留

- **Decision**：升级时把 `chats/` 整体改名为 `chats.pre-agent/`（目标已存在则加序号），并清空 `store.bin` 内的 `chatHistory.conversations`、保留 `historyEnabled`；不逐文件解析、不迁移、不回显。首次改写前备份 `store.pre-agent.bin`，清理失败用 `preAgentChatsCleanup` 标记重试。
- **Rationale**：用户 2026-11-22 明确「旧数据或者旧聊天记录直接删除就好，做兼容挺麻烦的」。只改键名不足以让旧记录消失：会话列表来自 `chats/` 与前端写在 `Settings.extra` 里的 `chatHistory`，两者都不受键改名影响。目录 rename 比删除更安全：不出现在应用内，误操作可人工找回。
- **Alternatives**：逐文件过滤无 `agentId` 的会话——需要读旧内容，属于变相兼容且会误伤外部导入；物理删除——不可逆，没有收益。
