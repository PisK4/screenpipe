# Fast native development builds

<!-- doc-covers: none -->

There are exactly four normal native-development commands. Run them from
`apps/screenpipe-app-tauri`:

```bash
# Live frontend + native app loop.
bun run dev:tauri

# One-shot native test binary, without packaging an installer or app bundle.
bun run build:tauri:dev

# E2E-capable one-shot test binary.
bun run build:tauri:e2e

# Native app tests; append ordinary cargo-test filters and flags.
bun run test:tauri activity_history::tests
```

The Tauri build scripts pass the named profile as Cargo runner arguments:
`-- --profile debug-dev`; the native-test command passes the same profile
directly to Cargo. The space-separated Tauri form matters. It makes Tauri
2.11.2 select `src-tauri/target/debug-dev`; `--debug` instead selects Cargo's
built-in `dev` profile.

Do not add `cargo clean`, a shared `CARGO_TARGET_DIR`, incremental/profile
environment overrides, or one-off compiler-cache settings. The checked-in
`debug-dev` profile is the single source of truth: no first-party debuginfo,
high parallel codegen, and no per-worktree incremental state.

## System-wide build queue and cache

The four commands above and the signed build script all use one per-user build
slot on macOS. A second worktree waits instead of starting another cold native
compile on the same CPU. Queue output names the current build, PID, worktree,
and wait time; inspect it directly with:

```bash
bun run build:tauri:status
```

The coordinator keeps each worktree's own `src-tauri/target` directory so
concurrent checkouts cannot corrupt one another. It configures the existing
machine-wide sccache server with every live Screenpipe worktree as a base
directory. Eligible dependency objects can therefore be reused across
worktrees without sharing target directories. The worktree list is refreshed
before every queued native build. Do not point a second sccache server at the
same local cache directory; sccache local storage supports only one server.

Never run raw `cargo` or Tauri commands against `src-tauri`. They bypass the
system lock; a later queued build may legitimately restart sccache while
refreshing its worktree bases, causing the unqueued build to compile locally.
If the queue or cache is unavailable, stop instead of accepting that fallback.

`bun run dev:tauri` queues only its initial Cargo warm-up. It releases the build
slot before starting the long-running Tauri dev process, so an open app does not
block every later build. Subsequent hot-reload compiles belong to that live dev
session and are not queued.

For React/layout-only work, `bun run dev:web` is still faster because it avoids
Rust entirely.

## macOS permissions

Signing is separate from the normal build loop. Only create a signed `.app`
when the test specifically needs a stable macOS TCC identity across rebuilds:

```bash
apps/screenpipe-app-tauri/scripts/build_macos.sh
```

That script enters the same system build queue, uses the same `debug-dev`
profile, builds only the macOS app bundle, and signs it with its configured
development identity. Set
`APPLE_SIGNING_IDENTITY` to use a different stable certificate. Normal
development builds should not copy its packaging/signing steps; otherwise use
the development commands above.

## 本地构建并替换已安装 App

用户已明确授权本地安装替换时，在 `apps/screenpipe-app-tauri` 使用：

```bash
# 只预检，不构建、不替换、不重启 App。
bun run app:install:local --check

# 构建签名 App、保留旧包并替换、等待采集恢复。
bun run app:install:local
```

实现为 `scripts/install-local-macos.ts`。它调用已有 `bun run tauri:build`，
继续由 machine-wide native build queue 和 sccache 控制编译；没有新增 Makefile
构建链。脚本固定 `SCREENPIPE_I18N_MODE=cached` 和遥测关闭，并从子进程环境清除隔离 E2E 的 seed、端口、数据目录、API key
和 Cargo profile/target 覆盖。源码改动不会自动提交，构建生成的 schema 差异
需要 Agent 查看后单独处理，脚本不执行 git restore/reset。

前提条件是 macOS、完整 Xcode、Bun、Rust 工具链和 sccache 已安装，且 `cargo`
可从 PATH 找到。签名默认复用已安装 App 的证书名称；也可通过
`APPLE_SIGNING_IDENTITY` 选择现有证书。候选包必须通过旧 App 的 designated
requirement 校验，不能换成 ad-hoc 签名。签名私钥须已在本机钥匙串中可用。
本机 Rust 不在默认 PATH 时，先把已安装工具链的 `bin` 加入 PATH。

该命令只更新 `/Applications/screenpipe.app`，预检按三种状态分流：

- `recording`：App 运行中且采集意图为开，3030/11435 同 PID、交接身份和
  健康持久帧都成立；替换后要求同一新 PID 的持久帧继续增长。
- `paused`：App 运行中但用户已暂停采集（含 Quit-to-search），要求 3030/11435
  同 PID、交接身份匹配、`/install-state` 的 `capture_intended=false`，且
  `/health` 的 `startup.phase=ready`。预检不再要求持久帧。
- `not_running`：3030/11435 无 listener，且当前用户没有任何 `screenpipe-app`
  主进程或交接 helper（包括其他 Worktree 的 dev 构建）。仍校验已安装包签名、
  版本与构建前提。

端口 owner 矛盾、有进程无 listener、`/install-state` 不可读或状态矛盾、启动
阶段未 ready 时一律拒绝，不猜测采集意图。旧版本没有 `/install-state` 时，只有
新鲜健康持久帧能回退为 `recording`；没有帧就拒绝，绝不推断为暂停。
`--check` 只打印所选模式与将执行的路径，不构建、不替换、不重启。
进程启动时间核验只对 `ps -o lstart=` 子进程固定 `LC_ALL=C` 与 `TZ=UTC`，
按固定字段解析为 UTC；不依赖系统语言或宿主时区，也不改变其他命令的环境。
无法解析的时间与交接时间不匹配分别报错，不会跳过 PID／CDHash／启动时间校验。

替换流程如下：

1. 先持有每用户安装锁，防止不同 Worktree 同时安装，再校验旧包、进程和状态。
2. 在官方队列里构建、签名，检查版本未降级以及新旧包签名要求一致。
3. 用 `ditto` 暂存并验签，重新确认构建期间旧 App、进程、端口、采集意图和
   启动阶段未改变；任何变化都取消替换并保留备份。
4. 若用户处于暂停（或未运行时存在可信持久暂停），在交换前写入
   `~/.screenpipe/install-handoff.json`（0600，含目标 CDHash、写入时间和
   `search_only`；600 秒内有效）。旧实例不读取它；新实例在启动早期校验
   CDHash 与 TTL 后保持暂停，并由安装脚本在阶段 A 完成后清理。
5. 通过 macOS `renamex_np(RENAME_SWAP)` 原子交换 bundle，旧包暂存在
   `/Applications/.screenpipe-local-install.*/screenpipe.app`。验证通过
   （`capture_verified`、`intent_verified` 或冷启动 `startup_verified`）后脚本删除
   这份备份，只留 `install.json`；`capture_unverified` 或中途失败时保留备份。
6. 运行中的实例通过 `aevtrapp` 重新打开事件完成交接；未运行实例在交换后由
   `open -a` 冷启动。不能直接启动候选包：另一条 takeover 路径会对旧 PID 发
   SIGTERM，不能证明活动录制已排空。共用交接 helper 在旧 PID 约 5 秒内未
   退出时放弃启动，退出码 75 并在 `~/.screenpipe/update-install.log` 写入
   `relaunch_cancelled`；旧实例继续运行，不会叠加第二个实例。
7. 阶段 A（90 秒）只确认旧 PID 退出、新 PID 注册候选 CDHash 并使用原
   `~/.screenpipe/storage/` 数据库、持有 3030/11435、`startup.phase=ready`。
   阶段 B 只在 `recording` 模式要求同一 PID 的 `frames_db_written` 连续增长
   且 `frame_status=ok`，独立 600 秒超时；超时记为 `capture_unverified`，
   表示“替换成功、采集未确认”，不能报成替换失败。`paused` 或可信持久暂停
   在阶段 A 后额外要求新实例仍报告 `capture_intended=false`。
8. 若旧实例主动交接受阻，只在“旧 PID 已退出、交接 helper 已不在、已安装
   可执行进程尚未运行、标准端口仍为空”同时成立时做一次 LaunchServices 兜底；
   端口尚未监听不能推断新实例未启动，`ps` 检查失败会直接报错而不是当作已退出。

安装目录的 `install.json` 保存源码路径、新旧 hash、备份路径、安装模式、PID
和阶段（`staged`/`swapped`/`launching`/`startup_verified`/`capture_verified`/
`capture_unverified`/`intent_verified`）以及 `backupRemoved`，不保存密钥或屏幕内容。失败后保留
备份与当前实例，不强杀、不自动回滚活动 App、不清 TCC，也不把端口已监听当作
成功。停止或回滚应先确认当前进程和数据写入状态，不能直接启动备份覆盖运行中
的新版。

采集暂停只在本进程内保留：安装不会把用户的主动暂停或 Quit-to-search 改写为
重新录制；普通手动打开 App 的既有启动语义不变（Quit 后的首次普通启动仍会
正常开始录制）。

这属于本机开发安装，不是公开发布，也不提供零中断保证。真实替换仍需用户明确
授权；`--check` 可以在用户当前 App 状态下只读执行。脚本本身通过了临时目录
原子交换测试、签名/版本/环境隔离/健康判断、三态分类与意图标记测试和真实
`--check`。

相关检查（无需原生编译）：

```bash
bun test scripts/install-local-macos.test.ts
bun node_modules/typescript/bin/tsc --noEmit --target esnext --module esnext \
  --moduleResolution bundler --types bun --skipLibCheck \
  scripts/install-local-macos.ts scripts/install-local-macos.test.ts
```
