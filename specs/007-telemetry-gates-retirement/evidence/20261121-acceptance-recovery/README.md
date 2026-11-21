# SDD 007 合并后验收修复

## 范围与基线

- WorkTree：`/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe-worktrees/sdd007-acceptance-recovery`
- 分支：`fix/sdd007-acceptance-recovery`
- 基线：`a372d9e79674da78712b9a6127280017608b80ee`
- 本轮范围：T070 本地技能管理；T071 SDK 锁文件和 `--locked` 验证。
- T063 和既有 failed/blocked/not-run 结果保持原状态；补充的 SDK Node 全量运行未通过，详见 T071，不计作通过证据。

## T070：本地技能管理

`apps/screenpipe-app-tauri/src-tauri/src/skills.rs` 移除已无消费者的企业托管技能包校验、跨目的地同步、托管目录写入和组织标记权限判断。保留本地导入、列表、删除、内置技能名称保护和路径安全检查。`apps/screenpipe-app-tauri/lib/utils/tauri.ts` 仅移除了生成器随 Rust 注释变化而清掉的旧注释，命令签名未变。

原生定向测试：

```bash
cd apps/screenpipe-app-tauri
PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" bun run test:tauri skills
```

结果：退出码 **0**，**16 passed / 0 failed**。

本地版 E2E 构建：

```bash
cd apps/screenpipe-app-tauri
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached \
PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" \
bun run build:tauri:e2e
```

结果：退出码 **0**；经官方原生构建队列完成。脚本刷新了 4 个受管 `src-tauri/gen/schemas/` 文件，构建后已逐项恢复。

E2E 探针 `skills-local-import.spec.ts` 用临时数据目录、`onboarding,no-recording` seed 和端口 `4457/11447/11446` 运行。命令：

```bash
cd apps/screenpipe-app-tauri
SCREENPIPE_E2E_DATA_DIR=/tmp/sp007-t070-e2e.V4L6m3/data \
SCREENPIPE_E2E_SEED=onboarding,no-recording \
SCREENPIPE_E2E_WEBDRIVER_PORT=4457 SCREENPIPE_PORT=11447 \
SCREENPIPE_FOCUS_PORT=11446 SCREENPIPE_NO_UPDATE_CHECK=1 \
bun run test:e2e -- --spec /Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe-worktrees/sdd007-acceptance-recovery/specs/007-telemetry-gates-retirement/evidence/20261121-acceptance-recovery/skills-local-import.spec.ts
```

最终结果：退出码 **0**，**2 passing / 0 failing**。测试确认：含旧组织标记的技能可导入、列出、删除；副本保留 `SKILL.md` 和 `.screenpipe-managed.json` 原文；删除副本不删除或改写来源目录；内置 `screenpipe-api` 名称仍被拒绝。

探针第一次运行暴露其自身的断言写法不符合 WDIO `expect` 接口；修正断言后第二次仍有一处同类写法，最后一次修正后通过。首次失败不代表产品命令失败，不计作通过证据。原生完整测试中的既有失败见 `acceptance.md` §24.2；定向运行没有覆盖这些失败项。

额外收尾检查：`cd apps/screenpipe-app-tauri && bun run typecheck` 退出码 **0**。绑定一致性检查 `cd apps/screenpipe-app-tauri && PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" bun run bindings:check` 退出码 **0**，内部原生探针 **1 passed**。第一次未把 Rust 工具链加入 `PATH`，命令因找不到 `cargo` 退出；补齐路径后复跑通过。两次构建刷新生成资源后，`src-tauri/gen/schemas/` 均无工作树差异。

E2E 只隔离 Screenpipe 数据目录；没有隔离 `HOME`。Pi title helper 仍可能读写真实 `~/.screenpipe/pi-title`，所以本轮不声称所有测试写入均完全隔离。测试使用 `onboarding,no-recording` seed，不写真实录制数据。

## T071：SDK 锁文件

`packages/sdk/Cargo.lock` 与移除遥测依赖后的 SDK workspace 保持一致。锁文件哈希：

```text
967d4b70f0d945f0d9f5f73d0d9d2e642312079f25d408cdbb331c2e94711e3f
```

SDK Bun 依赖：`cd packages/sdk && bun install --frozen-lockfile` → 退出码 **0**。

CI 目标锁定测试（Rust/Cargo **1.94.0**）：

```bash
cd packages/sdk
cargo test --locked --workspace --lib --target aarch64-apple-darwin
cargo test --locked -p screenpipe-recorder --test sqlite_coordinator --target aarch64-apple-darwin
```

结果：workspace lib 退出码 **0**（recorder **38 passed**、Tauri bridge **11 passed**、SDK root **0 tests**）；SQLite coordinator 退出码 **0**（**1 passed**）。

SDK N-API 目标构建（stable Rust/Cargo **1.98.0**）：

```bash
cd packages/sdk
PATH="/Users/pis/.rustup/toolchains/stable-aarch64-apple-darwin/bin:$PATH" \
bun run build --target aarch64-apple-darwin --cargo-flags="--locked"
```

结果：退出码 **0**，生成 arm64 macOS 原生模块；Cargo.lock 构建前后哈希相同。构建日志有 `rust-objcopy` 因缺少 `libLLVM.dylib` 而无法剥离调试信息的 warning，该步骤非致命，最终构建成功。

相关 Node 回归：三个 SDK 遥测退役测试文件 **9 passed**；`lifecycle.test.mjs` 单文件重跑 **7 passed**。补跑 `cd packages/sdk && bun run test` 后退出码 **1**：**84 项中 77 passed、2 failed、5 skipped**。失败是 `framesWritten()` 预期增加但实际为 `0 -> 0`，以及 `mixed audioLevel+snapshot burst` 耗时 **231,829 ms**，超过 10 秒门槛。隔离复跑混合压力用例时，CoreGraphics 截图回调 2 秒未返回，该用例被标记为环境跳过（**1 skipped**）。SDK 源码没有本轮改动；这些失败发生在屏幕采集路径，但尚未在正常解锁、可采集的实机条件下复验，故保留 failed 结果，不归因为本轮回归，也不改写成通过。输出保留在 `/tmp/sp007-acceptance-20261121/sdk-node-final.log` 与 `/tmp/sdd007-sdk-stress-rerun.log`。该补充全量测试不是 T071 的 CI `--locked` 验证项；合入后需在可采集的实机条件下重跑。

## 未覆盖

- T063 仍缺真实屏幕录制、权限页可视证据和独立原生时间线可视证据，仍为 blocked / 未勾选。
- Windows SDK 目标、跨平台技能行为和发布产物矩阵未运行。
- SDK Node 全量运行失败，隔离复跑因截图回调超时而跳过；屏幕采集路径需在 `Master-2` 可采集的实机条件下复验，不据此宣称全量通过。
