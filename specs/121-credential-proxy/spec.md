# Feature Specification: Credential proxy 核心职责归位

**Feature Branch**: `feature/refactor-121-credential-proxy`
**Created**: 2026-11-28
**Status**: Draft
**Input**: R10 第八个局部切片：将 `crates/screenpipe-engine/src/connections_api.rs` 的 Credential proxy 核心（分区注释、`ResolvedAuth`、`OAUTH_URL_SKIP_FIELDS`、`resolve_base_url`、`resolve_auth`、`split_instance_query`、`webhook_proxy`、`connection_proxy`、`connection_config`，663–1334，672 行）原文迁入新建私有 `connections_api/credential_proxy.rs`

## User Scenarios & Testing

### User Story 1 - 代理鉴权解析与转发合同保持不变（Priority: P1）

维护者需要在 `connections_api.rs` 中不再看到凭据解析、URL 占位符替换、实例查询拆分与两个代理 handler、config 读取 handler，而"从存储凭据/OAuth token 解析出 Header/Basic/None、按模板拼 base_url、把 `instance` 查询参数摘出再转发、webhook 不回显目标与上游错误体"集中在一个私有 Module；`POST /:id/proxy`、`ANY /:id/proxy/*path`、`GET /:id/config` 的注册、鉴权优先级、允许方法、超时与错误映射、响应 JSON 保持完全一致。

**Why this priority**: 纯结构重构；鉴权优先级（OAuth token 先于存储凭据）、URL 占位符未解析即拒绝、`instance` 摘除、DELETE 阻断、错误体不回显与 `401/400/502` 映射任一变化都会改变所有第三方集成的代理行为。

**Independent Test**: 迁移前后运行 `cargo test --offline --locked -p screenpipe-engine --lib connections_api:: -- --test-threads=1`，四个测试模块共 99 项全名与结果一致；父/子文件与冻结目标逐字节相等。

**Acceptance Scenarios**:

1. **Given** 配置为 Bearer/Basic/自定义 Header/None，**When** 解析鉴权，**Then** OAuth token 优先于存储凭据，Basic 要求用户名与密码同时非空，缺失时返回 None。
2. **Given** base_url 模板含 `{field}` 或 `{field|default}`，**When** 解析，**Then** 凭据值优先于 OAuth 非敏感字段，空值走默认值，token 字段不得填充，仍无法解析则报错。
3. **Given** 查询串含 `instance=`，**When** 代理，**Then** 该参数被摘除并用于选择实例，其余参数原样转发。
4. **Given** webhook 目标或上游失败，**When** 调用 webhook 代理，**Then** 响应不回显目标 URL、不回显上游错误体、不重试。

### Edge Cases

- 单块迁移：663–1334（672 行，含三行分区注释与尾空行）；块前 662 为空行，块后 1335 起为 Slack 发送路由。
- 可见性：仅对父级生产 router 与 tests 直接使用的符号提升为 `pub(super)`（`webhook_proxy`/`connection_proxy`/`connection_config`、`resolve_base_url`/`resolve_auth`/`split_instance_query`、`ResolvedAuth`）；`OAUTH_URL_SKIP_FIELDS` 仅块内使用，保持私有。
- 父级接线：`mod credential_proxy;`、生产 `use credential_proxy::{connection_config, connection_proxy, webhook_proxy};`、`#[cfg(test)] use credential_proxy::{resolve_auth, resolve_base_url, split_instance_query, ResolvedAuth};` 与尾随空行。
- 父 4647 → 3980 行；子 677 行（header 4 + `use super::*;` 2 + 671）。
- `StatusCode`、`Json`、`State`、`Path`、`Query`、`HeaderMap`、`json!`、`Value`、`Map`、`build_default_client`、`url::form_urlencoded` 经 `use super::*` 或全限定路径可用。

## Requirements

### Functional Requirements

- **FR001**: 将 `connections_api.rs` 的 663–1334（672 行）原文迁入新建私有 `connections_api/credential_proxy.rs`。
- **FR002**: 仅按上述清单调整可见性；`OAUTH_URL_SKIP_FIELDS` 与块内辅助保持私有，零路径改写。
- **FR003**: 不新增抽象、依赖、trait 或 wrapper；不改变路由注册、鉴权优先级、URL 占位符规则、允许方法、超时、状态码或日志。
- **FR004**: 迁移前后 `connections_api::*` 99 项声明、全名与结果一致；测试模块原字节保留。
- **FR005**: 撤销接线并把块合回可逐字节还原基线；可见性逆变换可逐字节还原。

## Success Criteria

- **SC001**: 父 3980 行、子 677 行、块 672 行与可逆性逐字节断言全部通过。
- **SC002**: 迁移前后同一 lib 测试二进制 99 项均 99 passed / 0 failed / 0 ignored，全名不变。
- **SC003**: `verify` 断言父/子全文、固定/保护哈希、仅父/子两个产品路径变化。
- **SC004**: 除父/子与 `after.log` 外无其他产品改动。

## Assumptions

- 目标文件是本片唯一新增文件，与既有私有子模块并列。
- 99 项中 `test_resolve_base_url_*` 11 项、`test_resolve_auth_*`/leexi/mochi/trello 等 20 项、`split_instance_query_*` 2 项、`webhook_proxy_*` 3 项直接覆盖本块。
- 不声称公共 Interface 缩小或 Depth 增长；不关闭 R10 或 039。
