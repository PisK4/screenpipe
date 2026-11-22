# Feature Specification: 冷启动本地安装与截图场景校验容忍

**Feature Branch**: `feature/025-cold-start-and-scene-stability`
**Created**: 2026-11-22
**Status**: Draft
**Input**: User description: "冷启动安装优化也放在同一个任务里面一起实现；先看上游有没有修复，有的话借鉴。"

## Baseline & Scope

- **代码基线**：`49a241ece503df21dd84f717a046456e73a714b2`（Master-2）。本轮从该提交新建独立 worktree；主 checkout 中未提交的 `specs/001-*`、`.gitignore`、`docs/superpowers/*` 不属于本轮，不修改、不提交。
- **所属阶段**：本地全开放版的开发安装可靠性，以及 macOS 截图隐私路径的稳定性。
- **覆盖模块**：
  - `apps/screenpipe-app-tauri/scripts/install-local-macos.ts` 及测试
  - `apps/screenpipe-app-tauri/src-tauri/src/manual_handoff/`、`search_only.rs`、`recording.rs`、健康状态暴露
  - `crates/screenpipe-screen/src/screenshot_privacy/macos.rs` 及测试
  - `docs/macos-dev-builds.md` 的本地安装说明
- **来源与前序规格**：
  - 2026-11-22 交接文档：`handoff-screenpipe-20261122-1250.md`
  - `specs/003-macos-install-single-launch/spec.md` FR-004（已实现；本轮显式扩展其“健康新持久帧增长验收”的适用条件）
  - 用户确认：两个问题合并为一个任务实施
  - 上游核查：`mediar-ai/screenpipe` 当前 `main` 为 `b2f787a84`；macOS 隐私截图最后相关提交为 `887fb7165`，其后的 `4e0017051` 只改 Windows 路径；上游没有可直接借鉴的瞬时浮层修复
- **已确认决定**：
  - 同时支持“运行中但用户已停止采集/Quit-to-search”和“App 完全未运行”的冷启动安装入口。
  - 安装不得把用户的主动暂停/搜索模式改写为重新录制；无法证明意图时按保守路径处理并留下诊断。
  - 安装验收拆成启动/身份阶段和采集写入阶段；只有存在采集意图时才要求持久帧增长。
  - 截图场景校验只对“被排除窗口及其遮罩覆盖”保持严格；允许窗口的正常动画/几何变化不得单独导致整帧丢弃。
  - 不改变隐私过滤、PII、用户暂停、单 writer、TCC 或数据目录语义。
- **待定事项**：无。plan 已定稿：App 控制端口新增只读 `/install-state`；暂停意图通过 `~/.screenpipe/install-handoff.json`（0600、目标 hash、TTL；`paused` 与 `not_running` 可信持久暂停）传递；安装后验证拆为阶段 A/阶段 B，超时值在 plan 中记录。
- **非目标**：
  - 不重写 `specs/003` 的历史实施记录；本规格通过新切片说明其 FR-004 在本轮被有意扩展。
  - 不修改 macOS 系统权限、ScreenCaptureKit 授权流程、PII 规则或 `ignoredWindows` 默认值。
  - 不引入新 daemon、后台服务、数据库迁移或用户数据搬迁。
  - 不改变普通用户手动打开 App 的既有启动语义；只改安装交接路径。
  - 不提交、不推送、不发布，不合并上游。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 冷启动安装（Priority: P1）

用户在没有正常录制时也能用 `bun run app:install:local` 重建并替换已安装 App：包括 App 在运行但已暂停/Quit-to-search，以及 App 完全未运行。安装不能因为“没有新帧”拒绝或超时，也不能把暂停状态改成录制中。

**Why this priority**: 当前脚本把“正在写帧”当作唯一安全代理；搜索模式、用户暂停和未运行都会在替换前被拒绝，或在替换后被 120 秒写帧验证误判失败。

**Independent Test**: 在隔离 fixture 中分别模拟运行中暂停、运行中正常录制、完全未运行三种状态；验证预检、替换、启动和验证阶段的分支与结果。另在真机用真实签名 App 执行一次 `--check`，不重启当前录制实例。

**Acceptance Scenarios**:

1. **Given** App 未运行且没有标准端口 listener，**When** 用户执行 `app:install:local --check`，**Then** 预检通过并明确说明“将冷启动安装”，不构建、不替换。
2. **Given** App 运行中但采集被用户暂停（含 Quit-to-search），**When** 用户执行安装，**Then** 旧实例完成交接、替换成功；新实例保持暂停，不以“没有新持久帧”判定失败。
3. **Given** App 正在正常录制，**When** 用户执行安装，**Then** 原有签名、身份、排空和持久帧增长验收保持成立。
4. **Given** 安装完成后新实例未注册、端口不正确、没有打开原数据库或 `startup.phase` 未 ready，**When** 验证，**Then** 安装报告失败并保留备份，不启动第二个实例、不强杀活动实例。

### User Story 2 - 截图场景校验容忍（Priority: P1）

当被允许的 App 窗口（如浮动提示、动画面板或正常窗口切换）在截图前后发生变化时，screenpipe 不应因此持续丢弃所有帧；同时，被排除窗口、隐私标题变化和 Dock 覆盖仍必须被严格遮黑。

**Why this priority**: 当前 `same_composition` 比较全部屏幕窗口；瞬时浮层导致 `SceneChanged`，5 秒重选预算耗尽后整帧丢弃。实测 55 分钟仅 81 帧写入、391 次黑帧，问题仍在发生。

**Independent Test**: 在 `screenpipe-screen` 的纯函数/场景 fixture 中覆盖允许窗口变化、排除窗口变化、新排除窗口出现、隐私标题变化和 Dock 覆盖变化；在真实 App 中观察浮层活跃期不再连续出现 `window-filtered capture timed out while reselecting`。

**Acceptance Scenarios**:

1. **Given** 只有 `allowed=true` 的窗口发生位置、alpha 或 layer 变化，**When** 校验场景，**Then** 不返回 `SceneChanged`，帧可以继续进入隐私合成。
2. **Given** 任一 `allowed=false` 窗口的位置、尺寸、层级或可见性变化，**When** 校验场景，**Then** 继续返回 `SceneChanged`，不输出可能泄露被排除像素的帧。
3. **Given** 新出现一个根据当前过滤器应被排除的窗口，**When** 校验场景，**Then** 拒绝该帧；新出现一个 `allowed=true` 窗口不应单独导致拒绝。
4. **Given** 允许窗口标题从公开变为应排除（或反向），**When** 校验场景，**Then** 仍按现有隐私策略拒绝并等待下一个安全场景。
5. **Given** Dock 缩略图覆盖或 alpha 发生变化，**When** 校验场景，**Then** 仍拒绝，不把 Dock 镜像像素写入结果。

### Edge Cases

- App 运行但端口 owner 不是已安装 App、交接身份缺失、PID 启动时间不匹配：拒绝安装，不能当作冷启动。
- App 未运行但存在残留 listener、另一个 worktree 的 App 或交接 helper：拒绝替换，避免双实例/双 writer。
- 采集暂停与采集故障无法区分：不得放行；先要求显式 capture intent 或诊断证据。
- 构建或暂存期间采集意图改变（用户恢复录制或再次暂停）、App 退出/启动或端口 owner 改变：交换前复核失败即取消替换并保留备份，不按旧模式继续。
- 新实例启动失败或验证阶段失败：保留备份和 install receipt，输出阶段与原因，不自动覆盖活动实例。
- 浮动提示在被允许窗口内出现/消失、动画持续数分钟：允许窗口变化应被容忍；若其为排除窗口则仍拒绝。
- 排除窗口移动、缩放、改变层级、出现/消失，或允许窗口标题变为私密标题：继续拒绝。
- 多显示器、Dock 镜像、菜单栏/状态栏壳层、全屏 DRM/锁屏：维持现有遮黑与暂停语义，不能因本轮放宽而改变。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 安装预检必须显式分类三种状态：`recording`（运行且采集意图为开）、`paused`（运行但采集意图为关，含 Quit-to-search）、`not_running`（无 App 主进程、无标准端口 listener）。`paused` 还要求 `/health` 的 `startup.phase=ready`；无法唯一分类或尚未就绪时必须拒绝，不得猜测。
- **FR-002**: `paused` 与 `not_running` 不得以 `persistedFrames`、`last_frame_timestamp` 或帧增长作为替换前置条件；`recording` 保留原有健康检查。
- **FR-003**: 安装必须保留用户的主动暂停/搜索模式意图：`paused` 替换后不得自动开始录制；`not_running` 在 `~/.screenpipe/search-session.json` 解析成功且 `capture_paused=true` 时视为可信持久暂停并同样保留，否则按现有正常启动语义并记录诊断。该意图必须通过受信任的本地通道传递（`/install-state`，或仅当前用户可读的 `search-session.json` → `install-handoff.json`），不能从“没有帧”推断。
- **FR-004**: 安装验收必须分阶段：
  - **阶段 A（所有模式必须通过）**：旧实例退出（若存在）、新 PID 注册的 CDHash/身份与候选包匹配、持有 3030/11435、打开原 `~/.screenpipe/storage/.../index.sqlite`、`startup.phase=ready`。
  - **阶段 B（仅 `capture_intended=true` 时必需）**：同一 PID 的 `frames_db_written` 连续增长，且 `frame_status=ok`；采集暂停或未运行时不得要求阶段 B。
  - 阶段 A 与阶段 B 必须有独立超时和失败原因，不能把“阶段 A 成功但阶段 B 未开始”报成同一个 120 秒超时。
- **FR-005**: 冷启动替换必须保持原子交换、旧包备份、安装锁、签名/designated requirement 校验、原数据目录、单实例和单 writer 保护；不得强杀或自动回滚活动实例。
- **FR-006**: 截图场景校验必须区分“被排除的表面”和“允许的表面”：
  - 允许表面的位置、尺寸、alpha、layer、出现或消失变化，不得单独触发 `SceneChanged`。
  - 被排除表面（`allowed=false`，包括因过滤器、incognito、URL 策略或无原生窗口对应而被排除的表面）的身份、几何、可见性或覆盖变化仍必须触发 `SceneChanged`。
  - `is_desktop_backdrop` 识别并由 `retain_content_surfaces` 从 before/after 快照中剔除的 WindowServer 桌面 backdrop 不属于上述排除表面；剔除必须在两侧使用同一规则，不得放宽或收紧。
  - 新出现的表面若按当前策略应被排除，必须拒绝；新出现的允许表面可放行。
- **FR-007**: 标题/策略校验继续覆盖所有表面：允许窗口标题变化导致策略从 allowed 变为 excluded（或反向）时必须拒绝；排除窗口标题变化不得把其重新放行。Dock 覆盖校验和 `same_dock_coverage` 语义不变。
- **FR-008**: 任何被判定为 `SceneChanged` 的帧不得进入预览、OCR 或持久存储；只有通过遮黑/覆盖后的像素才能离开 `screenshot_privacy` 模块。
- **FR-009**: 现有安装测试、签名/版本/环境测试、原子交换测试和截图隐私测试必须保持通过；新增测试必须覆盖三种安装状态和允许/排除窗口变化矩阵。
- **FR-010**: 安装脚本的 `--check` 只做检查，不构建、不替换、不重启；两种冷启动状态下的 `--check` 都必须明确打印所选路径。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| `app:install:local` 前置条件 | `install-local-macos.ts:224-231` 要求 3030/11435 同 PID、`persistedFrames` 非空 | 新增 `paused` / `not_running` 分支；仅 `recording` 要求健康持久帧 | 现有正常录制安装不变；`--check` 仍只检查 |
| 安装后验证 | `:301-321` 要求新 PID 帧数连续增长，`:325` 120 秒超时 | 阶段 A 身份/端口/DB/startup；阶段 B 仅采集意图为开时要求帧增长且 `frame_status=ok` | 保留同 PID 连续增长；不再用单一 120 秒窗口判定所有模式 |
| 暂停意图 | `search_only::prepare_manual_handoff` 的 `persist(false)` 清除 `resume_search_only` 恢复标记；普通手动打开时 `restore_at` 会丢弃 `capture_paused`；`CAPTURE_BEFORE_HANDOFF` 只用于失败回滚 | 安装交接保留 `paused`（以及 `not_running` 的可信持久暂停）；新实例不得自动录制 | 普通手动打开 App 的既有语义不变 |
| 截图场景校验 | `same_composition` 比较过滤后的全部 Surface（backdrop 已在快照阶段剔除）；允许窗口动画也触发 `SceneChanged` | 只对被排除表面严格比较；允许表面变化放行 | 标题策略、Dock 覆盖、隐私遮黑、PII 不变 |
| 场景验证测试 | `validate_scene`/`composition_changes_still_withhold_screenshots` 断言所有字段变化都拒绝 | 区分 allowed/excluded 的新测试矩阵 | 旧的“所有变化都拒绝”预期不再作为契约 |

### Migration & Recovery Boundaries

- **保留与迁移**：无数据迁移、无新数据库、无新权限。安装仍只操作 `/Applications/screenpipe.app` 与既有备份目录。
- **恢复要求**：替换失败保留旧包和 `install.json` 阶段；不自动回滚活动实例；不删除用户数据或 TCC 状态。App 未运行时启动失败必须报告已安装路径和备份路径，供人工恢复。
- **数据保护**：不得用清空 `~/.screenpipe`、重建数据库或改写 migration 来“修复”验证失败。
- **安全边界**：保持签名/身份/CDHash、原数据库、单实例、单 writer、用户暂停、隐私过滤与 PII 规则；新增的意图传递载体必须仅当前用户可读写。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 三种安装状态（正常录制、运行中暂停、未运行）在隔离测试中各自走正确分支；`--check` 不构建、不替换、不重启。
- **SC-002**: 运行中暂停的真实安装完成后，新 PID 满足阶段 A，且 `capture_intended=false`、没有因阶段 B 超时被误判；正常录制安装仍要求同一 PID 的持久帧增长。
- **SC-003**: 未运行时执行安装能启动单个新实例，满足阶段 A 且不出现第二个 App 进程或第二个 DB writer。
- **SC-004**: 场景 fixture 中允许窗口的位置/alpha/layer/出现/消失变化均不产生 `SceneChanged`；排除窗口对应变化和新排除窗口仍产生 `SceneChanged`；标题策略和 Dock 覆盖测试保持通过。
- **SC-005**: 在真实浮层活跃期复现时，日志中不再出现连续 `window-filtered capture timed out while reselecting` 导致的整帧丢弃；以修复前后相同窗口的计数对比作为证据，不承诺固定帧率数字。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md`，记录基线 SHA、相关未提交 diff、精确命令、退出状态、fixture/真实环境与限制。
- **对应关系**：FR-001/002/003 → 安装分支 fixture（含 not_running 持久暂停）与真实 `--check`；FR-004/005 → 安装决策/阶段测试、真实签名安装；FR-006/007/008 → `screenpipe-screen` 场景矩阵测试与真实浮层观察；FR-009/010 → 回归测试与 `--check`。
- **环境要求**：Bun 测试和 `bun run app:install:local --check` 可在当前 macOS 上执行；Rust 隐私测试使用 `cargo test -p screenpipe-screen`（或官方 native 入口，若触及 Tauri 边界）；真实安装只在用户明确授权后执行，不把 fixture 当作真实签名安装证明。
- **完成条件**：适用检查通过并记录版本、命令和结果；failed、blocked、not-run 必须保留，不能由任务勾选或 `Converged` 替代。

## Assumptions

- 交接文档所述“运行中但暂停/搜索模式”和“完全未运行”都属于用户所说的冷启动范围；若实际产品定义只指其中一种，需在 plan 阶段收窄。
- 现有 `search_only` 的 `capture_paused`/`resume_search_only` 状态和 `RecordingState.capture_intended` 可作为意图来源；`/health` 当前不暴露 `capture_intended`，实现可能需要增加只读字段或专用本地查询。
- 允许窗口的变化不会改变被排除窗口的遮罩几何；若出现新排除窗口或排除窗口移动，必须走严格拒绝路径。此判断需由场景矩阵测试证明。
- 上游当前没有可借鉴的 macOS 瞬时浮层修复；本轮设计为本地最小改动，不假设上游后续行为。
