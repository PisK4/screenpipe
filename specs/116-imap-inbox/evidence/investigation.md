# R10 IMAP 收件箱路由局部调查

- **日期**：2026-11-27
- **基线**：`dd2a03650`（本地 `Master-2`，115 登记后）
- **文件**：`crates/screenpipe-engine/src/connections_api.rs`，5679 行。
- **候选**：R10。本片处理 IMAP 收件箱路由块，不关闭 R10 或 039。

## 迁移块

| 块 | 行 | 符号 | 说明 |
|---|---|---|---|
| A | 1438–1542 | 分区注释（1438–1442）、`ImapMessagesQuery`、`ImapMailboxQuery`、`imap_creds`、`imap_messages`、`imap_message`、`imap_mailboxes` 与尾空行 | 凭据读取/未连接错误；消息列表、单封取件与邮箱夹列表 |

共 105 行。块后 1543 起为 OAuth callback 分区注释。

## 目标模块与接线

新建 `crates/screenpipe-engine/src/connections_api/imap.rs`，子模块以标准 header + `use super::*;` 开头，正文为迁移块（六处可见性调整）。

父级在 115 的 `mod ics_calendar;` 接线之后新增：

```
mod imap;
use imap::{imap_mailboxes, imap_message, imap_messages};
```

父级 `router` 中的注册行不变：

```
.route("/imap/messages", get(imap_messages))
.route("/imap/messages/:uid", get(imap_message))
.route("/imap/mailboxes", get(imap_mailboxes))
```

父文件 5679 → 5577 行；子 110 行。

## 可见性与路径

- 三个 handler 私有 → `pub(super) async fn`（父 router）。
- 两个查询类型私有 → `pub(super) struct`：`pub(super)` handler 签名引用它们时 Rust 拒绝私有类型；`ImapMessagesQuery::query` 字段 → `pub(super)` 供 tests 读取。`imap_creds` 保持私有。
- `ConnectionsState`、`StatusCode`/`Json`/`Path`/`Query`/`State`、`json!`/`Map`/`Value` 经 `use super::*` 取得；`screenpipe_connect::connections::imap` 为绝对路径；零路径改写。

## 外部依赖

| 位置 | 依赖 | 保持方式 |
|---|---|---|
| `connections_api::router` | 三个 handler 名字与路径 | 父级 `use imap::{...}` |
| `ConnectionManager::get_credentials("imap")` | 凭据读取 | `state.cm` |
| `screenpipe_connect::connections::imap::{list_messages, get_message, list_mailboxes}` | 协议工作 | 绝对路径 |

## 测试

`connections_api` 四个 `#[cfg(test)]` 模块共 99 项（0 ignored）。直接覆盖本块：`connections_api::tests::imap_search_query_reaches_the_connector_with_control_bytes_intact`（经 `/imap/messages?query=...&limit=5` 断言控制字节原样到达 connector）。其余作为同二进制回归基线。

## 环境注意

99 项中 8 项使用 wiremock/本地 ICS feed（loopback HTTP）。Seatbelt 放行 local bind/inbound 与 `localhost:*` outbound，仍禁全部外网；测试为合成内容，不接真实 IMAP。

## 结构判断

- IMAP 是单一职责：IMAP 非 HTTP，无法走通用凭据代理，因此服务端完成协议工作且应用密码不离开进程；与 native/Google Calendar、OAuth callback、credential proxy 无交叉。
- 迁入私有 sibling 文件提升 Locality；不新增公共导出。
- 不关闭 R10：剩余约 5577 行（含 tests）职责未全部调查。

## 风险与未运行

- 未运行真实 IMAP 连接/凭据、真实 `/imap/*` HTTP、App/native、多平台与性能；测试为合成内容。
- 本片只迁移 105 行，R10 顶层四维不提升。
