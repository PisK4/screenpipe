# R10 WhatsApp 路由局部调查

- **日期**：2026-11-28
- **基线**：`2b33643bd`（本地 `Master-2`，117 登记后）
- **文件**：`crates/screenpipe-engine/src/connections_api.rs`，5434 行。
- **候选**：R10。本片处理 WhatsApp 路由块，不关闭 R10 或 039。

## 迁移块

| 块 | 行 | 符号 | 说明 |
|---|---|---|---|
| A | 643–675 | 分区注释（643–645）、`whatsapp_pair`（647–660）、`whatsapp_status`（662–667）、`whatsapp_disconnect`（669–674）与尾空行 | 启动 QR 配对、查询配对状态、登出并清除会话 |

共 33 行。块后 676 起为 native Calendar 分区注释。

## 目标模块与接线

新建 `crates/screenpipe-engine/src/connections_api/whatsapp.rs`，子模块 header + `use super::*;`：

父级在 117 的 `mod oauth_callback;` 接线之后新增：

```
mod whatsapp;
use whatsapp::{whatsapp_disconnect, whatsapp_pair, whatsapp_status};
```

（含尾随空行，共 3 行。）

父级 `router` 中的注册行不变：

```
.route("/whatsapp/pair", post(whatsapp_pair))
.route("/whatsapp/status", get(whatsapp_status))
.route("/whatsapp/disconnect", post(whatsapp_disconnect))
```

父文件 5434 → 5404 行；子 38 行。

## 可见性与路径

- 三个 handler 私有 → `pub(super) async fn`（父 router）。
- `WhatsAppPairRequest`（line 320）留在父级共享类型区，子模块经 `use super::*` 使用。
- `ConnectionsState`、`Json`、`StatusCode`、`json!` 经 `use super::*` 可用；零路径改写。
- `state.wa` 是 `Arc<Mutex<WhatsAppGateway>>`，加锁与调用顺序原样保留。

## 外部依赖

| 位置 | 依赖 | 保持方式 |
|---|---|---|
| `connections_api::router` | 三个 handler 名字与路径 | 父级 `use whatsapp::{...}` |
| `ConnectionsState` | `wa` 网关 | `use super::*` |
| `WhatsAppPairRequest` | `bun_path` 字段 | 父级类型定义 + `use super::*` |

## 测试

`connections_api` 四个 `#[cfg(test)]` 模块共 99 项（0 ignored）。本块无直接测试；路由注册与 handler 签名由编译期检查，响应形状由 99 项同二进制回归兜底。

## 环境注意

99 项中 8 项使用 loopback mock。Seatbelt 放行 local bind/inbound 与 `localhost:*` outbound，仍禁外网；测试为合成内容，不接真实 WhatsApp 网关。

## 结构判断

- WhatsApp 三个 handler 是单一职责：把 pairing 状态机的调用面暴露为 HTTP；与 Calendar、OAuth callback、proxy 无交叉。
- 迁入私有 sibling 文件提升 Locality；父级只保留 router 名字。
- 不关闭 R10：剩余约 5404 行（含 tests）职责未全部调查。

## 风险与未运行

- 未运行真实 WhatsApp 网关、QR 配对、`/whatsapp/*` HTTP、多平台与性能；测试为合成内容。
- 本片只迁移 33 行，R10 顶层四维不提升。
