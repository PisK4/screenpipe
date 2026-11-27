# R11 搜索读快照 middleware 局部调查

- **日期**：2026-11-27
- **基线**：`688694539`（本地 `Master-2`，107 admission 切片登记后）
- **文件**：`crates/screenpipe-engine/src/routes/search.rs`，blob `8f7af2cb18cd8b4d64fbf492ffa87fb1d4e9d672`，2234 行。
- **候选**：R11。本片只处理“读请求共享 DB 快照”的 middleware 职责，不关闭 R11 或 039。

## 迁移块

| 块 | 行 | 符号 | 说明 |
|---|---|---|---|
| A | 2207–2234 | `storage_snapshot_middleware` 及 doc | GET `/search`、`/search/keyword`、`/elements`、帧子路径与 POST `/raw_sql` 在读快照内执行；非读请求直接放行；快照失败返回 503 |

单块 28 行，位于文件末尾（tests 模块之后）。迁移连同前导空行 2206 一起删除，父文件以 tests 模块的 `}` 结束。

## Interface 与 caller

| 符号 | 可见性（迁移后） | 调用点 |
|---|---|---|
| `storage_snapshot_middleware` | 保持 `pub(crate) async fn` | `server.rs:1335` 经 `crate::routes::search::storage_snapshot_middleware` 注册 |

父级新增 `pub(crate) use middleware::storage_snapshot_middleware;` 保持 crate 内路径；子模块为私有，不复导出其他名字。

## 测试

`routes::search::tests` 29 项（0 ignored）。middleware 无专属测试；本片以同二进制回归、`server.rs` 固定哈希与编译证明注册路径不变，不声称运行过中间件行为。

## 结构判断

- 中间件是独立职责：把路径判定与读快照建立集中在一处，避免 handler 与 server 注册各自携带路径集合。迁移后 `search.rs` 只剩公共类型、响应渲染、两个 handler 与 tests。
- 与父级只共享 `AppState`/`Arc`/`StatusCode`；函数体原有全限定 axum 路径与局部 `IntoResponse` use 保留，子模块 `use super::*` 均被使用。
- 不把路径集合改为常量或抽象：原文的 inline 匹配保持不变，最小移动。

## 风险与未运行

- 未运行真实 HTTP `/search`、`/elements`、帧子路径或 `/raw_sql`，未验证中间件在运行时确实建立共享快照；测试为合成内容。
- server 注册顺序、router 层叠与真实 DB 快照行为不在本片证明范围；仅由 `server.rs` 固定哈希与编译保证路径不变。
- R11 的 handler、关键词端点与渲染簇未在本片调查；R11 顶层状态不提升。
