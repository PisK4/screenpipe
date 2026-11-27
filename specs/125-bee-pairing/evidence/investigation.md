# R10 Bee pairing handlers 局部调查

- **日期**：2026-11-28
- **基线**：`7d2cfef11220abdbb7deaad2baa19fb54ffee29f`（本地 `Master-2`，124 登记后）
- **文件**：`crates/screenpipe-engine/src/connections_api.rs`，3481 行。
- **候选**：R10。本片仅处理 Bee pairing session state 与 start/poll handlers，不关闭 R10 或 SDD 039。

## 迁移块

| 块 | 行 | 职责 | 说明 |
|---|---|---|---|
| A | 1073–1218 | Bee pairing session state、TTL、poll 请求体与 start/poll handlers | 连续 146 行，含分区注释与尾空行；块前空行留父级，父 router 从 1219 行开始 |

迁移范围只用分区注释与 router 声明作为边界锚点。块外核对发现唯一两处引用是父 router 中 `/bee/pair/start` 与 `/bee/pair/poll` 的注册；内部 session 类型、map helper、TTL 与请求体没有块外引用。父级 tests 不引用这些符号。

## 目标模块与接线

新建 `crates/screenpipe-engine/src/connections_api/bee_pairing.rs`，使用标准 source header、`use super::*;` 与迁移块；两个 router handler 与 poll 请求体调整为 `pub(super)`，`post(bee_pair_poll)` 的父级注册需要 poll 请求体在父模块可见。

父级在 Browser bridge 接线之后追加：

```rust
mod bee_pairing;
use bee_pairing::{bee_pair_poll, bee_pair_start};

```

旧接线 3 行，新接线 6 行；父级目标 3338 行，子模块目标 151 行。router 注册与顺序不变。

## 父级依赖

`StdMutex`、`OnceLock`、`Instant`、`Duration`、`bee`、`build_default_client` 与 `ConnectionsState` 均在父级导入或定义；子模块通过 `use super::*` 取得同一绑定。父 router 继续经私有子模块导入两个 handler。

## 测试基线与边界

`connections_api` 四个 `#[cfg(test)]` 模块共有 99 项声明，全部常规、0 ignored。该源码范围没有 Bee pairing 直接测试；验收只能由编译期类型检查与同一 lib 的 99 项回归证明结构保持，不声称 Bee pairing 行为已验证。

测试使用既有离线隔离环境与合成/loopback fixture；不连接真实 Bee 服务，不访问真实凭据、录制内容、App/native 或外部网络。runner 的固定 inventory 使用本片特有符号检出相关源码及依赖文件，并对实际冻结数量如实记录。

## 范围与风险

- 保持 session 过期策略、协议调用顺序、状态码与响应、解密及凭据写入流程原文不变。
- ephemeral pairing secret 字段的命名和值不进入规格、runner 的标记/日志、验收、集成记录或提交信息；原始源码只由 manifest 机械冻结与生成。
- 不修改父 tests、router 注册、其他职责、依赖或旧 slice evidence。
- 未运行真实 Bee 配对、凭据、App/native、多平台、性能或录制验收。局部结果不提升 R10 或 SDD 039 顶层状态。
