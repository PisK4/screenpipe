# T066 — 功能退役后的结构与语义审查

**基线**: 实施起点 `879f62cd8`；审查 HEAD `533f7293b`（2026-11-21，`feature/local-product-cut`）
**范围**: 007 保留功能及其直接调用链；T046/T051/T057 阶段结论复核；不扩展为全仓命名/风格重构。
**结论**: 5 项范围内问题（已追加 T069 修复），5 项范围外/文档项单列，0 项 blocked。

## 1. 审查方法

- 对照 `spec.md` 的 FR-014/FR-015/FR-018/FR-020 与 `acceptance.md` §5/§9/§13/§14/§18，沿保留功能直接调用链阅读：Workflows 准入与托盘、会议 piggyback 采集循环、Secrets 完整性上报、i18n 本地化开关、窗口手势开关、通知公告入队。
- 用 `rg` 复核退役关键词在产品源码的剩余消费者；对每个命中读调用点而非按名称判断。
- 复核 T046（商业面退出）、T051（企业面退出）、T057（U9 退出）的记录与当前代码一致性。

## 2. 范围内发现与处理

### F1 Workflows 准入仍默认关闭，与「本地化恒开」决定不符

- 位置：`crates/screenpipe-core/src/workflows/pipeline.rs:8-15`（`ROLLOUT_ENABLED` 默认 `false`，注释称「desktop's authenticated PostHog bridge supplies the rollout decision」）；`:208-210` `check_admission_for_provider` 调 `require_rollout(rollout_enabled())?`。
- 影响：PostHog bridge 已删除，前端只在 `lib/workflows/scheduled-discovery.ts:60,195` 调 `syncWorkflowsRollout(true)`；冷启动未跑发现流程时 `rollout_enabled()` 为 false，托盘 Workflows 入口不显示（`src-tauri/src/tray.rs:130`），workflow 更新准入返回 `workflow_rollout_disabled`。违反 T003 flag 处置「Workflows 本地化恒开」与 FR-018。
- 处理：T069 将默认值改为 `true`，删除 `require_rollout` 与其调用，注释改为本地恒开；保留 `set_rollout_enabled`/路由供后台发现流程显式确认（无 false 调用方）。
- 验证：`cargo test -p screenpipe-core workflows::pipeline` → **8 passed / 0 failed**；`cargo check -p screenpipe-engine --all-targets` → **Finished（25.45s）**；`rg 'workflow_rollout_disabled'` 仅剩错误文案映射（`pipes/mod.rs:2612`、`scheduled-discovery.ts:123`），无门禁产生点。

### F2 会议 piggyback 仍向无消费者的事件总线发送遥测摘要（范围外，单列 O5）

- 位置：`crates/screenpipe-audio/src/audio_manager/meeting_piggyback.rs:843-848`（「posted to the events bus for the PostHog forwarder (Task 2)」）、`:1679-1685` `send_event("piggyback_meeting_summary", ...)`。
- 影响：PostHog forwarder 随 T020 删除，事件现无订阅者（全仓仅发送点、测试与 `docs/TESTING.md` 检查项）；但它是进程内事件，无外发、无隐私影响，且删除需改动音频采集状态机（`MeetingTelemetry` 同时承载 `tap_started_count` 等采集决策字段）。
- 结论：不纳入 007 退役删除面；作为 `O5` 单列，后续音频模块清理时处理。当前保持采集行为不变，符合热路径优先约束。

### F3 `screenpipe-secrets` 完整性上报注释仍称映射 Sentry

- 位置：`crates/screenpipe-secrets/src/telemetry.rs:130-131`。
- 影响：Sentry subscriber 已随 T020/T048 删除，注释会让维护者误以为 ERROR 事件仍产生 Sentry issue；实际仅写本地 tracing。
- 处理：T069 改为「本地 tracing 记录，供诊断日志使用；不含原始错误/密钥/路径」。
- 验证：`cargo test -p screenpipe-secrets` → **45 passed / 1 ignored**。

### F4 `uiLocalizationEnabled` 字段注释仍称 PostHog 决策

- 位置：`apps/screenpipe-app-tauri/src-tauri/src/store.rs:1433`。
- 影响：该字段现由本地版常量/设置驱动（`localization.rs:249`、`lib/i18n/provider.tsx:48`），注释误导。
- 处理：T069 改为「界面本地化是否启用，本地版默认开启」。
- 验证：`bun run test:tauri localization` → **7 passed / 0 failed**。

### F5 窗口手势注释仍称前端 PostHog 决策

- 位置：`apps/screenpipe-app-tauri/src-tauri/src/window/gesture.rs:185`。
- 影响：前端不再消费 PostHog flag，注释保留旧链路描述，影响后续维护判断。
- 处理：T069 改为「前端根据本地设置下发的启用状态」。
- 验证：`bun run test:tauri gesture` → **1 passed / 0 failed**。

### F6 通知公告注释仍以 PostHog flag 为对照

- 位置：`apps/screenpipe-app-tauri/src-tauri/src/notifications/routes.rs:712`；`apps/screenpipe-app-tauri/README.md:201` 同步提到「flag evaluations in uiLocalizationEnabled」。
- 影响：公告 payload 现由本地 pipe/agent/curl 触发，与 PostHog 无关；文档仍描述已删链路。
- 处理：T069 改注释与 README 段落为本地公告来源。
- 验证：`bun run test:tauri notifications` → **106 passed / 0 failed**。

## 3. T046 / T051 / T057 阶段结论复核

- **T046（商业面退出）**：`acceptance.md` §12 记录的 usage/quota/referral/checkout 删除与当前代码一致；本审查抽查 `auth-guard.tsx`、`store.rs`、`use-settings.tsx`，未发现商业门禁重新接线。保留的 `credits_exhausted`/`entitlement` 仅为错误分类与旧字段宽读（§18）。
- **T051（企业面退出）**：T067/T068 完成后，CLI `team`、MCP `team-*`、`screenpipe-team` skill 均不存在；本审查复核 `rg 'team_api_token|api/enterprise/v1|team-search|team-devices|team-records|team-frame'` 在产品源码仅剩用户连接器与文档历史段。结论成立。
- **T057（U9 退出）**：同步模块/路由/MCP 工具删除状态与 §14 一致；未发现 `/sync/*`、`/data-sync/*`、`search-synced`、`synced-devices` 的活消费者。唯一遗留为 `evals/coding-agent` 历史夹具（范围外测试资产，T058 已登记）。

## 4. 范围外/文档项（不阻塞 T061–T064）

- **O1** `crates/screenpipe-team-memory`：workspace crate，无任何反向依赖或源码消费者（`cargo tree -p screenpipe-team-memory -i --workspace` 为空）；属遗留实验 crate，去留需单列决策，本审查不删除。
- **O2** `apps/screenpipe-app-tauri/lib/hooks/use-team.ts` 及 pipes/ai-presets 的团队共享入口：托管团队协作面（`/api/team`），不在 FR-014 企业托管清单；无 token 时 `fetchTeam` 直接返回，不发请求。归后续产品决策，本轮不扩展。
- **O3** `docs/coverage/*` 仍索引已删 `crates/screenpipe-engine/src/qualified_value.rs`；`docs/TESTING.md:139-152` 仍要求验证 `piggyback_meeting_summary`；`docs/telemetry-support-context.md` 描述已删的 CLI 支持身份遥测。均归 T065 文档修订。
- **O4** `crates/screenpipe-gateway` 的 e2e/conformance 脚本仍引用 `team-*` MCP 工具：范围外服务端保留，T065 单列。
- **O5** `meeting_piggyback` 的 `piggyback_meeting_summary` 进程内事件无消费者（见 F2）：无外发、无隐私影响；删除需重构音频采集状态机，单列后续清理。

## 5. 结论

- 5 项范围内问题均为「退役后残留的失效状态/误导注释」，不涉及安全、隐私或数据完整性放宽；已追加 T069，修复并复验后方可进入 T061–T064。
- 审查未发现共享模块拆分后的启动/停止/失败处理回归；`screenpipe-sync`/`screenpipe-telemetry-wire` 的保留边界与 T006/T060 一致。
