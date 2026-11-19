# T010 — 本地日志入口与遥测持久化事实

**产出任务**: T010（[P]，只读；由调查 agent 提供原始结论，主会话落盘）
**调查 HEAD**: `879f62cd8aed9d35f0884074103a5d231132a996`（T001 提交后；规划基线 `ae90fc63d`）
**方法**: `rg`/`grep`、逐文件阅读；未运行构建或测试

## 1. ① 本地日志入口结论

**结论类别：无纯本地入口，不做新功能。**

用户可见的日志入口只有云端上传。存在若干纯本地后端原语，但没有「打开日志目录 / 复制日志路径 / 本地导出日志文件」的入口。

### 纯本地部分（保留清单）

| 位置 | 实现方式 | 说明 |
|---|---|---|
| `src-tauri/src/log_files.rs:40-46` | `#[tauri::command] read_log_tail(path, max_bytes)` → `read_tail`（:51）本地读尾部 | 纯本地；**前端无消费者**（只有 `lib/utils/tauri.ts` 生成绑定） |
| `src-tauri/src/log_files.rs:77-88` | `get_log_files(app)` → `collect_log_files`（:114）扫描数据目录 | 纯本地列目录 |
| `src-tauri/src/log_files.rs:93-99` | `get_active_data_dir(app)` | 纯本地路径解析 |
| `src-tauri/src/log_files.rs:252-254` | `get_screenpipe_data_dir` → `screenpipe_core::paths::default_screenpipe_data_dir()`（`crates/screenpipe-core/src/paths.rs:12-22`，`$SCREENPIPE_DATA_DIR` 或 `~/.screenpipe`） | 纯本地 |
| `src-tauri/src/diagnostic_logs.rs:56/71/75,177,209-214` | 本地收集有限日志 + 本地确定性脱敏（`feedback_redact::redact_diagnostics_locally`） | 模块头明示不知道远端请求/用户/上传端点；纯本地 |
| `src-tauri/src/diagnostic_logs.rs:31-36` | `MAX_FILES=5`、`MAX_FILE_BYTES=100KB`、`MAX_BUNDLE_BYTES=256KB`、`MAX_REDACTED_BUNDLE_BYTES=512KB`、`REDACTION_TIMEOUT=75s` | 本地边界；无 `#[tauri::command]`，无网络 |
| `src-tauri/src/feedback_redact.rs:246` | `pub(crate) async fn redact_diagnostics_locally(text)` | 纯本地正则/结构化脱敏，被 `diagnostic_logs.rs:211` 使用 |
| `src-tauri/src/viewer.rs:367` | `reveal_in_default_browser(path)`：macOS `open -R`、Windows `explorer /select,` | 纯本地 OS 定位；现被 `components/onboarding/trust-disclosure.tsx:85-99` 用于**数据目录**（录制数据），不是日志目录 |
| `main.rs:1437-1444` | 日志写入：`RollingFileAppender`，按天轮转，`max_log_files(5)`，目录 = `get_screenpipe_data_dir` | 纯本地落盘 |

补充：`components/onboarding/trust-disclosure.tsx:62-69/85-99/135-141` 是唯一「打开文件夹」UI，但打开的是 data dir（录制目录）而非日志目录，且同文件 :80/:94 有 `posthog.capture`（待删遥测），不构成纯本地日志入口。

### 云依赖部分（归 T033 删除面）

| 位置 | 云依赖方式 |
|---|---|
| `components/share-logs-button.tsx:583` | `commands.startFeedbackUpload(request)`；请求含 chat 历史（:501-530）、完整 settings（:532-539）、`localStorage["console_logs"]` 末 50k 字符（:540-545）、附件、`analyticsId`（:572） |
| 同文件 `:143`/`:204-246`/`:596-597` | `feedback-upload-completed` 事件、「keep the app running while the video uploads」文案 |
| 同文件 `:263-315` | 「Last 5 min」本地 `/export` 生成视频（本地生成，随后进入云端附件） |
| `src-tauri/src/feedback_upload.rs:27,792-794` | `start_feedback_upload` 命令 + `feedback-upload-completed` 事件 |
| `feedback_upload.rs:559/571-610/647` | POST `{base_url}/api/logs` 取 signed URL → PUT → POST `/api/logs/confirm` |
| `feedback_upload.rs:248` | 复用 `log_files::get_log_files` 收集后上传 |
| `src-tauri/src/remote_support_logs.rs:35/274/403/597` + `main.rs:2576` | `DEFAULT_API_BASE="https://screenpipe.com"`、`SCREENPIPE_SUPPORT_API_URL`、打包上传、`spawn` 注册 |
| `components/settings/remote-support-logs-card.tsx:72/97/154-176` + `privacy-section.tsx:1743` | 远端支持日志开关卡（`remote-support-log-status` 事件） |
| `src-tauri/src/feedback_redact.rs:30/74/265/481/491` | Tinfoil enclave：`TinfoilConfig/TinfoilRedactor`、`cloud_redactor()`、`redact_pii_for_feedback`、enclave `pii.screenpipe.containers.tinfoil.dev` |
| **额外发现**：`app/overlay/page.tsx:277` 起、`components/onboarding/engine-startup.tsx:674` 起 | webview 直接向 `https://screenpipe.com`：POST `/api/logs` → PUT signedUrl → POST `/api/logs/confirm`，读取前 3 个日志文件各截断 50KB。**不在 T033 文件清单内**，同属云上传面，需 T033/T058 复核归属 |
| `settings/storage-section.tsx:139-186` | 仅显示数据目录路径 + Reset/Change；无打开/复制/导出按钮 |

`diagnostic_logs.rs` 本体无网络；其消费者多为测试或上述云上传路径。

## 2. ② CLI wrapper 依赖与发送实现

- `packages/cli/screenpipe/package.json`（`screenpipe@0.1.0`）：**无 `dependencies`、无 `devDependencies`**；只有 4 个平台 `optionalDependencies` 与 `scripts.postinstall`。
- **`posthog-js` 与 `@sentry/*` 均未声明**（N/A，不是 blocked）。
- 实际发送为手写 `node:https`：`lib/telemetry.js:9-11` 硬编码 `us.i.posthog.com`/`/capture/`；`:15-23` 禁用环境变量（`SCREENPIPE_DISABLE_TELEMETRY`、`SCREENPIPE_DISABLE_ANALYTICS`、`SCREENPIPE_TELEMETRY_DISABLED`、`SCREENPIPE_CLI_TELEMETRY_DISABLED`、`DO_NOT_TRACK`、`GITHUB_ACTIONS`、`CI`）；`:114-117` `--disable-telemetry`；`:199-226` `sendPostHogEvent`（1200ms 超时）。
- `lib/cli.js:15-17/21/48/67-68`：`cli_command_completed`（800ms）与启动事件。
- `scripts/postinstall.js:14-22/97-101`：安装期 `cli_install_npm`（3s 超时）。
- **无持久化、无队列、无重放**：即发即弃。

## 3. ② SDK 遥测持久化事实

- `packages/sdk/package.json`（`@screenpipe/sdk@0.4.3`）：**无 `dependencies`**；devDeps 仅 `@napi-rs/cli`、`@types/node`；optionalDeps 为 4 个 napi 平台包。`posthog-js`/`@sentry/*` 未声明（N/A）。
- `packages/sdk/tauri/rust/Cargo.toml`（`screenpipe-tauri@0.4.3`）：`reqwest 0.13`（json, rustls）；**无 `sentry` crate**，Sentry 为手写 DSN 解析 + reqwest POST。

### 存储位置与键名

- JS（Node/session）：**纯内存，无持久化键**。`session/telemetry-core.js` 的 `pending = []` 与 `seenErrors = new Set()`（会话内 `component|name|message` 去重）；`flush()` 只 `Promise.allSettled(pending)`。无 localStorage/sessionStorage/文件写入。
- Tauri webview：`tauri/index.js` ~:67-90 把 `userId/appName/release/telemetry` 经 `commands.identify` 交给 Rust 插件；无 webview 侧存储。
- Rust 插件 `tauri/rust/src/telemetry.rs`：**纯内存** —— `Telemetry { client, sentry, identity: RwLock<Identity>, initialized: AtomicBool, seen_errors: Mutex<HashSet<String>> }`（:187-193）、`Identity { enabled, distinct_id, app_name, release }`（:176-182）。无文件/SQLite/localStorage。
- Swift 桥接：`Sources/Screenpipe/ScreenpipeClient.swift` 的 `telemetryEnabled: Bool` 默认 `true`（:15-42/52-61）；`NodeJSONLineTransport.swift:228` 读取它；本身不落盘。

### 重放路径

**不存在队列/重放**。JS `pending` 只在 `dispose()` 时 `await telemetry.flush()`（`session/index.js` ~:514-516）等待在途请求；Rust 每次 `track` 用 `tokio::spawn` 发即发即弃、吞错误（`telemetry.rs:370-388`）。进程退出/网络失败即丢弃。

（`share-logs-button.tsx` 的 `localStorage` `machineId`（:188-193）与 `console_logs`（:542）是桌面反馈上传的数据来源，不是 SDK 遥测持久化。）

### 默认值与关闭开关

- 默认 **ON**。`session/telemetry.js` `resolveEnabled`：`optTelemetry === false` → `SCREENPIPE_SDK_TELEMETRY` falsy（`0/false/no/off`）→ `DO_NOT_TRACK` truthy → `SCREENPIPE_DISABLE_ANALYTICS` truthy → ON。`session/index.d.ts:135-156` 文档同。Rust `telemetry.rs:52-66` `resolve_enabled` 顺序相同。
- 事件面：`telemetry-core.js` `POSTHOG_FORWARD` 白名单 `recording_started/stopped/paused/resumed/permissions_changed` → `sdk_*`；错误走 Sentry（会话内去重）+ `sdk_error`（不含 message）。

## 4. 未确认 / 附注

- **blocked：0**。要求核实的版本/键名/存储位置/重放/默认值/关闭变量均有直接源码证据。
- 附带未展开：`feedback_upload.rs:559` 的 `{base_url}` 具体来源未追踪（端点路径已确认）；`app/overlay/page.tsx` 与 `components/onboarding/engine-startup.tsx` 的云上传面不在 T033 清单，建议 T033/T058 复核归属。

## 5. 对后续任务的直接影响

- **T033**：既然无现成纯本地日志入口，`share-logs-button.tsx` 删除上传路径后如无剩余功能，应按「删除即删尽」整体删除其入口（`feedback-section.tsx:64`、`feedback-dialog.tsx:25` 的嵌入点一并处理），**不新增**打开日志目录/复制路径按钮——「不新增 export/上传替代」优先于 T033 括注里的可选做法。该取舍需 T011 汇总时确认。
- **T058**：`app/overlay/page.tsx` 与 `components/onboarding/engine-startup.tsx` 的 `/api/logs` 直传路径必须纳入删除面复核（T032–T034 未列出）。
- **T012/T013**：CLI 与 SDK 无第三方遥测依赖，删除调用点后无需 `bun install` 变更；但 SDK Rust 桥接 `telemetry.rs` 的签名删除仍属破坏性变更。