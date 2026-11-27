# Feature Specification: 控制服务器 Origin/Host 边界职责归位

**Feature Branch**: `feature/refactor-071-server-boundary`
**Created**: 2026-11-27
**Status**: Specified
**代码基线**: `9d42e0dc2966cb5279a2bebea8ccf02c85a47606`（本地 `Master-2`）

## 用户故事与目标

US1（P1）：作为维护 Screenpipe 本地控制服务器的开发者，我希望 Origin/Host 安全边界与 CORS 层序集中在独立的私有文件里，这样评审“哪些请求能进入控制面”时不必在 1379 行的路由/处理器文件中来回查找；迁移前后 11 项边界测试保持同名同行为，路由、handler、公开面与调用方不变。

本片只做原文归位：`apps/screenpipe-app-tauri/src-tauri/src/server.rs` 的控制边界实现与 11 项对应测试迁入新的私有 `server/boundary.rs`；路由表、handler、`ServerState`/`ApiResponse` 与父文件其余 9 项测试留在原文件。

## 范围

- **生产块**：`server.rs:215-335`，从 `is_local_hostname` 的文档注释到 `with_control_server_boundary` 收尾。
- **测试块**：`server.rs:1008-1010` 的 `origin` helper、`1036-1106` 的 5 项纯策略测试、`1249-1378` 的 `guarded_router`/`guarded_request` 与 6 项 Router 级测试。
- **父文件编辑**：删除上述块；新增 `mod boundary;` 与 `use boundary::with_control_server_boundary;`；import 去掉只属于边界的 `Method`、`HOST`、`ORIGIN`、`CorsLayer`、`Any`；macOS app-icon 路由测试改用 `super::boundary::with_control_server_boundary` 并保留自己的 `HOST` import。
- **新文件**：`apps/screenpipe-app-tauri/src-tauri/src/server/boundary.rs`，含原三行 header、中文模块说明、必要 import、生产块原文、`#[cfg(test)] mod tests` 与 11 项测试原文。
- **不改**：`run_server` 路由注册与 handler 签名、`ServerState`/`ApiResponse`、错误码、CORS 策略、`/focus` 扩展源例外字符串、通知路由、app-icon/installed-apps/install-state、E2E 路由、端口冲突处理。

## 功能需求

- **FR-001**：生产块 215-335 行必须逐字迁入新子模块；仅把 `with_control_server_boundary` 的可见性改为 `pub(super)`，使父模块 `use` 与父测试 `super::boundary::…` 可达；其余函数保持私有，零新增 `pub` 面。
- **FR-002**：11 项边界测试必须逐字迁入子模块测试模块，测试体不改；迁移后全名由 `server::tests::<name>` 变为 `server::boundary::tests::<name>`。测试清单与两个 helper 一起迁出：
  `accepts_local_origins`、`rejects_foreign_origins`、`accepts_only_browser_extension_schemes_as_extension_origins`、`accepts_local_hosts`、`rejects_rebinding_hosts`、`rejects_foreign_origin_on_non_notify_route`、`rejects_rebinding_host_on_non_notify_route`、`accepts_local_and_headerless_clients_on_non_notify_route`、`allows_browser_extension_origin_only_on_focus_route`、`rejects_web_origin_on_focus_route`、`rejects_foreign_cors_preflight_before_it_reaches_cors`。
- **FR-003**：父模块只新增 `mod boundary;` 与私有 `use boundary::with_control_server_boundary;`；`run_server` 内的调用行不改。
- **FR-004**：父模块 import 只去掉 `Method`、`HOST`、`ORIGIN`、`CorsLayer`、`Any`；保留 `HeaderValue`、`CONTENT_TYPE`、`StatusCode`、`IntoResponse`、`Router` 等仍被 handler 使用的符号。父测试只保留 `HOST`、`Request`、`StatusCode`、`Router`、`Body`、`ServiceExt`、`Path` 及父测试所需的父符号。
- **FR-005**：子模块 import 仅限 `IntoResponse`、`Method`、`StatusCode`、`Router`、`HeaderValue`、`HOST`、`ORIGIN`、`CorsLayer`、`Any`；不得扩大公开面，不得新增 trait/wrapper/配置。
- **FR-006**：测试集合必须可一一对应：迁移前 macOS `server::tests` 19 项 = 11 项迁移测试 + 8 项父测试可运行集合；迁移后 `server::tests` 8 项 + `server::boundary::tests` 11 项。`focus_handoff_is_case_insensitive_on_windows` 声明保留在父文件，但只在 Windows 编译，macOS 不计入运行集合；0 failed/0 ignored。
- **FR-007**：`bun run bindings:check` 必须通过，Tauri 命令集合与 TS 绑定不变（本文件不含 Tauri 命令，预期零变化）。
- **FR-008**：产品 diff 仅 `server.rs` 与新增 `server/boundary.rs`；其他已跟踪文件不变。
- **FR-009**：不得格式化迁移源码、不得翻译既有英文注释；新增模块说明用中文。
- **FR-010**：不得改 Origin/Host 策略、CORS 层序、`/focus` 字符串、路由注册、handler 签名、错误码或 E2E/app-icon/install-state 行为。

## 成功标准

- **SC-001**：迁移前 `bun run test:tauri server::tests` 在 macOS 恰运行 19 项并全部通过；迁移后同一过滤恰运行 8 项并全部通过。
- **SC-002**：迁移后 `bun run test:tauri server::boundary::tests` 恰运行 11 项并全部通过；11 个名称与 before 记录一一对应。
- **SC-003**：`bun run bindings:check` 通过；`git diff --check` exit 0；`git status --porcelain` 仅允许两个产品路径与 `specs/071-server-boundary/`。
- **SC-004**：冻结的完整父/子目标与迁移后文件逐字节相等；固定源码集合无漂移。

## 边界与假设

- 本片只服务于 C071 的控制边界 job；通知路由、E2E 与其它公开端点不关闭。
- 测试使用 Axum 内存 Router、合成请求与真实临时端口回避；macOS `app_icon_route_ignores_path_and_rejects_bad_names` 会真实查 Safari 图标（既有测试行为），本片不改变它。
- 运行走项目既有 `bun run test:tauri` 封装与机器级构建队列；队列不可用时记 blocked，不做本地编译回退。
- Windows-only 测试本片不运行；Windows/Linux 计数只由既有 `cfg` 声明说明，不宣称跨平台通过。

## 非目标

- 不拆 `server_core.rs`、通知路由、E2E 注入或 app-icon/installed-apps/install-state handler。
- 不改 `ServerState`/`ApiResponse`/路由表/错误码/CORS 策略/能力 token 后续事项。
- 不把边界做成可配置、按路由注入或可测试 trait；不新增公开测试钩子。