# Implementation Plan: 搜索历史访问策略应用职责归位

**Spec**: `specs/106-search-history-access/spec.md`
**Baseline**: `7ea8898b5`（本地 `Master-2`，105 登记后）

## Technical Context

- Rust（stable 1.98）、axum；crate `screenpipe-engine`。
- 沿用 096–105 的机械原文模式：从基线读父文件，按文本标记切出单块，生成父/子全文并做可逆性断言；runner 冻结全文、29 项测试名单、固定与保护文件哈希。
- 回归基线为 engine lib 单测 `routes::search::tests`（29 项，0 ignored），测试模块原字节保留。

## Constitution Check

- 纯结构移动，不改 HTTP 合同、范围裁剪、空响应短路、`include_related` 抑制与隐私理由。
- 测试只使用合成内容与临时环境，不读真实录制/凭据，不启动 App/engine。
- 每 Task 独立 commit，合并 `--no-ff`；本片授权范围内。

## Approach

| 路径 | 变化 |
|---|---|
| `crates/screenpipe-engine/src/routes/search.rs` | T002 删除 424–455 的 33 行（含块尾空行），加 `mod history;` 与两名字 `use`；父 2307 → 2277 行（diff +3/−33） |
| `crates/screenpipe-engine/src/routes/search/history.rs` | 新建私有子模块；原块（2 处可见性调整，`use super::*`）；子 38 行 |

块边界（1-based）：

- A `424–455`（32 行）：`apply_search_history_access` 与 `apply_search_query_history_access` 及 doc/行内注释。

父级保留 `empty_search_response`、`classified_search_database_response`、`try_acquire_search_permit`、渲染、缓存、权限、两个 handler、middleware 与 tests。两个 handler（586、1161）的调用经父级 `use` 解析，调用点零改动。

## Verification

1. T001：runner `selfcheck` → 不留证据 `rehearse`（同 after 合同跑 29 项并恢复基线）→ `freeze` 一次 → `preflight-01.log` 与 `before.log`。
2. T002：`write` 从 manifest 机械写入 → `after.log` → `verify`。
3. 测试命令：`cargo test --offline --locked -p screenpipe-engine --lib routes::search::tests -- --test-threads=1`，预期 29 declared / 29 passed / 0 ignored。
4. 隔离：stable Rust 1.98、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target 与本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4245` sccache；不启动 App/engine。

## Phases

- Phase 1：T001 冻结合同与基线证据；生产源码零改动。
- Phase 2：T002 机械迁移并复验；随后按既有授权本地 `--no-ff` 集成并独立登记。
