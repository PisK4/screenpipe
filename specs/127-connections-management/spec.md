# Feature Specification: 通用连接管理职责归位

**Feature Branch**: `feature/refactor-127-connections-management`
**Created**: 2026-11-28
**Status**: Draft
**Input**: SDD 039 / R10 第十四个局部切片：集中通用连接管理和其专用的 MCP-OAuth 状态反查，保持调用者可见行为。

## Baseline & Scope

- **代码基线**：`f1e5b81c052977d53b0252209e8bb44f26bb3eb7`（126 登记后的本地 `Master-2`）；隔离 worktree `.claude/worktrees/feature+connections-management` 初始干净。主 checkout 既有 9 条 `docs/features` WIP 不属于本片。
- **所属阶段**：工程结构重构，不改变本地全开放版产品能力。
- **覆盖模块**：`crates/screenpipe-engine/src/connections_api.rs` 371–689 共 319 行连续块，目标为唯一新增产品源码、私有 `connections_api/management.rs`。
- **来源与前序规格**：SDD 039 / R10、本轮当前源码和调用方调查、114–126 的私有子模块形状；复用 126 已核隔离 profile 与精确 99 项测试名单。
- **已确认决定**：有界实施、每 Task 独立提交，局部通过后按已有授权本地 `--no-ff` 集成、移除 worktree 并保留分支；独立登记，不 push。
- **待定事项**：无；迁移边界、父级引用、共享类型与回归范围已盘点，冻结前演练确认编译。
- **非目标**：不迁共享类型、Browser pairing 状态、router 或测试；不改旧子模块、provider 注册表、MCP server store、连接管理器、凭据存储、依赖或调用方；不修改任何运行分支、权限、数据格式或 API；不运行真实服务/凭据/录制/App/native；不关闭 R10 或 039，不重试 043。

## User Scenarios & Testing

### User Story 1 - 连接管理合同保持不变 (Priority: P1)

维护者需要在一处维护连接列举、详情、保存、断开和测试，以及专用于列表状态的 MCP-OAuth 反查。界面和其他调用方继续使用原路径，得到相同的非密配置、连接状态与错误。

**Why this priority**: 连接状态误报、凭据回显或错接保存/删除 handler 会破坏现有使用；本轮只改变源码归属。
**Independent Test**: 隔离环境演练与正式迁移前后同一 lib 的 `connections_api::` 99 项全名/结果一致，全文、可逆性、固定/保护文件与 router/tests 不变断言通过。

**Acceptance Scenarios**:

1. **Given** 原有列表、详情、保存、断开和测试入口，**When** 完成职责归位，**Then** 路径、HTTP 方法别名、注册顺序、响应与错误合同不变。
2. **Given** MCP-OAuth URL 的尾斜杠、未知 provider、disabled server 或读取失败，**When** 列表反查连接状态，**Then** 原映射、过滤与 best-effort 降级原文保留。
3. **Given** 列表同时包含 provider、Apple/ICS 日历、WhatsApp 与浏览器，**When** 列表或详情生成响应，**Then** 原加锁/合并顺序、macOS cfg、浏览器描述与 safe config 投影不变，不新增凭据外发。
4. **Given** 四个父级测试模块，**When** 迁移后编译和运行，**Then** 不改测试正文或全名，保留 99 passed / 0 failed / 0 ignored。

### Edge Cases

- 371 行从 MCP-OAuth doc comment 起，689 是块尾空行，690 的 `pub fn router<S>` 不移动。
- 五个 handler 被父 router 使用，`connector_id_for_mcp_url` 被父测试直接引用；仅这六个函数升为 `pub(super)`。
- `MCP_OAUTH_PROVIDER_URLS`、`normalize_mcp_url`、`mcp_oauth_connected_ids` 仅块内使用，保持私有。
- `ConnectRequest` 同时被已交付 `instances.rs` 使用；`TestRequest` 及其他共享类型均留父，不扩大本片范围。
- `format_browser_description` / `is_native_calendar_available` 由父级导入并供子模块 `use super::*` 取得；不改已交付子模块或导入。

## Requirements

### Functional Requirements

- **FR-001**: 将上述 319 行原块归位到唯一新增 `connections_api/management.rs`；除六处函数可见性与七行父接线外逐字节保留，零路径/导入调整。
- **FR-002**: 原五个 handler 与 MCP-OAuth 状态辅助的运行正文、provider 表、加锁、顺序、默认/错误/降级、安全配置过滤均不变；不新增 wrapper、trait、依赖或运行分支。
- **FR-003**: 父 router、共享类型和四个测试模块全文保留；所有旧子模块、外部 caller 和固定产品文件不变；父生产仅导入五 handler，测试 helper 使用条件导入。
- **FR-004**: 演练、preflight-01、before、after 同一组 99 项全名，均 99 passed / 0 failed / 0 ignored；拒绝零测试、错名、重复名、ignored、FAILED 与日志覆写。
- **FR-005**: 从子目标恢复块尾空行并撤销六处可见性、父接线后逐字节拼回基线；冻结父/子全文、全部固定/保护路径及哈希；产品变化只限两路径。
- **FR-006**: 本地隔离检查仅合成 fixture/loopback mock，保护真实 HOME/Keychains，不读真实活动/录制/凭据、不连接外网；既有缓存或 sccache 不可用即 blocked，不下载或裸编译回退。

### 符号与可见性增量

| 分类 | 符号 | 目标 |
|---|---|---|
| 父生产共用 | `list_connections`、`get_connection`、`connect_integration`、`disconnect_integration`、`test_connection` | 五函数 `pub(super)`，父生产导入 |
| 父测试共用 | `connector_id_for_mcp_url` | `pub(super)`，父 `#[cfg(test)]` 导入 |
| 块内独用 | `MCP_OAUTH_PROVIDER_URLS`、`normalize_mcp_url`、`mcp_oauth_connected_ids` | 保持私有 |
| 父共享类型/导入 | `ConnectRequest`、`TestRequest`、`ConnectionsState` 与原 import | 原位原文，经 `use super::*` 取得 |

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 通用连接路由 | 父 router 的 `/`、`/:id` 与 `/:id/test`，包含 PUT/POST 别名 | 注册全文留父 | 方法、顺序与状态码不变 |
| MCP-OAuth 状态 | 11 项 URL 映射、尾斜杠归一、enabled/connected 过滤、读取失败空集合 | 原文归子 | 不改映射或错误策略 |
| 列表/详情 | 日历/WhatsApp/browser 合并，safe_connection_config 过滤 | 原实现归子 | 不新增密钥回显或运行行为 |
| 共享与旧调用方 | `server.rs` 的 router/共享类型路径、`instances.rs` 的 ConnectRequest | 零改动 | 公共 Interface 不变 |
| 99 项测试 | 四模块，含 provider URL、列表/详情合成 HTTP 回归 | 原位原文 | 全名与结果逐项一致 |

### Migration & Recovery Boundaries

- **保留与迁移**：仅源码职责归属，无用户数据、设置、数据库或部署迁移。
- **恢复要求**：冻结前演练用 `finally` 恢复父基线并仅移除演练自身创建的子文件；完整逆变换证明可还原。已提交历史不重写。
- **数据保护**：不删除或改写既有 migration，不移动或清空用户数据。
- **安全边界**：凭据投影、API 认证、OS 权限、PII 与录制控制不变；只用临时合成数据。

## Success Criteria

### Measurable Outcomes

- **SC-001**: 父 2952 → 2640 行，子 324 行；319 行原块、七行接线与六处可见性逆变换通过，零路径/导入调整。
- **SC-002**: 演练、preflight-01、before、after 同 99 项全名，均 99 passed / 0 failed / 0 ignored。
- **SC-003**: 父 router/tests 全文、旧子模块、固定与保护路径/哈希不变，产品仅父/子两路径。
- **SC-004**: 每 Task 通过后立即单独提交，持久记录实际命令、版本、产品身份、结果与未运行项，局部不冒充整体验收。

## Acceptance Evidence

- **证据记录**：`evidence/acceptance.md`、`evidence/manifest.json`、三份正式测试日志与 `scripts/checks.py`。
- **对应关系**：FR-001/002/003/005 → 全文/可逆/范围；FR-004 → 99 项精确回归；FR-006 → 隔离 profile/env；命令由 plan 确定。
- **环境要求**：stable 1.98/offline/locked、既有 target/ORT cache、临时 HOME/TMPDIR/data、白名单环境、Seatbelt 禁外网仅 loopback mock/sccache（4266）。
- **完成条件**：检查实际通过并记录，failed/blocked/not-run 保留；不把字符串/合成回归当作真实 MCP-OAuth、外部凭据 CRUD 或完整上游 Test 验收。

## Assumptions

- 块外只含父 router 对五个 handler 的引用，以及父测试对 connector helper 的引用；全仓源码查询见 `evidence/investigation.md`。
- 使用既有 `use super::*` 私有子模块形状，仅提升 Locality，不声称公共 Interface 缩小或 Depth 增长。
- 既有 `mcp_oauth_connector_tests::enriches_only_matching_connector_entries` 是算法片段模拟，不直接运行 `mcp_oauth_connected_ids`；列表/详情已有合成 router 覆盖，但不外推真实服务/Keychain 行为。
