# R10 Browser extension pairing 路由局部调查

- **日期**：2026-11-28
- **基线**：`4d63a1000`（本地 `Master-2`，122 登记后）
- **文件**：`crates/screenpipe-engine/src/connections_api.rs`，3614 行。
- **候选**：R10。本片处理 Browser extension pairing 路由，不关闭 R10 或 039。

## 迁移块

| 块 | 行 | 符号 | 说明 |
|---|---|---|---|
| A | 671–778 | 分区注释（671–675）、`browser_pair_origin`（677–682）、`browser_pair_origin_allowed`（684–695）、`browser_pair_client_allowed`（697–699）、`browser_pair_start`（701–723）、`browser_pair_status`（725–753）、`browser_pair_pending`（755–759）、`browser_pair_approve`（761–777）与尾空行（778） | 浏览器扩展 Origin/loopback guard、配对 start/status/pending/approve 路由 |

共 108 行。块前 670 为空行；块后 779 起为 Browser extension bridge wrappers 分区。

## 目标模块与接线

新建 `crates/screenpipe-engine/src/connections_api/browser_pairing.rs`，子模块 header + `use super::*;`：

父级在 122 的 `mod slack_telegram;` 接线之后新增：

```
mod browser_pairing;
use browser_pairing::{browser_pair_approve, browser_pair_pending, browser_pair_start, browser_pair_status};
#[cfg(test)]
use browser_pairing::browser_pair_client_allowed;

```

（含尾随空行，共 6 行。）

父级 `router` 中的注册行不变：

```
.route("/browser/pair/start", post(browser_pair_start))
.route("/browser/pair/status", get(browser_pair_status))
.route("/browser/pair/pending", get(browser_pair_pending))
.route("/browser/pair/approve", post(browser_pair_approve))
```

父文件 3614 → 3511 行；子 113 行。

## 可见性与路径

父级生产使用：`browser_pair_start`、`browser_pair_status`、`browser_pair_pending`、`browser_pair_approve` → `pub(super) async fn`。

父级 tests 直接使用：`browser_pair_client_allowed` → `pub(super) fn`。

仅子模块内使用、保持私有：`browser_pair_origin`、`browser_pair_origin_allowed`。

共享类型与状态实现留在父级：`BrowserPairingState`、`BrowserPairingRequest`、`BrowserPairingStatus`、`BrowserPairStartBody`、`BrowserPairStatusQuery`、`BrowserPairApproveBody`、`BrowserPairPendingResponse`、`BROWSER_PAIRING_TTL` 及相关 `impl`。

## 外部依赖

| 位置 | 依赖 | 保持方式 |
|---|---|---|
| `connections_api::router` | 四个 handler 名字与路径 | 父级 `use browser_pairing::{...}` |
| `ConnectionsState`、`BrowserPairingState` 与共享请求类型 | handler 参数/状态 | 父级类型经 `use super::*` 使用 |
| `HeaderMap`、`SocketAddr`、`ConnectInfo`、`StatusCode`、`Json`、`Query`、`State`、`Value`、`json!` | guard 与响应 | `use super::*` |
| tests | `BrowserPairingState::default()`、请求类型、`BrowserPairingStatus`、`browser_pair_client_allowed` | 类型留父级；helper `#[cfg(test)] use` |

## 测试

`connections_api` 四个 `#[cfg(test)]` 模块共 99 项（0 ignored）。直接覆盖本块的用例：`browser_pairing_approval_returns_token`、`browser_pairing_denial_never_returns_token`、`browser_pairing_unknown_request_reads_as_expired`、`browser_pairing_replaces_stale_pending_request_for_same_extension`、`browser_pairing_requires_loopback_and_extension_origin`（5 项）。

## 环境注意

测试为合成状态与 loopback header/address，不连接真实浏览器扩展或外部服务；Seatbelt 仍禁外网，仅放行本地 bind/inbound 与 `localhost:*`。

## 结构判断

- Origin/loopback guard 与 pairing handlers 是单一职责域；与 bridge wrappers、browser registry、Bee pairing 无交叉。
- 迁入私有 sibling 文件提升 Locality；父级保留共享状态类型、生命周期实现与 router 接线。
- 不关闭 R10：剩余约 3511 行（含 tests）职责未全部调查。

## 风险与未运行

- 未运行真实浏览器扩展、真实 API token、`/browser/pair/*` HTTP、多平台与性能；测试为合成内容。
- 本片迁移 108 行，R10 顶层四维不提升。