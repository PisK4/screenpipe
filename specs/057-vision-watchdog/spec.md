# Feature Specification: 视觉停摆 watchdog 策略职责归位

**Feature Branch**: `feature/refactor-057-vision-watchdog`
**Created**: 2026-11-27
**Status**: Specified
**Input**: 承接039全仓职责重构，把`crates/screenpipe-engine/src/vision_manager/monitor_watcher.rs`中与 DRM/日程/锁屏/权限/拓扑/布局/退避 I/O 编排零交叉的 clock-free 停摆策略集中到私有`vision_manager/watchdog.rs`；保持阈值、判定语义、日志字段、事件名、重试节奏与公开 `start/stop_monitor_watcher` 不变。

## Baseline & Scope

- **代码基线**：`084a5dc758422d2408174a302193562673b14fc2`（056 登记合入后的最新本地 Master-2），从当时最新本地 Master-2 创建独立 worktree；开始时 clean。主 checkout 其他会话的 `docs/features/*` WIP 不在本片。
- **所属阶段**：本地全开放版的行为保持结构重构，不增加采集或外发能力。
- **覆盖模块**：`crates/screenpipe-engine/src/vision_manager/monitor_watcher.rs` 的三段原文——
  - 第 25–161 行（137 行 / 7652 字节）：`Silent-wedge watchdog` 段注释、`WEDGE_*`/`SILENT_*` 阈值常量、`ATTENDED_INPUT_FRESH_SECS`、`VisionWatchdogConfig`、`PRODUCTION_VISION_WATCHDOG`、`vision_watchdog_config()`；
  - 第 170–235 行（66 行 / 2390 字节）：`#[cfg(test)]` 包装 `vision_capture_wedged`/`vision_capture_silent` 与 `vision_capture_wedged_with`；
  - 第 237–412 行（176 行 / 5959 字节）：`secs_since_last_user_input`、`silent_stale_window`、`vision_capture_silent_with`、`VisionStallKind`、`DetectedVisionStall`、`classify_vision_stall`、`first_monitor_stall`、`watchdog_capture_expected`、`restart_cooldown_elapsed`；
  - 第 1344–1757 行（414 行 / 14593 字节）：23 项只测停摆策略的同步测试（`healthy_recent_write_is_not_wedged` 至 `accelerated_profile_preserves_stall_shape_ordering`）。

  目标为新的私有 `vision_manager/watchdog.rs`；`vision_manager/mod.rs` 只增加一行私有 `mod watchdog;`，公开 re-export 不变。
- **来源与前序规格**：039 研究 `14b02b63481333ee5e86ba80f3468052b4eec810`；C191 调查证据 `docs/refactoring/evidence/g05-vision-manager-watcher-batch-review.md`；049–056 已各自产品集成并登记，本片不重跑它们的证据。
- **已确认决定**：停摆策略与 I/O 编排零交叉；父文件 remaining code 只通过 `vision_watchdog_config`/`first_monitor_stall`/`restart_cooldown_elapsed`/`secs_since_last_user_input`/`watchdog_capture_expected`/`VisionStallKind` 六个符号消费它，迁移需把这些符号及 `DetectedVisionStall` 的读取字段标为 `pub(super)`（crate 内可见，不是公开 `pub`）。`MonitorLivenessSnapshot` 已是 `pub(crate)`，无需放宽。
- **待定事项**：无影响范围或安全策略的关键歧义；如果原文归位不能编译或冻结前发现合同与现实现不一致，先报告并修订未冻结计划，不静默改产品行为。
- **非目标**：不改阈值/判定语义/日志字段/事件名/重试节奏/DRM/日程/权限/布局逻辑；不改 `VisionManager` 或 `vision_manager/mod.rs` 公开导出；不改 watcher 单例与 `start/stop_monitor_watcher` 行为；不新增 trait、抽象、配置或依赖；不移动 `now_epoch_secs`、`wait_for_monitor_retry`、权限分类、布局与循环主体。不关闭 C191、`monitor_watcher.rs` 所属候选或 039；不改 049–056 旧材料。不运行真实录制、真实用户库、真实服务、凭据、OS 授权或 App/native；不下载、分派、push、开 PR、安装、发布或删除 worktree。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 停摆自动恢复的判定不变，维护者能在一个文件里调阈值 (Priority: P1)

录制过程中如果采集循环进入“仍在尝试但长时间没有落盘”或“循环心跳停止”的停摆，应用仍会在与重构前相同的时机重启 VisionManager；用户在场时的恢复仍早于桌面 150 秒告警，空闲时仍保持保守窗口，单显示器健康不会掩盖同组沉默的显示器。维护者要调整阈值或判定时，只需读 `vision_manager/watchdog.rs`，不必在 DRM/日程/拓扑编排里翻找。

**Why this priority**: 停摆恢复直接决定用户是否会丢失整段屏幕历史；阈值与分类必须逐字保持。

**Independent Test**: 对同组 27 项精确引擎 lib 测试（23 项被移 watchdog 测试 + 4 项留在 `monitor_watcher` 的 retry/空枚举/布局测试）在迁移前后各运行一次，并比对完整文本与固定文件。

**Acceptance Scenarios**:

1. **Given** capture 尝试仍在刷新但 `last_db_write_ts` 超过 120 秒未推进，**When** 上层检查停摆，**Then** 仍归类为 `StillAttempting`，且 uptime 未过 120 秒时不触发。
2. **Given** loop heartbeat 已停止超过 60 秒且 db 写超过窗口，**When** 用户最近 120 秒内有输入，**Then** gone-silent 用 65 秒 attended 窗口；否则用 240 秒 idle 窗口；never-produced 始终保留 240 秒预热窗。
3. **Given** 一个显示器健康、另一个显示器的 capture loop 沉默，**When** 逐显示器检查 liveness 快照，**Then** 仍能报出沉默的那个，不被聚合时钟掩盖。
4. **Given** debug 构建且 E2E silent-fault 已 arm，**When** 读取配置，**Then** 仍返回加速档，且检测到停摆时仍推进 `e2e_complete_capture_loop_silent_fault()`。

### Edge Cases

- `secs_since_last_user_input` 无事件时钟时按 idle 处理，不缩短重启窗口。
- `restart_cooldown_elapsed(None)` 视为已过冷却；有值时严格按 `>= restart_cooldown`。
- `watchdog_capture_expected(false, 0)` 为 false；系统暂停时恒为 false。
- 被移测试模块路径由 `vision_manager::monitor_watcher::tests::` 变为 `vision_manager::watchdog::tests::`，这是本片批准的测试归位；公开路径不变。
- 合成时间戳只证明决策逻辑，不外推真实 SCK/CG、真实录制或性能。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 迁移后 `start_monitor_watcher`/`stop_monitor_watcher` 的名称、签名、行为与 `vision_manager/mod.rs` 公开 re-export 逐字不变；`MONITOR_WATCHER` 单例与 start 静默 abort 旧任务的合同不变。
- **FR-002**: `WEDGE_*`/`SILENT_*` 阈值与 `ATTENDED_INPUT_FRESH_SECS` 的数值逐字不变：attempt fresh 60s、db stale 120s、min uptime 120s、restart cooldown 300s、silent idle 240s、attended 65s、input fresh 120s、never-produced uptime 240s。
- **FR-003**: `vision_capture_wedged_with`、`vision_capture_silent_with`、`silent_stale_window` 的判定顺序与语义不变：attended < idle；never-produced 不因在场而缩短；heartbeat==0、attempt==0、uptime 未过预热均不触发。
- **FR-004**: `VisionStallKind`/`DetectedVisionStall`/`classify_vision_stall`/`first_monitor_stall` 逐显示器检查不变，一个健康显示器不能掩盖沉默兄弟；`watchdog_capture_expected` 与 `restart_cooldown_elapsed` 语义不变。
- **FR-005**: `vision_watchdog_config()` 保留 `#[cfg(debug_assertions)]` 下的 E2E silent-fault 加速档；`secs_since_last_user_input` 仍读 `crate::ui_recorder::ui_recorder_status_snapshot()`；调用方仍推进 `e2e_complete_capture_loop_silent_fault()`。
- **FR-006**: 迁移只允许新增 `pub(super)` 于被父文件消费的符号（`VisionWatchdogConfig`、其 `monitor_backstop` 字段、`vision_watchdog_config`、`VisionStallKind`、`DetectedVisionStall` 及其字段、`first_monitor_stall`、`watchdog_capture_expected`、`restart_cooldown_elapsed`、`secs_since_last_user_input`）；零新增 `pub`，零公开接口变化。
- **FR-007**: `monitor_watcher.rs` 保留循环主体、`now_epoch_secs`、`wait_for_monitor_retry`、`classify_empty_enumeration`/`next_anomalous_empty_count`/`NO_MONITORS_PERMISSION_THRESHOLD`、`canonical_display_layout_json`/`persist_display_layout`、`start/stop_monitor_watcher` 与 4 项留在父文件的测试；父文件剩余代码不定义被移项。
- **FR-008**: `vision_manager/mod.rs` 只增加一行私有 `mod watchdog;`，不改既有 `mod manager;`/`mod monitor_watcher;` 与任何 `pub use`。
- **FR-009**: 本片只改三个产品路径（`monitor_watcher.rs`、新增 `watchdog.rs`、`mod.rs`）；测试文件、迁移、caller、依赖与 049–056 材料保持原字节。
- **FR-010**: 已授权录制、单 writer、用户暂停/过滤、PII 释放、OS 授权与磁盘完整性保护全部保留；不新增后台工作或资源生命周期。
- **FR-011**: 以一次冻结的同组 27 项迁移前后验收、全文与固定文件核验交付；所有失败、blocked 及 not-run 保留，不由局部成功提高完整候选状态。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 停摆阈值 | 常量与 `VisionWatchdogConfig` 定义在 `monitor_watcher.rs` | 原文迁入私有 `watchdog.rs` | 数值与字段不变 |
| still-attempting | attempt 新鲜、db stale、uptime 过预热才成立 | 原文迁移 | 判定顺序与边界不变 |
| gone-silent | heartbeat 停止 + idle/attended 窗口；never-produced 全预热 | 原文迁移 | attended<idle、早于 150s 告警 |
| 逐显示器检查 | `first_monitor_stall` 按 liveness 快照找第一个停摆 | 原文迁移 | 不掩盖沉默兄弟 |
| 配置加速档 | debug E2E 已 arm 时返回加速档 | 原文迁移 | cfg 与 E2E 耦合保留 |
| I/O 编排 | 循环、DRM/日程/锁屏/权限/拓扑/布局/退避 | 留在 `monitor_watcher.rs` | 日志/事件/节奏不变 |
| 公开面 | 仅 `start/stop_monitor_watcher` 经 `mod.rs` 导出 | 不变 | 零新增 `pub` |
| 测试归属 | 27 项在 `monitor_watcher::tests` | 23 项迁入 `watchdog::tests`，4 项留父文件 | 测试体字节不变 |

### Migration & Recovery Boundaries

- **保留与迁移**：只移动源代码，不迁移用户数据、配置或历史记录；无数据格式升级或回退。
- **恢复要求**：停摆判定为 clock-free 纯函数，不需要真实采集即可验收；真实 SCK/CG 恢复、断电与完整崩溃恢复不由这些测试证明。
- **数据保护**：不移动、清空或覆盖用户数据；SQLite 单 writer 与既有录制授权不变。
- **安全边界**：不读取真实用户数据库或 Keychains；测试只使用手工时间戳与内存快照。

### Key Entities

- **VisionWatchdogConfig**：注入的阈值配置，含 `monitor_backstop` 的 `cfg_attr(not(macos), allow(dead_code))`。
- **MonitorLivenessSnapshot**：每显示器 uptime/attempt/heartbeat/db 写入/loop stage 快照。
- **DetectedVisionStall**：`monitor_id`、`VisionStallKind`、各时钟值与 loop stage。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md`；冻结 manifest 与独占原始日志在 `evidence/`。
- **对应关系**：FR-002..005 由 23 项被移 watchdog 测试与 4 项父文件测试承接；FR-001/006/007/008 由全文核验与 `cargo check` 承接；FR-009 由固定文件 hash 承接；FR-011 由精确日志、逐 Task 提交与 audit 承接。
- **环境要求**：stable Rust/Cargo 1.98、offline/locked、既有 target/cache、临时 HOME/TMPDIR/data、显式 env 白名单；复用已核 SHA 的 050 Seatbelt 生成器，禁止全部网络及真实 HOME/Keychains 读取。仅手工时间戳与内存快照。
- **构建与执行边界**：`screenpipe-engine` lib 测试二进制依赖 whisper.cpp 的 C++ build script，该脚本在禁网沙箱内会被判脏并尝试调用宿主 `cmake`/`sccache`，因此先在**沙箱外**用同一白名单 env 与 `CARGO_NET_OFFLINE=true` 离线构建（`--no-run`），再在 Seatbelt 内**直接执行**已构建的测试二进制。构建与执行在日志中分别标注。
- **完成条件**：适用检查真实运行并记录版本、命令、退出码和范围；冻结后不改 runner/manifest/固定文件。T001 before 成功立即独立 commit，T002 after 成功立即独立 commit；集成与总账另核，不 push 或安装。

## Assumptions

- 全仓 `git grep` 确认被移符号只在 `monitor_watcher.rs` 定义；父文件剩余代码只在 998–1031 与 1255–1259 行消费六个符号与 `monitor_backstop` 字段。
- `pub(super)` 在 `vision_manager::watchdog` 中对 `vision_manager::monitor_watcher` 可见；实际编译由 after 证据确认，不以假设代替运行。
- 本片不改变用户可见行为，所以不改功能说明和索引；只更新 SDD 与独立重构总账。性能、实机、真实录制恢复与完整隐私/权限链保持 not-run，043 的 native blocked 不由此解除。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 同组 27 项精确检查在归位前后各全部通过，零失败、零忽略、零空跑；preflight、before、after 各为独立单轮，不相加（FR-001 至 FR-011）。
- **SC-002**: still-attempting、gone-silent、never-produced、attended 窗口与逐显示器判定结果与基线一致（FR-002 至 FR-005）。
- **SC-003**: `cargo check -p screenpipe-engine` 在 before 与 after 各成功一次；生产差异只在三个产品路径，`mod.rs` 零新增 `pub`，所有固定材料字节不变（FR-006 至 FR-009）。
- **SC-004**: 证据逐项区分运行通过、未运行与阻塞；只登记局部实施/验收/集成，不把完整候选或 039 写成已完成（FR-011）。
