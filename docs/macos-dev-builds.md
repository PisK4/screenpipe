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

## 本地个人版构建并替换已安装 App

用户已明确授权本地安装替换时，在 `apps/screenpipe-app-tauri` 使用：

```bash
# 只预检，不构建、不替换、不重启 App。
bun run app:install:local --check

# 构建签名本地版、保留旧包并替换、等待采集恢复。
bun run app:install:local
```

实现为 `scripts/install-local-macos.ts`。它调用已有 `bun run tauri:build`，
继续由 machine-wide native build queue 和 sccache 控制编译；没有新增 Makefile
构建链。脚本固定 `SCREENPIPE_LOCAL_EDITION=1`、`SCREENPIPE_I18N_MODE=cached`
和遥测关闭，并从子进程环境清除隔离 E2E 的 seed、端口、数据目录、API key
和 Cargo profile/target 覆盖。源码改动不会自动提交，构建生成的 schema 差异
需要 Agent 查看后单独处理，脚本不执行 git restore/reset。

前提条件是 macOS、完整 Xcode、Bun、Rust 工具链和 sccache 已安装，且 `cargo`
可从 PATH 找到。签名默认复用已安装 App 的证书名称；也可通过
`APPLE_SIGNING_IDENTITY` 选择现有证书。候选包必须通过旧 App 的 designated
requirement 校验，不能换成 ad-hoc 签名。签名私钥须已在本机钥匙串中可用。
本机 Rust 不在默认 PATH 时，先把已安装工具链的 `bin` 加入 PATH。

该命令限定为：更新 `/Applications/screenpipe.app`，旧实例已在 3030/11435
正常录屏并使用 `~/.screenpipe/storage/`，且注册了匹配 PID、启动时间、CDHash
和用户的主动交接身份。暂停、搜索服务模式、不健康采集、其他 edition、
非标准端口和首次安装均会在替换前报错，避免改变用户当前录制意图。
`--check` 的真实环境检查也遵守这些条件。

替换流程如下：

1. 先持有每用户安装锁，防止不同 Worktree 同时安装，再校验旧包、进程和健康状态。
2. 在官方队列里构建、签名，检查版本未降级以及新旧包签名要求一致。
3. 用 `ditto` 暂存并验签，重新确认构建期间旧 App、进程和录制状态未改变。
4. 通过 macOS `renamex_np(RENAME_SWAP)` 原子交换 bundle，旧包完整保留在
   `/Applications/.screenpipe-local-install.*/screenpipe.app`。
5. 向已有 App 发 `aevtrapp` 重新打开事件，让旧实例调用
   `manual_handoff::reopen` 保存设置、停止 capture、排空 HTTP 和关闭 SQLite，
   然后退出并启动磁盘上的新包。不能直接启动候选包：另一条 takeover 路径
   会对旧 PID 发 SIGTERM，不能证明活动录制已排空。共用交接 helper 在旧 PID
   约 5 秒内未退出时放弃启动，退出码 75 并在
   `~/.screenpipe/update-install.log` 写入 `relaunch_cancelled`；旧实例继续运行，
   不会叠加第二个实例。
6. 最多等待 120 秒，确认旧 PID 退出、新 PID 的交接记录包含候选 CDHash、
   新实例持有标准端口和原数据库、健康为 ready/healthy，并观察同一 PID 的
   本轮持久帧计数再次增长，才输出验证通过。若旧实例主动交接受阻，脚本只在
   “旧 PID 已退出、交接 helper 已不在、已安装可执行进程尚未运行、标准端口仍为空”
   同时成立时做一次 LaunchServices 兜底；端口尚未监听不能推断新实例未启动，
   `ps` 检查失败会直接报错而不是当作已退出。

安装目录的 `install.json` 保存源码路径、新旧 hash、备份路径、PID 和阶段，
不保存密钥或屏幕内容。失败后保留备份与当前实例，不强杀、不自动回滚活动
App、不清 TCC，也不把端口已监听当作成功。若 120 秒内没有新帧，先查
`~/.screenpipe/update-install.log`、App 日志和系统权限；录制在空闲、隐私保护
或屏幕锁定时可能没有新帧，因此超时只能说明验证未完成。停止或回滚应先
确认当前进程和数据写入状态，不能直接启动备份覆盖运行中的新版。

这属于本机开发安装，不是公开发布，也不提供零中断保证。本次手动安装观察到
capture 约 6 秒重启、首帧持久化总间隔约 40 秒。脚本本身通过了临时目录原子
交换测试、签名/版本/环境隔离/健康判断测试和真实 `--check`；没有为了测试
脚本再次重启已恢复健康采集的 App。

相关检查（无需原生编译）：

```bash
bun test scripts/install-local-macos.test.ts
bun node_modules/typescript/bin/tsc --noEmit --target esnext --module esnext \
  --moduleResolution bundler --types bun --skipLibCheck \
  scripts/install-local-macos.ts scripts/install-local-macos.test.ts
```
