# Feature Specification: Bee pairing handlers 职责归位

**Feature Branch**: `feature/refactor-125-bee-pairing`
**Created**: 2026-11-28
**Status**: Draft
**Input**: R10 第十二个局部切片：将 `crates/screenpipe-engine/src/connections_api.rs` 的 Bee pairing server-side session state 与 start/poll handlers（1073–1218，146 行）原文迁入新建私有 `connections_api/bee_pairing.rs`

## User Scenarios & Testing

### User Story 1 - Bee pairing handlers 合同保持不变（Priority: P1）

维护者需要把 Bee one-click pairing 的 session state、过期策略、poll 请求体与 start/poll handlers 从 `connections_api.rs` 移入独立私有 Module；`/bee/pair/start` 与 `/bee/pair/poll` 的注册、请求/响应、配对流程及 credential 写入保持不变。

**Why this priority**: 纯结构重构；错接 start/poll handler 会影响设备配对、短期 session state 与连接凭据保存。

**Independent Test**: 迁移前后运行 `cargo test --offline --locked -p screenpipe-engine --lib connections_api:: -- --test-threads=1`，同一 lib 二进制 99 项全名与结果一致；父/子文件与冻结目标逐字节相等。Bee 配对无直接测试覆盖，本验收不声称配对行为已验证。

**Acceptance Scenarios**:

1. **Given** `/bee/pair/start` 请求，**When** 父级 router 分发至迁出的 handler，**Then** handler 的参数、状态码、响应字段与对 Bee 配对协议的调用保持原样。
2. **Given** `/bee/pair/poll` 的 pending、completed、expired 或 unknown 状态，**When** 父级 router 分发至迁出的 handler，**Then** 原有轮询结果、解密与连接凭据写入流程保持原样。
3. **Given** 两条既有路由注册，**When** 完成迁移，**Then** 路径、方法、handler 名称与注册顺序保持不变，只有父级经新私有子模块导入两个 handler。

### Edge Cases

- 单块迁移：1073–1218（146 行，包含分区注释、session state、TTL、poll 请求体、两个 handler 与尾空行）；块前一空行留父级，router 从 1219 行开始。
- 父级接线只在 Browser bridge 接线之后增加 `mod bee_pairing;` 与两个 handler 的导入；父文件目标 3338 行，子文件目标 151 行。
- `BeePairingSession`、session map 辅助函数与 TTL 保持子模块私有；两个 router handler 与 poll 请求体调整为 `pub(super)`，使父级 router 可将完整 handler 注册传给 `post()`。
- ephemeral pairing secret 字段保持原样且仅用于现有 session 流程；不得在新文档、runner 或提交信息中记录其字段名。
- `ConnectionsState`、`StdMutex`、`OnceLock`、`Instant`、`Duration`、`bee` 与 `build_default_client` 由父级导入或定义，并由 `use super::*` 供子模块使用。
- 父级两条 router 注册保持不变；父级 tests、其他子模块、依赖与调用方不改。
- 本片没有 Bee pairing 直接测试；仅以编译期类型检查与同一 lib 的 99 项回归证明结构保持，不声称配对运行行为已验证。

## Requirements

### Functional Requirements

- **FR001**: 将 `connections_api.rs` 的 Bee pairing 分区块（1073–1218，146 行）原文迁入新建私有 `connections_api/bee_pairing.rs`。
- **FR002**: 将两个 router handler 与 poll 请求体提升为 `pub(super)`，供父级 router 注册 handler；session state、TTL 与 router 注册保持原样。
- **FR003**: 不新增抽象、依赖、trait 或 wrapper；不改变路由、配对协议调用、短期 session 生命周期、结果映射、解密或连接凭据写入流程。
- **FR004**: 迁移前后 `connections_api::` 99 项声明、全名与结果一致；固定源码及既有 specs/evidence 不漂移。
- **FR005**: 撤销接线并把块合回可逐字节还原基线；可见性逆变换可逐字节还原。

## Success Criteria

- **SC001**: 父文件为 3338 行、子文件为 151 行、迁移块为 146 行；拼回、去接线与可见性逆变换逐字节断言全部通过。
- **SC002**: preflight-01、before、after 的同一 lib 测试二进制均 99 passed / 0 failed / 0 ignored，测试全名不变。
- **SC003**: `verify` 断言父/子全文、固定/保护哈希及仅允许的两个产品源码路径变化。
- **SC004**: 除父/子源码与本片明确允许的 SDD/evidence 文件外，无其他文件变化；Bee pairing runtime 行为不作为本片已验证结论。

## Assumptions

- 目标文件是本片唯一新增产品源码文件，与既有私有子模块并列。
- `bee_pair_start` 与 `bee_pair_poll` 的唯一父级引用是 router 注册；session 辅助与类型没有块外引用。
- 测试回归仅证明编译结构与既有 `connections_api::` 行为未退化；不关闭 R10 或 SDD 039。
