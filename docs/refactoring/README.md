<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 全仓职责重构总控

**最新实施（2026-11-27）**：C175 的缓存与冷启动降级快照簇已原文归位到私有 `routes/health/cache.rs`；T001=`4cfa6c2`、T002=`e046088`，`routes::health::` 59 项声明（父 37 + vision 22，0 ignored）before/after 均为 59 passed / 0 failed / 0 ignored，以 `fc03bd41d` no-ff 合入 Master-2。`health.rs` 2643 → 2515 行，130 行两段生产区（`unix_now_secs`、`cached_health_or_refresh`、`degraded_response`）迁出；父模块只加 `mod cache;` 与一条私有 `use`，2 个 `pub(super)`、零新增顶层 `pub`，handler、缓存实例、响应结构、audio/vision 分类与全部 59 项测试零改动。合并后 worktree 已移除、分支保留。冻结父/子全文、520 固定文件及合并 tree/15 路径核对见[080 集成记录](./080-integration-2026-11-27.md)。C175 顶层状态不提升。

**较早实施（2026-11-27）**：C187 的即时触发判定生产簇已原文归位到私有 `ui_recorder/trigger.rs`；T001=`a40d03ce`、T002=`29f7e233`，`ui_recorder::` 65 项声明（父 52 + scroll 13，0 ignored）before/after 均为 65 passed / 0 failed / 0 ignored，以 `ba78b88aa` no-ff 合入 Master-2。`ui_recorder.rs` 2404 → 2337 行，70 行生产簇、`TriggerGates`、`event_target_point` 与 `capture_trigger_kind_with_ignored` 迁出；父模块只加 `mod trigger;` 与一条私有 `use`，2 个 `pub(super)`、零新增顶层 `pub`，EventBatch、flush、热循环、滚动 burst、测试包装与全部 65 项测试零改动。合并后 worktree 已移除、分支保留。冻结父/子全文、506 固定文件及合并 tree/15 路径核对见[079 集成记录](./079-integration-2026-11-27.md)。C187 顶层状态不提升。

**较早实施（2026-11-27）**：C175 的音频状态分类生产簇已原文归位到私有 `routes/health/audio_status.rs`；T001=`b46fd1e`、T002=`19d4881`，`routes::health::` 59 项声明（父 37 + vision 22，0 ignored）before/after 均为 59 passed / 0 failed / 0 ignored，以 `51dd9630d` no-ff 合入 Master-2。`health.rs` 2941 → 2643 行，305 行生产簇、8 个纯判定、1 个 struct 与 2 个阈值迁出；父模块只加 `mod audio_status;` 与一条私有 `use` 并收窄 `AudioCaptureMode` 导入，12 个 `pub(super)`、零新增顶层 `pub`；缓存、查询、快照、响应、handler、vision 与全部 59 项测试零改动。合并后 worktree 已移除、分支保留。冻结父/子全文、492 固定文件及合并 tree/15 路径核对见[078 集成记录](./078-integration-2026-11-27.md)。C175 顶层状态不提升。

**较早实施（2026-11-27）**：C173 的元素响应构造与 outline/automation 文本视图簇已原文归位到私有 `routes/elements/element_views.rs`；T001=`d2ac852`、T002=`88b4ff7`，`routes::elements::` 26 项声明 before/after 均为 25 passed / 1 ignored（`dump_token_samples`）/ 0 failed，以 `d28369afb` no-ff 合入 Master-2。`elements.rs` 1618 → 255 行，694 行生产簇、688 行测试模块（26 项）迁出，父模块只加 `mod element_views;`、两组 `use`/`pub(crate) use` 并收窄 `sha2`/`Element`/`Serialize` 导入；4 个 `pub(super)`、零新增顶层 `pub`，5 个类型与 2 个判定函数保持 crate 内路径，两个 handler、查询类型、`FrameElementsQuery` 与渲染正文零改动。合并后 worktree 已移除、分支保留。冻结父/子全文、478 固定文件及合并 tree/15 路径核对见[077 集成记录](./077-integration-2026-11-27.md)。C173 顶层状态不提升。

**较早实施（2026-11-27）**：C187 的滚动 burst 节流/投递簇已原文归位到私有 `ui_recorder/scroll_burst.rs`；T001=`aea1e8c`（勘误重冻=`6a37f24`）、T002=`cd1c9ef`，`ui_recorder::` 65 项声明 before/after 均为 65 passed / 0 ignored / 0 failed，以 `7ebba70b4` no-ff 合入 Master-2。`ui_recorder.rs` 2874 → 2404 行，178 行生产簇、13 项测试与 `SCROLL_CAPTURE_MAX_WAIT` 迁出，父模块只加 `mod scroll_burst;` 与 1 条 `use`、删除 `VecDeque` 导入，9 个 `pub(super)`、零新增顶层 `pub`，`EventBatch`、触发判定、录制循环与其余 52 项测试零改动。合并后 worktree 已移除、分支保留。冻结父/子全文、460 固定文件及合并 tree/20 路径核对见[076 集成记录](./076-integration-2026-11-27.md)。C187 顶层状态不提升。

**较早实施（2026-11-27）**：C174 的帧预览/缩略图/媒体簇已原文归位到私有 `routes/frames/frame_media.rs`；T001=`6abe8d2`、T002=`2fc9ce2`，`routes::frames` 13 项声明 before/after 均为 12 passed / 1 ignored（`benchmark_real_frame_thumbnail_workload`）/ 0 failed，以 `de02608d6` no-ff 合入 Master-2。`frames.rs` 2563 → 1335 行，816 行生产簇与 11 项测试迁出，父模块只加 `mod frame_media;` 与 10 项 `pub use`，`get_frame_data`、权限 helper、其他 handler 与 `ocr_tests` 零改动；唯一正文内联调整是两处 serde 路径 `super::time` → `super::super::time`。合并后 worktree 已移除、分支保留。冻结父/子全文、444 固定文件及合并 tree/16 路径核对见[075 集成记录](./075-integration-2026-11-27.md)。C174 顶层状态不提升。

**较早实施（2026-11-27）**：C175 的 vision 健康分类簇已原文归位到私有 `routes/health/vision.rs`；T001=`eddb0b2`（runner 补入=`dfff10a`、勘误重冻=`2c54dd2`）、T002=`067ae13`，同名 59 项 before/after 通过（迁移 22 项 + 父文件 37 项，0 failed/0 ignored），以 `2fa1cb1c` no-ff 合入 Master-2。`health.rs` 3627 → 2941 行，生产块与 22 项测试迁出，父模块只加 `mod vision;` 与私有 `use`，仅 3 个 `pub(super)`、零新增顶层 `pub`，`/health` 字段、handler、音频/缓存与 `get_verbose_instructions` 零改动；合并后 worktree 已移除、分支保留。冻结父/子全文、424 固定文件及合并 tree/21 路径核对见[074 集成记录](./074-integration-2026-11-27.md)。C175 顶层状态不提升。

**较早实施（2026-11-27）**：C071 的控制服务器 Origin/Host 边界已原文归位到私有 `server/boundary.rs`；T001=`bcd36272b`、T002=`2b0ea9f7c`，同名 19 项 before/after 通过（迁移 11 项边界测试 + 父文件 8 项 macOS 可运行测试，0 failed/0 ignored），`bindings:check` 通过且 272 项 invoke 集合不变，以 `92e15998f` no-ff 合入 Master-2。`server.rs` 1379 → 1049 行，生产块与 11 项测试迁出，父模块只加 `mod boundary;` 与私有 `use`，仅 `with_control_server_boundary` 为 `pub(super)`、零新增 `pub`，路由/handler/caller 零改动；合并后 worktree 已移除、分支保留。冻结父/子全文、148 固定文件及合并 tree/19 路径核对见[071 集成记录](./071-integration-2026-11-27.md)。C071 顶层状态不提升。

**较早实施（2026-11-27）**：C073 的 AI 工具自动连接职责已原文归位到私有 `skills/auto_connect.rs`；T001=`23049ea9b`、T002=`b4f812fb4`，同名 14 项 before/after 通过（迁移 5 项自动连接测试 + 父文件 9 项 skills 测试，0 failed/0 ignored），`bun run bindings:check` 通过且 272 项 invoke 集合逐字节不变，以 `12e710cec` no-ff 合入 Master-2。`skills.rs` 1387 → 963 行，生产块与 5 项测试迁出，父模块只加 `pub(crate) mod auto_connect;` 与三个 re-export（一个 `pub use`、两个 `pub(crate) use`），零新增顶层 `pub`、`main.rs`/`grokbot.rs` caller 零改动；合并后 worktree 已移除、分支保留。冻结父/子全文、147 固定文件及合并 tree/19 路径核对见[073 集成记录](./073-integration-2026-11-27.md)。C073 的 skills store/registry 与候选顶层状态不提升。

**较早实施（2026-11-27）**：C191 的 clock-free 视觉停摆 watchdog 策略已原文归位到私有 `vision_manager/watchdog.rs`；T001=`7596beb1e`、T002=`bbb7e349a`，同名 27 项隔离 before/after 通过（迁移 23 项 watchdog 策略测试 + 父文件 4 项，0 failed/0 ignored，两轮 `cargo check -p screenpipe-engine` exit 0），以 `04cad1bb2` no-ff 合入 Master-2。`monitor_watcher.rs` 1830 → 1034 行，三段阈值/判定/冷却原文与 23 项测试迁出，`vision_manager/mod.rs` 只加一行 `mod watchdog;`，17 个 `pub(super)`、零新增 `pub`、`start/stop` 与 caller 零改动；合并后 worktree 已移除、分支保留。冻结全文、376 固定文件及合并 tree/15 路径核对见[057 集成记录](./057-integration-2026-11-27.md)。C191 其余 I/O 编排职责与候选顶层状态不提升。

**较早实施（2026-11-27）**：C136 的内容生命周期删除/保留组已原文归位到私有 `db/retention.rs`；T001=`413e818c0`、T002=`a92f4742a`，同名 47 项隔离 before/after 通过（db 29 + lib 4 + engine_lean 4 + engine_lib 10，0 failed/0 ignored，两轮 `cargo check -p screenpipe-db` exit 0），以 `735b2657c` no-ff 合入 Master-2。`maintenance.rs` 2492 → 989 行，13 个方法（12 `pub` + 1 私有）与 4 项 retention 测试、私有 helper 及 fixture 原文迁出，`db/mod.rs` 只加一行 `mod retention;`，零新增 `pub`、caller 零改动；合并后 worktree 已移除、分支保留。冻结全文、412 固定文件及合并 tree/19 路径核对见[056 集成记录](./056-integration-2026-11-27.md)。C136 其余三组职责（raw SQL、云上传死面、健康维护）与候选顶层状态不提升。

**较早实施（2026-11-27）**：C137 的会议转录段与 live/background 桥已原文归位到私有 `db/meeting_transcripts.rs`；T001=`68f9ec788`、T002=`7515d5c59`，同名 160 项隔离 before/after 通过（db 44 + engine 115 + audio 1，0 failed/0 ignored，两轮 `cargo check -p screenpipe-db` exit 0），以 `951dea9e3` no-ff 合入 Master-2。`meetings.rs` 1715 → 1065 行，10 个函数（含私有 `resolve_live_segment_chunk_links`）原文迁出，`db/mod.rs` 只加一行 `mod meeting_transcripts;`，9 个方法保持 `pub`、零新增 `pub`、caller 零改动。冻结全文、399 固定文件及合并 tree/15 路径核对见[055 集成记录](./055-integration-2026-11-27.md)。C137 其余两组职责（会议行生命周期/日历身份、结束上下文）与候选顶层状态不提升。

**较早实施（2026-11-27）**：C041 的 chat 提及子系统已原文归位到 `lib/chat/mentions.ts`；T001=`2500cbdaa`、T002=`f610f7057`，同名 80 项隔离 before/after 通过（21/6/13/40，0 failed/0 pending，两轮 `tsc --noEmit` exit 0），以 `d7fe5f446` no-ff 合入 Master-2。父文件以逐名显式 `export`/`export type` 重导出 25 项（9 类型 + 16 值）、不用 `export *`，43 个 caller 与 4 个测试文件零改动。冻结全文、1311 固定文件及合并 tree/13 路径核对见[054 集成记录](./054-integration-2026-11-27.md)。C041 其余三组职责（注入过滤、prefill 投递、shortcut）与候选顶层状态不提升。

**较早实施（2026-11-27）**：C145 的 SQLite 物理 copy/compact 局部已原文归位到私有 `storage/sqlite_copy.rs`；T001=`f06223cc3`、T002=`291c961fa`，同名 11 项隔离 exact before/after 通过，以 `2a89faf35` no-ff 合入 Master-2。冻结全文、375 固定文件及合并 tree/17 路径核对见[053 集成记录](./053-integration-2026-11-27.md)。C145 其余 migration/journal/parity/manager 职责与候选顶层状态不提升。

**最新复核（2026-11-27，C135 剩余帧写入）**：C135 `frames.rs` 在 051/052 之后剩下的 14 个方法（video chunk 登记、单帧写入、批量写入、迟到 OCR 与改名）复核为 **keep**，不再拆新 slice。理由是这些方法之间没有共享私有 helper，唯一交叉调用是两个纯转调加一个已迁出的 `insert_ocr_elements`；真正的写入知识（INSERT SQL、批量顺序、deferred generation）在 `write_queue.rs`，再切文件只会得到浅 Module。[报告](./evidence/c135-remaining-frames-write-review.md)登记 5 条行为线索（B12–B16），未修复。C135 因此推进为 **reviewed + refactor**（两片已交付、剩余部分判 keep），顶层仍 not-started/not-run/not-integrated。同批把 48 个 reviewed 候选的 `reviewed_against`、61 个的 `reviewed_blob` 补齐，132 个 reviewed 项现已全部可用 `git rev-parse <sha>:<path>` 复算。

**最新复核（2026-11-27，C141）**：C141 `semantic.rs` 完整职责复核为 reviewed + keep；其13个 `DatabaseManager` 方法与私有 helper 继续留在数据库 owner。`semantic_storage_test` 13项和 parsed-sync index 1项禁网临时/内存SQLite测试通过，仅为窄合成复核，不是候选 acceptance passed。[报告](./evidence/c141-semantic-storage-review.md)登记B1重复Kind映射、B2 actor查询读连接保护差异，未修复。C141顶层仍not-started/not-run/not-integrated。

**较早实施（2026-11-27）**：C135 OCR/AX 元素写入局部已原文归位到私有 `db/element_write.rs`；T001=`54721e558`、T002=`945d30378`，同名16项隔离exact before/after通过，以 `67ecf5b8d` no-ff合入Master-2。冻结全文、368固定文件及合并tree/16路径核对见[052集成记录](./052-integration-2026-11-27.md)。C135完整调查仍pending，候选顶层状态不提升。

**较早实施（2026-11-27）**：C135时间线读侧局部已原文归位到私有 `db/timeline.rs`；T001=`63647c24d`、T002=`4d9926feb`，同名18项隔离exact before/after通过，以 `5c69bcf54` no-ff合入Master-2。冻结全文、353固定文件及合并tree/15路径核对见[051集成记录](./051-integration-2026-11-27.md)。C135完整调查仍pending；当时保留的OCR/AX元素写入现由052局部交付，剩余帧写入/批量/rename职责未验收，候选顶层状态不提升。

**较早实施（2026-11-27）**：C140 的8个帧/媒体位置与时间查询方法已原文归位到私有 `db/frame_media.rs`；T001=`e420fcfed`、T002=`451d5230e`，同组12项隔离exact before/after通过，以 `fa5799a3a` no-ff合入Master-2。双父、14条路径、完整tree与feature/merge-tree一致，合并后冻结verify及两份日志审计通过，其他会话9份WIP字节/status不变。[集成记录](050-integration-2026-11-27.md)。只改善Locality；C140完整调查仍pending，顶层仍not-started/not-run/not-integrated，039整轮未完成。

**较早实施（2026-11-27）**：C134 的帧级关键词搜索局部已迁入私有 `db/keyword_search.rs`，T001=`8b08edd82`、runner补入/文档勘误=`a11a83582`、T002=`b11f3de76`，迁移前后同组13项隔离测试通过，以 `364ba6db5` no-ff 合入Master-2；集成 tree 与 feature 及固定 runner 一致。[集成验收](049-integration-2026-11-27.md)记录20条路径、after verify 与未运行边界。C134 顶层仍not-started/not-run/not-integrated；元素查询、SQLite/Hybrid、broader storage、真实数据库、性能与039整轮仍未验收。

**较早实施（2026-11-26）**：C115 的 MCP HTTP 传输局部已迁入 `mcp_servers/http.rs`，T001/T002分别为 `676c22804` / `4b5324cb0`，迁移前后同组31项隔离测试通过，以 `e81e5e300` no-ff合入Master-2；集成tree与feature及 `merge-tree` 一致。[集成验收](048-integration-2026-11-26.md)记录最终fail-closed runner与两次弃用尝试。C115顶层仍not-started/not-run/not-integrated；stdio/Windows、存储、OAuth/SecretStore、per-server锁和真实端点仍未验收，039整轮未完成。

**较早实施（2026-11-26）**：047 配置职责已真实迁入 `pi/config.rs`，T002=`2055621f5`，经接手独立同组66/66与example编译复验，以 `d1e79e9c4` no-ff合入Master-2；8+1旧入口、caller与依赖不变。[集成记录](047-integration-2026-11-26.md)及[独占原始日志](047-post-drift-review.log)。接手时冻结worktree集合19→18，原verify因此失败且未改manifest；当前验收依据为逐文件核对及相同runner的隔离复跑，不冒称冻结verify再次通过。C122只登记局部切片，整候选仍not-run/not-integrated，039整轮未完成。

**历史交接入口（2026-11-26）**：[重构与既有 SDD 实施交接](HANDOFF.md)。以下“047未实施”是交接时点快照，已由上方实际实施/集成事实推进；不要重复迁移或改历史证据。

**最新登记（2026-11-27）**：吸收 `feature/refactor-handoff-refresh` 的分批静态复核，43 份报告逐字节导入（来源 `d61ee005f`），queue 三路导入 95 个非冲突候选，以 `cd0e0d50f` no-ff 合入 Master-2。4 个冲突候选（C134/C135/C140/C141）保留主线已交付事实，只追加 evidence 路径；7 个候选（C041/C071/C073/C136/C137/C145/C191）新增 planned slice，均 not-started/not-run/not-integrated。这批报告是 2026-11-26 复核时点快照：批次三十八/四十写 C135/C140「未实施」，其后已由 049–052 交付局部，不能据报告回退状态。

最近核对：2026-11-27，080 产品集成 `fc03bd41de4ee45537e10a8b23c4fabf137dff6d`；C175 完整调查其余职责仍 pending（074 vision、078 音频分类与 080 缓存快照均为局部）。079 产品集成 `ba78b88aad9f4b154b8d5466b7b5d37b1d1ce6e4`；C187 完整调查其余职责仍 pending（076 滚动 burst 与 079 触发判定均为局部）。078 产品集成 `51dd9630d35e1f94b8a6f7f0d98e4127ca6a5574`；C175 完整调查其余职责仍 pending（074 vision 与 078 音频分类均为局部）。077 产品集成 `d28369afbb4cf50fcbd36d0eda87d2995b2f079d`；C173 完整调查其余职责仍 pending。076 产品集成 `7ebba70b4f6edecff305e202debce617df9e75bf`；C187 完整调查其余职责仍 pending。075 产品集成 `de02608d6577d8fe3037408f1d4bf54dee2a7c90`；C174 完整调查其余职责仍 pending。074 产品集成 `2fa1cb1cf51a5f660cd8fb5704b132c5830e6795`；C175 完整调查其余职责仍 pending。071 产品集成 `92e15998fabf99b0d1d2ae1f82e81f9b3645cdb3`；C071完整调查已reviewed、decision为refactor（Origin/Host 边界局部已交付，其余公开端点/E2E 留原文件）。**整轮进行中；240个是候选，不是待拆文件。当前108 pending / 0 investigating / 132 reviewed；101 undecided / 117 keep / 22 refactor。C173的077、C187的076与079、C174的075、C175的074、078与080、C071的071、C073的073、C191的057、C136的056、C137的055、C041的054、C145的053、C135的051时间线读侧与052 OCR/AX元素写入均只交付局部，不提升候选顶层状态。整候选passed且integrated仍为R15、R16、C210、C214四项。045/046、047、048、049、050、051、052、053、054、055、056、057、071、073、075、076、077、078、079、080均是局部交付，不提升对应完整候选状态；043必需native验收仍blocked。**

首批主分支合并：`09be497d2cb41beea665017f0088b677ca5da096`。完整Git tree与已验收集成提交`d0adf7f9f5c3943da646839293c6db0cb6fe3f74`一致，合并后Master-2 clean。[实际集成验收](./integration-2026-11-26.md)记录139项App、118项MCP、22项editor、两宿主type/build及固定研究复验。运行位置是独立集成worktree，**不是主checkout运行验收**；主checkout的file:依赖副本未刷新，未来运行前需按需刷新，用户App没有因合并而安装更新。

## 事实与授权

- 不可改写的研究：`14b02b63481333ee5e86ba80f3468052b4eec810:specs/039-large-file-navigation/`。其研究代码基线为 `c8f42f664c8faf112195da96a0ffc2f297475315`，不修改 039，不将研究中的 not-run 当作本轮验证。
- 本轮初始化代码基线：本地 `Master-2` 的 `e7203685b6f933116be7a5f9f825b653c775f163`，保留该历史时点；039文档已于2026-11-26随首批集成进入Master-2，不改变研究基线。
- 总控原始分支`feature/refactor-control`已合入且落后主线，不再向该worktree写进度。046登记已以`6510be062fd6eac705cd7d16ff2e1b5048a99dba`合入，历史嵌套worktree保留；C120独立docs提交`ba7b6ac65819494d6a421c52625c026124f15336`已以`75133e3e37ff6157fbe3511f182074cbb4b600d3` no-ff合入，主线clean且完整tree与feature一致，仅五个docs/证据路径。C121调查已以`c6760e8a369a40cfb43cfa711353d2085715077a` no-ff集成；本次C122调查分支`feature/refactor-pi-runtime-review`从该Master-2基线建立于`.claude/worktrees/feature+refactor-pi-runtime-review`，配置owner实施须在调查文档集成后从最新Master-2另建worktree。本目录和唯一`queue.json`独立于历史研究，承担持续状态与交接；旧控制worktree临时记录不是第二份事实源。
- 已授权普通行为保持的结构重构、调查、合成测试和逐Task本地commit。用户于2026-11-26明确追加完整验收后本地合入主分支的授权，目标为仓库约定的`Master-2`，以`--no-ff`保留切片边界。仍不push、不发布、不安装、不删除worktree。
- 045实施阶段曾限制不合并；本次用户直接要求完整验收后合入主分支，覆盖当时的不合并限制。045已复验并本地no-ff集成，见[新集成记录](./045-integration-2026-11-26.md)。不push/install/delete worktree的限制保留。
- 不读取真实录制或凭据，不启动真实采集，不调用付费模型或外部业务，不更改 OS 授权。SQLite 单 writer；采集、用户暂停/过滤、PII 和完整性保护合同不变。
- 不按行数或文件数定目标，不造 shallow module、通用统计框架或行数门禁；新增源码注释中文。不搬历史实现覆盖当前修复。

## 唯一逐项账

[`queue.json`](./queue.json) 收录固定快照的全部 **240** 个生产候选；R01–R20 保留历史编号，其余按路径排序分配 C001–C220。编号不因后续行数或路径变化重排。历史信息只是来源，不等于当前职责调查。

每项分别记录：来源、当前代码基线/blob、职责调查、结构结论、切片、interface/callers、行为线索、不变合同、验收状态与证据、Task commits、集成状态、风险、下一步。未知字段明确待调查，不用 blob 相同填充职责结论。

四类事实不能互相替代：

1. **调查**：pending / investigating / reviewed；有当前源码、caller、测试和 Depth/Locality/deletion test 的证据才 reviewed。
2. **实施**：not-started / planned / implementing / implemented；实施不能替代验收。
3. **验收**：not-run / passed / failed / blocked；缺必需验证不能完成。
4. **集成**：not-integrated / integrated；只以实际分支/HEAD/文件核验为据，不能由 feature 提交推定已合入。

以上顶层状态按完整候选记录。一个局部切片不能代替完整候选结论；C119的045在`slice.implementation`、`slice.acceptance`、`slice.integration`单独记录，046并列记录于`additional_slices`，不覆盖045历史。C119完整调查有独立[职责报告](./evidence/c119-acp-runtime-review.md)及57项实际合成证据，调查记reviewed+refactor；046 catalog宿主seam已实施、局部验收并集成，候选顶层仍保守保留not-started/not-run/not-integrated，不能由两个局部切片推定整体交付。`current.baseline/blob`保留历史比较时点，`feature_base/head/blob/additions`保留045来源，`reviewed_against/blob`记录完整调查版本；046的基线、产品blob与merge另记于其additional slice。Git blob与SHA-256不混用。045历史证据可用完整`提交SHA:路径`读取；实际复验/集成见[045记录](./045-integration-2026-11-26.md)与[046记录](./046-integration-2026-11-26.md)。

结论可为结构整理、保持原样、后续代码已解决或阻塞；每一种都需要证据与代价说明。最终整轮关闭要求 240 项均有可追溯结论，所有应实施切片实际验收，阻塞与未集成事项明确列出，不能把未调查变成永久搁置。

## 职责群推进顺序

职责群是调查批次，不是切片数量；不能把同群大包移动。每批先确定可观察 interface，再决定是否实施。

| 批次 | 范围 | 本轮安排 |
|---|---|---|
| G01 | 共享 Workflows UI、MCP、SDK | 首片 R16；并行只读调查 R15，之后选非 UI 独立切片 |
| G02 | semantic、redact、secrets、core、retained AX | 先复核 R17–R19 的保持建议及六个未深入候选；不以大文件为拆分理由 |
| G03 | DB、SQLite coordinator、config、存储 | 核对 writer/事务/队列/恢复 seam，先合成故障与并发证据 |
| G04 | screen、capture、a11y、audio | 按状态 owner 与生命周期调查；硬件必需项独立 blocked，不阻其他群 |
| G05 | engine routes、connections、connect | 按路由域、权限与投影调查；不混入行为线索修复 |
| G06 | App 原生 bridge、设置、健康 | 从最新基线重读 Pi BYOK 等后续修复，原生验证只走封装队列 |
| G07 | App 前端设置、timeline、chat、其余 UI | 按实际调用群分批；不因首片方便而让全部工作集中在 UI |
| G08 | Windows overlay、维护脚本及剩余交叉项 | 使用目标平台验证；不能把平台验证缺口写成保持原样 |

每个批次完成后更新逐项结论，先继续可执行独立项；依赖某未集成切片时明确记录依赖，在本地集成授权内按切片验收并保留no-ff边界，不跨片夹带改动。

## 当前活动切片

| 规格 | 候选 | 分支 / worktree | 调查 | 实施 | 验收 | 集成 |
|---|---|---|---|---|---|---|
| 080-health-cache | C175局部 | `feature/refactor-080-health-cache` / `.claude/worktrees/feature+health-cache`（已移除，分支保留） | 本片只处理零交叉的缓存/降级快照簇（337-411 + 439-493 行，130 行）；handler/缓存实例/响应结构/audio/vision 分类与全部 59 项测试留原位；完整 C175 其余职责待另行调查 | implemented；T001=`4cfa6c2`、T002=`e046088`，逐 Task 提交 | **passed（局部）**：`routes::health::` 59 项声明（父 37 + vision 22，0 ignored），before/after 各 59 passed / 0 failed；520 固定文件、父/子全文逐字节、产品路径 diff | integrated `fc03bd41d`（no-ff）；worktree 已移除、分支保留；C175 顶层不提升 |
| 079-ui-recorder-trigger | C187局部 | `feature/refactor-079-ui-recorder-trigger` / `.claude/worktrees/feature+ui-recorder-trigger`（已移除，分支保留） | 本片只处理零交叉的即时触发判定簇（1237-1306 行，70 行）；EventBatch/flush/热循环/滚动 burst/测试包装与全部 65 项测试留原位；完整 C187 其余职责待另行调查 | implemented；T001=`a40d03ce1`、T002=`29f7e233f`，逐 Task 提交 | **passed（局部）**：`ui_recorder::` 65 项声明（父 52 + scroll 13，0 ignored），before/after 各 65 passed / 0 failed；506 固定文件、父/子全文逐字节、产品路径 diff | integrated `ba78b88aa`（no-ff）；worktree 已移除、分支保留；C187 顶层不提升 |
| 078-health-audio-status | C175局部 | `feature/refactor-078-health-audio-status` / `.claude/worktrees/feature+health-audio-status`（已移除，分支保留） | 本片只处理零交叉的音频状态分类生产簇（67-371 行，305 行）；缓存/查询/快照/响应/handler/vision 与全部 59 项测试留原位；完整 C175 其余职责待另行调查 | implemented；T001=`b46fd1e`、T002=`19d4881`，逐 Task 提交 | **passed（局部）**：`routes::health::` 59 项声明（父 37 + vision 22，0 ignored），before/after 各 59 passed / 0 failed；492 固定文件、父/子全文逐字节、产品路径 diff | integrated `51dd9630d`（no-ff）；worktree 已移除、分支保留；C175 顶层不提升 |
| 077-elements-text-views | C173局部 | `feature/refactor-077-elements-text-views` / `.claude/worktrees/feature+elements-text-views`（已移除，分支保留） | 本片只处理零交叉的响应结构+outline/automation 文本视图簇（80-773 行，694 行）与整测试模块 26 项；两个 handler/查询类型/FrameElementsQuery 留原文件；完整 C173 其余职责待另行调查 | implemented；T001=`d2ac852`、T002=`88b4ff7`，逐 Task 提交 | **passed（局部）**：`routes::elements::` 26 项声明（25 常规 + 1 ignored），before/after 各 25 passed / 1 ignored / 0 failed；478 固定文件、父/子全文逐字节、产品路径 diff | integrated `d28369afb`（no-ff）；worktree 已移除、分支保留；C173 顶层不提升 |
| 076-ui-recorder-scroll-burst | C187局部 | `feature/refactor-076-ui-recorder-scroll-burst` / `.claude/worktrees/feature+ui-recorder-scroll-burst`（已移除，分支保留） | 本片只处理零交叉的滚动 burst 节流/投递簇（1326-1503 行 + 常量 28 行）与 13 项测试；C187 完整调查仍 pending | implemented；T001=`aea1e8c`、勘误/重冻=`6a37f24`、T002=`cd1c9ef`，逐 Task 提交 | **passed（局部）**：同 65 项 exact before/after（52 父 + 13 子，0 ignored），父/子逐字节与 460 固定文件通过 | integrated `7ebba70b4`（no-ff）；worktree 已移除、分支保留 |
| 075-frames-thumbnail-media | C174局部 | `feature/refactor-075-frames-thumbnail-media` / `.claude/worktrees/feature+frames-thumbnail-media`（已移除，分支保留） | 本片只处理零交叉的预览/缩略图/媒体簇（816 行生产 + 11 项测试，含 1 ignored benchmark），get_frame_data/其他 handler/OCR 留原文件；完整 C174 其余职责待另行调查 | implemented；T001=`6abe8d2`、T002=`2fc9ce2`，逐Task提交 | **passed（局部）**：`routes::frames` 13 项声明（父 2 + 迁移 11），before/after 各 12 passed / 1 ignored / 0 failed；444固定文件、父/子全文、产品路径diff | integrated：`de02608d6577d8fe3037408f1d4bf54dee2a7c90`；双父/tree/16路径见[075记录](075-integration-2026-11-27.md)，C174顶层不提升；worktree已移除、分支保留 |
| 074-health-vision-classification | C175局部 | `feature/refactor-074-health-vision-classification` / `.claude/worktrees/feature+health-vision-classification`（已移除，分支保留） | 本片只处理零交叉的 vision 分类簇（329 行生产 + 22 项测试），缓存/音频/响应/handler 留原文件；完整 C175 其余职责待另行调查 | implemented；T001=`eddb0b2`、runner 补入=`dfff10a`、勘误=`2c54dd2`、T002=`067ae13`，逐Task提交 | **passed（局部）**：`routes::health` 同名 59 项（父 37 + 迁移 22），before/after 各 0 failed/0 ignored；424固定文件、父/子全文、产品路径diff | integrated：`2fa1cb1cf51a5f660cd8fb5704b132c5830e6795`；双父/tree/21路径见[074记录](074-integration-2026-11-27.md)，C175顶层不提升；worktree已移除、分支保留 |
| 071-server-boundary | C071局部 | `feature/refactor-071-server-boundary` / `.claude/worktrees/feature+server-boundary`（已移除，分支保留） | 完整C071已reviewed；本片只处理零交叉的 Origin/Host 边界与 CORS 层序（121 行 + 11 项测试），路由/handler/其余端点留原文件 | implemented；T001=`bcd36272b`、T002=`2b0ea9f7c`，runner 勘误=`9b532738`，逐Task提交 | **passed（局部）**：macOS `server::tests` 19 → 8、`server::boundary::tests` 11，0 failed/0 ignored；148固定文件、父/子全文、`bindings:check` 与272项invoke集合 | integrated：`92e15998fabf99b0d1d2ae1f82e81f9b3645cdb3`；双父/tree/19路径见[071记录](071-integration-2026-11-27.md)，C071顶层不提升；worktree已移除、分支保留 |
| 073-skills-auto-connect | C073局部 | `feature/refactor-073-skills-auto-connect` / `.claude/worktrees/feature+skills-auto-connect`（已移除，分支保留） | 完整C073已reviewed；本片只处理零交叉的 AI 工具自动连接块（245 行 + 5 项测试），skills store/registry 留原文件 | implemented；T001=`23049ea9b`、T002=`b4f812fb4`，runner 勘误=`649c97fb`，逐Task提交 | **passed（局部）**：`skills::tests` 14 → 9、`skills::auto_connect::tests` 5，0 failed/0 ignored；147固定文件、父/子全文、`bindings:check` 与272项invoke集合 | integrated：`12e710cecf0686b018c46f16eedd20bbee9ddb71`；双父/tree/19路径见[073记录](073-integration-2026-11-27.md)，C073顶层不提升；worktree已移除、分支保留 |
| 057-vision-watchdog | C191局部 | `feature/refactor-057-vision-watchdog` / `.claude/worktrees/feature+vision-watchdog`（已移除，分支保留） | 完整C191已reviewed；本片只处理零交叉的 clock-free 停摆策略（三段原文 + 23 项测试），循环/权限/布局/拓扑留原文件 | implemented；T001=`7596beb1e`、T002=`bbb7e349a`，逐Task提交 | **passed（局部）**：engine lib 同名27项exact before/after（迁移23 + 父文件4）；376固定文件、三路径全文与`cargo check` | integrated：`04cad1bb2e74bd7d394d542f39d2ef9274f77322`；双父/tree/15路径见[057记录](057-integration-2026-11-27.md)，C191顶层不提升；worktree已移除、分支保留 |
| 056-db-retention | C136局部 | `feature/refactor-056-db-retention` / `.claude/worktrees/feature+db-retention`（已移除，分支保留） | 完整C136已reviewed；本片只处理零交叉的删除/保留组（1248 行）与 4 项 retention 测试，raw SQL/云上传死面/健康维护留原文件 | implemented；T001=`413e818c0`、T002=`a92f4742a`，逐Task提交 | **passed（局部）**：db 6 个既有集成二进制+db lib+engine 两组，同名47项exact before/after；412固定文件、三路径全文与`cargo check` | integrated：`735b2657c767ed2bc47302e330a347cbc3323748`；双父/tree/19路径见[056记录](056-integration-2026-11-27.md)，C136顶层不提升；worktree已移除、分支保留 |
| 055-db-meeting-transcripts | C137局部 | `feature/refactor-055-meeting-transcripts` / `.claude/worktrees/feature+meeting-transcripts` | 完整C137已reviewed；本片只处理零交叉的转录段/live 桥（649 行），生命周期/日历身份与结束上下文留原文件 | implemented；T001=`68f9ec788`、T002=`7515d5c59`，逐Task提交 | **passed（局部）**：4个既有db集成二进制+engine lib+audio，同名160项exact before/after；399固定文件、三路径全文与`cargo check` | integrated：`951dea9e3ea39a708539a9bb91b61f35223c287d`；双父/tree/15路径见[055记录](055-integration-2026-11-27.md)，C137顶层不提升 |
| 054-chat-mentions | C041局部 | `feature/refactor-054-chat-mentions` / `.claude/worktrees/feature+chat-mentions` | 完整C041已reviewed；本片只处理零交叉的提及子系统（857 行），其余三组职责留原文件 | implemented；T001=`2500cbdaa`、T002=`f610f7057`，逐Task提交 | **passed（局部）**：4个既有测试文件同名80项exact before/after；1311固定文件、父/子全文与25项导出面、`tsc --noEmit` | integrated：`d7fe5f446a0039d4f93d9ff74437f3a77fdbe86a`；双父/tree/13路径见[054记录](054-integration-2026-11-27.md)，C041顶层不提升 |
| 053-db-sqlite-copy | C145局部 | `feature/refactor-053-sqlite-copy` / `.claude/worktrees/feature+sqlite-copy` | 完整C145已reviewed；本片只处理零交叉的copy/compact三函数，其余migration/journal/parity/manager留原文件 | implemented；T001=`f06223cc3`、T002=`291c961fa`，逐Task提交 | **passed（局部）**：3既有`--lib`+8既有集成，同名11项exact before/after；375固定文件、四目标全文与`cargo check` | integrated：`2a89faf3576e9800935f8bd0e9e30eaa792a9b78`；双父/tree/17路径见[053记录](053-integration-2026-11-27.md)，C145顶层不提升 |
| 052-db-element-write | C135局部 | `feature/refactor-052-db-element-write` / `.claude/worktrees/feature+db-element-write` | 仅OCR/AX元素写入局部；完整C135仍pending | implemented；T001=`54721e558`、T002=`945d30378`，逐Task提交 | **passed（局部）**：6新增+10既有，同名16项exact before/after；368固定文件及三份全文匹配 | integrated：`67ecf5b8d0d8775f3a03086c96b904dc9bf85c2c`；双父/tree/16路径见[052记录](052-integration-2026-11-27.md)，C135顶层不提升 |
| 051-db-timeline-read | C135局部 | `feature/refactor-051-db-timeline-read` / `.claude/worktrees/feature+db-timeline-read` | 仅时间线读侧局部；完整C135仍pending | implemented；T001=`63647c24d`、T002=`4d9926feb`，逐Task提交 | **passed（局部）**：6新增+12既有，同名18项exact before/after；353固定文件及三份全文匹配 | integrated：`5c69bcf5472c6efb2ac8c9a1e370e5644d67e223`；双父/tree/15路径见[051记录](051-integration-2026-11-27.md)，C135顶层不提升 |
| 050-db-frame-media | C140局部 | `feature/refactor-050-db-frame-media` / `.claude/worktrees/feature+db-frame-media` | 局部复核：8个帧媒体定位/时间查询与搜索/计数为两个job；完整调查仍pending | implemented；T001=`e420fcfed`、T002=`451d5230e`，逐Task提交 | **passed（局部）**：8新增+1既有preview+3既有export，同名12项exact before/after；344固定文件及全文匹配 | integrated：`fa5799a3a6fe8bc90fcc9db076f6645ccbc7eb18`；双父/tree/14路径与合并后verify见[050记录](050-integration-2026-11-27.md)，C140顶层不关闭 |
| 049-db-keyword-search | C134局部 | `feature/refactor-049-db-keyword-search` / `.claude/worktrees/feature+db-keyword-search` | 局部复核：帧关键词搜索与元素查询为两个独立 job；C134整体仍pending | implemented；T001=`8b08edd82`、runner/文档修正=`a11a83582`、T002=`b11f3de76` | **passed（局部）**：同组13项exact before/after，3项episode unit仅Module路径变更；真实数据库/Hybrid/元素保留测试未运行 | integrated：`364ba6db5b2d4d60bf6006287cab08645429720c`，20条路径及合并后`verify`见[049记录](049-integration-2026-11-27.md)；C134顶层仍not-started/not-run/not-integrated |
| 048-mcp-http-transport | C115局部 | `feature/mcp-http-transport` / `.claude/worktrees/feature+mcp-http-transport` | 仅HTTP职责切片 | implemented；T001=`676c22804`、T002=`4b5324cb0` | **passed（局部）**：同组31项exact before/after，最终fail-closed精确loopback端口测试 | integrated：`Master-2@e81e5e300`，双父/tree与merge-tree一致；其余C115职责及顶层状态未关闭 |
| 047-pi-config-owner | C122局部 | `feature/pi-config-owner` / `.claude/worktrees/feature+pi-config-owner` | 复用完整C122调查 | implemented；T001=`7b9b5d0fe`、T002=`2055621f5` | **passed（局部）**：原before/after同66项，接手当前环境再复验66/66与example；冻结verify因19→18集合漂移失败另列，原文/caller/保护证据核对通过 | integrated：`Master-2@d1e79e9c4`，实际合并tree与保护文件已核 |
| [046-acp-catalog-host](./046-integration-2026-11-26.md) | C119局部 | `feature/acp-catalog-host` / `.claude/worktrees/feature+acp-catalog-host` | 承接完整职责调查；静态catalog/启动/安装/登录归私有Module | implemented；T001=`0a7dd9d70`、T002=`ccab7a15b`，各自提交 | **passed（局部）：前后同组80/80、12项测试原文/11项路径映射、依赖/资产/caller/13既有指针核验及主线程review；首轮外层exit120保留** | integrated：`Master-2@fb7a26968`；完整tree与已验收feature相同 |
| 045-acp-event-projection | C119局部 | `feature/acp-event-projection` / `.claude/worktrees/feature+acp-event-projection` | 045仅16个转换函数；完整候选review及后续046另行记录 | implemented（仅切片）；T001=`dce14f272cf9ff0ae477ad6a58204fb741a560ba`，T002=`d19b37aae5b2bc7b41a630f6cc5bfcb3a3fbf563` | **passed（局部）：前后同组23/23、固定原文/依赖/11个指针验证及主线程review；候选整体验收not-run** | integrated：`Master-2@d253008a0`；本次原feature复验23/23及tree一致核验 |
| 043-atomic-text-writer | C125 | `feature/atomic-text-writer` / `.claude/worktrees/feature+atomic-text-writer` | reviewed；基线caller/合同已清点 | implemented；T001=`ece0d52848a3504a5c8ab44b6459ddc5295ada4f`；T002=`9203184b2cea5666fc70f3e1c344e83ba254d500` blocked检查点；诊断/日志说明=`857b55397cfd755da30bb3e164c79350a02db99f` | **blocked：core 11/11、memory 32/32、engine 4/4+14/14、connect 2/2通过；官方native sccache前置拒绝，App caller未验收** | not-integrated |
| 044-semantic-reading-classification | C210、C214 | `feature/semantic-reading-classification` / `.claude/worktrees/feature+semantic-reading-classification` | reviewed；分类知识反向依赖已核实 | implemented；T001=`1f99a6e1c`，T002=`a1331d045`，各自提交 | **passed：原产品catalog6项，改后六组69项及三文件原文assert** | integrated：`Master-2@66e3ad351` |
| 040-workflow-ui-responsibilities | R16 | `feature/workflow-ui-responsibilities` / `.claude/worktrees/feature+workflow-ui-responsibilities` | reviewed；当前实现/caller/合同已重核 | implemented，T001–004各自提交 | **passed，本地合成验收；集成树139项及22项editor重跑** | integrated：`Master-2@09be497d2` |
| 041-mcp-client-responsibilities | R15 | `feature/mcp-client-responsibilities` / `.claude/worktrees/feature+mcp-client-responsibilities` | reviewed；当前完整实现与caller重核 | implemented，T001–003逐项提交 | **passed，本地合成验收；集成树118项及pack重跑** | integrated：`Master-2@09be497d2` |

040 从 `e7203685b6f933116be7a5f9f825b653c775f163` 创建；产品HEAD为 `35e4c013ac92f9ae76577b86e18db4264eaf1676`，最终验收提交为 `5a38e9c2b350b271f7356bcea108903e80b27fb1`。shell/detail/profile真实Implementation已移动，旧导出、同一context/导航表、controller/React位置/错误/资源逐字保留；B07不修。T001=`29f29292565f2944a04ab31255cc17ca684fdfec`、T002=`4c654c28949cfb6fdf79031b25498a3e8bfce8b6`、T003=`35e4c013ac92f9ae76577b86e18db4264eaf1676`。

最终15文件139条及两宿主type/build exit0，双宿主专项导航/草稿/窄屏/skill预览实际通过；此前旧Web editor eval首个 `article/Open map` 定位失败，其后完整场景not-run。042/F01已在独立fix worktree更新测试工具：同一工具对e720基线和040实际HEAD各运行22项editor检查，主/legacy/touch context的异常与网络审计均通过。2026-11-26又在合成集成树完成139条App、两宿主type/build、22项editor及Browser Mock交互后，与040一起合入Master-2。原040 worktree指针与旧工具文件没有自动改变，主分支已取得042同路径工具内容；原`test:editor` caller无需改动。B07不修，详见片内历史acceptance与本次集成记录。

041基线同为`e7203685b6f933116be7a5f9f825b653c775f163`；feature HEAD=`b2711599cfbbdcc69a6e2291426248e0395b7920`。T001=`fa47ddb35ea55dae39badd077ac3fe1272b238a3`（先证明CJS preload再跑缺key），T002=`6616d5688df39334e6327735c58d4846733ab92c`（完整client owner），T003=`b2711599cfbbdcc69a6e2291426248e0395b7920`（实际built CLI/HTTP/包验收）。19文件118条、typecheck/build/verify:pack和固定基线原块assert exit0；32工具顺序/3resources/错误envelope/并发ID/keyless memo实测通过。只用合成temp HOME/key/loopback，未运行真实CLI认证、引擎、采集、模型或安装。详见该分支`specs/041-mcp-client-responsibilities/acceptance.md`；本地passed不是集成完成。

已采纳的静态报告：

- [MCP切片调查](./evidence/mcp-slice-investigation.md)：R15已由041完成单实例client（发现/memo/headers/errors）；HTTP/catalog不合并、B06不修。缺key startup已先做可证明CJS执行/候选探测隔离，真实认证未运行。
- [保持项与core调查](./evidence/keep-and-core-review.md)：R18/R19、C126/C124/C131/C091保留深owner；这是静态结构判断，不是功能运行passed。[补充报告](./evidence/semantic-electron-gap-supplement.md)已补齐R17两段函数体与C094解析递归上限，二者现为reviewed+keep：R17保持识别/身份/顺序/预算同owner；C094依赖当前serde_json默认128层解析限制，深fixture/文件大小资源风险仍未运行确认。C125已切至043，writer已抽至core `atomic_text`，memory owner与旧入口保留；core/engine/connect合成验收通过，原生sccache前置blocked，未集成。真实Windows/模型/keychain等全部not-run。
- [DB writer/coordinator/config调查](./evidence/db-writer-coordinator-review.md)：R04/C215/C216/C112已reviewed+keep；事务/故障同owner、协调协议、两个相反resolve与85字段物理schema均不为行数拆分。源码blob仍与本轮基线相同；主线程复核关键持锁关系。所有cargo/failpoint/故障/真实录制验证not-run，未读verification/storage主体/App迁移等详见报告，不把keep当功能通过。B-G03-1..13均未确认。
- [C117 ACP工具宿主](./evidence/c117-acp-tools-review.md)：reviewed+keep；实际include_str/单路径staging/spawn约束，catalog/富化/parity/transport内部seam虽存在但拆分须连部署承接。integration干净d0ad树Node/Vitest5项进程测试通过；测试输入与主线逐字相同，不冒称044/主checkout/Bun或完整副作用/权限PII链验收；相邻ACP runtime与Pi扩展不随本项关闭。
- [C130 Workflows core](./evidence/c130-workflows-core-review.md)：reviewed+keep；已有evidence/timing/pipeline/workspace/model_choice内部owner；App/engine共用归一规则，measured-time仅App消费的自然seam及宽Interface代价明确保留。044干净树39lib实际执行（复用产物）+1媒体（重新编译）通过；App原生与真实Pi/发布链未跑，候选acceptance not-run，不把长度/quote gate当完整隐私或语义证明。
- [C113 IMAP只读协议](./evidence/c113-imap-review.md)：reviewed+keep；TLS/LOGIN/EXAMINE/搜索转义/FETCH/MIME与deadline同owner，engine负责凭据/limit/HTTP包装，C128确有生产消费链。044干净树14项unit/fake-server通过；未用真实邮箱/凭据，真实TLS/provider/完整鉴权PII与资源上限仍not-run，不把局部协议安全检查外推为候选passed。
- [C132活动账本持久化](./evidence/c132-activity-ledger-review.md)：reviewed+keep；engine解释、DB单writer事务/查询、privacy释放与route投影已有seam。044干净树5DB+1隐私编辑/撤销/重启+11生成/route=17项通过，build warning保留；大窗口持锁、完整录制/隐私/故障验收未运行，候选acceptance not-run，不改历史migration。
- [C128连接触发检测与投递](./evidence/c128-connection-triggers-review.md)：reviewed+keep；committed/pending/ack/retry同watcher，scheduler执行/权限不外移。044干净树42+2+1=45项loopback/temp/mock通过；沙箱语法exit65与更正后exit0分开保留。source历史窗口/游标退休/大vault与PII等风险未外推为完整验收，候选acceptance not-run。
- [C127内置Pipe迁移](./evidence/c127-builtin-migrations-review.md)：reviewed+keep；唯一文本Interface隐藏历史锚点/hash/顺序，安装/翻译/tombstone/原子写由caller拥有。044干净a133树30+7合成/temp测试通过；既有workflow-discovery确追加allow/trigger，原子写非fsync，startup上层丢弃安装Result等线索保留，候选整体验收not-run。
- [semantic六项复核与044](./evidence/semantic-six-review.md)：C209/C211/C212/C213保留深owner，候选整体acceptance仍not-run；C210/C214仅分类seam由044实施并本地合入`66e3ad351`。四ID/顺序及parser主体保持，原产品6项、改后六组69项、补充专用/messaging47项窄合成通过，运行位置/版本不同严格分开。DB确消费normalize_email/e164；person resolver未找到生产caller；manifest属性、公告fixture、native身份与source预算线索仅登记不修。
- [R06 macOS截图隐私调查](./evidence/r06-screenshot-privacy-review.md)：主线程完整生产/34测试与caller复核后reviewed+keep；保留policy/scene/Draw/worker/cache深owner。043干净HEAD实跑34/34合成测试通过（[原始日志](./evidence/r06-local-checks.log)），screen crate及根manifest/lock/config共72文件与总控相同；候选整体验收仍not-run，真实CG/SCK/AX/consent/采集/PII/持久化未验收，C207不随本项关闭。
- [C129 Pipe权限调查](./evidence/c129-pipe-permissions-review.md)：reviewed+keep，保留Rust解析/求值深module，token生命周期与请求投影不外移。现有core 25、engine背压6、search helper 2、TS扩展30项窄测通过；运行于043干净HEAD，权限相关12文件与总控/固定基线逐文件一致。候选整体验收仍not-run；Rust/TS默认allowlist为19/14条，差异、匹配与鉴权通路风险明确保留，不推导完整权限链安全。

- [C119 ACP runtime完整职责调查](./evidence/c119-acp-runtime-review.md)：调查时e457产品生产/测试及App/executor/engine caller已核对，reviewed+refactor；045转换已集成，catalog启动/安装/登录确为跨caller seam，随后由[046](./046-integration-2026-11-26.md)完成私有Module归位与局部验收集成。进程/terminal/权限/session/turn及退出保持同owner，代价与C119-B1..6保留。原调查独立worktree实际48runtime+2executor+4schedule+3steering=57项离线合成通过；046另有同组80→80与原文核验，不合并充数。不运行login-shell状态测试、真实安装/登录/MCP/模型/App native/Windows，候选整体not-run。

- [C120聊天发现与投递](./evidence/c120-chat-control-review.md)：reviewed+keep；统一source+id Interface隐藏五种格式/CLI与精确目标规则，App通过既有ScreenpipeChatHost持有Pi池/配置/receipt/worktree状态，不造薄Module。独立6510基线实跑14/14禁网temp/内存测试、源码/依赖/15pointer及保护日志不变。broker第15项需loopback而not-run，不放宽沙箱；跨入口history/权限差异、资源/取消/格式线索C120-B1..4另记，不宣称完整权限/隐私或候选passed。

- [C121 CLI启动器职责调查](./evidence/c121-cli-runtime-review.md)：reviewed+keep；统一平台映射、receipt/版本目录、原子发布与后台刷新，Pi/ACP共享协议但App状态和技能fallback留在caller，不因828行拆Module。独立75133基线实跑19/19禁网temp测试；xattr仅由临时失败替身记录六次，真实Gatekeeper/registry/bun/CLI未验收。C121-B1..5登记parser、并发持久性、刷新取消、完整性/外部副作用与env fallback线索，不宣称候选passed。主线实际no-ff集成于`Master-2@c6760e8a369a40cfb43cfa711353d2085715077a`。
- [C122 Pi runtime职责调查](./evidence/c122-pi-runtime-review.md)：reviewed+refactor；配置根/seed/auth/settings/provider compat 是跨 App、Pipe、ACP、engine 与 CLI example 的有界职责组，建议另立私有配置Module SDD；不缩公共Interface、不改App/core行为。稳定1.98、禁网、临时HOME与显式env白名单，75声明/9平台或ignore排除/66实跑通过；完整not-run边界、C122-B1..5和App定点caller覆盖范围见报告。C122候选acceptance仍not-run、integration仍not-integrated；后续047配置迁移已验收并集成，见活动表及[047记录](047-integration-2026-11-26.md)，不重复实施。

- [C123 Agent worktree职责复核](evidence/c123-agent-worktree-review.md)：reviewed+keep；保留Git/owner/恢复深Module，否掉仅为文件移动的发现组拆分；22/22禁网temp Git fixture通过，候选整体验收仍not-run。047局部集成不提升C122整体。

- [C141 semantic 存储职责复核](./evidence/c141-semantic-storage-review.md)：reviewed+keep；13个DatabaseManager方法与跨engine caller共享数据库持久化、actor更正及清理owner，deletion test不支持拆Module。13项semantic_storage及1项parsed-sync index窄合成测试禁网通过，但候选acceptance仍not-run。B1 Kind映射重复、B2 actor读连接保护/timeout覆盖差异只登记未修；真实DB/Hybrid/native/多平台/性能/完整隐私链未验收。

## 当前基线漂移证据

- [071 C071 控制服务器 Origin/Host 边界局部](./071-integration-2026-11-27.md)：`server.rs:215-335` 的 Origin/Host 策略与 CORS 层序，以及 11 项测试与 `origin`/`guarded_router`/`guarded_request` helper 原文归位到私有 `server/boundary.rs`；仅 `with_control_server_boundary` 为 `pub(super)`，父模块只加 `mod boundary;` 与私有 `use`；同名 19 项（11+8，macOS）exact before/after 通过，`92e15998fabf99b0d1d2ae1f82e81f9b3645cdb3` no-ff 集成，worktree 已移除、分支保留。路由/handler/caller/命令集合零改动；C071 其余公开端点、E2E、真实 HTTP/端口与 App/native 仍未验收。

- [073 C073 AI 工具自动连接局部](./073-integration-2026-11-27.md)：`skills.rs` 的 AI 工具自动连接生产块（`AI_TOOL_CHECK_INTERVAL` 至 `connect_detected_ai_tools_in`）与 5 项测试原文归位到私有 `skills/auto_connect.rs`，父模块只加私有声明与三个 re-export；同名 14 项（9+5）exact before/after 通过，`12e710cecf0686b018c46f16eedd20bbee9ddb71` no-ff 集成，worktree 已移除、分支保留。零新增顶层 `pub`、命令集合/绑定与 `main.rs`/`grokbot.rs` caller 零改动；C073 的 skills store/registry、真实 agent 配置写入与 App/native 仍未验收。

- [057 C191 视觉停摆 watchdog 策略局部](./057-integration-2026-11-27.md)：`monitor_watcher.rs` 的三段 clock-free 停摆策略原文（阈值/Config、wedged 包装、`secs_since_last_user_input` 至 `restart_cooldown_elapsed`）与 23 项测试原文归位到私有 `vision_manager/watchdog.rs`，`mod.rs` 只加一行私有声明；同名 27 项 exact before/after 通过，`04cad1bb2e74bd7d394d542f39d2ef9274f77322` no-ff 集成，worktree 已移除、分支保留。17 个 `pub(super)`、零新增 `pub`、`start/stop` 与 caller 零改动；C191 其余 I/O 编排职责、真实 SCK/CG、App/native 与性能仍未验收。

- [056 C136 内容生命周期删除/保留组局部](./056-integration-2026-11-27.md)：`maintenance.rs:160-1407` 的 13 个删除/保留方法与 `:1801-2053` 的 4 项 retention 测试、私有 helper 及 fixture 原文归位到私有 `db/retention.rs`，`db/mod.rs` 只加一行私有声明；同名 47 项 exact before/after 通过，`735b2657c767ed2bc47302e330a347cbc3323748` no-ff 集成，worktree 已移除、分支保留。12 个方法保持 `pub`、1 个私有方法保持私有、零新增 `pub`、caller 零改动；C136 其余三组职责、真实用户库/Hybrid、App/native 与性能仍未验收。

- [055 C137 会议转录段与 live 桥局部](./055-integration-2026-11-27.md)：`meetings.rs:727-1375` 的 10 个转录段/live 桥函数原文归位到私有 `db/meeting_transcripts.rs`，`db/mod.rs` 只加一行私有声明；同名 160 项 exact before/after 通过，`951dea9e3ea39a708539a9bb91b61f35223c287d` no-ff 集成。9 个方法保持 `pub`、零新增 `pub`、caller 零改动；C137 其余两组职责、真实用户库/Hybrid、App/native 与性能仍未验收。

- [054 C041 chat 提及子系统局部](./054-integration-2026-11-27.md)：`@MENTION SYSTEM` 段 858 行原文归位到 `lib/chat/mentions.ts`，父文件逐名显式重导出 25 项（9 类型 + 16 值）、不用 `export *`；同组 80 项 exact before/after 与两轮 `tsc --noEmit` 通过，`d7fe5f446a0039d4f93d9ff74437f3a77fdbe86a` no-ff 集成。43 个 caller 与 4 个测试文件零改动；C041 其余三组职责、i18n:prepare、App/native/E2E 与真实聊天会话仍未验收。

- [052 C135 OCR/AX元素写入局部](./052-integration-2026-11-27.md)：两个元素写入入口及四个专用批量实现原文归位到私有 `db/element_write.rs`；同组16项exact before/after通过，`67ecf5b8d0d8775f3a03086c96b904dc9bf85c2c` no-ff集成。完整C135剩余帧写入/批量/rename职责、真实Hybrid/native、性能与完整隐私链仍未验收。

- [051 C135时间线读取局部](./051-integration-2026-11-27.md)：两个读入口、时间线helper及专用limit/preview常量原文归位到私有 `db/timeline.rs`；同组18项exact before/after通过，`5c69bcf5472c6efb2ac8c9a1e370e5644d67e223` no-ff集成。完整C135剩余帧写入/批量/rename职责与性能、真实Hybrid/native仍未验收；OCR/AX元素写入已由052局部交付。

- [050 C140帧媒体定位局部](./050-integration-2026-11-27.md)：8方法原文迁入私有 `db/frame_media.rs`，搜索/计数与OCR/AX payload三方法仍在原处。before/after同名12项exact通过，`fa5799a3a6fe8bc90fcc9db076f6645ccbc7eb18` no-ff集成；保留读池和每入口空snapshot/cloud规则，完整C140及真实数据库/Hybrid/native仍未验收。

- [049 C134帧搜索局部](./049-integration-2026-11-27.md)：`db/keyword_search.rs` 已以 T002 机械迁移，before/after 同组 13 项 exact 通过并由 `364ba6db5b2d4d60bf6006287cab08645429720c` no-ff 集成；仅覆盖帧搜索局部，元素查询、Hybrid/storage、真实数据库与 C134 整候选保持未运行。

### 初始化时点：研究基线到e720

当时执行`git diff --name-status -M c8f42f664c8faf112195da96a0ffc2f297475315 e7203685b6f933116be7a5f9f825b653c775f163`，退出0；七条修改路径为`pi.rs`、`external_memory_sync.rs`、`docs/features/README.md`、`docs/features/agent.md`、027的acceptance/tasks、036的acceptance。240候选当时仅前两项blob漂移，其余238相同。此为历史初始化事实，不是当前Master-2只有七路径变化。Pi BYOK与S09恢复必须保留；040/041/044后续产品漂移分别以切片与integration字段追溯，不用旧blob覆盖。

## Task 提交与恢复

- **C00：建立总控账**——一次性从固定 039 inventory/selection 提取 240 项并核对当前 Git tree；不重扫仓库、不修改历史。以本地 `docs(refactor): 初始化240项职责重构总队列` 提交为证；提交 SHA 从 Git log 查取，避免在自身提交内伪造自身 SHA。
- 040 及后续切片：`specify → 必要 clarify → plan → tasks → analyze → implement → 实际 acceptance`。每完成一个 Task 立即单独 commit；任务状态、验收和相关文档同批提交，不能攒批。
- 每次验收记录完整代码基线、被测提交/工作区 diff、精确命令、退出状态、实际结果、fixture、限制；passed/failed/blocked/not-run 严格区分。
- 结构评审检查：旧 interface 是否增负担、删除 module 后复杂度是否回流 callers、修改知识是否更局部、错误/清理/预算是否原样保存，不以净行数判定。

### 下一步（压缩后直接从这里恢复）

1. 039研究、040、041、042已在`Master-2@09be497d2`本地集成；首批实际检查见集成记录。不push/install/delete worktree。继续未来UI变化时重跑042工具；不要把合并当用户App已更新。
2. 045/046、047、048、049、050、051、052、053、054、055、056、057、071、073、075产品局部均已本地no-ff集成，见活动表；不重建已完成规格、不重复迁移。C123已reviewed+keep并核对22项窄测。2026-11-27 已吸收 handoff 分支的43份分批复核与95个候选登记（`cd0e0d50f`），pending降到108、reviewed升到132；这批是复核时点快照，不改变任何候选顶层实施/验收/集成状态。继续按当前queue调查108个pending候选；C115仅HTTP局部、C134仅帧搜索局部、C140仅8个帧媒体定位方法局部、C135已交付时间线读侧与OCR/AX元素写入两个局部、剩余帧写入/批量/rename已复核判keep、C145已交付copy/compact局部、C041已交付提及子系统局部、C137已交付转录段/live 桥局部、C136已交付删除/保留组局部、C174已交付预览/缩略图/媒体簇局部，完整候选仍未关闭。C071已交付控制边界局部，C191已交付watchdog局部，C073已交付自动连接局部，完整候选仍未关闭。已无登记的 planned slice；下一片继续调查 108 个 pending 候选，或按新证据登记切片；不再为C041/C135/C136/C137/C145找新切法，也不照抄peer计划。C119/C122已reviewed，但局部passed不代替候选整体验收；真实行为线索另片承接，不夹带修复。历史[HANDOFF](HANDOFF.md)按其日期/SHA理解，不能用旧的“047未实施”覆盖现在事实。
3. R01已reviewed+keep，保留运行/恢复深owner；[证据](./evidence/r01-pipes-review.md)说明纯规则seam和未执行项。C125详情见活动表与043 acceptance，保留T002原生验收blocked；不把writer结构移动说成slice passed。2026-11-26只读复核默认及官方4226端口均仍`Base directories (none)`（[首次统计/集合](./evidence/sccache-readonly-2026-11-26.log)、[显式官方端口](./evidence/sccache-official-port-2026-11-26.log)）。saved集合缺两个新增worktree是wrapper未来需处理的配置漂移，不等于cache健康已恢复；本轮未触发原生重试、daemon启停或配置改写，043仍blocked。
4. 每个新切片从当时最新本地Master-2独立worktree开始；逐Task立即本地提交；总控状态单独提交，在授权内通过有界验收后本地no-ff集成。
5. 四项DB与补齐证据后的R17/C094仍是reviewed+keep、acceptance not-run；不要把静态结构结论当功能passed。

遗漏与剩余风险：240项中实际108 pending/0 investigating/132 reviewed；105 undecided/117 keep/18 refactor。reviewed 大幅上升来自 2026-11-26 的分批静态复核，其中多数只有源码/caller/测试阅读证据，没有对应产品切片；keep 增多同理由静态结构判断，不是运行验收。C135剩余14个方法的 keep 同样只是静态结构判断（无共享 helper、写入知识在 `write_queue.rs`），未运行任何 Cargo/测试，不能当候选 passed。candidate维度4项通过且已集成（R15/R16/C210/C214），不是4个生产重构切片——C210/C214共用044；其余236项未标整候选集成，keep不代表运行验收。C122已reviewed+refactor，047配置owner已实施、局部验收并集成，66项只属窄合成，不提升candidate acceptance，整候选仍not-run/not-integrated。045与046均局部passed并集成，C119完整调查另有57项窄测；046前后同组80/80不新增candidate级passed，候选整体仍not-run。048的31项前后回归只验收C115 HTTP局部，049的13项只验收C134帧搜索局部，050的12项只验收C140帧媒体定位局部，051的18项只验收C135时间线读侧局部，052的16项只验收C135 OCR/AX元素写入局部，053的11项只验收C145 copy/compact局部，054的80项只验收C041提及子系统局部，055的160项只验收C137转录段/live 桥局部，056的47项只验收C136删除/保留组局部，071的19项（11+8）只验收C071控制边界局部，073的14项（9+5）只验收C073 AI工具自动连接局部；其余职责与顶层状态不关闭。051的timeline挂钟性能与memory/RSS压力测试、052的第五项on_screen查询去重、053明确not-run的`storage_compaction_api`（唯一测试带`#[ignore]`）与`retention_lean_test`（走VACUUM）、054的i18n:prepare与重导出打包/启动开销、055的engine/audio「宿主构建+沙箱执行」两段式与编译时间/RSS、056的engine两组「宿主构建+沙箱执行」两段式、071的真实控制端口/HTTP与Windows-only测试未运行、073的skills store/registry与真实agent配置写入未运行、057的27项只验收C191 watchdog策略局部且engine组同为两段式、baseline既有红`credential_readers_resolve_the_existing_os_vault_key`未修与编译时间/RSS、真实Hybrid/用户库、App/native、多平台与完整录制/隐私/权限均not-run。新增保留旧公共面的unused-import warning如实记录，未做warning-free验收；050/051/052另有既有block依赖future-incompat警告。043必需native仍blocked；042 editor工具未接CI。产品合并不等于在主checkout重跑Cargo或安装；039整轮仍未完成。
