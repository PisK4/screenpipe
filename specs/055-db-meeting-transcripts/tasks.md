# Tasks: 会议转录段与 live/background 桥职责归位

**Input**: `specs/055-db-meeting-transcripts/` 的 spec、plan、quickstart。
**Prerequisites**: `spec.md`、`plan.md`、规格质量检查；实施前须只读 analyze。
**代码基线**: `f2be1a6cb3041d52e962b9c4e8e237a2b0b7ed48`

## Format & Evidence

本片只有两个串行 [US1] Task，冻结、文档和提交随各自交付合并，不造 Setup/Polish 空任务。完成一个 Task 立即独立本地 commit，不能等两个完成一起提交。勾选不能替代 `acceptance.md` 的真实运行结果。

## Phase 1: User Story 1 - 会议转录与时间线结果不变 (Priority: P1)

**Goal**: 按 FR-001 至 FR-010 把转录段与 live/background 桥实现原文归位，不改调用、SQL、事务、去重窗口与失败合同。
**Independent Test**: [plan.md](plan.md) 列明的 db 4 个集成二进制 44 项、engine 115 项、audio 1 项，共 160 项同名 before/after，以及完整目标/固定材料核验与 `cargo check -p screenpipe-db`。
**Dependencies**: T001 无前置实施任务；T002 须 T001 已通过并提交。

- [X] T001 [US1] 创建 `specs/055-db-meeting-transcripts/scripts/checks.py`：以三个唯一 marker（块起点 `#[allow(clippy::too_many_arguments)]` + `insert_meeting_transcript_segment`、块终点 `resolve_live_segment_chunk_links` + `Ok(rows)` 收尾、`mod meetings;`）与按位置切片实现可逆还原，生成 meetings/mod 完整目标与 `meeting_transcripts.rs` 完整目标；固定全部 `crates/screenpipe-db` 已跟踪源码/tests/migrations、workspace manifest/build.rs/根 Cargo.lock/.cargo/toolchain、engine/audio/eval 相关 caller 以及 049–054 材料，固定 160 项精确名单。db 组在 Seatbelt 内 `cargo`；engine/audio 组宿主离线 `--no-run` 构建后在 Seatbelt 内直接执行二进制，日志分别标注构建与执行边界。先 self-check 与禁网 preflight，成功后一次 freeze 及正式 before/audit。T001 不得改三个产品路径或 caller。记录真实命令/状态/hash/限制到 `specs/055-db-meeting-transcripts/acceptance.md`，只在全部通过后勾本 Task 并立即独立本地 commit（FR-001..010、SC-001..004）。

- [ ] T002 [US1] 只按冻结 manifest 的完整 expected 目标写 `crates/screenpipe-db/src/db/meetings.rs`、`crates/screenpipe-db/src/db/mod.rs` 与新 `crates/screenpipe-db/src/db/meeting_transcripts.rs`：10 个函数及 doc 原文归位，mod 只加一行私有声明；不格式化、不新增抽象、不扩大可见性、不删既有导入。以同一 runner 执行 verify、同名 160 项 after、before/after 审计，并运行 `cargo check -p screenpipe-db`；固定文件/旧证据不变。记录 T001 真实 SHA 及本 Task 实际运行与未验边界到 `specs/055-db-meeting-transcripts/acceptance.md`，核 spec/plan/tasks 一致。全部成功后勾本 Task 并立即独立本地 commit；失败则保留日志和未完成标记，不靠更改冻结物通过（FR-001..010、SC-001..004）。

## Dependencies & Execution Order

`T001: runner → self-check → preflight → freeze → before → audit → acceptance/commit` → `T002: manifest 全文归位 → verify → after → audit → cargo check → acceptance/commit`。

无 [P] 任务：共享 manifest 和源文件，不并发、不分派。preflight、before、after 是独立单轮各 160 项，不累加覆盖数。单次 freeze；每份日志独占单句柄，不覆盖。原文移动的编译由 `cargo check` 与 after 确认。

Task 后依既有整轮授权做本地 no-ff 产品集成，核双父/tree/merge-tree/路径与主 checkout WIP；然后新登记 worktree 维护总账，不在已消费产品分支继续写。C137 另记本片 slice，不提升完整候选，不关闭 `meetings.rs` 所属候选或 039。不 push、开 PR、安装、发布或删 worktree。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证与证据 |
|---|---|---|
| FR-001/006/007 调用兼容、原文范围 | T002 | T001 固定完整目标/caller；T002 全文 verify 与 `cargo check` |
| FR-002 segment CRUD | T002 | `timeline_live_meeting_test` 12 项、`untranscribed_chunks_test` 14 项同名 after |
| FR-003 覆盖标记 | T002 | `live_coverage_marker_test` 7 项 |
| FR-004 audio mirror | T002 | `timeline_live_meeting_test` 的 mirror 三项 + audio controller 1 项 |
| FR-005 speaker backfill | T002 | `timeline_live_meeting_test` 的 backfill 三项 |
| FR-009 单writer/隐私/资源 | T002 不改 caller | T001 固定 caller 原文；不外推完整隐私链 |
| FR-008 固定材料 | T002 | 固定文件 hash、三路径 diff 上界 |
| FR-010、SC-001..004 | T001、T002 | 两轮精确 160 项、固定文件/hash、独占日志、逐 Task commit 及 acceptance |

## Blocked & Remaining Work

engine/audio 的 whisper.cpp C++ build script 在禁网 Seatbelt 内会被 cargo 判脏并尝试调用宿主 `cmake`/`sccache`（实测失败），因此这两组固定为「宿主离线 `--no-run` 构建 + 沙箱内执行二进制」，日志分别标注，不写成沙箱内构建。不运行真实用户库/真实 Hybrid、App/native、Windows/Linux、墙钟/RSS、真实采集/媒体/服务/凭据、物理低盘/断电或完整 PII/OS 权限链。043 必需 native 继续 blocked；局部通过不代表完整候选或 039 完成。
