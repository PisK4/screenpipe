# 调查：通用连接管理职责归位

日期：2026-11-28。基线 `f1e5b81c052977d53b0252209e8bb44f26bb3eb7`，父文件 2952 行。仅本地源码/Git，不查 Screenpipe 活动、真实数据、凭据或外部服务。

## 边界与维护收益

`connections_api.rs` 371–689 连续 319 行，从 MCP-OAuth provider 表的 doc comment 起至 router 前的尾空行。五个 handler 列举/读取/保存/断开/测试通用连接；四个 MCP-OAuth 符号只为列表归一连接状态。归入一个私有 `management` Module 可集中维护，不引入新 Interface、wrapper、trait、运行分支或依赖，也不声称 Depth 改善。

| 符号 | 原定义行 | 块外引用 | 目标 |
|---|---|---|---|
| MCP_OAUTH_PROVIDER_URLS | 380 | 无 | 私有 |
| normalize_mcp_url | 394 | 无 | 私有 |
| connector_id_for_mcp_url | 401 | 父测试 805/810/814/819/826/827 | pub(super)，cfg(test) 导入 |
| mcp_oauth_connected_ids | 413 | 无，list_connections 内调用 | 私有 |
| list_connections | 450 | 父 router 713 | pub(super) |
| get_connection | 595 | 父 router 781 | pub(super) |
| connect_integration | 641 | 父 router 786/787（PUT/POST 别名） | pub(super) |
| disconnect_integration | 657 | 父 router 788 | pub(super) |
| test_connection | 672 | 父 router 790 | pub(super) |

五个 handler 没有父测试按名调用，测试从 router 请求；connector helper 是唯一需父测试条件导入的名字。其余三个辅助私有。

父新增七行（含尾空行）：私有 mod、五 handler 的三行 use、两行 cfg(test) helper use。父 2952−319+7=2640；子标准 header 四行 + use super::* 两行 + 正文去一尾空行 318 行=324。机械逆变换恢复尾空行、六处可见性和父接线，逐字节还原基线；router 从 690 开始的完整后缀不变。

## 类型、导入与调用方

- ConnectRequest（300–303）被既有 instances.rs 使用；TestRequest（305–308）虽只供本片 handler，仍留父共享类型区以保持连续最小边界。Slack/Telegram/WhatsApp 请求体与 Browser pairing 状态亦原位。
- 原 import 不调整。子经 use super::* 获得 ConnectionsState、State/Path/Json、StatusCode、json/Value、SecretStore/Arc 等；format_browser_description/is_native_calendar_available 由父现有私有导入获得，旧子模块不改。
- `server.rs` 1218/1224 使用两个 Shared 类型，1243 调 connections_api::router；旧公共路径保持。
- 当前 browser_pairing.rs 与父 tests 直接构造共享配对类型，属于剩余职责，不能顺手迁移。

## 查询依据

在当前源码而非旧 specs/manifest 上执行定点查询：

```text
rg -n 'MCP_OAUTH_PROVIDER_URLS|normalize_mcp_url|connector_id_for_mcp_url|mcp_oauth_connected_ids|list_connections\(|get_connection\(|connect_integration\(|disconnect_integration\(|test_connection\(' crates/screenpipe-engine/src/connections_api.rs crates/screenpipe-engine/src/connections_api crates/screenpipe-engine/tests
rg -n 'connections_api::|connections_api\{' crates apps packages -g '*.rs' -g '*.ts' -g '*.tsx' -g '!**/gen/**' -g '!**/node_modules/**'
```

## 回归覆盖与限制

沿用 connections_api:: 的四模块 99 项全名：tests 86、calendar_error_response_tests 6、gcal_merge_tests 4、mcp_oauth_connector_tests 3。URL helper 两测试直接覆盖已知 provider/尾斜杠与未知值；enrichment 测试仅模拟算法片段，不直接执行读取/反查 helper。connections_lists_ics_calendar_when_feed_enabled 与 connection_reads_deduplicate_hybrid_named_instances 经合成 router 验证列表/详情相关行为，不等于五 handler 完整 CRUD/上游 Test 或真实 MCP store/Keychain 验收。

完整固定 inventory 覆盖所有 crates、原生 src、Cargo/依赖，并保护此前 specs 与 refactoring 证据；本片不改 126 runner/manifest/log。运行环境沿用其已核 sandbox_profile AST，ROOT 绑定本片，端口 4266；真实服务/录制/凭据、App/native、多平台和性能均不运行。
