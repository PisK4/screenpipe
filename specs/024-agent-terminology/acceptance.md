<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Acceptance: 术语统一 —— Preset → Agent（破坏性改名）

**Feature**: `specs/024-agent-terminology/`
**代码基线**: `b9126e439fb1a189e0ec2c297eef4afa602931c8`
**执行环境**: macOS arm64（Darwin 27.0.0），ffmpeg 9.0.1（Homebrew），cargo stable 工具链经 `PATH` 显式加入。
**日期**: 2026-11-22

本文只记录实际执行过的命令与结果；未执行或只做到单测边界的事项在「Blocked & Not Run」如实列出。

## 基线（T001）

| 命令 | 退出码 | 结果 | 备注 |
|---|---|---|---|
| `cd apps/screenpipe-app-tauri && TZ=UTC bun run test:vitest` | 0 | 570 passed / 1 skipped files；6337 passed / 1 skipped tests | 改名前采集 |
| `cd apps/screenpipe-app-tauri && bun run typecheck` | 0 | 无输出 | 改名前采集 |
| `cd apps/screenpipe-app-tauri && bun run bindings:check` | 0 | 通过 | 首次运行因 shell PATH 缺 `cargo` 报 `Executable not found in $PATH`；加入 rustup 工具链 PATH 后通过。该次失败是调用环境问题，不是绑定漂移 |
| `cargo test -p screenpipe-core` | 0 | 5 targets；735 passed / 0 failed / 0 ignored | **事后复测**：在 detached worktree 检出 `b9126e4` 重跑 |
| `cargo test -p screenpipe-engine` | 101 | 5 targets；1701 passed / 1 failed | 同上；失败为 `extracts_fractional_compaction_frame_by_decoded_index`，`Unrecognized option 'vsync'` |
| `cargo test --workspace --exclude screenpipe-rfdetr-mlx --no-fail-fast` | 101 | 5784 passed / 11 failed / 164 ignored；7 个 target 失败 | 同上；失败清单见 T016 比对 |

**Rust 基线补测（事后复测，不等同当时采集）**：改名前只采集了 JS/TS 基线与绑定检查。本轮在
`git worktree add /tmp/screenpipe-024-baseline b9126e439fb1a189e0ec2c297eef4afa602931c8`
中重跑了 Rust 基线：

```bash
cd /tmp/screenpipe-024-baseline
PATH="/opt/homebrew/opt/rustup/bin:$PATH" cargo test -p screenpipe-core
# exit 0；5 targets；735 passed / 0 failed

PATH="/opt/homebrew/opt/rustup/bin:$PATH" cargo test -p screenpipe-engine
# exit 101；5 targets；1701 passed / 1 failed
# failures:
#   extracts_fractional_compaction_frame_by_decoded_index
#   Unrecognized option 'vsync'. Error splitting the argument list: Option not found

PATH="/opt/homebrew/opt/rustup/bin:$PATH" cargo test --workspace \
  --exclude screenpipe-rfdetr-mlx --no-fail-fast
# exit 101；216 个 test result；5784 passed / 11 failed / 164 ignored
# 失败 11 条、7 个 target，清单见 T016 比对
```

工具链：`rustc 1.94.0 (4a4ef493e 2026-03-02)`、`cargo 1.94.0`、`ffmpeg 9.0.1`（Homebrew；`ffmpeg -h | grep -c vsync` = 0）。
这证明 `extracts_fractional_compaction_frame_by_decoded_index` 在历史提交上同样因 ffmpeg 9 失败，不是 024 引入的回归。

**诚实的限制**：这是「以历史提交在事后重跑」，环境（ffmpeg 9、macOS 27、rustc 版本）与当时不同，也不包含当时未采集的机器状态；不能声称严格等同于「改名前当时采集的基线」。但 core、engine 与 workspace 三层现在都有同一提交的失败清单，T016 可以做逐项比对，而不是只靠失败原因相关性判断。

## U1 升级边界（FR-004/FR-009/FR-013/FR-014，T002/T002a/T013）

命令与结果：

```bash
cd apps/screenpipe-app-tauri
bun run test:tauri agent_upgrade
# exit 0
# test store::tests::legacy_agent_upgrade_drops_keys_and_keeps_other_settings ... ok
# test store::tests::legacy_agent_upgrade_moves_chats_and_is_idempotent ... ok
# test store::tests::legacy_agent_upgrade_numbers_existing_pre_agent_dirs ... ok
# test store::tests::legacy_agent_upgrade_retries_chats_move_after_failure ... ok
# test store::tests::legacy_agent_upgrade_blocks_rewrite_when_backup_fails ... ok
# test store::tests::legacy_agent_upgrade_does_not_restore_legacy_last_good_over_store ... ok
# test store::tests::legacy_agent_upgrade_after_decrypt_matches_plaintext_path ... ok
# test result: ok. 7 passed; 0 failed; 0 ignored; 1166 filtered out
```

覆盖内容：

- 反序列化旧 JSON（含 3 个 `aiPresets`、两条完整 `aiConnections`、`uiLocale`、`uiLocalizationEnabled`、`keepSearchAvailableAfterQuit`、`disableAudio`、`videoQuality`、`usePiiRemoval`、`showScreenpipeShortcut`、`disabledShortcuts`、`chatHistory`）不报错；`aiAgents` 为空，旧键被忽略而不是整份设置重置。
- `apply_legacy_agent_upgrade` 后：`aiPresets` / `defaultPreset` / `activitiesAiPresetId` / `enterpriseAiPresetPolicy` 均不出现在输出；两条 `aiConnections` 与升级前序列化值逐项相等且 ID 顺序不变；`uiLocale`、`uiLocalizationEnabled`、`keepSearchAvailableAfterQuit`、`disableAudio`、`videoQuality`、`usePiiRemoval`、`showScreenpipeShortcut`、`disabledShortcuts` 原样；`chatHistory.conversations == []` 且 `historyEnabled == true`；`preAgentChatsCleanup == "done"`。
- `store.pre-agent.bin` 的字节与升级前 `store.bin` 原文逐字节相等（不是重新序列化后的内容）。
- 旧格式 store 与其旧 `.last-good` 都没有 `aiAgents`：`auto_restore_if_wiped` 不恢复、文件字节不变，随后升级仍从原文生成恢复点（FR-012）。
- 加密路径：用临时 32 字节密钥把旧 JSON 加密为 `SPSTORE1` blob，模拟 `build_store_at` 的原地解密后再调用同一升级函数；恢复点等于解密后的可读原文，旧键被移除，两条连接保留，随后 `backfill_default_agent` 只补出一个 `local-ai`。密钥检索（keychain）本身不在测试内，见「Blocked & Not Run」。
- 升级不触碰升级范围外的文件：`pipes/legacy/pipe.md`（含旧 `preset:` 与 `agent: pi`）、`ai_preset_fallback.json`、`workflows-model.json` 在升级前后逐字节相等。
- `chats/` → `chats.pre-agent/`；重复启动幂等；目标已存在时改用 `chats.pre-agent.2/`，不覆盖、不丢文件。
- 重命名失败后保留 `pending`，下次启动重试；成功后不再二次清理。
- 备份失败（`store.pre-agent.bin` 不可写）时返回 `BackupBlocked`，原 `store.bin` 不被改写，`aiPresets` 仍保留在 `extra`（测试断言 `settings.extra.contains_key("aiPresets")`）。

加密路径的剩余缺口只有 keychain 取钥这一步：`decrypt_store_file` 依赖系统 vault，测试无法注入真实 key。加密/解密（vault crypto）与升级的组合已由临时密钥测试覆盖；`build_store_at` 的调用顺序为 `decrypt_store_file` → `auto_restore_if_wiped` → 加载 → `init_store` 中的 `apply_legacy_agent_upgrade`，因此升级函数看到的始终是解密后文本。

## U2 编译与类型

| 命令 | 退出码 | 结果 |
|---|---|---|
| `cd apps/screenpipe-app-tauri && bun run typecheck` | 0 | 无错误 |
| `cd apps/screenpipe-app-tauri && bun run bindings:check` | 0 | `tauri_bindings_are_current` 通过 |
| `cd apps/screenpipe-app-tauri && bun run bindings:generate` | 0 | 由 T004 的 `SettingsStore` 变更重新生成 `lib/utils/tauri.ts`；`AIAgent` 类型与 `aiAgents` 键一致 |

生成后的 `lib/utils/tauri.ts` 中 `aiAgents` 为可选字段（Rust 字段带 `#[serde(default)]`）。为避免把「旧持久化缺键」误当作可空 API，UI 读取点统一按 `settings.aiAgents ?? []` 处理；改动文件：`components/settings/agents.tsx`、`components/rewind/agents-selector.tsx`、`components/onboarding/engine-startup.tsx`、`components/meeting-notes/note-view.tsx`、`components/standalone-chat.tsx`、`lib/agent-deletion.ts`。`normalizeSettingsArrays` 在加载时仍会把空/缺失列表补成默认智能体。

## U3 文案、grep 与浏览器 mock（FR-001/FR-003/FR-008/FR-015，T008/T009/T010）

### grep 判据

```bash
git grep -i "preset" -- apps/screenpipe-app-tauri/components apps/screenpipe-app-tauri/lib apps/screenpipe-app-tauri/app crates/screenpipe-core/src crates/screenpipe-engine/src
# 164 行命中
```

逐行核对后，全部属于 FR-015 允许清单，无语义上的「AI preset 实体名」残留。允许清单（按文件）：

| 文件 | 命中内容 | 归类 |
|---|---|---|
| `components/activity-ledger.tsx`、`activity-ledger.test.tsx` | `RangePreset`、`activityRangePresets`、`rangeForPreset`、`Time range preset` 文案 | 时间范围领域名词 |
| `components/settings/notification-registry.ts`、`notifications-settings.tsx`、`notification-pause-control.tsx`、对应测试 | `SnoozePreset`、`CategoryPreset`、`categoryValuesForPreset`、`notification-preset-*` test id、通知文案 | 通知领域名词 |
| `components/__tests__/url-detection-benchmark-data.json` | 19 行 URL 样本数据 | 测试数据 |
| `components/settings/pipe-agent-chain.tsx` 沿用文本 | `Model fallback chain`（不含 preset 词） | 基线已有的模型措辞，本轮未改语义；不属于 Preset 实体 |
| `lib/workflows/model-choice.test.tsx` | `{"mode":"preset:my-agent"}` 拒绝用例 | 旧前缀拒绝 fixture |
| `lib/utils/tauri.ts` | `Video quality preset` 注释 | 视频编码领域名词 |
| `crates/screenpipe-core/src/pipes/mod.rs` | `PipePermissionsConfig::Preset`、`permissions: reader # preset`、`updates.contains_key("preset")` 拒绝、旧 `preset:` frontmatter 忽略测试 | 权限领域名词 + 024 旧键拒绝/历史测试 |
| `crates/screenpipe-core/src/pipes/permissions.rs` | reader/writer/admin preset | 权限领域名词 |
| `crates/screenpipe-core/src/pipes/builtin_migrations.rs` | `PRESET_CHAIN_ANCHOR` 及旧链 fixture | 历史迁移锚点；旧链按 024 忽略、不回填 |
| `crates/screenpipe-core/src/video.rs`、`workflow_video.rs`、`screenpipe-engine/src/compaction_encoder.rs`、`meeting_export.rs`、`video_utils.rs` | ffmpeg `-preset` 参数 | 编码器参数 |
| `crates/screenpipe-engine/src/live_views.rs`、`pipes_api.rs` | `time_range.preset` schema 字段与测试 | 外部 live-view 契约 |
| `crates/screenpipe-engine/src/power/profile.rs`、`recording_config.rs`、`server.rs`、`vision_manager/manager.rs`、`lib.rs` 的 `video_quality_to_preset` | 视频质量领域名词 | 视频编码 |
| `crates/screenpipe-core/src/workflows/model_choice.rs` | `{"mode":"preset:default"}` 拒绝用例 | 旧前缀拒绝 fixture |
| `apps/screenpipe-app-tauri/src-tauri/src/store.rs`（虽不在 grep 路径，升级实现） | `LEGACY_AGENT_KEYS = ["aiPresets", ...]` | 只用于删除旧键，不解析、不写回 |

补充扫描（T015）：

```bash
git grep -n "serde(alias" -- crates/screenpipe-core/src crates/screenpipe-engine/src apps/screenpipe-app-tauri/src-tauri/src
# 4 处命中，均为无关字段（通知优先级、ACP CLI、搜索类型），agent/preset 键没有 alias

git grep -n "ai_preset_fallback" -- crates apps/screenpipe-app-tauri/src-tauri/src apps/screenpipe-app-tauri/lib
# 无命中：旧熔断文件不再被读取

git grep -in "preset" -- crates/screenpipe-core/assets/skills .claude/skills/screenpipe-cli GLOSSARY.md
# 无命中

git grep -nE "fn (migrate|backfill|convert)[a-z_]*preset|fn [a-z_]*preset[a-z_]*" -- crates/screenpipe-core/src crates/screenpipe-engine/src apps/screenpipe-app-tauri/src-tauri/src
# 只命中测试函数名（legacy_preset_frontmatter_key_is_ignored...、rolling_presets_end_now），无迁移实现

git grep -n "Models\\b" -- crates/screenpipe-engine/src/cli/mod.rs
# 无命中：旧 CLI Models 变体不存在
```

实现侧没有 `preset ➜ agent` 迁移函数、没有 `serde(alias)`、没有 CLI 别名或隐藏命令；`LEGACY_AGENT_KEYS` 只出现在删除旧键的升级清理中，不在任何读取路径上。

CLI 帮助与文档为 `pipe agents ...`、`ai_agent:`（见 U5）。MCP 随包 skills 生成物已用 `bun scripts/gen-bundled-skills.mjs` 重新生成：`packages/screenpipe-mcp/src/generated/bundled-skills.ts` 含 1 处 `ai_agent:`、1 处 `pipe agents`，无 `preset:`。

### 浏览器 mock 截图

启动命令：

```bash
cd apps/screenpipe-app-tauri
SCREENPIPE_WEB_PORT=1427 SCREENPIPE_I18N_MODE=cached bun run dev:web
# [web dev] mock Tauri + mock engine (ready)
# open http://127.0.0.1:1427/home
```

页面 `/settings` → Models & keys：

- 「Agents」分区显示 “An agent pairs an LLM provider with one enabled model and a prompt.”、“Create Agent”、“1 agent”。
- 证据：`specs/024-agent-terminology/evidence/settings-ai-agents.png`

聊天页选择器：

- 触发器 “Select AI agent...”，弹层 “Search agents...”、“local-ai · Default”、“Edit local-ai”、“Duplicate local-ai”、“Create new agent”。
- 证据：`specs/024-agent-terminology/evidence/chat-agent-selector.png`

Automations → daily-recap → Config（Pipe 编辑器）：

- 「Model fallback chain」行使用智能体选择器，“first choice” “use task default”；无 Preset/预设字样。
- 证据：`specs/024-agent-terminology/evidence/pipe-agent-chain.png`（另一张 `pipe-task-panel.png` 为展开详情）

三张截图均未出现 “Preset” / “预设”；`Model fallback chain` 是基线已有的编码措辞（见允许清单），本轮未改其行为。

## U4 持久化升级结果（T013/T014，SC-002/SC-006）

见 U1 的 7 条测试。逐条对应 spec 的丢失/保留清单：

- 丢失：`aiPresets`、`defaultPreset`、`activitiesAiPresetId`、`enterpriseAiPresetPolicy`、旧聊天会话（目录与 `chatHistory.conversations`）；旧熔断文件 `ai_preset_fallback.json` 不读取。
- 保留：`aiConnections`、录制相关字段、快捷键字段、`uiLocale`、隐私字段、`chatHistory.historyEnabled`。
- 恢复点：`store.pre-agent.bin` 逐字节等于升级前原文；命名冲突使用 `store.pre-agent.N.bin`。
- 快照风险：旧格式与旧 `.last-good` 都缺少 `aiAgents` 时，`auto_restore_if_wiped` 不恢复、不改写文件（测试逐字节断言）；升级写入失败/备份失败时停止改写，原文件保留（`BackupBlocked` 测试）。
- 幂等与重试：`preAgentChatsCleanup` 的 `pending`/`done` 状态驱动，重复启动不二次清理；重命名失败可重试。

**未执行**：真实 App 以隔离数据根启动的端到端升级（会启动采集/引擎）。本轮在 Rust 测试边界用临时目录执行了同一升级函数，报告见「Blocked & Not Run」。

## U5 跨 crate 契约（FR-005/FR-006/FR-007，T012/T014）

### `pipe.md` 与 HTTP `/pipes`

```bash
cargo test -p screenpipe-core bundled_admission_preserves_completed_tasks_across_reload_and_restart
# exit 0; test result: ok. 1 passed; 0 failed
```

该测试在真实 `pipes/` 临时目录上：

- `update_config(..., {"ai_agent": ["replacement-model"]})` 成功，重启后 `config.ai_agent == ["replacement-model"]`；
- `update_config(..., {"preset": ["old-model"]})` 返回错误，错误文本包含 “use `ai_agent` instead”；
- 断言 `pipe.md` 写入内容不含 `preset:`，旧键不落进 `config.config` 兜底。

```bash
cargo test -p screenpipe-core legacy_preset_frontmatter_key_is_ignored_and_agent_stays_ai_cli
# exit 0; test result: ok. 1 passed
```

旧 `pipe.md` 中 `preset:\n  - old-model` 被忽略（`config.ai_agent` 为空），`agent: pi` 仍解析为 Agent CLI，正文不变。

HTTP 路径用进程内 Axum Router + `tower::ServiceExt::oneshot` 验证（无需启动采集服务）：

```bash
cargo test -p screenpipe-engine update_config_http_rejects_legacy_preset_and_accepts_ai_agent
# exit 0; test result: ok. 1 passed; 0 failed; 1703 filtered out
```

`POST /pipes/legacy-key/config` 传 `{"preset":["old-model"]}` 返回 400，`pipe.md` 不含 `preset:`；传 `{"ai_agent":["chosen-agent"]}` 返回 200，`pipe.md` 写入 `ai_agent:` 且仍无 `preset:`。`ConfigUpdateRequest` 使用 `#[serde(flatten)]`，请求体顶层键即 `update_config` 的键。未启动真实 HTTP 服务与 curl，记录在「Blocked & Not Run」。

### 工作流偏好

```bash
cargo test -p screenpipe-core preserves_private_selection_and_rejects_corrupt_preferences
# exit 0; test result: ok. 1 passed
```

`workflows-model.json` 的 `{"mode":"preset:default"}`、`{"mode":"agent:"}`、自定义值均被拒绝；`{"mode":"agent:default"}` 走 exact agent 解析，不回退云端。

### CLI

使用本轮构建的 `target/debug/screenpipe`（含 024 改名）：

```bash
./target/debug/screenpipe pipe --help
# exit 0
# Commands: ... agents  Manage AI agents; set-agent ...
# 无 models 子命令

./target/debug/screenpipe pipe models list
# exit 2
# error: unrecognized subcommand 'models'

./target/debug/screenpipe pipe agents --help
# exit 0
# list / show / create / update / set-default / delete
```

### 随包文档

```bash
git grep -n "ai_agent:\|pipe agents" -- crates/screenpipe-core/assets/skills/screenpipe-cli/SKILL.md .claude/skills/screenpipe-cli/SKILL.md
# 两条 SKILL.md 均为 pipe agents + ai_agent: 示例；无 preset:
```

## U6 真实 App 升级 E2E（T018，FR-009/FR-012/FR-013/FR-014）

E2E 启动器在应用启动前向本轮隔离数据根写入旧格式 `store.bin`（解密后 JSON 没有 `aiAgents`，含 1 条 `aiPresets`、2 条 `aiConnections`、`chatHistory.conversations` 与 `historyEnabled`）和旧 `chats/legacy-chat.json`。写入只在本轮数据根刚创建且
`SCREENPIPE_E2E_SEED_LEGACY_AGENT_STORE=1` 时发生，不影响其它 spec，也没有产品测试后门。

```bash
cd apps/screenpipe-app-tauri
SCREENPIPE_E2E_SEED_LEGACY_AGENT_STORE=1 \
  bun run test:e2e -- --spec e2e/specs/agent-store-upgrade.spec.ts
# exit 0；2 passing (7.5s)
```

断言：

- `store.pre-agent.bin` 存在，内容仍是旧格式：`aiPresets` 1 条、`aiConnections` 2 条、`chatHistory.conversations` 含旧会话；备份是升级前原文。
- 运行中的应用设置里 `aiPresets` / `defaultPreset` / `activitiesAiPresetId` / `enterpriseAiPresetPolicy` 均不存在；`aiAgents` 至少含 `local-ai`。
- 两条 `aiConnections` 的 ID 顺序不变；`chatHistory.conversations == []` 且 `historyEnabled == true`；`preAgentChatsCleanup == "done"`；`usePiiRemoval`、`disabledShortcuts` 保留。
- 旧聊天文件已移动到 `chats.pre-agent/legacy-chat.json`，`chats/legacy-chat.json` 不存在；未生成 `store.pre-agent.2.bin`（没有二次备份）。
- 录制质量 `videoQuality` 不在断言内：真实启动的 tier 默认值会覆盖它，这与升级契约无关（Rust 函数级测试仍断言升级函数本身不碰录制字段）。

这一步补上了此前「真实 App 端到端升级未执行」的缺口；仍在 Rust 测试边界覆盖的是加密 store 的系统 keychain 取钥步骤。

## SC 对照

| SC | 结果 |
|---|---|
| SC-001 | grep 164 行均为允许清单；三张 mock 截图无 Preset/预设 |
| SC-002 | U1 7 条升级测试；继续 `aiConnections`（2 条）与录制/隐私/快捷键盘；`store.pre-agent.bin` 逐字节；`chats.pre-agent/`；conversations 清空且 historyEnabled 保留 |
| SC-003 | 旧 `pipe.md` 被忽略而非改写；旧工作流前缀拒绝；HTTP 进程内测试证明旧键 400 且不落盘 |
| SC-004 | typecheck 0；bindings:check 0；vitest 全量绿；Rust 历史基线（`b9126e4` 事后复测）的 11 条失败全部在 HEAD 复现，HEAD 多出的 `audio_manager...reopen` 单独重跑通过（并行 DB 所有权 flake）；未发现可重复的新回归，见 T016 |
| SC-005 | vitest 与基线一致（570/6337）；行为测试覆盖删除/重分配/默认/去重/健康判定 |
| SC-006 | 旧 last-good 不覆盖旧 store；备份失败不改写；幂等/重试测试 |

## 回归结果（T016）

| 命令 | 退出码 | 结果 |
|---|---|---|
| `cd apps/screenpipe-app-tauri && TZ=UTC bun run test:vitest` | 0 | 570 passed / 1 skipped files；6337 passed / 1 skipped tests（与基线一致） |
| `cargo test --workspace --exclude screenpipe-rfdetr-mlx`（首次，默认 fail-fast） | 101 | 2723 passed / 1 failed；失败为 `screenpipe-db :: sqlite_architecture_invariants_test :: credential_readers_resolve_the_existing_os_vault_key`；cargo 在该 crate 处停止，后续 crate 未覆盖 |
| `cargo test --workspace --exclude screenpipe-rfdetr-mlx --no-fail-fast` | 101 | 5787 passed / 12 failed / 164 ignored；8 个 target 失败，清单见下 | 全量跑完（`WORKSPACE_NFF_EXIT=101`） |
| 同上，在历史基线 `b9126e4` 事后复测 | 101 | 5784 passed / 11 failed / 164 ignored；7 个 target 失败 | 失败清单与 HEAD 逐项比对，见下 |

**逐项比对结论**：历史基线的 11 条失败在 HEAD 全部复现；HEAD 只多出 `screenpipe-audio` 的 `unavailable_whisper_receiver_persists_audio_for_reconciliation_after_reopen`（`another process owns the database`），单独重跑通过，属于并行运行的 DB 所有权 flake，不是 024 引入。严格地说 HEAD 的失败数比基线多 1 条，但该条不可重复；本次结论是「未发现可重复的新回归」，而不是「失败清单逐条相同」。

**credential 失败**：`credential_readers_resolve_the_existing_os_vault_key` 断言 `apps/screenpipe-app-tauri/src-tauri/src/main.rs` 含 `store::read_startup_store(`。本轮在 `b9126e4` 的事后复测直接复现了该失败；该提交的 `main.rs` 命中数为 0，删除调用的是更早的提交 `543c4d475`（007 遥测删除）。`main.rs` 本轮未修改（`git status` 为空）。因此该失败在基线即存在，与 024 无关。

**engine 的 ffmpeg 失败**：`extracts_fractional_compaction_frame_by_decoded_index` 依赖 `ffmpeg -vsync`，本机 ffmpeg 9.0.1 已移除该选项（`ffmpeg -hide_banner -h | grep -c vsync` = 0）。在本轮历史基线复测中，`compaction_encoder_test`、`frame_locator_test`、`video_utils_test` 与 `endpoint_test` 的相关失败全部同样出现，确认是 ffmpeg 9 环境问题，不是 024 引入。

全量失败清单（12 条 / 8 个 target；除 audio 外均在历史基线复现）：

| target | 失败测试 | 归类 |
|---|---|---|
| `screenpipe-a11y` `tests/e2e_tree_walker.rs` | `e2e::test_rapid_app_switching_stress` | Calculator/Finder 焦点超时，`stored=0 deduped=0 empty=10`；前台/无障碍环境问题；历史基线下同样失败 |
| `screenpipe-audio` lib | `audio_manager::manager::tests::unavailable_whisper_receiver_persists_audio_for_reconciliation_after_reopen` | HEAD 独有：`another process owns the database`；单独重跑通过（1 passed / 550 filtered / 0.15s），并行运行的 DB 所有权 flake；历史基线未出现 |
| `screenpipe-db` `tests/sqlite_architecture_invariants_test.rs` | `credential_readers_resolve_the_existing_os_vault_key` | 基线既有；历史基线下直接复现（见上） |
| `screenpipe-engine` `tests/compaction_encoder_test.rs` | `extracts_fractional_compaction_frame_by_decoded_index` | ffmpeg 9 不识别 `-vsync`；历史基线下复现 |
| `screenpipe-engine` `tests/endpoint_test.rs` | `tests::frame_thumbnail_endpoint_caches_legacy_video_frame`（404 vs 200）、`tests::exact_frame_survives_compaction_with_original_frame_id`（500 vs 200） | 走帧提取/缩略图路径；历史基线下两条均复现，证明是既有失败；具体原因未单独复现确认 |
| `screenpipe-engine` `tests/frame_locator_test.rs` | `extracts_the_requested_ordinal_at_fractional_frame_rates`、`compacted_chunks_still_resolve_by_decoded_ordinal`、`extracts_the_requested_ordinal_at_integer_frame_rates`、`offsets_past_the_end_return_the_last_stored_frame` | 均为 ffmpeg 9 `-vsync`；历史基线下 4 条全部复现 |
| `screenpipe-engine` `tests/router_contract_test.rs` | `full_router_exposes_openapi_and_private_axum_routes` | 期望 `/internal/telemetry/mcp-value`、`/internal/telemetry/mcp-call`；这两个路由已被 007 提交 `b65a56237`、`7612c5736` 删除，历史基线下复现 |
| `screenpipe-engine` `tests/video_utils_test.rs` | `test_extract_frame_from_still_image_with_nonzero_offset` | ffmpeg 9 `-vsync`；历史基线下复现 |

**T017**：本轮未准备 PR、未推送。实现已按 SDD 逐 Task 提交到 `feature/agent-role-identity`，并随 023/025 一起以 `--no-ff` 合并进 `Master-2`（合并提交 `97f34fa36`）；合并与依赖刷新后的集成回归见文末「分支与集成状态」。

## Blocked & Not Run

1. **改名前 Rust 基线未当时采集**：已在 detached worktree 检出 `b9126e4` 事后复测（core exit 0、engine exit 101、workspace exit 101），T016 已按失败清单逐项比对。限制是「事后重跑」而不是改名前当时的采集，环境与机器状态无法完全复原；证据强度高于只按失败原因判断，但不能写成严格等同。
2. **encrypted store 的 keychain 取钥未测**：加密/解密（vault crypto）与升级组合已用临时密钥覆盖；`decrypt_store_file` 从系统 keychain 取钥无法在测试中注入，这一步不覆盖。
3. **真实 HTTP 服务与 curl 未执行**：HTTP 契约已用进程内 Axum Router 验证；未以隔离数据根启动引擎 HTTP 服务（会进入采集/设备路径）。
4. ~~**真实 App 端到端升级未执行**~~：已由 T018（U6）在真实 App + 隔离数据根上覆盖，不再列为未执行。
5. **ffmpeg 9 环境不兼容（已在历史基线复现）**：`compaction_encoder_test` 1 条、`frame_locator_test` 4 条、`video_utils_test` 1 条均因 `ffmpeg 9.0.1` 不再识别 `-vsync` 而失败（`Unrecognized option 'vsync'`；`ffmpeg -hide_banner -h | grep -c vsync` = 0）。`endpoint_test` 的 2 条（404/500）走帧提取路径，在同一历史基线复测中同样失败。024 未修改这些测试或编码逻辑；这些失败在 `b9126e4` 与 HEAD 都存在，不是本规格引入。
6. **真实 App E2E**：T018 已新增并跑通旧存储升级 E2E（U6）。该 spec 需要显式 `SCREENPIPE_E2E_SEED_LEGACY_AGENT_STORE=1` 单独运行；默认全量 E2E 不会自动覆盖旧 store 路径。
7. **全量 workspace 的其他失败**：`credential_readers_resolve_the_existing_os_vault_key` 与 `full_router_exposes_openapi_and_private_axum_routes` 为基线既有；`audio_manager...reopen` 单独重跑通过，判定为并行 DB 所有权 flake；`e2e::test_rapid_app_switching_stress` 因前台/无障碍焦点超时失败。详细清单见 T016。
## 分支与集成状态（2026-11-22 追加）

- 本 feature 与 023-agent-role-identity、025-agent-execution-visibility 位于同一 worktree/branch `feature/agent-role-identity`，逐 Task 提交后以 `--no-ff` 合并进 `Master-2`，合并提交 `97f34fa36`（第一父 `99a4f3ea7`，第二父 `5320fc5ec`）。未 push、未创建 PR。
- 合并后首次集成回归暴露的是依赖副本问题，不是源码问题：主 checkout 的 `apps/screenpipe-app-tauri/node_modules/@screenpipe/workflows-ui` 还是 11 月 16 日的 `preset:` 旧副本，导致 `workflow-model-selector.tsx` 类型报错与 2 条 `lib/workflows` 测试失败；feature worktree 的同一副本已是 `agent:` 版本。
- 在 `apps/screenpipe-app-tauri` 执行 `bun install` 刷新 `file:../../packages/workflows-ui` 副本后（内容与 worktree 一致，源码无改动）：
  - `bun run typecheck`：exit 0。
  - `TZ=UTC bun run test:vitest`：exit 0；583 passed / 1 skipped files；6403 passed / 1 skipped tests。
- 025 的逐项验收与本轮合并记录见 `specs/025-agent-execution-visibility/acceptance.md`。
- 验收修复分支 `fix/agent-role-acceptance` 以 `--no-ff` 合并进 `Master-2`，合并提交 `fa8b42f2e`（第一父 `201291bc4`，第二父 `93c0e52fa`）。该切片补齐 T018 真实 App 升级 E2E 与 T001/T016 历史 Rust 基线比对。
- 合并后主 checkout：`bun install` exit 0；`bun run typecheck` exit 0；`TZ=UTC bun run test:vitest` exit 0（583 passed / 1 skipped files；6406 passed / 1 skipped tests）。
