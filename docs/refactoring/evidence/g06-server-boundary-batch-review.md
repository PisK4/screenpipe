<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G06 批次二十七：App 控制服务器边界职责复核

基线：当前计划分支 HEAD `79d00cc57`；产品树 `Master-2@8b303bf5f29833ea83ccabded2f23e56f2344635`（仅比 `e81e5e300` 多 048 docs/queue 勘误，产品代码不变）。C071 路径由 `git hash-object` 与 `git ls-tree Master-2` 核对：queue `current.blob` 等于工作树与 `Master-2`，`drift` 为 `unchanged`。结论为 **C071 reviewed + refactor**，已写出有界切片计划。本次是静态结构复核，未运行 Cargo、Tauri、Axum、真实 HTTP、图标查询或端口冲突路径；候选 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`apps/screenpipe-app-tauri/src-tauri/src/server.rs` 1379 行（生产 989 行 + 测试 390 行，20 个 `#[test]`/`#[tokio::test]`）。
- 核对 caller：`main.rs:142` 的 `pub use server::*;`、`:158` 的 `pub use server::spawn_server;`、`:1472` 的 `spawn_server(...)`；`notifications/routes.rs:9` 的 `use crate::server::{ApiResponse, ServerState};`；`packages/browser-extension/src/{options,popup}.ts` 与 `main.rs:524`、`manual_handoff/macos.rs:195` 调 `/focus`；`lib/hooks/use-installed-apps.tsx:24`、`TimelineIcons.swift:31`、多个组件与 E2E 调 `/app-icon`/`/installed-apps`；`docs/macos-dev-builds.md:111-118` 依赖 `/install-state`。
- 核对边界模块内部引用：`with_control_server_boundary` 只有 `run_server`（`:396`）与测试使用；`is_allowed_*`/`is_local_hostname` 无 crate 外引用；`control_server_origin_guard` 只被 `with_control_server_boundary` 加载。
- 核对通知路由先例：`notifications/routes.rs` 已是独立 handler 模块并提供 `/notify`、`/notifications*`，说明按路由组拆文件在本仓成立。
- 测试按平台静态计数：20 个声明；1 项 macOS-only（`app_icon_route_ignores_path_and_rejects_bad_names`）、1 项 Windows-only（`focus_handoff_is_case_insensitive_on_windows`），因此 macOS 19、Windows 19、Linux/其它 18。未运行。
- 没有修改产品代码、依赖、配置或测试；没有启动 App、Tauri、Axum、真实端口或图标查询。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C071 `apps/screenpipe-app-tauri/src-tauri/src/server.rs` — reviewed + refactor

**Interface 与调用方**

- 公共面：`ServerState`（`:34`，clone 的 `AppHandle` 容器）、`ApiResponse`（`:39`）、`run_server`（`:337`）、`spawn_server`（`:940`）。crate 内被 `notifications/routes.rs` 共享 `ServerState`/`ApiResponse`；`spawn_server` 只由 `main.rs:1472` 调用；`run_server` 只由 `spawn_server` 调用。
- 控制边界（本次切片对象，`:215-335`）：`is_local_hostname`、`is_allowed_local_origin`、`is_allowed_browser_extension_origin`、`is_allowed_control_origin`、`is_allowed_local_host`、`control_server_origin_guard`、`with_control_server_boundary`。对外只有一个泛型接口 `with_control_server_boundary(Router<S>) -> Router<S>`，内部含 Origin/Host 校验与 CORS 层序。
- 路由表面：`/notify`、`/notifications*`（委托 `notifications::routes`）、`/inbox`、`/log`、`/auth`、`/app-icon`、`/installed-apps`、`/window-size`、`/focus`、`/install-state`；`#[cfg(feature = "e2e")]` 下另有 `/e2e/search-only/*` 与 `/e2e/updates/*`。
- 测试：20 项；边界簇 11 项（5 项纯 origin/host/extension 校验 + 6 项 Router 级 FORBIDDEN/放行/preflight），其余 9 项覆盖 install-state 纯函数、app-icon 名称校验/缓存/macOS 路由、focus handoff 路径比较。静态计数未运行。

**职责与关键不变量**

- 文件的单一 job 是 App 的 loopback 控制 HTTP 服务器：路由表、Origin/Host 安全边界、端口冲突感知绑定、生命周期/图标/安装态端点、旧 CLI 桥接与 E2E 驱动。通知路由已经按路由组拆到 `notifications/routes.rs`，本文件保留组合与共享状态。
- 边界合同：任何带非本地 `Origin` 的请求被拒；任何带非 loopback `Host` 的请求被拒（防 DNS rebinding）；唯一例外是 `/focus` 接受 `chrome-extension:`/`moz-extension:` 源，`/auth` 等敏感端点仍只允许本地源。CORS 是宽松兼容层（`*`、无凭据），但必须位于 Origin/Host guard 内层，使外来 preflight 在 CORS 短路前被拒。
- 本地判断合同：`is_local_hostname` 接受 `localhost`、`127.0.0.1`、`::1`、`tauri.localhost`；`Host` 解析剥离端口并处理 `[::1]` 字面量；没有 `Origin`/`Host` 的本地进程请求按设计放行。loopback 绑定不是授权边界，能力 token 是已记录的后续事项，不在本片。
- 端点合同：`/focus` 校验 `launch_exe` 与当前可执行文件（Windows 大小写不敏感）、校验 deep link build scheme、抑制 autostart 重复交接、macOS 手动切换挂起时返回 503；`/app-icon` 只接受 `name`，拒绝 `/`、`\`、控制字符、超 256 字符与无字母数字的名称，miss 缓存 TTL 300s、上限 1024；`/installed-apps` 缓存 60s 并在线程池扫描；`/install-state` 在 search-only 过渡、采集锁忙或状态矛盾时返回 503，只暴露 pid 与布尔量；`/auth` 写入 settings store 并触发 `cli-login`。
- E2E 合同：E2E 路由只在 `feature = "e2e"` 编译，驱动真实 quit/reopen/resume/restart/tray/update/capture 路径，发布构建不存在。

**Depth / deletion test**

- 删除边界簇会把“哪些 Origin/Host 可信、CORS 与 guard 的层序、`/focus` 的扩展源例外”推回 `run_server` 与每个 handler；这组策略共享同一套本地主机名与路由例外，分散后容易出现某个新端点漏挂 guard 或把例外扩大到 `/auth`。它对外只有一个 `with_control_server_boundary`，内部 11 项测试覆盖纯策略与 Router 行为，是文件中最像深 Module 的一簇。
- 删除整个文件会把 loopback 服务器、端口冲突处理、全部控制端点与 E2E 驱动推回 `main` 或各功能模块；`notifications/routes.rs` 已证明按路由组拆 handler 可行，但本文件仍是这些路由的唯一组合点。切片只迁边界，不迁 endpoint、`/focus` handler、app-icon、install-state 或 E2E 路由；它们共享 `ServerState` 与同一路由表，继续留在原文件。

**切片计划（planned，尚未实施）**

- 新建 `apps/screenpipe-app-tauri/src-tauri/src/server/boundary.rs`，移动 `server.rs:215-335` 的 `is_local_hostname`、`is_allowed_local_origin`、`is_allowed_browser_extension_origin`、`is_allowed_control_origin`、`is_allowed_local_host`、`control_server_origin_guard`、`with_control_server_boundary`，并移入其独占 import（`HeaderValue`、`HOST`、`ORIGIN`、`Method`、`Router`、`StatusCode`、`IntoResponse`、`CorsLayer`、`Any`）。
- 移动边界簇 11 项测试及共享 helper：`accepts_local_origins`、`rejects_foreign_origins`、`accepts_only_browser_extension_schemes_as_extension_origins`、`accepts_local_hosts`、`rejects_rebinding_hosts`、`rejects_foreign_origin_on_non_notify_route`、`rejects_rebinding_host_on_non_notify_route`、`accepts_local_and_headerless_clients_on_non_notify_route`、`allows_browser_extension_origin_only_on_focus_route`、`rejects_web_origin_on_focus_route`、`rejects_foreign_cors_preflight_before_it_reaches_cors` 与 `origin`/`guarded_router`/`guarded_request`。
- `server.rs` 增加 `mod boundary;` 与 `use boundary::with_control_server_boundary;`，`run_server` 的路由注册与 handler 签名不变；剩余 9 项测试留在父模块，macOS `app_icon_route_...` 测试改为 `super::boundary::with_control_server_boundary` 并保留自己的 `HOST` import。
- 非目标：不改任何路由、handler、状态结构、`ApiResponse`、`ServerState`、错误码、CORS 策略、`/focus` 字符串、能力 token、通知路由、app-icon/installed-apps/install-state 或 E2E 路由；不把边界做成可配置或按路由注入；不新增 pub 面。
- 验收前置（由接手 Agent 实跑）：`bun run test:tauri server::boundary::tests`（11 项）；`bun run test:tauri server::tests`（macOS 8 项、Windows 8 项、Linux 7 项；含平台条件测试时按平台计）；`bun run bindings:check`（本片无 Tauri 命令，预期零变化）；`rg` 旧符号/旧路径审计；`git diff --check`；`git status --porcelain` 只应有 `server.rs` 与 `server/boundary.rs`。
- 停止条件：需要改 `run_server` 路由注册或 handler 签名、需要把内部 helper 暴露成新 pub 面、测试筛选与平台计数对不上，或出现非纯搬运 diff；任一出现即退回 keep 或缩小切片。

**Behavior clues（不在本项修复）**

- C071-B1：20 个测试声明，但 1 项 macOS-only、1 项 Windows-only；可运行集合是 macOS 19、Windows 19、Linux/其它 18，不能写成“20 项全平台通过”。
- C071-B2：边界簇是 `:215-335`，对外只有 `with_control_server_boundary` 一个接口；内部 11 项测试（5 纯策略 + 6 Router 级）是这次搬移的主要回归面。
- C071-B3：Origin/Host guard 必须在 CORS 外层；`rejects_foreign_cors_preflight_before_it_reaches_cors` 固定了“外来 preflight 先被 guard 拒绝”的顺序。
- C071-B4：`is_allowed_control_origin` 硬编码 `"/focus"` 的浏览器扩展源例外，`/auth` 仍只允许本地源；搬移时保持这个字符串与策略在同一模块，不要改成 route-aware 配置。
- C071-B5：`is_local_hostname` 接受 `tauri.localhost`；`is_allowed_local_host` 会剥离端口并处理 `[::1]`；拒绝 `localhost.evil.com` 与 `evil.com` 的 rebinding 形态。
- C071-B6：没有 `Origin`/`Host` 的本地进程请求按设计放行；loopback 绑定不是授权边界，能力 token 是注释中记录的后续事项，不在本片顺手实现。
- C071-B7：`/focus` 同时承担 deep-link build scheme 校验、`launch_exe` 与当前 exe 比对（Windows 大小写不敏感）、autostart 重复交接抑制与 macOS 手动切换 503；搬移边界不改变这些分支。
- C071-B8：`/app-icon` 只接受 `name`（旧的 `path` 参数会被 serde 忽略），拒绝 `/`、`\`、控制字符、超 256 字符与无字母数字名称；macOS 路由测试会真实查 Safari 图标，不是纯函数测试。
- C071-B9：`/installed-apps` 缓存 60s；`/install-state` 在 search-only 过渡、采集锁 `try_lock` 失败或 `capture_running && !capture_intended`/`search_only && capture_running` 时返回 503，安装脚本依赖这一 fail-closed 语义。
- C071-B10：`/inbox`、`/log`、`/window-size` 全仓未找到一等消费方；它们是公开 local API，按 C087-B2/C156-B6 先例记录为“当前无消费方”，不据此删路由，也不在本片搬移。
- C071-B11：E2E 路由依赖 `crate::e2e::seeds`、`updates`、`tray`、`process_exit`，且只在 `feature = "e2e"` 编译；拆它进本片没有收益，保持原位。
- C071-B12：`/auth`、`/inbox`、`/log` 没有直接测试；端口冲突/绑定失败路径也没有单元测试。20 项测试为静态计数，Cargo/Axum/真实 HTTP 未运行。

**风险与下一步**

- 未运行 Cargo/Tauri/Axum/真实 HTTP/图标查询/端口冲突；20 项测试为静态计数，边界 11 项与父模块 9 项的筛选必须在实施时分别计数，acceptance 仍 not-run。
- 搬移会共享 `origin`/`guarded_router`/`guarded_request` helper，并影响 macOS app-icon 路由测试的 `with_control_server_boundary` import；若出现非纯搬运 diff、需要新 pub 面或路由注册变化，退回 keep。
- 本批未建 spec/branch/worktree，implementation 仍 not-started；不能宣称边界已拆或已验收。
