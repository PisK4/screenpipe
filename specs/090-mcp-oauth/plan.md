# Implementation Plan: MCP OAuth 协议辅助职责归位

**Branch**: `feature/refactor-090-mcp-oauth` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)
**Input**: `specs/090-mcp-oauth/spec.md`
**代码基线**: `0919b3819df7f7e3754ba04bac1b415dfea7ea0a`

## Summary

048/087/089 已把 HTTP 传输、stdio 传输与文件存储层拆入私有 Module；本片把 OAuth 的 11 个纯辅助函数（键名、随机 token、PKCE、metadata URL、scope 缺省、token 归一、Authorization 头）迁入私有 `mcp_servers/oauth.rs`。父级保留 OAuth 类型、`McpServerStore` 流程方法、SecretStore、per-server 锁、校验、上下文与 31 项测试；辅助函数由父级私有 `use` 保持解析。目标是 OAuth 协议辅助知识的 Locality；不声称公共 Interface 缩小或 Depth 增长。

## Technical Context

- Rust stable 1.98，workspace `crates/*` 包含 `screenpipe-connect`；既有 anyhow/base64/sha2/serde/uuid/reqwest，无新增依赖。
- 父级保留 `McpOAuthConfig`/`McpOAuthStart`/`McpOAuthStatus`/`McpOAuthToken`/`McpOAuthPending`/`DiscoveredOAuth`/metadata/token response 类型 82–200，以及 `McpServerStore` 的 OAuth 流程方法。
- 子模块通过 `use super::{McpHeader, McpOAuthToken, OAuthTokenResponse};` 使用父类型；11 个函数提为 `pub(super)`，`secret_key`/`oauth_token_key`/`oauth_pending_key`/`random_url_token`/`pkce_verifier`/`pkce_challenge`/`protected_resource_metadata_url`/`authorization_server_metadata_urls`/`default_oauth_scopes`/`token_from_response`/`headers_with_oauth_token`。
- 父级 import 收缩：删除 `base64::Engine as _` 与 `sha2::{Digest, Sha256}`（仅 PKCE 使用；tests 内独立 `use base64::Engine` 保留）。`anyhow`/`serde`/`chrono`/`reqwest`/`uuid` 仍由父使用。
- 数据/配置/部署无迁移；测试只用临时目录与合成配置，不读取真实 SecretStore/`mcp_servers.json`/凭据。
- 普通 crate 使用 Cargo，不触发 App native。既有 target 为相邻 `feature+atomic-text-writer/target`，本机已核 ORT 缓存；offline/locked，不下载。
- PKCE 长度/编码、URL 候选顺序/去重、token 映射与 Bearer 大小写原样保留；不新增超时、重试或性能声明。

## Constitution Check

| 检查 | 设计前/后核对 |
|---|---|
| 范围与授权 | 039 的 C115 OAuth 辅助局部，非整个 `mcp_servers.rs` 重写；不提升整候选 |
| 复用与兼容 | 机械迁移现有函数；无 wrapper、新 public export、依赖或数据迁移 |
| 隐私/录制/单 writer | 不接触真实数据；测试用临时目录；调用方保护字节不变 |
| 窄 eval 与平台 | 同组 `screenpipe-connect` 31 项声明（父 17 + http 14）前后测试；macOS 合成，不外推 native/Windows |
| 证据 | 冻结 manifest、独占日志、逐 Task commit；失败原样留存 |

## Project Structure

| 路径 | 操作与责任 |
|---|---|
| `crates/screenpipe-connect/src/mcp_servers.rs` | T002 移除 OAuth 辅助块（1027–1191 行，165 行含尾空行），删除 `base64`/`sha2` 两条 import，新增私有 `mod oauth;` 与 11 名字私有 `use`；保留类型、store 方法、SecretStore、校验、上下文与 31 项测试 |
| `crates/screenpipe-connect/src/mcp_servers/oauth.rs` | 新建私有子模块；11 个函数整段迁入，补文件头/import，仅调可见性 |
| `specs/090-mcp-oauth/scripts/checks.py` | 原文/固定 caller/31 项名单/隔离执行，独占日志，失败不覆盖 |
| 本规格目录 | spec/plan/tasks/quickstart/acceptance/checklist/evidence 及冻结 manifest、日志 |
| `docs/refactoring/queue.json`、`README.md`、`HANDOFF.md` | 集成后仅登记 C115 本局部状态，整候选不提升 |

## Implementation & Dependencies

T001（生产零改动）：在 `specs/090-mcp-oauth/scripts/checks.py` 实现 `selfcheck`/`rehearse`/`freeze`/`write`/`before`/`after`/`verify`。runner 从基线读取父文件、`http.rs`、`stdio.rs` 与 `store.rs`，解析父 17 项与 http 14 项，冻结 before/after 全名；`expected()` 以原文切分、两条 import 删除、固定头/import 与 wiring 生成父子全文，并做可逆性断言。冻结前先静态 self-check，再在不留证据的 rehearsal 中写入父子、跑同 after 合同并恢复基线。`freeze` 只在演练通过后运行一次；随后 `preflight-01.log` 与正式 `before.log` 各跑 31 项，通过后立即单独 commit。

T002：只运行 runner 的 `write`，从 manifest 机械写入父/子目标；再跑 `after.log` 与 `verify`，断言完整父子逐字节相等、31 项同组名单不变、`http.rs`/`stdio.rs`/`store.rs`/caller/依赖/历史证据未变。通过后立即单独 commit。合并与总控登记另记提交，不在代码提交中伪填 merge SHA。

## Migration & Recovery

无运行状态、用户数据或公开导入迁移。迁移失败停留独立分支；不 reset/重写提交、不清用户目录、不接受降低沙箱约束。新源码保留项目 header；既有英文注释原样迁移，不翻译。T001 和 T002 完成后立即各自 commit。

## Validation Plan

从本 worktree 执行：

```sh
python3 -I specs/090-mcp-oauth/scripts/checks.py selfcheck
python3 -I specs/090-mcp-oauth/scripts/checks.py rehearse
python3 -I specs/090-mcp-oauth/scripts/checks.py freeze
python3 -I specs/090-mcp-oauth/scripts/checks.py before specs/090-mcp-oauth/evidence/preflight-01.log
python3 -I specs/090-mcp-oauth/scripts/checks.py before specs/090-mcp-oauth/evidence/before.log
python3 -I specs/090-mcp-oauth/scripts/checks.py write
python3 -I specs/090-mcp-oauth/scripts/checks.py after specs/090-mcp-oauth/evidence/after.log
python3 -I specs/090-mcp-oauth/scripts/checks.py verify
```

runner 内：`cargo test --offline --locked -p screenpipe-connect --lib`，测试 binary 以 `--exact --test-threads=1` 点名 31 项，在 Seatbelt 中禁全部网络（仅放行本轮预留的 24 个 localhost 端口）、禁真实 HOME 读写、禁 Keychains，临时 HOME/TMPDIR/data，既有 target 与 ORT 缓存。输出逐一核对 31 项 `ok`、0 failed、0 ignored，名单与 manifest 排序集合完全一致。`verify` 逐字节比较父/子全文；固定相关 caller/依赖与全部历史规格/总账摘要；`git diff --check` 对两个产品路径 exit 0。

| 需求 | 必需检查 | 证据 |
|---|---|---|
| FR001/002/006、SC002/004 | 原文/辅助入口/caller、基线和逐Task提交 | manifest、verify、acceptance |
| FR003/004、SC001 | 同组31项前后（0 ignored） | before/after独占日志 |
| FR005、SC003 | env、sandbox、临时目录 | 原始argv/profile/退出状态 |

## Review Focus

1. PKCE verifier 必须保持 32 随机字节 → 43 字符 base64url-no-pad，S256 challenge 必须用同一算法；不得复用 `random_url_token`。
2. well-known URL 候选顺序、去重与 query/fragment 清空必须原文保留，错误文案不变。
3. `token_from_response` 的 fallback refresh、client_secret、resource、expiry 与 scope 映射必须逐字段保留。
4. `headers_with_oauth_token` 的大小写不敏感移除与 `Bearer ` 规范大小写必须原文保留。
5. 父级 import 收缩必须干净：`base64`/`sha2` 离开后父级 import 区不得再使用；子级不得漏 import 或新增顶层 `pub`。

`evidence/investigation.md` 记录静态职责与边界；本片没有新实体或生命周期，不生成 data-model/contracts。不存在 extensions 配置，无前后 hooks。