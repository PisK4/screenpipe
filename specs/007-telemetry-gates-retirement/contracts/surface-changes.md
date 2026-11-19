# Contract: 对外接口的破坏性变更与调用方更新

**范围**: CLI、配置、SDK、MCP、Tauri 命令/事件、本地 HTTP 与设置 UI。**原则**: 删除即删尽——不保留 no-op、`retired` 错误占位、deprecated 参数或兼容窗口；破坏性变更同步更新绑定、类型、README、帮助文本与测试，并写入发布说明。

## 1. CLI / 配置

| 接口 | 基线 | 目标 |
|---|---|---|
| `--disable-telemetry` | 关闭统计 | 删除；旧脚本带该标志会报未知参数（破坏性变更，记录在案） |
| `Settings.recording.analytics_enabled` | 默认 true，控制发送 | 字段删除；旧配置宽读忽略 |
| 启动横幅/`--help` 遥测文案 | 显示 telemetry 状态 | 删除；不出现任何遥测开关 |
| `SCREENPIPE_DISABLE_TELEMETRY` 等环境变量 | 多发送方共享 | 无消费者；设置后无副作用 |

## 2. SDK

| 接口 | 基线 | 目标 |
|---|---|---|
| `telemetry: true/false` 选项 | 默认 true，false 关闭 | 实现与文档删除；JS 运行时多余属性天然忽略 |
| `SCREENPIPE_SDK_TELEMETRY`、`DO_NOT_TRACK` 等 | opt-out | 无消费者；无副作用 |
| `telemetry-core`/Node/Tauri transport | 发送 PostHog/Sentry | 模块与依赖删除 |
| Rust Tauri 桥接 `telemetry.rs` | Sentry | 删除；签名变更属破坏性变更，写入发布说明 |
| 录制/暂停/权限/错误合同 | 既有 | 不变 |

## 3. MCP

| 接口 | 基线 | 目标 |
|---|---|---|
| stdio/HTTP 启动 | 初始化 Sentry | 不初始化；无 Sentry 依赖与请求 |
| `SCREENPIPE_MCP_SENTRY_DISABLED`、`SENTRY_DISABLED` 等 | 关闭发送 | 无消费者；无副作用 |
| 同步/设备类工具（`search-synced-content`、`synced-devices` 等，注册名） | 访问同步数据 | 工具与测试删除；旧客户端得到"工具不存在" |
| 工具错误/本地日志/认证/查询范围 | 既有 | 不变；结构化错误保留 |

## 4. Tauri 命令与事件

| 接口 | 基线 | 目标 |
|---|---|---|
| `is_telemetry_disabled_by_env` 及 analytics/consent/attribution 命令 | 原生统计 | 删除；**不保留** no-op 或固定返回值 |
| `start_feedback_upload`、反馈/客服相关命令与事件 | 远端上传/状态 | 删除命令与事件；无占位 |
| 同步/企业相关命令与事件 | 同步/托管 | 删除 |
| `remote-support-log-status`、`feedback-upload-completed` | 事件 | 删除；UI 同步移除 |
| 本地 `/health`、`/notify`、`store://change` | 本地底座 | 保留原合同 |
| `lib/utils/tauri.ts` 生成绑定 | 由 src-tauri 生成 | 与删除同步再生成；前端调用点一并更新 |

## 5. 本地 HTTP

| 接口 | 基线 | 目标 |
|---|---|---|
| `/internal/telemetry/*` | 内部统计 | 路由删除 |
| `/sync/*`、`/data-sync/*`、`/archive/*` | 账号同步/归档 | 路由与状态删除；请求返回不存在 |
| `/health`、搜索、时间线、本地 memories/pipes/connections | 本地底座 | 保留；字段与语义不变 |
| `/notify` | 本地通知 | 保留；远端公告/实验来源删除 |

## 6. 设置 UI

- 删除：遥测/隐私开关中的统计分支、账号/登录、订阅/升级/邀请、同步、云 MCP 配置、企业/托管设置页。
- 保留：录制、过滤、PII、API key、权限、Provider（BYOK）、Connector、本地帮助与权限引导。
- 删除的页面/入口必须在路由与导航中同步移除，不留下指向空页面的链接。

## 7. 兼容验收

- 删除后 `bun run typecheck`、各包测试与构建通过；绑定与前端一致。
- 旧标志/选项/环境变量不产生请求；`rg` 清单无残留消费者。
- 破坏性变更（CLI 参数、MCP 工具、Rust SDK 签名）在发布说明中列出。
- 保留面（录制、暂停、权限、错误、health、通知、BYOK、Connector）回归通过。
