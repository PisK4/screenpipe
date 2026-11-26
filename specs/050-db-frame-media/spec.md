# Feature Specification: 050 帧媒体定位查询职责归位

**Feature Branch**: `feature/refactor-050-db-frame-media`
**Created**: 2026-11-27
**Status**: Implemented / Integrated（仅局部验收 passed；Master-2@fa5799a3a；C140/039 未关闭）
**Input**: 在 039 整轮内继续实际交付 C140 的有界帧/媒体定位查询职责重构；保持调用者可观察行为，先用隔离合同测试验证旧实现，再迁移和验收。

## Baseline & Scope

- **代码基线**：`0102e810a0af94e50a9d0f073d3f827ab49c1849`。独立 worktree 建立时无未提交改动；`crates/screenpipe-db/src/db/search.rs` 为 2518 行，Git blob `aad0c5c1837b41927e73ce920dc11057434fe6e2`。
- **所属阶段**：本地全开放版的全仓职责重构（039）。
- **覆盖模块**：C140 中 8 个帧/媒体定位查询方法：`get_frame`、`get_frame_timestamp`、`get_frame_ids_in_range`、`get_frame_preview_candidates`、`get_video_chunk_path`、`get_video_chunk_time_range`、`get_frames_in_range_for_export`、`get_frames_near`。
- **来源与前序规格**：用户要求落地 039 全仓重构并继续；049 已交付且不重复实施。peer 的 C140 报告仅作线索，本片基于当前源码独立确定范围，不采用其“12 方法”划分。
- **已确认决定**：帧位置、时间和导出/预览候选与文本搜索/计数是两个 job；本片将前者集中在私有 `db/frame_media.rs`。收益是 Locality，不缩小公共 Interface、不宣称性能或 Depth 提升。
- **待定事项**：无产品行为决定；测试如揭示既有行为差异，按实际基线冻结，不借重构修复。
- **非目标**：OCR/AX payload 三个读取方法、公开文本位置 helper、搜索/计数及其私有 helper 留在原处；不修改 caller、配置、依赖、schema、migration、writer、SQLite/Hybrid 策略、隐私/权限合同；不关闭 C140 整候选或 039。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 帧导航、预览和导出保持兼容 (Priority: P1)

帧路由、会议导出和脱敏调用者继续通过原入口查询帧的媒体位置、时间和邻居，得到与基线相同的结果，无需改变调用方式。

**Why this priority**: 内部职责迁移不能使已有媒体导航、候选过滤或导出行为发生变化。
**Independent Test**: 合成数据覆盖快照/旧视频来源、缺失帧、时间范围、邻居方向及云路径过滤；迁移前后运行同一精确测试集合，输出与断言不变；保留部分和 caller 用冻结文本复核。

**Acceptance Scenarios**:

1. **Given** 帧有快照位置或旧视频关联，**When** caller 查询媒体位置，**Then** 返回与基线相同的路径、offset 和来源标志；缺失帧仍返回无结果。
2. **Given** 时间区间、邻居方向和结果上限，**When** caller 导出或导航，**Then** 时间边界、排序、首尾/空结果和限制与基线一致。
3. **Given** 本地、云端与无媒体来源，**When** caller 查询预览、视频路径或导出帧，**Then** 各入口自己的过滤规则不被统一或放宽。

### Edge Cases

- 快照路径非空时优先；空字符串与 NULL 的现有入口间差异原样保留，不顺手归一。
- 无对应帧、无视频关联、空 chunk 时间区间、范围两端和反向范围。
- 邻居按 frame ID 而非 timestamp 排序，支持向前/向后、零上限和边缘空结果。
- 预览的 focus/app/十秒桶、URL 粗筛及 UI-event fallback 原样保留；HTTP 的精确 domain 校验不迁移。
- `cloud://` 的过滤按各入口现状保留；不宣称所有方法都排除云路径。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 8 个方法的公开可见性、参数、返回值、SQL/bind、错误和排序语义、调用路径保持原文不变；原来的普通/搜索读池选择不改变。
- **FR-002**: 8 个方法集中在一个私有 Module；其余搜索、计数、OCR/AX payload 读取和共享 helper 逐字节保留，不新增 wrapper、trait、公开导出或可见性放宽。
- **FR-003**: 新增隔离合同测试须先在旧实现上通过；迁移前后同一成功名称集合逐项实际运行，禁止零测试假通过；既有预览及三个导出来源测试必须包括在内。
- **FR-004**: 冻结源文本、期望重组文本、测试及生产 caller/依赖；T001 提交后 runner/manifest/旧日志不再改写，T002 只能按冻结结果迁移。
- **FR-005**: 验收仅用合成内存 SQLite 和临时目录、既有离线缓存/target，禁止全部网络、真实用户数据、Keychains、真实媒体工具与 App；隔离不可用时记录 blocked，不做回退。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 媒体来源定位 | 快照优先，旧视频返回 offset，无帧返回 None | 集中职责，保留行为 | caller 无需学习新入口 |
| 时间、区间、邻居 | 各方法保持原过滤、顺序和限制 | 原样迁移 | 不统一不同方法的边缘语义 |
| 预览候选 | focus/app/桶/URL/UI-event fallback，独立搜索读池 | 原样迁移 | 保留 HTTP 的后续精确过滤职责 |
| 搜索与 payload | 保留现有搜索、计数、Hybrid 投影和解析实现 | 不迁移、不改动 | 公共导出和调用路径不变 |

### Migration & Recovery Boundaries

- **保留与迁移**：只迁源码，不涉及用户数据、配置或存储格式。
- **恢复要求**：文本或测试断言失败时停止并保留失败日志；不可改冻结期望来迎合实现，不覆盖既有证据。
- **数据保护**：不得删除或改写已执行 migration，不得未经授权移动或清空用户数据。
- **安全边界**：不触碰录制、单 writer、用户暂停/过滤、PII 释放、OS 授权及磁盘完整性保护；不把本片合成测试当成这些链路的完整验收。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 冻结清单中全部精确测试迁移前后均通过，数量和名称一致；至少覆盖上述三个场景及现有四项回归。
- **SC-002**: 8 个方法原文、所有保留文本、caller、依赖与锁文件检查全部匹配；无新增公开调用约定。
- **SC-003**: 每轮证据记录真实版本、环境、命令、退出状态；未运行范围保持 not-run，局部交付不提升候选整体状态。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md`，独占运行日志保存在 `evidence/`。
- **对应关系**：FR-001/003、SC-001 → 合成合同和既有回归；FR-002/004、SC-002 → 原文、caller 与依赖冻结检查；FR-005、SC-003 → 隔离执行及证据审计。
- **环境要求**：stable Rust 1.98、Cargo offline/locked、既有缓存和 target、临时 HOME/TMPDIR/数据根、Seatbelt 禁网及保护用户目录/Keychains；只证明合成内存 SQLite。
- **完成条件**：before/after 及文本检查通过，逐 Task 提交，授权范围内本地 no-ff 集成；failed、blocked、not-run 均保留。

## Assumptions

既有预览测试为 `db::tests::frame_preview_candidates_are_bucketed_indexed_and_reuse_existing_media`，三个导出来源测试在 `tests/range_export_frame_sources_test.rs`，均不需解码真实媒体。额外合同测试先验证旧实现，不由原文冻结代替运行。真实媒体、SQLite/Hybrid 实库、App/native、性能/负载与完整 C140/039 仍是未覆盖范围。
