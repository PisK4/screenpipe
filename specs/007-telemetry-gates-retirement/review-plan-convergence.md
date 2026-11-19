# 规划收敛记录（007）

**日期**: 2026-11-19
**性质**: `speckit-analyze` 口径的跨产物一致性与编译闭环审查，**不是** `acceptance.md`，不含任何实现通过结论。
**基线**: `ae90fc63d19ea45a1c247cd04be1079a7f78d400`（`Master-2`）；报告事实固定于 `14ea890dc43d45e0c4fb915ac1de60944f239783`。
**结论**: 两轮外部评审与本地审查发现的问题已全部收口；任务共 65 项（T001–T065），全部未执行、未勾选。

## 检查方法

- 逐条比对 `spec.md` 的 FR/SC、`plan.md` 的 U0–U10、`data-model.md`、`contracts/` 与 `tasks.md` 的映射和依赖。
- 用 `rg` 在 `ae90fc63d` 源码上核实关键调用面：`AnalyticsManager`、`telemetry_disabled_by_env()`、`ResourceTelemetryReporter`、`RESOURCE_DIAGNOSTIC_REPORT_INTERVAL`、`enterprise_policy`、`app_mode`、`startup_auth`、MCP 工具注册名。
- 核对任务编号连续性与 `[P]`/`[USx]` 标签；确认无预填通过结果、无 `acceptance.md`。

## 发现与处置

| ID | 类别 | 位置 | 问题 | 处置 |
|---|---|---|---|---|
| F1 | 编译闭环 | plan U2 / T017–T020 | `RESOURCE_DIAGNOSTIC_REPORT_INTERVAL` 仍被 `bin/screenpipe-engine.rs:1072` 与 `server_core.rs:654/672` 使用，T017 不能先删模块声明 | T017 明确保留模块与常量，接线清理与声明删除归 T019；U2 退出条件加 `test:tauri` 桌面编译门 |
| F2 | 编译闭环 | T039 | 删除 `startup_auth.rs` 时 `recording.rs`（12 处 `AuthenticationStatus`）与 `config.rs`（`DeferredAccountStart`）仍引用 | T039 同变更清除两文件引用 |
| F3 | 编译闭环 | plan U8 / T047–T048 | 企业面不止 `enterprise/` + 3 个文件：`enterprise_policy` 散布于约 24 个保留文件，另有 6 个 `enterprise_*.rs` 与 `windows_enterprise_takeover.rs`；原顺序先删模块会断编译 | 重排 U8：T047 全量引用清扫（模块本体仍在，可编译）→ T048 删除本体 → T049 残留收尾 → T050 Cargo 清理；T004/FR-014/plan 文件表同步补齐清单 |
| F4 | 任务归属 | T029 / T045 | `components/settings/usage-section.tsx` 在 T029 整删，T045 又列为调用点 | T045 标注该文件已由 T029 删除，只做残留确认 |
| F5 | 越界声明 | T031 / T046 / 覆盖表 | U4/U7 阶段就引用 SC-002 "无登录/同步/企业入口"的完整结论 | T031 去掉 SC-002；T046 只认领"本地可用"部分；完整 SC-002 由 T063 验收 |
| F6 | 术语漂移 | spec / contract / plan / tasks / quickstart | MCP 同步工具写成 `search_synced_content`、`synced_devices`，实际注册名为 `search-synced-content`、`synced-devices`；`rg` 清单也因此会漏检 | 统一为实际注册名，`rg` 模式同步更新 |
| F7 | 事实错误 | `data-model.md` | `activitiesQuotaPause` 实为 `SettingsStore.extra` 键，`device_id` 实为顶层字段，均非 `user` 子字段 | 拆为独立行并按实际存储位置表述；合同同步 |
| F8 | 计划矛盾 | plan U4 | 计划写删除 `use-usage-status`，任务把它归 U7（T045） | plan U4 改为引用 U7 归属 |

## 两轮外部评审的采纳

- 第一轮 C1/I1/I3/G1/I4/I2/I5 全部采纳并已落入 spec/plan/data-model/contracts/tasks。
- 第二轮 I1（桌面 `server_core.rs:919` 的 `pipe_scheduled_run` 与 reporter 接线）、I2（旧键不会在保存时消失）、I3（U4 验收越界）、I4（001/006 两层边界）、I6（商业状态逐字段）全部采纳。
- 宪章 III 由"有意偏离"改为具体过渡与恢复方案（T001 登记）。

## 未执行与限制

- 未运行任何实现、构建或测试；本记录不构成 `acceptance.md`，也不证明产品行为。
- 原生队列可用性、Windows/Linux 环境、网络捕获权限均在实施时核对，不可用记 blocked。
- 源码行号基于 `ae90fc63d`，实施时由 T002 按当时 `HEAD` 重新定位。