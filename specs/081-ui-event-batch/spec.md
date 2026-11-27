# Feature Specification: UI 事件批容器职责归位

**Feature Branch**: `feature/refactor-081-ui-event-batch`
**Baseline**: `33e944e08cb1c9c7ae0d53403736501d6a3e69a0`（本地 `Master-2`）
**Candidate**: C187 `crates/screenpipe-engine/src/ui_recorder.rs`（局部切片）

## 背景

录制热循环把 UI 事件与可选 correlation id 放在两个并行 `Vec` 中，并由 `EventBatch` 维护两列同步、点击补充事件的合并、按容量丢弃最旧项与失败重试期间的保留上限。这组批容器语义当前与热循环、flush、滚动 burst、tree walker 共处一个 2337 行文件，维护者难以单独验证两列不漂移与点击合并规则。

## 用户场景

维护者需要判断“点击补充事件为何不新增行”“两列为何必须同步”“DB 阻塞时批如何被截断”时，可以在私有 `ui_recorder/event_batch.rs` 找到容器与全部合并/保留规则；`ui_recorder.rs` 保留热循环、DB flush、滚动 burst、触发判定与全部测试。

## 功能需求

- **FR-001**：把 `ui_recorder.rs` 中 `EventBatch` 文档/struct/impl 与 `merge_optional`、`is_click_context_enrichment`、`click_context_merge_candidate`、`compatible_text_context`、`click_enrichment_follows_candidate`，以及 `cap_retained_batch` 文档与函数原文迁入新建私有 `ui_recorder/event_batch.rs`；父文件新增 `mod event_batch;` 与一条私有 `use`，并把因迁移而不再使用的 `CorrelationId` 从 `frame_linker` import 中移除（同一行唯一的字节改动）。迁移正文逐字节保持，不改写注释、字段、阈值或分支。
- **FR-002**：`EventBatch`、两个字段（`events`、`correlation_ids`）与 7 个方法（`with_capacity`、`push`、`try_merge_click_context`、`len`、`is_empty`、`clear`、`drain_oldest`）提升为 `pub(super)`；`cap_retained_batch` 提升为 `pub(super)`；5 个合并 helper 保持子模块私有。父 `flush_batch` 与热循环直接读写字段的行为不变。
- **FR-003**：`ui_recorder::` 过滤集合 65 项（父 52：`event_batch_tests` 15、`capture_trigger_kind_tests` 20、`tests` 17；`scroll_burst_tests` 13）全部留在原位；不迁移、不改写、不新增/删除测试，名单与 ignored 数（0）前后相同。
- **FR-004**：不改变点击合并字段顺序、100ms 窗口、两列同步、保留上限、热循环/flush 调用顺序、DB 写入或滚动 burst/触发判定语义；不新增顶层 `pub`/`pub(crate)` 名，不改依赖、feature、caller 或 TS 绑定。
- **FR-005**：用可复算 runner 冻结完整父/子正文、65 项全名与固定文件哈希；正式 before/after 均在同一隔离环境执行同一测试命令并审计日志。
- **FR-006**：不启动 App/engine、不产生真实 UI 事件/截图/数据库写入；不下载、不分派、不 push。

## 成功标准

- **SC-001**：迁移前后 `cargo test --offline --locked -p screenpipe-engine --lib ui_recorder:: -- --test-threads=1` 均为 65 项声明、65 passed、0 ignored、0 failed，全名完全一致。
- **SC-002**：冻结的父/子目标与写出结果逐字节相等；撤销迁移可逐字节回到基线；产品路径 diff 仅两文件，固定文件无漂移。
- **SC-003**：父文件由 2337 行降到 2201 行，子模块只含迁移的两段原文与必要 import；零新增公共 API。
- **SC-004**：两个 Task 各自独立 commit；集成走 `--no-ff`，移除 worktree、保留分支；C187 顶层状态不提升，039 不关闭。

## 边界

- 不迁移 `flush_batch`、热循环、`cap_retained_batch` 的调用方、滚动 burst、触发判定、tree walker 或任何测试模块。
- 不覆盖真实 UI 事件/截图/DB 写入、权限/显示/睡眠、Windows/Linux、App/native、性能/RSS。