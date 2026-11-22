<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Implementation Plan: 术语统一 —— Preset → Agent（破坏性改名）

**Branch**: `feature/agent-terminology`（建议；本规格当前在 `feature/agent-role-identity` worktree 内起草） | **Date**: 2026-11-22 | **Spec**: [spec.md](spec.md)
**代码基线**: `b9126e439fb1a189e0ec2c297eef4afa602931c8`

## Summary

把 `preset` 从代码与 UI 中整体改为 Agent / 智能体，**除升级清理外行为零变化、无兼容层**。分三层推进：纯标识符与文案改名（无数据影响）、持久化键直接改名（旧键不再解析，智能体配置按已确认的丢失清单丢失，其余字段必须原样）、跨 crate 契约改名（`pipe.md`、HTTP、CLI 只认新键、无别名）。没有迁移函数、没有 alias、没有双键，因此工作量和风险都低于保留兼容的方案；需要防守的是「改名不得连带清掉其他设置」，以及在破坏性改写前留下可人工恢复的备份。

## Technical Context

- **规模（2026-11-22 本 worktree 实测）**：`git grep -i preset -- . ':!docs' ':!specs'` 命中 347 文件 / 6539 行（大小写敏感 320 / 3638）；精确分目录统计与标识符计数以 T001 写入 `acceptance.md` 的结果为准。测试文件约 178 个。
- **持久化面**：`store.bin`（`aiPresets`、`defaultPreset`、`activitiesAiPresetId`、`chatHistory.conversations[].presetId`、`enterpriseAiPresetPolicy`）、会话文件 `presetId`、`workflows-model.json` 的 `preset:` 前缀、`ai_preset_fallback.json`、`pipe.md` 的 `preset:`、HTTP `/pipes` config 的 `preset` 键。
- **跨 crate**：`crates/screenpipe-core`（`ResolvedPreset`、`resolve_preset`、`preset_fallback`、Pipe frontmatter）、`crates/screenpipe-engine`（`cli/presets.rs` 743 行、`cli/mod.rs` 的 `pipe models` 命令组）、`crates/screenpipe-config`、`crates/screenpipe-core/src/workflows/model_choice.rs`。
- **随包文档**：`crates/screenpipe-core/assets/skills/screenpipe-cli/SKILL.md`、`GLOSSARY.md`。
- **工具链**：`bun`、`cargo`；原生测试走 `bun run test:tauri`；`bindings:generate` / `bindings:check`。

## Constitution Check

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线与阶段明确 | spec 明确「行为零变化 + 无兼容层」；丢失边界单列一张表；023 依赖本规格。 |
| 复用现有模块；兼容、迁移和恢复路径明确 | 不新增模块、不新增迁移；恢复路径保持既有实现，仅健康判定随键名更新，并用测试固定「不覆盖旧格式 store」。 |
| 录制持久化、单 writer、隐私与资源约束 | 不触及采集、音频、SQLite；不引入新写者；凭据位置与加密不变。 |
| 本地 eval 与目标平台验证 | 先记录基线，再逐层验证；原生走官方队列。 |
| 需求、任务与验收对应 | 每个 FR 映射到交付单元与验收证据。 |

## Project Structure

### Documentation

```text
specs/024-agent-terminology/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/breaking-rename.md
├── quickstart.md
└── checklists/requirements.md
```

### 改动分层（按风险从低到高）

| 层 | 内容 | 数据影响 | 单元 |
|---|---|---|---|
| L1 标识符 | TS/Rust 类型、变量、函数、文件名、注释 | 无 | U2 |
| L2 文案与文档 | 57 条 `ui()` 文案、i18n 目录、skills、GLOSSARY、CLI 帮助 | 无 | U3 |
| L3 持久化键 | `store.bin`、会话文件、熔断文件、工作流偏好 | 旧键不解析，按丢失清单丢弃 | U4 |
| L4 跨 crate 契约 | `pipe.md` frontmatter、HTTP `/pipes`、CLI 命令名 | 旧字段拒绝或过滤，不静默落盘 | U5 |

## Implementation & Dependencies

0. **U0 基线证据**（所有改名的前提）
   - 在干净 worktree（`Master-2`，未改名）运行并记录：`bun run test:vitest`、`bun run typecheck`、`bun run bindings:check`、`cargo test -p screenpipe-core`、`cargo test -p screenpipe-engine`、`bun run test:tauri`（若队列可用）。
   - 记录失败清单与耗时；结果写入 `acceptance.md` 的「基线」段。没有基线，SC-005「行为零变化」无法证明。
1. **U1 升级边界测试先行**（FR-004、FR-009、FR-013、FR-014）
   - 在动持久化键之前先写升级 fixture 与断言：旧 `store.bin`（含 `aiPresets`、`defaultPreset`、`activitiesAiPresetId`、`chatHistory`、`aiConnections`、录制/快捷键/语言字段）、旧会话目录、旧 `pipe.md`、旧 `ai_preset_fallback.json`、旧 `workflows-model.json`。
   - 断言分两类：**必须丢失**（智能体列表、会话归属、旧聊天记录、后台选择、企业策略、熔断状态）；**必须保留**（`aiConnections` 逐字、其他设置含 `chatHistory.historyEnabled` 逐字、`pipe.md` 字节）。
   - 先确认 `SettingsStore` 反序列化对未知字段是忽略而非报错（当前代码未用 `deny_unknown_fields`，已核对 `store.rs`）。若这条前提被破坏，U4 必须停下来重新评估——那会变成「整份设置重置」而不是「只丢智能体」。
   - T002 只固定 serde 前提；完整升级 fixture 与丢失/保留断言（T002a）必须在 T011 切换持久化键之前完成。
2. **U2 L1 标识符改名**（FR-001、FR-002、FR-011）
   - 顺序：Rust 结构名 → 生成绑定 → TS 类型 → 调用点。每步保持可编译。
   - **本单元不改 serde 持久化键**：`#[serde(rename = "aiPresets")]` 等保持旧值，直到 U4 与升级清理同批切换；否则 L3 会在测试先行之前发生。
   - 文件名：`ai-preset-deletion.ts`、`ai-presets.tsx`、`ai-presets-selector.tsx`、`preset-appearance.ts`（→ `agent-appearance.ts`）、`default-ai-preset.json`、`cli/presets.rs` 等同步改名（`git mv` 保留历史）。
   - 测试文件同步改名；含 preset 的测试文件（T001 实测约 178 个）中的智能体实体标识符更新。
3. **U3 L2 文案与文档**（FR-003、FR-008）
   - 57 条 `ui()` 文案：`Preset` → `Agent`，`预设` → `智能体`；`apps/screenpipe-app-tauri/scripts/i18n/catalogs/zh-CN.json` 更新并删除旧词条。
   - `GLOSSARY.md`：AI preset 条目改为 Agent，保留 `_Avoid_` 说明。
   - skills 文档：`preset:` 示例改 `ai_agent:`，`pipe models list` 改新命令；仓库生成副本在 `.claude/skills/screenpipe-cli/SKILL.md`；`.pi/skills/` 只是运行时提示词路径，不在本仓库同步。
   - 搜索验证：按 FR-015 的路径范围与允许清单执行，不要求无关领域 `Preset` 改名。
4. **U4 L3 持久化键直接改名与升级清理**（FR-004、FR-012、FR-013、FR-014）
   - **先备份**：首次改写旧格式 `store.bin` 前，用既有 durable 写入复制为 `store.pre-agent.bin`（存在则加序号）；备份失败时停止升级改写并记录 `blocked`，不继续破坏原文件。
   - `store.bin`：字段名与 `#[serde(rename)]` 一并改；不写迁移、不写 alias、不读旧键。
   - 会话文件：`presetId` → `agentId`；旧字段不再反序列化。
   - **旧聊天记录清理**：首次识别旧格式（解密后的 JSON 无 `aiAgents` 键）时写入 `settings.extra["preAgentChatsCleanup"] = "pending"`；把 `chats/` 重命名为 `chats.pre-agent/`（已存在则用 `chats.pre-agent.2/` 等序号），把 `chatHistory.conversations` 清空并保留 `historyEnabled` 等其余字段；成功后标记 `done`。失败不阻塞启动，下次启动按 `pending` 重试；不逐文件解析，不删除其他目录。
   - 熔断文件：新文件名，旧文件不读也不删（留在磁盘上，不影响运行）。
   - 工作流偏好：只识别 `agent:` 前缀。
   - `store_json_has_presets` → `store_json_has_agents`，语义仍是「非空即健康」。
   - 跑 U1 的升级 fixture，逐条核对丢失与保留清单、备份文件与清理重试。
5. **U5 L4 跨 crate 契约**（FR-005、FR-006、FR-007）
   - `pipe.md`：智能体引用键改为 `ai_agent`（`PipeConfig.preset` 字段与 `deserialize_preset_field` 同步改名）；既有 `agent:`（Agent CLI，默认 `pi`）保持原语义。不加 `serde(alias)`。旧 `preset:` 被忽略时 Pipe 回退到自身 model/provider，不报错。
   - HTTP `/pipes`：只接受 `ai_agent`，响应只写 `ai_agent`；`agent` 仍表示 Agent CLI。`preset` 必须显式拒绝或过滤，不能落入 `config.config` 兜底写回 `pipe.md`。
   - CLI：`pipe models` → `pipe agents`；`cli/presets.rs` 内全部智能体实体标识符（`PresetInput`、`PresetPatch`、`presets_array`、`pipes_referencing_preset` 等）、`ModelCommand` 与帮助文本一并改名；不保留别名、不设隐藏入口；旧命令自然报「未知子命令」。
   - 随包与生成副本的 skills 文档同步；不存在 `screenpipe presets` 顶层命令，删除该说法。
6. **U6 回归与验收**（SC-001–006）
   - 升级 fixture 前后对比、全量测试与基线比对。
   - 浏览器 mock 截图：设置页、选择器、Pipe 编辑器、CLI 帮助。

## 升级与恢复边界

- **不做**：不写迁移函数、不读旧键、不写旧键、不留 alias、不留 CLI 别名、不批量改写 `pipe.md` 与 `workflows-model.json`。
- **升级后果**：智能体相关数据与旧聊天记录按 spec 的「升级丢失清单」删除；`aiConnections` 与其余设置原样。
- **升级前备份**：首次改写前生成 `store.pre-agent.bin`（durable、不覆盖既有文件）；只供人工恢复，应用不读取、不参与健康判定。
- **旧聊天清理**：`chats/` → `chats.pre-agent/`（同盘 rename，可人工找回；目标已存在时加序号）；只清 `chatHistory.conversations`，保留 `historyEnabled` 等字段。由 `settings.extra["preAgentChatsCleanup"]` 的 `pending`/`done` 驱动，失败后下次启动重试。
- **恢复路径**：健康判定只认 `aiAgents`。旧格式 store 不满足它，但旧快照同样不满足，因此 `maybe_restore_from_snapshot` 走「无健康快照 → 警告 → 返回 false」分支（`store.rs:615-631`），不会覆盖文件；随后补种默认智能体并保存一次。
- **回滚**：应用回滚不支持；数据层可用 `store.pre-agent.bin` 与 `chats.pre-agent*/` 人工恢复。旧版 App 不保证读新数据。

## Validation Plan

| 需求 | 命令或操作 | 预期 | 证据 |
|---|---|---|---|
| U0 基线 | 见 U0 | 记录退出码与失败清单 | acceptance.md 基线 |
| U1 升级边界 | `cd apps/screenpipe-app-tauri && bun run test:tauri agent_upgrade -- --nocapture` | 丢失清单逐条命中；保留项逐字相等；清理失败可重试 | acceptance.md U1 |
| U2 编译与类型 | `bun run typecheck`、`bun run bindings:check`、`cargo check -p screenpipe-core -p screenpipe-engine` | 全绿 | acceptance.md U2 |
| U3 文案 | `git grep -i "preset" -- 'apps/screenpipe-app-tauri/components' 'apps/screenpipe-app-tauri/lib' 'apps/screenpipe-app-tauri/app'`，再按 FR-015 允许清单过滤测试 fixture 与无关名词 | 无智能体实体名残留；无关 `Preset` 未误改 | acceptance.md U3 |
| U4 持久化 | 升级 fixture 启动；对比 `store.bin`、`store.pre-agent.bin`、`chats/`、熔断文件 | 保留项不变；丢失项符合清单；`chats.pre-agent/` 存在；`chatHistory.conversations` 为空且 `historyEnabled` 不变；`store.bin` 未被快照覆盖；备份可读 | acceptance.md U4 |
| U5 契约 | `cargo test -p screenpipe-core pipes`；HTTP `/pipes` 单键用例；CLI 帮助快照 | 只认 `ai_agent`；`agent:` 语义未变；旧 `preset` 被拒绝/过滤且不落盘 | acceptance.md U5 |
| SC-004 回归 | `bun run test:vitest`；`cargo test --workspace --exclude screenpipe-rfdetr-mlx` | 与基线一致 | acceptance.md SC-004 |
| SC-005 行为 | 删除/重分配/默认/去重/健康判定/后台选择回归 | 与基线一致 | acceptance.md SC-005 |

## Complexity Tracking

| 新增复杂度 | 必要性 | 替代方案与影响 |
|---|---|---|
| 实测约 320–347 文件机械改动 | 用户要求彻底统一术语 | 分片改名会留下混合术语，评审更难 |
| CLI 命令改名（无别名） | 术语统一的一部分 | 保留别名——用户已明确否决 |
| 持久化键改名带来一次数据丢失 | 用户明确接受 | 写迁移——用户已明确否决，且迁移代码本身是长期负担 |
| 升级前 `store.bin` 备份 | 宪章 III 要求破坏性变化有恢复办法；不写迁移 | 不备份则智能体数据不可恢复；迁移又已被用户否决 |

**明确不做**：迁移函数、双键解析、`serde(alias)`、弃用提示、旧快照兼容读取。`preAgentChatsCleanup` 只是清理重试标记，不参与旧键解析或迁移。以上在早期草案中存在，已按用户 2026-11-22 的最终决定删除。
