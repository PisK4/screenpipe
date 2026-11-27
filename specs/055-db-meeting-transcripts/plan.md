# Implementation Plan: 会议转录段与 live/background 桥职责归位

**Branch**: `feature/refactor-055-meeting-transcripts` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)
**Input**: `specs/055-db-meeting-transcripts/spec.md`
**代码基线**: `f2be1a6cb3041d52e962b9c4e8e237a2b0b7ed48`；与 spec 相同，尚无产品 diff。

## Summary

把 `crates/screenpipe-db/src/db/meetings.rs` 第 727–1375 行（649 行 / 28350 字节）的 9 个公开方法与私有 `resolve_live_segment_chunk_links` 逐字迁入新的私有 `db/meeting_transcripts.rs`，`db/mod.rs` 只加一行 `mod meeting_transcripts;`。保留全部签名、SQL、事务、窗口、匹配与错误文案；先冻结 160 项既有精确测试，再机械移动，两个 Task 逐个提交。

## Technical Context

- **模块与路径**：`crates/screenpipe-db/src/db/{meetings,mod}.rs` 与新增 `db/meeting_transcripts.rs`。
- **语言与依赖**：现有 Rust 2021、SQLx、tokio、chrono；无新增依赖。稳定 Rust/Cargo 1.98，offline/locked，复用 `.claude/worktrees/feature+atomic-text-writer/target`；无原生构建。
- **Interface**：9 个 `pub async fn` 签名逐字不变——
  - `insert_meeting_transcript_segment(&self, meeting_id: i64, segment: &NewMeetingTranscriptSegment) -> Result<MeetingTranscriptSegment, SqlxError>`
  - `insert_meeting_transcript_segment_with_identity(...)`
  - `delete_meeting_transcript_segments(&self, meeting_id: i64) -> Result<u64, SqlxError>`
  - `replace_meeting_transcript_segments(...)`
  - `mark_chunks_covered_by_live(...)`
  - `mirror_live_meeting_to_audio_transcriptions(...)`
  - `backfill_meeting_segment_speakers(...)`
  - `count_meeting_transcript_segments(...)`
  - `list_meeting_transcript_segments(...)`
  - 私有 `async fn resolve_live_segment_chunk_links(...)` 留在新文件。
- **调用方**：engine `meeting_summary/finalizer.rs`、`meeting_watcher/shared/events.rs`、`routes/{websocket,retranscribe,meetings}.rs`；audio `meeting_streaming/controller.rs`、`audio_manager/reconciliation.rs`；db `maintenance.rs`。全部经 `DatabaseManager` 调用，本片零改动。
- **数据与部署**：无 schema/migration/部署变化。测试只用临时 SQLite；不读真实用户库。
- **验证工具**：本片独立 Python runner 的纯文本核验与 160 个 exact；不调用旧 runner main，不改 049–054 冻结材料。
- **性能与资源约束**：窗口计算、设备匹配与去重查询原文保持；不新设性能 SLA，墙钟/RSS 仍 not-run。

## Constitution Check

规划前与设计完成后两次自查结论相同，无原则偏离。

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围/基线/授权 | spec 固定 SHA 与三个产品路径；全轮授权只覆盖行为保持、本地 Task 提交与有界 no-ff |
| 复用/兼容/恢复 | 原 `pub` 方法与调用形状；只原文归位，不引入 trait/wrapper/公开导出 |
| 录制/单writer/隐私/资源 | 被移函数只服务会议转录写入与查询；writer、调度与隐私链字节固定；合成临时库合同 |
| 本地eval/平台 | stable 1.98、禁网临时根、现有缓存；engine/audio 二进制宿主离线构建后沙箱执行，真实平台检查明确 not-run；043 仍 blocked |
| 需求/任务/验收 | T001 冻结 160 项 before；T002 相同 160 项 after；精确日志与全文验证，局部状态不提高完整候选 |

## Project Structure

### Documentation

`specs/055-db-meeting-transcripts/` 仅 spec、plan、tasks、quality checklist、quickstart、acceptance、scripts/checks.py 和 evidence/manifest 与独占日志。没有新数据模型或外部合同，不生成 research/data-model/contracts 空壳；独立源码调查与备选判断直接记在本计划。

### Source Code

| 路径 | 操作 | 责任与影响 |
|---|---|---|
| `crates/screenpipe-db/src/db/meetings.rs` | T002 删一个连续原块（727–1375） | 转录段/live 桥移出；会议行生命周期、结束上下文、active/list 重试与 `delete_meeting` 原样 |
| `crates/screenpipe-db/src/db/meeting_transcripts.rs` | T002 新增 | 原 header、`use super::*;`、`impl DatabaseManager` 与 10 个函数原块 |
| `crates/screenpipe-db/src/db/mod.rs` | T002 加一行 `mod meeting_transcripts;` | 既有导入与 re-export 零改动 |

## Implementation & Dependencies

### 结构判断与替代

`meetings.rs` 含三个职责面：会议行生命周期/日历身份、会议结束上下文、转录段与 live/background 桥。只有第三组具备零交叉边界：10 个函数不调用生命周期或结束上下文方法，后两者也不调用它们，双向零引用；且已是 `pub`，迁入同级私有 Module 后路径不变。删除拟集中 Module 后，去重窗口、设备匹配回退、覆盖标记与 speaker 唯一性判定这些实现知识仍须重新分散回 `meetings.rs`，因此不是 pass-through；归位只改善 Locality，不宣称 Interface 缩小或 Depth 提升。

拒绝的替代：把结束上下文一并迁出会让 `end_meeting_with_typed_text` 跨 Module 依赖，且它与 `end_meeting` 共享事务语义，接口扰动大于收益；把整个 `meetings.rs` 拆成多个 Module 会破坏会议行生命周期与结束上下文共享的读取重试与 merge/split 逻辑；为此新增 wrapper 或 trait 是纯增接口。

### T001：同一组 160 项合同与冻结 before

**db 集成测试（44 项，`-p screenpipe-db`）**

| binary | 数量 | 覆盖 |
|---|---|---|
| `meeting_end_reason_test` | 11 | 会议行生命周期/结束原因/重开/merge 候选/日历绑定 |
| `live_coverage_marker_test` | 7 | `mark_chunks_covered_by_live` 窗口/设备/幂等 |
| `timeline_live_meeting_test` | 12 | 段去重、mirror 匹配与回退、speaker 回填、索引扫描 |
| `untranscribed_chunks_test` | 14 | 待转录查询与 live 段不阻塞 background |

**engine（115 项，`-p screenpipe-engine --lib`）**：前缀 `meeting_watcher::audio_process::tests::`。

**audio（1 项，`-p screenpipe-audio --lib`）**：`meeting_streaming::controller::tests::persisted_live_finals_notify_timeline_with_distinct_turn_ids`。

db 每项命令为 `cargo test --offline --locked -p screenpipe-db --test <binary> <完整名称> -- --exact --test-threads=1`，外层用 Seatbelt；输出必须恰有该名称一次成功、1 passed/0 failed/0 ignored。engine/audio 用宿主离线 `cargo test --no-run --message-format=json` 取得二进制路径，再在 Seatbelt 内直接执行 `--exact --test-threads=1`（engine 用前缀过滤 115 项，逐项 exact 复跑成本过高，改为一次过滤运行并在日志中固定总数）。拒绝零测试、错名、ignored、重复 summary、伪造 RESULT 和 Traceback。

**构建边界（本片新增，须写进日志）**：`screenpipe-engine` 与 `screenpipe-audio` 测试二进制链接 whisper.cpp；其 C++ build script 在禁网沙箱内会被 cargo 判脏并尝试调用宿主 `cmake`/`sccache`，实测失败。因此 runner 对这两组执行「宿主离线 `--no-run` 构建 → Seatbelt 内直接执行二进制」，日志分别标注 `BUILD(host, offline):` 与 `RUN(sandbox):`。db 组仍是沙箱内 `cargo`。不把宿主构建写成沙箱内完成，也不因此跳过任何一组。

Runner 基于自身绝对 path 解析 ROOT、断言 baseline HEAD/branch/两原文件 blob，允许 T001 只增加 `specs/055-db-meeting-transcripts/`。固定全部已跟踪 `crates/screenpipe-db` 源码/tests/migrations、所有 workspace manifest/build.rs/根 Cargo.lock/.cargo/toolchain、相关 caller 以及 049–054 全部材料（排除三个将改的产品文件）。manifest 保存完整原 meetings/mod、完整 expected parent/child/mod、runner/profile/preflight hash 与 160 项精确名单。先同组 preflight 以独占日志运行，成功后一次 freeze，再正式 before。冻结后不改 runner、manifest、测试或固定材料，立即提交 T001（同时更新 tasks/acceptance，不伪填自身 SHA）。

### T002：原文归位与同组 after

三个独占 marker，按位置切片，断言按原位插回可完整还原各基线文件：

- 块起点：唯一 `    #[allow(clippy::too_many_arguments)]\n    pub async fn insert_meeting_transcript_segment(\n`。
- 块终点：唯一 `        self.resolve_live_segment_chunk_links(&mut rows).await?;\n        Ok(rows)\n    }\n`（`list_meeting_transcript_segments` 结尾）；块终点后保留一个空行再接 `    pub async fn delete_meeting(`。
- mod 声明：在唯一 `mod meetings;` 后插入 `mod meeting_transcripts;`。

新文件结构：原三行 header + 空行 + `use super::*;` + 空行 + `impl DatabaseManager {` + 块 + `}`。不格式化迁移源码、不翻译既有英文注释；`chrono::`、`std::collections::HashMap` 等全限定写法原样保留。块内零 `use` 语句、零 `MEETING_*` 常量引用，外部依赖仅 `NewMeetingTranscriptSegment`、`MeetingTranscriptSegment`、`DateTime`/`Utc`、`SqlxError`、`sqlx`，全部经 `use super::*;` 取得。

执行 verify → after → audit before/after，原 160 项全部通过后更新 acceptance/task/spec 并立即提交 T002。产品相对基线仅三个路径，其他材料固定。之后在既有本地集成授权内 no-ff 合入，再从新主线另建登记 worktree，只改总账和集成报告。C137 记 `slice` 的局部状态，不提升完整候选。

## Migration & Recovery

无用户数据或配置迁移，无 daemon/安装/启停。仅有源代码归位，原存储/读写恢复实现不变。合成临时库的显式关闭重开是既有 fixture 行为，不证明断电恢复。不得修改 043 环境、全局构建设置或既有 migration。

## Validation Plan

所有命令由 Python subprocess 显式 `cwd=<本片绝对根>` 启动；不依赖默认 shell cwd。

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期结果 | 证据 |
|---|---|---|---|---|
| FR-001..010 | `python3 -I -B specs/055-db-meeting-transcripts/scripts/checks.py self-check` | 原实现 | marker/可逆/160 项/拒绝伪输出自检通过 | acceptance |
| 预检 | 同 runner `preflight specs/055-db-meeting-transcripts/evidence/preflight-01.log` | 原实现，禁网临时根 | 160 项单轮成功，独占日志 | preflight-01.log |
| 冻结 | 同 runner `freeze` | 原完整两文件及固定集合 | manifest 只创建一次，拒绝覆盖 | manifest.json |
| FR-001..009 | 同 runner `before specs/055-db-meeting-transcripts/evidence/before.log` | 原实现，manifest 不变 | 同 160 项单轮成功 | before.log |
| FR-006..008 | 同 runner `verify` | 三目标全文、固定文件 | 精确匹配、caller/旧证据无漂移 | acceptance |
| FR-001..009 | 同 runner `after specs/055-db-meeting-transcripts/evidence/after.log` | 三文件归位后的实现 | 同 160 项单轮成功 | after.log |
| FR-010 | 同 runner `audit-log <before 或 after 绝对日志路径>` | 只读历史本片日志 | 完整名单/顺序/唯一 RESULT，0 失败/忽略 | acceptance |
| 集成 | 双父/tree/merge-tree/限定路径与主 checkout WIP 状态及 hash | 实际主线，仅 Git/文件 | 产品树与已验收 feature 一致，WIP 不变 | 后续独立登记 |

隔离生成器来自 050，先校验 SHA256=`a86baa5b776378e2e33dfcbc1e0d4dc53cc17e5bbc1fe3b7057128a1e24e4ce3`；只 import 其函数，不执行其 main/freeze/tests，将其内存 ROOT 绑定为本片 ROOT 生成 profile，不改文件。禁所有网络，真实 HOME/Keychains 保护；只放行本片/既有 target/cache/toolchain 及必要祖先元数据。env 白名单不继承 provider 或服务凭据。每轮临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR。

**本片相对 053 的两处 runner 差异**：

1. `ORT_LIB_PATH` 加入 env 白名单，指向本机静态库 `$HOME/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4`；该目录需在 profile 中放行读取，否则 engine/audio 二进制无法链接 `_OrtGetApiBase`。
2. engine/audio 的「宿主离线构建 + 沙箱执行」两段式，日志分别标注构建与执行边界。

未运行：App/native/真实用户库/真实录制恢复、Windows/Linux、性能/RSS/积压/物理低盘/断电、真实 capture 与权限/PII 链。not-run 不冒充 blocked 或 passed；043 必需 native 仍 blocked。
