# Feature Specification: 帧上下文职责归位

**Feature Branch**: `feature/refactor-091-frames-context`
**Created**: 2026-11-27
**Status**: Draft
**Input**: 039 整轮代码重构实施；C174 仅处理既有帧上下文档，不改变行为。

## Baseline & Scope

- **代码基线**：`0fb676fd20ccb5ea027058e04ee837d7f0198ec9`（本地 `Master-2`）；`crates/screenpipe-engine/src/routes/frames.rs` 为 858 行、blob `5731f8fa6cbcd1f3a7db428ac9906a175c61a1512bebb7e973a6f6c94dfecc08`；`routes/frames/ocr.rs` 与 `routes/frames/frame_media.rs` 保持基线字节。
- **所属阶段**：本地全开放版的工程结构整理；候选 C174 的第二个局部切片（088 已迁帧 OCR）。
- **覆盖模块**：`screenpipe-engine` 帧上下文 HTTP 读取职责——四个响应/查询/节点类型、`get_frame_context` handler 与两个 URL 提取纯辅助。
- **来源与前序规格**：039 历史研究 `14b02b63481333ee5e86ba80f3468052b4eec810`、总控 C174；088 已迁帧 OCR 到私有子模块，本片沿用同一子模块布局。
- **已确认决定**：保持行为的机械迁移、隔离合成测试、逐 Task 本地提交与验收后本地 no-ff 集成已有整轮授权。
- **待定事项**：无行为决策；精确行界、imports 和检查入口由 plan/manifest 固定。
- **非目标**：不迁移 `get_frame_data`、权限/隐私 helper、`try_extract_and_serve_frame`/`try_nearest_frame`、`get_next_valid_frame`、`get_frame_metadata`、`FrameTextResponse`/`FrameTextQuery`、`serve_file` 或两条 re-export；不改 OCR/媒体子模块与 13 项测试；不改 accessibility/OCR 回退顺序、URL 提取规则、错误文案或默认 `include_empty`；不增加依赖、外部能力或用户配置；不关闭 C174 整候选、043 或 039 整轮。不执行真实帧读取、数据库、录制、App native；不 push、安装、发布或删除 worktree。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 既有帧上下文接口兼容 (Priority: P1)

MCP/HTTP 客户端与 pipes 读取 `GET /frames/:id/context` 时，在类型与 handler 移动后仍得到相同的 accessibility 节点、URL 列表、文本来源标记与 OCR 回退结果，不需要改变调用方或数据。

**Why this priority**: 该接口是外部 Agent 获取屏幕上下文的主要入口；字段、默认值与回退顺序的任何变化都会改变 Agent 看到的屏幕内容。

**Independent Test**: 使用隔离合成测试对同一合同在迁移前后执行同组 13 项，并比对生产代码原文与全部调用方。

**Acceptance Scenarios**:

1. **Given** 有 accessibility 数据的帧，**When** 请求上下文，**Then** 返回 `text_source="accessibility"`、原有节点字段与去重后的 URL。
2. **Given** accessibility 缺失的旧帧，**When** 请求上下文，**Then** 回退 OCR 文本位置并返回 `text_source="ocr"`、空节点与去重 URL。
3. **Given** `include_empty=true`，**When** 解析节点，**Then** 保留 icon-only 节点与结构化祖先；默认仍只保留有文本节点。
4. **Given** 受限历史窗口，**When** 请求上下文，**Then** 仍先执行既有 `require_frame_history_access` 并返回同一错误。

### Edge Cases

- accessibility 列缺失/查询失败仍被吞并为 `(None, None)` 并回退 OCR。
- 无效 tree JSON 仍产生空节点列表，不影响文本与 URL。
- URL 正则扫描的标点裁剪、`len > 10` 阈值与去重顺序原样保留。
- `bounds` 任一字段缺失时整个 bounds 为 `None`；automation 属性列表与空属性折叠原样保留。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 保留所有既有调用点、参数、返回类型与行为；`server.rs` 与 `workflows.rs` 源码无需改变。
- **FR-002**: 帧上下文类型、handler 与 URL 辅助集中归属一个私有 Module；其余帧职责仍由父文件管理，不增加转发层、公共出口或重复实现。
- **FR-003**: 生产代码仅机械迁移；保留 accessibility/OCR 回退、节点过滤、properties 白名单、URL 提取与错误文案，不顺手修复。
- **FR-004**: 原 13 项测试声明逐项保留且迁移前后均实际运行；测试不迁移、全名不变，精确名称和数量在 plan/manifest 固定，禁止 0 tests 假通过。
- **FR-005**: 仅临时数据目录与合成输入；无外网和真实 HOME/Keychains 访问，不运行真实帧读取、数据库、OS 授权或 App native；缺任何必需验证则不完成。
- **FR-006**: 固定完整基线、原文和调用方；逐 Task 提交，记录失败/未运行及真实集成，不改写历史证据或放大局部状态。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 公共调用 | `server.rs` 路由与 `workflows.rs` 直接引用 | 完全保留 | 父级 `pub use` 五个名字 |
| 帧上下文 | `frames.rs` 568–802 行 | 集中到私有 `context` Module | 原文只允许文件头/import/wiring |
| 其他帧职责 | 权限、帧数据、next-valid、metadata、OCR 文本、serve_file | 原位保留 | 无调用或字节变化 |
| 子模块 | `ocr.rs`、`frame_media.rs` | 原位保留 | 字节与测试全名不变 |
| 测试保护 | 13 项声明（12 run + 1 ignored） | 同组前后回归 | 不替换成真实业务或平台证明 |

### Migration & Recovery Boundaries

- **保留与迁移**：无用户数据、配置文件、公开导入迁移；HTTP 响应字段与序列化不变。
- **恢复要求**：现有帧上下文响应不变；失败不修改历史提交或用户数据。
- **数据保护**：不得查询或改写真实帧、数据库、凭据或运行数据；所有写入限本片文件。
- **安全边界**：调用方认证、OS 授权、暂停/过滤、PII 释放、单 writer 与磁盘完整性合同均不变。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 原有帧上下文回退、节点过滤、URL 提取与权限检查的合成兼容检查前后均通过，错误、顺序与字段无回归。
- **SC-002**: 维护者可在一个职责归属中找到帧上下文类型与 handler；父级只保留私有 `mod`/`pub use`，无重复逻辑、转发层或调用方迁移。
- **SC-003**: 所有本片必需检查都有可复验命令、精确测试名单、退出状态、隔离条件和代码版本；失败及未运行不算通过。
- **SC-004**: 实际产品提交与本地集成可追溯；总控只登记已完成的 C174 局部，不宣称 039 整轮完成。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md` 与 `evidence/`，原始日志独占创建、不覆盖。
- **对应关系**：FR001/002/006 → 全文迁移及调用方固定检查；FR003/004 → 同组前后精确合同测试；FR005 → 显式环境/沙箱及临时 fixture。
- **环境要求**：已有缓存、离线锁定依赖、临时 HOME/数据根；不把合成通过当真实帧读取或 App native 证明。
- **完成条件**：必需检查全部通过，记录版本、命令和结果；failed、blocked、not-run 不由任务勾选替代。

## Assumptions

- 当前源码是唯一搬移来源；不从历史研究复制实现，不为减少文件行数强拆。
- 帧上下文没有专属测试；本片以编译期类型检查、父子全文逐字节与调用方 re-export 解析作为行为证据，并在 acceptance 明示未覆盖范围。
- 无关键行为未知，跳过 clarify；隔离可行性须实际验证，失败不得放宽保护继续。
- 帧上下文可与帧数据/OCR/媒体职责分离，本片只改善内部 Locality，不宣称公共 Interface 缩小或 Depth 增长。