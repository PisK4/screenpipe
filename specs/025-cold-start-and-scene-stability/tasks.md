# Tasks: 冷启动本地安装与截图场景校验容忍

**Input**: `specs/025-cold-start-and-scene-stability/` 的 spec、plan 与实际存在的设计材料。
**Prerequisites**: `spec.md`、`plan.md`；`research.md`、`data-model.md`、`contracts/install.md`、`quickstart.md`。
**代码基线**: `49a241ece503df21dd84f717a046456e73a714b2`（Master-2；本轮 worktree 除规格目录外无代码改动）。

## Format & Evidence

- 任务格式：`- [ ] T001 [P] [US1] 动作、准确路径、FR/SC 对应项和完成证据`。
- `[P]` 只用于文件与状态都互不冲突且无未完成依赖的任务；`[US1]`/`[US2]` 对应 spec 的用户故事。
- 任务勾选表示该项工作完成；功能验收必须另有实际检查结果，不能由勾选或 `Converged` 推断。
- blocked、failed、not-run 项保持未完成，并在 `Blocked & Remaining Work` 记录原因和下一步。

## Phase 1: 范围与前置条件

- [x] T001 核对基线 `49a241ece503df21dd84f717a046456e73a714b2`、`install-local-macos.ts` 的 `install()`/`persistedFrames`/`verifyOwner` 调用方、`search_only::prepare_manual_handoff`/`initialize` 与新实例启动顺序、`validate_scene_excluding` 的两个调用点及现有测试；确认 `plan.md` 单元 C、`data-model.md` SceneValidation 和 `research.md` 已按 spec FR-006 采用「排除表面身份/几何/可见性变化一律拒绝，桌面 backdrop 沿用同一剔除规则」，并在 `specs/025-cold-start-and-scene-stability/acceptance.md` 建立基线、调用方清单与未覆盖分支记录；对应 FR-006/FR-009；证据：`git rev-parse HEAD`、三份设计文档一致性与 acceptance 基线小节。

## Phase 2: User Story 1 - 冷启动安装 (Priority: P1)

**Goal**: 安装脚本识别 `recording`、`paused`、`not_running` 三种状态；暂停/冷启动不再以持久帧为前提，替换后保留用户暂停意图；验收拆成启动/身份阶段与采集写入阶段。
**Independent Test**: Bun fixture 覆盖三态分类、`/install-state`、意图标记生命周期和阶段 A/B 决策；当前真实环境执行一次 `--check`，不构建、不替换、不重启。
**Dependencies**: T001。

- [x] T002 [P] [US1] 在 `apps/screenpipe-app-tauri/src-tauri/src/server.rs` 增加 `InstallStateResponse` 与只读 `GET /install-state`，复用既有 `e2e_search_only_state` 的只读快照形状（该路由仅在 e2e feature 下编译），经 `with_control_server_boundary` 返回 `pid`、`capture_intended`、`capture_running`、`search_only`、`keep_search_after_quit`；`capture` 锁忙、状态不一致或不可判定时返回非 200（503），不猜测为 paused，并加不泄漏路径、屏幕内容或密钥的路由测试；对应 FR-001/FR-004；证据：`cd apps/screenpipe-app-tauri && bun run test:tauri server::tests`。
- [x] T003 [P] [US1] 在 `apps/screenpipe-app-tauri/scripts/install-local-macos.ts` 增加 `InstallMode`/`InstallState`、`classifyInstallMode`（同 PID + `capture_intended` + `/health startup.phase=ready` 决定 recording/paused，无 listener/进程决定 not_running，歧义或未就绪抛错）、`readInstallState(pid)`（3 秒超时且响应 PID 必须一致）、`readPersistedPause(root)`（`search-session.json` 解析失败/缺失/字段不可信时返回不可信）、`writeInstallHandoff`（0600、`version=1`、`target_hash`、`created_at`、`capture_intended=false`、`search_only`；`search_only` 在 paused 取 `/install-state`，在 not_running 取 `resume_search_only`）与阶段/`--check` 决策纯函数，并在 `apps/screenpipe-app-tauri/scripts/install-local-macos.test.ts` 覆盖三态、端口 owner 矛盾、未就绪拒绝、not_running 持久暂停（可信/缺失/损坏）、标记字段/过期/清理；对应 FR-001/FR-002/FR-003/FR-010；证据：`cd apps/screenpipe-app-tauri && bun test scripts/install-local-macos.test.ts`。
- [x] T004 [P] [US1] 在 `apps/screenpipe-app-tauri/src-tauri/src/search_only.rs` 启动早期读取 `~/.screenpipe/install-handoff.json`，校验 `version`、600 秒 TTL 和 `target_hash` 等于当前进程 CDHash（由 `apps/screenpipe-app-tauri/src-tauri/src/manual_handoff/macos.rs` 暴露只读 helper，并经 `manual_handoff.rs` 重导出）；有效则在 `initialize`/`restore_at` 之后保持 `CAPTURE_PAUSED` 并消费标记（避免被会话恢复覆盖），过期/不匹配则清理并写诊断，普通无标记启动与用户显式 `resume_capture`/`wake` 语义不变；在 `apps/screenpipe-app-tauri/src-tauri/src/recording.rs` 测试安装暂停下 `set_capture_intent(true)` 仍得到 `capture_intended=false`；对应 FR-003；证据：`cd apps/screenpipe-app-tauri && bun run test:tauri search_only::tests`。
- [x] T005 [US1] 改造 `apps/screenpipe-app-tauri/scripts/install-local-macos.ts` 的 `install()`：`recording` 保留 `verifyOwner` 与本轮 `persistedFrames`；`paused` 要求同 PID、交接身份、`capture_intended=false` 且 `/health` `startup.phase=ready`；`not_running` 要求无 3030/11435 listener、无当前用户任何 `screenpipe-app` 主进程或交接 helper（含其他 worktree 构建），仍检查签名/版本/构建前提；`--check` 打印模式与将执行路径；交换前复核模式（`paused` 重读 `/install-state` 与 `/health`，`not_running` 重查 listener/进程），意图、owner 或就绪状态变化即取消并保留备份；`paused` 交换前写意图标记并沿用 `aevtrapp`；`not_running` 在 `search-session.json.capture_paused=true` 时先写意图标记（`search_only` 取 `resume_search_only`），否则记录诊断后按现有语义用 `open -a` 启动；阶段 A 使用 90 秒超时核对新 PID CDHash/身份、3030/11435、原 `index.sqlite`、`startup.phase=ready`，阶段 B 仅 `recording` 使用独立 600 秒超时核对同 PID `frames_db_written` 连续增长且 `frame_status=ok`；`paused`（及 not_running 持久暂停）阶段 A 后要求新 PID `capture_intended=false`；`install.json` 记录 `mode` 与阶段，失败保留备份、不强杀、不自动回滚、清理未消费标记；对应 FR-001/FR-002/FR-003/FR-004/FR-005/FR-010；证据：`cd apps/screenpipe-app-tauri && bun test scripts/install-local-macos.test.ts && bun node_modules/typescript/bin/tsc --noEmit --target esnext --module esnext --moduleResolution bundler --types bun --skipLibCheck scripts/install-local-macos.ts scripts/install-local-macos.test.ts`。
- [x] T006 [US1] 执行 plan 的 US1 验证并把环境、版本、命令、退出状态与 fixture/真实限制写入 `specs/025-cold-start-and-scene-stability/acceptance.md`：`cd apps/screenpipe-app-tauri && bun test scripts/install-local-macos.test.ts`、上述 `tsc` 命令、`bun run test:tauri server::tests`、`bun run test:tauri search_only::tests`，以及当前真实环境 `bun run app:install:local --check`（不得停止、暂停或重启用户 App；非当前真实状态标记 blocked/not-run）；对应 FR-009/FR-010、SC-001/SC-002/SC-003；证据：acceptance 中逐条命令结果。

## Phase 3: User Story 2 - 截图场景校验容忍 (Priority: P1)

**Goal**: 只对排除表面保持严格比较；允许窗口的几何、alpha、layer、出现/消失不再单独导致 `SceneChanged`；标题策略、Dock 覆盖、隐私遮黑与 PII 不变。
**Independent Test**: `screenpipe-screen` 场景矩阵覆盖允许窗口变化、排除窗口变化、新排除窗口、标题策略和 Dock 覆盖；真实浮层观察在用户授权构建/安装后补做。
**Dependencies**: T001。

- [x] T007 [P] [US2] 在 `crates/screenpipe-screen/src/screenshot_privacy/macos.rs` 将 `validate_scene_excluding` 改为只对排除表面严格：共同表面按 `id`/`pid` 匹配，allowed 状态变化、排除表面的 `x`/`y`/`width`/`height`/`alpha`/`layer` 或出现/消失变化、新出现的排除表面均返回 `SceneChanged`；允许表面的几何/alpha/layer/出现/消失放行；标题可用性变化、allowed↔excluded 转换、`same_dock_coverage` 和 Dock alpha 语义保持不变；在 `prepare()` 用 `after_windows` 按与 `before` 相同的 native/excluded_ids/window_allowed/Dock 规则（含 `retain_content_surfaces`/`is_desktop_backdrop` 同一剔除）计算并同步过滤 `after_allowed` 后传入，删除「allowed 窗口消失即拒绝」循环，`restore_layer` 找不到允许窗口时跳过恢复并保留黑色遮罩；新增断言确保 `SceneChanged` 帧不产生 `PreparedFrame`、只有遮黑后像素离开隐私模块（FR-008）；更新 `composition_changes_still_withhold_screenshots`、`title_policy_transitions_are_withheld_and_next_safe_scene_recovers` 等测试矩阵，新增新排除窗口、允许窗口出现、标题策略、Dock 覆盖与 backdrop 出现矩阵；对应 FR-006/FR-007/FR-008、SC-004；证据：`cargo test -p screenpipe-screen screenshot_privacy`。
- [x] T008 [US2] 执行 plan 的 US2 验证并写入 `specs/025-cold-start-and-scene-stability/acceptance.md`：仓库根运行 `cargo test -p screenpipe-screen screenshot_privacy`；真实浮层活跃期 `curl -s http://127.0.0.1:3030/health` 与 `grep -E 'desktop scene changed during privacy capture|window-filtered capture timed out while reselecting' ~/.screenpipe/screenpipe-app.$(date +%F).log` 的修复前后同场景计数对比，并核对 `frames_db_written`/`frames_corrupt_black` 与遮黑不变量，需用户授权新构建/安装，未授权时标记 blocked/not-run，不把 fixture 当实机证据；对应 FR-009、SC-004/SC-005；证据：acceptance 中命令结果与限制。

## Phase 4: 收尾与交付

- [x] T009 更新 `docs/macos-dev-builds.md`：记录 `recording`/`paused`/`not_running` 三态前提、`--check` 只检查、阶段 A 90 秒与阶段 B 600 秒的区分、暂停意图标记与普通手动启动的边界、真实替换仍需用户明确授权；对应 FR-001/FR-002/FR-003/FR-004/FR-005/FR-010；证据：文档 diff 与其中命令与实现一致。
- [x] T010 完成兼容/迁移/恢复检查并在 `specs/025-cold-start-and-scene-stability/acceptance.md` 汇总：确认无数据库迁移、无数据目录搬迁、旧 `install.json` 可读、替换失败保留备份/收据、意图标记 TTL 清理、单 writer/TCC/隐私过滤未变；按 FR-001..010 与 SC-001..005 建条目，区分 passed、failed、blocked、not-run；证据：acceptance 完整矩阵。
- [x] T011 复跑本轮相关本地 eval 与差异检查：`cd apps/screenpipe-app-tauri && bun test scripts/install-local-macos.test.ts && bun node_modules/typescript/bin/tsc --noEmit --target esnext --module esnext --moduleResolution bundler --types bun --skipLibCheck scripts/install-local-macos.ts scripts/install-local-macos.test.ts && bun run test:tauri server::tests && bun run test:tauri search_only::tests`，仓库根 `cargo test -p screenpipe-screen screenshot_privacy` 与 `git diff --check`；未通过项保留在 acceptance，提交/推送只在用户明确要求时执行；对应 FR-009、SC-001..SC-005；证据：精确命令、退出状态与结果。

## Dependencies & Execution Order

1. T001 先完成场景规则统一与基线记录，后续任务都以更新后的 spec/plan/data-model 为准。
2. T002（`server.rs`）、T003（`install-local-macos.ts`/test）、T004（`search_only.rs`/`recording.rs`/`manual_handoff`）与 T007（`screenshot_privacy/macos.rs`）文件互不冲突，可并行。
3. T005 依赖 T002 的 `/install-state` 契约和 T003 的纯函数；T005 与 T003 共用安装脚本文件，不能并行。
4. T006 依赖 T002、T004、T005；T008 依赖 T007。两项验证可在实现完成后并行。
5. T009 依赖 T005 与 T007 的最终行为；T010 依赖 T006、T008、T009；T011 最后执行。

## Parallel Execution Examples

- **批次 1（实现，互不冲突）**：T002 + T003 + T004 + T007。
- **批次 2（同故事后续）**：T005（需 T002/T003）+ T008（需 T007）。
- **批次 3（验证与文档）**：T006 + T009。
- **收尾**：T010 → T011。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证任务与证据 |
|---|---|---|
| FR-001 三态分类 | T002、T003、T005 | T006 → fixture 与真实 `--check` 记录 |
| FR-002 暂停/未运行不以帧为前提 | T003、T005 | T006 → Bun 分支测试 |
| FR-003 保留暂停意图 | T003、T004、T005 | T006 → 标记测试、`search_only::tests`、not_running 持久暂停 fixture、真实 `--check`（暂停态非真实时 blocked） |
| FR-004 阶段 A/B 分离 | T002、T005 | T006 → 阶段决策测试（含 frame_status）与 `/install-state` 路由测试 |
| FR-005 原子交换/备份/单实例保护 | T005 | T006 → 既有交换/签名测试与 receipt 检查 |
| FR-006 排除/允许表面区分 | T001、T007 | T008 → `cargo test -p screenpipe-screen screenshot_privacy` |
| FR-007 标题策略与 Dock 覆盖 | T007 | T008 → 标题/Dock 测试保持通过 |
| FR-008 SceneChanged 帧不离开隐私模块 | T007 | T008 → 隐私渲染回归测试（含 SceneChanged 不产出 PreparedFrame、遮黑不变量） |
| FR-009 回归与新增矩阵 | T001、T006、T008、T011 | T011 → 全部命令与差异检查 |
| FR-010 `--check` 只检查并打印路径 | T003、T005 | T006 → Bun 文案测试与真实 `--check` |
| SC-001 三态分支与 `--check` 无副作用 | T003、T005 | T006 → fixture + 真实 `--check` |
| SC-002 暂停安装保持暂停 | T005 | T006 → fixture；真实替换需用户授权，未执行则 not-run |
| SC-003 未运行安装单实例/单 writer | T005 | T006 → fixture；真实冷启动需用户状态，未执行则 blocked |
| SC-004 场景矩阵 | T007 | T008 → `cargo test` |
| SC-005 真实浮层不再连续整帧丢弃 | T007 | T008 → 真实浮层计数对比，未授权则 blocked/not-run |

## Blocked & Remaining Work

- T001–T011 的实现与本地验证已完成，勾选依据见 `acceptance.md` 的矩阵与 T011 复跑记录；勾选不表示真实环境验收已通过。
- 真实 `--check` 已执行但 blocked：当前安装的 App 是基线构建（无 `/install-state`），且 `/health=degraded`（`vision_write_stalled`），脚本按 FR-001/FR-002 拒绝猜测。本轮没有构建、替换或重启该实例。
- 真实 `paused` / `not_running` 替换与对应 `--check` 需用户主动进入该状态并明确授权；Agent 不得为验收停止、暂停或重启用户 App。当前 not-run，SC-002/SC-003 不据此判 passed。
- 真实浮层对比（SC-005）需要授权安装新签名构建并在浮层活跃期观察；未授权，保持 blocked/not-run。fixture 结果不作为实机证据。
- `cargo clippy` 不能作为门禁：`screenpipe-db/src/storage/in_place.rs:272` 的 `clippy::while_immutable_condition` 是既有 deny 级错误（本轮未改该 crate），未为绕过它改动无关代码。
- 本轮未提交、未推送；按约束只在用户明确要求时执行。