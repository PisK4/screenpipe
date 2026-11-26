# Implementation Plan: 050 帧媒体定位查询职责归位

**Branch**: `feature/refactor-050-db-frame-media` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)
**代码基线**: `0102e810a0af94e50a9d0f073d3f827ab49c1849`；spec 建立后尚无产品源码变化。

## Summary

把 `search.rs` 中连续的 8 个帧/媒体位置与时间查询方法原文迁到私有 `db/frame_media.rs`，各自保留 `impl DatabaseManager`，`db/mod.rs` 仅增加声明。搜索、计数、OCR/AX payload 三方法、公开共享 helper 均不动。新增合同测试先在旧实现验证；收益仅是 Locality。

## Technical Context

- **模块与路径**：`crates/screenpipe-db/src/db/{search.rs,frame_media.rs,mod.rs}`。
- **语言与依赖**：stable Rust 1.98、现有 SQLx/SQLite、chrono 与 tokio；不改依赖或锁文件。
- **Interface 与 caller**：8 个 inherent `pub async fn` 原文及返回类型不变；engine 帧/元素路由、meeting_export、redact、capture 等现有 caller 不改。`get_frame_ids_in_range` 当前未找到生产 caller，仍保留兼容。
- **数据与部署**：真实内存 SQLite + 现有 migrations；路径只是 fixture 字符串，不创建/读取视频、截图或 ffmpeg，不访问用户数据库。
- **验证工具**：Python stdlib runner、Cargo offline/locked、Seatbelt 禁网和用户目录/Keychains 保护；复用既有 target/cache，不下载、不改全局配置。
- **资源约束**：预览仍走 `acquire_search_read`，其他方法仍用原 `acquire_read`；SQL、连接释放、排序/limit 不改；不宣称性能提升。

## Constitution Check

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线与阶段明确 | 仅 C140 的 8 方法局部；peer 12 方法计划不作本轮决定 |
| 复用、兼容、迁移/恢复 | 复用 DatabaseManager 与真实 SQLite；无数据迁移；失败留证，不改期望 |
| 录制、writer、隐私、资源 | 不修改写路径、schema 或隐私；保留池选择与 SQL；临时合成数据 |
| 本地 eval 与目标平台 | 12 项精确测试，macOS Seatbelt；不触碰 App native，不绕官方队列 |
| 需求、任务、验收 | FR-001–005/SC-001–003 映射 T001/T002；候选与整轮仍未关闭 |

设计前后结论一致。没有新数据模型或外部 Interface，故不建立空的 data-model/contracts；本计划同时作为复验指南。

## Project Structure

### Documentation (this feature)

`specs/050-db-frame-media/{spec.md,plan.md,tasks.md,acceptance.md,checklists/requirements.md,scripts/checks.py,evidence/}`。

### Source Code (repository root)

| 路径 | 操作 | 责任 |
|---|---|---|
| `crates/screenpipe-db/tests/frame_media_contract_test.rs` | T001 创建 | 8 项合成 SQLite 合同，直接跨原有 public Interface |
| `crates/screenpipe-db/src/db/search.rs` | T002 修改 | 仅移除 8 方法连续原文；其余文本完全不变 |
| `crates/screenpipe-db/src/db/frame_media.rs` | T002 创建 | 原 header、`use super::*;` 与原文 8 方法的 inherent impl |
| `crates/screenpipe-db/src/db/mod.rs` | T002 修改 | 仅在 `mod frames;` 前加 `mod frame_media;` |
| 现有 preview/export 测试、caller、lib、依赖 | 只冻结 | 全文哈希不变，不改调用或重导出 |

## Implementation & Dependencies

T001 → T002，不并行。每项通过即单独本地提交。

### T001：合同、冻结与 before

新增以下 8 项 `frame_media_contract_test` 精确测试，在旧实现上先通过：

| 名称 | 断言 |
|---|---|
| `frame_location_prefers_snapshot_over_video` | snapshot 优先，offset=0、is_snapshot=true |
| `frame_location_falls_back_for_null_and_empty_snapshot` | NULL/空 snapshot 走 legacy path/offset/false |
| `frame_location_handles_missing_and_orphan_frames` | 缺帧/无媒体关联返回 None；get_frame 现有 cloud 路径不过滤 |
| `frame_timestamp_roundtrips_and_missing_is_none` | 时间精确回读，缺帧 None |
| `frame_ids_include_bounds_and_follow_timestamp_order` | 两端包含、按时间而非 ID、反向范围为空 |
| `frame_neighbors_use_id_direction_and_limits` | 严格 ID 方向/排序、limit=0/1、首尾空结果；不顺手改变空 snapshot 的标志 |
| `video_chunk_paths_filter_only_cloud_locations` | 本地路径保留、cloud 排除、缺 chunk None |
| `video_chunk_time_range_tracks_extrema_and_empty_chunks` | 空/缺 chunk None；单帧相同两端；多帧 MIN/MAX |

加既有 4 项：

- `--lib db::tests::frame_preview_candidates_are_bucketed_indexed_and_reuse_existing_media`
- `--test range_export_frame_sources_test range_export_discovers_uncompacted_snapshot_frames`
- 同 binary：`range_export_excludes_cloud_only_frame_sources`
- 同 binary：`range_export_preserves_mixed_snapshot_and_video_chunk_frames`

每个测试独立 Cargo 调用并附 `-- --exact --test-threads=1`；核对实际 `test <完整名> ... ok` 恰为指定一项，最后必须恰 12 项。冻结源/父/子/接线全文、所有测试、直接 caller 与依赖文件。先作生成器自检，再以 `open('x')` 一次性创建 manifest；T001 后不改 runner/manifest，不重复 freeze。runner 与日志必须显式纳入 Git，不能被 `*.py`/`*.log` 忽略遗漏。

### T002：纯移动与 after

用冻结 `expected_parent`/`expected_child`/`expected_modules` 写出三个文件。不手工格式化、不改 SQL/注释或 helper。冻结 runner 核对全文后，同 12 项逐项 after 实跑，更新本片 acceptance/tasks 后独立提交。

## Migration & Recovery

无数据或 schema 迁移。失败/blocked 保留独占日志；文本不匹配停下，不改 manifest 迎合。既有 049 规格、runner、manifest、日志全部保持原字节。只有局部验收通过后才按已有授权 no-ff 本地集成；合并前记录其他会话 WIP，合并后核对分支/双父/tree/路径/冻结合同。登记实际 merge SHA 另作文档提交。不 push/install/publish/delete worktree。

## Validation Plan

命令均从 050 worktree 执行；也可使用绝对脚本和日志路径以防 cwd 错误。

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期/证据 |
|---|---|---|---|
| FR-001/003，SC-001 | `python3 -I specs/050-db-frame-media/scripts/checks.py before specs/050-db-frame-media/evidence/before.log` | stable1.98；既有 `feature+atomic-text-writer/target`；临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR；禁网；offline/locked | 12 项 exact passed；独占 before.log |
| FR-001/003，SC-001 | `python3 -I specs/050-db-frame-media/scripts/checks.py after specs/050-db-frame-media/evidence/after.log` | 同上；测试、断言、完整名称均不变 | 12 项 exact passed；独占 after.log |
| FR-002/004，SC-002 | `python3 -I specs/050-db-frame-media/scripts/checks.py verify-before` / `verify` | 原文、父子与接线全文；caller/tests/dependencies SHA256 | `VERIFIED: before` / `after`；冻结 manifest |
| FR-005，SC-003 | runner/env/log 与 `git diff --check`、提交范围检查 | 仅真实内存 SQLite，媒体路径不读文件 | 退出0，日志单汇总且无 traceback；失败/限制如实入 acceptance |

不盲跑全仓或真实媒体/服务。Hybrid、真实数据库、完整 C140 搜索/计数、App/native、Windows/Linux、故障/负载与完整隐私链 not-run。
