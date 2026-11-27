# Feature Specification: 音频捕获状态分类职责归位

**Feature Branch**: `feature/refactor-078-health-audio-status`
**Created**: 2026-11-27
**Status**: Ready for implementation
**Baseline**: `018edec7513176191140c98b07baa8796ed5e71e`（本地 `Master-2`）
**Candidate**: C175 `crates/screenpipe-engine/src/routes/health.rs`（局部切片）

## Context

`routes/health.rs` 同时承担健康响应缓存、音频积压判定、流超时关联、设备可用性、会议等待、音频/采集状态分类、数据库积压查询、设备快照、vision 健康汇总、HTTP handler 与全部单元测试。第 67-371 行是一段连续、自包含的纯判定生产簇：它把音频管理器与设备快照信号转成 `audio_status`、`capture_status` 与 `idle_state`，含两个阈值常量与 8 个纯函数；相关测试留在父文件与 `vision.rs`。

把这一生产簇原文迁入私有子模块 `routes/health/audio_status.rs`，可在不改行为、HTTP 响应、OAS 注册、handler、依赖或测试覆盖的前提下获得明确的可发现性与修改局部性。本规格只覆盖这一局部切片，不关闭 C175 完整候选或 039 整轮。

## User Scenarios & Testing

### User Story 1 — 维护者能在单一位置理解和修改音频状态分类 (Priority: P1)

维护者调查后台积压 503 判定、流超时恢复窗口、内置麦克风 clamshell 可用性、meetings-only 等待/检测器缺失、屏幕锁定暂停或 `capture_status` 分支时，能在 `routes/health/audio_status.rs` 找到全部纯判定、阈值与文档注释；`routes/health.rs` 保留缓存、数据库查询、设备快照、响应构造、vision 接线与 HTTP handler。`/health` 的字段、优先级与调用顺序不变。

**Why this priority**: 这 8 个纯函数决定用户看到的 `audio_status`、`capture_status` 与 `idle_state`，是健康接口最易误报的路径；把实现集中到单文件是最小的结构收益，且 59 项既有测试可完整证明同名同结果。

**Independent Test**: 在基线源上冻结完整父/子目标与 `routes::health::` 的 59 项声明（37 父 + 22 vision，0 ignored）；迁移后 59 项全名、断言、顺序与结果完全不变；父/子逐字节等于冻结目标，固定文件无漂移。

**Acceptance Scenarios**:

1. **Given** 迁移后的工作区，**When** 运行 `cargo test --offline --locked -p screenpipe-engine --lib routes::health:: -- --test-threads=1`，**Then** 恰有 59 项声明、59 passed、0 ignored、0 failed，全名与迁移前完全相同。
2. **Given** 迁移后的父文件，**When** 阅读 handler，**Then** 它仍以同一顺序调用 `effective_audio_capture_mode`、`meetings_only_audio_idle_state`、`audio_backlog_is_stalled`、`input_device_is_available`、`has_unrecovered_recent_stream_timeout`、`classify_audio_status` 与 `capture_status`，参数、字段读取与响应不变。
3. **Given** 迁移后的子文件与父模块，**When** 检查可见性，**Then** 子模块私有；8 个函数、1 个 struct 与 2 个字段、1 个常量提升为 `pub(super)`，其余常量与正文保持私有；不新增公共名、依赖、配置或 caller 改动。

### Edge Cases

- `CaptureStatusInfo` 定义在第 496 行，位于生产簇之后；子模块通过 `use super::CaptureStatusInfo;` 引用，父定义不移动。
- 两个阈值 `AUDIO_RECONCILIATION_FRESHNESS_DELAY_SECS`（51 行）与 `AUDIO_TRANSCRIPTION_NO_PROGRESS_SECS`（65 行）留在父文件：前者父 handler 与测试直接用，后者父测试直接用；子模块通过 `use super::{…}` 引用。
- `HashMap` 仍被父生产（设备快照）与父测试使用，父 import 保留；子模块自带 `use std::collections::HashMap;`。
- `AudioCaptureMode` 迁走后父生产不再使用，父 import 收窄为 `TranscriptionMode`；父测试模块显式导入 `AudioCaptureMode`。
- 父测试模块是 `audio_status` 的兄弟后代的祖先路径，`use super::*` 可取得父模块私有 `use audio_status::{…}` 绑定；仅 `MeetingsOnlyAudioIdleState` 与 `STREAM_TIMEOUT_RECENCY_SECS` 需从 `super::audio_status` 显式导入。
- `routes/retranscribe.rs` 有同名的本地 `AUDIO_RECONCILIATION_FRESHNESS_DELAY_SECS`，与本簇无引用关系；本片固定其字节，不改。
- 本簇不含 `cfg(target_os)` 分支，59 项声明全平台可编译；本片只在 macOS 实跑。

## Requirements

### Functional Requirements

- **FR-001**: 将 `routes/health.rs` 第 67-371 行的连续块原文迁入新建私有 `crates/screenpipe-engine/src/routes/health/audio_status.rs`：`audio_backlog_is_stalled`、`suspected_stall_cause`、`SILENT_AUDIO_RMS_THRESHOLD`、`STREAM_TIMEOUT_RECENCY_SECS`、`has_unrecovered_recent_stream_timeout`、`MeetingsOnlyAudioIdleState`、`effective_audio_capture_mode`、`meetings_only_audio_idle_state`、`input_device_is_available`、`classify_audio_status`、`capture_status` 及其全部既有文档注释。
- **FR-002**: 59 项测试全部留在原位：父 `mod tests` 37 项与 `routes/health/vision.rs` 三个模块 22 项；不迁移、不改写、不新增/删除测试，名单与 ignored 数（0）前后相同。
- **FR-003**: 父文件只新增 `mod audio_status;` 与一条 `use audio_status::{…};` 接线，并收窄 `AudioCaptureMode` import；父测试模块只补 `AudioCaptureMode`、`MeetingsOnlyAudioIdleState`、`STREAM_TIMEOUT_RECENCY_SECS` 三条导入。缓存、数据库查询、设备快照、响应构造、vision 接线与 handler 正文不改。
- **FR-004**: 保持行为与语义：积压深度/时效/无进展阈值、流超时 60 秒近期窗口与同设备恢复判定、clamshell 内置麦克风排除、会议等待/检测器缺失状态、`classify_audio_status` 分支优先级、`capture_status` 的 status/severity/reason 与字段透传均不变。除可见性关键字、导入与模块路径外不修改正文。
- **FR-005**: 不修改 `routes/health/vision.rs`、`server.rs`、`routes/mod.rs`、HTTP handler 签名、`#[oasgen]` 属性、Cargo 依赖/feature、TS 绑定或任何 caller；不新增公共名。
- **FR-006**: 创建可复跑 runner：从基线生成并冻结完整父/子目标、59 项全名、固定文件哈希；迁移后逐字节验证目标，并审计测试日志（59 passed、0 ignored、0 failed）。

## Success Criteria

- **SC-001**: 迁移后过滤集合恰为 59 项声明、59 passed、0 ignored、0 failed；前后全名集合完全一致（37 父 + 22 vision）。
- **SC-002**: 父/子文件逐字节等于冻结目标；父文件不再包含冻结的音频状态生产簇，子文件包含全部迁出正文。
- **SC-003**: 固定文件集合（engine 源码/测试/Cargo 与旧 specs 证据）无漂移；产品 diff 仅父/子两路径，`git diff --check` 通过。
- **SC-004**: 本片独立 commit、`--no-ff` 集成与总账登记完整；C175 顶层状态不提升，039 不关闭。

## Key Entities

- **父模块**：`crates/screenpipe-engine/src/routes/health.rs`，保留缓存、查询、快照、响应构造、vision 接线、handler、37 项测试与接线。
- **子模块**：`crates/screenpipe-engine/src/routes/health/audio_status.rs`，私有，拥有 8 个纯函数、1 个 struct、2 个阈值常量（其中 1 个 `pub(super)`）与文档注释。
- **冻结合同**：完整父/子目标、59 项全名、12 个 `pub(super)` 提升、固定文件哈希。