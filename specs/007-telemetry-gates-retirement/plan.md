# Implementation Plan: 本地个人产品切割 — 统计/日志/门禁退役、企业托管与账号同步移除

**Branch**: `feature/local-product-cut`（规划曾在 `Master-2` 完成；当前在 `screenpipe-worktrees/local-product-cut` 实施）
**Date**: 2026-11-19 | **Spec**: [spec.md](spec.md)
**Input**: `specs/007-telemetry-gates-retirement/spec.md`
**代码基线**: 规划与源码核对基线为 `ae90fc63d19ea45a1c247cd04be1079a7f78d400`。主报告的源码事实固定于 `14ea890dc43d45e0c4fb915ac1de60944f239783`（报告第 7 行），与规划基线不同；审计行号只作线索。工作区 001 线程的在途改动仅用于只读交集识别，不属于本轮输入。实施开始时先按当时 `HEAD` 重新定位所有源码引用。

## Summary

本切片把仓库收敛为**只含本地个人产品**的形态，一次可评审的删除完成三件事：

1. **退役外发与门禁**（原批次①17 项）：桌面 WebView/原生统计与 Sentry、独立 engine/CLI 统计、npm wrapper/安装统计、SDK/MCP 遥测、客服日志轮询、手动反馈上传、acquisition handoff、远端 flag/公告、`remoteControlPolicy`，以及产品登录/订阅/credits/entitlement/trial/referral/checkout 对本地能力的限制。
2. **移除企业托管**（S07）：`enterprise.json`/license/ingest 托管解析、组织策略、心跳、上传、企业日志/截图、托管设置、设备配置、恢复命令与 `enterprise-support` 特性。
3. **移除账号同步**（S01–S08）：账号内容/凭据/记忆/Pipe 同步、云搜索/Cloud MCP、旧云归档、SSH/SFTP 远端同步，以及对应的 HTTP 路由、MCP 工具、前端入口。

实现方式是**直接删除**：删初始化、删调用、删后台任务、删状态机、删字段、删命令、删路由、删依赖；不保留 no-op 命令、`retired` 错误占位、deprecated 字段读写、tombstone 或专用迁移代码。旧 store/配置中的已删字段由解析器忽略（保持宽读），旧键可残留在 `extra` 或回写，但无功能消费者；不承诺保存后消失，也不写清理代码。保留 D06/§9 的本地底座：health、诊断日志、panic/资源记录（本地）、`/notify`、SQLite 单 writer、OS 权限、暂停/过滤、PII 释放、API/LAN 认证；保留 BYOK/Connector/Composio、本地 Chat/报告与本地 HTTP/CLI/MCP；保留 `~/.screenpipe` 与 `screenpi.pe` 标识。

## Technical Context

- **模块与路径**：
  - 桌面前端：`apps/screenpipe-app-tauri/app/`（`providers.tsx`、`overlay/page.tsx`）、`lib/analytics/`、`lib/analytics-id.ts`、`lib/telemetry-env.ts`、`lib/feature-flag-refresh.ts`、`lib/desktop-remote-control.ts`、`lib/app-entitlement.ts`、`lib/hooks/use-usage-status.tsx`、`lib/ai-tools-mcp.ts`、`components/app-entitlement-gate.tsx`、`components/cloud-ai-client-setup.tsx`、`components/settings/`、`components/onboarding/`、`components/first-run/`、`components/pipe-store.tsx`、`components/share-logs-button.tsx` 等。
  - 桌面原生：`src-tauri/src/{analytics.rs,main.rs,commands.rs,server_core.rs,acquisition_handoff.rs,remote_support_logs.rs,diagnostic_logs.rs,log_files.rs,feedback_upload.rs,feedback_redact.rs,store.rs,startup_auth.rs,local_edition.rs,app_mode.rs,data_sync.rs,sync.rs,remote_sync_commands.rs,recording.rs,config.rs,activity_history.rs,health.rs,updates.rs,tray.rs,shortcuts.rs,first_run_summary.rs,window/,headless.rs,skills.rs,disk_pressure_notifications.rs,storage_migration.rs,search_only.rs}`，`enterprise/` 全部模块，`enterprise_{autostart,config_file,host_identity,install_metadata,persistence,policy,recording_access,sync}.rs`、`windows_enterprise_takeover.rs`。
  - Engine/CLI：`crates/screenpipe-engine/src/{analytics.rs,telemetry_reporting.rs,telemetry_tasks.rs,telemetry_context.rs,resource_monitor.rs,sleep_monitor.rs,piggyback_telemetry.rs,server.rs,cli/mod.rs,bin/screenpipe-engine.rs,semantic_worker.rs,meeting_watcher/,connections_api.rs}`，`routes/{internal_telemetry.rs,data_sync_proxy.rs,search.rs,activity_summary.rs}` 及 `/sync/*`、`/archive/*`、`/data-sync/*` 路由与注册。
  - 共享 crate：`crates/screenpipe-config/src/recording.rs`（遥测/商业字段与特性）、`crates/screenpipe-core`（`enterprise-build` 特性、sync 相关模块）、`crates/screenpipe-connect/src/remote_sync.rs`。
  - JS 包：`packages/cli/screenpipe/{lib/telemetry.js,lib/cli.js,scripts/postinstall.js}`、`packages/sdk/{session/,tauri/,Sources/,__test__/}`、`packages/screenpipe-mcp/src/{telemetry.ts,index.ts,http-server.ts}`。
  - 构建：`apps/screenpipe-app-tauri/src-tauri/Cargo.toml` 的 `enterprise-support`/`enterprise-build` 特性与 `screenpipe-sync`/`screenpipe-telemetry-wire`；`crates/screenpipe-core/Cargo.toml`、`crates/screenpipe-config/Cargo.toml` 对应特性。
- **语言与依赖**：CLI 测试用 Bun test；SDK 的 `bun run test` 实际调用 Node `--test`，`test:rust` 用 Cargo；MCP 用 Vitest；原生/engine 用 Cargo workspace。仅删除调用点后不再使用的 `posthog-js`、`@sentry/react`、`@sentry/node`、`sentry`/`tauri-plugin-sentry`。**不改动** `screenpipe-sync`/`screenpipe-telemetry-wire` crate 本身：`crates/screenpipe-gateway` 仍依赖它们（网关属范围外）；`packages/ai-gateway` 同理不在本轮。
- **接口与调用方**：
  - Settings 字段：`analyticsEnabled`、`analyticsId`、`remoteControlPolicy`、`remoteControlPreferences`、`activitiesQuotaPause`、entitlement/credits/trial/paywall 标记、客服请求/反馈任务状态、同步 token/设备/队列、企业配置状态——**逐字段从类型中删除**；`user` 容器不整体删除（`token`/`id` 等仍被 `auth_token.rs`、更新通道、Workflow 读取），`data_sync.rs`/`sync.rs` 使用的字段在 U9 按消费者复核后再删；解析保持宽读（不得使用 `deny_unknown_fields`），旧键可残留但无消费者。
  - Tauri 命令/绑定：telemetry/consent/attribution/support/feedback/同步/企业相关命令与事件**整体删除**；`lib/utils/tauri.ts` 生成绑定与前端调用同步移除；不保留 no-op 或固定错误占位。
  - CLI/配置：`--disable-telemetry`、`analytics_enabled`、启动横幅遥测状态——删除；帮助文本同步。
  - SDK：`telemetry` 选项与 `SCREENPIPE_SDK_TELEMETRY`/`DO_NOT_TRACK` 等——实现删除；JS 多余选项运行时忽略，Rust 桥接签名变更记录在案。
  - MCP：`SCREENPIPE_DISABLE_TELEMETRY`/`SCREENPIPE_TELEMETRY_DISABLED`/`SCREENPIPE_MCP_SENTRY_DISABLED`/`SENTRY_DISABLED` 旧变量无副作用；同步/设备类工具删除。
  - 本地 HTTP/事件：`/health`、`/notify`、`store://change`、`agent_event` 保留；`/internal/telemetry`、`/sync/*`、`/archive/*`、`/data-sync/*`、`remote-support-log-status`、`feedback-upload-completed` 删除。
- **数据与部署**：本地 store（含 `.last-good`、`.last-good.prev`）按既有机制恢复；不实现迁移。SQLite 单 writer、媒体目录、SecretStore 不动。无服务端改动；旧云端副本责任不在本机。
- **验证工具**：`bun run test`（桌面前端）、`bun run test:tauri <filter>`（原生官方队列）、`cargo test -p <crate>`、`bun test`（npm CLI）、`bun run test`（SDK/MCP）。网络验收用受控端点/包捕获与代码级 sender 断言组合；平台/工具不可用时记 blocked。
- **性能与资源约束**：删除周期上报与同步任务应减少网络、序列化与后台唤醒；不得改变录制准入与热路径分配；不得新增第二个 DB writer、逐帧分配或阻塞音频/采集回调；资源采样保留为本地文件/health。

## Constitution Check

规划前和设计完成后都按 `.specify/memory/constitution.md` 与 `AGENTS.md` 核对。

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线与阶段明确；后续建议未被当作授权 | 本轮只规划，不改代码、不提交、不发布；范围=原批次① + S07 + S01–S08；`ae90fc63d` 为基线；001/006 只读 |
| AGENTS.md "保留内置 Chat、摘要、建议、Pi/ACP/Pipe 与 Workflow，不得以 Infra 为由整体删除" | 本规格不删内置 AI；只删企业托管、账号同步、统计/日志与产品门禁。用户已明确决定删除这两个旧商业产品面 |
| 复用现有模块；兼容、迁移和恢复路径明确 | 复用现有 store/health/诊断/通知；**不新建**兼容或迁移层；旧字段宽读、不迁移；保留用户的本地数据与仍有消费者的模块 |
| 适用的录制持久化、单 writer、隐私与资源约束已覆盖 | FR-019/FR-020 保留 D06/§9 底座；删除的周期上报/同步任务不进录制准入；删除后仍用既有 writer；PII/低盘/OS 权限/暂停/过滤不变。Validation Plan 新增"热路径与持久写入"行：后台失败、积压与重启下持续写入，并记录受影响路径的资源测量；无法注入记 blocked |
| 本地 eval 和目标平台验证进入任务，原生检查使用官方队列 | Validation Plan 列出 Bun/Cargo/`test:tauri`/Node test；原生检查只用 `apps/screenpipe-app-tauri` 官方入口；Windows/Linux 无队列时记 blocked |
| 需求、任务与验收对应；未执行和阻塞不会算通过 | 每个 FR 映射 SC 与验收场景；`acceptance.md` 保留 failed/blocked/not-run；规划完成不写成产品验收 |

## Project Structure

### Documentation (this feature)

```text
specs/007-telemetry-gates-retirement/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/
│   ├── settings-and-state-retirement.md
│   ├── local-diagnostics.md
│   ├── surface-changes.md
│   └── network-acceptance-matrix.md
├── quickstart.md
├── checklists/requirements.md
├── fixtures/            # 仅放必要的合成 store/数据目录快照；优先用测试代码构造
├── tasks.md             # /speckit-tasks 生成
└── acceptance.md        # 实施阶段创建并记录实际证据
```

### Source Code (repository root)

| 路径 | 创建/修改/删除 | 责任与影响 |
|---|---|---|
| `apps/screenpipe-app-tauri/package.json`、`bun.lock` | 修改 | 调用点清除后移除 `posthog-js`、`@sentry/react`；确认没有其他消费者 |
| `apps/screenpipe-app-tauri/app/providers.tsx` | 修改 | 移除 PostHog init/provider、缓存 opt-in/out、flag 初始化；保留应用 Provider 树 |
| `apps/screenpipe-app-tauri/app/overlay/page.tsx` | 修改 | 移除从 stored token/localStorage 自动初始化同步；保留 overlay 本地功能 |
| `apps/screenpipe-app-tauri/lib/analytics/**`、`lib/analytics-id.ts`、`lib/telemetry-env.ts`、`lib/feature-flag-refresh.ts` | 删除 | 纯统计/flag 模块整体删除 |
| `apps/screenpipe-app-tauri/lib/desktop-remote-control.ts` | 删除 | 远控策略消费删除；本地设置保存与 `store://change` 保留 |
| `apps/screenpipe-app-tauri/lib/app-entitlement.ts`、`lib/hooks/use-usage-status.tsx`、`components/app-entitlement-gate.tsx`、referral/business-upgrade/trial-paywall 组件 | 删除 | 产品资格/usage/营销入口整体删除；保留离线说明、权限引导、本地帮助 |
| `apps/screenpipe-app-tauri/lib/ai-tools-mcp.ts`、`components/cloud-ai-client-setup.tsx`、账号/同步/企业设置组件 | 删除/修改 | 云 MCP 与同步配置入口删除；保留本地 MCP 配置（若有）与本地设置 |
| `apps/screenpipe-app-tauri/components/**`、`app/**` 中 `posthog.*`/Sentry/同步/企业调用点 | 修改 | 删除 capture/identify/alias、Sentry.init/close、同步自动启动、企业状态；保留 UI 行为、错误呈现与本地日志 |
| `apps/screenpipe-app-tauri/src-tauri/src/analytics.rs` | 删除 | AnalyticsManager、attribution、alias、周期/health 上报、Sentry transport 全部删除；不保留 env helper |
| `apps/screenpipe-app-tauri/src-tauri/src/main.rs` | 修改 | 移除 Sentry guard/plugin/scope、analytics start、analyticsId 注入、`enterprise_sync::spawn/configure_telemetry_context`、`data_sync::spawn`、`sync::auto_start_sync`、`remote_support_logs::spawn`；保留应用初始化、health、本地日志 |
| `apps/screenpipe-app-tauri/src-tauri/src/commands.rs`、`server_core.rs`、`lib/utils/tauri.ts` | 修改 | 删除 telemetry/consent/support/feedback/同步/企业命令与事件，生成绑定同步 |
| `apps/screenpipe-app-tauri/src-tauri/src/acquisition_handoff.rs` | 删除 | 模块与启动注册整体删除；无 tombstone、无 cancel |
| `apps/screenpipe-app-tauri/src-tauri/src/remote_support_logs.rs` | 删除 | 轮询/consent/上传/状态广播整体删除 |
| `apps/screenpipe-app-tauri/src-tauri/src/feedback_upload.rs` | 删除 | 签名 URL→PUT→confirm→任务状态整链删除 |
| `apps/screenpipe-app-tauri/src-tauri/src/feedback_redact.rs` | 修改 | 删除 Tinfoil/云脱敏与 enclave 分支；保留本地文本脱敏（若仅为上传链服务则一并删除） |
| `apps/screenpipe-app-tauri/src-tauri/src/diagnostic_logs.rs` | 保留 | 本地收集/轮转/大小约束不变；不新增上传 |
| `apps/screenpipe-app-tauri/src-tauri/src/store.rs` | 修改 | 删除已无消费者的遥测/远控/商业字段与相关 last-good/prev 处理；`user`/`device_id` 等仍被同步模块读取的字段保留到 U9 与模块删除同变更；保持宽读与损坏恢复 |
| `apps/screenpipe-app-tauri/src-tauri/src/startup_auth.rs` | 删除 | 产品启动认证整体删除；启动不再依赖任何产品状态 |
| `apps/screenpipe-app-tauri/src-tauri/src/local_edition.rs` | 删除/压缩 | `personal_access`、`SCREENPIPE_DISABLE_TELEMETRY` 注入随门禁/遥测删除；若默认语言等本地行为依赖此处，压缩为最小初始化 |
| `apps/screenpipe-app-tauri/src-tauri/src/app_mode.rs` | 删除 | 托管部署解析（`enterprise.json`、license/ingest env、账号标志）整体删除；应用只以个人模式运行 |
| `apps/screenpipe-app-tauri/src-tauri/src/recording.rs`、`activity_history.rs`、`tray.rs`、`shortcuts.rs`、`first_run_summary.rs`、`window/show.rs`、`storage_migration.rs`、`search_only.rs`、`health.rs`、`updates.rs` | 修改 | 删除产品资格/pause/首启账号/企业分支；`recording_access_policy`/`server_access_policy` 精简为本地判断；保留本地保护与更新下载面 |
| `apps/screenpipe-app-tauri/src-tauri/src/enterprise/`（全部文件） | 删除 | 策略、心跳、上传、host identity、install metadata、managed settings、runtime policy、device config、recording events/coverage、backfill、frame context、export filter、screenshot delivery、sync diagnostics、recovery 与测试全部删除；引用先由 T047 清扫 |
| `apps/screenpipe-app-tauri/src-tauri/src/enterprise_{autostart,config_file,host_identity,install_metadata,persistence,policy,recording_access,sync}.rs`、`windows_enterprise_takeover.rs` | 删除 | 企业胶水、autostart、配置文件/持久化、策略刷新、录制授权、Windows takeover 整体删除；消费者（`main.rs`、`commands.rs`、`health.rs`、`updates.rs`、`tray.rs`、`shortcuts.rs`、`window/*`、`headless.rs`、`skills.rs`、`storage_migration.rs`、`disk_pressure_notifications.rs`、`recording.rs`、`activity_history.rs`、`store.rs`、`local_edition.rs`、`log_files.rs`、`diagnostic_logs.rs`）在 T047 同一轮清扫 |
| `apps/screenpipe-app-tauri/src-tauri/src/data_sync.rs`、`sync.rs`、`remote_sync_commands.rs` | 删除 | 账号同步与 SSH 同步入口整体删除 |
| `apps/screenpipe-app-tauri/src-tauri/Cargo.toml` | 修改 | 移除 `enterprise-support`/`enterprise-build` 特性、`screenpipe-sync` 依赖与 `sentry`/`tauri-plugin-sentry`；`screenpipe-telemetry-wire` 仍被 `data_sync.rs` 使用，其依赖并入 U9；无消费者后移除 `dep:thiserror` 等特性依赖 |
| `crates/screenpipe-engine/src/analytics.rs`、`telemetry_reporting.rs`、`telemetry_tasks.rs` | 删除 | 统计/健康周期上报/Sentry helper 删除；`telemetry_context.rs` 的最后消费者在桌面 `main.rs`，随 U8 企业面同变更删除 |
| `crates/screenpipe-engine/src/{resource_monitor.rs,sleep_monitor.rs,piggyback_telemetry.rs,server.rs,semantic_worker.rs,meeting_watcher/,connections_api.rs,routes/search.rs,routes/activity_summary.rs}` | 修改 | 删除 capture/qualified-value/内部 telemetry 调用；保留本地采样、业务逻辑与结构化错误 |
| `crates/screenpipe-engine/src/{routes/internal_telemetry.rs,routes/data_sync_proxy.rs}`、`/sync/*`、`/archive/*`、`/data-sync/*` 路由与注册 | 删除 | 内部遥测、代理与同步/归档路由整体删除；`/health`、搜索、时间线不受影响 |
| `crates/screenpipe-engine/src/{bin/screenpipe-engine.rs,cli/mod.rs}`、`crates/screenpipe-config/src/recording.rs` | 修改 | 移除 Sentry init/layer、resource/health analytics、macOS 版本统计、遥测横幅与 `--disable-telemetry`/`analytics_enabled` 字段 |
| `crates/screenpipe-core/src/sync`、`connections/sync.rs`、`memories/sync.rs`、`pipes/sync.rs`、`enterprise-build` 特性 | 删除/修改 | 先核对 `screenpipe-gateway` 等范围外消费者；仅删无消费者的同步模块与特性，保留本地 memories/pipes/connections 存储 |
| `crates/screenpipe-connect/src/remote_sync.rs` | 删除 | SSH/SFTP 远端同步删除；Connector 授权与数据源保留 |
| `packages/cli/screenpipe/lib/telemetry.js`、`lib/cli.js`、`scripts/postinstall.js` | 删除/修改 | 删除 wrapper 开始/完成统计与安装统计；保留命令转发、退出码、信号与安装流程 |
| `packages/sdk/session/telemetry*.js`、`tauri/index.js`、`tauri/rust/src/telemetry.rs`、桥接/Swift | 删除/修改 | 移除默认统计/Sentry 与 transport；保留录制、权限、错误与类型 |
| `packages/screenpipe-mcp/src/{telemetry.ts,index.ts,http-server.ts}` | 删除/修改 | 移除 Sentry init/capture/process handlers 与同步/设备工具；保留工具错误、日志、认证与查询范围 |
| `docs/fork-audit/README.md`、相关 docs（可选） | 修改 | 仅在收尾需要更新导航/构建说明时改最小内容；不得重写审计事实或把规划写成已实施 |

## Implementation & Dependencies

按可独立验证的交付单元推进。每个单元完成后先过窄测试，再做下一单元；同一文件或共享状态的变更不标成可并行。

**编译闭环规则**：每个单元结束时全仓处于可编译、可测试状态。共享符号（如 engine 的 env helper、`analytics_enabled`、桌面命令、store 字段、企业/同步共享模块）的删除与它们的**最后一个调用点**属于同一个变更单元——调用点跨单元时，把这些调用点并入该单元或调整单元顺序；不得为通过编译保留发送型 shim，也不得让中间态引用已删除的符号。

### U0 — 基线与调用面清单（只读）

- 按实施时的 `HEAD` 重新定位本计划引用的所有路径/行号；记录与 `ae90fc63d` 的差异。
- 生成三张删除清单并逐项确认消费者：①遥测 T/D 组；②企业 S07（含 `app_mode`、`enterprise/*`、`enterprise_*.rs`、`main.rs` 注册、`health`/`updates` 分支、Cargo 特性）；③同步 S01–S08（桌面、engine 路由、core 模块、connect、前端、MCP）。
- 核对范围外消费者：`screenpipe-gateway` 对 `screenpipe-sync`/`screenpipe-telemetry-wire`/`screenpipe-core` sync 模块的依赖；`packages/ai-gateway` 的遥测。被范围外消费者使用的模块**保留**并记录原因，只删除本地产品内的接入。
- 确认 store 解析宽读（无 `deny_unknown_fields`）；若现状会拒绝未知字段，记录为先恢复宽读。同时确认 `SettingsStore.extra` 的 `#[serde(flatten)]` 行为与 `remoteControlPolicy` 这类非类型字段的实际存储位置——已删键是否消失**不是**验收项。
- 确认 `SCREENPIPE_LOCAL_EDITION`/`SCREENPIPE_I18N_MODE` 与本地版默认语言的提供位置，保证删除 `local_edition.rs`/`app_mode.rs` 不改变安装流程与默认语言。
- 记录 SDK/CLI telemetry 持久化事实（当前 `posthog-js@1.359.1`、`@sentry/react@8.55.0` 的键与重放路径）；无法确认的版本/键标 blocked。既然本轮删除初始化与依赖，残留键最多只是无用数据，不构成发送；验收仍要求"无请求尝试"。
- 核对 001/006 当前代码是否触及 `startup_auth.rs`、`activity_history.rs`、`server_core.rs`、`providers.tsx`、`use-settings.tsx`、`first_run_summary.rs`；有交集时记录协调阻塞。

**退出条件**：三张清单、范围外消费者结论、宽读确认与本地版行为确认完成；没有清单不得开始删代码。

### U1 — JS 独立入口：wrapper、安装、SDK、MCP（T05、T06、T07、D03）

- 删除 `packages/cli/screenpipe/lib/telemetry.js` 及 `cli.js` 中的开始/完成调用；`postinstall.js` 移除统计函数与调用（保留 Windows/Unix 安装分支）。
- SDK：删除 Node/Tauri telemetry 模块与 transport、DSN 解析、默认 opt-in；文档/类型删除 `telemetry` 选项；同步 Rust/Swift 桥接与测试。
- MCP：删除 `telemetry.ts`、两种 transport 的 init/capture、process handlers；保留结构化错误。同步/设备类工具在 U9 删除，本单元不动其逻辑。
- 更新/替换相应测试，断言"无发送"而不是 opt-out 行为；CLI 测试用 Bun test API，运行 `bun test packages/cli/screenpipe/lib`，检查测试数量 > 0。
- 依赖清理：`packages/screenpipe-mcp` 的 `@sentry/node` 在调用点清除后移除；SDK 的 Rust telemetry 依赖同步核对。

**可并行性**：与 U2 无共享文件，可并行；与 U9 共享 `packages/screenpipe-mcp/src/index.ts`，需串行或同一变更内完成。

**退出条件**：三个包各自测试/类型检查通过；旧选项/环境变量不产生请求；录制/工具错误合同不变。

### U2 — Engine/CLI 发送器（T03、T04、D02）

- 删除 `crates/screenpipe-engine/src/analytics.rs`；同一变更单元内清除桌面侧引用：`server_core.rs` 的 `analytics::init(config.analytics_enabled)`（约 :378）与 `analytics::capture_event_nonblocking("pipe_scheduled_run", …)`（约 :919，只删统计调用、保留 Pipe 产物注册），以及 `enterprise/managed_settings.rs` 的 `engine::analytics::init`（该模块 U8 整体删除）。删除 `telemetry_tasks.rs`、`telemetry_reporting.rs` 的网络上报与调度部分（若仍有**纯本地**消费者，按消费者保留并记录；纯上报属性不得以"被引用"为由保留）。桌面侧对 env helper/`analytics_enabled` 的最后一个调用点（U5/U6/U7 范围）与该符号删除并入同一变更单元；`telemetry_context.rs` 的最后消费者在桌面 `main.rs`（U8），其删除随 U8 企业面同变更。
- 删除 `routes/internal_telemetry.rs` 与 server 注册；删除 `server.rs` 的 API 使用计数/诊断 capture、`sleep_monitor`/`piggyback_telemetry`/`semantic_worker`/`meeting_watcher`/`connections_api`/`search`/`activity_summary` 的 capture 调用；保留各自业务逻辑。`lib.rs` 的 `telemetry_reporting`/`telemetry_tasks` 声明随最后一个消费者删除，`telemetry_context` 保留到 U8。
- `resource_monitor.rs` 删除 `posthog_client`/`send_to_posthog`/Sentry capture 与纯上报属性；保留 `ResourceMonitor` 本地测量结构、snapshot、`SAVE_RESOURCE_USAGE`、restart signal、health 与采样节奏，并清理 `lib.rs` re-export、`bin/screenpipe-engine.rs` 的 reporter 构造/上报间隔，以及桌面 `server_core.rs:651-672`（reporter 构造、`start_monitoring`、`diagnostic_shutdown`/`diagnostic_report_interval`）与 `:1148` 的 `flush()` 接线——本地测量与 `SCServer` 仍需的 shutdown/health 保留，只去掉依赖已删符号与远程上报间隔的部分；同单元内不能编译通过时记 blocked 并记录缺口，不得留 shim。
- `bin/screenpipe-engine.rs` 删除 Sentry init/tracing layer/scope、analytics init、macOS 版本统计、resource report interval、遥测启动横幅；保留 panic→last-panic.log 与本地日志。
- `cli/mod.rs`/`recording.rs`：删除 `--disable-telemetry` 与 `analytics_enabled`；更新帮助文本，不再出现遥测开关。
- 依赖：engine `Cargo.toml` 的 `sentry` 在调用点清除后移除；`reqwest` 等仍被其他功能使用的不做无关清理。

**退出条件**：`cargo test -p screenpipe-engine`、`cargo test -p screenpipe-config` 通过；因本单元修改 `src-tauri/src/server_core.rs`，另走官方入口 `bun run test:tauri analytics`（或相邻过滤、记录命中数）验证桌面侧编译与测试，队列不可用记 blocked 并停止；引擎启动/录制/health/panic 本地证据通过；无待上报任务；旧配置含 `analytics_enabled` 仍能启动（宽读）。

### U3 — 桌面原生统计与崩溃（T01/T02、D01）

- 删除 `src-tauri/src/analytics.rs`，并**同一变更**清除全仓 `AnalyticsManager`/`Attribution`/`set_consent` 调用点：`main.rs`、`commands.rs`、`commands/native_actions.rs`、`server_core.rs`、`health.rs`、`tray.rs`、`shortcuts.rs`、`storage_migration.rs`、`engine_events/permission.rs`、`overlay_health.rs`、`notifications/workflow.rs`、`activity_history.rs`、`first_run_summary.rs`、`enterprise/managed_settings.rs`（这些文件的其他删除分别归 U5/U7/U8，本单元只去遥测调用）；`main.rs` 另移除 Sentry guard/plugin/scope、`start_analytics`、`analyticsId` 注入与 `configure_telemetry_context` 的 Sentry 用途。
- `commands.rs`/`server_core.rs`：删除 `is_telemetry_disabled_by_env` 及 analytics/consent 相关命令与 pipe event；**不保留 no-op**。同一变更内处理 `enterprise/managed_settings.rs` 的 `set_consent`/`AnalyticsManager`/`engine::analytics::init` 调用（该模块在 U8 整体删除，这里只去掉已删符号的引用）。前端调用点与生成绑定必须在本单元同一变更内删除，不得留到 U4；否则 U3 结束时不满足"全仓可编译"。
- `Cargo.toml` 移除 `sentry`、`tauri-plugin-sentry`；其余原生模块的 `AnalyticsManager` 引用已在同一变更内清除，构建通过即为该面的证据。
- 保留本地 crash log、last-panic.log、health、资源采样与错误呈现；不改变 WebView 初始化顺序。

**依赖**：与 U4 共享前端/绑定调用点；命令、绑定与前端调用在 U3 同一变更内闭合，U4 只清理剩余统计模块。

**退出条件**：原生测试（`bun run test:tauri analytics`；若过滤器命中 0 项，改跑相邻模块过滤或整包原生测试并记录）通过；启动、panic、health 本地记录可用；无 Sentry 初始化。

### U4 — WebView 统计、flag 与商业入口（T01、U01、U05 前端）

- `app/providers.tsx` 移除 PostHog init/provider、缓存 opt-in/out、`resolveTelemetryDisabledByEnv`、flag 初始化；保留应用 Provider 树与本地状态。
- 删除 `lib/analytics/**`、`lib/analytics-id.ts`、`lib/telemetry-env.ts`、`lib/feature-flag-refresh.ts`；清除 `components/**`/`app/**` 中 `posthog.*`、`useFeatureFlagEnabled`、Sentry.init/close 与商业事件属性。用 `rg` 建立删除清单并逐项确认 UI 行为不变。
- `privacy-section.tsx`/`recording-settings.tsx` 移除遥测开关与统计/重启分支；保留 PII、API key、权限、录制设置。
- 删除 referral/upgrade/trial/paywall 入口与商业查询调用；`lib/hooks/use-usage-status.tsx` 及其调用面归 U7（T045），本单元只删除已由 U7 之外的前端营销组件并去除其引用。
- `package.json`/lock 移除 `posthog-js`、`@sentry/react`；更新相关测试与 mock。

**依赖**：与 U3 共享命令绑定；与 U7 共享 settings/首启组件，按 U4 → U7 顺序。

**退出条件**：`cd apps/screenpipe-app-tauri && bun run test`、`bun run typecheck` 通过；冷启动/设置/引导/时间线/Chat 无统计请求；本地通知与设置保存不变。

### U5 — 客服日志与反馈上传链（D04、D05）

- 删除 `remote_support_logs.rs`（轮询/consent/上传/状态广播）与 `main.rs` 注册；删除 `remote-support-log-status` 事件与 `remote-support-logs-card.tsx`。
- 删除 `feedback_upload.rs`（签名 URL/PUT/confirm/任务状态）与 `feedback-upload-completed` 事件；`share-logs-button.tsx` 改为仅本地入口（打开日志目录/复制路径，以现有能力为准），文案不出现"上传/保持 App 运行"。
- `feedback_redact.rs` 移除 Tinfoil/enclave 与云脱敏；仅当本地文本脱敏仍被本地诊断使用时保留，否则一并删除。**不新增** `prepare_feedback_bundle`/`save_feedback_bundle` 之类的新导出流程。
- 保留 `diagnostic_logs.rs` 本地收集、轮转、大小/隐私约束；不扩大正文收集。
- 企业管理员日志随 U8 整体删除，本单元不单独处理。

**依赖**：与 U3/U6 共享 `main.rs` 注册；按 U3 → U5 → U6 顺序。

**退出条件**：相关原生测试（`remote_support_logs`/`feedback`/`diagnostic`；过滤器命中 0 项时改跑整包并记录）通过；旧请求/任务/重启不产生网络；本地日志目录可访问。

### U6 — Acquisition 与远控策略（T08、U02）

- 删除 `acquisition_handoff.rs` 与 `main.rs` 注册；无 tombstone、无 cancel、无一次性远程解除。
- `store.rs` 删除 `remoteControlPolicy`/`remoteControlPreferences` 字段与 last-good/prev 相关处理；其余本地设置按原样保留，不整体强开。
- 删除 `lib/desktop-remote-control.ts` 与 `use-settings.tsx` 中的远控 patch/订阅/自动更新强制；保留本地设置保存、`store://change` 与用户修改能力。
- 本地 `/notify`、公告校验与本地通知保留；flag 缓存/公告状态随 U4/U6 删除。

**依赖**：U3/U5 已不再依赖 analytics consent；与 U7 共享 `store.rs`，按 U6 → U7 顺序。

**退出条件**：`bun run test:tauri acquisition_handoff`（或 0 项时的替代覆盖）、`store`、`notifications` 通过；旧快照加载成功且不复活任何功能；本地通知可用。

### U7 — 产品门禁与商业状态（U04）

- 删除 `startup_auth.rs`；`main.rs`/`health.rs`/`window/show.rs`/`tray.rs`/`shortcuts.rs` 移除认证状态读取与门禁分支。
- `recording.rs`：`recording_access_policy`/`server_access_policy` 精简为纯本地判断（OS 权限、暂停/过滤、用户设置、磁盘/完整性）；删除 consumer login/trial/has_verified_local_plan、enterprise 授权与 dev bypass 中的产品资格部分；`history_access_restricted` 删除 24h 产品限制。
- `activity_history.rs`：删除 `activitiesQuotaPause` 与 allowance 调用；保留活动历史生成与本地保存。
- `store.rs`：**逐字段**删除已无消费者的 entitlement/credits/usage/trial/paywall 字段与相关默认/序列化；`user` 容器不整体删除——`auth_token.rs`、`workflows_runtime.rs`、`updates.rs`、`oauth.rs` 仍读取 `token`/`id` 等，`data_sync.rs`/`sync.rs` 的字段保留到 U9；按 U0 清单判定每个字段；宽读旧文件。
- `first_run_summary.rs`：删除账号分支，改为使用用户配置的 Provider（与 001 协调）；本地生成失败按既有本地错误处理。
- `local_edition.rs`：删除 `personal_access` 与 `SCREENPIPE_DISABLE_TELEMETRY` 注入；若默认语言等行为依赖此处，压缩为最小初始化并保留行为。
- 删除 `app-entitlement-gate.tsx`、`app-entitlement.ts`、`use-usage-status.tsx` 及残留入口。
- T045 按 T009 协调结论处理 `useManagedPolicy`：U7 不新增恒默认值 Provider；在 U8 的 T047 清完企业消费者后删除 Provider、hook 及其挂载/测试，不留无 Provider 的 hook 调用。T046 先审查本批保留接口、状态和说明是否准确，并在 T045 后复验 T031 的 usage 请求缺口；企业、同步的待实施内容仍按 U8/U9 边界判断。

**依赖**：与 U8 共享 `main.rs`/`Cargo.toml`/设置组件；按 U7 → U8 顺序。001 若触及同一文件，先核对再改，冲突标协调阻塞。

**退出条件**：`bun run test:tauri recording`、`activity_history`、`storage_migration`、`search_only`、`first_run_summary`、`notifications` 通过；`bun run typecheck` 与前端测试通过；无账号/零 credits/旧 pause fixture 可录制/查询/使用 Provider；无 usage/referral/checkout 请求。

### U8 — 企业托管整体移除（S07）

- 先做企业引用清扫（T047，不删模块本体）：清除全部保留文件对 `enterprise_policy`/`enterprise_recording_access`/`enterprise_sync`/`app_mode`/`enterprise_config_file`/`enterprise_persistence`/`enterprise_autostart`/`windows_enterprise_takeover` 的引用与分支（`main.rs`、`commands.rs`、`health.rs`、`updates.rs`、`tray.rs`、`shortcuts.rs`、`window/*`、`headless.rs`、`skills.rs`、`storage_migration.rs`、`disk_pressure_notifications.rs`、`recording.rs`、`activity_history.rs`、`store.rs`、`local_edition.rs`、`log_files.rs`、`diagnostic_logs.rs`、前端企业设置与生成绑定）；企业模块本体仍在，全仓可编译。
- T047 同变更覆盖 `capture_session.rs`、`process_exit.rs`、`deep_link.rs` 与 `src-tauri/build.rs` 的企业记录、scheme、命令注册断言；把新 store 的设备标识生成从企业模块依赖中分离，保留当时仍有消费者的本地能力，T052 再作最终字段复核。`commands.rs` 内嵌的企业配置实现、命令与测试由 T048 删除；T047 先清外部调用和相关命令接线，保证每步可编译。
- 引用清扫完成后一次性删除企业面本体（T048）：`enterprise/`、`enterprise_{autostart,config_file,host_identity,install_metadata,persistence,policy,recording_access,sync}.rs`、`windows_enterprise_takeover.rs`、`app_mode.rs` 与 `main.rs` 模块声明；同一变更删除 `crates/screenpipe-engine/src/telemetry_context.rs`（最后消费者随企业面消失）；应用只以个人模式启动。
- U8 收尾（T049）做 `rg` 残留、空目录、死 mock 与绑定一致性；Cargo 特性/依赖在模块删除后由 T050 移除。
- T049 同时按 T004 §3.3 清理本地产品的企业打包/构建接线：企业 Tauri 配置、NSIS、持久化 plist、专用测试、`enterprise-bundle` 队列模式、package 脚本与企业 CI 工作流；保留通用构建队列和个人版安装。不执行发布操作，不改写发布指针或削弱人工发布保护。T051 按 FR-018 标准复查本批保留代码。
- `Cargo.toml`：移除 `enterprise-support`/`enterprise-build` 特性与 `screenpipe-sync` 的 optional 依赖；`screenpipe-telemetry-wire` 仍被 `data_sync.rs` 使用，其依赖移除并入 U9。`dep:thiserror` 等若仅为企业使用则一并移除；同步核对 `crates/screenpipe-core`、`crates/screenpipe-config` 的 `enterprise-build` 特性移除（网关如需另行核对）。
- 保留 `screenpipe-sync`/`screenpipe-telemetry-wire` crate 本体（网关消费者）；不删除 `packages/ai-gateway`。

**依赖**：U7 完成后进行（`startup_auth`/门禁/字段已去）。

**退出条件**：原生测试（`enterprise`；0 项时跑整包）通过；磁盘存在 `enterprise.json`/license env 时无企业请求、无策略轮询；`cargo check` 经官方 `test:tauri` 构建通过；前端无企业设置入口。

### U9 — 账号同步与远端同步移除（S01–S06、S08）

- 桌面：删除 `data_sync.rs`、`sync.rs`、`remote_sync_commands.rs` 与 `main.rs` 注册；删除同步设置页、`cloud-ai-client-setup.tsx`、`app/overlay/page.tsx` 的自动初始化、`lib/ai-tools-mcp.ts` 中的云 MCP 接线。**同一变更**复核 `SettingsStore` 中同步模块读到的 `user` 子字段与 `device_id`：无其他消费者后逐字段删除；仍被 `auth_token.rs`/`workflows_runtime.rs`/`updates.rs`/`oauth.rs` 使用的保留并记录；再删除 app 的 `screenpipe-telemetry-wire` 依赖（先确认无其他消费者）。
- 删除桌面 `sync.rs` 前，T052 先分离并保留其本地 retention 调度及调用链；只删除同步/云归档任务注册，不删除本地保留策略。混合设置页和 Cloud MCP 组件按消费者拆分，保留本地设置与本地 MCP 接入。
- Engine：删除 `/sync/*`、`/data-sync/*`、`/archive/*` 路由、`routes/data_sync_proxy.rs` 及对应状态/客户端；保留 `/health`、搜索、时间线、本地 memories/pipes/connections 查询。
- T053 明确删除 `cloud_search.rs` 及 `routes/search.rs` 的云搜索/`SyncManager` 接线，保留本地 `/search` 路径；T053/T054 在删除 `sync/device.rs` 前处理本地 memories 路由与 CLI 的 `get_or_create_machine_id` 消费者。
- 共享 crate：删除 `screenpipe-core` 中仅服务同步的模块（`sync/`、`connections/sync.rs`、`memories/sync.rs`、`pipes/sync.rs`）与 optional 依赖；**先确认范围外消费者**（`screenpipe-gateway` 等）。若某模块确有范围外消费者：只保留其中与该消费者相关的通用能力（例如被网关复用的存储/类型），删除旧产品专属的协议、任务与端点接入，并在 `acceptance.md` 逐项列出消费者与新用途；无法分离时按阻塞上报并修订本规格，不得保留整套旧代码或自行缩小删除范围。
- T054 先把 `connections/sync.rs` 中本地 OAuth/连接管理所需的删除记录（tombstone）和凭据刷新版本计数（oauth-gen highwater）从云同步协议分离；这两项是仍有消费者的本地能力，不是为退役功能新增的兼容标记。本地 memories CRUD 与 external memory mirror 保留，仅删除同步专用方法。
- 连接器：删除 `screenpipe-connect/src/remote_sync.rs`（SSH/SFTP）；保留 OAuth、Connector 数据源与 Composio。
- MCP：删除同步/设备类工具（`synced-devices`、`search-synced-content` 等）及其测试；保留本地查询工具。
- T056 覆盖 `plugins/screenpipe-cloud/{README.md,SUBMISSION.md}` 与 `src/generated/bundled-skills.ts` 的相关工具说明，生成内容从源文件重建；T057 按 FR-018 标准审查本批结构与语义，并验证本地 retention、OAuth、memories、pipes、connections 和搜索。
- 依赖清理：engine/app 中不再使用的同步客户端依赖；网关不动。

**依赖**：U8 完成后进行（共享 `main.rs`/`Cargo.toml`）。

**退出条件**：`cargo test -p screenpipe-engine`、`-p screenpipe-core`、`-p screenpipe-connect` 通过；原生同步相关过滤（`data_sync`/`sync`；0 项时整包）通过；`bun run test`（前端）与 MCP 测试通过；旧 token/队列存在时无同步/归档/SSH 请求；本地 memories/pipes/connections 可用。

### U10 — 共享清理、依赖与验收收口

- 全仓 `rg` 复查：`posthog`、`Sentry`、`analytics::capture`、`qualified_value`、`remoteControlPolicy`、`log-requests`、`download-handoff`、`feedback_upload`、`tinfoil`、`referral`、`checkout`、`entitlement`、`credits`、`enterprise_sync`、`enterprise.json`、`data_sync`、`sync_api`、`remote_sync`、`search-synced`、`synced-devices`。剩余命中必须分类为"本地保留""范围外（网关/其他批次）""文档/测试"。
- 确认没有 no-op/retired/deprecated/退役兼容 tombstone 残留；生成绑定与前端一致；删除测试 mock 与空模块。
- 清理依赖树；更新构建/安装文档中因删除而失效的说明（最小改动），不重写审计事实。
- T066 执行结构与语义审查：比较实施起点与待验收版本（含相关未提交 diff），沿保留功能真实调用链检查接口/状态/职责、生命周期和失败处理；证据写入 `evidence/T066-retirement-convergence-review.md`。每项记录文件/行号、影响、FR/SC、处理结论与验证方式；无发现则如实记零项。审查范围限于 007 及直接调用面，不做全仓风格整理。
- 审查发现的范围内问题，按具体文件、行为和 eval 从 T067 起追加修复任务，完成并复验后再进入最终运行验收；范围外问题另记，范围内 blocked 不算完成。修复若影响残留、绑定或依赖，重跑对应 T058–T060 检查。T046/T051/T057 在各批出口提前使用同一审查标准，T066 汇总全轮结论。
- 执行顺序：T057 → T058 → T059 → T060 → T066 → 已发现问题的具体修复与复验 → T061 → T062 → T063 → T064 → T065。编号不代表执行顺序；最终验收若又改代码，重跑受影响项并保留原结果。合并前按 `AGENTS.md` 同步最新 `Master-2`，在更新后的版本复验受影响检查。
- 运行 Validation Plan 全部适用项；在已创建的 `acceptance.md` 追加命令/结果/限制；未测平台标 blocked/not-run。T062 按网络矩阵逐项覆盖适用的启动、聚焦、休眠恢复、退出、离线后联网与宿主/工具失败场景。

**退出条件**：全仓复查有清单；共享符号只剩有意保留的用途；依赖树干净；T003 分类与 T031 复验均有收尾结论；T066 发现逐项处理并有复验证据；验收记录与最终代码版本一致。适用项 failed/blocked/not-run 时不宣称整轮验收通过。

## 数据与旧状态策略（无迁移）

1. **顺序**：先删功能与消费者，再删字段与类型，最后删依赖。删除字段的前提是宽读确认（`deny_unknown_fields` 不存在）；旧 store/last-good/prev 必须能加载。
2. **不做迁移**：不写迁移函数、不写退休标记、不写 tombstone、不做一次性清理，也不写键过滤代码。`SettingsStore.extra` 是 `#[serde(flatten)]`，保存时整体序列化，已删键可能残留在 `extra` 或被重新写出；验收只要求"加载成功、无消费者、无请求"，不要求键消失，也不得删除整个 `extra`。
3. **保留本机数据**：不删除、不移动、不改写 `~/.screenpipe` 下的录制、SQLite、媒体、日志与凭据；不改 bundle id；不做云端副本同步或导入。
4. **回滚**：代码回滚会恢复旧功能（含发送器）；本轮不提供防护。需要回滚时由操作者自行评估出站风险，代码中不留兼容钩子。
5. **失败处理**：删除面测试失败时按缺陷修复，不用"兼容层"绕过；旧配置加载失败属阻塞缺陷（必须宽读），而不是用迁移脚本修补。

## Validation Plan

下表命令的工作目录约定：`bun run test`/`test:tauri` 在 `apps/screenpipe-app-tauri`；Cargo 命令在仓库根；SDK/MCP 命令在各自包目录；CLI 测试在仓库根。任何测试过滤器如果运行 0 项，不算覆盖通过：必须改用相邻模块过滤或整包测试，并在 `acceptance.md` 记录实际命令与计数。SDK 的 `test:rust` 只跑根包 `--lib`，不覆盖 `tauri/rust` member；桥接改动必须另有 `cargo check -p screenpipe-tauri` 或示例构建证据，`skip` 不等于通过。

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期结果 | 证据位置 |
|---|---|---|---|---|
| FR-001/FR-010/FR-013 前端无统计/flag/商业入口 | `cd apps/screenpipe-app-tauri && bun run test`；`bun run typecheck`；冷启动/设置/引导/时间线/Chat 手动冒烟 | 浏览器 mock + 本地版 WebView；旧 analytics 缓存与旧商业状态 fixture | 无 posthog/flag/identify/Sentry/usage/referral 调用；页面与设置正常 | acceptance.md "前端"条目 |
| FR-002/FR-007 原生无统计/崩溃外发 | `cd apps/screenpipe-app-tauri && bun run test:tauri analytics`；启动/panic/health 冒烟；远端 Sentry/PostHog 阻断 | 本地版构建；旧 `analyticsEnabled=true`；受控网络 | 无 Sentry/PostHog/attribution 请求；last-panic/health 本地可读 | acceptance.md "原生"条目 |
| FR-003 引擎/CLI 无统计 | `cargo test -p screenpipe-engine && cargo test -p screenpipe-config`；独立 engine + CLI 冷启动/退出 | 旧配置 true；CI/env 变体 | 无 capture/qualified-value/resource report/Sentry；本地 health/panic 保留；退出码不变 | acceptance.md "engine"条目 |
| FR-004 CLI wrapper/安装 | `bun test packages/cli/screenpipe/lib`；安装脚本静态/临时目录核对 | Windows/Unix 分支；合成接收方 | 无 wrapper/install 请求；命令转发/退出码/信号/安装不变；测试数 > 0 | acceptance.md "CLI wrapper"条目 |
| FR-005 SDK | `cd packages/sdk && bun run test && bun run test:rust`；`cargo check -p screenpipe-tauri`（SDK 自有 workspace member，非 App 的 `src-tauri`）；`SCREENPIPE_RUN_NATIVE_EXAMPLE_BUILDS=1` 下编译 Tauri 示例；Node/Tauri 宿主冒烟 | Node、Tauri/Electron；旧 `telemetry:true`/env | 无 stats/Sentry；录制/权限/错误正常；`test:rust` 只覆盖根包，桥接必须由 `-p screenpipe-tauri` 或示例构建覆盖；skip 记 skip，不记通过 | acceptance.md "SDK"条目 |
| FR-006/FR-015 MCP | `cd packages/screenpipe-mcp && bun run test && bun run typecheck`；stdio/HTTP 外部宿主启动 | 外部宿主进程；合成 API key/工具失败 | 无 Sentry；同步工具不存在；错误/日志/认证/查询正常 | acceptance.md "MCP"条目 |
| FR-008 客服/反馈链删除 | `bun run test:tauri remote_support_logs`、`feedback`、`diagnostic`（0 项时整包）；旧请求/任务/重启 fixture | 合成 store 状态；阻断官方域 | 无轮询/上传/签名 URL/enclave；本地日志可用；旧任务不复活 | acceptance.md "客服/反馈"条目 |
| FR-009/FR-011 acquisition 与远控 | `bun run test:tauri acquisition_handoff`、`store`、`notifications`（0 项时整包） | 合成 claim/策略/快照；离线重启 | 无 claim/bind/cancel/watch；字段忽略；旧快照不复活；本地通知可用 | acceptance.md "acquisition/策略"条目 |
| FR-012 产品门禁 | `bun run test:tauri recording`、`activity_history`、`storage_migration`、`search_only`、`first_run_summary`；无账号/零 credits/旧 pause 冷启动 | 本地版；合成 user/token/entitlement/pause | 本地启动/录制/历史/查询/Provider 可用；无 usage/credits 请求；保护不变 | acceptance.md "门禁"条目 |
| FR-014 企业托管移除 | `bun run test:tauri enterprise`（0 项时整包）；磁盘残留 `enterprise.json`/license env 启动；`/health` 与更新检查冒烟 | 合成企业配置；阻断企业域 | 无企业请求/策略/心跳/上传；设置页无企业入口；本地功能正常 | acceptance.md "企业"条目 |
| FR-015–FR-017 同步移除 | `cargo test -p screenpipe-engine && cargo test -p screenpipe-core && cargo test -p screenpipe-connect`；`bun run test:tauri data_sync`/`sync`（0 项时整包）；前端测试；MCP 测试 | 旧 token/设备/队列 fixture；离线/联网 | 无同步/归档/SSH 请求；路由与工具不存在；本地 memories/pipes/connections 可用 | acceptance.md "同步"条目 |
| FR-018/FR-019 旧数据与宽读 | 临时目录复制旧数据目录 fixture（旧字段 store、`.last-good`/prev、SQLite/媒体）启动、录制、查询；保存后检查旧键无消费者；SQLite `PRAGMA integrity_check`；既有媒体哈希对比 | 临时目录；不读真实用户数据 | 加载成功、旧字段被忽略且无消费者（不检查键是否删除）；既有记录与媒体未被删除或破坏（正常追加除外）；历史可查、完整性通过 | acceptance.md "旧数据"条目 |
| FR-012/FR-019/FR-020 热路径与持久写入（宪章 II） | 注入后台处理失败（索引/脱敏/资源采样写失败）、模拟积压/慢 IO、重启恢复；断言已授权录制持续持久写入；记录受影响路径的 CPU/内存/写入量与测量方法 | 本地版与独立 engine；合成数据；临时数据目录 | 故障与积压期间不拒绝、不丢弃已授权录制；重启后恢复写入且不补发外发；资源测量有基线对照；无法注入的场景记 blocked | acceptance.md "热路径"条目 |
| SC-001/FR-022 网络矩阵 | 受控端点 + `sudo tcpdump -n -i any 'tcp port 443' -w <file>`（或环境允许的捕获）；按目的地/用途分类 | 本地版/独立包；合成数据；离线与阻断两组 | 禁止目的地请求尝试/后台注册/重放为 0；允许调用可分类；范围外单列；阻断只算 blocked | acceptance.md "网络矩阵"条目及摘要 |
| SC-006/SC-007 破坏面与依赖 | 各包测试 + `bun run typecheck`；`cargo check` 经官方入口；依赖树复查 | 各包默认环境 | 构建/类型通过；无占位残留；依赖清理正确；网关消费者保留 | acceptance.md "兼容/依赖"条目 |
| FR-018/FR-020、SC-005/SC-006 结构与语义 | T066 对实施起点至待验收版本的 diff 及直接调用链逐项审查；发现问题追加具体修复任务并执行受影响 eval | 明确 HEAD、相关未提交 diff；复用各阶段 fixture，不读取真实用户数据 | 每项有位置/影响/要求/处理/证据；保留接口和状态职责准确；范围内未解决问题不关闭 | evidence/T066-retirement-convergence-review.md；acceptance.md "兼容/依赖"条目 |

补充：原生检查一律用 `cd apps/screenpipe-app-tauri && bun run test:tauri <filter>`；若机器级队列/sccache 不可用，停止并记 blocked，不裸跑 Cargo/Tauri。网络捕获需要权限或工具不可用时，记录 not-run/blocked，并保留代码级断言与受控端点证据。

## Constitution Re-Check (post-design)

| 检查 | 设计后证据 |
|---|---|
| 范围、基线与阶段 | U0–U10 覆盖批次① + S07 + S01–S08；每单元有退出条件；明确排除 A/C/U03/U06–U10/S09 与 001/006；本轮只产出文档 |
| 复用与兼容 | 不新建兼容/迁移层；旧字段宽读、可残留但无消费者；`extra` 的 flatten 回写事实已记录；复用现有 store/health/诊断/通知；范围外消费者保留（网关） |
| 录制、单 writer、隐私与资源 | 只删除发送/同步/门禁，不新增 writer；资源采样保留为本地；删除循环不进入采集回调；PII/低盘/OS 权限/暂停/过滤不变；后台失败/积压/重启的持续写入与资源测量进入 Validation Plan 且不可用声明替代 |
| eval 与平台 | Validation Plan 用官方 `test:tauri` 队列；0 项测试不算通过；SDK `test:rust` 只覆盖根包，桥接另用 `cargo check -p screenpipe-tauri`；Windows/Linux 不可用时记 blocked/not-run |
| 需求-任务-验收对应 | 每个 FR 映射 SC 与验收场景；acceptance.md 记录实际 SHA/命令/结果；规划完成不等于通过 |

## Complexity Tracking

本切片是净删除：不新增架构组件、不新增依赖、不新增接口。复杂度来自"删除的共享面"——`store.rs`、`main.rs`、`Cargo.toml`、`screenpipe-core` 被多个功能共用，误删会影响保留能力或范围外构建。因此 U0 的调用面清单是硬前置；每个单元结束时全仓可编译（见编译闭环规则），不允许为通过编译而保留占位 shim。

共享代码的例外边界：只有**有明确保留消费者的通用能力**（如被本地查询复用的存储层、通用 IO/校验）可以保留，且必须在 `acceptance.md` 逐项列出消费者与新用途；旧产品专属的协议、任务、策略、端点、wire 类型不得以"被依赖"为由保留。无法分离时报告阻塞并修订本规格，不自行缩小删除范围。范围说明统一为"从本地产品及其交付依赖链移除"：`crates/screenpipe-gateway`、`packages/ai-gateway` 等范围外服务端的残留单列记录，不按 crate 名称推断用途，也不宣称全仓已无相关代码。
