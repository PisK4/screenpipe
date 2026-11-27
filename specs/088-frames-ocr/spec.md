# Feature Specification: 帧 OCR 职责归位

**Feature Branch**: `feature/refactor-088-frames-ocr`
**Created**: 2026-11-27
**Status**: Draft
**Input**: 039 整轮代码重构实施；C174 仅处理已有按需帧 OCR 职责，不改变行为。

## Baseline & Scope

- **代码基线**：`a3d5c17a8287a553c4ba8e0baa633963b1e7a3ca`（本地 `Master-2`）；`crates/screenpipe-engine/src/routes/frames.rs` 为 1335 行、blob `1bc46a2473bc5b436f76596f92f1b7ee98b31382`；`routes/frames/frame_media.rs` blob `610907a113b8520c52beb023f3b906ef80baf6a9`。
- **所属阶段**：本地全开放版的工程结构整理；候选 C174 的第二个局部切片。
- **覆盖模块**：`screenpipe-engine` 中按需帧 OCR 的查询类型、文本/OCR handler、inflight 诊断、OCR 执行与持久化，以及对应 2 项合成测试。
- **来源与前序规格**：039 历史研究 `14b02b63481333ee5e86ba80f3468052b4eec810`、总控 C174；075 已把预览/缩略图/媒体簇迁入私有 `frames/frame_media.rs`，本片只处理剩余 OCR 簇。
- **已确认决定**：保持行为的机械迁移、隔离合成测试、逐 Task 本地提交与验收后本地 no-ff 集成已有整轮授权。
- **待定事项**：无行为决策；精确行界、import 收缩和检查入口由 plan/manifest 固定。
- **非目标**：不迁移 `get_frame_data`、权限 helper、其他帧 handler、`serve_file`、`FrameTextResponse`/`FrameTextQuery`、`frame_media` 与 11 项媒体测试；不统一 handler、不修历史容错行为、不增加依赖、外部能力或用户配置；不关闭 C174 整候选、075 或 039 整轮。不执行真实 OCR/ffmpeg/截图/命令/App native；不 push、安装、发布或删除 worktree。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 既有帧文本与按需 OCR 接口兼容 (Priority: P1)

设置页、搜索验证与客户端在内部职责移动后仍获得相同的文本位置、OCR 结果、错误与持久化行为，不需要迁移导入或学习新的路由。

**Why this priority**: 文本位置合并、a11y 回退、OCR 信号量、inflight 计数与持久化开关中任何细微变化都会改变既有接口结果；本片只改善维护时的职责集中。

**Independent Test**: 使用临时数据、内存 SQLite 与既有合成路由/数据库测试，对同一合同在迁移前后执行同组测试，并比对生产代码原文与全部调用方。

**Acceptance Scenarios**:

1. **Given** 一个已有 OCR 数据的 frame，**When** GET 文本或 POST OCR，**Then** 返回与迁移前相同的文本位置与 frame_id，不重复执行 OCR。
2. **Given** 无 OCR 但有无障碍树，**When** GET 文本，**Then** 保留链接节点合并、查询过滤与全量回退行为。
3. **Given** 需要生成 OCR，**When** 处理快照/视频帧，**Then** 保留共享 OCR 信号量、inflight 计数、macOS/Windows/其他平台分支与错误文案。
4. **Given** `persist=false/true`，**When** 生成 OCR，**Then** 只读调用不改 canonical 文本/搜索索引，显式持久化调用写入 OCR 文本；两项既有测试继续覆盖。

### Edge Cases

- 帧不存在、数据库读取失败、快照打开失败、视频抽帧失败、spawn_blocking 失败：现有状态码与错误 JSON 不变。
- OCR 返回空文本、非法 JSON、空 blocks、重复请求、已有缓存：现有 `unwrap_or_default`/提前返回不变。
- 视频帧的 `-q:v 2` 质量参数与 `persist` 默认 true 不变；不修正历史注释或行为。
- Windows/非 macOS/非 Windows 分支只编译，不执行真实 OCR；macOS 测试仅使用内存数据库与合成数据。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 保留所有既有公开 handler、查询/响应类型路径和调用顺序；调用方源码无需改变。
- **FR-002**: 按需 OCR 的查询类型、两个 handler、inflight 诊断、执行与持久化集中归属一个私有 Module；父级保留共享响应类型、权限 helper 与 `serve_file`，不增加转发层或重复实现。
- **FR-003**: 保留全部文本合并/回退、OCR 信号量/inflight、平台分支、持久化与错误行为；生产代码仅机械迁移，不顺手修复。
- **FR-004**: 原 13 项声明测试逐项保留；其中 2 项 OCR 测试随职责迁入子模块并只增加 `ocr::` 前缀，11 项媒体测试与 1 项 ignored benchmark 全名不变；迁移前后均实际运行，禁止 0 tests 假通过。
- **FR-005**: 仅临时数据、内存 SQLite 及合成路由；无外网和真实 HOME/Keychains 访问，不运行真实 OCR/ffmpeg/命令/OS 授权或 App native；缺任何必需验证则不完成。
- **FR-006**: 固定完整基线、原文和调用方；逐 Task 提交，记录失败/未运行及真实集成，不改写历史证据或放大局部状态。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 公共路由 | `server.rs` 的 GET/POST `/frames/:id/text` 与 `/ocr` | 完全保留 | `pub use` 保持 `routes::frames::*` 路径 |
| OCR 生产簇 | 原文件 818–1174 行，357 行 | 集中到私有 `frames/ocr` Module | 原文只允许新增文件头/import |
| OCR 测试 | 父 `ocr_tests` 2 项 | 随职责迁入子模块 | 只增加 `ocr::` 前缀，断言不变 |
| 共享边界 | `FrameTextResponse`/`FrameTextQuery`、权限 helper、`serve_file`、`frame_media` 11 项 | 原位保留 | 不复制、不改行为 |
| 测试保护 | `routes::frames::` 13 项声明（12 可运行 + 1 ignored） | 同组前后回归 | 不替换成真实 OCR/平台证明 |

### Migration & Recovery Boundaries

- **保留与迁移**：无用户数据、配置、公开导入迁移。
- **恢复要求**：现有错误与清理行为不变；失败不修改历史提交、migration 或用户目录。
- **数据保护**：不得查询或改写真实录制库、凭据或已执行 migration；所有写入限内存 SQLite 和本片文件。
- **安全边界**：调用方认证、OS 授权、暂停/过滤、PII 释放、单 writer 与磁盘完整性合同均不变。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 原有文本/OCR 接口与持久化开关的全部合成兼容检查前后均通过，文本合并、回退、错误和 inflight 约束无回归。
- **SC-002**: 维护者可在一个职责归属中找到按需 OCR 实现与专属测试；父级只保留共享响应类型、权限 helper、`serve_file` 与路由 re-export，无重复逻辑。
- **SC-003**: 所有本片必需检查都有可复验命令、精确测试名单、退出状态、隔离条件和代码版本；失败及未运行不算通过。
- **SC-004**: 实际产品提交与本地集成可追溯；总控只登记已完成的 C174 局部，不宣称 039 整轮完成。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md` 与 `evidence/`，原始日志独占创建、不覆盖。
- **对应关系**：FR001/002/006 → 全文迁移及调用方固定检查；FR003/004 → 同组前后精确合同测试；FR005 → 显式环境/沙箱及临时 fixture。
- **环境要求**：已有缓存、离线锁定依赖、临时 HOME/数据根、内存 SQLite；不把合成通过当真实 OCR/ffmpeg、Windows/Linux 或 App native 证明。
- **完成条件**：必需检查全部通过，记录版本、命令和结果；failed、blocked、not-run 不由任务勾选替代。

## Assumptions

- 当前源码是唯一搬移来源；不从历史研究复制实现，不为减少文件行数强拆。
- 无关键行为未知，跳过 clarify；隔离可行性须实际验证，失败不得放宽保护继续。
- OCR 与帧媒体已实际分流，本片只改善内部 Locality，不宣称公共 Interface 缩小或 Depth 增长。