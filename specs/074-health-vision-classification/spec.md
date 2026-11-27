# Feature Specification: vision 健康分类职责归位

**Feature Branch**: `feature/refactor-074-health-vision-classification`
**Created**: 2026-11-27
**Status**: Ready for implementation
**Baseline**: `e697cd4b2c82504ccc96da8140691dae69318646`（本地 `Master-2`）
**Candidate**: C175 `crates/screenpipe-engine/src/routes/health.rs`（局部切片）

## Context

`/health` 的大文件同时承担缓存、音频分类、响应结构、handler 与 vision 健康分类。vision 停摆归因与 `vision_reason` 判定是一个自包含的深 Module：对外只有少量函数/枚举，内部却固定了分类顺序、阈值、文案与权限例外，并由 22 项测试整簇保护。把它原文迁入私有子模块，可以在不改行为与调用方的前提下获得明确的可发现性与修改局部性。本规格只覆盖这一个局部切片，不关闭 C175 完整候选或 039。

## User Scenarios & Testing

### User Story 1 - 维护者能在单一位置理解和修改 vision 健康分类 (Priority: P1)

维护者调查 `/health` 的 vision 停摆或 `vision_reason` 时，能在 `routes/health/vision.rs` 找到分类实现、阈值、文案与全部对应测试；`health.rs` 仍保留 handler、响应结构与调用点，但不再混入分类细节。用户看到的 `/health` 字段、原因文本与恢复建议不变。

**Why this priority**: vision 误报（把权限/设置暂停说成故障，或把静默丢帧说成数据库停摆）曾造成实际支持成本；把分类与测试放在同一私有模块是最小的结构收益。

**Independent Test**: 在基线源上冻结完整父/子目标与 59 项 health 测试名单；迁移后父文件仍 37 项、子模块 22 项同名同结果，父/子逐字节等于冻结目标，固定文件无漂移。

**Acceptance Scenarios**:

1. **Given** 迁移后的工作区，**When** 运行 `cargo test -p screenpipe-engine --lib routes::health`，**Then** 恰有 59 项通过、0 failed/0 ignored，迁移测试只改变模块路径。
2. **Given** 迁移后的父文件，**When** 阅读 `health_check_inner`，**Then** 停摆清空/记录、reason 判定与详情构建仍通过同一私有接口调用，无行为分支改写。
3. **Given** 迁移后的子文件，**When** 检查可见性，**Then** 只有既有 `pub(crate)` 项、两个改宽的 `pub(super)` 函数与一个新 setter，不新增顶层 `pub`、依赖或配置。

### Edge Cases

- `VISION_STALL_CAUSE` 是跨请求共享的静态槽；测试直接读写该槽，搬移后仍在同一模块内，getter/setter 与测试看到同一存储。
- `vision_reason_tests` 中有一项通过 `get_verbose_instructions` 验证用户文案；该函数留在父模块，子测试显式引用 `super::super::get_verbose_instructions`，不复制文案逻辑。
- Windows/Linux 分支：本簇不含 `cfg(target_os)` 分支，22 项测试全平台可编译；本片只在 macOS 实跑。
- `vision_manager/watchdog.rs` 有同名但独立的 `classify_vision_stall`，不得被本片合并或改写。

## Requirements

### Functional Requirements

- **FR-001**: 将 `health.rs` 中连续的 `vision_persistence_stalled`（含 `persistence_startup_regression` 测试模块）与 `VisionStallCause`/`VisionReason` 分类实现原文迁入新建私有 `crates/screenpipe-engine/src/routes/health/vision.rs`；父文件只保留 `mod vision;` 与必要的私有 `use`。
- **FR-002**: 保持父模块行为与调用点：`health_check_inner` 的阈值、分类顺序、日志/详情文本、`get_verbose_instructions` 的 vision/audio 分支与响应字段不变。
- **FR-003**: 子模块对父模块的接口限定为：`vision_persistence_stalled`、`classify_vision_stall`、`classify_vision_reason_with_ocr`、`current_vision_stall_cause`、`set_vision_stall_cause`、`VisionStallCause`、`VisionReason`；静态槽、哨兵与编码留在子模块内。除两个既有私有函数改为 `pub(super)` 与新增 `pub(super) set_vision_stall_cause` 外，不扩大可见性，不新增顶层 `pub`。
- **FR-004**: 22 项 vision 测试整簇迁入子模块并保持同名断言与结果；父文件 37 项测试保持原位与同名。迁移前后 health 过滤集合均为 59 项，0 ignored，无重复名。
- **FR-005**: 不修改 `vision_manager/watchdog.rs`、`routes/vision.rs`、音频/缓存/响应结构/handler、Cargo 依赖/feature、TS 绑定或任何 caller。
- **FR-006**: 创建可复跑 runner：从基线生成并冻结完整父/子目标、迁移/父测试全名与固定文件哈希；迁移后逐字节验证目标并审计测试日志。
- **FR-007**: runner 必须在 Seatbelt 内运行，禁网络（仅允许本地 sccache 端口）、保护真实 HOME/Keychains，使用临时 HOME/TMPDIR/data、既有 target/cache、stable 1.98、`--offline --locked`；不得回退为无沙箱正式运行。
- **FR-008**: 两个 Task 分别立即独立本地 commit；局部通过后 `--no-ff` 合入 `Master-2`，移除 worktree、保留分支，独立登记总账，不提升 C175 或 039 顶层状态。

### Key Entities

- **vision stall 分类**：由捕获尝试增量、丢帧增量、DB 平均延迟与写池空闲数映射到 `SilentLoss`/`CapturePaused`/`DbWritesNotLanding`，并由 `detail` 生成可操作文本。
- **vision reason**：由设置、显示预期、截图配置/电源配置、权限结果、帧状态、OCR 可用性与锁屏状态映射到 10 个稳定 wire 名及故障/恢复建议。
- **共享分类槽**：`VISION_STALL_CAUSE` 的原子 u8，测试与 `/health` 详情共用。

## Success Criteria

- **SC-001**: 正式 before 恰 59 项通过；after 恰 59 项通过（父 37 + 子 22），均 0 failed/0 ignored，名单与冻结清单逐项一致。
- **SC-002**: 迁移后父/子文本与冻结目标逐字节相等；固定文件（engine 源码、Cargo/lock/toolchain、049-057/071/073 旧证据）哈希无漂移。
- **SC-003**: 产品 diff 仅 `routes/health.rs` 改与 `routes/health/vision.rs` 新增；无依赖、feature、caller、TS 绑定或命令集合变化。
- **SC-004**: T001/T002 各自独立 commit；产品 merge 双父、tree、路径与主 checkout WIP 核对通过；worktree 移除、分支保留；总账记录局部实现/验收/集成且顶层不提升。

## Assumptions

- 既有 22 项测试就是本簇的行为合同，无需新增测试；它们全部是同步 `#[test]`（父文件另有 2 项多线程 `#[tokio::test]`，不在迁出范围）。
- 测试顺序由 libtest 按全名排序；一次 `routes::health` 过滤可同时覆盖父/子集合，不需要按模块重复运行。
- `ORT_LIB_PATH` 只用于链接/加载本机 ONNX Runtime 缓存；sccache 仅作为编译缓存，服务器在沙箱外以独立端口提供，客户端仅获准连接该本地端口。

## Out of Scope

- C175 的缓存/音频/响应结构/handler 拆分，`watchdog.rs` 的同名分类，`get_verbose_instructions` 的音频分支。
- 真实 engine/App 运行期、真实 `/health` HTTP、真实采集/权限/显示/数据库、Windows/Linux、性能/RSS、打包与完整隐私链。
- 关闭 C175、043 或 039。