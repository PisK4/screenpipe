# Feature Specification: MCP OAuth 协议辅助职责归位

**Feature Branch**: `feature/refactor-090-mcp-oauth`
**Created**: 2026-11-27
**Status**: Draft
**Input**: 039 整轮代码重构实施；C115 仅处理已有 OAuth 协议辅助职责，不改变行为。

## Baseline & Scope

- **代码基线**：`0919b3819df7f7e3754ba04bac1b415dfea7ea0a`（本地 `Master-2`）；`crates/screenpipe-connect/src/mcp_servers.rs` 为 1918 行、blob `a078d3a69acfeb45ba80c3dbe4dd86d3a871a96a`；`mcp_servers/http.rs` blob `f9e8252f16f34c76416d7cca847e56b6e1b27eef`，`mcp_servers/stdio.rs` blob `dc7b0d056292b0ffd61b8c46f5102737a7a0f8eb`，`mcp_servers/store.rs` blob `029662994f2cc5081c9d3632a549edd3930f139f`。
- **所属阶段**：本地全开放版的工程结构整理；候选 C115 的第四个局部切片。
- **覆盖模块**：`screenpipe-connect` 中 OAuth 的密钥键名、PKCE、metadata/授权服务器 URL 发现、scope 缺省、token 响应归一与 Authorization 头构造。
- **来源与前序规格**：039 历史研究 `14b02b63481333ee5e86ba80f3468052b4eec810`、总控 C115；048 已迁 HTTP 传输，087 已迁 stdio 传输，089 已迁文件存储层，本片只处理 OAuth 纯辅助函数。
- **已确认决定**：保持行为的机械迁移、隔离合成测试、逐 Task 本地提交与验收后本地 no-ff 集成已有整轮授权。
- **待定事项**：无行为决策；精确行界、import 收缩和检查入口由 plan/manifest 固定。
- **非目标**：不迁移 OAuth 类型定义、`McpServerStore` 的 `start_oauth*`/`complete_oauth`/`discover_oauth`/`refresh_oauth_token`/`auth_headers_for` 等方法、SecretStore、per-server 锁、配置校验、Pi-context 渲染或 31 项测试；不改 URL 候选顺序、PKCE 长度/编码、token 字段映射或 Bearer 大小写；不增加依赖、外部能力或用户配置；不关闭 C115 整候选、043 或 039 整轮。不执行真实 OAuth 端点、认证、录制、App native；不 push、安装、发布或删除 worktree。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 既有 OAuth 连接流程兼容 (Priority: P1)

设置页与 engine 的 MCP OAuth 授权流程，在辅助函数移动后仍得到相同的授权 URL、PKCE 校验、metadata 发现顺序、token 映射与 Authorization 头，不需要重新授权或迁移配置。

**Why this priority**: PKCE verifier 长度与编码、well-known URL 候选顺序、confidential client secret 与 Bearer 大小写中任何细微变化都可能让既有授权服务器拒绝请求；本片只改善维护时的职责集中。

**Independent Test**: 使用隔离合成测试，对同一合同在迁移前后执行同组测试，并比对生产代码原文与全部调用方。

**Acceptance Scenarios**:

1. **Given** 一个 OAuth 配置，**When** 生成 state/verifier/challenge，**Then** 保留 43 字符 base64url-no-pad verifier、S256 challenge 与随机 state 行为。
2. **Given** 一个 resource/issuer，**When** 构造 well-known URL，**Then** 保留 origin、RFC path、path-appended 候选顺序与去重。
3. **Given** token 端点响应，**When** 归一为内部 token，**Then** 保留 fallback refresh、client_secret、resource、expiry 与 scope 映射。
4. **Given** 既有 headers 与 token，**When** 构造请求头，**Then** 保留大小写不敏感的旧 Authorization 移除、`Bearer ` 规范大小写与追加顺序。

### Edge Cases

- URI 解析失败仍返回既有 `invalid MCP resource URL`/`invalid OAuth issuer URL` 错误。
- `scopes_supported` 缺少 `offline_access` 时返回空 scope；存在时仅返回 `offline_access`。
- 缺失 refresh token、缺失 `expires_in`、缺失 `token_type` 时保留既有 `Option` 语义。
- 旧 Authorization 头大小写变体均被移除，其余 header 顺序不变。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 保留所有既有调用点、参数、返回类型与行为；调用方源码无需改变。
- **FR-002**: OAuth 纯辅助函数集中归属一个私有 Module；类型定义、store 方法与流程编排仍由现有 owner 管理，不增加转发层、公共出口或重复实现。
- **FR-003**: 保留全部键名、PKCE、URL 候选、scope、token 映射与 header 行为；生产代码仅机械迁移，不顺手修复。
- **FR-004**: 原 31 项测试逐项保留且迁移前后均实际运行；测试不迁移、全名不变，精确名称和数量在 plan/manifest 固定，禁止 0 tests 假通过。
- **FR-005**: 仅临时数据目录与合成配置；无外网和真实 HOME/Keychains 访问，不运行真实 OAuth 端点、OS 授权或 App native；缺任何必需验证则不完成。
- **FR-006**: 固定完整基线、原文和调用方；逐 Task 提交，记录失败/未运行及真实集成，不改写历史证据或放大局部状态。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 公共调用 | `McpOAuthConfig/Start/Status` 类型与 store 方法不变 | 完全保留 | 无公共导入/调用方改动 |
| OAuth 辅助 | 原文件 1027–1191 行，11 个私有 fn | 集中到私有 `oauth` Module | 原文只允许 `pub(super)` 与文件头/import |
| OAuth 类型 | 82–200 行留父 | 原位保留 | 无字段或 serde 变化 |
| 其他职责 | store/SecretStore/per-server 锁/校验/上下文/31 项测试 | 原位保留 | 无数据或执行策略变化 |
| 测试保护 | 父 17 项 + `http` 14 项 | 同组前后回归 | 不替换成真实业务或平台证明 |

### Migration & Recovery Boundaries

- **保留与迁移**：无用户数据、配置文件、公开导入迁移；OAuth 授权流程与已存 token 不变。
- **恢复要求**：现有 URL/PKCE/token/header 行为不变；失败不修改历史提交、SecretStore 或用户配置。
- **数据保护**：不得查询或改写真实 SecretStore、`mcp_servers.json`、凭据或运行数据；所有写入限临时 fixture 和本片文件。
- **安全边界**：调用方认证、OS 授权、暂停/过滤、PII 释放、单 writer 与磁盘完整性合同均不变。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 原有 PKCE、URL 发现、token 映射与 header 构造的合成兼容检查前后均通过，错误、顺序与字段无回归。
- **SC-002**: 维护者可在一个职责归属中找到 OAuth 纯协议辅助；父级只保留类型、store 方法与私有 `use`，无重复逻辑、转发层或调用方迁移。
- **SC-003**: 所有本片必需检查都有可复验命令、精确测试名单、退出状态、隔离条件和代码版本；失败及未运行不算通过。
- **SC-004**: 实际产品提交与本地集成可追溯；总控只登记已完成的 C115 局部，不宣称 039 整轮完成。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md` 与 `evidence/`，原始日志独占创建、不覆盖。
- **对应关系**：FR001/002/006 → 全文迁移及调用方固定检查；FR003/004 → 同组前后精确合同测试；FR005 → 显式环境/沙箱及临时 fixture。
- **环境要求**：已有缓存、离线锁定依赖、临时 HOME/数据根、受限本机 loopback 假服务器；不把合成通过当真实 OAuth 端点或 App native 证明。
- **完成条件**：必需检查全部通过，记录版本、命令和结果；failed、blocked、not-run 不由任务勾选替代。

## Assumptions

- 当前源码是唯一搬移来源；不从历史研究复制实现，不为减少文件行数强拆。
- 无关键行为未知，跳过 clarify；隔离可行性须实际验证，失败不得放宽保护继续。
- OAuth 纯辅助可与类型/store 方法分离，本片只改善内部 Locality，不宣称公共 Interface 缩小或 Depth 增长。