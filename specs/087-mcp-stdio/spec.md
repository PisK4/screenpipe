# Feature Specification: MCP stdio 传输职责归位

**Feature Branch**: `feature/refactor-087-mcp-stdio`
**Created**: 2026-11-27
**Status**: Draft
**Input**: 039 整轮代码重构实施；C115 仅处理已有 stdio 传输职责，不改变行为。

## Baseline & Scope

- **代码基线**：`3b3a5eb43b5f97994201a25591a6fe59a5739ee2`（本地 `Master-2`）；`crates/screenpipe-connect/src/mcp_servers.rs` 为 2370 行、blob `78a7a31be7d844fdc43ff442595bf3b64e5319ea`；`mcp_servers/http.rs` blob `f9e8252f16f34c76416d7cca847e56b6e1b27eef`。
- **所属阶段**：本地全开放版的工程结构整理；候选 C115 的第二个局部切片。
- **覆盖模块**：`screenpipe-connect` 中 MCP stdio 探测、调用、子进程握手与错误反馈，以及父级共享截断函数的保持边界。
- **来源与前序规格**：039 历史研究 `14b02b63481333ee5e86ba80f3468052b4eec810`、总控 C115；048 已把 HTTP 传输与 14 项专属测试迁入私有 `http` Module，本片只处理 stdio。
- **已确认决定**：保持行为的机械迁移、隔离合成测试、逐 Task 本地提交与验收后本地 no-ff 集成已有整轮授权。
- **待定事项**：无行为决策；精确行界、import 收缩和检查入口由 plan/manifest 固定。
- **非目标**：不迁移 store、配置校验、OAuth/SecretStore、per-server 调用锁、Pi-context 渲染、`truncate` 共享函数或 31 项测试；不统一两种传输、不修历史容错行为、不增加依赖、外部能力或用户配置；不关闭 C115 整候选、043 或 039 整轮。不执行真实服务、认证、命令、录制、App native；不 push、安装、发布或删除 worktree。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 既有 stdio MCP 连接与工具调用兼容 (Priority: P1)

已注册 stdio MCP 服务器的设置页、Agent bridge 与工具调用方，在内部职责移动后仍获得相同的工具目录、调用结果和错误，不需要迁移配置或学习新的导入。

**Why this priority**: 握手顺序、通知、stderr 摘要、进程清理和 Windows PATH/进程树处理中任何细微变化都可能使既有连接失效；本片只改善维护时的职责集中。

**Independent Test**: 使用临时数据、内存凭据与本进程 loopback 假服务器，对同一合同在迁移前后执行同组测试，并比对生产代码原文与全部调用方。

**Acceptance Scenarios**:

1. **Given** 一个 stdio server 配置，**When** 探测或调用工具，**Then** 保留初始化、无 id 的 initialized 通知、tools/list 分页与 tools/call 的参数和结果，且每次结束后子进程被清理。
2. **Given** 初始化返回错误，**When** 后续目录/工具请求成功，**Then** 仍继续执行而不新增提前失败；错误日志文案不变。
3. **Given** 进程提前退出、stderr 有内容、响应非 JSON 或 id 不匹配，**When** 读取响应，**Then** 保留现有跳过/容错、600 字符截断摘要与错误分类。
4. **Given** 同一服务或不同服务并发调用，**When** 经过原 store，**Then** 原有同服务器串行、不同服务器并行约束不变。

### Edge Cases

- Windows 下 `cmd /c` 包装、`CREATE_NO_WINDOW`、注册表 PATH 查询与 `taskkill /F /T` 原样保留；本片只在 macOS 编译/测试，不执行 Windows 分支。
- Unix 下 `process_group(0)` 与 `kill -9 -pid` 原样保留；不启动真实子进程。
- 空行、非 JSON 启动横幅、notification、不同 id、缺 `result`、`error.message` 缺省文案的既有处理不变。
- 目录缺少 tools、无 nextCursor/null、持续给 cursor 的十页上限不变。
- 探测 30 秒、调用初始化 20 秒、工具调用 300 秒上限不变；不新增重试或超时策略。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 保留所有既有公开入口、配置/数据形状和调用顺序；调用方源码无需改变。
- **FR-002**: stdio 子进程握手、JSON-RPC 读写、stderr 缓冲与错误摘要集中归属一个私有 Module；store/OAuth/锁/上下文仍由现有 owner 管理，不增加转发层、公共出口或重复实现。
- **FR-003**: 保留全部握手/通知/分页/参数、stderr 截断、错误与失败后继续行为；生产代码仅机械迁移，不顺手修复。
- **FR-004**: 原 31 项测试逐项保留且迁移前后均实际运行；测试不迁移、全名不变，精确名称和数量在 plan/manifest 固定，禁止 0 tests 假通过。
- **FR-005**: 仅临时数据、内存合成凭据及假服务器；无外网和真实 HOME/Keychains 访问，不运行真实命令、OS 授权或 App native；缺任何必需验证则不完成。
- **FR-006**: 固定完整基线、原文和调用方；逐 Task 提交，记录失败/未运行及真实集成，不改写历史证据或放大局部状态。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 公共调用 | `McpServerStore`、engine `mcp_servers_api`、App Pi 投影 | 完全保留 | 无公共导入/调用方改动 |
| stdio 传输 | 原文件 1324–1688 行；`registry_path`、`StdioSession`、两个 Drop、`probe_stdio_server`、`call_stdio_tool` | 集中到私有 `stdio` Module | 原文只允许两个入口 `pub(super)` 与文件头/import |
| 共享截断 | `truncate` 在父级，HTTP 与 stdio 共用 | 原位保留，仅一份 | 不复制、不改行为 |
| 其他职责 | 存储/OAuth/SecretStore/per-server 锁/上下文/31 项测试 | 原位保留 | 无数据或执行策略变化 |
| 测试保护 | 父 17 项 + `http` 14 项 | 同组前后回归 | 不替换成真实业务或平台证明 |

### Migration & Recovery Boundaries

- **保留与迁移**：无用户数据、配置、公开导入迁移。
- **恢复要求**：现有错误与清理行为不变；失败不修改历史提交、migration 或用户目录。
- **数据保护**：不得查询或改写真实录制库、凭据或已执行 migration；所有写入限新建 fixture 和本片文件。
- **安全边界**：调用方认证、OS 授权、暂停/过滤、PII 释放、单 writer 与磁盘完整性合同均不变。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 原有连接、目录和工具调用的全部合成兼容检查前后均通过，通知、分页、参数、错误和并发约束无回归。
- **SC-002**: 维护者可在一个职责归属中找到 stdio 协议实现；父级只保留共享 `truncate` 与两处私有入口，无重复逻辑、转发层或调用方迁移。
- **SC-003**: 所有本片必需检查都有可复验命令、精确测试名单、退出状态、隔离条件和代码版本；失败及未运行不算通过。
- **SC-004**: 实际产品提交与本地集成可追溯；总控只登记已完成的 C115 局部，不宣称 039 整轮完成。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md` 与 `evidence/`，原始日志独占创建、不覆盖。
- **对应关系**：FR001/002/006 → 全文迁移及调用方固定检查；FR003/004 → 同组前后精确合同测试；FR005 → 显式环境/沙箱及临时 fixture。
- **环境要求**：已有缓存、离线锁定依赖、临时 HOME/数据根、受限本机 loopback 假服务器；不把合成通过当真实 stdio 命令、Windows/Linux 或 App native 证明。
- **完成条件**：必需检查全部通过，记录版本、命令和结果；failed、blocked、not-run 不由任务勾选替代。

## Assumptions

- 当前源码是唯一搬移来源；不从历史研究复制实现，不为减少文件行数强拆。
- 无关键行为未知，跳过 clarify；隔离可行性须实际验证，失败不得放宽保护继续。
- stdio 与 HTTP 已实际分流，本片只改善内部 Locality，不宣称公共 Interface 缩小或 Depth 增长。