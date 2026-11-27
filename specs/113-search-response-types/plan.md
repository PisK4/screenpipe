# Implementation Plan: 搜索响应类型簇职责归位

**Spec**: `specs/113-search-response-types/spec.md`
**Baseline**: `109ea29a8`（本地 `Master-2`，112 登记后）

## Technical Context

- Rust（stable 1.98）、axum/serde；crate `screenpipe-engine`。
- 沿用 096–112 的机械原文模式：从基线读父文件，按文本标记切出块，生成父/子全文并做可逆性断言；runner 冻结父/子全文、29 项测试名单、固定与保护文件哈希。
- 与 102–112 不同的点：目标是**已存在的已跟踪子文件** `render.rs`，runner 需同时冻结其迁移前全文并断言迁移后为“原全文 + 空行 + 块”，空白检查用 `git diff --check BASE -- <子路径>` 而非 `--no-index`。
- 回归基线为 engine lib 单测 `routes::search::tests`（29 项，0 ignored），测试模块原字节保留。

## Constitution Check

- 纯结构移动，不改字段、类型、serde 属性、派生宏或字段顺序。
- 测试只使用合成内容与临时环境，不读真实录制/凭据，不启动 App/engine。
- 每 Task 独立 commit，合并 `--no-ff`；本片授权范围内。

## Approach

| 路径 | 变化 |
|---|---|
| `crates/screenpipe-engine/src/routes/search.rs` | T002 删除 103–134（32 行），接线 +1 行；1098 → 1067 行 |
| `crates/screenpipe-engine/src/routes/search/render.rs` | T002 末尾追加空行与 31 行；84 → 116 行 |

父级接线（`pub use render::is_screenpipe_app;` 之后）：

```
pub use render::{SearchPrivacy, SearchResponse, StarredSearchHit};
```

父级保留 `SearchCacheEntry`、两个 handler、查询类型、缓存/权限/历史访问/admission/middleware 与 tests；`server.rs`、`endpoint_test.rs`、`activity_summary.rs`、`activity_ledger.rs` 的路径由父级 `pub use` 保持。

## Verification

1. T001：runner `selfcheck` → 不留证据 `rehearse`（同 after 合同跑 29 项并恢复两文件）→ `freeze` 一次 → `preflight-01.log` 与 `before.log`。
2. T002：`write` 从 manifest 机械写入父/子 → `after.log` → `verify`。
3. 测试命令：`cargo test --offline --locked -p screenpipe-engine --lib routes::search::tests -- --test-threads=1`，预期 29 declared / 29 passed / 0 ignored。
4. 隔离：stable Rust 1.98、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target 与本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4252` sccache；不启动 App/engine。

## Phases

- Phase 1：T001 冻结合同与基线证据；生产源码零改动。
- Phase 2：T002 机械迁移并复验；随后按既有授权本地 `--no-ff` 集成并独立登记。
