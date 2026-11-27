# Feature Specification: 滚动 burst 捕获节流职责归位

**Feature Branch**: `feature/refactor-076-ui-recorder-scroll-burst`
**Created**: 2026-11-27
**Status**: Ready for implementation
**Baseline**: `0dd243dc67a9151651997874afb87bfb064ea37b`（本地 `Master-2`）
**Candidate**: C187 `crates/screenpipe-engine/src/ui_recorder.rs`（局部切片）

## Context

`ui_recorder.rs` 同时承担配置转换、事件批量写入、滚动 burst 节流、触发判定、录制循环和状态快照。滚动 burst 生产簇是文件内一段连续、自包含的深 Module：它把连续滚动的 correlation id 合并成 burst，按最迟 1 秒窗口与 200 毫秒静默期采样中间帧，在焦点变化时撤销旧页面的待投递关联，并决定录制循环下一次 `recv_timeout`。把这一簇及其测试原文迁入私有子模块，可以在不改行为、公共路径和调用方的前提下获得明确的可发现性与修改局部性。本规格只覆盖这一局部切片，不关闭 C187 完整候选或 039。

## User Scenarios & Testing

### User Story 1 - 维护者能在单一位置理解和修改滚动采集节流 (Priority: P1)

维护者调查滚动截图为何延迟、为何一次滚动产生多个中间帧、或焦点切换如何取消待投递截图时，能在 `ui_recorder/scroll_burst.rs` 找到 `ScrollBurstTracker`、burst 投递、焦点取消与录制循环超时计算，以及全部对应测试；`ui_recorder.rs` 仍保留事件批量写入、触发判定、录制循环与其余测试。用户看到的滚动截图时机、帧关联、焦点取消语义与丢帧降级不变。

**Why this priority**: 滚动节流同时影响时间线帧覆盖和帧关联一致性，其 1 Hz 采样、最大等待、容量上限与焦点时间戳边界由专门测试固定；把实现与 13 项测试放在同一私有模块是最小的结构收益。

**Independent Test**: 在基线源上冻结完整父/子目标与 `ui_recorder::` 的 65 项声明（0 ignored）；迁移后父文件保留 52 项（`event_batch_tests` 15 + `capture_trigger_kind_tests` 20 + `tests` 17），子模块持有 13 项（`scroll_burst_tests` 12 + 从 `event_batch_tests` 移入的 1 项收尾测试），父/子逐字节等于冻结目标，固定文件无漂移。

**Acceptance Scenarios**:

1. **Given** 迁移后的工作区，**When** 运行 `cargo test -p screenpipe-engine --lib ui_recorder::`，**Then** 恰有 65 项声明、65 项通过、0 ignored、0 failed，13 项迁移测试只改变模块路径。
2. **Given** 迁移后的父文件，**When** 阅读录制循环，**Then** 它仍通过同一 `ScrollBurstTracker::new/record/poll_burst_end/accepts_scroll` 与 `dispatch_scroll_capture`/`cancel_scroll_on_focus_change`/`next_ui_event_recv_timeout` 路径驱动滚动采集，调用顺序、参数与失败降级不变。
3. **Given** 迁移后的子文件与父模块，**When** 检查可见性，**Then** 子模块只新增 9 个 `pub(super)` 项供父生产/测试使用，字段与其余方法保持私有；不新增公共名、依赖、配置或 caller 改动。

### Edge Cases

- `recv_timeout_tracks_scroll_burst_deadline` 直接字面量构造 `ScrollBurstTracker` 的全部字段。它随簇迁入子测试模块，从而无需把字段提升为 `pub(super)`；父 `event_batch_tests` 保留的 3 项超时测试只使用 `new` 与 `next_ui_event_recv_timeout_at`。
- `SCROLL_CAPTURE_MAX_WAIT` 只在迁移簇的 `remaining_at` 中使用，随簇迁入；`SCROLL_CAPTURE_SETTLE_DELAY` 仍被父录制循环与子测试共同使用，留在父模块并由子测试显式导入。
- `UI_RECORDER_IDLE_RECV_TIMEOUT` 与 `UI_RECORDER_MIN_RECV_TIMEOUT` 仍被父测试断言，留在父模块并由子生产模块导入。
- 子测试模块的原 `use super::*` 含义从 `ui_recorder` 变为 `scroll_burst`；`event_batch_tests::evt()` 路径改为祖父路径，父级私有 `EventBatch`、`capture_trigger_kind`、`TriggerGates`、`flush_batch` 与 `SCROLL_CAPTURE_SETTLE_DELAY` 由子测试显式导入。
- 父文件 `capture_trigger_kind_with_ignored` 的文档链接仍指向 `ScrollBurstTracker`；父模块通过 `use scroll_burst::ScrollBurstTracker` 引入该名，链接与正文均不修改。
- 本簇不含 `cfg(target_os)` 分支，65 项声明全平台可编译；本片只在 macOS 实跑。

## Requirements

### Functional Requirements

- **FR-001**: 将 `ui_recorder.rs` 中连续的滚动 burst 生产簇（1326-1503 行）原文迁入新建私有 `crates/screenpipe-engine/src/ui_recorder/scroll_burst.rs`：`SCROLL_BURST_MAX_CORR_IDS`、`dispatch_scroll_capture`、`ScrollBurstTracker` 及其全部方法、`cancel_scroll_on_focus_change`、`min_positive_timeout`、`next_ui_event_recv_timeout`、`next_ui_event_recv_timeout_at`；`SCROLL_CAPTURE_MAX_WAIT` 随簇迁入。
- **FR-002**: 父文件只新增 `mod scroll_burst;` 和 `use scroll_burst::{cancel_scroll_on_focus_change, dispatch_scroll_capture, next_ui_event_recv_timeout, next_ui_event_recv_timeout_at, ScrollBurstTracker};`，并删除迁走后不再使用的 `std::collections::VecDeque` 导入；其余生产正文、`EventBatch`、`capture_trigger_kind`、`flush_batch`、录制循环与 import 保持原位。
- **FR-003**: 保持行为与语义：1 Hz 中间帧采样、200 毫秒静默期、1 秒最大等待、512 个 correlation id 上限与满载先投递、焦点时间戳过滤、`TriggerDropped` 降级、父批次 correlation 置空与 `recv_timeout` 下界均不变；除可见性关键字、`SCROLL_CAPTURE_MAX_WAIT` 位置与测试路径/导入外不修改正文。
- **FR-004**: 12 项 `scroll_burst_tests` 与 1 项 `recv_timeout_tracks_scroll_burst_deadline` 迁入子模块并保持同名断言与结果（0 ignored）；父 `event_batch_tests` 保留 15 项，`capture_trigger_kind_tests` 20 项与 `tests` 17 项保持原位。迁移前后 `ui_recorder::` 过滤集合均为 65 项声明，运行结果均为 65 passed / 0 ignored / 0 failed，无重复名。
- **FR-005**: 不修改 `event_driven_capture.rs`、`screenpipe-config/src/recording.rs`、录制循环调用顺序、Cargo 依赖/feature、TS 绑定或任何 caller；外部对滚动语义的注释引用不变。
- **FR-006**: 创建可复跑 runner：从基线生成并冻结完整父/子目标、65 项前后全名与固定文件哈希；迁移后逐字节验证目标，并审计测试日志（65 passed、0 ignored、0 failed）。

## Success Criteria

- **SC-001**: 迁移后 `cargo test --offline --locked -p screenpipe-engine --lib ui_recorder:: -- --test-threads=1` 输出 65 项声明、65 passed、0 ignored、0 failed；前后短名集合一致，仅 13 项改变模块路径。
- **SC-002**: 父/子文件逐字节等于冻结目标；父文件不再包含冻结的簇内定义与收尾测试，子文件包含全部迁出正文与 13 项测试。
- **SC-003**: 固定文件集合（engine 源码/测试/Cargo 与旧 specs 证据）无漂移；产品 diff 仅父/子两路径，`git diff --check` 通过。
- **SC-004**: 本片独立 commit、`--no-ff` 集成与总账登记完整；C187 顶层状态不提升，039 不关闭。

## Key Entities

- **父模块**：`crates/screenpipe-engine/src/ui_recorder.rs`，保留 `EventBatch`、触发判定、录制循环、`event_batch_tests` 15 项、`capture_trigger_kind_tests` 20 项与 `tests` 17 项。
- **子模块**：`crates/screenpipe-engine/src/ui_recorder/scroll_burst.rs`，私有，拥有滚动 burst 节流/投递簇与 13 项测试。
- **冻结合同**：完整父/子目标、65 项测试全名、9 个 `pub(super)` 项、固定文件哈希。