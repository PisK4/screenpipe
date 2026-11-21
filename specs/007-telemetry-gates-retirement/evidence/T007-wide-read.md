# T007 — 宽读现状确认（只读）

**产出任务**: T007（只读，硬前置）
**实施 HEAD**: `879f62cd8aed9d35f0884074103a5d231132a996`
**结论**: **宽读成立，无 `deny_unknown_fields` 拒绝语义。T021/T036/T042 的字段删除前置条件已满足，无需独立前置修复变更。**

## 1. `deny_unknown_fields` 核查

```text
$ grep -rn 'deny_unknown_fields' apps/screenpipe-app-tauri/src-tauri/src/ crates/
crates/screenpipe-engine/src/mcp_servers_api.rs:102
crates/screenpipe-engine/src/agent_chats.rs:23
crates/screenpipe-engine/src/mcp_call.rs:10
crates/screenpipe-engine/src/qualified_value.rs:76
crates/screenpipe-engine/src/routes/workflow_edits.rs:19,40,61,82,91,100
crates/screenpipe-db/src/storage/maintenance.rs:16
crates/screenpipe-db/src/storage/mod.rs:59,75,152
```

共 14 处，全部位于：
- engine 的 HTTP 请求体类型（`mcp_servers_api`、`agent_chats`、`mcp_call`、`workflow_edits`）——这些是**入站 API 请求体**，拒绝未知字段是预期的输入校验，不涉及 store/配置文件加载；
- `qualified_value.rs`（本批删除面）；
- `screenpipe-db` 的 storage 配置（`storage/maintenance.rs`、`storage/mod.rs`）——DB 存储配置，不是 SettingsStore。

**SettingsStore / RecordingSettings / last-good 快照加载路径中没有任何 `deny_unknown_fields`。**

## 2. `SettingsStore` 与 `RecordingSettings` 的结构

```rust
// apps/screenpipe-app-tauri/src-tauri/src/store.rs:1501-1508
#[derive(Serialize, Deserialize, Type, Clone)]
#[serde(default)]
pub struct SettingsStore {
    #[serde(flatten)]
    pub recording: screenpipe_config::RecordingSettings,
    ...

// apps/screenpipe-app-tauri/src-tauri/src/store.rs:~1672
    /// Catch-all for fields added by the frontend (e.g. chatHistory)
    /// that the Rust struct doesn't know about. Without this, `save()` would
    /// serialize only known fields and silently wipe frontend-only data.
    #[serde(flatten)]
    pub extra: std::collections::HashMap<String, serde_json::Value>,
```

```rust
// crates/screenpipe-config/src/recording.rs:298-301
#[derive(Clone, Debug, Serialize, Deserialize, PartialEq)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(default)]
pub struct RecordingSettings {
```

两个结构都是 `#[serde(default)]`：
- 未知字段进入 `extra`（`#[serde(flatten)] HashMap<String, Value>`）而不是报错；
- 已知字段缺失时有默认值。

**因此删除任何具名字段后，旧 store 里的对应键会自动落入 `extra`，不会导致反序列化失败。**

## 3. 已删键的实际存储位置（与 data-model F7 结论一致）

| 键 | 实际位置 | 证据 |
|---|---|---|
| `analyticsEnabled` / `analyticsId` | `RecordingSettings` 具名字段（`crates/screenpipe-config/src/recording.rs:890-893`），随 `SettingsStore.recording` flatten 序列化到 store 顶层 | 字段删除后自动进入 `extra` |
| `remoteControlPolicy` / `remoteControlPreferences` | **类型中不存在**，一直存于 `extra`，由 `store.rs:2188/2199` 播种默认、`store.rs:2580` 读取 `forceDisabled`、`store.rs:6001` 在测试中 `extra.remove` | 删除读写代码后旧值滞留 `extra`，无消费者 |
| `activitiesQuotaPause` | **类型中不存在**，存于 `extra`（`activity_history.rs:31` 的 `QUOTA_PAUSE_KEY` 常量读写） | 删除读写后无消费者 |
| `deviceId` | `SettingsStore` 顶层具名字段（`store.rs:1596-1597`） | 不是 `user` 子字段；U9 按消费者复核 |
| `user` 容器 | `SettingsStore.user` 具名子结构 | 逐字段处置，不整体删除 |

## 4. `save()` 的整体序列化行为

`store.rs:2875` 的 `store.set("settings", json!(self))` 序列化整个 `SettingsStore`，包括 `extra`。因此：
- 已删键若残留在 `extra`，保存后会**原样回写**；
- 验收只要求"加载成功、无消费者、无请求"，**不要求键消失**；
- 不得删除整个 `extra`（它承载前端写入的合法字段）；不得写键过滤/清理代码。

## 5. 五条加载路径

| 路径 | 实现位置 | 宽读行为 |
|---|---|---|
| `normal` | `SettingsStore::get`（`store.rs:2504-2528`）→ `serde_json::from_value(sanitized)` | 宽读；失败才报错 |
| `missing` | `store.is_empty()` → `Ok(None)`（`store.rs:2507-2508`） | 视为全新安装；`init_store` 在无快照时静默 |
| `corrupt` | `init_store` 的 L2/L5 机制（`store.rs:587-640`、`store.rs:1073-1140`）：degraded 或空加载时拒绝 wipe-primed handle 并 `reload()` 修复 | 不因未知字段判为 corrupt；损坏判定依据是"解析失败/无 `settings` 键/无 `aiPresets`" |
| `last-good` | `read_healthy_snapshot` / `restore_snapshot_over`（`store.rs:522-585`、`auto_restore_if_wiped`） | 恢复前不检查字段集合，只检查 `aiPresets` 是否存在 |
| `prev` | 同上，`LAST_GOOD_PREV_SUFFIX`（`store.rs:335`）回退一代 | 同上 |

补充：`sanitize_legacy_fields`（`store.rs:2359`）只做已知键改名与一次性默认值注入（`enableUiEvents`↔`enableAccessibility`、`showRestartNotifications`），**不删除未知键**。

## 6. 结论与对后续任务的含义

1. **宽读成立**；T021、T036、T042 可以按原计划删除字段，不需要先做「宽读修复」前置变更。
2. 旧键会落到 `extra` 并可能被回写——这是预期行为，不作为缺陷。
3. 删除 `remoteControlPolicy` 的读取代码（`store.rs:2580` 的 `forceDisabled` 应用块）后，`extra` 里的旧值不再起作用；删除 `activitiesQuotaPause` 读写（`activity_history.rs`）同理。
4. `analyticsEnabled`/`analyticsId` 从 `RecordingSettings` 删除后，旧值自动进入 `extra`，engine 侧 `analytics_enabled` 的读取（T021）与桌面侧（T042）可以安全移除。

## 7. 限制

- 本任务**未运行任何测试**；宽读结论来自静态结构与属性核查（`#[serde(default)]`、无 `deny_unknown_fields`、`extra` flatten）。
- 运行时 fixture 验证（五条路径实际加载）归 T061。
- 未核实 `last-good` 快照的加密路径（SPSTORE1）在字段删除后的行为；T061 的临时数据目录 fixture 应覆盖明文与加密两种。