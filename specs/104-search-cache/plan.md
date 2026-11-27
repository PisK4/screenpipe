# Implementation Plan: 搜索缓存编码与键职责归位

**Spec**: `specs/104-search-cache/spec.md`
**Baseline**: `3cd59847d`（本地 `Master-2`，103 登记后）

## Technical Context

- Rust（stable 1.98）、axum、serde_json、moka 缓存；crate `screenpipe-engine`。
- 沿用 096–103 的机械原文模式：从基线读父文件，按文本标记切出两个块，生成父/子全文并做可逆性断言；runner 冻结全文、29 项测试名单、固定与保护文件哈希。
- 回归基线为 engine lib 单测 `routes::search::tests`（29 项，0 ignored），测试模块原字节保留。

## Constitution Check

- 纯结构移动，不改 HTTP 合同、缓存键输入、缓存上限、`crate::server` 对 `SearchCacheEntry`/`weight()` 的路径与可见性。
- 测试只使用合成内容与临时环境，不读真实录制/凭据，不启动 App/engine。
- 每 Task 独立 commit，合并 `--no-ff`；本片授权范围内。

## Approach

| 路径 | 变化 |
|---|---|
| `crates/screenpipe-engine/src/routes/search.rs` | T002 删除两个块的 71 行（另含块尾空行），加 `mod cache;`、函数私有 `use`、`#[cfg(test)]` 常量 `use` 与 `pub use cache::SearchCacheEntry;`；父 2414 → 2347 行 |
| `crates/screenpipe-engine/src/routes/search/cache.rs` | 新建私有子模块；`use super::*` + 原两块（5 处可见性调整）；子 78 行 |

块边界（1-based，含块尾空行）：

- A `375–404`（30 行）：`SearchCacheEntry`、两个上限常量、`weight()`、`build_search_cache_entry`。
- B `416–456`（41 行）：`compute_search_cache_key` 及其 doc 注释；保持 `pub(crate)`。

父级保留 `is_screenpipe_app`（406–414）、`render_cached_search`、`render_search`、两个 handler、相关标签、middleware 与 tests。`SearchCacheEntry` 经 `pub use` 保持 `crate::routes::search::SearchCacheEntry` 路径；`server.rs` 零改动。

## Verification

1. T001：runner `selfcheck` → 不留证据 `rehearse`（同 after 合同跑 29 项并恢复基线）→ `freeze` 一次 → `preflight-01.log` 与 `before.log`。
2. T002：`write` 从 manifest 机械写入 → `after.log` → `verify`。
3. 测试命令：`cargo test --offline --locked -p screenpipe-engine --lib routes::search::tests -- --test-threads=1`，预期 29 declared / 29 passed / 0 ignored。
4. 隔离：stable Rust 1.98、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target 与本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4243` sccache；不启动 App/engine。

## Phases

- Phase 1：T001 冻结合同与基线证据；生产源码零改动。
- Phase 2：T002 机械迁移并复验；随后按既有授权本地 `--no-ff` 集成并独立登记。
