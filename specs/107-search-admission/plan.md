# Implementation Plan: 搜索 admission 与降级响应职责归位

**Spec**: `specs/107-search-admission/spec.md`
**Baseline**: `974b0bfc9`（本地 `Master-2`，106 登记后）

## Technical Context

- Rust（stable 1.98）、axum；crate `screenpipe-engine`。
- 沿用 096–106 的机械原文模式：从基线读父文件，按文本标记切出三块，生成父/子全文并做可逆性断言；runner 冻结全文、29 项测试名单、固定与保护文件哈希。
- 回归基线为 engine lib 单测 `routes::search::tests`（29 项，0 ignored），测试模块原字节保留。

## Constitution Check

- 纯结构移动，不改 HTTP 降级响应、重试头、错误分类与许可语义。
- 测试只使用合成内容与临时环境，不读真实录制/凭据，不启动 App/engine。
- 每 Task 独立 commit，合并 `--no-ff`；本片授权范围内。

## Approach

| 路径 | 变化 |
|---|---|
| `crates/screenpipe-engine/src/routes/search.rs` | T002 删除三块 49 行（含接缝空行），加 `mod admission;` 与五名字分组 `use`；父 2277 → 2234 行（diff +6/−49） |
| `crates/screenpipe-engine/src/routes/search/admission.rs` | 新建私有子模块；三块（5 处可见性调整，`use super::*`）；子 54 行 |

块边界（1-based）：

- A `340–343`（3 行内容 + 空行）：`SEARCH_RETRY_AFTER_SECS` 及 doc。
- B `382–409`（26 行内容 + 空行）：`search_overloaded_response`、`search_timeout_response`。
- C `410–426`（16 行内容 + 空行）：`classified_search_database_response` 及 doc、`try_acquire_search_permit`。

父级保留 `is_screenpipe_app`（344–352）、`render_search`/`render_cached_search`（354–380）、`empty_search_response`、两个 handler、middleware 与 tests。两个 handler 的五处调用经父级 `use` 解析，调用点零改动。

## Verification

1. T001：runner `selfcheck` → 不留证据 `rehearse`（同 after 合同跑 29 项并恢复基线）→ `freeze` 一次 → `preflight-01.log` 与 `before.log`。
2. T002：`write` 从 manifest 机械写入 → `after.log` → `verify`。
3. 测试命令：`cargo test --offline --locked -p screenpipe-engine --lib routes::search::tests -- --test-threads=1`，预期 29 declared / 29 passed / 0 ignored。
4. 隔离：stable Rust 1.98、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target 与本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4246` sccache；不启动 App/engine。

## Phases

- Phase 1：T001 冻结合同与基线证据；生产源码零改动。
- Phase 2：T002 机械迁移并复验；随后按既有授权本地 `--no-ff` 集成并独立登记。
