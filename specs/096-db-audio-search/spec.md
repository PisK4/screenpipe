# Feature Specification: 数据库音频搜索职责归位

**Feature Branch**: `feature/refactor-096-db-audio-search`
**Created**: 2026-11-27
**Status**: Draft
**Input**: SDD 039 / C140 局部切片：把 `crate/screenpipe-db` 音频搜索实现收拢到私有子模块

## User Scenarios & Testing

### User Story 1 - 既有音频搜索行为不变（Priority: P1）

使用 `/search`、会议与实时转录查询的调用方继续通过 `DatabaseManager::search_audio` / `search_audio_ordered` 获得与迁移前相同的行、顺序、标签过滤与分页结果；数据库层维护者能在单一私有模块内找到音频搜索的 SQL、hydration 与实时会议合并逻辑。

**Why this priority**: 这是纯结构重构，唯一价值是 Locality；任何行为变化都不可接受。

**Independent Test**: 迁移前后运行同一组 5 个集成测试二进制（47 项声明，44 常规 + 3 ignored），逐项同名同结果；编译期证明 engine 调用方仍解析。

**Acceptance Scenarios**:

1. **Given** 既有临时 SQLite 数据，**When** 调用 `search_audio`，**Then** 返回行、顺序、`limit/offset`、说话人 join 与标签过滤与迁移前一致。
2. **Given** 实时会议与后台音频混合数据，**When** 调用 `search_audio_ordered` / 实时会议查询，**Then** 合并、去重、时间排序与计数结果不变。
3. **Given** 迁移后的 crate，**When** `screenpipe-engine` 与测试调用公开方法，**Then** 无需修改任何 caller、导入或可见性。

### Edge Cases

- `count_live_meeting_transcript_results` 被父模块其余计数方法调用，迁移后必须仍能解析（唯一可见性调整）。
- `BackgroundAudioSearchRow` 只服务该簇，迁入子模块后不得泄漏为公共类型。
- 3 项 ignored 手工探针只迁移/保留定义，不在本片执行。

## Requirements

- **FR001**: `db/search.rs` 中的 `BackgroundAudioSearchRow` 与 `search_audio`、`search_audio_ordered`、`search_background_audio`、`search_live_meeting_transcripts`、`count_live_meeting_transcript_results` 原文迁入新建私有 `db/search/audio.rs`。
- **FR002**: 公开方法仍在 `DatabaseManager` 上，crate 外路径、签名、返回类型不变；唯一正文调整是 `count_live_meeting_transcript_results` 改 `pub(super)`。
- **FR003**: 父文件只新增 `mod audio;`，保留 `use super::*` 与其余方法；`db/mod.rs`、engine 调用方、依赖不改。
- **FR004**: SQL、FTS/语义分支、标签过滤、hydration、排序、分页、实时会议合并与计数逻辑逐字保留。
- **FR005**: 迁移不读取真实数据、不启动 App/engine；测试使用临时 SQLite，真实 HOME/Keychains 不可读写、网络仅放行本轮 sccache。
- **FR006**: T001 只写合同与基线证据，生产源码零改动；T002 只从冻结 manifest 机械写入。

### Key Entities

- `DatabaseManager`：既有公开类型，方法集合不变。
- `BackgroundAudioSearchRow`：私有行类型，随簇迁移。

## Success Criteria

- **SC001**: 迁移前后 5 个测试二进制、47 项声明同名同结果（44 passed / 0 failed / 3 ignored）。
- **SC002**: 冻结 manifest 的父/子全文与工作区逐字节相等；撤销新增声明并合回两段可逐字节还原基线。
- **SC003**: `git status --porcelain -uall` 仅父文件修改、子文件新增与 after.log；固定/保护文件哈希无漂移。
- **SC004**: 不新增或改变任何 `pub` 项、依赖、数据库 schema 或 caller。

## Assumptions

- `use super::*` 在子模块可取得父文件经 glob 带入的 db 模块名字（已用 stable rustc 最小样例验证）。
- 现有 5 个集成测试二进制不依赖真实模型、网络或用户目录。
- 本片不覆盖 C140 其余检索/OCR/计数职责与真实 HTTP 验收。
