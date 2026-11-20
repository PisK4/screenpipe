---
description: "本地个人产品切割：遥测/日志/门禁退役、企业托管与账号同步移除的任务与验收顺序"
---

# Tasks: 本地个人产品切割 — 统计/日志/门禁退役、企业托管与账号同步移除

**Input**: 本目录 `spec.md`、`plan.md`、`research.md`、`data-model.md`、`contracts/`、`quickstart.md` 与 `checklists/requirements.md`。
**代码基线**: `ae90fc63d19ea45a1c247cd04be1079a7f78d400`（`Master-2`）。主报告的源码事实固定于 `14ea890dc43d45e0c4fb915ac1de60944f239783`，与本基线不同；两者行号只作线索，实施开始时按当时 `HEAD` 重新定位（T002）。
**执行位置**: 实施前从最新 `Master-2` 建 `feature/local-product-cut` worktree，不在主 checkout 实施；规划文档经用户 2026-11-19 明确授权提交到 `Master-2`（仅 `specs/007-*`，不含代码）。
**当前状态**: 实施中，`acceptance.md` 已创建；进度以本文件复选框和逐任务证据为准。2026-11-20 文档修订前的代码快照为 `57ba96d34`：已提交实现推进到 T044，T045 有未提交改动，T003/T031 未关闭，最终验收未完成；完整快照见 `acceptance.md` §1.3。此快照不替代后续实时进度。
**2026-11-19 修订**: 依据 `speckit-analyze` 对 001（`local-ai-provider-foundation@bdf1a3f8a`）与 007 的只读交叉核对，把六项共享面缺口并入既有任务，不新增编号、不改变阶段顺序：C1/C2 → T003/T011/T027（`lib/**` 的 PostHog flag 消费者与 ACP 门控）、C3 → T045（`useManagedPolicy` 无 Provider 时 throw）、C4 → T042（`AIPreset.enterpriseManaged` 归属）、C5 → T058（托管 origin 拒绝的 `rg` 分类）、C6 → T009（`e2e/helpers/` 共享面）。
**2026-11-20 修订**: 用户授权补强功能退役的完整性与收敛性评估：保留历史任务及结果，细化待执行任务，新增 T066 结构与语义审查；T066 在 T060 后、T061 前执行，发现的具体修复任务从 T067 起追加，不按编号盲目执行。

## Format & Evidence

- 任务格式：`- [ ] Txxx [P] [USx] 动作、准确路径、FR/SC 对应项、证据去向`。`[P]` 只用于文件与状态互不冲突且无未完成依赖的任务；同文件或同编译单元的改动一律串行。
- 路径以仓库根为准；`apps/screenpipe-app-tauri/` 内文件写全路径，原生裸文件名位于 `apps/screenpipe-app-tauri/src-tauri/src/`。
- 每项任务完成后把实际命令、退出状态、用例数、fixture、环境与证据位置写入 `specs/007-telemetry-gates-retirement/acceptance.md` 的对应小节；勾选只表示该项工作完成，不表示 FR/SC 通过。标 `[P]` 的任务只产出独立结果或独立证据文件，由 T011（或所在阶段末的验证任务）单点汇总进 `acceptance.md`；并行任务不得同时编辑该文件。
- failed、blocked、not-run 保持未完成并在文末「Blocked & Remaining Work」登记；`speckit-analyze` 或 Converged 不能替代本地 eval。
- 测试过滤器命中 0 项不算覆盖：改跑相邻模块过滤或整包测试，并记录实际命令与计数。原生检查只用 `cd apps/screenpipe-app-tauri && bun run test:tauri <filter>`；队列/sccache 不可用即记 blocked，不裸跑 Tauri/Cargo。
- JS/TS 用 `bun`，Rust 用 `cargo`；新增注释用中文；新增源文件两行 Screenpipe header；不翻译既有英文注释。
- 不删除、不移动、不破坏 `~/.screenpipe` 下既有录制、SQLite 记录、媒体、日志与凭据；不改 bundle identifier `screenpi.pe`；不新增 DB writer。

## 实施执行与提交约定（用户 2026-11-19 决定）

- **规划已收敛**：本条提交只含 `specs/007-telemetry-gates-retirement/` 文档，不含任何实现或验收结论。
- **Worktree**：下一个 Agent 从最新 `Master-2` 建 `feature/local-product-cut` worktree 实施，不直接改主 checkout；并行 Spec Kit 调用显式传 `SPECIFY_FEATURE_DIRECTORY` 与 `SPECIFY_FEATURE_NO_PERSIST=1`。
- **逐 Task 提交**：每完成一个 Task 提交一次，提交只包含该 Task 的代码/测试、`tasks.md` 勾选与该 Task 的 `acceptance.md` 证据更新；提交信息写 Task ID 与本地验证命令。
- **编译闭环按 Task 边界满足**：每个 commit 结束时全仓可编译、可测试。若某 Task 单独无法编译，调整 Task 边界或把必要调用点并入该 Task 的同一变更，不把多个 Task 偷并成一次提交，也不留发送型/占位 shim。
- **blocked/failed 不勾选、不空提交**：缺口保留在文末「Blocked & Remaining Work」，等条件具备后重试。
- **不推送、不发布**：推送与发布仍是人的动作；发布边界遵守 `AGENTS.md`。

## 阶段组织说明

阶段以 `plan.md` 的交付单元 **U0–U10** 为执行主线：删除顺序、共享文件与编译闭环是本轮的真实约束（见 plan「编译闭环规则」），按用户故事切阶段会迫使同一文件的改动跨阶段拆分。用户故事维度由每个任务的 `[USx]` 标签与下方「User Story 覆盖」表保证。

| 用户故事 | 优先级 | 主要阶段 | 独立验收 |
|---|---|---|---|
| US1 全新安装即完整本地产品 | P1 | U4 商业入口、U7 门禁去化、U8–U9 入口清除、U10 首启 E2E | T063（依赖 U9 完成） |
| US2 不再产生统计/崩溃/官方日志外发 | P1 | U1–U5 | T012–T034 各自的包级测试与冒烟 |
| US3 本地能力不受资格/远端策略/flag 限制 | P1 | U6–U7 | T038、T046 |
| US4 企业托管与账号同步从代码中消失 | P1 | U8–U9 | T051、T057 |
| US5 本机资料与本地保护不受切割影响 | P2 | U0 宽读、U10 旧数据/热路径/网络矩阵 | T061 |

## Phase 1: U0 — 基线与调用面清单（只读，硬前置）

**Goal**: 在删任何代码前，按当时 `HEAD` 建立三张删除清单、范围外消费者结论、宽读与本地版行为事实（FR-001–FR-018 的前置，SC-004/SC-007）。
**Independent Test**: 三张清单可逐项复核到文件与消费者；宽读、本地版语言/安装来源、001/006 冲突、本地日志入口均有结论；本阶段不改生产代码（宽读修复除外）。
**Dependencies**: 无。**U0 未完成不得开始 U1–U10。**

U0 出口按 T011 的实施补充判定：B15 全量分类已转为各删除任务逐文件核实，由 T003/T058 跟踪收尾；这不免除分类义务。其他删除边界不明或共享能力无法分离时，仍阻塞相关任务。

- [x] T001 在 `specs/007-telemetry-gates-retirement/acceptance.md` 创建实施证据骨架：记录 checkout 路径、实际 `HEAD`、相关未提交 diff、bun/cargo/node 版本、原生队列可用性，以及「U0 清单／前端／原生／engine／CLI wrapper／SDK／MCP／客服反馈／acquisition 策略／门禁／企业／同步／旧数据／热路径／网络矩阵／兼容依赖／001-006 协调」各小节标题；只写占位与「未运行」，不预填任何通过结果；同时登记宪章 III 要求的过渡与恢复方案：退休功能的资料不转换、不导入，既有录制/媒体/凭据原样保留，旧配置宽读；外部调用方按破坏性变更说明调整；恢复采用代码版本回退（旧发送器会随之恢复，需评估出站风险），不保留兼容钩子或迁移开关。（全轮证据锚点；FR-018）
- [x] T002 [P] 按实施时 `HEAD` 重新定位 `plan.md` 与 `spec.md` 引用的全部路径；记录与 `ae90fc63d` 的差异（新增/改名/已删除文件），产出独立的差异清单，由 T011 汇总写入 `acceptance.md` 的 U0 小节（本任务不直接编辑该文件）。（FR-021；SC-008）
- [ ] T003 [P] 建立遥测 T/D 组删除清单：对 `apps/screenpipe-app-tauri/{app,lib,components}`、`apps/screenpipe-app-tauri/src-tauri/src`、`crates/screenpipe-engine/src`、`crates/screenpipe-config/src`、`packages/{cli,sdk,screenpipe-mcp}` 逐项列出 `posthog`、`Sentry`、`analytics`、`telemetry`、`qualified_value`、`remoteControlPolicy`、`log-requests`、`feedback`、`acquisition`、`referral`、`checkout`、`entitlement`、`credits` 的命中与消费者；单独列出共享符号的真实消费者——`telemetry_disabled_by_env()`（`crates/screenpipe-engine/src/analytics.rs` 定义，`apps/screenpipe-app-tauri/src-tauri/src/{main.rs,commands.rs,analytics.rs,acquisition_handoff.rs}`、`crates/screenpipe-engine/src/{resource_monitor.rs,bin/screenpipe-engine.rs}` 使用）、`TelemetryContext`（`crates/screenpipe-engine/src/telemetry_context.rs`，`main.rs:1642` 与 engine bin 使用）、`analytics_enabled`（`crates/screenpipe-config/src/recording.rs`、`crates/screenpipe-engine/src/{recording_config.rs,server.rs,cli/mod.rs,bin/screenpipe-engine.rs}`、`apps/screenpipe-app-tauri/src-tauri/src/{store.rs,server_core.rs,acquisition_handoff.rs,enterprise/managed_settings.rs}`、`apps/screenpipe-app-tauri/lib/analytics-id.ts`）；每条标注「删除单元 / 最后调用点所在任务」。（FR-001–FR-013；SC-001）
  清单必须单独列出**保留功能对 PostHog flag 的依赖**，逐个给出处置结论（保留本地开关 / 随商业门控删除 / 随统计删除），不得只扫 `components/**`、`app/**`：`apps/screenpipe-app-tauri/lib/acp-rollout.ts`（`ACP_AGENTS_FLAG`、`useSelectableAcpAdapters`，ACP 可见性的唯一门控）、`lib/workflows/rollout.ts` 与 `components/workflows/rollout-sync.tsx`、`lib/experimental-features.ts`、`lib/card-ask-provider.tsx`、`lib/hooks/use-card-ask.tsx`、`lib/hooks/use-model-upsell-gating.ts`、`lib/cloud-agent-rollout.ts`、`components/pipe-advisory-watcher.tsx`。注意 `posthog-js/react` 的 `useFeatureFlagEnabled` 默认 context 直接返回未初始化的 `posthog-js` 单例，删除 provider 后仍会恒为 `false` 而不是报错——保留功能会静默不可见。2026-11-19 的 `speckit-analyze` 只读核对已确认此点，T003 需复核而非照抄。（FR-001、FR-010；SC-001、SC-006）
  **收尾责任**：按 T011 补充，B15 在实施中逐文件核实；T058 汇总原始命中与最终删除/保留/范围外/文档测试结论，并关联各任务证据。该账目齐全后再关闭 T003；本次文档修订不补勾选。（FR-018；SC-003）
- [x] T004 [P] 建立企业托管 S07 清单：`apps/screenpipe-app-tauri/src-tauri/src/app_mode.rs`、`enterprise/` 全部 19 个文件（含 `managed-settings.json` 与测试）、`enterprise_autostart.rs`、`enterprise_config_file.rs`、`enterprise_host_identity.rs`、`enterprise_install_metadata.rs`、`enterprise_persistence.rs`、`enterprise_policy.rs`、`enterprise_recording_access.rs`、`enterprise_sync.rs`、`windows_enterprise_takeover.rs`；消费者清点必须覆盖 `main.rs`、`commands.rs`、`commands/native_actions.rs`、`health.rs`、`updates.rs`、`tray.rs`、`shortcuts.rs`、`window/{mod,panel,renderer_watchdog,show}.rs`、`headless.rs`、`skills.rs`、`storage_migration.rs`、`disk_pressure_notifications.rs`、`recording.rs`、`activity_history.rs`、`store.rs`、`local_edition.rs`、`log_files.rs`、`diagnostic_logs.rs` 及前端企业设置/绑定；另列 `main.rs` 的 `enterprise_sync::spawn/configure_telemetry_context`、`Cargo.toml` 的 `enterprise-support`/`enterprise-build` 特性与 `screenpipe-sync`/`screenpipe-telemetry-wire` optional 依赖；逐项记录消费者。（FR-014；SC-003、SC-007）
- [x] T005 [P] 建立账号同步 S01–S08 清单：桌面 `data_sync.rs`、`sync.rs`、`remote_sync_commands.rs` 与 `main.rs` 注册（`data_sync::spawn`、`sync::auto_start_sync/archive/retention`）、前端 `components/settings/{account-data-sync-card.tsx,account-section.tsx,account-plan-options.tsx,sync-key-recovery.tsx,team-section.tsx}`、`components/cloud-ai-client-setup.tsx`、`app/overlay/page.tsx`、`lib/ai-tools-mcp.ts`；engine `sync_api.rs`、`archive.rs`、`routes/data_sync_proxy.rs` 与 `server.rs` 的 `/sync/*`、`/archive/*`、`/data-sync/*` 注册与状态；`crates/screenpipe-core/src/sync/`（blob/client/crypto/device/error/keys/manager/service/mod 与 `connections/sync.rs`、`memories/sync.rs`、`pipes/sync.rs`）；`crates/screenpipe-connect/src/remote_sync.rs`；MCP 工具 `synced-devices`、`search-synced-content`（`packages/screenpipe-mcp/src/index.ts` 注册名）。本地 memories/pipes/connections 的存储与查询单列为「保留」。（FR-015–FR-017；SC-003）
- [x] T006 核对范围外消费者并写下结论：`crates/screenpipe-gateway/Cargo.toml`（已依赖 `screenpipe-telemetry-wire`、`screenpipe-sync`）是否消费 `crates/screenpipe-core` 的 sync 模块；`packages/ai-gateway` 的遥测与 Sentry。结论只有两类——「保留 crate/模块本体（记录消费者与用途）」或「本地产品内无消费者，可删接入」；不得按名称推断。（FR-014、FR-021、FR-023；SC-007）
- [x] T007 确认宽读现状（**只读**）：检查 `apps/screenpipe-app-tauri/src-tauri/src/store.rs`、`crates/screenpipe-config/src/recording.rs` 及 Settings 相关 struct 的 serde 属性，确认不存在 `deny_unknown_fields`（基线 `rg` 无命中，仍需逐类型确认），并确认 `normal`/`missing`/`corrupt`/`last-good`/`prev` 五条加载路径；同时确认 `SettingsStore.extra` 的 `#[serde(flatten)]` 与 `save()` 的整体序列化行为，以及 `remoteControlPolicy` 等非类型字段的实际存储位置（已删键可能残留并被回写，验收不要求键消失）；只记录结论，**本任务不改任何生产代码**；若发现拒绝语义，在 T011 登记为「删除前置修复」并阻塞 T021/T036/T042。（FR-018；SC-004）
- [x] T008 确认本地版行为来源：`SCREENPIPE_LOCAL_EDITION`/`SCREENPIPE_I18N_MODE` 的注入点（构建脚本/环境变量）、默认 `uiLocale: zh-CN` 的实现（`apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx:737` 的 `LOCAL_EDITION ? "zh-CN" : "system"`、`lib/i18n/provider.tsx`）、`bun run app:install:local` 与 `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run build:tauri:e2e` 流程；写明删除 `local_edition.rs`/`app_mode.rs` 后如何保住默认语言与安装行为。（FR-014、FR-020）
- [x] T009 核对 001/006 交集：对 `apps/screenpipe-app-tauri/src-tauri/src/{startup_auth.rs,activity_history.rs,server_core.rs,first_run_summary.rs,pi.rs,store.rs,workflows_runtime.rs}`、`app/providers.tsx`、`lib/hooks/use-settings.tsx`、`lib/acp-rollout.ts`、`components/settings/ai-presets.tsx`、`components/rewind/ai-presets-selector.tsx`、`components/meeting-notes/note-view.tsx`、`lib/utils/tauri.ts` 生成绑定，以及 `e2e/helpers/{app-launcher.ts,pi-conversation-harness.ts}` 与 001 在途改动、006 浏览器 mock（`lib/utils/tauri.ts` 命令 mock）做只读比对；有交集即列为协调阻塞并写入 `acceptance.md`，不修改 001/006 任何文件。（FR-021；SC-008）
  比对以 **001 实施 worktree（`local-ai-provider-foundation`）当时 `HEAD` 的已提交实现**为准，不以文件名或主 checkout 的旧文档推断；`e2e/helpers/` 由 001 的 T011 修改过，而本规格正文未列入删除面，必须显式记为「共享且不改」，不得让 U10 的 E2E 任务覆盖它。2026-11-19 `speckit-analyze` 的只读结论（store 的 `local-ai` 种子与 `aiConnections`、`use-settings.tsx` 的 `LOCAL_EDITION`/`zh-CN`、`ai-presets.tsx` 的 `useManagedPolicy`/`useUsageStatus`、生成绑定、e2e helper）可作初稿，实施时逐项复核后写入 `acceptance.md`。
- [x] T010 [P] 核对两件事并记录：①`apps/screenpipe-app-tauri/src-tauri/src/diagnostic_logs.rs`、`apps/screenpipe-app-tauri/components/share-logs-button.tsx` 与设置页是否已有**纯本地**日志访问/导出入口（打开目录/复制路径等），有则列入保留清单、其云依赖部分列入 T033 删除面，无则不做新功能；②`packages/sdk/`、`packages/cli/screenpipe/` 的遥测持久化事实（`posthog-js`、`@sentry/*` 版本、键名、重放路径），无法确认的标 blocked。（FR-008、FR-005；R6/R11）
- [x] T011 U0 出口门：把 T002–T010 的结论汇总进 `acceptance.md`，冻结三张清单；未取得清单、宽读结论或范围外消费者结论时不得开始删代码，缺口按 blocked 记录并回报。若 T007 报告存在拒绝未知字段的语义，在此登记一个**独立的前置修复变更**（最小宽读修复，不属 U0 只读范围），它必须先完成才能执行 T021/T036/T042 中的字段删除。（FR-001–FR-018 前置；SC-001–SC-007）
  出口门另有两项硬条件：①**保留功能的 flag 处置决定**已经记录并经用户确认（至少覆盖 ACP、Workflows、experimental、card-ask、pipe advisories）；删除 PostHog 不得让这些入口静默消失，也不得在未确认的情况下自行新增本地开关或直接删除 hook；②**001 交集结论**（T009）已写入 `acceptance.md`，明确列出共享文件、「只删 007 目标分支」的边界与需要重跑的 001 回归。任一项缺失，U1–U10 不得开始。
  **U0 冻结补充（实施时强制）**——用户 2026-11-19 确认 flag 处置：ACP 与 Workflows **本地化恒开**（删 flag 读取，恒 true）、experimental **随统计删除**、card-ask/model-upsell/cloud-agent/pipe-advisories **全部删除**。以下 U0 发现的归属缺口并入既有任务，不新增编号：**T012** 还须删除 `packages/cli/screenpipe/scripts/postinstall.sh` 的 PostHog 上报（`:113-208`）；**T014/T018** 须覆盖 MCP `src/qualified-value.ts`、`src/call-observation.ts` 向 `/internal/telemetry/*` 的发送；**T016** 不得按名删除 `analytics::env_value_truthy`（`process_priority.rs:39` 生产消费者），`routes/request_origin.rs` 归属并入 T018；**T018** 同变更删除 `mcp_call.rs` 与其 `lib.rs:71` 声明；**T020** 删除 `bin:809-810` 的 `TelemetryContext` 本地 panic 归因；**T024** 处理无调用者的 `isTelemetryDisabledByEnv` 生成绑定；**T027** 必须覆盖 lib 下其余 posthog/flag 模块（按上表处置，另含 `use-announcement.tsx`、`announcements.ts`、`i18n/rollout-sync.tsx`、`first-run/telemetry.ts` 等）；**T033/T058** 复核 `components/onboarding/engine-startup.tsx`、`app/overlay/page.tsx` 的 `/api/logs` 直传链与 `engine/cli/diagnose.rs` 上传链；**T035** 同变更清除 `auth_token.rs:125,126,130,133` 与 `commands.rs:1197-1198`，`components/onboarding/acquisition-step.tsx` 归 T027/T035；**T036/T037** 同变更处理 `components/desktop-remote-control.tsx` 与 `lib/utils/validation.ts:75-126`；**T042** 删除 `AIPreset.enterpriseManaged` 并同步 001 的两个测试；**T054** 保留 `connections::sync.rs` 的本地 OAuth/连接消费者（`crates/screenpipe-connect/src/oauth.rs` 等），只删同步专属部分。B15（全量命中逐行分类）改由各任务在删除时用 `rg` 逐文件核实，不在 U0 预先穷举。

## Phase 2: U1 — JS 独立入口：wrapper、安装、SDK、MCP（US2）

**Goal**: 删除 npm CLI wrapper/安装统计、SDK 默认统计与 Sentry、MCP Sentry 初始化（FR-004、FR-005、FR-006）。
**Independent Test**: 三个包各自测试/类型通过；旧 `telemetry:true`、旧环境变量不产生任何请求；命令转发、退出码、信号、安装流程、工具错误与认证不变。
**Dependencies**: T011。T012/T013/T014 分属不同包可并行；T014 与 T056 共享 `packages/screenpipe-mcp/src/index.ts`，必须 U1 先于 U9。

- [x] T012 [P] [US2] 在 `packages/cli/screenpipe/lib/telemetry.js`、`lib/cli.js`、`scripts/postinstall.js` 删除开始/完成统计与安装期统计调用（保留 Windows/Unix 安装分支、命令转发、退出码、信号处理），把 `lib/telemetry.test.js` 改为断言「不构造/不发送请求」；运行 `bun test packages/cli/screenpipe/lib`，确认测试数 > 0 并记录计数。（FR-004、FR-018；SC-001、SC-006）
- [x] T013 [P] [US2] 在 `packages/sdk/` 删除 `session/telemetry.js`、`session/telemetry-core.js`、`tauri/index.js` 的遥测接线、`tauri/rust/src/telemetry.rs` 与 Swift/桥接对应部分、`telemetry` 选项的类型与文档；保留录制、暂停/恢复、权限与结构化错误；运行 `cd packages/sdk && bun run test && bun run test:rust`，**并另跑** `cargo check -p screenpipe-tauri`（`test:rust` 只是根包 `cargo test --lib`，不覆盖 `tauri/rust` member）；需要示例编译时用 `SCREENPIPE_RUN_NATIVE_EXAMPLE_BUILDS=1`，`skip` 记 skip、不记通过，构建工具不可用记 blocked；Rust 桥接签名变更记入破坏性变更清单。（FR-005、FR-018；SC-001、SC-006）
- [x] T014 [P] [US2] 在 `packages/screenpipe-mcp/src/{telemetry.ts,index.ts,http-server.ts}` 删除 Sentry init/capture/process handlers 与 `SCREENPIPE_MCP_SENTRY_DISABLED`/`SENTRY_DISABLED` 消费，保留结构化工具错误、本地日志、访问认证与查询范围；调用点清除后从 `package.json` 移除 `@sentry/node`；本任务**不动**同步/设备工具（归 T056）；运行 `cd packages/screenpipe-mcp && bun run test && bun run typecheck`。（FR-006；SC-001、SC-006）
- [x] T015 [US2] U1 退出验证：确认三个包无遗留发送器、旧选项/环境变量无副作用，把命令、退出码、用例数与 `rg` 证据写入 `acceptance.md`「CLI wrapper」「SDK」「MCP」条目。（FR-004–FR-006；SC-001）

## Phase 3: U2 — Engine/CLI 发送器（US2）

**Goal**: 删除独立 engine 与 CLI 的 PostHog/Sentry 发送、qualified-value 统计、周期上报与 `/internal/telemetry`（FR-003、FR-007 的 engine 部分）。
**Independent Test**: `cargo test -p screenpipe-engine`、`cargo test -p screenpipe-config` 通过；engine 启动/录制/退出无待上报任务；本地 panic、health 与资源采样文件保留；旧 `analytics_enabled` 配置仍能启动。
**Dependencies**: T011。与 U1 无共享文件，可并行。T016/T017 必须保留 `telemetry_disabled_by_env()` 与 `TelemetryContext` 的符号（桌面 `main.rs` 仍在用），最终删除分别归 T042、T048——不得为编译通过保留发送型 shim。

- [x] T016 [US2] 在 `crates/screenpipe-engine/src/analytics.rs` 删除 AnalyticsManager、PostHog client 构造、capture/identify、Sentry helper 与相关 env 解析；**仅保留** `telemetry_disabled_by_env()` 这一纯环境读取函数（不构造客户端、不发送），并在 `acceptance.md` 标注其删除归属 T042；**同一变更**删除桌面侧已删符号的全部调用：`apps/screenpipe-app-tauri/src-tauri/src/server_core.rs` 的 `analytics::init(config.analytics_enabled)`（约 :378）与 `analytics::capture_event_nonblocking("pipe_scheduled_run", props)`（约 :919——**只删这一行统计调用，保留其后的 Pipe 产物注册逻辑**），以及 `apps/screenpipe-app-tauri/src-tauri/src/enterprise/managed_settings.rs` 的同名调用（该文件在 T048 整体删除，此处只去掉已删符号的引用）。（FR-003、FR-007）
- [x] T017 [US2] 在 `crates/screenpipe-engine/src/{telemetry_reporting.rs,telemetry_tasks.rs}` 删除网络上报与调度部分，保留确有纯本地消费者的小时/健康快照逻辑并逐项记录；`lib.rs` 的 `pub mod telemetry_reporting` / `mod telemetry_tasks` 声明**只在最后一个消费者消失后**同变更删除——`RESOURCE_DIAGNOSTIC_REPORT_INTERVAL`/`DESKTOP_DIAGNOSTIC_REPORT_INTERVAL` 仍被 `bin/screenpipe-engine.rs:1072` 与桌面 `server_core.rs:654/672` 使用，故本任务保留模块与这两个常量，最终接线清理与声明删除归 T019 同变更。`telemetry_context.rs` 本轮**不删**（`apps/screenpipe-app-tauri/src-tauri/src/main.rs` 的 Sentry scope 仍消费它），其模块声明与文件随 T048 删除。（FR-003）
- [x] T018 [US2] 在 `crates/screenpipe-engine/src/routes/internal_telemetry.rs` 删除路由文件并从 `server.rs` 移除注册；删除 `server.rs` 的 API 使用计数/合格值统计，以及 `resource_monitor` 之外各处的 capture 调用：`sleep_monitor.rs`、`piggyback_telemetry.rs`、`semantic_worker.rs`、`meeting_watcher/`、`connections_api.rs`、`routes/search.rs`、`routes/activity_summary.rs`——只删统计调用，保留各自业务逻辑。（FR-003、FR-010；SC-001）
- [x] T019 [US2] 在 `crates/screenpipe-engine/src/resource_monitor.rs` 删除 `posthog_client`/`send_to_posthog`/Sentry capture 与纯上报属性；**保留** `ResourceMonitor`（含 `ResourceTelemetryReporter` 别名指向的本地测量结构）、本地 snapshot、`SAVE_RESOURCE_USAGE`、restart signal、health 与采样节奏；**同一变更**清理该符号的全部接线：`crates/screenpipe-engine/src/lib.rs` 的 re-export、`bin/screenpipe-engine.rs` 中 `ResourceTelemetryReporter::new(config.analytics_enabled)` 及 `RESOURCE_DIAGNOSTIC_REPORT_INTERVAL` 的使用，以及桌面 `apps/screenpipe-app-tauri/src-tauri/src/server_core.rs:651-672` 的 reporter 构造、`start_monitoring`、`diagnostic_shutdown`/`diagnostic_report_interval` 赋值和 `:1148` 的 `diagnostic_shutdown.flush().await`——本地测量与 `SCServer` 仍需要的 shutdown handle/health 保留，只去掉依赖已删符号与远程上报间隔的部分；桌面侧改动若与 T016 同一变更无法编译通过，记 blocked 并在 `acceptance.md` 说明缺口。（FR-003、FR-020）
- [x] T020 [US2] 在 `crates/screenpipe-engine/src/bin/screenpipe-engine.rs` 删除 Sentry init/tracing layer/scope、analytics init、`TelemetryContext::from_env()` 及其 scope 注入、macOS 版本统计、resource report interval 与启动遥测横幅；保留 panic→`last-panic.log` 与本地日志；调用点清除后从 `crates/screenpipe-engine/Cargo.toml` 移除 `sentry`，不动仍被其他功能使用的 `reqwest` 等依赖。（FR-003、FR-007、FR-023）
- [x] T021 [US2] 在 `crates/screenpipe-engine/src/cli/mod.rs`、`crates/screenpipe-engine/src/recording_config.rs`、`crates/screenpipe-config/src/recording.rs` 删除 `--disable-telemetry` 参数、`analytics_enabled` 的读取与序列化消费、帮助文本与横幅中的遥测描述；**前置**：T007 已确认宽读，或 T011 登记的前置修复已完成；**若桌面 `store.rs`/`server_core.rs`/`acquisition_handoff.rs`/`enterprise/managed_settings.rs` 仍读取该字段**，则保留字段定义并只删读取方，字段最终删除与最后调用点并入 T042。（FR-003、FR-018；SC-006）
- [x] T022 [US2] U2 退出验证：运行 `cargo test -p screenpipe-engine && cargo test -p screenpipe-config`；因 T016/T019 已修改 `src-tauri/src/server_core.rs`，**必须**再走官方入口 `cd apps/screenpipe-app-tauri && bun run test:tauri analytics`（或相邻模块过滤，记录实际过滤与命中数）编译并测试桌面侧；队列或 sccache 不可用时记 blocked 并停止，绝不裸跑 Tauri/Cargo。另用含 `analytics_enabled: true` 的旧配置冷启动 engine（宽读、不发送）；确认 `/health` 与本地面板正常、无待上报任务；结果写入 `acceptance.md`「engine」条目。（FR-003；SC-001、SC-004）

## Phase 4: U3 — 桌面原生统计与崩溃（US2）

**Goal**: 删除桌面原生 AnalyticsManager、Sentry guard/plugin/tracing layer 与统计命令（FR-002、FR-007 的桌面部分）。
**Independent Test**: 原生测试通过；启动、panic、health 本地记录可用；无 Sentry 初始化与 PostHog/attribution 请求。
**Dependencies**: T011；与 U2 串行（`main.rs` 依赖 engine 侧符号，T016 已保留它们）。

- [x] T023 [US2] 删除 `apps/screenpipe-app-tauri/src-tauri/src/analytics.rs`，并**在同一变更**清除全仓 `AnalyticsManager`/`Attribution`/`set_consent` 调用点：`main.rs`（guard/plugin/tracing layer/`configure_scope`、`start_analytics`、`analyticsId` 注入、`set_consent` 与两处 `try_state`）、`commands.rs` 与 `commands/native_actions.rs`、`health.rs`、`tray.rs`、`shortcuts.rs`、`storage_migration.rs`、`engine_events/permission.rs`、`overlay_health.rs`、`notifications/workflow.rs`、`activity_history.rs`、`first_run_summary.rs`、`enterprise/managed_settings.rs`（该模块的账号分支删除仍归 T041/T043，这里只去遥测调用；`enterprise_sync::configure_telemetry_context` 的调用保留到 T048，但其 Sentry 部分随本任务去除）；从 `Cargo.toml` 移除 `sentry`、`tauri-plugin-sentry`；保留本地 crash log、`last-panic.log`、health 与错误呈现，不改 WebView 初始化顺序与各文件的其他行为。（FR-002、FR-007、FR-023；SC-001）
- [x] T024 [US2] 在 `apps/screenpipe-app-tauri/src-tauri/src/{commands.rs,server_core.rs}` 删除 `is_telemetry_disabled_by_env` 命令、analytics/consent/attribution 命令与相关事件（`AnalyticsManager` 状态查询已由 T023 清除，本任务只处理命令/事件注册）；**不保留** no-op 或固定返回值；同变更内删除 `apps/screenpipe-app-tauri/lib/utils/tauri.ts` 生成绑定与前端调用点（与 `lib/telemetry-env.ts` 及 T027 的对应改动同一变更，保证编译闭环）。（FR-002、FR-018；SC-006）
  说明：`commands.rs`/`server_core.rs` 的命令删除与 `apps/screenpipe-app-tauri/lib/utils/tauri.ts` 生成绑定、前端调用点、以及 `lib/telemetry-env.ts` 的消费方**必须在本任务同一变更内完成**，不得推迟到 U4；否则 U3 结束时不满足「全仓可编译」。
- [x] T025 [US2] U3 退出验证：运行 `cd apps/screenpipe-app-tauri && bun run test:tauri analytics`（命中 0 项时改跑相邻模块过滤或整包并记录）；本地版启动、制造 panic、读 `/health` 与 `last-panic.log`；确认无 Sentry 初始化；前端 typecheck 不在此任务（命令与前端调用已在 T024 同变更闭合，typecheck 由 T031 覆盖）；结果写入 `acceptance.md`「原生」条目。（FR-002、FR-007；SC-001）

## Phase 5: U4 — WebView 统计、flag 与商业入口（US2/US1）

**Goal**: 删除 WebView 的 PostHog/flag/Sentry 与商业营销入口（FR-001、FR-010、FR-013 前端部分）。
**Independent Test**: `bun run test`、`bun run typecheck` 通过；冷启动、设置、引导、时间线、Chat 无 posthog/flag/identify/Sentry/usage/referral 调用；本阶段删除的统计、flag 与营销入口不再出现。完整首启（无登录/升级/同步/企业入口）由 T063 在 U9 之后验收，本阶段不据此判定。
**Dependencies**: U3 完成命令绑定闭环（T024/T027 同变更）；与 U7 共享 settings/首启组件，U4 先于 U7。

- [x] T026 [US2] 在 `apps/screenpipe-app-tauri/app/providers.tsx` 移除 PostHog init/provider、缓存 opt-in/out、`resolveTelemetryDisabledByEnv` 与 flag 初始化；保留应用 Provider 树、本地状态与错误边界。（FR-001、FR-010）
- [x] T027 [US2] 删除 `apps/screenpipe-app-tauri/lib/analytics/**`、`lib/analytics-id.ts`、`lib/telemetry-env.ts`（含 `lib/telemetry-env.test.ts`；若 T024 已在同一变更内删除则此处只做确认）、`lib/feature-flag-refresh.ts`；用 `rg` 清除 **`components/**`、`app/**`、`lib/**`** 中 `posthog.*`、`useFeatureFlagEnabled`、`useActiveFeatureFlags`、`Sentry.init/close` 与商业事件属性；逐项确认 UI 行为不变；同步完成 T024 的前端调用点闭合。（FR-001、FR-010）
  **`lib/**` 不得遗漏**：`lib/acp-rollout.ts`、`lib/workflows/rollout.ts`、`lib/experimental-features.ts`、`lib/card-ask-provider.tsx`、`lib/hooks/use-card-ask.tsx`、`lib/hooks/use-model-upsell-gating.ts`、`lib/cloud-agent-rollout.ts` 都直接导入 `posthog-js/react`。每个消费者按 T011 的记录结论处理：零售卖功能随商业门控删除；保留功能改为确定的本地策略并补行为测试（断言可见/不可见，而不是只断源码字符串）。**不得**只删 hook 调用而让入口恒为 `false`——`useFeatureFlagEnabled` 在无 provider 时返回未初始化单例，`undefined !== true` 会让 ACP、Workflows 等入口静默消失；也**不得**未经 T011 决定就新增本地开关或删除 ACP 入口。修改后必须补跑 `lib/acp-rollout.test.ts` 与受影响组件的既有测试，并记录实际用例数。（FR-001、FR-010、FR-013；SC-001、SC-002、SC-006）
- [x] T028 [US2] 在 `apps/screenpipe-app-tauri/components/settings/privacy-section.tsx`、`components/settings/recording-settings.tsx` 移除遥测开关与统计/重启分支，保留 PII、API key、权限与录制设置；文案不再出现遥测/统计字样。（FR-001、FR-018）
- [x] T029 [US1] 删除商业入口前端面：`apps/screenpipe-app-tauri/components/settings/{referral-card.tsx,business-upgrade-card.tsx,account-plan-options.tsx,team-section.tsx,usage-section.tsx}`、`components/chat/standalone/{upgrade-quota-banner.tsx,free-plan-wall.tsx}` 及其引用点与测试；`components/usage/usage-popover.tsx` **只删**托管额度分支（`UsageLimitsPanel`、hosted 查询、升级按钮），**保留** `ContextUsagePanel` 的本地上下文用量显示；**保留** `components/usage/{context-usage-panel.tsx,usage-meter.tsx}`、`lib/chat/context-usage.ts` 与离线说明、权限引导、本地帮助。本任务只负责前端营销与托管额度入口；`lib/app-entitlement.ts`、`components/app-entitlement-gate.tsx`、`use-usage-status` 的调用面归 T045。（FR-013；SC-002）
- [x] T030 [US2] 调用点清除后从 `apps/screenpipe-app-tauri/package.json` 移除 `posthog-js`、`@sentry/react`，用 `bun install` 更新 `bun.lock`，并清理相关测试 mock 与空模块。（FR-023；SC-007）
- [x] T031 [US2] U4 退出验证：运行 `cd apps/screenpipe-app-tauri && bun run test && bun run typecheck`；用浏览器 mock 与本地版 WebView 做冷启动/设置/引导/时间线/Chat 冒烟，附改前改后截图或 ASCII；确认无统计/商业请求、Chat 的本地上下文用量显示仍可用；结果写入 `acceptance.md`「前端」条目。完整 US1/SC-002（无登录/同步/企业入口）留给 T063，本任务不据此判定。（FR-001、FR-010、FR-013；SC-001）
  **复验责任**：T045 删除 usage 调用后，由 T046 重跑本任务受影响的前端检查和请求观察，追加实际版本、命令与结果，满足原标准后再关闭 T031；保留下面的历史部分通过记录。
  **实施记录（2026-11-20，提交 `76488be82`）**：U4 删除面与全部冒烟已通过；「无商业请求」未满足（应用仍请求 `api.screenpipe.com/v1/usage`，调用面归 T045），故保持未勾选，T045 删除后复验再勾选。
  **复验关闭（2026-11-20，T046，基线 `70530d35e`）**：usage 调用面随 T045 删除，T046 在旧 fixture 冷启动实例上复核——应用日志对 `api.screenpipe.com|/v1/usage|referral|checkout|posthog|sentry` 命中 0，进程 socket 全为本地 API；`TZ=UTC bun run test` exit 0（6320 passed / 1 skipped）、`bun run typecheck` exit 0、`chat-context-usage-providers` E2E 3 passing。原标准满足，关闭。

## Phase 6: U5 — 客服日志与反馈上传链（US2）

**Goal**: 整链删除客服日志轮询、手动反馈上传与云脱敏，保留本地诊断（FR-008）。
**Independent Test**: 相关原生测试通过；旧请求/任务/重启不产生网络；本地日志目录可访问、health/last-panic 正常。
**Dependencies**: T011；`main.rs` 注册串行于 U3→U5→U6。

- [x] T032 [US2] 删除 `apps/screenpipe-app-tauri/src-tauri/src/remote_support_logs.rs` 与 `main.rs:2576` 注册；删除 `remote-support-log-status` 事件与 `apps/screenpipe-app-tauri/components/settings/remote-support-logs-card.tsx`（含其测试）及 `privacy-section.tsx` 中的入口。（FR-008）
- [x] T033 [US2] 删除 `apps/screenpipe-app-tauri/src-tauri/src/feedback_upload.rs` 与 `feedback-upload-completed` 事件；`components/share-logs-button.tsx` 改为纯本地行为（按 T010 结论：打开日志目录/复制路径），文案不出现「上传/保持 App 运行」；`feedback_redact.rs` 移除 Tinfoil/enclave 与云脱敏分支，仅当本地文本脱敏仍被本地诊断使用时保留；**不新增** `prepare_*`/`save_*` 导出流程、不上传、不云处理。（FR-008、FR-018）
  **实施记录（2026-11-20，提交见本任务 commit）**：T010 结论为「无纯本地日志入口 → 不新增打开目录/复制路径 → 整体删除入口」，故 `share-logs-button.tsx` 连同 `feedback-dialog`/`feedback-store`/调用面整体删除，而非改写为本地按钮；`engine-startup.tsx` 既有本地 "Logs" 按钮保留。`feedback_redact.rs` 云分支仅保留 A06 Workflow 训练贡献的严格脱敏（范围外例外，T058 分类）。`cli/diagnose.rs` 上传链改为纯本地 bundle。证据见 `acceptance.md` §10。
- [x] T034 [US2] U5 退出验证：`apps/screenpipe-app-tauri/src-tauri/src/diagnostic_logs.rs` 保持不变（收集/轮转/大小/隐私约束）；运行 `cd apps/screenpipe-app-tauri && bun run test:tauri remote_support_logs`、`... feedback`、`... diagnostic`（命中 0 项时整包并记录）；用旧请求/任务状态 fixture 启动确认不轮询、不上传；结果写入 `acceptance.md`「客服/反馈」条目。（FR-008、FR-020；SC-001）
  **实施记录（2026-11-20）**：三项过滤器均 exit 0（remote_support_logs 0 命中/1529 filtered、feedback 8 passed/1 ignored、diagnostic 42 passed），另加 `remote_log_collection` 4 passed 验证旧字段可加载且无消费者；`diagnostic_logs.rs` 核心约束未变（仅 T033 迁入只读迁移 helper 并删除死函数）。**整包补跑已完成**：`bun run test:tauri` → exit 101，1507 passed / 9 failed / 13 ignored，9 项失败均不在 U5 删除面，逐项分类见 `acceptance.md` §10（含 Master-2 既有 `2f45a66d8`/`6d12203db` 归因与计时/本机工具类失败）。**启动验证补齐（基线 `5651da89e`）**：复用 T038 隔离本地版启动，fixture 注入旧同意态 `remoteLogCollectionEnabled=true`+`user_fixture_t038`，应用正常启动，日志无 remote support/feedback 活动、socket 采样仅 loopback、无外发；生产实例未受影响。证据见 `acceptance.md` §10 T034 末条。

## Phase 7: U6 — Acquisition 与远控策略（US3）

**Goal**: 删除 acquisition handoff 与 `remoteControlPolicy`/`remoteControlPreferences` 的解析与消费（FR-009、FR-011）。
**Independent Test**: 旧 claim/策略快照加载成功且不复活任何功能；本地通知与设置保存可用；无 claim/bind/cancel/watch 请求。
**Dependencies**: T011；U3/U5 已不再依赖 analytics consent；与 U7 共享 `store.rs`，U6 先于 U7。

- [x] T035 [US3] 删除 `apps/screenpipe-app-tauri/src-tauri/src/acquisition_handoff.rs` 与 `main.rs` 注册；无 tombstone、无自动 cancel、无一次性远程解除；同时移除其 `telemetry_disabled_by_env()` 调用（计入 T042 的最后调用点核对）。（FR-009；SC-001）
  **实施记录（2026-11-20）**：`git rm acquisition_handoff.rs`（1019 行）并删除 `main.rs` 的 `mod`/`spawn`；`auth_token.rs` 删除 retire/wake 与 subject 比较，账号变化判定改为本地 `auth_token::token_subject`（新增 1 个单测覆盖形状检查）；`rg` 证明 `acquisition_handoff` 在 `apps/crates/scripts/packages` NO_MATCH、桌面端无 `telemetry_disabled_by_env` 消费者（符号本体归 T042）；旧 Keychain/tombstone 文件不读取不删除。`bun run test:tauri auth_token::tests::extracts_only_user_subject` → exit 0，1 passed/1515 filtered。`components/onboarding/acquisition-step.tsx` 经核对仅写本地 `acquisitionSource`，无外发与远端解除，保留待 UX 决策。证据见 `acceptance.md` §11。
- [x] T036 [US3] 在 `apps/screenpipe-app-tauri/src-tauri/src/store.rs` 删除 `remoteControlPolicy`/`remoteControlPreferences` 字段与 last-good/prev 相关处理（**前置**：T007 已确认宽读，或 T011 登记的前置修复已完成）；其余本地设置按原样保留，不整体强开、不写迁移标记；保持宽读。（FR-011、FR-018；SC-004）
  **实施记录（2026-11-20）**：删除 `SettingsStore::default()` 的两键 seed（`extra: Default::default()`）与 `to_recording_settings()` 的 schemaVersion==1 emergency force-off 整块；`extra` 宽读保留、旧键不主动清除/不迁移，last-good/prev 通用快照机制未动。删除 2 个纯远控测试，裁剪另 3 个用例的 remote 断言（保留本地恒开/managed 覆盖）。`bun run test:tauri store::tests` → exit 0，101 passed/0 failed。前端消费（`lib/desktop-remote-control.ts`、validation/use-settings/设置 UI）归 T037。证据见 `acceptance.md` §11。
- [x] T037 [US3] 删除 `apps/screenpipe-app-tauri/lib/desktop-remote-control.ts` 及 `lib/hooks/use-settings.tsx` 中的远控 patch/订阅/自动更新强制；保留本地设置保存、`store://change` 与用户修改能力。（FR-011）
  **实施记录（2026-11-20）**：`git rm desktop-remote-control.ts`（682 行）及其测试（477 行）；AEC 本地能力迁至新 `lib/aec-mode.ts`（`AecMode`/`normalizeAecModeForPlatform`/`getAecModeSettings`）并新增 2 例测试；`recording-settings` 直接保存本地 AEC、去掉 remote 禁用/提示，`general-settings` 去掉 autoUpdate 强制，`use-settings` 删除远控类型/默认/归一化与 legacy 键迁移，`validation.ts` 删除远控 schema（保留本地 aecMode 枚举）；默认设置测试剪除 remote 断言并改名。命令：typecheck exit 0；定向 vitest 2 files/3 tests；默认设置组 7 files/24 tests；`TZ=UTC bun run test` exit 0（601 files passed / 1 skipped，6650 tests passed / 1 skipped）。`rg` 无远控残留。启动/快照验证归 T038。证据见 `acceptance.md` §11。
- [x] T038 [US3] U6 退出验证：运行 `cd apps/screenpipe-app-tauri && bun run test:tauri acquisition_handoff`、`... store`、`... notifications`（命中 0 项时整包并记录）；用含旧策略的 store 与 last-good/prev 快照启动，确认加载成功、字段被忽略、本地 `/notify` 与通知可用；结果写入 `acceptance.md`「acquisition/策略」条目。（FR-009、FR-011；SC-001、SC-004）
  **实施记录（2026-11-20，基线 `5651da89e`）**：过滤器 store::tests 102 passed（含新增 `legacy_remote_policy_is_ignored_and_preserved`）、notifications 107 passed、acquisition_handoff 0 命中/1515 filtered；0 命中后整包曾跑 exit 101，1492 passed/9 failed/13 ignored（失败同 §10 T034 基线组，未归因本分支）。隔离本地版 dev 启动（官方脚本 + `TAURI_CONFIG` 标识符覆盖以避开已安装实例的单实例 socket）验证：空 store 首启 `/notify` 200 且通知落盘；停机注入旧 policy/preferences/semanticContextPreference/remoteLogCollection 字段与 last-good/prev 后重启成功，旧键原样保留、本地 `filterMusic=true`/`aecMode=screenpipe` 未被强制改写、`/notify` 再次可用；日志无远控/客服活动，socket 采样仅 loopback。发现 dev 隔离不覆盖单实例 identifier 的上游缺口（未带覆盖时 dev 交给生产实例后退出，未写数据），未修改工作树修复。证据见 `acceptance.md` §11 T038。

## Phase 8: U7 — 产品门禁与商业状态（US3/US1）

**Goal**: 删除产品登录、entitlement/paywall/trial、credits/usage 与 `activitiesQuotaPause` 对本地能力的全部判定，策略精简为纯本地（FR-012）。
**Independent Test**: 无账号、零 credits、过期 token、旧 pause/paywall fixture 下可录制、查询、用 Provider；无 usage/credits/checkout 请求；OS 授权、暂停/过滤、PII、API 认证不变。
**Dependencies**: U4（settings/首启组件）、U6（`store.rs`）完成；001 若触及同文件先按 T009 结论处理。

- [x] T039 [US3] 删除 `apps/screenpipe-app-tauri/src-tauri/src/startup_auth.rs`；在 `main.rs`、`health.rs`、`window/show.rs`、`tray.rs`（含 `cloud_subscribed`/`subscription_plan` 菜单分支）、`shortcuts.rs` 移除认证状态读取与门禁分支（含 `main.rs:782/791` 对 `telemetry_disabled_by_env()` 的使用），启动不再依赖任何产品状态；**同一变更**清除 `recording.rs`（`AuthenticationStatus` 状态读取与门禁参数，约 12 处）与 `config.rs`（`DeferredAccountStart`）对 `startup_auth` 的引用，不得留下悬空类型。（FR-012；SC-002）
  **实施记录（2026-11-20，基线 `2a268ec4a`）**：`git rm startup_auth.rs`（554 行，认证解析/刷新/DeferredAccountStart/env）；`main.rs` 删模块与 bootstrap、start_server 的 defer/resume；`recording.rs` 删 AuthenticationStatus 参数与 try_state 读取、deferred 字段与 resume 函数及 7 个测试（保留本地/跳过引导早退）；`commands.rs`/`config.rs` 清理调用与断言；`window/show.rs` 删 trial 重定向、`shortcuts.rs` 删 trial 抑制、`tray.rs` 删 trial/plan/cloud 菜单与 upgrade 事件。`bun run test:tauri recording` → exit 0，118 passed/1377 filtered；`rg` 对 startup_auth/AuthenticationStatus/DeferredAccountStart 及 tray plan 符号均 NO_MATCH。原文 `main.rs:782/791 telemetry_disabled_by_env` 经核在当前基线不存在（T035 后桌面 0 消费）。证据见 `acceptance.md` §12。
- [x] T040 [US3] 在 `apps/screenpipe-app-tauri/src-tauri/src/recording.rs` 把 `recording_access_policy`/`server_access_policy` 精简为纯本地判断（OS 权限、暂停/过滤、用户设置、磁盘/完整性）；删除 consumer login、trial、`has_verified_local_plan`、企业授权与 dev bypass 中的产品资格部分；删除 `history_access_restricted` 的 24h 产品限制；**同一变更**移除本文件对 `crate::app_mode::for_settings` 的读取（策略改为纯本地；`app_mode.rs` 本体由 T048 删除）；不得顺带放宽任何本地保护。（FR-012、FR-020；SC-005）
  **实施记录（2026-11-20，基线 `918331952`）**：`recording.rs` 删除六个产品资格函数（trial/plan/企业授权/dev bypass），启动路径改为 `set_capture_intent(true)`（仍受 `capture_paused`/`is_active` 折算）；删除 24h 历史 `refresh_history_access_policy`/`history_access_restricted` 与对应 `app_mode::for_settings` 读取，`history_access` 保留为恒 unrestricted 的 engine 策略；`commands.rs`/`activity_history.rs`/`health.rs`/`search_only.rs`/`storage_migration.rs`/`main.rs` 清理调用面，`activity_history` 直接返回请求区间；删 11 个产品策略测试。`bun run test:tauri recording` → exit 0，107 passed/1372 filtered；`... activity_history` → 36 passed；`... health` → 134 passed/1 已知基线失败（tooltip 长度，T038 同项）。本地权限/暂停/磁盘/完整性路径未改；`is_history_access_restricted` 命令与前端消费者残留归 T045。证据见 `acceptance.md` §12。
- [x] T041 [US3] 在 `apps/screenpipe-app-tauri/src-tauri/src/activity_history.rs` 删除 `activitiesQuotaPause` 与 allowance 调用（含 `quota_context()` 对 `user.entitlement`/`credits_balance`/`plan` 的组装），保留活动历史生成与本地保存；同一变更移除对 `crate::app_mode::for_settings` 的读取（约 :559）；不自动补生成、不重放旧任务。（FR-012）
  **实施记录（2026-11-20，基线 `d238b9be0`）**：`git rm activity_history/quota.rs`（205 行）与 `QuotaPause` 测试；`activity_history.rs` 删 quota_context/write/clear/pause 辅助与 generate/调度调用，调度只看 `activitiesNextRunAt`；前端同步删 activities-settings 的 allowance 提示/重试按钮与 `activitiesQuotaPause` 类型及 2 个测试。`bun run test:tauri activity_history` → exit 0，29 passed；activities-settings vitest 2 passed；`bun run typecheck` exit 0。`app_mode::for_settings` 已在 T040 清除，本文件 NO_MATCH。证据见 `acceptance.md` §12。
- [x] T042 [US3] 在 `apps/screenpipe-app-tauri/src-tauri/src/store.rs` **逐字段**删除已无消费者的 entitlement/credits/usage/allowance、trial/paywall 字段与相关默认/序列化（**`user` 容器本身不整体删除**：`auth_token.rs`、`workflows_runtime.rs`、`updates.rs`、`oauth.rs` 仍读取 `user.token`/`user.id` 等；`device_id` 与 `data_sync.rs`/`sync.rs` 使用的子字段也保留，按 U0 清单逐个判定；**前置**：T007 已确认宽读，或 T011 登记的前置修复已完成）；**同一变更内**删除共享符号的最后调用点与定义：`telemetry_disabled_by_env()`（调用者应已由 T023/T024/T035/T039 清除）与 `analytics_enabled` 字段（若 T021 因桌面消费者保留；`enterprise/managed_settings.rs` 的读取已在 T016/T023 清除），以及本文件对 `crate::app_mode::for_settings` 的读取（约 :3205，托管判定改为纯本地；`app_mode.rs` 本体由 T048 删除），不得留下无消费者的 shim；保持宽读。（FR-012、FR-018；SC-004、SC-006）
  **字段归属补项**：`AIPreset.enterpriseManaged`（`store.rs:1870`、`lib/hooks/use-settings.tsx:122/666`）在既有清单中未明确归属，归本任务处理。001 的 T012 新装种子会写入 `enterpriseManaged: false`，T004/T019 的保真测试读取该字段；删除前先按 T009 结论确认 001 是否已合入。处理方式：从 `AIPreset` 类型与前端默认/保存路径一并移除该字段，保留其他 preset 字段与宽读行为，不保留 deprecated 写入；若 001 种子仍写该字段，改为不写（不是新增迁移或清理代码）。结论与 001 侧对应改动记入两份 `acceptance.md`。（FR-012、FR-014、FR-018）
  **实施记录（2026-11-20）**：`store.rs` 逐字段删除 plan/credits/usage/allowance 与 trial 字段（`LocalPlanPolicy`、`Credits`、`has_verified_free_plan`、`local_plan_policy`、`is_free_or_unattributed_user`、`restricts_paid_local_features`、`app_entitled_or_dev`、`User.credits/stripe_connected/stripe_account_status/cloud_subscribed/credits_balance`、`AIPreset.enterpriseManaged`、`trial_activation_*`/sentinel/marker、`max_non_template_pipes` 付费上限注入），`managed_mode` 去掉 `app_mode` 读取；同变更删除 `telemetry_disabled_by_env()`、`analytics_enabled`、`analytics_id` 及桌面侧 env 注入，engine `analytics.rs` 仅保留 `env_value_truthy`；企业 managed-settings 的 `analyticsEnabled` 策略项与测试同步移除。新增旧 store fixture 证明退役键不阻断加载且其余设置/凭据保留。`bun run test:tauri store::tests` → 87 passed / 0 failed；`cargo test -p screenpipe-config -p screenpipe-engine` → config 50 passed、engine lib 1756 passed / 10 ignored、bin 4 passed，`compaction_encoder_test` 1 failed 为本机 ffmpeg 9 不再支持 `-vsync` 的既有环境问题；`bun run typecheck` exit 0；全量 vitest 6647 passed / 1 failed（workflows-ui 时区依赖）/ 1 skipped。生成绑定 `lib/utils/tauri.ts` 未在本次再生成（会移除 T045 仍消费的命令，按 T047/T049 统一处理），已在 acceptance 记录。证据见 `acceptance.md` §12。
- [x] T043 [US3] 在 `apps/screenpipe-app-tauri/src-tauri/src/first_run_summary.rs` 删除账号分支，改为使用用户配置的 Provider（与 001 的 consent 语义协调，不自动生成），本地失败按既有本地错误处理。（FR-012、FR-020）
  **实施记录（2026-11-20，基线 HEAD `7b92b8037`）**：账号分支已由 T042 在同一文件删除（`trial_activation_dev_force_enabled`/`has_cloud_auth`/`dev_summary`），本任务复核确认 `tick()` 只经 `activity_history::run_background_pi(..., selected_preset_key=None, ...)` 生成；该入口由 `provider_config` 选择用户配置的默认/首个 preset，新装默认种子预设为空 `url`/`model`，返回 `"No AI model is configured"` 本地错误，沿用既有 writing + 60s 延迟重试，不自动挑模型、不回退产品托管推理。新增回归 `activity_history::tests::an_unconfigured_default_preset_is_refused_instead_of_generated` 锁定「未配置 → 拒绝而非生成」；在 `first_run_summary.rs` 生成调用处补中文注释说明该边界。`bun run test:tauri activity_history` → **exit 0，31 passed**（+1）；`... first_run_summary` → **exit 0，5 passed**。与 001 的 consent 语义协调：沿用 001 已定「首启未配置不承诺自动生成、保留 writing/延迟重试、不添加 Cloud fallback」；本工作树未合入 001，故不新增 consent UI 或选择规则。证据见 `acceptance.md` §12。
- [x] T044 [US3] 在 `apps/screenpipe-app-tauri/src-tauri/src/local_edition.rs` 删除 `personal_access`/`personal_access_for_app` 与 `SCREENPIPE_DISABLE_TELEMETRY` 注入，并移除对 `crate::app_mode::for_settings`/`is_managed` 的调用，压缩为最小初始化；按 T008 结论确保默认语言（`use-settings.tsx` 的 `LOCAL_EDITION ? "zh-CN"`）、`bun run app:install:local` 与 E2E 构建行为不变。（FR-012、FR-020；SC-002）
  **实施记录（2026-11-20，基线 HEAD `22da58ff7`）**：`local_edition.rs` 压缩为仅保留 `pub(crate) const ENABLED: bool = cfg!(screenpipe_local_edition)`（34 → 7 行），删除 `personal_access`/`personal_access_for_app`/`personal_mode` 与 `app_mode::for_settings`/`is_managed` 调用及唯一测试；删除 `initialize()`（仅注入 `SCREENPIPE_DISABLE_TELEMETRY=1`）。同变更清除两处遗留注入：`main.rs` 的 `local_edition::initialize();` 调用；`dev_isolation.rs:129` 的开发隔离注入与其过期注释（`is_truthy` 注释改为中性中文）。`scripts/install-local-macos.ts` 的 `localInstallEnvironment()` 不再注入该变量，测试断言同步。按 T008 结论核对不变项：`use-settings.tsx:717` 的 `LOCAL_EDITION ? "zh-CN"` 未改；安装脚本仍注入 `SCREENPIPE_LOCAL_EDITION=1`/`SCREENPIPE_I18N_MODE=cached`；`build.rs` 的 `cfg(screenpipe_local_edition)` 与前端 `lib/local-edition.ts` 不受影响。`bun run test:tauri local_edition` → **exit 0**（编译通过，0 项匹配 / 1457 filtered）；`bun test scripts/install-local-macos.test.ts` → **12 pass / 0 fail**（该文件由 bun runner 执行，vitest 配置显式排除）。`rg personal_access|personal_access_for_app|local_edition::initialize src-tauri/src` → **NO_MATCH**。证据见 `acceptance.md` §12。
- [x] T045 [US3] 删除 `apps/screenpipe-app-tauri/lib/app-entitlement.ts`、`components/app-entitlement-gate.tsx`（含其测试）及 onboarding/first-run 中的账号与 trial 步骤；逐调用点清理 `lib/hooks/use-usage-status.tsx` 的使用面（`components/settings/{ai-presets.tsx,live-view-ai-composer.tsx}`、`components/rewind/timeline/daily-summary.tsx`、`components/meeting-notes/note-view.tsx`、`lib/workflows/access.ts`、`components/background-pipe-allowance-notifier.tsx`、`components/chat/standalone/composer-controls-row.tsx` 等；`components/settings/usage-section.tsx` 已由 T029 删除，此处只确认无残留引用）：商业额度/升级/免费墙分支删除，本地功能保留；`context-usage-panel` 依赖的 `UsageAllowanceState` 改为就近本地定义后再删除该文件与测试；**保留**本地上下文用量显示、本地 Chat/摘要/会议笔记/Workflow；保留权限引导、离线说明与本地帮助；路由与导航同步移除，不留空页链接。（FR-012、FR-013；SC-002）
  **`useManagedPolicy` 的 Provider 处置（以 T009 协调结论为准）**：`lib/hooks/use-managed-policy.tsx` 的 hook 在无 Provider 时直接 throw。U7 清 entitlement/usage 时保留仍有企业消费者的既有 Provider，不新增恒默认值 Provider 或兼容层；T047 清理 `components/settings/ai-presets.tsx`、`components/rewind/ai-presets-selector.tsx`、`components/meeting-notes/note-view.tsx` 及其他真实消费者的企业分支，再同变更删除 hook/Provider、`app/providers.tsx` 挂载及相关测试/mock，不留无 Provider 的调用。T048 复查无残留；保留 001 的本地 Provider 行为，仅在 007 的 `acceptance.md` 记录协调与相关回归，不修改 001 的规格/任务/fixtures。（FR-012、FR-014、FR-018；SC-002、SC-006）
  **实施记录（2026-11-20，基线 HEAD `6c35b239a`，`feature/local-product-cut` worktree）**：删除商业 entitlement/额度/升级/试用前端面，保留本地能力（FR-012、FR-013；SC-002）。
  - 删除 28 个文件（源/测试/1 个 E2E spec）：`lib/app-entitlement.ts`(+test)、`components/app-entitlement-gate.tsx`(+test)、`lib/hooks/use-usage-status.tsx`(+test)、`components/background-pipe-allowance-notifier.tsx`(+test)、`lib/workflows/access.ts`(+test)、`components/workflows/workflow-access.tsx`(+test)、`lib/upsell-gating.ts`(+test)、`lib/onboarding-checkout.ts`(+test)、`components/plan-expiration-notice.tsx`(+test)、`components/onboarding/login-gate.tsx`(+test)、`components/onboarding/plan-selection-step.tsx`(+test)、`components/first-run/trial-activation-paywall.tsx`(+test)、`lib/first-run/trial-activation.ts`(+test)、`lib/first-run/manual-grant-paywall.test.ts`、`e2e/specs/zz-app-entitlement-gate.spec.ts`；新增 `lib/usage-allowance.ts`（`UsageAllowanceState`/`USAGE_APPROACHING_PERCENT` 本地定义）；其余 42 个文件为改写。
  - onboarding：移除 login/plan/trial 幻灯片与 checkout 返回处理；`SLIDE_ORDER` 收敛为 acquisition/permissions/timeline/engine/recommended-setup/first-task；旧持久化步骤映射到最近本地步骤（login/welcome/intro/usecases/status/setup→permissions，plan/encrypt/read/shortcut/connect-apps/integrations/connections/first-dashboard/pipe→engine，`trial-activation*`→engine），不删除已持久化键。`FinalSetupStep` 仍接收可选 `settings.user.token`，保留 Composio/Gmail 既有授权（FR-020）。
  - first-run：`learning-banner.tsx` 删除 `TrialActivationSummaryExperience`/`TrialActivationUnlockPrompt`；`learning-window-provider.tsx` 上下文收敛为 `{learning, handoff}`；`use-learning-window.ts` 删除 `activationState` 与 paywall/checkout 状态推进，`markSummaryRendered` 仅在本地 `ready` 时收尾。
  - home 与侧栏：删除 trial 锁、年付 banner、plan 过期提示、试用摘要体验与 ChatSidebar 的 `allowedConversationId` 限制面（含 `Locked during trial` 锁图标）；`StandaloneChat` 恒常渲染。
  - `use-settings.tsx`：删除 `isLoggedInProUser`/`applyProCloudAudioDefaults`/chat preset→Opus 升级块/`getLocalPlanPolicy`/`normalizeAppUser`；`loadUser` 保存 `{...data.user, token}`；`modeKey` 只比较 `user.id`/`enterprise_account`/`entitlement.source`；`applyManagedOverrides` 与 token 推送保留。
  - 门禁组件：`app/providers.tsx` 去掉 `AppEntitlementGate` 包裹（AuthGuard/ManagedPolicyProvider 保留）；`account-section.tsx` 仅按「存在已登录云账户」的分流保留账户/同步 UI 骨架，去留由 T052 决定；`ai-presets`/`live-view-ai-composer`/`note-view`/`daily-summary`/`integrated-workflows`/`sidebar-footer` 的额度/升级/免费墙分支删除，本地 Chat/摘要/会议笔记/Workflow 保留。
  - 用量与时间线：`use-usage-status` 全调用点删除；`context-usage-panel`/`usage-meter` 改用 `lib/usage-allowance.ts`，本地上下文用量显示保留。时间线删除 24h 前端限制链（`use-timeline-cache`/`use-timeline-store`/`use-timeline-data`/`timeline.tsx`/`timeline-controls`、`activity-ledger`）：`saveFramesToCache`/`loadCachedFrames` 去掉 restricted 参数，`activityRangePresets()`/`isActivityCalendarDateDisabled()`/`effectiveActivityRange()` 去掉账号/套餐分支；`is_history_access_restricted` 命令（T040 残留）删除，`lib/utils/tauri.ts` 手移除该命令与已不存在的 `trialActivationFreshInstall` 字段，`e2e/local-edition.e2e.ts` 删除对应断言；完整绑定再生成仍归 T047/T049（T042 结论）。
  - `useManagedPolicy` 处置：按本任务既定结论保留既有 Provider 与 `useEnterprisePolicyRuntime`，`lib/hooks/use-managed-policy.tsx` 未改；未新增恒默认值 Provider/兼容层，`ai-presets` 等处的企业消费者留给 T047 清理后再同变更删除。
  - 测试：删除已删模块的对应测试；`app/onboarding/page.test.tsx` 重写为本地流程（旧 login/plan/trial 步骤映射、managed 跳过 acquisition、hidden enterprise 完成、无 plan 入口）；`use-timeline-cache`/`timeline-controls`/`activity-ledger`/`meeting-chat-*`/`learning-*`/`daily-summary`/`chat-sidebar-archive-all` 测试改为本地语义（配额错误只保留本地文案，不渲染升级入口/外链）。
  - 命令与结果：`bun run typecheck` → **exit 0**。定向 vitest（onboarding、providers、timeline-cache、learning、daily-summary、ai-presets、live-view-ai-composer、account-section）→ **12 files / 91 passed**；修复后重跑 activity-ledger/meeting-chat/timeline-controls → **4 files / 125 passed**。全量 `bun run test:vitest` → **586 passed / 1 failed / 1 skipped（588 files）**，**6372 passed / 1 failed / 1 skipped（6374 tests）**；唯一失败 `components/workflows/workflow-run-progress.test.tsx` 为 T042 记录的同一时区依赖基线失败。`bun run test:bun` → **425 pass / 0 fail / 1278 expect() / 37 files**。`cd apps/screenpipe-app-tauri && bun run test:tauri commands::`（rustup PATH、`set -o pipefail`）→ **exit 0，69 passed / 0 failed / 1388 filtered**（原生队列 2m32s）。
  - `rg` 已删模块 import（`@/lib/app-entitlement`、`@/lib/hooks/use-usage-status`、`@/lib/first-run/trial-activation`、`@/lib/upsell-gating`、`@/lib/onboarding-checkout`、`@/lib/workflows/access`、`@/components/app-entitlement-gate`、`@/components/background-pipe-allowance-notifier`、`@/components/onboarding/login-gate`、`@/components/onboarding/plan-selection-step`、`@/components/first-run/trial-activation-paywall`）→ **NO_MATCH（exit 1）**；`rg "is_history_access_restricted|isHistoryAccessRestricted" apps/screenpipe-app-tauri` → **NO_MATCH（exit 1）**。证据见 `acceptance.md` §12。
  - 未做/边界：account/sync 页面本体、`AuthGuard`/云 token 推送、`settings.user` 容器与 `store.rs` 子字段保留给 T052 判定；企业设置页/企业命令绑定/ManagedPolicy 消费者归 T047–T051；`lib/chat/quota-errors.ts` 的 trial/额度错误分类属网关错误文案（A 组范围外），保留。
- [x] T046 [US3] U7 退出验证：运行 `cd apps/screenpipe-app-tauri && bun run test:tauri recording`、`... activity_history`、`... storage_migration`、`... search_only`、`... first_run_summary`、`... notifications`（0 项时整包并记录）以及 `bun run test && bun run typecheck`；用无账号/零 credits/旧 pause fixture 冷启动确认可录制、查询、使用 Provider；确认 0 usage/referral/checkout 请求、本地上下文用量显示与本地 Chat/摘要/会议笔记/Workflow 仍可用；本任务只验 SC-002 的"本地可用"部分，界面无同步/企业入口的完整首启由 T063 验收；结果写入 `acceptance.md`「门禁」条目。（FR-012、FR-013；SC-002 部分、SC-005）
  **阶段收尾**：按 FR-018/T066 的标准审查 U0–U7 删除影响的保留调用链，处理失效参数、旧状态、注释和测试描述（含 `components/usage/usage-popover.tsx` 的 props 与真实消费者）；复验 T031 的 usage 请求缺口，并覆盖网络矩阵中适用于本阶段的旧引导恢复、重复挂载和生命周期事件。企业/同步未实施部分按 U8/U9 记录，不作为本阶段最终漏删结论。（FR-018、FR-020；SC-006）
  **实施记录（2026-11-20，基线 `70530d35e`，`feature/local-product-cut` worktree）**：U7 退出验证与阶段收尾（FR-012、FR-013；SC-002 部分、SC-005）。
  - 原生：`bun run test:tauri recording` 106 passed、`activity_history` 31、`storage_migration` 14、`search_only` 9、`first_run_summary` 5、`notifications` 107，全部 exit 0 / 0 failed（前置 rustup PATH、`set -o pipefail`）。
  - 前端：针对性 13 files / 224 passed；`TZ=UTC bun run test` → exit 0，581 files（580 passed / 1 skipped）/ 6321 tests（6320 passed / 1 skipped），bun 425 pass；默认时区的 `workflow-run-progress` 时区断言仍失败（既有基线，非本任务）；`bun run typecheck` → exit 0。
  - 冷启动：官方本地版 `build:tauri:e2e` 产物 + 隔离数据目录/端口（E2E feature 编译掉 single-instance，不触碰生产实例与 `~/.screenpipe`）；`/tmp/sp007-t046/data/store.bin` 预置无 token、零 credits、过期 trial、`activitiesQuotaPause`、旧 analytics 键、旧 trial 标记。启动后 `/health` healthy、Home 渲染；开 vision 重启后 `frame_status=ok`，`/search` total 25→34（25s）、frame_id 76→87，真实持久写帧与本地查询可用；旧键回读保留、无新登录。Provider 未配置时由 T043 原生回归证明拒绝生成，本次未向真实 Provider 发内容；本地 Chat 上下文用量由 `chat-context-usage-providers` E2E 3 passing 复验。
  - 收尾：删除 `UsagePopover` 未用的 `activePreset` prop；`git rm` 20 个无生产消费者的商业文件与测试（upgrade-flow、business-upgrade-offer、annual-plan-offer、annual-plan-banner、onboarding-checkout-navigation、purchase-deep-link、quota-upgrade、free-wall、upgrade-vignettes、business-plan-copy.test、chat-cost-limit-upgrade.spec 及测试）；foreground events 去除 quota-upgrade/free-wall 写入（`quota-errors` 保留其错误呈现用途）；deeplink 删除 purchase-successful/subscription-success 商业分支（保留 Google Calendar、OAuth、数据库恢复与 api_key 登录）；会议摘要删除 upgrade 字段/按钮与商业文案，保留模型切换、重试与 auth_failed 恢复；9 处失效 mock 与 4 处 e2e 过时注释清理；`coverage-map.json` 移除两个已删 spec 条目后 `bun run e2e:coverage` exit 0（143 specs）。
  - 网络与残留：日志对 `api.screenpipe.com|/v1/usage|referral|checkout|stripe.com|posthog|sentry|screenpi.pe/api` 命中 0；应用进程 socket 0.5s×6 采样全部 `127.0.0.1:3949`；已删模块 import/mock 的 `rg` → **NO_MATCH（exit 1）**。局限：短连接可能落在采样间隔外，静态调用面另以 `rg` 核对。T031 原标准已满足并关闭。
  - 未做/边界：完整首启（同步/企业入口）归 T063；`api_key` 登录、`AuthGuard`、`settings.user` 与 account 页面骨架归 T052；`quota-errors` 网关错误分类按 T045 边界保留。
  - 构建噪声：E2E 构建重写了 `gen/schemas/` 与生成绑定 `lib/utils/tauri.ts`（删除 `User.credits`/`stripe_*` 字段引起 12 处 T052 范围类型错误）；按既定决定两者均 `git checkout --` 还原，还原后 typecheck exit 0，完整再生成仍归 T047/T049。

## Phase 9: U8 — 企业托管整体移除（US4）

**Goal**: 删除 S07 全部托管面，个人模式成为唯一模式（FR-014）。
**Independent Test**: 磁盘存在 `enterprise.json`、license/ingest 环境变量时启动无企业请求、无策略轮询、无心跳/上传；设置页无企业入口；本地功能正常。
**Dependencies**: U7 完成（`startup_auth`/门禁/字段已去）。

- [x] T047 [US4] 企业引用清扫（**不删原生模块本体**）：在保留文件中清除对 `enterprise_policy`/`enterprise_recording_access`/`enterprise_sync`/`app_mode` 及 `enterprise_config_file`/`enterprise_persistence`/`enterprise_autostart`/`windows_enterprise_takeover` 的所有引用与分支——`main.rs`（`pub use`、登录项/autostart 注册、`configure_telemetry_context`、`spawn`、UI hidden/simplified 分支）、`commands.rs`、`commands/native_actions.rs`、`health.rs`、`updates.rs`、`tray.rs`、`shortcuts.rs`、`window/{mod,panel,renderer_watchdog,show}.rs`、`headless.rs`、`skills.rs`、`storage_migration.rs`、`disk_pressure_notifications.rs`、`recording.rs`、`activity_history.rs`、`store.rs`、`local_edition.rs`、`log_files.rs`、`diagnostic_logs.rs`；同时删除前端企业设置页/命令调用与 `apps/screenpipe-app-tauri/lib/utils/tauri.ts` 生成绑定，并保证 `bun run typecheck` 通过。本任务结束时企业符号仍有定义，但除 `enterprise/`、`enterprise_*.rs` 与 T048 将删除的 `commands.rs` 内嵌本体外无消费者，全仓可编译；以 T004 清单为准，不按名称遗漏。（FR-014、FR-018；SC-003、SC-006）
  **T004/T009 补项**：同变更处理 `src-tauri/src/{capture_session.rs,process_exit.rs,deep_link.rs}` 与 `src-tauri/build.rs` 的企业记录、scheme 和命令注册断言；把 `store.rs` 的 `new_install_device_id` 来源从企业模块分离，只保留当时仍有消费者的本地标识能力，T052 再复核字段。按 T045 协调结论清企业 hook/Provider 的全部消费者及挂载/mock；`commands.rs` 内嵌企业配置实现和其内部依赖由 T048 删除，本任务先清外部调用与命令接线。生成绑定使用既有官方队列入口，无法生成记 blocked。（FR-014、FR-018、FR-020；SC-003、SC-006）
  **实施记录（2026-11-20，基线 `5a24a35d0`，`feature/local-product-cut` worktree）**：U8 引用清扫，企业模块本体与 `main.rs` 模块声明保留给 T048。
  - 原生保留文件：删除 `enterprise_policy`/`enterprise_recording_access`/`enterprise_sync`/`app_mode` 的全部外部调用点——`main.rs`（登录重复、hidden/simplified、enterprise sync spawn/telemetry context、autostart/persistence、dock menu、shortcut）；`commands.rs`（`set_cloud_token` 的托管撤销、`show_main_window` 与 onboarding 的 hidden 抑制、快捷提示 payload/启动/展示与 `?simplified=` URL）；`commands/native_actions.rs`；`health.rs`（`recording_requirements*`、coverage/企业采样与测试）；`updates.rs`（托管强制更新注释）；`tray.rs`（`TrayMenuData.app_ui_hidden`、抑制/重建分支与测试）；`shortcuts.rs`（企业快捷键初始化）；`window/{mod,panel,renderer_watchdog,show}.rs`；`headless.rs`；`skills.rs`（`connect_detected_ai_tools_in` 去掉 policy，删 `list_managed_team_skills`/`sync_managed_team_skills` 命令注册与 policy 测试）；`storage_migration.rs`（hidden-UI 自动迁移与 background 参数）；`disk_pressure_notifications.rs`（托管文案分支）；`recording.rs`/`activity_history.rs`/`store.rs`/`local_edition.rs`/`log_files.rs`/`diagnostic_logs.rs`；`capture_session.rs`/`process_exit.rs`/`deep_link.rs`（企业记录、scheme）；`build.rs` 移除 `is_enterprise_build_cmd` 哨兵。命令函数体以剥离 `#[tauri::command]`/`#[specta::specta]` 保留给 T048，不新增 shim。
  - 前端：删除企业设置卡/锁/许可证提示、`use-enterprise-policy`/`use-enterprise-pipes`/`use-managed-policy`/`managed-settings`/`use-is-enterprise-build` 及 Provider 挂载与 mock；随之删除仅服务托管面的 cloud workflows/catalog/editing/presentation、`cloud-pipes-tab`、`use-cloud-runner` 与对应测试/e2e spec（共 36 文件），保留本地 Workflows、Pipes、AI presets 与 001 Provider 行为。`store.rs` 设备标识本地化后不依赖企业模块。
  - 绑定：`bun run bindings:generate`（官方队列 `native-build-queue.ts`）→ **exit 0**，`lib/utils/tauri.ts` 变为 3 insertions / 149 deletions，企业命令与 `ManagedTeamSkill*` 导出消失；`bun run bindings:check` → **ok（1 passed）**。生成后 `User` 不再含 `credits`/`stripe_*`/`cloud_subscribed`，按 T042 结论在 `use-settings.tsx` 以本地 `Settings.user` 扩展保持宽读，`validation.ts` 移除已删字段，`account-section` 取消 `as User` 收窄；账号面字段删除归 T052。
  - 保真：`lib/enterprise/app-update-policy-contract.json` 与 `lib/enterprise-ai-preset-contract.json` 保留到 T048，因为 `enterprise/managed_settings.rs`、`enterprise/runtime_policy.rs` 仍 `include_str!` 它们；前端已无消费者。
  - 验证（前置 rustup PATH、`set -o pipefail`）：`bun run test:tauri --no-run` **exit 0**；定向过滤 `shortcut_reminder` 1 passed、`disk_pressure` 6 passed、`storage_migration` 9、`headless` 7，均 0 failed；`skills` 20 passed / **1 failed**（`validate_repo_rejects_junk`：`validate_repo("../etc")` 接受 `.`/`..` 段，代码与测试均与 HEAD 一致，属 §10/§5 已登记的上游既有失败，不属本任务）；`bun run typecheck` **exit 0**；定向 vitest 7 files / **92 passed**。整包与 `test:tauri enterprise` 留给 T049/T051。
  - 未做/边界：`enterprise/`、`enterprise_*.rs`、`app_mode.rs` 本体与 `main.rs` 模块声明、`commands.rs` 内嵌 `EnterpriseFileConfig` 及其测试按 T048 删除；`store.rs` 的 `enterprise_account`/`enterpriseAiPresetPolicy`/`enterpriseManagedSettings` 与前端旧账号字段归 T052 复核；`skills.rs` 的 managed-team 实现待 T048 删除最后消费者后于 T049 清理。
- [ ] T048 [US4] 删除原生企业面本体：`apps/screenpipe-app-tauri/src-tauri/src/enterprise/` 全部文件（含 `managed-settings.json` 与测试）、`enterprise_autostart.rs`、`enterprise_config_file.rs`、`enterprise_host_identity.rs`、`enterprise_install_metadata.rs`、`enterprise_persistence.rs`、`enterprise_policy.rs`、`enterprise_recording_access.rs`、`enterprise_sync.rs`、`windows_enterprise_takeover.rs`、`app_mode.rs` 与 `main.rs` 的模块声明/注册；**同一变更内**删除 `crates/screenpipe-engine/src/telemetry_context.rs` 与 `bin/screenpipe-engine.rs` 的相关引用（该模块最后消费者随企业面消失），不留空模块；**保留** `screenpipe-sync`/`screenpipe-telemetry-wire` crate 本体与 `packages/ai-gateway`。T047 未完成不得执行本任务。（FR-014、FR-018；SC-003、SC-006）
  **内嵌实现**：同时删除 `apps/screenpipe-app-tauri/src-tauri/src/commands.rs` 中的 `EnterpriseFileConfig`、企业配置读写/保存命令和对应测试；按 T004 实际清单删除 `enterprise/` 全部内容，不照抄早期的 19 文件计数。复查设备标识与本地 AI 消费者已在 T047 分离，hook/Provider 无残留；关联证据写入「企业」条目。（FR-014、FR-018；SC-003、SC-006）
- [ ] T049 [US4] U8 收尾：全仓 `rg` 企业残留（`enterprise_`、`app_mode`、`managed-settings`、`windows_enterprise_takeover`）；清理空目录、死 mock、路由/导航中的企业入口与指向已删命令的引用；确认 `lib/utils/tauri.ts` 生成绑定与企业命令一致；构建/编译经官方 `test:tauri` 入口（队列不可用记 blocked）；结果写入 `acceptance.md`「企业」条目。（FR-014、FR-018；SC-003、SC-006）
  **交付依赖链**：按 T004 §3.3 清理 `src-tauri/tauri.enterprise*.conf.json`、`src-tauri/windows/enterprise-installer.nsi`、`src-tauri/macos/persistence/` 的企业 plist，以及 `scripts/enterprise-installer.test.ts`、`scripts/windows-enterprise-installer.integration.ps1`、`scripts/native-build-queue.ts` 的 `enterprise-bundle` 模式、`package.json` 企业脚本和 `.github/workflows/release-enterprise.yml`；路径前缀为 `apps/screenpipe-app-tauri/`（`.github/` 除外），以实际消费者补全，保留通用队列与个人版安装。只清理源码接线，不执行发布，不改发布指针或人工发布保护；相关脚本测试/配置检查记录精确命令与结果。（FR-014、FR-023；SC-003、SC-007）
- [ ] T050 [US4] 在 `apps/screenpipe-app-tauri/src-tauri/Cargo.toml` 移除 `enterprise-support`/`enterprise-build` 特性与 `screenpipe-sync` optional 依赖、仅企业使用的 `dep:thiserror` 等；**`screenpipe-telemetry-wire` 仍被 `data_sync.rs` 导入，其依赖移除并入 T052**；按 T006 结论同步评估 `crates/screenpipe-core/Cargo.toml` 与 `crates/screenpipe-config/Cargo.toml` 的 `enterprise-build` 特性；**保留** crate 本体。（FR-014、FR-023；SC-007）
- [ ] T051 [US4] U8 退出验证：运行 `cd apps/screenpipe-app-tauri && bun run test:tauri enterprise`（0 项时整包并记录）；用残留 `enterprise.json`、license/ingest 环境变量的 fixture 启动，确认 0 企业请求/策略/心跳/上传、设置页无企业入口；结果写入 `acceptance.md`「企业」条目。（FR-014；SC-003、SC-007）
  按 FR-018/T066 标准审查 U8 保留接口、设备标识和本地 AI 的调用链、状态与说明；未完成问题转成具体任务并复验，不以残留关键词归零替代。（FR-018、FR-020；SC-006）

## Phase 10: U9 — 账号同步与远端同步移除（US4）

**Goal**: 删除 S01–S06、S08：账号内容/凭据/记忆/Pipe 同步、云搜索/Cloud MCP、旧云归档、SSH/SFTP 远端同步（FR-015–FR-017）。
**Independent Test**: 旧 token/设备/队列残留下无同步、归档、SSH 请求；相关路由与 MCP 工具返回「不存在」；本地 memories/pipes/connections 可用。
**Dependencies**: U8 完成（共享 `main.rs`/`Cargo.toml`）；T056 必须在 T014 之后（共享 `packages/screenpipe-mcp/src/index.ts`）。

- [ ] T052 [US4] 桌面：先从 `apps/screenpipe-app-tauri/src-tauri/src/sync.rs` 分离并保留本地 retention 调度与调用链，再删除 `{data_sync.rs,sync.rs,remote_sync_commands.rs}` 的云同步/归档本体与 `main.rs` 注册（`data_sync::spawn`、`sync::auto_start_sync/archive`；本地 retention 改接保留实现）；删除同步设置页（`components/settings/{account-data-sync-card.tsx,account-section.tsx,sync-key-recovery.tsx}` 等）的同步专属部分、`components/cloud-ai-client-setup.tsx` 的云接线、`app/overlay/page.tsx` 的同步自动初始化、`lib/ai-tools-mcp.ts` 的云 MCP 接线；**同一变更**复核 `apps/screenpipe-app-tauri/src-tauri/src/store.rs` 中 `user` 子字段与 `device_id`：同步模块读到的字段在无其他消费者后删除，仍被 `auth_token.rs`/`workflows_runtime.rs`/`updates.rs`/`oauth.rs` 使用的字段保留并在 `acceptance.md` 记录消费者与用途；同时删除 `apps/screenpipe-app-tauri/src-tauri/Cargo.toml` 的 `screenpipe-telemetry-wire` 依赖（先确认无其他消费者）；保留 overlay、本地设置、保留策略与本地 MCP 接入。（FR-015、FR-016、FR-017、FR-020；SC-003、SC-005）
  **混合组件**：按 T005 逐调用方核对 `components/settings/{account-plan-options.tsx,team-section.tsx}`、`components/cloud-ai-client-setup.tsx` 与 `components/cloud-ai-connection-card.tsx`；删除商业/同步专属部分，保留仍有消费者的本地设置和本地 MCP 路径，整文件删除须证明无保留用途。（FR-018、FR-020；SC-006）
- [ ] T053 [US4] engine：删除 `crates/screenpipe-engine/src/{sync_api.rs,archive.rs}`、`routes/data_sync_proxy.rs` 及 `server.rs` 中 `/sync/*`、`/archive/*`、`/data-sync/*` 全部路由注册与运行时状态（`sync_state`、archive state、相关 client）；保留 `/health`、搜索、时间线、本地 memories/pipes/connections 查询与本地媒体。（FR-015、FR-016；SC-003）
  明确包含 `crates/screenpipe-engine/src/cloud_search.rs` 与 `routes/search.rs` 的云搜索/`SyncManager` 接线，保留本地 `/search`；核对 `routes/memories.rs`、`cli/mod.rs` 的 `get_or_create_machine_id` 消费者，并与 T054 协调保留的本地标识实现，在删除 `screenpipe-core/src/sync/device.rs` 前完成接线与回归。（FR-015、FR-018、FR-020；SC-003、SC-005）
- [ ] T054 [US4] 共享 crate：删除 `crates/screenpipe-core/src/sync/`（blob/client/crypto/device/error/keys/manager/service/mod 导出）与 `connections/sync.rs`、`memories/sync.rs`、`pipes/sync.rs`、optional 依赖。**先按 T006 结论处理范围外消费者**：有消费者时只保留其复用的通用能力（存储/类型/IO），删除旧产品专属协议、任务与端点接入，并在 `acceptance.md` 逐项列出消费者与新用途；无法分离时按阻塞上报并修订规格，不自行保留整套旧代码。（FR-015、FR-018；SC-003、SC-007）
  **T005 本地消费者**：先把 `connections/sync.rs` 中本地 OAuth/连接管理实际使用的删除记录（tombstone）与凭据刷新版本计数（oauth-gen highwater）分离到保留的本地实现，同变更更新 `crates/screenpipe-connect/src/{oauth.rs,connections/mod.rs}`；这些既有本地能力不属于退役兼容标记。处理 T053 列出的本地机器标识消费者；只删 `crates/screenpipe-db/src/db/memories.rs` 的同步专用方法，不动本地 CRUD 与 external memory mirror。逐项列出保留消费者、新位置及定向回归结果。（FR-018、FR-020；SC-005、SC-006）
- [ ] T055 [US4] 删除 `crates/screenpipe-connect/src/remote_sync.rs`（SSH/SFTP）及调用点；保留 OAuth、Connector 数据源与 Composio。（FR-017；SC-003）
- [ ] T056 [US4] 在 `packages/screenpipe-mcp/src/index.ts` 删除 `synced-devices`、`search-synced-content` 工具定义、handler 与测试，同步更新工具说明/README 与使用引导；保留本地查询工具；旧客户端应得到「工具不存在」。与 T014 串行，不修改其他工具合同。（FR-015、FR-018；SC-003、SC-006）
  同时核对 `packages/screenpipe-mcp/plugins/screenpipe-cloud/{README.md,SUBMISSION.md}` 与 `src/generated/bundled-skills.ts` 的相关工具说明；生成内容从对应源文件重建，记录实际生成命令及工具表/文档检查结果。（FR-018；SC-006）
- [ ] T057 [US4] U9 退出验证：运行 `cargo test -p screenpipe-engine && cargo test -p screenpipe-core && cargo test -p screenpipe-connect`；`cd apps/screenpipe-app-tauri && bun run test:tauri data_sync`、`... sync`（0 项时整包并记录）；前端测试与 MCP 测试；用旧 token/设备/队列 fixture 启动确认 0 同步/归档/SSH 请求、路由与工具不存在、本地 memories/pipes/connections 可用；结果写入 `acceptance.md`「同步」条目。（FR-015–FR-017；SC-003）
  按 FR-018/T066 标准审查本批混合模块拆分后的接口、状态、生命周期和本地失败处理；追加本地 retention、OAuth 凭据刷新/连接删除、本地 memories/CLI 标识与 `/search` 的相关回归证据。（FR-018、FR-020；SC-005、SC-006）

## Phase 11: U10 — 共享清理、依赖与验收收口（US5/US1）

**Goal**: 全仓复查、依赖清理、旧数据完整性与网络矩阵验收，留下可复核证据（FR-018–FR-023、SC-001–SC-008）。
**Independent Test**: `rg` 清单每条命中都已分类；旧数据目录 fixture 加载成功且既有记录/媒体保留；禁止目的地请求尝试/后台注册/重放为 0；破坏性变更清单完整。
**Dependencies**: U1–U9 全部完成。

- [ ] T058 [US5] 全仓 `rg` 复查（`posthog`、`Sentry`、`analytics::capture`、`qualified_value`、`remoteControlPolicy`、`log-requests`、`download-handoff`、`feedback_upload`、`tinfoil`、`referral`、`checkout`、`entitlement`、`credits`、`enterprise_sync`、`enterprise.json`、`data_sync`、`sync_api`、`remote_sync`、`search-synced`、`synced-devices`），把每条剩余命中分类为「本地保留」「范围外（网关/其他批次）」「文档/测试」，逐条写入 `acceptance.md`；不得以 crate 名称推断用途。（FR-018、FR-021；SC-003）
  **分类补项**：`api.screenpipe.com`/托管网关 origin 的命中不得归为「企业/同步残留」。001 新增的 `lib/ai/hosted-gateway.ts`（消费者 `lib/utils/ai-preset-connection.ts`、`lib/ai/discover-models.ts`、`e2e/helpers/pi-conversation-harness.ts`）用该 origin 做**拒绝**判断，属本地保留能力；归类为「本地保留：托管 origin 拒绝」并注明 001 提交。
  同时回收 T003/B15 分类账：把原始命中与各删除任务、最终剩余分类和证据逐项对应，原文件已删除的也记录去向；完整后关闭 T003，不用最终一次 `rg` 无命中替代历史分类。（FR-018；SC-003）
- [ ] T059 [US5] 确认无 no-op、`retired` 占位、deprecated 字段读写、退役兼容 tombstone、专用迁移代码、空模块与指向已删命令的死 mock；核对 `lib/utils/tauri.ts` 生成绑定与前端调用一致（按 001 既有方式运行 `bindings:check`）；不新增 export/上传替代。（FR-018；SC-006）
- [ ] T060 [US5] 依赖树复查（`cargo tree`、各 `package.json`）：确认已无消费者的依赖/特性被移除、`screenpipe-sync`/`screenpipe-telemetry-wire` 与网关消费者保留；最小更新因删除而失效的构建/安装文档；整理破坏性变更清单（`--disable-telemetry`、MCP 工具表、Rust SDK 签名）供发布说明使用，不写发布指针、不打 tag。（FR-023；SC-007）
- [ ] T061 [US5] 旧数据、持久写入与本地保护验收：**旧数据**——在临时目录复制含旧字段 store、`.last-good`/`.last-good.prev`、SQLite 与媒体的数据目录，验证五种加载路径均成功、旧字段被忽略且无消费者（**不检查键是否被删除**），启动、录制、查询，对比既有媒体哈希并运行 `PRAGMA integrity_check`；**持久写入（宪章 II）**——注入后台处理失败（索引/脱敏/资源采样写入失败）、模拟积压/慢 IO、重启恢复，断言已授权录制持续持久写入、不被拒绝或丢弃，重启后恢复写入；**资源测量**——记录受影响路径的 CPU/内存/写入量、测量方法与环境，并与删除前基线对照；**本地保护**——复核 PII 释放、暂停/过滤、SecretStore、API/LAN 认证、单 writer、低盘与完整性保护未放宽；无法注入或测量的场景记 blocked，不得以"保护不变"代替；**不读取真实用户数据**；结果写入 `acceptance.md`「旧数据」「热路径」条目。（FR-018、FR-019、FR-020；SC-004、SC-005）
- [ ] T062 [US5] 按 `contracts/network-acceptance-matrix.md` 运行网络验收：代码级清单 + 受控端点（可配置 base 指向本机 sink，断言 0 请求）+ 运行时捕获（`sudo tcpdump -n -i any 'tcp port 443' -w <file>` 或环境允许的等价手段）；按目的地/用途分类统计，记录进程归属与启动参数；TLS 抓包只证明「有连接」；权限或工具不可用记 not-run/blocked；结果写入 `acceptance.md`「网络矩阵」条目。（FR-022；SC-001）
  按矩阵 §2.1 逐项执行适用的启动/聚焦/休眠恢复/退出、离线后联网、旧引导恢复、重复挂载及宿主/工具失败；逐项记录请求尝试、后台注册、重放和保留的本地行为，不适用须说明原因，不要求事件全组合。（FR-018、FR-020；SC-005）
- [ ] T063 [US1] 全新安装首启端到端：用临时数据目录与本地版构建 `cd apps/screenpipe-app-tauri && SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run build:tauri:e2e`，走完 权限引导 → 录制 → 时间线/搜索 → 配置 BYOK Provider → 本地 Chat；确认无登录/激活/试用/credits/邀请/升级/同步/企业入口，Provider 请求只发往用户所选目标；附截图或录屏证据；结果写入 `acceptance.md`「首启」条目。（FR-012、FR-013；SC-002）
- [ ] T064 [US5] 运行 `plan.md` Validation Plan 的全部适用项，把实际命令、退出码、用例数与过滤命中情况逐条写入 `specs/007-telemetry-gates-retirement/acceptance.md`；failed/blocked/not-run 保留原状，不用「与既有覆盖等价」替代；确认 0 项过滤器已改跑整包。（FR-018–FR-023；SC-006、SC-007）
- [ ] T065 [US5] 交叉核对 `spec.md`、`plan.md`、`tasks.md` 与实际实现的一致性，更新 `acceptance.md` 的证据索引、限制与剩余缺口；准备 PR 正文所需的本地 eval 命令与结果（不自动提交、推送、发布）；范围外服务端残留（`crates/screenpipe-gateway`、`packages/ai-gateway`）单列，不宣称全仓已无相关代码。（FR-021；SC-008）
  对照 T066 审查记录逐项核对修复任务及复验结果，确认 T003/T031 去向和 failed/blocked/not-run 的当前状态；后续复验单列，保留原始失败证据。核对最终证据的代码 SHA/未提交 diff；验收后代码有变更时重跑受影响检查，不能用旧版本通过替代。范围内未解决问题不关闭，不把文档一致性检查当作产品验收。（FR-018、FR-020；SC-006）
- [ ] T066 [US5] 功能退役后的结构与语义审查：在 T058–T060 后、T061 前，比较 `acceptance.md` 记录的实施起点与待验收 HEAD/相关未提交 diff，沿 007 保留功能及直接调用链检查接口/参数/类型/hook/Provider 的真实用途、重复或失效状态、过时注释/错误提示/测试名称，以及共享模块拆分后的启动/停止/失败处理；复核 T046/T051/T057 的阶段审查结论。写入 `specs/007-telemetry-gates-retirement/evidence/T066-retirement-convergence-review.md`，每项包含文件/行号、具体影响、FR/SC、处理结论与验证方式，零发现如实记零。范围内问题按具体文件、行为和 eval 从 T067 起追加修复任务，完成并复验后才能进入 T061–T064；影响残留/绑定/依赖时重跑 T058–T060 对应项。范围外问题单列，blocked 不算完成；审查不扩展为全仓命名/风格重构，不撤销已确认的本地化决定。T065 汇总证据。（FR-018、FR-020；SC-005、SC-006）

## 依赖与执行顺序

- **U0（T001–T011）是硬前置**：三张清单、范围外消费者、宽读、本地版行为、001/006 交集任何一项未取得，不得开始删代码；按 T011 已记录的补充，T003/B15 分类尾项在各任务实施时核实、T058 汇总关闭，其他未明确边界仍记 blocked。
- **U0 内部**：T002–T005、T010 可并行；T006–T009 依赖清单初稿；T011 汇总后才能进入 U1。
- **U1（T012–T015）与 U2（T016–T022）无共享文件，可并行**；U1 的 T014 与 U9 的 T056 共享 `packages/screenpipe-mcp/src/index.ts`，必须 U1 先完成。
- **U2 触碰 `apps/screenpipe-app-tauri/src-tauri/src/server_core.rs`**（T016 的 analytics 调用、T019 的 reporter 接线）：与 U3 的 server_core 命令删除、U5 的客服日志改动串行，按 U2 → U3 → U5 在同一文件上推进。
- **编译闭环**（贯穿全程）：`telemetry_disabled_by_env()` 的符号保留到最后一个桌面调用点（T023/T024/T035/T039 依次消除），最终删除并入 T042；`TelemetryContext` 随企业面在 T048 删除；`analytics_enabled` 若因桌面消费者保留定义，最终删除并入 T042；`SettingsStore` 的 `user` 子字段与 `device_id`（按字段复核，仍有 auth_token/更新通道/Workflow 消费者的保留）与 `screenpipe-telemetry-wire` 依赖在 T052 同变更处理；`enterprise/managed_settings.rs` 的 analytics 调用在 T016/T023 同变更清除。任何任务都不得为通过编译保留发送型 shim 或引用已删符号。
- **U3 与 U4 共享命令绑定**：T024 在同一变更内闭合命令、生成绑定与前端调用点；T027 只清理剩余统计模块，不得留下指向已删命令的调用。
- **U3 → U5 → U6**：共享 `main.rs` 注册与启动顺序。
- **U4 → U7**（settings/首启组件）、**U6 → U7**（`store.rs`）。
- **U7 → U8 → U9**：企业依赖门禁已去；同步依赖企业胶水已去。
- **U8 内部顺序**：T047 只做引用清扫（企业模块仍在，全仓可编译），T048 才能删除企业面本体与 `app_mode.rs`、`telemetry_context.rs`（含 `main.rs` 模块声明），T049 做残留清理与绑定一致性，T050 再移除 Cargo 特性/依赖；T047 未完成不得删除任何企业文件。`screenpipe-telemetry-wire` 依赖与同步模块读到的 `user` 子字段、`device_id` 在 T052 按消费者复核后处理。
- **U10 最后且串行**：T057 → T058 → T059 → T060 → **T066** → 审查发现的具体修复任务及复验 → T061 → T062 → T063 → T064 → T065。T066 追加编号不表示最后执行；T062（网络捕获）与 T063（首启 E2E）需要独占运行时。若确需并行，各自写独立证据文件，由 T065 汇总进 `acceptance.md`；修复影响残留/绑定/依赖时先重跑 T058–T060 对应项。

## 并行执行示例

- 基线阶段：`T003`（遥测清单）、`T004`（企业清单）、`T005`（同步清单）、`T010`（本地日志入口与持久化事实）分四份清单/不同 grep 面同时进行，互不改文件。
- 独立包阶段：`T012`（`packages/cli`）、`T013`（`packages/sdk`）、`T014`（`packages/screenpipe-mcp`）各自目录内并行；`T016–T021` 在同 crate 内串行，不与它们冲突。
- 收口阶段不并行；`T061` 与 `T063` 即便顺序执行也必须各用独立临时数据目录，避免数据目录互相污染。

## MVP 与分批交付

最小可验证切片是「遥测/日志/门禁退役」整块，即 **U0–U7（T001–T046）**：完成后本地产品的六类入口（桌面 WebView/原生、独立 engine、CLI wrapper、SDK、MCP）不再有任何统计/崩溃/官方日志外发，不再有产品资格与远端策略门禁，**US2 与 US3** 可独立验收（范围外网关/`packages/ai-gateway` 与尚未移除的企业面不计入该断言）。**US1 不能在第一批验收**：界面上的同步/企业入口要到 U8–U9 才消失，首启 E2E（T063）与完整网络矩阵（T062）在 U10。企业托管与账号同步（U8–U9）依赖门禁与策略已去，作为第二批；U10 收口必须整批完成后执行。每一批结束时全仓可编译、可测试，并以 `--no-ff` 合并到 `Master-2` 作为独立可回滚的评审单元；批次之间不保留任何半删状态或 shim。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证任务与证据 |
|---|---|---|
| FR-001 WebView 统计/flag 删除 | T026、T027、T028 | T031 → acceptance.md「前端」 |
| FR-002 原生 AnalyticsManager/归因 | T023、T024 | T025 → 「原生」 |
| FR-003 engine/CLI 统计与 `/internal/telemetry` | T016–T021 | T022 → 「engine」 |
| FR-004 npm wrapper/安装统计 | T012 | T015 → 「CLI wrapper」 |
| FR-005 SDK 统计/Sentry | T013 | T015 → 「SDK」 |
| FR-006 MCP Sentry | T014、T056 | T015、T057 → 「MCP」 |
| FR-007 桌面/engine Sentry 与会话 | T020、T023 | T022、T025 → 「原生」「engine」 |
| FR-008 客服/反馈上传链 | T032、T033 | T034 → 「客服/反馈」 |
| FR-009 acquisition handoff | T035 | T038 → 「acquisition/策略」 |
| FR-010 远端 flag/公告 | T026、T027、T030 | T031 → 「前端」 |
| FR-011 `remoteControlPolicy`/`Preferences` | T036、T037 | T038 → 「acquisition/策略」 |
| FR-012 产品门禁与商业状态 | T039–T045、T052（`user`/`device_id` 最终删除） | T046、T063 → 「门禁」「首启」 |
| FR-013 推荐/营销/checkout | T029、T045 | T031、T046、T063 |
| FR-014 企业托管 S07 | T047–T050 | T051 → 「企业」 |
| FR-015 账号同步 S01–S05 | T052、T053、T054、T056 | T057 → 「同步」 |
| FR-016 旧云归档 S06 | T052、T053 | T057 → 「同步」 |
| FR-017 SSH/SFTP 远端同步 S08 | T052、T055 | T057 → 「同步」 |
| FR-018 无兼容/无迁移、破坏性面与结构语义完整 | T021、T042、T059、T066 | T059、T066 及发现修复、T064 → 「兼容/依赖」 |
| FR-019 本机数据保护 | T061 | T061 → 「旧数据」 |
| FR-020 保留能力 | T019、T034、T040、T043、T044、T061、T066 | T022、T046、T051、T057、T061、T066 |
| FR-021 范围与并行边界 | T006、T009、T065 | T065 → 「范围外」 |
| FR-022 网络验收矩阵 | T062 | T062 → 「网络矩阵」 |
| FR-023 依赖与构建清理 | T020、T030、T050、T052、T060 | T015、T022、T051、T057、T060 |
| SC-001 六类入口零发送 | T012–T034、T062 | T015、T022、T025、T031、T034、T038、T062 |
| SC-002 全新安装完整可用 | T029、T039–T045、T063 | T063 → 「首启」（T046 只验本地可用部分） |
| SC-003 企业/同步面消失 | T047–T057、T058 | T051、T057、T058 |
| SC-004 旧数据加载与完整性 | T007、T061 | T038、T046、T061 |
| SC-005 本地保护未放宽 | T040、T061、T066 | T046、T061（含持久写入与资源测量）、T066 |
| SC-006 破坏面、绑定与结构语义一致 | T059、T064、T066 | T059、T066 及发现修复、T064、T065 |
| SC-007 依赖清理正确 | T050、T060 | T051、T057、T060 |
| SC-008 001/006 不被覆盖或改写 | T009、T065 | T065 |

## 全局验收规则（每个任务都适用）

1. **不保留** no-op 命令、`retired` 固定错误、deprecated 字段读写、退役兼容 tombstone、兼容窗口、专用迁移代码；旧字段只由宽读解析器忽略，旧键可残留或回写但无消费者，不检查键是否消失。
2. **编译闭环**：每个单元结束时全仓可编译、可测试；共享符号与其最后一个调用点同一变更单元；禁止发送型 shim。
3. **本机数据**：不删除、不移动、不破坏 `~/.screenpipe` 下的录制、SQLite、媒体、日志与凭据；不改 `screenpi.pe`；不新增第二个 DB writer；不因删除放宽 PII、暂停/过滤、API/LAN 认证、低盘与完整性保护。
   - **按消费者删除，不按名称删除**：混合组件（如 `components/usage/usage-popover.tsx`、`components/settings/{account-section.tsx,ai-presets.tsx,live-view-ai-composer.tsx}`、`components/meeting-notes/note-view.tsx`）只删目标分支，不整文件删除；任何「保留」决定都要在 `acceptance.md` 写明消费者与用途。已知必须保留的本地能力包括 `lib/chat/context-usage.ts`、`components/usage/{context-usage-panel.tsx,usage-meter.tsx}` 的上下文用量显示。
4. **验证纪律**：原生只用 `bun run test:tauri`；队列/sccache 不可用即 blocked；过滤器 0 项不算通过；被防火墙/离线阻断只记 blocked，不能写成「已退役」或「零请求」；BYOK/Connector/Composio 请求按用途分类，不混入禁止白名单。
5. **证据**：每项结果写入 `acceptance.md`，包含 SHA、相关未提交 diff、命令、退出状态、用例数、fixture 与环境；failed/blocked/not-run 原样保留。

## Blocked & Remaining Work

- **实施快照与剩余任务**：见文件顶部和 `acceptance.md` §1.3；逐任务勾选不等于 FR/SC 通过。T003 分类由 T058 汇总，T031 的 usage 缺口由 T045 后的 T046 复验；T066 及其发现修复完成后才进入最终运行验收，现有失败/阻塞不得因本次文档修订关闭。
- **平台证据**：Windows/Linux 无官方原生队列环境时，相关原生/安装验证只能静态核对并记 blocked/not-run（T008、T025、T034、T046、T051、T057、T064）。
- **网络运行时证据**：包捕获需要权限或工具不可用时，T062 记 not-run/blocked，只保留代码级与受控端点证据。
- **范围外残留**：`crates/screenpipe-gateway`、`packages/ai-gateway` 等范围外服务端保留的遥测/同步代码单列于 `acceptance.md`（T006、T058、T065），不据此宣称全仓已无相关代码。
- **001/006 协调**：若 T009 发现共享文件冲突，相关任务标协调阻塞，先与 001 线程对齐。约束分两层：不得覆盖在途未提交改动、不得修改其 spec/tasks/fixtures、不得改变其既定行为；协调达成后可改共享实现文件，但只做本轮删除面，并保留 001 既有行为、重跑相关回归。
  - 已知共享面（2026-11-19 只读核对，实施时以当时 `HEAD` 复核）：`src-tauri/src/store.rs`（001 的 `local-ai` 种子、`aiConnections`/`connectionId`、`enterpriseManaged`）、`activity_history.rs`、`pi.rs`、`workflows_runtime.rs`、`lib/hooks/use-settings.tsx`（`LOCAL_EDITION`/`zh-CN` 与 `local-ai` 种子）、`components/settings/ai-presets.tsx`、`components/rewind/ai-presets-selector.tsx`、`components/meeting-notes/note-view.tsx`、`lib/utils/tauri.ts`（生成绑定）、`lib/acp-rollout.ts`、`e2e/helpers/{app-launcher.ts,pi-conversation-harness.ts}`。
  - `lib/acp-rollout.ts` 是 ACP 可见性的唯一门控，001 的 T014（ACP 新建/切换入口）与 T015 都依赖它保留；007 删除 PostHog 时必须先取得 T011 记录的处置决定，不得顺手隐藏 ACP 入口。
  - 顺序建议：001 先完成其 T015–T018 并提交，007 再从最新 `Master-2` 实施；或 007 先合入、001 rebase 后只调整删除面。两线程不得同时修改同一批共享文件。
- **T007 宽读前置修复**：若基线存在拒绝未知字段的语义，先按 T011 登记为独立前置修复变更，完成后才能删除字段；该修复属删除前置条件，不是兼容层。
