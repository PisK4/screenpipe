# Tasks: 视觉停摆 watchdog 策略职责归位

**Feature**: `specs/057-vision-watchdog` | **Branch**: `feature/refactor-057-vision-watchdog`
**Input**: [spec.md](spec.md), [plan.md](plan.md)

**Goal**: 按 FR-001 至 FR-011 把停摆阈值/判定与 23 项 watchdog 测试原文归位到私有 `vision_manager/watchdog.rs`，不改公开 `start/stop_monitor_watcher`、循环、DRM/日程/权限/布局或重试节奏。

## Phase 1: US1 合同与冻结

- [X] T001 [US1] 创建 `specs/057-vision-watchdog/scripts/checks.py`：以唯一 marker（生产块 A 起点 `// ── Silent-wedge watchdog (#3939)`、A 终点 `    PRODUCTION_VISION_WATCHDOG\n}\n`、B 起点 `/// Pure decision: is vision capture in the restartable "still-attempting" wedge?\n`、B 终点 `vision_capture_silent` 的 `    )\n}\n`、C 起点 `/// Seconds since the last recorded user input`、C 终点 `restart_cooldown_elapsed` 的 `        .unwrap_or(true)\n}\n`、测试块 D 起点 `    fn healthy_recent_write_is_not_wedged(`、D 终点 `accelerated_profile_preserves_stall_shape_ordering` 收尾、`mod monitor_watcher;`）与按位置切片实现可逆还原，生成 monitor_watcher/mod 完整目标与 `watchdog.rs` 完整目标；固定全部 `crates/screenpipe-engine` 已跟踪源码、workspace manifest/build.rs/根 Cargo.lock/.cargo/toolchain 以及 049–056 材料，固定 27 项精确名单（23 项 `lib_moved` 保存 before/after 双全名，4 项 `parent` 同名）。engine lib 组宿主离线 `--no-run` 构建后在 Seatbelt 内逐项执行，日志标注构建与执行边界。先 self-check 与禁网 preflight，成功后一次 freeze 及正式 before/audit。T001 不得改三个产品路径或 caller。记录真实命令/状态/hash/限制到 `specs/057-vision-watchdog/acceptance.md`，只在全部通过后勾本 Task 并立即独立本地 commit（FR-001..011、SC-001..004）。
- [X] T002 [US1] 只按冻结 manifest 的完整 expected 目标写 `crates/screenpipe-engine/src/vision_manager/monitor_watcher.rs`、`crates/screenpipe-engine/src/vision_manager/mod.rs` 与新 `crates/screenpipe-engine/src/vision_manager/watchdog.rs`：三段 watchdog 策略原文与 23 项测试归位，mod 只加一行私有声明；不格式化、不新增抽象、不扩大 `pub` 面（仅六符号与 `DetectedVisionStall` 字段的 `pub(super)`）。以同一 runner 执行 verify、同名 27 项 after、before/after 审计，并运行 `cargo check -p screenpipe-engine`；固定文件/旧证据不变。记录 T001 真实 SHA 及本 Task 实际运行与未验边界到 `specs/057-vision-watchdog/acceptance.md`，核 spec/plan/tasks 一致。全部成功后勾本 Task 并立即独立本地 commit；失败则保留日志和未完成标记，不靠更改冻结物通过（FR-001..011、SC-001..004）。

## Dependencies

T001 → T002（串行）。无 setup 空 Task。

## Implementation Strategy

先冻结原实现的 27 项合同并提交；再一次机械迁移并复跑同组 27 项。局部通过不关闭 C191、`monitor_watcher.rs` 完整候选或 039。
