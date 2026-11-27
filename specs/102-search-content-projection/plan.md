# Implementation Plan: 搜索路由内容投影职责归位

**Spec**: `specs/102-search-content-projection/spec.md`
**Baseline**: `46107838f`（本地 `Master-2`，C140 剩余复核合入后）

## Technical Context

- Rust（stable 1.98）、axum/oasgen、screenpipe-db/semantic；crate `screenpipe-engine`。
- 沿用 096–101 的机械原文模式：从基线读父文件，按行切片三个不连续块，生成父/子全文并做可逆性断言；runner 冻结全文、29 项测试名单、固定与保护文件哈希。
- 回归基线为 engine lib 单测 `routes::search::tests`（29 项，0 ignored），测试模块原字节保留。

## Constitution Check

- 纯结构移动，不改 HTTP 合同、公共 `ContentItem` 字段、截断/去重/帧提取行为。
- 测试只使用合成内容与临时环境，不读真实录制/凭据，不启动 App/engine。
- 每 Task 独立 commit，合并 `--no-ff`；本片授权范围内。

## Approach

| 路径 | 变化 |
|---|---|
| `crates/screenpipe-engine/src/routes/search.rs` | T002 删除三个块的 324 行，加 `mod content;`、三个私有 `use`、`#[cfg(test)] use` 两个常量与两个 `pub use`；父 2862 → 2542 行 |
| `crates/screenpipe-engine/src/routes/search/content.rs` | 新建私有子模块；`use super::*` + 原三块（5 处可见性调整）；子 332 行 |

块边界（1-based，含文档注释）：

- A `461–520`：`FRAME_EXTRACT_CONCURRENCY`、`MAX_INLINE_FRAMES_PER_SEARCH` 与 `attach_frames_to_ocr_items`；两个常量与函数改 `pub(super)`。
- B `588–610`：`truncate_middle`；保持 `pub`。
- C `622–862`：`search_result_to_content_item`、`semantic_kind_name`、`identity_quality_name`、`semantic_context_to_parsed_content`、`deduplicate_ocr_and_ui`；后两者改 `pub(super)`，前两者保持/维持私有。

父级保留 `related_namespace_key`、`SearchCacheEntry`/`build_search_cache_entry`、`is_screenpipe_app`、`compute_search_cache_key`、`render_*`、权限/相关标签 helper、两个 handler、middleware 与 tests。`search_result_to_content_item` 与 `truncate_middle` 经 `pub use` 保持 `crate::routes::search::*` 路径；`is_screenpipe_app` 不动。

## Verification

1. T001：runner `selfcheck` → 不留证据 `rehearse`（同 after 合同跑 29 项并恢复基线）→ `freeze` 一次 → `preflight-01.log` 与 `before.log`。
2. T002：`write` 从 manifest 机械写入 → `after.log` → `verify`。
3. 测试命令：`cargo test --offline --locked -p screenpipe-engine --lib routes::search::tests -- --test-threads=1`，预期 29 declared / 29 passed / 0 ignored。
4. 隔离：stable Rust 1.98、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target 与本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4241` sccache；不启动 App/engine。

## Phases

- Phase 1：T001 冻结合同与基线证据；生产源码零改动。
- Phase 2：T002 机械迁移并复验；随后按既有授权本地 `--no-ff` 集成并独立登记。
