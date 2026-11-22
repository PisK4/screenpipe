# Implementation Plan: 冷启动本地安装与截图场景校验容忍

**Branch**: `feature/025-cold-start-and-scene-stability` | **Date**: 2026-11-22 | **Spec**: [spec.md](spec.md)
**Input**: `specs/025-cold-start-and-scene-stability/spec.md`
**代码基线**: `49a241ece503df21dd84f717a046456e73a714b2`（与 spec 相同；worktree 干净，除本规格目录）

## Summary

同一修订切片解决两条相关但独立的可靠性问题：

1. 本地安装脚本不再把“当前正在写帧”作为所有安装模式的唯一前提；增加“运行中暂停”和“完全未运行”的冷启动路径，并把安装后验证拆成启动/身份阶段与采集写入阶段。安装交接保留用户的暂停/搜索模式意图。
2. macOS 截图隐私校验从“全量窗口 composition 必须完全相等”改为“被排除窗口的遮罩边界必须严格成立；允许窗口的正常变化不单独拒绝”。这修复瞬时浮层导致的持续整帧丢弃，同时不放宽被排除像素的遮黑要求。

复用现有 `manual_handoff`、`search_only`、`RecordingState`、App 控制端口和 `screenshot_privacy` 合成路径；不新增 daemon、数据库或外部依赖。

## Technical Context

- **模块与路径**：
  - `apps/screenpipe-app-tauri/scripts/install-local-macos.ts`、`install-local-macos.test.ts`
  - `apps/screenpipe-app-tauri/src-tauri/src/server.rs`（新增本地只读安装状态路由）
  - `apps/screenpipe-app-tauri/src-tauri/src/manual_handoff/macos.rs`、`search_only.rs`、`recording.rs`（暂停意图标记）
  - `crates/screenpipe-screen/src/screenshot_privacy/macos.rs`（场景校验）
  - `docs/macos-dev-builds.md`（本地安装说明）
- **语言与依赖**：Bun/TypeScript、Rust/Tauri、现有 `serde`/`tokio`/`axum`；不新增 crate 或 npm 依赖。
- **接口与调用方**：
  - `app:install:local [--check]` 命令行；安装 receipt `install.json`；`~/.screenpipe/update-install.log`。
  - App 控制端口 `11435` 的新增只读 `GET /install-state`（仅 loopback，沿用 origin guard）；安装脚本调用。
  - `~/.screenpipe/install-handoff.json` 一次性意图标记（0600，含目标 CDHash、时间戳、`search_only`；`paused`，以及 `not_running` 且 `search-session.json.capture_paused=true` 时写入）。
  - `screenshot_privacy::macos::validate_scene_excluding` 内部函数签名扩展，调用方只有 `prepare` 与同文件测试。
- **数据与部署**：macOS 本机 `/Applications/screenpipe.app`；原数据目录 `~/.screenpipe`；无数据库迁移、无新权限、无发布动作。
- **验证工具**：`bun test`、定向 `tsc --noEmit`（精确命令见 `tasks.md` T005/`quickstart.md`）、`bun run app:install:local --check`、`cargo test -p screenpipe-screen`、`bun run test:tauri`（涉及 `src-tauri` 时走官方 native 队列）。
- **性能与资源约束**：安装脚本只增加一次 loopback HTTP 查询和阶段轮询；场景校验不增加每帧窗口枚举次数（复用已有 `after` snapshot），只增加内存比较；不得把逐帧分配或阻塞调用引入热路径。

## Constitution Check

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线与阶段明确；后续建议未被当作授权 | spec 记录完整 SHA，两个问题合并为本切片；上游核查只是证据，不自动采纳 |
| 复用现有模块；兼容、迁移和恢复路径明确 | 复用 `manual_handoff`/`search_only`/`RecordingState`/`screenshot_privacy`；无数据库迁移；安装 receipt 保留旧阶段兼容 |
| 适用的录制持久化、单 writer、隐私与资源约束已覆盖 | 冷启动只改安装门禁，不绕过单 writer/DB；场景校验只放宽允许窗口，排除窗口和 Dock 仍严格；不改变 PII |
| 本地 eval 和目标平台验证进入任务，原生检查使用官方队列 | Bun 纯函数测试、`cargo test -p screenpipe-screen`、`bun run app:install:local --check`；`src-tauri` 改动使用 `bun run test:tauri`；真实替换另需用户授权 |
| 需求、任务与验收对应；未执行和阻塞不会算通过 | 每个 FR/SC 在 `tasks.md` 与 `acceptance.md` 建条目；真实安装标 not-run/blocked 直到执行 |

**Gate result**: PASS（无原则偏离）。

## Project Structure

### Documentation (this feature)

```text
specs/025-cold-start-and-scene-stability/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/
│   └── install.md
├── quickstart.md
└── acceptance.md
```

### Source Code (repository root)

| 路径 | 创建/修改/删除 | 责任与影响 |
|---|---|---|
| `apps/screenpipe-app-tauri/scripts/install-local-macos.ts` | 修改 | 三态分类、阶段 A/B、冷启动启动与意图标记 |
| `apps/screenpipe-app-tauri/scripts/install-local-macos.test.ts` | 修改/新增 | 状态分类、阶段决策、标记生命周期、原有回归 |
| `apps/screenpipe-app-tauri/src-tauri/src/server.rs` | 修改 | `/install-state` 只读路由与测试 |
| `apps/screenpipe-app-tauri/src-tauri/src/search_only.rs` | 修改 | 读取/消费安装意图标记；保留暂停/搜索模式 |
| `apps/screenpipe-app-tauri/src-tauri/src/recording.rs` | 修改 | 安装暂停意图参与 `set_capture_intent` 判定 |
| `apps/screenpipe-app-tauri/src-tauri/src/manual_handoff/macos.rs` | 修改（如需） | 交接前持久化暂停状态；不改变普通手动打开语义 |
| `crates/screenpipe-screen/src/screenshot_privacy/macos.rs` | 修改 | `validate_scene_excluding` 的 allowed/excluded 比较与测试 |
| `docs/macos-dev-builds.md` | 修改 | 记录三态安装前提、阶段验证和真实授权边界 |

## Implementation & Dependencies

按可独立验证的交付单元拆分；两个工作流共享分支但源文件基本独立，除安装状态路由与 App 启动顺序外可并行。

### 单元 A：安装状态与三态分类

1. 在 `server.rs` 增加 `InstallStateResponse { pid, capture_intended, capture_running, search_only, keep_search_after_quit }` 与 `GET /install-state`；只读、无屏幕内容、沿用 `with_control_server_boundary`。
2. 在 `install-local-macos.ts` 增加纯函数：
   - `classifyInstallMode({ listener3030, listener11435, installState, appRunning, handoffRunning, startupReady }): "recording" | "paused" | "not_running"`；`paused` 还要求 `/health` 的 `startup.phase=ready`，歧义或未就绪抛错。
   - `readInstallState(pid)`：3 秒超时，校验响应 PID 与传入 PID 一致。
   - `readPersistedPause(root)`：读取 `search-session.json`（解析失败、缺失或字段不可信时返回不可信），供 `not_running` 判定。
   - `writeHandoffIntent` / `consumeHandoffIntent`：0600、目标 hash、时间戳、`search_only`。
3. `install()` 预检按模式分支：
   - `recording`：保留当前 `verifyOwner` + `persistedFrames`；
   - `paused`：`verifyOwner` + `/install-state` 表明 `capture_intended=false` + `/health` `startup.phase=ready`；不要求帧；
   - `not_running`：无 3030/11435 owner、无当前用户任何 `screenpipe-app` 主进程或交接 helper（含其他 worktree 构建）；仍检查 bundle 签名/版本与构建前提。
4. `--check` 打印模式与将执行的路径，不构建、不替换、不重启。

### 单元 B：替换、意图与阶段验证

1. 替换前写入 `install-handoff.json`（`paused`，或 `not_running` 且 `search-session.json.capture_paused=true`；`search_only` 在 `paused` 来自 `/install-state`，在 `not_running` 来自 `resume_search_only`），随后沿用 `renamex_np` 原子交换与 `aevtrapp`。
2. 交换前复核：`paused` 重读 `/install-state` 与 `/health`，`not_running` 重查 listener/进程；意图、owner 或就绪状态变化即取消并保留备份与 receipt。`not_running` 路径在交换后通过 `/usr/bin/open -a /Applications/screenpipe.app` 启动。
3. 新 App 启动早期由 `search_only` 读取意图标记：`search_only=true` 时保持 search-only；`capture_intended=false` 时设置安装暂停静态位，使 `RecordingState::set_capture_intent(true)` 不启动采集；用户显式恢复后清除。标记必须在 `search_only::initialize`/`restore_at` 之后应用，避免被会话恢复覆盖；普通手动打开不读取该标记。
4. 验证拆为：
   - `stage A`：新 PID 注册、CDHash/身份匹配、3030/11435、原 DB、`startup.phase=ready`；超时 `STARTUP_DEADLINE`（建议 90s）。
   - `stage B`：仅 `recording` 模式要求同 PID `frames_db_written` 连续增长且 `frame_status=ok`；独立 `CAPTURE_DEADLINE`（建议 600s）；超时记录 `capture_unverified`，不把 stage A 已成功的安装报成替换失败。
   - `paused`（及 `not_running` 持久暂停）：stage A 后读取新 PID 的 `/install-state`，要求 `capture_intended=false`，不等待帧。
5. `install.json` 增加阶段：`precheck`、`building`、`staged`、`swapped`、`launching`、`startup_verified`、`capture_verified`、`capture_unverified`、`intent_verified`；保留旧 receipt 可读。
6. 失败路径：不自动回滚活动实例、不强杀、不删除备份；清理未消费的意图标记并记录原因。

### 单元 C：截图场景校验

1. 在 `prepare()` 中基于 `after_windows` 计算 `after_allowed: Vec<bool>`（与 `before` 相同的 `native`/`excluded_ids`/`window_allowed` 规则，并沿用 `retain_content_surfaces`/`is_desktop_backdrop` 的同一剔除），传入 `validate_scene_excluding`。
2. 重写 `validate_scene_excluding`：
   - 不再要求 `before.len() == after.len()` 或全量 `same_composition`；
   - 共同表面按稳定身份（`id`/`pid`）匹配；对共同表面做标题/策略检查：任何 `allowed` 状态变化拒绝；
   - 对 `before` 的排除表面：`after` 必须仍存在且 `x`/`y`/`width`/`height`/`alpha`/`layer` 完全一致；消失、移动、缩放、层级或 alpha 变化均拒绝（Dock 额外保持 `same_dock_coverage` 严格）；
   - 对 `after` 新表面：`after_allowed=false` 一律拒绝；`after_allowed=true` 允许；
   - 允许表面的几何/alpha/layer/出现/消失不参与拒绝。
3. 保留 `same_composition` 仅供 `same_dock_coverage` 等 Dock 路径使用；新增 `surface_identity`/`excluded_composition_unchanged` 纯函数与测试。
4. 更新/新增测试：`composition_changes_still_withhold_screenshots` 改为 allowed 变化放行、excluded 变化拒绝；新增新排除窗口、允许窗口出现、标题策略、Dock 覆盖矩阵。
5. 更新 `docs/macos-dev-builds.md` 的安装说明；`specs/003` 不重写，仅在新 spec 中记录 FR-004 被本切片扩展。

### 依赖顺序

1. A（状态/路由/纯函数）与 C（场景校验）可并行。
2. B 依赖 A 的状态接口与标记；C 独立。
3. 全部完成后统一跑回归、更新 `acceptance.md`；真实安装验证最后执行（需用户授权）。

## Migration & Recovery

- **无数据迁移**：不新增 DB、不改 schema、不移动 `~/.screenpipe`；只新增一个一次性意图标记和安装 receipt 字段。
- **兼容窗口**：旧 `install.json` 仍可读取；旧 App 不认识 `/install-state` 或意图标记时，安装脚本必须按现有行为拒绝/记录，不把未知当成功。
- **恢复**：替换失败保留旧包和 receipt；意图标记最多保留到下次成功启动，超时（建议 10 分钟）自动忽略并清理；不自动覆盖活动实例。
- **不可逆边界**：原子交换后旧包仍在备份目录；不删除备份、不清空用户数据；真实安装前记录当前 PID/CDHash/健康。

## Validation Plan

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期结果 | 证据位置 |
|---|---|---|---|---|
| FR-001/002/003、SC-001 | `cd apps/screenpipe-app-tauri && bun test scripts/install-local-macos.test.ts` | 纯函数 fixture：无 listener、同 PID paused、同 PID recording、歧义状态 | 三态分类与标记生命周期通过；原有签名/环境/版本/交换/帧增长测试保持 | `acceptance.md` |
| FR-004/005、SC-002/003 | `bun run app:install:local --check`（真实 App 正常录制） | 当前已安装 2.7.151，PID 34175，不构建 | 通过；打印 recording 模式；不重启 | `acceptance.md` |
| FR-003、SC-002 | 在隔离/真实 App 暂停或 Quit-to-search 后执行 `--check`；另覆盖 `search-session.json.capture_paused=true` 的 `not_running` fixture；真实替换需用户明确授权 | 当前用户状态；不改变用户数据 | paused/可信持久暂停模式通过；替换后新 PID `capture_intended=false` | `acceptance.md` |
| FR-006/007/008、SC-004 | `cargo test -p screenpipe-screen screenshot_privacy` | Rust 场景矩阵 fixture（无真实屏幕） | allowed 变化放行；excluded/新排除/标题/Dock 变化拒绝 | `acceptance.md` |
| FR-009、SC-005 | 真实浮层活跃期：`curl /health` 记录 `frames_db_written/frames_corrupt_black`，`grep` 日志 scene/timeout 计数（修复前后相同窗口） | 当前 macOS App；不把 fixture 当实机 | 不再连续整帧丢弃；计数对比记录，不承诺固定帧率 | `acceptance.md` |
| 安装路由回归 | `cd apps/screenpipe-app-tauri && bun run test:tauri server::tests`（native 队列） | 隔离 Rust 测试 | `/install-state` 路由与状态字段通过 | `acceptance.md` |

## Complexity Tracking

本轮新增两类状态（安装模式、暂停意图标记）但均复用既有 `search_only`/`RecordingState` 语义；不新增进程、数据库或依赖。真实安装验证仍受用户授权和当前 App 状态限制，计划中标记为 not-run/blocked，不把合成测试当作实机证明。
