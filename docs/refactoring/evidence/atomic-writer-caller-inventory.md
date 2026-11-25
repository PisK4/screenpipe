# C125 atomic UTF-8 writer caller与合同清单

## 基线与范围

- 当前实施基线：`e7203685b6f933116be7a5f9f825b653c775f163`。
- 调查范围：`crates/screenpipe-core/src/memories/external_sync.rs` 的通用文件写入出口、全部已定位 caller，以及相似但不能机械合并的原子替换实现。
- 本记录是只读职责调查，不修改产品、不运行真实数据/采集/模型，不把静态结论写成 acceptance passed。职责调查期间 acceptance 为 `not-run`；043 实施后状态改为 `blocked`，具体本地结果见 `feature/atomic-text-writer:specs/043-atomic-text-writer/acceptance.md`。

## C125候选的真实通用出口

`external_sync.rs:489–563` 的 `write_atomic`、`write_atomic_full` 和私有 `write_file_if_changed` 处在 memory domain 文件中，但 `write_atomic_full` 已被非 memory 领域直接调用。可抽取的通用核心是：

- `write_file_if_changed(target_path, next)`：目标为 symlink 时先 `canonicalize` 跟随真实目标；创建父目录；读取既有 UTF-8 内容并在字节相同/字符串相同的时候 no-op；在目标同目录创建临时文件；写入并调用当前直接的 `File::sync_all()`；继承既有 permissions；用 `NamedTempFile::persist` 替换目标；错误向 caller 传播。
- `read_text_if_present`：不存在按空字符串处理，其他读取错误传播；因此已有非 UTF-8目标不会被当成空文件覆盖。
- `write_atomic` 还包含 `splice_block` 的 marker 语义，必须留在 memory domain；它不是通用 writer 的职责。
- `write_atomic_full` 对外的当前接口是 `fn write_atomic_full(&Path, &str) -> io::Result<bool>`；`bool` 表示是否真的改变文件，多个 caller 依赖该结果或将其映射为 `()`。它还承担自动创建父目录的现行合同。

## 已定位的非memory caller

以下 caller 直接使用 `screenpipe_core::memories::external_sync::write_atomic_full`，证明该能力已经跨出 memory domain：

- `apps/screenpipe-app-tauri/src-tauri/src/calendar/reminders.rs:223`：写会议提醒 ledger。
- `apps/screenpipe-app-tauri/src-tauri/src/disk_pressure_notifications.rs:114–117`：持久化磁盘压力通知状态。
- `apps/screenpipe-app-tauri/src-tauri/src/first_run_summary.rs:234`：写首次运行摘要。
- `apps/screenpipe-app-tauri/src-tauri/src/notifications/store.rs:163–167`：写通知历史；`notifications/store.rs:335–341` 的测试明确依赖 writer 自动创建缺失目录并在阻塞父路径时失败。
- `apps/screenpipe-app-tauri/src-tauri/src/notifications/workflow.rs:163`：写通知工作流状态。
- `apps/screenpipe-app-tauri/src-tauri/src/workflows_runtime.rs:945–947`：写工作流运行时的 skill/状态文件。
- `crates/screenpipe-engine/src/agent_skills.rs:241–244,460–465`：写 skill 内容与 provenance manifest。

另有 memory 领域的间接与直接消费，不属于上述非 memory 直接 caller：

- `crates/screenpipe-connect/src/connections/mod.rs:770` 生产代码调用 `remove_agent_injection` 清理 agent 外部同步文件，间接使用 writer；`:1295–1297` 仅测试直接调用 full/marker writer，不能写成生产直接调用。
- memory scheduler 自身在 `crates/screenpipe-engine/src/external_memory_sync.rs:395,415,422` 使用 full/marker 两条语义；`:329` 在同步后发现连接已消失时调用 `remove_agent_injection`，间接消费 writer，由 `sync_removes_copy_if_connection_disappears_during_write`（`:890–931`）覆盖。这些调用仍需保留 memory renderer、destination、disconnect cleanup 和结果分类；不计入七个非 memory 文件的九处直接调用。

这些 caller 的错误处理、并发锁、内容格式和生命周期仍分别属于各自 domain；跨域复用只证明 writer seam 存在，不授权把 domain 行为合并。

## 相似实现与不能合并的合同

### `screenpipe-engine::atomic_file`

`crates/screenpipe-engine/src/atomic_file.rs:21–112` 的 `lock`/`replace` 服务 workflow catalog、workflow pipeline、live views、structured outputs、CLI agent 等 engine caller（例如 `routes/workflow_catalog.rs:252–254`、`routes/workflow_pipeline.rs:383–388`、`live_views.rs:876,891`、`structured_outputs.rs:345,360`、`cli/agent.rs:1353,1371,1425`）。它与 C125 writer 都使用同目录临时文件和最终替换，但合同不同：

- 不做 `write_atomic_full` 的内容比较 no-op。
- 直接 `persist` 到传入路径，不像 external_sync writer 那样先 canonicalize symlink；symlink 目标处理不能假定相同。
- 不继承现有目标 permissions。
- 使用 `screenpipe_fs::sync_all`，在 macOS 对 `ENOTSUP` 有受控 `fsync` fallback；Unix 还尝试同步父目录。
- Windows `persist_replace` 对 `PermissionDenied` 在两秒窗口内重试。该重试和跨平台 durability 行为不能因“都是原子写”而悄然引入 C125。

### `starter_skills`

`crates/screenpipe-core/src/starter_skills.rs:180–212,242–252` 使用 `create_new` 分阶段写入，先写 staged/目标文件并同步，随后更新 marker 或 index；marker 最后写入，故障时刻意撤销管理权。它不是可替换的 full-file writer。

### App agent avatar writer

`apps/screenpipe-app-tauri/src-tauri/src/agent_avatars.rs:181,203–225` 有自己的 PNG 临时文件和最终替换流程，面向二进制头像，并非 UTF-8 文本 writer；不纳入 C125。

### `screenpipe-fs`

`crates/screenpipe-fs/src/lib.rs:24–47` 提供 `sync_all(&File)` 及 macOS filesystem-specific fallback；`:9–22` 另导出 macOS `is_network_volume`，用于 SQLite 锁选择。它不是现有 atomic UTF-8 writer，网络卷判断也不属于本片 writer 合同。043 已选定 core 的 `atomic_text` 为唯一 owner，不扩展 screenpipe-fs，不改其现有职责或 fallback 语义。

## Depth / Locality / deletion test

当前结构的主要问题不是 memory renderer 本身过长，而是通用 writer 通过 `memories::external_sync` 路径被多个非 memory caller 依赖，导致文件完整性知识的归属不准确。删除 writer 后，通知、日历、skills、workflow 和 memory scheduler 会各自复制 symlink、permissions、UTF-8、no-op、temp cleanup 和错误传播规则，复杂度会回流多个 caller；因此存在一个真实的深模块 seam。

结论：**C125 保持 `decision=refactor`，但只抽通用 writer；保留 `write_atomic` marker splice 与 memory renderer 在 memory domain，保留旧 `external_sync::write_atomic_full` 导入路径作为兼容入口。** 043 已将唯一 owner 归入 `screenpipe_core::atomic_text`，旧路径直接 `pub use`；未复用 `screenpipe_fs::sync_all`，避免引入 macOS ENOTSUP fallback 行为变化。源码已实施不等于必需原生验收完成，整片仍 blocked、未集成。

## 未执行与风险

- 本次职责补证未重跑测试；043 已有的 core/engine/connect 通过、官方 native blocked 及未运行范围以该切片 acceptance 为准，不将本静态记录当作额外运行证据。Windows/Linux runtime、真实文件系统故障或磁盘掉电未验证。
- 抽取必须保持：symlink跟随、既有 permissions、UTF-8读取错误不覆盖、内容不变 no-op、自动创建父目录、同目录临时文件及历史前缀 `.screenpipe-memory-`、`io::Result<bool>` 与旧导入路径。
- 不得顺手启用 `screenpipe_fs::sync_all` 的 macOS fallback、Unix父目录 sync 或 Windows 2秒重试；这些是行为选择，不是机械搬移。
- 不得合并 marker malformed 处理、disconnect 重试/cleanup、starter skill marker 顺序、engine lock 或二进制 avatar 写入。
