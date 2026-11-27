# Implementation Plan: UI tree walker 指标职责归位

**Feature**: `specs/083-ui-tree-walker/spec.md`
**Branch**: `feature/refactor-083-ui-tree-walker`
**Baseline**: `18d125954b0c7969acaaad0840c60732fd426334`
**Candidate**: C187 `crates/screenpipe-engine/src/ui_recorder.rs`（局部切片）

## Technical Context

- 语言/工具链：Rust stable 1.98，`--offline --locked`。
- 目标 crate：`screenpipe-engine`；测试命令 `cargo test --offline --locked -p screenpipe-engine --lib ui_recorder:: -- --test-threads=1`。
- 构建缓存：复用 `.claude/worktrees/feature+atomic-text-writer/target` 与本机 ORT 缓存；sccache 仅允许 `localhost:4229`。
- 隔离：Seatbelt 禁全部网络、固定 `/tmp/screenpipe-083-sandbox` 的 `HOME`/`TMPDIR`/data、真实 HOME 只读白名单、Keychains 拒绝；不启动 App/engine、不读真实录制/凭据。
- 产品文件：父 `crates/screenpipe-engine/src/ui_recorder.rs`（2115 行，blob `a6d7d8481bbf094cabdd6c953718b7664c985b6f`）；子新增 `crates/screenpipe-engine/src/ui_recorder/tree_walker.rs`。
- 固定外部调用方：`crates/screenpipe-engine/src/event_driven_capture.rs`（3654-3758）与 `crates/screenpipe-engine/src/routes/health.rs`（26、1231）不改。
- 无 Cargo/依赖/feature/TS/原生改动。

## Constitution Check

- 最小完整改动：只移动原文、3 项测试与必要接线；不新增抽象、测试、getter 或 wrapper，不改语义。
- 录制写入与本地数据：指标只读累计规则逐字保留；不触碰采集、DB 写入、单 writer、授权或暂停/过滤。
- 公共接口：两个 `pub` 类型与两个 `pub` 函数经父 `pub use` 保持 `crate::ui_recorder::*` 路径；子模块私有，零新增公共名。
- 证据与提交：两 Task 分步 commit；冻结后不改证据；失败物保留 superseded。
- 隐私/授权：不读取真实用户数据、不请求外部服务；日志文案与遥测结构逐字保留。

无违反项。

## Phase 0 — 调查结论

1. 生产区为 196-396 行（201 行含末尾空行）：快照 struct（17 字段）、结果 enum（6 变体）、私有累计器（16 字段 + `snapshot()`）、全局 `LazyLock<Mutex<..>>`、`record_tree_walk` 与 `tree_walker_snapshot`；无 import 依赖，`std::sync` 全限定。
2. 3 项测试为父 `tests` 模块尾部 1977-2114 行，前接 `apply` 助手（1977-2012）；`apply` 与 `record_tree_walk` 是手抄同构逻辑，测试刻意不碰全局静态以避免并发。测试只引用 `TreeWalkerAccumulator`、`TreeWalkOutcome`，不引用父其他项。
3. 父 `tests` 模块其余 14 项（含 `UiRecorderHandle` Send/关闭/通道测试）不引用 tree walker；`test_handle_is_send` 是迁移前最后一项保留测试。
4. 公共路径调用方：`event_driven_capture.rs` 用 `crate::ui_recorder::record_tree_walk`/`TreeWalkOutcome`；`routes/health.rs` 用 `crate::ui_recorder::{tree_walker_snapshot, TreeWalkerSnapshot}`。全仓无 `ui_recorder::tree_walker::*` 既有路径，故子模块可私有。
5. 测试集合：迁移前 65 = 父 52（15 event_batch + 20 trigger + 17 tests）+ scroll 13；迁移后 65 = 父 49（15 + 20 + 14）+ tree_walker 3 + scroll 13；3 项 moved 只加模块前缀，0 ignored。
6. 无两条外部 caller 之外的跨文件引用；`screenpipe_a11y` 依赖不在本片范围内。

## Phase 1 — 设计

### 文件结构

| 路径 | 变化 | 责任 |
|---|---|---|
| `crates/screenpipe-engine/src/ui_recorder.rs` | 删生产区与 3 项测试；新增 `mod tree_walker;` + 一条 `pub use` | 配置、热循环、状态/worker、触发判定、滚动 burst、其余 49 项测试 |
| `crates/screenpipe-engine/src/ui_recorder/tree_walker.rs` | 新增 | 快照类型、结果枚举、累计器、全局静态、读写入口、3 项单元测试 |

### 接口

- 子模块私有；内部 4 个公共名保持 `pub`，累计器/静态维持私有；零可见性改动、零 `pub(super)`/`pub(crate)`。
- 父接线（插在 `use flush::flush_batch;` 后）：
  ```rust
  mod tree_walker;
  pub use tree_walker::{record_tree_walk, tree_walker_snapshot, TreeWalkOutcome, TreeWalkerSnapshot};
  ```
- 子模块无 import（生产代码使用全限定 `std::sync::*`；测试 `use super::*;`）。
- 子文件 = 文件头 + 中文模块文档 + 生产原文 196-396 + `#[cfg(test)] mod tests`（`use super::*;` + 原文 1977-2114）。

### 测试合同

- 迁移前：`ui_recorder::tests::{17 名}`，其中末 3 项为 moved；0 ignored。
- 迁移后：父 `ui_recorder::tests::{14 名}` + 子 `ui_recorder::tree_walker::tests::{同 3 名}`；0 ignored。
- 前后均 65 项声明、65 passed、0 failed；`names.json` 冻结 3 条 before/after 映射与 62 项同名，名单排序后写入。

### 迁移机制

runner 从基线机械构造（不改测试正文）：

1. 父 = 基线删 `[生产区)`；删 `[空行 + moved 测试)`；在 `use flush::flush_batch;` 后插入接线。
2. 子 = 文件头 + 中文模块文档 + 生产原文 + `#[cfg(test)] mod tests { use super::*; }` 包裹的测试原文。
3. 可逆性：撤销接线、剥掉 `tests` 模块壳并装回两段原文，应逐字节回到基线；子生产/测试必须逐字节等于基线切片。runner 在 `verify_baseline`/`verify_manifest` 断言 worktree 根与当前分支，拒绝在错误 cwd 写文件。
4. 伪造输出拒绝覆盖：空跑、错名、乱序、重复、缺行、伪 passed/ignored、迁移映射漂移。

## Phase 2 — 实施顺序

1. T001：写 runner；`self-check`（可逆性、65 前后名单映射、0 ignored、伪造输出拒绝）→ `preflight`（基线 65 声明）→ `freeze`（一次 manifest/names）→ 正式 `before` → `audit-log before`；立即独立 commit。
2. T002：`write` → `verify`（逐字节/固定文件/diff 边界）→ `after`（65 声明、3 项新前缀）→ `audit-log after` → `git diff --check`/`git status -uall`；立即独立 commit。
3. 本地 `--no-ff` 合并到 `Master-2`，核双父/tree/精确路径与主 checkout WIP；移除 worktree、保留分支；独立登记 queue/README/HANDOFF/集成记录。

## 风险与未覆盖

- 未启动 App/engine，未执行真实 AX 遍历或 `/health` 请求；累计与快照语义只由既有 3 项测试与编译保证。
- 未覆盖权限/显示/睡眠、Windows/Linux、真实遥测消费者、性能/RSS。
- `apply` 助手与 `record_tree_walk` 的重复逻辑随原文迁入；本片不合并，避免“移动”变成语义重构。
- 若冻结后发现 runner 缺陷：保留失败日志与 `-01` 旧物，独立勘误后重冻，不修饰旧证据。