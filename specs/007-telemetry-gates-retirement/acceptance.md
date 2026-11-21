# Acceptance: 本地个人产品切割 — 统计/日志/门禁退役、企业托管与账号同步移除

<!-- T001 建立的实施证据骨架。任务勾选不等于 FR/SC 验收通过；failed、blocked、not-run 保持原状，不预填任何通过结果。 -->

**创建日期**: 2026-11-19
**证据锚点**: 本文件是全轮唯一证据入口；各 Task 完成后把实际命令、退出状态、用例数、fixture 与环境写入对应小节。
**状态**: 原实施与 T070/T071 定向修复已记录，整体验收**未通过**。截至 2026-11-21，**70/71 任务勾选；T063 因真实录制与原生可视证据 blocked 保持未勾选**。早期实现结果对应历史提交 `d95be6cfc`；T070/T071 修复基于 `a372d9e79`。failed/blocked/not-run 保留，修复结果见 §26。任务勾选不等于整轮全绿。

## 1. 实施环境与基线

### 1.1 Checkout 与版本

| 项目 | 实际值 | 说明 |
|---|---|---|
| 实施 worktree | `/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe-worktrees/local-product-cut` | 从主 checkout 的 `Master-2` 新建，未在主 checkout 实施 |
| 分支 | `feature/local-product-cut` | |
| HEAD | `8faa3cb598e165ae290ea35b346a7e773b9ca4bc` | worktree 创建时与主 checkout `Master-2` 同点；工作区干净（`git status --porcelain` 为空） |
| 工作区未提交 diff | 无 | worktree 内初始干净 |
| 代码基线（规划） | `ae90fc63d19ea45a1c247cd04be1079a7f78d400` | 与实施 HEAD 的差异由 T002 记录 |
| 源码事实来源 | `14ea890dc43d45e0c4fb915ac1de60944f239783` | 审计行号只作线索，不当作当前行为证明 |
| Bun | `1.4.4` | |
| Node | `v24.19.0` | |
| Cargo / Rustc | `1.94.0`（`/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin/`） | `rust-toolchain.toml` 固定 channel `1.94.0`；`cargo`/`rustc` 不在默认 `PATH`，需用 `rustup which cargo` 或上述绝对路径 |
| Git | `2.55.0` | |
| macOS | `27.0.1`（Build `26A434`，Darwin `27.0.0`） | |
| 原生构建队列 | 队列目录 `~/Library/Caches/screenpipe/native-build-queue/` 存在（`build.lock` 空闲、无 `owner.json` 占用）；`sccache 0.19.0` 在 `/opt/homebrew/bin/sccache`，`--show-stats` 统计全 0 | **仅为静态发现**：本任务未启动任何原生构建，不能据此声称"队列/缓存已验证可用"；首个原生任务执行时以 `bun run build:tauri:status` 与构建输出为准，不可用即 blocked |

### 1.2 主 checkout 的 001 在途改动（只读快照，不 stage、不改写）

T001 创建本文件时，主 checkout（`/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe`，`Master-2@8faa3cb59`）存在以下未提交/未跟踪改动，全部归属 001 线程或其他会话，本轮只读、不 stage、不改写：

```text
 M .gitignore
 M docs/superpowers/plans/2026-11-17-provider-stage1-reevaluation.md
 M specs/001-local-ai-provider-defaults/contracts/analysis-errors.md
 M specs/001-local-ai-provider-defaults/contracts/desktop-provider-dispatch.md
 M specs/001-local-ai-provider-defaults/contracts/preset-settings-and-selection.md
 M specs/001-local-ai-provider-defaults/data-model.md
 M specs/001-local-ai-provider-defaults/plan.md
 M specs/001-local-ai-provider-defaults/quickstart.md
 M specs/001-local-ai-provider-defaults/research.md
 M specs/001-local-ai-provider-defaults/review-stage1.md
 M specs/001-local-ai-provider-defaults/spec.md
 M specs/001-local-ai-provider-defaults/tasks.md
?? .archify/explainer-minecontext-competitive-20261119-181942/
?? docs/superpowers/plans/2026-11-17-provider-stage1-implementation.md
?? specs/001-local-ai-provider-defaults/acceptance.md
?? specs/001-local-ai-provider-defaults/fixtures/
```

本 worktree 内没有这些改动；001 的已提交状态见其 `tasks.md` 与 `acceptance.md`（其上共 3 项已勾选），交集核对归 T009。

### 1.3 收尾任务补充时的实施快照（2026-11-20）

- 文档修订前的代码 HEAD：`57ba96d34caef2574a5660c6027b4d191170f0ab`，分支 `feature/local-product-cut`。§1.1/§1.2 继续保留创建时的基线与状态，不以此快照覆盖。
- 任务记录：原 65 项中 42 项已勾选，23 项未勾选；本次追加未勾选的 T066 后共 66 项、42 项已勾选、24 项未勾选。此计数不表示 42 项验收通过，不修改既有复选框。
- 已提交实现推进到 T044；T045 存在未提交的前端门禁/usage/引导改动（含已暂存删除、未暂存修改与新文件）。本次只修改 007 文档，不提交这些实现改动，也不把其中间态当作最终遗漏。
- T003 的 B15 分类尾项由各实施任务核实，T058 汇总证据后再关闭；T031 的 usage 请求待 T045 后由 T046 复验。T046、U8 企业、U9 同步和 U10 最终验收尚未完成。
- 现有 failed/blocked/not-run 结果原样保留。新增 T066 是后续结构与语义审查任务，本次文档修订不表示该审查已执行。

## 2. 宪章 III：过渡与恢复方案

本轮的过渡与恢复决定（不是偏离，而是本轮的具体做法）：

- **过渡**：退休功能的数据不转换、不导入；既有录制、SQLite 记录、媒体、日志与凭据原样保留；旧配置文件保持宽读（不得引入 `deny_unknown_fields`）；外部调用方按破坏性变更说明逐项调整——旧 `--disable-telemetry` 标志、SDK `telemetry` 选项、MCP 同步工具、HTTP 同步路由、Tauri 命令将不存在，而不是 no-op。
- **不可逆边界**：字段与命令删除后不做兼容窗口、不写 tombstone、不写迁移标记、不写键过滤/清理代码。`SettingsStore.extra` 为 `#[serde(flatten)]` 且保存时整体序列化，已删键可能残留或被回写——验收只要求"加载成功、无消费者、无请求"，不要求键消失。
- **恢复**：回退代码版本即恢复旧功能；旧发送器会随之恢复，操作者需自行评估出站风险。因此代码中不保留兼容钩子或迁移开关。

## 3. U0 清单

**状态**: 删除面与处置决定已按 T011 实施补充冻结；T003 全量命中分类（B15）仍未完成，改为各任务删除时逐文件核实、T058 汇总关闭。下列清单与初始缺口保留历史基线，后续实施不凭文档修订自动通过。

### 3.1 清单文件

| 任务 | 文件 | 状态 |
|---|---|---|
| T002 | `evidence/T002-path-relocation.md` | 完成：`ae90fc63d..HEAD` 无源码变化，路径全部存在 |
| T003 | `evidence/T003-telemetry-inventory.md` | **部分完成**：命中 5,598 行 / 534 文件（非测试 4,164 / 349）；16 项 blocked |
| T004 | `evidence/T004-enterprise-inventory.md` | 完成：本体 30 文件 29,914 行；消费者原生 31 文件（583 行）、前端 133 文件；6 项 blocked |
| T005 | `evidence/T005-sync-inventory.md` | 完成：本体 19 文件；20 条路由；MCP 工具 `synced-devices`/`search-synced-content`；6 项 blocked |
| T006 | `evidence/T006-out-of-scope-consumers.md` | 完成：gateway 不依赖 `screenpipe-core`；保留 `screenpipe-sync`/`telemetry-wire` |
| T007 | `evidence/T007-wide-read.md` | 完成：**宽读成立**，无 `deny_unknown_fields` 于 store/配置路径 |
| T008 | `evidence/T008-local-edition.md` | 完成：默认语言与安装流程不由 `local_edition.rs` 承担 |
| T009 | `evidence/T009-001-intersection.md` | 完成：12 个交集文件与边界；001 基准 `0b509c2fe` |
| T010 | `evidence/T010-local-logs-and-telemetry-facts.md` | 完成：无纯本地日志入口；CLI/SDK 无第三方遥测依赖 |

### 3.2 三项出口门条件

| 条件 | 状态 |
|---|---|
| 三张删除清单 | 企业、同步已冻结；遥测删除面已冻结，B15 按 T011 补充转各实施任务核实、T058 汇总 |
| 宽读结论（T007） | **成立**，无需前置修复 |
| 范围外消费者结论（T006） | 成立 |
| 保留功能 flag 处置决定（用户确认） | **已确认**：ACP 本地化恒开、Workflows 本地化恒开、experimental 随统计删除、card-ask/model-upsell/cloud-agent/pipe-advisories 全部删除 |
| 001 交集结论（T009） | 已写入，含共享文件清单、只删 007 分支的边界、需重跑的 001 回归 |

### 3.3 U0 初始缺口与实施补充

初始盘点发现：T003 的 B15（`feedback` 139 文件 / 1197 行与 `posthog|sentry` 1394 行未逐行分类）与 15 项归属缺口。其中会直接造成编译闭环失败的 6 项：B2（`env_value_truthy` 有生产消费者）、B3（`request_origin` 归属）、B4（`qualified_value::AgentClient`）、B7（`acquisition_handoff` 的 `auth_token.rs` 引用）、B8（lib 下 15 个 flag 模块未在 T027 命名）、B9（`desktop-remote-control.tsx` 未在 T036/T037 命名）。另有 3 项可能遗留外发：B1（`postinstall.sh`）、B6（MCP qualified-value 发送器）、B11（`cli/diagnose.rs` 的 `/api/logs`）。这些是当时的风险记录，不能直接视为当前仍全部未解决。

实施补充以 `tasks.md` T011 为准：用户已确认 flag 处置，归属缺口并入相应任务，T011 已勾选；B15 改为实施时逐文件核实，T003 保持未勾选。T058 对照本节和各任务实际证据汇总删除/保留/范围外/文档测试结论后再关闭 T003；未验证的风险仍保留为待核对，不能按本次文字修订自动销账。

## 4. 前端

**T026（2026-11-20，基线 HEAD `a805629bd`）**：移除 `app/providers.tsx` 的 PostHog 与远端 flag 初始化。

- 删除：`posthog.init`（DSN、`identify_only`、bootstrap id）、`registerAppVersionProperty`、缓存偏好 opt-in/out 同步（`readCachedAnalyticsId/readCachedAnalyticsEnabled`）、`<PostHogProvider client={posthog}>` 包裹、`<FeatureFlagAccountSync>`/`<LocalizationRolloutSync>`/`<WorkflowsRolloutSync>` 挂载与 `<DesktopRemoteControl enabled={posthogReady}>` 挂载；`posthogReady` 状态与整段初始化 `useEffect` 消失。`DesktopRemoteControl` 只读 PostHog flag，去掉数据源后不再有可用值——**不**以 `enabled={true}` 替代（组件本体与 `components/desktop-remote-control.tsx` 的处置归 T036/T037），也不保留空挂载。
- 保留：`MotionConfig`/`Suspense`/`NuqsAdapter`/`QueryClientProvider`/`SettingsProvider`/`LocalizationProvider`/`ManagedPolicyProvider`/`AuthGuard`/`ThemeProvider`/`ChangelogDialogProvider`/`AppEntitlementGate`/`PermissionMonitorProvider`/深链与更新监听，`mounted` 防 hydration 逻辑与 `startupAuthenticationStatus` 本地状态不变；错误边界与 Provider 树结构不变。
- 测试：`app/providers.test.tsx` 移除 posthog/analytics-id/rollout 等 mock 与「本地版 0 次 init / 非本地版 1 次 init」断言，保留子树挂载断言。
- 命令与结果：`bun x vitest run --config vitest.config.ts app/providers.test.tsx` → **1 passed / 0 failed**（1 file）；`bun run typecheck`（`tsc --noEmit`）→ **exit 0**。
- 说明：`lib/**` 其余 posthog/flag 模块与 `components/**`/`app/**` 调用点归 T027；`components/desktop-remote-control.tsx` 文件本体（已无挂载）归 T036/T037；`@sentry/react`/`posthog-js` 依赖归 T030。本提交后 flag hooks 读取未初始化的全局单例（返回 undefined、不崩溃），随 T027 删除。

**T027（2026-11-20，基线 HEAD `c63f83a38`，`feature/local-product-cut` worktree）**：删除 WebView 端 `posthog.*`、flag 读取与实验/营销入口，工作区共 74 个删除、149 个修改。

- 删除模块：`lib/analytics/**`（6 组实现与测试）、`lib/analytics-id.ts`、`lib/telemetry-env.ts`、`lib/feature-flag-refresh.ts`、`lib/experimental-features.ts`、`lib/card-ask/**`、`lib/hooks/{use-card-ask.tsx,use-model-upsell-gating.ts,use-announcement.tsx}`、`lib/announcements.ts`、`lib/cloud-agent-rollout.ts`、`lib/i18n/rollout-sync.tsx`、`lib/workflows/usage.ts`、`lib/stores/shortcut-guide-store.ts`、`lib/notification-analytics.ts`（纯遥测属性构造器，删除后 3 个消费者只余空 import）。
- flag 消费者按用户 2026-11-19 决定落地：`lib/acp-rollout.ts` 与 `lib/workflows/rollout.ts` 删除 flag 读取、恒返回 `true`（不保留空 hook 或恒 false 入口）；`components/desktop-remote-control.tsx` 依赖的远端策略/实验 flag 一并不可编译；experimental（recent-chat-switcher、shortcut-guide、command-palette 实验项）、announcement、card-ask、model-upsell、cloud-agent、pipe-advisory 入口按决定删除。
- 生产调用点清零：`rg -n "posthog\.(capture|identify|alias|people)|useFeatureFlagEnabled|useActiveFeatureFlags|Sentry\.(init|close)" apps/screenpipe-app-tauri/{components,app,lib} --glob '!**/*.test.*' --glob '!**/__tests__/**'` → **0 hit**。仍含 `posthog` 字面量的生产文件仅为产品名/图标/占位符（`lib/constants/connections.ts`、`lib/chat/connection-suggestions.ts`、`components/settings/{recording-settings,connections-section}.tsx`、`components/chat/source-citation-footer.tsx`、`components/chat/standalone/message-content.tsx`），无外发调用。
- 删除遥测后修复的行为残留：`lib/calendar-nudge.ts` 的 `return true` 曾被遗留 `if (state.inlineMeetingId == null)` 吞掉，恢复无条件返回；`components/rewind/search-modal.tsx` 删除 `analytics_*` 参数、搜索 key/session refs 与整段遥测 effect，保留 `searchEpoch` 重开触发；`app/onboarding/page.tsx` 删除空 effect/空 if、`previousLoginStateRef` 与远端 assignment 状态，`trialActivationAssignmentResolved` 恒为已解析；`components/onboarding/engine-startup.tsx`、`browser-pairing-dialog.tsx`、`note-view.tsx`、`notification-bell.tsx`、`brain-section.tsx` 等空 if/else 与空 try/catch 全部清除。`bun /tmp/scan-empty.mjs`（AST 扫描空 `if`/`else`/`try`）→ **0 hit**；`/tmp/scan-dangling2.mjs`（无括号悬空 body）→ 2 条既有误报（`login-gate.tsx` 双重 `for`、`native-timeline.tsx` 缩进 `else if`），均非本次产生。
- 测试同步：删除测试 `lib/{feature-flag-refresh,i18n/rollout,workflows/usage,announcements,first-run/telemetry,cloud-agent-rollout,experimental-features,hooks/use-model-upsell-gating,hooks/use-announcement,hooks/use-card-ask,card-ask/__tests__/gating,analytics-id,notification-analytics}.test.*`、announcement/card-ask/feature-flag-account-sync/desktop-remote-control/cloud-agent-runner/shortcut-guide/home-starter-surface/upgrade-quota-banner/composer-suggestions/recent-chat-switcher-controller 的组件测试；从 `command-palette`、`shortcut-section`、`engine-startup`、`brain-overview`、`brain-section`、`search/page`、`acquisition-step`、`use-agent-handoff`、`search-shortcut-practice`、`integrated-workflows`、`onboarding-follow-up` 等测试删除 capture mock 与遥测断言，功能断言保留。
- `app/onboarding/page.test.tsx`：删除 `real PostHog assignment transport` 全部 10 个 `it`（`it.each` 展开后 13 个用例）与 `trial-activation-assignment-pending`/sessionStorage assignment 断言（远端分配已无数据源）；treatment 路径只剩 persisted route / `NEXT_PUBLIC_SCREENPIPE_TRIAL_ACTIVATION_DEV`，最后一步的真实 native 完成韧性测试改为走实际末页 first-task 选择（仍验证 pending 时 UI 保持、失败可重试、重试不重复已有任务写入）。用例数 63。
- 命令与结果：
  - `bun x vitest run --config vitest.config.ts acp-rollout` → **7 passed / 0 failed**（T027 指定必跑）。
  - `TZ=UTC bun run test`（vitest 全量 + `bun scripts/run-bun-tests.ts`）→ **exit 0**；vitest **614 files passed / 1 skipped，6840 passed / 0 failed / 1 skipped**；bun **425 pass / 0 fail / 1278 expect()，37 files**。
  - `bun run typecheck`（`tsc --noEmit`）→ **exit 0**。
  - 本机默认时区（CST/UTC+8）`bun run test:vitest` → **1 failed / 6839 passed / 1 skipped**，唯一失败为 `components/workflows/workflow-run-progress.test.tsx > shows actual reviewed coverage after reload...` 的 `Sep 16` 日期断言：`checkedThrough=2026-09-16T21:08:00Z` 在 UTC+8 渲染为 `Sep 17, 5:08 AM`；`TZ=UTC` 下同一文件 **9 passed**。该测试与 `@screenpipe/workflows-ui` 本次未改动（`git status` 无此文件），属既有 `TZ` 依赖。
- 范围重叠（已记录，不重复宣称）：
  - `components/desktop-remote-control.tsx` 及其测试提前删除：它 import 的 `lib/feature-flag-refresh.ts` 与 `posthog-js` 在本任务删除，文件已无挂载且无法编译；其策略本体 `lib/desktop-remote-control.ts` 与 `main.rs` 注册仍归 **T036/T037**。
  - `components/chat/standalone/upgrade-quota-banner.tsx` 及测试提前删除（依赖已删的 usage/analytics）；`free-plan-wall.tsx`、business-upgrade/referral/team/usage 设置面仍留 **T029**。
  - 42 个仍 `vi.mock("posthog-js")` 的测试文件（多为仅 mock、断言已空转）不在本任务清理；依赖移除与 mock/空模块清理归 **T030**。`lib/workflows/notification.test.ts` 的残留 capture 隐私断言同归 T030。

**T028（2026-11-20，基线 HEAD `f49a8e070`，`feature/local-product-cut` worktree）**：移除隐私/录制设置中的遥测开关与统计分支。

- `components/settings/privacy-section.tsx`：删除 Telemetry 分区（Analytics 开关、`ManagedSwitch settingKey="analyticsEnabled"`、账号关联说明与 HelpTooltip）、`handleAnalyticsToggle`、设置搜索索引的 `Telemetry` 条目、`Monitor` 图标 import；分区说明由「Content filtering, PII redaction, and telemetry」改为「Content filtering, PII redaction, and capture privacy」。
- `components/settings/recording-settings.tsx`：删除仅剩定义、无 UI 消费者的 `handleAnalyticsToggle`（该文件已无遥测开关渲染）；录制、音频、设备、快捷键等设置分支未动。
- 保留：PII masking、API key、权限引导（Input Monitoring/TCC）、窗口/URL 过滤、Remote Support Logs、录制与音频设置均原样保留；`LockedSetting`/`ManagedSwitch` 仍被其他设置项使用。
- 核对：`rg -in "telemetry|analytics|统计|遥测" components/settings/privacy-section.tsx components/settings/recording-settings.tsx` → **0 hit**（`posthog` 仅作为 URL/关键词占位文本示例保留，非遥测入口）。
- 命令与结果：`bun run typecheck`（`tsc --noEmit`）→ **exit 0**；`bun x vitest run --config vitest.config.ts settings-sections` → **17 passed / 0 failed**。两文件无专属测试引用（`rg "privacy-section|recording-settings" --glob '*.test.*'` → 0 hit），完整 `bun run test` 归 T031。
- 未做：`settings.analyticsEnabled`/`analyticsId` 字段本体与 `use-settings` 默认值未动（`analytics_id` 最终删除归 T042；`share-logs` 的 upload 字段归 T033）。

**T029（2026-11-20，基线 HEAD `1e7959fa7`，`feature/local-product-cut` worktree）**：删除商业营销与托管额度前端入口，保留本地上下文用量。

- 删除文件（15，工作区共 23 文件、−4,123 行）：`components/settings/{referral-card,business-upgrade-card,account-plan-options,team-section,usage-section}.tsx` 及其测试（`referral-card.test.tsx`、`business-upgrade-card.test.tsx`、`account-plan-options.test.ts`、`team-section.test.tsx`、`__tests__/usage-section.limits.test.tsx`）；`components/chat/standalone/free-plan-wall.tsx` 及测试；`components/usage/{usage-limits-panel.tsx,usage-limits-panel.test.tsx,usage-limit-row.tsx}`（宿主额度面板删除后成为无消费者模块）。
- `components/usage/usage-popover.tsx` 只保留 `ContextUsagePanel`：删除 `UsageLimitsPanel`、hosted `useUsageStatusQuery` 轮询、plan/allowance/upgrade/`/settings?section=usage` 跳转与 `quotaPlanLabel` 依赖；触发器的 ring、`data-testid`、点击开关与无障碍名称保留（百分比改由上下文快照驱动）。测试重写为 6 例：打开显示本地上下文、hover 不开、无快照时中性圆环、弧长/阈值/超 100 截断。
- `components/chat/standalone/chat-composer.tsx`：移除 `FreePlanWallStrip`/`FreeUpgradeSheet`/`FreePlanCounterChip` 三个免费墙插槽；输入、附件、队列、发送与停流逻辑不变。
- `app/(main)/settings/page.tsx`：移除 `TeamSection`/`UsageSection`/`ReferralCard` import、渲染 case、nav 项（AI credits/Team/Refer a friend）、搜索索引与 `ReferralSection` 内联组件；`lib/settings-sections.ts` 从 `SettingsSection`/`ALL_SETTINGS_SECTIONS` 移除 `usage`/`team`/`referral`（旧深链回落到默认分区，不留空页链接），对应测试改用 `privacy`。
- `components/settings/account-section.tsx`：删除订阅结账/套餐网格/Business 升级卡/锁定同步入口、`upgrade-flow`/`business-upgrade-offer`/`account-plan-options` 依赖与 tray-upgrade 深链；保留登录/登出、Enterprise 托管状态卡、Business 账户的 pipe/memories/connections 同步开关与 SyncKeyRecovery、Data sync 卡。`__tests__/account-section.subscription-gate.test.tsx` 删除 9 个仅覆盖已删 UI 的用例（套餐阶梯/结账/升级卡），保留 8 个（tokenless 一致性、托管状态、trial 过期、登录优先、data sync 开关与失败重试）。
- 保留：`components/usage/{context-usage-panel.tsx,usage-meter.tsx}`、`lib/chat/context-usage.ts`、`lib/upgrade-flow.ts`（`note-view`/`live-view-ai-composer` 仍有消费者，其商业入口清理归 **T045**）、`quota-errors` 的其余消费者。
- 已知残留（T045 范围，未在本任务删）：`components/workflows/workflow-access.tsx` 的 `onUsage` 仍 push `/settings?section=usage`（该分区已删，解析回落默认页）；`useUsageStatusQuery` 在 ai-presets/timeline/note-view/access 等调用面归 T045。
- 命令与结果：`bun run typecheck`（`tsc --noEmit`）→ **exit 0**；`TZ=UTC bun run test` → **exit 0**（vitest **607 files passed / 1 skipped，6760 passed / 1 skipped**；bun **425 pass / 0 fail / 1278 expect，37 files**）；聚焦批次 `settings-sections account-section.subscription composer-controls-row usage-popover context-usage-panel workflow-access` → **7 files / 44 tests passed**。
- 核对：`rg "referral-card|business-upgrade-card|account-plan-options|team-section|usage-section|free-plan-wall|usage-limits-panel|usage-limit-row" components app lib`（排除 `disk-usage-section` 的 `UsageSection` 子串）→ **0 有效引用**（仅 `lib/chat/quota-plan-label.test.ts` 一条历史注释）。

**T030（2026-11-20，基线 HEAD `8393786cd`，`feature/local-product-cut` worktree）**：移除 WebView 遥测依赖并清理测试 mock。

- `package.json` 删除 `posthog-js`（^1.359.1）与 `@sentry/react`（^8.55.0）；`bun install` → **exit 0**，`bun.lock` 移除 2 个包（`bun.lock` 与 `package.json` 同提交）。
- 40 个测试文件的 `vi.mock("posthog-js"...)` 全部删除（最后 1 个 `import posthog from "posthog-js"` 在 `lib/workflows/notification.test.ts`，连同 `"wf-private"` 泄漏断言一并移除）；无 `@sentry/react` import/mock。
- 删除仅剩遥测含义的断言与空 mock 字段：`use-onboarding`（改为「failed save 保留重试状态」）、`final-setup-step`（4 处断言，标题改为 native completion 失败路径）、`guide-video-adapter`（2 处）、`external-deeplink`（整条 analytics 隐私用例删除）、`timeline-empty-state`（2 处）、`use-keyword-search-store`（analytics 参数与 capture 循环）、`google-disconnect`、`plan-selection`、`login-gate`/`first-run-guide`/`auth-guard`/`plan-expiration`/`daily-summary`/`notification-bell`/`activity-ledger`/`permissions-step`/`pipe-install-dialog`/`meeting-one-tap-send`/`account-section`/`link-preview-anchor` 等只删 mock 字段与 clear。
- 核对：`rg '"posthog-js"|"@sentry/react"' package.json bun.lock` → **0 hit**；`rg "posthog-js|@sentry/react"`（排除 node_modules、benchmark 夹具）→ **0 hit**。`components/__tests__/url-detection-benchmark-data.json` 中的 `posthog` 是历史 URL 识别样本，保留。
- 命令与结果：`bun install` → exit 0（Removed: 2）；`bun run typecheck`（`tsc --noEmit`）→ **exit 0**；`TZ=UTC bun run test` → **exit 0**（vitest **607 files passed / 1 skipped，6759 passed / 1 skipped**；bun **425 pass / 0 fail / 1278 expect，37 files**）。较 T029 少 1 例：`external-deeplink` 的纯遥测用例已删。

**T031（2026-11-20，基线 HEAD `5c59772cb`，`feature/local-product-cut` worktree）——部分通过**：前端 U4 退出验证与浏览器 mock / 本地版 WebView 冒烟。U4 删除面与全部冒烟已通过；任务要求的「无商业请求」尚未满足——应用仍请求 `api.screenpipe.com/v1/usage`，该调用面按 U4 边界归 **T045**，删除后复验再勾选本任务。

- 范围补充（U4 边界，T029 清单未列）：删除侧栏团队邀请入口——`components/team-invite-popover.tsx`（392 行，含席位购买与托管管理跳转）及其测试（230 行）、`lib/hooks/use-team-summary.ts`（119 行，`/api/team` 商业查询）及其测试（164 行）。同步解耦 `components/sidebar-footer.tsx`（去掉 `TeamInvitePopover`/`TeamEntry`/`Users`/`ChevronUp` 与 `teamEntry`/`onTeam`/`teamToken` props，删除 `data-testid="nav-team"` 渲染）、`app/(main)/home/page.tsx`（去掉 `useTeamSummary`/`getEnterpriseAccount`/`enterpriseAccount`/`teamEntry`/`openTeam` 与 `@tauri-apps/plugin-shell` open）、`components/__tests__/sidebar-footer.test.tsx`（删团队入口 describe 3 例）、`components/workflows/integrated-workflows.test.tsx`（删 Workflows footer 团队入口用例）。
- 改前证据（基线 `c63f83a38`）：`lib/settings-sections.ts` 的 `ALL_SETTINGS_SECTIONS` 含 `usage`/`team`/`referral`；`components/sidebar-footer.tsx:55` 渲染 `data-testid="nav-team"`；`components/usage/usage-popover.tsx` 含 `UsageLimitsPanel`/`useUsageStatusQuery`/`/settings?section=usage`；`components/settings/privacy-section.tsx` 含 Telemetry 分区与 `analyticsEnabled` 分支；设置导航渲染 "AI credits"/"Team"/"Refer a friend"。
- 本地版 WebView 构建：`cd apps/screenpipe-app-tauri && SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run build:tauri:e2e` → **exit 0**（`bun tauri build --verbose --no-bundle -- --profile debug-dev --features e2e`，4m51s，`src-tauri/target/debug-dev/screenpipe-app` 370,758,144 B）。首跑曾因 `cargo` 不在 PATH 失败（`cargo metadata ... No such file or directory`），前置 `$HOME/.rustup/toolchains/stable-aarch64-apple-darwin/bin` 后成功；未改 profile/cache。
- e2e 夹具修复（本地版行为差异，非产品缺陷）：新增 `e2e/helpers/test-utils.ts::pinEnglishUiLocale()`——local edition 默认 `uiLocale: zh-CN`（`src-tauri/src/store.rs:2251`），而多数 spec 断言英文文案；通过 `plugin:store` 把 `settings.uiLocale` 写成 `en` 并等待重渲染。`timeline.spec.ts` 按 `native_timeline_is_available()` + `plugin:e2e|native_timeline_search_state` 支持 native Swift Timeline（attached 后 React `section-timeline` 不渲染）与 React fallback 双路径，原生路径下帧/WS 探针用例 `this.skip()`。`settings-sections.spec.ts` 移除 usage/team/referral 分区期望并更新过期断言（`screen recording` → `monitors`：no-recording/disableVision 下 Screenshots 卡不渲染）。`onboarding-redirect.spec.ts` 按 startup auth 分流：signup-free 本地版（`SCREENPIPE_STARTUP_AUTHENTICATION_STATUS=not_required`）无产品登录门，全新数据目录自动完成 setup、销毁 onboarding 窗并落到 Home，断言 Home 可用且无登录码提示；托管分支保留原登录页断言。
- 命令与结果（本机 aarch64）：
  - `TZ=UTC bun run test` → **exit 0**；vitest **605 files passed / 1 skipped（606）**、**6718 passed / 1 skipped（6719）**；bun **425 pass / 0 fail / 1278 expect，37 files**。
  - `bun run typecheck`（`tsc --noEmit`，含上述 e2e 改动）→ **exit 0**。
  - 本地版 WebView（`env -u SCREENPIPE_DEV_USE_PROD_DATA SCREENPIPE_E2E_SEED=onboarding,no-recording,search-fixture bun run test:e2e --spec ...`）：
    - `settings-sections.spec.ts` → **exit 0**，**26 passing / 1 skipped**；截图 `e2e/screenshots/settings-*.png`（general/privacy/permissions/screen-capture/display/...；privacy 无 Telemetry，account 无套餐/升级/Team）。
    - `timeline.spec.ts` → **1 passing / 2 skipped**（no-recording 下帧用例按设计跳过；native Timeline attached 时 React WS 重连探针不可见）；截图 `e2e/screenshots/timeline-shell.png`。
    - `chat-context-usage-providers.spec.ts` → **3 passing**；截图 `context-usage-native-pi-breakdown.png`（真实 App：Context **7% · ~9.2K / 128K** 与分类明细）、`context-usage-acp-total-only.png`、`context-usage-before-first-turn.png`——Chat 本地上下文用量显示可用。
    - `onboarding-redirect.spec.ts`（`SCREENPIPE_E2E_SEED=no-recording`）→ **exit 0**，**3 passing / 2 skipped**；截图 `e2e/screenshots/onboarding-local-fresh-install.png`、`onboarding-login-no-code.png`。App 日志：`E2E seed: recording disabled` → `onboarding_completion_persisted ... outcome=saved` → `onboarding window close requested — destroying webview` → `window_label=home route=/home?section=home`；全程无登录码提示。
- 浏览器 mock 冒烟（`NEXT_PUBLIC_SCREENPIPE_WEB_DEV=mock NEXT_PUBLIC_SCREENPIPE_WEB_SCENARIO=ready NEXT_PUBLIC_SCREENPIPE_WEB_API_PORT=3030 NEXT_PUBLIC_SCREENPIPE_WEB_API_KEY= bun x next dev -H 127.0.0.1 -p 1520`）：冷启动 Home、Settings→Privacy、Settings→Account、Onboarding、Chat 与 Timeline 均渲染正常；改后截图 `/tmp/sp007-t031-{home,settings-privacy,settings-account,onboarding,chat,chat-usage-popover,timeline}-after.png`。侧栏 footer 仅剩 Settings，无 "Invite your team"/AI credits/Refer a friend；Privacy 无 Telemetry；Account 无订阅/升级卡。请求观察：仅 `api.screenpipe.com/v1/usage`、`localhost:11435`（本地引擎）与 mock 自身 1520；无 `posthog`/`sentry`/`identify` 请求。
- 诚实残留（非 T031 判定，归后续 Task）：
  - 应用仍发起 `https://api.screenpipe.com/v1/usage`（`lib/hooks/use-usage-status` 与 background-pipe-allowance-notifier 仍在调用）；该调用面归 **T045**。
  - 浏览器 mock 仍展示 "Sign in or create a free account"（mock 模拟托管版 UI）；本地版 WebView 由 startup auth `not_required` 跳过登录门，本次已实证。
  - Account 设置保留登录/登出（托管账户管理面）；`chat-cost-limit-upgrade.spec.ts` 仍覆盖 hosted 429 升级 CTA——均归 T045/T063。
  - `TZ=UTC` 全量结果沿用 T027/T029/T030 的基线；本机默认时区的既有日期断言问题见 T027 记录，与本次改动无关。

## 5. 原生（桌面 Tauri/Rust）

**T023（2026-11-20，基线 HEAD `228d0b160`，`feature/local-product-cut` worktree）**：删除桌面原生遥测发送器与全部 `AnalyticsManager`/`Attribution`/`set_consent` 调用点。

- 删除 `src-tauri/src/analytics.rs`（`AnalyticsManager`、`start_analytics`、`set_consent`/`consent_enabled`、`SentryConsentTransport`/`sentry_transport`、`Attribution`，以及文件内 4 个遥测测试）。
- `main.rs`：Sentry `init`（DSN、`before_send` 路径脱敏/噪声过滤/90 天 TTL）、`tauri-plugin-sentry` 插件、tracing Sentry layer、`configure_scope`（`analytics_id`、`TelemetryContext`、`app_settings`）、`start_analytics` 与 `posthog_api_key`/`interval_hours`、`app_started`/`app_closed` 事件全部删除；保留本地 panic hook（`last-panic.log`）、tracing 文件/控制台日志、`RunEvent` 其余分支。
- 调用点：`commands.rs`（onboarding 完成回执、通知铃铛、快捷提醒埋点、`get_onboarding_attribution` 命令本体）、`commands/native_actions.rs`（`track_native_overlay_event` 及 inbox/chat/meeting/anchor/导航埋点）、`health.rs`（`capture_stall_detected`/`capture_stall_recovered` 与 `send_capture_stall_event`）、`tray.rs`（`tray_telemetry_item`/`record…`/`track_tray_menu_item_clicked` 及 2 个测试）、`shortcuts.rs`（`track_shortcut_used` 及 11 处调用）、`storage_migration.rs`（`track_completed_migration`、`track_migration_diagnostic`、`redact_migration_diagnostic_error` 及其测试；`diagnostics::observe` 改为 no-op observer，磁盘诊断保留）、`engine_events/permission.rs`（`telemetry_props` 及 3 个测试）、`overlay_health.rs`（`track` 及 4 处调用）、`notifications/workflow.rs`（`track` 及内部 3 处调用）与 `notifications/routes.rs`（16 处调用）、`activity_history.rs`（`track_generation_event`/属性构造与 2 个测试）、`first_run_summary.rs`（`telemetry_insert_id`/`telemetry_properties`/`track_once`/`ensure_telemetry` 与 `TELEMETRY_VERSION` 及 1 个测试）、`enterprise/managed_settings.rs`（`set_consent`/`set_enabled` 块；账号/策略分支归 T041/T043）。
- 依赖与权限面：`Cargo.toml` 移除 `sentry`、`tauri-plugin-sentry`（`Cargo.lock` −593 行）；`capabilities/main.json` 移除 `sentry:default` 并随构建重生成 `gen/schemas/`（−1262 行）。首次编译因遗漏该 capability 报 `Permission sentry:default not found`（exit 101），删除后通过。
- 边界：`commands.rs::is_telemetry_disabled_by_env` 保留给 T024；`enterprise_sync::configure_telemetry_context`（仅写环境变量）保留给 T048；`acquisition_handoff.rs` 未动（T035）；`recording.analytics_enabled`/`analytics_id` 字段保留（T042）。`get_onboarding_attribution` 因返回 `Attribution`（类型随本次删除）而一并清除，含前端调用与生成绑定。
- 前端闭合：`components/onboarding/acquisition-step.tsx` 移除 attribution 读取与 UTM 属性（PostHog 其余部分归 T026/T027）；`lib/utils/tauri.ts` 由 `bun run bindings:generate` 重新生成（−10 行：命令 + `Attribution` 类型），未手改。
- 命令与结果（本机 aarch64，原生队列 idle）：
  - `cd apps/screenpipe-app-tauri && bun run test:tauri notification` → **exit 0**；`125 passed / 0 failed / 1443 filtered out`（另两个 0 命中测试二进制各 `0 passed`，1 filtered）；编译 1m33s、队列占用 1m39s。警告仅既有项：`owned_browser.rs:2235/2237`、`store.rs:911`（unused variable）与 `screenpipe-core admission_for_model` dead_code，均非本次改动文件。
  - `bun run bindings:generate`（`UPDATE_TAURI_BINDINGS=1 … export_typescript_bindings`）→ exit 0，队列 4s。
  - `bun install --frozen-lockfile` → 1668 packages（本 worktree 首次安装）；`bun x vitest run --config vitest.config.ts components/onboarding/acquisition-step.test.tsx` → **4 passed / 0 failed**；`bun run typecheck`（`tsc --noEmit`）→ **exit 0**。
- 未验证（本任务不据此声称通过）：启动/panic/`last-panic.log`/`/health` 冒烟与「无 Sentry 初始化」运行时核对归 **T025**；WebView 端 PostHog/flag 归 T026–T031。

**T024（2026-11-20，基线 HEAD `543c4d475`）**：删除 `is_telemetry_disabled_by_env` 命令与前端调用链。

- 原生：`commands.rs` 删除 `#[tauri::command] is_telemetry_disabled_by_env`（含解释 PostHog/CI 由来的注释）；`tauri_helper` 自动收集列表随之不再注册，无 no-op、无固定返回值。`server_core.rs` 无该命令（本任务只涉及 `commands.rs`）。
- 前端：删除 `lib/telemetry-env.ts` 与 `lib/telemetry-env.test.ts`（`resolveTelemetryDisabledByEnv`/`telemetryDisabledByEnv`/`telemetryEnvResolved`/`shouldIdentifyInPostHog`/`__resetTelemetryEnvForTests`）；`app/providers.tsx` 移除 env opt-out 请求（保留缓存偏好的 opt-in/out 同步）；`lib/hooks/use-settings.tsx` 的 identify 门控改为直接判断 `settings.analyticsEnabled === false`；`app/providers.test.tsx`、`lib/hooks/__tests__/device-identity.test.tsx` 移除对应 mock。
- 生成绑定：`lib/utils/tauri.ts` 由 `bun run bindings:generate` 重新生成，**−15 行（纯删除）**：`isTelemetryDisabledByEnv` 与其文档注释，未手改。首次生成还出现 `DEFAULT/MAX_SCREENSHOT_FRAME_RATE` 常量顺序互换（无消费差异），再次生成恢复原序并确认 diff 仅含该命令删除。
- 命令与结果：`cd apps/screenpipe-app-tauri && bun run bindings:generate` → exit 0（队列 1m47s，首跑）；`bun run test:tauri telemetry` → **exit 0**；`4 passed / 0 failed / 1564 filtered out`（另两个 0 命中测试二进制各 `0 passed`）；增量编译 1.35s、队列 4s。
- 前端：`bun x vitest run --config vitest.config.ts app/providers.test.tsx lib/hooks/__tests__/device-identity.test.tsx lib/hooks/__tests__/settings-collection-normalization.test.ts components/onboarding/acquisition-step.test.tsx` → **4 files passed / 22 tests passed**；`bun run typecheck`（`tsc --noEmit`）→ **exit 0**。
- 全仓核对：`rg 'telemetry-env|resolveTelemetryDisabledByEnv|shouldIdentifyInPostHog|isTelemetryDisabledByEnv|is_telemetry_disabled_by_env'`（排除 node_modules/target）无残余命中。

**T025（2026-11-20，基线 HEAD `4a1441e21`）**：U3 退出验证——analytics 过滤、整包失败归类、本地版启动/panic/`last-panic.log`/`/health` 冒烟与「无 Sentry 初始化」核对。

- 过滤命令：`cd apps/screenpipe-app-tauri && bun run test:tauri analytics` → **exit 0**；主测试二进制 `running 0 tests`、`0 passed; 0 failed; 0 ignored; 0 measured; 1570 filtered out`，其余 target 亦 0 命中。按任务要求改跑整包。
- 整包：`bun run test:tauri`（无过滤） → **exit 101**；主二进制 `test result: FAILED. 1545 passed; 10 failed; 13 ignored; 0 measured; 0 filtered out; finished in 42.94s`，另有 4 个辅助 target 各 `1 passed`。
- 10 个失败逐个归类（对照：detached worktree `/tmp/sp007-baseline` 于提交 `228d0b160` 用相同 filter 单独重跑，并以 `git diff 228d0b160..HEAD` 核对该文件是否被本分支改过）：
  - **基线同样失败（既有问题）**：`enterprise::managed_settings::tests::complete_policy_transaction_persists_without_windows_and_preserves_pending_work`（legacy ai_presets 断言 `len()==2`，实际 1；本分支在该文件的改动仅删除 analytics consent 块）、`health::tests::overlay_failure_details_are_brief_specific_and_privacy_safe`（断言 `expected.len()<=49`；本分支删的是 stall 遥测）、`skills::tests::validate_repo_rejects_junk`、`store::tests::new_store_marks_remote_control_preferences_as_inherited`、`workflow_video::tests::workflow_video_renderer_success_failure_and_cancel`（mock HTTP 未收到请求；后三个文件本分支未改）。
  - **并行互扰（单独运行通过）**：`enterprise::sync::tests::{fulfill_frame_requests_splits_large_manifest_without_dropping_ids, readable_frame_upload_failure_retries, screenshots_progress_while_metadata_read_is_stalled}` 共 3 项与 `updates::tests::await_safe_restart_returns_pending_on_timeout`——全包并行运行失败，在相同二进制上以单独 filter 重跑均 `1 passed; 0 failed`；`enterprise/sync.rs`、`updates.rs` 本分支未改。
  - **绑定漂移 flake（已在本次修复）**：`specta_bindings::tests::tauri_bindings_are_current` 全包运行时失败。根因：`tauri-specta` 将常量存入私有 `HashMap`，导出顺序随进程随机，按字节比较偶发失败（T024 首次生成亦出现过 `DEFAULT/MAX_SCREENSHOT_FRAME_RATE` 顺序互换）。本次在 `src-tauri/src/specta_bindings.rs` 新增 `sort_constant_block` 导出前固定排序，并补 2 个单元测试（排序 + 幂等；无标记/空块保持原样）。
- 绑定确定性：`bun run bindings:generate` → **exit 0**（`export_typescript_bindings` `1 passed; 0 failed; 1569 filtered out`，队列 2m0s；生成后 `lib/utils/tauri.ts` 无 diff）；`bun run test:tauri specta_bindings::tests` → **exit 0**，`4 passed; 0 failed; 1566 filtered out`（新增 2 个 `sort_constant_block` 测试 + `export_typescript_bindings` + `tauri_bindings_are_current` 全部通过）；`bun run bindings:check` ×2 → 各 **exit 0**（`tauri_bindings_are_current` `1 passed`，三次独立进程导出字节一致）。
- 构建与 panic 冒烟：`SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run build:tauri:dev` —— 首次 **exit 1**：`next/font` 拉取 Google Fonts `Inter` 三次 `ECONNRESET`（网络故障，非代码）；重试 **exit 0**（Rust 2m54s，队列 5m53s）。以临时 `SCREENPIPE_PANIC_SMOKE` 触发器（提交前已删除）运行 `SCREENPIPE_DATA_DIR=/tmp/sp007-t025-data ./src-tauri/target/debug-dev/screenpipe-app` → **exit 101**；stderr `panicked at src/main.rs:821: T025 panic smoke: intentional`；`/tmp/sp007-t025-data/last-panic.log` 记录 `PANIC on thread 'main' at src/main.rs:821:9: T025 panic smoke: intentional`、`Launch outcome: main thread panicked before app setup` 与 backtrace；日志无 `sentry` 字样。
- `/health` 冒烟：该 debug-dev 二进制在已安装版运行时因单实例 socket（`/tmp/screenpi_pe_si.sock`；双方 identifier 均为 `screenpi.pe`，插件 setup 通知成功后 `exit(0)`）静默退出，无法与生产实例并存。因此按 `apps/screenpipe-app-tauri/README.md` 的真实 App 路径改用本地版 E2E 构建：`SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run build:tauri:e2e` → **exit 0**（队列 3m35s；构建时临时 panic 触发器仍在源内，运行时未设置该变量，不触发）。以 `SCREENPIPE_DATA_DIR=/tmp/sp007-t025-data SCREENPIPE_PI_AGENT_DIR=/tmp/sp007-t025-data/pi-agent SCREENPIPE_PORT=3130 SCREENPIPE_FOCUS_PORT=11535` 启动（工具环境默认带 `SCREENPIPE_DEV_USE_PROD_DATA=1`，已显式 `env -u` 避免走生产 profile）→ `GET http://127.0.0.1:3130/health` 返回 `{"status":"healthy","frame_status":"ok"}`；`capture_status.status="screen_locked"`（本机锁屏，音频暂停，符合系统状态），`recording_coverage.recording_secs=36`、`active_stalled_secs=0`。`store.bin`、`secrets.sqlite`、`data/`、日志均写入 `/tmp/sp007-t025-data`；实例已停止（3130 无监听），生产实例 `:3030/health` 仍 200，`~/.screenpipe/store.bin` 修改时间保持 `Nov 19 23:49`（早于本次冒烟）。
- 无 Sentry 初始化（静态 + 运行时）：`src-tauri/Cargo.lock` 无 `sentry` 条目；`src-tauri/src` 无 `sentry::init`、无插件、无 tracing layer（仅注释性提及）；本次两次启动日志均无 sentry/posthog 输出。`@sentry/react` 仍在依赖，但只被 `components/settings/{recording-settings,privacy-section}.tsx` 的遥测开关分支 import（`Sentry.init` 仅在该开关的 opt-in 分支内调用，启动路径不执行；调用归 T028、依赖归 T030）。
- 清理：E2E 构建重生成的 `src-tauri/gen/schemas/`（含 `e2e-harness` capability）已还原、未提交；临时 panic 触发器已删除（`main.rs` 与 HEAD 无 diff）。

`<未运行：T034/T038/T046/T049/T051/T057 写入各 `bun run test:tauri <filter>` 的实际过滤、命中数、退出状态；过滤器 0 项须改跑整包并记录计数。>`

## 6. engine（独立 engine / CLI）

**T016（2026-11-19）**：engine 侧 PostHog/Sentry 发送器与全部调用点已删除。

- `crates/screenpipe-engine/src/analytics.rs` 仅保留 `telemetry_disabled_by_env()`（`process_priority.rs:39` 仍消费 `env_value_truthy`）与其 5 个环境测试；`Analytics`/`ANALYTICS`/PostHog 常量/init/capture/identify/限流器/`check_macos_version`/`track_api_usage` 全部删除；该函数最终删除归 **T042**。
- 同变更删除调用点（编译闭环，第 28 行约定允许并入）：`routes/search.rs`、`routes/activity_summary.rs`、`routes/meetings.rs`、`connections_api.rs`、`sleep_monitor.rs`、`semantic_worker.rs`（含 sample helper 与 3 个遥测测试）、`piggyback_telemetry.rs`（整文件）、`routes/internal_telemetry.rs`（整文件 + `server.rs` 注册 + `routes/mod.rs` 声明）、`meeting_watcher/shared/telemetry.rs`（整文件 + 各生命周期调用）、`server.rs` 的 API 计数/健康 reporter 块、`bin/screenpipe-engine.rs` 的 init/`check_macos_version`/`pipe_scheduled_run`/Sentry user.id、桌面 `server_core.rs` 的 init 与 `pipe_scheduled_run`、`enterprise/managed_settings.rs` 的 engine init。
- 保留：本地 panic→`last-panic.log`、health、资源采样的结构（`ResourceTelemetryReporter` 接线归 T019）、`TelemetryContext`（归 T048）、`telemetry_reporting`/`telemetry_tasks` 模块与常量（归 T017/T019）、`qualified_value.rs` 与 `mcp_call.rs`（消费者清理归 T018）。
- 命令与结果：`PATH=~/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH cargo check -p screenpipe-engine` → **0 error**（`admission_for_model` 为既有警告；`mcp_call`/`qualified_value`/`telemetry_*` 的 dead_code 属 T017/T018）；`cargo test -p screenpipe-engine analytics:: --lib` → **5 passed / 0 failed / 1788 filtered out**。
- 桌面侧 `server_core.rs`/`managed_settings.rs` 改动尚未经官方 `bun run test:tauri` 验证，**T022 必须补跑**；队列不可用记 blocked。

**T022 退出验证（2026-11-20，HEAD `f206c013c`）**：

- Engine/CLI 全量测试（Rust `1.94.0`，`PATH=~/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH`）：
  - `cargo test -p screenpipe-engine` → lib **1761 passed / 0 failed / 10 ignored**（191.64s）；bin 测试 **4 passed / 1 ignored**；集成测试 `compaction_encoder_test::extracts_fractional_compaction_frame_by_decoded_index` **1 failed**，原因：本机 ffmpeg 9.0.1 报 `Unrecognized option 'vsync'`。已核实 `git diff 8faa3cb59..HEAD -- crates/screenpipe-engine/tests/ crates/screenpipe-engine/src/compaction_encoder.rs` 无改动、该测试最后一次改动为 `c0f92c88e`（早于本分支）→ **环境不兼容的既有失败，按 failed 原样保留**，与 007 无关。
  - `cargo test -p screenpipe-config` → **50 passed / 0 failed**。
- 桌面官方入口：`cd apps/screenpipe-app-tauri && bun run test:tauri analytics`（原生队列 idle，实际执行 `cargo test -p screenpipe-app --manifest-path src-tauri/Cargo.toml --profile debug-dev analytics`）→ 编译 **exit 0**；单元测试二进制 **14 passed / 0 failed / 1577 filtered out**（10.01s）；`enterprise_sync_test` 0 tests（0 filtered）、`shutdown_tasks` 0 matched（1 filtered）。T016/T019 修改的 `server_core.rs` 与 `managed_settings.rs` 由此编译闭环。队列正常释放（4m42s）。
- 旧配置冷启动（`target/debug/screenpipe record --data-dir <tmp> --disable-audio --disable-vision --disable-screenshots --port 33077`）：
  - fixture：临时数据目录内 `store.bin` 为明文 JSON，`settings` 含 `analyticsEnabled: true`、`analyticsId`、`remoteControlPolicy`、`telemetryDisabled`、`enterpriseManaged`，顶层另有 `analyticsEnabled: true` 与未知键 `unrelatedLegacyKey`。
  - 结果：宽读成功（日志无 `parsing recording settings`/`deny_unknown` 错误）；启动横幅无 telemetry 行（仅 hardware tier、permissions、API server、本地 tip 与 PII worker 提示）；`/health` → `{"status":"healthy","status_code":200,...}`；运行期间采样 `lsof -a -p <pid> -i` 仅 `127.0.0.1:33077 (LISTEN)`，采样时点无外发连接；日志无 `telemetry/posthog/sentry/report task` 命中；`SIGTERM` → `ENGINE_EXIT=143`。
  - 未验证（不据此判定通过）：`lsof` 只是采样时点，**未证明启动全程零外发**，运行时捕获归 T062；vision/audio 关闭，未做真实录制，真实权限/设备下的录制与桌面面板归 T061/T063；U2 的 SC-001 完整结论仍由 T062 收口。
- 生成物：`test:tauri` 重写的 `src-tauri/gen/schemas/` 已按 AGENTS.md 还原；`src-tauri/Cargo.lock` 因 T020 移除 engine `sentry` 依赖而真实更新（engine 条目 `sentry 0.36.0` 消失），随本提交记录。

**T017（2026-11-19）**：网络上报调度已删除，纯本地消费者保留。

- 删除：`telemetry_tasks.rs` 整文件（最后一个消费者 `server.rs` 已由 T016 移除）与 `lib.rs` 声明；`telemetry_reporting.rs` 的 `HealthReportSchedule` 及其 7 个节流测试。
- 保留并逐项记录：`DiagnosticShutdown`（`resource_monitor.rs:807/889`、`server.rs` 字段、桌面 `server_core.rs:1133` 的 `flush()`）；`finish_report`（`resource_monitor.rs:823` 本地资源日志）；`RESOURCE_DIAGNOSTIC_REPORT_INTERVAL`（`bin/screenpipe-engine.rs:1066`、桌面 `server_core.rs:653`）；`DESKTOP_DIAGNOSTIC_REPORT_INTERVAL`（桌面 `server_core.rs:670`）；`CLI_DIAGNOSTIC_REPORT_INTERVAL`（`server.rs:392`）。`telemetry_context.rs` 本轮不删，随 T048 删除。
- 验证：`cargo test -p screenpipe-engine telemetry_reporting:: --lib` → **3 passed / 0 failed / 1781 filtered out**（编译含全 crate）。最终接线与声明删除归 T019。

**T018（2026-11-19）**：遥测契约模块与最后的归属消费者已删除。

- 删除：`mcp_call.rs`（`McpCall`/`Transport`/`Status`/`ErrorKind`/`TOOLS` 与 2 个测试；`lib.rs:71` 声明同变更移除）；`routes/request_origin.rs`（`ExplicitApiClient`/`RequestSource` 提取器与其 2 个归属测试；`routes/mod.rs` 声明同变更移除，T016 后已无生产消费者）；`qualified_value.rs`（`McpOutcome`/`ApiOutcomeKind`/`api_outcome_properties` 与 5 个契约测试）。`qualified_value::AgentClient` 的唯一剩余消费者是 `cli/agent.rs` 的 `--target` 写 `X-Screenpipe-Agent`，故 `AgentClient` 连同 `from_name`/`as_str` 原样移入 `cli/agent.rs`（删除仅遥测使用的 `COUNT`），模块与 `lib.rs:85` 声明一并消失。
- 死代码清理（T016/T017 删除后暴露）：`routes/search.rs` 的 `SearchCacheEntry.result_count` 字段与构造赋值（唯一读取方是已删的 API 归因统计）；`meeting_watcher/shared/state.rs` 未使用的 `DatabaseManager` import；`routes/health.rs` 的 `classify_vision_reason` 仅被同文件测试使用，标注 `#[cfg(test)]` 消除生产死代码告警（测试保留）。
- 保留判定：`routes/health.rs` 的 `classify_vision_reason_with_ocr` 是生产路径（`:1568`）消费的本地健康分类，不动。
- 验证：`PATH=~/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH cargo check -p screenpipe-engine` → **0 error**，engine 仅剩 `screenpipe-core` 的既有 `admission_for_model` 警告；`cargo test -p screenpipe-engine --lib` → **1765 passed / 0 failed / 10 ignored / 0 filtered out**（201.44s，全 crate lib 测试）。
- 桌面侧未触及（本任务只改 engine），T022 的 `bun run test:tauri` 范围不变。

**T019（2026-11-19）**：资源监控的远程上报已删除，本地采样、日志与泄漏告警保留。

- 删除：`ResourceTelemetryReporter` 的 `posthog_client`/`posthog_enabled`/`distinct_id` 字段、`send_to_posthog()`、`log_status()` 的 PostHog 分支、`record_leak_sample()` 的 Sentry `capture_message`（本地 `warn!` 保留）、`RESOURCE_PROCESS_GROUPS`/`insert_process_breakdown_properties()`、`HardwareInfo`/`detect_gpus*`/`run_cmd_with_timeout`（纯上报属性采集；本地日志只需要核数，改为 `cpu_count` 字段）。
- 接线清理：`new(telemetry_enabled)` → `new()`，`start_monitoring(interval, posthog_interval)` → `start_monitoring(interval)`；调用点 `bin/screenpipe-engine.rs`、桌面 `server_core.rs` 同变更更新；`SCServer.diagnostic_report_interval` 字段与初始化删除（无读取者）；`telemetry_reporting.rs` 的 `RESOURCE_DIAGNOSTIC_REPORT_INTERVAL`/`DESKTOP_DIAGNOSTIC_REPORT_INTERVAL`/`CLI_DIAGNOSTIC_REPORT_INTERVAL` 在最后一个消费者消失后同变更删除；`resource_summary.rs`（只服务上报窗口摘要）整文件与 `lib.rs` 声明删除。
- 保留：`ResourceTelemetryReporter`/`ResourceMonitor` 别名、本地 `ResourceSnapshot` 日志、`SAVE_RESOURCE_USAGE` JSONL、process breakdown 本地日志、allocator 压力释放、`RestartSignal`、泄漏哨兵与单次本地 `warn!`、`DiagnosticShutdown`/`finish_report`（`server.rs` 字段、`bin` 与桌面 `server_core.rs:1133` 的 `flush()` 仍消费）。
- 验证：`cargo check -p screenpipe-engine` → **0 error / 0 warning**（仅 `screenpipe-core` 既有 `admission_for_model` 警告）；`cargo test -p screenpipe-engine --lib resource_monitor::` → **6 passed / 0 failed / 1765 filtered out**；`cargo test -p screenpipe-engine --lib telemetry_reporting::` → **3 passed / 0 failed / 1768 filtered out**。
- 桌面侧 `server_core.rs` 改动未经官方 `bun run test:tauri` 验证（与 T016 同样处理），**T022 必须补跑**；队列不可用记 blocked。

**T020（2026-11-19）**：engine 二进制的 Sentry 初始化与启动遥测已删除。

- 删除：`setup_logging()` 的 Sentry tracing layer 与 `disable_telemetry` 形参（两个调用点同变更改为两参）；Sentry `init`（DSN、`release_name`、`before_send` 路径脱敏与噪声过滤、`cli_settings`/`TelemetryContext` scope 注入）；panic hook 中的 `TelemetryContext::from_env()` 本地归因与 `sentry::capture_message`/`flush`；启动横幅的 `telemetry` 行；`--disable-telemetry` 提示与「telemetry is disabled」横幅；CI 环境的 `analytics_enabled` 强制关闭块（该字段的最终删除归 T021/T042）。
- 保留：panic→`last-panic.log`（`rotate_panic_log`/`write_panic_log`、backtrace、tokio 关停噪声抑制、默认 hook）、stdout/文件 tracing layer、`SCREENPIPE_LOG` 过滤、本地资源采样。
- 依赖：`crates/screenpipe-engine/Cargo.toml` 移除 `sentry`；根 `Cargo.toml` 的 workspace `sentry` 声明与桌面 `src-tauri` 的 `sentry`/`tauri-plugin-sentry` 不动（归 T023–T026）。`connections_api.rs` 的 `"sentry"` 是用户可连接的 MCP 目录条目，非遥测，保留。
- 验证：`cargo check -p screenpipe-engine --all-targets` → **0 error / 0 warning**（仅 `screenpipe-core` 既有 `admission_for_model` 警告）；`Cargo.lock` 随依赖移除更新。
- 启动横幅、`/health` 与旧配置冷启动的运行时验证归 **T022**（需真实二进制）。

**T021（2026-11-20）**：CLI 的遥测开关与 `analytics_enabled` 读取已删除。

- 删除（`crates/screenpipe-engine/src/cli/mod.rs`）：`RecordArgs.disable_telemetry` 及 `--disable-telemetry` clap 定义；`RecordArgSources.disable_telemetry`、其 `from_command_line` 映射与 `any_source` 项；`to_recording_settings()` 的 `analytics_enabled: !self.disable_telemetry`；设置合并路径的 `if sources.disable_telemetry { settings.analytics_enabled = ... }`。
- 删除（`crates/screenpipe-engine/src/recording_config.rs`）：`RecordingConfig.analytics_enabled` 字段与 `analytics_enabled: settings.analytics_enabled` 映射。
- 保留（按任务约定）：`crates/screenpipe-config/src/recording.rs` 的 `RecordingSettings.analytics_enabled`（字段 `:891`、默认 `true` `:1068`）——桌面 `store.rs:2244`、`acquisition_handoff.rs:470/490`、`managed_settings.rs:685` 仍读取；字段最终删除与最后调用点并入 T042（acquisition 读取方归 T035）。
- 帮助文本/横幅：`--disable-telemetry` 提示与 telemetry 横幅已由 T020 删除；`rg 'disable_telemetry|disable-telemetry' crates/screenpipe-engine/src crates/screenpipe-config/src` → 无匹配。
- 验证：`cargo check -p screenpipe-engine --all-targets` → **0 error / 0 warning**（仅 `screenpipe-core` 既有警告）；`cargo test -p screenpipe-config` → **50 passed / 0 failed**；`cargo test -p screenpipe-engine --lib` → **1761 passed / 0 failed / 10 ignored**（199.41s；比 T018 少 4 项是 T019 删除的上报窗口测试）。
- 兼容性记录：`packages/cli/npm-e2e/README.md:44` 与 `tests/record.ts:24` 仍传 `--disable-telemetry`，clap 现在会拒绝该参数；不改该 e2e，列入 T058/T060 破坏性变更清单复核。

## 7. CLI wrapper（npm 包）

**T012（2026-11-19）**：CLI wrapper 与安装脚本的统计调用已删除。

- 删除：`packages/cli/screenpipe/lib/telemetry.js` 整个模块（`telemetryDisabled`、`trackCliEvent`、`posthogPayload`、`baseProperties`、`commandClassification`、`supportTelemetryContext`）；`lib/cli.js` 的 telemetry require、`--disable-telemetry` 解析、完成事件与 `SCREENPIPE_DISTRIBUTION` 注入；`scripts/postinstall.js` 的 PostHog 安装事件；`scripts/postinstall.sh` 的遥测块（原 `:105-212`，含内嵌 Node heredoc 与 API key）及其孤立 helper。
- 保留：异步 spawn 与事件循环理由、缺失二进制错误、信号转发（SIGHUP/SIGINT/SIGTERM）、退出码与 re-raise、Windows/Unix 安装分支、ffmpeg/linux-deps/quarantine 安装步骤。
- 命令与结果：`bun test packages/cli/screenpipe/lib` → **3 pass / 0 fail**（1 file，bun 1.4.4）；用例数 3 > 0。
- 测试改为断言：`telemetry.js` 不存在；`lib/cli.js`/`scripts/postinstall.js`/`scripts/postinstall.sh` 不含 telemetry 引用、`posthog`、`fetch|http.request|XMLHttpRequest`；wrapper 保留 `child.kill(signal)`、`process.exit(status ?? 0)`、`128 + signalNumbers[signal]` 契约。
- 残留核对：`grep -n 'posthog\|telemetry' scripts/postinstall.sh lib/cli.js scripts/postinstall.js` → 无匹配（exit 1）。

**T015 退出验证（2026-11-20，HEAD `a425a006d`）**：

- 生产源码 `rg -n -i 'posthog|sentry|telemetry|analytics' packages/cli/screenpipe/lib packages/cli/screenpipe/scripts -g '!*.test.js'` → **NO_MATCH**（exit 1）；`packages/cli/screenpipe/package.json` 无遥测依赖。
- 安装脚本语法：`node --check scripts/postinstall.js` → ok；`bash -n scripts/postinstall.sh` → ok。`postinstall.js` 只 spawn `postinstall.sh` 并统一 `exit 0`，无网络上报。
- 单元测试：`bun test packages/cli/screenpipe/lib` → **3 pass / 0 fail**（1 file，bun 1.4.4）。
- 宿主冒烟（受控 fixture：临时目录伪造 `@screenpipe/cli-darwin-arm64/bin/screenpipe`，经 `NODE_PATH` 解析，本机无真实二进制）：
  - 命令转发：`node lib/cli.js hello world --foo=bar` → 子进程收到 `hello world --foo=bar`，wrapper exit 0。
  - 退出码透传：fixture exit 7 → wrapper exit 7。
  - 信号转发：向 wrapper 发 `SIGTERM` → 子进程收到 TERM、wrapper exit 143、`pgrep` 无遗留子进程。
  - 旧环境变量副作用：`SCREENPIPE_DISABLE_TELEMETRY=1 DO_NOT_TRACK=1 SCREENPIPE_SDK_TELEMETRY=0` 下命令正常转发，exit 0，无额外行为。
- 破坏性变更（不在本任务修改）：旧 `--disable-telemetry` 现由 wrapper 原样转发，clap 会拒绝；`packages/cli/npm-e2e/{README.md:44,tests/record.ts:24}` 仍传该参数，归 T058/T060 清单。

## 8. SDK

**T013（2026-11-19）**：SDK 遥测与 Sentry 已删除，录制、暂停/恢复、权限与结构化错误路径保留。

- 删除：`session/telemetry.js`、`session/telemetry-core.js`（整文件）；`session/index.js` 的遥测导出与选项接线；`tauri/index.js` 的 `identify`/遥测调用；`tauri/rust/src/telemetry.rs`（整文件）；`tauri/rust/src/lib.rs` 的 `Telemetry` 状态、`emit_event` 上报 tap、`ScreenpipeConfig::{user_id,app_name,telemetry}`、`IdentifyOptions`、`screenpipe_identify` 命令；Swift `ScreenpipeClient.swift`/`NodeJSONLineTransport.swift` 的 user_id/app_name/telemetry 参数；`bridges/node-json-session.mjs`/`Resources/screenpipe-node-bridge.mjs` 的遥测 env 透传；`index.d.ts`/`session/index.d.ts`/`tauri/index.d.ts` 的遥测类型；README 与 `docs/integration.md` 的遥测说明；`tauri/rust/Cargo.toml` 的 `reqwest` 依赖。
- 生成物：`tauri/rust/build.rs` 移除 `screenpipe_identify`；`permissions/autogenerated/{commands/screenpipe_identify.toml,reference.md}`、`permissions/default.toml`、`permissions/schemas/schema.json` 由插件构建重新生成（非手改）。
- 测试改写：`__test__/telemetry.test.mjs` 改为断言「旧 telemetry 选项/环境变量不产生请求、identify 命令不在插件面」；`telemetry_tauri.test.mjs`、`bridge_telemetry_env.test.mjs`、`electron_helper.test.mjs`、`session_events.test.mjs` 同步为无遥测行为。
- 命令与结果：
  - `bun install` → ok；`bun run build:debug`（napi debug addon）→ 成功。
  - `cd packages/sdk && bun run test` → **84 tests / 78 passed / 2 failed / 4 skipped**，exit 1。失败：`__test__/lifecycle.test.mjs` 的 `framesWritten() grows`（0→0）与 `__test__/stress.test.mjs` 的 200-call burst（184.6s > 10s）。二者依赖真实 capture 计数与 debug addon 性能，本任务未改这两个文件；**按 failed 原样记录**，未做改动前基线对照。
  - `bun run test:rust` → `cargo test --lib` **0 tests**（ok；不记「通过」）。
  - `cd packages/sdk/tauri/rust && cargo check -p screenpipe-tauri` → exit 0（1 个既有 `screenpipe-core` 警告）。
  - `bun run build`（release）→ **blocked**：`target/release/deps/libsqlx_macros-*.dylib` 损坏（mis-aligned LINKEDIT string pool）；按约定不 `cargo clean`、不覆盖 target，未重试。
  - typecheck：`package.json` 无 typecheck 脚本 → **not-run**。
- 破坏性变更：`ScreenpipeConfig.user_id/app_name/telemetry()`、`IdentifyOptions`、Tauri 命令 `screenpipe_identify`、JS `identify`/`telemetry` 选项、`SCREENPIPE_SDK_TELEMETRY`/`DO_NOT_TRACK`/`SCREENPIPE_DISABLE_ANALYTICS` 读取全部不存在（非 no-op）；Rust 桥接签名变更由 T059/T060 汇总进 §18。

**T015 退出验证（2026-11-20，HEAD `a425a006d`）**：

- 生产源码 `rg -n -i 'posthog|sentry|telemetry|SCREENPIPE_SDK_TELEMETRY|DO_NOT_TRACK|SCREENPIPE_DISABLE_ANALYTICS' packages/sdk --glob '!**/node_modules/**' --glob '!**/target/**' --glob '!bun.lock' --glob '!**/__test__/**' --glob '!*.d.ts'` → **NO_MATCH**（exit 1）。
- 依赖：`rg -i 'posthog|sentry' packages/sdk/{package.json,tauri/package.json,tauri/rust/Cargo.toml}` → **NO_MATCH**。
- 遥测负面断言与旧选项副作用：`cd packages/sdk && node --test --test-concurrency=1 __test__/telemetry.test.mjs __test__/telemetry_tauri.test.mjs __test__/bridge_telemetry_env.test.mjs` → **9 pass / 0 fail / 0 skip**（144ms）。覆盖：旧 `telemetry`/`telemetryTransport` 选项不产生 transport 与请求；旧 env（`SCREENPIPE_SDK_TELEMETRY`/`DO_NOT_TRACK`/`SCREENPIPE_DISABLE_ANALYTICS`）不创建发送器；`screenpipe_identify` 命令不在插件面；桥接不透传遥测身份；生命周期事件仍到达宿主监听器。
- 全量 `bun run test` 结果沿用 T013（84 tests / 78 passed / 2 failed / 4 skipped；2 项失败为 `lifecycle` 计数与 `stress` 性能，未做改动前基线对照，按 failed 原样记录，不称「既有失败」），本任务未改动 SDK 文件（`git log --oneline -- packages/sdk` 最后一次为 T013 提交）。`test:rust` 0 tests、`cargo check -p screenpipe-tauri` exit 0 同 T013；release build 仍 blocked（损坏的 sqlx_macros dylib），未重试、未 clean。
- Rust 桥接签名变更列入 §18 破坏性清单；`skip` 项保持 skip，不记通过。

## 9. MCP

**T014（2026-11-19）**：MCP Sentry 与 qualified-value 发送已删除。

- 删除 `src/telemetry.ts` 与其测试；`cli.ts`/`index.ts`/`http-server.ts` 移除 Sentry init/capture/process handler 与全部 qualified-value 发送；`call-observation.ts` 重写为仅传播本地 `request_id`（`_meta`/header），不外发；`qualified-value.ts` 保留 `x-screenpipe-agent` 客户端分类，删除 reporter；`package.json` 移除 `@sentry/node`，`bun.lock` 已同步（Removed: 1）。
- 验证：`cd packages/screenpipe-mcp && bun run typecheck` → **exit 0**；`bun run test` → **28 files / 171 tests passed**（vitest 4.0.18，exit 0）。
- 残留说明：`stdio-startup.test.ts`/`http-server.test.ts` 保留「不得出现 `/internal/telemetry` 请求」的负面断言；部分 fixture 仍有 `SCREENPIPE_DISABLE_TELEMETRY`（MCP 内已无消费者，惰性残留，T015 用 `rg` 复核）。同步/设备工具属 T056，engine 路由归 T018（T016 已删除）。

**T015 退出验证（2026-11-20，HEAD `a425a006d`）**：

- 生产源码 `rg -n -i 'posthog|sentry|internal/telemetry' packages/screenpipe-mcp/src packages/screenpipe-mcp/scripts --glob '!*.test.ts'` → **NO_MATCH**（exit 1）；`package.json` 无 `@sentry/*`。
- 旧 env 消费：`rg -n 'SCREENPIPE_DISABLE_TELEMETRY|SENTRY_DISABLED' packages/screenpipe-mcp/src --glob '!*.test.ts'` → **NO_MATCH**；测试 fixture 传入的 `SCREENPIPE_DISABLE_TELEMETRY` 无读取者、无副作用（`SCREENPIPE_LOCAL_API_KEY` 是真实的本地 API 认证输入，与遥测无关，未改动）。
- 宿主冒烟：`cd packages/screenpipe-mcp && bun run typecheck` → **exit 0**；`bun run test` → **28 files / 171 tests all passed**（vitest，4.62s）。其中 `stdio-startup.test.ts`、`http-server.test.ts` 启动真实 stdio/HTTP 宿主并对 `/internal/telemetry` 断言 0 请求；`qualified-value.test.ts`（16 tests）与 `call-observation.test.ts`（2 tests）验证客户端分类与 `request_id` 仅本地传播。
- `qualified-value.ts` 仍保留 `resolveMcpClient`（本地客户端分类），发送器已删；同步/设备工具的「不存在」验证归 T057。

## 10. 客服反馈

**T032（2026-11-20，基线 HEAD `76488be82`，`feature/local-product-cut` worktree）**：删除客服日志轮询/上传链的原生模块与设置入口（FR-008）。

- 删除 `src-tauri/src/remote_support_logs.rs`（822 行）：账号 consent 同步、60s 请求轮询、签名 URL 上传、撤销竞速、`remote-support-log-status` 状态广播（5s replay）与通知。
- `main.rs`：删除 `mod remote_support_logs;` 与 `remote_support_logs::spawn(&app_handle)` 注册（含 personal/managed 注释）；其余后台任务（含 `data_sync::spawn`）未动。
- 前端：删除 `components/settings/remote-support-logs-card.tsx`（182 行）及其测试（249 行）；`privacy-section.tsx` 移除 import、`<RemoteSupportLogsCard />` 渲染与设置搜索索引 "Remote support logs" 条目。
- 核对：`rg -n "RemoteSupportLogsCard|remote_support_logs|remote-support-logs|remote-support-log-status|Remote support logs" apps/screenpipe-app-tauri --glob '!node_modules' --glob '!src-tauri/target'` → 仅 `scripts/i18n/catalogs/zh-CN.json` 的缓存翻译键（生成物料，无调用）。
- 保留（后续任务/已记录）：`diagnostic_logs.rs` 未改；`store.rs` 的 `remote_log_collection_enabled`/`remote_log_collection_user_id` 字段、默认与一次性迁移仍留（本任务后无代码消费者，字段处置按 U0 清单归 T042/T048）；`lib/hooks/use-settings.tsx` 默认值与 `default-settings-remote-logs.test.ts` 未改。
- 命令与结果：`bun run typecheck`（`tsc --noEmit`）→ **exit 0**；`bun run test:tauri remote_support_logs`（前置 `$HOME/.rustup/toolchains/stable-aarch64-apple-darwin/bin` 到 PATH）→ **exit 0**，编译 3m23s，过滤命中 **0 tests（1561 filtered out）**，证明 crate 编译闭合；旧请求/任务/重启状态 fixture 不轮询、不上传的运行验证归 T034。

**T033（2026-11-20，基线 HEAD `52d8cb987`，`feature/local-product-cut` worktree）**：删除手动反馈上传链与云脱敏分支（FR-008、FR-018）。

- 原生：`git rm src-tauri/src/feedback_upload.rs`（2531 行，签名 URL→PUT→confirm、任务生命周期、`feedback-upload-completed` 事件、settings/chat/console/附件打包）；`main.rs` 删除 `mod feedback_upload;`。
- `diagnostic_logs.rs`：新增 `collect_migration_diagnostics_from_root`（2 秒超时、只读 receipt/描述符、不打开录制数据库），承接原 `feedback_upload.rs` 中本地诊断仍需要的迁移/存储元数据；删除无消费者的 `collect_redacted`（其唯一调用者是反馈上传）。
- `feedback_redact.rs`：删除 `CLOUD`/`cloud_redactor`、`ENCLAVE_BUDGET`/`ENCLAVE_CONCURRENCY`/`CHUNK_BYTES`、`is_secret_key`/`strip_secret_keys`/`redact_settings_json`、`chunk_by_lines`/`enrich_chunks_with_deadline`、`redact_pii_for_feedback` 及其 6 个专属测试；保留 `redact_diagnostics_locally` 本地 regex 脱敏（消费者 `diagnostic_logs.rs`、`localization.rs`）。
- **范围外例外（A06）**：`redact_workflow_contribution`、`strict_workflow_redaction`、`CONTRIBUTION_REDACTION` 与 Tinfoil 严格脱敏保留——它服务于用户显式开启的 Workflow 训练贡献，不属于客服/反馈上传链；其 attestation/超时/fail-closed 行为未改。T058 将逐项分类，T065 复核。
- 前端：按 T010 结论「无纯本地日志入口 → 不新增打开目录/复制路径 → 整体删除入口」，删除 `components/share-logs-button.tsx`（883 行）及其测试、`components/feedback-dialog.tsx`、`lib/stores/feedback-store.ts`、`lib/utils/feedback-attachments{,.test}.ts`、`components/__tests__/sidebar-footer.test.tsx`；移除设置页 "Send logs" 卡（`feedback-section.tsx`，文案改为 "Get support or suggest features"）、侧栏反馈按钮、全局错误页 "Report crash"、overlay 时间线错误 "Report crash"、pipe install/store 与聊天错误态的 "Report issue"、`layout.tsx` 的 `<FeedbackDialog />`，以及对应测试 mock。
- 直传链：`app/overlay/page.tsx` 删除 `sendLogs`（`/api/logs`→PUT→confirm）与 "send logs" 按钮，保留 Schedule call/Close/重启失败提示；`components/onboarding/engine-startup.tsx` 删除 `sendLogs` 与 "Send logs" 按钮，保留既有本地 "Logs" 按钮（`revealItemInDir(~/.screenpipe)`）与启动错误呈现/重试。
- CLI：`crates/screenpipe-engine/src/cli/diagnose.rs` 改为纯本地——始终生成临时 bundle 并打印路径，删除 `/api/logs`、`/api/logs/confirm`、`resolve_identifier`/`machine_id`/`is_safe_identifier`/`read_pointer`；`cli/mod.rs` 与 `bin/screenpipe-engine.rs` 移除 `--dry-run`。唯一保留的请求是 loopback `/health` 快照（本地 API，无外部目的地）。`routes/health.rs` 文案由 "send logs from the Help section" 改为 "check the logs in ~/.screenpipe"。
- 本地 bundle 加固：文件名带毫秒并有 `create_new` 独占创建（同秒不覆盖），Unix 权限 `0600`（实测 `-rw-------`/`600`）；`/health` 探测使用 `no_proxy()` 且不跟随重定向，避免代理或 3xx 把本地探测带出 loopback。诊断文件仍可能含敏感文本，只写本机并由用户自行决定是否分享。
- 绑定：`bun run bindings:generate` → 仅删除 26 行（`redactPiiForFeedback`、`startFeedbackUpload`、`FeedbackUploadRequest`），无其他生成差异。
- 命令与结果：`bun run typecheck` → **exit 0**；`bun run test`（全量前端）→ **6665 passed / 1 failed / 1 skipped**；唯一失败为 `components/workflows/workflow-run-progress.test.tsx` 的 `checkedThrough=2026-09-16T21:08:00Z` 在 `Asia/Shanghai` 时区渲染成 "Sep 17, 5:08 AM"（文件未改动、与 T033 无关，属宿主时区依赖，归 T064 记录）；定向 `vitest components/settings/feedback-section.test.tsx components/pipe-install-dialog.test.tsx components/__tests__/pipe-store-error-state.test.tsx` → **13 passed**；`bun run test:tauri feedback` → **exit 0，8 passed / 1 ignored（live enclave eval）**；`... diagnostic` → **exit 0，42 passed**；`cargo test -p screenpipe-engine --lib diagnose`（前置 rustup toolchain PATH）→ **exit 0，0 matched（1771 filtered）**；`cargo run -p screenpipe-engine --bin screenpipe -- diagnose --data-dir <临时目录> --port 39999` → **exit 0**，生成的本地 bundle 中 `api/logs` 命中 **0**，输出明示 "nothing was uploaded"。
- `rg` 残留分类：`app crates` 的非 enterprise 代码已无 `/api/logs`、`feedback_upload`、`redact_pii_for_feedback`；仍存：①`src-tauri/src/enterprise/sync.rs` 与其测试的 `/api/logs`（企业上传面，T047/T048 删除面）；②`scripts/i18n/catalogs/zh-CN.json` 的 " Send logs"/"Remote support logs" 缓存键（生成物料、无调用，随 T058 分类）；③`lib/utils/tauri.ts` 的 `getLogFiles` 绑定已无前端消费者（本地日志命令，非上传；T059 复核）；④`crates/screenpipe-core/src/pii_removal.rs:359` 的历史注释引用 `share-logs-button.tsx`（测试理由，无运行消费者）；⑤`evals/coding-agent` 的 log-share fixture 以历史 `fix_commit` 为沙箱来源，不依赖当前工作树文件。
- 未做（后续）：旧请求/任务状态 fixture 的启动不轮询验证与 `test:tauri remote_support_logs` 复跑归 T034；`store.rs` 的 remote-log 字段、`getLogFiles` 绑定处置归 T042/T048/T059。

**T034（2026-11-20，基线 HEAD `94467f34d`，同日补齐启动验证）**：U5 客服/反馈退出验证（FR-008、FR-020；SC-001）。**已勾选，补齐证据见本条末。**

- `diagnostic_logs.rs` 的收集/轮转/大小/隐私约束未变：T033 对该文件的改动只有①迁入只读迁移元数据 helper（2 秒超时、不打开录制数据库）②删除无消费者的 `collect_redacted`；`MAX_FILES`/`MAX_FILE_BYTES`/`MAX_BUNDLE_BYTES`/`MAX_REDACTED_BUNDLE_BYTES`/`REDACTION_TIMEOUT`、符号链接拒绝、仅接受 screenpipe 日志名、失败返回显式本地错误均原样。
- 命令与结果（前置 `$HOME/.rustup/toolchains/stable-aarch64-apple-darwin/bin` 到 PATH；每条命令单独保存完整日志并用 `$?` 记录退出码）：
  - `bun run test:tauri remote_support_logs` → **exit 0，0 tests（1529 filtered）**，crate 编译闭合；
  - `bun run test:tauri feedback` → **exit 0，8 passed / 1 ignored（live enclave）**；
  - `bun run test:tauri diagnostic` → **exit 0，42 passed**（覆盖 bundle 上限、文件数上限、轮转后 last-panic 保留、PII/凭据失败可见、UTF-8 截断、symlink 不跟随、仅 screenpipe 日志名、存储/迁移元数据无引擎可用）；
  - `bun run test:tauri remote_log_collection` → **exit 0，4 passed**：旧 `remoteLogCollectionEnabled`/`remoteLogCollectionUserId` 缺失、显式 true、一次性迁移与后续 opt-out 均能加载，字段不被任何运行路径读取。
- 旧请求/任务状态：`remote_support_logs.rs` 与 `feedback_upload.rs` 已删除，`remote-support-log-status`/`feedback-upload-completed` 事件无定义、无监听；`rg` 证明 `remote_log_collection_*` 的消费者只剩 `store.rs` 的默认/迁移/测试与 `use-settings.tsx` 默认值，无轮询、无上传；`feedback_upload` 的 job 状态原本只在内存，重启无恢复点，现整模块不存在。企业 `enterprise/sync.rs` 的 `log-requests` 面在 consumer/local 构建是 no-op stub（`main.rs:2323-2326` 注释与 env 条件），且属 T047/T048 删除面。
- 本地诊断可访问性：`cargo run -p screenpipe-engine --bin screenpipe -- diagnose --data-dir <临时目录> --port 39999` → **exit 0**，写出临时 bundle 且不含 `/api/logs`；`/health` 不可达时 bundle 明确写 "[server not reachable]"，本地目录/文件路径正常；`test:tauri diagnostic` 的 last-panic/health 相关用例通过。
- **整包补跑（2026-11-20，HEAD `212a0911a`）**：`bun run test:tauri`（无过滤器，完整 `/tmp/t034-full-native.log`）→ **exit 101，1507 passed / 9 failed / 13 ignored（1529 tests）**。9 项失败逐项登记，均不在 U5 客服/反馈删除面：
  1. `store::tests::new_store_marks_remote_control_preferences_as_inherited`：期望 `remoteControlPreferences.semanticContext = Null`，实得 `true`。`store.rs` 未被本分支任何提交修改（`git log --oneline Master-2..HEAD -- src-tauri/src/store.rs` 无输出），断言与种子来自 Master-2 既有提交；T036 将删除该字段与测试。
  2. `enterprise::managed_settings::tests::complete_policy_transaction_persists_without_windows_and_preserves_pending_work`：期望 `ai_presets.len()==2`（含 `screenpipe-cloud`），实得 1。Master-2 提交 `2f45a66d8`（seed unconfigured preset instead of Cloud default）移除了 Cloud 预设种子；T016/T023 对该文件只删遥测调用。
  3. `health::tests::overlay_failure_details_are_brief_specific_and_privacy_safe`：`MANUAL_SCREEN_CAPTURE_RECOVERY_DETAIL` 为 52 字符，测试断言 ≤49。常量由 Master-2 `6d12203db` 引入，断言来自更早提交；本分支未改该断言（T023 只删遥测调用）。
  4. `enterprise::sync::tests::fulfill_frame_requests_splits_large_manifest_without_dropping_ids`（requested 0 vs 21）、`enterprise::sync::tests::readable_frame_upload_failure_retries`（0/0/0 vs 1/0/1）、`enterprise::sync::screenshot_delivery::tests::first_ready_jpeg_uploads_before_a_later_local_read_finishes`（Elapsed）——计时/上传型断言；两文件未被本分支修改。
  5. `updates::tests::await_safe_restart_returns_pending_on_timeout`（proceed vs pending）、`workflow_video::tests::workflow_video_renderer_success_failure_and_cancel`（ffmpeg mock 未收到请求）、`skills::tests::validate_repo_rejects_junk`（`../etc` 相对路径）——计时/本机工具路径依赖；三文件未被本分支修改。以上未做基线 worktree 对照，按「未归因于本分支改动，但有环境/基线嫌疑」如实记录，不称通过。
- **缺口（not-run，已补齐）**：①~~整包补跑~~（已完成，结果见上）；②「旧请求/任务状态 fixture + 真实 App 启动确认不轮询、不上传」未执行（已在下方补齐）。
- **启动验证补齐（2026-11-20，基线 HEAD `5651da89e`）**：复用 T038 的隔离本地版 dev 启动（官方 `bun run dev:tauri`，数据目录 `/tmp/sp007-t038/data`，API `3939`、focus `15435`，`TAURI_CONFIG` 标识符覆盖避免触碰已安装实例），fixture 显式注入旧客服同意状态 `remoteLogCollectionEnabled=true`、`remoteLogCollectionUserId="user_fixture_t038"`，与远控旧键一起写入 `store.bin`/`store.bin.last-good`/`.last-good.prev`。应用正常启动并运行约 1 分钟：`remote_support_logs.rs`/`feedback_upload.rs` 已不存在（T032/T033 删除），日志对 `remote_support|support_log|feedback|api/logs|posthog|sentry` 命中 **0**，`remote-support-log-status`/`feedback-upload-completed` 无定义、无监听；进程 socket 1s×5 采样仅 loopback（API 3939、focus 15435），无外发。旧 job 状态原本只在已删除模块的内存里，无重启恢复点；磁盘上可留存的旧状态即 store 的两个字段，本次 fixture 覆盖了真实旧同意态。生产实例 PID 1437/:3030 全程健康，`~/.screenpipe` 未被本实例写入（store.bin mtime 保持 08:43，早于本次 08:55 启动）。与上一段 `remote_log_collection` 4 passed、`remote_support_logs` 0 tests、`feedback` 8 passed/1 ignored、`diagnostic` 42 passed 共同关闭 T034 唯一缺口；整包 9 项基线失败仍按上文记录，不称全绿。证据细节见 §11 T038。

## 11. acquisition 与策略

**T035（2026-11-20，基线 HEAD `212a0911a`，`feature/local-product-cut` worktree）**：删除 acquisition handoff（FR-009）。

- `git rm src-tauri/src/acquisition_handoff.rs`（1019 行）：下载 possession→账号绑定（claim/bind/verify）、Keychain pending 记录与 verifier、tombstone 退役标记、`watch_settings` 账号/analytics 监听、后台 `run()` 与 `spawn`、一次性远程解绑整体删除；`main.rs` 删除 `mod acquisition_handoff;` 与启动注册 `acquisition_handoff::spawn(app_handle.clone())`。
- `auth_token.rs::store_cloud_token` 删除 acquisition 的 previous/next subject 比较与 `retire()`/`wake()` 调用；`commands.rs::set_cloud_token` 的「账号是否真正变化」判定改用 `auth_token::token_subject`（与原 `acquisition_handoff::subject` 同一 payload 形状检查），仅服务于 managed 部署下账号切换时的既有录制 revoke；JWT 签名仍由 API 校验，本地只做形状检查，同一账号刷新 token（签名/iat 变化）不会被误判为换号。新增测试 `auth_token::tests::extracts_only_user_subject_from_session_jwt`：合法 `user_*` sub、附加 claims 稳定、非 `user_` 前缀/非法字符/超长/缺 sub/非 JWT 全部拒绝（保留原 helper 对空后缀的宽读语义，未收紧）。
- 无 tombstone、无自动 cancel、无一次性远程解除：整模块删除后 `rg -n "acquisition_handoff" apps crates scripts packages` → **NO_MATCH（exit 1）**。既有 Keychain pending/tombstone 文件（若有）不读取、不删除、不迁移，保留为用户数据；没有新增清理或删除逻辑。
- `telemetry_disabled_by_env`：删除前桌面端最后调用点在 `acquisition_handoff.rs:470`（`analytics_enabled && !telemetry_disabled_by_env()`）；删除后 `rg -n "telemetry_disabled_by_env" apps/screenpipe-app-tauri/src-tauri/src` → **NO_MATCH（exit 1）**，桌面端 0 消费者。engine 端仅剩 `crates/screenpipe-engine/src/analytics.rs` 的定义与单测（T016/T023 已清调用点），符号最终删除归 T042。
- `components/onboarding/acquisition-step.tsx` 归属核对：T027 已删除 attribution/UTM/PostHog；当前组件只把 `acquisitionSource` 写入本地 settings（`lib/hooks/use-settings.tsx` 类型字段、onboarding 流程、e2e 读取），生产代码无消费者、无外发请求、无远端解除。删除这个问题本身属于产品 UX 决策，不在 T035「删除 acquisition handoff 模块」范围内；保留并在此登记，供 T045/后续 UX 决策引用。
- 命令与结果：`cd apps/screenpipe-app-tauri && bun run test:tauri auth_token::tests::extracts_only_user_subject`（前置 `$HOME/.rustup/toolchains/stable-aarch64-apple-darwin/bin` 到 PATH、`set -o pipefail`）→ **exit 0，1 passed / 0 failed（1515 filtered）**，`-p screenpipe-app --bin screenpipe-app` 编译闭合。删除后主测试二进制由 1529 降至 1516：−14 个 acquisition 编译期测试（3 个 Linux 专属用例在 macOS 未编译）+1 个新测试；整包 native suite 的 9 项失败与归因见 §10 T034，均与本次删除无关。
- 未勾选项（归 T036/T038）：`remoteControlPolicy`/`remoteControlPreferences` 与旧策略快照启动验证、`test:tauri store`/`notifications`、本地 `/notify` 可用性。

**T036（2026-11-20，基线 HEAD `63f56832b`，`feature/local-product-cut` worktree）**：删除 `store.rs` 的远控策略字段解析与消费（FR-011、FR-018）。

- `SettingsStore::default()`：删除 `remoteControlPreferences`/`remoteControlPolicy` 的 seed 对象（新装继承 null、schemaVersion 1 默认值、`extra: remote_control`），改为 `extra: Default::default()`；注释中「Rust 在 frontend 挂载前持久化远控默认/强制执行」的说明一并删除。
- `to_recording_settings()`：删除 `remoteControlPolicy`（仅 `schemaVersion == 1`）的 emergency force-off 应用——`semanticContext`/`coreAudioSystemAudio`/`smartRecording`/`filterMusic`/`prioritizeInputLatency` 的 `forceDisabled` 与 `aecMode.forceDisabled`→`AecMode::Off` 整块；本地恒开语义（semanticContext 恒 true、smartRecording 默认/managed 覆盖）保留。
- 宽读与旧数据：`#[serde(flatten)] extra` 未变，旧 store 中的 `remoteControlPreferences`/`remoteControlPolicy` 仍可反序列化并被原样 round-trip，不主动清除、不写迁移标记、不新增清理逻辑（保存路径会保留 `extra` 内的未知键）。last-good/last-good.prev 的通用快照/轮转/恢复机制未改（T007 结论）；两条路径加载旧快照时这两个键只作为未知字段被忽略，不再产生任何强制行为。
- 测试：删除 `remote_force_offs_win_after_recording_settings` 与 `new_store_marks_remote_control_preferences_as_inherited`（后者即整包补跑中的基线失败项，随字段删除消失，不是改为通过）；`structured_context_is_automatic_before_frontend_startup`/`smart_recording_is_automatic_for_legacy_stores_before_frontend_startup` 移除 remote 偏好/force-off 断言，保留本地自动开启断言；`managed_smart_audio_choice_overrides_the_default`（改名）保留 managed 覆盖断言，删除 emergency-off 尾部。
- 命令与结果：`cd apps/screenpipe-app-tauri && bun run test:tauri store::tests`（前置 rustup PATH、`set -o pipefail`）→ **exit 0，101 passed / 0 failed（1413 filtered）**。原生其余模块 `rg -n "remoteControlPolicy|remoteControlPreferences" apps/screenpipe-app-tauri/src-tauri/src` → **NO_MATCH（exit 1）**。
- 未做（T037）：`lib/desktop-remote-control.ts` 与其测试、`lib/utils/validation.ts` schema、`lib/hooks/use-settings.tsx` 归一化/默认、`components/desktop-remote-control.tsx` 与录制/通用设置 UI；本任务后到 T037 前，前端仍可能把旧键写回 store（宽读保留），但 Rust 不再 seed、不再强制执行。

**T037（2026-11-20，基线 HEAD `43d8ff997`，`feature/local-product-cut` worktree）**：删除前端远控策略层并保留本地 AEC 能力（FR-011）。

- `git rm lib/desktop-remote-control.ts`（682 行）与 `lib/desktop-remote-control.test.ts`（477 行）：布尔控制注册表、schema-v1 策略快照解析/归一化、preferences 继承与迁移、managed/remote 取值解析、`buildDesktopRemoteControlPatch`、autoUpdate 强制开启、AEC remote policy 全部删除。
- 新增 `lib/aec-mode.ts`（仅本地能力）：`AecMode`、`normalizeAecModeForPlatform`、`getAecModeSettings`，逻辑从原模块原样迁移（平台不匹配回落 `off`，一个选择展开为四个持久化布尔字段）；新增 `lib/aec-mode.test.ts` 覆盖 4 种模式 × 平台匹配/不匹配与四字段映射。
- `components/settings/recording-settings.tsx`：AEC 开关改为直接保存本地选择（`normalizeAecModeForPlatform` + `getAecModeSettings`），不再写 `remoteControlPreferences`、不再被 remote `forceDisabled` 禁用、不再显示「remote safety control」提示；平台校准同步 effect 保留。
- `components/settings/general-settings.tsx`：删除 `getRemoteAutoUpdatePolicy` 与 `autoUpdateForcedByRemote`，更新开关不再被 remote 强制开启/禁用，提示文案恢复为本地说明；本地 `autoUpdate` 保存不变。
- `lib/hooks/use-settings.tsx`：删除 `remoteControlPreferences`/`remoteControlPolicy`/`semanticContextPreference` 类型、默认值与归一化/迁移块（含 legacy `semanticContextRemote*` 键的删除逻辑）；`experimentalMeetingPiggyback` 默认值改为字面量 `true`；`aecMode` 改用本地 `AecMode` 类型。旧键仍随 store 宽读存在，不主动清除（不写迁移标记）。
- `lib/utils/validation.ts`：删除 `remoteControlPreferencesSchema`/`remoteControlPolicySchema`/`booleanRemotePolicySchema`；保留本地 `aecMode` 枚举校验（不再嵌套于远控偏好）。
- `components/desktop-remote-control.tsx`：本 checkout 中不存在（T027 已删除挂载与文件），`rg` 确认无任何 `desktop-remote-control` 引用。
- 命令与结果：`bun run typecheck`（`tsc --noEmit`）→ **exit 0**；定向 `bun x vitest run --config vitest.config.ts lib/aec-mode.test.ts lib/hooks/__tests__/default-settings-local-controls.test.ts` → **2 files / 3 tests passed**；默认设置组（activities/headless/input-capture/pii/remote-logs/local-controls/collection-normalization）→ **7 files / 24 tests passed**；全量 `TZ=UTC bun run test` → **exit 0，601 files passed / 1 skipped，6650 tests passed / 1 skipped**。`rg -n "desktop-remote-control|remoteControlPolicy|remoteControlPreferences|semanticContextPreference|getRemoteAecModePolicy|getRemoteAutoUpdatePolicy" apps/screenpipe-app-tauri`（排除 node_modules/target）→ **NO_MATCH（exit 1）**。
- 测试文件重命名：`lib/hooks/__tests__/default-settings-remote-controls.test.ts` → `default-settings-local-controls.test.ts`，移除 remote 默认断言，保留本地录制/更新默认断言。
- 保留：本地设置保存路径、`store://change`（Rust localization 监听与 dev mock）未改；AEC 平台校准与「一个选择 → 四字段」持久化行为保留。
- 未做（T038）：旧策略 store / last-good / prev 快照的真实启动加载、`test:tauri store` 整包过滤器与 `notifications`、本地 `/notify` 可用性（T036 仅跑过 `store::tests` 子集）。

**T038（2026-11-20，基线 HEAD `5651da89e`，`feature/local-product-cut` worktree）**：U6 退出验证（FR-009、FR-011；SC-001、SC-004）。

- 过滤器（最终工作树，含新增回归测试；前置 rustup PATH、`set -o pipefail`）：`bun run test:tauri store::tests` → **exit 0，102 passed / 0 failed**（101 + 新增 `store::tests::legacy_remote_policy_is_ignored_and_preserved`）；`... notifications` → **exit 0，107 passed / 0 failed**；`... acquisition_handoff` → **exit 0，0 tests（1515 filtered）**，crate 编译闭合。0 命中后按任务要求跑整包：`/tmp/t038-full-native.log` → **exit 101，1492 passed / 9 failed / 13 ignored**；9 项与 §10 T034 已归类的基线/环境失败同组（enterprise managed_settings、enterprise sync ×3、disk_usage 缓存遍历、health 常量长度、skills 相对路径、updates 计时、workflow_video ffmpeg mock），均不在 U6 删除面。新增测试为纯测试改动，最终定向结果 102 passed；整包未重跑，不宣称全绿。
- 隔离启动方式：官方 `bun run dev:tauri`，`SCREENPIPE_DATA_DIR=/tmp/sp007-t038/data`、`SCREENPIPE_PORT=3939`、`SCREENPIPE_FOCUS_PORT=15435`、`SCREENPIPE_LOCAL_EDITION=1`、`SCREENPIPE_I18N_MODE=cached`、`env -u SCREENPIPE_DEV_USE_PROD_DATA`，另以 `TAURI_CONFIG='{"identifier":"screenpi.pe.dev"}'` 覆盖标识符。**发现并记录的上游缺口**：不带标识符覆盖时，dev 启动先后被 `/focus`（生产 :11435）与单实例 socket（`/tmp/screenpi_pe_si.sock`，dev 隔离只覆盖 data/ports，不覆盖 identifier）交给已安装实例并静默退出；两次均未写数据（`~/.screenpipe/store.bin` mtime 保持 Nov 20 08:43，早于该次启动），生产 PID 1437/:3030 全程健康。带覆盖后用同一官方脚本一次启动成功，未修改工作树。
- 空 store 首启：`POST /notify {"title":"T038 fixture","body":"local notification works"}` → `200 {"success":true}`；`GET /notifications` 返回该条（`notifications.json` 296 B 落盘）。store 142 键，无 `remoteControlPreferences`/`remoteControlPolicy`（T036 的 seed 删除在运行时可见），`remoteLogCollectionEnabled=false`。
- fixture（停机注入 `store.bin` 并同步 last-good/prev）：旧 `remoteControlPreferences`（semanticContext/filterMusic=false、aecMode=off）、`remoteControlPolicy`（schemaVersion 1、布尔项全部 `forceDisabled`、aecMode `forceDisabled` 默认 macos、autoUpdate `forceEnabled`）、`semanticContextPreference=false`/`RemoteDefault=false`/`RemoteForceDisabled=true`、`remoteLogCollectionEnabled=true`、`remoteLogCollectionUserId="user_fixture_t038"`；本地 `enableSemanticContext=false`、`filterMusic=true`、`aecMode="screenpipe"`。
- 带 fixture 重启：应用正常启动（server+capture 成功，无 store 加载错误）；`GET /notifications` 仍返回上一轮通知（持久化可见）；再次 `POST /notify {"title":"T038 fixture loaded"}` → `200`，列表变为 2 条且 `notifications.json` 落盘。启动后 `store.bin` 两个远控键原样保留，本地 `aecMode` 仍为 `screenpipe`、`filterMusic` 仍为 `true`（旧 policy 的 `forceDisabled` 未改写任何本地值），`store.bin.last-good`/`.last-good.prev` 同样保留旧键。有效语义由新增回归测试断言：semanticContext 恒开、filterMusic 保持本地 true、AEC 保持本地 `Macos`（非强制 `Off`）、旧键经序列化 round-trip 保留。
- 无远控/客服活动：启动日志（550 行）对 `remote_support|support_log|feedback|api/logs|posthog|sentry|telemetry|analytics|remoteControl|remote_control` 命中 0（唯一近似项是 `onboarding_completion_persisted` 本地 receipt 的字段名 `telemetry_schema_version`）；进程 socket 1s×5 采样（lsof）仅 `127.0.0.1:3939`/`127.0.0.1:15435`，无任何非 loopback 连接。`acquisition_handoff` 模块不存在，无 claim/bind/cancel/watch 请求可发。
- 清理：隔离数据目录 `/tmp/sp007-t038/data`（含测试期间的本地屏幕帧）在记录证据后删除；仅保留 `/tmp/sp007-t038/*.log` 与 `/tmp/t038-*` 日志。

## 12. 门禁（产品登录/商业状态）

**T039（2026-11-20，基线 HEAD `2a268ec4a`，`feature/local-product-cut` worktree）**：删除启动认证解析与原生门禁分支（FR-012；SC-002）。

- `git rm src-tauri/src/startup_auth.rs`（554 行）：删除 `AuthenticationStatus`（Authenticated/LoggedOut/NotRequired）、`bootstrap`/`resolve`/`resolve_then_initialize`、启动前 `/api/user` 账号刷新（含 401/403 清会话）、`DeferredAccountStart` 与 `SCREENPIPE_STARTUP_AUTHENTICATION_STATUS` 环境变量；启动不再读取账号、计划或企业授权状态。
- `main.rs`：删除 `mod startup_auth;` 与 `startup_auth::bootstrap(&app_handle, &mut store)`；`start_server` 的延迟启动 `defer()` 与恢复 `resume_deferred_account_start()` 调用删除；`RecordingState` 构造移除 `deferred_account_start` 字段；`store` 保留 `mut`（e2e seed 仍需要，加 `#[allow(unused_mut)]`）。
- `recording.rs`：`recording_access_policy` 删除 `AuthenticationStatus` 参数及 LoggedOut/NotRequired 分支；`server_access_allowed`/`recording_access_allowed` 删除 `try_state::<AuthenticationStatus>` 读取与「已登出且未认证」拒绝；以 `personal_access(store) || should_skip_onboarding()` 早退保留本地版与跳过引导的既有可用性，不放宽其他本地保护。删除 `RecordingState::deferred_account_start`、`set_capture_intent` 中的 `cancel()` 与 `resume_deferred_account_start()`；删除 5 个 deferred 调度测试、`signed_out_consumer_cannot_start_recording` 与认证状态专用的 `signup_free_startup_*`；其余策略测试适配为 6 参数。**仍保留（归 T040/T041）**：`local_plan_policy`/企业授权/trial paywall 参数与策略主体。
- `commands.rs`：`set_cloud_token` 不再触发 deferred resume；登出路径不再调用 `deferred_account_start.cancel()`。`config.rs` 测试删除 `DeferredAccountStart` 断言，数据目录重映射与 token 持久化断言保留。
- `window/show.rs`：删除 trial activation 的入口重定向（first summary）。`shortcuts.rs`：删除全局快捷键的 trial 锁定抑制与 `OnboardingStore` 导入。`tray.rs`：从 `TrayMenuData`/`MenuState` 删除 `trial_activation_locked`/`local_personal`/`cloud_subscribed`/`subscription_plan`，删除 Plan/usage 菜单、Upgrade 菜单项与 `tray-upgrade` 事件、`plan_info`、`plan_display_name`/`plan_includes_business` 及其测试；onboarding 未完成时的最小菜单保留（仅 version/Quit）。`health.rs` 经核对无认证状态读取（仅注释），未改。
- 任务原文的 `main.rs:782/791` 对 `telemetry_disabled_by_env()` 引用在当前基线已不存在：T035 后桌面端 0 调用点，符号定义（engine `analytics.rs`）与单测归 T042 删除。
- 命令与结果：`cd apps/screenpipe-app-tauri && bun run test:tauri recording`（前置 rustup PATH、`set -o pipefail`）→ **exit 0，118 passed / 0 failed / 1377 filtered**；编译仅剩既有 `owned_browser.rs` 未用参数告警。`rg -n "startup_auth|AuthenticationStatus|DeferredAccountStart|deferred_account_start|SCREENPIPE_STARTUP_AUTHENTICATION_STATUS" apps/screenpipe-app-tauri/src-tauri/src` → **NO_MATCH（exit 1）**；`rg -n "tray-upgrade|plan_info|plan_display_name|plan_includes_business" apps/screenpipe-app-tauri/src-tauri/src` → **NO_MATCH（exit 1）**。`has_cloud_authentication()` 现无生产消费者（既有方法，未新增 shim；字段/方法处置归 T042/T052 逐字段判定）。

**T040（2026-11-20，基线 HEAD `918331952`，`feature/local-product-cut` worktree）**：删除产品资格门禁与 24h 历史限制（FR-012、FR-020；SC-005）。

- `recording.rs`（−280 行）：删除 `recording_access_policy`/`server_access_policy`/`server_access_allowed`/`recording_access_allowed`/`require_recording_access`/`require_server_access`。删除前逐项核对（`git show HEAD:...`）：这些函数只判定 trial paywall、consumer plan（`local_plan_policy`）、`requires_enterprise_app_for_consumer`、企业 `recording_authorized()` 与 debug dev bypass；内部没有 OS 权限、暂停/过滤、磁盘/完整性判断，故删除不触达本地保护。`start_capture_inner`/`start_capture_internal` 不再读取 `SettingsStore` 判定准入；`spawn_screenpipe` 改为 `set_capture_intent(true)`（该函数仍按 `search_only::capture_paused()`/`is_active()` 折算，Quit 暂停不被覆盖）；`spawn_screenpipe_after_migration` 保留 store 仅用于配置（port/API key/data dir/audio fallback 通知）。
- 本地保护仍由原路径执行：`start_capture_inner` 的 storage-migration 运行检查与 `capture_paused` 拒绝；`spawn_screenpipe_after_migration` 的 `do_permissions_check`（screen/mic）、端口冲突回收、`CaptureSession` 的磁盘压力监控与既有写入路径；未新增任何绕过。删除的 `require_*` 原先只把 health 置为 `Paused` 并返回 `account_required`，现由权限/暂停/磁盘路径按本地结果决定，不因删除而放行受限录制。
- 24h 历史：删除 `refresh_history_access_policy`、`history_access_restricted`（本文件对 `app_mode::for_settings` 的读取随之移除）。`RecordingState.history_access` 保留 `HistoryAccessPolicy::unrestricted()`，app 内已无 `set_last_24_hours` 调用；`is_history_access_restricted` 命令保留但恒报 false，其前端消费者（`use-timeline-cache` 的 `app-entitlement` 限制链）归 T045 删除，engine 侧策略机制保留。**如实记录为残留**：命令本身尚未删除，等 T045 前端清理一并处理。
- `commands.rs`：删除 `set_cloud_token` 后续对 history policy 的 refresh if/else（含 `app_mode::is_managed`）；`restricts_paid_local_features`（非模板 Pipe 上限）保留，归 T041+ 商业额度清理。
- `activity_history.rs`：删除 `FREE_ACTIVITY_HISTORY_HOURS`、`activity_access_range`、`restricted_history_in_range`、`activity_history_is_restricted`、`settings_restrict_activity_history`；`get_activity_history`/`generate_activity_history` 直接返回请求区间（不再返回空默认或裁剪 evidence/coverage）；删除 3 个对应测试。此变更同时移除本文件对 `app_mode::for_settings` 的读取；allowance/quota 仍按 T041 删除。
- `health.rs`：`EngineRespawnCheck` 删 `entitled` 字段、构造与 `should_respawn` 条件；删除 `never_respawns_when_not_entitled` 测试；其余 crash/stop/grace/cooldown/storm guard 与测试保留。
- `search_only.rs`：reopen resume 不再读 store 判断账号，`set_capture_intent(true)`；`storage_migration.rs`：恢复 intent 只看 `saved.recording`。`main.rs`：删除启动时 history refresh 与 server/capture 准入分支，`set_capture_intent(true)`；`app-entitlement-required` 不再从启动路径发出（前端监听清理由 T045 负责）。
- 命令与结果：`cd apps/screenpipe-app-tauri && bun run test:tauri recording`（前置 rustup PATH、`set -o pipefail`）→ **exit 0，107 passed / 0 failed / 1372 filtered**（T039 基线 118 − 删除 11 个产品策略测试）；`... activity_history` → **exit 0，36 passed / 0 failed / 1443 filtered**；`... health` → **134 passed / 1 failed / 1344 filtered**，失败项 `health::tests::overlay_failure_details_are_brief_specific_and_privacy_safe`（tooltip 长度断言）与 T038 整包基线的同一已知失败一致，非本变更引入，原样保留。`rg -n "recording_access_allowed|server_access_allowed|recording_access_policy|server_access_policy|require_recording_access|require_server_access|refresh_history_access_policy|history_access_restricted|activity_history_is_restricted|settings_restrict_activity_history|restricted_history_in_range|activity_access_range|app-entitlement-required" apps/screenpipe-app-tauri/src-tauri/src` → 仅剩 `store.rs:3935` 注释（T042 处理）与 `commands.rs:431 is_history_access_restricted`（见上，T045 处理）；`app_mode::for_settings|app_mode::is_managed` 在 `recording.rs`、`activity_history.rs` → **NO_MATCH（exit 1）**。
- 未做：`store.rs` 字段逐项删除（T042）、activity quota/allowance（T041）、企业模块（T047–T051）、前端 entitlement/usage 与 `is_history_access_restricted` 消费者（T045）。

**T041（2026-11-20，基线 HEAD `d238b9be0`，`feature/local-product-cut` worktree）**：删除活动历史的 allowance/quota 暂停（FR-012）。

- `git rm src-tauri/src/activity_history/quota.rs`（205 行）：删除 `QuotaPause`（`free_chat_limit_exceeded`/`hosted_ai_allowance_exceeded`/`trial_cost_limit_exceeded` 解析、reset 时间提取、退避、`blocks`/`log_outcome`）与 6 个模块测试。
- `activity_history.rs`（−135 行）：删除 `mod quota`/`QuotaPause`/`QUOTA_PAUSE_KEY`/`Sha256` 导入、`quota_context()`（组装 `user.id`/`clerk_id`/`subscription_plan`/`app_entitled`/`credits_balance`/`entitlement`）、`write_quota_pause`/`clear_quota_pause`/`pause_after_quota_error`；`generate()` 不再读取 allowance context 或在成功/失败后写入暂停；调度循环删除 pause 读取、过期清除与 `quota_resumed` 强跑分支，只看 `activitiesNextRunAt` 与本地 `activitiesEnabled`。生成、覆盖区间、下一次运行时间与本地持久化保留；不补生成、不重放旧任务。
- `app_mode::for_settings` 读取已在 T040 随 `activity_history_is_restricted` 删除，本任务 `rg` 复核本文件 **NO_MATCH（exit 1）**。
- 前端同步删除半成品消费者：`components/settings/activities-settings.tsx` 删除 allowance 暂停提示/`Retry summaries` 按钮与 `Button` 导入；`__tests__/activities-settings.test.tsx` 删除 2 个 allowance 测试；`lib/hooks/use-settings.tsx` 删除 `activitiesQuotaPause` 类型。其余活动开关、间隔与 `activitiesNextRunAt` 保留。
- 命令与结果：`cd apps/screenpipe-app-tauri && bun run test:tauri activity_history`（前置 rustup PATH、`set -o pipefail`）→ **exit 0，29 passed / 0 failed / 1443 filtered**（T040 后 36 − 删除 7 个 quota 测试）；`bun x vitest run --config vitest.config.ts components/settings/__tests__/activities-settings.test.tsx` → **2 passed**；`bun run typecheck`（`tsc --noEmit`）→ **exit 0**。`rg -n "activitiesQuotaPause|QuotaPause|quota_context|pause_after_quota|clear_quota|write_quota" apps/screenpipe-app-tauri/src-tauri/src` → **NO_MATCH（exit 1）**。
- 未做：`store.rs` 的 `user.credits/credits_balance/entitlement` 等字段逐项删除（T042）；workflows 用量暂停（`lib/workflows/access.ts`，T045）；翻译目录中遗留的旧文案键不手工清理（生成物，无渲染消费者）。
- **补正（2026-11-20，同日）**：T040 删除 `activity_access_range` 时一并丢失了原来的 `start < end` 无效区间校验。现改为 `requested_range` 返回 `Option`，空区间/倒置区间在 `get_activity_history`/`generate_activity_history` 直接返回空 `PersistedActivityHistory`（与删除前行为一致），新增 `requested_range_rejects_empty_or_reversed_intervals`。`bun run test:tauri activity_history` → **exit 0，30 passed / 0 failed**；`bun run typecheck`（`set -o pipefail` 复核）→ **exit 0**。

**T042（2026-11-20，基线 HEAD `ad888f6bc`，`feature/local-product-cut` worktree）**：删除 store 的 entitlement/credits/usage/allowance 与 trial/paywall 字段，以及共享遥测符号的最后定义（FR-012、FR-018）。

- `store.rs`（−727/+69）：删除 `LocalPlanPolicy`/`Credits`、`has_verified_free_plan`/`local_plan_policy`/`is_free_or_unattributed_user`/`restricts_paid_local_features`/`app_entitled_or_dev`；`User` 删除 `credits`/`stripe_connected`/`stripe_account_status`/`cloud_subscribed`/`credits_balance`；`AIPreset` 删除 `enterpriseManaged`；`OnboardingStore` 删除 `trial_activation_fresh_install`、`TRIAL_ACTIVATION_*` sentinel、`new_install` 标记、`blocks_*`、`apply_trial_activation_rollout` 与 init/reset 中的 marker 逻辑；`managed_mode` 去掉 `app_mode::for_settings` 读取与 `is_enterprise_build` 参数，`restore_headed_mode_for_consumer`/`migrate_timeline_visibility_to_sidebar` 改为纯本地判定；`SettingsStore` 默认不再写 `analyticsEnabled`，删除 `max_non_template_pipes = Some(2)` 的付费限制注入。保留 `user`/`device_id` 容器、`has_verified_paid_plan`/`has_current_app_entitlement`/`requires_enterprise_app_for_consumer`（`app_mode.rs` 仍消费，归 T048）。测试删除 7 个 plan-policy/trial/entitlement 用例并改编 4 个；新增 `retired_telemetry_and_plan_keys_still_load_from_an_old_store`：旧 store 含 `analyticsEnabled`/`analyticsId`/`user.credits` 等键时正常加载，`port`/`disableAudio`/`user.token`/`user.api_key` 保留，未知顶层键留在 `extra`，`user` 内已退役商业键不再回写。
- `commands.rs`：`set_cloud_token` 删除按套餐限制非模板 Pipe 的重载块（含 `restricts_paid_local_features` 与 `personal_access_for_app`）；`set_onboarding_step` 简化为只写 `current_step` 并刷新托盘；`show_shortcut_reminder_impl` 删除 trial 锁定分支。
- `first_run_summary.rs`：删除 `trial_activation_dev_force_enabled`/`has_cloud_auth` 分支与 `dev_summary`，始终走 `activity_history::run_background_pi`（Provider 选择归 T043）。
- `config.rs` 测试：删除 `LocalPlanPolicy::Unknown/VerifiedPaid` 断言，保留 data-dir 与 token 持久化断言。
- `crates/screenpipe-engine/src/analytics.rs`：删除 `telemetry_disabled_by_env()` 与 5 个模块测试，仅保留 `process_priority.rs` 消费的 `env_value_truthy`（源码 header 保留）。
- `crates/screenpipe-config/src/recording.rs`：删除 `analytics_enabled` 与 `analytics_id` 字段及默认值；旧 JSON 中的同名键作为未知键被忽略（测试 fixture 保留该键，删除 `analytics_id` 断言）。`crates/screenpipe-engine/src/recording_config.rs` 同步删除 `analytics_id` 映射。
- `server_core.rs`：删除 `SCREENPIPE_ANALYTICS_ID` 注入与 `screenpipe_engine::analytics` 导入；保留 `SCREENPIPE_DISTRIBUTION=desktop-app`（CLI 提示信号，`telemetry_context.rs` 仍读，T048 处理）。
- `crates/screenpipe-engine/src/bin/screenpipe-engine.rs`：bare CLI 提示改以 `SCREENPIPE_DISTRIBUTION` 是否缺失判断，不再依赖遥测 ID 环境变量。
- 企业面（T047/T048 前的最后调用点）：`enterprise/managed-settings.json` 删除 `analyticsEnabled` 策略项；`managed_settings.rs` 测试 fixture 去除该键，`telemetry_changes_require_engine_application_and_removal_preserves_the_last_value` 改为 `engine_changes_require_application_and_removal_preserves_the_last_value` 并以 `disableVision` 覆盖 engine apply/释放语义；`enterprise_sync.rs` fixture 与断言同步去除。
- 前端：`lib/enterprise-ai-preset-policy.ts` 的 `isEnterpriseManagedPreset` 只按 id 前缀判定，删除 `Boolean(preset.enterpriseManaged)`；对应测试改用 `enterprise-managed-company-assistant` 前缀 id。
- 命令与结果：
  - `cd apps/screenpipe-app-tauri && bun run test:tauri store::tests`（前置 rustup PATH、`set -o pipefail`）→ **exit 0，87 passed / 0 failed / 1371 filtered**（T039 基线后继续减少，含新增旧 store fixture）。
  - `cargo test -p screenpipe-config -p screenpipe-engine` → **config 50 passed / 0 failed**；**engine lib 1756 passed / 0 failed / 10 ignored**；bin 4 passed；`cli_search_storage` 4 passed；`compaction_encoder_test` **2 passed / 1 failed**：`extracts_fractional_compaction_frame_by_decoded_index` 在 `ffmpeg 9.0.1` 上因 `Unrecognized option 'vsync'` 失败（本机 ffmpeg 移除该参数所致，测试与编码路径未被本任务修改；其余两个编码测试通过）。
  - `bun run typecheck`（`tsc --noEmit`）→ **exit 0**。
  - `bun run test`（全量 vitest）→ **6647 passed / 1 failed / 1 skipped**；失败项 `components/workflows/workflow-run-progress.test.tsx` 期望 `Sep 16`，本机时区（UTC+8）把 `2026-09-16T21:08Z` 渲染为 `Sep 17, 5:08 AM`；被测实现位于 `packages/workflows-ui/src/workflow-run-progress.tsx`（`toLocaleString`），本次 diff 未触及，属既有环境依赖失败。
  - `bunx vitest run lib/enterprise-ai-preset-policy.test.ts` → **1 passed**。
- `git grep -n "analytics_enabled|analytics_id|telemetry_disabled_by_env" -- '*.rs'` → 仅剩 `crates/screenpipe-engine/src/telemetry_context.rs` 对 `SCREENPIPE_ANALYTICS_ID` 的读取（该模块最后消费者随企业面在 T048 删除；本任务已停止注入该环境变量）；`git grep -n "trial_activation_fresh_install|TRIAL_ACTIVATION|LocalPlanPolicy|restricts_paid_local_features|has_verified_free_plan|is_free_or_unattributed_user|app_entitled_or_dev|local_plan_policy" -- '*.rs'` → **NO_MATCH（exit 1）**。
- 未做/边界：本任务**不重新生成** `lib/utils/tauri.ts`（生成绑定仍声明 `analyticsEnabled`/`analyticsId` 与 `User` 商业字段、`AIPreset.enterpriseManaged`）——此时重新生成会移除 T045 尚未清理的前端命令（如 `is_history_access_restricted`），故按 tasks.md 在 T047/T049 统一再生成；在此之前前端默认值仍会写入已删键，原生宽读按 `extra` 保留或忽略，验收不要求键消失（T007 结论）。`enterpriseManaged` 的唯一残留即该生成绑定。T043 的 Provider 选择、T045 的 entitlement/usage 前端、T048 的 `telemetry_context.rs` 未在本任务处理。

**T043（2026-11-20，基线 HEAD `7b92b8037`，`feature/local-product-cut` worktree）**：首启总结只用用户配置的 Provider（FR-012、FR-020）。

- 账号/trial 分支已由 T042 在同一文件删除；复核 `first_run_summary.rs` 全文无 `account`/`cloud`/`trial`/`plan` 词面，生成只有一条路径：`activity_history::run_background_pi(app, "first-run", "pi-first-run", prompt, None, None, SYSTEM_PROMPT)`。
- `run_background_pi` → `provider_config(&settings, None, ...)`：按设置中 `default_preset`（否则首个）选择用户配置的 preset，端点/密钥来自 preset/connection，不使用产品账号分支。新装默认种子是 `Custom` 空 `url`/`model`（id 仍为 `screenpipe-cloud` 仅为旧引用兼容）→ 返回 `"No AI model is configured"`；tick 将其写入 `firstRunSummaryError` 并保持 `writing`，60s 后重试——即未配置时不生成、不外发，符合 001「不承诺自动生成成功、保留 writing/延迟重试、不加 Cloud fallback」。
- 新增回归 `activity_history::tests::an_unconfigured_default_preset_is_refused_instead_of_generated`：`SettingsStore::default()` + `selected_preset_key=None` → `expect_err("No AI model is configured")`，锁定「未配置 ≠ 自动挑模型」。
- 命令与结果：`cd apps/screenpipe-app-tauri && bun run test:tauri activity_history`（前置 rustup PATH、`set -o pipefail`）→ **exit 0，31 passed / 0 failed / 1427 filtered**（T041 基线 30 + 新增 1）；`... first_run_summary` → **exit 0，5 passed / 0 failed / 1453 filtered**。提交前 `git status` 仅两处预期修改，无 `src-tauri/gen/schemas` 噪声。
- 未做/边界：001 的每运行 consent UI 与 Cloud 全局拒绝属 001 分支，本工作树未合入，故不在此新增 consent 逻辑；`firstRunSummaryTelemetryVersion` 为无消费者的历史标记，字段清理归 T059 的 no-op/残留分类，本任务不动。

**T044（2026-11-20，基线 HEAD `22da58ff7`，`feature/local-product-cut` worktree）**：`local_edition.rs` 压缩为编译期标识（FR-012、FR-020；SC-002）。

- `local_edition.rs` 34 → 7 行：仅保留 `ENABLED = cfg!(screenpipe_local_edition)`；删除 `personal_access`/`personal_access_for_app`/`personal_mode`（其内部读取 `app_mode::for_settings`/`is_managed`）与 `personal_mode` 测试；删除 `initialize()`（唯一行为是 `std::env::set_var("SCREENPIPE_DISABLE_TELEMETRY", "1")`）。全仓已无 `personal_access*` 生产消费者（T042 已移除 `commands.rs` 最后一处）。
- 同变更清理遗留注入：`main.rs` 删 `local_edition::initialize();`；`dev_isolation.rs` 删 `set_if_unset("SCREENPIPE_DISABLE_TELEMETRY", "1")` 及「keep them out of PostHog/Sentry」注释（`is_truthy` 注释改为中性表述）；`scripts/install-local-macos.ts` 的 `localInstallEnvironment()` 不再返回该变量，`install-local-macos.test.ts` 期望同步。`SCREENPIPE_DISABLE_TELEMETRY` 在源码中已无读取者，仅测试/E2E fixture 与文档仍提及（T058/T060 分类）。
- 行为不变核对（T008）：`use-settings.tsx:717` 仍为 `uiLocale: LOCAL_EDITION ? "zh-CN" : "system"`；安装脚本仍注入 `SCREENPIPE_LOCAL_EDITION=1`、`SCREENPIPE_I18N_MODE=cached`；`build.rs` 的 `cfg(screenpipe_local_edition)` 与 `lib/local-edition.ts` 未改；`app:install:local` 与 E2E 构建参数不变。
- 命令与结果：`cd apps/screenpipe-app-tauri && bun run test:tauri local_edition` → **exit 0**（编译通过，0 项匹配 / 1457 filtered；该过滤器按设计无测试，用于证明改动可编译）；`bun test scripts/install-local-macos.test.ts` → **12 pass / 0 fail / 51 expect()**（该文件用 `bun:test`，vitest 配置显式排除；首次误用 `bun x vitest` 得 exit 1 = No test files found，已纠正为官方 `test:bun` runner）。`rg -n "personal_access|personal_access_for_app|local_edition::initialize" apps/screenpipe-app-tauri/src-tauri/src` → **NO_MATCH（exit 1）**。
- 未做：`app_mode.rs` 本体与其余企业消费（`updates.rs`、`commands.rs`、`enterprise_*`）归 T047/T048；`dev_isolation` 的其余隔离行为未改。

**T045（2026-11-20，基线 HEAD `6c35b239a`，`feature/local-product-cut` worktree）**：删除商业 entitlement/额度/升级/试用前端面，本地能力保留（FR-012、FR-013；SC-002）。

- 删除 28 个文件：`lib/app-entitlement.ts`(+test)、`components/app-entitlement-gate.tsx`(+test)、`lib/hooks/use-usage-status.tsx`(+test)、`components/background-pipe-allowance-notifier.tsx`(+test)、`lib/workflows/access.ts`(+test)、`components/workflows/workflow-access.tsx`(+test)、`lib/upsell-gating.ts`(+test)、`lib/onboarding-checkout.ts`(+test)、`components/plan-expiration-notice.tsx`(+test)、`components/onboarding/login-gate.tsx`(+test)、`components/onboarding/plan-selection-step.tsx`(+test)、`components/first-run/trial-activation-paywall.tsx`(+test)、`lib/first-run/trial-activation.ts`(+test)、`lib/first-run/manual-grant-paywall.test.ts`、`e2e/specs/zz-app-entitlement-gate.spec.ts`；新增 `lib/usage-allowance.ts`（`UsageAllowanceState`/`USAGE_APPROACHING_PERCENT` 本地定义）；其余 42 个文件改写。
- onboarding：移除 login/plan/trial 幻灯片与 checkout 返回处理；`SLIDE_ORDER` 收敛为 acquisition/permissions/timeline/engine/recommended-setup/first-task；旧持久化步骤映射到最近本地步骤（login/welcome/intro/usecases/status/setup→permissions；plan/encrypt/read/shortcut/connect-apps/integrations/connections/first-dashboard/pipe→engine；`trial-activation*`→engine），不删除已持久化键。`FinalSetupStep` 仍接收可选 `settings.user.token`，保留 Composio/Gmail 既有授权（FR-020）。
- first-run/home/侧栏：`learning-banner.tsx` 删除 `TrialActivationSummaryExperience`/`TrialActivationUnlockPrompt`；`learning-window-provider.tsx` 上下文收敛为 `{learning, handoff}`；`use-learning-window.ts` 删除 `activationState` 与 paywall/checkout 状态推进；home 删除 trial 锁、年付 banner、plan 过期提示；`ChatSidebar` 删除 `allowedConversationId` 限制面（含 `Locked during trial` 锁图标），`StandaloneChat` 恒常渲染。
- 门禁与设置：`app/providers.tsx` 去掉 `AppEntitlementGate` 包裹（`AuthGuard`/`ManagedPolicyProvider` 保留）；`use-settings.tsx` 删除 `isLoggedInProUser`/`applyProCloudAudioDefaults`/chat preset→Opus 升级块/`getLocalPlanPolicy`/`normalizeAppUser`，`loadUser` 保存 `{...data.user, token}`，`modeKey` 只比较 `user.id`/`enterprise_account`/`entitlement.source`；`account-section.tsx` 仅按「存在已登录云账户」分流保留账户/同步 UI 骨架（去留归 T052）；`ai-presets`/`live-view-ai-composer`/`note-view`/`daily-summary`/`integrated-workflows`/`sidebar-footer` 的额度/升级/免费墙分支删除。
- 用量与时间线：`use-usage-status` 全调用点删除；`context-usage-panel`/`usage-meter` 改用 `lib/usage-allowance.ts`，本地上下文用量显示保留。时间线删除 24h 前端限制链（`use-timeline-cache`/`use-timeline-store`/`use-timeline-data`/`timeline.tsx`/`timeline-controls`、`activity-ledger`）；`is_history_access_restricted` 命令（T040 残留）与 `lib/utils/tauri.ts` 对应绑定手移除、`e2e/local-edition.e2e.ts` 断言删除（完整绑定再生成仍归 T047/T049，T042 结论）。
- `useManagedPolicy`：按 tasks.md 既定结论保留既有 Provider 与 `useEnterprisePolicyRuntime`，未新增恒默认值 Provider/兼容层；`ai-presets` 等企业消费者留待 T047 清理后同变更删除 hook/Provider。
- 命令与结果：`bun run typecheck` → **exit 0**。定向 vitest（onboarding、providers、timeline-cache、learning、daily-summary、ai-presets、live-view-ai-composer、account-section）→ **12 files / 91 passed**；修复后重跑 activity-ledger/meeting-chat/timeline-controls → **4 files / 125 passed**。全量 `bun run test:vitest` → **588 files：586 passed / 1 failed / 1 skipped**，**6374 tests：6372 passed / 1 failed / 1 skipped**；唯一失败 `components/workflows/workflow-run-progress.test.tsx` 为 T042 记录的同一时区依赖基线失败。`bun run test:bun` → **425 pass / 0 fail / 1278 expect() / 37 files**。`cd apps/screenpipe-app-tauri && bun run test:tauri commands::`（rustup PATH、`set -o pipefail`）→ **exit 0，69 passed / 0 failed / 1388 filtered**（原生队列 2m32s）。
- `rg` 已删模块 import（`@/lib/app-entitlement`、`@/lib/hooks/use-usage-status`、`@/lib/first-run/trial-activation`、`@/lib/upsell-gating`、`@/lib/onboarding-checkout`、`@/lib/workflows/access`、`@/components/app-entitlement-gate`、`@/components/background-pipe-allowance-notifier`、`@/components/onboarding/login-gate`、`@/components/onboarding/plan-selection-step`、`@/components/first-run/trial-activation-paywall`）→ **NO_MATCH（exit 1）**；`rg "is_history_access_restricted|isHistoryAccessRestricted" apps/screenpipe-app-tauri` → **NO_MATCH（exit 1）**。
- 未做/边界：account/sync 页面本体、`AuthGuard`/云 token 推送、`settings.user` 容器与 `store.rs` 子字段保留给 T052 判定；企业设置页/企业命令绑定/ManagedPolicy 消费者归 T047–T051；`lib/chat/quota-errors.ts` 的 trial/额度错误分类属网关错误文案（A 组范围外），保留。

**T046（2026-11-20，基线 `70530d35e`，`feature/local-product-cut` worktree）**：U7 退出验证与阶段收尾（FR-012、FR-013；SC-002 部分、SC-005）。

- 原生过滤器（`cd apps/screenpipe-app-tauri`，前置 rustup PATH、`set -o pipefail`）：`bun run test:tauri recording` → **exit 0，106 passed / 0 failed**；`activity_history` → **31 passed**；`storage_migration` → **14 passed**；`search_only` → **9 passed**；`first_run_summary` → **5 passed**；`notifications` → **107 passed**。均无 ignored/failed。
- 前端：针对性 13 文件 **224 passed**；`TZ=UTC bun run test` → **exit 0**，581 files（**580 passed / 1 skipped**）、6321 tests（**6320 passed / 1 skipped**），bun **425 pass / 0 fail / 37 files**；默认时区下 `components/workflows/workflow-run-progress.test.tsx` 仍为 T042 记录的时区基线失败（本任务未触达）；`bun run typecheck` → **exit 0**。
- 冷启动 fixture：官方 `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run build:tauri:e2e` → exit 0（3m37s，队列）。隔离启动为 e2e 二进制 + `SCREENPIPE_DATA_DIR=/tmp/sp007-t046/data`、`SCREENPIPE_PORT=3949`、`SCREENPIPE_FOCUS_PORT=15449`、`SCREENPIPE_PI_AGENT_DIR` 指向 fixture（e2e feature 编译掉 single-instance，未触碰生产实例与 `~/.screenpipe`）。`store.bin` 预置：无 `user.token`、`user.credits=0`/`credits_balance=0`、`subscription_plan=none`、过期 trial entitlement、`activitiesQuotaPause`、旧 `analyticsEnabled/analyticsId`、旧 `trialActivationFreshInstall`。
- 冷启动结果：`/health` **healthy**；Home 窗口渲染（`route=/home`）；首启 no-recording 下拉起 `frame_status=disabled`，修正 fixture 启用 vision 后 `frame_status=ok`，`/search` total **25→34**（25s）且 `frame_id` **76→87**，真实持久写帧与本地查询可用；SQLite 由应用独占锁（unix-excl，设计如此），计数经 HTTP 查询验证。旧键回读保留（`activitiesQuotaPause`/`analyticsId` 仍在 store，`user.credits` 等退役键被忽略且不回写），全程无登录/套餐门。
- Provider：未配置默认 preset 时由 T043 原生回归 `an_unconfigured_default_preset_is_refused_instead_of_generated` 证明拒绝生成、不外发；本次**未**向真实 Provider 发送任何录制内容。本地 Chat 的上下文用量显示由 `bun run test:e2e --spec e2e/specs/chat-context-usage-providers.spec.ts` → **3 passing**（截图 `e2e/screenshots/context-usage-*.png` 更新）。
- 阶段收尾（FR-018）：删除 `UsagePopover` 未使用的 `activePreset` prop（调用点与测试同步）；`git rm` 20 个无生产消费者的商业文件/测试（`lib/upgrade-flow`、`lib/business-upgrade-offer`、`lib/annual-plan-offer`、`components/annual-plan-banner`、`lib/onboarding-checkout-navigation`、`lib/utils/purchase-deep-link`、`lib/chat/quota-upgrade`、`lib/chat/free-wall`、`components/chat/standalone/upgrade-vignettes`、`components/__tests__/business-plan-copy.test.ts`、`e2e/specs/chat-cost-limit-upgrade.spec.ts` 及各自测试）；`use-pi-foreground-events` 移除 quota-upgrade/free-wall 写入；`deeplink-handler` 删除 `purchase-successful?subscription=true` 与 `subscription-success` 商业分支（保留 Google Calendar、OAuth relay、数据库恢复、`api_key` 登录）；会议摘要删除 `upgrade` 字段、升级按钮与商业文案（保留模型切换、重试、auth_failed 恢复）；9 处失效 `vi.mock`（use-usage-status/use-model-upsell-gating/upgrade-flow）与 4 处过时 e2e 注释清理；`coverage-map.json` 移除已删 spec 条目后 `bun run e2e:coverage` → **exit 0，143 specs**。`quota-errors` 保留其网关错误分类/呈现用途（T045 边界）。
- 网络与残留：隔离实例日志对 `api.screenpipe.com|/v1/usage|referral|checkout|stripe.com|posthog|sentry|screenpi.pe/api` 命中 **0**；应用进程 socket 0.5s×6 采样全部为 `127.0.0.1:3949`；`rg` 已删模块 import/mock → **NO_MATCH（exit 1）**。局限：短生命周期连接可能落在采样间隔外；静态调用面另以 `rg` 核对，未用包捕获。T031 的 usage 缺口已满足原标准并关闭。
- 未做/边界：完整首启（同步/企业入口）归 T063；`api_key` 登录、`AuthGuard`、`settings.user` 与 account 页面骨架归 T052；`quota-errors` 网关错误分类保留。
- 构建噪声：E2E 构建自动重写 `src-tauri/gen/schemas/` 与生成绑定 `lib/utils/tauri.ts`（后者会删除 `User.credits/stripe_*` 等字段，导致 12 处前端类型错误——这些消费者属 T052 范围）。按 T042/T045 的既定决定，两者均以 `git checkout --` 还原，完整绑定再生成仍留待 T047/T049 统一处理；还原后 `bun run typecheck` → **exit 0**。


## 13. 企业

**T047 引用清扫（2026-11-20，基线 `5a24a35d0`）**：范围为企业托管 UI/策略/命令接线的外部消费者，企业模块本体保留给 T048。

- 保留文件的企业符号消费者 `rg`（`apps/screenpipe-app-tauri/src-tauri/src`，排除 `enterprise/**`、`enterprise_*.rs`、`commands.rs`、`app_mode.rs`）：
  - 命中仅 `main.rs:83-99,151` 的 `mod enterprise_autostart/enterprise_config_file/app_mode/enterprise_policy/enterprise_recording_access/enterprise_sync/enterprise_persistence/windows_enterprise_takeover;` 声明（T048 删除）；
  - `windows_enterprise_takeover.rs:47` 对 `enterprise_persistence::installed()` 的引用在该 T048 待删文件内部；
  - 其余保留文件（`commands.rs` 外部调用面、`health.rs`、`tray.rs`、`shortcuts.rs`、`window/*`、`headless.rs`、`skills.rs`、`storage_migration.rs`、`disk_pressure_notifications.rs`、`recording.rs`、`activity_history.rs`、`store.rs`、`local_edition.rs`、`log_files.rs`、`diagnostic_logs.rs`、`updates.rs`、`capture_session.rs`、`process_exit.rs`、`deep_link.rs`）**NO_MATCH**。
- 命令注册：`commands.rs`/`skills.rs` 中的企业命令以剥离 `#[tauri::command]`/`#[specta::specta]` 取消注册（函数体留待 T048/T049 删除），`build.rs` 同步移除 `is_enterprise_build_cmd` 必需哨兵。
- 生成绑定：`cd apps/screenpipe-app-tauri && bun run bindings:generate`（官方队列）→ **exit 0**；`lib/utils/tauri.ts` diff 为 **3 insertions / 149 deletions**；`bun run bindings:check` → **ok（1 passed）**。绑定中企业命令与 `ManagedTeamSkill*` 类型 **NO_MATCH**；前端对已删 hook（`use-enterprise-policy`/`use-enterprise-pipes`/`use-managed-policy`/`use-is-enterprise-build`/`managed-settings`）**NO_MATCH**。
- 构建与测试（前置 rustup PATH、`set -o pipefail`）：
  - `bun run test:tauri --no-run` → **exit 0**；
  - `bun run test:tauri shortcut_reminder` → 1 passed；`disk_pressure` → 6 passed；`storage_migration` → 9 passed；`headless` → 7 passed，均 0 failed；
  - `bun run test:tauri skills` → **20 passed / 1 failed**，失败项 `skills::tests::validate_repo_rejects_junk`（`validate_repo("../etc")` 返回 Ok；实现与测试自上游 `ae9c139317` 起未变，属 §5/§10 已登记的上游既有失败，不归 T047）；
  - `bun run typecheck` → **exit 0**；定向 vitest 7 files：`skills-card`、`browser-runtime`、`settings-collection-normalization`、`account-section.subscription-gate`、`retention-settings.free-plan`、`settings-logout-persistence`、`shortcut-reminder/page` → **92 passed / 0 failed**。
- 兼容与保真：`lib/enterprise/app-update-policy-contract.json`、`lib/enterprise-ai-preset-contract.json` 暂留（T048 模块 `include_str!` 消费者）；`Settings.user` 的 `cloud_subscribed`/`stripe_*`/`credits*` 在 `use-settings.tsx` 以本地类型扩展宽读，`validation.ts` 移除已删字段校验，账号面删除仍是 T052。
- 未运行：`test:tauri enterprise`、残留 `enterprise.json`/license ingest env fixture 启动、0 企业请求/心跳/上传的运行时证据 → T049/T051。

**T048 原生企业面删除（2026-11-20，基线 `7ab7d4179`）**：
- 删除 34 文件：`src/enterprise/` 20 个（含 `mod.rs`、`managed-settings.json`、`sync.rs`、`policy.rs`、`managed_settings.rs`、`runtime_policy.rs` 与测试）、10 个根模块（`app_mode.rs` 及 `enterprise_{autostart,config_file,host_identity,install_metadata,persistence,policy,recording_access,sync}.rs`、`windows_enterprise_takeover.rs`）、`tests/enterprise_sync_test.rs`、2 个 `lib/enterprise*` 契约 JSON、`crates/screenpipe-engine/src/telemetry_context.rs`；`main.rs` 与 engine `lib.rs` 的模块声明同变更移除，`bin/screenpipe-engine.rs` 无残余引用。
- `commands.rs`：删除 `EnterpriseFileConfig`/`RecoveredEnterpriseDeviceConfig` 与企业配置读写、`enterprise.json` 解析、UI hidden cache、team config 全部实现及 5 个企业测试；`set_autostart` 统一走 `tauri_plugin_autostart`，无企业条件分支。
- 保留：`screenpipe-sync`/`screenpipe-telemetry-wire` crate 与 `packages/ai-gateway`；`store.rs` 企业遗留字段与 `requires_enterprise_app_for_consumer` 留 T052；`pi.rs` 团队技能、`data_sync.rs` 企业账号分支、`authorized_start.rs` 文案、build.rs/Cargo 特性留 T049/T050。
- 验证（前置 rustup PATH、`set -o pipefail`）：`bun run test:tauri --no-run` → **exit 0**；`bun run bindings:check` → **1 passed**（`lib/utils/tauri.ts` 无需变更）；`bun run typecheck` → **exit 0**；`bun run test:tauri enterprise` → **2 passed / 0 failed**，两项均为 `store::tests` 的 T052 字段测试；`rg` 复查保留源码无 `enterprise_policy`/`enterprise_sync`/`app_mode`/`telemetry_context` 引用。
- 未运行：残留 `enterprise.json`/license ingest env fixture 启动、0 企业请求/心跳/上传 → T051；全仓残留与交付链 → T049；Cargo 特性/依赖 → T050。

**T049 交付链与运行时入口收尾（2026-11-20，基线 `042e4a9e9`）**：企业打包、安装、CI、mock 与简化 UI 路由从个人版移除。
- 删除 23 个交付文件：`tauri.enterprise.conf.json`、`tauri.enterprise-persistent.conf.json`、`windows/enterprise-installer.nsi`、`windows/persistent-hooks.nsh`、`windows/persistence-supervisor/`、`macos/persistence/`、`scripts/enterprise-installer.test.ts`、`scripts/windows-enterprise-installer.integration.ps1`、`scripts/windows-uninstall-data.integration.ps1`、`e2e/mock-updates/windows-persistence-server.ts`、`.github/workflows/release-enterprise.yml`；`Cargo.toml` 移除 supervisor member，`Cargo.lock` −25 行。
- 队列/脚本：`native-build-queue.ts` 删除 5 个 persistence/enterprise 模式与 6 个辅助函数，usage 为 `<dev|build|e2e|signed|packaged-updater|test|status>`；`package.json` 删除 5 个企业脚本；`knip.json`/`coverage-map.json`/`COVERAGE.md` 删除死条目；`linux-appimage-smoke.yml` 改用 `tauri.prod.conf.json` 作 Linux 发布基准并保留 updater 关闭。
- 运行时：删除 `shortcut-reminder` 的 `?simplified=true` 路由分支与测试；`pi.rs` 删除 `ensure_enterprise_team_skill` 及 `--skill` 注入；`authorized_start.rs` 去掉 `enterprise:` 日志前缀。
- 验证（前置 rustup PATH、`set -o pipefail`）：`bun run bindings:check` → **1 passed**，生成绑定企业命令/`ManagedTeamSkill*` NO_MATCH；`bun run test:tauri --no-run` → **exit 0**；`bun run test:tauri enterprise` → **2 passed / 0 failed**（T052 store 字段）；`bun run typecheck` → **exit 0**；`bun test scripts/native-build-queue.test.ts` → **6 pass**；定向 vitest → **51 passed**。
- 残留分类：`enterprise_account` 等字段 → T052；`recovery_log::MEASUREMENT_FAILED`、Swift/Win `simplifiedUI` 解析、`skills.rs` managed-team 死代码 → T059；`evals/coding-agent` 历史夹具 → T058；`workflows-web` 企业预览与 runner 允许列表 → 范围外；`test:tauri enterprise` 运行时 fixture 与 0 企业请求 → T051。

**T050 企业 Cargo 特性与依赖移除（2026-11-20，基线 `cd6a714c8`）**：
- `src-tauri/Cargo.toml` 删除 `enterprise-support`/`enterprise-build` 特性、optional `thiserror`/`screenpipe-sync` 与 machete 忽略项，`default` 仅余 `custom-protocol`/`qwen3-asr`/`parakeet`；`build.rs` 删除企业特性互斥断言。
- `screenpipe-config` 删除 `enterprise-build` 特性，consumer 默认硬编码（输入采集关闭、AI PII 脱敏关闭、`pii_backend=local`），行为与删除前 consumer 路径一致；`screenpipe-core` 删除特性与无调用方的团队技能函数/测试，保留 skill 资产供 engine `team` CLI 文档引用。
- 验证：`cargo test -p screenpipe-config` **50 passed**；`cargo test -p screenpipe-core --lib agents::pi` **84 passed / 1 ignored**；`bun run test:tauri --no-run` **exit 0**（2m38s）；全仓 `rg` 企业特性 **NO_MATCH**。
- 未做/边界：`screenpipe-telemetry-wire` 依赖与 `data_sync.rs` 企业分支 → T052；engine `team` CLI 子命令与 `screenpipe-team` skill 资产 → T058/T059 分类；`cloud-sync` 特性与 `screenpipe-sync` crate 本体按 T006 保留。

**T051 U8 退出验证（2026-11-20，基线 `7215f2856`）**：
- `bun run test:tauri enterprise` → **2 passed / 0 failed**，均为 `store::tests` 的 T052 字段测试；企业模块/命令无命中。
- 静态审计：app 启动路径无 `enterprise.json`/`license_key`/`team_api_token` 读取；无 `/api/enterprise/*`、策略、心跳、上传调用；前端设置/导航无 `isManagedDeployment`/`EnterpriseBuild`/`managed-settings`/`ManagedPolicy` 入口。
- 运行时 fixture 启动（残留 `enterprise.json` + license/ingest env，观察 0 出站）：**not-run**——需要 local-edition App 构建与隔离数据目录/端口；现有 `test:tauri` 二进制为 consumer 形态，直接启动会进入登录并停引擎，且与在跑实例共享默认数据目录（单 writer）。运行时证据由 T062（受控端点/抓包）与 T063（本地版首启 E2E）补齐。
- 审查发现：engine `team`/`team_pipes`/`team_skills` CLI（2122 行）与 MCP `team-*` 4 工具仍存在，违反 US4「CLI/MCP 中不存在企业面」→ 追加 **T067/T068**；陈旧企业默认值注释 → T066；`evals/coding-agent` 历史夹具 → T058。

**T067 engine 企业 team CLI 移除（2026-11-21，基线 `2f307034b`，工作区未提交）**：
- 删除 `crates/screenpipe-engine/src/cli/{team.rs,team_pipes.rs,team_skills.rs}`；`cli/mod.rs` 去掉三个模块声明、`Command::Team` 与全部 `Team*` 参数/枚举定义；`bin/screenpipe-engine.rs` 去掉导入与分发。技能资产 `screenpipe-team/SKILL.md` 删除，`glm-protocol.ts` 的 `GLM_CORE_SKILLS` 名单同步移除；`packages/e2e/src/suites/cli.ts` 删除 `team --help` 用例；MCP 与应用两处生成技能文件重建。
- 验证：`cargo check -p screenpipe-engine -p screenpipe-core --all-targets` **Finished（0 error）**；`cargo test -p screenpipe-engine cli::` **191 passed / 0 failed**；`screenpipe --help` 中 `team` **0 命中**；`rg 'team_api_token|api/enterprise/v1|screenpipe team'`（engine/core/src-tauri 源码）**NO_MATCH**。
- 边界：MCP `team-*` → T068；`docs/` 历史说明 → T065/T066；本地搜索/录制/pipe/frame 命令保留。

**T068 MCP 企业 team 工具移除（2026-11-21，基线 `de2dda4d8`，工作区未提交）**：
- 删除 `src/{team-config.ts,team-frame.ts,team-config.test.ts,team-frame.test.ts,team-auth.test.ts}`；`src/index.ts` 去掉 team 配置发现、`--team-api-url` 覆盖、`fetchTeam`、`TEAM_TOOLS`/`SYNTHESIZED_KINDS`、`ListTools` 合并分支与 4 个 team handler；本地查询、frame/媒体与 workflow 工具合同未改。
- 打包与测试门禁：`pack-contents.test.ts`/`stdio-startup.test.ts`/`installers.test.ts` 去掉 team fixture、企业会话暴露用例与 enterprise env 注入；`assert-pack-contents.js` 删除 team 标记、team 禁止正则及随 `team-frame.ts` 消失的 `Do not claim to have seen this image` 标记；`version.ts`/`version.test.ts` 的历史注释改为通用表述、常量更名 `LAST_UNGUARDED_NPM_VERSION`（值 `0.18.15` 不变）；README 删除「Enterprise team tools」能力行与整节工具文档，RELEASE.md 的发布门禁/发布前后检查改为当前产物校验并给 0.19.0 历史段加移除注记。
- 前端映射：`lib/source-citations.ts`、`lib/chat/tool-presentation.ts` 删除无来源的 `team-search` 映射（2 行）。
- 验证：`bun run typecheck` **exit 0**；`bun run build` **3 bundles**；`bun run test` **25 files / 155 passed**；`bun run verify:pack` **OK（60 files、5 required paths、6 content markers、zero runtime dependencies）**；运行时 `listTools`（带 `SCREENPIPE_ENTERPRISE_TOKEN`/`SCREENPIPE_TEAM_API_URL`）**32 tools、`team-*` 0 个**，本地工具全部在列；前端 `bun run typecheck` **exit 0**、`tool-presentation` + `source-citations` **2 files / 93 passed**。
- 边界：`rg` 仅余托管 MCP 事实说明、`screenpipe enterprise` App 目录探测与 Microsoft Teams 会议应用名三类非企业工具引用；`crates/screenpipe-gateway` 的 e2e/conformance 脚本属范围外服务端（T065 单列），`evals/coding-agent` 的 `mcp-team-reload` 夹具归 T058；旧客户端降级行为与 `docs/` 历史说明不在本任务。T051 的「CLI/MCP 不存在企业面」结论在 T067/T068 后成立。

## 14. 同步

**T052 桌面同步移除（2026-11-21，基线 `2d5eca9f9`，工作区未提交）**

- 代码面：`src-tauri/src/{data_sync.rs,sync.rs,remote_sync_commands.rs}` 删除；本地保留策略迁入 `src-tauri/src/retention.rs`（4 个测试随迁，语义不变）；`main.rs` 不再注册 `data_sync::spawn`、`SyncState`、`auto_start_sync/archive` 与 `Sync*` specta 类型，`recording.rs` 的就绪回调改接 `crate::retention`；`crates/screenpipe-connect/src/sync_scheduler.rs` 随唯一消费者删除（`remote_sync.rs` 本体留 T055）。
- 设置与状态：`store.rs` 删除 `CloudSyncSettingsStore`/`CloudArchiveSettingsStore`、`Settings.device_id` 及其平台机器标识派生/迁移、`User.enterprise_account` 与 `requires_enterprise_app_for_consumer`；旧 `deviceId`/`enterprise_account`/`enterpriseAiPresetPolicy` 键保持宽读，不回写、不清除。保留字段与消费者：`token`/`api_key` → `auth_token.rs` 云 token 存取与 Pi 配置；`id`/`email` → 账号显示与 `to_recording_settings` 的用户名回退；`app_entitled`/`subscription_plan`/`entitlement` → 宽读的商业状态（E2E 种子与前端校验写入）。
- 前端：删除 `account-data-sync-card`/`sync-key-recovery`/`cloud-ai-connection-card`/`cloud-ai-client-setup`/`lib/sync-fetch` 及专属测试；`account-section` 仅保留登录状态、登出、Web account；`agent-card` 删除 SSH/rsync 页签及 `remote-agent-card` 的 `sync` 属性；`overlay` 删除 `/sync/status`+`initSync` 启动自动初始化；`ai-tools-mcp` 只删 `installCloudMcp`（本地 MCP 安装、备份与冲突检测保留）；`use-device-monitor` 删除 SSH 主机发现，LAN 轮询与远端控制保留。
- 验证命令与结果：`bun run bindings:generate` → exit 0（`lib/utils/tauri.ts` −234/+1；`rg 'getSyncStatus|initSync|lockSync|remoteSync|SyncConfig' lib/utils/tauri.ts` → **NO_MATCH**）；`bun run bindings:check` → **ok（1 passed）**；`bun run typecheck` → **exit 0**；`bun run test:tauri --no-run` → **exit 0**；`bun run test:tauri retention` → **6 passed / 0 failed**（4 个 `retention::tests` + 2 个含 retention 字样的既有用例）；`bun run test:tauri store::` → **87 passed / 0 failed**；`bun run test:tauri data_sync` → **0 项（1125 filtered，按约定记录整包编译）**；`bun run test:tauri sync` → **7 passed / 0 failed**（全部为 `health` desync、`pi` 会话同步状态、`store` fsync 事务用例，无同步模块命中）；`cargo check -p screenpipe-connect` → **exit 0**；vitest `components/settings` → **57 files / 421 passed**；`lib/hooks` + `lib/__tests__/ai-tools-mcp.test.ts` → **31 files / 253 passed**。
- 未运行/边界：旧 token/设备/队列 fixture 的启动与 0 同步请求运行时证据 → **not-run（T057/T062）**；`/sync/*`、`/archive/*`、`/data-sync/*` 路由与 Cloud MCP 工具消失的运行时验证 → T053/T054/T056/T057；`monitorDevices` 恒 false 的 LAN 死路径 → T059；`screenpipe-sync`/`screenpipe-telemetry-wire` crate 本体 → T060 依赖复查。

**T053 engine 同步/归档/云搜索移除（2026-11-21，基线 `3cfd6b84b`，工作区未提交）**

- 代码面：删除 `crates/screenpipe-engine/src/{sync_api.rs,archive.rs,cloud_search.rs,sync_provider.rs,cli/sync.rs,routes/data_sync_proxy.rs}` 共 6 个模块（−6142 行）；`server.rs` 去掉 20 条路由（12 `/sync/*`、6 `/archive/*`、2 `/data-sync/*`）及 `AppState` 的 `cloud_search`/`sync_handle`/`sync_state`/`archive_state` 字段、`with_sync_handle*` 构造；`/health`、`/search`、时间线、本地 memories/pipes/connections 与本地媒体路由未改。`routes/search.rs` 删除 `include_cloud`、缓存 hash 项、`SearchResponse.cloud` 与云元数据块，本地检索与 `machine_id` 过滤保留。
- 本地 memories 与 CLI：`routes/memories.rs`/`agent_profile.rs` 删除 `record_memory_tombstone` 与 `sync_uuid` 读取（`delete_profile` 去掉 `screenpipe_dir` 参数）；`enrich_source_context_with_device` 仍用 `screenpipe_core::sync::get_or_create_machine_id`，T054 重定位。`cli/mod.rs` 删除 `sync` 子命令、`SyncCommand`/`RemoteSyncCommand`/`RemoteSyncArgs`、`RecordArgs` 的 5 个 `--sync-*` 参数与 `get_or_create_machine_id` helper；`bin/screenpipe-engine.rs` 删除 `Command::Sync` 分支、同步服务导入与停机块。
- 验证命令与结果（前置 rustup PATH、`set -o pipefail`）：`cargo check -p screenpipe-engine` → **Finished（0 error）**；`cargo check -p screenpipe-engine --all-targets` → **Finished（0 error，31.37s）**；`cargo test -p screenpipe-engine routes::search` → **29 passed / 0 failed**；`cargo test -p screenpipe-engine memories` → **7 passed / 0 failed**；`cargo test -p screenpipe-engine agent_profile` → **4 passed / 0 failed**；`cargo test -p screenpipe-engine cli::` → **215 passed / 0 failed**；`rg '"/sync/|"/archive/|"/data-sync/' crates/screenpipe-engine/src` → **NO_MATCH（exit 1）**；`rg 'sync_api|sync_provider|cloud_search|data_sync_proxy|SyncState|SyncServiceHandle|record_memory_tombstone|sync_uuid' crates/screenpipe-engine/src` → **NO_MATCH（exit 1）**。
- 未运行/边界：运行时验证「路由不存在、旧 token/队列 0 请求」→ **not-run（T057/T062）**；`screenpipe-core/src/sync/` 删除、`get_or_create_machine_id` 重定位与 db/connect 同步专用方法 → T054；`remote_sync.rs` → T055；MCP 工具 → T056；engine 依赖树 → T060。macOS 非测试构建的 `analytics::env_value_truthy` never-used warning 为 `process_priority` 的 `cfg(any(windows, test))` 用法所致，非本任务引入。

**T054 共享 crate 同步协议移除与本地状态迁移（2026-11-21，基线 `f58f4d29c`，工作区未提交）**

- 保留消费者与新位置（逐项）：
  - 连接删除墓碑 —— `crates/screenpipe-core/src/connections/sync.rs` → **新建** `crates/screenpipe-connect/src/connection_state.rs`：`record_connection_tombstone`/`clear_connection_tombstone`，文件 `.connection_sync_tombstones.json`，tmp+rename 原子写；调用方 `crates/screenpipe-connect/src/connections/mod.rs`（4 处）与 `oauth.rs`（3 处）。
  - OAuth 轮转代次高水位 —— 同文件迁入 `read_oauth_gen_highwater`/`bump_oauth_gen_highwater` 与常量 `OAUTH_REFRESH_GEN_FIELD`，文件 `.oauth_gen_highwater.json`；调用方 `oauth.rs`（写入时抬升代数）。
  - 本机标识 —— `core/src/sync/device.rs` → `crates/screenpipe-core/src/paths.rs::get_or_create_machine_id`，读/写 `~/.screenpipe/machine_id`；唯一调用方 engine `routes/memories.rs::enrich_source_context_with_device`。
  - 未迁移 `clear_connection_tombstones(actions)`：只服务已删的 `ConnectionSyncAction` 合并动作。
- 删除：`crates/screenpipe-core/src/sync/`（9 文件）、`src/connections/`（`mod.rs` 仅 `pub mod sync;`）、`src/memories/sync.rs`、`src/pipes/sync.rs`；`lib.rs` 的 `pub mod connections;` 与 `cloud-sync` 门控导出；`memories/mod.rs` 只保留本地 `external_sync`。`screenpipe-db` 只删 `list_memories_for_sync`、`set_memory_sync_identity`、`upsert_synced_memory`、`delete_memory_by_sync_uuid`、`get_memory_sync_uuid` 与 `MemorySyncRow`，本地 CRUD/FTS/external_sync 未动。
- 依赖：`crates/screenpipe-core/Cargo.toml` 删除 `cloud-sync` feature 与 `screenpipe-sync`/`argon2`/`chacha20poly1305`/`hmac`/`base64`/`zeroize`/`thiserror`/`hex` 八个 optional 依赖（非 sync 代码零引用）；`sha2` 无条件保留（Windows 下载校验）；`wiremock` 保留（其他 HTTP 桩测试）。`screenpipe-engine` 与 `src-tauri` 的 `screenpipe-core` 特性列表去掉 `"cloud-sync"`。`Cargo.lock` 仅移除依赖边（−8 / −28 行）。
- 验证命令与结果（前置 rustup PATH、`set -o pipefail`）：`cargo check -p screenpipe-core -p screenpipe-connect -p screenpipe-db` → **Finished（0 error）**；`cargo check -p screenpipe-engine --all-targets` → **Finished（0 error）**；`cargo test -p screenpipe-connect connection_state` → **2 passed / 0 failed**；`cargo test -p screenpipe-core` → **729 passed / 0 failed / 2 ignored**；`cargo test -p screenpipe-connect` → **221 passed / 0 failed / 1 ignored**；`cargo test -p screenpipe-engine memories` → **7 passed / 0 failed**；`cd apps/screenpipe-app-tauri && bun run test:tauri --no-run` → **Finished `debug-dev`，0 error（1m57s）**。
- 未运行/边界：运行时旧数据加载与 0 请求证据 → **not-run（T057/T062）**；`screenpipe-sync` crate 本体 → T060；`pipes/favorites.rs` 注释、`settings-sections.test.ts` 回退样本、`evals/coding-agent` 路径与 e2e `/api/cloud-sync/*` mock → T058/T059；`remote_sync.rs` → T055。

**T055 SSH/SFTP 远端同步移除（2026-11-21，基线 `b2f56c83a`，工作区未提交）**

- 代码面：删除 `crates/screenpipe-connect/src/remote_sync.rs`（1312 行，`SyncConfig`/`SyncResult` 与整目录 SFTP 上传）；`lib.rs` 去掉 `pub mod remote_sync;` 及模块文档行。全仓 `rg remote_sync`（排除 specs/docs）→ **NO_REFS**；消费者已在 T052 随 `remote_sync_commands.rs`/`sync_scheduler.rs` 删除。
- 依赖：`russh`/`russh-sftp` 唯一使用者即该模块，同变更移除；`Cargo.lock` −964 行、`src-tauri/Cargo.lock` −1077 行。OAuth、Connector 数据源与 Composio 模块保留。
- 验证命令与结果（前置 rustup PATH、`set -o pipefail`）：`cargo check -p screenpipe-connect --all-targets` → **Finished（0 error）**；`cargo test -p screenpipe-connect` → **214 passed / 0 failed / 1 ignored**（较 T054 少 7 项，全部是被删模块的测试）；`cargo check -p screenpipe-engine -p screenpipe-core` → **Finished（0 error）**；`cd apps/screenpipe-app-tauri && bun run test:tauri --no-run` → **Finished `debug-dev`（2m41s，0 error）**。
- 未运行/边界：旧 SSH 配置下 0 连接的运行时证据 → **not-run（T057/T062）**；远端同步持久配置字段的宽读复核 → T059。

**T056 Cloud MCP 工具与云插件移除（2026-11-21，基线 `0e2abcb9b`，工作区未提交）**

- 工具面：`packages/screenpipe-mcp/src/index.ts` 删除 `synced-devices`/`search-synced-content` 工具定义、两个 handler（原调用 `/data-sync/devices`、`/data-sync/search`）与使用指南的跨设备段落/示例；本地查询工具合同未改。全包 `rg` 两个工具名 → **NO_MATCH**。
- 分发物：`plugins/screenpipe-cloud/`（`plugin.json`、`mcp.json`、`README.md`、`SUBMISSION.md`）整体删除；`scripts/build-installers.mjs` 只保留本地 `.mcpb` 打包；`src/installers.test.ts` 去掉 cloud 归档断言；`RELEASE.md`、`.github/workflows/test-mcp.yml` 上传清单、`README.md` 同步更新。
- 技能与生成物：`crates/screenpipe-core/assets/skills/screenpipe-api/SKILL.md` 删除「Synced devices — `/data-sync/devices` 与 `/data-sync/search`」整段并修正 description；执行 `cd packages/screenpipe-mcp && bun scripts/gen-bundled-skills.mjs` 与 `cd apps/screenpipe-app-tauri && bun run skills:generate` 重建两份生成文件，`rg` 两个工具名 → **0 命中**。
- 验证命令与结果：`cd packages/screenpipe-mcp && bun run typecheck` → **exit 0**；`bun run build` → **exit 0**；`bun run test` → **28 files / 170 passed / 0 failed**；`bun run test -- src/installers.test.ts` → **3 passed / 0 failed**；`cd apps/screenpipe-app-tauri && bun run typecheck` → **exit 0**。
- 未运行/边界：旧客户端调用已删工具的运行时「工具不存在」验证 → T057；`http-server.ts` 仅暴露 `search_content` 未改；`team-*` 工具 → T068。

**T057 U9 退出验证（2026-11-21，基线 `02e65f61d`，工作区未提交）**

- Rust：`cargo test -p screenpipe-engine` → **1714 passed / 0 failed / 10 ignored**（另有 4 个集成目标通过；1 项既有失败 `compaction_encoder_test::extracts_fractional_compaction_frame_by_decoded_index`：本机 ffmpeg 9.0.1 移除 `-vsync`，参数来自上游未改文件 `video_utils.rs`，同文件另 2 项通过）；`cargo test -p screenpipe-core` → **729 passed / 2 ignored**；`cargo test -p screenpipe-connect` → **214 passed / 1 ignored**。
- 桌面端：`bun run test:tauri data_sync` → **0 项（1125 filtered）**；`... sync` → **7 passed / 0 failed**（3 个 `health` desync、`pi` 会话同步状态、3 个 `store` fsync，无同步模块命中）；`... retention` → **6 passed**。
- 前端与 MCP：`TZ=UTC bun run test` → **561 files passed / 1 skipped；6126 tests passed / 1 skipped**，bun **416 pass / 35 files**。MCP `bun run test` → **28 files / 170 passed**；运行时 `listTools` → **32 工具，`synced-devices`/`search-synced-content` 均不存在，`search-content` 存在**。
- 运行时 fixture：`/tmp/sp007-t057/data` 预置 `data_sync_cursor.json`、`.connection_sync_tombstones.json`、`.oauth_gen_highwater.json`、`machine_id=legacy-machine-007`、`connections.json`、`pipes/fixture-pipe.md`；`SCREENPIPE_DATA_DIR=<fixture> screenpipe record --data-dir <fixture> --port 3957 --disable-vision --disable-audio`（不采集真实屏幕/音频）。`/health` 200；`/search`、`/memories`、`/pipes`、`/connections` → 200；`/sync/*`、`/archive/*`、`/data-sync/*` → 404；memory 写入成功且 `_device=legacy-machine-007`；套接字 6 次采样仅 `127.0.0.1:3957`；日志无同步/归档/SSH/遥测关键字；`data_sync_cursor.json` 未改动；`screenpipe sync` → `unrecognized subcommand`，`record --help` 无 `--sync*`。
- FR-018 审查：`connection_state` 两类写入仍为 best-effort（warn 不阻断主流程），高水位单调，文件格式兼容；retention 行为不变；memories 删除不再发布 tombstone，本地 CRUD 正常；`/search` 本地过滤保留。边界：`get_or_create_machine_id` 走 `SCREENPIPE_DATA_DIR`/home 而非 `--data-dir`，与旧 `device.rs` 一致（非回归），T066 复核是否统一；真实旧 token 启动未做（token 读取路径已随 T052 删除），系统级抓包归 T062。

## 15. 旧数据与宽读

**T061 旧数据验收（2026-11-21，基线 `5ee99523e`，工作区未提交）**

- 隔离 fixture（`/tmp/sp007-t061/data`，未读取 `~/.screenpipe`）：`store.bin` 含 101 个 `settings` 键，注入退役字段 `analyticsEnabled`、`analyticsId`、`telemetryDisabled`、`remoteControlPolicy`、`remoteControlPreferences`、`remoteLogCollectionEnabled`、`remoteLogCollectionUserId`、`enterpriseManaged`、`subscription_plan`、`credits`、`trialActivationFreshInstall`、`sync_api_token`、`deviceId`、`unrelatedLegacyKey`；同结构写入 `store.bin.last-good` 与 `store.bin.last-good.prev`（取值有差异）。SQLite 为 `storage/<uuid>/index.sqlite`，预置 1 条 frame（`T061Fixture`，`snapshot_path=t061-fixture-media.jpg`）与 1 条 memory；媒体 `t061-fixture-media.jpg` 5120 B，sha256 `275c78b9…b6aa`。另有旧 `remote_sync.json`、`data_sync_cursor.json`。
- 五条加载路径（`cd apps/screenpipe-app-tauri && bun run test:tauri store::tests` → **84 passed / 0 failed / 0 ignored，1041 filtered out**）：
  - `normal`：`retired_telemetry_and_plan_keys_still_load_from_an_old_store`（旧键进 `extra`，本地 `port`/`disableAudio`/`user` 保留）；
  - `missing`：`auto_restore_recovers_missing_store_from_last_good`；
  - `corrupt`：`torn_store_is_recovered_from_the_last_good_snapshot`；
  - `last-good`：`auto_restore_recovers_wiped_store_from_last_good`；
  - `prev`：`auto_restore_falls_back_to_prev_snapshot`。
  - 快照轮转与降级保护：`snapshot_last_good_rotates_previous_to_prev`、`snapshot_last_good_writes_when_healthy`、`snapshot_last_good_skips_degraded`、`snapshot_last_good_skips_identical_fsync`、`existing_install_locked_store_without_snapshot_fails_closed`、`locked_store_aborts_startup_before_plugin_load_and_save`。
- 启动与查询：`target/debug/screenpipe record --data-dir /tmp/sp007-t061/data --port 3961 --disable-vision --disable-audio`（`SCREENPIPE_API_KEY` 仅用于本机 API 认证，不启用视/音频采集）→ `/health` **healthy**；`/search?q=T061` 命中 **1 条 OCR**（frame 1，`T061 legacy full text`）；`/memories` 命中既有 memory。停机重启后旧 frame/memory 仍可查，`POST /memories` 写入 id 2 并立即可查。
- 媒体与完整性：媒体 sha256 运行前后均为 `275c78b9…b6aa`；`target/debug/screenpipe-storage verify /tmp/sp007-t061/data/storage` → `{"verified":true}`（exit 0）。stock `sqlite3` 因 schema 含自定义函数 `screenpipe_payload_sha256` 无法执行 `PRAGMA integrity_check`，故用官方 storage verifier（内部即 `PRAGMA integrity_check`）；`secrets.sqlite` 的 `PRAGMA integrity_check` 直接执行 → `ok`。`store.bin`/`.last-good`/`.last-good.prev` 旧键全部保留（101 键）；`remote_sync.json`/`data_sync_cursor.json` 哈希不变。
- 旧字段消费者扫描（产品源码 9 路径）：`remoteControlPolicy`/`remoteControlPreferences` 仅 `store.rs`（字段定义与宽读测试）；`remoteLogCollection*` 仅 `store.rs` 字段、`use-settings.tsx`/`tauri.ts` 默认值与类型、测试；`analytics*` 仅 `store.rs`/`validation.ts` schema/`use-settings.tsx` 默认值/`screenpipe-config` 测试夹具；`enterpriseManaged` 仅前端测试；`subscription_plan` 仅测试与 e2e seed；`sync_api_token`/`telemetryDisabled`/`trialActivationFreshInstall` 产品源码 **0 命中**。无 SDK 初始化/发送、无上传消费者；按任务口径不检查键是否被删除。
- 真实 App 旧 store 启动复用 T038 证据（§11）：`/tmp/sp007-t038/data` 注入同类旧键到 store/last-good/prev，应用正常启动，旧键保留，本地 `aecMode`/`filterMusic` 未被旧策略改写。
- 未做/边界：fixture 未开启真实屏幕/音频采集（会读取宿主真实数据，违反「不读取真实用户数据」）；真实采集启动记 **blocked**，持续写入证据见 §16。

## 16. 热路径与持久写入

**T061 持久写入与保护验收（2026-11-21，基线 `5ee99523e`，工作区未提交）**

- 单 writer 与锁竞争：`cargo test -p screenpipe-db write_queue` → **39 passed / 0 failed / 0 ignored，170 filtered out**。`write_queue_retries_a_real_sqlite_lock_until_the_capture_write_commits` 用独立连接 `BEGIN IMMEDIATE` 持有锁 250ms，队列写入等待锁释放后提交（`WriteResult::Id`，行数 1），证明短时锁竞争不丢弃已授权写入；`test_shutdown_flushes_pending` 与 `capture_pool_connections_live_until_authoritative_shutdown` 证明关闭 flush 与连接不被后台任务抢占。
- 索引/OCR 失败注入：`cargo test -p screenpipe-capture mismatched_ax_tree_is_durable` → **1 passed**：AX tree 与截图不一致时 raw tree 仍持久写入 `accessibility_tree_json`，仅不进入截图文本索引；`cargo test -p screenpipe-capture ocr_gate::tests` → **5 passed**：OCR/DB 未确认提交时文本不可被跳过复用，下次抓取重试（`unpersisted_ocr_retries_until_committed`、`indexed_text_available_only_after_commit`）。
- 脱敏失败不阻塞采集：`cargo test -p screenpipe-screen privacy_failure_is_returned` → **1 passed**（`privacy_failure_is_returned_and_does_not_poison_next_capture`）；`cargo test -p screenpipe-screen screenshot_privacy::sampling` → **6 passed**（采样失败冷却不回退为未脱敏采样）。
- 重启恢复：同一 fixture 停机后重启，旧 frame/memory 可查，新 memory（id 2）写入并立即可查；媒体哈希不变；`screenpipe-storage verify` 仍 `{"verified":true}`。
- 资源测量（当前版本，debug 构建）：`ps -p <pid> -o %cpu=,rss=` 与 `du -sk` 每 5s 采样 60s，`--disable-vision --disable-audio`，不采集真实屏幕/音频。启动首样本 CPU **25.5%**，随后 **0.5–1.2%**；RSS **116,016 → 119,808 KB**；数据目录 **1,684 → 1,816 KB**（前 10s），停机后 **2,972 KB**（WAL/关闭 flush）。方法为进程级采样，不含真实采集路径。**删除前基线对照 blocked**：需构建删除前提交并开启真实采集，后者会读取宿主屏幕/音频且需独占运行时，本轮不做；不以「保护不变」代替测量。
- 真实采集注入 blocked：无法在不读取宿主真实屏幕/音频的前提下驱动捕获回调，故「录制持续写入」的 live 注入记 **blocked**；以上锁竞争/OCR/AX/脱敏/重启测试为可重复的等价故障注入证据。
- 本地保护复核（均未放宽）：PII 释放 `cargo test -p screenpipe-core pii_removal` → **68 passed / 0 failed**；`cargo test -p screenpipe-engine privacy_release` → **2 passed**（sqlite/http、hybrid/http e2e）；SecretStore `cargo test -p screenpipe-secrets` → **45 passed / 1 ignored**；低盘 `cargo test -p screenpipe-engine disk_pressure` → **11 passed**；LAN/API 认证 `cargo test -p screenpipe-engine recording_config::tests::listen_on_lan` → **3 passed**（LAN 强制开启 API auth）、`server::tests::api_auth` → **2 passed**（豁免面窄、仅活跃 pipe token）；暂停 `cargo test -p screenpipe-engine drm_detector` → **19 passed / 2 ignored**、`schedule_monitor` → **8 passed**；单 writer 见上；完整性 verifier 见上。
- 未做/边界：资源采样未覆盖真实视/音频采集；低盘触发用进程内策略测试而非真实填满磁盘；SecretStore 的 keychain 行为沿用 T066 的 45/1 结果，本轮未重复 macOS 弹窗场景。真实采集启动与删除前基线对照均记 **blocked**，未以静态结论代替。

## 17. 网络矩阵

**T062 网络验收（2026-11-21，基线 `b5fb758c2`，工作区未提交）**

- 环境与方法：macOS Darwin 27.0.0；本机无 root（`sudo -n true` 需密码、`/dev/bpf*` 仅 root），`tcpdump` 包捕获记 **blocked**。等价手段：本机 HTTP 代理 sink（`127.0.0.1:8899`，记录方法/目标/path，CONNECT 回 502、HTTP 回 204）+ `lsof -nP -iTCP -a -p <pid>` 进程级采样。代理只证明请求尝试/目标，不证明载荷；loopback 第一跳不等于最终目的地（与矩阵判定一致）。构建：engine debug；桌面 `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run build:tauri:e2e`（**2m50s**，`debug-dev` + `e2e`）。
- 代码级清单（产品源码 9 路径：`apps/screenpipe-app-tauri/{app,lib,components}`、`src-tauri/src`、`crates/screenpipe-engine/src`、`crates/screenpipe-config/src`、`packages/{cli,screenpipe-mcp,sdk}/src`）：

| 模式 | 命中 | 分类与依据 |
|---|---:|---|
| `analytics::capture` / `capture_event` | 0 | 发送器已删除 |
| `qualified_value` | 0 | 已删除 |
| `log-requests` / `api/logs` | 0 | 官方日志上传已删除 |
| `download-handoff` | 0 | 已删除 |
| `referral` | 0 | 商业邀请已删除 |
| `enterprise_sync` / `enterprise.json` | 0 | 企业托管已删除 |
| `data_sync` / `sync_api` / `remote_sync` / `search-synced` / `synced-devices` | 0 | 账号同步已删除 |
| `posthog` | 16 | 注释（`server.rs:915`、`notifications/routes.rs:223,745`）、store/config 测试夹具、连接器 host 模板；无 SDK/发送 |
| `Sentry` / `sentry` | 32 | 多为 `ProcessEntry`/`DeviceStatusEntry`/`VisionDeviceStatusEntry` 子串与注释；唯一 URL 是 `connections_api.rs:316` 用户可选 sentry MCP 连接器模板 |
| `Tinfoil` / `tinfoil` | 89 | `privacy_filter.rs` 可选隐私过滤后端与注释；默认本地，未配置 `TINFOIL_*` 不发 |
| `checkout` | 2 | `pi.rs` 注释 “source checkout” |
| `credits` | 3 | `store.rs` 测试夹具/断言 |
| `entitlement` | 15 | 旧字段宽读/错误分类/测试；无 usage/entitlement 请求（T046 已复验） |

- 旧字段补充：`subscription_plan` 命中均为测试/e2e seed；`remoteLogCollection*` 仅字段定义/默认值/类型/测试；`sync_api_token`/`telemetryDisabled`/`trialActivationFreshInstall` 产品源码 **0**。CLI wrapper `bun test packages/cli/screenpipe/lib/telemetry.test.js` → **3 pass / 0 fail**，断言 `telemetry.js` 不存在且源码无 `fetch`/`posthog`。
- 受控端点：`SCREENPIPE_API_BASE_URL=http://127.0.0.1:8899 SCREENPIPE_NO_UPDATE_CHECK=1 screenpipe pipe search t061` → sink 收到 `GET /api/pipes/store?q=t061`，命令 exit 1（sink 返回 204，JSON 解析失败）。这是用户显式 registry 查询，分类「允许/范围外」，不是被删遥测链。MCP 的 `SCREENPIPE_LOCAL_API_URL` 指向本地 engine，未出现外连。

**运行时矩阵**

| 入口 / 事件 | 操作 | 结果 |
|---|---|---|
| engine 启动/15s/退出（无 opt-out） | `record --data-dir … --port 3963 --disable-vision --disable-audio` + 代理 | 唯一外连 `CONNECT registry.npmjs.org:443`；来源 `cli_reminder.rs:19` 的启动 `check_for_updates().await`，属更新通道/范围外 |
| engine 启动/15s/退出（`SCREENPIPE_NO_UPDATE_CHECK=1 SCREENPIPE_NO_REMINDERS=1`） | 同上，port 3965 | sink **空**；lsof 仅 `127.0.0.1:3965 LISTEN`；禁止目的地 **0 尝试 / 0 后台注册 / 0 重放** |
| 桌面 e2e 启动/10s/退出 | e2e 二进制 + `SCREENPIPE_DATA_DIR`/`PORT=3966`/`FOCUS_PORT=15466` + `--disableVision/--disableAudio` fixture | app 进程 sockets 仅 loopback（3966/15466/4445）；`/health` healthy；SIGTERM 退出 |
| 桌面首启依赖安装 | 同上首启 | bun 子进程执行 Pi 依赖安装与 `screenpipe-mcp` prewarm，命中 npm registry（本地代理第一跳 127.0.0.1:7897）；分类「允许：内置 AI 运行时依赖安装」，非遥测 |
| 桌面二次启动（registry 指向 sink） | `npm_config_registry`/`BUN_CONFIG_REGISTRY=http://127.0.0.1:8899` | sink 仅记录 npm 元数据 GET：`@anthropic-ai/sdk`、`@earendil-works/pi-ai`、`@earendil-works/pi-coding-agent`、`cross-spawn`、`tinfoil`、`screenpipe-mcp`；app 进程无外连 |
| MCP stdio 启动 / listTools / 退出 | `SCREENPIPE_LOCAL_API_URL` 指向本地引擎 | **32 tools**；lsof 无 socket；sink 空；exit 0 |
| SDK 宿主测试 | `cd packages/sdk && bun run test` | **84 tests / 55 pass / 29 skipped / 0 fail**（413s）；sink 空 |
| 旧遥测/商业/策略残留 | 复用 T038/T046 fixture（旧 `analyticsEnabled/analyticsId`、`remoteControlPolicy`、`trialActivationFreshInstall` 等） | 日志对 `posthog|sentry|api/user|v1/usage|referral|checkout` 命中 **0**；本地功能正常 |
| 旧同步残留 | 复用 T057 fixture（旧 cursor/连接状态/管道） | `/sync/*`、`/archive/*`、`/data-sync/*` → 404；套接字仅 loopback；`data_sync_cursor.json` 未改 |
| 离线重启/恢复联网 | engine 在更新检查关闭、sink 可达下启动 | 无旧任务/队列（删除面），未观察到补发/注册/重放；真实断网→联网切换 **not-run** |
| 聚焦 / 休眠恢复 | — | **blocked**：需 GUI 辅助权限与电源事件控制，本轮未执行；静态无对应发送器 |
| 旧引导恢复 / 重复挂载 | — | **blocked → T063**：首启与页面重复进入由 T063 覆盖 |
| 工具失败 / 关闭 | MCP 正常退出、engine SIGTERM | 无统计/崩溃外发；退出码/清理保持 |

- 判定：禁止统计/归因、崩溃、官方日志/反馈、商业门禁、企业托管、账号同步——发送器/任务已删除或仅残留注释/类型/测试，受控端点 **0** 请求，运行时在等价手段覆盖范围内 **0 请求尝试 / 0 后台注册 / 0 重放**，可记 **passed**。`registry.npmjs.org` 更新通道、内置 Pi/MCP 依赖安装单独归类，不计入禁止面。`tcpdump` 包捕获、桌面聚焦/休眠、真实断网恢复、旧引导恢复与重复挂载记 **blocked/not-run**，不得写成已零外发。
- 局限：代理只看配合代理的 transport；Node/bun 直连或系统代理第一跳需 lsof 佐证；短生命周期连接可能落在采样间隔外；未做载荷检查（TLS/代理均不能证明用途）。

## 18. 兼容与依赖

**T058 全仓 rg 复查与分类（2026-11-21，基线 `0d64b0840`）**

- 复查口径（全仓，排除 `node_modules`/`target`/`dist`/`.next`/lock/`generated`/`specs`/`docs`）：
  `rg -i -c <pattern> --glob '!node_modules' --glob '!target' --glob '!**/dist/**' --glob '!**/.next/**' --glob '!**/*.lock' --glob '!Cargo.lock' --glob '!**/generated/**' -g '!specs/**' -g '!docs/**' .`
  产品源码口径另加 9 路径：`apps/screenpipe-app-tauri/{app,lib,components}`、`src-tauri/src`、`crates/screenpipe-engine/src`、`crates/screenpipe-config/src`、`packages/{cli,sdk,screenpipe-mcp}`。
- 全仓剩余：`posthog` 151/75、`Sentry` 251/77、`tinfoil` 473/73、`checkout` 116/52、`entitlement` 356/101、`credits` 222/56、`referral` 16/4、`enterprise_sync` 2/2、`enterprise.json` 6/3、`remoteControlPolicy` 3/1、`sync_api` 1/1；`analytics::capture`、`qualified_value`、`log-requests`、`download-handoff`、`feedback_upload`、`data_sync`、`remote_sync`、`search-synced`、`synced-devices` **0 命中**。
- 产品源码剩余（区分大小写）：`posthog` 49/18（另有 `PostHog` 45/25）、`Sentry` 80/34（另有 `sentry` 38/15）、`tinfoil` 170/34、`checkout` 45/22、`entitlement` 37/23、`credits` 95/28、`remoteControlPolicy` 3/1、`sync_api` 1/1；其余 0。`rg 'from "posthog|posthog-js|sentry::|tauri_plugin_sentry|@sentry'` 在产品源码 **NO_MATCH**（唯一命中是 `components/__tests__/url-detection-benchmark-data.json` 的屏幕文本样本），确认无 SDK 初始化或发送。

| 关键词 | 剩余分类 | 证据与去向 |
|---|---|---|
| `analytics::capture`、`qualified_value`、`log-requests`、`download-handoff`、`feedback_upload`、`data_sync`、`remote_sync`、`search-synced`、`synced-devices` | 已清除（0 命中） | T014/T016/T018/T019/T033/T052/T053/T056 删除；`rg` 为证 |
| `posthog` | 本地保留 / 文档测试 | **本地保留**：`crates/screenpipe-connect/src/connections/posthog.rs` 及其 `connections/mod.rs` 注册、`lib/constants/connections.ts`、`connections-section.tsx`（用户主动连接的第三方 PostHog 集成，不是统计）；`screenpipe-redact/src/adapters/regex.rs`、`screenpipe-core/src/pii_removal.rs`（PII 规则识别 PostHog key 形态）。**文档/注释**：`store.rs` 的 `uiLocalizationEnabled` 旧注释、`notifications/routes.rs`、`acp-rollout.ts`、`lib/workflows/rollout.ts`、`preset-appearance.ts`、`standalone-chat.tsx`、`shortcut-reminder.tsx`、`ai-presets.tsx`、`workflows/pipeline.rs`、`window/gesture.rs`、`meeting_piggyback.rs`、`commands.rs`、`server.rs`、`bin/screenpipe-engine.rs`、README/AGENTS。**测试**：`url-detection-benchmark-data.json`、`evals/coding-agent/**` |
| `Sentry` | 本地保留 / 范围外 / 文档测试 | **本地保留**：`crates/screenpipe-connect/src/connections/sentry.rs` 及注册（用户主动连接的第三方 Sentry 集成）；`skills-registry.json`（curated skill 名称）；`screenpipe-secrets/src/telemetry.rs` 只发 `tracing::error!`，无 Sentry SDK（注释仍称映射 Sentry，T066 复核）。**范围外**：`packages/ai-gateway/**`（`@sentry/cloudflare`）。**文档/注释**：`screenpipe-db/src/write_queue.rs`、`screenpipe-audio/**`、`engine/**`、`screenpipe-screen/**`、`screenpipe-core/**`、`redact/regex.rs`（PII 规则）、`src-tauri/gen/schemas/*.json`（生成物）。**测试**：`capture_error_test.rs`、`skills-registry.test.ts`、benchmark data |
| `tinfoil` | 本地保留 / 范围外 / 测试 | **本地保留**：`crates/screenpipe-redact/**`（可选 PII 脱敏后端；`pii_backend` 默认 `local`，用户在 Privacy 设置显式选择 `tinfoil` 才启用）；`screenpipe-core/src/agents/pi.rs`、`assets/extensions/tinfoil*`、`src-tauri/src/pi.rs`/`server_core.rs`（Pi 的机密计算推理 Provider，用户配置）。**范围外**：`packages/ai-gateway/**`。**测试**：`tinfoil-transport.test.ts`、`collector.test.ts`、`examples/tinfoil_probe.rs`。另：`crates/screenpipe-team-memory` 无任何消费者，其 `tinfoil` 命中属遗留企业 crate，交 T060/T066 复核 |
| `checkout` | 文档/注释（词义） | Git worktree/`git checkout`（`agents/worktree.rs`、`pi_compaction.rs`、`system-prompt.ts`、`pi.rs`）、浏览器结账流程注释（`auth-guard.tsx:19,237`）、链接预览与测试数据；产品源码无结账实现 |
| `entitlement` | 本地保留 / 文档测试 | **本地保留**：`store.rs` 的 `User.entitlement` 旧字段（宽读、默认 `None`、不参与门禁，测试断言 signed-in token 即可用云转写）；`screenshot_privacy/consent.rs` 的 `MissingEntitlements` 是 macOS TCC 权限码；`auth-guard.tsx` 的 entitlement 注释与云端会话校验（`LOCAL_EDITION` 下 `cloudAccountEnabled=false`，不启动定时器）。**测试**：`config.rs`/`retention.rs`/`server.rs` 的 entitlement 种子 |
| `credits` | 本地保留 / 测试 | **本地保留**：`pipes/mod.rs`、`lib/pipe-errors.ts`、`lib/chat/quota-errors.ts`、`provider-errors.ts` 的 `credits_exhausted` 错误分类（T045 明确保留的网关错误文案）；`use-settings.tsx` 的 `credits`/`credits_balance` 为旧 user 字段宽读。**测试**：`store.rs` roundtrip 断言字段被丢弃、pipes/quota 测试、benchmark data |
| `remoteControlPolicy` | 本地保留（宽读） | 仅 `store.rs:4936-4959` 的旧键宽读测试（`extra` 保留未知键），无运行时读取 |
| `sync_api` | 测试数据 | 仅 `url-detection-benchmark-data.json` 的屏幕文本样本 |
| `enterprise_sync`、`enterprise.json`、`referral` | 文档/测试 | 仅 `evals/coding-agent/**` 历史夹具与 `packages/screenpipe-mcp/RELEASE.md` 的 0.19.0 历史段；产品源码 0 |

**T003/B15 分类账回收**：

- 基线（`879f62cd8`，T003 口径 9 路径）：合并正则 5,598 命中行 / 534 文件；排除测试/JSON/MD 后 4,164 行 / 349 文件。当前同口径 1,273 行 / 245 文件（−77% / −54%）；排除测试/JSON/MD 后 839 行 / 162 文件（−80% / −54%）。
- 剩余 839 行中 `feedback` 关键词 527 行，主体是保留的本地反馈链（`lib/ai-feedback.ts`、`lib/chat/response-feedback.ts`、`components/notification-feedback`、`chat-response-feedback`、engine `routes/ai_feedback.rs`，T033/T034 明确保留本地存储与本地脱敏）；`telemetry`/`analytics` 的其余命中均为本地测量字段、错误上下文与注释（`resource_monitor.rs`、`event_driven_capture.rs`、`brain-section.tsx` 的本地 artifact 分类）。
- B1–B16 逐项去向：B1 `packages/cli/screenpipe/scripts/postinstall.sh` → T012 已删（现 NO_MATCH）；B2 `analytics::env_value_truthy` → T016/T042 已删，仅 `screenpipe-core/src/thread_priority.rs` 保留同名本地函数（线程优先级 env 解析，非遥测）；B3 `SearchReportLimiter`/`request_origin` → T018 已删（0）；B4 `qualified_value.rs` → T018 已删（代码 0，`docs/coverage/*` 旧索引归 T065）；B5 `mcp_call` → T018 已删（0）；B6 MCP `qualified-value.ts`/`call-observation.ts` → T014/T018 已去发送器，现仅本地客户端分类与请求上下文（无 `/internal/telemetry`）；B7 `auth_token.rs`/`commands.rs` → T035 完成（`acquisition_handoff.rs` 已删，保留本地 token subject）；B8 lib 下 posthog/flag 模块 → T027 已删；`acp-rollout.ts`/`workflows/rollout.ts` 为按用户决定保留的恒 true 本地开关；B9 `desktop-remote-control.tsx` → T036/T037 已删；B10 `validation.ts` 远控 schema → T037 已删（`remoteControlPolicy` 仅 store 宽读测试）；B11 `cli/diagnose.rs` 的 `/api/logs` → T033 已删（0）；B12 `TelemetryContext` → T020/T048 已删（仅测试局部变量名）；B13 `managed_settings` 的 `analyticsEnabled` → T016/T023/T048 已删（产品源码 0，仅 evals fixture）；B14 `isTelemetryDisabledByEnv` → T024 已删（0）；B15 本节完成；B16 `acquisition-step.tsx` → T035 已核对：只写本地 `acquisitionSource`，无外发、无远端解除，保留待 UX 决策（§11 已登记）。
- 结论：T003/B15 分类账齐全，可关闭 T003；不以「最终一次 rg 无命中」替代历史分类，原始清单与 B1–B16 保留在 `evidence/T003-telemetry-inventory.md`。

**T059 残留占位与绑定一致性（2026-11-21，基线 `bc6b9e1bd`）**：

- 扫描项与结论：`retired` 命中均为模型退役/引导步骤历史映射（`pipes/mod.rs`、`pi.rs`、`onboarding/page.tsx`）或测试名；`no-op` 均为本地写入去重、权限回调、UI flush 等领域语义；`deprecated` 为既有 API/环境变量别名（`SCREENPIPE_API_AUTH_KEY`、`/frames/:id/ocr` 等），不属于被删遥测/企业/同步功能；`tombstone` 只保留本地 pipe 删除墓碑与连接 OAuth 墓碑（`connection_state.rs`，T054 新建）；`store.rs` 无 telemetry/sync/enterprise 专用迁移代码。
- 空模块：发现并删除 2 个占位模块——`crates/screenpipe-engine/src/core.rs`（仅注释「legacy continuous capture removed」）与 `apps/screenpipe-app-tauri/src-tauri/src/embedded_server.rs`（自述「kept as a placeholder」），同步删除 `lib.rs` 的 `pub mod core;` 与 `main.rs` 的 `mod embedded_server;`；`openai_compatible/mod.rs`（`pub mod batch;`）与 `screenpipe-screen/build.rs`（空 main）为正常模块，保留。
- 死 mock：脚本解析 app 内全部 `vi.mock`/`jest.mock` 的 `@/` 目标，缺失路径 **0**；已删命令名（`getSyncStatus`/`initSync`/`lockSync`/`remoteSync`/`feedbackUpload`/`setAnalyticsEnabled`/`isTelemetryDisabledByEnv` 等）在 app/lib/components/src-tauri 中 **NO_MATCH**（仅剩本地反馈函数 `submitFeedback`）。
- 绑定：`cd apps/screenpipe-app-tauri && bun run bindings:check`（前置 rustup PATH）→ **1 passed / 0 failed**（`tauri_bindings_are_current`）。
- 编译：`cargo check -p screenpipe-engine --all-targets` → **Finished（15.93s）**；`bun run test:tauri --no-run` → **exit 0（1m18s）**。
- 边界：`#[allow(deprecated)]` 的 Tauri/Apple API 使用为平台既有代码，不在本轮退役面；`SCREENPIPE_API_AUTH_KEY` 别名按 pi 兼容注释保留（与 007 删除功能无关）。

**T060 依赖树复查与破坏性变更（2026-11-21，基线 `02b6ffd31`）**：

- Rust 依赖树（`cargo tree`，workspace）：`cargo tree -p screenpipe-engine --depth 2 | rg -i 'sentry|posthog'` → **NO_MATCH**；`cargo tree -p screenpipe-gateway --depth 1` → 仅网关依赖 `screenpipe-sync` 与 `screenpipe-telemetry-wire`；`cargo tree -p screenpipe-sync -i screenpipe-sync --workspace` → 唯一反向消费者为 `screenpipe-gateway`（两个 crate 本体按 T006 保留）。
- 清理：根 `Cargo.toml` 的未使用 workspace 依赖 `sentry = { version = "0.36.0", features = ["tracing"] }` 删除（无 crate 引用 `sentry.workspace = true`）；`rg 'cloud-sync|enterprise-support|enterprise-build'` 在所有 Cargo.toml → **NO_MATCH**。
- JS：`apps/screenpipe-app-tauri/package.json` 无 `posthog-js`/`@sentry/react`，并删除残留 `trustedDependencies: ["@sentry/cli"]`；`packages/screenpipe-mcp/package.json` 无 `@sentry/node`；`packages/cli`/`sdk` 无遥测依赖；`packages/ai-gateway` 的 `@sentry/cloudflare`/`@sentry/cli` 属范围外服务端，保留。
- 因删除而失效的文档/脚本：`packages/cli/npm-e2e/README.md` 与 `tests/record.ts` 移除 `--disable-telemetry`（CLI 已无该参数，继续传会因未知参数失败）；MCP 的 `verify:pack`/发布步骤已在 T068 更新；`docs/telemetry-support-context.md` 描述的是已删除的 CLI 支持身份遥测，与 mintlify 历史 changelog 一并归 T065 修订，不在 T060 改写。
- **破坏性变更清单（供发布说明）**：
  1. CLI/engine：删除 `screenpipe sync`（含 `sync remote`）、`screenpipe team` 及 `record` 的 5 个 `--sync-*`；删除 `--disable-telemetry` 参数。
  2. HTTP API：删除 `/sync/*`（12 条）、`/archive/*`（6 条）、`/data-sync/*`（2 条）路由；`/search` 删除 `include_cloud` 请求参数与响应 `cloud` 字段。
  3. MCP 工具表：删除 `team-search`/`team-devices`/`team-records`/`team-frame` 与 `synced-devices`/`search-synced-content`，本地保留 32 个工具；删除 `--team-api-url`/`SCREENPIPE_TEAM_API_URL` 与 `enterprise.json` 的 `gateway_url` 读取。
  4. SDK：JS 的 `telemetry`/`telemetryTransport`/`userId`/`appName` 选项与 `SCREENPIPE_SDK_TELEMETRY*` 环境变量不再有任何实现（多余选项被忽略）；Rust/Tauri 桥接的遥测相关参数签名变更。
  5. 桌面：遥测/同意/attribution/客服日志/反馈上传/企业托管/账号同步相关 Tauri 命令与事件整组删除（逐项见 §5、§10、§13、§14）。
- 验证：`cargo metadata --no-deps` → **metadata OK**；`cargo check -p screenpipe-engine` → **Finished**；`cargo tree`/`rg` 结果如上。
- 边界：`crates/screenpipe-team-memory` 为无消费者的 workspace crate（Cargo.toml 无反向依赖），其去留交 T066 结构与语义审查判定；`screenpipe-sync`/`screenpipe-telemetry-wire` 作为网关依赖保留。

**结构与语义审查（T066，基线 `533f7293b`）**：已完成。证据文件 `evidence/T066-retirement-convergence-review.md`。范围内 5 项：F1 Workflows rollout 默认关闭且依赖已删 PostHog bridge；F3 secrets 注释称映射 Sentry；F4 `uiLocalizationEnabled` 注释；F5 手势注释；F6 通知公告注释与 README 本地化段落。全部由 **T069** 修复并复验（`cargo test -p screenpipe-core workflows::pipeline` 8 passed；`cargo test -p screenpipe-secrets` 45 passed/1 ignored；`cargo check -p screenpipe-engine --all-targets` Finished；`test:tauri localization` 7、`gesture` 1、`notifications` 106 passed）。范围外 5 项：`screenpipe-team-memory` 无消费者 crate、`use-team.ts` 托管团队共享、`docs/coverage`/`TESTING.md`/`telemetry-support-context.md` 文档、gateway e2e 脚本、`piggyback_meeting_summary` 进程内事件（无外发，删除需改音频状态机）。T046/T051/T057 阶段结论复核一致，无重新接线。

## 19. 001/006 协调

**T009 结论**（基准 001 `local-ai-provider-foundation@0b509c2fe`）：

- 001 相对 `Master-2` 改 64 文件（7 个 Rust、57 个前端/测试），与 007 删除面重叠 12 个：`store.rs`、`activity_history.rs`、`workflows_runtime.rs`、`use-settings.tsx`、`lib/utils/tauri.ts`、`acp-rollout.ts`、`ai-presets.tsx`、`ai-presets-selector.tsx`、`note-view.tsx`、`workflow-access.tsx`、`lib/ai/hosted-gateway.ts`、`lib/utils/validation.ts`、`engine-startup.tsx`。
- 边界：**只删 007 目标分支**，保留 001 的 provider/连接集合/`local-ai` 种子/`uiLocale` 逻辑。`AIPreset.enterpriseManaged` 按 007 决定在 T042 删除，001 的两个测试同变更维护。
  **T042 更新（2026-11-20）**：已删除 Rust `AIPreset.enterpriseManaged` 与前端策略读取（`lib/enterprise-ai-preset-policy.ts` 只按 id 前缀判定）。当前 worktree 未合入 001 的种子/保存路径（`use-settings.tsx` 无该字段），故无 001 测试需同步改；001 分支若仍写该字段，应在该分支停止写入，不新增迁移。
- `e2e/helpers/*` 标「共享且不改」，T063 不得覆盖。
- `lib/ai/hosted-gateway.ts` 分类为「本地保留：托管 origin 拒绝」。
- 需重跑的 001 回归：`ai-presets.test.tsx`、`ai-presets-selector.test.tsx`、`ai-preset-connection.test.ts`、`resolve-connection.test.ts`、`ai-preset-deletion.test.ts`、`settings-collection-normalization.test.ts`、`acp-rollout.test.ts`。
- `useManagedPolicy` 处置：删除 Provider 与 hook（随 T047/T048），改造消费者删除企业分支；不复用「恒默认值 Provider」。
- 001 worktree 有 3 个未提交文件（`use-pi-session-lifecycle.ts`、`active-ai-preset.ts`、`ai-preset-deletion.ts`），均不在 007 删除面，未读、未改、未 stage。

**006**：浏览器 mock 已在共同基线，本轮仅用于前端验证，不改其实现。

## 20. 范围外残留

**T006 结论**：

- `crates/screenpipe-gateway` 不依赖 `screenpipe-core`（`Cargo.toml` 与源码均无该依赖），但直接依赖 `screenpipe-sync`（`src/ingest.rs:50,1622-1630`、`src/source.rs:22`）与 `screenpipe-telemetry-wire`（`src/ingest.rs:51,458-460,890,1148`）→ **保留两个 crate 本体**。
- `packages/ai-gateway` 使用 `@sentry/cloudflare` 与 `@sentry/cli`（`src/index.ts:6,1315-1384`、`package.json:21,32`）→ 范围外服务端，保留原状。
- 因此本轮**不宣称全仓已无企业/同步/遥测代码**；上述两项计入范围外。

## 21. Blocked & Remaining Work

- **T003 分类（已关闭，2026-11-21 复核）**：B15 已在 T058 汇总（§18 分类账：5,598/534 → 1,273/245；B1–B16 逐项去向），T003 自 T058 起勾选。初始风险仍保留在 `evidence/T003-telemetry-inventory.md` §6 与本文件 §3.3，作为历史基线，不再作为当前未处理结论。
- **T031 复验（已关闭，2026-11-21 复核）**：T045 删除 usage 请求后由 T046 复验，§4（`banner`/网络采样）记录请求与 socket 命中均为 0，T031 已勾选；此前的部分通过记录保留在 §4。
- **T004/T005 盘点发现（已完成）**：T004 的企业消费者/本体/打包/依赖分别由 T047–T052 完成（§13、§18）；T005 的 retention/云搜索/机器标识/OAuth/MCP/回归由 T052–T057 完成（§14、§9、§6）。原始盘点清单保留在对应 evidence 文件，归属不等于自动通过的说法仍适用于后续复核。
- **T066（已执行并修复）**：审查完成于 `evidence/T066-retirement-convergence-review.md`；范围内 5 项（F1、F3、F4、F5、F6）由 T069 修复并复验（§18），F4 的绑定注释在 T064 重新生成后通过；范围外 5 项（O1–O5）单列，不阻塞收尾。无 open 的范围内审查项。
- **平台证据**（Windows/Linux）：无官方队列环境时 static-only + blocked/not-run。
- **网络运行时证据**：需权限或工具不可用时 not-run/blocked。
- **T063 首启（未勾选）**：真实屏幕采集 blocked（宿主 `CGSSessionScreenIsLocked=true`，引擎日志 `deferring VisionManager until unlock`；DB 内 25 帧均为 `search-fixture` 种子，最新时间戳等于种子写入时刻，未产生真实新帧）；权限页可视截图 blocked（三项权限已授权自动前进，锁屏冻结入场动画）；原生时间线可视截图 blocked（独立 NSWindow，WebDriver 无句柄，锁屏下不能 `screencapture`）。门禁、BYOK 与 UI 旅程 passed，但完整「录制 → 时间线/搜索」未成立，详见 §23。
- **T064 验证失败保留**：前端 1 例时区相关失败、engine 1 例 ffmpeg 9 `-vsync` 失败、原生 3 例既有断言失败（health/skills/workflow_video）与 2 例 flaky（updates/disk_usage，复跑通过）；均相对 `Master-2` 无实现改动或为宿主环境问题，未修复、未关闭，详见 §24.2。绑定过期与未使用 Sentry 依赖已在本轮修复（§24.1）。

## 22. 收尾任务文档修订验证（2026-11-20）

本次仅修订 `spec.md`、`plan.md`、`tasks.md`、本文件和 `contracts/network-acceptance-matrix.md`。代码快照见 §1.3；用户已授权将这五份文档单独提交到当前 worktree。未运行产品测试、原生构建、应用或网络验收，T066 仍未执行。

- `git diff --check -- specs/007-telemetry-gates-retirement` → **exit 0**。
- 以下检查在 worktree 根目录执行 → **exit 0**，输出 `66 tasks; 42 checked; 24 open; 31 requirements mapped; T066 open`：

```bash
python3 -c 'import re; from pathlib import Path; p=Path("specs/007-telemetry-gates-retirement"); t=(p/"tasks.md").read_text(); rows=re.findall(r"^- \[([ x])\] (T\d{3})\b",t,re.M); assert len(rows)==66 and len({n for _,n in rows})==66; assert sum(s=="x" for s,_ in rows)==42; assert rows[-1]==(" ","T066"); required=set(re.findall(r"^- \*\*((?:FR|SC)-\d{3})",(p/"spec.md").read_text(),re.M)); mapped=set(re.findall(r"^\| ((?:FR|SC)-\d{3})",t,re.M)); assert len(required)==31 and required==mapped; print("66 tasks; 42 checked; 24 open; 31 requirements mapped; T066 open")'
```

- 对照修订前副本核对：原 65 项任务复选框未变；本次仅追加未勾选 T066。人工复核规格、计划、任务、证据入口与生命周期矩阵相互一致；未来审查证据文件未提前创建。提交前的已暂存实现条目与修订前一致。
- 上述结果只证明本次文档修订的格式、任务编号和对应关系，不代表任何新增产品验收通过；后续任务增加或状态改变时，不能沿用这里的快照计数。

## 23. 首启（T063）

**状态：部分通过，任务保持未勾选。** 门禁与 BYOK/UI 旅程通过；真实录制、权限页截图与原生时间线截图被宿主环境 blocked，不能视为完整首启验收。截图构建早于 T064 的依赖删除与绑定注释更新（运行时二进制未变）。

**环境与命令**（基线 `97c0c30f6`）：本地版 e2e 构建与临时数据目录；新增测试 `apps/screenpipe-app-tauri/e2e/specs/first-run-local-edition.spec.ts`，默认 seed（含 `onboarding`/`no-recording`）时自动跳过，不覆盖共享 `e2e/helpers/*`。

```bash
cd apps/screenpipe-app-tauri
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run build:tauri:e2e
# 输出 src-tauri/target/debug-dev/screenpipe-app；T062 阶段构建，T063 复用
rm -rf /tmp/sp007-t063/first-run && mkdir -p /tmp/sp007-t063/first-run
SCREENPIPE_E2E_SEED=search-fixture SCREENPIPE_E2E_DATA_DIR=/tmp/sp007-t063/first-run \
SCREENPIPE_E2E_WEBDRIVER_PORT=4445 SCREENPIPE_PORT=11437 SCREENPIPE_FOCUS_PORT=11436 \
SCREENPIPE_NO_UPDATE_CHECK=1 bun run test:e2e -- --spec e2e/specs/first-run-local-edition.spec.ts
```

结果：**3 passing (22s)**，`Spec Files: 1 passed, 1 total`；无失败项。数据目录为空启动（store/onboarding 全新），`SCREENPIPE_E2E_SEED=search-fixture` 只注入 25 帧历史 fixture 供时间线/搜索路径，不读取真实 `~/.screenpipe` 历史。

**旅程与门禁**：

1. **首次启动**：进入 onboarding，先渲染 acquisition 页（“How did you find screenpipe?”，第 1/5 步），截图 `evidence/T063/t063-01-onboarding.png`。点击 Skip 后权限轮盘渲染（“Unlock the full experience”）；本机三项权限已授权，页面对 1s 内自动前进，日志记录 `[T063] permission guide rendered (auto-advanced)`，未保留空白过渡帧。
2. **Home**：`complete_onboarding` 后进入 `/home`，`[data-testid="section-home"]` 可见，截图 `evidence/T063/t063-03-home.png`。
3. **录制**：隔离 engine `/health` 返回 `status=healthy`、`frame_status=ok`；应用日志 `capture_session: UI event recording started successfully`、`monitor_watcher: Starting monitor watcher`。但宿主屏幕已锁定（`CGSSessionScreenIsLocked=true`），日志 `Screen locked at capture startup — deferring VisionManager until unlock`、`deferring monitor enumeration until unlock`；`frames` 表 25 条均为 fixture（时间范围 2026-11-20T18:26:31Z–19:56:31Z，最大值等于 fixture 写入时刻），**未写入真实新帧** → 真实采集记 blocked。
4. **时间线/搜索**：`GET /search?q=vector&limit=5` 返回 **5 条** fixture 命中；时间线通过真实侧栏导航打开 `/home?section=timeline`，导航期间断言无商业入口。macOS 原生时间线为独立 NSWindow，WebDriver 无法截图，锁屏下也不能 `screencapture` → 时间线可视截图 blocked。
5. **BYOK Provider + 本地 Chat**：`PiConversationHarness.configureAppPreset()` 写入本地 OpenAI-compatible preset（`127.0.0.1:61845/v1`，`uiLocale:"en"`）；`⌘N` 新建 chat、发送 `T063 local provider check`，`waitForRequestCount(1)` 通过，证明该 mock 收到 1 次请求；本测试未独立观测其他目的地，不能据此断言请求只发往所选 Provider；截图 `evidence/T063/t063-05-local-chat.png` 显示 “mock-ok” 回复。AI 设置页截图 `evidence/T063/t063-06-settings-ai.png` 显示该 provider 与默认 preset。
6. **无商业入口断言**：acquisition、权限页、Home、timeline、chat、AI 设置逐页对 body 文本检查 `sign in`/`log in`/`upgrade`/`credits`/`trial`/`invite`/`checkout`/`subscription`/`billing`/`manage plan`/`sync device`/`enterprise`，**0 命中**；截图 `evidence/T063/t063-04-recording-search.png`（Home + 本地历史入口）与其余 4 张一并作为视觉证据。

**方法与限制**：截图由 WebDriver 捕获 webview（iOS/WebKit 605.1.15，macOS），非系统级录屏；宿主机锁屏会冻结入场动画，截图前仅对已渲染节点的 `opacity/transform/visibility` 做呈现性强制，不改变功能状态或数据。测试使用 debug e2e 二进制与空临时数据目录模拟全新安装，不是打包 `.app` 安装器；Windows/Linux 首启未运行（not-run）。

## 24. Validation Plan 运行记录（T064）

**基线**：`d62db65ed`（T063 后）。以下命令在 worktree `/Users/pis/.../screenpipe-worktrees/local-product-cut` 执行；原生命令均先 `export PATH="$HOME/.rustup/toolchains/stable-aarch64-apple-darwin/bin:$PATH"`，经机器级原生构建队列运行。T064 期间发现并修复两项收尾问题（见 §24.1），之后重跑了受影响检查；各条注明是否为最终代码版本的结果。

| Validation Plan 行 | 实际命令 | 退出码 | 用例/过滤命中 | 结论 |
|---|---|---|---|---|
| FR-001/010/013 前端 | `cd apps/screenpipe-app-tauri && bun run test`；`bun run test:bun`（单独补跑）；`bun run typecheck` | `test` **1**；`test:bun` **0**；typecheck **0** | vitest **6125 passed / 1 failed / 1 skipped（562 文件，561 passed）**；`test` 因 `&&` 在 vitest 失败后未运行 bun 套件，单独执行 `test:bun` → **416 pass / 0 fail / 35 files** | **failed（1 例时区相关）**；typecheck passed；bun 套件单独 passed；手动冒烟由 T063 覆盖（§23，录制部分 blocked） |
| FR-002/007 原生 | `bun run test:tauri`（整包）；过滤 `analytics`/`diagnostic` 等见下 | 整包 **101**；过滤均 **0** | 整包 **1109 passed / 4 failed / 12 ignored**（lib 1125 项）；`analytics` 0/1125 filtered、`feedback` 7、`diagnostic` 37 | **failed（4 例，见 §24.2）**；无 Sentry/PostHog 发送器测试通过 |
| FR-003 引擎/配置 | `cargo test -p screenpipe-engine`；`cargo test -p screenpipe-config` | engine **101**；config **0** | engine lib **1690 passed / 10 ignored**，integration **4+4+2 passed / 1 failed**；config **50 passed** | **failed（1 例 ffmpeg 版本，见 §24.2）**；“无统计发送”相关测试通过 |
| FR-004 CLI wrapper | `bun test packages/cli/screenpipe/lib` | **0** | **3 pass / 0 fail** | passed |
| FR-005 SDK | `cd packages/sdk && bun run test && bun run test:rust`；`cargo check -p screenpipe-tauri`；`SCREENPIPE_RUN_NATIVE_EXAMPLE_BUILDS=1 node --test --test-name-pattern='Tauri native example' __test__/examples_e2e.test.mjs` | 全部 **0** | Node **55 pass / 0 fail / 29 skipped**；`test:rust` **0 tests**（根包 `--lib`，按计划由桥接检查补足）；`cargo check -p screenpipe-tauri` Finished；示例编译 **1 pass / 0 fail / 0 skipped** | passed（skip 不计通过；桥接与示例编译均有证据） |
| FR-006/015 MCP | `cd packages/screenpipe-mcp && bun run test && bun run typecheck` | **0** / **0** | **25 文件 / 155 tests passed**；typecheck passed | passed |
| FR-008 客服/反馈 | `bun run test:tauri remote_support_logs`；`feedback`；`diagnostic` | 均 **0** | **0 / 7 / 37 passed**；0 命中由整包 1125 项覆盖 | passed；远端上传链无测试与调用 |
| FR-009/011 acquisition | `bun run test:tauri acquisition_handoff`；`store`；`notifications` | 均 **0** | **0 / 106 / 106 passed**；0 命中由整包覆盖 | passed；旧快照/claim 不复活由 store 用例覆盖 |
| FR-012 产品门禁 | `bun run test:tauri recording`；`activity_history`；`storage_migration`；`search_only`；`first_run_summary` | 均 **0** | **70 / 31 / 9 / 8 / 5 passed** | passed |
| FR-014 企业托管 | `bun run test:tauri enterprise` | **0** | **0 passed / 1125 filtered** → 整包覆盖 | passed；无企业策略/心跳代码 |
| FR-015–017 同步 | `cargo test -p screenpipe-engine`；`-p screenpipe-core`；`-p screenpipe-connect`；`bun run test:tauri data_sync`；`sync` | engine 101；core/connect **0**；data_sync **0**；sync **0** | core **729 passed / 2 ignored** + 6 integration passed；connect **214 passed / 1 ignored**；data_sync **0** → 整包；sync **7 passed** | passed（engine 的 ffmpeg 失败同 FR-003）；路由/工具删除后无同步用例 |
| FR-018/019 旧数据/宽读 | T061 fixture 复用：`cargo run -p screenpipe-db --bin screenpipe-storage -- verify /tmp/sp007-t061/data/storage`；`bun run test:tauri store` | verify **0**；store **0** | verify `{"verified":true}`；store **106 passed / 1019 filtered** | passed；五路径与旧字段加载见 §15（T061），旧键无消费者 |
| FR-012/019/020 热路径 | `cargo test -p screenpipe-db write_queue`；T061 注入/重启证据复用 | **0** | write_queue **39 passed / 170 filtered** | passed；后台失败/积压/重启持久写入与资源测量见 §16（T061），未重复注入真实采集 |
| SC-001/FR-022 网络矩阵 | T062 受控端点/代理 sink/`lsof`；`sudo tcpdump` 不可用 | T062 记录 | 禁止面运行时 **0**；允许面分类；`tcpdump` **blocked** | passed（等价手段覆盖内）；载荷与短连接限制见 §17 |
| SC-006/SC-007 破坏面/依赖 | `bun run typecheck`；`cargo check -p screenpipe-engine --all-targets`；`cargo metadata --no-deps`；`cargo tree -p screenpipe-gateway --depth 1`；`cargo tree --workspace -i screenpipe-sync`；`bun run bindings:check` | typecheck **0**；check **0**；metadata **0**；tree **0**；bindings **0** | engine check Finished（19.21s，仅 `unused import: Args` 警告）；metadata OK；gateway 依赖 `screenpipe-sync`/`screenpipe-telemetry-wire`；sync 反向仅 gateway；bindings **1 passed / 0 failed** | passed；见 §24.1 两项修复 |
| FR-018/020 SC-005/006 结构审查 | T066 审查 + T069 复验 | 见 §18/§20 | 5 项范围内发现全部修复；范围外单列 | passed（审查记录保留） |

**§24.1 T064 发现并修复的收尾问题**：

1. **绑定过期（007 范围内）**：整包原生测试 `specta_bindings::tests::tauri_bindings_are_current` 失败，`lib/utils/tauri.ts` 与 Rust 生成的 `uiLocalizationEnabled` 文档注释不一致（T069 F4 改了 Rust 注释但未重新生成绑定）。执行 `bun run bindings:generate` → 仅 1 行注释差异；`bun run bindings:check` → **1 passed / 0 failed / exit 0**。随 T064 提交。
2. **未使用依赖（T060/T064 收尾）**：`apps/screenpipe-app-tauri/package.json` 仍声明 `tauri-plugin-sentry-api`，全仓产品源码 **0** 命中（`rg` 于 `src-tauri`、`lib`、`components`、`app`）。执行 `bun remove tauri-plugin-sentry-api` → package.json 删 1 行、bun.lock 删 5 行；移除后重跑前端 `bun run test` 与 `typecheck`、原生整包，结果见上表。

**§24.2 保留的 failed / blocked / not-run（未修复，均为 Master-2 既有或宿主环境）**：

- 前端 `components/workflows/workflow-run-progress.test.tsx`：期望 “Sep 16”，本机时区（UTC+8）渲染为 “Sep 17”；该文件相对 `Master-2` **无 diff**；记 **failed**。
- engine `crates/screenpipe-engine/tests/compaction_encoder_test.rs::extracts_fractional_compaction_frame_by_decoded_index`：Homebrew ffmpeg **9.0.1** 不再接受 `-vsync`（`Unrecognized option 'vsync'`）；文件相对 `Master-2` **无 diff**；记 **failed（环境）**。
- 原生 `health::tests::overlay_failure_details_are_brief_specific_and_privacy_safe`：`MANUAL_SCREEN_CAPTURE_RECOVERY_DETAIL` 长度 52 > 测试上限 49；常量与测试相对 `Master-2` 一致；复跑仍失败；记 **failed（既有）**。
- 原生 `skills::tests::validate_repo_rejects_junk`：`validate_repo("../etc")` 把 `..` 视为合法字符；验证函数相对 `Master-2` 未改；复跑仍失败；记 **failed（既有）**。
- 原生 `workflow_video::tests::workflow_video_renderer_success_failure_and_cancel`：调用 Homebrew ffmpeg 9 生成视频失败；复跑仍失败；记 **failed（环境）**。
- 原生 `updates::tests::await_safe_restart_returns_pending_on_timeout`：整包中偶发（全局 boot phase 测试顺序），单测复跑 **1 passed**；记 **flaky，整包未通过**；原始失败保留。
- 原生 `disk_usage::tests::concurrent_callers_share_a_single_walk`：首次整包失败（8 并发未收敛为 1 次遍历），单测复跑 **1 passed**，最终整包通过；记 **flaky**。
- `tcpdump` 需 root/`/dev/bpf*`：**blocked**，T062 已用代理 sink + `lsof` 等价覆盖并记录限制。
- Windows/Linux 平台验证、真实断网后联网、休眠恢复、原生时间线可视截图：**not-run/blocked**，见 §17、§21、§23。
- 真实屏幕采集在锁屏宿主上 **blocked**（§23）；T061 无法注入真实采集的项保持 blocked（§16）。
- 前端 `bun run test` 的 `&&` 链在 vitest 失败后不会运行 bun 子套件；已单独执行 `bun run test:bun`（**416 pass / 0 fail / 35 files**），不沿用“同一命令内通过”的旧说法。
- 旧 onboarding E2E `onboarding-first-run.spec.ts`（依赖已删除的 `screenpipe-e2e-seed-account-user` 监听）与 `onboarding-redirect.spec.ts`（local edition 先渲染 acquisition slide）仍是 stale test，**failed**；T063 的本地流程 spec 只覆盖已通过的门禁/BYOK 部分，不把旧 spec 的失败掩盖。
- T063 截图来自 T064 依赖删除/绑定注释更新前的 e2e 构建；运行时二进制未变，但证据版本与最终代码不同，重跑首启时需刷新。
- E2E 日志显示 Pi title sidecar 的 cwd 为真实 `~/.screenpipe/pi-title`；复核该目录无 2026-11-20 19:00 之后的新文件（仅既有 `.pi`，创建于 11-18）。这只说明指定目录未观察到新增文件，不排除既有文件被修改或写入其他路径，不能据此宣称测试完全隔离。

## 25. 一致性核对与证据索引（T065）

**代码版本**：实现与运行证据对应 `d95be6cfc`（T064 提交）。T065 只修改文档（本文件、`tasks.md`、`docs/telemetry-support-context.md`、`pr-body.md`），不改变产品代码，因此 §24 的命令结果仍是最终代码版本的结果。T065 收尾前 `git status` 的未提交内容仅上述文档；未提交代码 diff 为 **空**。

**规格 ↔ 计划 ↔ 任务 ↔ 实现**：

- `spec.md` 需求 **31 项**（FR-001–FR-023、SC-001–SC-008）全部出现在 `tasks.md` 需求矩阵，**31/31 mapped，0 missing**。
- 任务 **69 项**（T001–T069）全部有复选框与实施记录；**68 项已勾选，T063 因录制/可视证据 blocked 保持未勾选**；T065 本身完成后应为 68/69，而不是全勾选。
- `plan.md` Validation Plan 的 16 行全部执行或有明确 blocked/not-run 归属（§24）；0 命中过滤器已改跑整包（`bun run test:tauri` 1125 项 lib）；整包仍有 failed，不能据此写成对应场景通过。
- 001 回归已补跑 6 个现存文件（79 tests passed）；T009 所列 `ai-presets.test.tsx` 当前不存在，未以旧结果替代。旧 onboarding E2E（`onboarding-first-run`/`onboarding-redirect`）依赖已删除的账号 seed/监听或非本地版流程，属 stale test，未纳入本轮通过证据；T063 的本地流程 spec 另行覆盖已通过部分。
- 实现与规格的关键交叉点：本地版无登录/商业门禁（T063）、六类入口零禁止面发送（T062/T064）、旧数据五路径宽读（T061）、企业与同步面删除（§13/§14）、范围外网关保留（§20）。
- 未把「任务勾选」「文档一致」当作产品验收通过；§24.2 的 failed/blocked/not-run 保留原状。

**T066 发现与复验**：

| 项 | 结论 | 复验证据 |
|---|---|---|
| F1 Workflows 准入默认关闭 | 已修复（T069） | `cargo test -p screenpipe-core workflows::pipeline` **8 passed** |
| F3 secrets 完整性上报注释称 Sentry | 已修复（T069） | `cargo test -p screenpipe-secrets` **45 passed / 1 ignored** |
| F4 `uiLocalizationEnabled` 注释称 PostHog 决策 | 已修复（T069；绑定在 T064 重新生成） | `bun run bindings:check` **1 passed**；`test:tauri localization` **7 passed** |
| F5 窗口手势注释称 PostHog 决策 | 已修复（T069） | `test:tauri gesture` **1 passed** |
| F6 通知公告注释与 README 本地化段落 | 已修复（T069） | `test:tauri notifications` **106 passed** |
| O1–O5 范围外（team-memory crate、托管团队 UI、历史文档、gateway e2e、meeting piggyback） | 保留并单列，不阻塞收尾 | `evidence/T066-retirement-convergence-review.md` §4 |

**证据索引**（入口均在本目录）：

| 范围 | 位置 |
|---|---|
| 环境、基线与 001 在途快照 | `acceptance.md` §1（历史基线保留；最终版本见 §25 开头） |
| 前端 / 原生 / engine / CLI wrapper / SDK / MCP | §4、§5、§6、§7、§8、§9 |
| 客服反馈、acquisition、商业门禁 | §10、§11、§12 |
| 企业、同步 | §13、§14 |
| 旧数据与宽读、热路径与持久写入 | §15、§16 |
| 网络矩阵 | §17 |
| 兼容与依赖、001/006 协调、范围外残留、Blocked | §18、§19、§20、§21 |
| 收尾文档修订、首启、Validation Plan | §22、§23、§24 |
| 任务级清单 | `evidence/T002`–`T010`、`evidence/T066-retirement-convergence-review.md`、`evidence/T063/` |
| 需求→任务→证据矩阵 | `tasks.md` 文末矩阵（31/31） |

**已知限制与剩余缺口**（不随任务完成而关闭）：

- 真实屏幕/音频采集在锁屏宿主上无法验证；T061/T063 记 blocked。真实采集资源基线与删除前对照未取得。
- `tcpdump` 需 root，网络证据依赖代理 sink/`lsof` 等价手段，不证明载荷、可能漏掉短连接（§17）。
- 原生时间线为独立 NSWindow，权限页已授权时自动前进；两者可视截图 blocked（§23）。
- 前端 1 例时区失败、engine 1 例 ffmpeg 版本失败、原生 3 例既有断言失败与 2 例 flaky（§24.2）。
- Windows/Linux 原生与安装验证 not-run；发布物签名/公证/更新指针不在本轮范围。
- 范围外网关仍保留同步/遥测代码；**不宣称全仓已无相关代码**。

**文档与格式核对**：

- `bun scripts/check-doc-freshness.ts --check`：**exit 1**。`docs/telemetry-support-context.md` 本身 **ok**（`doc-covers`/`doc-verified: d95be6cfc`，0 commits drift）；仓库级失败仅来自两个既有未声明文档 `docs/STARRED_SESSIONS.md`、`docs/pii-release-gate.md`（相对 `Master-2` 未改，不属 007 范围）。这不算本文件通过整个仓库门禁。
- `git diff --check -- specs/007-telemetry-gates-retirement docs/telemetry-support-context.md` → exit 0。
- `pr-body.md` 已准备，仅本地文件；未推送、未创建 PR、未发布。

## 26. 合并后验收修复（T070 / T071）

**基线**：`a372d9e79674da78712b9a6127280017608b80ee`，WorkTree `fix/sdd007-acceptance-recovery`。T063 及 §24.2 的失败、阻塞与未运行项维持原判定；本节只证明 T070/T071 所列范围。

### T070：本地技能管理

`apps/screenpipe-app-tauri/src-tauri/src/skills.rs` 删除未使用的企业托管技能实现：托管包验证、同步、向多个 Agent 目录写入、基于旧组织标记阻止本地管理的代码。保留普通本地技能导入、列表、删除、保留内置技能名和路径安全校验。`apps/screenpipe-app-tauri/lib/utils/tauri.ts` 更新生成结果带来的旧注释变化；命令和绑定签名未变。新增 E2E 探针 `evidence/20261121-acceptance-recovery/skills-local-import.spec.ts`。

| 检查 | 命令与结果 | 结论 |
|---|---|---|
| 原生技能测试 | `cd apps/screenpipe-app-tauri && PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" bun run test:tauri skills`；退出码 0 | **16 passed / 0 failed** |
| 本地版 E2E 构建 | `cd apps/screenpipe-app-tauri && SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" bun run build:tauri:e2e`；退出码 0，经机器级原生构建队列 | passed；构建脚本刷新了 4 个受管 schema，之后已恢复 |
| WebView 技能探针 | 完整命令、临时数据目录、seed 与端口见 `evidence/20261121-acceptance-recovery/README.md` §T070；退出码 0 | **2 passing / 0 failing** |
| 前端类型与绑定一致性 | `cd apps/screenpipe-app-tauri && bun run typecheck`；以及加 Rust 1.94.0 工具链 PATH 后运行 `bun run bindings:check`；均退出码 0 | **通过**；绑定原生探针 **1 passed**。第一次未加 Rust PATH 的绑定检查因找不到 `cargo` 失败，补齐 PATH 后复跑通过 |

探针覆盖以下行为：带旧 `.screenpipe-managed.json` 的技能可导入、列出、删除；安装副本保留技能正文和标记；删除副本不删除或改写来源目录；`screenpipe-api` 内置名称仍被拒绝。两次早期探针运行因 WDIO 断言写法错误失败，修正后最终通过；失败属于探针实现，不用作产品失败或通过证据。完整原生测试的既有失败仍见 §24.2，定向测试没有覆盖它们。E2E 使用 `no-recording`，不构成 T063 录制或首启证据；它隔离了 Screenpipe 数据目录，但没有隔离 `HOME`，Pi title helper 仍可能访问真实 `~/.screenpipe/pi-title`，不得据此宣称所有写入均隔离。

### T071：SDK 锁文件

更新 `packages/sdk/Cargo.lock` 以匹配 SDK workspace 当前依赖。SDK Bun 锁定依赖安装成功（`cd packages/sdk && bun install --frozen-lockfile`，退出码 0）。修复后的 Cargo.lock SHA-256 为 `967d4b70f0d945f0d9f5f73d0d9d2e642312079f25d408cdbb331c2e94711e3f`；本机 N-API 构建后哈希不变。

| CI 范围 | 实际命令 | 结果 |
|---|---|---|
| Rust workspace lib（Rust/Cargo 1.94.0） | `cargo test --locked --workspace --lib --target aarch64-apple-darwin` | 退出码 0；recorder **38 passed**、Tauri bridge **11 passed**、SDK root **0 tests** |
| SQLite coordinator（Rust/Cargo 1.94.0） | `cargo test --locked -p screenpipe-recorder --test sqlite_coordinator --target aarch64-apple-darwin` | 退出码 0；**1 passed** |
| N-API 本机目标构建（stable Rust/Cargo 1.98.0） | `bun run build --target aarch64-apple-darwin --cargo-flags="--locked"` | 退出码 0；生成 arm64 macOS 原生模块；Cargo.lock 哈希未变 |

`rust-objcopy` 因本机缺少 `libLLVM.dylib` 发出无法剥离调试信息的非致命 warning，Cargo 最终成功。SDK 三个遥测退役相关 Node 测试文件 **9 passed**；`lifecycle.test.mjs` 单文件重跑 **7 passed**。补跑 `cd packages/sdk && bun run test` 后退出码 **1**：**84 项中 77 passed、2 failed、5 skipped**。失败是 `framesWritten()` 预期增加但实际 `0 -> 0`，以及 `mixed audioLevel+snapshot burst` 用时 **231,829 ms**，超过 10 秒门槛。隔离复跑混合压力用例时，CoreGraphics 截图回调 2 秒未返回，该用例被环境跳过（**1 skipped**）。SDK 源码没有本轮改动，但这些失败依赖本机屏幕采集；尚未在正常解锁、可采集条件下复验，所以保留 failed 结果，不归因为本轮回归，也不记作通过。原始输出在 `/tmp/sp007-acceptance-20261121/sdk-node-final.log` 与 `/tmp/sdd007-sdk-stress-rerun.log`；合入 `Master-2` 后需要在可采集的实机条件下复跑。此补充 Node 全量运行不是 T071 指定的 CI `--locked` 范围；上表所列锁定 Rust 测试及 N-API 构建仍通过。

### 当前状态与未覆盖项

- T070、T071 各自的实现与本节规定的定向复验完成，故任务计数更新为 **70/71**；T063 仍未勾选，整体验收仍未通过。
- T063 仍缺真实新帧、权限页可视证据和独立原生时间线可视证据；旧记录及锁屏宿主限制见 §23，不以本轮 `no-recording` 探针替代。
- T071 的 Windows 目标与发布矩阵未运行；Node 全量测试退出码为 1，其屏幕采集用例待在 `Master-2` 实机条件下复验。原有 failed/blocked/not-run 项继续保留。
- 本节完整基线、命令、种子、临时目录及范围说明见 `evidence/20261121-acceptance-recovery/README.md`。
