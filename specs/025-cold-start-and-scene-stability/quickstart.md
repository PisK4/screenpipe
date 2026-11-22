# Quickstart: 验证冷启动安装与场景校验

**Feature**: `specs/025-cold-start-and-scene-stability`
**Prerequisites**: macOS；Bun 1.4.4；Rust 工具链按 `AGENTS.md` 加入 PATH；`sccache` 与 native build queue 可用；当前 App 为本地签名版。不要手工替换 App，不强制终止用户实例。

## 1. 安装脚本纯函数测试（不构建、不重启）

```bash
cd apps/screenpipe-app-tauri
bun test scripts/install-local-macos.test.ts
bun node_modules/typescript/bin/tsc --noEmit --target esnext --module esnext \
  --moduleResolution bundler --types bun --skipLibCheck \
  scripts/install-local-macos.ts scripts/install-local-macos.test.ts
```

预期：三态分类、未就绪拒绝、阶段 A/B、意图标记和既有签名/交换/帧增长测试全部通过。

## 2. 当前环境只读预检

```bash
cd apps/screenpipe-app-tauri
export PATH="/opt/homebrew/opt/rustup/bin:$PATH"
bun run app:install:local --check
```

预期：打印 `recording` 模式与 PID；不构建、不替换、不重启。若当前 App 处于 paused/search-only，应打印 `paused`；若 App 未运行，应打印 `not_running`。`not_running` 且 `search-session.json.capture_paused=true` 时，安装会写意图标记并保持暂停。

## 3. Rust 场景矩阵

```bash
cd <screenpipe 仓库根>   # 本轮即 cold-start-and-scene-stability worktree
cargo test -p screenpipe-screen screenshot_privacy
```

预期：允许窗口的位置/alpha/layer/出现/消失变化不触发 `SceneChanged`；排除窗口扩大/移动/新出现、标题策略变化、Dock 覆盖变化仍触发。

## 4. Tauri 控制端口测试（涉及 `src-tauri` 时）

```bash
cd apps/screenpipe-app-tauri
bun run test:tauri server::tests
```

预期：`/install-state` 返回 PID、capture intent、search-only 状态；不泄漏屏幕内容。

## 5. 真实安装（需用户明确授权，不能默认执行）

```bash
cd apps/screenpipe-app-tauri
bun run app:install:local
```

验收记录：
- `install.json` 的 `mode` 与最终阶段；
- 新 PID、CDHash、3030/11435、原 `index.sqlite`、`startup.phase=ready`；
- `paused` 模式：新实例 `capture_intended=false`，不要求帧增长；
- `not_running` 且 `search-session.json.capture_paused=true`：新实例 `capture_intended=false`；否则记录诊断并按现有正常启动语义；
- `recording` 模式：同一 PID 的 `frames_db_written` 连续增长且 `frame_status=ok`；若 stage B 超时，记录 `capture_unverified`，不要把它误报成替换失败。

## 6. 真实浮层观察（修复前后对比）

在浮层活跃期记录：

```bash
curl -s http://127.0.0.1:3030/health
grep -E 'desktop scene changed during privacy capture|window-filtered capture timed out while reselecting' \
  ~/.screenpipe/screenpipe-app.$(date +%F).log | tail
```

比较修复前后的 `frames_db_written`、`frames_corrupt_black` 和上述日志计数；以同一窗口/同一浮层场景对比，不承诺固定帧率。
