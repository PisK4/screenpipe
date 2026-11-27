# Implementation Plan: 搜索相关标签分组与命名空间职责归位

**Spec**: `specs/105-search-related-tags/spec.md`
**Baseline**: `18fe2ca10`（本地 `Master-2`，104 登记后）

## Technical Context

- Rust（stable 1.98）、axum；crate `screenpipe-engine`。
- 沿用 096–104 的机械原文模式：从基线读父文件，按文本标记切出两个块，生成父/子全文并做可逆性断言；runner 冻结全文、29 项测试名单、固定与保护文件哈希。
- 回归基线为 engine lib 单测 `routes::search::tests`（29 项，0 ignored），测试模块原字节保留。

## Constitution Check

- 纯结构移动，不改 HTTP 合同、`related` 块内容/顺序、超时与错误降级、`RELATED_TAGS_LIMIT`。
- 测试只使用合成内容与临时环境，不读真实录制/凭据，不启动 App/engine。
- 每 Task 独立 commit，合并 `--no-ff`；本片授权范围内。

## Approach

| 路径 | 变化 |
|---|---|
| `crates/screenpipe-engine/src/routes/search.rs` | T002 删除两个块的 44 行，加 `mod related_tags;` 与四名字分组 `use`；父 2347 → 2307 行（diff +5/−45） |
| `crates/screenpipe-engine/src/routes/search/related_tags.rs` | 新建私有子模块；原两块（4 处可见性调整，无额外 import）；子 49 行 |

块边界（1-based）：

- A `332–342`（11 行）：`RELATED_TAGS_LIMIT` 与 `RELATED_TAGS_TIMEOUT_SECS` 及 doc。
- B `347–379`（33 行）：`related_namespace_key` 与 `group_related_tags` 及 doc。

父级保留 `SEARCH_RETRY_AFTER_SECS`（343–345）、`is_screenpipe_app`、渲染、缓存、权限、两个 handler、middleware 与 tests。handler 的三处常量/函数调用经父级 `use` 解析，调用点零改动。

## Verification

1. T001：runner `selfcheck` → 不留证据 `rehearse`（同 after 合同跑 29 项并恢复基线）→ `freeze` 一次 → `preflight-01.log` 与 `before.log`。
2. T002：`write` 从 manifest 机械写入 → `after.log` → `verify`。
3. 测试命令：`cargo test --offline --locked -p screenpipe-engine --lib routes::search::tests -- --test-threads=1`，预期 29 declared / 29 passed / 0 ignored。
4. 隔离：stable Rust 1.98、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target 与本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4244` sccache；不启动 App/engine。

## Phases

- Phase 1：T001 冻结合同与基线证据；生产源码零改动。
- Phase 2：T002 机械迁移并复验；随后按既有授权本地 `--no-ff` 集成并独立登记。
