# Feature Specification: WhatsApp 路由职责归位

**Feature Branch**: `feature/refactor-118-whatsapp-routes`
**Created**: 2026-11-28
**Status**: Draft
**Input**: R10 第五个局部切片：将 `crates/screenpipe-engine/src/connections_api.rs` 的 WhatsApp 路由（分区注释、`whatsapp_pair`、`whatsapp_status`、`whatsapp_disconnect`，643–675，33 行）原文迁入新建私有 `connections_api/whatsapp.rs`

## User Scenarios & Testing

### User Story 1 - WhatsApp 配对/状态/断开合同保持不变（Priority: P1）

维护者需要在 `connections_api.rs` 中不再看到 WhatsApp 三个 handler，而配对、状态查询与登出集中在私有 Module；`POST /whatsapp/pair`、`GET /whatsapp/status`、`POST /whatsapp/disconnect` 的注册、状态码、JSON 形状与网关调用顺序保持完全一致。

**Why this priority**: 纯结构重构；handler 可见性、`state.wa` 加锁顺序、`start_pairing(&body.bun_path)` 参数或响应字段任一变化都会改变配对流程行为。

**Independent Test**: 迁移前后运行 `cargo test --offline --locked -p screenpipe-engine --lib connections_api:: -- --test-threads=1`，四个测试模块共 99 项全名与结果一致；父/子文件与冻结目标逐字节相等。

**Acceptance Scenarios**:

1. **Given** 合法 `bun_path`，**When** 调用 pair，**Then** 网关 `start_pairing` 成功返回 `{"success":true}`，失败返回 500 与 `{"error":...}`。
2. **Given** 网关存在，**When** 调用 status，**Then** 返回 `{"status": ...}` 且不修改会话。
3. **Given** 网关已配对，**When** 调用 disconnect，**Then** 先 `logout` 再返回 `{"success":true}`。
4. **Given** router 在 `/:id` 之前注册三条 `/whatsapp/*`，**When** 编译并运行测试，**Then** 路径与 handler 名字保持。

### Edge Cases

- 单块迁移：643–675（33 行，含三行分区注释、三个 handler 与尾空行）。
- 可见性：三个 handler 均改 `pub(super) async fn`；`WhatsAppPairRequest` 留在父级共享类型区（line 320）。
- 父级接线 3 行：`mod whatsapp;`、`use whatsapp::{whatsapp_disconnect, whatsapp_pair, whatsapp_status};` 与尾随空行。
- 父 5434 → 5404 行；子 38 行（header 4 + `use super::*;` 2 + 33）。
- `ConnectionsState`、`Json`、`StatusCode`、`json!` 经 `use super::*` 可用，零路径改写。
- 本块无直接测试；行为不变由编译期类型检查与 99 项同二进制回归证明。

## Requirements

### Functional Requirements

- **FR001**: 将 `connections_api.rs` 的 643–675（33 行）原文迁入新建私有 `connections_api/whatsapp.rs`。
- **FR002**: 三个 handler 改 `pub(super)`；`WhatsAppPairRequest` 与网关字段保持在父级。
- **FR003**: 不新增抽象、依赖、trait 或 wrapper；不改变路由注册、状态码、JSON 字段或日志。
- **FR004**: 迁移前后 `connections_api::*` 99 项声明、全名与结果一致；测试模块原字节保留。
- **FR005**: 撤销接线并把块合回可逐字节还原基线；可见性逆变换可逐字节还原。

## Success Criteria

- **SC001**: 父 5404 行、子 38 行、块 33 行与可逆性逐字节断言全部通过。
- **SC002**: 迁移前后同一 lib 测试二进制 99 项均 99 passed / 0 failed / 0 ignored，全名不变。
- **SC003**: `verify` 断言父/子全文、固定/保护哈希、仅父/子两个产品路径变化。
- **SC004**: 除父/子与 `after.log` 外无其他产品改动。

## Assumptions

- 目标文件是本片唯一新增文件，与 `instances.rs`、`ics_calendar.rs`、`imap.rs`、`oauth_callback.rs` 并列。
- 99 项中 loopback mock 仅在 Seatbelt 内放行本地 bind/inbound 与 `localhost:*`；外网拒绝，合成内容。
- 不声称公共 Interface 缩小或 Depth 增长；不关闭 R10 或 039。
