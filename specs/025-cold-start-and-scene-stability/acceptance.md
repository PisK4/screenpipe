# Acceptance: 冷启动本地安装与截图场景校验容忍

**Feature**: `specs/025-cold-start-and-scene-stability`
**基线**: `49a241ece503df21dd84f717a046456e73a714b2`（Master-2）
**Worktree**: `screenpipe-worktrees/cold-start-and-scene-stability`，分支 `feature/025-cold-start-and-scene-stability`
**记录时间**: 2026-11-22（本机 macOS）

## 基线

- `git rev-parse HEAD` → `49a241ece503df21dd84f717a046456e73a714b2`。
- 基线时 worktree 只有未跟踪的 `specs/025-cold-start-and-scene-stability/`；本轮代码改动见 `git status --short` / `git diff`。
- 真实环境快照（改动前）：`/Applications/screenpipe.app` PID 34175 持有 3030/11435；`/health` 当时为 `status=degraded`（`vision_write_stalled`，帧停在 681 不再增长）。

## 调用方与未覆盖分支清单（T001）

- `install-local-macos.ts`：`install()`、`persistedFrames`、`verifyOwner` 只在本脚本和 `install-local-macos.test.ts` 使用；`app:install:local` 由 `apps/screenpipe-app-tauri/package.json` 注册。
- `search_only::prepare_manual_handoff` / `initialize`：交接路径在 `manual_handoff/macos.rs`；`initialize` 在 `main.rs:1156`（store 初始化之后、`set_capture_intent(true)` 之前）。
- `validate_scene_excluding`：调用点只有 `prepare()`（macos.rs）与同文件测试；`same_composition` 仅剩 `same_dock_coverage` 使用。
- 未覆盖分支：真实 `paused` / `not_running` 安装替换、真实浮层活跃期观察都需要用户显式授权或对应 App 状态；本轮未执行，按下表标记 blocked/not-run。

## 结果矩阵

| 检查 | 命令 | 结果 | 证据/限制 |
|---|---|---|---|
| 安装脚本纯函数 | `cd apps/screenpipe-app-tauri && bun test scripts/install-local-macos.test.ts` | passed（18 tests） | 三态分类、端口 owner 矛盾、未就绪拒绝、not_running 持久暂停、标记字段/清理、阶段 A/B、既有签名/交换/帧增长 |
| 安装脚本类型 | `bun node_modules/typescript/bin/tsc --noEmit --target esnext --module esnext --moduleResolution bundler --types bun --skipLibCheck scripts/install-local-macos.ts scripts/install-local-macos.test.ts` | passed（exit 0） | 首次在 worktree 执行 `bun install --frozen-lockfile`，bun 缓存命中 |
| 控制端口路由 | `cd apps/screenpipe-app-tauri && bun run test:tauri server::tests` | passed（19 passed） | `/install-state` 只返回 5 个布尔/整数键；矛盾状态拒绝 |
| 暂停意图标记 | `cd apps/screenpipe-app-tauri && bun run test:tauri search_only::tests` | passed（9 passed） | 标记字段/TTL/哈希不匹配/损坏清理、既有会话语义保持 |
| 安装暂停门控 | `bun run test:tauri capture_intent_tests` | passed（2 passed） | 安装暂停下 `set_capture_intent(true)` 仍得到 `capture_intended=false`；清除后恢复 |
| 场景矩阵 | `cargo test -p screenpipe-screen screenshot_privacy` | passed（68 passed） | 允许表面几何/alpha/layer/出现消失放行；排除表面移动/缩放/消失/新出现、标题策略、Dock alpha 拒绝 |
| 真实 `--check` | `cd apps/screenpipe-app-tauri && bun run app:install:local --check` | blocked | 当前 App 是旧构建（无 `/install-state`）且 `/health=degraded`（vision DB 写入停滞），脚本按设计拒绝；未构建、未替换、未重启 |
| 真实 paused 安装 | 需用户暂停 App 后授权 | not-run | Agent 不得停止/暂停/重启用户实例 |
| 真实 not_running 安装 | 需用户退出 App 后授权 | not-run | 未执行 |
| 真实浮层观察 | 需新构建安装后日志计数对比 | blocked | 未授权替换，未执行 |
| 差异检查 | `git diff --check` | passed（exit 0） | — |

## 详细运行记录

### 1. Bun 纯函数测试

```text
cd apps/screenpipe-app-tauri
bun test scripts/install-local-macos.test.ts
→ 18 pass, 0 fail, 94 expect() calls
```

### 2. TypeScript 类型检查

```text
bun node_modules/typescript/bin/tsc --noEmit --target esnext --module esnext \
  --moduleResolution bundler --types bun --skipLibCheck \
  scripts/install-local-macos.ts scripts/install-local-macos.test.ts
→ exit 0（无输出）
```

### 3. 原生控制端口测试

```text
cd apps/screenpipe-app-tauri
bun run test:tauri server::tests
→ test result: ok. 19 passed; 0 failed; 0 ignored; 1151 filtered out
```

### 4. 场景矩阵

```text
cargo test -p screenpipe-screen screenshot_privacy
→ test result: ok. 68 passed; 0 failed; 0 ignored; 214 filtered out
```

### 4.1 暂停意图标记与门控

```text
cd apps/screenpipe-app-tauri
bun run test:tauri search_only::tests
→ test result: ok. 9 passed; 0 failed; 0 ignored; 1161 filtered out

bun run test:tauri capture_intent_tests
→ test result: ok. 2 passed; 0 failed; 0 ignored; 1168 filtered out
```

### 5. 真实 `--check`（blocked）

```text
cd apps/screenpipe-app-tauri
PATH="/opt/homebrew/opt/rustup/bin:$PATH" bun run app:install:local --check
→ Error: 旧版本未提供 /install-state，且没有健康持久帧证明正在录制；拒绝猜测采集状态
→ exit 1
```

原因：当前安装的是基线版本 2.7.151，没有 `/install-state`；同一时刻 `/health`
返回 `status=degraded`（`vision_write_stalled`，`last_frame_timestamp` 停在
`2026-11-22T15:57:37+08:00`）。脚本按 FR-001/FR-002 拒绝，不把未知状态猜成
`paused`。本次没有构建、替换或重启 App；`/Applications/screenpipe.app` 与
PID 34175 未改变。

## 对照 FR / SC

| 项 | 状态 | 说明 |
|---|---|---|
| FR-001 三态分类 | passed（fixture） | `classifyInstallMode` 覆盖 recording/paused/not_running、矛盾与未就绪拒绝 |
| FR-002 暂停不以帧为前提 | passed（fixture） | `paused` 分类不读取 `persistedFrames`；矛盾帧会拒绝 |
| FR-003 保留暂停意图 | passed（fixture/code review） | 0600 标记、CDHash/TTL 校验、`INSTALL_PAUSED` 门控 `set_capture_intent`、显式 resume 清除；真实替换 not-run |
| FR-004 阶段 A/B 分离 | passed（fixture） | 90s/600s 独立超时；`capture_unverified` 不报替换失败 |
| FR-005 原子交换/备份/单实例 | passed（既有测试 + code review） | 既有 `swapBundles`/签名/进程检查测试保持通过；真实替换 not-run |
| FR-006 排除/允许表面区分 | passed（Rust 矩阵） | 见 68 passed |
| FR-007 标题策略与 Dock 覆盖 | passed（Rust 矩阵） | 标题转换、Dock alpha 保持拒绝 |
| FR-008 SceneChanged 不产出帧 | passed（code review + 既有测试） | `validate_scene_excluding` 在 `Ok(PreparedFrame)` 之前返回错误；遮黑不变量测试保持 |
| FR-009 回归与新增矩阵 | passed（除真实安装） | 上述命令 |
| FR-010 `--check` 只检查并打印路径 | passed（fixture/code review） | `--check` 在构建前返回；无构建/替换/重启 |
| SC-001 三态分支 | passed（fixture）；真实 --check blocked | 见上 |
| SC-002 暂停安装保持暂停 | passed（fixture）；真实 not-run | 需用户授权替换 |
| SC-003 未运行单实例 | passed（fixture）；真实 not-run | 需用户退出 App 后授权 |
| SC-004 场景矩阵 | passed | `cargo test -p screenpipe-screen screenshot_privacy` |
| SC-005 真实浮层 | blocked | 需要新构建安装后观察，未授权 |

## 兼容/迁移/恢复（T010）

- 无数据库迁移、无数据目录搬迁；新增文件只有 `~/.screenpipe/install-handoff.json`（0600、一次性）与 `install.json` 的 `mode`/阶段字段。
- 旧 `install.json` 仍按原字段读取；新字段追加，不改变旧字段含义。
- 替换失败保留 `/Applications/.screenpipe-local-install.*/` 备份与 receipt，不强杀、不自动回滚活动实例。
- 意图标记在阶段 A 后由安装脚本清理；过期（600 秒）、CDHash 不匹配或结构损坏时由 App 启动早期删除并记录诊断。
- 单 writer、TCC、隐私过滤、PII 规则、用户暂停/过滤均未改变。

## T011 最终复跑

代码状态：本表命令针对最终工作树（含格式收敛）执行；`specs/` 与文档改动不影响结果。

```text
cd apps/screenpipe-app-tauri
bun test scripts/install-local-macos.test.ts
→ 18 pass, 0 fail, 94 expect() calls（exit 0）

bun node_modules/typescript/bin/tsc --noEmit --target esnext --module esnext \
  --moduleResolution bundler --types bun --skipLibCheck \
  scripts/install-local-macos.ts scripts/install-local-macos.test.ts
→ exit 0（无输出）

bun run test:tauri server::tests
→ test result: ok. 19 passed; 0 failed（exit 0）

bun run test:tauri search_only::tests
→ test result: ok. 9 passed; 0 failed（exit 0）

bun run test:tauri capture_intent_tests
→ test result: ok. 2 passed; 0 failed（exit 0）
```

```text
<仓库根>
cargo test -p screenpipe-screen screenshot_privacy
→ lib: test result: ok. 68 passed; 0 failed（exit 0）

git diff --check
→ exit 0
```

未执行/未检查：

- `cargo clippy` 无法作为本轮门禁：`screenpipe-db/src/storage/in_place.rs:272` 的 `clippy::while_immutable_condition` 是既有 deny 级错误（本轮未改动该 crate），导致依赖无法编译；未为绕过它修改无关代码。
- 真实 paused/not_running 替换与真实浮层观察仍未执行，原因见结果矩阵。
- 未提交、未推送（用户未要求）。

