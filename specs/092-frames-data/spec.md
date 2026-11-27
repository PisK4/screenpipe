# Feature Specification: 帧数据读取职责归位

**Feature Branch**: `feature/refactor-092-frames-data`
**Created**: 2026-11-27
**Status**: Draft
**Input**: 039 整轮代码重构实施；C174 仅处理帧图片读取簇，不改变行为。

## Baseline & Scope

- **代码基线**：`29328ef0fa4aad19166f7cf3177e7445f9e124f7`（本地 `Master-2`，091 登记后）；`crates/screenpipe-engine/src/routes/frames.rs` 为 629 行、blob `fe10fe9dde974c0c51e48f39eaeda13b59385630`；`routes/frames/ocr.rs`、`routes/frames/frame_media.rs`、`routes/frames/context.rs` 保持基线字节。
- **所属阶段**：本地全开放版的工程结构整理；候选 C174 的第四个局部切片（075 媒体、088 OCR、091 上下文）。
- **覆盖模块**：`screenpipe-engine` 帧图片读取职责——`get_frame_data`、`try_extract_and_serve_frame`、`try_nearest_frame`。
- **来源与前序规格**：039 历史研究 `14b02b63481333ee5e86ba80f3468052b4eec810`、总控 C174；沿用 075/088/091 私有子模块布局。
- **已确认决定**：保持行为的机械迁移、隔离合成测试、逐 Task 本地提交与验收后本地 no-ff 集成已有整轮授权。
- **待定事项**：无行为决策；精确行界、import 收缩和检查入口由 plan/manifest 固定。
- **非目标**：不迁移权限/隐私 helper、`serve_file`、`get_next_valid_frame`、`get_frame_metadata`、`FrameTextResponse`/`FrameTextQuery`、两条 re-export 或既有三个子模块；不改缓存 TTL、5 秒超时、semaphore、ffmpeg jpeg 质量、nearest 搜索顺序、错误文案或查询默认值；不增加依赖、外部能力或用户配置；不关闭 C174 整候选、043 或 039 整轮。不执行真实帧读取、数据库、ffmpeg、录制、App native；不 push、安装、发布或删除 worktree。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 既有帧图片接口兼容 (Priority: P1)

时间线与外部客户端读取 `GET /frames/:frame_id` 时，在 handler 与两个提取 helper 移动后仍得到相同的缓存命中、JPEG 响应、nearest fallback 与错误状态，不需要改变调用方。

**Why this priority**: 该接口是时间线滚动与 Agent 取图的主路径；缓存 TTL、超时、semaphore 与 fallback 顺序的任何变化都直接影响可用性和负载。

**Independent Test**: 使用隔离合成测试对同一合同在迁移前后执行同组 13 项，并比对生产代码原文与调用方。

**Acceptance Scenarios**:

1. **Given** 缓存中存在未过期帧，**When** 请求帧图片，**Then** 直接服务缓存文件且不触发提取。
2. **Given** 旧帧文件仍在磁盘，**When** 请求，**Then** 经 semaphore 提取、写回缓存并返回 JPEG。
3. **Given** 当前帧不可用，**When** 请求，**Then** 先 backward 后 forward 搜索 3 个候选，跳过快照/小文件规则不变。
4. **Given** 隐私释放或历史窗口受限，**When** 请求，**Then** 仍返回既有 `privacy_pending` 或 `history_access_limited` 错误。

### Edge Cases

- 缓存文件被 compaction 删除仍触发 stale entry 清除并回退提取。
- 提取抛错仍按既有分支记录并尝试 nearest；全部失败仍返回相同错误 JSON。
- timeout 5 秒、`SEARCH_LIMIT=3`、`MIN_VIDEO_SIZE=1KB`、jpeg 质量映射原样保留。
- `is_snapshot` 只服务普通文件；legacy 帧只接受 `is_file` 且 ≥1KB。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 保留所有既有调用点、参数、返回类型与行为；`server.rs` 源码无需改变。
- **FR-002**: 帧图片读取 handler 与两个提取辅助集中归属一个私有 Module；权限/文件服务与其余帧职责仍由父文件管理，不增加转发层或重复实现。
- **FR-003**: 生产代码仅机械迁移；保留缓存 TTL、超时、semaphore、ffmpeg 质量、nearest 顺序、错误文案与响应头，不顺手修复。
- **FR-004**: 原 13 项测试声明逐项保留且迁移前后均实际运行；测试不迁移、全名不变，精确名称和数量在 plan/manifest 固定，禁止 0 tests 假通过。
- **FR-005**: 仅临时数据目录与合成输入；无外网和真实 HOME/Keychains 访问，不运行真实帧读取、数据库、ffmpeg、OS 授权或 App native；缺任何必需验证则不完成。
- **FR-006**: 固定完整基线、原文和调用方；逐 Task 提交，记录失败/未运行及真实集成，不改写历史证据或放大局部状态。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 公共调用 | server.rs 路由注册 `get_frame_data` | 完全保留 | 父级 `pub use` |
| 帧数据 | frames.rs 111–445 行 | 集中到私有 `data` Module | 原文只允许文件头/import/wiring |
| 权限/文件服务 | 父私有 helper、`serve_file` | 原位保留 | 子模块 `use super::` |
| 其他帧职责 | next-valid/metadata/文本响应/re-export | 原位保留 | 无调用或字节变化 |
| 测试保护 | 13 项声明（12 run + 1 ignored） | 同组前后回归 | 不替换成真实业务或平台证明 |

### Migration & Recovery Boundaries

- **保留与迁移**：无用户数据、配置文件、公开导入迁移；HTTP 响应与缓存行为不变。
- **恢复要求**：现有帧图片请求与缓存语义不变；失败不修改历史提交或用户数据。
- **数据保护**：不得查询或改写真实帧、数据库、凭据或运行数据；所有写入限本片文件。
- **安全边界**：调用方认证、OS 授权、暂停/过滤、PII 释放、单 writer 与磁盘完整性合同均不变。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 原有帧图片缓存、提取、nearest fallback 与权限检查的合成兼容检查前后均通过，错误、顺序与字段无回归。
- **SC-002**: 维护者可在一个职责归属中找到帧图片读取与提取辅助；父级只保留 `mod`/`pub use` 与共享 helper，无重复逻辑或调用方迁移。
- **SC-003**: 所有本片必需检查都有可复验命令、精确测试名单、退出状态、隔离条件和代码版本；失败及未运行不算通过。
- **SC-004**: 实际产品提交与本地集成可追溯；总控只登记已完成的 C174 局部，不宣称 039 整轮完成。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md` 与 `evidence/`，原始日志独占创建、不覆盖。
- **对应关系**：FR001/002/006 → 全文迁移及调用方固定检查；FR003/004 → 同组前后精确合同测试；FR005 → 显式环境/沙箱及临时 fixture。
- **环境要求**：已有缓存、离线锁定依赖、临时 HOME/数据根；不把合成通过当真实帧读取、ffmpeg 或 App native 证明。
- **完成条件**：必需检查全部通过，记录版本、命令和结果；failed、blocked、not-run 不由任务勾选替代。

## Assumptions

- 当前源码是唯一搬移来源；不从历史研究复制实现，不为减少文件行数强拆。
- 帧数据簇没有专属测试；本片以编译期类型检查、父子全文逐字节与调用方 re-export 解析作为行为证据，并在 acceptance 明示未覆盖范围。
- 无关键行为未知，跳过 clarify；隔离可行性须实际验证，失败不得放宽保护继续。
- 帧图片读取可与权限 helper/文件服务/next-valid/metadata 分离，本片只改善内部 Locality，不宣称公共 Interface 缩小或 Depth 增长。