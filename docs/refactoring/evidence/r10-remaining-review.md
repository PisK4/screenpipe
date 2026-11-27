# R10 connections_api.rs 剩余职责复核

- **日期**：2026-11-28。
- **代码基线**：`3756730b43fa1bd623979cd7dd7698490cd93400`（本地 Master-2，128 独立登记后）。
- **源码身份**：`crates/screenpipe-engine/src/connections_api.rs`，2458 行，Git blob `14525b416e5b22c8c2e23752dd0b13b9af436c07`，SHA-256 `6028abb1a52f4f7854ecf6ab9af9d244e39afc6d4c4c0e77cc96dbf2acf134ab`。
- **范围决定**：114–128 十五个局部已交付并集成；剩余声明、router 与测试本次判 **keep**，不因物理行数继续开产品切片。R10 整体维持 **reviewed + refactor**，不是把已经发生的十五片改判 keep；顶层 implementation/acceptance/integration 仍为 not-started/not-run/not-integrated。
- **证据强度**：当前源码、调用方、测试及 helper 静态阅读；未新增或运行产品测试，不是完整候选运行验收。

## 1. 精确结构

行数包含空行和注释。逐行核对父文件全部 2458 行，不把整个前缀误称为纯装配，也不把测试行数算作生产逻辑：

| 行 | 行数 | 内容 |
|---|---:|---|
| 1–109 | 109 | header、imports、15 个私有生产 mod、父级绑定、公开 State 复导出及 test-only 导入 |
| 110–195 | 86 | 两个共享别名、ConnectionsState、八个公开请求类型及其分隔空行；最后一个类型结束于194 |
| 196–298 | 103 | 唯一生产函数 router：构造共享状态、43 次 route 注册、with_state |
| 299–303 | 5 | 空行与 Tests 分隔注释 |
| 304–2458 | 2155 | 四个具名测试模块及其属性、doc、分隔和 helper |

15 个私有生产 Module 为 instances、ics_calendar、imap、oauth_callback、whatsapp、native_calendar、google_calendar、credential_proxy、slack_telegram、browser_pairing、browser_bridge、bee_pairing、browser_registry、management、browser_pairing_state。均从父级 `use super::*;` 取名字；“15 个 Module”不等于“每个都有直接行为测试”。

## 2. 公开路径与声明归属

`crates/screenpipe-engine/src/lib.rs:48` 为 `pub mod connections_api;`，不是私有 Module。下列 `pub` 类型/别名是公开 Rust 路径，不能因仓内未找到额外 caller 就收窄：

| 声明 | 父行 | 实际使用方 |
|---|---|---|
| SharedConnectionManager / SharedWhatsAppGateway | 110–111 | server.rs:1218/1224；router 入参及 ConnectionsState 字段 |
| ConnectionsState | 113–123 | 父 router:208；12 个子模块的 handler 或辅助（不含 native_calendar、oauth_callback、browser_pairing_state） |
| ConnectRequest | 125–128 | instances.rs:101、management.rs:280，共两个生产消费者 |
| TestRequest | 130–133 | management.rs:311，单消费者，不是共享请求 |
| SlackSendRequest | 135–151 | slack_telegram.rs:17 |
| TelegramSendRequest | 153–158 | slack_telegram.rs:178 |
| SlackSearchQuery / SlackConversationsQuery / SlackHistoryQuery | 160–189 | slack_telegram.rs:317/337/360 |
| WhatsAppPairRequest | 191–194 | whatsapp.rs:14 |
| BrowserPairingState | 105 复导出 | ConnectionsState.browser_pairing:121、router:215；实现已归入128子模块 |

全仓定点搜索 `connections_api::` 的生产外部调用只定位到 server.rs 的两个别名和 router:1243；该搜索结果不证明仓外不存在消费者。父测试不直接构造上述八个请求类型或 ConnectionsState；它们通过 router 构造状态，直接构造的配对/Google/OAuth 类型已归入各子模块。

### 共享声明：保留

两个别名、ConnectionsState、ConnectRequest 是真实的共享位置。它们没有方法或第二套业务规则；继续抽出一个 types/state 文件只会增加导入和复导出，没有可独立验证的生命周期职责。128 已把原先藏在声明区的配对状态机迁出，不能把现在的纯声明误认作仍待拆状态机。

### 七个单消费者请求：可以迁，但当前不拆

TestRequest、Slack/Telegram 五类型、WhatsAppPairRequest 共七个声明确有各自使用方。可以迁入 management、slack_telegram、whatsapp，再由父级公开复导出，**不需要改变公开路径或扩大字段可见性**。

这是可行的另一种布局，不是技术上不能迁，也不是历史冻结意味着未来不能修改。当前不另开产品切片的理由是：这些类型只有 serde 字段/属性，没有独立算法、不变量实现或状态；相关 handler 已各自归位，搬迁的收益只是让输入声明靠近单个文件。父级非测试区现在仅298行，所有请求集中在71行的连续声明区，定位并不需要遍历2155行测试。进一步迁移需重验三个已交付子文件与父复导出，收益不足以支撑当前再开切片；不把这项微小 Locality 可能收益写成零，也不声称新增 Depth。

若输入字段以后经常与 handler 同改、类型需要独立校验或出现第二消费者，再按实际变更重新判断归属。

## 3. router：保留单一装配点

`connections_api.rs:196–298` 的唯一生产函数只做两件事：

1. 接收 server 提供的 ConnectionManager、WhatsAppGateway、目录、SecretStore、BrowserBridge、BrowserRegistry 与 API key，构造一个 ConnectionsState；配对内存态由此 router 实例默认初始化（208–217）。
2. 集中登记43条路径并 with_state（218–297），不包含 handler 正文、凭据解析或配对实现。

现有注册形状需要整体可见：

- canonical `/browsers*`（222–227）、配对 `/browser/pair/*`（230–233）与兼容旧扩展的 `/browser/ws|eval|cookies|status`（236–239）并存。
- OAuth、calendar、ICS、Google、IMAP、Slack/Telegram、WhatsApp、Bee 路径保持在通用 `/:id` 前；这是本轮机械保持的既有次序及源码注释合同，不额外断言 Axum 所有路由的匹配优先级都由注册次序决定。
- 精确 POST `/:id/proxy` 与任意方法 `/:id/proxy/*path` 相邻共存（274–276），命名实例路由保留在通用路径之前（279–283）。
- 通用 `/:id` 的 GET/PUT/POST/DELETE 共用现有 handler；POST 是兼容调用方的别名，不应因拆 router 丢失（285–294），`/:id/test` 保留（296）。

把注册块迁到子文件并返回 Router 在技术上可行，但仍需父级协调 state 与各路径组合，只把103行列表分散，没有隐藏新的复杂度或减少 caller 必须知道的规则。当前一个装配点比再加 router factory 更容易核对兼容路径，判 keep。

## 4. 测试及 helper 的实际耦合

| Module | 声明起点 | 测试项 |
|---|---|---:|
| mcp_oauth_connector_tests | 属性304 / mod305 | 3 |
| gcal_merge_tests | 属性371 / mod372 | 4 |
| calendar_error_response_tests | doc428 / 属性432 / mod433 | 6 |
| tests | 属性496 / mod497 | 86 |
| 合计 | 304–2458 | 99，0 ignored |

读取 helper 正文后确认，不只依据名称猜测：

- CapturedLogs 与 Write impl（513–525）收集合成 webhook 错误日志；write_ics_store（527–538）只写 TempDir 的合成设置。
- ics_test_router（540–556）、webhook_test_router（558–588）、hybrid_connection_test_router（590–627）自行准备目录、ConnectionManager、WhatsAppGateway、bridge/registry，再**调用父 router**；它们不是直接写 ConnectionsState 结构体。webhook helper 配置合成命名实例，hybrid helper 使用内存 SQLite/SecretStore；单个 webhook 回归同时访问 proxy、详情、instances、config（687–732），不是一个子模块的孤立测试。
- spawn_webhook_upstream（660–684）和 spawn_ics_feed（815–830）仅创建 loopback 合成服务器；是此前隔离 runner 放行 localhost 而非外网的依据。
- Google 测试直接构造 GoogleCalendarEventsQuery、GcalAuthError，并读 GoogleAccountSnapshot 字段（1095–1225），对应 google_calendar.rs:36–37/191–195 的 pub(super) 类型/字段及父 test-only 绑定。
- 四个状态测试通过 BrowserPairingState 的方法，构造 StartBody、读取 Response.id，并比较 Status（1851–1935）；guard 测试另在1937–1955。它们不直接访问私有请求 map 或推进时钟。
- OwnerRecordingBrowser 与 Browser impl（2140–2193）是合成 Adapter；browser_eval_forwards_session_owner_header（2203–2249）通过父 router 请求 canonical registry eval，验证 owner 透传，不执行真实浏览器，也不直接验证旧 bridge wrapper。
- register_pending、pending_contains、callback_query（2261–2292）使用 PENDING_OAUTH、oneshot 与 OAuthCallbackQuery；八个回调测试保留唯一 state、超时/错误清理等合同（2294–2457）。

### 覆盖不均匀，不冒充全部 Module 已测

按99个现有名称与正文分组：MCP connector 3、Google Calendar 18（merge4、auth错误2、主tests12）、native错误映射4、hybrid instances1、webhook3、IMAP query1、ICS3、Telegram1、proxy辅助/配置32、browser描述/脚本文本/owner18、pairing状态/guard5、仅URL parser2、OAuth callback8。

这些分组不是可相加的 Module 行为覆盖率。Bee pairing、WhatsApp 和旧 browser_bridge wrappers 无直接测试；Slack 五路由无直接测试，management 有列表/详情相关合成路径及URL helper覆盖，但没有五 handler 全面HTTP或真实 MCP store反查测试。URL parser两项没有调用navigate handler；脚本文本断言不执行JS DOM。结构迁移还依赖128的编译、完整字节逆变换与固定/保护哈希，不能说99项直接覆盖全部15个Module。

### 测试布局：保留，但不制造可见性障碍

将每个具名测试模块原文改放到同层 `#[cfg(test)] mod tests;` 等外置文件，**可以保持原 Module 路径、父 glob 和 pub(super) 可达范围**；不必然需要放宽可见性或修改生产子模块。把测试按职责归入各生产子模块则是另一种变更，会改变具名路径和夹具归属，需要重新核对，而非必然不可做。

当前 keep 的依据是：回归面跨 router、多个子模块及合成依赖，既有四个具名模块和父 test-only 绑定已可定位；外置只降低父物理行数，不消除夹具或覆盖缺口，也不形成新的行为 Seam。039 明确不以搬走内嵌测试达成瘦身（spec:26/54/73）。因此保留既有测试布局，不用错误的“搬迁必扩可见性”论证。

## 5. 结构判断与 deletion test

- **已迁出的真实职责**：114–128 的 handler、凭据/协议辅助及配对状态实现仍在各自 Module，删除其实现会使规则回到原文件；本次不回退这些 Locality 改善。
- **剩余声明**：删除声明会破坏 caller 的类型合同，但这不证明声明本身有 Depth。新设声明仓库并不能隐藏新规则，单消费者声明的可迁性已明确保留。
- **剩余 router**：再加一层只转发相同依赖、组合相同路由的 Module，删除该层后没有独立业务复杂度回流；不值得制造新的浅层装配。
- **剩余 tests**：外置文件没有删除测试复杂度，也没有补齐未测行为；不把文件变短当作维护收益的充分证据。

结论仅是当前剩余结构 keep；不是功能全部正确、完整验收通过，亦不是禁止未来有真实变化时重定 Seam。

## 6. 仅登记的行为与结构线索

- **R10-B24**：connections_api 为公开 Module；两个共享别名、ConnectionsState、八请求及128的 State 复导出保持原公开路径。ConnectRequest有两个消费者，ConnectionsState被12个子模块使用；不据仓内搜索收窄可见性。
- **R10-B25**：七个单消费者请求类型（TestRequest、Slack/Telegram五类型、WhatsAppPairRequest）可迁入各handler文件并由父复导出；当前不为纯字段声明另开产品切片，未来字段/校验共同演化时再判断，不称其不可迁。
- **R10-B26**：router集中构造共享状态并登记43条路径；canonical/legacy browser、精确/通配proxy、命名实例和通用POST/PUT别名均须保留。现有次序为机械合同，不据注释推导未经验证的Axum匹配语义。
- **R10-B27**：99项分布为3/4/6/86，helper通过父router覆盖多条合成路径；Bee/WhatsApp/旧bridge等无直接测试，脚本文本/URL parser不等于浏览器端到端。结构可逆、编译通过与行为覆盖必须分开陈述。
- **R10-B28**：同层外置测试可以保留具名路径、父glob和pub(super)，不是必然扩大权限；当前保留是因为不以搬测试压低行数、未产生新行为Seam，而非技术不可行。

以上只登记，不顺手改源码、测试、路由、凭据或权限行为。

## 7. 检查与未运行

实际静态检查：全父文件及上述caller/helper阅读；`rg -n --glob '*.rs' 'connections_api::' crates apps/screenpipe-app-tauri/src-tauri/src packages` 定点调用搜索；会话 `python3 -I` 按具名模块边界计数，断言2458行、15私有mod、43次route、99项/0ignored及分组总数；Git与SHA-256确认当前源码身份。

本次未运行Cargo、真实connections HTTP、engine/App/native、扩展/浏览器、真实服务/Keychain/活动/录制/凭据、多平台或性能。最后一次99项实际运行是128的after（被测HEAD=`678ece5db9167da007d31e984f43c23f87a907e2`，机械产品未提交；日志SHA-256=`b4fe8383004571feb0a48ab828950528006b47334c67c34c710a69880057c84b`）；其后产品提交、merge和登记做身份/同树核对，没有冒充再次运行测试。

043必需native仍blocked、不重试；R10完整候选运行验收仍not-run，039整轮未完成。本次只新增报告并同步三份现行总账，不改旧规格、冻结runner/manifest/log、128集成记录、产品或原9条WIP；不push/PR/发布/安装。
