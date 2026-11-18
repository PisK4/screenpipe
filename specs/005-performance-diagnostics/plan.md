<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Plan: 后台资源只读诊断计数

**分支**：`feature/performance-diagnostics`  
**源码基线**：`ef68cc116e842bf1513685231f5ffdcc05c2d0a7`  
**Spec**：[spec.md](spec.md)

## Summary

新增独立只读端点与三组计数：热缓存快照、DB 池与 cache_size、截图合成累计计数。只观测，不改行为。

## Technical Context

- **模块**：`screenpipe-engine`（hot cache、路由）、`screenpipe-screen`（screenshot_privacy）、`screenpipe-db`（只加 `pool_limits()` getter）。
- **接口**：新增 `GET /diagnostics/resources`；不修改 `/health`、`/vision/metrics`、OpenAPI、search-only、auth 中间件。
- **平台**：macOS 有原生计数；其他平台编译通过并返回零。
- **并发**：计数为 `Ordering::Relaxed` 原子量；`stats()` 读锁不嵌套、不跨 `.await` 持 memo 锁。
- **未知**：实际 page cache 使用量不可得（恒 null）；malloc 归属与峰值不在本切片。

## Constitution Check

| 检查 | 依据 |
|---|---|
| 范围与授权 | 用户选择"加最小诊断计数"；只读切片，不调参 |
| 复用现有模块 | 复用 `pool_stats()`、`screenshot_privacy` 模块、既有 serde/atomic 模式 |
| 录制与隐私红线 | 不触碰 writer、暂停/过滤、隐私合成逻辑；只加计数 |
| 本地验证 | 定向 crate 测试；不跑 workspace、不碰 `src-tauri` |
| 需求对应 | FR-001～006 对应 tasks 与 acceptance |

## 设计

### 端点

- 新文件 `crates/screenpipe-engine/src/routes/diagnostics.rs`；`routes/mod.rs` 加 `pub mod diagnostics;`；`server.rs:1284` 后注册普通 `.route`。
- 响应：`schema_version`、`generated_at`（RFC3339 字符串）、`hot_cache`、`db`、`screenshot`。
- `PRAGMA cache_size` 用 300ms 超时；失败写入 `cache_size_error`，仍 200。

### 计数口径

| 组 | 字段 | 来源 |
|---|---|---|
| hot_cache | `frame_entries`/`audio_entries`/`struct_bytes`/`string_bytes`/`estimated_total_bytes`/`approximate` | `frames.read()`、`audio.read()` 扫描；15s memo |
| db | `read_pool{open,idle,in_use,max}`、`write_pool{...}`、`cache_size_raw/unit/error`、`page_cache_usage_bytes:null` | `pool_stats()`、`pool_limits()`、PRAGMA |
| screenshot | 15 个累计计数（见 tasks） | `macos.rs` 原子量与快照；非 macOS 零 |

字节口径：`render_bytes` = canvas + BGRA→RGBA + Coverage 克隆；`prepare_bytes` = 原生采样 + restore 层深拷贝。均为分配/复制量，不是 RSS。

## 变更文件

| 文件 | 改动 |
|---|---|
| `crates/screenpipe-screen/src/screenshot_privacy.rs` | `ScreenshotRenderStats` + `screenshot_render_stats()`（约 +45 行） |
| `crates/screenpipe-screen/src/screenshot_privacy/macos.rs` | 14 个计数器、记录辅助函数、埋点、测试（约 +100 行） |
| `crates/screenpipe-engine/src/hot_frame_cache.rs` | `HotFrameCacheStats`、`stats()`/`stats_uncached()`、memo、测试（约 +110 行） |
| `crates/screenpipe-engine/src/routes/diagnostics.rs` | 新文件：响应结构与 handler（约 +110 行） |
| `crates/screenpipe-engine/src/routes/mod.rs` | +1 行 |
| `crates/screenpipe-engine/src/server.rs` | +5 行路由 |
| `crates/screenpipe-db/src/db/setup.rs` | `pool_limits()` +10 行 |
| `crates/screenpipe-engine/tests/endpoint_test.rs` | 端点形状测试 +25 行 |

## 验证

```bash
cargo check -p screenpipe-screen --tests
cargo test  -p screenpipe-screen --lib screenshot_privacy::macos::tests
cargo check -p screenpipe-engine
cargo test  -p screenpipe-engine hot_frame_cache
cargo test  -p screenpipe-engine --test endpoint_test diagnostics_resources
cargo fmt   --all -- --check
```

不运行 workspace 全量、`bun run test:tauri` 或任何 `src-tauri` 命令。`cargo` 不在 PATH 时使用已安装 toolchain 的 bin（`~/.rustup/toolchains/stable-aarch64-apple-darwin/bin`），不安装第二套。

## 测量（另行确认，不在本切片执行）

构建、安装/重启、开始采样分别为独立确认点。采样用完整 App（非 search-only），30s 一次端点 + `/health` + `ps rss`，首尾 `footprint`；JSONL 只含计数与时间。结果写入 [acceptance.md](acceptance.md)。

## 移除方式

删除 `routes/diagnostics.rs`、`routes/mod.rs` 一行、`server.rs` 路由、`hot_frame_cache` 的 stats 与 memo、`screen` 的统计结构与 macos 计数、`pool_limits()`。计数器单独保留也不影响行为。

## Extension Hooks

本 worktree 无 `.specify/extensions.yml`，无可执行 before/after plan hook。

## Migration & Recovery

无数据、配置、接口迁移。删除新增文件即可回退；不改数据库、TCC、用户设置。
