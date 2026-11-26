# Implementation Plan: 时间线读查询职责归位

**Branch**: `feature/refactor-051-db-timeline-read` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)
**Input**: `specs/051-db-timeline-read/spec.md`
**代码基线**: `15d5a6bad291681cfc777c59712d2aea6267bf52`；尚无产品diff。setup脚本回报的 `051-db-timeline-read` 是规格上下文，不是实际Git分支。

## Summary

两项Task完成C135时间线读侧局部：先固定行为与原文，再机械迁入私有 `db/timeline.rs`。不新增Seam/Adapter、trait、wrapper或re-export；两个既有inherent入口继续给caller同一Interface。收益只是读侧合成规则的Locality，Depth不按行数衡量，公开Interface和性能不变。

## Technical Context

- **模块与路径**：`screenpipe-db`；父 `db/frames.rs` blob=`f362eaf137268f56f24fcf64e91e4e3109a46f5a`；`db/mod.rs` blob=`845417641bbbcd578310dfa2a552679030a5e04f`；目标 `db/timeline.rs` 在基线不存在。
- **语言与依赖**：现有Rust/sqlx/chrono/tokio/SQLite/Parquet；stable Rust 1.98；无新增依赖、feature或build配置。
- **Interface**：`find_video_chunks(&self, start: DateTime<Utc>, end: DateTime<Utc>) -> Result<TimeSeriesChunk, SqlxError>`；`find_video_chunks_limited(&self, start: DateTime<Utc>, end: DateTime<Utc>, limit: usize, order: Order) -> Result<TimeSeriesChunk, SqlxError>`；现有返回类型和字段不变。
- **Caller**：engine `routes/streaming.rs:531,858`、`video_cache.rs:494`、`hot_frame_cache.rs:316`；所有caller、stream后处理、privacy准入均原字节。engine timeline_refresh测试不运行；不改App或绑定。
- **私有依赖**：同级Module均可通过 `use super::*` 访问父级类型/字段；`consistent_read`、`frame_payload_previews`、`acquire_read` 为既有crate可见方法，不扩大可见性。顶部 `timeline_audio_range`、两个常量及 `bounded_timeline_limit` 只由本段消费。
- **数据与部署**：无数据/配置/schema迁移、无启停或部署动作；测试只用内存及temp SQLite/Parquet，媒体路径是字符串，不调用解码、ffmpeg、网络或原生。
- **资源约束**：保留 `consistent_read`、heavy-read permit、三路查询、独立辅助预算、200字符preview、15秒padding/dedup和fallback原文。挂钟/RSS压测不在本片，不声称提升。

## Constitution Check

规划前和设计完成后均核对constitution与AGENTS，无偏离。

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线与阶段明确 | C135只切时间线读侧；完整候选仍pending；039历史、peer总账不改 |
| 复用与兼容 | 现有inherent入口、私有同级Module和050的已核隔离profile；无新增公开面或数据迁移 |
| 录制、单writer、隐私与资源 | 所有写侧与保护helper原文固定；不碰真实库；负载/故障/完整隐私链不外推 |
| 本地eval与原生规则 | 18项exact before/after；纯DB crate，无native编译；离线隔离，不下载/回退 |
| 证据与任务对应 | T001合同+冻结+before，T002纯移动+after，逐项立即commit；日志独占，未运行明确保留 |

## Project Structure

| 路径 | 操作 | 责任与影响 |
|---|---|---|
| `crates/screenpipe-db/tests/timeline_read_contract_test.rs` | 新增 | 六项内存SQLite合同；只依赖既有公共Interface和fixture写入 |
| `crates/screenpipe-db/src/db/frames.rs` | T002修改 | 仅移出顶部helper与连续时间线读侧区块；全部写侧保留 |
| `crates/screenpipe-db/src/db/timeline.rs` | T002新增 | 原header、`use super::*`、原helper、原常量/方法的inherent impl |
| `crates/screenpipe-db/src/db/mod.rs` | T002修改 | `mod text_positions;` 后只增加 `mod timeline;` |
| `specs/051-db-timeline-read/` | 新增 | spec/plan/tasks/quickstart/acceptance、质量清单、独立runner/manifest及before/after日志 |

无新实体或外部合同，不生成data-model/contracts空壳；研究取舍记录在本plan，不重复建research。总账在产品切片提交/验收后用独立worktree登记，不夹进两个Task。

## Implementation & Dependencies

### T001：固定合同与基线证据（FR-001–007，SC-001–003，US1）

1. 新增六项测试，固定时间而非 `Utc::now`；通过事务批量建fixture，不读媒体、不起服务。测试名和断言见下表。helper只在此测试文件，不新增产品抽象。
2. `scripts/checks.py` 使用Python标准库；断言实际worktree/分支/完整基线、两个源blob、目标不存在、产品diff只含新测试、stable1.98、既有target存在。`-I -B` 执行。输出检查拒绝零/错名/多项/ignored/多个summary/多个RESULT，逐项exact。
3. `expected()` 按独一锚点移出顶部helper（含原注释）与连续读块，算出完整父/子/mod目标；断言两个public方法名、常量/helper唯一、原文可逆拼回、写侧方法保留、无pub可见性扩展。
4. 固定清单包括全部DB源码/tests/migrations（排除两个源与新子，另显式含新测试）、全仓manifest/lock/build.rs/.cargo/toolchain、所有两个入口caller文件及049/050规格材料。固定清单来自Git并去重，不绑其他worktree集合、不包含缓存。文档任务状态不放入固定清单；runner本身SHA独立冻结。
5. 用同18项 `preflight` 验证fixture和隔离；成功后单次 `freeze` 以open(x)写manifest，存父/mod基线与预期三全文、固定文件hash、测试名单、runner/profile与preflight hash。随后 `before` 在冻结前实现再次跑同18项。任何失败保留原日志，不能覆盖/重冻。T001验收后立即commit，含规格/测试/runner/manifest/before与acceptance；不伪填自身SHA。

### T002：原文迁移与同组复验（全部FR/SC，US1）

1. 从manifest的期望全文写入仅三个产品路径；不手动重排/格式化，不改注释、不放宽helper可见性。
2. `verify` 比较完整父/子/mod与所有固定hash，确认只有新测试和三个源码在基线产品diff中。重用完全相同runner/manifest逐项 `after` 18/18，审计日志；记录T001实际SHA与当前产品diff。
3. 更新tasks/spec状态及acceptance，核受保护字节与diff，立即commit；完整before/after通过才称局部passed。其后本地no-ff产品合并并核双父/tree/路径/其他会话WIP；独立总账登记C135局部，不提升候选顶层或完整调查。

两项串行，不并派。无setup空Task；无无依据红测：这是冻结既有行为，before应通过，而非故意改产品制造失败。

## Exact 测试集合：18项

| Binary | 完整测试名 | 合同/断言 |
|---|---|---|
| `timeline_read_contract_test` | `timeline_frame_range_order_and_empty_requests` | 闭区间、多offset双向排序、空/反向范围、默认降序 |
| 同上 | `timeline_frame_limits_clamp_at_one_and_ten_thousand` | 10,001合成帧；0/1→1、10,001/usize::MAX/默认→10,000，方向正确 |
| 同上 | `timeline_auxiliary_budget_is_not_a_total_frame_limit` | 251个相隔31秒live片段；limit=1/0返回250个audio-only，limit=63返回251，不误当总条数limit |
| 同上 | `timeline_media_previews_preserve_source_precedence` | local video优先、cloud video+local snapshot仍排除、cloud snapshot排除；空全文不回退AX、NULL回退AX、Unicode200字符、无媒体文字与空帧保留 |
| 同上 | `timeline_audio_attachment_includes_padding_edges` | 0..0音频offset，精确±15秒帧均吸附，边界外1ms帧不吸附，无多余合成帧 |
| 同上 | `timeline_live_dedup_includes_only_the_fifteen_second_window` | background±15秒live被抑制、边界外1ms保留，无屏幕合成结果保留三段 |
| `timeline_frameless_audio_test` | `timeline_frameless_audio_tests::test_frameless_audio_appears_at_own_timestamp` | 静止屏幕语音留在自身时间 |
| 同上 | `timeline_frameless_audio_tests::test_audio_only_recording_appears_on_timeline` | 无屏幕也保留语音 |
| 同上 | `timeline_frameless_audio_tests::test_audio_near_frame_attaches_without_synthetic_frame` | 邻近真实帧不多造合成帧 |
| 同上 | `timeline_frameless_audio_tests::reversed_audio_offsets_do_not_abort_timeline_history` | 反向offset不丢整段历史 |
| 同上 | `timeline_frameless_audio_tests::extreme_audio_offsets_do_not_abort_timeline_history` | 无穷大/溢出offset降级 |
| 同上 | `timeline_frameless_audio_tests::missing_audio_end_preserves_the_known_segment_start` | 仅start保留准确时间 |
| `timeline_live_meeting_test` | `timeline_live_meeting_tests::test_live_meeting_segment_appears_on_timeline` | live捕获时间与负条目ID |
| 同上 | `timeline_live_meeting_tests::test_live_segment_deduped_against_background` | live/background不重复 |
| 同上 | `timeline_live_meeting_tests::test_mirrored_segment_appears_on_timeline_exactly_once` | mirror只出现一次、不重复叠加offset |
| `timeline_live_meeting_index_test` | `live_meeting_timeline_range_is_inclusive_and_ordered` | live双端包含与双向顺序 |
| 同上 | `live_meeting_timeline_uses_julianday_index` | EXPLAIN使用既有julianday index，无临时B-tree |
| `timeline_parquet_test` | `migrated_timeline_previews_do_not_load_a_days_full_text` | 临时封存/reopen两轮；正文超预算而200字符preview仍与before一致 |

## Migration & Recovery

无用户数据迁移或部署。唯一产品变化为上述两个区块原文及私有声明。失败日志保留，fix runner只能发生在freeze前；冻结后入口/manifest禁止更改。后续真实行为修复另立规格。049/050历史证据原字节保留；其固定源码清单描述各自历史版本，不把新051漂移伪装成旧verify仍通过，也不为此改历史manifest。

## Validation Plan

所有命令的cwd必须是实际051worktree；环境显式 `SPECIFY_FEATURE_DIRECTORY=specs/051-db-timeline-read SPECIFY_FEATURE_NO_PERSIST=1`，不持久化共享指针。

| 需求/场景 | 精确命令 | 环境/预期 | 证据 |
|---|---|---|---|
| FR-001–007前置 | `python3 -I -B specs/051-db-timeline-read/scripts/checks.py self-check` | 基线、可逆原文/方法/名字、错误输出拒绝自检exit0 | acceptance |
| FR-001–004/007 fixture | `python3 -I -B specs/051-db-timeline-read/scripts/checks.py preflight specs/051-db-timeline-read/evidence/preflight-01.log` | 同18项exact，exit0；不是正式before | 独占preflight日志 |
| FR-006冻结 | `python3 -I -B specs/051-db-timeline-read/scripts/checks.py freeze` | 只open(x)一次，原文/固定hash/名单已存 | evidence/manifest.json |
| 正式before | `python3 -I -B specs/051-db-timeline-read/scripts/checks.py before specs/051-db-timeline-read/evidence/before.log` | 18指定成功项、18exit0、单RESULT，无traceback | before.log |
| T002后文本 | `python3 -I -B specs/051-db-timeline-read/scripts/checks.py verify` | 三全文与固定文件全部匹配 | acceptance |
| 正式after | `python3 -I -B specs/051-db-timeline-read/scripts/checks.py after specs/051-db-timeline-read/evidence/after.log` | 同名同数18/18，exit0 | after.log |
| 日志审计 | `python3 -I -B specs/051-db-timeline-read/scripts/checks.py audit-log <上述每份日志路径>` | 精确顺序/成功/单RESULT；不运行Cargo | acceptance |

每项内部命令固定为 `cargo test --offline --locked -p screenpipe-db --test <binary> <完整测试名> -- --exact --test-threads=1`，由runner在Seatbelt中运行；工具链使用stable实际二进制，不用仓库pin下载。target为既有 `.claude/worktrees/feature+atomic-text-writer/target`，不可用即停。显式env用临时HOME/TMPDIR/data和真实只读既有Cargo/Rust缓存；profile只导入050 `sandbox_profile`，其SHA必须为 `a86baa5b776378e2e33dfcbc1e0d4dc53cc17e5bbc1fe3b7057128a1e24e4ce3`，不执行050入口，不修改旧文件。

`timeline_performance_test`含100–5,000帧及挂钟门限，`memory_pressure_test`是ignored的40轮混合读取/RSS门限；均not-run，不把其名字当已测。真实库/Hybrid全量、App/native、网络、录制、硬件、多平台、实际负载/故障和完整权限/PII链not-run；临时Parquet一项不能外推完整Hybrid验收。
