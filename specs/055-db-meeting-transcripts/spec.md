# Feature Specification: 会议转录段与 live/background 桥职责归位

**Feature Branch**: `feature/refactor-055-meeting-transcripts`
**Created**: 2026-11-27
**Status**: Specified
**Input**: 承接039全仓职责重构，把`crates/screenpipe-db/src/db/meetings.rs`中与会议行生命周期零交叉的转录段/live桥实现集中到私有`db/meeting_transcripts.rs`；保持方法路径、SQL、事务、去重窗口与失败语义。

## Baseline & Scope

- **代码基线**：`f2be1a6cb3041d52e962b9c4e8e237a2b0b7ed48`（054 登记合入后的最新本地 Master-2），从当时最新本地 Master-2 创建独立 worktree；开始时 clean。主 checkout 其他会话的 `docs/features/*` WIP 不在本片。
- **所属阶段**：本地全开放版的行为保持结构重构，不增加采集或外发能力。
- **覆盖模块**：`crates/screenpipe-db/src/db/meetings.rs` 第 727–1375 行（1-indexed）连续 649 行——9 个公开方法与私有 `resolve_live_segment_chunk_links`；目标为新的私有 `db/meeting_transcripts.rs`。`db/mod.rs` 只增加一行 `mod meeting_transcripts;`。
- **来源与前序规格**：039 研究 `14b02b63481333ee5e86ba80f3468052b4eec810`；C137 调查证据 `docs/refactoring/evidence/g03-frames-meetings-batch-review.md`；049–054 已各自产品集成并登记，本片不重跑它们的证据。
- **已确认决定**：转录段与 live/background 桥这一组（segment CRUD、覆盖标记、audio mirror、speaker backfill、chunk link 解析）不调用会议行生命周期方法，生命周期方法也不调用它们；两侧双向零引用。9 个方法已是 `pub`，迁入同级私有 Module 后方法路径 `DatabaseManager::<name>` 完全不变，caller 一字不改，不需要放宽任何可见性。`NewMeetingTranscriptSegment` 是 `db/mod.rs:92` 的 pub struct，`MeetingTranscriptSegment` 由 `db/mod.rs` 的 `use crate::{...}` 导入，子模块 `use super::*;` 即可取得。
- **待定事项**：无影响范围或安全策略的关键歧义；如果原文归位不能编译或冻结前发现合同与现实现不一致，先报告并修订未冻结计划，不静默改产品行为。
- **非目标**：不改 live/background 去重、±15 秒窗口、设备方向匹配、mirror 同一设备回退、speaker backfill 的 exact timestamp/text 语义；不改 SQL、事务、错误文案或日志；不把结束上下文（`get_meeting_typed_text`/`get_meeting_edited_files`/`end_meeting_with_typed_text`）迁出；不合并、拆分或删除任何方法；不新增 trait、抽象、配置或依赖；不改 schema/migration。不关闭 C137、`meetings.rs` 所属候选或 039；不改 049–054 旧材料。不运行真实录制、真实用户库、真实服务、凭据、OS 授权或 App/native；不下载、分派、push、开 PR、安装、发布或删除 worktree。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 会议转录与时间线结果不变，维护者能在一个文件里找到它 (Priority: P1)

用户在会议进行中与结束后，时间线上看到的 live 转录段、镜像到 audio transcriptions 的行、speaker 回填结果与覆盖标记，与重构前完全一致；重复转录不产生重复行，跨设备不会串到错误 chunk。维护者要改转录段/live 桥时，只需读一个文件，不必在会议行生命周期编排里翻找。

**Why this priority**: 转录段是会议数据的主内容路径，去重与设备匹配一旦改变会直接造成重复或错位记录；职责整理必须先锁定既有行为。
**Independent Test**: 对隔离的合成临时 SQLite，在迁移前后运行同组 160 项精确检查（db 4 个集成二进制 44 项 + engine `meeting_watcher::audio_process` 115 项 + audio controller 1 项），并比对完整文本与固定文件。

**Acceptance Scenarios**:

1. **Given** 一个已开启的会议与窗口内 live 段，**When** 写入新转录段，**Then** 时间线恰好出现一次，与 background 转录去重，不重复。
2. **Given** 同一会议下 live 段与同一设备的 audio chunk，**When** 执行 mirror，**Then** 按设备与方向匹配 chunk，窗口内优先、否则回退到最近同设备 chunk，`INSERT OR IGNORE` 不产生重复行。
3. **Given** pending 的 chunk 与附近 live 段，**When** 执行覆盖标记，**Then** 只有会议窗口内、文件名含设备名与 input/output、且附近有 live 段的 pending chunk 被标为已转录。
4. **Given** 已写入 speaker 的 live 段，**When** 执行 speaker 回填，**Then** 只在 exact timestamp + text + device + direction 唯一命中且只有一个 speaker 时写入。
5. **Given** 一个空库或全部已转录的库，**When** 查询待转录 chunk，**Then** 返回空集，不报错、不写行。

### Edge Cases

- 开放会议（`meeting_end IS NULL`）用 `now` 作为窗口上界，沿用既有行为。
- 跨设备同名但大小写不同的设备名按既有不区分大小写匹配。
- 无同设备 chunk 的 segment 在 mirror 中被跳过，不落错设备。
- 同一 segment 的重复 mirror 由 `UNIQUE(audio_chunk_id, transcription)` 吞并。
- 合成临时库只证明相应 fixture，不外推真实录制、真实 Hybrid、断电或性能。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 迁移后 9 个公开方法与私有 `resolve_live_segment_chunk_links` 的签名、参数、返回类型与可见性逐字不变；`DatabaseManager::<name>` 调用路径与所有 caller 不变。
- **FR-002**: 转录段 CRUD 保持既有 `begin_immediate_with_retry` 事务边界、`INSERT`/`DELETE`/`REPLACE` 语义与错误类型。
- **FR-003**: 覆盖标记保持会议窗口过滤、`pending` 状态过滤、文件名设备名与 input/output 匹配、附近 live 段判定；开放会议用 `now` 作上界。
- **FR-004**: audio mirror 保持按设备与方向匹配、窗口内优先、同设备最近 chunk 回退、无同设备 chunk 时跳过、`INSERT OR IGNORE` 去重、`speaker_id` 保持 NULL。
- **FR-005**: speaker 回填保持 exact julianday timestamp + text + device + direction 匹配、重复候选排除、`COUNT(DISTINCT speaker_id)=1` 才写入。
- **FR-006**: `meetings.rs` 剩余代码不引用被移项；会议行生命周期、结束上下文、active/list/get 重试与 `delete_meeting` 等原字节保留。
- **FR-007**: `db/mod.rs` 只增加一行私有 `mod meeting_transcripts;`，不新增 `pub`、不改既有导入与 re-export。
- **FR-008**: 本片只改三个产品路径（`db/meetings.rs`、新增 `db/meeting_transcripts.rs`、`db/mod.rs`）；测试文件、迁移、caller、依赖与 049–054 材料保持原字节。
- **FR-009**: 已授权录制、单 writer、用户暂停/过滤、PII 释放、OS 授权与磁盘完整性保护全部保留；不新增后台工作或资源生命周期。
- **FR-010**: 以一次冻结的同组 160 项迁移前后验收、全文与固定文件核验交付；所有失败、blocked 及 not-run 保留，不由局部成功提高完整候选状态。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| segment CRUD | `insert_meeting_transcript_segment` 与 `_with_identity` 在同一事务内写段与身份 | 原文迁入私有 Module | 签名、SQL、事务、错误不变 |
| 覆盖标记 | `mark_chunks_covered_by_live` 更新窗口内 pending 且文件名含设备名与方向的 chunk | 原文迁入私有 Module | 窗口、过滤、写入字段不变 |
| mirror | `mirror_live_meeting_to_audio_transcriptions` 内存匹配 chunk，`INSERT OR IGNORE` | 原文迁入私有 Module | 匹配顺序、回退、跳过、NULL speaker 不变 |
| backfill | `backfill_meeting_segment_speakers` 只在唯一 speaker 时写 | 原文迁入私有 Module | exact 匹配与唯一性判定不变 |
| chunk link | 私有 `resolve_live_segment_chunk_links` 解析段到 chunk 的关联 | 随段查询一同迁入 | 私有，留在新文件 |
| 调用面 | 9 个方法经 `DatabaseManager` 由 engine/audio/App 调用 | 路径不变 | 零 caller 改动 |

### Migration & Recovery Boundaries

- **保留与迁移**：只移动源代码，不迁移用户数据、配置或历史记录；无数据格式升级或回退。
- **恢复要求**：合成临时库上的显式关闭重开沿用既有 fixture；真实断电、物理坏盘或完整崩溃恢复不由这些 fixture 证明。
- **数据保护**：不得删除或改写已执行 migration，不移动、清空或覆盖用户数据。
- **安全边界**：已授权录制不被后台工作阻塞，SQLite 保持单 writer；OS 授权、暂停/过滤、PII 释放和磁盘完整性保护均不改，不读取真实用户数据库或 Keychains。

### Key Entities

- **会议转录段**：`meeting_transcripts` 表中的一行，含 provider/model/item/device/speaker/transcript/captured_at。
- **audio chunk**：`audio_chunks` 表中的待转录单位，覆盖标记与 mirror 都作用于它。
- **audio transcription**：mirror 产出的 `audio_transcriptions` 行，由 `UNIQUE(audio_chunk_id, transcription)` 去重。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 同组 160 项精确检查在归位前后各全部通过，零失败、零忽略、零空跑；preflight、before、after 各为独立单轮，不相加（FR-001 至 FR-009）。
- **SC-002**: 时间线去重、mirror 匹配与回退、覆盖标记、speaker 回填、待转录查询结果与基线一致（FR-002 至 FR-005）。
- **SC-003**: `cargo check -p screenpipe-db` 在 before 与 after 各成功一次；生产差异只在三个产品路径，`db/mod.rs` 零新增 `pub`，所有固定材料字节不变（FR-006 至 FR-008）。
- **SC-004**: 证据逐项区分运行通过、未运行与阻塞；只登记局部实施/验收/集成，不把完整候选或 039 写成已完成（FR-010）。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md`；冻结 manifest 与独占原始日志在 `evidence/`。
- **对应关系**：FR-002/003/004/005 由 `timeline_live_meeting_test`、`live_coverage_marker_test`、`untranscribed_chunks_test`、`meeting_end_reason_test` 与 engine/audio 既有测试承接；FR-001/006/007 由全文核验与 `cargo check` 承接；FR-008 由固定文件 hash 承接；FR-010 由精确日志、逐 Task 提交与 audit 承接。
- **环境要求**：stable Rust/Cargo 1.98、offline/locked、既有 target/cache、临时 HOME/TMPDIR/data、显式 env 白名单；复用已核 SHA 的 050 Seatbelt 生成器，禁止全部网络及真实 HOME/Keychains 读取。仅合成临时 SQLite；不读真实用户库。
- **构建与执行边界**：`screenpipe-db` 的检查在 Seatbelt 内用 `cargo` 完成。`screenpipe-engine` 与 `screenpipe-audio` 的测试二进制依赖 whisper.cpp 的 C++ build script，该脚本在禁网沙箱内会被判脏并尝试调用宿主 `cmake`/`sccache`，因此这两组先在**沙箱外**用同一白名单 env 与 `CARGO_NET_OFFLINE=true` 离线构建（`--no-run`），再在 Seatbelt 内**直接执行**已构建的测试二进制。构建与执行在日志中分别标注，不把沙箱外构建写成沙箱内完成。
- **完成条件**：适用检查真实运行并记录版本、命令、退出码和范围；冻结后不改 runner/manifest/固定文件。T001 before 成功立即独立 commit，T002 after 成功立即独立 commit；集成与总账另核，不 push 或安装。

## Assumptions

- 全仓 `git grep` 确认 10 个函数只在 `meetings.rs` 定义，双向零引用；`insert_meeting_transcript_segment` 内部调用 `_with_identity`，`list_meeting_transcript_segments` 调用私有 `resolve_live_segment_chunk_links`。
- 同级私有 Module 通过 `use super::*;` 可访问父 Module 的私有导入与 `DatabaseManager` 私有字段；实际编译由 after 证据确认，不以假设代替运行。
- 本片不改变用户可见行为，所以不改功能说明和索引；只更新 SDD 与独立重构总账。性能、实机、真实录制恢复与完整隐私/权限链保持 not-run，043 的 native blocked 不由此解除。
