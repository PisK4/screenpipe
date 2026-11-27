# Implementation Plan: 搜索渲染簇职责归位

**Spec**: `specs/109-search-render/spec.md`
**Baseline**: `0f85297ef`（本地 `Master-2`，108 登记后）

## Technical Context

- Rust（stable 1.98）、axum；crate `screenpipe-engine`。
- 沿用 096–108 的机械原文模式：从基线读父文件，按文本标记切出五块，生成父/子全文并做可逆性断言；runner 冻结全文、29 项测试名单、固定与保护文件哈希。
- 回归基线为 engine lib 单测 `routes::search::tests`（29 项，0 ignored），测试模块原字节保留。

## Constitution Check

- 纯结构移动，不改响应渲染分支、缓存正文、空结果形状与过滤语义。
- 测试只使用合成内容与临时环境，不读真实录制/凭据，不启动 App/engine。
- 每 Task 独立 commit，合并 `--no-ff`；本片授权范围内。

## Approach

| 路径 | 变化 |
|---|---|
| `crates/screenpipe-engine/src/routes/search.rs` | T002 删除五块 79 行（含接缝空行），加 `mod render;`、私有 `use`、`pub(crate) use`、`pub use` 与一个空行；父 2208 → 2134 行（diff +5/−79） |
| `crates/screenpipe-engine/src/routes/search/render.rs` | 新建私有子模块；五块（4 处 `pub(super)`、一处 `super::super::starred` 路径、`use super::*`）；子 84 行 |

块边界（1-based，含尾空行）：

- A `308–319`（12 行）：`captured_at`。
- B `342–348`（7 行）：`search_privacy`（保持 `pub(crate)`）。
- C `349–358`（10 行）：`is_screenpipe_app` 及 doc（保持 `pub`）。
- D `359–386`（28 行）：`render_search` 及 doc、`render_cached_search`。
- E `387–408`（22 行）：`empty_search_response`。

父级保留 320–341 的 `SearchResponse`/`SearchPrivacy`、两个 handler、缓存、权限、历史访问、admission、middleware 与 tests。父级四个调用点经私有 `use` 解析，外部 `search_privacy`/`is_screenpipe_app` 路径经复导出保持不变。

## Verification

1. T001：runner `selfcheck` → 不留证据 `rehearse`（同 after 合同跑 29 项并恢复基线）→ `freeze` 一次 → `preflight-01.log` 与 `before.log`。
2. T002：`write` 从 manifest 机械写入 → `after.log` → `verify`。
3. 测试命令：`cargo test --offline --locked -p screenpipe-engine --lib routes::search::tests -- --test-threads=1`，预期 29 declared / 29 passed / 0 ignored。
4. 隔离：stable Rust 1.98、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target 与本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4248` sccache；不启动 App/engine。

## Phases

- Phase 1：T001 冻结合同与基线证据；生产源码零改动。
- Phase 2：T002 机械迁移并复验；随后按既有授权本地 `--no-ff` 集成并独立登记。
