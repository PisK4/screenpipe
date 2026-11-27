# 080 调查：C175 健康缓存与降级快照生产簇

基线 `84b605c265cda60603863c65fbcf3200b9cc9759`，源 `crates/screenpipe-engine/src/routes/health.rs`（2643 行，blob `de162d11a8a8ac84d32e897d9f2a2af8e25a65c0`）。只读调查，不修改产品。

## 候选切分

两段连续生产代码，各自由唯一锚点确定：

| 段 | 行 | 内容 | 起点/终点锚点 |
|---|---|---|---|
| A | 337-410 | `unix_now_secs`、`cached_health_or_refresh` 文档与函数、行尾空行 | `fn unix_now_secs() -> u64 {` / `#[oasgen]\npub async fn health_check(` |
| B | 439-493 | `degraded_response` 文档与函数、行尾空行 | `/// Minimal response served when `/health` times out before any cached` / `async fn get_audio_reconciliation_backlog(` |

两段之间是保留的 `health_check` handler（412-437）。`HEALTH_RESPONSE_BUDGET`（335）、`HEALTH_CACHE`（44-45）、`HEALTH_REFRESH`（48）、`HEALTH_CACHE_TTL_SECS`（55）均留父文件。

## 依赖与调用点

| 项 | 依赖 | 使用点 |
|---|---|---|
| `unix_now_secs` | 无 | 仅被 `cached_health_or_refresh` 使用（354、382、408） |
| `cached_health_or_refresh` | `RwLock`/`Mutex`、`HealthCheckResponse`、`degraded_response` | 父 `health_check` 1 处；测试 4 项（fresh/stale、stale burst single-flight、cold timeout 共享、stale-while-refresh） |
| `degraded_response` | `json!`、`CaptureStatusInfo`、`HealthCheckResponse` | 缓存冷启动分支 1 处；超时降级测试 1 处（1852） |

`HEALTH_CACHE`/`HEALTH_REFRESH`/`HEALTH_CACHE_TTL_SECS` 仍被父 handler 与测试直接访问，作为参数传给 helper，不需要跨模块可见性。

## 跨文件引用

`git grep -E` 对 `unix_now_secs|cached_health_or_refresh|degraded_response` 检索 `*.rs`：仅 `routes/health.rs`。`HealthCheckResponse` 与 `CaptureStatusInfo` 自 `routes/health.rs` 公开定义，子模块可经 `super` 使用。

## 测试覆盖合同

`routes::health::` 过滤集合：

| 模块 | 项数 |
|---|---|
| `routes::health::tests` | 37（含 4 项缓存并发/时钟测试与 1 项降级响应测试） |
| `routes::health::vision::persistence_startup_regression` | 3 |
| `routes::health::vision::vision_stall_classification_tests` | 7 |
| `routes::health::vision::vision_reason_tests` | 12 |
| 合计 | 59；0 ignored |

测试全部留在原位，迁移前后全名与结果必须完全一致。

## 可见性、导入与文档结论

- 子模块私有；2 处 `pub(super)`：`cached_health_or_refresh` 与 `degraded_response`；`unix_now_secs` 保持私有。
- 子 imports：`serde_json::json`、`tokio::sync::{Mutex, RwLock}`、`tracing::warn`、`super::{CaptureStatusInfo, HealthCheckResponse}`。
- 父接线：`mod cache;` + 私有 `use cache::{cached_health_or_refresh, degraded_response};`，插在 `audio_status` use 块后。
- 不改文档文字，不新增/删除注释。

## 未验证

- 未编译、未运行测试（调查阶段）；冻结前用一次未留证据的演练验证 import/可见性目标可编译且 59 项通过，再从干净基线冻结。
- 未启动真实 App/engine、未产生真实 `/health` 请求/超时或数据库读写。