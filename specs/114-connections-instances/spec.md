# Feature Specification: 连接命名实例路由职责归位

**Feature Branch**: `feature/refactor-114-connections-instances`
**Created**: 2026-11-27
**Status**: Draft
**Input**: R10 第一个局部切片：将 `crates/screenpipe-engine/src/connections_api.rs` 的 Multi-instance 路由（`list_instances`、`connect_instance`、`disconnect_instance_route` 与注释，623–746，124 行）原文迁入新建私有 `connections_api/instances.rs`

## User Scenarios & Testing

### User Story 1 - 命名实例的列出/保存/断开合同保持不变（Priority: P1）

维护者需要在 `connections_api.rs` 中不再看到命名实例的三个 handler，而“OAuth 实例与普通实例合并、凭据安全投影、命名实例 CRUD”集中在一个私有 Module；`GET /connections/:id/instances`、`PUT/DELETE /connections/:id/instances/:instance` 的注册、响应形状与错误语义保持完全一致。

**Why this priority**: 这是纯结构重构，唯一价值是 Locality；handler 可见性、OAuth 合并顺序、响应 JSON 字段或错误文案任一变化都会改变连接实例 API 的行为。

**Independent Test**: 迁移前后运行 `cargo test --offline --locked -p screenpipe-engine --lib connections_api:: -- --test-threads=1`，四个测试模块（`connections_api::{tests, calendar_error_response_tests, gcal_merge_tests, mcp_oauth_connector_tests}`）共 99 项全名与结果一致；父/子文件与冻结目标逐字节相等。

**Acceptance Scenarios**:

1. **Given** 一个 OAuth 集成与普通集成各有实例，**When** `GET /connections/:id/instances`，**Then** OAuth 实例先列出、同实例名合并 `connected`/`enabled`/`credentials`，响应形状不变。
2. **Given** 一个命名实例的保存请求，**When** `PUT /connections/:id/instances/:instance`，**Then** `ConnectionManager::connect_instance` 的调用与成功/错误响应不变。
3. **Given** 一个命名实例，**When** `DELETE /connections/:id/instances/:instance`，**Then** `disconnect_instance` 的调用与成功/错误响应不变。
4. **Given** router 在 `/:id` 之前注册多实例路由，**When** 编译并运行 `connections_api` 测试，**Then** 路由优先级与 `ConnectRequest` 路径保持。

### Edge Cases

- 单块迁移：623–746（124 行，含三行分区注释与尾空行）；块前 622 空行、块后 747 分隔注释保持。
- 三处可见性调整：三个 handler 改为 `pub(super) async fn`，供父级 `router` 使用；`ConnectionsState`、`ConnectRequest`、`oauth_store` 等经 `use super::*` 取得。
- 父级接线：新增 `mod instances;` 与 `use instances::{connect_instance, disconnect_instance_route, list_instances};` 共 3 行。
- 零路径改写：块内 `oauth_store::`、`screenpipe_connect::connections::all_integrations` 等均为父级 use 绑定或绝对路径。
- 父 5880 → 5759 行；子 129 行（header + `use super::*;` + 123 行正文 + 尾换行）。
- 99 项测试跨四个模块；`connection_reads_deduplicate_hybrid_named_instances` 经 router 直接覆盖本块的合并语义。

## Requirements

### Functional Requirements

- **FR001**: 将 `connections_api.rs` 的 623–746（124 行）原文迁入新建私有 `connections_api/instances.rs`。
- **FR002**: 三个 handler 改 `pub(super) async fn`；父级 `mod instances;` 与 `use instances::{...};` 保持 router 名字解析。
- **FR003**: 不新增抽象、依赖、trait 或 wrapper；不改变 OAuth 合并顺序、响应 JSON 字段、错误文案或路由注册顺序。
- **FR004**: 迁移前后 `connections_api::*` 99 项声明、全名与结果一致；测试模块原字节保留。
- **FR005**: 撤销接线并把块合回可逐字节还原基线；可见性逆变换可逐字节还原。

## Success Criteria

### Measurable Outcomes

- **SC001**: 父 5759 行、子 129 行、块 124 行与可逆性逐字节断言全部通过。
- **SC002**: 迁移前后同一 lib 测试二进制 99 项声明均 99 passed / 0 failed / 0 ignored，全名不变。
- **SC003**: `verify` 断言父/子全文与 manifest 逐字节相等、固定/保护文件哈希无漂移、仅父/子两个产品路径变化。
- **SC004**: 除父/子与 `after.log` 外，`git status --porcelain -uall` 无其他产品改动。

## Assumptions

- 目标文件是本片唯一新增文件，位于 `connections_api/` 新目录。
- 99 项测试的 8 项本地 mock 测试（wiremock/ICS feed）在 Seatbelt 下仅放行 loopback bind/inbound 与 `localhost:*` outbound；外网仍拒绝，测试为合成内容。
- 不声称公共 Interface 缩小或 Depth 增长；不关闭 R10 完整候选或 039。
