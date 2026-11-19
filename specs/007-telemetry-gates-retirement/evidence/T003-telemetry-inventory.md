# T003 — 遥测 T/D 组删除清单

**产出任务**: T003（[P]，只读；由调查 agent 提供正文，主会话落盘）
**基线**: `879f62cd8aed9d35f0884074103a5d231132a996`（worktree 干净）
**性质**: U0 只读清单，不构成任何验收结论
**状态**: **部分完成**。共享符号消费者与高信号关键词已逐条核实；`feedback`（139 文件 / 1197 行）与 `posthog|sentry`（1394 行）尚未逐行分类 → 见第 6 节 B15，本清单**未冻结**。

## 0. Flag 处置决定（用户 2026-11-19 确认）

| Flag | 门控文件 | 控制 | 决定 |
|---|---|---|---|
| `acp_agents` + `ACP_ADAPTER_FLAGS` | `lib/acp-rollout.ts` | ACP 可见性（唯一门控） | **本地化恒开**：删除 flag 读取，`useAcpRolloutEnabled()` 恒 true；每 agent flag 一并移除 |
| `workflows` | `lib/workflows/rollout.ts` | Workflows 入口 + engine 授权 | **本地化恒开**：删除 flag 读取与 `requireWorkflowsRollout` 远端判定；引擎侧授权本地恒开 |
| `experimental` | `lib/experimental-features.ts` | 命令面板/搜索页/设置实验区 | **随统计一起删除** |
| `card-ask-*` | `lib/hooks/use-card-ask.tsx`、`lib/card-ask/*` | 付费卡实验 | **全部删除** |
| `model_upsell` | `lib/hooks/use-model-upsell-gating.ts` | 模型升级推销 | **全部删除** |
| `cloud_agent_runner` | `lib/cloud-agent-rollout.ts` | 云 Agent 定时任务 | **全部删除** |
| `pipe_advisories` | `components/pipe-advisory-watcher.tsx` | Pipe 建议 watcher | **全部删除**（含 watcher 本体） |

依据：`posthog-js/react` 的 `useFeatureFlagEnabled` 在无 provider 时返回未初始化单例，恒为 `false`，不会报错 —— 保留入口会静默消失。用户已确认上表，满足 T011 出口门第①项。

## 1. 方法与命令

范围（9 路径）：`apps/screenpipe-app-tauri/{app,lib,components}`、`apps/screenpipe-app-tauri/src-tauri/src`、`crates/screenpipe-engine/src`、`crates/screenpipe-config/src`、`packages/{cli,sdk,screenpipe-mcp}`。

```bash
rg -i -c -e 'posthog|sentry|analytics|telemetry|qualified_value|remoteControlPolicy|log-requests|feedback|acquisition|referral|checkout|entitlement|credits' <9 路径>
rg -il -e '<同上>' <9 路径>
rg -n -S 'telemetry_disabled_by_env' apps/screenpipe-app-tauri/src-tauri/src crates/screenpipe-engine/src
rg -n -S 'TelemetryContext' --glob '!specs/**' .
rg -n -S 'analytics_enabled' --glob '!specs/**' .
rg -l -e 'from "posthog-js"|from "posthog-js/react"' apps/screenpipe-app-tauri/{app,lib,components} | grep -v -E '\.(test|spec)\.|__tests__'
rg -il -e 'useFeatureFlagEnabled|useActiveFeatureFlags|getFeatureFlag' apps/screenpipe-app-tauri/lib
rg -n -S 'capture_event_nonblocking|analytics::(init|is_enabled|get_distinct_id|capture_diagnostic|track_api_usage|check_macos_version)' crates/screenpipe-engine/src apps/screenpipe-app-tauri/src-tauri/src
```

**计数口径**：合并正则 **5,598 命中行 / 534 文件**；排除测试/JSON/MD 后 **4,164 行 / 349 文件**。逐关键词相加 5,777（同行重复）。这些是 grep 指标，不是删除单元数。

## 2. 按模块分组的命中数

| 模块 | 合并命中行 | 文件数 | 非测试文件数 | 主要关键词 |
|---|---|---|---|---|
| `app` | 270 | 16 | 11 | posthog 87、checkout 45、entitlement 36 |
| `lib` | 1,109 | 168 | 94 | entitlement 326、posthog 239、feedback 157 |
| `components` | 2,020 | 180 | 102 | posthog 552、feedback 474、checkout 282 |
| `src-tauri/src` | 1,022 | 61 | 60 | feedback 346、telemetry 217、analytics 179 |
| `screenpipe-engine/src` | 612 | 52 | 52 | telemetry 214、feedback 178 |
| `screenpipe-config/src` | 14 | 2 | 2 | analytics 11 |
| `packages/cli` | 95 | 7 | 5 | telemetry 66、posthog 24 |
| `packages/sdk` | 308 | 23 | 14 | telemetry 155、sentry 88 |
| `packages/screenpipe-mcp` | 148 | 25 | 9 | telemetry 93、sentry 43 |
| **合计** | **5,598** | **534** | **349** | — |

逐关键词：posthog 1101 / sentry 293 / analytics 757 / telemetry 908 / qualified_value 32 / remoteControlPolicy 32 / log-requests 26 / feedback 1197 / acquisition 131 / referral 83 / checkout 431 / entitlement 686 / credits 100。

`posthog-js` 真实 import 的非测试文件 **110 个**（app 7、components 77、lib 26）。lib 中 flag hook 消费者非测试文件 **7 个**：`lib/acp-rollout.ts`、`lib/cloud-agent-rollout.ts`、`lib/experimental-features.ts`、`lib/hooks/use-announcement.tsx`、`lib/hooks/use-card-ask.tsx`、`lib/hooks/use-model-upsell-gating.ts`、`lib/workflows/rollout.ts`。

## 3. 共享符号消费者

### 3.1 `telemetry_disabled_by_env()`

定义：`crates/screenpipe-engine/src/analytics.rs:168`。生产调用 **10 处 / 6 文件**：

- `analytics.rs:188`（init 门控）、`:23`（set_consent）、`:212`（set_enabled）、`:715`（start_analytics）
- `crates/screenpipe-engine/src/resource_monitor.rs:407`
- `crates/screenpipe-engine/src/bin/screenpipe-engine.rs:569`（CI 覆盖，同时 `:571`）
- `apps/screenpipe-app-tauri/src-tauri/src/main.rs:782`、`:791`
- `apps/screenpipe-app-tauri/src-tauri/src/commands.rs:457`（命令实现）
- `apps/screenpipe-app-tauri/src-tauri/src/acquisition_handoff.rs:470`

测试 5 处（`analytics.rs:554,560,566,572,581`）。前端经 Tauri 命令间接消费：`lib/telemetry-env.ts:50` → `app/providers.tsx:156`、`lib/hooks/use-settings.tsx:1892`。

删除归属：T016/T019/T020/T023/T024/T035 清调用；定义最终删除 **T042**。

### 3.2 `TelemetryContext`

定义：`crates/screenpipe-engine/src/telemetry_context.rs:56`，模块声明 `lib.rs:102`。生产方法调用 **8 处 / 5 文件**：

- `engine/src/analytics.rs:144,230`
- `engine/src/resource_monitor.rs:438,649`
- `engine/src/bin/screenpipe-engine.rs:716`（Sentry scope）、`:810`（**本地 panic 日志归因**）
- `src-tauri/src/analytics.rs:445`
- `src-tauri/src/main.rs:1642`（Sentry scope）

同名不同物（不在范围）：`packages/screenpipe-mcp/src/telemetry.ts:22`、`lib/chat/response-feedback.ts:38`。

删除归属：T016/T019/T020/T023 清调用；模块本体 **T048**。bin:810 的本地归因见 B12。

### 3.3 `analytics_enabled`

定义：`crates/screenpipe-config/src/recording.rs:891`（`#[serde(rename = "analyticsEnabled")]`），默认 `:1068`。真实字段消费者 **17 文件**：

- engine：`recording_config.rs:181,410`；`cli/mod.rs:1315,1648`（flag `:719-721`，sources `:966,1039,1098`）；`bin/screenpipe-engine.rs:569,571,582,605,1069,1076,1774,1972`
- 桌面：`server_core.rs:378,651`；`store.rs:2244`；`acquisition_handoff.rs:470,490`（JSON 键 `:431`，测试 `:973-978`）；`enterprise/managed_settings.rs:686`（测试）、`:262`（**生产，读 JSON 键，未在 T016/T023 点名** → B13）
- 前端：`lib/hooks/use-settings.tsx:781,1845,1894`；`lib/telemetry-env.ts:77,80`；`privacy-section.tsx:487,875,1769`；`recording-settings.tsx:2378,2601`；`account-section.tsx:527`；`business-upgrade-card.tsx:65,109`；`lib/utils/validation.ts:134`；`lib/utils/tauri.ts:4371`

**经核实不是消费者**（修正任务假设）：
- `engine/src/server.rs:627,629,647` 是局部变量（来自 `analytics::is_enabled()`），不读配置字段；
- `src-tauri/src/analytics.rs:190,198,705,712` 是参数/局部变量；
- `lib/analytics-id.ts:44-60` 操作独立 localStorage 键 `"screenpipe_analytics_enabled"`。

删除归属：CLI 参数与读取 T021；桌面读取 T016/T019/T035；默认值写点 `store.rs:2244` T042；字段定义最终删除 **T042**（T021 时桌面仍有消费者，不可删定义）。

## 4. 按删除单元分组的清单

### T012 CLI wrapper

| 路径 | 内容 | 消费者 |
|---|---|---|
| `packages/cli/screenpipe/lib/telemetry.js` | `POSTHOG_HOST:10`、`telemetryDisabled:114-115`、`posthogPayload:191`、`sendPostHogEvent:229`、导出 `:235-237` | `lib/cli.js:15-17,21,34,67` |
| `lib/cli.js` | 启动/完成统计 `:21,34-51,67-71`；`SCREENPIPE_DISTRIBUTION` 注入 `:75-81` | 命令转发保留 |
| `scripts/postinstall.js` | `DISABLE_ENV_VARS:14-19`、`telemetryDisabled:29`、`supportTelemetryContext:43`、host `:104` | 安装分支保留 |
| `scripts/postinstall.sh` | `telemetry_disabled:113`、`build_posthog_payload:124`、`curl .../capture/ :208` | **T012 未点名 → B1** |
| `lib/telemetry.test.js` | 改为断言不发送 | — |

### T013 SDK

`session/telemetry.js`（`createTelemetry`、env 解析 `:45`、`telemetry:false` `:117`）、`session/telemetry-core.js`（`POSTHOG_HOST:22`、`SENTRY_DSN:24`、`parseSentryDsn:50`、`posthog:118`、`sentryError:137`、导出 `:214`）、`session/index.js:12,153-162,197-200,514-516,636-638`、`session/index.d.ts:118-156`、`tauri/index.js:65-84`、`tauri/index.d.ts:92-105`、`tauri/rust/src/telemetry.rs`（`:32,34,92,104,135,189-215,276-383`）、`tauri/rust/src/lib.rs:48-49,148`、Swift `ScreenpipeClient.swift:15-61`、`NodeJSONLineTransport.swift:220-228`、`Resources/screenpipe-node-bridge.mjs:19-20`、`bridges/node-json-session.mjs:17-20`、README/docs、三个测试文件。

依赖：`packages/sdk/package.json` 无 `@sentry/*`/`posthog-js`（自写 HTTP），T013 无需删依赖。

### T014 MCP

`src/telemetry.ts` 全文（`@sentry/node:8`、DSN `:13`、`DISABLE_ENV_VARS:15-20`、`initMcpTelemetry:116`、`captureMcpException:154`、`flushMcpTelemetry:221`）；调用点 `src/cli.ts:29-31,36,52-53`、`src/http-server.ts:29-31,416,431-432`、`src/index.ts:24-27,50,2433,2443-2445`；依赖 `package.json:39`；测试 `telemetry.test.ts`、`stdio-startup.test.ts`、`pack-contents.test.ts`。

**未覆盖**：`src/qualified-value.ts`、`src/call-observation.ts` 向 `/internal/telemetry/mcp-value`（`http-server.ts:312-313`、`index.ts:1358-1359`）与 `/internal/telemetry/mcp-call`（`http-server.ts:322`、`index.ts:1416`）发送 → **B6**。

### T016 engine analytics

`crates/screenpipe-engine/src/analytics.rs`：`Analytics`/`AnalyticsManager`、PostHog client、`init:186`、`is_enabled:199`、`get_distinct_id:204`、`capture_event:209`、`capture_event_nonblocking:254`、`capture_diagnostic:265`、`check_macos_version:286/354`、`track_api_usage:360`、`SearchReportLimiter:35-125`、`should_capture_search:125`、`SEARCH_REPORT_INTERVAL:27`。

同变更清除的调用点：`connections_api.rs:2987,3023,3057`；`meeting_watcher/shared/telemetry.rs:77,107,157,229,238`；`piggyback_telemetry.rs:37`；`routes/activity_summary.rs:453`；`routes/search.rs:598,1695,1707`；`semantic_worker.rs:539,574`（`emit_sampled_*` `:102,115,361-511`）；`server.rs:627-658,691,775`；`sleep_monitor.rs:591,658`；`routes/request_origin.rs:134`（测试）；桌面 `server_core.rs:378,919`、`enterprise/managed_settings.rs:264-268`。

**必须保留**：`telemetry_disabled_by_env()`（至 T042）、`env_value_truthy`（`process_priority.rs:39` 生产消费者 → B2）。

### T017 telemetry_reporting / telemetry_tasks

`telemetry_reporting.rs`（`RESOURCE_DIAGNOSTIC_REPORT_INTERVAL:13`、`CLI_...:9`、`DESKTOP_...:8`、`DiagnosticShutdown:20`）、`telemetry_tasks.rs`；消费者 `server.rs:16-17,260,398,628,667,742`、`resource_monitor.rs:22,156,789`、`bin:1072`、`server_core.rs:654,672`；`analytics.rs:267`。模块与常量保留到 T019 同变更。

### T018 internal_telemetry 路由与 capture

`routes/internal_telemetry.rs:7-20`、`routes/mod.rs:22`、`server.rs:1215-1220`；`mcp_call.rs`（唯一消费者 `internal_telemetry.rs:16`，声明 `lib.rs:71`）**未点名 → B5**；`routes/request_origin.rs`（`ExplicitApiClient`，消费者 `search.rs:14,596-602,1082,1246,1695-1715,1785`、`activity_summary.rs:29,325,452-457`）**未点名 → B3**。

### T019 resource_monitor

`resource_monitor.rs:404-475`（`ResourceTelemetryReporter::new`、`posthog_client:423`、`distinct_id:438`）、`:499-520`（Sentry leak alert）、`:649-660`（PostHog 发送）、`shutdown_handle:789`；接线 `lib.rs:124`、`bin:1069-1073`、`server_core.rs:651-672,1148`。

保留：本地 snapshot、`SAVE_RESOURCE_USAGE`、`RestartSignal`、health、采样节奏。

### T020 engine bin

`bin/screenpipe-engine.rs`：`setup_logging` 的 `disable_telemetry` `:149-153,152`（调用 `:582`）、CI 覆盖 `:567-572`、Sentry `:604-760`（`:605,612-614,706-728,870-878`）、`TelemetryContext:716-723` 与 `:809-810`、`analytics::init:1076`、`check_macos_version:1080`、横幅 `:1774`、遥测警告 `:1972-1982`；依赖 `crates/screenpipe-engine/Cargo.toml:61 sentry`。

保留：`crash_log::rotate_panic_log`、panic→`last-panic.log`、`setup_logging` 本地轮转。

### T021 CLI/配置

`cli/mod.rs:719-721,966,1039,1098,1315,1648`；`recording_config.rs:181,410`；`crates/screenpipe-config/src/recording.rs:887-891,1068` 与测试 `:1517-1518,1543`。字段定义因桌面消费者保留，最终删除 T042。

### T023 桌面原生 analytics/Sentry

`src-tauri/src/analytics.rs` 全文（`set_consent:21`、`consent_enabled:28`、`SentryConsentTransport:35-52`、`sentry_transport:55`、`Attribution:95-110`、`AnalyticsManager:113-700`、`start_analytics:697-770`）。

`AnalyticsManager` 消费者：`activity_history.rs:232`、`commands.rs:14,467,2995,3969`、`commands/native_actions.rs:637`、`engine_events/permission.rs:23,83`、`enterprise/managed_settings.rs:265`、`first_run_summary.rs:12,66,82`、`health.rs:2189,2193`、`main.rs:19,2641,2682`、`notifications/workflow.rs:188`、`overlay_health.rs:575,579`、`shortcuts.rs:59-64`、`storage_migration.rs:564,592,1078,1085`、`tray.rs:2008-2012`。

Sentry：`main.rs:792-800`（init）、`:951-965`（panic capture_message）、`:1259-1260`（plugin）、`:1471`（tracing layer）、`:1634-1652`（configure_scope）；`Cargo.toml:126-127`；`package.json:115,167,224`（`@sentry/react`、`tauri-plugin-sentry-api`、`@sentry/cli`）。保留 `app_panic`/本地 crash log。

### T024 命令与绑定

`commands.rs:444-458`（`is_telemetry_disabled_by_env`）、`:460-470`（`get_onboarding_attribution`）、`:2845`（`telemetry_schema_version`）、`:2993-3001`、`:3968-3979`；`main.rs:784`；`lib/utils/tauri.ts:1087-1099`（生成绑定，**无其他调用者** → B14）、`:814-820`；前端调用 `lib/telemetry-env.ts:50`、`components/onboarding/acquisition-step.tsx:102`、`lib/telemetry-env.test.ts:36`。

### T026 providers / 前端统计入口

`app/providers.tsx:8-10,120-160`（posthog.init、opt-in/out、`resolveTelemetryDisabledByEnv`）、`components/feature-flag-account-sync.tsx:6,18`、`AppEntitlementGate`（`providers.tsx:191-202`）；`app/(main)/settings/page.tsx:5`；`app/onboarding/page.tsx:23,157-241,390,657-783`；`app/notification-panel/page.tsx:9`、`app/notification-inbox/page.tsx:2`、`app/shortcut-reminder/page.tsx:7`、`app/permission-recovery/page.tsx:3,224,236`。

### T027 前端遥测模块

删除面：`lib/analytics/**`（12 文件，含 6 测试）、`lib/analytics-id.ts`（+test）、`lib/telemetry-env.ts`（+test）、`lib/feature-flag-refresh.ts`（+test）；`components/**`、`app/**` 的 `posthog.*`/`useFeatureFlagEnabled`/`Sentry.init|close` 调用点（110 个非测试 importer）。

**范围外缺口（→ B8）**：lib 下 15 个 posthog/flag 模块未在 T027 命名——`acp-rollout.ts`、`cloud-agent-rollout.ts`、`experimental-features.ts`、`workflows/rollout.ts`、`workflows/usage.ts`、`workflows/notification.ts`、`workflows/guide-video*.ts`、`i18n/rollout-sync.tsx`、`hooks/{use-announcement,use-card-ask,use-model-upsell-gating,use-keyword-search-store,use-onboarding}.tsx`、`card-ask/{events,gating,wall-hit}.ts`、`announcements.ts`、`calendar-nudge.ts`、`auth-guard.tsx`、`external-deeplink.ts`、`onboarding-diagnostics.ts`、`utils/preset-appearance.ts`、`first-run/{telemetry,use-agent-handoff,use-learning-window,trial-activation}.ts`、`chat/connection-suggestions.ts`、`upsell-gating.ts`。T030 移除 `posthog-js` 后会编译失败。

### T028 设置页

`components/settings/privacy-section.tsx:66,75-77,486-502,874-875,919,1750,1767-1769`、`recording-settings.tsx:170,2378,2383-2393,2601`。

### T029 商业入口前端

`components/settings/{referral-card,business-upgrade-card,account-plan-options,team-section,usage-section}.tsx`、`components/chat/standalone/{upgrade-quota-banner,free-plan-wall}.tsx`、`components/usage/usage-popover.tsx`（`UsageLimitsPanel:14,136-149` 只删托管分支，保留 `ContextUsagePanel:135`）、`components/plan-expiration-notice.tsx`、`components/first-run/trial-activation-paywall.tsx`、`lib/{business-upgrade-offer,onboarding-checkout,onboarding-checkout-navigation,upgrade-flow,annual-plan-offer}.ts`、`lib/first-run/trial-activation.ts`、`lib/hooks/use-team.ts`、`lib/utils/purchase-deep-link.ts`、`app/(main)/settings/page.tsx:48,54,58,148,227,366`、`components/onboarding/plan-selection-step.tsx`、`components/deeplink-handler.tsx`。

### T030 依赖

`apps/screenpipe-app-tauri/package.json:115`（`@sentry/react`）、`:154`（`posthog-js`）、`:167`（`tauri-plugin-sentry-api`）、`:224`（`@sentry/cli`）；`packages/screenpipe-mcp/package.json:39`（`@sentry/node`，归 T014）。

### T032 客服日志

`src-tauri/src/remote_support_logs.rs`（`log-requests:166,688-774`；注意其 `set_consent:187,421,504` 是支持日志同意 API，不是 analytics consent）、`main.rs:131,2576`、`components/settings/remote-support-logs-card.tsx:72,98,154-155`、`privacy-section.tsx:66,1743`、`components/settings/__tests__/remote-support-logs-card.test.tsx`。

### T033 反馈上传

`src-tauri/src/feedback_upload.rs`（`COMPLETED_EVENT:27`、`start_feedback_upload:794`、签名 URL/上传 `:76-141`）、`components/share-logs-button.tsx:23,82,115,143-151,207-208,564-596,857`、`lib/utils/tauri.ts:2978-2980,3490`；`feedback_redact.rs:29-54,74-89`（Tinfoil/enclave）只删云分支，**保留** `redact_diagnostics_locally`（消费者 `diagnostic_logs.rs:211`、`localization.rs:292,313`、`enterprise/sync_diagnostics.rs:34`）。

### T035 acquisition

`src-tauri/src/acquisition_handoff.rs` 全文（`subject:39`、`wake:411`、`retire:413`、`spawn:437`、`run:451`、`send:518`、`:470,490`）；`main.rs:59,2386`；**未点名的真实引用（→ B7）**：`auth_token.rs:125,126,130,133`、`commands.rs:1197-1198`；前端 `components/onboarding/acquisition-step.tsx:9,94,102,108`、`app/onboarding/page.tsx`（acquisition 步骤）、`components/announcement-host.tsx:60-67`、`lib/hooks/use-settings.tsx:342`（`acquisitionSource`）。

engine/config 的 acquisition 命中（`recording.rs:9,496`、`recording_config.rs:176`、`power/*`、`ui_recorder.rs:436`）为**截图采集**语义，保留。

### T036/T037 远控策略

`store.rs:2186-2336`（写 `remoteControlPreferences`/`remoteControlPolicy` 到 `extra`）、`:2580`、测试 `:5990-6110`；`lib/desktop-remote-control.ts`（`:14,54,58-59,98-99,126,145,197-620`）、`lib/hooks/use-settings.tsx:65,347-352,833-836,1220-1242`、`lib/utils/validation.ts:75-126`（**未点名 → B10**）、`components/desktop-remote-control.tsx`（**未点名 → B9**）。

### T039–T045 门禁与商业状态

`startup_auth.rs`（`subscription_plan:87,95,326-328,378,391,419-464`）、`recording.rs:174,2286,2358`、`activity_history.rs:1791,1805-1815,2018-2027`、`store.rs:281-282,1313-1486,1900-1945`（`User` 的 `credits:1908`、`credits_balance:1916`、`app_entitled:1917`、`subscription_plan:1918`、`entitlement:1919`）、`config.rs`、`health.rs`、`tray.rs:54-159`、`updates.rs`、`window/*`、`shortcuts.rs`；`permissions.rs:413` 仅注释。

`first_run_summary.rs:12,66,82`（T043）；`local_edition.rs:8-13,23`（T044）；`lib/app-entitlement.ts`、`components/app-entitlement-gate.tsx`、`lib/hooks/use-usage-status.tsx`（消费者 `note-view.tsx:227,395`、`live-view-ai-composer.tsx:22,118`、`usage-popover.tsx:26,56`、`background-pipe-allowance-notifier.tsx:75`、`workflows/workflow-access.tsx:21`、`settings/ai-presets.tsx`）、`components/chat/standalone/composer-controls-row.tsx:23,210`（T045）。

**保留**：`components/usage/{context-usage-panel,usage-meter}.tsx`、`lib/chat/context-usage.ts`。

### T047/T048 企业面

`enterprise/**` 全部、`enterprise_sync.rs:2387-2420,4606,4615`、`main.rs:1630`（`configure_telemetry_context`）、`enterprise/sync.rs:2531-2600,3145-3454`（`/api/enterprise/log-requests`）、`enterprise/managed_settings.rs:262`；`engine/src/telemetry_context.rs` 与 bin 引用（T048）。详见 `T004-enterprise-inventory.md`。

### T052/T053/T056 同步

`data_sync.rs:173,185`（读 `user.subscription_plan`/`entitlement`）、`sync.rs:538-566`、`main.rs:2566-2600`；MCP `index.ts` 的 `synced-devices`/`search-synced-content`；engine 三文件。详见 `T005-sync-inventory.md`。

## 5. 明确「保留」的项及理由

| 项 | 证据 | 理由 |
|---|---|---|
| 本地 `/feedback` 存储链 | `lib/ai-feedback.ts:53,93-130`、`components/{notification-feedback,chat/standalone/chat-response-feedback}.tsx`、engine `routes/ai_feedback.rs`、`server.rs:1244-1250` | 本地 DB 反馈；只删其中 posthog 捕获（`chat-response-feedback.tsx:68,92`、`notification-feedback.tsx:48,56`） |
| 本地上下文用量 | `components/usage/context-usage-panel.tsx`、`usage-meter.tsx`、`lib/chat/context-usage.ts` | T029/T045 明确保留 |
| 本地 panic/crash 日志 | `engine/src/crash_log.rs:22-54`、`bin:786-800,860-880`、桌面 `app_panic`/`main.rs:940-950` | 保留本地记录；删 Sentry 副本 |
| 本地日志与诊断 | `diagnostic_logs.rs`、`log_files.rs`、`feedback_redact::redact_diagnostics_locally` | T033/T034 明确 |
| 本地资源采样 | `resource_monitor.rs` snapshot、`SAVE_RESOURCE_USAGE:409-431`、`RestartSignal`、health | T019 明确 |
| 搜索/活动摘要/会议/连接业务逻辑 | `routes/search.rs`（除 capture）、`activity_summary.rs`、`meeting_watcher/*`、`connections_api.rs` | 只删统计调用 |
| Sentry/PostHog **Connector**（第三方集成） | `connections_api.rs:316`（`mcp.sentry.dev`）、`lib/constants/connections.ts:127-129`、`lib/chat/connection-suggestions.ts:259`、`connections-section.tsx:708,3323` | 用户主动配置的 MCP 连接器，与遥测无关 |
| `analytics::env_value_truthy` | `process_priority.rs:35-39` | 非遥测生产消费者 → B2 |
| `qualified_value::AgentClient` | `cli/agent.rs:14,32,328,424,613,825` | agent setup 写 `X-Screenpipe-Agent` 头 → B4 |
| 误报 | `windows_process_diagnostics.rs`、`skills-registry.test.ts`（技能名 Sentry）、`url-detection-benchmark-data.json`、`layout.tsx:236`（注释）、`pi.rs`/`acquisition_handoff.rs:739`（git checkout 语义）、engine/config `acquisition`（截图采集） | 保留 |
| `feedback_redact` 本地确定性脱敏 | `feedback_redact.rs:179-201`；消费者 `diagnostic_logs.rs:211`、`localization.rs:292,313`、`enterprise/sync_diagnostics.rs:34` | T033 明确仅删云分支 |

## 6. 未确认 / blocked（16 项）

| # | 项 | 证据 | 影响 |
|---|---|---|---|
| B1 | `packages/cli/screenpipe/scripts/postinstall.sh` 安装期 PostHog 上报未在 T012 点名 | `:113-208` | T012 范围缺口 |
| B2 | T016 不能按名称删 `analytics::env_value_truthy` | `process_priority.rs:39` | 编译闭环 |
| B3 | `SearchReportLimiter`/`SEARCH_REPORT_INTERVAL`/`request_origin.rs` 删除顺序未定 | `search.rs:1695-1711`、`request_origin.rs:134` | T016/T018 顺序冲突 |
| B4 | `qualified_value.rs` 整模块删除范围未定 | `cli/agent.rs` | 会破坏 agent setup |
| B5 | `mcp_call.rs` 模块声明删除未点名 | `lib.rs:71` | T018 需补 |
| B6 | MCP `qualified-value.ts`/`call-observation.ts` 发送器归属未定 | `http-server.ts:312-322`、`index.ts:1358-1416` | 删路由后仍发送 |
| B7 | T035 未列 `acquisition_handoff` 其它引用 | `auth_token.rs:125-133`、`commands.rs:1197-1198` | 单文件删除无法编译 |
| B8 | T027 未覆盖 lib 下 15 个 posthog/flag 模块 | 见 T027 段 | T030 后编译失败 |
| B9 | `components/desktop-remote-control.tsx` 未在 T036/T037 命名 | 该文件 import `subscribeToFeatureFlagRefresh` | 编译/行为 |
| B10 | `lib/utils/validation.ts:75-126` 的远控 schema 未命名 | `:125-126` | 校验层残留 |
| B11 | engine `cli/diagnose.rs` 的 `/api/logs` 上传链未归属 | `:77,84-95` | 可能遗留官方日志外发 |
| B12 | `TelemetryContext` 在 `bin:809-810` 用于本地 panic 归因 | `:805-820` | T020/T048 会一并移除 |
| B13 | `enterprise/managed_settings.rs:262` 生产读取 JSON `analyticsEnabled` 未点名 | `:260-268` | T016/T023 范围 |
| B14 | `lib/utils/tauri.ts:1098` 绑定的 `isTelemetryDisabledByEnv` 无调用者 | 唯一消费是 `telemetry-env.ts:50` 裸 invoke | T024 范围 |
| B15 | `feedback`（139 文件/1197 行）与 `posthog|sentry`（1394 行）未逐行分类 | 大量注释/测试/误报 | **清单不能冻结** |
| B16 | `components/onboarding/acquisition-step.tsx` 归属未定 | `:9,94,102,108` | T035/T027 边界 |

已确认依赖（非 blocked）：`analytics_enabled` 在 T021 时仍被 `store.rs:2244`、`server_core.rs:378,651`、`acquisition_handoff.rs:470,490` 消费 → 最终删除并入 T042，与 tasks.md 预期一致。