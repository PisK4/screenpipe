# 本地个人版 Pipe 开放与实机验收

日期：2026-11-17
分支：`fix/local-edition-pipes-e2e`
Worktree：`/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe/.claude/worktrees/local-edition-pipes-e2e`

## 结论

本地个人版启动配置和 `set_cloud_token(null)` 刷新路径已取消非模板 Pipe 的商业数量上限。本地构建、普通构建及 managed 部署矩阵回归通过；真实 App 在无产品账号状态下安装 4 个禁用 Pipe，并通过策略刷新、应用内重启和进程强制终止后的手动重启，确认它们均能从同一隔离数据目录恢复。

无账号启动及历史读取路径得到实机验证：隔离实例中的 49 小时合成历史可由 HTTP、MCP stdio 和 CLI 读取。独立 E2E 包因 Accessibility denied 而未产生真实帧；该实例的暂停／恢复持久写入验收仍 blocked。后续按用户要求重新构建并替换 `/Applications/screenpipe.app`，沿用原数据目录和已有系统权限，已验证无账号启动、正常交接排空、切换前真实历史可读和新屏幕帧持续持久化。安装后的 `/health` 为 healthy；音频沿用原配置 disabled，未验收。

## Pipe 策略修改

[store.rs](../../apps/screenpipe-app-tauri/src-tauri/src/store.rs) 的启动配置与 `restricts_paid_local_features()` 共享同一策略；只有本地个人版获得豁免。普通构建的免费／未知状态继续受原来的 `Some(2)` 限制，managed 部署仍走组织模式。 [commands.rs](../../apps/screenpipe-app-tauri/src-tauri/src/commands.rs) 中 token 清除后的运行时策略刷新也使用该 predicate；缺少 settings 时通过 app 模式决定，组织模式保守限额。

`crates/screenpipe-core/src/pipes/mod.rs` 的通用限额执行机制没有删除。没有伪造付费身份，也没有改变 OS 权限、API key、隐私过滤或暂停逻辑。

## 原生构建与测试

所有 `src-tauri` 原生构建和测试都走仓库 `native-build-queue` 脚本。E2E debug-dev 构建通过。用于隔离实机验收的 E2E `.app` 使用本地签名身份 `Fenri Local` 构建，`codesign --verify --deep --strict` 通过；为启用原生 E2E driver 临时调整的构建参数在结束前已还原。随后按用户明确要求，另行构建不含 E2E driver 的签名本地版，并安装到 `/Applications/screenpipe.app`；见下方安装记录。

在 `apps/screenpipe-app-tauri` 执行的相关测试：

- `PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached SCREENPIPE_DISABLE_TELEMETRY=1 SCREENPIPE_DATA_DIR="$PWD/.e2e-data/pipe-regression" SCREENPIPE_AI_TOOLS_HOME="$PWD/.e2e-data/pipe-regression/ai-tools-home" bun run test:tauri pipe`：exit 0，40 passed、0 failed。
- `PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" SCREENPIPE_LOCAL_EDITION=0 SCREENPIPE_I18N_MODE=cached SCREENPIPE_DISABLE_TELEMETRY=1 SCREENPIPE_DATA_DIR="$PWD/.e2e-data/pipe-regression" SCREENPIPE_AI_TOOLS_HOME="$PWD/.e2e-data/pipe-regression/ai-tools-home" bun run test:tauri pipe`：exit 0，39 passed、0 failed。
- `PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached SCREENPIPE_DISABLE_TELEMETRY=1 SCREENPIPE_DATA_DIR="$PWD/.e2e-data/pipe-regression" SCREENPIPE_AI_TOOLS_HOME="$PWD/.e2e-data/pipe-regression/ai-tools-home" bun run test:tauri app_mode::tests::deployment_sources_are_resolved_in_isolated_processes`：exit 0，1 passed；隔离子进程覆盖 11 个 managed／personal 输入场景。
- 原生 CLI：`cargo build --locked --manifest-path ../../Cargo.toml -p screenpipe-engine --bin screenpipe --profile debug-dev`：exit 0。
- MCP：在 `packages/screenpipe-mcp` 执行 `bun run build`：exit 0。
- `git diff --check`：exit 0。
- `bun x tsc --noEmit --target esnext --module esnext --moduleResolution bundler --types bun --skipLibCheck e2e/local-edition.e2e.ts`：exit 0。
- `bun -e 'const r=await Bun.build({entrypoints:["e2e/local-edition.e2e.ts"],write:false});if(!r.success){console.error(r.logs);process.exit(1)}console.log("PASS local-edition.e2e.ts parses")'`：exit 0。

## 实机验收

E2E 脚本：[local-edition.e2e.ts](../../apps/screenpipe-app-tauri/e2e/local-edition.e2e.ts)。结果和截图在被 `.gitignore` 忽略的本机目录：

`apps/screenpipe-app-tauri/e2e/results/local-edition-yC8jWS/`

该目录内有阶段 JSON、`cli-output.jsonl`、合成 fixture 和 `initial-*`、`restart-*`、`crash-recovery-*` PNG。Home 与 Pipe 视图截图已实际查看。临时端口为 API `3171`、focus `11771`、WebDriver `4471`；验收结束时均已释放。隔离 API key 存放在该目录 `.api-key`，权限为 `0600`，没有写入日志或此报告。

实测结果：

- Native auth 状态为 `not_required`，`managed=false`，`historyRestricted=false`。
- 本地 API Bearer key 与产品账号相互独立；未认证 `/search` 返回 HTTP 403。
- 通过 API 安装 4 个 disabled 自定义 Pipe；`set_cloud_token(null)` 后可继续安装。`GET /pipes` 触发磁盘重载，4 个仍存在；应用内重启和强制终止后的手动重启后也都存在。
- 以本轮 App 截图作为 fixture 图像，使用 `/add` 现有 writer 写入约 49 小时前的合成 marker。HTTP `/search` 和 MCP `search-content` 均返回该记录，frame ID 为 `1`。明确这是合成旧历史，不是自然积累的录制。
- 原生 CLI 查询返回 1 条 JSONL 且 marker 匹配。CLI 与运行中的 App 同时打开数据库时，由 macOS `unix-excl` process-exclusive lock 拒绝第二个 DB owner；先通过 E2E `/e2e/search-only/stop-server` 有序停止测试后端、释放数据库后，从干净临时目录执行 CLI，读取成功。全部重启验收完成且测试 App 关闭后，又实际执行一次 CLI，仍读到 frame ID `1`；结果见 `cli-after-recovery-result.json`。在线阶段的脚本只校验这类独立 CLI 输出，不会并发打开数据库。
- 应用内重启：PID `58108` → `64281`；新进程报告 `capture_intended=true`、`capture_running=true`，同一目录中的历史和 Pipe 可读。
- 异常退出恢复：仅对核实为本轮 E2E binary 的 PID `54306` 执行 `SIGKILL`；随后手动启动 PID `58108`，历史和 Pipe 可读。此项证明手动重启后的恢复，不代表自动 watchdog 恢复。
- 显式调用 `stop_capture` 后 `is_capture_paused=true`，合成旧历史仍能查询，token 清除后 4 个 Pipe 保留。暂停前帧数为 0，暂停后仍为 0，所以真实采集停止写入／drain 状态没有可测试的活动采集，报告标记 blocked。
- `start_capture` 后仍未观察到新持久帧，标记 blocked。日志中可见 sharing-control scene metadata 因 Accessibility permission unavailable 而无法识别，截图源进入 `waiting_for_stream`；`frames_db_written` 始终为 0。
- 权限状态：`screenRecording=granted`、`accessibility=denied`、`microphone=empty`。本轮 E2E seed 为 `onboarding,no-audio`；未验收真实音频输入、持久化或转录。

在线阶段实际调用形式如下；其中 `PHASE` 为 `initial`、`restart` 或 `crash-recovery`，`TEST_PID` 必须是已核验的隔离实例：

```bash
SCREENPIPE_ACCEPTANCE_ROOT="$PWD/e2e/results/local-edition-yC8jWS" \
SCREENPIPE_ACCEPTANCE_PID="$TEST_PID" \
SCREENPIPE_ACCEPTANCE_PHASE="$PHASE" \
SCREENPIPE_ACCEPTANCE_CLI_OUTPUT="$PWD/e2e/results/local-edition-yC8jWS/cli-output.jsonl" \
bun e2e/local-edition.e2e.ts
```

早期在线阶段运行退出码为 0，但 JSON 含 blocked，不能据退出码认定全通过。最终脚本已改为有 pending／blocked 时 exit 2，且在 drain 后间隔两次读取计数；该最终收尾版本通过 TypeScript 与 Bun 解析检查，关闭测试 App 后未再实机重跑。真实采集的 blocked 结论保持不变。

CLI 搜索执行形式（每次从 clean temporary directory 启动，路径使用绝对路径；App 必须先停止并释放 DB owner）：

```bash
cd "$(mktemp -d)" && ${SCREENPIPE_CLI:-bun x screenpipe@latest} search "$MARKER" \
  --data-dir "$ABSOLUTE_ISOLATED_DATA_DIR" \
  --start "$START_ISO" --end "$END_ISO" --content-type ocr --json -n 5
```

## 本地 App 重新构建与安装

用户后续明确要求重新打包构建并替换本地 App。2026-11-17 在同一 Worktree、`apps/screenpipe-app-tauri` 目录执行：

```bash
env -u SCREENPIPE_E2E_SEED -u NEXT_PUBLIC_SCREENPIPE_E2E \
  -u SCREENPIPE_DATA_DIR -u SCREENPIPE_API_KEY -u SCREENPIPE_PORT \
  -u SCREENPIPE_FOCUS_PORT -u TAURI_WEBDRIVER_PORT \
  PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" \
  SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached \
  SCREENPIPE_DISABLE_TELEMETRY=1 \
  APPLE_SIGNING_IDENTITY="Fenri Local" \
  bun run tauri:build
```

退出 0；官方队列使用 `signed debug-dev app build`，未走裸 Tauri/Cargo 或缓存 fallback。产物约 498 MB，未经公证。新旧包均为 `screenpi.pe`、版本 `2.7.151`、签名身份 `Fenri Local`。新包 CDHash 为 `29dada52ff39a3f4f135233f5287fcd613dca961`；旧包为 `14f9ca3ef283df9f81ab25362ddf383bc26a17c3`。新包 Info.plist 保留 `SCREENPIPE_DEV_USE_PROD_DATA=1`。

安装过程使用 `ditto` 暂存并校验签名，再通过 macOS `renamex_np(RENAME_SWAP)` 原子交换应用包。旧包完整保留在 `/Applications/.screenpipe-local-install.cc6GGG/screenpipe.app`。未直接启动候选包，因为该路径会向旧 PID 发送 SIGTERM，不能证明录制已排空。实际使用 `osascript -e 'tell application id "screenpi.pe" to «event aevtrapp»'` 向旧实例发送重新打开事件，进入旧实例自身的 `manual_handoff::reopen`。

交接与安装后证据：

- 旧 PID `62278` 于 17:12:29.860 开始正常关闭 capture；17:12:30.868 HTTP 请求排空，17:12:30.891 日志确认 `Closed all SQLite pools`，随后退出。
- 新 PID `55769` 于 17:12:35 启动，executable 为 `/Applications/screenpipe.app/Contents/MacOS/screenpipe-app`。`update-install.log` 中新进程身份的 CDHash 与本次新包一致；3030 和 11435 均由该 PID 持有。
- 启动日志确认 `startup authentication resolved status=NotRequired`，沿用 `/Users/pis/.screenpipe`；数据库仍为原 `storage/<device-id>/index.sqlite`。未清除设置、历史或 TCC 权限。
- capture 在约 5.8 秒后重新启动；`time_to_first_frame_ms` 为 34,803.615，故从旧 capture 关闭至新首帧落盘约 40 秒，不能称作零中断安装。
- `/health` 为 healthy、`frame_status=ok`、startup ready；新版 `frames_db_written` 从 11 → 19 → 43 → 89，最后一轮 `frames_captured=89`、`frames_dropped=0`。音频沿用原配置 disabled。
- 原生 CLI 使用本轮已编译的 `target/debug-dev/screenpipe` 执行 `status --json`，exit 0。在线 status 通过健康接口读取，不并发打开活动数据库；其 `database_counts_available=false`，顶层 frames=0 不能解释为没有历史。
- 使用现有本地 API key，经只读 `/search` 查询切换前的 15:00—16:00 历史，exit 0，返回原 frame ID `2114`、时间 `2026-11-17T15:59:56.511899500+08:00`。仅请求 ID、类型和时间，未保存屏幕文本。结果见隔离证据目录的 `installed-history.json`。
- 新安装包 `codesign --verify --deep --strict /Applications/screenpipe.app` 通过；备份包签名 hash 与旧包一致。

这是已安装 App 的真实采集、排空交接和历史读取验证；没有再次在生产实例上执行暂停／恢复或崩溃测试，也没有向真实目录添加测试 Pipe。

## 后续 Agent 可复用的安装入口

新增 `apps/screenpipe-app-tauri/scripts/install-local-macos.ts`，在 App 目录执行 `bun run app:install:local --check` 只预检，`bun run app:install:local` 调用官方队列构建并安装。使用范围和失败处理统一记录在 `docs/macos-dev-builds.md`，README 已指向同一说明。脚本不执行 git restore/reset，不强杀，不自动回滚活动进程，也不请求或修改 TCC 权限。

脚本验证：

- `bun test ./apps/screenpipe-app-tauri/scripts/install-local-macos.test.ts`：exit 0，5 passed、0 failed、24 个断言。覆盖隔离环境清理、签名解析、版本降级拒绝、持久帧健康条件，以及临时目录中真实 `renamex_np(RENAME_SWAP)`；路径缺失或符号链接不会破坏已安装测试目录。
- `bun apps/screenpipe-app-tauri/node_modules/typescript/bin/tsc --noEmit --target esnext --module esnext --moduleResolution bundler --typeRoots apps/screenpipe-app-tauri/node_modules/@types --types bun --skipLibCheck apps/screenpipe-app-tauri/scripts/install-local-macos.ts apps/screenpipe-app-tauri/scripts/install-local-macos.test.ts`：exit 0。
- 以本机已安装工具链加入 PATH，执行标准 `bun run app:install:local --check`：exit 0，验证 PID 55769、原数据目录、主动交接记录与签名。一次复跑曾因瞬时健康状态不满足要求 exit 1，随后健康恢复后同命令 exit 0；均未替换或重启 App。
- 独立只读复核已完成，核对脚本与原生交接协议、签名验证、进程启动时间单位和健康字段，未发现阻断性正确性或数据安全问题；复核未构建或重启 App。
- 整条自动化构建安装入口没有再次对生产实例执行；本次实际安装已逐步手动完成且通过真实采集验证。脚本测试期间 PID 55769 保持运行，最终检查 `frames_db_written=668`、healthy、`frame_status=ok`；音频仍 disabled。

## 工作区状态

功能改动在 `fix/local-edition-pipes-e2e` Worktree 实现。构建生成的 schemas 噪音已恢复；`lib/utils/tauri.ts` 保留自动导出的一处注释修正，与 Rust 源码一致。`scripts/build_macos.sh` 和 `tauri.conf.json` 临时构建参数已还原。隔离测试实例已关闭，生产实例已通过正常交接切换至本轮新构建。验收完成时尚未 commit 或 merge；用户随后已授权审查本地未提交内容、提交并合并到 `Master-2`。最终提交与合并结果以 git 历史为准；未 push 或公开 release。

剩余验收缺口：独立 E2E 包的真实 pause drain／resume 持久写入，以及音频采集与转录。已安装 App 能正常使用现有系统授权，不应再把隔离 E2E 包的 Accessibility denied 推断为当前已安装 App 的权限状态。
