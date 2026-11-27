# Feature Specification: MCP server 文件存储职责归位

**Feature Branch**: `feature/refactor-089-mcp-store`
**Created**: 2026-11-27
**Status**: Draft
**Input**: 039 整轮代码重构实施；C115 仅处理已有 MCP server 文件存储职责，不改变行为。

## Baseline & Scope

- **代码基线**：`329fdb54978e41feb52a324a84da59b25a58039b`（本地 `Master-2`）；`crates/screenpipe-connect/src/mcp_servers.rs` 为 2006 行、blob `e3d016c75cf26ffab60ceacd5768f91fda18c039`；`mcp_servers/http.rs` blob `f9e8252f16f34c76416d7cca847e56b6e1b27eef`，`mcp_servers/stdio.rs` blob `dc7b0d056292b0ffd61b8c46f5102737a7a0f8eb`。
- **所属阶段**：本地全开放版的工程结构整理；候选 C115 的第三个局部切片。
- **覆盖模块**：`screenpipe-connect` 中 `mcp_servers.json` 的 schema、路径、读取/损坏隔离、连接集合查询与原子写入。
- **来源与前序规格**：039 历史研究 `14b02b63481333ee5e86ba80f3468052b4eec810`、总控 C115；048 已迁 HTTP 传输，087 已迁 stdio 传输，本片只处理文件存储层。
- **已确认决定**：保持行为的机械迁移、隔离合成测试、逐 Task 本地提交与验收后本地 no-ff 集成已有整轮授权。
- **待定事项**：无行为决策；精确行界、import 收缩和检查入口由 plan/manifest 固定。
- **非目标**：不迁移 `McpServerStore` 的 list/get/upsert/delete、per-server 锁、OAuth/SecretStore、配置校验、Pi-context 渲染或 31 项测试；不改变文件格式、路径、损坏隔离或原子写顺序；不增加依赖、外部能力或用户配置；不关闭 C115 整候选、043 或 039 整轮。不执行真实服务、认证、命令、录制、App native；不 push、安装、发布或删除 worktree。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 既有 MCP 连接文件兼容 (Priority: P1)

已注册 MCP 服务器的设置页、engine 连接 API 与 Agent bridge，在文件读写职责移动后仍看到相同的连接集合、相同的损坏隔离与相同的原子写结果，不需要迁移 `mcp_servers.json` 或学习新的导入。

**Why this priority**: 文件路径、JSON schema、损坏文件隔离与 write→sync→rename 顺序中任何细微变化都可能丢失用户注册或把损坏文件暴露给调用方；本片只改善维护时的职责集中。

**Independent Test**: 使用临时数据目录，对同一合同在迁移前后执行同组测试，并比对生产代码原文与全部调用方。

**Acceptance Scenarios**:

1. **Given** 一个已存在的 `mcp_servers.json`，**When** 查询连接集合或由 store 加载，**Then** 保留相同路径、JSON 字段、启用/内置过滤与 `mcp:{id}` 前缀。
2. **Given** 文件不存在，**When** 读取，**Then** 返回空文件而不创建、不报错。
3. **Given** 文件损坏，**When** 读取，**Then** 保留原有隔离改名 `.json.broken-<ts>`、错误日志与 Err 结果，不静默覆盖。
4. **Given** 保存连接，**When** 写入，**Then** 保留 write→`sync_all`→rename 原子顺序与 `.json.tmp` 中间文件语义。

### Edge Cases

- 空 `servers`、缺失 `servers` 字段、未知字段按既有 `#[serde(default)]` 行为处理。
- 损坏隔离时间戳取 Unix 秒；改名失败仍返回原始损坏错误。
- 保存时父目录不存在由 `create_dir_all` 补建；`spawn_blocking` 中 panic 映射为既有错误文案。
- 只读文件、权限失败、磁盘满等 I/O 错误文案不变；不新增重试或清理策略。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 保留所有既有公开入口、文件路径、JSON schema 与调用顺序；调用方源码无需改变。
- **FR-002**: `mcp_servers.json` 的 schema、路径、读取/隔离、连接集合查询与原子写集中归属一个私有 Module；store 方法与其余职责仍由现有 owner 管理，不增加转发层、公共出口或重复实现。
- **FR-003**: 保留全部文件缺失/损坏、过滤、序列化、sync/rename、错误文案与日志行为；生产代码仅机械迁移，不顺手修复。
- **FR-004**: 原 31 项测试逐项保留且迁移前后均实际运行；测试不迁移、全名不变，精确名称和数量在 plan/manifest 固定，禁止 0 tests 假通过。
- **FR-005**: 仅临时数据目录与合成配置；无外网和真实 HOME/Keychains 访问，不运行真实命令、OS 授权或 App native；缺任何必需验证则不完成。
- **FR-006**: 固定完整基线、原文和调用方；逐 Task 提交，记录失败/未运行及真实集成，不改写历史证据或放大局部状态。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 公共调用 | `lib.rs` 的 `is_mcp_connection_configured`/`configured_mcp_connection_ids`；engine `mcp_servers_api`/`server`；App Pi 投影 | 完全保留 | 父级 `pub use` 保持路径，无调用方改动 |
| 文件层 | 原文件 274–364 行；schema、`store_path`、两个查询、`load_file`、`save_file` | 集中到私有 `store` Module | 原文只允许可见性调整与文件头/import |
| store 方法 | `McpServerStore` list/get/upsert/delete 等调用 load/save | 原位保留 | 通过父级私有 `use` 解析，不改逻辑 |
| 其他职责 | OAuth/SecretStore/per-server 锁/上下文/31 项测试 | 原位保留 | 无数据或执行策略变化 |
| 测试保护 | 父 17 项 + `http` 14 项 | 同组前后回归 | 不替换成真实业务或平台证明 |

### Migration & Recovery Boundaries

- **保留与迁移**：无用户数据、配置文件、公开导入迁移；`mcp_servers.json` 读写行为不变。
- **恢复要求**：现有损坏隔离与原子写行为不变；失败不修改历史提交、migration 或用户目录。
- **数据保护**：不得查询或改写真实 `mcp_servers.json`、凭据或运行数据；所有写入限临时 fixture 和本片文件。
- **安全边界**：调用方认证、OS 授权、暂停/过滤、PII 释放、单 writer 与磁盘完整性合同均不变。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 原有文件读取、连接集合与保存/损坏隔离的全部合成兼容检查前后均通过，schema、过滤、错误和原子顺序无回归。
- **SC-002**: 维护者可在一个职责归属中找到 `mcp_servers.json` 的路径、schema 与读写实现；父级只保留私有 `use` 与 store 方法，无重复逻辑、转发层或调用方迁移。
- **SC-003**: 所有本片必需检查都有可复验命令、精确测试名单、退出状态、隔离条件和代码版本；失败及未运行不算通过。
- **SC-004**: 实际产品提交与本地集成可追溯；总控只登记已完成的 C115 局部，不宣称 039 整轮完成。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md` 与 `evidence/`，原始日志独占创建、不覆盖。
- **对应关系**：FR001/002/006 → 全文迁移及调用方固定检查；FR003/004 → 同组前后精确合同测试；FR005 → 显式环境/沙箱及临时 fixture。
- **环境要求**：已有缓存、离线锁定依赖、临时 HOME/数据根、受限本机 loopback 假服务器；不把合成通过当真实文件损坏、跨平台或 App native 证明。
- **完成条件**：必需检查全部通过，记录版本、命令和结果；failed、blocked、not-run 不由任务勾选替代。

## Assumptions

- 当前源码是唯一搬移来源；不从历史研究复制实现，不为减少文件行数强拆。
- 无关键行为未知，跳过 clarify；隔离可行性须实际验证，失败不得放宽保护继续。
- 文件存储层可从 store 方法中分离，本片只改善内部 Locality，不宣称公共 Interface 缩小或 Depth 增长。