# Feature Specification: 权限守卫与文件服务职责归位

**Feature Branch**: `feature/refactor-094-frames-access`
**Created**: 2026-11-27
**Status**: Draft
**Input**: 039 整轮代码重构实施；C174 最后一块生产代码——历史/隐私守卫与图片文件服务，不改变行为。

## Baseline & Scope

- **代码基线**：`36337cec99dbdb770bdbf7b3a0d6b6df0afd94ab`（本地 `Master-2`，093 登记后）；`crates/screenpipe-engine/src/routes/frames.rs` 为 149 行、blob `eb7e5ea31e7fcb863d1e668e27ac47012e118fbc`；五个既有子模块保持基线字节。
- **所属阶段**：本地全开放版的工程结构整理；候选 C174 的第八个局部切片（075/088/091/092/093）。
- **覆盖模块**：`screenpipe-engine` 帧路由的历史/隐私守卫与本地图片文件服务。
- **来源与前序规格**：039 历史研究 `14b02b63481333ee5e86ba80f3468052b4eec810`、总控 C174；沿用私有子模块布局。
- **已确认决定**：保持行为的机械迁移、隔离合成测试、逐 Task 本地提交与验收后本地 no-ff 集成已有整轮授权。
- **待定事项**：无行为决策；精确行界、import 收缩和检查入口由 plan/manifest 固定。
- **非目标**：不改历史窗口判定、隐私释放策略、错误 JSON、状态码、流式响应、缓存头或文件存在性规则；不拆分守卫与文件服务为多个切片；不改五个既有子模块、re-export 或调用方；不增加依赖、外部能力或用户配置；不关闭 C174 整候选、043 或 039 整轮。不执行真实帧请求、数据库、录制、App native；不 push、安装、发布或删除 worktree。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 历史/隐私守卫与图片服务兼容 (Priority: P1)

前端时间线、媒体预览、OCR 文本与外部客户端，在守卫与文件服务移动后仍得到相同的放行/拒绝结果、错误 JSON、状态码与图片响应头，不需要改变任何调用方。

**Why this priority**: 守卫决定受限历史窗口与隐私未就绪时能否读取帧内容；文件服务决定图片响应头与错误映射，任何偏差都会改变前端可见行为。

**Independent Test**: 使用隔离合成测试对同一合同在迁移前后执行同组 13 项，并比对生产代码原文与五个子模块的引用解析。

**Acceptance Scenarios**:

1. **Given** 受限历史窗口与窗口外时间戳，**When** 调用守卫，**Then** 仍返回 403 与 `history_access_limited` JSON。
2. **Given** 数据库时间戳查询失败，**When** 调用历史守卫，**Then** 仍记录 `frame history lookup failed` 并返回 500 同文案。
3. **Given** 隐私处理未就绪的图片，**When** 调用释放守卫，**Then** 仍返回 503 `privacy_pending`（含 `retryable:true`）。
4. **Given** 存在的本地图片路径，**When** 调用 `serve_file`，**Then** 仍返回 `image/jpeg`、7 天缓存头与流式 body；不存在/失败仍映射 404/500。

### Edge Cases

- 历史守卫在无受限窗口时立即放行，不查询数据库。
- 释放守卫仅在 `protected_reads_enabled()` 时查询策略；`release_ready` 的错误仍按 `unwrap_or(false)` 处理。
- `serve_file` 的 IO 错误仍区分 `NotFound` 与其他错误，并保留 `io_error_kind` 字段。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 保留所有既有调用点、参数、返回类型与行为；五个子模块与 `server.rs`/`workflows.rs` 源码无需改变。
- **FR-002**: 三个守卫与 `serve_file` 集中归属一个私有 Module；父级以私有 `use` 继续供五个子模块的 `super::` 引用，不增加转发层或重复实现。
- **FR-003**: 生产代码仅机械迁移；保留判定顺序、错误文案、状态码、响应头与有效可见范围，不顺手修复。三个守卫在子模块内标记 `pub(super)` 供父级私有 `use` 导入（Rust 隐私要求，有效范围仍是 frames 子树），`serve_file` 保持 `pub(crate)`。
- **FR-004**: 原 13 项测试声明逐项保留且迁移前后均实际运行；测试不迁移、全名不变，精确名称和数量在 plan/manifest 固定，禁止 0 tests 假通过。
- **FR-005**: 仅临时数据目录与合成输入；无外网和真实 HOME/Keychains 访问，不运行真实帧查询、文件服务、数据库、OS 授权或 App native；缺任何必需验证则不完成。
- **FR-006**: 固定完整基线、原文和调用方；逐 Task 提交，记录失败/未运行及真实集成，不改写历史证据或放大局部状态。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 子模块引用 | frame_media/ocr/context/meta/data 经 `super::` 使用四个名字 | 完全保留 | 父级私有 `use access::{...}` |
| 守卫行为 | frames.rs 44–107 行 | 集中到私有 `access` Module | 判定顺序/文案/状态码不变 |
| 文件服务 | frames.rs 109–143 行，`pub(crate)` | 同上 | 响应头/流式/404/500 不变 |
| 父级装配 | 五个 mod + 全部 re-export | 原位保留 | 只新增 `mod access;` 与私有 use |
| 测试保护 | 13 项声明（12 run + 1 ignored） | 同组前后回归 | 不替换成真实业务或平台证明 |

### Migration & Recovery Boundaries

- **保留与迁移**：无用户数据、配置文件、公开导入迁移；HTTP 响应与守卫结果不变。
- **恢复要求**：现有帧请求与图片服务不变；失败不修改历史提交或用户数据。
- **数据保护**：不得查询或改写真实帧、数据库、凭据或运行数据；所有写入限本片文件。
- **安全边界**：调用方认证、OS 授权、暂停/过滤、PII 释放、单 writer 与磁盘完整性合同均不变。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 历史/隐私守卫与文件服务的合成兼容检查前后均通过，放行/拒绝、错误与响应头无回归。
- **SC-002**: 维护者可在一个职责归属中找到访问控制与文件服务；父级只保留模块声明、私有 use 与 re-export，无重复逻辑或调用方迁移。
- **SC-003**: 所有本片必需检查都有可复验命令、精确测试名单、退出状态、隔离条件和代码版本；失败及未运行不算通过。
- **SC-004**: 实际产品提交与本地集成可追溯；总控只登记已完成的 C174 局部，不宣称 039 整轮完成。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md` 与 `evidence/`，原始日志独占创建、不覆盖。
- **对应关系**：FR001/002/006 → 全文迁移及子模块引用固定检查；FR003/004 → 同组前后精确合同测试；FR005 → 显式环境/沙箱及临时 fixture。
- **环境要求**：已有缓存、离线锁定依赖、临时 HOME/数据根；不把合成通过当真实帧请求、文件服务或 App native 证明。
- **完成条件**：必需检查全部通过，记录版本、命令和结果；failed、blocked、not-run 不由任务勾选替代。

## Assumptions

- 当前源码是唯一搬移来源；不从历史研究复制实现，不为减少文件行数强拆。
- 守卫与文件服务没有专属测试；本片以编译期类型检查、父子全文逐字节与五个子模块 `super::` 解析作为行为证据，并在 acceptance 明示未覆盖范围。
- `serve_file` 的 `pub(crate)` 在私有 Module 内保留；迁移后 crate 内不再有 `crate::routes::frames::serve_file` 路径调用，固定文件清单与编译共同证明无外部调用面。
- 本片是 C174 父文件最后一块生产代码，但只改善内部 Locality，不宣称公共 Interface 缩小或 Depth 增长，也不关闭真实行为验收。