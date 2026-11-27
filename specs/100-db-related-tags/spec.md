# Feature Specification: 数据库相关标签聚合职责归位

**Feature Branch**: `feature/refactor-100-db-related-tags`
**Created**: 2026-11-27
**Status**: Draft
**Input**: C140 局部切片：将 `crates/screenpipe-db/src/db/search.rs` 的 `related_tags` 原文迁入私有 `db/search/related_tags.rs`

## User Scenarios & Testing

### User Story 1 - 既有搜索接口兼容（Priority: P1）

维护者需要在 `db/search.rs` 中只看到检索入口与其余明确职责；外部调用方（engine 的 `GET /search?...&include_related=true`）继续通过 `DatabaseManager::related_tags` 取得相同的共现标签与计数。

**Why this priority**: 这是纯结构重构，唯一价值是 Locality；任何调用方可见变化都不可接受。

**Independent Test**: 迁移前后运行 `crates/screenpipe-db/tests/db.rs` 的 42 项既有测试，测试全名与结果一致；父子文件与冻结目标逐字节相等。

**Acceptance Scenarios**:

1. **Given** 迁移后的 crate，**When** engine 调用 `state.db.related_tags(tags, limit)`，**Then** 方法签名、返回类型与 SQL 行为不变。
2. **Given** 空 tags、重复 tags、坏 JSON 记忆行与零 limit，**When** 调用方使用既有入口，**Then** 结果与迁移前一致（由 `test_related_tags_*` 覆盖）。
3. **Given** 迁移后的父文件，**When** 检索投影与其他子模块正常编译，**Then** 父级只需 `mod related_tags;`，不新增 `pub use`。

### Edge Cases

- `search.rs` 的 `related_tags` 位于 impl 尾部并紧接 impl 结束；迁移块含完整方法 doc 注释，没有在文件中部的前后依赖。
- 方法本身已是 `pub`，父模块不调用它，因此零可见性调整；子模块经 `use super::*` 取得 `serde_json`、`sqlx`、`DatabaseManager` 等名字。
- `memories.tags` 的 `json_valid` 守卫、输入 tags 的 `DISTINCT`/基数 CTE、`HAVING` 全匹配、`ORDER BY count DESC, name ASC` 与 `LIMIT` 逐字保留。

## Requirements

### Functional Requirements

- **FR001**: `db/search.rs` 中从 `related_tags` doc 注释起至 impl 结束前的 99 行原文迁入新建私有 `db/search/related_tags.rs`。
- **FR002**: `related_tags` 仍在 `DatabaseManager` 上且保持 `pub`；签名、参数、返回类型与错误类型不变；迁移零正文调整。
- **FR003**: 标签共现 SQL（`input`/`n`/`vision_matches`/`audio_matches`/`memory_matches`/`co` CTE、`json_each` 与 `json_valid` 守卫、`HAVING`、排序与 `LIMIT`）逐字保留。
- **FR004**: 父文件保留 `use super::*;`、既有四个 `mod` 与其余方法，只新增 `mod related_tags;`；`db/mod.rs`、其他子模块、engine caller、依赖与 schema 不改。
- **FR005**: 迁移前后 `cargo test --offline --locked -p screenpipe-db --test db -- --test-threads=1` 的 42 项声明、全名与结果一致。
- **FR006**: 撤销 `mod related_tags;` 并把子文件方法合回父 impl 尾部可逐字节还原基线。

## Success Criteria

### Measurable Outcomes

- **SC001**: 5 个父/子目标断言全部通过：99 行块、父 327 行、子 107 行、零正文调整、可逆性逐字节。
- **SC002**: 迁移前后同 1 个测试二进制 42 项声明（全部常规、0 ignored）均 42 passed / 0 failed / 0 ignored，全名不变。
- **SC003**: `verify` 断言父/子全文与 manifest 逐字节相等、固定/保护文件哈希无漂移、仅父/子两个产品路径变化。
- **SC004**: 除父/子与 `after.log` 外，`git status --porcelain -uall` 无其他产品改动。

## Assumptions

- 目标文件是本片唯一新增文件；`db/search/` 已是 096–099 建立的多子模块检索目录。
- 选择 `db.rs` 集成二进制是因为其中 `test_related_tags_co_occurrence` 与 `test_related_tags_edge_cases` 直接覆盖该方法；其余 40 项作为同文件回归基线。
- 不声称公共 Interface 缩小或 Depth 增长；不关闭 C140 完整候选或 039。
