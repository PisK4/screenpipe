# Acceptance: macOS 安装交接单次启动

**代码基线**: `9bd43b6d5d86c74d7fad4e824b6722838153dfda`
**实施分支/目录**: `fix/macos-install-single-launch`，独立 worktree `screenpipe-worktrees/macos-install-single-launch`
**相关未提交 diff**: `apps/screenpipe-app-tauri/scripts/install-local-macos.ts`、同目录 `.test.ts`、`src-tauri/src/process_exit.rs`、`docs/macos-dev-builds.md`，以及本规格目录。
**环境**: macOS 27 / Darwin 27.0.0，Apple Silicon；Bun 1.4.4；Rust 1.94.0（`debug-dev` profile）；官方 native build queue + sccache 可用。测试日期 2026-11-18。

## 结果

| 需求/场景 | 检查与精确命令 | 环境与 fixture | 结果 | 证据、限制与下一步 |
|---|---|---|---|---|
| FR-001/003、SC-001/003 | `cd apps/screenpipe-app-tauri && bun test scripts/install-local-macos.test.ts` | 纯决策/解析 fixture、真实 `ps` 输出、临时 `/bin/sh` 子进程（exec 前与 exec 后） | passed：12 pass / 0 fail，51 expect | 覆盖 helper 等待、慢启动无监听、端口存在、旧实例存活、`ps` 失败、跨 PID 帧计数、真实 ps 的 helper 标记与 exec 后 `args[0]` 识别；不含真实签名安装 |
| FR-004/005、SC-003 | `bun node_modules/typescript/bin/tsc --noEmit --target esnext --module esnext --moduleResolution bundler --types bun --skipLibCheck scripts/install-local-macos.ts scripts/install-local-macos.test.ts` | 依赖按 `bun.lock` 安装（`bun install --frozen-lockfile`） | passed：exit 0 | 既有签名/环境/版本/原子交换/持久帧用例保持通过 |
| FR-002、SC-002 | `cd apps/screenpipe-app-tauri && PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" bun run test:tauri process_exit::tests` | 真实 `/bin/sh` helper、存活旧进程、临时 `SCREENPIPE_DATA_DIR` | passed：5 passed / 0 failed，1569 filtered；编译 4m48s；新用例断言退出码 75、未执行目标、日志含 `relaunch_cancelled` | 官方队列入口；测试后按 `AGENTS.md`仅还原被重写的 `src-tauri/gen/schemas/` |
| FR-005 调用方回归 | `cd apps/screenpipe-app-tauri && PATH=".../1.94.0-aarch64-apple-darwin/bin:$PATH" bun run test:tauri manual_handoff::tests` | 同一 helper 的另一个调用方（reopen）与既有身份选择测试 | passed：3 passed / 0 failed / 1 ignored（需一次性 macOS guest 的真实失败交接）；1m12s | 说明共享 helper 语义变化未破坏既有交接选择逻辑 |
| 真实安装替换 | not-run | 当前已安装 App 正在健康采集（本轮未重启、未重装） | not-run | 需用户单独授权的下一次安装验证；fixture 不能替代签名包实机交接 |
| 重复/慢启动实测、系统授权日志 | not-run / blocked | — | not-run | 本轮不改 replayd/TCC；此前日志只证明两个旧 PID 的授权请求残留，未证明两个采集 App 同时运行 |

## 需求对应

- **FR-001/FR-003**：`shouldRelaunchThroughLaunchServices` 四项同时成立才返回 true；`classifyProcessStamp` 对非“exit 1 + 空输出”抛出；测试分别覆盖。
- **FR-002**：helper 轮询后二次 `kill -0`，仍存活则写诊断并以 75 退出；两个调用方（`manual_handoff::reopen`、`try_app_relaunch_with_home`）签名与参数不变。
- **FR-004**：`frameGrowth` 按 PID 重新起算，跨进程计数不再拼接；成功仍要求 `verifyOwner` 与持久帧增长。
- **FR-005**：安装锁、验签、主动排空、单实例/DB writer 保护、原数据目录与失败保留逻辑未改；成功判据未放宽。

## 关键实现依据

- 实测 `ps -ax -o pid=,uid=,comm=,args=` 中 `comm` 截断到 16 字符（运行中的 App 显示 `/Applications/sc`，而 `ps -p <pid> -o comm=` 仍给全路径），因此实例识别使用 `args` 首项；真实 `exec -a` 子进程复现了 exec 后 `args[0]` 为可执行路径的形态。
- 实测 `sh -c` 对单条简单命令会直接 exec，标记从 ps 消失；真实 helper 含循环，exec 前 `comm=/bin/sh` 且 `$0` 标记可见，exec 后 PID 不变、`args[0]` 变为可执行路径。测试 fixture 使用循环脚本与 `exec -a` 分别覆盖这两种形态。
- 旧 helper（改动前安装）也使用相同标记；安装脚本守卫不依赖 helper 版本，但该兼容路径只能等到一次真实安装才算实机验证。

## 限制与剩余风险

- `classifyProcessStamp` 把“exit 1 且 stdout/stderr 均为空”视为已退出，这是 macOS `ps -p` 对不存在 PID 的实测语义；若 `ps` 未来以同样形式异常失败，会被误判。无效参数与权限类失败实测都带 stderr，会正确抛错。本条是平台语义边界，不是本轮已验证的故障。
- helper 超时取消后，旧进程若被外部卡死，更新不会自动重启新版本；旧实例继续录制，需用户正常退出后重试（诊断可查）。
- 若旧进程退出后变成长时间未回收的僵尸，`kill -0`/`ps` 仍可能显示其存在，交接会保守取消而非启动新实例。
- `ps` 快照与 `open -a` 之间仍有极小竞态；原生单实例与 DB 生命周期锁仍负责最终裁决，本轮目标是消除安装链自身制造的额外启动，不是把所有外部启动物理串行化。
- 未验证睡眠/唤醒、长期运行和真实签名安装；这些不在本轮切片内。
- 未提交、未推送、未发布；未修改 TCC、replayd 或用户数据。