# Feature Specification: 数据库 OCR 搜索职责归位

**Feature Branch**: `feature/refactor-097-db-ocr-search`
**Created**: 2026-11-27
**Status**: Draft
**Input**: SDD 039 / C140 局部切片：把 `crates/screenpipe-db` 的 OCR 搜索实现收拢到私有子模块

## User Scenarios & Testing

### User Story 1 - 既有 OCR 搜索行为不变（Priority: P1）

使用 `/search`、关键词检索与浏览分页的调用方继续通过 `DatabaseManager::search` / `search_with_tags*` 获得与迁移前相同的 OCR 行、顺序、标签过滤与分页结果；数据库层维护者能在单一私有模块内找到 OCR 搜索的 FTS 构造、浏览分页 SQL 与行类型转换逻辑。

**Why this priority**: 这是纯结构重构，唯一价值是 Locality；任何行为变化都不可接受。

**Independent Test**: 迁移前后运行同一组 5 个集成测试二进制（46 项声明），逐项同名同结果；编译期证明父级三处调用仍解析。

**Acceptance Scenarios**:

1. **Given** 既有临时 SQLite 数据，**When** 调用 `search`（`ContentType::OCR`），**Then** 返回行、顺序、`limit/offset`、标签过滤与 FTS 匹配与迁移前一致。
2. **Given** 无过滤的浏览请求，**When** 走 `search_ocr_browse_page` 的候选 CTE 与分页，**Then** 页边界、时间过滤与 `text_json` 投影与迁移前一致。
3. **Given** 迁移后的 crate，**When** 父级投影方法调用 `search_ocr`，**Then** 只依赖唯一可见性调整 `pub(super)`，公开面、caller 与导入不变。

### Edge Cases

- `search_ocr` 被父模块 `search_with_tags_ordered_projection` 三处调用，迁移后必须仍能解析（唯一可见性调整）。
- `search_ocr_browse_page` 与 `into_ocr_results` 只服务该簇，迁入子模块后保持私有。
- 无 ignored 测试；不新增手工探针。

## Requirements

- **FR001**: `db/search.rs` 中连续的 `search_ocr_browse_page`、`into_ocr_results`、`search_ocr`（约 331 行）原文迁入新建私有 `db/search/ocr.rs`。
- **FR002**: 公开方法仍在 `DatabaseManager` 上，crate 外路径、签名、返回类型不变；唯一正文调整是 `search_ocr` 改 `pub(super)`，其余两个保持私有。
- **FR003**: 父文件只新增 `mod ocr;`，保留 `use super::*`、`mod audio;` 与其余方法；`db/mod.rs`、engine 调用方、依赖不改。
- **FR004**: 浏览分页 SQL、FTS 构造、标签 JSON 过滤、hydration、排序、分页与行类型转换逻辑逐字保留。
- **FR005**: 迁移不读取真实数据、不启动 App/engine；测试使用临时 SQLite，真实 HOME/Keychains 不可读写、网络仅放行本轮 sccache。
- **FR006**: T001 只写合同与基线证据，生产源码零改动；T002 只从冻结 manifest 机械写入。

### Key Entities

- `DatabaseManager`：既有公开类型，方法集合与可见面不变。
- `OCRResultRaw` / `OCRResult`：既有行类型与响应类型，随簇使用但不迁移。

## Success Criteria

- **SC001**: 迁移前后 5 个测试二进制、46 项声明同名同结果（46 passed / 0 failed / 0 ignored）。
- **SC002**: 冻结 manifest 的父/子全文与工作区逐字节相等；撤销 `mod ocr;` 并合回块可逐字节还原基线。
- **SC003**: `git status --porcelain -uall` 仅父文件修改、子文件新增与 after.log；固定/保护文件哈希无漂移。
- **SC004**: 不新增或改变任何 `pub` 项、依赖、数据库 schema 或 caller。

## Assumptions

- `use super::*` 在子模块可取得父文件经 glob 带入的 db 模块名字（096 已用 stable rustc 最小样例验证）。
- 子模块是 `db` 的后代，可访问 `DatabaseManager` 的私有字段；`storage` 本身为 `pub(crate)`。
- 现有 5 个集成测试二进制不依赖真实模型、网络或用户目录。
- 本片不覆盖 C140 其余检索/计数/帧 OCR/AX payload/时间戳与标签职责。
