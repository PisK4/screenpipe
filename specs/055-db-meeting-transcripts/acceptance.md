# 055 会议转录段与 live/background 桥局部验收

## 当前状态与基线

- 日期：2026-11-27。
- 分支：`feature/refactor-055-meeting-transcripts`；worktree：`.claude/worktrees/feature+meeting-transcripts`。
- 代码基线：`f2be1a6cb3041d52e962b9c4e8e237a2b0b7ed48`，开始时 clean；`db/meetings.rs` blob `325d5dafdc2c3a4b2c43be72d32b25d6068b785a`，`db/mod.rs` blob `d61e6eee1235992ccd59941d7052a62487065b0b`。
- 只读 analyze：10 项 FR、4 项 SC 均映射两个串行 Task，无阻断。规格质量 16/16，不表示代码验收。
- T001 只增加 `specs/055-db-meeting-transcripts/` 下的 spec/plan/tasks/runner/质量清单/quickstart/acceptance 与冻结证据；三个产品路径、caller、测试与 049–054 材料均未改。

## 实施前静态调查（T001 依据）

| 检查 | 结果 |
|---|---|
| 切点 | 块起点唯一 `#[allow(clippy::too_many_arguments)]` + `pub async fn insert_meeting_transcript_segment(`；块终点唯一 `resolve_live_segment_chunk_links(&mut rows)` + `Ok(rows)` 收尾；迁出块 649 行 / 28350 字节，父文件迁后 1065 行 |
| 双向零引用 | 10 个函数名在父文件剩余部分计数均为 0；8 个保留方法（delete/end/reopen/merge/split/find_recent/get_typed_text/end_with_typed_text）在块内计数为 0 |
| 块内依赖 | 0 条 `use` 语句、0 个 `MEETING_*` 常量；`chrono::{DateTime, Duration, Utc}` 与 `std::collections::HashMap` 均全限定；外部符号仅 `NewMeetingTranscriptSegment`、`MeetingTranscriptSegment`、`SqlxError`、`sqlx`，经 `use super::*;` 可得 |
| 可见性 | 9 个方法已是 `pub`，迁入同级私有 Module 后 `DatabaseManager::<name>` 路径不变；私有 helper 留在新文件；`db/mod.rs` 只加一行私有 `mod meeting_transcripts;`，零新增 `pub` |
| caller | engine `meeting_summary/finalizer.rs`、`meeting_watcher/shared/events.rs`、routes（websocket/retranscribe/meetings）；audio `meeting_streaming/controller.rs`、`audio_manager/reconciliation.rs`；db `maintenance.rs`、`timeline.rs`（注释引用）；eval `pipeline_replay.rs`。全部经 `DatabaseManager` 调用，本片零改动 |
| 构建边界 | engine/audio 测试二进制链接 whisper.cpp，其 C++ build script 在禁网 Seatbelt 内会被 cargo 判脏并调用宿主 `cmake`/`sccache`（实测失败）；db 集成测试无此依赖，可沙箱内 `cargo` |

## 已执行的检查（T001）

| 检查 | 命令 | 结果 |
|---|---|---|
| runner 自检 | `python3 -I -B specs/055-db-meeting-transcripts/scripts/checks.py self-check` | exit 0：`SELF-CHECK: reversible three targets/160 names/exact-output rejection passed` |
| 禁网 preflight | 同 runner `preflight specs/055-db-meeting-transcripts/evidence/preflight-01.log` | exit 0：160 项单轮通过，`RESULT: 160 exact tests passed; 0 failed; 0 ignored.` |
| 冻结 | 同 runner `freeze` | exit 0：manifest 单次创建、拒绝重冻；160 项全名 + 399 个固定文件 + runner/helper SHA |
| 正式 before | 同 runner `before specs/055-db-meeting-transcripts/evidence/before.log` | exit 0：同 160 项通过；`cargo check -p screenpipe-db` exit 0（`CHECK-EXIT: 0`） |
| 日志审计 | 同 runner `audit-log`（preflight 与 before 各一次） | 两次 exit 0：44 条 `EXACT:` + 2 条 `GROUP:`/`GROUP-EXIT:`、160 条 `test ... ok` 集合一致、唯一 RESULT、无 Traceback/FAILED |

环境：macOS arm64；stable rustc/cargo 1.98；`--offline --locked`；复用 `.claude/worktrees/feature+atomic-text-writer/target`；`/usr/bin/sandbox-exec` 注入 `(deny network*)`、拒读真实 HOME 与 Keychains，仅放行本片/target/toolchain/cargo cache 与 ORT 静态库缓存；临时 `HOME`/`TMPDIR`/`SCREENPIPE_DATA_DIR`；env 白名单含 `ORT_LIB_PATH`。db 组沙箱内 `cargo test`；engine/audio 组宿主离线 `--no-run` 构建后在沙箱内直接执行二进制，日志分别有 `BUILD(host, offline):` 与 `RUN(sandbox):`。

- manifest SHA256 = `3982e7170d7b1db514a6b6c006f18567ae9ad80757ac4965198eaa00a37c39b3`
- preflight 日志 SHA256 = `74f13fb98a6956578e988a959dc872361055ca295c7f2481f556726f158191c4`
- before 日志 SHA256 = `9c9956833508a17d4795064a664f275fa40e7208251bd3053c37b3c259480c7f`
- runner SHA256 = `465b49a6104b9f7e3dbd78cc3efd79835f9ea1dc718f9df04ae14e6c26bbfeb1`
- 固定文件 399 个；精确名单 160 项（db 4 个二进制 44 + engine 115 + audio 1）。

冻结前的 runner 缺陷（均在 `freeze` 之前发现并修正，无历史日志价值）：

1. `expected()` 曾用 `child.count("use ") == 1`，与块内注释中的 `"use "` 字样冲突；改为只匹配行首 `use ...;` 语句。
2. `audit_log()` 曾要求 160 条 `EXIT:`，与 engine/audio 按组执行（44 条 `EXIT:` + 2 条 `GROUP-EXIT:`）不符；改为按执行方式分别断言，并按组核对集合而非内部顺序。

## 未运行与限制

- App/native、真实用户库与真实 Hybrid、真实录制恢复、Windows/Linux、性能/RSS/积压/物理低盘/断电、真实 capture 与凭据/PII/OS 权限链均 not-run。
- 共享 target 中曾因探针出现 `whisper-rs-sys` 的 `GGML_SCCACHE_FOUND` CMakeCache 与两个残缺 build 目录；宿主构建仍缓存命中，未清理（属 target 生成噪声，不入库）。
- 本片只验收 C137 的转录段/live 桥局部；C137 完整候选、`meetings.rs` 其余职责与 039 整轮仍未关闭。没有 push、PR、安装、发布或删除 worktree。

## T002 记录

T001 提交：`68f9ec788bf15786997ce1987f9d191bf61e5cf4`（本 Task 的起点 HEAD）。

| 检查 | 命令 | 结果 |
|---|---|---|
| 机械写入 | 只按冻结 manifest 的完整 expected 目标写三路径 | 未格式化、未新增抽象、未改可见性、未删导入；`db/mod.rs` 唯一改动是 `mod meetings;` 后加 `mod meeting_transcripts;` |
| 完整目标核验 | 同 runner `verify` | exit 0：`VERIFIED: after`；三路径全文与 manifest 逐字相等，399 个固定文件无漂移，产品 diff 仅三路径 |
| 正式 after | 同 runner `after specs/055-db-meeting-transcripts/evidence/after.log` | exit 0：与 before 同名 160 项通过（44 `EXACT:` + engine 115 + audio 1）；`cargo check -p screenpipe-db` exit 0（`CHECK-EXIT: 0`） |
| 日志审计 | 同 runner `audit-log`（before 与 after 各一次） | 两次 exit 0：160 条 `test ... ok` 集合一致、44 条 `EXACT:` + 2 条 `GROUP:`/`GROUP-EXIT:`、唯一 RESULT、无 Traceback/FAILED |
| diff 卫生 | `git diff --check` | exit 0 |

产品结果（工作区实测）：

- `crates/screenpipe-db/src/db/meetings.rs`：41724 字节 / 1065 行，blob `c7c675ea9751d8aa383cad98bd02790c6c34a642`，diff `0 insertions / 650 deletions`。
- `crates/screenpipe-db/src/db/meeting_transcripts.rs`（新增）：28611 字节 / 657 行，blob `fde59cfb91ff8cf3a4ad37f7e5192ca0f22369e5`；三行 header + `use super::*;` + `impl DatabaseManager {`，9 个 `pub async fn`，私有 `resolve_live_segment_chunk_links` 随块归位。
- `crates/screenpipe-db/src/db/mod.rs`：17265 字节 / 395 行，blob `4acf50ae722a24b1b7341ed3b285a9f712eeb8d7`，diff `1 insertion / 0 deletions`。

- after 日志 SHA256 = `ff18030bd52b9c9c975673b7a9723f8df2e93cc9e657a3da00d26b129010d432`

未验边界与 T001 相同：App/native、真实用户库与真实 Hybrid、Windows/Linux、性能/RSS/积压、真实采集/媒体/凭据/PII/OS 权限链均 not-run；engine/audio 组仍是「宿主离线构建 + 沙箱内执行」，不是沙箱内构建。本 Task 局部通过不关闭 C137 完整候选、`meetings.rs` 其余职责或 039。
