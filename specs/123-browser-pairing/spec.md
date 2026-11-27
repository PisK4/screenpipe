# Feature Specification: Browser extension pairing 路由职责归位

**Feature Branch**: `feature/refactor-123-browser-pairing`
**Created**: 2026-11-28
**Status**: Draft
**Input**: R10 第十个局部切片：将 `crates/screenpipe-engine/src/connections_api.rs` 的 Browser extension pairing 路由（origin/client guard、start/status/pending/approve handlers，671–778，108 行）原文迁入新建私有 `connections_api/browser_pairing.rs`

## User Scenarios & Testing

### User Story 1 - Browser extension pairing 路由合同保持不变（Priority: P1）

维护者需要在 `connections_api.rs` 中不再看到浏览器扩展来源校验、loopback guard、配对请求 start/status/pending/approve handlers，而 `POST /browser/pair/start`、`GET /browser/pair/status`、`GET /browser/pair/pending`、`POST /browser/pair/approve` 的注册、状态码、错误文案、token 发放与过期行为保持完全一致。

**Why this priority**: 纯结构重构；来源校验或配对状态响应任何变化都会影响浏览器扩展获取本地 API token 的安全边界。

**Independent Test**: 迁移前后运行 `cargo test --offline --locked -p screenpipe-engine --lib connections_api:: -- --test-threads=1`，四个测试模块共 99 项全名与结果一致；父/子文件与冻结目标逐字节相等。

**Acceptance Scenarios**:

1. **Given** loopback 请求且 Origin 为浏览器扩展 scheme，**When** start/status 配对，**Then** 请求被接受并保留原配对响应。
2. **Given** 非 loopback 请求或不允许的 Origin，**When** start/status 配对，**Then** 返回 403 与原错误文案。
3. **Given** pending/approve 请求，**When** 查询或审批配对，**Then** 保持原 pending JSON、404 错误与 `{ "ok": true }` 响应。
4. **Given** 配对请求超过 TTL，**When** 查询状态，**Then** 返回 `Expired` 且不返回 token。

### Edge Cases

- 单块迁移：671–778（108 行，含分区注释、四个 guard/handler 与尾空行）；块前 670 为空行，块后 779 起为 Browser extension bridge wrappers 分区。
- `BrowserPairingState`、`BrowserPairingRequest`、`BrowserPairingStatus`、请求 body 类型、`BROWSER_PAIRING_TTL` 与两个 `impl` 留在父级共享类型区，子模块经 `use super::*` 使用。
- 可见性：`browser_pair_client_allowed` 提升为 `pub(super) fn` 供父级 tests 直接调用；四个 handler 提升为 `pub(super)`；`browser_pair_origin` 与 `browser_pair_origin_allowed` 保持私有。
- 父级接线：`mod browser_pairing;`、生产导入四个 handler、`#[cfg(test)]` 导入 `browser_pair_client_allowed` 与尾随空行。
- 父 3614 → 3511 行；子 113 行（header 4 + `use super::*;` 2 + 107 行正文）。
- `HeaderMap`、`SocketAddr`、`ConnectionsState`、`ConnectInfo`、`Json`、`Query`、`State`、`StatusCode`、`Value` 与 `json!` 经 `use super::*` 可用。

## Requirements

### Functional Requirements

- **FR001**: 将 `connections_api.rs` 的 671–778（108 行）原文迁入新建私有 `connections_api/browser_pairing.rs`。
- **FR002**: 仅按上述清单调整可见性；父级共享类型与状态实现、origin helpers 保持原路径与可见性，零路径改写。
- **FR003**: 不新增抽象、依赖、trait 或 wrapper；不改变 router 注册、loopback/Origin 允许规则、TTL、token 发放、错误文案或状态码。
- **FR004**: 迁移前后 `connections_api::*` 99 项声明、全名与结果一致；测试模块原字节保留。
- **FR005**: 撤销接线并把块合回可逐字节还原基线；可见性逆变换可逐字节还原。

## Success Criteria

- **SC001**: 父 3511 行、子 113 行、块 108 行与可逆性逐字节断言全部通过。
- **SC002**: 迁移前后同一 lib 测试二进制 99 项均 99 passed / 0 failed / 0 ignored，全名不变。
- **SC003**: `verify` 断言父/子全文、固定/保护哈希、仅父/子两个产品路径变化。
- **SC004**: 除父/子与 `after.log` 外无其他产品改动。

## Assumptions

- 目标文件是本片唯一新增文件，与既有私有子模块并列。
- Browser pairing 的 5 项直接测试仍在父级，四个 tests 直接构造共享状态类型，一个 guard test 直接调用 `browser_pair_client_allowed`；因此仅该 helper 需要 `pub(super)`。
- 不声称公共 Interface 缩小或 Depth 增长；不关闭 R10 或 039。