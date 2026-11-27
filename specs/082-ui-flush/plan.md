# Implementation Plan: UI 事件批量写入职责归位

**Feature**: `specs/082-ui-flush/spec.md`
**Branch**: `feature/refactor-082-ui-flush`
**Baseline**: `8b3156a5d098367d897e9fa8bceb6a5e24437694`
**Candidate**: C187 `crates/screenpipe-engine/src/ui_recorder.rs`（局部切片）

## Technical Context

- 语言/工具链：Rust stable 1.98，`--offline --locked`。
- 目标 crate：`screenpipe-engine`；测试命令 `cargo test --offline --locked -p screenpipe-engine --lib ui_recorder:: -- --test-threads=1`。
- 构建缓存：复用 `.claude/worktrees/feature+atomic-text-writer/target` 与本机 ORT 缓存；sccache 仅允许 `localhost:4229`。
- 隔离：Seatbelt 禁全部网络、固定 `/tmp/screenpipe-082-sandbox` 的 `HOME`/`TMPDIR`/data、真实 HOME 只读白名单、Keychains 拒绝；不启动 App/engine、不读真实录制/凭据。
- 产品文件：父 `crates/screenpipe-engine/src/ui_recorder.rs`（2201 行，blob `fa9359df2cee796f2bf31d37d2cecabb802f68e0`）；子新增 `crates/screenpipe-engine/src/ui_recorder/flush.rs`。
- 无 Cargo/依赖/feature/TS/原生改动。

## Constitution Check

- 最小完整改动：只移动原文与必要接线/import 收缩，不新增抽象、不新增测试、不改语义。
- 录制写入与本地数据：失败保留、成功清批、retryable 分类与 linker 丢弃语义逐字保留；不改 DB 写入或单 writer。
- 公共接口：热循环、状态/worker、tree walker、触发判定、滚动 burst 与测试留在父文件；子模块私有，零新增公共名。
- 证据与提交：两 Task 分步 commit；冻结后不改证据；失败物保留 superseded。
- 隐私/授权：不读取真实用户数据、不请求外部服务；日志文案逐字保留。

无违反项。

## Phase 0 — 调查结论

1. `flush_batch` 为 1016-1103 行、88 行（含末尾空行）：空批提前返回、DB 批量插入、成功清批/失败计数、linker `try_send`、retryable stall 与日志降噪。
2. 依赖：`Arc<DatabaseManager>`、`EventBatch`（081 已私有模块）、`LinkerSender`/`LinkerMessage`/`EventPersisted`、父 `record_ui_event_flush`、`tracing::{debug, error, warn}`。
3. 父仍有 2 处热循环调用、3 处测试调用；父 `tests` 模块 2 项测试还直接测 `record_ui_event_flush`。
4. 父生产不再使用 `EventPersisted`（仅剩注释）与 `LinkerMessage`（仅 flush 使用），故迁移后须删/收缩这两条 import；`LinkerSender`、`next_correlation_id` 仍被父使用。
5. 测试：`event_batch_tests` 15（含 2 项 flush 测试）、`capture_trigger_kind_tests` 20、`tests` 17，加 076 的 `scroll_burst_tests` 13 = 65，0 ignored。
6. 全仓 `flush_batch`/`record_ui_event_flush` 引用仅 `ui_recorder.rs` 与其子模块注释；无代码外部依赖。

## Phase 1 — 设计

### 文件结构

| 路径 | 变化 | 责任 |
|---|---|---|
| `crates/screenpipe-engine/src/ui_recorder.rs` | 删 1016-1104；新增 `mod flush;` 与一条 `use`；收缩两条 import；`record_ui_event_flush` 提可见性 | 热循环、状态/worker、tree walker、触发判定、滚动 burst、测试 |
| `crates/screenpipe-engine/src/ui_recorder/flush.rs` | 新增 | 批量写入、成功/失败分支、linker 通知与日志分类 |

### 接口

- 子模块私有；`flush_batch` 为 `pub(super)`；父 `record_ui_event_flush` 为 `pub(super)`（2 处可见性）。
- 父模块私有 `use flush::flush_batch;`；`event_batch_tests` 经 `use super::*` 取得 `flush_batch`，`tests` 继续取得 `record_ui_event_flush`。
- 子 imports：`std::sync::Arc`、`screenpipe_db::DatabaseManager`、`tracing::{debug, error, warn}`、`super::event_batch::EventBatch`、`super::record_ui_event_flush`、`crate::frame_linker::EventPersisted`、`crate::frame_linker_actor::{LinkerMessage, LinkerSender}`。

### 测试合同

- 迁移前后均为 `ui_recorder::` 65 项声明（父 52 + scroll 13），0 ignored、0 failed；全名排序与结果完全一致。
- 不新增/删除/重命名/移动测试；flush 的两项 DB 失败/成功测试与 `record_ui_event_flush` 测试留原位。

### 迁移机制

runner 从基线机械构造：

1. 父 = 基线去掉 `[MOVE_START, MOVE_END)`；删 `EventPersisted` import；`LinkerMessage` 从组合 import 移除；`record_ui_event_flush` 提为 `pub(super)`；在 `event_batch` use 后插入 `mod flush;` 与私有 `use`。
2. 子 = 文件头 + 中文模块文档 + import + 迁移原文（`flush_batch` 提为 `pub(super)`）。
3. 可逆性：撤销接线、import 收缩与父可见性，按锚点装回原文应逐字节回到基线；撤销子可见性应逐字节回到原文。

## Phase 2 — 实施顺序

1. T001：写 runner；`self-check`（可逆性、65 名单、0 ignored、伪造输出拒绝）→ `preflight`（基线 65 声明）→ `freeze`（一次 manifest/names）→ 正式 `before` → `audit-log`；立即独立 commit。
2. T002：`write` → `verify`（逐字节/固定文件/diff 边界）→ `after`（65 声明）→ `audit-log before/after` → `git diff --check`/`git status -uall`；立即独立 commit。
3. 本地 `--no-ff` 合并到 `Master-2`，核双父/tree/精确路径与主 checkout WIP；移除 worktree、保留分支；独立登记 queue/README/HANDOFF/集成记录。

## 风险与未覆盖

- 未启动 App/engine，未产生真实 DB 停摆、真实 linker 通道压力或真实 UI 事件；重试/保留语义只由既有 3 项相关测试与编译保证。
- 未覆盖真实 SQLite 写锁/checkpoint/VACUUM、真实 frame linker、权限/显示/睡眠、Windows/Linux、性能/RSS。
- `record_ui_event_flush` 提为 `pub(super)` 是子模块唯一状态计数入口；不新增 wrapper 或重复计数。
- 若冻结后发现 runner 缺陷：保留失败日志与 `-01` 旧物，独立勘误后重冻，不修饰旧证据。