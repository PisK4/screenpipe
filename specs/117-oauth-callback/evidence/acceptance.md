# Acceptance: 117 OAuth callback 路由职责归位

- **日期**：2026-11-28
- **Worktree**：`.claude/worktrees/feature+oauth-callback`，分支 `feature/refactor-117-oauth-callback`，基线 `f545db4930b6536758221b7ae0bc4eeda506cc54`。
- **T001**：`54ac3b6ce305672c8157bf3c8425d6a2597f9bdf`。

## 迁移结果

| 项 | 值 |
|---|---|
| 父 `connections_api.rs` | 5579 → 5434 行；blob `001c5ff513d0971407aa7a6060c8acd21c88eeba`；SHA-256 `ee4a1c66ebbbdec81953618ce49b39244888f60c95aa0bec3a9ef482da8d37e8` |
| 子 `connections_api/oauth_callback.rs` | 新建 158 行；blob `82b5bc6004448df55fcefeab1bf6e50815477852`；SHA-256 `1018ae2562f621534004e8a6918a2dd9daf792fbddf47a13e5f1ffb4cb0fda78` |
| 迁移块 | 1443–1594，152 行 |
| 父级接线 | `mod oauth_callback;`、`use oauth_callback::oauth_callback;`、`#[cfg(test)] use oauth_callback::OAuthCallbackQuery;`；oauth 导入拆分为生产 `oauth_store` 与 `#[cfg(test)]` 的 `OAuthCallbackResult, PENDING_OAUTH` |
| 可见性 | `oauth_callback` → `pub(super) async fn`；`OAuthCallbackQuery` 原已 `pub`；`oauth_callback_page` 保持私有 |

## 测试

| 阶段 | 日志 | 结果 |
|---|---|---|
| preflight-01 | `evidence/preflight-01.log` | 99 passed；0 failed；0 ignored；固定文件未变 |
| before | `evidence/before.log` | 99 passed；0 failed；0 ignored；固定文件未变 |
| after | `evidence/after.log` | 99 passed；0 failed；0 ignored；固定文件未变 |

`verify` 通过：父/子全文逐字节；固定 1558 文件、保护 1622 文件哈希无漂移；`git status` 仅父/子与 `after.log`；空白与可逆性断言通过。

## 未运行

- 真实 OAuth provider 回调、真实 App 等待 flow、`/oauth/callback` HTTP、多平台与性能。
- 测试为合成内容，loopback mock 仅在 Seatbelt 内放行本地 bind/inbound 与 `localhost:*`。
- R10 顶层四维不提升；不关闭 R10 或 039。
