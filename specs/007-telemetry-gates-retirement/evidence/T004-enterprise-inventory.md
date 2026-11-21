# T004 — 企业托管 S07 删除清单

**产出任务**: T004（[P]，只读；不直接编辑 `acceptance.md`，由 T011 汇总）
**实施 HEAD**: `879f62cd8aed9d35f0884074103a5d231132a996`（任务下发时写 `8faa3cb59`；该提交是父提交，HEAD 仅多一个 T001 文档提交，无源码差异）
**分支**: `feature/local-product-cut`
**执行日期**: 2026-11-19
**对应**: FR-014；SC-003、SC-007；任务归属 T047（引用清扫）/ T048（本体删除）/ T049（收尾）/ T050（Cargo）

## 1. 方法与命令

只读核查，未运行构建、测试或任何 git 写操作。主要命令：

```text
git rev-parse HEAD ; git log --oneline -3
find apps/screenpipe-app-tauri/src-tauri/src/enterprise -maxdepth 1 -type f
wc -l apps/screenpipe-app-tauri/src-tauri/src/enterprise/* \
      apps/screenpipe-app-tauri/src-tauri/src/app_mode.rs \
      apps/screenpipe-app-tauri/src-tauri/src/enterprise_*.rs \
      apps/screenpipe-app-tauri/src-tauri/src/windows_enterprise_takeover.rs
rg -n -i "enterprise|app_mode|managed_settings|ManagedSettings" <各消费者文件>
rg --count-matches -i "enterprise|app_mode" <各消费者文件>        # 行数/命中数
rg -n "enterprise_policy|enterprise_recording_access|enterprise_sync|app_mode|crate::enterprise::|\
enterprise_config_file|enterprise_persistence|enterprise_autostart|windows_enterprise_takeover|\
enterprise_host_identity|enterprise_install_metadata|feature = \"enterprise-" <各消费者文件>   # 严格口径
rg -n "enterprise-support|enterprise-build|screenpipe-sync|screenpipe-telemetry-wire|thiserror" \
      apps/screenpipe-app-tauri/src-tauri/Cargo.toml crates/*/Cargo.toml
rg -n -i "enterprise" apps/screenpipe-app-tauri/{components,lib,app}
rg -n "<每个企业命令名>" apps/screenpipe-app-tauri/{components,lib,app} --glob '!lib/utils/tauri.ts'
```

计数口径说明：
- **宽口径**：任意 `enterprise`/`app_mode`/`managed_settings` 关键字命中行（含注释、测试、设置字段名如 `enterpriseManaged`）。
- **严格口径**：只统计对 10 个裸模块（`enterprise_policy`/`enterprise_recording_access`/`enterprise_sync`/`app_mode`/`enterprise_config_file`/`enterprise_persistence`/`enterprise_autostart`/`windows_enterprise_takeover`/`enterprise_host_identity`/`enterprise_install_metadata`）、`crate::enterprise::` 子模块或 `feature = "enterprise-*"` 的引用。
- 两种口径都按行去重（一行多次命中只计 1 行）。

## 2. 本体文件清单表

### 2.1 `enterprise/` 目录（实际 20 个文件：19 个 `.rs` + 1 个 `.json`）

| 路径（相对 `apps/screenpipe-app-tauri/src-tauri/src/`） | 行数 | 职责（依据文件头/模块声明） |
|---|---:|---|
| `enterprise/mod.rs` | 28 | 模块声明；`enterprise-support` 特性门控 sync/recovery/device_config/managed_settings/runtime_policy/recording_events/recording_coverage |
| `enterprise/sync.rs` | 9024 | 企业遥测同步状态机：拉本地 API、JSONL 上传 ingest、cursor/退避；以 `#[path]` 内联 upload/backfill/diagnostics/frame_context/screenshot_delivery/export_filter/source_identity_tests |
| `enterprise/upload.rs` | 1295 | 企业直传数据面（控制面 ticket → 客户存储 PUT，Azure SAS / S3 SigV4）；消费 `screenpipe_sync::pipeline`、`screenpipe_telemetry_wire` |
| `enterprise/backfill.rs` | 1940 | 内部管理员历史回放（独立 cursor，复用 uploader） |
| `enterprise/export_filter.rs` | 740 | 导出前按源行状态过滤/重算偏移，防止删除导致漏传 |
| `enterprise/frame_context.rs` | 154 | 从保留 payload 富化帧导出（非搜索投影） |
| `enterprise/screenshot_delivery.rs` | 675 | 独立排空服务端拥有的截图队列；定义 `enterprise-screenshot-delivery.log` |
| `enterprise/screenshot_delivery_tests.rs` | 787 | 上述模块的 wiremock 测试（`#[path]` 测试目标） |
| `enterprise/source_identity_tests.rs` | 378 | 源身份幂等/去重 wiremock 测试（`#[cfg(test)] #[path]`） |
| `enterprise/recovery.rs` | 1540 | 独立、持久的企业支持恢复通道（`FAILURE_LOG_NAME` 被诊断日志引用） |
| `enterprise/sync_diagnostics.rs` | 122 | 保留最近一次上传失败（与重试/日志轮转解耦） |
| `enterprise/device_config.rs` | 201 | 登录驱动的设备自动配置（`GET /api/enterprise/device-config`） |
| `enterprise/managed_settings.rs` | 1067 | 原生侧应用 fleet 录制/策略设置；`include_str!("managed-settings.json")`；另含 `analytics` 调用（:264-268） |
| `enterprise/managed-settings.json` | 60 | 托管设置目录（Rust `include_str!` :18，前端测试直接 import） |
| `enterprise/policy.rs` | 1158 | 原生策略状态（hidden UI / simplified UI / sync streams / recording authorized / AI tool policy），含 3 个 `#[tauri::command]` |
| `enterprise/runtime_policy.rs` | 616 | 无 webview 时按认证后的工作区期望状态应用配置 |
| `enterprise/recording_events.rs` | 530 | 无内容录制生命周期 outbox（`bind`/`pending`/`acknowledge`/`record_reason`） |
| `enterprise/recording_coverage.rs` | 934 | 需求 vs 实测录制的覆盖度采样（health 面板消费） |
| `enterprise/host_identity.rs` | 243 | 隐私保护的机器/OS 用户哈希身份；`new_install_device_id`、`get_enterprise_host_identity` 命令 |
| `enterprise/install_metadata.rs` | 182 | 安装来源/更新管理器检测（Intune/MDM）；`get_enterprise_install_metadata` 命令 |

`enterprise/` 合计 21674 行（含 JSON）。

### 2.2 裸文件（9 个 + `app_mode.rs`）

| 路径（相对 `apps/screenpipe-app-tauri/src-tauri/src/`） | 行数 | 职责 |
|---|---:|---|
| `app_mode.rs` | 253 | 运行时 managed 判定（部署配置 + 登录会话），`deployment_or_session_is_managed`/`for_settings`/`is_managed`；读取 `commands::get_enterprise_file_config` |
| `enterprise_autostart.rs` | 848 | 企业自有开机自启对账（macOS LaunchAgent / Windows Run），含 macOS 登录项事件判定 |
| `enterprise_config_file.rs` | 170 | `~/.screenpipe/enterprise.json` 的串行化原子 merge-write |
| `enterprise_host_identity.rs` | 5 | 纯 re-export 薄壳：`pub use crate::enterprise::host_identity::*` |
| `enterprise_install_metadata.rs` | 8 | 纯 re-export 薄壳：`pub use crate::enterprise::install_metadata::*` |
| `enterprise_persistence.rs` | 344 | 持久化受管安装的更新 staging/self-update（macOS/Windows cfg 分支） |
| `enterprise_policy.rs` | 8 | 纯 re-export 薄壳：`pub use crate::enterprise::policy::*` |
| `enterprise_recording_access.rs` | 339 | `set_enterprise_recording_authorized` 命令 + 撤销/停止编排 |
| `enterprise_sync.rs` | 4635 | 桌面侧 glue：`LocalApiClient` 实现、device id、cursor 目录、`spawn`/`authorize_startup`/`verify_recording_authorization`/`configure_telemetry_context`；非企业特性下提供 no-op stub（:4606-4635） |
| `windows_enterprise_takeover.rs` | 1630 | Windows 控制端口优先接管（handoff/presence/owner takeover/reserve listener），定义 `enterprise-takeover.log` |

裸文件合计 8240 行。**本体总计 30 个文件、29914 行**。

> 与 `tasks.md` 的差异：T004/T048 写「`enterprise/` 全部 19 个文件（含 `managed-settings.json` 与测试）」。实际是 **19 个 `.rs` + 1 个 `.json` = 20 个文件**；删除时按 20 个执行，避免漏删 JSON（见 §6 B1）。

## 3. 消费者矩阵

### 3.1 必查的 21 个原生文件（宽口径 545 行 / 584 次命中；严格口径 211 行 / 217 次命中）

| 文件（相对 `src-tauri/src/`） | `file:line` | 引用形态 | 归属 |
|---|---|---|---|
| `main.rs` | 10 | 注释（`never used` 警告） | T049 |
| `main.rs` | 81-96 | `mod enterprise; mod enterprise_autostart; enterprise_config_file; enterprise_host_identity; enterprise_install_metadata; app_mode; enterprise_policy; enterprise_recording_access; enterprise_sync;`（89-96，其中 85 为 `enterprise-support` cfg） | T048 |
| `main.rs` | 106, 160 | `mod enterprise_persistence;` / `mod windows_enterprise_takeover;` | T048 |
| `main.rs` | 191-195 | `pub use`：install metadata / host identity / `set_enterprise_policy` / `set_activity_sync_enabled` / `set_sync_streams` / `set_enterprise_recording_authorized` | T047（注册）/T048 |
| `main.rs` | 317-415 | macOS 登录去重：`feature = "enterprise-build"` cfg 常量/结构（317-326）；`enterprise_autostart::launched_as_macos_login_item` / `macos_main_app_is_enabled`（358-415） | T047 |
| `main.rs` | 472-473 | specta `.typ::<EnterpriseInstallMetadata>()` / `.typ::<EnterpriseHostIdentity>()` | T047 |
| `main.rs` | 545-586 | `windows_enterprise_takeover::{handoff_to_registered_user_install, publish_enterprise_presence, enterprise_is_present, reserve_registered_user_control_listener}`（`enterprise-build` 分支） | T047 |
| `main.rs` | 702-747 | `windows_enterprise_takeover::take_over_screenpipe_owners` / `TakeoverOutcome` 与重复实例退出 | T047 |
| `main.rs` | 1037 | `#[cfg(feature = "enterprise-support")] authorization_recovery` 状态字段 | T047 |
| `main.rs` | 1220, 1329-1334 | `enterprise_policy::is_app_ui_hidden()`；`updates::is_enterprise_build` | T047 |
| `main.rs` | **1630** | **`enterprise_sync::configure_telemetry_context(&app_handle)`** | T047 |
| `main.rs` | 1642-1649 | `screenpipe_engine::telemetry_context::TelemetryContext::from_env()` + Sentry scope（与 1630 同块） | T023/T048（任务书写 T048 删 `telemetry_context.rs`） |
| `main.rs` | 1802-1833 | hidden-UI 启动分支（`is_app_ui_hidden`、skip startup windows） | T047 |
| `main.rs` | 1910 | `enterprise_policy::is_simplified_ui()` 快捷提示分支 | T047 |
| `main.rs` | 2352-2384 | `enterprise_persistence::installed()`；`enterprise_autostart::{set_macos_employee_autostart, spawn}`（`enterprise-build`/`enterprise-support` cfg） | T047 |
| `main.rs` | 2478-2490 | `is_tray_hidden`/`is_simplified_ui` → `shortcuts::reconcile_with_enterprise_policy` | T047 |
| `main.rs` | **2566-2568** | **`enterprise_sync::spawn(&app_handle)`** | T047 |
| `main.rs` | 2619 | `enterprise_policy::is_app_ui_hidden()`（dock menu） | T047 |
| `main.rs` | 2736-2737 | `enterprise_autostart::launched_as_macos_login_item`（Reopen 事件） | T047 |
| `main.rs` | 2767 | `is_app_ui_hidden()`（manual_reopen） | T047 |
| `commands.rs` | 20 | `use crate::updates::is_enterprise_build` | T047 |
| `commands.rs` | 65-360 | `#[cfg(all(test, target_os = "macos"))] mod tests`：imports/断言 `enterprise.json` 解析、device config、hide_app cache（含 `:79-86` `update_enterprise_ui_cache`） | T047/T048 |
| `commands.rs` | 429-430 | `#[tauri::command] is_enterprise_build_cmd` → `is_enterprise_build` | T047（**同时须改 `build.rs:504`，见 §6 B2**） |
| `commands.rs` | 474 | 文档注释（`screenpi.pe.enterprise`） | T049 |
| `commands.rs` | 732-808 | `EnterpriseFileConfig`/`RecoveredEnterpriseDeviceConfig` 类型、`enterprise_license_key_sha256`、`normalize_enterprise_config_value`、`merge_enterprise_file_configs`、Windows 注册表读取 | **归属未定，见 §6 B3** |
| `commands.rs` | 820-910 | `read_enterprise_config_from_windows_registry` / `from_deployment` / `from_exe_dir` | 同上 B3 |
| `commands.rs` | 913-968 | `read_enterprise_config_from_path`、恢复字段解析、license 日志 | B3 |
| `commands.rs` | 974-1036 | `persist_enterprise_device_config*` → `enterprise_config_file::update`（:985） | B3 |
| `commands.rs` | 1039-1050 | `#[tauri::command] save_enterprise_license_key` | B3 |
| `commands.rs` | 1054-1092 | `persist_enterprise_hide_app` → `enterprise_policy::is_simplified_ui`（:1080）、`enterprise_config_file::update`（:1082） | B3 |
| `commands.rs` | 1096-1108 | `#[tauri::command] apply_enterprise_ui_visibility` → `enterprise_policy::is_app_ui_hidden`、`window::enforce_enterprise_ui_visibility` | B3 |
| `commands.rs` | 1112-1142 | `#[tauri::command] get_enterprise_team_api_token` | B3 |
| `commands.rs` | 1213-1216 | `app_mode::is_managed` + `enterprise_policy::recording_authorized` → `enterprise_recording_access::revoke_enterprise_recording` | T047 |
| `commands.rs` | 1241 | `app_mode::is_managed` | T047 |
| `commands.rs` | 1281-1345 | `#[tauri::command] save_enterprise_team_config` → `enterprise_config_file::update`（:1307） | B3 |
| `commands.rs` | 1546-1547 | `show_main_window`：`is_app_ui_hidden` 抑制主窗 | T047 |
| `commands.rs` | 1908-1969 | 登录 URL `screenpipe-enterprise` return_scheme（含测试） | T047（如需保留 deep link，仅删企业 scheme 分支） |
| `commands.rs` | 3019-3023 | onboarding 完成时 hidden UI 保持隐藏 | T047 |
| `commands.rs` | 3378 | shortcut-reminder payload 的 `simplifiedUI` | T047 |
| `commands.rs` | 3494, 3542, 3598, 3766 | `enterprise_policy::is_simplified_ui()` 分支 | T047 |
| `commands.rs` | 5331-5344 | `set_autostart`：`enterprise_persistence::installed()`、`enterprise_autostart::set_macos_employee_autostart` | T047 |
| `commands/native_actions.rs` | 1423 | `enterprise_policy::is_simplified_ui()` 拦截 native shortcut action | T047 |
| `health.rs` | 538-564 | `#[cfg(feature = "enterprise-support")] recording_requirements_from_settings` → `crate::enterprise::recording_coverage::{Requirements,…}` | T047 |
| `health.rs` | 1185, 1252, 3775, 4398 | 注释（enterprise 现场报告） | T049 |
| `health.rs` | 1510-1618 | `recording_coverage::{generation, Measurement, Environment, sample}` + `enterprise::recording_events::is_bound` + **`enterprise_sync::NATIVE_POLICY_POLL_INTERVAL`（:1618）** | T047 |
| `health.rs` | 2274-2293 | 两个 `#[cfg(feature = "enterprise-support")]` 测试 | T047/T048 |
| `updates.rs` | 49-60 | `cfg!(feature = "enterprise-build")` 更新端点；`is_enterprise_build(app)` 注入 `X-License-Key`（调用 `commands::get_enterprise_license_key` :54） | T047 |
| `updates.rs` | 165-167 | `enterprise_persistence::installed()` 回滚禁用 | T047 |
| `updates.rs` | 256-314 | `is_enterprise_build` = `app_mode::is_managed`（:261）；`enterprise_app_update_policy` 读 `settings.extra["enterpriseAppUpdatePolicy"]`；`enterprise_update_route` 消费 `enterprise_install_metadata::get_enterprise_install_metadata`（:309）/`enterprise_persistence::installed`（:314） | T047 |
| `updates.rs` | 497 | `enterprise_persistence::request_staged_update` | T047 |
| `updates.rs` | 673-713 | 企业路由判断；`enterprise_persistence::staged_version`（:713） | T047 |
| `updates.rs` | 1142-1160, 1246 | `enterprise_policy::is_app_ui_hidden`；更新菜单项（企业无 in-app） | T047 |
| `updates.rs` | 1302-1312, 1464, 1513, 1612-1616, 1831, 1895 | `enterprise_update_route`/`enterprise_mode` 与 `enterprise_persistence::stage_update`（:1616） | T047 |
| `updates.rs` | 2820-2859 | `enterprise_update_route_for` 单元测试 | T047/T048 |
| `tray.rs` | 6 | `use crate::enterprise_policy::{is_app_ui_hidden, is_tray_item_hidden}` | T047 |
| `tray.rs` | 16 | `use crate::updates::{is_enterprise_build, …}` | T047 |
| `tray.rs` | 55, 170-221, 495 | plan 名称映射；`cfg!(feature = "enterprise-build")` 决定 `team`/`enterprise` → "Team"/"Enterprise"（:179-198）；`plan_includes_business` 字符串 "enterprise"（:221，产品字符串非模块） | T047/T050；字符串部分 T049 复核 |
| `tray.rs` | 1087-1125, 1222-1235 | `is_tray_hidden` / `recreate_tray` 抑制分支 | T047 |
| `tray.rs` | 1335, 1506-1536, 1712-1713 | 企业策略对账注释；`cfg!(feature = "enterprise-build")` 版本文本；`is_simplified_ui` 菜单分支 | T047 |
| `tray.rs` | 1917, 2044-2054 | `is_app_ui_hidden` 抑制左键/托盘项；`is_simplified_ui` | T047 |
| `tray.rs` | 2362, 2619 | `is_enterprise_build` 无 in-app 更新；policy 翻转重入 | T047 |
| `tray.rs` | 2832-2833, 2943 | 测试/测试数据（enterprise 字符串） | T049 |
| `shortcuts.rs` | 270-305 | `reconcile_with_enterprise_policy` 文档 + `enterprise_policy::is_simplified_ui()`（:283, :305） | T047 |
| `window/mod.rs` | 435-532 | `enforce_enterprise_ui_visibility`：`is_app_ui_hidden`/`is_tray_hidden`/`is_simplified_ui`、`headless::set_enterprise_hidden`、`shortcuts::reconcile_with_enterprise_policy` | T047 |
| `window/panel.rs` | 85-106 | 注释 + `enterprise_policy::is_app_ui_hidden()`（:105） | T047 |
| `window/renderer_watchdog.rs` | 351 | `enterprise_policy::is_app_ui_hidden()` | T047 |
| `window/show.rs` | 508-514, 1994-1997 | `is_app_ui_hidden()` 抑制窗口/面板 | T047 |
| `headless.rs` | 37-41 | `set_enterprise_hidden(&AppHandle, bool)` | T047 |
| `headless.rs` | 126-140, 152 | `is_simplified_ui`/`is_app_ui_hidden` + `reconcile_with_enterprise_policy` | T047 |
| `headless.rs` | 191-193, 208 | 注释 + `is_simplified_ui()`（shortcut-reminder） | T047 |
| `headless.rs` | 255 | `is_app_ui_hidden()` 无唤醒路径 | T047 |
| `skills.rs` | 204, 217 | 传入 `crate::enterprise_policy::ai_tool_setup_policy`；参数类型 `crate::enterprise_policy::AiToolSetupPolicy` | T047 |
| `skills.rs` | 383, 1779, 1860 | 注释 + `AiToolSetupPolicy`/`AiToolPolicy` 测试 | T047/T048 |
| `storage_migration.rs` | 171-172, 911-912, 1011-1012 | `is_app_ui_hidden` + `recording_authorized` 的 hidden-UI 迁移分支 | T047 |
| `disk_pressure_notifications.rs` | 268-269 | `is_app_ui_hidden` + `is_tray_item_hidden("storage")` | T047 |
| `recording.rs` | 26 | `#[cfg(feature = "enterprise-support")]` use | T047 |
| `recording.rs` | 128-206, 230-244 | `is_enterprise_build`/`enterprise_authorized`/`consumer_requires_enterprise_app` 参数 + `app_mode::for_settings`/`enterprise_policy::recording_authorized`（策略体） | **T040**（任务书明确）+ T047 收尾 |
| `recording.rs` | 364, 404, 423, 586-588 | 企业事件记录 / `app_mode::for_settings` / `recording_events::record_reason` | T040/T047 |
| `recording.rs` | **1134-1211** | `resume_enterprise_recording`：`recording_authorized`、`enterprise::managed_settings::apply`（:1162）、`enterprise_start_exhausted` | T047 |
| `recording.rs` | 2397-2510 | 企业构建/组织门禁测试 | T047/T048 |
| `activity_history.rs` | 559 | `crate::app_mode::for_settings` 传入 `settings_restrict_activity_history` | **T041**（任务书写明） |
| `activity_history.rs` | 2519-2527 | 企业 account 测试（`user.enterprise_account`） | T041/T042 |
| `store.rs` | 348 | `settings.enterpriseAiPresetPolicy` 指针（字段名，非模块） | T042/T049 |
| `store.rs` | 1862-1863, 1889 | AI preset `enterpriseManaged` 字段 | T042 |
| `store.rs` | 1920-1945 | `user.enterprise_account: Option<Value>` | T042 |
| `store.rs` | 2012, 2682, 4354 | plan 字符串 "enterprise"（产品字符串） | T049 |
| `store.rs` | 2154, 2174, 2555, 3010, 3033, 4626, 6020 | `enterpriseManagedSettings`/`enterpriseAiPresetPolicy` 设置字段读写 | T042 |
| `store.rs` | 2790-2804 | `requires_enterprise_app_for_consumer` | T042 |
| `store.rs` | 2900, 2922-2944 | 注释；`is_enterprise_build` 参数（settings 迁移） | T042 |
| `store.rs` | **3060** | `crate::enterprise::host_identity::new_install_device_id()`（新 store 的 `device_id`） | **阻塞风险：见 §6 B4** |
| `store.rs` | **3205** | `crate::app_mode::for_settings(&store)` | **T042**（任务书写明） |
| `store.rs` | 3805-3852, 4391-4433, 5843-5873 | 企业相关单元测试 | T042/T048 |
| `local_edition.rs` | 9, 13 | `crate::app_mode::for_settings` / `is_managed` | **T044**（任务书写明） |
| `log_files.rs` | 130 | `is_enterprise_takeover_log(name)` 排序 | T047 |
| `log_files.rs` | 168-173 | `#[cfg(windows)]` → `windows_enterprise_takeover::is_takeover_log`；非 Windows 返回 false | T047 |
| `diagnostic_logs.rs` | 69 | 注释（企业强制采集） | T049 |
| `diagnostic_logs.rs` | 90-114 | `is_enterprise_recovery_log` / `is_enterprise_takeover_log` + 日志文件名白名单（`enterprise-sync-error.log` 等） | T047 |
| `diagnostic_logs.rs` | 124-140 | `#[cfg(feature = "enterprise-support")]` → `enterprise::recovery::FAILURE_LOG_NAME`；takeover log 转发 | T047 |
| `diagnostic_logs.rs` | 404-409, 844-899, 949-977, 1016-1020, 1072-1160 | 测试调用 `crate::enterprise::sync::tests::*`、`screenshot_delivery`、`enterprise_sync::check_protected_upload_revocations` | T047/T048 |
| `diagnostic_logs.rs` | 552, 591-612, 759-783 | 企业保留/录制事件/访问超时测试 | T047/T048 |
| `diagnostic_logs.rs` | 1048-1061 | 测试数据字符串 `copy_enterprise_config` | T049 |

### 3.2 必查文件之外的额外原生消费者（38 行 / 43 次命中）

| 文件 | `file:line` | 引用形态 | 归属 |
|---|---|---|---|
| `startup_auth.rs` | 23 | `settings.requires_enterprise_app_for_consumer()` | T039（该文件整体删除） |
| `startup_auth.rs` | 266-270 | `app_mode::for_settings` 两次 + `enterprise_sync::authorize_startup(app)` | T039/T047（顺序：T039 先删文件） |
| `capture_session.rs` | 331-451 | 4 处 `#[cfg(feature = "enterprise-support")] crate::enterprise::recording_events::record_reason`（Started/Stopping/Stopped/Error） | **T047 漏列文件，见 §6 B2** |
| `process_exit.rs` | 194-195 | `#[cfg(feature = "enterprise-support")] recording_events::record_reason(Stopping)` | **T047 漏列文件，见 §6 B2** |
| `feedback_upload.rs` | 379-380 | `enterprise_policy::is_app_ui_hidden` / `recording_authorized` 写入反馈上下文 | T033（整文件删除）+ T047 状态 |
| `remote_support_logs.rs` | 332 | `crate::app_mode::is_managed(app)` | T032（文件删除） |
| `deep_link.rs` | 6, 18, 80-133 | `ENTERPRISE_SCHEME = "screenpipe-enterprise"`、`cfg!(feature = "enterprise-build")` scheme 选择、测试 URL | T047（只删企业 scheme；消费 app 构建 scheme 保留） |
| `acquisition_handoff.rs` | 16-17 | `SERVICE = "com.screenpipe.enterprise.acquisition.v1"`（`cfg!(feature = "enterprise-build")`） | T035（文件删除） |
| `build.rs` | 501-504 | 生成命令注册表哨兵**要求存在** `screenpipe_app::commands::is_enterprise_build_cmd` | **T047 必须同改，见 §6 B2** |
| `build.rs` | 606 | `SCREENPIPE_LOCAL_EDITION` 与 `enterprise-build` 互斥断言（保留本地版语义） | T049/T050 |
| `tests/enterprise_sync_test.rs` | 1-111 | 集成测试目标：`#![cfg(feature = "enterprise-build")]` + `#[path]` 拉入 policy/config_file/sync/device_config/host_identity | T048（随本体删除） |
| `enterprise/policy.rs` | 74 | 内部消费 `crate::app_mode::deployment_or_session_is_managed()`（本体内部循环） | T048 |
| `enterprise/managed_settings.rs` | 264-268 | `crate::analytics::{set_consent, AnalyticsManager}`、`screenpipe_engine::analytics::init` | T016/T023 已要求先清；T048 收尾 |
| `enterprise/upload.rs` / `sync.rs` / `frame_context.rs` / `export_filter.rs` / `host_identity.rs` | 30-39, 675-765, 951-1045, 1777-1793, 6593, 7291, 844, 2294 | `screenpipe_sync` / `screenpipe_telemetry_wire` 消费（载体内部，决定 Cargo 依赖能否删） | T050（依赖）/T052（wire 延后） |

### 3.3 非代码引用（不在 T047 文件清单内）

| 路径 | 内容 | 归属/风险 |
|---|---|---|
| `apps/screenpipe-app-tauri/src-tauri/tauri.enterprise.conf.json` | 企业打包配置（`identifier: screenpi.pe.enterprise`，NSIS 模板） | **未在 T047-T050 中列出，见 §6 B5** |
| `apps/screenpipe-app-tauri/src-tauri/tauri.enterprise-persistent.conf.json` | 持久化受管安装打包配置 | 同上 |
| `apps/screenpipe-app-tauri/src-tauri/windows/enterprise-installer.nsi` | 1747 行企业 NSIS 安装脚本 | 同上 |
| `apps/screenpipe-app-tauri/src-tauri/macos/persistence/payload/**/screenpi.pe.enterprise.persistence*.plist` | macOS 持久化 LaunchAgent/Daemon | 同上 |
| `apps/screenpipe-app-tauri/scripts/enterprise-installer.test.ts` | 28 行（校验企业打包配置） | 同上 |
| `apps/screenpipe-app-tauri/scripts/windows-enterprise-installer.integration.ps1` | 480 行集成脚本 | 同上 |
| `apps/screenpipe-app-tauri/scripts/native-build-queue.ts` | 43-44, 223-252, 428-430, 503, 559-583, 736-743（`enterprise-bundle` + `--features enterprise-build`） | 同上 |
| `apps/screenpipe-app-tauri/package.json:86` | `bundle:enterprise-test-installer` | 同上 |
| `.github/workflows/release-enterprise.yml` | 企业发布流水线 | 同上 |
| `apps/screenpipe-app-tauri/e2e/specs/zz-enterprise-license-prompt.spec.ts` | 488 行 E2E | T049 |
| `apps/screenpipe-app-tauri/e2e/{coverage-map.json,COVERAGE.md,local-edition.e2e.ts,mock-updates/windows-persistence-server.ts}` | 企业 coverage/mock 条目 | T049 |

## 4. Cargo 特性 / 依赖表

### 4.1 `apps/screenpipe-app-tauri/src-tauri/Cargo.toml`

| 行 | 内容 | 事实 | 归属 |
|---|---|---|---|
| 177 | `thiserror = { version = "1.0", optional = true }` | 桌面源码中唯一使用点 `enterprise/sync.rs:682` | T050 |
| 183 | `screenpipe-sync = { path = "...", optional = true }` | 唯一使用点 `enterprise/upload.rs:30-31`、`enterprise/sync.rs:844,2294`（测试） | T050 可删依赖 |
| 187 | `screenpipe-telemetry-wire = { path = "...", **非 optional** }` | 企业模块使用，且 `src/data_sync.rs:16` 也 import | **T004 写「optional」与实际不符；`data_sync.rs` 消费者归 T052，见 §6 B6** |
| 289 | `default = ["custom-protocol", "qwen3-asr", "parakeet", "enterprise-support"]` | 默认特性启用企业支持 | T050 |
| 311 | `enterprise-support = ["dep:thiserror", "dep:screenpipe-sync", "screenpipe-core/enterprise-build"]` | 特性定义 | T050 |
| 312-315 | `enterprise-build = ["enterprise-support", "screenpipe-config/enterprise-build"]` | 特性定义 | T050 |
| 359-363 | `[package.metadata.cargo-machete] ignored = [... "thiserror", "screenpipe-sync", "screenpipe-telemetry-wire", ...]` | 与删除同步清理 | T050 |

`enterprise-support` / `enterprise-build` 的源码消费点（`rg 'feature = "enterprise-'`，按文件）：`main.rs` 26、`diagnostic_logs.rs` 14、`enterprise_sync.rs` 10、`windows_enterprise_takeover.rs` 10、`enterprise_recording_access.rs` 9、`enterprise/mod.rs` 7、`health.rs` 7、`recording.rs` 5、`enterprise/policy.rs` 5、`app_mode.rs` 4、`capture_session.rs` 4、`enterprise_autostart.rs` 4、`enterprise_persistence.rs` 4、`commands.rs` 3、`tray.rs` 3、`updates.rs` 2、`acquisition_handoff.rs` 1、`deep_link.rs` 1、`process_exit.rs` 1、`crates/screenpipe-config/src/recording.rs` 5、`crates/screenpipe-core/src/agents/pi.rs` 3。

### 4.2 其他 crate 的 `enterprise-build`

| 文件:行 | 内容 | 消费点 | 归属 |
|---|---|---|---|
| `crates/screenpipe-core/Cargo.toml:84` | `enterprise-build = []`（空特性） | `src/agents/pi.rs:756,797,5124` | T050（按 T006 结论评估；pi agent affordance） |
| `crates/screenpipe-config/Cargo.toml:24` | `enterprise-build = []`（空特性） | `src/recording.rs:1082,1123,1127,1177,1208`（`default_disable_input_capture`、`default_ai_pii_redaction`、`default_pii_backend` 默认值） | T050 |
| `crates/screenpipe-core/Cargo.toml:62-64, 95` | `screenpipe-sync` optional，由 `cloud-sync` 启用（非企业特性） | core 自身 sync 能力 | 不在 S07 删除面；T054/T006 |

引擎侧 `crates/screenpipe-engine/Cargo.toml` **没有** `enterprise` 特性；`telemetry_context.rs`（`lib.rs:102`）是 T048 要求同变更删除的跨 crate 项。

## 5. 前端面清单

统计：`components/`、`lib/`、`app/` 中带 `enterprise` 的文件 133 个（`components/lib` 127：57 测试 + 70 非测试；`app` 6：2 测试 + 4 非测试）；非测试文件 74 个，命中 768 行 / 869 次。`lib/utils/tauri.ts` 50 行。

### 5.1 生成绑定 `apps/screenpipe-app-tauri/lib/utils/tauri.ts`

| 行 | 命令/类型 | 归属 |
|---|---|---|
| 35-36 | `applyEnterpriseUiVisibility` | T047 |
| 615, 706-746 | `EnterpriseHostIdentity`/`EnterpriseInstallMetadata` 类型、`getEnterpriseHostIdentity`、`getEnterpriseInstallMetadata`、`getEnterpriseLicenseKey`、`getEnterpriseTeamApiToken` | T047 |
| 1061-1062 | `isEnterpriseBuildCmd` | T047 |
| 2483-2512 | `saveEnterpriseLicenseKey`、`saveEnterpriseTeamConfig` | T047 |
| 2552 | `setActivitySyncEnabled` | T047 |
| 2707-2723 | `setEnterprisePolicy`、`setEnterpriseRecordingAuthorized` | T047 |
| 2801-2806 | `setSyncStreams`（`/api/enterprise/policy` 文档） | T047 |
| 3246, 3485-3486, 3515 | `AIPreset.enterpriseManaged`、`EnterpriseHostIdentity`、`EnterpriseInstallMetadata` 类型 | T047 |
| 3977, 4175-4250, 4483, 4590 | 企业构建默认值/字段文档；`User.enterprise_account` | T047/T042 |

生成方式：`package.json:72` `"bindings:generate": "UPDATE_TAURI_BINDINGS=1 bun scripts/native-build-queue.ts test export_typescript_bindings -- --nocapture"`（依赖原生构建队列；见 §6 B7）。

### 5.2 企业运行时/Hook（核心）

| 文件 | 行数 | 引用点 | 归属 |
|---|---:|---|---|
| `lib/hooks/use-enterprise-policy.ts` | 1234 | `:5,29,33` import 企业模块；`useEnterpriseBuildStatus`（:7）；`commands.{getEnterpriseInstallMetadata:263, getEnterpriseHostIdentity:330, setEnterpriseRecordingAuthorized:562, getEnterpriseLicenseKey:640,1140, saveEnterpriseLicenseKey:1013}`；导出 `useEnterprisePolicyRuntime`（:513）；E2E key 常量 :134-136；网络轮询 `/api/enterprise/policy` | T047 |
| `lib/hooks/use-is-enterprise-build.ts` | 194 | `commands.isEnterpriseBuildCmd()`（:83）；E2E 强制开关（:49）；被 `auth-guard.tsx:10`、`activity-ledger.tsx:73`、`general-settings.tsx:60`、`use-usage-status.tsx:8`、`desktop-remote-control.tsx:13`、`use-team-summary.ts:5`、`use-settings.tsx:49`、`use-learning-window.ts:13`、`integrated-workflows.tsx:27`、`timeline.tsx:50` 等 11 处 import | T047 |
| `lib/hooks/use-managed-policy.tsx` | 68 | `ManagedPolicyProvider`（`app/providers.tsx:17,178-208`）；`useManagedPolicy` 被 15+ 组件消费（settings/home/onboarding/overlay/note-view/pipes/team/account/plan-expiration/card-ask/privacy） | T047 |
| `lib/hooks/managed-settings.ts` | 39 | `applyManagedOverrides` / `isAutoStartEnforced`；`use-settings.tsx:41,1459,1511,1528` | T047 |
| `lib/hooks/use-enterprise-pipes.ts` | 144 | `parseEnterpriseManagedVersion`（`pipes-section.tsx:128`）、`gatherPipeStatuses`（`use-enterprise-policy.ts:17`） | T047 |
| `lib/hooks/use-cloud-runner.ts` | 175 | `:109 commands.getEnterpriseLicenseKey()`；`/api/enterprise/cloud-runner` | T047（或 T045 商业面） |
| `lib/enterprise/app-update-policy.ts` + `.json` | 71 + 14 | `use-settings.tsx:38`、`general-settings.tsx:58`、`use-enterprise-policy.ts:29`；Rust `managed_settings.rs:172-173` `include_str!` 同一 contract | T047（Rust 侧 T048） |
| `lib/enterprise/recording-context.ts` + test | 28 + 24 | `use-enterprise-policy.ts:5` | T047 |
| `lib/enterprise-auth-recovery.ts` | 34 | `use-enterprise-policy.ts:33` | T047 |
| `lib/enterprise-ai-preset-policy.ts` + contract | 140 + 26 | `enterpriseAiPresetPolicy` 过滤；`use-settings.tsx:932` | T047/T042 |
| `lib/team-pipes.ts` | 175 | 企业托管 pipe 标记（字符串注释/协议） | T049 复核 |
| `lib/workflows/cloud-catalog.ts` | — | `:66 getEnterpriseLicenseKey`、`:70 getEnterpriseTeamApiToken`、`/api/enterprise/*` | T047 |

### 5.3 企业 UI 组件与页面

| 文件 | 行 | 引用点 | 归属 |
|---|---|---|---|
| `components/enterprise-license-prompt.tsx` | 149 | 被 `app/onboarding/page.tsx:22`、`components/app-entitlement-gate.tsx:40` 使用 | T047 |
| `components/enterprise-locked-setting.tsx` | 61 | `LockedSetting`/`ManagedSwitch`，被 `recording-settings.tsx:67`、`storage-section.tsx:19`、`privacy-section.tsx:35`、`general-settings.tsx:10` 使用 | T047 |
| `components/settings/privacy-section.tsx` | — | `:1090 {isManagedDeployment && <AdminTeamTokenCard />}`；`:1822-1928` Admin Team API Token 卡（`getEnterpriseTeamApiToken` :1834、`saveEnterpriseTeamConfig` :1860,1882） | T047 |
| `app/onboarding/page.tsx` | — | `:22` import prompt；`:723-741` hidden enterprise 分支（`applyEnterpriseUiVisibility` :729、`completeOnboarding({method:"hidden_enterprise"})` :741、posthog 事件 :740） | T047（posthog 调用归 T027） |
| `app/providers.tsx` | — | `:17,178,208` `ManagedPolicyProvider` 包裹整棵树 | T047 |
| `app/(main)/settings/page.tsx` | — | `:101,130` `useManagedPolicy` → `isSectionHidden` 导航过滤 | T047 |
| `app/(main)/home/page.tsx` | — | `:96,351-358,418,1187,1602` `useManagedPolicy` 与企业 account/org 名称 | T047 |
| `lib/dev/browser-tauri-mock.ts` | — | `:1479-1485`（save/get enterprise license/token）、`:1635-1656`（host identity/install metadata/is_enterprise_build_cmd） | T049 |
| 测试 import `src-tauri/.../managed-settings.json` | — | `lib/hooks/__tests__/default-settings-pii.test.ts:7`、`default-settings-input-capture.test.ts:7` | T048/T049（删除 JSON 同变更） |
| 企业 hook/组件测试 | 59 个测试文件 | 例如 `__tests__/use-enterprise-policy.test.tsx`（266 行命中）、`use-is-enterprise-build.test.tsx`（47）、`app-entitlement-gate.test.tsx`（91）等 | T047/T049 |

## 6. 未确认 / blocked

| # | 问题 | 证据 | 影响 |
|---|---|---|---|
| B1 | `enterprise/` 文件数不一致：任务写 19，实际 20（19 `.rs` + `managed-settings.json`） | `find ... -type f` = 20；`-name '*.rs'` = 19 | 删除清单按 20 执行；T048 描述需修正 |
| B2 | **T047 文件清单缺 `capture_session.rs`、`process_exit.rs`、`build.rs`** | `capture_session.rs:331-451`、`process_exit.rs:194-195` 引用 `crate::enterprise::recording_events`；`build.rs:504` 断言生成注册表必须含 `is_enterprise_build_cmd` | T047 结束后无法编译/测试：漏改则 T048 删模块后残余引用；漏改 build.rs 则删命令后构建失败。**blocked：需在 T047 范围新增这 3 个文件** |
| B3 | `commands.rs` 内嵌的 `enterprise.json` 实现（约 :732-1350）与其测试（:65-360）既不是「只引用」也不在 T048 的本体文件列表 | `EnterpriseFileConfig`、`read_*_from_*`、`persist_*`、`save_enterprise_team_config`、`get_enterprise_team_api_token`、`apply_enterprise_ui_visibility` 全部定义在 `commands.rs` | **blocked：归属需定（建议 T047 只删调用、T048 增列该实现块），否则 SC-003「企业面消失」不成立** |
| B4 | `store.rs:3060` 的 `crate::enterprise::host_identity::new_install_device_id()` 是 `device_id` 生成点；`device_id` 仍被 `data_sync.rs`/`sync.rs` 使用 | T042 要求逐字段复核 `device_id`；T048 删 `host_identity` | **blocked：需在 T048 前决定 `device_id` 的本地方案（否则删模块即断新 store 初始化）** |
| B5 | 打包/CI 面（企业 tauri config、NSIS、persistence plist、原生构建队列 `enterprise-bundle`、`.github/workflows/release-enterprise.yml`）未出现在 T047-T050 任何任务 | §3.3 | **blocked：SC-003 的「企业面消失」若含分发面，需新增任务或纳入 T049；否则至少记录为保留范围** |
| B6 | `screenpipe-telemetry-wire` 实际为**非 optional** 依赖（Cargo.toml:187），T004 描述为 optional | 同上；`data_sync.rs:16` 仍 import | 事实已核实；T050 不可按「optional 企业依赖」直接删，须等 T052 清 `data_sync.rs` 后再删 |
| B7 | 前端 `lib/utils/tauri.ts` 由 `bindings:generate` 经原生构建队列生成 | `package.json:72`；未运行（只读任务） | **blocked：T047 若不能运行队列，只能手改生成文件并在 T049 验证一致性；本任务未执行生成** |
| B8 | Windows/macOS 专有分支（`windows_enterprise_takeover.rs`、`enterprise_persistence.rs` 的 macOS/Windows 实现、`enterprise_autostart.rs` 登录项事件）无法在本机（macOS 27.0.1，只读、不构建）动态验证 | 文件内 `cfg(target_os)` 分支 | **blocked（静态结论）**：删除安全性只能静态核对；运行时验证归 T051（Windows fixture） |
| B9 | 前端企业面涉及文件多、测试多（59 个测试文件），其中 `use-enterprise-policy.ts` 同时承担企业轮询与「managed 状态」读取，被 15+ 组件消费 | §5.2-5.3 | 非 blocked，但 T047 需按依赖顺序先删 hook 再删消费组件；无法在本任务确定逐组件行为等价，留给 T047 实做与 T049 类型检查 |
| B10 | `managed_settings.rs:264-268` 的 analytics 调用与 T016/T023 的共享符号删除存在跨任务编译依赖 | `crate::analytics::set_consent`、`AnalyticsManager`、`screenpipe_engine::analytics::init` | 非 blocked（任务书已指明 T016/T023 先清），但 T048 执行前须确认已清，否则 T016 删符号后 T048 前企业模块编译失败 |
