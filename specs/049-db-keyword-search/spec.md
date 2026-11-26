# Feature Specification: 049 数据库关键词搜索职责归位

**Feature Branch**: `feature/refactor-049-db-keyword-search`
**Created**: 2026-11-27
**Status**: In progress（T001 迁移前基线通过；T002 待实施）
**Input**: User description: "在 039 整轮中落地 C134 的有界局部职责重构：把帧级关键词搜索实现与 episode 测试移至私有 `db/keyword_search.rs`，保留 `elements.rs` 中元素查询；不改变公开方法、调用方或查询行为，先证明隔离 SQLite 同组测试可运行，再逐 Task 验收和提交。"

## Baseline & Scope

- **代码基线**：`8b303bf5f29833ea83ccabded2f23e56f2344635`；本规格建立时 worktree 干净，`elements.rs` 为 843 行，blob `d4cd411b0760c0c5a044a5b1958ce922d155b679`，与基线一致。
- **所属阶段**：本地全开放版的全仓职责重构（039）。
- **覆盖模块**：`screenpipe-db` 的帧级关键词搜索，位于 `crates/screenpipe-db/src/db/elements.rs`。
- **来源与前序规格**：039 的 C134 候选；本规格只承接本地重新核对的有限切片。peer 静态报告只作为检查线索，不作为本规格验收证据。
- **已确认决定**：帧搜索与元素表查询是不同 job；生产路由分别使用帧搜索方法与元素方法；相关 helper 不交叉。将帧搜索归位至私有模块可集中其查询与 episode 逻辑，保持 `DatabaseManager` inherent 方法及外部调用不变。基线三个 episode 选择单元测试已精确运行并通过（命令、环境另记于 acceptance）。
- **待定事项**：无；本规格不改变搜索结果语义或外部 Interface。
- **非目标**：不改 `search_elements`、`get_frame_elements`、`db/search.rs`、任何 caller、查询 SQL、错误行为、排序、FTS、episode、hydration、SQLite/Hybrid storage、依赖或配置；不新增 trait、wrapper、公开 re-export；不关闭 C134 整候选或 039 整轮。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 关键词搜索调用保持兼容 (Priority: P1)

搜索路由及其他现有调用者继续通过 `DatabaseManager` 的关键词搜索方法取得与基线一致的帧匹配和 episode 代表结果；代码职责调整不要求调用方学习新入口。

**Why this priority**: 本轮是内部职责归位，首要目标是让现有搜索体验和调用约定保持不变。
**Independent Test**: 在禁网、临时 HOME/TMPDIR/数据根和现有构建缓存下，精确运行三项 episode 单元测试及两个关键词搜索集成测试文件中的全部十项测试；对比迁移前后的测试名、断言和测试结果。

**Acceptance Scenarios**:

1. **Given** 同一设备连续捕获的关键词帧和不同设备帧，**When** 关键词搜索进行 episode 去重及分页，**Then** 去重、分页和跨设备独立性与基线一致。
2. **Given** SQLite FTS 中存在 OCR 或 accessibility 命中，**When** 搜索路由调用既有 `DatabaseManager` 方法，**Then** 排序、匹配与结果形状保持基线合同，调用方无需变更。

### Edge Cases

- 相同设备短时间内 metadata 变化、episode 分页及不同设备交错由三项 episode 单元测试覆盖，断言保持不变。
- OCR/accessibility 命中、metadata 命中、on-screen 约束与时间/相关性排序由十项既有集成测试覆盖。
- 零 limit、FTS 无结果等未列入上述精确测试集合的输入，仅通过实现原文不变保护，不声称已运行其专门验收。
- 元素查询的两个测试、helper 与实现留在原模块且逐字节不变。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: `search_with_text_positions` 与 `search_grouped_matches` 的公开可见性、参数、返回类型、SQL、排序、错误语义及外部调用路径必须保持不变。
- **FR-002**: 两个帧搜索方法及其专属常量、episode/search helper 与三项 episode 单元测试必须集中在私有 `db/keyword_search.rs`；`elements.rs` 保留 `search_elements`、`get_frame_elements` 与两项元素查询测试。
- **FR-003**: `db/mod.rs` 只增加私有 `mod keyword_search;` 声明；所有生产 caller、依赖清单和锁文件不得变化。
- **FR-004**: 测试 harness 必须将父/子代码的移动区域、非移动区域、caller 和依赖文件固定到基线；before/after 测试通过精确测试名称、实际通过集合和断言内容验证，不允许零测试或错误筛选造成假通过。
- **FR-005**: 测试只使用内存/fixture 数据及临时目录，Cargo 离线且 locked，禁止网络访问、真实用户数据与 Keychains 访问；隔离不可用时记录 blocked，不放宽边界。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| `DatabaseManager` 帧关键词搜索 | `elements.rs` 中两个 inherent `pub async fn`；search 路由与集成测试直接调用 | 实现归入私有 `keyword_search` Module | 方法签名、可见性、输出及调用路径不变 |
| episode 分组辅助逻辑 | 三项 unit test 覆盖 metadata churn、episode pagination、device independence | helper 与三项测试一并移动 | 测试函数名与断言不变 |
| 元素查询 | 同文件另两项测试及 SQLite/Hybrid 查询 | 留在 `elements.rs` | 非移动源码与测试逐字节不变 |
| 搜索集成调用方 | `engine/routes/search.rs` 与两个 DB integration test 文件 | 不修改调用方 | caller/测试文件 SHA 固定不变 |

### Migration & Recovery Boundaries

- **保留与迁移**：仅搬移既有帧搜索实现、专属 helper/常量和 episode 单元测试；不涉及数据、schema 或 migration。
- **恢复要求**：移动或验收失败时保留失败日志与工作区供核查；不得覆盖用户数据或改写历史迁移。
- **数据保护**：不得删除或改写已执行 migration 来模拟回退，不得未经授权移动或清空用户数据。
- **安全边界**：仅隔离测试数据；禁外网、真实 HOME 与 Keychains；不访问真实录制、凭据或 App。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 迁移前后相同的 3 项 episode 单元测试与两个关键词搜索集成测试文件中的全部 10 项测试，共 13 项按精确名称全部运行且通过，测试断言不变。
- **SC-002**: 父模块中的两项元素查询方法、两项测试及其 fixture 保持基线字节；两个搜索方法的签名与可见性保持基线，所有固定 caller/依赖文件哈希无变化。
- **SC-003**: 测试执行日志显示 offline/locked、临时数据根与网络禁用；未运行的 broader tests 清楚标为 not-run，不外推为完整候选验收。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md`。
- **对应关系**：FR-001/002 → 父子移动合同与 13 项精确测试；FR-003/004 → 冻结 runner 与 caller/文件完整性断言；FR-005 → 隔离环境日志。
- **环境要求**：stable Rust 1.98、`--offline --locked`、既有 target/cache、临时 HOME/TMPDIR/`SCREENPIPE_DATA_DIR`、Seatbelt 禁网；仅证明合成 SQLite fixture。
- **完成条件**：适用 before/after 检查通过并记录版本、命令和结果；失败、blocked、not-run 保留，不提升 C134 整体状态。

## Assumptions

本地已确认元素查询与帧关键词搜索 helper 没有交叉引用，冻结 runner 验证移动及保留的原文。三项 episode 单元测试只使用内存中的行数据；十项集成测试通过 `DatabaseManager::new("sqlite::memory:", ...)` 使用真实内存 SQLite 及现有 schema/migrations。上述结果不等价于生产数据库、Hybrid 后端或全套集成行为证明。