# Implementation Plan: 健康缓存与降级快照职责归位

**Feature**: `specs/080-health-cache/spec.md`
**Branch**: `feature/refactor-080-health-cache`
**Baseline**: `84b605c265cda60603863c65fbcf3200b9cc9759`
**Candidate**: C175 `crates/screenpipe-engine/src/routes/health.rs`（局部切片）

## Technical Context

- 语言/工具链：Rust stable 1.98，`--offline --locked`。
- 目标 crate：`screenpipe-engine`；测试命令 `cargo test --offline --locked -p screenpipe-engine --lib routes::health:: -- --test-threads=1`。
- 构建缓存：复用 `.claude/worktrees/feature+atomic-text-writer/target` 与本机 ORT 缓存；sccache 仅允许 `localhost:4229`。
- 隔离：Seatbelt 禁全部网络、固定 `/tmp/screenpipe-080-sandbox` 的 `HOME`/`TMPDIR`/data、真实 HOME 只读白名单、Keychains 拒绝；不启动 App/engine、不读真实录制/凭据。
- 产品文件：父 `crates/screenpipe-engine/src/routes/health.rs`（2643 行，blob `de162d11a8a8ac84d32e897d9f2a2af8e25a65c0`）；子新增 `crates/screenpipe-engine/src/routes/health/cache.rs`。
- 无 Cargo/依赖/feature/TS/原生改动。

## Constitution Check

- 最小完整改动：只移动原文与必要接线，不新增抽象、不新增测试、不改语义。
- 录制写入与本地数据：本片不触碰采集、数据库写入、索引、同步；缓存策略不读写真实数据。
- 公共接口：`health_check` handler、响应结构与缓存实例留在父文件；子模块私有，零新增公共名。
- 证据与提交：两 Task 分步 commit；冻结后不改证据；失败物保留 superseded。
- 隐私/授权：不读取真实用户数据、不请求外部服务；降级响应字段逐字保留。

无违反项。

## Phase 0 — 调查结论

1. 第一段迁移区为 337-410 行：`unix_now_secs`（337-342）与 `cached_health_or_refresh`（344-410），前有 `HEALTH_RESPONSE_BUDGET`（335），后有 `health_check`（412-437）。
2. 第二段迁移区为 439-493 行：`degraded_response` 文档与函数；紧随其后是 `get_audio_reconciliation_backlog`（494）。
3. `cached_health_or_refresh` 只被 `health_check` 调用，并在 4 项缓存并发测试中直接调用；`degraded_response` 被缓存冷启动分支与 1 项超时降级测试使用；`unix_now_secs` 只被缓存 helper 使用。
4. `HEALTH_CACHE`/`HEALTH_REFRESH`/`HEALTH_CACHE_TTL_SECS` 是父模块的缓存实例与配置，测试直接读写；保留父文件，作为参数传入 helper。
5. 测试：`routes::health::tests` 37 项 + `routes::health::vision` 三模块 22 项 = 59 项，0 ignored，全部留在原位。
6. 全仓 `git grep` 未发现 `health.rs` 之外引用这三个函数；`HealthCheckResponse`/`CaptureStatusInfo` 已在同模块定义，可经 `super` 访问。

## Phase 1 — 设计

### 文件结构

| 路径 | 变化 | 责任 |
|---|---|---|
| `crates/screenpipe-engine/src/routes/health.rs` | 删 337-410、439-493；新增 `mod cache;` 与一条 `use` | handler、缓存实例、响应结构、audio/vision 分类、查询与 59 项测试 |
| `crates/screenpipe-engine/src/routes/health/cache.rs` | 新增 | 时钟、TTL/single-flight/stale-while-refresh 策略、冷启动降级快照 |

### 接口

- 子模块私有，无新增 `pub`/`pub(crate)` 名。
- `cached_health_or_refresh` 与 `degraded_response` 提升为 `pub(super)`；`unix_now_secs` 私有。
- 父模块私有 `use cache::{cached_health_or_refresh, degraded_response};`；测试模块经 `use super::*` 继续取得两者。
- 子 imports：`serde_json::json`、`tokio::sync::{Mutex, RwLock}`、`tracing::warn`、`super::{CaptureStatusInfo, HealthCheckResponse}`。

### 测试合同

- 迁移前后均为 `routes::health::` 59 项声明（父 37 + vision 22），0 ignored、0 failed。
- 不新增/删除/重命名/移动测试；全名排序与结果完全一致。

### 迁移机制

runner 从基线机械构造：

1. 父 = 基线去掉 `[MOVE_A_START, MOVE_A_END)` 与 `[MOVE_B_START, MOVE_B_END)`，在 `audio_status` use 块后插入 `mod cache;` 与私有 `use`。
2. 子 = 文件头 + 中文模块文档 + import + 两段原文（2 处 `pub(super)`）。
3. 可逆性：撤销接线、按两个锚点装回两段应逐字节回到基线；撤销 2 处可见性应逐字节回到两段原文。

## Phase 2 — 实施顺序

1. T001：写 runner；`self-check`（可逆性、59 名单、0 ignored、伪造输出拒绝）→ `preflight`（基线 59 声明）→ `freeze`（一次 manifest/names）→ 正式 `before` → `audit-log`；立即独立 commit。
2. T002：`write` → `verify`（逐字节/固定文件/diff 边界）→ `after`（59 声明）→ `audit-log before/after` → `git diff --check`/`git status -uall`；立即独立 commit。
3. 本地 `--no-ff` 合并到 `Master-2`，核双父/tree/精确路径与主 checkout WIP；移除 worktree、保留分支；独立登记 queue/README/HANDOFF/集成记录。

## 风险与未覆盖

- 未启动 App/engine，未请求真实 `/health`、真实超时或并发 HTTP；缓存语义只由既有 4 项并发/时钟测试与编译保证。
- 未覆盖真实数据库、采集/权限/显示/睡眠、Windows/Linux、性能/RSS。
- 缓存并发测试使用 `AtomicU64` 与 24 个 tokio 任务，迁移后仍位于父测试模块，经 `use super::*` 取得私有 `use` 绑定。
- 若冻结后发现 runner 缺陷：保留失败日志与 `-01` 旧物，独立勘误后重冻，不修饰旧证据。