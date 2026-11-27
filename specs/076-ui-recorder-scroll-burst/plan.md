# Plan: 滚动 burst 捕获节流职责归位

**Feature**: `specs/076-ui-recorder-scroll-burst/`
**Baseline**: `0dd243dc67a9151651997874afb87bfb064ea37b`
**Candidate**: C187 局部切片

## Technical Context

- 语言/目标：Rust 2021，workspace crate `screenpipe-engine` 的库单测。
- 测试入口：`cargo test --offline --locked -p screenpipe-engine --lib ui_recorder:: -- --test-threads=1`。该过滤命中 65 项声明：父 52 项（`event_batch_tests` 15 + `capture_trigger_kind_tests` 20 + `tests` 17）+ 子 `scroll_burst_tests` 13 项，0 ignored。
- 工具链：stable rustc/cargo 1.98（`$HOME/.rustup/toolchains/stable-aarch64-apple-darwin/bin`），`CARGO_NET_OFFLINE=true`，共享既有 target `.claude/worktrees/feature+atomic-text-writer/target`，`ORT_LIB_PATH` 指本机 ONNX Runtime 缓存。
- 隔离：Seatbelt `deny network*`，仅放行本地 sccache 端口 `localhost:4229`；真实 HOME 只读白名单（toolchain/cargo 注册表/本 worktree/target/ORT），写入只允许本 worktree 与 target；Keychains 拒绝。临时 HOME/TMPDIR/data 固定为 `/tmp/screenpipe-076-sandbox`，每次运行前清空。
- 不下载、不安装、不启动 App/engine 服务、不读写真实录制/凭据/数据库；所有测试均为既有合成/内存测试。

## Investigation Summary

详见 [evidence/investigation.md](evidence/investigation.md)。结论：

- 生产簇在 `ui_recorder.rs` 1326-1503 行连续；`SCROLL_CAPTURE_MAX_WAIT` 在 28 行，只被簇内 `remaining_at` 使用，随簇迁入。
- `scroll_burst_tests` 在 2183-2459 行连续；父 `event_batch_tests` 中 `recv_timeout_tracks_scroll_burst_deadline`（1724-1740）直接字面量构造全部字段，随簇迁入子测试模块，避免开字段可见性。
- 父生产使用 `ScrollBurstTracker::new/record/poll_burst_end/accepts_scroll`、`dispatch_scroll_capture`、`cancel_scroll_on_focus_change`、`next_ui_event_recv_timeout`；父测试使用 `new`/`next_ui_event_recv_timeout_at`。
- 外部引用只有 `screenpipe-config/src/recording.rs` 的文档注释与 `event_driven_capture.rs` 的测试注释，无代码依赖。
- deletion test 成立：删除该簇会把 burst 状态机、两级截止时间、容量上限、焦点取消与超时下界散回录制循环、触发判定和多个测试模块，而不是消失。

## Design

### Files

| 路径 | 变化 |
|---|---|
| `crates/screenpipe-engine/src/ui_recorder.rs` | 删除滚动 burst 生产簇与 `scroll_burst_tests`，移出 1 项收尾测试与 `SCROLL_CAPTURE_MAX_WAIT`，删除 `VecDeque` 导入；新增 `mod scroll_burst;` 与 1 条 `use`；保留其余生产/测试与 import |
| `crates/screenpipe-engine/src/ui_recorder/scroll_burst.rs` | 新增私有子模块；原文迁入生产簇、`SCROLL_CAPTURE_MAX_WAIT`、`scroll_burst_tests` 12 项与移入的 1 项，补本文件 header/import 与 9 个 `pub(super)` |

### Seam and interface

父子模块接口只有 9 个 `pub(super)` 项，无公共新增：

| 项 | 迁移后可见性 | 父侧用途 |
|---|---|---|
| `ScrollBurstTracker` | `pub(super)` | 父生产字段与父测试构造 |
| `ScrollBurstTracker::new` | `pub(super)` | 录制循环初始化、父 3 项测试 |
| `ScrollBurstTracker::record` | `pub(super)` | 录制循环记录滚动 |
| `ScrollBurstTracker::poll_burst_end` | `pub(super)` | 录制循环到期投递 |
| `ScrollBurstTracker::accepts_scroll` | `pub(super)` | 录制循环过滤过期滚动 |
| `dispatch_scroll_capture` | `pub(super)` | 录制循环两处投递 |
| `cancel_scroll_on_focus_change` | `pub(super)` | 录制循环焦点切换 |
| `next_ui_event_recv_timeout` | `pub(super)` | 录制循环等待时长 |
| `next_ui_event_recv_timeout_at` | `pub(super)` | 父 3 项超时测试 |

`record_at`、`poll_burst_end_at`、`take_pending`、`remaining_at`、`time_until_burst_end_at`、`observe_focus_change`、`min_positive_timeout`、`SCROLL_BURST_MAX_CORR_IDS` 与全部字段保持私有；子测试作为后代模块可直接访问。

### Import changes

父 import 只删除迁走后不再使用的 `std::collections::VecDeque`：`InsertUiEvent`、`Duration`/`Instant`、`CorrelationId`、`LinkerMessage`/`LinkerSender` 仍被父生产、父测试或其他生产函数使用。父新增：

```text
mod scroll_burst;

use scroll_burst::{
    cancel_scroll_on_focus_change, dispatch_scroll_capture, next_ui_event_recv_timeout,
    next_ui_event_recv_timeout_at, ScrollBurstTracker,
};
```

子生产导入：

```text
use screenpipe_db::InsertUiEvent;
use std::collections::VecDeque;
use std::time::{Duration, Instant};

use crate::frame_linker::CorrelationId;
use crate::frame_linker_actor::{LinkerMessage, LinkerSender};

use super::{EventBatch, UI_RECORDER_IDLE_RECV_TIMEOUT, UI_RECORDER_MIN_RECV_TIMEOUT};
```

子测试模块在 `use super::*` 之外显式导入祖父私有项：

```text
use super::super::{
    capture_trigger_kind, flush_batch, TriggerGates, SCROLL_CAPTURE_SETTLE_DELAY,
};
use super::*;
use screenpipe_core::window_pattern::WindowPattern;
use screenpipe_db::DatabaseManager;
use std::sync::Arc;
```

### Inline source adjustments

迁移正文的逐项调整只有：

1. `SCROLL_CAPTURE_MAX_WAIT` 从父模块 28 行移入子模块顶部。
2. 父模块删除迁走后不再使用的 `use std::collections::VecDeque;`。
3. 9 个跨模块项加 `pub(super)`：`ScrollBurstTracker`、`new`、`record`、`poll_burst_end`、`accepts_scroll`、`dispatch_scroll_capture`、`cancel_scroll_on_focus_change`、`next_ui_event_recv_timeout`、`next_ui_event_recv_timeout_at`。
4. 子测试路径：`super::event_batch_tests::evt()` → `super::super::event_batch_tests::evt()`。
5. 子测试模块补上述祖父导入。

其余生产与测试正文不格式化、不重写，保持逐字节移动。父文件 `capture_trigger_kind_with_ignored` 的 `[ScrollBurstTracker]` 文档链接因父模块 `use` 引入同名项而继续解析，不修改。

### Verification strategy

runner `scripts/checks.py`：

1. `self-check`：从基线推导父/子目标并验证可逆；65 项声明（52 父 + 13 子）、0 ignored、9 个 `pub(super)`；伪造输出（错名、重复、少一行、64 passed、1 ignored、多声明、FAILED）必须被拒绝。
2. `preflight`：基线上跑过滤命令，断言 65 声明 / 65 passed / 0 ignored / 0 failed。
3. `freeze`：只创建一次 `manifest.json`/`names.json`，保存完整父/子全文、前后 65 全名、固定文件哈希与 runner/preflight 哈希。
4. `before`：基线上再跑同合同，审计日志。
5. `write`：只从 manifest 写出父/子全文；`verify`：逐字节、固定文件、diff 范围、`-uall` status。
6. `after`：迁移后跑同合同（13 项多 `scroll_burst::` 前缀），审计日志。

T001 与 T002 各成功后立即独立 commit；随后本地 `--no-ff` 集成、核对双父/tree/merge-tree/精确路径与主 checkout WIP，移除 worktree、保留分支，再独立登记总账。C187 顶层 `investigation` 只深查本簇，其余 `ui_recorder` 职责保持 pending，不提升完整候选或关闭 039。

## Constitution Check

- 录制写入、SQLite 单 writer、权限/隐私合同均不触碰；本片只移动录制循环内的滚动调度与纯测试。
- 不新增依赖、不绕过授权、不改 caller/启动路径/真实录制行为。
- 测试隔离沿用既有 sandbox profile；不访问真实服务/录制/凭据/App。