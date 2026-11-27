# 076 调查证据：滚动 burst 捕获节流职责

日期：2026-11-27。调查基线：本地 `Master-2@0dd243dc67a9151651997874afb87bfb064ea37b`（C187 候选文件 blob `619ae987dfcc42aaa64b51d0d1411c7501140ed2`，2874 行）。只读源码、Git 与静态测试清单；未启动真实 App/engine 服务。

## 文件职责

`crates/screenpipe-engine/src/ui_recorder.rs` 是 UI 事件录制组合点，混有以下职责：

1. 配置转换与 `EventBatch`（批量事件 + 平行 correlation id），1-1229 行。
2. 触发判定（`TriggerGates`、`capture_trigger_kind`），1230-1324 行。
3. **滚动 burst 节流/投递簇**（本次切片），1326-1503 行 + 常量 28 行。
4. 录制循环、状态、worker 与其余生产 helper，其余行。
5. `event_batch_tests`（1506-1874 行，16 项）、`capture_trigger_kind_tests`（1876-2181 行，20 项）、`scroll_burst_tests`（2183-2459 行，12 项）、`tests`（2461-2874 行，17 项）。

## 本切片的生产范围

- `SCROLL_CAPTURE_MAX_WAIT`（28 行，仅 `remaining_at` 使用，随簇迁入）。
- 1326-1503 行连续区域：`SCROLL_BURST_MAX_CORR_IDS`、`dispatch_scroll_capture`、`ScrollBurstTracker`（字段 `first_scroll_at`/`last_scroll_at`/`scroll_corr_ids`/`delay`/`latest_focus_timestamp`；方法 `new`/`record`/`record_at`/`poll_burst_end`/`poll_burst_end_at`/`take_pending`/`remaining_at`/`time_until_burst_end_at`/`accepts_scroll`/`observe_focus_change`）、`cancel_scroll_on_focus_change`、`min_positive_timeout`、`next_ui_event_recv_timeout`、`next_ui_event_recv_timeout_at`。

测试范围：`scroll_burst_tests` 12 项全部迁入；`event_batch_tests` 的 `recv_timeout_tracks_scroll_burst_deadline`（1724-1740）直接字面量构造全部 5 个字段，随簇迁入子测试模块。迁移后总声明仍 65 项：父 15 + 20 + 17 = 52，子 13，0 ignored。

## interface 与 caller

| 项 | 父侧用途（行号） | 迁移后可见性 |
|---|---|---|
| `ScrollBurstTracker` / `new` | 890、1697、1710、1746 | `pub(super)` |
| `record` | 962 | `pub(super)` |
| `poll_burst_end` | 1074 | `pub(super)` |
| `accepts_scroll` | 932 | `pub(super)` |
| `dispatch_scroll_capture` | 963、1075 | `pub(super)` |
| `cancel_scroll_on_focus_change` | 903 | `pub(super)` |
| `next_ui_event_recv_timeout` | 898 | `pub(super)` |
| `next_ui_event_recv_timeout_at` | 1701、1713、1737、1749 | `pub(super)` |
| `record_at`/`poll_burst_end_at`/`take_pending`/`remaining_at`/`time_until_burst_end_at`/`observe_focus_change`/`min_positive_timeout`/`SCROLL_BURST_MAX_CORR_IDS` | 仅簇内生产/测试 | 私有 |

字段只被子测试与迁入的收尾测试使用，保持私有。外部引用只有：`screenpipe-config/src/recording.rs:596` 文档注释提到 `ScrollBurstTracker`；`event_driven_capture.rs:6038` 测试注释提到 `SCROLL_BURST_MAX_CORR_IDS`。无外部代码依赖。

## 迁移切法与接口

- 新私有 `ui_recorder/scroll_burst.rs` 接收生产簇、`SCROLL_CAPTURE_MAX_WAIT`、12 项测试与 1 项移入测试。
- 父文件新增 `mod scroll_burst;` 与 `use scroll_burst::{cancel_scroll_on_focus_change, dispatch_scroll_capture, next_ui_event_recv_timeout, next_ui_event_recv_timeout_at, ScrollBurstTracker};`，并删除迁走后不再使用的 `use std::collections::VecDeque;`。
- 子生产导入 `InsertUiEvent`、`VecDeque`、`Duration`/`Instant`、`CorrelationId`、`LinkerMessage`/`LinkerSender`、`super::{EventBatch, UI_RECORDER_IDLE_RECV_TIMEOUT, UI_RECORDER_MIN_RECV_TIMEOUT}`。
- 子测试额外导入祖父 `capture_trigger_kind`/`flush_batch`/`TriggerGates`/`SCROLL_CAPTURE_SETTLE_DELAY`，以及 `WindowPattern`/`DatabaseManager`/`Arc`；`evt()` 路径改为 `super::super::event_batch_tests::evt()`（其在父测试模块中已是 `pub(super)`）。
- 父文件 `[ScrollBurstTracker]` 文档链接经父模块 `use` 继续解析，不修改正文。

## deletion test

删除该簇不会让复杂度消失：burst 状态机、1 秒最大等待与 200 毫秒静默期两级截止、512 容量上限与满载先投递、焦点时间戳过滤、`TriggerDropped` 降级、父批 correlation 置空与 `recv_timeout` 下界会重新散入录制循环、触发判定和至少四个测试模块，并需要跨模块暴露私有字段/状态。把它们收进一个私有深 Module，接口仅为 9 个 `pub(super)` 项，测试可直接穿过同一接口，deletion test 成立。

## 风险与边界

- 本片只做职责归位，不改滚动采样策略、容量、焦点或降级行为；13 项测试同名同断言，结果均为通过，0 ignored。
- 父文件仍 2400 余行，`event_batch_tests` 仍与生产同文件；本片不处理这些剩余职责。
- 只深查该簇；C187 其余职责未审，顶层 investigation 保持 pending，不提升完整候选或关闭 039。