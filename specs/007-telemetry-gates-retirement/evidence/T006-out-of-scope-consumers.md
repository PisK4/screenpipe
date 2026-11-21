# T006 — 范围外消费者结论

**产出任务**: T006（只读）
**基线**: `f00be618c`
**结论只有两类**：保留 crate/模块本体（记录消费者与用途）/ 本地产品内无消费者，可删接入。

## 1. `crates/screenpipe-gateway`

### 1.1 对 `screenpipe-sync` / `screenpipe-telemetry-wire` 的依赖

`crates/screenpipe-gateway/Cargo.toml`：

```toml
screenpipe-telemetry-wire = { path = "../screenpipe-telemetry-wire" }
screenpipe-sync = { path = "../screenpipe-sync", default-features = false }
```

实际消费点（`rg` 核实）：

| 文件 | 行 | 用途 |
|---|---|---|
| `src/control_plane.rs` | 1397-1398 | 测试构造：`BlobSource`、`build_jsonl`/`direct_batch_key`/`FrameRow` |
| `src/ingest.rs` | 50-51, 458-460, 890, 997, 1148, 1622-1630 | 生产：`BlobSource`/`ListRequest`、wire 身份与 sanitize、批读取 |
| `src/identity_tests.rs` | 17 | 测试 |
| `src/source.rs` | 22 | 生产：`BlobEntry`/`BlobSource`/`GetResponse`/`ListRequest`/`ListResponse`/`SyncError` |
| `src/bin/seed.rs` | 20 | 测试 seeder |

**结论 1：保留 `screenpipe-sync` 与 `screenpipe-telemetry-wire` 两个 crate 本体**。网关是"客户自建查询网关"，属于范围外服务端；它对两 crate 的消费是生产依赖。本轮只删除桌面 app 与 `screenpipe-core` 中的消费者与 optional 依赖，不动 crate 本体。

### 1.2 对 `screenpipe-core` sync 模块的依赖

```text
$ grep -rn 'screenpipe_core\|screenpipe-core' crates/screenpipe-gateway/
（无输出）
```

**gateway 完全不依赖 `screenpipe-core`**（`Cargo.toml` 无该依赖，源码无 import）。

**结论 2：`crates/screenpipe-core/src/sync/` 在范围外服务端内无消费者**，可按 T054 删除。

⚠️ 但这不等于可整目录删除：T005 发现 `crates/screenpipe-core/src/connections/sync.rs` **被本地 OAuth/连接管理使用**（`crates/screenpipe-connect/src/oauth.rs:673,685,693,719,729,763`；`crates/screenpipe-connect/src/connections/mod.rs:83,697,799,863,888`）。T054 必须按消费者拆分：`memories/sync.rs`、`pipes/sync.rs` 仅被 `sync_api.rs` 导入（可删），`connections/sync.rs` 保留或只删其中同步专属部分。该缺口已由 T005 记为 T054 阻塞。

## 2. `packages/ai-gateway`

```text
packages/ai-gateway/package.json:21  "@sentry/cli": "^2.50.2"
packages/ai-gateway/package.json:32  "@sentry/cloudflare": "^8.55.0"
packages/ai-gateway/src/index.ts:6   import { captureException, wrapRequestHandler } from '@sentry/cloudflare'
packages/ai-gateway/src/index.ts:1315,1321,1374,1382  scrubSentryEvent / wrapRequestHandler
packages/ai-gateway/src/types.ts:213,215  Sentry 配置
```

**结论 3：`packages/ai-gateway` 的 Sentry 属范围外服务端**，保留原状，本轮不删。它在 `acceptance.md` 的「范围外」小节单列，不据此宣称全仓已无 Sentry。

## 3. 对 U8/U9 的含义

| 动作 | 结论 |
|---|---|
| T048 保留 `screenpipe-sync`/`telemetry-wire` crate 本体 | 正确，网关消费者 |
| T050 移除 app 的 `screenpipe-sync` optional 依赖 | 正确；注意 T004 的 B6：`screenpipe-telemetry-wire` 在 `src-tauri/Cargo.toml:187` **不是 optional**，且仍被 `data_sync.rs:16` 消费，须并入 T052 |
| T054 删除 `screenpipe-core/src/sync/` | 可删，但 `connections/sync.rs` 按 T005 结论拆分处理 |
| `crates/screenpipe-core/Cargo.toml` 的 `enterprise-build` 特性 | 无范围外消费者 → 可随 T050 移除（crate 本体保留） |

## 4. 限制

- 未运行 `cargo tree` 或任何构建；结论来自 `Cargo.toml` 与源码 `rg`。
- 未检查 gateway 的 `screenpipe-config` 是否间接使用 `enterprise-build`；T050 执行时以当时的 `cargo tree` 为准。
- `packages/ai-gateway` 只核对了 Sentry；未逐项核对它是否有 PostHog（`rg posthog` 无命中，已确认）。