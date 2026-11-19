# Data Model: 本地个人产品切割 — 删除对象、保留实体与解析规则

本文件只描述本轮涉及的持久状态处置与验证规则；不是产品数据库 schema 的完整说明。字段名以 `ae90fc63d` 的序列化名为准，实施时按当时基线复核。

## 1. 删除的持久状态（从类型中移除）

| 对象 | 来源 | 处置 |
|---|---|---|
| `analyticsEnabled` / `analyticsId`、PostHog/Sentry SDK 缓存键 | `crates/screenpipe-config/src/recording.rs`、WebView localStorage | 字段删除；旧值被宽读忽略；SDK 依赖与初始化删除；残留键最多是无用数据，不再被读取 |
| `remoteControlPolicy` / `remoteControlPreferences`、旧 flag/公告缓存 | `store.rs`、`lib/desktop-remote-control.ts` | 字段与消费代码删除；旧快照被忽略；不做"迁移为本地默认" |
| `user` 容器内的商业状态（subscription/entitlement/credits/usage/allowance、trial/paywall 标记） | `store.rs`、`activity_history.rs`、前端 | **逐字段**处置：退休产品状态字段与其判定代码删除，旧值被忽略、不自动补生成、不重放；`user` 容器本身及仍被本地保留功能读取的字段（`token`、`id` 等，消费者如 `auth_token.rs`、更新通道、Workflow、OAuth）保留，删除前逐项清点并记录消费者 |
| `SettingsStore.extra` 中的 `activitiesQuotaPause`、顶层 `device_id` 等共享字段 | `activity_history.rs`（键常量）、`store.rs`（`device_id` 顶层字段）、`data_sync.rs`/`sync.rs` | `activitiesQuotaPause` 随 U7 删除读写；`device_id` 是顶层字段而非 `user` 子字段，被同步模块读取到 U9，按消费者复核后再决定删除或保留，并在 `acceptance.md` 记录用途 |
| 客服请求状态、反馈任务 job/receipt | `remote_support_logs.rs`、`feedback_upload.rs` | 模块与状态整体删除；旧值被忽略 |
| acquisition pending（request_id/verifier/grant/claimed） | `acquisition_handoff.rs`、SecretStore | 模块删除；无 tombstone；旧值被忽略 |
| 企业托管状态（`enterprise.json`、host identity、install metadata、策略、托管设置、设备配置、上传/覆盖/心跳、截图交付、恢复） | `app_mode.rs`、`enterprise/*`、`enterprise_sync.rs` | 模块与文件读取整体删除；磁盘残留无效果 |
| 同步状态（设备列表、内容/凭据/记忆/Pipe 同步队列、云搜索会话、归档状态、SSH 目标；共享凭据字段按消费者保留） | `data_sync.rs`、`sync.rs`、engine 路由、core sync 模块、`remote_sync.rs` | 模块、路由与字段删除；旧队列被忽略，无重放；删除共享凭据字段前确认 `auth_token.rs`/更新通道/OAuth 的消费者 |

## 2. 保留的本地实体（原样保留）

| 实体 | 位置 | 说明 |
|---|---|---|
| 录制帧数据、音频、媒体文件 | `~/.screenpipe` 子目录、媒体 store | 不删除、不移动；正常录制追加不受影响 |
| SQLite 数据库 | `~/.screenpipe` 数据目录 | 单 writer 语义不变；删除面不得引入第二个 writer |
| 本地日志/诊断/health/panic 记录 | 本地文件与 `/health` | 保留；大小/轮转/隐私约束不放宽 |
| 仍被使用的 Settings 字段（录制、过滤、Provider、UI、快捷键等） | `store.rs`、配置 | 保留语义；旧快照加载后其余字段照常生效 |
| 用户 Provider 密钥、Connector/Composio 授权 | SecretStore | 保留；第三方认证与费用限额不受本批影响 |
| 本地 memories/pipes/connections 存储 | SQLite/本地文件 | 保留；只删除其同步接入 |
| 本地通知状态 | 本地 `/notify` | 保留；删除远端公告/实验来源 |
| 数据目录与标识 | `~/.screenpipe`、`screenpi.pe` | 不改变 |

## 3. 解析规则（宽读、无迁移、无 tombstone）

- **宽读**：反序列化不得使用 `deny_unknown_fields`；旧 store、`.last-good`、`.last-good.prev` 与损坏回退路径都必须能加载含已删字段的文件。若现状不符，先恢复宽读再删字段。
- **无迁移**：不实现字段映射、不写退休标记、不写 tombstone、不做一次性清理，也不写键过滤代码。`SettingsStore.extra` 为 `#[serde(flatten)]` 且在保存时整体序列化，已删键可能残留在 `extra` 或被重新写出；删除后无人读取旧字段，键是否消失不是验收项。
- **恢复路径**：`normal` / `missing` / `corrupt` / `last-good` / `prev` 五种加载路径都要验证"加载成功且行为不变"；不验证"迁移到某个状态"（没有迁移）。
- **失败处理**：旧文件加载失败属阻塞缺陷，按缺陷修复（宽读），不得用迁移脚本或跳过加载来绕过。
- **不变量**：不删除/改写用户文件；不把旧字段值重新接入任何发送、门禁或同步；不以清空目录模拟回退。

## 4. DestinationClass（验收用网络目的地分类，不是产品配置）

| 类别 | 示例 | 本轮期望 |
|---|---|---|
| 禁止：统计/崩溃 | PostHog capture/identify/flag、Sentry（桌面/engine/SDK/MCP）、attribution | 请求尝试/后台注册/重放 0，待发队列 0 |
| 禁止：官方日志/反馈 | `log-requests`、`/api/logs`、签名 URL/PUT/confirm、Tinfoil/enclave | 0 |
| 禁止：商业门禁 | `/api/user` usage/entitlement/credits、checkout、referral | 0 |
| 禁止：企业托管 | 企业策略/心跳/上传/截图/恢复、`enterprise.json` 相关端点 | 0 |
| 禁止：账号同步 | 内容/凭据/记忆/Pipe 同步、云搜索/Cloud MCP、归档、SSH/SFTP | 0 |
| 允许：BYOK | 用户所选 LLM Provider | 按用户配置出现；可分类 |
| 允许：Connector/Composio | 授权数据源、Composio | 按原合同 |
| 允许：认证 | 数据源 OAuth/API 认证 | 按原合同；不夹带内容/凭据 |
| 范围外 | 更新通道、其他批次尚未处理的外呼 | 只分类，不据此判本批失败或宣称全仓零外发 |
| 阻断/未知 | 被防火墙/DNS/离线阻断的尝试 | 记 blocked，不记"已退役"或"零请求" |

## 5. 验证规则

- 在临时目录复制的旧数据目录 fixture 上：新版本启动、录制、查询成功；既有 SQLite 记录与媒体未被删除或破坏（正常追加写入除外）；旧字段被忽略且无消费者（不检查键是否被删除）；SQLite 完整性检查通过。
- 已删功能的旧残留（开关、token、策略、pause、claim、企业配置、同步队列）在任何加载路径下都不产生请求、后台注册或重放。
- 保留实体（本地存储、诊断、Provider、Connector、通知）在删除后回归通过。
- 网络证据按接收方、用途、数据范围分类；不以全域封堵或零网络代替发送器退役。
