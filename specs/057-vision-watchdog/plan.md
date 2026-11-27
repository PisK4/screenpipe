# Implementation Plan: 视觉停摆 watchdog 策略职责归位

**Branch**: `feature/refactor-057-vision-watchdog` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)
**Input**: `specs/057-vision-watchdog/spec.md`
**代码基线**: `084a5dc758422d2408174a302193562673b14fc2`；与 spec 相同，尚无产品 diff。

## Summary

把 `crates/screenpipe-engine/src/vision_manager/monitor_watcher.rs` 的三段 watchdog 策略原文——第 25–161 行的段注释与阈值/Config（137 行 / 7652 字节）、第 170–235 行的 `#[cfg(test)]` 包装与 `vision_capture_wedged_with`（66 行 / 2390 字节）、第 237–412 行的 `secs_since_last_user_input` 至 `restart_cooldown_elapsed`（176 行 / 5959 字节）——以及第 1344–1757 行的 23 项同步测试（414 行 / 14593 字节）逐字迁入新的私有 `vision_manager/watchdog.rs`，`vision_manager/mod.rs` 只加一行 `mod watchdog;`。保留全部阈值、判定语义与公开 `start/stop_monitor_watcher`；先冻结 27 项既有精确测试，再机械移动，两个 Task 逐个提交。

## Technical Context

- **模块与路径**：`crates/screenpipe-engine/src/vision_manager/{monitor_watcher,mod}.rs` 与新增 `vision_manager/watchdog.rs`。
- **语言与依赖**：现有 Rust 2021、tokio、serde_json；无新增依赖。稳定 Rust/Cargo 1.98，offline/locked，复用 `.claude/worktrees/feature+atomic-text-writer/target`。
- **Interface**：公开面只有 `vision_manager/mod.rs` 的 `pub use monitor_watcher::{start_monitor_watcher, stop_monitor_watcher};`，本片零改动。父模块消费六个符号与一个字段，迁移后以 `pub(super)` 暴露：`vision_watchdog_config`、`first_monitor_stall`、`restart_cooldown_elapsed`、`secs_since_last_user_input`、`watchdog_capture_expected`、`VisionStallKind`，以及 `VisionWatchdogConfig.monitor_backstop`；`DetectedVisionStall` 及其字段仅供父模块读取，也标 `pub(super)`。零新增 `pub`。
- **调用方**：独立引擎 `screenpipe-engine.rs` 与 App `capture_session.rs` 只调用 `start/stop_monitor_watcher`；本片零改动。
- **数据与部署**：无 schema/migration/部署变化。测试只用手工时间戳与内存 `MonitorLivenessSnapshot`；不读真实用户库。
- **验证工具**：本片独立 Python runner 的纯文本核验与 27 个 exact；不调用旧 runner main，不改 049–056 冻结材料。
- **性能与资源约束**：判定函数保持 clock-free；不新设性能 SLA，墙钟/RSS 仍 not-run。

## Constitution Check

规划前与设计完成后两次自查结论相同，无原则偏离。

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围/基线/授权 | spec 固定 SHA 与三个产品路径；全轮授权只覆盖行为保持、本地 Task 提交与有界 no-ff |
| 复用/兼容/恢复 | 公开面不变；只原文归位，不引入 trait/wrapper/公开导出 |
| 录制/单writer/隐私/资源 | 被移函数只服务停摆判定；循环、单 writer、权限与布局字节固定；合成时间戳合同 |
| 本地eval/平台 | stable 1.98、禁网临时根、现有缓存；engine lib 测试二进制宿主离线构建后沙箱执行，真实平台检查明确 not-run；043 仍 blocked |
| 需求/任务/验收 | T001 冻结 27 项 before；T002 相同 27 项 after；精确日志与全文验证，局部状态不提高完整候选 |

## Project Structure

### Documentation

`specs/057-vision-watchdog/` 仅 spec、plan、tasks、quality checklist、quickstart、acceptance、scripts/checks.py 和 evidence/manifest 与独占日志。没有新数据模型或外部合同，不生成 research/data-model/contracts 空壳；独立源码调查与备选判断直接记在本计划。

### Source Code

| 路径 | 操作 | 责任与影响 |
|---|---|---|
| `crates/screenpipe-engine/src/vision_manager/monitor_watcher.rs` | T002 删三段原块（25–161、170–235、237–412）与测试块（1344–1757） | 停摆策略移出；DRM/日程/锁屏/权限/拓扑/布局/退避循环、`now_epoch_secs`、`wait_for_monitor_retry`、`classify_empty_enumeration`、布局 helper、`start/stop` 与 4 项测试原样 |
| `crates/screenpipe-engine/src/vision_manager/watchdog.rs` | T002 新增 | 原 header、`use std::time::Duration;`、`use super::manager::MonitorLivenessSnapshot;`、三段原块，末尾 `#[cfg(test)] mod tests` 装 23 项测试 |
| `crates/screenpipe-engine/src/vision_manager/mod.rs` | T002 加一行 `mod watchdog;` | 既有 `mod manager;`/`mod monitor_watcher;` 与 `pub use` 零改动 |

## Implementation & Dependencies

### 结构判断与替代

`monitor_watcher.rs` 含两组职责：I/O 编排（DRM/日程暂停、锁屏等待、未 Running 重试、枚举权限分类、热插拔、macOS capture 配置刷新、布局快照、拓扑事件、退避轮询）与 clock-free 停摆策略（注入 config + 手工时间戳、27 项测试中 23 项只测它、历史上反复调参）。只有后者具备零平台依赖边界：它不调用 SCK/CG/DB/事件总线，也不被 I/O 编排内的局部状态直接依赖（父只在 998–1031 与 1255–1259 行消费六个符号）。迁入私有 Module 后，阈值与分类知识集中，Locality 提升；公开面不变，不宣称 Interface 缩小。

拒绝的替代：把权限分类、布局或 `wait_for_monitor_retry` 一起迁出会引入 `permission_monitor`/DB/平台 I/O 依赖，制造新的跨 job Module；把 watch 循环拆成多个文件需要给大量局部状态加访问器，增加浅接口；新增 trait 或配置层是纯增接口。

### T001：同一组 27 项合同与冻结 before

**engine lib（27 项，`-p screenpipe-engine --lib`）**

| 归属 | 数量 | 覆盖 |
|---|---|---|
| `monitor_watcher::tests`（迁移前） | 23 | still-attempting / gone-silent / never-produced / attended / 逐显示器 / 冷却 / 加速档 |
| `monitor_watcher::tests`（留在父文件） | 4 | `locked_monitor_retry_waits_for_the_unlock_event`（macOS）、空枚举计数、布局 canonical/重排 |

迁移后 23 项全名为 `vision_manager::watchdog::tests::<name>`，4 项父文件测试保持 `vision_manager::monitor_watcher::tests::<name>`；runner 按 `names.json` 的 `before`/`after` 字段分别执行并核对，同名后缀不变（`lib_moved` 记录 23 项双全名，`parent` 记录 4 项）。

每条命令为 `cargo test --offline --locked -p screenpipe-engine --lib` 的宿主 `--no-run` 构建产物，再在 Seatbelt 内直接执行 `[executable, <完整名称>, --exact, --test-threads=1]`；输出必须恰有该名称一次成功、1 passed/0 failed/0 ignored。拒绝零测试、错名、ignored、重复 summary、伪造 RESULT 和 Traceback。

**构建边界（沿用 055/056）**：`screenpipe-engine` lib 测试二进制链接 whisper.cpp；其 C++ build script 在禁网沙箱内会被 cargo 判脏并尝试调用宿主 `cmake`/`sccache`，实测失败。因此 runner 执行「宿主离线 `--no-run` 构建 → Seatbelt 内直接执行二进制」，日志分别标注 `BUILD(host, offline):` 与 `RUN(sandbox):`。不把宿主构建写成沙箱内完成。

Runner 基于自身绝对 path 解析 ROOT、断言 baseline HEAD/branch/两原文件 blob，允许 T001 只增加 `specs/057-vision-watchdog/`。固定全部已跟踪 `crates/screenpipe-engine`、workspace manifest/build.rs/根 Cargo.lock/.cargo/toolchain 以及 049–056 全部材料（排除三个将改的产品文件）。manifest 保存完整原 monitor_watcher/mod、完整 expected parent/child/mod、runner/profile/preflight hash 与 27 项精确名单。先同组 preflight 以独占日志运行，成功后一次 freeze，再正式 before。冻结后不改 runner、manifest、测试或固定材料，立即提交 T001（同时更新 tasks/acceptance，不伪填自身 SHA）。

### T002：原文归位与同组 after

唯一 marker，按位置切三段生产块与一段测试块：

- 生产块 A 起点：唯一 `// ── Silent-wedge watchdog (#3939) ───────────────────────────────────────────\n`；前接 `static MONITOR_WATCHER` 后的一个空行。
- 生产块 A 终点：`fn vision_watchdog_config()` 的 `    PRODUCTION_VISION_WATCHDOG\n}\n`；后接一个空行与 `fn now_epoch_secs`。
- 生产块 B 起点：唯一 `/// Pure decision: is vision capture in the restartable "still-attempting" wedge?\n`；前接 `now_epoch_secs` 后的一个空行。
- 生产块 B 终点：`vision_capture_silent` 收尾的 `    )\n}\n`；后接一个空行与 `/// Seconds since the last recorded user input`。
- 生产块 C 起点：唯一 `/// Seconds since the last recorded user input, or \`None\` when unknown.\n`；终点：`restart_cooldown_elapsed` 收尾的 `        .unwrap_or(true)\n}\n`；后接一个空行与 `#[cfg(target_os = "macos")]`。
- 测试块 D 起点：唯一 `    #[test]\n    fn healthy_recent_write_is_not_wedged() {\n`；终点：`accelerated_profile_preserves_stall_shape_ordering` 收尾的 `        );\n    }\n`；后接一个空行与 `    fn mon(`。
- mod 声明：在唯一 `mod monitor_watcher;\n` 后插入 `mod watchdog;\n`。

新文件结构：原三行 header + 空行 + `use std::time::Duration;` + `use super::manager::MonitorLivenessSnapshot;` + 空行 + A + 空行 + B + 空行 + C + 空行 + `#[cfg(test)]\nmod tests {\n    use super::*;\n\n    // Fixed "now" so deltas are exact and the tests never depend on wall clock.\n    const NOW: u64 = 2_000_000_000;\n\n` + D + `}\n`。不格式化迁移源码、不翻译既有英文注释；`screenpipe_screen::CaptureLoopStage`、`crate::ui_recorder::ui_recorder_status_snapshot()`、`crate::event_driven_capture::e2e_capture_loop_silent_fault_started()` 等全限定写法原样保留。`VisionWatchdogConfig` 的 `monitor_backstop` 字段与父模块消费的符号按 FR-006 标 `pub(super)`；其余源码字节不变。

父文件在 `use super::manager::{...};` 后插入：

```rust
use super::watchdog::{
    first_monitor_stall, restart_cooldown_elapsed, secs_since_last_user_input,
    vision_watchdog_config, watchdog_capture_expected, VisionStallKind,
};
```

执行 verify → after → audit before/after，原 27 项全部通过后更新 acceptance/task/spec 并立即提交 T002。产品相对基线仅三个路径，其他材料固定。之后在既有本地集成授权内 no-ff 合入，再从新主线另建登记 worktree，只改总账和集成报告。C191 记 `slice` 的局部状态，不提升完整候选。

## Migration & Recovery

无用户数据或配置迁移，无 daemon/安装/启停。仅有源代码归位，原存储/读写恢复实现不变。手工时间戳只证明判定逻辑，不证明 SCK/CG 恢复、断电或完整崩溃恢复。不得修改 043 环境、全局构建设置或既有 migration。

## Validation Plan

所有命令由 Python subprocess 显式 `cwd=<本片绝对根>` 启动；不依赖默认 shell cwd。

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期结果 | 证据 |
|---|---|---|---|---|
| FR-001..011 | `python3 -I -B specs/057-vision-watchdog/scripts/checks.py self-check` | 原实现 | marker/可逆/27 项/拒绝伪输出自检通过 | acceptance |
| 预检 | 同 runner `preflight specs/057-vision-watchdog/evidence/preflight-01.log` | 原实现，禁网临时根 | 27 项单轮成功，独占日志 | preflight-01.log |
| 冻结 | 同 runner `freeze` | 原完整两文件及固定集合 | manifest 只创建一次，拒绝覆盖 | manifest.json |
| FR-001..011 | 同 runner `before specs/057-vision-watchdog/evidence/before.log` | 原实现，manifest 不变 | 同 27 项单轮成功 | before.log |
| FR-006..009 | 同 runner `verify` | 三目标全文、固定文件 | 精确匹配、caller/旧证据无漂移 | acceptance |
| FR-001..011 | 同 runner `after specs/057-vision-watchdog/evidence/after.log` | 三文件归位后的实现 | 同 27 项单轮成功 | after.log |
| FR-011 | 同 runner `audit-log <before 或 after 绝对日志路径>` | 只读本片日志 | 完整名单/顺序/唯一 RESULT，0 失败/忽略 | acceptance |
| 集成 | 双父/tree/merge-tree/限定路径与主 checkout WIP 状态及 hash | 实际主线，仅 Git/文件 | 产品树与已验收 feature 一致，WIP 不变；worktree 移除、分支保留 | 后续独立登记 |

隔离生成器来自 050，先校验 SHA256=`a86baa5b776378e2e33dfcbc1e0d4dc53cc17e5bbc1fe3b7057128a1e24e4ce3`；只 import 其函数，不执行其 main/freeze/tests，将其内存 ROOT 绑定为本片 ROOT 生成 profile，不改文件。禁所有网络，真实 HOME/Keychains 保护；只放行本片/既有 target/cache/toolchain 及必要祖先元数据，以及 ORT 静态库缓存。env 白名单不继承 provider 或服务凭据。每轮临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR。

**本片相对 056 的 runner 差异**：只有 engine lib 一组 27 项，全部走「宿主离线构建 → 沙箱内逐项 `--exact` 执行」；`lib_moved` 23 项保存 before/after 双全名，`parent` 4 项同名。无 db 组、无 `cargo check` 以外的多 crate 选择器。

未运行：App/native/真实用户库/真实录制恢复、Windows/Linux、性能/RSS/积压/物理低盘/断电、真实 capture 与权限/PII 链。not-run 不冒充 blocked 或 passed；043 必需 native 仍 blocked。
