# Implementation Plan: UI 事件批容器职责归位

**Feature**: `specs/081-ui-event-batch/spec.md`
**Branch**: `feature/refactor-081-ui-event-batch`
**Baseline**: `33e944e08cb1c9c7ae0d53403736501d6a3e69a0`
**Candidate**: C187 `crates/screenpipe-engine/src/ui_recorder.rs`（局部切片）

## Technical Context

- 语言/工具链：Rust stable 1.98，`--offline --locked`。
- 目标 crate：`screenpipe-engine`；测试命令 `cargo test --offline --locked -p screenpipe-engine --lib ui_recorder:: -- --test-threads=1`。
- 构建缓存：复用 `.claude/worktrees/feature+atomic-text-writer/target` 与本机 ORT 缓存；sccache 仅允许 `localhost:4229`。
- 隔离：Seatbelt 禁全部网络、固定 `/tmp/screenpipe-081-sandbox` 的 `HOME`/`TMPDIR`/data、真实 HOME 只读白名单、Keychains 拒绝；不启动 App/engine、不读真实录制/凭据。
- 产品文件：父 `crates/screenpipe-engine/src/ui_recorder.rs`（2337 行，blob `682bf92274d1ab7b1ff1b5f1bf6715146935a7e7`）；子新增 `crates/screenpipe-engine/src/ui_recorder/event_batch.rs`。
- 无 Cargo/依赖/feature/TS/原生改动。

## Constitution Check

- 最小完整改动：只移动原文与必要接线，不新增抽象、不新增测试、不改语义。
- 录制写入与本地数据：批容器语义与失败保留规则逐字保留；不改变 flush/DB 写入与单 writer。
- 公共接口：热循环、`flush_batch`、滚动 burst、触发判定与测试留在父文件；子模块私有，零新增公共名。
- 证据与提交：两 Task 分步 commit；冻结后不改证据；失败物保留 superseded。
- 隐私/授权：不读取真实用户数据、不请求外部服务；点击上下文合并字段逐字保留。

无违反项。

## Phase 0 — 调查结论

1. A 段为 38-162 行：`EventBatch` 文档、`#[derive(Default)]` struct（2 个字段）、impl（7 个方法）与 5 个合并 helper（`merge_optional`、`is_click_context_enrichment`、`click_context_merge_candidate`、`compatible_text_context`、`click_enrichment_follows_candidate`），行尾空行；后接 `UiRecorderConfig`。
2. B 段为 1138-1151 行：`cap_retained_batch` 文档与函数、行尾空行；后接 `flush_batch`。
3. 父生产/测试直接访问 `EventBatch` 的 `events`/`correlation_ids` 字段（flush 传 slice、测试断言两列长度），故字段需 `pub(super)`；7 个方法与 `cap_retained_batch` 也被父调用/测试直接调用，共 11 处 `pub(super)`。
4. 5 个合并 helper 只被 `EventBatch::try_merge_click_context` 使用，保持子模块私有。
5. 测试：父 `event_batch_tests` 15（含 2 项 `cap_retained_batch` 测试）、`capture_trigger_kind_tests` 20、`tests` 17，加 076 已迁出的 `scroll_burst_tests` 13 = 65，0 ignored。
6. 全仓 `git grep` 未发现 `ui_recorder.rs` 之外引用 `EventBatch` 或这些 helper；`InsertUiEvent` 与 `CorrelationId` 可从 `screenpipe_db`/`frame_linker` 在子模块重新导入。

## Phase 1 — 设计

### 文件结构

| 路径 | 变化 | 责任 |
|---|---|---|
| `crates/screenpipe-engine/src/ui_recorder.rs` | 删 38-162、1138-1151；新增 `mod event_batch;` 与一条 `use`；移除不再使用的 `CorrelationId` import | 热循环、flush、滚动 burst、触发判定、状态/tree walker、测试 |
| `crates/screenpipe-engine/src/ui_recorder/event_batch.rs` | 新增 | 批容器两列同步、点击上下文合并、保留上限 |

### 接口

- 子模块私有，无新增 `pub`/`pub(crate)` 名。
- `EventBatch`、`events`/`correlation_ids`、7 个方法与 `cap_retained_batch` 为 `pub(super)`（11 处）；5 个 helper 私有。
- 父模块私有 `use event_batch::{cap_retained_batch, EventBatch};`；测试模块经 `use super::*` 继续取得两者。
- 子 imports：`screenpipe_db::InsertUiEvent`、`crate::frame_linker::CorrelationId`。
- 父 `use crate::frame_linker::{CorrelationId, EventPersisted};` 收缩为 `use crate::frame_linker::EventPersisted;`：`CorrelationId` 迁移后只剩子模块使用，父保留会产生 unused import；这是迁移外的唯一字节改动。

### 测试合同

- 迁移前后均为 `ui_recorder::` 65 项声明（父 52 + scroll 13），0 ignored、0 failed。
- 不新增/删除/重命名/移动测试；全名排序与结果完全一致。

### 迁移机制

runner 从基线机械构造：

1. 父 = 基线去掉 `[MOVE_A_START, MOVE_A_END)` 与 `[MOVE_B_START, MOVE_B_END)`，在 `trigger` use 块后插入 `mod event_batch;` 与私有 `use`，并把 `frame_linker` import 收缩为仅 `EventPersisted`。
2. 子 = 文件头 + 中文模块文档 + import + 两段原文（11 处 `pub(super)`）。
3. 可逆性：撤销接线与 import 收缩、按两个锚点装回两段应逐字节回到基线；撤销 11 处可见性应逐字节回到两段原文。

## Phase 2 — 实施顺序

1. T001：写 runner；`self-check`（可逆性、65 名单、0 ignored、伪造输出拒绝）→ `preflight`（基线 65 声明）→ `freeze`（一次 manifest/names）→ 正式 `before` → `audit-log`；立即独立 commit。
2. T002：`write` → `verify`（逐字节/固定文件/diff 边界）→ `after`（65 声明）→ `audit-log before/after` → `git diff --check`/`git status -uall`；立即独立 commit。
3. 本地 `--no-ff` 合并到 `Master-2`，核双父/tree/精确路径与主 checkout WIP；移除 worktree、保留分支；独立登记 queue/README/HANDOFF/集成记录。

## 风险与未覆盖

- 未启动 App/engine，未产生真实 UI 事件或 DB 写入；点击合并与保留上限只由既有 15 项 `event_batch_tests` 与编译保证。
- 未覆盖真实滚动/焦点/按键/剪贴板事件、真实数据库、权限/显示/睡眠、Windows/Linux、性能/RSS。
- `EventBatch` 字段为 `pub(super)` 是父 flush 直接借出 `events` slice 与测试断言两列长度所必需；不新增 getter/wrapper。
- 若冻结后发现 runner 缺陷：保留失败日志与 `-01` 旧物，独立勘误后重冻，不修饰旧证据。