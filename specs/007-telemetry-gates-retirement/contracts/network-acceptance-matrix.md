# Contract: 网络验收矩阵

**目的**: 区分"本轮删除的外发"与"用户授权的任务外呼"，并保留请求尝试/被阻断的真实状态。验收不是"全仓零网络"。

## 1. 目的分类

| 类别 | 典型入口 | 本轮要求 | 证据 |
|---|---|---|---|
| 禁止：统计/归因 | PostHog capture/identify/flag、attribution | 请求尝试、后台注册、重放均为 0；无待发队列 | 代码清单 + 测试 + 运行时捕获 |
| 禁止：崩溃 | Sentry（桌面/engine/SDK/MCP） | 0 | 同上 |
| 禁止：官方日志/反馈 | `log-requests`、`/api/logs`、签名 URL/PUT/confirm、Tinfoil | 0 | 本地检查 + 运行时捕获 |
| 禁止：商业门禁 | `/api/user` usage/entitlement/credits、checkout、referral | 0 | 前端/原生测试 + 运行时捕获 |
| 禁止：企业托管 | 企业策略/心跳/上传/截图/恢复、`enterprise.json` 相关端点 | 0 | 企业 fixture + 运行时捕获 |
| 禁止：账号同步 | 内容/凭据/记忆/Pipe 同步、云搜索/Cloud MCP、归档、SSH/SFTP | 0 | 同步 fixture + 运行时捕获 |
| 允许：BYOK | 用户所选 LLM Provider | 按用户配置出现；不因本批改路由 | 单独分类，不混入禁止白名单 |
| 允许：Connector/Composio | 授权数据源、Composio | 按原合同；本批不改 | 单独分类 |
| 允许：认证 | 数据源 OAuth/API 认证 | 按原合同；不夹带内容/凭据 | 单独分类 |
| 范围外 | 更新通道、其他批次尚未处理的外呼 | 只分类，不据此判本批失败或宣称全仓零外发 | 单独记录 |
| 阻断/未知 | 被防火墙、DNS、离线阻断的尝试 | 记 blocked；不能写成"已删除"或"零请求" | 捕获/日志/环境说明 |

## 2. 场景矩阵

| 场景 | 入口 | 旧状态 | 期望 |
|---|---|---|---|
| 全新 | 桌面本地版、engine、CLI、SDK、MCP | 无 | 禁止目的地 0；本地功能通过 |
| 旧遥测残留 | 同上 | `analyticsEnabled=true`、旧 analyticsId、SDK 缓存键 | 禁止目的地 0；宽读忽略；无重放 |
| 旧商业/策略残留 | 桌面 | 旧 token、pause、`remoteControlPolicy`、flag 缓存 | 禁止目的地 0；不覆盖本地设置 |
| 旧企业残留 | 桌面 | `enterprise.json`、license/ingest 环境变量、托管设置 | 无企业请求/策略/心跳/上传 |
| 旧同步残留 | 桌面、engine、MCP | 旧 token、设备列表、队列、归档状态 | 无同步/归档/SSH 请求；工具/路由不存在 |
| 离线重启 | 全部 | 旧任务残留 | 恢复联网不补发；本地错误记录 |
| 旧数据目录 | 桌面 | 旧字段 store、last-good/prev、已有 SQLite/媒体 | 加载成功、既有记录与媒体保留可查询（正常追加除外）、旧字段被忽略 |
| 平台 | macOS 本地版；Windows/Linux 仅静态 | — | 无官方队列时 blocked/not-run |

### 2.1 生命周期执行项（T046/T062/T063）

在上述数据场景之外，逐项记录适用的生命周期事件；不要求所有入口与事件做无意义的全组合。不适用时说明原因，不能用冷启动结果代替其他适用事件。

| 事件 | 适用入口 | 操作与期望 |
|---|---|---|
| 启动、聚焦、休眠恢复、退出 | 桌面本地版；engine 的启动/退出及适用的恢复路径 | 带旧字段/任务残留执行；各事件禁止请求尝试、后台注册、重放均为 0；保留的本地录制/诊断正常 |
| 离线运行后恢复联网 | 桌面、engine、CLI、SDK、MCP 的适用宿主 | 离线启动或重启后恢复联网；旧队列不补发，本地错误保留，已授权录制持续 |
| 旧引导步骤恢复、界面重复挂载 | 桌面 WebView | 从旧账号/trial 步骤恢复，重复进入相关页面；无商业请求、无退役订阅/定时器，权限引导与本地上下文显示正常 |
| 宿主生命周期、工具失败与关闭 | SDK Node/Tauri 宿主、MCP stdio/HTTP、CLI | 触发适用的录制生命周期或工具/命令失败后关闭；无统计/崩溃外发，结构化错误、退出码/信号与清理保持既有合同 |

每项证据记录入口、数据场景、事件、进程、代码版本、操作/命令、请求尝试/后台注册/重放结果及本地行为。T046 在 U7 边界复验 T031 的 usage 请求；T063 负责完整首启，T062 汇总全轮网络结果。尚未实施的企业/同步内容按阶段边界记录，不能提前写成整轮零外发。

## 3. 证据分层

1. **代码级**：`rg` 清单（`posthog`、`Sentry`、`capture_event`、`qualified_value`、`log-requests`、`download-handoff`、`Tinfoil`、`referral`、`checkout`、`entitlement`、`enterprise_sync`、`enterprise.json`、`data_sync`、`remote_sync`、`search-synced`、`synced-devices`）与单元/集成断言。
2. **受控端点**：可配置 base 的链路指向本机 sink；断言请求数 0。硬编码端点用第 3 层。
3. **运行时**：合成 fixture 下运行本地版/独立包，用包捕获、DNS 日志或出口日志按目的地/用途分类；记录产生连接的进程归属（PID/可执行文件/启动参数）与受控 transport/调度断言。TLS 包捕获只能证明"有连接到某目的地"，不能单独证明用途、载荷或零请求。需要权限或工具不可用时记 not-run/blocked。
4. **本地诊断**：保留的 `/health`、last-panic、诊断文件单独验证，不因网络阻断失败。

## 4. 判定规则

- 只有"发送器/任务已删除 + 受控端点 0 请求 + 运行时禁止目的地 0 请求尝试/0 后台注册/0 重放"同时具备，才能写 passed。
- 只封域名得到网络错误 → blocked，不写"已删除"。
- 只看到 loopback/本地代理第一跳 → 不足以证明最终目标。
- 允许的 BYOK/Connector/Composio 请求出现，不等于本批失败；必须按用途分类。
- 更新通道与其他批次请求标为范围外，不能因本批通过就宣称全仓无外发。

## 5. 最小运行命令（实施时按环境调整）

```bash
# 代码级
rg -n "posthog|Sentry|analytics::capture|capture_event|qualified_value|log-requests|download-handoff|api/logs|Tinfoil|referral|checkout|entitlement|credits|enterprise_sync|enterprise\.json|data_sync|sync_api|remote_sync|search-synced|synced-devices" \
  apps/screenpipe-app-tauri crates packages

# 包测试（每条从仓库根独立执行）
( cd apps/screenpipe-app-tauri && bun run test && bun run typecheck )
cargo test -p screenpipe-engine && cargo test -p screenpipe-config
cargo test -p screenpipe-core && cargo test -p screenpipe-connect
( cd packages/sdk && bun run test && bun run test:rust )
( cd packages/screenpipe-mcp && bun run test && bun run typecheck )
bun test packages/cli/screenpipe/lib

# 原生（官方队列；每条过滤器单独运行，命中 0 项时改跑整包并记录）
( cd apps/screenpipe-app-tauri && bun run test:tauri analytics )
( cd apps/screenpipe-app-tauri && bun run test:tauri acquisition_handoff )
( cd apps/screenpipe-app-tauri && bun run test:tauri remote_support_logs )
( cd apps/screenpipe-app-tauri && bun run test:tauri feedback )
( cd apps/screenpipe-app-tauri && bun run test:tauri store )
( cd apps/screenpipe-app-tauri && bun run test:tauri activity_history )
( cd apps/screenpipe-app-tauri && bun run test:tauri storage_migration )
( cd apps/screenpipe-app-tauri && bun run test:tauri search_only )
( cd apps/screenpipe-app-tauri && bun run test:tauri first_run_summary )
( cd apps/screenpipe-app-tauri && bun run test:tauri recording )
( cd apps/screenpipe-app-tauri && bun run test:tauri notifications )
( cd apps/screenpipe-app-tauri && bun run test:tauri enterprise )
( cd apps/screenpipe-app-tauri && bun run test:tauri data_sync )
( cd apps/screenpipe-app-tauri && bun run test:tauri sync )
```

运行时捕获为人工/受控步骤，不写入自动 CI；命令、权限、pcap 位置与限制记入 `acceptance.md`。
