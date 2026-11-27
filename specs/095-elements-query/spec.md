# Feature Specification: 元素查询端点职责归位

**Feature Branch**: `feature/refactor-095-elements-query`
**Created**: 2026-11-27
**Status**: Draft
**Input**: 039 整轮代码重构实施；C173 的查询/handler 局部，不改变行为。

## Baseline & Scope

- **代码基线**：`b928b80432ec2b838dcb92aeffdb9befc8c14e44`（本地 `Master-2`，094 登记后）；`crates/screenpipe-engine/src/routes/elements.rs` 为 255 行、blob `9120ae91a9d8e1cdf512e151f38547091fe8fa02`；`elements/element_views.rs` 保持基线字节。
- **所属阶段**：本地全开放版的工程结构整理；候选 C173 的第二个局部切片（077 之后）。
- **覆盖模块**：`screenpipe-engine` 元素查询 HTTP handler——`ElementsQuery`/`FrameElementsQuery`、`search_elements`、`get_frame_elements` 与 `default_limit`。
- **来源与前序规格**：039 历史研究 `14b02b63481333ee5e86ba80f3468052b4eec810`、总控 C173；沿用私有子模块布局。
- **已确认决定**：保持行为的机械迁移、隔离合成测试、逐 Task 本地提交与验收后本地 no-ff 集成已有整轮授权。
- **待定事项**：无行为决策；精确行界、import 收缩和检查入口由 plan/manifest 固定。
- **非目标**：不改查询参数默认值、格式协商、历史窗口裁剪、数据库调用、错误 JSON 或渲染输出；不改 `element_views.rs`、父级 re-export 或 `server.rs`；不增加依赖、外部能力或用户配置；不关闭 C173 整候选、043 或 039 整轮。不执行真实 `/elements` 请求、数据库、录制、App native；不 push、安装、发布或删除 worktree。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 既有元素查询接口兼容 (Priority: P1)

前端元素搜索、帧元素树与 `format=json|csv|tsv|outline|automation|preferred` 客户端，在 handler 迁移后仍得到相同的参数默认值、过滤结果、错误状态与渲染格式。

**Why this priority**: 这两个端点是元素浏览与 LLM 上下文的入口；格式协商与历史窗口裁剪的任何变化都会改变前端与外部客户端输出。

**Independent Test**: 使用隔离合成测试对同一合同在迁移前后执行同组 26 项，并比对生产代码原文与 `server.rs` 路由导入。

**Acceptance Scenarios**:

1. **Given** 省略 `limit`，**When** 调用搜索，**Then** 仍取 50；`format`/`fields`/`on_screen` 语义不变。
2. **Given** 受限历史窗口，**When** 调用帧元素树，**Then** 仍先查时间戳并返回原 403 JSON。
3. **Given** `format=outline`/`automation`/`preferred`，**When** 渲染，**Then** 仍走原判定顺序与响应构造函数。
4. **Given** 数据库错误，**When** 调用任一 handler，**Then** 仍返回 500 `{"error": ...}`。

### Edge Cases

- `preferred` 仍按 `prefers_automation(&state)` 在 automation 与 outline 间选择。
- `search_elements` 仍用 `history_access.clamp_start` 裁剪起始时间。
- 无格式/字段时仍走 `is_passthrough` 的 JSON 透传分支。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 保留所有既有调用点、参数、返回类型与行为；`server.rs` 与 `element_views.rs` 源码无需改变。
- **FR-002**: 两个 handler、两个查询类型与 `default_limit` 集中归属一个私有 Module；父级以 `pub(crate) use` 保留 `elements::{search_elements, get_frame_elements}` 路径，不增加转发层或重复实现。
- **FR-003**: 生产代码仅机械迁移；保留默认值、格式协商顺序、历史窗口裁剪、数据库调用、错误文案与渲染分支，不顺手修复。
- **FR-004**: 原 26 项测试声明逐项保留且迁移前后均实际运行；测试不迁移、全名不变，精确名称和数量在 plan/manifest 固定，禁止 0 tests 假通过。
- **FR-005**: 仅临时数据目录与合成输入；无外网和真实 HOME/Keychains 访问，不运行真实元素查询、数据库、OS 授权或 App native；缺任何必需验证则不完成。
- **FR-006**: 固定完整基线、原文和调用方；逐 Task 提交，记录失败/未运行及真实集成，不改写历史证据或放大局部状态。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 公共调用 | server.rs 导入并注册两个 handler | 完全保留 | 父级 `pub(crate) use query::{...}` |
| 查询端点 | elements.rs 36 行至 EOF（220 行） | 集中到私有 `query` Module | 参数/分支/文案原样 |
| 视图层 | element_views.rs 1391 行、26 项测试 | 原位保留 | 字节不变 |
| 父级装配 | mod element_views + 两组 use | 原位保留 | 只新增 mod query 与 handler re-export |
| 测试保护 | 26 项声明（25 run + 1 ignored） | 同组前后回归 | 不替换成真实业务或平台证明 |

### Migration & Recovery Boundaries

- **保留与迁移**：无用户数据、配置文件、公开导入迁移；HTTP 响应与查询语义不变。
- **恢复要求**：现有元素查询不变；失败不修改历史提交或用户数据。
- **数据保护**：不得查询或改写真实元素、数据库、凭据或运行数据；所有写入限本片文件。
- **安全边界**：调用方认证、OS 授权、暂停/过滤、PII 释放、单 writer 与磁盘完整性合同均不变。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 元素搜索/帧元素树的合成兼容检查前后均通过，默认值、错误与渲染分支无回归。
- **SC-002**: 维护者可在一个职责归属中找到查询端点；父级只保留 `mod`/`use`/re-export，无重复逻辑或调用方迁移。
- **SC-003**: 所有本片必需检查都有可复验命令、精确测试名单、退出状态、隔离条件和代码版本；失败及未运行不算通过。
- **SC-004**: 实际产品提交与本地集成可追溯；总控只登记已完成的 C173 局部，不宣称 039 整轮完成。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md` 与 `evidence/`，原始日志独占创建、不覆盖。
- **对应关系**：FR001/002/006 → 全文迁移及调用方固定检查；FR003/004 → 同组前后精确合同测试；FR005 → 显式环境/沙箱及临时 fixture。
- **环境要求**：已有缓存、离线锁定依赖、临时 HOME/数据根；不把合成通过当真实元素查询或 App native 证明。
- **完成条件**：必需检查全部通过，记录版本、命令和结果；failed、blocked、not-run 不由任务勾选替代。

## Assumptions

- 当前源码是唯一搬移来源；不从历史研究复制实现，不为减少文件行数强拆。
- 元素查询端点没有专属测试；本片以编译期类型检查、父子全文逐字节与 `server.rs` 导入解析、26 项视图测试回归作为行为证据，并在 acceptance 明示未覆盖范围。
- 迁移后父文件成为纯装配层；本片只改善内部 Locality，不宣称公共 Interface 缩小或 Depth 增长。