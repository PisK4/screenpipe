# Feature Specification: 元素响应构造与 outline/automation 文本视图职责归位

**Feature Branch**: `feature/refactor-077-elements-text-views`
**Created**: 2026-11-27
**Status**: Ready for implementation
**Baseline**: `c2e52663a7d5cc0ee03b39333909329c3ded3ed6`（本地 `Master-2`）
**Candidate**: C173 `crates/screenpipe-engine/src/routes/elements.rs`（局部切片）

## Context

`routes/elements.rs` 同时承担元素查询参数、响应结构、数据库行转换、`format=outline` 文本视图、`format=automation` 文本视图、两个 HTTP handler 与全部单元测试。响应结构与两种文本视图是文件内一段连续、自包含的深 Module：它把数据库 `Element` 行转换为 `ElementResponse`（含 `ElementState` 解析），并把元素列表渲染为面向 LLM 的缩进树或自动操作上下文；26 项单元测试全部针对这一簇。

把这一簇及其测试原文迁入私有子模块 `routes/elements/element_views.rs`，可以在不改行为、HTTP 接口、OAS 注册、handler 与调用方的前提下获得明确的可发现性与修改局部性。本规格只覆盖这一局部切片，不关闭 C173 完整候选或 039 整轮。

## User Scenarios & Testing

### User Story 1 — 维护者能在单一位置理解和修改元素输出格式 (Priority: P1)

维护者调查 outline 的截断/去重/转义、automation 的 ref/key/actions/state 渲染、密码脱敏、token 体积或 `ElementResponse` 的 state 解析时，能在 `routes/elements/element_views.rs` 找到响应结构、`From<Element>`、两种文本视图、全部辅助函数与 26 项测试；`routes/elements.rs` 保留查询类型、`default_limit`、两个 handler 与 `FrameElementsQuery`。HTTP 输出、OAS schema 名、handler 调用顺序与错误处理不变。

**Why this priority**: outline/automation 是 `search_elements` 与 `get_frame_elements` 的核心输出路径，包含截断上限、去重、转义、稳定 key、密码脱敏与 token 合同；把实现与全部测试放在同一私有模块是最小的结构收益。

**Independent Test**: 在基线源上冻结完整父/子目标与 `routes::elements::` 的 26 项声明（25 passed / 1 ignored）；迁移后全部 26 项只改变模块路径为 `routes::elements::element_views::tests::…`，短名、断言、顺序与结果不变；父/子逐字节等于冻结目标，固定文件无漂移。

**Acceptance Scenarios**:

1. **Given** 迁移后的工作区，**When** 运行 `cargo test --offline --locked -p screenpipe-engine --lib routes::elements:: -- --test-threads=1`，**Then** 恰有 26 项声明、25 passed、1 ignored、0 failed；ignored 恰为 `dump_token_samples`，其余 25 项只改变模块前缀。
2. **Given** 迁移后的父文件，**When** 阅读两个 handler，**Then** 它们仍通过同一 `wants_outline`/`wants_automation`/`wants_preferred`/`prefers_automation` 判定和 `elements_outline_response`/`automation_context_response` 渲染，调用顺序、参数、`#[oasgen]` 属性与错误路径不变。
3. **Given** 迁移后的子文件与父模块，**When** 检查可见性，**Then** 子模块私有；5 个 `pub(crate)` 类型与 2 个 `pub(crate)` 判定函数经父模块 `pub(crate) use` 保持原路径，4 个跨层 helper 只提升为 `pub(super)`，不新增公共名、依赖、配置或 caller 改动。

### Edge Cases

- 测试模块位于父文件中部，其后还有 `FrameElementsQuery` 定义；迁移后父文件保留该结构，handler 引用顺序不变。
- `ElementResponse`、`BoundsResponse`、`ElementState`、`ElementsListResponse`、`PaginationResponse` 与 `impl From<Element>` 一起迁入子模块，`ElementState` 的 JSON 解析（`is_enabled` 取反）随 `parse_element_state` 同迁；父模块只通过 `pub(crate) use` 保持类型路径。
- `wants_outline`/`wants_automation` 当前为 `pub(crate)` 且全仓无外部调用者；保持原可见性并由父模块重导出，避免无谓收窄。`wants_preferred`/`prefers_automation`/`elements_outline_response`/`automation_context_response` 需要父 handler 调用，提升为 `pub(super)`。
- 子测试模块原 `use super::*` 现在覆盖子模块内的响应结构与渲染 helper；测试另显式导入 `screenpipe_db::{Element, ElementSource}`，不依赖父模块的私有导入。
- `automation_view_exact_token_eval_preserves_actions_with_major_savings` 在普通测试中使用 `tiktoken_rs`；`dump_token_samples` 保持 `#[ignore]`，只迁移定义，不在本片运行，也不写真实数据。
- 本簇不含 `cfg(target_os)` 分支，26 项声明全平台可编译；本片只在 macOS 实跑。

## Requirements

### Functional Requirements

- **FR-001**: 将 `routes/elements.rs` 第 80-773 行的连续块原文迁入新建私有 `crates/screenpipe-engine/src/routes/elements/element_views.rs`：`ElementResponse`、`BoundsResponse`、`ElementState`、`parse_element_state`、`PaginationResponse`、`ElementsListResponse`、`impl From<Element> for ElementResponse`、`OUTLINE_*` 常量与 `wants_outline`/`wants_automation`/`wants_preferred`/`prefers_automation`/`outline_clip`/`elements_outline_text`/`elements_outline_response`、`AUTOMATION_*` 常量与 `property_value`/`property_bool`/`normalized_key_part`/`automation_name`/`automation_actions`/`key_material`/`short_sha256`/`automation_context_text`/`automation_context_response`。
- **FR-002**: 将第 926-1613 行的完整 `#[cfg(test)] mod tests` 原文迁入子模块；26 项测试（25 常规 + `#[ignore] dump_token_samples`）保持同名、同断言、同顺序，仅增加 `element_views::` 模块前缀。
- **FR-003**: 父文件只新增 `mod element_views;`、两组 `use`/`pub(crate) use` 接线，并收窄迁走后不再使用的导入（删除 `sha2` 与 `Element`，`Serialize` 收窄为 `Deserialize`）；`ElementsQuery`、`default_limit`、`search_elements`、`get_frame_elements`、`FrameElementsQuery` 与其余 import 保持原位，正文不改。
- **FR-004**: 保持行为与语义：outline 的 200 行上限、120 字符截断、相邻去重、按帧分组、off-screen/state 内联、引号与换行转义；automation 的 250 行上限、100 字符截断、ref/key 生成、重复 key 歧义标记、actions/state/bounds 渲染与密码脱敏；`From<Element>` 的字段映射与 state 解析均不变。除可见性关键字、导入与模块路径外不修改正文。
- **FR-005**: 不修改 `server.rs`、`routes/mod.rs`、`response_format.rs`、`time.rs`、HTTP handler 签名、`#[oasgen]` 属性、Cargo 依赖/feature、TS 绑定或任何 caller；不新增公共名。
- **FR-006**: 创建可复跑 runner：从基线生成并冻结完整父/子目标、26 项前后全名与 ignored 例外、固定文件哈希；迁移后逐字节验证目标，并审计测试日志（25 passed、1 ignored、0 failed）。

## Success Criteria

- **SC-001**: 迁移后过滤集合恰为 26 项声明、25 passed、1 ignored、0 failed；前后短名集合一致，全部 26 项改变模块路径，ignored 仅 `dump_token_samples`。
- **SC-002**: 父/子文件逐字节等于冻结目标；父文件不再包含冻结的响应结构、文本视图、state 解析与测试模块，子文件包含全部迁出正文与 26 项测试。
- **SC-003**: 固定文件集合（engine 源码/测试/Cargo 与旧 specs 证据）无漂移；产品 diff 仅父/子两路径，`git diff --check` 通过。
- **SC-004**: 本片独立 commit、`--no-ff` 集成与总账登记完整；C173 顶层状态不提升，039 不关闭。

## Key Entities

- **父模块**：`crates/screenpipe-engine/src/routes/elements.rs`，保留查询类型、`default_limit`、两个 handler、`FrameElementsQuery` 与接线。
- **子模块**：`crates/screenpipe-engine/src/routes/elements/element_views.rs`，私有，拥有响应结构、行转换、两种文本视图与 26 项测试。
- **冻结合同**：完整父/子目标、26 项测试前后全名、1 项 ignored、4 个 `pub(super)`、5 类型 + 2 函数重导出、固定文件哈希。