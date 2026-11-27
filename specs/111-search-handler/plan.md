# Implementation Plan: 搜索主 handler 职责归位

**Spec**: `specs/111-search-handler/spec.md`
**Baseline**: `40d2a4a1e`（本地 `Master-2`，110 登记后）

## Technical Context

- Rust（stable 1.98）、axum；crate `screenpipe-engine`。
- 沿用 096–110 的机械原文模式：从基线读父文件，按文本标记切出单块，生成父/子全文并做可逆性断言；runner 冻结全文、29 项测试名单、固定与保护文件哈希。
- 回归基线为 engine lib 单测 `routes::search::tests`（29 项，0 ignored），测试模块原字节保留。

## Constitution Check

- 纯结构移动，不改搜索主 handler 的请求解析、缓存、历史访问、权限过滤、渲染与错误映射。
- 测试只使用合成内容与临时环境，不读真实录制/凭据，不启动 App/engine。
- 每 Task 独立 commit，合并 `--no-ff`；本片授权范围内。

## Approach

| 路径 | 变化 |
|---|---|
| `crates/screenpipe-engine/src/routes/search.rs` | T002 删除 338–1014（677 行），加 `mod handler;`、`pub(crate) use` 与一个空行；父 2066 → 1392 行（diff +3/−677） |
| `crates/screenpipe-engine/src/routes/search/handler.rs` | 新建私有子模块；单块（注释 + `#[oasgen]` + handler，`use super::*`）；子 682 行 |

块边界（1-based，含尾空行）：`338–1014`（677 行）——`// Update the search function`、`#[oasgen]`、`search` 与之后的空行。

路径改写：块内两处 `&super::starred::stamp(` → `&super::super::starred::stamp(`；`crate::privacy_filter::global()` 不动。局部 `enum SearchPage`/`enum Field` 随块迁移。

父级保留 `SearchQuery`/`PaginationQuery`/`SearchContentType`、请求反序列化辅助、`keyword_search_handler`、缓存/权限/历史访问/admission/middleware/render 与 tests。`server.rs` 经父级复导出保持路径。

## Verification

1. T001：runner `selfcheck` → 不留证据 `rehearse`（同 after 合同跑 29 项并恢复基线）→ `freeze` 一次 → `preflight-01.log` 与 `before.log`。
2. T002：`write` 从 manifest 机械写入 → `after.log` → `verify`。
3. 测试命令：`cargo test --offline --locked -p screenpipe-engine --lib routes::search::tests -- --test-threads=1`，预期 29 declared / 29 passed / 0 ignored。
4. 隔离：stable Rust 1.98、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target 与本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4250` sccache；不启动 App/engine。

## Phases

- Phase 1：T001 冻结合同与基线证据；生产源码零改动。
- Phase 2：T002 机械迁移并复验；随后按既有授权本地 `--no-ff` 集成并独立登记。
