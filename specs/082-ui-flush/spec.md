# Feature Specification: UI 事件批量写入职责归位

**Feature Branch**: `feature/refactor-082-ui-flush`
**Baseline**: `8b3156a5d098367d897e9fa8bceb6a5e24437694`（本地 `Master-2`）
**Candidate**: C187 `crates/screenpipe-engine/src/ui_recorder.rs`（局部切片）

## 背景

录制热循环把成功/失败重试策略、失败计数、frame linker 通知与日志降噪都集中在 `flush_batch`。它当前与热循环、状态/tree walker 共处一个 2201 行文件，维护者难以单独判断“失败为何保留批”“何时通知 linker”“哪些写入停摆只降级为 warn”。

## 用户场景

维护者排查“DB 停摆时批是否被丢弃”“frame_id 为空是否因为 linker 通道满”“VACUUM 是否被误报为故障”时，可以在私有 `ui_recorder/flush.rs` 找到唯一的成功清批/失败保留与日志分类；`ui_recorder.rs` 保留热循环、状态/worker、tree walker、触发判定、滚动 burst 与全部测试。

## 功能需求

- **FR-001**：把 `ui_recorder.rs` 中 `flush_batch`（1016-1103 行，含函数体与内部注释）原文迁入新建私有 `ui_recorder/flush.rs`；父文件删除该段，新增 `mod flush;` 与一条私有 `use`，并收缩两条迁移后不再使用的 import（`EventPersisted` 整行、`LinkerMessage` 从组合 import 移除）。
- **FR-002**：`flush_batch` 提升为 `pub(super)`；父 `record_ui_event_flush` 提升为 `pub(super)` 供子模块调用。其余函数、字段与测试可见性不变；子模块无新增 `pub`/`pub(crate)` 名。
- **FR-003**：`ui_recorder::` 过滤集合 65 项（父 52：`event_batch_tests` 15、`capture_trigger_kind_tests` 20、`tests` 17；`scroll_burst_tests` 13）全部留在原位；不迁移、不改写、不新增/删除测试，名单与 ignored 数（0）前后相同。
- **FR-004**：不改变 DB 批量插入、成功清批与失败保留、失败计数、retryable stall 分类、每日志级别阈值（前 3 次）、linker `try_send` 与丢弃语义、热循环调用顺序；不新增依赖、feature、caller 或 TS 绑定。
- **FR-005**：用可复算 runner 冻结完整父/子正文、65 项全名与固定文件哈希；正式 before/after 均在同一隔离环境执行同一测试命令并审计日志。
- **FR-006**：不启动 App/engine、不产生真实 UI 事件/数据库写入；不下载、不分派、不 push。

## 成功标准

- **SC-001**：迁移前后 `cargo test --offline --locked -p screenpipe-engine --lib ui_recorder:: -- --test-threads=1` 均为 65 项声明、65 passed、0 ignored、0 failed，全名完全一致。
- **SC-002**：冻结的父/子目标与写出结果逐字节相等；撤销迁移可逐字节回到基线；产品路径 diff 仅两文件，固定文件无漂移。
- **SC-003**：父文件由 2201 行降到 2115 行，子模块只含迁移原文与必要 import；零新增公共 API。
- **SC-004**：两个 Task 各自独立 commit；集成走 `--no-ff`，移除 worktree、保留分支；C187 顶层状态不提升，039 不关闭。

## 边界

- 不迁移热循环、`record_ui_event_flush` 本体、状态/worker、tree walker、触发判定、滚动 burst 或任何测试模块。
- 不覆盖真实 DB 停摆/重试、真实 frame linker 通道、真实 UI 事件/截图、权限/显示/睡眠、Windows/Linux、App/native、性能/RSS。