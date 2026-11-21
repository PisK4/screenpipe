# T005 账号同步 S01–S08 删除清单

- worktree：`/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe-worktrees/local-product-cut`
- 分支：`feature/local-product-cut`
- 实测 HEAD：`879f62cd8aed9d35f0884074103a5d231132a996`（`879f62cd8 docs(007): T001 建立实施证据骨架`）
- 任务书给出的 HEAD `8faa3cb59` 是当前 HEAD 的父提交（`git log --oneline -3` 可见）。清单以实测 HEAD 为准。

## 1. 方法与命令

只做读操作，未构建、未测试、未运行 Tauri 或 engine。使用：

- `git rev-parse HEAD`、`git branch --show-current`、`git log --oneline -3`：确认基点。
- `wc -l <file>`：统计本体文件行数。
- `rg -n '<pattern>' <files>`：定位路由、注册、命令、状态、导入与消费者。
- `rg -Un '\.user\s*\n?\s*\.\s*(token|id|...)'`：匹配跨行 `.user` 字段访问。
- `sed -n '<start>,<end>p' <file>` / Read：核对路由块、注册块与函数体。
- `ls -1 <dir>`：枚举 `core/src/sync/` 及本地 memories/pipes/connections 文件。
- `rg -n 'sync|archive|data-sync' crates/screenpipe-engine/src/server.rs`：定位路由与状态。

判定口径：

- 「同步本体」= 仅服务账号云同步/云归档/远端 SSH 同步的文件或路由。
- 「保留」= 本地 memories/pipes/connections 的存储、查询、路由，以及本地租户/本地 retention 能力。
- 未实际读到的内容不写成结论；无法判定的进入第 8 节。

## 2. 本体文件清单

### 2.1 桌面（T052）

| 文件 | 行数 | 实际职责（已核实） |
|---|---:|---|
| `apps/screenpipe-app-tauri/src-tauri/src/data_sync.rs` | 1075 | 账号 Data Sync 上传器。`current_config` 从 `SettingsStore` 取 `user`/`device_id` 构造 `SyncConfig`（160-238）；`LocalClient` 分页读取本地 `/search`、frames、audio、ui、parsed、memories（264-423）；`run_page`/`sync_once` 把 JSONL 上传到远端（457、611-635、707）；`spawn` 后台循环（860）。不依赖 `screenpipe-core::sync`。 |
| `apps/screenpipe-app-tauri/src-tauri/src/sync.rs` | 592 | Tauri 云同步命令：`get_sync_status`(182)、`set_sync_enabled`(232)、`trigger_sync`(253)、`get_sync_config`(261)、`update_sync_config`(273)、`get_sync_devices`(294)、`remove_sync_device`(324)、`delete_device_local_data`(343)、`init_sync`(374)、`lock_sync`(387)、`delete_cloud_data`(517)。导入 `screenpipe_core::sync::{get_or_create_machine_id, SyncManager}`(9) 与 `CloudSyncSettingsStore/CloudArchiveSettingsStore`(8)。`auto_start_sync`(420) 当前只把持久化开关关掉；`auto_start_archive`(426) 同理。**`auto_start_retention`(468) 与 `retention_mode_from_settings`/`retention_config_from_settings`(438-466) 是本地数据保留能力，不是云同步**。 |
| `apps/screenpipe-app-tauri/src-tauri/src/remote_sync_commands.rs` | 111 | SSH/SFTP 远端同步 Tauri 命令：`remote_sync_test`(16)、`remote_sync_now`(24)、`remote_sync_exec_setup`(40)、`remote_sync_discover_hosts`(65)、`remote_sync_start_scheduler`(72)、`remote_sync_stop_scheduler`(88)、`remote_sync_scheduler_status`(96)。 |

`main.rs` 注册（已核实行号）：

- `mod data_sync;`：`main.rs:68`
- `mod remote_sync_commands;`：`main.rs:132`
- `mod sync;`：`main.rs:145`
- Specta 类型：`main.rs:463-465`（`sync::SyncStatusResponse`、`sync::SyncDeviceInfo`、`sync::SyncConfig`）
- `tauri_helper::tauri_collect_commands!()`：`main.rs:1278`（自动收集命令，不在宏里逐条列出）
- `app.manage(sync::SyncState::default())`：`main.rs:1680`
- `data_sync::spawn(&app_handle)`：`main.rs:2572`
- `sync::auto_start_sync(...)`：`main.rs:2589-2593`
- `sync::auto_start_archive(...)`：`main.rs:2597-2600`
- `sync::auto_start_retention(...)`：`main.rs:2603-2607`（本地 retention，删除时须保留）

### 2.2 engine（T053）

| 文件 | 行数 | 职责 |
|---|---:|---|
| `crates/screenpipe-engine/src/sync_api.rs` | 2125 | 云同步 HTTP handler 本体：`sync_init`(105)、`ensure_sync_runtime`(545)、`sync_reset_account`(670)、`sync_status`(824)、`sync_trigger`(859)、`sync_lock`(867)、`sync_download`(905)、`sync_connections_push`(927)/`pull`(975)、`sync_pipes_push`(1206)/`pull`(1265)、`sync_memories_push`(1783)/`pull`(1822)；另有 `record_memory_tombstone`(1583)。导入 `screenpipe_core::sync`(22)、`sync_provider`(33)。 |
| `crates/screenpipe-engine/src/archive.rs` | 1933 | 旧云归档：`ArchiveState`(41)、`archive_init`(199)、`archive_configure`(208)、`archive_run`(274)、`archive_status`(282)、`archive_download`(385)、`archive_download_status`(470)；使用 `screenpipe_core::sync::{BlobType, DownloadedBlob, SyncClientConfig, SyncManager}`(18)。 |
| `crates/screenpipe-engine/src/routes/data_sync_proxy.rs` | 90 | 用户态代理：从 `AppState.cloud_token` 取 token(39)，GET `{SCREENPIPE_WEB_URL}/api/user/data-sync/{path}`(51)，暴露 `devices`(84)/`search`(88)。 |

关联但任务清单未列的本体依赖（T053/T054 需一并判定）：

- `crates/screenpipe-engine/src/sync_provider.rs`（1113 行）：`ScreenpipeSyncProvider`(190)，实现 `SyncDataProvider`(904)，仅被 `sync_api.rs:33`、`archive.rs:31`、`cli/sync.rs:18` 使用。
- `crates/screenpipe-engine/src/cli/sync.rs`（333 行）：`start_sync_service`(22)、`handle_sync_command`(112)；CLI `Sync` 子命令在 `cli/mod.rs:287-290`，`SyncCommand` 枚举在 `cli/mod.rs:2557`，`RemoteSyncCommand` 在 `cli/mod.rs:2595`。
- `crates/screenpipe-engine/src/cloud_search.rs`（260 行）：`CloudSearchClient` 持有 `Option<Arc<screenpipe_core::sync::SyncManager>>`(18)；被 `server.rs:193/895` 作为 `AppState.cloud_search` 初始化，并被本地 `/search` 使用（`routes/search.rs:1730-1736`）。是否属于 T053 的"相关 client"需在 T053/T057 判定（见 blocked）。

### 2.3 共享 crate（T054）

| 文件 | 行数 | 职责 |
|---|---:|---|
| `crates/screenpipe-core/src/sync/mod.rs` | 119 | 导出 blob/client/crypto/device/error/keys/manager/service；`pub use`(102-119)。 |
| `crates/screenpipe-core/src/sync/blob.rs` | 324 | `BlobType`、`EncryptedBlob`/`DecryptedBlob`、`encrypt_blob`/`decrypt_blob`、`BlobMetadata`。 |
| `crates/screenpipe-core/src/sync/client.rs` | 1205 | `SyncClientConfig`(24)、`SyncClient`、设备/配额/搜索/上传下载的 HTTP 客户端。 |
| `crates/screenpipe-core/src/sync/crypto.rs` | 316 | Argon2id 派生、AES 加解密、HMAC 搜索 token、`compute_checksum`(226)。 |
| `crates/screenpipe-core/src/sync/device.rs` | 23 | `get_or_create_machine_id`(9)。 |
| `crates/screenpipe-core/src/sync/error.rs` | 80 | `SyncError`/`SyncResult` 及 reqwest/serde/base64 转换。 |
| `crates/screenpipe-core/src/sync/keys.rs` | 327 | `SyncKeys`(43)、`NewUserKeyData`(147)、`ExistingUserKeyData`(199)、自动派生口令(28)。 |
| `crates/screenpipe-core/src/sync/manager.rs` | 465 | `SyncManager`(26)：initialize/lock/upload/download/search/get_status/get_devices/remove_device/delete_all_data。 |
| `crates/screenpipe-core/src/sync/service.rs` | 589 | `SyncService`/`SyncServiceHandle`/`SyncCommand`/`SyncDataProvider`/`SyncEvent`。 |
| `crates/screenpipe-core/src/connections/sync.rs` | 1316 | 连接/oauth 凭据的跨设备 LWW manifest、tombstone、oauth refresh gen highwater。 |
| `crates/screenpipe-core/src/memories/sync.rs` | 356 | memories 跨设备 manifest、`MemorySyncAction`、merge。 |
| `crates/screenpipe-core/src/pipes/sync.rs` | 541 | pipes 跨设备 manifest、merge/apply。 |

模块声明/重导出：

- `crates/screenpipe-core/src/lib.rs:73` `pub mod sync;`
- `crates/screenpipe-core/src/lib.rs:75` `pub use sync::*;`（整模块对外重导出）
- `crates/screenpipe-core/src/connections/mod.rs:5` `pub mod sync;`
- `crates/screenpipe-core/src/memories/mod.rs:11-12` `#[cfg(feature = "cloud-sync")] pub mod sync;`
- `crates/screenpipe-core/src/pipes/mod.rs:20` `pub mod sync;`

### 2.4 connect（T055）

| 文件 | 行数 | 职责 |
|---|---:|---|
| `crates/screenpipe-connect/src/remote_sync.rs` | 1312 | SSH/SFTP 远端同步实现（`SyncScheduler` 及远端连接）。桌面调用点在 `main.rs:1268`（`screenpipe_connect::sync_scheduler::SyncScheduler::new()`）与 `remote_sync_commands.rs`。 |

### 2.5 MCP

| 文件 | 行数 | 职责 |
|---|---:|---|
| `packages/screenpipe-mcp/src/index.ts` | 2448 | 两个同步工具的定义与 handler，见第 5 节。 |

### 2.6 本体文件计数

任务点名的 Rust 本体：桌面 3 + engine 3 + core 12（9 个 `sync/*` + `connections/sync.rs`、`memories/sync.rs`、`pipes/sync.rs`）+ connect 1 = **19 个**。另有 5 个强关联文件（`sync_provider.rs`、`cli/sync.rs`、`cloud_search.rs`、`external_memory_sync.rs` 的边界、前端 `sync-fetch.ts`）单列。

## 3. 路由与注册表（`crates/screenpipe-engine/src/server.rs` 精确行号）

### 3.1 导入、AppState 与构建器

| 内容 | 行号 |
|---|---|
| `use screenpipe_core::sync::SyncServiceHandle;` | 13 |
| `sync_api::{self, SyncState}` 导入 | 85 |
| `AppState.cloud_search: Arc<crate::cloud_search::CloudSearchClient>` | 193 |
| `AppState.sync_handle: Option<Arc<SyncServiceHandle>>` | 195 |
| `AppState.sync_state: SyncState` | 197 |
| `AppState.archive_state: crate::archive::ArchiveState` | 218 |
| `AppState` 构造中的 `cloud_search` | 895 |
| `AppState` 构造中的 `sync_handle` | 897 |
| `AppState` 构造中的 `sync_state: sync_api::new_sync_state()` | 899 |
| `AppState` 构造中的 `archive_state: crate::archive::ArchiveState::new()` | 913 |
| `ServerBuilder.sync_handle` 字段 | 274 |
| `ServerBuilder` 默认 `sync_handle: None` | 408 |
| `with_sync_handle` / `with_sync_handle_arc` | 473-480 |

本清单只核实了 `server.rs` 中的注册；`AppState` 里还有 `external_memory_sync`（312）与本地 `/retention/*`（1151-1156），均不属于账号云同步。

### 3.2 `/sync/*` 路由（12 条，`server.rs:1128-1139`）

| 行号 | 方法 | 路径 | handler |
|---:|---|---|---|
| 1128 | POST | `/sync/init` | `sync_api::sync_init` |
| 1129 | GET | `/sync/status` | `sync_api::sync_status` |
| 1130 | POST | `/sync/trigger` | `sync_api::sync_trigger` |
| 1131 | POST | `/sync/lock` | `sync_api::sync_lock` |
| 1132 | POST | `/sync/reset-account` | `sync_api::sync_reset_account` |
| 1133 | POST | `/sync/download` | `sync_api::sync_download` |
| 1134 | POST | `/sync/pipes/push` | `sync_api::sync_pipes_push` |
| 1135 | POST | `/sync/pipes/pull` | `sync_api::sync_pipes_pull` |
| 1136 | POST | `/sync/connections/push` | `sync_api::sync_connections_push` |
| 1137 | POST | `/sync/connections/pull` | `sync_api::sync_connections_pull` |
| 1138 | POST | `/sync/memories/push` | `sync_api::sync_memories_push` |
| 1139 | POST | `/sync/memories/pull` | `sync_api::sync_memories_pull` |

### 3.3 `/archive/*` 路由（6 条，`server.rs:1141-1148`）

| 行号 | 方法 | 路径 | handler |
|---:|---|---|---|
| 1141 | POST | `/archive/init` | `crate::archive::archive_init` |
| 1142 | POST | `/archive/configure` | `crate::archive::archive_configure` |
| 1143 | GET | `/archive/status` | `crate::archive::archive_status` |
| 1144 | POST | `/archive/run` | `crate::archive::archive_run` |
| 1145 | POST | `/archive/download` | `crate::archive::archive_download` |
| 1147-1148 | GET | `/archive/download/status` | `crate::archive::archive_download_status` |

### 3.4 `/data-sync/*` 路由（2 条，`server.rs:1353-1360`）

| 行号 | 方法 | 路径 | handler |
|---:|---|---|---|
| 1353-1355 | GET | `/data-sync/devices` | `crate::routes::data_sync_proxy::devices` |
| 1358-1359 | GET | `/data-sync/search` | `crate::routes::data_sync_proxy::search` |

合计 **20 条** 同步/归档/代理路由（12 + 6 + 2）。

### 3.5 模块声明

| 位置 | 声明 |
|---|---|
| `crates/screenpipe-engine/src/lib.rs:41` | `pub mod archive;` |
| `crates/screenpipe-engine/src/lib.rs:49` | `pub mod cloud_search;` |
| `crates/screenpipe-engine/src/lib.rs:100` | `mod sync_api;`（私有） |
| `crates/screenpipe-engine/src/lib.rs:101` | `pub mod sync_provider;` |
| `crates/screenpipe-engine/src/routes/mod.rs:17` | `pub mod data_sync_proxy;` |

## 4. 前端面

所有行号已用 `rg -n` 核对。

| 文件 | 行数 | 同步相关内容 |
|---|---:|---|
| `apps/screenpipe-app-tauri/components/settings/account-data-sync-card.tsx` | 184 | 整张卡即 Data Sync 开关/设备名/设备列表：组件 `31`、`data-testid="account-data-sync-setting"` `34`、标题 `40-41`、开关 `59-62`；props 含 `devices[].{device_id,device_name,last_synced_at}` `20-25`。 |
| `apps/screenpipe-app-tauri/components/settings/account-section.tsx` | 1131 | 搜索索引中的同步条目 `16-22`；导入 `AccountDataSyncCard` `24`、`canUseDataSync` `40`、`syncFetchOrThrow` `51`、`AccountPlanOptions` `75`、`SyncKeyRecovery` `80-82`；端点 `/api/cloud-sync/subscription` `95`、`/api/user/data-sync` `99`；`SyncedDevice` 类型 `103`；同步 state `152-162`；`setDataSyncEnabled` `179-251`；设备名同步 `257-275`；拉设备 `278-302`；pipes 同步按钮 `/sync/pipes/pull|push` `790-791`；memories 同步按钮 `851-852`；connections 同步按钮 `915-916`；`SyncKeyRecovery` 渲染 `933-935`；`AccountDataSyncCard` 渲染 `1109`。 |
| `apps/screenpipe-app-tauri/components/settings/account-plan-options.tsx` | 301 | 主要是套餐/升级 UI，仅 `95` 的文案含 "cloud sync"、`168-170` 有 team 套餐映射；不是同步存储实现。 |
| `apps/screenpipe-app-tauri/components/settings/sync-key-recovery.tsx` | 150 | 导入 `syncFetchOrThrow` `9`；旧 key 不匹配识别 `28-33`；`resetRemoteSync` 调 `/sync/reset-account` `52-68`（调用行 `55`）；卡片 `81`。 |
| `apps/screenpipe-app-tauri/components/settings/team-section.tsx` | 80 | 纯 Web 团队入口：注释 `7`、`TEAM_MARKETING_URL` `30`、组件 `33`、`hasTeamAccount` `37-40`；不直接调用同步 API。 |
| `apps/screenpipe-app-tauri/components/cloud-ai-client-setup.tsx` | 214 | `CLOUD_MCP_URL = /api/user/data-sync/mcp` `9`；Codex/Claude Code 云 MCP 安装提示 `11-12`；组件 `26`。 |
| `apps/screenpipe-app-tauri/components/cloud-ai-connection-card.tsx`（关联文件） | 10990 bytes | 导入 `CloudAiClientSetup` `17-26`；组件 `44`；云同步启用错误 `124-128`；`data-testid="cloud-ai-connections"` `146`；云同步状态 `162-171`；文案 `213`；启用流程 `255-282`；内嵌 setup `287`。 |
| `apps/screenpipe-app-tauri/app/overlay/page.tsx` | 552 | 启动自动初始化：注释 `209`；`autoInitSync` `213-266`；检查 `/sync/status` `216`；从 store 读 `sync_password` `230`；旧 localStorage 迁移 `237-246`；`commands.initSync(...)` `256`；5 秒定时 `265`。 |
| `apps/screenpipe-app-tauri/lib/ai-tools-mcp.ts` | 1277 | 云 MCP 接线：注释 `418`、URL `448`、写入 `[mcp_servers.screenpipe-cloud]` `471`、Claude Code 条目 `484-501`。 |
| `apps/screenpipe-app-tauri/lib/sync-fetch.ts`（关联文件） | 39 | `syncFetchOrThrow` 包装本地同步端点并抛出后端错误；仅供上述同步 UI 使用。 |

测试文件（删除同步面时需同步处理，未逐个阅读）：

- `apps/screenpipe-app-tauri/components/settings/__tests__/sync-key-recovery.test.tsx`
- `apps/screenpipe-app-tauri/components/settings/team-section.test.tsx`

## 5. MCP 工具注册名与 handler 位置

- 实际注册名（带连字符）：**`synced-devices`**、**`search-synced-content`**。不是 snake_case。
  - `packages/screenpipe-mcp/src/index.ts:399` `name: "synced-devices"`
  - `packages/screenpipe-mcp/src/index.ts:408` `name: "search-synced-content"`
- handler：
  - `synced-devices`：`index.ts:1553`；调用本地 `GET /data-sync/devices`（1554），读 `data.devices`（1556）。
  - `search-synced-content`：`index.ts:1580`；拼 `q/device_name/device_id/app_name/since/until/since_hours_ago/limit`（1582-1587），调用本地 `GET /data-sync/search`（1588）。
- 工具说明/示例中的引用：`index.ts:1164-1165`、`1183-1184`。
- 其他含注册名的文件（T056 需同步更新文档/生成物）：
  - `packages/screenpipe-mcp/plugins/screenpipe-cloud/README.md`
  - `packages/screenpipe-mcp/plugins/screenpipe-cloud/SUBMISSION.md`
  - `packages/screenpipe-mcp/src/generated/bundled-skills.ts`（其中 `:9` 的技能描述含 "synced-device data"）

## 6. 保留项：本地 memories/pipes/connections 的存储与查询

### 6.1 保留清单

| 能力 | 文件 | 行数/位置 | 说明 |
|---|---|---:|---|
| 本地 memories 存储/查询 | `crates/screenpipe-db/src/db/memories.rs` | 642 | 本地 CRUD：`insert_memory`(12)、`get_memory_by_id`(39)、`update_memory`(50)、`delete_memory`(92)、`list_memories`(240)、`count_memories`(407)、`list_memory_tags`(525)、`autocomplete_tags`(541)。 |
| 本地 memories 路由 | `crates/screenpipe-engine/src/routes/memories.rs` | 522 | handler 被 `server.rs:1027-1033` 注册：`POST/GET /memories`、`GET /memories/tags`、`GET/PUT/DELETE /memories/:id`。 |
| 本地 pipes 存储 | `crates/screenpipe-core/src/pipes/mod.rs` | 模块本体 | pipe.md 读写、overrides、tombstones 等；`pipes::sync` 是它的下游，本地模块不反向依赖 `pipes::sync`。 |
| 本地 pipes API | `crates/screenpipe-engine/src/pipes_api.rs` | 1375 | `list_pipes`(118)、`get_pipe`(219)、`enable_pipe`(235)、`run_pipe_now`(300)、`get_pipe_logs`(424) 等；路由在 `server.rs:1382-1431`。 |
| 本地 connections 存储 | `crates/screenpipe-connect/src/connections/mod.rs` | 1676 | 本地连接管理（含 OAuth token 落盘与 tombstone 调用）。 |
| 本地 connections API | `crates/screenpipe-engine/src/connections_api.rs` | 5904 | `router`(3642)，被 `server.rs:1542` 挂载。 |
| 本地连接 OAuth | `crates/screenpipe-connect/src/oauth.rs` | 1205 | 使用 `connections::sync` 的 tombstone/highwater 辅助函数（见 6.2）。 |
| 本地 external memory mirror | `crates/screenpipe-core/src/memories/external_sync.rs` | — | 与云同步无关；engine 侧 `external_memory_sync.rs`(894) 和 `server.rs:1030` 的 `/memories/sync-external` 属于本地镜像能力，**保留**。 |
| 本地 retention | `apps/screenpipe-app-tauri/src-tauri/src/sync.rs:438-466, 468+`；engine `/retention/*` `server.rs:1151-1156` | — | 设备本地保留策略，不属于云同步；T052 需从 `sync.rs` 中拆出保留或迁移。 |

### 6.2 本地模块是否导入 sync 子模块（`rg` 结果）

| sync 子模块 | 谁在导入 | 边界结论 |
|---|---|---|
| `screenpipe_core::memories::sync` | 仅 `crates/screenpipe-engine/src/sync_api.rs:1602,1603,1670,1671,1673,1714,1715,1756,1786,1825,1885,1914,1915`；`crates/screenpipe-db/src/db/memories.rs:107` 只是注释引用。 | 无本地业务依赖，可随 `sync_api.rs` 删除。 |
| `screenpipe_core::pipes::sync` | 仅 `crates/screenpipe-engine/src/sync_api.rs:1209,1268,1348,1349,1394,1467`；`crates/screenpipe-core/src/memories/sync.rs:7,36` 只是注释引用。 | 无本地业务依赖，可删除。 |
| `screenpipe_core::connections::sync` | **有本地消费者**：`crates/screenpipe-connect/src/oauth.rs:673,685,693,719,729,763`（`OAUTH_REFRESH_GEN_FIELD`、`read_oauth_gen_highwater`、`bump_oauth_gen_highwater`、`clear_connection_tombstone`、`record_connection_tombstone`）；`crates/screenpipe-connect/src/connections/mod.rs:83,697,799,863,888`（`clear/record_connection_tombstone`）；`crates/screenpipe-engine/src/sync_api.rs:930,978,1038,1039,1083,1108,1109,1118,1119,1123,1133,1138,1144,1146,1161`。 | **不能整文件直接删除**。tombstone/oauth-gen 是本地 OAuth/连接管理的一部分；T054 必须先把这两个能力从同步协议中分离并保留，否则阻塞。 |
| `screenpipe_core::sync`（顶层） | `crates/screenpipe-engine/src/server.rs:13`（`SyncServiceHandle`）；`routes/memories.rs:448`（`get_or_create_machine_id`）；`cli/mod.rs:2659`（`get_or_create_machine_id`）；`telemetry_context.rs:92`（`get_or_create_machine_id`）；`cloud_search.rs:18,32`（`SyncManager`）；`crates/screenpipe-connect/src/oauth.rs` 无顶层导入；桌面 `sync.rs:9`；桌面 `enterprise/sync.rs:882,2300,8475` 与 `enterprise/upload.rs:29`（`crypto::compute_checksum`）。 | `get_or_create_machine_id` 被**本地 memories 路由**和 CLI 使用，T053/T054 需保留/迁移该 helper 或标记阻塞；`compute_checksum` 的消费者属于企业面（T047-T050 先处理）；`SyncManager` 的消费者 `cloud_search` 影响本地 `/search`。 |

补充：
- `crates/screenpipe-db/src/db/memories.rs:113-238` 存在同步专用方法：`list_memories_for_sync`(113)、`set_memory_sync_identity`(126)、`upsert_synced_memory`(152)、`delete_memory_by_sync_uuid`(216)、`get_memory_sync_uuid`(229)。它们与本地 CRUD 同文件，T054/T052 删除同步面时需只删这些方法，不动本地 CRUD。
- `connections/sync.rs` 的公开能力中，本地 OAuth 实际使用的是 tombstone 与 oauth-gen highwater（见上表），不是 manifest merge/push/pull。

## 7. `user` 子字段与 `device_id` 消费者表

### 7.1 定义

- `SettingsStore.user`：`apps/screenpipe-app-tauri/src-tauri/src/store.rs:1553-1554`（`#[serde(rename = "user", ...)]`）。
- `SettingsStore.device_id`：`store.rs:1595-1597`（`#[serde(rename = "deviceId", default = "generate_device_id")]`）。
- `generate_device_id`：`store.rs:1697`。
- `User` 结构：`store.rs:1900-1921`，字段为 `id/name/email/image/token/clerk_id/api_key/credits/stripe_connected/stripe_account_status/github_username/bio/website/contact/cloud_subscribed/credits_balance/app_entitled/subscription_plan/entitlement/enterprise_account`。
- `SettingsStore::migrate_device_id`：`store.rs:2901`。
- 新安装写 `device_id`：`store.rs:3060`（`crate::enterprise::host_identity::new_install_device_id()`）。

### 7.2 消费者（file:line，均已 `rg` 核实）

| 字段 | 消费者 | 备注 |
|---|---|---|
| `user.token` | `updates.rs:62-63`（updater 请求 Authorization）、`updates.rs:189-190`（rollback endpoint Authorization）；`workflows_runtime.rs:707-708`（Pi/cloud provider token）；`auth_token.rs:258-262`（从原始 `store.bin` JSON 取 `/settings/user/token`）、`auth_token.rs:305-309`（`plaintext_token` 兜底）；`auth_token.rs:330-340`（清除 `token`/`apiKey` 的 scrub）；前端 `app/overlay/page.tsx:210,230-256`（以 `settings.user?.token` 作为 auto-init 条件）。 | **不在同步删除范围**：auth/更新/Workflow 仍在用，保留。`oauth.rs` 无 `settings.user` 访问（`rg` 为空）。 |
| `user.api_key` | `auth_token.rs:330-340`（清理 raw JSON 的 `apiKey`）、`auth_token.rs:538/542`（测试）。 | 没有在 `auth_token.rs` 之外发现请求者清单内的消费者；`api_key` 本身不因同步删除而删除（属 auth 残留）。 |
| `user.id` | `data_sync.rs:204`（`device_consent_matches`）、`data_sync.rs:230`（`account_id`）；`remote_support_logs.rs:336`；`store.rs:2770`（内部身份判定）。 | `data_sync` 的两处随 T052 删除；`remote_support_logs`/store 内部保留。 |
| `user.subscription_plan` | `data_sync.rs:172-173`；`sync.rs:538,566`（测试）。 | 前端 `account-section.tsx:167` 另有 UI 使用（非 Rust 消费者）。 |
| `user.enterprise_account` | `data_sync.rs:179-180,193`；`store.rs:2804,2813`；前端 `team-section.tsx:39`。 | data_sync 处随 T052 删除；store 的企业判定随后续企业面处理。 |
| `user.entitlement` | `data_sync.rs:184-185`；`sync.rs:539`（测试）；`store.rs:2675,2715,2736-2737`（entitlement/app_entitled 判定）。 | data_sync 处随 T052 删除；store 判定保留。 |
| `user.clerk_id` | `remote_support_logs.rs:348`；`store.rs:2770`。 | 保留（非同步）。 |
| `user.cloud_subscribed` | `store.rs:2665` 及测试；前端 `team-section.tsx:40`。 | 保留（套餐/团队 UI）。 |
| `user.name` / `user.email` | `store.rs:2572-2573`（内部 fallback 链）。 | 保留。 |
| `SettingsStore.device_id` | `data_sync.rs:232`（`SyncConfig.device_id`）；`remote_support_logs.rs:352-353,370`（并以 `X-Device-Id` 头发送，172）；`enterprise_sync.rs:726`（`SettingsStore::migrate_device_id`）；`store.rs:2901,3060`。 | `auth_token.rs`、`workflows_runtime.rs`、`updates.rs`、`oauth.rs` 中**没有** `SettingsStore.device_id` 访问（`rg` 未命中）。 |
| `sync.rs` 中的 `device_id` | `sync.rs:303,308,326,331` 使用远程 `SyncDeviceInfo.device_id`（当前设备比较/删除设备），不是 `SettingsStore.device_id`；`sync.rs:9` 使用 `get_or_create_machine_id()` 作为 `machine_id`。 | T052 需区分：删除同步命令后这些引用自然消失；`SettingsStore.device_id` 仍应保留给 `data_sync`/support/enterprise 的消费者重新评估。 |

结论边界（供 T052 使用，不作验收）：`user.token`、`user.api_key` 以及大部分 `user` 字段仍有 auth/更新/Workflow/套餐消费者；`device_id` 的同步专属消费者只有 `data_sync.rs:232`，其余为 support/enterprise。`oauth.rs` 既不读 `settings.user` 也不读 `device_id`。

## 8. 未确认 / blocked

1. **HEAD 不一致（blocked）**：任务书写 HEAD `8faa3cb59`，实测 `879f62cd8aed9d35f0884074103a5d231132a996`；`8faa3cb59` 为父提交。本清单基于实测 HEAD，T057 的验证基线需确认。
2. **T054 阻塞：`connections/sync.rs` 有本地消费者**：`screenpipe-connect/src/oauth.rs:673,685,693,719,729,763` 与 `screenpipe-connect/src/connections/mod.rs:83,697,799,863,888` 使用 tombstone/oauth-gen highwater。删除前必须分离并保留这些本地辅助能力，否则 T054 无法整文件删除（详见 6.2）。
3. **`get_or_create_machine_id` 的本地消费者（blocked）**：`crates/screenpipe-engine/src/routes/memories.rs:448` 在本地 memories 路由中使用；`cli/mod.rs:2659`、`telemetry_context.rs:92` 也在用。T053/T054 删除 `device.rs` 前需保留/迁移该 helper；`crates/screenpipe-engine/src/sync_api.rs` 之外仍有消费者，未确认归属。
4. **`cloud_search.rs` 归属未定（blocked）**：`CloudSearchClient` 持有 `SyncManager` 并被本地 `/search` 使用（`routes/search.rs:1730-1736`）。任务 T053 只点名 `/sync/*`、`/archive/*`、`/data-sync/*` 与 `sync_state`/archive state/"相关 client"；`cloud_search` 是否属于要删的"相关 client"未确认，需 T053/T057 决策。
5. **前端删除范围歧义（blocked）**：`account-plan-options.tsx` 与 `team-section.tsx` 主要是套餐/团队入口，并非同步存储；任务虽点名这两个文件，但"删除同步设置页"是否包含它们未确认。`cloud-ai-client-setup.tsx`/`cloud-ai-connection-card.tsx` 同时承担"云 MCP 客户端接入"与"开启云同步"，拆除后是否保留本地 MCP 入口需 T052 决策。
6. **MCP 文档/生成物范围未穷尽（blocked）**：除 `index.ts` 外，`packages/screenpipe-mcp/plugins/screenpipe-cloud/{README.md,SUBMISSION.md}` 与 `src/generated/bundled-skills.ts` 含注册名或 synced-device 文案；T056 是否重建 `generated/` 与插件文档未在任务中写明，未逐行核实全部命中。
7. **测试与夹具未逐项枚举**：`cargo test -p screenpipe-engine/core/connect`、`bun run test:tauri data_sync|sync`、前端与 MCP 测试的实际用例清单未统计（只读任务按 T057 执行验证）。
8. **未运行任何构建/测试/应用**：无法确认删除后的编译闭环、Specta 绑定一致性（`lib/utils/tauri.ts`）与旧客户端行为；按 T057/T059 验证。
9. **`sync_api.rs`/`archive.rs` 内部 helper 未逐行枚举**：只核实了公开 handler、路由与状态；两文件分别 2125/1933 行，T053 删除时仍需按符号清单复核。
10. **`SettingsStore` 的 `cloud_sync`/`cloud_archive` 持久化键**：`store.rs:3316-3374` 定义 `CloudSyncSettingsStore`/`CloudArchiveSettingsStore`；已核实的消费者只有 `sync.rs:8,36,46,61,395`（测试另计）。是否还有其他读取点未发现，需 T052 `rg` 复核。
