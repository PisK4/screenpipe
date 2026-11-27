# R10 Browser extension bridge wrappers 局部调查

- **日期**：2026-11-28
- **基线**：`da0d9cf85`（本地 `Master-2`，123 登记后）
- **文件**：`crates/screenpipe-engine/src/connections_api.rs`，3511 行。
- **候选**：R10。本片处理 Browser extension bridge wrappers，不关闭 R10 或 039。

## 迁移块

| 块 | 行 | 符号 | 说明 |
|---|---|---|---|
| A | 676–708 | 分区注释（676–679）、`browser_ws`（681–687）、`browser_eval`（689–694）、`browser_cookies`（696–701）、`browser_status`（703–707）与尾空行（708） | 从 `ConnectionsState` 提取 `browser_bridge`，转发到 `routes::browser` 的 WebSocket、eval、cookies、status wrappers |

共 33 行。块前 675 为空行；块后 709 起为 Browser registry 分区。

## 目标模块与接线

新建 `crates/screenpipe-engine/src/connections_api/browser_bridge.rs`，子模块 header + `use super::*;`：

父级在 123 的 `mod browser_pairing;` 接线之后新增：

```
mod browser_bridge;
use browser_bridge::{browser_cookies, browser_eval, browser_status, browser_ws};

```

（含尾随空行，共 3 行。）

父级 `router` 中的注册行不变：

```
.route("/browser/ws", get(browser_ws))
.route("/browser/eval", post(browser_eval))
.route("/browser/cookies", post(browser_cookies))
.route("/browser/status", get(browser_status))
```

父文件 3511 → 3481 行；子 38 行。

## 可见性与路径

父级 router 使用：`browser_ws`、`browser_eval`、`browser_cookies`、`browser_status` → `pub(super) async fn`。

仅子模块内使用、保持私有的状态字段与底层 route handler 路径不变；本块无 tests-only helper。

## 外部依赖

| 位置 | 依赖 | 保持方式 |
|---|---|---|
| `connections_api::router` | 四个 wrapper 名字与路径 | 父级 `use browser_bridge::{...}` |
| `ConnectionsState` | `browser_bridge` 字段 | 父级类型经 `use super::*` 使用 |
| `WebSocketLifecycle`、`Extension`、`State`、`Json` 与底层 browser request/response 类型 | wrapper 参数与响应 | `use super::*`；全限定底层类型保持原样 |
| tests | `browser_eval` 路径行为通过 router 测试 | 父级 router 注册保持不变 |

## 测试

`connections_api` 四个 `#[cfg(test)]` 模块共 99 项（0 ignored）。直接关联本块的既有用例为 `tests::browser_eval_forwards_session_owner_header`；其余 wrapper 通过编译期类型检查与总回归覆盖。

## 环境注意

测试为合成 browser bridge/loopback 内容，不连接真实浏览器扩展、WebSocket 或外部服务；Seatbelt 仍禁外网，仅放行本地 bind/inbound 与 `localhost:*`。

## 结构判断

- 四个从 ConnectionsState 提取 bridge 并转发到底层 routes 的薄 wrapper 是单一职责域；与 pairing、browser registry、Bee pairing 无交叉。
- 迁入私有 sibling 文件提升 Locality；父级只保留 router 名字与 tests 使用的整体路径。
- 不关闭 R10：剩余约 3481 行（含 tests）职责未全部调查。

## 风险与未运行

- 未运行真实浏览器扩展、WebSocket、cookies/status API、多平台与性能；测试为合成内容。
- 本片迁移 33 行，R10 顶层四维不提升。