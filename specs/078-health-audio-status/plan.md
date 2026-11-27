# Implementation Plan: 音频捕获状态分类职责归位

**Feature**: `specs/078-health-audio-status/spec.md`
**Branch**: `feature/refactor-078-health-audio-status`
**Baseline**: `018edec7513176191140c98b07baa8796ed5e71e`
**Candidate**: C175 `crates/screenpipe-engine/src/routes/health.rs`（局部切片）

## Technical Context

- 语言/工具链：Rust，stable 1.98（`rustc 1.98.0`、`cargo 1.98.0`），`--offline --locked`。
- 目标 crate：`screenpipe-engine`；测试命令 `cargo test --offline --locked -p screenpipe-engine --lib routes::health:: -- --test-threads=1`。
- 构建缓存：复用 `.claude/worktrees/feature+atomic-text-writer/target` 与本机 ORT 缓存；sccache 仅允许 `localhost:4229`。
- 隔离：Seatbelt 禁全部网络（仅本地 sccache）、固定 `/tmp/screenpipe-078-sandbox` 的 `HOME`/`TMPDIR`/data、真实 HOME 只读白名单、Keychains 拒绝；不启动 App/engine、不读真实录制/凭据。
- 产品文件：父 `crates/screenpipe-engine/src/routes/health.rs`（2941 行，blob `bc3fb260931be23a9c8d5d8ba079217cb302bd7e`）；子新增 `crates/screenpipe-engine/src/routes/health/audio_status.rs`。
- 无 Cargo/依赖/feature/TS/原生改动。

## Constitution Check

- 最小完整改动：只移动原文与必要接线，不新增抽象、不新增测试、不改语义。
- 录制写入与本地数据：本片不触碰采集、数据库写入、索引、同步；只移动健康判定代码，测试使用既有构造。
- 公共接口：HTTP `/health` 字段、handler 签名、OAS 注册与响应不变；子模块私有。
- 证据与提交：两 Task 分步 commit；冻结后不改证据；失败物保留 superseded。
- 隐私/授权：不读取真实用户数据、不请求外部服务。

无违反项。

## Phase 0 — 调查结论

1. `health.rs` 第 67-371 行是连续生产块：`audio_backlog_is_stalled` 起，至 `capture_status` 结束后紧接 `use screenpipe_screen::monitor::{`；块内无测试、无 handler、无数据库访问。
2. 块内引用只有父私有常量 `AUDIO_RECONCILIATION_FRESHNESS_DELAY_SECS`/`AUDIO_TRANSCRIPTION_NO_PROGRESS_SECS`、父 `pub struct CaptureStatusInfo`、`HashMap` 与 `AudioCaptureMode`；无其他父 helper。
3. `git grep` 确认簇名在 `crates/screenpipe-engine` 外无 Rust 引用；`retranscribe.rs` 的 `AUDIO_RECONCILIATION_FRESHNESS_DELAY_SECS` 是独立本地常量，与本簇无关。
4. 测试覆盖：父 `mod tests` 37 项 + `routes/health/vision.rs` 22 项 = 59 项，0 ignored；所有测试都在父/兄弟模块，可原样保留并继续覆盖子模块函数。
5. `AudioCaptureMode` 在父生产的唯一使用位于迁出块；`HashMap` 在父生产/测试仍多处使用，不能删父 import。
6. 父测试构造 `MeetingsOnlyAudioIdleState` 并读取 `STREAM_TIMEOUT_RECENCY_SECS`；父 handler 读取 struct 两个字段，故 struct、两字段与常量需 `pub(super)`。

## Phase 1 — 设计

### 文件结构

| 路径 | 变化 | 责任 |
|---|---|---|
| `crates/screenpipe-engine/src/routes/health.rs` | 删 67-371；收窄 `AudioCaptureMode` import；新增 `mod audio_status;` 与一条 `use`；测试模块补三条导入 | 缓存、查询、快照、响应构造、vision 接线、handler、37 项测试 |
| `crates/screenpipe-engine/src/routes/health/audio_status.rs` | 新增 | 8 个纯判定、`MeetingsOnlyAudioIdleState`、2 个阈值常量 |

### 接口

- 子模块私有，无新增 `pub`/`pub(crate)` 名。
- 8 个函数提升为 `pub(super)`：`audio_backlog_is_stalled`、`suspected_stall_cause`、`has_unrecovered_recent_stream_timeout`、`effective_audio_capture_mode`、`meetings_only_audio_idle_state`、`input_device_is_available`、`classify_audio_status`、`capture_status`。
- `MeetingsOnlyAudioIdleState` 为 `pub(super) struct`，`waiting_for_meeting`/`detector_unavailable` 为 `pub(super)` 字段；`STREAM_TIMEOUT_RECENCY_SECS` 为 `pub(super) const`。
- `SILENT_AUDIO_RMS_THRESHOLD` 保持子模块私有；父两个阈值常量保持父私有。
- 子 imports：`HashMap`、`AudioCaptureMode`、`super::{AUDIO_* 两常量, CaptureStatusInfo}`。

### 测试合同

- 迁移前后均为 `routes::health::tests::{37 名}` + `routes::health::vision::{三个模块}::{22 名}`，共 59 项、0 ignored、0 failed。
- 不新增/删除/重命名/移动测试；全名排序与结果完全一致。

### 迁移机制

runner 从基线机械构造：

1. 父 = 基线去掉 `[MOVE_START, MOVE_END)`（`/// Decide whether…` 至 `use screenpipe_screen::monitor::{` 前），收窄 `AudioCaptureMode` import，在 vision `use` 块后插入 `mod audio_status;` 与 `use audio_status::{…};`，测试 `use super::*;` 后补三条导入。
2. 子 = 文件头 + 中文模块文档 + 固定 imports + 迁出生产块（12 处 `pub(super)`）。
3. 可逆性：撤销接线/import 收窄/测试导入、按锚点装回生产块应逐字节回到基线；撤销 12 处可见性应逐字节回到原始生产块。

## Phase 2 — 实施顺序

1. T001：写 runner；`self-check`（可逆性、59 名单、0 ignored、伪造输出拒绝）→ `preflight`（基线 59 声明）→ `freeze`（一次 manifest/names）→ 正式 `before` → `audit-log`；立即独立 commit。
2. T002：`write`（从 manifest 机械写父/子）→ `verify`（逐字节/固定文件/diff 边界）→ `after`（59 声明）→ `audit-log before/after` → `git diff --check`/`git status -uall`；立即独立 commit。
3. 本地 `--no-ff` 合并到 `Master-2`，核双父/tree/merge-tree/精确路径与主 checkout WIP；移除 worktree、保留分支；独立登记 queue/README/HANDOFF/集成记录。

## 风险与未覆盖

- 未启动 App/engine 或真实 HTTP `/health`；响应字节与 OAS 注册只由编译与既有单测间接保证。
- 未覆盖真实音频设备、权限/显示/睡眠/显示器变化、Windows/Linux、性能/RSS。
- 移动函数不改变可见性以外的代码；父 handler 通过 `use` 调用，名称遮蔽风险已由编译与 59 项测试覆盖。
- 若冻结后发现 runner 缺陷：保留失败日志与 `-01` 旧物，独立勘误后重冻，不修饰旧证据。