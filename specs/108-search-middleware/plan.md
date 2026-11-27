# Implementation Plan: 搜索读快照 middleware 职责归位

**Spec**: `specs/108-search-middleware/spec.md`
**Baseline**: `688694539`（本地 `Master-2`，107 登记后）

## Technical Context

- Rust（stable 1.98）、axum；crate `screenpipe-engine`。
- 沿用 096–107 的机械原文模式：从基线读父文件，按文本标记切出文件末尾单块，生成父/子全文并做可逆性断言；runner 冻结全文、29 项测试名单、固定与保护文件哈希。
- 回归基线为 engine lib 单测 `routes::search::tests`（29 项，0 ignored），测试模块原字节保留；middleware 无专属测试，靠 `server.rs` 固定哈希与编译证明注册路径不变。

## Constitution Check

- 纯结构移动，不改中间件路径匹配、放行条件、快照建立与错误响应。
- 测试只使用合成内容与临时环境，不读真实录制/凭据，不启动 App/engine。
- 每 Task 独立 commit，合并 `--no-ff`；本片授权范围内。

## Approach

| 路径 | 变化 |
|---|---|
| `crates/screenpipe-engine/src/routes/search.rs` | T002 删除文件末尾块与前导空行共 29 行，加 `mod middleware;` 与 `pub(crate) use`；父 2234 → 2208 行（diff +3/−29） |
| `crates/screenpipe-engine/src/routes/search/middleware.rs` | 新建私有子模块；原块（保持 `pub(crate)`，`use super::*`）；子 34 行 |

块边界（1-based）：A `2207–2234`（28 行，doc 与 `storage_snapshot_middleware`）；迁移起点含前导空行 2206，使父文件以 `}` 结束。

父级保留 `pub(crate) async fn search`、`keyword_search_handler`、renders、admission、history、cache、permissions、related_tags 与 tests；`server.rs:1335` 经父级复导出调用，零改动。

## Verification

1. T001：runner `selfcheck` → 不留证据 `rehearse`（同 after 合同跑 29 项并恢复基线）→ `freeze` 一次 → `preflight-01.log` 与 `before.log`。
2. T002：`write` 从 manifest 机械写入 → `after.log` → `verify`。
3. 测试命令：`cargo test --offline --locked -p screenpipe-engine --lib routes::search::tests -- --test-threads=1`，预期 29 declared / 29 passed / 0 ignored。
4. 隔离：stable Rust 1.98、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target 与本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4247` sccache；不启动 App/engine。

## Phases

- Phase 1：T001 冻结合同与基线证据；生产源码零改动。
- Phase 2：T002 机械迁移并复验；随后按既有授权本地 `--no-ff` 集成并独立登记。
