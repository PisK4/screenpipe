# Feature Specification: 数据库搜索计数职责归位

**Feature Branch**: `feature/refactor-098-db-count-search`
**Created**: 2026-11-27
**Status**: Draft
**Input**: SDD 039 / C140 局部切片：把 `crates/screenpipe-db` 的搜索计数实现收拢到私有子模块

## User Scenarios & Testing

### User Story 1 - 既有搜索计数行为不变（Priority: P1）

使用 `/search` 分页、标签过滤与内容类型统计的调用方继续通过 `DatabaseManager::count_search_results` / `count_search_results_with_tags` / `count_search_results_with_tags_filtered` 获得与迁移前相同的总数；数据库层维护者能在单一私有模块内找到 OCR/AX/音频/UI/记忆各内容类型的计数 SQL 与实时会议计数合并。

**Why this priority**: 这是纯结构重构，唯一价值是 Locality；任何计数变化都会破坏分页，不可接受。

**Independent Test**: 迁移前后运行同一组 3 个集成测试二进制（46 项声明），逐项同名同结果；编译期证明 engine 调用方仍解析。

**Acceptance Scenarios**:

1. **Given** 既有临时 SQLite 数据，**When** 调用 `count_search_results`，**Then** OCR/AX/音频/UI/记忆各分支的计数、时间过滤、标签过滤与 `on_screen` 短路与迁移前一致。
2. **Given** 带标签或实时会议的数据，**When** 调用带标签计数，**Then** `count_search_results_with_tags` → `count_search_results_with_tags_filtered` 的转发、标签 JSON 过滤与实时会议计数合并结果不变。
3. **Given** 迁移后的 crate，**When** engine 与测试调用公开计数方法，**Then** 无需修改任何 caller、导入或可见性。

### Edge Cases

- 三个计数方法只在本簇内互相调用，父模块其余方法不调用它们；迁移后无需任何可见性调整。
- `count_search_results_with_tags_filtered` 是唯一调用 `audio::count_live_meeting_transcript_results` 的地方；`pub(super)` 在兄弟子模块可见性下仍可解析（既有事实，本片不改）。
- 无 ignored 测试；不新增手工探针。

## Requirements

- **FR001**: `db/search.rs` 中连续的 `count_search_results`、`count_search_results_with_tags`、`count_search_results_with_tags_filtered`（677–1201 行，525 行）原文迁入新建私有 `db/search/count.rs`。
- **FR002**: 三个公开方法仍在 `DatabaseManager` 上，crate 外路径、签名、返回类型不变；不新增或改变任何可见性。
- **FR003**: 父文件只新增 `mod count;`，保留 `use super::*`、`mod audio;`、`mod ocr;` 与其余方法；`db/mod.rs`、engine 调用方、依赖不改。
- **FR004**: 各内容类型计数 SQL、标签 JSON 过滤、`on_screen` 短路、实时会议计数合并与 `input_context_only` 分支逐字保留。
- **FR005**: 迁移不读取真实数据、不启动 App/engine；测试使用临时 SQLite，真实 HOME/Keychains 不可读写、网络仅放行本轮 sccache。
- **FR006**: T001 只写合同与基线证据，生产源码零改动；T002 只从冻结 manifest 机械写入。

### Key Entities

- `DatabaseManager`：既有公开类型，方法集合与可见面不变。

## Success Criteria

- **SC001**: 迁移前后 3 个测试二进制、46 项声明同名同结果（46 passed / 0 failed / 0 ignored）。
- **SC002**: 冻结 manifest 的父/子全文与工作区逐字节相等；撤销 `mod count;` 并合回块可逐字节还原基线。
- **SC003**: `git status --porcelain -uall` 仅父文件修改、子文件新增与 after.log；固定/保护文件哈希无漂移。
- **SC004**: 不新增或改变任何 `pub` 项、依赖、数据库 schema 或 caller。

## Assumptions

- `use super::*` 在子模块可取得父文件经 glob 带入的 db 模块名字（096/097 已验证）。
- 子模块是 `db` 的后代，可访问 `DatabaseManager` 私有字段；调用的 `acquire_search_read`、`consistent_read`、`count_accessibility_visible`、`audio::count_live_meeting_transcript_results` 均为既有可见性。
- 现有 3 个集成测试二进制不依赖真实模型、网络或用户目录。
- 本片不覆盖 C140 其余检索投影/帧 OCR/AX payload/时间戳与标签及 Hybrid 职责。
