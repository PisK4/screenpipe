<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 批次四十二：C049 build.rs 与 C065 owned_browser_cookies 复核

日期：2026-11-27。复核基线：`2ab58dfb171d4aeb82d2c728b086ae22b9f0418e`（批次四十一后）；产品源码 `Master-2@8b303bf5f29833ea83ccabded2f23e56f2344635`。

## 结论

- **C049 `apps/screenpipe-app-tauri/src-tauri/build.rs`：reviewed + keep**。它是构建脚本的单一有序 recipe：平台条件、cargo 指令、Tauri 代码生成、Swift 静态库/stub、sidecar 暂存、Windows 工具链 shim 与最终 `tauri_build::try_build` 共享同一构建环境和顺序。拆成多个 build helper 文件只移动文本，不缩小任何 caller 可见 Interface，且会让顺序与 `cargo:rerun-if-changed` 分散；原生构建验收本会话不能运行。
- **C065 `apps/screenpipe-app-tauri/src-tauri/src/owned_browser_cookies.rs`：reviewed + keep**。公共面只有 `Cookie` + 5 个入口；macOS Keychain/AES-128-CBC 与 Windows DPAPI/AES-256-GCM 两条平台实现已经由 `#[cfg]` 分成 seam，共享 `host_match_clauses`/`host_where_clause`/时间转换。按平台拆文件只会增加模块跳转、`cfg` 复制和共享 helper 的可见性变更，不改变 Interface/Depth；与 C057 `icons.rs` 平台 Adapter 单文件 keep 先例一致。
- 两项均不写切片、不建 worktree。G06 pending 27 → 25；queue 顶层计数：investigation pending 108 / reviewed 132；decision undecided 108 / keep 114 / refactor 18；implementation not-started 235 / implemented 5；acceptance not-run 235 / passed 4 / blocked 1；integration not-integrated 236 / integrated 4。
- **本批仅静态复核**。未运行 Cargo、Tauri/App native、Swift、macOS/Windows 构建、cookie 读取、Keychain/DPAPI 或任何真实浏览器数据；acceptance 仍 not-run。keep 不表示功能验收通过。

## 版本与限制

- C049：`origin.blob`、`current.blob` 与 `git ls-tree` 的 `Master-2`/本分支 blob 均为 `8d8bf96cdab23fc91f5669aa80c857e5df4f6be7`；1357 行；无 `#[test]`。
- C065：blob 均为 `c2dd7071e5372bd0e91aca7af88bc52f150d8633`；1405 行；文件内 4 项 `#[test]`，均 `#[cfg(all(test, target_os = "macos"))]`，0 ignored；Windows 侧没有文件内测试。
- 未读真实浏览器 Cookie 数据库、Keychain、DPAPI blob 或用户凭据；未启动 App/Tauri/WebView/native 构建；未下载软件包或 sidecar；未改 OS 授权/采集/暂停过滤/PII 合同。
- 静态计数不是运行结果；平台行为（尤其 Windows）没有在本机验收。

## C049 `build.rs` — reviewed + keep

### 职责

构建脚本把 App 构建所需的非 Rust 产物和 Tauri 代码生成串成一条有序流程。主要分区：

| 行区间 | 职责 |
|---|---|
| `:5-173` | macOS LiveText Swift bridge（VisionKit SDK 检测、`swiftc` 静态库、C stub fallback） |
| `:175-329` | macOS SwiftUI native timeline（目录源、排序、`swiftc`、stub） |
| `:331-458` | macOS SwiftUI notification panel（编译 + stub） |
| `:460-475` | `ensure_frontend_dist`：cargo-only 构建时物化 `frontendDist` 占位 `index.html` |
| `:477-518` | 生成并校验 Tauri command registry；拒绝空 registry/E2E 命令泄漏 |
| `:520-599` | E2E 命令清单与 `src/e2e/commands.rs` 的 `generate_handler!` 逐项一致校验 |
| `:601-833` | `main`：local-edition cfg、i18n 校验/嵌入、Windows hooks、构建时间戳、macOS 原生库与 sidecar、Windows shim/stack、Tauri build |
| `:835-877` | Windows `screenpipe-wer-dump-helper` 嵌套 cargo 构建与 DLL 暂存 |
| `:879-1000` | macOS shortcut reminder Swift bridge + stub |
| `:1002-1114` | macOS sidecar：mlx.metallib 下载/校验、libonnxruntime.dylib 暂存/下载 |
| `:1116-1170` | release 时对 staged macOS sidecar 做 `codesign` |
| `:1172-1235` | Homebrew onnxruntime bottle 下载、解包、dylib 查找 |
| `:1237-1343` | permission-flow resource bundle 复制与 SwiftPM 布局搜索 |
| `:1345-1357` | 递归目录复制 helper |

### Interface 与调用方

- build script 没有 Rust 调用方；其 Interface 是 Cargo 构建合同：读取 `CARGO_MANIFEST_DIR`/`OUT_DIR`/`PROFILE`/`CARGO_CFG_*`/`SCREENPIPE_*`/`DEP_TAURI_PLUGIN_PERMISSION_FLOW_BUNDLE_DIR` 等环境，写出 `target/tauri_commands_list/screenpipe_app.txt`、`out/index.html`、`OUT_DIR/localization.json`、静态库/stub、`src-tauri/mlx.metallib`、`libonnxruntime.dylib`、`wer/*.dll`、`PermissionFlow_PermissionFlow.bundle`，并发出 `cargo:rustc-link-*`/`rustc-env`/`rerun-if-changed` 指令。
- 构建入口：Cargo 自动执行 `main`；`tauri.conf.json`/`capabilities`、`src/e2e/commands.rs`、`swift/`、`windows/hooks.nsh`、`c/`、`wer-dump-helper/` 是输入合同。
- 关键顺序：i18n 嵌入 → 生成/校验命令 → `ensure_frontend_dist` → macOS 原生库编译/链接指令 → sidecar/bundle 暂存 → Windows helper/shim → `tauri_build::try_build` 最后执行。命令 registry 若为空或含 E2E 命令，构建 panic；E2E feature 下命令清单必须与源码 `generate_handler!` 完全一致。
- 无文件内测试；验证只能由原生构建、Tauri codegen、Swift 编译与平台打包完成。C049 的 `main` 依赖 `build_shortcut_reminder` 等 macOS-only 函数，平台条件由 `#[cfg]` 和 `CARGO_CFG_TARGET_*` 共同承担。

### Depth / deletion test

- 删除这个 build script 会把 Tauri command 生成/校验、i18n 嵌入、macOS Swift 桥接/链接指令、sidecar 签名暂存、Windows WER/stack/shim 全部推回 Cargo 配置或 CI 脚本；这些是 App 能构建和正确打包的构建知识，不能由普通 Rust 运行时替代。
- 拆成 `build_support/native_swift.rs`、`sidecars.rs`、`tauri_commands.rs` 等文件会把同一构建顺序和共享环境拆散，`main` 仍需按固定顺序调用；没有第二个构建 host 或替代 linker 流程需要 seam。文件大小来自平台/产物数量，不是多个可独立演化的 Module。
- 尤其 `main` 中的顺序不是可重排的实现细节：命令 registry 必须在 Tauri build 前生成；原生静态库/链接参数必须在 link 前发出；sidecar 和 permission bundle 必须在 Tauri bundling 前存在。单文件让这些顺序与条件集中可审。
- 平台 `#[cfg]` 已经是实际 seam；再按平台拆文件只会复制 cfg 与 `println!` 指令，不增加 Depth。C080（Swift 单文件 C ABI）与 C087（NSIS hooks 单文件外部合同）是同类先例。

### Behavior clues（不在本项修复）

- **C049-B1**：`SCREENPIPE_LOCAL_EDITION=1` 时强制 `SCREENPIPE_I18N_MODE=cached`，否则 panic；本地个人版不能静默使用在线翻译。
- **C049-B2**：i18n 是否开启由 `SCREENPIPE_I18N_MODE != off` 或 release profile 决定；cached 预览不能让后续 native dev build 静默启用本地化。
- **C049-B3**：`generate_and_validate_tauri_commands` 把 workspace members 限定为 `"."`，避免 WER helper 加入 workspace 后生成空/部分 handler；两个 sentinel 命令 `get_screenpipe_base_dir`、`get_cloud_token` 必须存在。
- **C049-B4**：生产 registry 中出现 `e2e_`/`get_e2e_` 命令直接 panic；E2E feature 下 `E2E_COMMANDS` 必须与 `src/e2e/commands.rs` 的 `generate_handler![...]` 逐项相等，顺序也相等。
- **C049-B5**：LiveText 找不到 Swift 源或 VisionKit SDK 时构建 C stub；native timeline 的 Swift 编译失败在 macOS 上 panic，其他平台才回退 stub——timeline 的“静默旧 webview”不可接受。
- **C049-B6**：macOS 链接 LiveText 时 weak-link VisionKit；timeline weak-link SwiftUI/CoreMedia；Swift runtime rpath 同时加 `/usr/lib/swift` 与 Xcode toolchain 路径。
- **C049-B7**：mlx.metallib 小于 1 MB 视为缺失并从固定 GitHub release URL 下载；x86_64 的 libonnxruntime.dylib 从 Homebrew GHCR bottle 下载，release 失败 panic，debug 只写空 stub。
- **C049-B8**：permission-flow bundle 的源路径来自 `DEP_TAURI_PLUGIN_PERMISSION_FLOW_BUNDLE_DIR`，但 SwiftPM/Xcode 27 布局会变，代码在 `PermissionFlowShimFFI` 根下搜索多种 `<arch>-apple-macosx/<cfg>`、`<cfg>`、`Products/<cfg>` 布局；release 缺 bundle panic，debug 写占位。
- **C049-B9**：Windows WER helper 用嵌套 cargo 构建到 OUT_DIR 下的独立 target-dir，避免外层 target-dir 锁死；DLL 必须暂存到 `src-tauri/wer/`，否则 Tauri 的 `wer\*.dll` resource glob 匹配为空而 hard-fail。
- **C049-B10**：MSVC 需要 `c/bswap_shim.c` 提供 `__builtin_bswap*` 符号；ARM64 Windows 需要把 `libopenblas.dll` 复制成 `openblas.dll`（PE internal name 解析）；两者都读 `CARGO_CFG_TARGET_*`，不能用 build host 的 `cfg!` 推断。
- **C049-B11**：Windows 主线程栈预留从 1 MiB 提到 8 MiB，MSVC 用 `/STACK:8388608`，windows-gnu 用 `-Wl,--stack,8388608`。
- **C049-B12**：build.rs 自身每次重跑（`rerun-if-changed=build.rs`）以刷新 `SCREENPIPE_BUILD_UNIX_TIME`；这个时间戳供 `main.rs` 的 Sentry `before_send` 90 天 TTL 使用。
- **C049-B13**：capabilities 路径按 E2E feature 切换：E2E 使用 `capabilities/*.json` 并注入 inlined e2e plugin，生产只使用 `capabilities/main.json`。

### Invariants

- 不改变 `main` 的执行顺序、cargo 指令、环境变量读取、panic/回退条件、产物路径和 Tauri attributes。
- 不改变 macOS Swift 源列表/排序/`swiftc` 参数、weak-link 框架、rpath、stub 符号；不改变 sidecar 下载/签名/暂存时序。
- 不改变 Windows WER helper 的嵌套 cargo/target-dir/暂存路径、bswap shim、OpenBLAS 复制、stack reserve。
- 不改变 E2E 命令清单或 `generate_handler!` 校验；不改变生产/E2E capabilities 选择。
- 不新增依赖、不下载 sidecar、不运行 App native；构建验收由接手方在封装队列执行。

## C065 `owned_browser_cookies.rs` — reviewed + keep

### 职责

为 owned-browser（WKWebView/WebView2）提供“按 host 惰性继承用户真实浏览器 Cookie”的只读适配器：

- 公共面：`Cookie`（`:99-113`）；`cookies_for_host`（`:140`）、`has_cookies_for_host`（`:150`）；macOS-only `safe_storage_likely_prompts_for_host`（`:162`）；Windows-only `v20_cookie_block_for_host`（`:173`）、`locked_browser_block_for_host`（`:181`）；Windows-only `V20CookieBlock`/`LockedBrowserBlock` 诊断结构（`:117-134`）。
- 非 macOS/Windows 平台：`cookies_for_host_impl` 返回空、`has_cookies_for_host_impl` 返回 false（`:188-205`），保证调用方无条件调用。
- macOS（`:346-429`、`:808-1371`）：Chrome/Brave/Edge/Arc 默认 profile；Keychain Safe Storage 密码 → PBKDF2-HMAC-SHA1（salt `saltysalt`，1003 次，16 字节）→ AES-128-CBC v10 解密；Keychain ACL preflight 判断是否会弹窗。
- Windows（`:207-344`、`:431-806`）：Chrome/Edge/Brave/Chromium/Vivaldi/Opera 默认 profile；`Local State` 的 DPAPI `encrypted_key` → AES-256-GCM v10/v11 解密；`v20` App-Bound Encryption 与数据库被占用分别形成 `V20CookieBlock`/`LockedBrowserBlock` 诊断。
- 共享：30s host 缓存（每平台各自的 `CACHE`/`CACHE_TTL`）、`host_match_clauses`（`:1298`）、`host_where_clause`（`:937`）、Chromium FILETIME→Unix 秒转换（`:1315`）。
- 文件内测试：4 项，macOS-only（`:1373-1405`）：host 匹配、epoch 0/已知时间戳、非 v10 拒绝。

### Interface 与调用方

- `src/owned_browser.rs:1946-2006` 在每次 `webview.navigate` 前调用 `cookies_for_host`；`:2243` 用 `has_cookies_for_host` 做 preflight；`:2012`/`:2055`/`:2247` 用 v20/locked 诊断决定扩展 fallback 或阻断；`:2319/:2341/:2367` 用 macOS Safe Storage ACL preflight 决定是否弹 session-access 卡片。
- 公共 API 很小，且平台差异已由 `#[cfg]` 暴露：调用方对 macOS/Windows 的附加诊断做 `#[cfg(target_os = "windows")]` 分支；共享 `Cookie` 字段直接映射到 `owned_browser.rs` 的 cookie 注入结构（`:2177`、`:2211`、`:2465`、`:2597`）。
- 模块在 `main.rs:94` 注册；`main.rs:93` 注释明确非 macOS/Windows 的平台 stub 约定。
- 没有 crate 级集成测试直接导入本模块；`tests/` 的 worker/privacy 测试只间接经过 `RegexRedactor`，与本模块无关。

### Depth / deletion test

- 删除本 Module 会把 Cookie DB 路径、Keychain/DPAPI、AES 参数、Chromium 时间转换、host 匹配、30 秒缓存、fail-open 语义与 Windows v20/locked 诊断推回 `owned_browser.rs` 或每个导航路径；这些是“认证会话继承”的安全/隐私知识，应集中在一处。
- 公共面很窄：调用方只需要 `Cookie` + 5 个入口，平台实现、解密、缓存、诊断都在内部；这是深 Module，不是浅 adapter。
- 平台 `#[cfg]` 已经是 seam：两个平台实现共享同一组 host/时间 helper 和 `Cookie` 形状，但没有第二种实现需要运行时替换。按平台拆成 `cookies/macos.rs`、`cookies/windows.rs` 需要把共享 helper/类型移到父模块并改可见性，增加模块跳转和 cfg 复制，Interface/Depth 不变；与 C057 `icons.rs` 的“平台 cfg 已是 seam，按平台拆文件只增加跳转与 cfg 复制”先例一致。
- 30 秒缓存与 fail-open 是导航热路径合同；拆文件不能让它们更局部，反而会让缓存/诊断与公开入口分居。

### Behavior clues（不在本项修复）

- **C065-B1**：只读、不写回真实浏览器；浏览器登出后 owned-browser 的 Cookie 会变旧，直到下一次读取；不把 owned-browser Cookie 推回真实浏览器。
- **C065-B2**：fail-open：Keychain 错误、SQLite 打开失败、解密失败都只记录并跳过；导航继续无 Cookie，落到登录页，而不是阻断导航。未解决的用户 consent 则 fail-closed（`owned_browser.rs` 的 session decision）。
- **C065-B3**：30 秒 host 缓存；同一 host 在 30s 内重复导航复用内存中的 Cookie 向量，避免反复 SQLite/AES；缓存无淘汰，靠 TTL 读取时判断。
- **C065-B4**：macOS Keychain 缓存按 source name 保存 16 字节 AES key；dev 重建会旋转 cdhash，若无缓存会每次导航弹 Keychain；缓存是 UX/权限合同的一部分。
- **C065-B5**：macOS 只在确认该 source 有匹配 Cookie 行后才读 Keychain；`safe_storage_likely_prompts_for_host` 只检查 ACL/trusted application 数据，不请求密码字节；未知状态返回 true，宁可多问一次也不静默弹窗。
- **C065-B6**：Windows `v20` Cookie 无法用 DPAPI 键解密，记录 `V20CookieBlock` 并让 `owned_browser.rs` 尝试扩展 fallback；数据库被浏览器独占时记录 `LockedBrowserBlock`；两者是不同诊断，不合并。
- **C065-B7**：`host_match_clauses` 生成 `host`、`.host` 与所有父域 `.rest`；没有公共后缀表，让 WebView 自己的 cookie policy 过滤；这是有意的“宁可多返回、由注入端过滤”策略。
- **C065-B8**：Chromium `expires_utc` 是 1601 微秒；0 表示 session cookie；转换使用固定 11,644,473,600,000,000 微秒差，不依赖平台本地时区。
- **C065-B9**：Cookie 字段映射为 `is_secure != 0`、`is_httponly != 0`、`same_site` 原始 -1..2；`HttpOnly` 必须继续转发，页面 JS 不可读但请求会发送。
- **C065-B10**：只支持默认 profile；Arc Spaces/Chrome 多 profile 未实现；localStorage/IndexedDB、passkeys/WebAuthn 不在本模块覆盖，owned-browser 首次仍可能要求手动登录。
- **C065-B11**：macOS 解密兼容 Chromium 新版 plaintext 的 32 字节 `SHA-256(host_key)` 前缀：长度 ≥32 时剥离，短值按“无前缀”原样返回；不验证前缀本身。
- **C065-B12**：Windows 解密只接受 `v10`/`v11` 前缀，`v20` 返回 None；AES-GCM plaintext 同样剥离 32 字节前缀；单行解密失败跳过，不让一行损坏拒绝整批 Cookie。
- **C065-B13**：4 项测试仅 macOS 条件编译；Windows 解密、DPAPI、v20/locked 诊断没有文件内测试，不能把 macOS 小测外推到 Windows。

### Invariants

- 保持公共路径/名称/签名：`crate::owned_browser_cookies::{Cookie, cookies_for_host, has_cookies_for_host, safe_storage_likely_prompts_for_host, v20_cookie_block_for_host, locked_browser_block_for_host}`；保持 `#[cfg]` 平台可用性。
- 保持只读、fail-open、30s 缓存、per-source key 缓存、host 匹配、Chromium 时间转换、Cookie 字段映射和 `HttpOnly` 转发。
- 保持 macOS Keychain/PBKDF2/AES-128-CBC v10 参数、Windows DPAPI/AES-256-GCM v10/v11 参数、v20 拒绝与 locked 诊断；不改 v20/locked 与扩展 fallback 的调用方语义。
- 不写真实浏览器 DB；不读取/记录 Cookie 值或密钥；不改变 consent/授权/暂停过滤/PII 合同；不新增依赖。
- 4 项 macOS 测试保持可发现；不新增 Windows 文件内测试为“假通过”。

## 验收前置（接手 Agent 执行，本会话未运行）

```sh
# C049：任选其一，均会执行 build.rs；本会话未运行
bun run build:tauri:dev
# 或 SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run build:tauri:e2e

# C065：macOS 原生测试（封装脚本；本会话未运行）
bun run test:tauri owned_browser_cookies
bun run test:tauri owned_browser
```

- Windows 侧 C049/C065 行为（DPAPI、v20、WER、bswap、OpenBLAS、stack）本机 not-run；不能用 macOS 测试或静态阅读宣称 Windows 验收通过。
- `bun run build:tauri:dev` 可能触发 Swift 编译、sidecar 下载/签名与 Tauri codegen；接手方必须按 `docs/macos-dev-builds.md` 与构建队列执行，不在本机无授权下载或签名。
- 本批没有实施切片，以上只是若未来触碰这两个文件时的最小回归集。

## 风险

- C049 是构建脚本：任何顺序、`rerun-if-changed`、env、panic/回退或产物路径变化都可能让 CI/发布静默降级（空 command registry、缺 sidecar、E2E 命令泄漏）。keep 避免在未运行原生构建时搬动这些合同。
- C065 是认证 Cookie 读取：任何 host 匹配、解密、缓存或 fail-open 变化都可能造成隐私泄漏或登录失败；真实浏览器 DB/Keychain/DPAPI 未读取/未验收。
- Windows 平台没有本机验收；C065 的 Windows 分支与 C049 的 Windows helper 只能静态核对，不能宣称平台通过。
- C049 无文件内测试，C065 的 4 项测试仅 macOS；静态计数不等于测试通过。
- 两项都与 App 原生构建/权限流程相邻；本批不改变产品代码，acceptance 仍 not-run。

## 下一步

- C049、C065 均 reviewed + keep；不建 spec/branch/worktree，implementation/acceptance/integration 保持 not-started/not-run/not-integrated。
- G06 仍有 25 个 pending；继续按 queue 选择边界清楚的小候选，优先能做跨平台静态核对的对象。
- 本批不 push、不 install、不增删 worktree；所有原生/真实数据验收留给接手 Agent。
