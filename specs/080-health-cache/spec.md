# Feature Specification: 健康缓存与降级快照职责归位

**Feature Branch**: `feature/refactor-080-health-cache`
**Baseline**: `84b605c265cda60603863c65fbcf3200b9cc9759`（本地 `Master-2`）
**Candidate**: C175 `crates/screenpipe-engine/src/routes/health.rs`（局部切片）

## 背景

`/health` 被托盘、会议条、设备 watcher 与用户脚本高频轮询。父模块内的缓存策略负责 1 秒 TTL、single-flight 刷新、stale-while-refresh，以及冷启动超时后的 503 降级快照。该策略目前与 handler、响应结构、数据库查询、音频/vision 分类共处一个 2643 行文件，维护者难以单独理解缓存与降级语义。

## 用户场景

维护者需要判断“为什么并发轮询只触发一次计算”“为什么超时仍返回旧快照”“冷缓存超时为何所有等待者都收到 degraded”时，可以在私有 `routes/health/cache.rs` 找到完整策略；`health.rs` 保留 handler、缓存实例、响应结构与其余职责。

## 功能需求

- **FR-001**：把 `health.rs` 中 `unix_now_secs`、`cached_health_or_refresh`（含文档/注释）与 `degraded_response`（含文档）原文迁入新建私有 `routes/health/cache.rs`；父文件只新增 `mod cache;` 与一条私有 `use`。三段正文逐字节保持，不改写注释、阈值、分支或返回字段。
- **FR-002**：`cached_health_or_refresh` 与 `degraded_response` 提升为 `pub(super)`（2 处）；`unix_now_secs` 保持子模块私有。`HEALTH_CACHE`、`HEALTH_REFRESH`、`HEALTH_CACHE_TTL_SECS`、`HEALTH_RESPONSE_BUDGET` 与 `health_check` handler 留在父文件，作为缓存实例与调用方。
- **FR-003**：父 `routes::health::tests` 37 项与 `routes::health::vision` 三模块 22 项共 59 项测试全部留在原位，继续直接或间接覆盖迁出函数；不迁移、不改写、不新增/删除测试，名单与 ignored 数（0）前后相同。
- **FR-004**：不改变 `/health` 响应形状、状态码、缓存 TTL、single-flight 语义、stale-while-refresh 行为、超时预算或降级字段；不新增顶层 `pub`/`pub(crate)` 名，不改依赖、feature、caller 或 TS 绑定。
- **FR-005**：用可复算 runner 冻结完整父/子正文、59 项全名与固定文件哈希；正式 before/after 均在同一隔离环境执行同一测试命令并审计日志。
- **FR-006**：不启动 App/engine、不请求真实 `/health`、不读取真实数据库/录制/凭据；不下载、不分派、不 push。

## 成功标准

- **SC-001**：迁移前后 `cargo test --offline --locked -p screenpipe-engine --lib routes::health:: -- --test-threads=1` 均为 59 项声明、59 passed、0 ignored、0 failed，全名完全一致。
- **SC-002**：冻结的父/子目标与写出结果逐字节相等；撤销迁移可逐字节回到基线；产品路径 diff 仅两文件，固定文件无漂移。
- **SC-003**：父文件由 2643 行减少到 2515 行，子模块只含迁移的三段原文与必要 import；零新增公共 API。
- **SC-004**：两个 Task 各自独立 commit；集成走 `--no-ff`，移除 worktree、保留分支；C175 顶层状态不提升，039 不关闭。

## 边界

- 不迁移 `health_check` handler、缓存静态实例、`HealthCheckResponse`/`CaptureStatusInfo` 等响应结构、audio/vision 分类、数据库查询与对账。
- 不覆盖真实并发 HTTP、真实超时、真实 DB、权限/显示/休眠、Windows/Linux、App/native、性能/RSS。