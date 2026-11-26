# Feature Specification: MCP HTTP 传输职责归位

**Feature Branch**: `feature/mcp-http-transport`
**Created**: 2026-11-26
**Status**: Draft
**Input**: 039 整轮代码重构实施；C115 仅处理已有 HTTP 传输职责，不改变行为。

## Baseline & Scope

- **代码基线**：`9ec950403659c46c60347b615a4bb898610780e2`；新 worktree 干净，`mcp_servers.rs` blob 为 `ea3429bfac11ab132777843991afe7606ddd6e8f`。其他 worktree 的 047 验收文档未提交，不属于本片。
- **所属阶段**：本地全开放版的工程结构整理。
- **覆盖模块**：`screenpipe-connect` 中 MCP HTTP 探测、调用与协议处理，以及相应合成测试。
- **来源与前序规格**：039 历史研究 `14b02b63481333ee5e86ba80f3468052b4eec810`、总控 C115；041 处理的是另一处 TypeScript MCP 客户端，不能当成本片实现。
- **已确认决定**：保持行为的重构、隔离合成测试、逐 Task 本地提交与验收后本地 no-ff 集成已有整轮授权。HTTP 的两个实际消费者是配置探测/工具调用及 OAuth 完成后的探测。
- **待定事项**：无行为决策；技术归属和精确检查入口由 plan 确定。正式迁移前日志为 `evidence/before.log`；`evidence/before-final.log` 是逐字节副本，不表示第二轮独立测试；`attempt1-*`/`attempt2-*`均为弃用尝试，不计最终验收通过。
- **非目标**：不迁移 stdio/Windows 子进程、存储、配置校验、OAuth/SecretStore、调用锁与上下文渲染；不统一两种传输、不修历史容错行为、不增加依赖、外部能力或用户配置；不关闭 C115 整候选、043 或 039 整轮。不执行真实服务、认证、命令、录制、App native；不 push、安装、发布或删除 worktree。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 已有 MCP 连接与工具调用兼容 (Priority: P1)

设置页、Agent bridge 和完成 OAuth 的调用方，在内部职责移动后仍获得相同的工具目录、调用结果和错误，不需要迁移导入或学习新的配置。

**Why this priority**: 握手、认证头、session 与分页的细微变化都可能使既有连接失效；本轮只改善维护时的职责集中。
**Independent Test**: 使用临时数据、内存凭据和本进程 loopback 假服务器，对同一合同在迁移前后执行同组测试，并比对生产代码原文与全部调用方。

**Acceptance Scenarios**:

1. **Given** 初始化返回 session，**When** 探测或调用，**Then** 保留初始化、无 id 的 initialized 通知及后续请求顺序，后两者带相同 session/认证头；参数和结果不变。
2. **Given** 分页目录、SSE 或合成错误，**When** 消费响应，**Then** 保留十页上限、现有通知跳过及 id 容错、错误分类和原文。
3. **Given** 初始化失败，**When** 后续目录/工具请求成功，**Then** 仍继续执行而不新增提前失败。
4. **Given** 同服务器或不同服务器并发调用，**When** 经过原 store，**Then** 原有同服务器串行、不同服务器并行约束不变。

### Edge Cases

- SSE 显式 content type 或首个非空行嗅探；空白、损坏数据、notification 和不同 id 的现有接受规则不变。
- 目录缺少 tools、无 nextCursor/null、持续给 cursor；初始化失败后继续。
- HTTP 非成功、非 JSON、JSON-RPC error 或缺 result；UTF-8 摘要截断行为不变。
- 交互探测/初始化 20 秒、通知 5 秒、工具调用沿用 client 的 300 秒上限，不新增重试或超时策略。
- 共享错误摘要还供 OAuth 和 stdio 使用，不复制或改变它；凭据只用内存合成值。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 保留所有既有公开入口、配置/数据形状和调用顺序；调用方源码无需改变。
- **FR-002**: HTTP 协议规则与专属验证集中归属，存储/认证/锁仍由现有 owner 管理，不增加转发层、公共出口或重复实现。
- **FR-003**: 保留全部握手/session/头/参数、分页、SSE 容错、超时、错误与失败后继续行为；生产代码仅机械迁移，不顺手修复。
- **FR-004**: 原 25 项测试逐项保留且迁移前后均实际运行；新增必要合成合同检查也在迁移前后运行，精确名称和数量在 plan/manifest 固定，禁止 0 tests 假通过。
- **FR-005**: 仅临时数据、内存合成凭据及假服务器；无外网和真实 HOME/Keychains 访问，不运行真实命令、OS 授权或 App native；缺任何必需验证则不完成。
- **FR-006**: 固定完整基线、原文和调用方；逐 Task 提交，记录失败/未运行及真实集成，不改写历史证据或放大局部状态。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 公共调用 | `McpServerStore`、engine `mcp_servers_api`、App Pi 投影 | 完全保留 | 无公共导入/调用方改动 |
| HTTP 协议 | 原文件 1685–2033；8 项专属测试 | 集中维护和验证 | 原文只允许内部可见性调整 |
| 其他职责 | 存储/OAuth/stdio、共享 truncate、上下文与锁 | 原位保留 | 无数据或执行策略变化 |
| 测试保护 | 原 25 项，包括内存 SecretStore 与并发假服务器 | 同组前后回归 | 不替换成真实业务或平台证明 |

### Migration & Recovery Boundaries

- **保留与迁移**：无用户数据、配置、公开导入迁移。
- **恢复要求**：现有错误与清理行为不变；失败不修改历史提交、migration 或用户目录。
- **数据保护**：不得查询或改写真实录制库、凭据或已执行 migration；所有写入限新建 fixture 和本片文件。
- **安全边界**：调用方认证、OS 授权、暂停/过滤、PII 释放、单 writer 与磁盘完整性合同均不变。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 原有连接、目录和工具调用的全部合成兼容检查前后均通过，session、参数、错误和并发约束无回归。
- **SC-002**: 维护者可在一个职责归属中找到 HTTP 协议及专属测试；无重复逻辑、转发层或调用方迁移。
- **SC-003**: 所有本片必需检查都有可复验命令、精确测试名单、退出状态、隔离条件和代码版本；失败及未运行不算通过。
- **SC-004**: 实际产品提交与本地集成可追溯；总控只登记已完成的 C115 局部，不宣称 039 整轮完成。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md` 与 `evidence/`，原始日志独占创建、不覆盖。
- **对应关系**：FR001/002/006 → 全文迁移及调用方固定检查；FR003/004 → 同组前后精确合同测试；FR005 → 显式环境/沙箱及临时 fixture。
- **环境要求**：已有缓存、离线锁定依赖、临时 HOME/数据根、受限本机 loopback 假服务器；不把合成通过当真实 MCP、Windows/Linux 或 App native 证明。
- **完成条件**：必需检查全部通过，记录版本、命令和结果；failed、blocked、not-run 不由任务勾选替代。

## Assumptions

- 当前源码是唯一搬移来源；不从历史研究复制实现，不为减少文件行数强拆。
- 无关键行为未知，跳过 clarify；隔离可行性须实际验证，失败不得放宽保护继续。
- HTTP 与 stdio 已实际分流，本片只改善内部 Locality，不宣称公共 Interface 缩小或 Depth 增长。
