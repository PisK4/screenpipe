# 057 局部验收记录：视觉停摆 watchdog 策略职责归位

状态：T001 与 T002 均已完成。本文件只记录本片实际执行过的命令与结果，不提升 C191、`monitor_watcher.rs` 完整候选或 039 的顶层状态。

## 基线与范围

| 项 | 值 |
|---|---|
| 代码基线 | `084a5dc758422d2408174a302193562673b14fc2`（本地 `Master-2`） |
| worktree | `.claude/worktrees/feature+vision-watchdog` |
| 分支 | `feature/refactor-057-vision-watchdog` |
| 产品路径 | `crates/screenpipe-engine/src/vision_manager/{monitor_watcher.rs,mod.rs}`；T002 新增 `watchdog.rs` |
| 基线原文件 | `monitor_watcher.rs` 1830 行 / 80333 字节，blob `70d167a4b4c566f07a60d4b5784caab59a6dc5f1`；`mod.rs` 12 行 / 436 字节，blob `e5b712debf8b294cc5803ff4c8d73596eb19b5f7` |

## 实施前静态调查（T001）

| 事实 | 结果 |
|---|---|
| 生产块 A（段注释 + 阈值/`VisionWatchdogConfig`/`PRODUCTION_VISION_WATCHDOG`/`vision_watchdog_config`） | 25–161 行，137 行 / 7652 字节 |
| 生产块 B（`#[cfg(test)]` 包装 + `vision_capture_wedged`/`vision_capture_silent` + `vision_capture_wedged_with`） | 170–235 行，66 行 / 2390 字节 |
| 生产块 C（`secs_since_last_user_input` 至 `restart_cooldown_elapsed`） | 237–412 行，176 行 / 5959 字节 |
| 测试块 D（迁移的 23 项） | 1344–1757 行，414 行 / 14593 字节 |
| 父文件保留测试 | 4 项：`locked_monitor_retry_waits_for_the_unlock_event`、`anomalous_empty_counter_only_advances_with_awake_unlocked_displays`、`layout_json_is_canonical_and_sorted_by_id`、`layout_change_detection_sees_rearrangement_with_same_ids` |
| 父模块消费符号 | 998–1031、1255–1259 行只读 `vision_watchdog_config`、`first_monitor_stall`、`restart_cooldown_elapsed`、`secs_since_last_user_input`、`watchdog_capture_expected`、`VisionStallKind` 与 `VisionWatchdogConfig.monitor_backstop` |
| 公开面 | `vision_manager/mod.rs` 只有 `pub use monitor_watcher::{start_monitor_watcher, stop_monitor_watcher};`；caller 仅独立引擎与 App `capture_session.rs` |
| 迁移后预期 | 父 1034 行 / 49794 字节；子 812 行 / 31241 字节；`mod.rs` 13 行 / 450 字节；子文件 23 项 `#[test]`、17 个 `pub(super)`、零新增 `pub` |

## T001：冻结原实现与正式 before

### 已执行的检查

| 检查 | 命令 | 结果 |
|---|---|---|
| 可逆/风格自检 | `python3 -I -B specs/057-vision-watchdog/scripts/checks.py self-check` | exit 0，输出 `SELF-CHECK: reversible three targets/27 names/exact-output rejection passed` |
| 禁网 preflight | `python3 -I -B specs/057-vision-watchdog/scripts/checks.py preflight specs/057-vision-watchdog/evidence/preflight-01.log` | exit 0，`RESULT: 27 exact tests passed; 0 failed; 0 ignored.` |
| 冻结 | `python3 -I -B specs/057-vision-watchdog/scripts/checks.py freeze` | exit 0，`FROZEN: watchdog strategy blocks and 23 moved tests; 27 exact tests`；manifest 只创建一次 |
| 正式 before | `python3 -I -B specs/057-vision-watchdog/scripts/checks.py before specs/057-vision-watchdog/evidence/before.log` | exit 0，27/27 通过、0 失败、0 忽略 |
| before 审计 | `python3 -I -B specs/057-vision-watchdog/scripts/checks.py audit-log specs/057-vision-watchdog/evidence/before.log` | exit 0，`AUDITED: 27 exact successful tests; single result; no traceback` |

preflight 与 before 的 engine lib 组均为宿主离线 `cargo test -p screenpipe-engine --lib --no-run` 构建，随后在 Seatbelt 内逐项 `--exact --test-threads=1` 执行；日志分别标注 `BUILD(host, offline):` 与 `RUN(sandbox):`。没有把宿主构建写成沙箱内完成。

### 当前有效冻结物

| 文件 | SHA256 |
|---|---|
| `scripts/checks.py` | `b6b0cb8fcb630b0efd37951bfbe30d5d57eb2c69fc92ba9a7faa2f1d1ba8b981` |
| `evidence/names.json` | `157802dd157ee4742df14753ec8ae13f427b8cc3c8b7e9d3f0b910ed79ba1f7c`（manifest 记录） |
| `evidence/preflight-01.log` | `9658ef0da3a6b380938c68d604ff456e2b5a3a4fa8725b447b5158b99d5a3ebf` |
| `evidence/manifest.json` | `437bd359dc7b231ac1de15db8ba58cc2519762952572bf8fb3f9b92dccc6524d`（220286 字节） |
| `evidence/before.log` | `59c35947bf6905a162c536e79bada10401540a16af42ee12380343144c1b7aa8` |
| 050 隔离生成器 | `a86baa5b776378e2e33dfcbc1e0d4dc53cc17e5bbc1fe3b7057128a1e24e4ce3` |

manifest 固定 376 个文件（`crates/screenpipe-engine` 已跟踪源码、workspace manifest/build.rs/根 `Cargo.lock`/`.cargo`/toolchain、049–056 材料），并保存完整原 `monitor_watcher.rs`/`mod.rs`、完整 expected 三目标与 27 项精确名单（23 项 `lib_moved` 双全名、4 项 `parent` 同名）。

T001 未改三个产品路径、caller 或旧证据；T001 实际提交为 `7596beb1ef7e53643ac261cefe243967ab61b9aa`（`test(057): 冻结 watchdog 策略 27 项合同与 before`）。

## T002：机械迁移与 after

三个目标由脚本按 `evidence/manifest.json` 的 `expected_parent` / `expected_child` / `expected_modules` 原样写出，无格式化、无新增抽象。

| 目标 | 结果 | 行 / 字节 | git blob |
|---|---|---|---|
| `monitor_watcher.rs` | 删除三段生产块与 23 项测试块，插入 4 行 `use super::watchdog::{…};` | 1034 / 49794 | — |
| `watchdog.rs` | 新增：原 header、两行 `use`、三段原文、`#[cfg(test)] mod tests` 与原 `NOW` 常量装 23 项测试 | 812 / 31241 | `cd82e5f30ac1f876c919db245f7cd1903e73250c` |
| `mod.rs` | 仅在 `mod monitor_watcher;` 后加 `mod watchdog;` | 13 / 450 | — |

子文件含 23 个 `#[test]`、17 个 `pub(super)`、0 个顶层 `pub`。父文件保留 4 项原测试；公开 `start/stop_monitor_watcher` 与 caller 零改动。

### 已执行的检查

| 检查 | 命令 | 结果 |
|---|---|---|
| 全文核验 | `python3 -I -B specs/057-vision-watchdog/scripts/checks.py verify` | exit 0，`VERIFIED: after`（三目标与 manifest expected 逐字节相等，固定文件无漂移） |
| 正式 after | `python3 -I -B specs/057-vision-watchdog/scripts/checks.py after specs/057-vision-watchdog/evidence/after.log` | exit 0，27/27 通过、0 失败、0 忽略；`CHECK-EXIT: 0`，`CHECK: screenpipe-engine compiled` |
| before 审计 | 同 runner `audit-log specs/057-vision-watchdog/evidence/before.log` | exit 0，27 项、单一结果、无 traceback |
| after 审计 | 同 runner `audit-log specs/057-vision-watchdog/evidence/after.log` | exit 0，27 项、单一结果、无 traceback |
| diff 卫生 | `git diff --check` | exit 0 |
| 变更面 | `git diff --numstat` + `git status` | 仅 `monitor_watcher.rs`（+4/−800）、`mod.rs`（+1/−0）与新增 `watchdog.rs` |

after 日志 SHA256 `81b87d212d1a85af0fc41726e0428137223ed9db493bbd90035f09aaa201476c`。before/after 的 `cargo check` 日志均出现宿主侧 `rust-objcopy` SIGABRT 警告与 `screenpipe-core` 一条既有 unused-import 警告，两者在迁移前的 before 已存在，`CHECK-EXIT` 均为 0，不归因于本片。

T002 实际提交 SHA 由提交本身记录，不在本文件伪填。

## 未运行与限制

- 未做 App/native、真实 SCK/CG、真实用户库、真实录制恢复、Windows/Linux、性能/RSS/断电、完整隐私与 OS 权限链验收；043 native 仍 blocked。
- 本片只证明 clock-free 停摆判定与 27 项同名测试在迁移前后一致；不覆盖 `monitor_watcher.rs` 其余 I/O 编排职责，不关闭 C191 或 039。