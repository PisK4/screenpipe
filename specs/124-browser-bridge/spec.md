# Feature Specification: Browser extension bridge wrappers 职责归位

**Feature Branch**: `feature/refactor-124-browser-bridge`
**Created**: 2026-11-28
**Status**: Draft
**Input**: R10 第十一个局部切片：将 `crates/screenpipe-engine/src/connections_api.rs` 的 Browser extension bridge wrappers（分区注释、`browser_ws`、`browser_eval`、`browser_cookies`、`browser_status`，676–708，33 行）原文迁入新建私有 `connections_api/browser_bridge.rs`

## User Scenarios & Testing

### User Story 1 - Browser bridge wrappers 合同保持不变（Priority: P1）

维护者需要把从 `ConnectionsState` 提取 `browser_bridge` 并转发到 `routes::browser` 的四个薄 wrapper 从 `connections_api.rs` 移入独立私有 Module，而 `/browser/ws`、`/browser/eval`、`/browser/cookies`、`/browser/status` 的注册、参数传递与响应类型保持完全一致。

**Why this priority**: 纯结构重构；这些 wrapper 是浏览器扩展与底层 browser routes 之间的状态适配 seam，错误接线会破坏 WebSocket 生命周期、session owner header 或 cookie/status 转发。

**Independent Test**: 迁移前后运行 `cargo test --offline --locked -p screenpipe-engine --lib connections_api:: -- --test-threads=1`，四个测试模块共 99 项全名与结果一致；父/子文件与冻结目标逐字节相等。

**Acceptance Scenarios**:

1. **Given** `/browser/ws` 请求，**When** wrapper 转发到 `routes::browser::browser_ws_handler`，**Then** 继续传递 `browser_bridge` 与可选 `WebSocketLifecycle`。
2. **Given** `/browser/eval` 请求，**When** wrapper 转发，**Then** 继续传递 `EvalRequestBody` 与 `browser_bridge`，并保留原响应。
3. **Given** `/browser/cookies` 或 `/browser/status` 请求，**When** wrapper 转发，**Then** 继续传递 `CookieRequestBody` 或 `browser_bridge`，并保留原响应。
4. **Given** 已存在的 router 注册与 `browser_eval_forwards_session_owner_header` 测试，**When** 完成迁移，**Then** 路径、handler 名称与测试行为不变。

### Edge Cases

- 单块迁移：676–708（33 行，含分区注释、四个 wrapper 与尾空行）；块前 675 为空行，块后 709 起为 Browser registry 分区。
- `browser_bridge` 字段与 `ConnectionsState` 留在父级；子模块经 `use super::*` 使用。
- `WebSocketLifecycle`、`Extension`、`State`、`Json`、`ConnectionsState` 与底层 browser handler 的全限定类型保持不变。
- 可见性：四个 wrapper 提升为 `pub(super)` 供父级 router 接线；无 tests-only helper 或新增 `#[cfg(test)]` 导入。
- 父级接线：`mod browser_bridge;`、生产导入四个 wrapper 与尾随空行；父 3511 → 3481 行；子 38 行（header 4 + `use super::*;` 2 + 32 行正文）。

## Requirements

### Functional Requirements

- **FR001**: 将 `connections_api.rs` 的 676–708（33 行）原文迁入新建私有 `connections_api/browser_bridge.rs`。
- **FR002**: 四个 wrapper 仅提升为 `pub(super)`；父级 router 注册、底层 handler 调用、参数顺序与响应类型保持原样。
- **FR003**: 不新增抽象、依赖、trait 或 wrapper；不改变 WebSocket lifecycle、session owner header、cookies/status 转发或 router 路径。
- **FR004**: 迁移前后 `connections_api::*` 99 项声明、全名与结果一致；父级 tests 与既有源码原字节保留。
- **FR005**: 撤销接线并把块合回可逐字节还原基线；可见性逆变换可逐字节还原。

## Success Criteria

- **SC001**: 父 3481 行、子 38 行、块 33 行与可逆性逐字节断言全部通过。
- **SC002**: 迁移前后同一 lib 测试二进制 99 项均 99 passed / 0 failed / 0 ignored，全名不变。
- **SC003**: `verify` 断言父/子全文、固定/保护哈希、仅父/子两个产品路径变化。
- **SC004**: 除父/子与 `after.log` 外无其他产品改动。

## Assumptions

- 目标文件是本片唯一新增文件，与既有私有子模块并列。
- `browser_eval_forwards_session_owner_header` 仍在父级 tests；本块没有 tests-only helper。
- 不声称公共 Interface 缩小或 Depth 增长；不关闭 R10 或 039。