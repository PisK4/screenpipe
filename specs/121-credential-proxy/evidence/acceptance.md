# Acceptance: 121 Credential proxy 核心职责归位

- **日期**：2026-11-28
- **Worktree**：`.claude/worktrees/feature+credential-proxy`，分支 `feature/refactor-121-credential-proxy`，基线 `c585a59a6`。
- **T001**：`e7b89dae0`。

## 迁移结果

| 项 | 值 |
|---|---|
| 父 `connections_api.rs` | 4647 → 3980 行；blob `53bea928b6934bd5d9e53d0225fd74500e2713ec`；SHA-256 `84677f7a98cf11a3048ec44fd45de2e997b3eb9cd26981ae0b92a31039d134cd` |
| 子 `connections_api/credential_proxy.rs` | 新建 677 行；blob `fb0a344fcddc7ce8bea0505d8c6beeec3ae9a533`；SHA-256 `ac74a0c48c90dfb4620e3ba3933c16ec280aa12841eacc70442bf9eb27bcabca` |
| 迁移块 | 663–1334，672 行 |
| 父级接线 | `mod credential_proxy;`、生产 `use credential_proxy::{connection_config, connection_proxy, webhook_proxy};`、`#[cfg(test)] use credential_proxy::{resolve_auth, resolve_base_url, split_instance_query, ResolvedAuth};`（含尾随空行，共 5 行） |
| 可见性 | `ResolvedAuth` → `pub(super) enum`；`resolve_base_url`、`resolve_auth`、`split_instance_query` → `pub(super) fn`；`webhook_proxy`、`connection_proxy`、`connection_config` → `pub(super) async fn`；`OAUTH_URL_SKIP_FIELDS` 保持私有 |

## 测试

| 阶段 | 日志 | 结果 |
|---|---|---|
| preflight-01 | `evidence/preflight-01.log` | 99 passed；0 failed；0 ignored；固定文件未变 |
| before | `evidence/before.log` | 99 passed；0 failed；0 ignored；固定文件未变 |
| after | `evidence/after.log` | 99 passed；0 failed；0 ignored；固定文件未变 |

`verify` 通过：父/子全文逐字节；固定 1562 文件、保护 1674 文件哈希无漂移；`git status` 仅父/子与 `after.log`；空白与可逆性断言通过。

直接覆盖本块：`tests` 中 `test_resolve_base_url_*` 11 项（静态、占位符、多占位符、未解析失败、无凭据失败、OAuth extras、凭据优先、token 字段拒绝、默认值缺失/空值/覆盖）、`test_resolve_auth_*` 11 项、leexi 3 项、mochi 1 项、trello 3 项、`test_all_proxy_configs_have_valid_base_urls` 1 项、`split_instance_query_*` 2 项、`webhook_proxy_*` 3 项。

**冻结前演练**：rehearse 一次通过（99 passed / 0 ignored、`VERIFIED: after`）；冻结后无勘误。

## 未运行

- 真实第三方 API、真实凭据、`/:id/proxy` 与 `/:id/config` HTTP、多平台与性能。
- 测试为合成内容，wiremock loopback 仅在 Seatbelt 内放行本地 bind/inbound 与 `localhost:*`。
- R10 顶层四维不提升；不关闭 R10 或 039。
