# Feature Specification: 非图片帧端点职责归位

**Feature Branch**: `feature/refactor-093-frames-meta`
**Created**: 2026-11-27
**Status**: Draft
**Input**: 039 整轮代码重构实施；C174 仅处理 next-valid/metadata/文本响应类型，不改变行为。

## Baseline & Scope

- **代码基线**：`fdd98163598ebec3daca98b91fa546d3e6127df9`（本地 `Master-2`，092 登记后）；`crates/screenpipe-engine/src/routes/frames.rs` 为 292 行、blob `385eb5b9ab692387b7402dbcb89c314978421cef`；四个既有子模块保持基线字节。
- **所属阶段**：本地全开放版的工程结构整理；候选 C174 的第六个局部切片（075/088/091/092）。
- **覆盖模块**：`screenpipe-engine` 非图片帧端点——next-valid、metadata、OCR 文本响应/查询类型与两个默认值辅助。
- **来源与前序规格**：039 历史研究 `14b02b63481333ee5e86ba80f3468052b4eec810`、总控 C174；沿用私有子模块布局。
- **已确认决定**：保持行为的机械迁移、隔离合成测试、逐 Task 本地提交与验收后本地 no-ff 集成已有整轮授权。
- **待定事项**：无行为决策；精确行界、import 收缩和检查入口由 plan/manifest 固定。
- **非目标**：不迁移权限/隐私 helper、`serve_file`、两条 re-export 或四个既有子模块；不改默认方向/limit、历史窗口跳过、文件存在性规则、错误文案、类型字段或 serde 属性；不增加依赖、外部能力或用户配置；不关闭 C174 整候选、043 或 039 整轮。不执行真实帧查询、数据库、录制、App native；不 push、安装、发布或删除 worktree。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 既有非图片帧接口兼容 (Priority: P1)

前端 deep link、时间线跳过失效帧、OCR 文本端点与外部客户端，在类型与 handler 移动后仍得到相同的响应、默认值与错误状态，不需要改变调用方。

**Why this priority**: 这些端点决定 deep link 解析与时间线在坏帧上的可用性；默认方向/limit、历史窗口与错误 JSON 的任何变化都会改变前端行为。

**Independent Test**: 使用隔离合成测试对同一合同在迁移前后执行同组 13 项，并比对生产代码原文与调用方。

**Acceptance Scenarios**:

1. **Given** 一个失效帧，**When** 请求 next-valid，**Then** 保留 forward/backward 默认、limit 50、历史窗口跳过与文件存在性规则。
2. **Given** 一个有效帧 id，**When** 请求 metadata，**Then** 返回时间戳；不存在/数据库错误仍返回原有 404/500 JSON。
3. **Given** `FrameTextQuery`，**When** 序列化/反序列化，**Then** `query` 字段与 derive 原样保留。
4. **Given** 受限历史窗口，**When** 请求 metadata，**Then** 仍先执行既有 `require_frame_history_access`。

### Edge Cases

- 方向字符串大小写仍经 `to_lowercase() != "backward"` 判定。
- 数据库错误仍带 frame_id 与错误文案；无有效帧仍返回 `checked_count`。
- `FrameTextResponse` 的 `TextPosition` 字段与 `FrameTextQuery` 的 `Option<String>` 原样保留。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 保留所有既有调用点、参数、返回类型与行为；`server.rs` 与 `ocr.rs` 源码无需改变。
- **FR-002**: 非图片帧端点类型/handler 与默认值辅助集中归属一个私有 Module；权限/文件服务与既有子模块仍由父文件管理，不增加转发层或重复实现。
- **FR-003**: 生产代码仅机械迁移；保留默认值、历史窗口、文件检查、错误文案与 serde 属性，不顺手修复。
- **FR-004**: 原 13 项测试声明逐项保留且迁移前后均实际运行；测试不迁移、全名不变，精确名称和数量在 plan/manifest 固定，禁止 0 tests 假通过。
- **FR-005**: 仅临时数据目录与合成输入；无外网和真实 HOME/Keychains 访问，不运行真实帧查询、数据库、OS 授权或 App native；缺任何必需验证则不完成。
- **FR-006**: 固定完整基线、原文和调用方；逐 Task 提交，记录失败/未运行及真实集成，不改写历史证据或放大局部状态。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 公共调用 | server.rs 注册两个 handler；ocr.rs 用两个文本类型 | 完全保留 | 父级五名字 `pub use` |
| 非图片端点 | frames.rs 109–251 行 | 集中到私有 `meta` Module | 原文只允许文件头/import/wiring |
| 权限/文件服务 | 父私有 helper、`serve_file` | 原位保留 | 子模块 `use super::` |
| 既有子模块 | frame_media/ocr/context/data | 原位保留 | 字节不变 |
| 测试保护 | 13 项声明（12 run + 1 ignored） | 同组前后回归 | 不替换成真实业务或平台证明 |

### Migration & Recovery Boundaries

- **保留与迁移**：无用户数据、配置文件、公开导入迁移；HTTP 响应与默认值不变。
- **恢复要求**：现有非图片帧请求不变；失败不修改历史提交或用户数据。
- **数据保护**：不得查询或改写真实帧、数据库、凭据或运行数据；所有写入限本片文件。
- **安全边界**：调用方认证、OS 授权、暂停/过滤、PII 释放、单 writer 与磁盘完整性合同均不变。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 原有 next-valid/metadata/文本类型与权限检查的合成兼容检查前后均通过，错误、顺序与字段无回归。
- **SC-002**: 维护者可在一个职责归属中找到非图片帧端点；父级只保留 `mod`/`pub use` 与共享 helper，无重复逻辑或调用方迁移。
- **SC-003**: 所有本片必需检查都有可复验命令、精确测试名单、退出状态、隔离条件和代码版本；失败及未运行不算通过。
- **SC-004**: 实际产品提交与本地集成可追溯；总控只登记已完成的 C174 局部，不宣称 039 整轮完成。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md` 与 `evidence/`，原始日志独占创建、不覆盖。
- **对应关系**：FR001/002/006 → 全文迁移及调用方固定检查；FR003/004 → 同组前后精确合同测试；FR005 → 显式环境/沙箱及临时 fixture。
- **环境要求**：已有缓存、离线锁定依赖、临时 HOME/数据根；不把合成通过当真实帧查询或 App native 证明。
- **完成条件**：必需检查全部通过，记录版本、命令和结果；failed、blocked、not-run 不由任务勾选替代。

## Assumptions

- 当前源码是唯一搬移来源；不从历史研究复制实现，不为减少文件行数强拆。
- 非图片端点没有专属测试；本片以编译期类型检查、父子全文逐字节与调用方 re-export 解析作为行为证据，并在 acceptance 明示未覆盖范围。
- 无关键行为未知，跳过 clarify；隔离可行性须实际验证，失败不得放宽保护继续。
- 非图片帧端点可与权限 helper/文件服务分离，本片只改善内部 Locality，不宣称公共 Interface 缩小或 Depth 增长。