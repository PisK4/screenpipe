<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G06 批次二十九：通用 OAuth 命令层与存储迁移生命周期职责复核

基线：当前计划分支 HEAD `f8dacda514a3c9b98b744c4e98013acabea19ed0`；产品树 `Master-2@8b303bf5f29833ea83ccabded2f23e56f2344635`（仅比 `e81e5e300` 多 048 docs/queue 勘误，产品代码不变）。两个路径由 `git hash-object` 与 `git rev-parse Master-2:<path>` 核对：C062/C074 的 queue `current.blob` 均等于工作树与 `Master-2`，`drift` 均为 `unchanged`。结论为 **C062 / C074 reviewed + keep**。本次是静态结构复核，未运行 Cargo、Tauri、真实 OAuth、secret store、keychain、SQLite 迁移、磁盘、App 或任何测试；两个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`apps/screenpipe-app-tauri/src-tauri/src/oauth.rs` 1205 行（6 个 `#[tauri::command]`、7 个 `#[test]`/`#[tokio::test]`）、`apps/screenpipe-app-tauri/src-tauri/src/storage_migration.rs` 1249 行（6 个 `#[tauri::command]`、9 个 `#[test]`/`#[tokio::test]`）。
- C062 另核对 caller/绑定：`main.rs:87` 的 `mod oauth;`（没有 `pub use`）；`lib/utils/tauri.ts:16/1162/1175/1186/1197/1208` 的 6 个绑定；`components/meeting-notes/calendar-connect-dialog.tsx:324`、`components/settings/google-calendar-card.tsx:70/162`、`components/post-install-connections-modal.tsx:265`、`components/onboarding/setup-connections.tsx` 经 `commands.oauthConnect/oauthStatus` 调用；`browser-tauri-mock.ts:1674/1677` 只 mock `oauth_list_instances`/`oauth_status`。
- C074 另核对 caller/绑定：`main.rs:70` 的 `mod storage_migration;`（没有 `pub use`）；`main.rs:905` 管理 `StorageMigrationState`，`:1703` 调 `resume_before_startup`，`:1753/1818` 调 `finish_startup`，`:1823` 调 `finish_recording_recovery`；`recording.rs:653/884` 调 `storage_migration::is_running`；`diagnostic_logs.rs:205` 调 `saved_migration_error`；`lib/utils/tauri.ts:125/314/418/796/800/2596` 的 6 个绑定；`components/storage-migration-prompt.tsx:62`、`components/settings/storage-migration-card.tsx:32/47` 调状态命令。
- 命令集合与绑定一一对应：C062 的 `activate_app_after_oauth`、`oauth_connect`、`oauth_cancel`、`oauth_status`、`oauth_disconnect`、`oauth_list_instances`；C074 的 `get_storage_migration_activity`、`get_storage_migration_status`、`start_storage_migration`、`compact_storage`、`cancel_storage_migration`、`delete_original_storage_database`。两边都只有 `mod`，没有 `pub use`。
- 测试静态计数：C062 7 项，无 `#[ignore]`；`disconnect_failure_survives_support_collection_and_rotation` 是集成式测试（真实 `SecretStore` + rusqlite 触发器注入删除失败 + `diagnostic_logs` 收集/轮转/脱敏），其余 3 项是实例派生纯函数、3 项是 pending/cancel/sweep。C074 9 项，无 `#[ignore]`；`preflight_failure_preserves_original_writes_without_retrying_on_later_launches` 真实打开 `DatabaseManager` 并调用 `migrate`，其余覆盖锁顺序、durable block、偏好反序列化与状态判定。均未运行。
- 没有修改产品代码、依赖、配置或测试；没有启动 App、Tauri、OAuth、浏览器、secret store、SQLite、迁移、磁盘或文件系统写入。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C062 `apps/screenpipe-app-tauri/src-tauri/src/oauth.rs` — reviewed + keep

**Interface 与调用方**

- 6 个 Tauri 命令：`activate_app_after_oauth`（`:101`）、`oauth_connect`（`:114`）、`oauth_cancel`（`:621`）、`oauth_status`（`:638`）、`oauth_disconnect`（`:679`）、`oauth_list_instances`（`:726`）。Specta 类型 `OAuthStatus { connected, display_name, needs_attention }` 与 `OAuthInstanceInfo { instance, display_name }`。
- crate 内公共面：`activate_app_after_oauth_impl`（`:60`，`pub(crate)`，`oauth_connect` 成功路径复用）。`open_secret_store`、`report_disconnect_failure`、`extract_email_from_jwt`、`derive_effective_instance`、`decode_jwt_payload`、`fetch_provider_identity`、`fetch_jira_accessible_resources`、`fetch_supabase_project_credentials` 都是私有 helper。
- 外部依赖：`screenpipe-connect` 的 `all_integrations`、`oauth::{exchange_code, write_oauth_token_instance, reconcile_default_slot_after_instanced_save, is_oauth_instance_connected, load_oauth_json, oauth_instance_token_exists, delete_oauth_token_instance, list_oauth_instances, list_connected_oauth_instances, oauth_instance_identity, PENDING_OAUTH, OAUTH_CALLBACK_TIMEOUT, OAUTH_REDIRECT_URI}`；`screenpipe-secrets::SecretStore`；`screenpipe-core::paths`。
- 测试：7 项。`disconnect_failure_survives_support_collection_and_rotation`（集成式）、`effective_instance_uses_email_identity`、`effective_instance_uses_slack_workspace_identity`、`effective_instance_does_not_use_workspace_metadata`、`oauth_cancel_drops_pending_flow_and_closes_channel`、`oauth_cancel_leaves_other_integrations_pending`、`stale_pending_entries_are_swept_fresh_ones_kept`。无 ignored、无平台门控；静态计数未运行。

**职责与关键不变量**

- 单一 job：通用 OAuth 2.0 authorization_code 流程的 App 命令层。任何在 `screenpipe-connect` 实现 `Integration::oauth_config()` 的集成自动被 `oauth_connect` 处理；文件不拥有 provider 定义、token 交换协议或 secret store 实现，只负责 UI 触发、回调等待、provider 特定收尾、实例命名与状态投影。
- 连接顺序不变量：`oauth_connect` 先解析 integration/config/variant，再检查端口 3030（除非 `redirect_uri_override`），校验并模板化 subdomain，生成 state 并登记 `PENDING_OAUTH`，拼授权 URL 打开浏览器；回调后交换 token。所有会在保存前失败的检查（Teams 个人 MSA、Jira/Supabase 元数据拉取失败、`access_type=offline` 但没有 refresh_token）都必须在 `write_oauth_token_instance` 之前返回 `Err`，不能先保存再报错。identity/instance 派生也必须发生在写入之前，保证多账号槽位正确。
- Provider 收尾顺序：realmId 合并 → Teams 个人 MSA 拒绝 → QuickBooks `workspace_name` → Jira `cloud_id`/`workspace_name` → Supabase `project_url`/`service_key`/`workspace_name` → Zendesk `subdomain` → Slack `workspace_name`/`team_id`/`slack_user_id`/`slack_channel` → id_token email → provider API identity → refresh_token 检查 → 打开 secret store → `derive_effective_instance` → 写入 → reconcile 默认槽 → display name → Google Calendar `poke` → 激活 App。这些步骤按顺序改写同一份 `token_data`，共享同一 `client`、`integration_id`、`instance`。
- Pending/cancel 合同：`PENDING_OAUTH` 只在 `oauth_connect` 插入时清扫超过 2×`OAUTH_CALLBACK_TIMEOUT` 的条目；超时分支刻意保留 tombstone，让迟到的回调能显示“等待已结束”而不是“session expired”；`oauth_cancel` 只删除指定 integration 的 sender，使等待方立即以 channel closed 失败。
- 状态合同：`oauth_status` 的 `connected` 来自 `is_oauth_instance_connected`；`display_name` 依次取 email/workspace_name/name；`needs_attention = !connected && token row exists`，用于区分 keychain ACL 失配（dev↔prod bundle）与用户主动断开。
- 断开合同：`oauth_disconnect` 直接打开 `SecretStore` 以便把打开失败纳入错误；`instance=None` 时枚举该 integration 的所有实例并补 `None`（保留 disconnect-all 语义），逐个删除并聚合失败。
- 实例合同：`derive_effective_instance` 优先显式 instance，否则用 `oauth_instance_identity`；Zoom 用 email、Slack 用 team id、Notion 不使用 workspace metadata 作为实例。
- 窗口激活合同：`activate_app_after_oauth_impl` 在 macOS 用 `NSApplication activateIgnoringOtherApps` 并短暂抑制 space monitor（750ms），Windows/Linux 聚焦发起 OAuth 的窗口；只激活，不 show/unminimize/navigate，失败只记录。
- 测试合同：`SCREENPIPE_OAUTH_TIMEOUT_SECS` 是 E2E 缩短回调等待的逃生口；端口检查失败在打开浏览器前返回；`oauth_cancel` 不触碰其他 integration 的 pending。

**Depth / deletion test**

- 删除该文件会把 6 个命令、`PENDING_OAUTH` 等待/取消、provider 特定 token 收尾、实例命名与 `needs_attention` 投影推回前端或 `screenpipe-connect`；前端已通过 `commands.oauthConnect/oauthStatus` 调用，`screenpipe-connect` 只提供协议与 store，不提供 Brain/App 的命令名与 Specta 类型。
- 文件包含多个 provider 分支，但它们是同一管线的顺序步骤，不是可独立替换的 Module：每个分支都读写同一 `token_data`，依赖前面的交换结果，且共享 `client`、`integration_id`、`instance`。拆成 per-provider 文件会把“所有检查在写入之前、identity 在 instance 派生之前”的顺序不变量拆散，并迫使 `token_data`/`client` 或收尾函数暴露成跨文件接口；收益只是导航。`activate_app_after_oauth` 是完成后的 UI 激活，只有 `oauth_connect` 与前端命令两个 caller，移动不增加 Depth。
- 删除 `PENDING_OAUTH` 相关代码会让取消/超时/迟到回调语义丢失；删除 `needs_attention` 会让 keychain ACL 失配被误报成“未连接”。

**Behavior clues（不在本项修复）**

- C062-B1：7 项测试，1 项是集成式（真实 `SecretStore`、rusqlite 触发器注入删除失败、`diagnostic_logs` 收集/轮转/脱敏），3 项实例派生纯函数，3 项 pending/cancel/sweep；不能统一写成“7 项单元测试”。
- C062-B2：模块文档“Adding a new OAuth provider requires zero changes here”只对纯通用流成立；需要 workspace 元数据（QuickBooks/Jira/Supabase/Zendesk/Slack）或特殊拒绝（Teams）的 provider 必须在 `oauth_connect` 加分支。这是文档的乐观表述，不是本项要修。
- C062-B3：Teams 个人 MSA 的 tenant id 是硬编码常量；拒绝发生在保存前，且错误文案直接告诉用户改用工作/学校账号。
- C062-B4：`requested_offline` 只检查 `config.extra_auth_params` 里的 `access_type=offline`；如果 provider 通过其他方式请求 offline，不会触发 refresh_token 拒绝。该分支属于既有行为，不在本项改。
- C062-B5：端口 3030 检查在 `redirect_uri_override` 存在时跳过；`SCREENPIPE_OAUTH_TIMEOUT_SECS` 只影响等待时长，不影响 tombstone 清扫阈值。
- C062-B6：subdomain 只允许 ASCII 字母、数字与 `-`，在拼 URL 前校验；只有 auth_url 含 `{subdomain}` 的 provider 走这条路径（当前是 Zendesk）。
- C062-B7：Slack 新 user-token 流默认把 `slack_channel_id` 设为连接用户自己的 DM；legacy incoming-webhook 流沿用 OAuth 时选择的 channel。搬迁或重构不得改变这两个分支。
- C062-B8：`needs_attention` 不是“连接过期”，而是“token row 存在但读不出”；UI 应显示需要处理而不是未连接。
- C062-B9：`oauth_disconnect(instance=None)` 会枚举实例并补 `None`，保留 disconnect-all；如果某个实例删除失败，其余继续删除并聚合错误。
- C062-B10：`activate_app_after_oauth_impl` 的 macOS 分支会调用 `space_monitor::suppress_space_monitor(750)`，防止 App 激活引发的 Space 变化立刻隐藏 OAuth 返回窗口。
- C062-B11：测试源码里的假 token 在工具输出中会被脱敏成占位符；`rg -c "SECRET_"` 对该文件无匹配，确认不是源码缺陷或待替换占位符，不要改测试。
- C062-B12：7 项测试全部静态计数未运行；没有运行真实 OAuth、浏览器、secret store、keychain 或 provider API。测试只覆盖纯函数、pending 状态与日志脱敏，不覆盖 `oauth_connect` 的 provider 收尾分支。

**风险与下一步**

- 未运行 Cargo/Tauri/真实 OAuth/secret store/keychain/provider API；7 项测试为静态计数，acceptance 仍 not-run。
- 若未来 provider 数量继续增长、出现第二个 OAuth 消费者，或需要把 provider 收尾做成可插拔注册表，再以具体变化重定 seam；本项不按 provider 拆文件，也不改 `activate_app_after_oauth` 的平台行为。
- 本批未建 spec/branch/worktree，implementation 仍 not-started；不能宣称 OAuth 连接或断开已验收。

## C074 `apps/screenpipe-app-tauri/src-tauri/src/storage_migration.rs` — reviewed + keep

**Interface 与调用方**

- 6 个 Tauri 命令：`get_storage_migration_activity`（`:110`）、`get_storage_migration_status`（`:523`）、`start_storage_migration`（`:668`）、`compact_storage`（`:680`）、`cancel_storage_migration`（`:974`）、`delete_original_storage_database`（`:1005`）。Specta 类型 `StorageMigrationActivity`、`StorageMigrationStatus`；状态结构 `StorageMigrationState(Mutex<Operation>)`。
- crate 内公共面：`StorageMigrationState`、`saved_migration_error`（`:22`，`pub(crate)`）、`is_running`（`:149`，`pub(crate)`）、`resume_before_startup`（`:256`）、`finish_startup`（`:451`）、`finish_recording_recovery`（`:951`）。`Operation`、`update_operation`、`progress`、`report_migration_failure`、`resume_after_failed_migration`、`verify_running`、`verify_recording_ready` 私有。
- 生产 caller：`main.rs:905` 注册 state，`:1703/1753/1818/1823` 在启动/恢复流程调用；`recording.rs:653/884` 用 `is_running` 阻止迁移期间启动/停止录制；`diagnostic_logs.rs:205` 把 `saved_migration_error` 写进诊断包；前端 `storage-migration-prompt.tsx` 与 `storage-migration-card.tsx` 轮询状态并触发命令。
- 测试：9 项。2 项锁顺序（`migration_status_waits_for_server_readers_after_startup`、`migration_status_does_not_wait_when_startup_owns_storage`）、1 项显式重试锁（`explicit_retry_waits_for_restart_then_owns_storage_before_later_restarts`）、2 项状态判定（`completed_migration_does_not_prompt_during_server_startup_or_restart`、`completed_migration_keeps_actual_activation_failures_retryable`）、1 项偏好反序列化（`compaction_recording_preference_survives_restart_and_reads_older_migrations`）、2 项 durable block（`migration_failure_and_interruption_persist_across_restarts`、`older_interrupted_attempts_and_unreadable_markers_also_block_retries`）、1 项真实 DB 迁移（`preflight_failure_preserves_original_writes_without_retrying_on_later_launches`）。无 ignored、无平台门控；静态计数未运行。

**职责与关键不变量**

- 单一 job：App 层存储迁移/压缩的状态机与生命周期协调。它拥有：进度投影与 `storage-migration-activity` 事件、`StorageMigrationStatus` 的 can_* 判定、启动恢复顺序、显式迁移/压缩/取消/删除命令、录制偏好桥接与 durable retry block。真正的数据迁移/压缩/恢复实现归 `screenpipe-db::storage`。
- 生命周期不变量：显式迁移、压缩、取消、删除都用 `RecordingState.server_lifecycle` 取得独占所有权；状态轮询在 startup 持有 lifecycle 时用 `try_lock` 保持响应，显式操作则等待。任何操作都先 `require_selected_root`，并在拿到锁后再次校验，避免用户切换数据目录后把旧确认用于新目录。
- Durable retry block 合同：提前写入 `storage-migration-error.txt` 是迁移开始前的持久阻断；空文件、不可读文件、或只有旧版 `storage-migration.json` 都视为“上次迁移未完成”，自动重试保持关闭。只有成功完成迁移的路径调用 `clear_migration_error`；启动恢复与失败恢复都不得清除它。
- 录制偏好合同：`pendingStorageMigration` 存 `{root, recording, compaction}`，root 经 canonicalize 比较；旧版没有 `compaction` 时默认 false。迁移前保存用户 capture intent，成功 reopen 后才清除，防止迁移期间的重启丢失用户的暂停/恢复选择。
- 启动恢复合同：`resume_before_startup` 在 recording server 已存在时要求先停止；compaction 恢复只恢复录制、不宣布迁移完成；interrupted 迁移调用 `recover_interrupted_migration_with_progress`，并保持 durable block；`finish_recovery_operation` 永远 `completed=false`，且不清除 retry block。
- 状态投影合同：`completed` 要求 `StorageDescriptor` 与 `migration_report` 的 database_id + generation 同时匹配；`pending` 由 `storage-migration.json` 存在决定；`in_place` 在 pending 时看 `migration_requires_resume`，否则看 report 的 allocated_before_bytes；vault (`vault.meta`/`.vault_locked`) 一律阻止迁移。
- can_* 合同：`can_migrate` 只在非 busy、无 blocked、pending 或未完成且无 descriptor 且有源字节、或已完成但需要激活时成立；`can_cancel` 额外要求非 in_place、pending 且没有 `storage.json`；`can_delete_source` 额外要求 completed、非 busy、非 pending、无 error。
- 迁移执行合同：`start_storage_migration` 先取得 KeepAwake，再写 durable block，再保存录制偏好，然后 spawn 后台任务：stop →（未完成则 migrate）→ spawn → verify → clear block；失败时 `resume_after_failed_migration` 恢复录制并保留 block。`compact_storage` 单独保存 `compaction=true`，stop → compact → spawn → verify，成功或失败都重启，且永远不设置 `completed`。
- 删除合同：`delete_original_storage_database` 必须有 `confirm_permanent_deletion`、`can_delete_source`，且运行中的 server 目录与选中 root 一致，才调用 `delete_migration_source`。

**Depth / deletion test**

- 删除该文件会把启动恢复顺序、durable retry block、录制偏好、can_* 状态投影、lifecycle 锁与六个命令推回 `main.rs`、`recording.rs`、`diagnostic_logs.rs` 与前端；这些 caller 共享同一个状态机，分散后容易出现“迁移中启动录制”“失败后自动重试”“恢复误报完成”等回归。
- 文件内部的 status 投影、启动恢复、迁移/压缩命令不是可独立替换的 Module：它们共享 `Operation`、`update_operation`、`report_migration_failure`、`saved_recording_state`、`verify_running` 与同一把 lifecycle 锁。拆成子模块会迫使这些私有 helper 与状态公开成父模块接口，或在两处复制锁顺序与 durable block 语义，正是 C042 那次退回 keep 的理由。`is_running` 已有 `recording.rs` 第二个 consumer，`saved_migration_error` 已有 `diagnostic_logs.rs` 第二个 consumer，进一步说明这批语义是跨文件合同，不能按文件大小随意切。
- 删除 durable block 会让失败迁移在下次启动自动重试；删除 recovery 的 `completed=false` 会让“恢复”冒充“归档完成”；删除偏好桥接会让迁移期间的重启丢失用户暂停选择。

**Behavior clues（不在本项修复）**

- C074-B1：9 项测试，1 项真实打开 `DatabaseManager` 并调用 `migrate`（preflight 失败保留原库），其余是锁顺序、状态判定、偏好反序列化与 durable block 文件测试；不能统一写成“9 项单元测试”。
- C074-B2：`storage-migration-error.txt` 是 durable retry block；空文件、不可读文件、或只有旧版 `storage-migration.json` 都触发 `INTERRUPTED_MIGRATION`；只有成功完成迁移才清除。
- C074-B3：`RECORDING_PREFERENCE` 的 key 是 `pendingStorageMigration`，结构 `{root, recording, compaction}`；root 必须 canonicalize 后相等才复用，旧版没有 compaction 默认 false。
- C074-B4：迁移标记必须在暂停录制之前写入；崩溃、kill 或错误写失败都不能让下一次启动把“未完成”当成“可自动重试”。
- C074-B5：`finish_recovery_operation` 固定 `completed=false`，即使恢复成功也只说“Storage is ready for recording. Migration remains paused.”；只有显式迁移成功路径清除 retry block。
- C074-B6：`completed` 是 descriptor 与 report 的 database_id + generation 双匹配；`pending` 是 journal 文件存在；`in_place` 与 `migration_requires_resume`/allocated_before_bytes 相关。三者语义不同，不要合并。
- C074-B7：vault 保护（`vault.meta` 或 `.vault_locked`）一律阻止迁移，即使其他条件满足。
- C074-B8：状态轮询在 startup 持有 lifecycle 时用 `try_lock`（保持响应），显式迁移用 `lock_owned` 等待；取消/删除用 `try_lock` 并在失败时明确报“仍在运行/切换”。
- C074-B9：`start_storage_migration` 的 KeepAwake 在暂停录制前获取，durable block 也在暂停前写入；失败时恢复录制但保留 block，且保留原始错误。
- C074-B10：`compact_storage` 保存 `compaction=true` 的录制状态，stop → compact → spawn → verify；成功或失败都重启，且不设置 `completed`，避免触发迁移完成提示。
- C074-B11：`recording.rs:653/884` 依赖 `is_running` 阻止迁移期间录制启动/停止；`diagnostic_logs.rs:205` 依赖 `saved_migration_error` 把 retry block 写进诊断包。
- C074-B12：9 项测试全部静态计数未运行；没有运行真实大库迁移、磁盘满、崩溃/断电、vault、重启或 App。SQLite 单 writer、录制暂停/恢复与 PII 合同未在本项改变。

**风险与下一步**

- 未运行 Cargo/Tauri/SQLite 迁移/磁盘/vault/重启/App；9 项测试为静态计数，acceptance 仍 not-run。
- 若未来 `screenpipe-db::storage` 的迁移状态机或 lifecycle 合同变化，需要同步更新本文件的投影与恢复顺序；本项不拆状态/恢复/命令，也不改任何 can_* 或 durable block 语义。
- 本批未建 spec/branch/worktree，implementation 仍 not-started；不能宣称存储迁移、压缩或恢复已验收。
