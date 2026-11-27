# Plan: vision 健康分类职责归位

**Feature**: `specs/074-health-vision-classification/`
**Baseline**: `e697cd4b2c82504ccc96da8140691dae69318646`
**Candidate**: C175 局部切片

## Technical Context

- 语言/目标：Rust 2021，workspace crate `screenpipe-engine` 的库单测。
- 测试入口：`cargo test --offline --locked -p screenpipe-engine --lib routes::health -- --test-threads=1`。
- 工具链：stable rustc/cargo 1.98（`$HOME/.rustup/toolchains/stable-aarch64-apple-darwin/bin`），`CARGO_NET_OFFLINE=true`，共享既有 target `.claude/worktrees/feature+atomic-text-writer/target`，`ORT_LIB_PATH` 指本机 ONNX Runtime 缓存。
- 隔离：Seatbelt `deny network*`，仅放行本地 sccache 端口 `localhost:4229`；真实 HOME 只读白名单（toolchain/cargo 注册表/本 worktree/target/ORT），写入只允许本 worktree 与 target；Keychains 拒绝。临时 HOME/TMPDIR/data 固定为 `/tmp/screenpipe-074-sandbox`，每次运行前清空。
- sccache：因 C 依赖构建会调用 sccache，服务器在沙箱外以 `SCCACHE_SERVER_PORT=4229` 启动，客户端只被允许连接该端口；测试前后停止服务器。该端口是本片唯一的网络例外，不访问外部网络。
- 不下载、不安装、不启动 App/engine 服务、不读写真实录制/凭据。

## Investigation Summary

详见 [evidence/investigation.md](evidence/investigation.md)。结论：

- 文件把 vision 分类与缓存/音频/响应/handler 混在一起，但 vision 分类簇内部连续、只被 `health.rs` 使用，22 项测试整簇存在。
- 全仓只另有 `vision_manager/watchdog.rs` 的同名**独立**函数，不共享类型；本片不碰。
- deletion test 成立：删除会把这些判定散回 handler，复杂度不消失。

## Design

### Files

| 路径 | 变化 |
|---|---|
| `crates/screenpipe-engine/src/routes/health.rs` | 删除 vision 分类生产块与两个测试模块；加入 `mod vision;` 与私有 `use`；两处静态槽写入改为 setter；import 去掉 `AtomicU8` |
| `crates/screenpipe-engine/src/routes/health/vision.rs` | 新增私有子模块；原文迁入生产块、3 个测试模块（22 项）与本文件 header/原子 import |

### Seam and interface

新模块的接口只暴露给父模块：

| 项 | 可见性 | 用途 |
|---|---|---|
| `vision_persistence_stalled` | `pub(super)`（原私有） | `health_check_inner` 停摆谓词 |
| `classify_vision_stall` | 既有 `pub(crate)` | 停摆归因 |
| `VisionStallCause`（含 `detail`/variants） | 既有 `pub(crate)` | 归因类型与详情文本 |
| `current_vision_stall_cause` | `pub(super)`（原私有） | 读取共享分类槽 |
| `set_vision_stall_cause` | **新增** `pub(super)` | 写入/清除共享槽，封装 u8 编码与哨兵 |
| `classify_vision_reason_with_ocr` | 既有 `pub(crate)` | reason 判定 |
| `VisionReason`（含 `as_str`/`is_fault`/`instruction`） | 既有 `pub(crate)` | wire 名与用户文案 |

`VISION_STALL_CAUSE`、`NO_VISION_STALL`、`VISION_DB_SLOW_MS`、`CAPTURE_BACKEND_FALLBACK_RECENT_SECS`、`classify_vision_reason` 保持模块私有。父模块不新增顶层 `pub`，只新增私有 import。

### Exact source moves

- `vision_persistence_stalled` + `persistence_startup_regression`：基线 100-153 行，原文。
- `VisionStallCause` 起至 `classify_vision_reason_with_ocr` 结束：基线 171-445 行，原文；`suspected_stall_cause`（155-169）留在父文件。
- `vision_stall_classification_tests`（2345-2463）与 `vision_reason_tests`（2465-2704）：原文迁入；后者只加一行 `use super::super::get_verbose_instructions;`。
- 父文件两处槽写入：`VISION_STALL_CAUSE.store(NO_VISION_STALL, Ordering::Relaxed);` → `set_vision_stall_cause(None);`；`…store(cause as u8, …)` → `set_vision_stall_cause(Some(cause));`。
- 删除后父/子边界保留单一空行；除上述 setter 调用与 import 收窄外不格式化、不改写字符串或注释。

### Behavior invariants

- `classify_vision_stall` 的判定顺序与 `VISION_DB_SLOW_MS` 阈值不变；`CAPTURE_BACKEND_FALLBACK_RECENT_SECS` 的 300s 边界不变。
- `classify_vision_reason_with_ocr` 的检查顺序：disabled_by_setting → screen_locked → no_displays_expected → config → power_profile → permission → not_started → capture_stalled；OCR 只影响 `ok`/`disabled` 分支。
- `VisionReason` 的 10 个 wire 名、fault 集合与文案逐字不变；`get_verbose_instructions` 仍只在 unhealthy vision 时追加 vision 文案。
- `VISION_STALL_CAUSE` 仍为 `Relaxed` 的 atomic u8，哨兵 `u8::MAX`；测试可继续直接读写同一槽。

## Test and Evidence Strategy

- `expected()` 从基线源生成 parent/child 全文；断言每个 marker 唯一、三簇测试数 3/7/12、父测试 37、总名单 59、迁移后路径只多 `vision::`。
- runner `self-check` 验证可逆性、名称集合、伪造输出拒绝；`freeze` 只写一次 `manifest.json` 与 `names.json`。
- `before` 在基线上跑 `routes::health` 59 项；`after` 在迁移后跑同一过滤，断言名单分别等于冻结的 before/after 排序名单、`running 59 tests` 恰一次、`0 failed/0 ignored`、无 `FAILED`。
- `verify` 断言 parent/child 与 manifest 全文逐字节相等、固定文件无漂移、产品 diff 仅两个路径。
- 固定文件：`git ls-files crates/screenpipe-engine`、`Cargo.toml`/`Cargo.lock`/`rust-toolchain.toml`/`.cargo`/各 `Cargo.toml`/`build.rs`、`specs/049`–`057`/`071`/`073`、以及基线 `git grep` 命中的相关源文件。
- 证据：`before.log`/`after.log` 单句柄独占、不覆盖；`manifest.json`/`names.json` 冻结后不改；如冻结后发现 runner 缺陷，保留 `-01` 旧物、独立提交勘误后重冻，不修饰旧日志。

## Execution and Integration

1. T001：写 runner/规格 → `self-check` → `preflight`（临时写出后还原的预编译探针已另行完成，仅用于提前暴露编译错误）→ `freeze` → `before` → `audit-log before` → 记录 acceptance → 独立 commit。
2. T002：`write`（从 manifest 机械写出）→ `verify` → `after` → `audit-log before/after` → `git diff --check` 与状态范围 → 记录 acceptance → 独立 commit。
3. 本地 `--no-ff` 合入 `Master-2`；核双父/tree/`merge-tree`/精确路径/主 checkout WIP。
4. 移除 worktree、保留分支；独立登记 `queue.json`/README/HANDOFF 与 `docs/refactoring/074-integration-2026-11-27.md`，C175 顶层状态不提升。

## Stop Conditions

- 需要修改 `vision_manager/watchdog.rs`、`get_verbose_instructions` 音频分支、依赖/feature、响应字段或任何 caller。
- 需要新增顶层 `pub`、新增测试、改写既有测试断言，或迁移导致 59 项之外的重叠/漏项。
- 冻结后需改 runner/测试/预期；先停下保留日志，按勘误流程处理，不用重写旧证据通过。
- sccache/ORT/target/工具链不可用或沙箱无法只放行本地端口；停下报告，不回退为无沙箱正式运行。