# Implementation Plan: 元素响应构造与 outline/automation 文本视图职责归位

**Feature**: `specs/077-elements-text-views/spec.md`
**Branch**: `feature/refactor-077-elements-text-views`
**Baseline**: `c2e52663a7d5cc0ee03b39333909329c3ded3ed6`
**Candidate**: C173 `crates/screenpipe-engine/src/routes/elements.rs`（局部切片）

## Technical Context

- 语言/工具链：Rust，stable 1.98（`rustc 1.98.0`、`cargo 1.98.0`），`--offline --locked`。
- 目标 crate：`screenpipe-engine`；测试命令 `cargo test --offline --locked -p screenpipe-engine --lib routes::elements:: -- --test-threads=1`。
- 构建缓存：复用 `.claude/worktrees/feature+atomic-text-writer/target` 与本机 ORT 缓存；sccache 仅允许 `localhost:4229`。
- 隔离：Seatbelt 禁全部网络（仅本地 sccache）、固定 `/tmp/screenpipe-077-sandbox` 的 `HOME`/`TMPDIR`/data、真实 HOME 只读白名单、Keychains 拒绝；不启动 App/engine、不读真实录制/凭据。
- 产品文件：父 `crates/screenpipe-engine/src/routes/elements.rs`（1618 行，blob `9bba5bb8f523e69318116a908536507fa5a6061a`）；子新增 `crates/screenpipe-engine/src/routes/elements/element_views.rs`。
- 无 Cargo/依赖/feature/TS/原生改动。

## Constitution Check

- 最小完整改动：只移动原文与必要接线，不新增抽象、不新增测试、不改语义。
- 录制写入与本地数据：本片不触碰采集、数据库写入、索引、同步；只移动 HTTP 响应渲染代码，测试使用既有内存构造。
- 公共接口：HTTP 路由、handler 签名、OAS 注册与响应字节不变；crate 内类型路径通过重导出保持。
- 证据与提交：两 Task 分步 commit；冻结后不改证据；失败物保留 superseded。
- 隐私/授权：不读取真实用户数据、不请求外部服务。

无违反项。

## Phase 0 — 调查结论

1. `routes/elements.rs` 的 80-773 行是连续生产块：响应结构 + `From<Element>` + outline/automation 全部 helper/常量；774 行开始 `search_elements`，849 行 `get_frame_elements`，926-1613 为测试模块，1615 行起为 `FrameElementsQuery`。
2. 全仓 `git grep` 确认 `ElementResponse`、`ElementState`、`BoundsResponse`、`ElementsListResponse`、`PaginationResponse`、`parse_element_state`、`wants_outline`/`wants_automation`、outline/automation helper 与常量在 `elements.rs` 之外无引用；`server.rs` 只引用两个 handler。
3. 测试模块 26 项全部是针对 moved 簇的单元测试（无 router/handler 测试）；因此可整模块迁移，不需要新增测试或改写断言。`dump_token_samples` 为 `#[ignore]`，`automation_view_exact_token_eval_*` 在普通测试中使用既有 `tiktoken-rs` 依赖。
4. 迁移后父 handler 仍需 6 个 helper 与 3 个响应类型；其余 4 个 helper 仅子模块内部使用。

## Phase 1 — 设计

### 文件结构

| 路径 | 变化 | 责任 |
|---|---|---|
| `crates/screenpipe-engine/src/routes/elements.rs` | 删 80-773 与 926-1613；导入收窄；新增 `mod element_views;` 与两组接线 | 查询类型、`default_limit`、两个 handler、`FrameElementsQuery` |
| `crates/screenpipe-engine/src/routes/elements/element_views.rs` | 新增 | 响应结构、`From<Element>`、outline/automation 文本视图与 26 项测试 |

### 接口

- 子模块私有，无新增 `pub`/`pub(crate)` 名。
- 父模块 `pub(crate) use element_views::{wants_automation, wants_outline, BoundsResponse, ElementResponse, ElementState, ElementsListResponse, PaginationResponse};`：保持 5 个类型的 crate 内路径与 2 个既有 `pub(crate)` 判定函数路径。
- 父模块私有 `use element_views::{automation_context_response, elements_outline_response, prefers_automation, wants_preferred};`；对应子项提升为 `pub(super)`（4 个）。
- 子测试：`use super::*;` 覆盖 moved 项；显式 `use screenpipe_db::{Element, ElementSource};`。

### 测试合同

- 迁移前：`routes::elements::tests::{26 名}`，25 passed、1 ignored（`dump_token_samples`）。
- 迁移后：`routes::elements::element_views::tests::{同 26 名}`，25 passed、1 ignored、0 failed。
- 前后名单逐项映射，短名、排序、ignored 例外不变；不新增/删除/重命名测试。

### 迁移机制

runner 从基线机械构造：

1. 父 = 基线去掉 `[MOVE_START, MOVE_END)`（`#[derive(OaSchema, Serialize)] pub(crate) struct ElementResponse` 至 `search_elements` 文档前）与 `[TEST_START, TEST_END)`（`#[cfg(test)] mod tests` 至 `FrameElementsQuery` 前），再做 3 处 import 收窄与接线插入。
2. 子 = 文件头 + 中文模块文档 + 固定 imports + 迁出生产块（4 处 `pub(super)`）+ 迁出测试模块（测试导入补 `screenpipe_db`）。
3. 可逆性：撤销接线与 import 收窄、按锚点装回两个块应逐字节回到基线；撤销 `pub(super)` 与测试导入应逐字节回到原始子块。

## Phase 2 — 实施顺序

1. T001：写 runner；`self-check`（可逆性、26 名单、ignored、伪造输出拒绝）→ `preflight`（基线 26 声明）→ `freeze`（一次 manifest/names）→ 正式 `before` → `audit-log`；立即独立 commit。
2. T002：`write`（从 manifest 机械写父/子）→ `verify`（逐字节/固定文件/diff 边界）→ `after`（26 声明、25 passed、1 ignored）→ `audit-log before/after` → `git diff --check`/`git status -uall`；立即独立 commit。
3. 本地 `--no-ff` 合并到 `Master-2`，核双父/tree/merge-tree/精确路径与主 checkout WIP；移除 worktree、保留分支；独立登记 queue/README/HANDOFF/集成记录。

## 风险与未覆盖

- 未启动 App/engine 或真实 HTTP；OAS 注册与响应字节只由编译与既有单测间接保证。
- 未运行 ignored 的 token harness；未测真实数据库、Windows/Linux、性能/RSS。
- 移动 `ElementResponse` 等 type 的 Rust 路径不影响 oasgen schema 名（按 struct 标识符生成），但本片不做运行时 `/openapi.json` 断言。
- 若冻结后发现 runner 缺陷：保留失败日志与 `-01` 旧物，独立勘误后重冻，不修饰旧证据。