# Implementation Plan: 搜索路由 Pipe 权限边界职责归位

**Spec**: `specs/103-search-pipe-permissions/spec.md`
**Baseline**: `409bbe74e`（本地 `Master-2`，102 登记后）

## Technical Context

- Rust（stable 1.98）、axum/oasgen、screenpipe-core Pipe permissions；crate `screenpipe-engine`。
- 沿用 096–102 的机械原文模式：从基线读父文件，按文本标记切出两个块，生成父/子全文并做可逆性断言；runner 冻结全文、29 项测试名单、固定与保护文件哈希。
- 回归基线为 engine lib 单测 `routes::search::tests`（29 项，0 ignored），测试模块原字节保留。

## Constitution Check

- 纯结构移动，不改 HTTP 合同、Pipe 权限判定顺序/文案、公共 `OptionalPipePerms` crate 内路径。
- 测试只使用合成内容与临时环境，不读真实录制/凭据，不启动 App/engine。
- 每 Task 独立 commit，合并 `--no-ff`；本片授权范围内。

## Approach

| 路径 | 变化 |
|---|---|
| `crates/screenpipe-engine/src/routes/search.rs` | T002 删除两个块的 131 行，加 `mod permissions;`、两个函数私有 `use` 与 `pub(crate) use OptionalPipePerms`；axum import 收缩、`PipePermissions` 改 `#[cfg(test)]`；父 2542 → 2414 行 |
| `crates/screenpipe-engine/src/routes/search/permissions.rs` | 新建私有子模块；`use super::*` + 三个直接 import + 原两块（2 处可见性调整）；子 142 行 |

块边界（1-based，含文档注释）：

- A `18–46`：`OptionalPipePerms` doc、tuple struct、`FromRequestParts` impl 与 `OaParameter` impl；保持 `pub(crate)`。
- B `254–355`：`validate_pipe_search_permissions` 与 `pipe_can_access_content_item`；两者改 `pub(super)`。

父级保留 `SearchContentType`、`SearchQuery`、`PaginationQuery`、`deserialize_number_from_string`、`deserialize_flexible_bool*`、`parse_flexible_bool`、缓存/相关标签/render、两个 handler、middleware 与 tests。`OptionalPipePerms` 经 `pub(crate) use` 保持 `crate::routes::search::OptionalPipePerms` 路径；兄弟模块零改动。

## Verification

1. T001：runner `selfcheck` → 不留证据 `rehearse`（同 after 合同跑 29 项并恢复基线）→ `freeze` 一次 → `preflight-01.log` 与 `before.log`。
2. T002：`write` 从 manifest 机械写入 → `after.log` → `verify`。
3. 测试命令：`cargo test --offline --locked -p screenpipe-engine --lib routes::search::tests -- --test-threads=1`，预期 29 declared / 29 passed / 0 ignored。
4. 隔离：stable Rust 1.98、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target 与本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4242` sccache；不启动 App/engine。

## Phases

- Phase 1：T001 冻结合同与基线证据；生产源码零改动。
- Phase 2：T002 机械迁移并复验；随后按既有授权本地 `--no-ff` 集成并独立登记。
