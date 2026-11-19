# Quickstart: 验证本地个人产品切割结果

本指南只描述如何验证，不包含实现代码。精确命令以实施时的仓库脚本为准；原生检查必须使用 `apps/screenpipe-app-tauri` 的官方队列入口。

## 1. 前置条件

- 仓库根：`/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe`。
- Bun、Cargo、Node 按仓库既有安装；原生构建队列与 sccache 可用。队列不可用时，原生检查记 blocked，不裸跑 Tauri/Cargo。
- 不读取真实用户录制、凭据或配置；所有 fixture 在临时目录构造（包含"旧数据目录副本"场景）。
- 网络验证准备离线环境、可控 DNS/防火墙或包捕获权限；不可用时记 not-run/blocked。

## 2. 基线检查

```bash
# 确认基线与工作区（不 stage、不清理他人改动）
git rev-parse HEAD
git status --short

# 代码清单：剩余命中必须分类
rg -n "posthog|Sentry|analytics::capture|capture_event|qualified_value|log-requests|download-handoff|api/logs|Tinfoil|referral|checkout|entitlement|credits|enterprise_sync|enterprise\.json|data_sync|sync_api|remote_sync|search-synced|synced-devices|remoteControlPolicy" \
  apps/screenpipe-app-tauri crates packages
```

预期：剩余命中只属于"本地保留""范围外（网关/其他批次）""文档/测试"；每条例外写入 `acceptance.md`。

## 3. 前端（浏览器 mock）

```bash
( cd apps/screenpipe-app-tauri && bun run dev:web )          # 浏览器 mock + HMR
( cd apps/screenpipe-app-tauri && bun run test )             # Vitest + Bun 测试
( cd apps/screenpipe-app-tauri && bun run typecheck )
```

验证：冷启动、设置、引导、时间线、Chat、通知；旧 analytics/商业状态 fixture；确认无 PostHog/flag/identify/Sentry/usage/referral 调用，页面行为不变；确认不存在登录、升级、同步、企业/托管入口。

## 4. 原生（官方队列）

```bash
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

过滤器命中 0 项时，改跑相邻模块过滤或整包原生测试，并记录实际命令与计数；0 项不记为通过。

真实 App E2E 用本地版构建（命令以 `apps/screenpipe-app-tauri/README.md` 与 `docs/macos-dev-builds.md` 为准）：

```bash
( cd apps/screenpipe-app-tauri && SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run build:tauri:e2e )
```

验证：启动/panic/health；旧 store 正常/last-good/prev 宽读；旧客服/反馈/acquisition/策略/企业/同步残留无请求；无账号冷启动可录制与查询。断言英文文案的 E2E 需固定语言 fixture。

## 5. 独立入口

```bash
cargo test -p screenpipe-engine
cargo test -p screenpipe-config
cargo test -p screenpipe-core
cargo test -p screenpipe-connect

bun test packages/cli/screenpipe/lib

( cd packages/sdk && bun run test && bun run test:rust )   # bun run test 实际调用 Node --test
( cd packages/screenpipe-mcp && bun run test && bun run typecheck )  # Vitest
```

验证：engine/CLI 无 PostHog/Sentry/资源上报；wrapper 无开始/完成/安装统计；SDK 旧 `telemetry:true` 无发送但录制/权限/错误正常；MCP 无 Sentry、无同步/设备工具，工具错误/认证正常。

## 6. 场景矩阵

按 [contracts/network-acceptance-matrix.md](contracts/network-acceptance-matrix.md) 运行：

| 场景 | 关键 fixture | 期望 |
|---|---|---|
| 全新安装 | 空数据目录、无 token | 无登录/激活/试用/额度流程；禁止目的地 0；录制→历史→查询→BYOK Chat 可用 |
| 旧遥测残留 | 旧 `analyticsEnabled`/analyticsId/SDK 键 | 宽读忽略；0 请求；无重放 |
| 旧商业/策略残留 | 旧 token/pause/`remoteControlPolicy`/flag 缓存 | 0 请求；不覆盖本地设置；本地能力可用 |
| 旧企业残留 | `enterprise.json`、license/ingest 环境变量、托管设置 | 无企业请求/策略/心跳/上传；设置页无企业入口 |
| 旧同步残留 | 旧 token、设备列表、队列、归档状态 | 无同步/归档/SSH 请求；路由/MCP 工具不存在 |
| 旧数据目录 | 旧字段 store、last-good/prev、已有 SQLite/媒体 | 加载成功；既有记录与媒体未被删除或破坏（正常追加除外）；录制与查询可用 |
| 网络阻断 | 阻断官方域 | 记 blocked；不写"已删除" |

## 7. 本地数据完整性

在临时目录复制一份旧数据目录（含 SQLite、媒体、日志与旧字段 store）。应用正常运行会追加写入（新录制、索引、日志），因此验收口径是"既有记录与媒体未被删除或破坏"，不是"目录字节不变"：

1. 记录既有文件清单、既有媒体文件哈希与 SQLite 完整性基线。
2. 用切割后的版本启动、录制、查询、退出。
3. 复核：既有文件仍在；既有媒体哈希不变；既有历史仍可查询；SQLite `PRAGMA integrity_check` 通过；新增写入属正常。store 中已删字段**不做删除断言**：旧键可能残留在 `extra` 并被回写，只要无消费者即可。
4. 检查 PII 释放、暂停/过滤、SecretStore、API/LAN 认证、单 writer、低盘与完整性保护仍生效。
5. 持久写入与热路径（宪章 II）：注入后台处理失败、模拟积压/慢 IO、重启恢复，确认已授权录制持续写入、不被拒绝或丢弃；记录受影响路径的 CPU/内存/写入量与测量方法。无法注入或测量时记 blocked，不用"保护不变"代替。

## 8. 失败与阻塞

- 测试过滤器运行 0 项不算覆盖通过；检查输出中的测试数量并记录。
- 旧配置加载失败：按缺陷修复宽读，不得用迁移脚本或清空目录绕过。
- 原生队列/sccache 不可用：停止并记 blocked，不用裸 Cargo/Tauri。
- Windows/Linux 无官方环境：静态核对 + not-run/blocked。
- 只封域名得到网络错误：不能作为删除证据；保留请求尝试与最终目标说明。
- 更新通道与其他批次请求标为范围外，不据此判本批失败，也不宣称全仓零外发。

## 9. 收尾

- 在 `acceptance.md` 记录代码 SHA、相关未提交 diff、命令、退出状态、fixture、证据位置与限制。
- 保留 failed/blocked/not-run；任务勾选、analyze、Converged 不能替代本地 eval。
- 未获得用户明确授权前，不提交、不推送、不发布。
