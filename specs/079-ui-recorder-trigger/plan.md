# Implementation Plan: UI 事件即时触发判定职责归位

**Feature**: `specs/079-ui-recorder-trigger/spec.md`
**Branch**: `feature/refactor-079-ui-recorder-trigger`
**Baseline**: `b159f590631d72ba1ba8820f490dd35e833139b9`
**Candidate**: C187 `crates/screenpipe-engine/src/ui_recorder.rs`（局部切片）

## Technical Context

- 语言/工具链：Rust，stable 1.98（`rustc 1.98.0`、`cargo 1.98.0`），`--offline --locked`。
- 目标 crate：`screenpipe-engine`；测试命令 `cargo test --offline --locked -p screenpipe-engine --lib ui_recorder:: -- --test-threads=1`。
- 构建缓存：复用 `.claude/worktrees/feature+atomic-text-writer/target` 与本机 ORT 缓存；sccache 仅允许 `localhost:4229`。
- 隔离：Seatbelt 禁全部网络（仅本地 sccache）、固定 `/tmp/screenpipe-079-sandbox` 的 `HOME`/`TMPDIR`/data、真实 HOME 只读白名单、Keychains 拒绝；不启动 App/engine、不读真实录制/凭据。
- 产品文件：父 `crates/screenpipe-engine/src/ui_recorder.rs`（2404 行，blob `d13b73a0309eb5c12f3ea8e5dce15ae8e99e50cd`）；子新增 `crates/screenpipe-engine/src/ui_recorder/trigger.rs`。
- 无 Cargo/依赖/feature/TS/原生改动。

## Constitution Check

- 最小完整改动：只移动原文与必要接线，不新增抽象、不新增测试、不改语义。
- 录制写入与本地数据：本片不触碰采集、数据库写入、索引、同步；只移动事件到捕获触发的纯判定，测试使用既有构造。
- 公共接口：热循环调用顺序、`CaptureTrigger` 语义、公共 API 与 caller 不变；子模块私有。
- 证据与提交：两 Task 分步 commit；冻结后不改证据；失败物保留 superseded。
- 隐私/授权：不读取真实用户数据、不请求外部服务；Clipboard/Key 的触发语义逐字保留。

无违反项。

## Phase 0 — 调查结论

1. `ui_recorder.rs` 第 1237-1306 行是连续生产块：`TriggerGates` 文档与 struct、`event_target_point`、`capture_trigger_kind_with_ignored`；紧跟其后的是 `#[cfg(test)] fn capture_trigger_kind`，不属于生产簇。
2. 生产调用点只有 845 行构造 `TriggerGates` 与 940 行调用判定函数，均在同一热循环内；调用顺序与参数不因模块边界改变。
3. 测试：`event_batch_tests` 15、`capture_trigger_kind_tests` 20、`tests` 17，父文件共 52 项；另有 `scroll_burst_tests` 13 项，过滤集合共 65 项、0 ignored；只有 `capture_trigger_kind_tests` 通过父测试包装间接调用迁移函数，另外两个模块不调用。
4. `event_target_point` 只被迁出判定函数使用，保持子模块私有；`TriggerGates` 与判定函数需 `pub(super)`（2 处）。
5. 迁出文档中的 `[`ScrollBurstTracker`]` 在子模块无法解析，机械改为 `[`ScrollBurstTracker`](super::scroll_burst::ScrollBurstTracker)`；`scroll_burst` 是父模块私有子模块，兄弟/后代可经 `super` 访问。
6. `WindowPattern`/`window_pattern`/`InsertUiEvent` 在父生产与测试仍多处使用，父 import 不变；子模块只补 `use screenpipe_db::InsertUiEvent;`。
7. 全仓 `git grep` 未发现 `ui_recorder.rs` 之外引用这些簇名。

## Phase 1 — 设计

### 文件结构

| 路径 | 变化 | 责任 |
|---|---|---|
| `crates/screenpipe-engine/src/ui_recorder.rs` | 删 1237-1306；新增 `mod trigger;` 与一条 `use` | 批处理、热循环、flush、滚动 burst、tree walker、状态快照、测试包装、父 52 项测试 |
| `crates/screenpipe-engine/src/ui_recorder/trigger.rs` | 新增 | `TriggerGates`、`event_target_point`、即时触发判定 |

### 接口

- 子模块私有，无新增 `pub`/`pub(crate)` 名。
- `TriggerGates` 提升为 `pub(super) struct`；`capture_trigger_kind_with_ignored` 提升为 `pub(super) fn`；`event_target_point` 保持私有。
- 父模块私有 `use trigger::{capture_trigger_kind_with_ignored, TriggerGates};`；测试模块经 `use super::*` 继续取得两者。
- 子 imports：`use screenpipe_db::InsertUiEvent;`。

### 测试合同

- 迁移前后均为 `ui_recorder::{event_batch_tests 15, capture_trigger_kind_tests 20, tests 17}`；父文件共 52 项，加上 `scroll_burst_tests` 13 项，过滤集合共 65 项、0 ignored、0 failed。
- 不新增/删除/重命名/移动测试；全名排序与结果完全一致。

### 迁移机制

runner 从基线机械构造：

1. 父 = 基线去掉 `[MOVE_START, MOVE_END)`（`/// Marker for legacy trigger-side gates.` 至 `#[cfg(test)] fn capture_trigger_kind(` 前），在 `scroll_burst` use 块后插入空行 + `mod trigger;` + 私有 `use`。
2. 子 = 文件头 + 中文模块文档 + `InsertUiEvent` import + 迁出生产块（2 处 `pub(super)`，1 处文档链接路径机械调整）。
3. 可逆性：撤销接线、按锚点装回生产块应逐字节回到基线；撤销链接路径与 2 处可见性应逐字节回到原始生产块。

## Phase 2 — 实施顺序

1. T001：写 runner；`self-check`（可逆性、65 名单、0 ignored、伪造输出拒绝）→ `preflight`（基线 65 声明）→ `freeze`（一次 manifest/names）→ 正式 `before` → `audit-log`；立即独立 commit。
2. T002：`write`（从 manifest 机械写父/子）→ `verify`（逐字节/固定文件/diff 边界）→ `after`（65 声明）→ `audit-log before/after` → `git diff --check`/`git status -uall`；立即独立 commit。
3. 本地 `--no-ff` 合并到 `Master-2`，核双父/tree/merge-tree/精确路径与主 checkout WIP；移除 worktree、保留分支；独立登记 queue/README/HANDOFF/集成记录。

## 风险与未覆盖

- 未启动 App/engine，未产生真实 UI 事件或截图；触发语义只由既有 20 项纯参数化测试与编译保证。
- 未覆盖真实滚动/焦点/剪贴板/按键事件、数据库写入、权限/显示/睡眠、Windows/Linux、性能/RSS。
- `#[cfg(test)]` 测试包装跨模块调用 `pub(super)` 函数；仅测试构建可见，不影响生产可见性。
- 若冻结后发现 runner 缺陷：保留失败日志与 `-01` 旧物，独立勘误后重冻，不修饰旧证据。