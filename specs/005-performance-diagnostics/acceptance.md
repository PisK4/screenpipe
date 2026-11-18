<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 验收记录：后台资源只读诊断计数

**日期**：2026-11-18  
**分支**：`feature/performance-diagnostics`  
**源码基线**：`ef68cc116e842bf1513685231f5ffdcc05c2d0a7`（`Master-2`）  
**工具链**：仓库 `rust-toolchain.toml` 固定 `1.94.0`；命令通过 `~/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin` 调用。  
**变更边界**：本规格列出的 8 个源码/测试文件、`specs/005-performance-diagnostics/`，以及 `AGENTS.md` 中一条本地版安装约束（用户要求）。未提交。构建、安装与采样见下节。

## 已执行

| ID / 需求 | 命令 | 环境/结果 |
|---|---|---|
| T1、FR-002 | `cargo test -p screenpipe-engine hot_frame_cache` | passed：lib 7 tests（含新增 `stats_counts_entries_and_estimates_bytes`、`stats_does_not_serialize_cached_text`、`stats_memoizes_shortly`），0 failed |
| T2/T3/T4、FR-004 | `cargo check -p screenpipe-screen --tests`；`cargo test -p screenpipe-screen --lib screenshot_privacy::macos::tests` | passed：check exit 0（约 57s）；26 tests，0 failed，含新增 `render_counters_account_for_composition_allocations`；既有像素断言全部保留并通过 |
| T5、FR-003 | 随 engine check 编译 | passed：`pool_limits()` 编译通过 |
| T6、FR-001/006 | `cargo test -p screenpipe-engine --test endpoint_test diagnostics_resources` | passed：`tests::diagnostics_resources_reports_shapes` 1 passed，0.08s |
| T7、SC-001 | `cargo check -p screenpipe-engine` | passed，exit 0；仅既有 warning `classify_vision_reason`（`routes/health.rs:388`，非本切片引入） |
| T7、SC-002 | `git diff --stat`；`git status --short` | 7 个已跟踪文件 +396/−8，另新增 `routes/diagnostics.rs` 与 `specs/005-performance-diagnostics/`；无其他路径变动 |
| T7、SC-001 | `cargo fmt --all -- --check` | passed |
| T6、SC-002 | `cargo test -p screenpipe-engine --test router_contract_test`；`rg -n '"/diagnostics' crates/screenpipe-engine/src crates/screenpipe-engine/tests` | passed：完整 router 构造成功，`/openapi.json` 仍 200；无重复 `/diagnostics` 路径，注册无 panic |
| 构建、测量闸门 1 | `bun install --frozen-lockfile`（worktree 首次） | passed：exit 0；`bun.lock` 未改动 |
| 构建、测量闸门 1 | `PATH=<1.94.0 toolchain> bun run build:tauri:dev` | passed：4m33s；产物 `src-tauri/target/debug-dev/screenpipe-app`，SHA256 `084c40cb…`。此前两次失败：缺 `node_modules`（`tauri: command not found`）与缺 `cargo` PATH；修复后成功 |
| 构建、测量闸门 1 | `APPLE_SIGNING_IDENTITY="Fenri Local" bash scripts/build_macos.sh` | passed：`src-tauri/target/debug-dev/bundle/macos/screenpipe.app`；Authority=`Fenri Local`，与已安装 App 一致；主二进制 SHA256 `e1eaaf4b…`；脚本内 `codesign --verify --deep --strict` 通过 |

端点响应结构已由集成测试覆盖：`schema_version`、`generated_at`、`hot_cache`、`db.read_pool/write_pool`（`max > 0`）、`cache_size_error`（null 或字符串）、`screenshot.supported`（bool）。

## 行为与边界核对

- 录制、隐私遮罩、查询、缓存淘汰、连接池配置与单 writer 路径未改动；新增代码只有 `Relaxed` 原子累加、按需只读扫描、只读 PRAGMA 与 GET handler。
- 端点未加入 OpenAPI、`search_only` 白名单或 `is_api_auth_exempt_path`；search-only 模式下不可用（测量须用完整 App）。
- 统计只含条数与字节，不含窗口标题、转写、路径或屏幕内容；`stats_does_not_serialize_cached_text` 以防回归。
- `stats()` 有 15s memo，`estimated_total_bytes` 为估算值；`render_bytes`/`prepare_bytes` 是累计分配量，不是 RSS 或峰值。
- `restore_layer_clones`/`prepare_bytes` 包含 cache 命中后因 `Skip`/`Sample` 决策被丢弃的那次克隆，不能把 `restore_layer_clones/capture_renders` 当作复用率；复用次数看 `restore_reuses`。

## 运行时环境与本地版修复（2026-11-18）

- 首轮构建安装用的是 `bun run build:tauri:dev`（消费者构建）。安装后 `AppEntitlementGate` 因无账号显示 “Sign in required” 并调用 `stopScreenpipe()`，3030 无响应。根因是构建输入缺少 `SCREENPIPE_LOCAL_EDITION=1`，与本次诊断切片无关。
- 修复路径按 `apps/screenpipe-app-tauri/README.md` 本地版章节：`SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run i18n:prepare`，再以同一环境加 `APPLE_SIGNING_IDENTITY="Fenri Local" bun run tauri:build`（官方 `build_macos.sh` 签名队列）。`src-tauri` 构建脚本输出确认含 `cargo:rustc-cfg=screenpipe_local_edition`。
- 安装先执行官方 `bun run app:install:local --check`，被拒：脚本要求当前已安装实例在 3030/11435 健康录制并完成过主动交接登记，而门禁实例已停止引擎。按用户已批准的“不备份直接安装重启”，手工替换 `/Applications/screenpipe.app`（`ditto` 暂存 → 退出旧进程 → 同卷换名）；签名仍为 `Fenri Local`，主二进制 SHA256 `fc14ee98…`。
- 启动后约 10s `/health` 返回 200，`status=healthy`、`startup.phase=ready`、`frame_status=ok`；界面直接进入主界面，无登录页。
- 本地 API 认证开启（`apiAuth=true`）。采样期用 `launchctl setenv SCREENPIPE_API_KEY` 注入随机 key 后由 LaunchServices 启动，随即 `unsetenv`；引擎的既有解析逻辑会把解析出的 key 镜像到加密 secret store（原行可读且不同时覆盖），因此该 key 已成为当前持久 key，`screenpipe auth token` 返回同一值。未写入 `store.bin` 的设置字段；外部使用旧 key 的客户端会收到 403。
- 桌面静止时采集循环全部去重（`capture_attempts`=`dedup_skips`），`frames_db_written` 保持 0；`last_frame_timestamp` 停在最近一次画面变化。这是既有去重行为，不是停录。

## 采样结果（2026-11-18）

**运行环境**：本地个人版 `/Applications/screenpipe.app`，主二进制 SHA256 `fc14ee98…`；PID 30668 全程未变；窗口 2026-11-18T10:17:27Z–10:47:02Z（29.6 分钟，60 条，间隔 30s）。期间在终端/编辑器正常操作，无会议、锁屏、休眠或显示器变化。原始记录见 [measurements/2026-11-18T10-17Z.jsonl](measurements/2026-11-18T10-17Z.jsonl)，只含时间、计数、PID 与 RSS。

**健康与写入**：60 个采样点均为 `status=healthy`、`frame_status=ok`；`frames_captured` 0→59，`frames_db_written` 0→59；`dedup_skips` 9→23；`frames_dropped` 全程 0；`silent_loss` 0→1（单次，未归因；计数器只读）；OCR/video 队列深度全程 0。

**计数器差分**（首→末，29.6 分钟）：

| 指标 | 首 | 末 | 增量 | 速率/分钟 |
|---|---:|---:|---:|---:|
| prepares | 290 | 1094 | 804 | 27.2 |
| prepared_frames | 289 | 1072 | 783 | 26.5 |
| probe_renders | 69 | 234 | 165 | 5.6 |
| capture_renders | 9 | 85 | 76 | 2.6 |
| renders_total | 78 | 319 | 241 | 8.1 |
| base_rgba_copies | 78 | 319 | 241 | 8.1 |
| coverage_clones | 78 | 217 | 139 | 4.7 |
| restore_reuses | 529 | 1993 | 1464 | 49.5 |
| restore_skips | 3778 | 10166 | 6388 | 215.9 |
| restore_samples | 43 | 147 | 104 | 3.5 |
| restore_layer_clones | 613 | 2281 | 1668 | 56.4 |
| coverage_samples | 290 | 774 | 484 | 16.4 |
| render_bytes | 10.35 GB | 37.82 GB | 27.47 GB | 0.93 GB |
| prepare_bytes | 28.84 GB | 107.29 GB | 78.45 GB | 2.65 GB |

**推导**：

- `renders_total / prepared_frames = 241/783 = 0.308`；`capture_renders / prepared_frames = 0.097`，`probe_renders / prepared_frames = 0.211`。
- `restore_layer_clones / capture_renders = 1668/76 ≈ 21.9`，含被 `Skip`/`Sample` 丢弃的克隆，不能当复用率；复用次数看 `restore_reuses`（1464）。
- `coverage_clones / capture_renders = 139/76 ≈ 1.83`。
- `render_bytes` 与 `prepare_bytes` 是累计分配/复制量，不是驻留内存；30 分钟分别约 27.5 GB、78.5 GB 的分配流水，说明合成与采样路径的短期分配 churn 远高于热缓存保留量。

**热缓存**：`frame_entries` 9922→9981（+59，与持久帧一致），`audio_entries` 全程 0；`estimated_total_bytes` 5.965 MB→5.995 MB（+29.5 KB）。估算不含分配器元数据与 Arc 控制块。

**数据库**：读池 `open` 全程 7（`max` 27），写池 `open` 全程 2（`max` 8）；`PRAGMA cache_size = -64000`（负值表示 KiB，即 62.5 MiB/连接），300ms 超时内无错误；`page_cache_usage_bytes` 仍为 `null`。

**进程内存**：`ps rss` 首/最小/中位/最大/末 = 2449/2209/2233/2757/2636 MB，无单调增长；`footprint` 首 501 MB、末 366 MB，`phys_footprint_peak` 725→792 MB。两者口径不同（RSS 含共享页），不能相加或当作泄漏量。

**限制**：单一空闲工作负载，未覆盖会议、锁屏、休眠、显示器插拔；计数器自进程启动累计，只能差分；`silent_loss=1` 未归因；无 A/B，不能据此宣称任何优化收益。

**采样工具**：`scripts/diagnostics-sample.ts`，`--once` 供 cron/launchd 每次调用，`--duration 30m` 供按需窗口；按 UTC 日切写入 `~/.screenpipe/diagnostics/resources-YYYY-MM-DD.jsonl`（目录 0700、文件 0600），保留 14 天；key 优先取 `SCREENPIPE_API_KEY`，否则调用 `screenpipe auth token`，401/403 时重读一次。`bun test scripts/diagnostics-sample.test.ts`：4 passed；`--self-check` ok；真实 `--once` 与 `--duration 5s --interval 2s` 各产出预期记录，持久化输出不含 API key。汇总用 `scripts/diagnostics-summarize.ts`，按 PID/`engine_started_at` 分段差分；`--report` 生成完整交接包（LaunchAgent 状态、数据新鲜度、App 版本/签名/健康、key 可用性、日志尾部，已脱敏）。`bun test scripts/diagnostics-summarize.test.ts`：4 passed，已对常驻任务首批数据运行 `--report`。常驻调度、排障表与新会话触发语见 [observation-runbook.md](observation-runbook.md)。

## Blocked

| 项目 | 原因 | 下一步 |
|---|---|---|
| SQLite 每连接 page cache 实际用量 | sqlx/SQLite 未通过 PRAGMA 暴露 | 保持 `page_cache_usage_bytes: null`，不做 FFI |
| malloc 归属、峰值、release 表现 | 计数器不含时间与调用栈；未做 A/B | 后续按 research 的验证协议另立切片 |
| 非 macOS 目标编译 | FR-005 的跨平台分支仅为静态推断，本轮只在 macOS 上编译/测试 | Windows/Linux 验证按需走官方平台流程，不在本切片 |

## Not-run

- 未覆盖会议、锁屏、休眠、显示器插拔等受控场景。
- 未运行 workspace 全量测试或压力工具。
- 未提交、推送、打 tag 或发布。

构建副作用：`build:tauri:dev` 曾重写 `src-tauri/gen/schemas/`，已按项目约定只还原该生成噪声；签名构建未留下已跟踪文件改动。