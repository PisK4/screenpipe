# Feature Specification: 数据库搜索投影分发职责归位

**Feature Branch**: `feature/refactor-099-db-search-projection`
**Created**: 2026-11-27
**Status**: Draft
**Input**: SDD 039 / C140 局部切片：把 `crates/screenpipe-db` 的搜索投影分发实现收拢到私有子模块

## User Scenarios & Testing

### User Story 1 - 既有搜索行为不变（Priority: P1）

使用 `/search`、关键词检索、标签过滤与分页的调用方继续通过 `DatabaseManager::search` / `search_with_tags*` 获得与迁移前相同的行、顺序、合并与分页结果；数据库层维护者能在单一私有模块内找到内容类型分发、并行子查询合并与全局排序逻辑。

**Why this priority**: 这是纯结构重构，唯一价值是 Locality；任何行为变化都不可接受。

**Independent Test**: 迁移前后运行同一组 5 个集成测试二进制（46 项声明），逐项同名同结果；编译期证明父级两处转发仍解析。

**Acceptance Scenarios**:

1. **Given** 既有临时 SQLite 数据，**When** 调用 `search`，**Then** OCR/AX/音频/UI/输入/记忆各分支的过滤、合并、排序与 `limit/offset` 与迁移前一致。
2. **Given** `ContentType::All`，**When** 多子查询并行后全局排序分页，**Then** 结果集合、顺序与分页裁剪不变。
3. **Given** 迁移后的 crate，**When** `search_with_tags_ordered` 与轻量入口调用投影方法，**Then** 只依赖唯一可见性调整 `pub(super)`，公开面与 caller 不变。

### Edge Cases

- `search_with_tags_ordered_projection` 被父模块两个入口调用（`search_with_tags_ordered` 与 `search_with_tags_ordered_lightweight`），迁移后必须仍能解析（唯一可见性调整）。
- 投影方法调用的 `ocr::search_ocr` 是兄弟子模块的 `pub(super)`，投影子模块作为 `db::search` 的后代仍可解析（既有事实，本片不改）。
- 无 ignored 测试；不新增手工探针。

## Requirements

- **FR001**: `db/search.rs` 中连续的 `search_with_tags_ordered_projection`（227–602 行，376 行，含上方 `#[allow(clippy::too_many_arguments)]`）原文迁入新建私有 `db/search/projection.rs`。
- **FR002**: 公开方法仍在 `DatabaseManager` 上，crate 外路径、签名、返回类型不变；唯一正文调整是投影方法改 `pub(super)`。
- **FR003**: 父文件只新增 `mod projection;`，保留 `use super::*`、`mod audio;`、`mod count;`、`mod ocr;` 与其余方法；`db/mod.rs`、engine 调用方、依赖不改。
- **FR004**: 内容类型分发、并行子查询、标签过滤、结果合并、排序与分页裁剪逐字保留。
- **FR005**: 迁移不读取真实数据、不启动 App/engine；测试使用临时 SQLite，真实 HOME/Keychains 不可读写、网络仅放行本轮 sccache。
- **FR006**: T001 只写合同与基线证据，生产源码零改动；T002 只从冻结 manifest 机械写入。

### Key Entities

- `DatabaseManager`：既有公开类型，方法集合与可见面不变。

## Success Criteria

- **SC001**: 迁移前后 5 个测试二进制、46 项声明同名同结果（46 passed / 0 failed / 0 ignored）。
- **SC002**: 冻结 manifest 的父/子全文与工作区逐字节相等；撤销 `mod projection;` 并合回块可逐字节还原基线。
- **SC003**: `git status --porcelain -uall` 仅父文件修改、子文件新增与 after.log；固定/保护文件哈希无漂移。
- **SC004**: 不新增或改变任何 `pub` 项、依赖、数据库 schema 或 caller。

## Assumptions

- `use super::*` 在子模块可取得父文件经 glob 带入的 db 模块名字（096–098 已验证）。
- 子模块是 `db` 的后代，可访问 `DatabaseManager` 私有字段；`ocr::search_ocr` 的 `pub(super)` 对兄弟子模块可见。
- 现有 5 个集成测试二进制不依赖真实模型、网络或用户目录。
- 本片不覆盖 C140 帧 OCR/AX payload/时间戳与标签及 Hybrid 职责。
