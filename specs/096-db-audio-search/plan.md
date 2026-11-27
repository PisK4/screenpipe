# Implementation Plan: 数据库音频搜索职责归位

**Branch**: `feature/refactor-096-db-audio-search` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)
**Input**: `specs/096-db-audio-search/spec.md`
**代码基线**: `4d84f0635918b2e44e0c25a5b26827a46ea87d63`

## Summary

050 已把帧媒体定位方法迁入私有 `frame_media.rs`；本片把 `db/search.rs` 顶部的 `BackgroundAudioSearchRow` 与 `impl DatabaseManager` 内的音频搜索簇（`search_audio`、`search_audio_ordered`、`search_background_audio`、`search_live_meeting_transcripts`、`count_live_meeting_transcript_results`，约 568 行）迁入新建私有 `db/search/audio.rs`。父文件保留 `use super::*` 与其余方法，新增 `mod audio;`；`count_live_meeting_transcript_results` 改 `pub(super)` 以保持父模块调用。目标是音频搜索知识的 Locality；不声称公共 Interface 缩小或 Depth 增长。

## Technical Context

- Rust stable 1.98，workspace crate `screenpipe-db`；无新增依赖。
- 子模块以 `use super::*;` 取得父文件经 glob 带入的 `DateTime/Utc`、`sqlx`、`AudioResultRaw`、`DatabaseManager` 等名字；glob 穿透已用 stable rustc 最小样例验证。
- 父级新增 `mod audio;`；不新增 `pub use`，所有公开方法仍在 `DatabaseManager` 上。
- 数据/配置/部署无迁移；测试只用临时 SQLite 与既有集成测试，不读取真实音频、数据库或凭据。
- 普通 crate 使用 Cargo，不触发 App native。既有 target 为相邻 `feature+atomic-text-writer/target`，offline/locked，不下载。
- SQL、FTS/语义分支、标签过滤、hydration、排序、分页、时间与说话人参数原样保留；不新增重试或性能声明。

## Constitution Check

| 检查 | 设计前/后核对 |
|---|---|
| 范围与授权 | 039 的 C140 音频搜索局部，非整个 `search.rs` 重写；不提升整候选 |
| 复用与兼容 | 机械迁移现有方法与行类型；无 wrapper、新 public export、依赖或数据迁移 |
| 隐私/录制/单 writer | 不接触真实数据；测试用临时 SQLite；调用方与其余方法字节不变 |
| 窄 eval 与平台 | 5 个集成测试二进制 47 项声明前后同名同结果；macOS 合成，不外推 native/Windows |
| 证据 | 冻结 manifest、独占日志、逐 Task commit；失败原样留存 |

## Project Structure

| 路径 | 操作与责任 |
|---|---|
| `crates/screenpipe-db/src/db/search.rs` | T002 删除行类型与音频方法簇，加 `mod audio;`；父 1654 行 |
| `crates/screenpipe-db/src/db/search/audio.rs` | 新建私有子模块；行类型与五个方法原文迁入，新增 `impl DatabaseManager` 包裹；子 583 行 |
| `specs/096-db-audio-search/scripts/checks.py` | 原文/固定文件/47 项集成测试/隔离执行，独占日志，失败不覆盖 |
| 本规格目录 | spec/plan/tasks/quickstart/acceptance/checklist/evidence 及冻结 manifest、日志 |
| `docs/refactoring/queue.json`、`README.md`、`HANDOFF.md` | 集成后仅登记 C140 本局部状态，整候选不提升 |

## Implementation & Dependencies

T001（生产零改动）：在 `specs/096-db-audio-search/scripts/checks.py` 实现 `selfcheck`/`rehearse`/`freeze`/`write`/`before`/`after`/`verify`。runner 从基线读取父文件，按行类型块与音频方法块生成父子全文，做可逆性断言；解析 5 个测试二进制的 47 项名单与 3 项 ignored。冻结前先静态 self-check，再在不留证据的 rehearsal 中写入父子、跑同 after 合同并恢复基线。`freeze` 只在演练通过后运行一次；随后 `preflight-01.log` 与正式 `before.log` 各跑同组测试，通过后立即单独 commit。

T002：只运行 runner 的 `write`，从 manifest 机械写入父/子目标；再跑 `after.log` 与 `verify`，断言完整父子逐字节相等、47 项名单不变、`db/mod.rs`/engine caller/依赖/历史证据未变。通过后立即单独 commit。合并与总控登记另记提交，不在代码提交中伪填 merge SHA。

## Migration & Recovery

无运行状态、用户数据或公开导入迁移。迁移失败停留独立分支；不 reset/重写提交、不清用户目录、不接受降低沙箱约束。迁移后父文件保持 `use super::*;` 与其余方法；子文件保留项目 header。T001 和 T002 完成后立即各自 commit。

## Validation Plan

从本 worktree 执行：

```sh
python3 -I specs/096-db-audio-search/scripts/checks.py selfcheck
python3 -I specs/096-db-audio-search/scripts/checks.py rehearse
python3 -I specs/096-db-audio-search/scripts/checks.py freeze
python3 -I specs/096-db-audio-search/scripts/checks.py before specs/096-db-audio-search/evidence/preflight-01.log
python3 -I specs/096-db-audio-search/scripts/checks.py before specs/096-db-audio-search/evidence/before.log
python3 -I specs/096-db-audio-search/scripts/checks.py write
python3 -I specs/096-db-audio-search/scripts/checks.py after specs/096-db-audio-search/evidence/after.log
python3 -I specs/096-db-audio-search/scripts/checks.py verify
```

runner 内：`cargo test --offline --locked -p screenpipe-db --test audio_search_speaker_join_test --test audio_segment_search_test --test continuous_audio_recall_test --test query_plan_test --test untranscribed_chunks_test -- --test-threads=1`，在 Seatbelt 中禁全部网络（仅放行本轮 localhost sccache 端口）、禁真实 HOME 读写、禁 Keychains，临时 HOME/TMPDIR/data，既有 target 与 ORT 缓存。输出逐一核对 5 个二进制的声明/常规/ignored 名单与计数（合计 47/44/3）。`verify` 逐字节比较父/子全文；固定相关 caller/依赖与全部历史规格/总账摘要；`git diff --check` 覆盖父路径与未跟踪子文件。

| 需求 | 必需检查 | 证据 |
|---|---|---|
| FR001/002/004/006、SC002/004 | 原文/方法签名/caller、基线和逐 Task 提交 | manifest、verify、acceptance |
| FR003、SC003 | 父级仅加 `mod audio;`、固定/保护文件无漂移 | status/diff、manifest |
| FR005、SC001 | 5 个测试二进制 47 项前后同名同结果 | before/after 独占日志 |

## Review Focus

1. 子模块必须以 `use super::*;` 解析父文件 glob 带入的名字；不得复制或改写 db 层 import。
2. `count_live_meeting_transcript_results` 必须是 `pub(super)`（父模块 `count_search_results_with_tags_filtered` 调用）；其余辅助保持私有。
3. `BackgroundAudioSearchRow` 随簇迁入且保持私有，字段展平与 hydration 逐字保留。
4. SQL 分支、标签过滤、FTS/语义检索选择、排序与分页、实时会议合并与计数必须逐字保留。
5. 父级 `impl DatabaseManager` 只删除被迁块，其余方法与闭合括号原样保留；子级新增独立 `impl DatabaseManager` 块。

`evidence/investigation.md` 记录静态职责与边界；本片没有新实体或生命周期，不生成 data-model/contracts。不存在 extensions 配置，无前后 hooks。
