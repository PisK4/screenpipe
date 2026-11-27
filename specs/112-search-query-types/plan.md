# Implementation Plan: 搜索查询参数类型簇职责归位

**Spec**: `specs/112-search-query-types/spec.md`
**Baseline**: `6c181c37a`（本地 `Master-2`，111 登记后）

## Technical Context

- Rust（stable 1.98）、axum/serde；crate `screenpipe-engine`。
- 沿用 096–111 的机械原文模式：从基线读父文件，按文本标记切出三段，生成父/子全文并做可逆性断言；runner 冻结全文、29 项测试名单、固定与保护文件哈希。
- 回归基线为 engine lib 单测 `routes::search::tests`（29 项，0 ignored），测试模块原字节保留。

## Constitution Check

- 纯结构移动，不改查询参数字段、serde 属性、默认值、别名或解析顺序。
- 测试只使用合成内容与临时环境，不读真实录制/凭据，不启动 App/engine。
- 每 Task 独立 commit，合并 `--no-ff`；本片授权范围内。

## Approach

| 路径 | 变化 |
|---|---|
| `crates/screenpipe-engine/src/routes/search.rs` | T002 删除三段（A 95–136、B 137–308、C 341–428，共 302 行），接线 3 行换 11 行；1392 → 1098 行 |
| `crates/screenpipe-engine/src/routes/search/query.rs` | 新建私有子模块；三段拼接（`use super::*`）；子 307 行 |

可见性调整：

- `SearchContentType::database_type`/`permission_name` → `pub(super) fn`。
- `SearchQuery` 30 个字段、`PaginationQuery` 2 个字段、`KeywordSearchRequest` 9 个字段 → `pub(super)`。
- `deserialize_flexible_bool`/`deserialize_flexible_bool_option`/`parse_flexible_bool` → `pub(super) fn`；`deserialize_number_from_string` 与逗号分隔/默认值辅助保持 `pub(crate)`。

路径改写：4 处 `"super::time::deserialize_flexible_datetime_option"` → `"super::super::time::..."`。

父级接线：

```
mod query;
use query::parse_flexible_bool;
pub(crate) use query::{
    default_limit, default_speaker_ids, from_comma_separated_array, from_comma_separated_string,
    from_comma_separated_string_array, KeywordSearchRequest, PaginationQuery, SearchContentType,
    SearchQuery,
};
```

父级保留响应类型、两个 handler、缓存/权限/历史访问/admission/middleware/render 与 tests；`speakers.rs` 的两个辅助路径由父级复导出保持。

## Verification

1. T001：runner `selfcheck` → 不留证据 `rehearse`（同 after 合同跑 29 项并恢复基线）→ `freeze` 一次 → `preflight-01.log` 与 `before.log`。
2. T002：`write` 从 manifest 机械写入 → `after.log` → `verify`。
3. 测试命令：`cargo test --offline --locked -p screenpipe-engine --lib routes::search::tests -- --test-threads=1`，预期 29 declared / 29 passed / 0 ignored。
4. 隔离：stable Rust 1.98、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target 与本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4251` sccache；不启动 App/engine。

## Phases

- Phase 1：T001 冻结合同与基线证据；生产源码零改动。
- Phase 2：T002 机械迁移并复验；随后按既有授权本地 `--no-ff` 集成并独立登记。
