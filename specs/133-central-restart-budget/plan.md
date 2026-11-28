# Implementation Plan: 中央音频 handler 重启预算归位

**Branch**: `feature/refactor-c098-device-monitor-review` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)
**Input**: `specs/133-central-restart-budget/spec.md`
**代码基线**: `17476b82f8fe1c5732af0a37e42c5a1e13bf4764`；产品零差异。setup-plan 回显的 BRANCH 是规格标识，不是实际 Git 分支。

## Summary

四处中央 handler 重启记账与轮首恢复归入 `device_monitor/central_restart_budget.rs` 私有 Module，替换测试专用 RestartCooldown。调用点日志、await、模型待办和本轮重启标志留原处，不统一其他恢复策略。

## Technical Context

- **模块**：只改 device_monitor.rs，新增其私有子 Module；audio_manager/mod.rs、manager 和 caller 不动。
- **依赖**：现有 Rust/std 时间与 Vec，无新依赖；stable rustc 1.98.0。audio lib 仍需编译 cpal/Sonora/Whisper/ORT，纯策略测试不等于无原生编译。
- **Interface**：CentralRestartBudget 只对父可见，new/is_exhausted/len/recover_if_expired(now)/record_restart(now)。记录方法返回本次记录数是否达到阈值，耗尽位 sticky，仅轮首恢复能清除；二者不可混同。
- **数据与部署**：每个 monitor task 一份内存状态，无数据、设置、公开路径或部署变化。
- **验证**：133独立 Python3 -I runner；Cargo离线构建audio lib，精确名单执行同步合成测试，不启动AudioManager/设备/App/模型。
- **资源**：保留Vec/retain、原有时钟取值点，不加I/O、定时器或重启，不虚构性能数字。

## Constitution Check

规划前及设计后核对均无豁免：范围限C098局部；顾问不是授权；公开面、采集/存储/单writer/隐私不变；隔离与缓存不可用即blocked；逐Task提交，不提升完整候选状态。

## Project Structure

### Documentation (this feature)

spec/plan/research/data-model/quickstart/tasks/acceptance、requirements清单、scripts/checks.py和evidence。纯内部切片，不新增外部合同或contracts空壳。

### Source Code (repository root)

| 路径 | 操作 | 影响 |
|---|---|---|
| crates/screenpipe-audio/src/audio_manager/device_monitor.rs | 修改 | 私有接线、五处策略替换；移除测试替身与四项旧测试 |
| crates/screenpipe-audio/src/audio_manager/device_monitor/central_restart_budget.rs | 新建 | 真实生产策略、四项映射测试及边界/对照测试 |

## Implementation & Dependencies

T001先完成环境预检、冻结基线/保护集合、原44项测试、计划与任务分析，立即commit。T002在其后集中策略、移除替身，保留40项未变测试，四项逻辑映射到真实预算测试；新增时间边界与独立基线对照测试。测试名映射及实际数量冻结于manifest，不能谎称before/after同名同集。四处副作用与重启执行仍在父。T002实际验收后立即独立commit，再单独登记局部与no-ff集成。

## Migration & Recovery

无数据迁移。产品写入前核对基线；只改许可字节。失败停止，保留日志和现场，不覆盖冻结证据，不reset/amend，不清缓存、不回退宿主执行。后续用正常提交回退产品，不触用户数据。

## Validation Plan

详见quickstart；所有命令由当前worktree执行，证据独占创建不覆盖。相关未提交diff、HEAD、工具版本、profile/env、逐名结果写进日志。真实音频/native/多平台/性能not-run。环境预检失败则T001保持未完成，禁止进入产品修改。
