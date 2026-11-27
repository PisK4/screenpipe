<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G06 批次二十八：App 图标/已安装应用与 Brain Live View 适配层职责复核

基线：当前计划分支 HEAD `96c836918716b32969ec96fbfcd402bdc6a59f80`；产品树 `Master-2@8b303bf5f29833ea83ccabded2f23e56f2344635`（仅比 `e81e5e300` 多 048 docs/queue 勘误，产品代码不变）。两个路径由 `git hash-object` 与 `git rev-parse Master-2:<path>` 核对：C057/C052 的 queue `current.blob` 均等于工作树与 `Master-2`，`drift` 均为 `unchanged`。结论为 **C057 / C052 reviewed + keep**。本次是静态结构复核，未运行 Cargo、Tauri、App、NSWorkspace/GTK、Windows 注册表/Store、canvas 文件系统或任何测试；两个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`apps/screenpipe-app-tauri/src-tauri/src/icons.rs` 1229 行（12 个 `#[test]`/`#[tokio::test]`）、`apps/screenpipe-app-tauri/src-tauri/src/brain_views.rs` 1135 行（7 个 `#[tauri::command]`、5 个 `#[test]`）。
- C057 另核对 caller：`main.rs:146` 的 `pub use icons::*;`；`server.rs:364` 的 `/app-icon`、`:367` 的 `/installed-apps` 路由与 `:594-665` handler；`audio_exclusions.rs:170` 的 macOS `icon_data_url_for_app` 调 `encode_nsimage_as_small_png`（`:180`），`:231` 调 `get_app_icon(&name, Some(path))`；`server.rs:78` 的 `AppIconQuery`。
- C052 另核对 caller/绑定：`main.rs:55` 的 `mod brain_views;`（没有 `pub use`）；`lib/utils/tauri.ts:402/894/950/958/1101/2178/2186` 的 7 个绑定；`lib/dev/browser-tauri-mock.ts:1555-1654` 的 mock case；`e2e/specs/brain-overview.spec.ts`、`live-view-pinch-zoom.spec.ts`、`live-view-item-actions.spec.ts`、`connected-share.spec.ts`、`onboarding-h1-follow-up.spec.ts` 直接按命令名调用。
- 测试按平台静态计数：C057 12 个声明，macOS 可运行 10、Linux 9、Windows 10；C052 5 项，无平台门控。未运行。
- 没有修改产品代码、依赖、配置或测试；没有启动 App、Tauri、Cargo、NSWorkspace/GTK、Windows 注册表/Store、文件系统或 canvas 写入。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C057 `apps/screenpipe-app-tauri/src-tauri/src/icons.rs` — reviewed + keep

**Interface 与调用方**

- 公共面：`AppIcon { data, path }`（`:7`）；三个平台各一个 `pub async fn get_app_icon(&str, Option<String>) -> Result<Option<AppIcon>, String>`（macOS `:72`、Windows `:150`、Linux `:772`）；三个平台各一个 `pub fn list_installed_apps() -> Vec<String>`（macOS `:787`、Windows `:867`、Linux `:916`）。macOS 另有 `pub(crate) fn encode_nsimage_as_small_png`（`:13`），供 `audio_exclusions.rs` 的 macOS 门控函数复用。
- 调用方：`main.rs:146` 的 `pub use icons::*;` 把上述符号暴露到 crate 根；`server.rs:619` 的 `/app-icon` handler 调 `crate::icons::get_app_icon(&query.name, None)`，`:665` 的 `/installed-apps` 在 `spawn_blocking` 里调 `crate::icons::list_installed_apps`；`audio_exclusions.rs:180/231` 在 `#[cfg(target_os = "macos")]` 的 `icon_data_url_for_app` 内调编码器与 `get_app_icon`。
- 测试：12 个声明。`macos_tests` 1 项（`macos_icon_encoder_returns_small_png`，真实查 Safari/TextEdit/Finder 的系统图标）；`find_exe_tests` 4 项（其中 `does_not_follow_symlinked_folders` 带 `#[cfg(unix)]`）；`appx_tests` 4 项；`run_limited_tests` 1 项；`windows_icon_tests` 2 项（Windows-only，真实 Store/注册表）。按平台静态计数：macOS 10、Linux 9、Windows 10。未运行。

**职责与关键不变量**

- 单一 job：把“按应用名或路径取图标”与“枚举已安装应用名”这两个 App 元数据接口，按 macOS/Windows/Linux 三个 Adapter 实现。两个接口都服务于 Settings 的窗口过滤 UI 与本地 HTTP `/app-icon`、`/installed-apps`；文件不拥有采集、隐私判定或安装器逻辑。
- macOS 图标合同：无 `app_path` 时用 `NSWorkspace fullPathForApplication:` 解析，随后 `iconForFile:` 取 `NSImage`，由 `encode_nsimage_as_small_png` 缩小到 32×32 并编码为 PNG；返回的 `AppIcon.path` 是解析出的 `.app` 路径。编码器对 `nil`、`TIFFRepresentation`、`NSBitmapImageRep`、PNG 表示的各失败分支返回 `None`，不 panic；测试断言 PNG 魔数且体积 < 128 KiB。
- Windows 图标合同：`get_app_icon` 把全部工作交给 `run_limited(&ICON_LOOKUPS, ...)`；`ICON_LOOKUPS` 上限 4，slot 持有到 blocking lookup 返回（请求被丢弃也不提前释放），防止挂起的 Store 查询耗尽 blocking pool。`windows_app_icon` 的路径优先级是 `app_path` > `get_exe_by_reg_key` > `get_exe_by_appx` > `get_exe_from_potential_path`；注册表路径依次查 App Paths 精确 exe、Uninstall/App Paths 的 `DisplayName`/子键名、`DisplayIcon`/默认值/`InstallLocation`；Appx 通过 `PackageManager` 枚举主包、缓存 TTL 300s、在安装目录按 `APPX_EXE_DEPTH=8` 查找、空搜索词直接返回 `None`；potential path 覆盖 `%LOCALAPPDATA%`（含 Electron `app-*` 与 `Programs`）、`Program Files`/`Program Files (x86)`、Start Menu（深度 4）与 `C:\Windows`（深度 0）。图标读取用 `ICON_READS` 串行化，再以 RGBA8 PNG 编码。
- Linux 图标合同：`linux_icon_cache::ICON_CACHE` 是 `lazy_static` 全局单例，`load_icons` 读 XDG/desktop entry 建立 name→icon 映射；`get_app_icon` 先把 name 小写，映射命中则直接读文件，否则经 GTK `IconTheme::lookup_icon(64)` 解析路径；`.svg` 走 `convert_svg_to_jpeg`（函数名保留历史命名，实际用 `PngEncoder` 输出 PNG），其余格式原样读取。`app_path` 参数在 Linux 被忽略。
- 已安装应用合同：macOS 只扫 `/Applications`、`/Applications/Utilities`、`/System/Applications`、`/System/Applications/Utilities`、`~/Applications` 的 `.app` 文件名；Windows 扫 `ProgramData` 与 `APPDATA` 的 Start Menu，递归最多 4 层，取 `.lnk` 的文件名并跳过含 `uninstall`/`readme` 的条目；Linux 扫 `/usr/share/applications`、`/usr/local/share/applications`、`~/.local/share/applications` 与 `XDG_DATA_DIRS`，取第一个 `Name=`，跳过 `NoDisplay=true`/`Hidden=true`。文档明确这是 privacy window-filter UI 的 best-effort 枚举：只读目录、任何失败返回空、去重排序。
- 平台 helper 的 cfg：`find_exe`、`AppxPackages`、`cached_appx_packages`、`find_appx_exe`、`run_limited` 都是 `#[cfg(any(target_os = "windows", test))]`，因此它们的测试在 macOS/Linux 也能编译运行；`macos_tests` 与 `windows_icon_tests` 分别只在对应平台编译。

**Depth / deletion test**

- 删除该文件会把三套平台查找（NSWorkspace、注册表/Appx/Start Menu、freedesktop/GTK/resvg）与两个接口推回 `server.rs` 和 `audio_exclusions.rs`，两个 caller 会各自重复平台分支；`encode_nsimage_as_small_png` 已有第二个 macOS caller，说明它不是假设的 helper。
- 文件不是“多个可独立替换的 Module”，而是同一组 App 元数据接口的三个平台 Adapter；平台 `#[cfg]` 已经是 seam，调用方也按 `#[cfg(target_os = "macos")]` 门控使用 macOS 专属 helper。按平台拆成 `icons/{macos,windows,linux}.rs` 只增加模块跳转与 cfg 复制，不改变 Interface 或 Depth；`list_installed_apps` 与 `get_app_icon` 虽在 Windows 上不共享 helper（list 只扫 Start Menu），但同属这组 Adapter，拆开会让平台 cfg、跨平台 Windows helper 测试与 `AppIcon` 归属分散。与 C107（三平台音频进程 Adapter 单文件）和 C165（三平台 UI scan Adapter 单文件）的 keep 先例一致。
- 反过来，若未来出现第二个非 App 的图标消费者、需要按平台独立版本化，或 Windows helper 需要脱离 `test` cfg 复用，再以具体变化重定 seam；当前没有这种变化。

**Behavior clues（不在本项修复）**

- C057-B1：12 个测试声明，但平台可运行集合是 macOS 10、Linux 9、Windows 10（`macos_tests` 1 项只在 macOS，`windows_icon_tests` 2 项只在 Windows，`find_exe_tests` 的 symlink 1 项只在 unix）；不能写成“12 项全平台通过”。
- C057-B2：`find_exe`/`AppxPackages`/`cached_appx_packages`/`find_appx_exe`/`run_limited` 都是 `#[cfg(any(target_os = "windows", test))]`，Windows helper 测试在 macOS/Linux 也会跑；任何搬移必须保留 `test` 这一半 cfg，否则会丢掉跨平台回归面。
- C057-B3：`run_limited` 的 slot 持有到 blocking lookup 返回，而不是 caller 停止等待；`ICON_LOOKUPS=4`；`ICON_READS` 用 `std::sync::Mutex` 串行图标读取，注释记录了并发读取约 1/7 失败的问题。
- C057-B4：Windows Appx 缓存 TTL 300s，列表失败时不缓存、保留上次成功列表并重试；`find_appx_exe` 对空搜索词返回 `None`，避免匹配所有包；`APPX_EXE_DEPTH=8`。
- C057-B5：`get_exe_from_potential_path` 的 Start Menu 深度是 4，`C:\Windows` 深度是 0；`list_installed_apps` 的 Start Menu 深度也是 4，并过滤 `uninstall`/`readme`。两处深度数字相同但用途不同，不要合并。
- C057-B6：macOS 编码器是 `pub(crate)` 且只在 macOS 编译；`audio_exclusions.rs:170` 的 `icon_data_url_for_app` 整个函数带 `#[cfg(target_os = "macos")]`，平台 seam 已在调用方落地。
- C057-B7：`/app-icon` 只接受 `name`（旧 `path` 参数被 serde 忽略，见 C071-B8），而 `audio_exclusions.rs:231` 传 `Some(path)`；平台实现必须同时支持 name-only 与 path 优先，Linux 目前忽略 path。
- C057-B8：Linux 的 `convert_svg_to_jpeg` 名称与实现不一致——实际用 `PngEncoder` 输出 PNG；这是历史命名，不在本项重命名，避免无谓 diff。
- C057-B9：Linux `ICON_CACHE` 是进程级全局单例，`get_app_icon` 先小写 name；`load_image` 直接把文件字节作为 `AppIcon.data`，不校验格式或尺寸；SVG 渲染用 intrinsic 尺寸，没有像 macOS 那样缩到 32×32。
- C057-B10：`list_installed_apps` 是 best-effort：任何目录读取失败都跳过，最终返回空列表而不是错误；前端用它给“尚未被采集过的应用”建立规则，不能改成 fail-closed。
- C057-B11：`list_installed_apps` 与 `get_app_icon` 在 Windows 上不共享 `find_exe`/`names_match`（list 自己扫 Start Menu）；shared helper 只服务 icon 路径查找。keep 的理由是同一平台 Adapter 组与两个接口的消费者，而不是“共享实现”。
- C057-B12：12 项测试全部静态计数未运行；macOS 测试依赖真实系统 App，Windows 测试依赖真实注册表/Store，Linux 没有图标或 list 的直接测试。Cargo/NSWorkspace/GTK/注册表/Store 均未运行。

**风险与下一步**

- 未运行 Cargo/Tauri/NSWorkspace/GTK/Windows 注册表/Store/真实图标查询；12 项测试为静态计数，acceptance 仍 not-run。
- 若未来出现新的图标消费者、平台版本化或需要把 Windows helper 从 `test` cfg 中独立出来，再以具体变化考虑按平台拆；本项不按行数拆，也不顺手改 Linux 的 `convert_svg_to_jpeg` 命名或 path 参数行为。
- 本批未建 spec/branch/worktree，implementation 仍 not-started；不能宣称图标或已安装应用接口已验收。

## C052 `apps/screenpipe-app-tauri/src-tauri/src/brain_views.rs` — reviewed + keep

**Interface 与调用方**

- 7 个 Tauri 命令：`list_brain_views`（`:872`）、`load_brain_view_canvas`（`:880`）、`save_brain_view_canvas`（`:910`）、`list_brain_view_template_kits`（`:919`）、`install_brain_view_template_kit`（`:927`）、`save_brain_view`（`:964`）、`delete_brain_view`（`:975`）。全部带 `#[tauri::command]` + `#[specta::specta]`，参数/返回是 Brain 侧 Specta 类型。
- 类型面：canvas 类型 `BrainViewCanvasViewport/Block/Note/Arrow/Point/Stroke/Document`、`SaveBrainViewCanvasRequest`、`BrainViewDisplayMode`；Live View 类型 `BrainViewBinding`、`BrainViewTimeRange`、`BrainViewPeriodPolicy`、`BrainViewComponent`、`BrainViewEvidenceRef`、`BrainViewValue`、`BrainViewFeedback*`、`BrainViewItem*`、`BrainViewSlot`、`BrainViewDefinition`、`BrainViewSlotInput`、`BrainViewTemplatePipe`、`BrainViewTemplateKit`、`SaveBrainViewRequest`、`InstallBrainViewTemplateKitRequest`。
- 调用方：`main.rs:55` 的 `mod brain_views;`（没有 `pub use`，命令只经 Tauri 收集机制注册）；`lib/utils/tauri.ts` 的 7 个生成绑定；`browser-tauri-mock.ts` 的 mock case；多个 E2E spec 直接按命令名调用。crate 内没有第二个模块引用本文件的类型或 helper。
- 测试：5 项——`brain_adapter_preserves_the_portable_block_contract`、`every_template_kit_uses_installable_bundled_pipes`、`canvas_document_round_trips_with_revision_checks`、`canvas_rejects_unknown_blocks_and_dangling_arrows`、`deleting_a_live_view_removes_its_canvas_document`。无 ignored、无平台门控。静态计数未运行。

**职责与关键不变量**

- 模块文档明确：engine 拥有 `live-view-template.v1`、校验、持久化与 pipe target 编译；本文件只保留 Brain 面向的命令名与 Specta 类型，并把它们翻译成 engine 的 `LiveView*`/`StructuredOutput*` 类型。它是 Tauri Adapter，不是第二套 Live View 实现。
- Live View 命令合同：`list_brain_views`/`save_brain_view` 直接委托 `list_live_views`/`save_live_view`；`list_brain_view_template_kits` 委托 `list_bundled_live_view_kits`；`install_brain_view_template_kit` 先按 `kit_id` 找到 kit，逐个 `install_bundled_pipe` 安装其 pipes，再 `save_live_view`（`target_view_id` 来自请求，不是 kit id）；`delete_brain_view` 先 `delete_live_view`，再 `remove_canvas_document`。
- Canvas 合同：路径是 `<data_dir>/live-views/canvas/<view_id>.json`；`BRAIN_VIEW_CANVAS_SCHEMA="live-view-canvas.v1"`；进程级 `CANVAS_STORE_LOCK` 串行化 save/remove；`durable_write` 做原子替换。校验边界：view id 首字符小写字母或数字、长度 ≤64、其余只允许小写/数字/`-`/`_`；viewport x/y ±100000、zoom 0.25–2.5；block 尺寸 220–1600 × 160–1200 且 slot_id 必须属于该 Live View 的模板；notes ≤64、arrows ≤128、strokes ≤64、每 stroke ≤1024 points、note 文本 ≤4000 字符；箭头端点必须引用存在的 block/note。
- Revision 合同：创建时 `expected_revision` 必须为 `None`，更新时必须等于现有 revision，revision 从 1 开始递增；冲突错误文案含 `canvas revision changed`。`load_brain_view_canvas` 先校验 view id、确认 Live View 存在、取模板 slot ids，再在锁下读文档并校验 schema/view_id/revision；未知 block 或 dangling arrow 被拒绝。
- 共享身份：canvas 用 `view_id` 作为文件名与 Live View 绑定，`delete_brain_view` 同时删除两者；`save_canvas_document` 和 `load_brain_view_canvas` 都调用 `list_live_view_templates` 获取该 Live View 的 slot ids。因此 canvas 不是独立文档类型，而是 Live View 的 Brain 特有图层。

**Depth / deletion test**

- 删除该文件会把 7 个 Brain 命令名、Specta 类型契约、Brain→engine 的双向 `From` 转换、canvas schema/边界校验/锁/revision/durable write，以及“安装 kit 的 pipes 再保存 Live View”这套顺序推回 engine 或前端。engine 已有 `live_views` 协议，但它不提供 Brain 的命令名与 Specta 类型，也没有 canvas 文档；前端也没有第二份实现。
- 文件确实包含两个 cluster：类型转换 + Live View 命令，以及 canvas 持久化。但两者不是可独立替换的 Module：canvas 依赖 `list_live_view_templates` 取 slot ids、依赖 `view_id` 作为路径、依赖 `delete_brain_view` 的生命周期，`save_canvas_document` 与 `load_brain_view_canvas` 共享 `valid_canvas_id`/`validate_canvas_request`/`CANVAS_STORE_LOCK`/`canvas_document_path`。拆出 canvas 会迫使这些 validator 变成父模块公开面，或在两处复制 view id/slot 校验，正是 C042 那次退回 keep 的理由。拆类型与命令同样收益很低：类型定义是 Specta 契约，命令只是薄翻译层，拆开只增加模块跳转，不增加 Depth。
- 删除整个文件则会让 Brain UI 失去所有 Live View 与 canvas 命令；7 个命令都有生成绑定与 E2E caller，不是假设的 seam。

**Behavior clues（不在本项修复）**

- C052-B1：模块文档明确 engine 拥有模板、校验、持久化与 pipe 编译；本文件是 Adapter。任何拆分都不能把 engine 逻辑复制进来，也不能改 7 个命令名。
- C052-B2：canvas 路径是 `<data_dir>/live-views/canvas/<view_id>.json`；`CANVAS_STORE_LOCK` 是进程级 `OnceLock<Mutex<()>>`；写入走 `crate::store::durable_write`。
- C052-B3：canvas 边界是 notes 64、arrows 128、strokes 64、每 stroke 1024 points、note 文本 4000 字符、block 220–1600 × 160–1200、viewport ±100000/zoom 0.25–2.5、view id ≤64。
- C052-B4：revision 合同是创建时禁止 expectedRevision、更新时必须匹配旧 revision、从 1 递增；错误文案可能被前端/E2E 断言，搬迁或重构不得改文案。
- C052-B5：`delete_brain_view` 先删 Live View 再删 canvas；加载时还要求 canvas 的 `schema` 与 `view_id` 与请求一致，防止把别的视图的 canvas 读进来。
- C052-B6：`install_brain_view_template_kit` 先安装 kit 的所有 bundled pipes，再保存 Live View；`target_view_id` 由前端传入，可以是新建或已有视图。
- C052-B7：类型转换覆盖 Live View 模板、Structured Output 反馈/条目状态；`BrainViewComponent` ↔ `LiveViewBlockKind`，`BrainViewBinding` ↔ `LiveViewSource::Pipe`。这些是前端绑定契约。
- C052-B8：`main.rs:55` 只有 `mod brain_views;`，没有 `pub use`；7 个命令经 Tauri 收集机制注册，前端经 `lib/utils/tauri.ts` 调用，E2E/browser mock 也按命令名调用。
- C052-B9：5 项测试用 tempdir 与 engine 的 `save_live_view` 构造视图，不启动 App；没有直接覆盖 7 个 Tauri wrapper 的错误分支（例如 `save_brain_view` 失败、`delete_brain_view` 删除失败）。
- C052-B10：`load_brain_view_canvas`/`save_brain_view_canvas` 是 async，但内部是同步文件 IO；`save_canvas_document` 在锁下调用 `list_live_view_templates` 与磁盘读写。拆分或异步化不在本项范围。
- C052-B11：canvas 错误文案包括 `Live View id is invalid`、`unknown Block`、`invalid endpoint`、`canvas revision changed`；这些是当前 API 的可观察行为。
- C052-B12：5 项测试全部静态计数未运行；没有运行 Tauri、canvas 文件系统、kit 安装或前端绑定生成。Cargo/`bun run test:tauri`/`bindings:check` 均未运行。

**风险与下一步**

- 未运行 Cargo/Tauri/canvas 文件系统/kit 安装/前端绑定生成；5 项测试为静态计数，acceptance 仍 not-run。
- 若未来 engine 的 Live View API 变化，需要同步更新 `From` 转换与 7 个命令的签名；本项不预先拆类型或 canvas 层，避免制造浅 Module。
- 本批未建 spec/branch/worktree，implementation 仍 not-started；不能宣称 Brain Live View 或 canvas 已验收。
