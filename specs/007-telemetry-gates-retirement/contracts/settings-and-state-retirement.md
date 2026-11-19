# Contract: Settings 与旧状态处置（无迁移）

**版本**: 007 规划合同 · **基线**: `ae90fc63d` · **范围**: 批次① + S07 + S01–S08

## 1. 字段处置

| 字段/位置 | 基线类型与默认 | 目标语义 | 旧文件行为 |
|---|---|---|---|
| `Settings.recording.analyticsEnabled` | bool，默认 `true` | 字段删除；无任何发送/门禁消费者 | 宽读忽略；无消费者；不承诺保存后删除 |
| `Settings.recording.analyticsId` | string，默认空 | 字段删除；不再被任何身份/诊断链读取 | 宽读忽略；无消费者；不承诺保存后删除 |
| `Settings.remoteControlPolicy` | object | 字段与解析/覆盖代码删除 | 宽读忽略（该键本就不在类型里，存于 `extra`）；不覆盖本地设置 |
| `Settings.remoteControlPreferences` | object | 字段删除；无"迁移为本地默认"逻辑 | 宽读忽略；键可残留在 `extra`；用户其余设置按原样生效 |
| `Settings.extra.activitiesQuotaPause` | object/string | 字段与读写代码删除 | 宽读忽略；不阻止历史/查询 |
| user 容器内的商业状态：entitlement/credits/usage/allowance、trial/paywall 标记 | Settings/SecretStore/前端 | **逐字段**：退休状态字段与判定代码删除；`user` 容器及仍被本地保留功能读取的字段（`token`、`id` 等）保留并记录消费者；顶层 `device_id` 不在 `user` 内，按同步消费者复核 | 宽读忽略；不触发任何请求；共享字段不得连带删除 |
| 客服请求状态、反馈任务 job/receipt | `remote_support_logs.rs`、`feedback_upload.rs` | 模块与状态删除 | 宽读忽略 |
| acquisition pending（request_id/verifier/grant/claimed） | `acquisition_handoff.rs`/SecretStore | 模块删除；无 tombstone | 宽读忽略；不 cancel、不重放 |
| 企业配置状态（托管标志、host identity、install metadata、策略、托管设置、设备配置） | `app_mode.rs`、`enterprise/*` | 模块与文件读取删除 | 磁盘残留无效果 |
| 同步状态（设备列表、同步队列、云搜索会话、归档、SSH 目标；共享凭据字段按消费者保留） | `data_sync.rs`、`sync.rs`、engine、core、connect | 模块、路由与字段删除；删除前确认 `auth_token.rs`/更新通道/OAuth 的凭据消费者 | 宽读忽略；无重放 |
| WebView localStorage 中的 analytics/flag 缓存键 | 前端 | 相关模块删除；不写清理代码 | 残留键无人读取 |

## 2. 宽读与恢复

1. 反序列化**不得**使用 `deny_unknown_fields`；旧 store、`.last-good`、`.last-good.prev`、损坏回退路径都必须能加载含已删字段的文件。若现状不符，先恢复宽读再删字段（属删除的前置修复）。
2. `SettingsStore.extra` 是 `#[serde(flatten)]`，`save()` 序列化整个对象，因此已删键可能残留在 `extra` 或被写到新的位置；验收只要求"加载成功、无消费者、无请求、无后台注册"，**不要求键消失**，也不写键过滤/清理代码。不得删除整个 `extra`（它承载前端写入的合法字段）。
3. `normal` / `missing` / `corrupt` / `last-good` / `prev` 五种路径的验收标准是"加载成功且行为不变"；不存在"迁移到某个状态"的验收项（没有迁移）。
4. 加载失败属阻塞缺陷；不得用迁移脚本、跳过加载或重置文件绕过。

## 3. 不变量

- 不写迁移函数、不写退休标记、不写 tombstone、不做一次性清理或"整理"。
- 不删除、不移动、不破坏用户 `~/.screenpipe` 下既有的录制、SQLite 记录、媒体、日志与凭据；不引入清空、重置或搬迁逻辑；正常追加写入不受影响；不改 bundle identifier `screenpi.pe`。
- 不把旧字段值重新接入任何发送、门禁或同步；不以清空目录模拟回退。
- 不把"本机功能已删除"写成"云端数据已删除"；旧云端副本责任不在本机，也不为它保留任何自动外发。
- 保留字段（录制、过滤、Provider、UI、快捷键等）语义不变；删除面不得顺带改写它们。

## 4. 验收挂钩

- 临时目录复制的旧数据目录 fixture：含旧字段 store 与 last-good/prev、已有 SQLite/媒体。
- 启动、录制、查询成功；既有记录与媒体未被删除或破坏（正常追加写入除外）；旧字段被忽略且无消费者，无请求、无后台注册、无重放；不检查键是否被删除。
- 保留设置在删除后照常生效（设置读写回归）。
- 证据写入 `acceptance.md`；未测路径标 not-run。
