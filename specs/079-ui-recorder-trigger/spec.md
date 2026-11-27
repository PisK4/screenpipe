# Feature Specification: UI 事件即时触发判定职责归位

**Feature Branch**: `feature/refactor-079-ui-recorder-trigger`
**Created**: 2026-11-27
**Status**: Ready for implementation
**Baseline**: `b159f590631d72ba1ba8820f490dd35e833139b9`（本地 `Master-2`）
**Candidate**: C187 `crates/screenpipe-engine/src/ui_recorder.rs`（局部切片）

## Context

`ui_recorder.rs` 同时承担 UI 事件批处理、即时触发判定、录制热循环、事件 flush、滚动 burst 追踪、tree walker 快照、状态快照与全部单元测试。第 1237-1306 行是一段连续、纯函数式的即时触发判定簇：它把 `InsertUiEvent` 的事件类型与忽略状态映射为 `Option<CaptureTrigger>`，只含一个标记 struct、一个坐标 helper 与一个判定函数；20 项 `capture_trigger_kind_tests` 留在父文件直接覆盖它。

把这一生产簇原文迁入私有子模块 `ui_recorder/trigger.rs`，可在不改行为、热循环调用顺序、公共 API 与测试覆盖的前提下获得明确的可发现性与修改局部性。本规格只覆盖这一局部切片，不关闭 C187 完整候选或 039 整轮。

## User Scenarios & Testing

### User Story 1 — 维护者能在单一位置理解和修改“何时立即拍摄” (Priority: P1)

维护者调查 AppSwitch/WindowFocus/Click/Clipboard/Text/Scroll/Key 如何映射到 `CaptureTrigger`、忽略窗口如何抑制触发、坐标缺失如何降级为 `Manual` 时，能在 `ui_recorder/trigger.rs` 找到全部判定；`ui_recorder.rs` 保留事件批处理、录制热循环、flush、滚动 burst、tree walker、状态快照与父 52 项测试。捕获触发语义、隐私行为与调用顺序不变。

**Why this priority**: 这 70 行纯判定决定每个 UI 事件是否立即触发截图/工作流 checkpoint，并有 20 项既有测试；把实现集中到单文件是最小的结构收益，且测试可完整证明同名同结果。

**Independent Test**: 在基线源上冻结完整父/子目标与 `ui_recorder::` 的 65 项声明（父 52：15 event_batch + 20 trigger + 17 other；scroll_burst 13，0 ignored）；迁移后 65 项全名、断言、顺序与结果完全不变；父/子逐字节等于冻结目标，固定文件无漂移。

**Acceptance Scenarios**:

1. **Given** 迁移后的工作区，**When** 运行 `cargo test --offline --locked -p screenpipe-engine --lib ui_recorder:: -- --test-threads=1`，**Then** 恰有 65 项声明、65 passed、0 ignored、0 failed，全名与迁移前完全相同。
2. **Given** 迁移后的父文件，**When** 阅读录制热循环，**Then** 它仍只构造一次 `TriggerGates` 并以同一参数调用 `capture_trigger_kind_with_ignored(&db_event, is_ignored, trigger_gates)`，Scroll 仍延后到 `ScrollBurstTracker`，其他事件分支与返回的 `CaptureTrigger` 不变。
3. **Given** 迁移后的子文件与父模块，**When** 检查可见性，**Then** 子模块私有；仅 `TriggerGates` 与 `capture_trigger_kind_with_ignored` 提升为 `pub(super)`，`event_target_point` 保持私有；不新增公共名、依赖、配置或 caller 改动。

### Edge Cases

- `#[cfg(test)] fn capture_trigger_kind`（1307-1329 行）留在父文件，是只供测试使用的忽略模式包装；它通过父模块 `use trigger::{…}` 调用迁出的判定函数，20 项测试原样通过 `use super::*` 取得该包装与 `TriggerGates`。
- `TriggerGates` 在父生产只于 845 行构造并传给 940 行调用；`event_batch_tests` 与 `tests` 模块不直接调用触发判定，只有 `capture_trigger_kind_tests` 使用测试包装。
- 迁出函数的文档链接 `[`ScrollBurstTracker`]` 在子模块内无法解析；机械改为 `[`ScrollBurstTracker`](super::scroll_burst::ScrollBurstTracker)`，只改链接路径，不翻译、不改文案。
- `WindowPattern`/`window_pattern` 仍被父生产（`ui_event_is_ignored`、设备过滤）与测试包装使用，父 import 保留。
- `InsertUiEvent` 仍被父 `EventBatch`、flush 与热循环使用，父 import 保留；子模块自带 `use screenpipe_db::InsertUiEvent;`。
- 子模块内 `crate::event_driven_capture::CaptureTrigger` 的完全限定路径与函数内 `use` 随原文迁移，不改写；`screenpipe_db::UiEventType` 各分支保持完全限定。
- 本簇不含 `cfg(target_os)` 分支，65 项声明全平台可编译；本片只在 macOS 实跑。

## Requirements

### Functional Requirements

- **FR-001**: 将 `ui_recorder.rs` 第 1237-1306 行的连续块原文迁入新建私有 `crates/screenpipe-engine/src/ui_recorder/trigger.rs`：`TriggerGates` 及其文档、`event_target_point`、`capture_trigger_kind_with_ignored` 及其全部文档注释。
- **FR-002**: 父 52 项与 `scroll_burst` 13 项测试全部留在原位（`event_batch_tests` 15、`capture_trigger_kind_tests` 20、`tests` 17、`scroll_burst_tests` 13）；不迁移、不改写、不新增/删除测试，名单与 ignored 数（0）前后相同。
- **FR-003**: 父文件只新增 `mod trigger;` 与一条 `use trigger::{capture_trigger_kind_with_ignored, TriggerGates};` 接线，保留 `#[cfg(test)] fn capture_trigger_kind`、三个测试模块与全部热循环结构；不增删其他 import。
- **FR-004**: 保持行为与语义：事件类型到 `CaptureTrigger` 的映射、`is_ignored` 对 AppSwitch/WindowFocus 的抑制、Click 缺坐标降级 `Manual`、Clipboard/Text/Key 不受 `TriggerGates` 影响、Scroll/Move/Idle 返回 `None`，均不变。除可见性关键字、导入、模块路径与文档链接路径外不修改正文。
- **FR-005**: 不修改 `event_driven_capture.rs`、`frame_linker*.rs`、`screenpipe-db`、`screenpipe-a11y`、Cargo 依赖/feature、TS 绑定或任何 caller；不新增公共名。
- **FR-006**: 创建可复跑 runner：从基线生成并冻结完整父/子目标、65 项全名、固定文件哈希；迁移后逐字节验证目标，并审计测试日志（65 passed、0 ignored、0 failed）。

## Success Criteria

- **SC-001**: 迁移后过滤集合恰为 65 项声明、65 passed、0 ignored、0 failed；前后全名集合完全一致（15 + 20 + 17 + 13）。
- **SC-002**: 父/子文件逐字节等于冻结目标；父文件不再包含冻结的触发判定生产簇，子文件包含全部迁出正文。
- **SC-003**: 固定文件集合（engine 源码/测试/Cargo 与旧 specs 证据）无漂移；产品 diff 仅父/子两路径，`git diff --check` 通过。
- **SC-004**: 本片独立 commit、`--no-ff` 集成与总账登记完整；C187 顶层状态不提升，039 不关闭。

## Key Entities

- **父模块**：`crates/screenpipe-engine/src/ui_recorder.rs`，保留批处理、热循环、flush、滚动 burst、tree walker、状态快照、测试包装、父 52 项测试与接线。
- **子模块**：`crates/screenpipe-engine/src/ui_recorder/trigger.rs`，私有，拥有 `TriggerGates`、`event_target_point` 与即时触发判定。
- **冻结合同**：完整父/子目标、65 项全名、2 个 `pub(super)`、1 处文档链接路径调整、固定文件哈希。