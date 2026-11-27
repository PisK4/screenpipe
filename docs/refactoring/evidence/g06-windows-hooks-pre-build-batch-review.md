<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G06 批次二十五：Windows NSIS 安装钩子与原生预构建脚本职责复核

基线：当前计划分支 HEAD `f38c451fe6137a160df3fdb2b0108864c8f10011`；产品树 `Master-2@8b303bf5f29833ea83ccabded2f23e56f2344635`（仅比 `e81e5e300` 多 048 docs/queue 勘误，产品代码不变）。两个路径由 `git hash-object` 与 `git ls-tree Master-2` 逐个核对：C087/C048 的 queue `current.blob` 均等于工作树与 `Master-2`，`drift` 均为 `unchanged`。结论为 **C087 / C048 reviewed + keep**。本次是静态结构复核，未运行 NSIS/makensis、Windows、Edge、Bun、下载、Tauri 构建或 App；两个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`apps/screenpipe-app-tauri/src-tauri/windows/hooks.nsh` 943 行（NSIS 安装/卸载钩子，无文件内单元测试）、`apps/screenpipe-app-tauri/scripts/pre_build.js` 1084 行（原生依赖预构建脚本，无直接测试）。
- C087 另核对 `src-tauri/tauri.windows.conf.json:9` 的 `installerHooks`、`src-tauri/build.rs:610-624` 对 `SCREENPIPE_USER_MAIN_BINARY` 的字面解析与断言、`src-tauri/src/updates.rs:1034-1095/2258-2274` 对 `.sp-old-*` 的启动清扫、`scripts/test_windows_browser_ads.ps1:134/172/340-387` 的 Windows+Edge 验收脚本，以及全仓 `acquisition-grant` 读者。
- C048 另核对 `package.json:72-73`、`scripts/native-build-queue.ts:342/353/487`、`.github/workflows/ci.yml:237-239/478-483`、`release-app.yml:741-742`、`linux-appimage-smoke.yml:160-166`、`macos-intel-launch-smoke.yml:153`、`README.md:237`；依赖测试 `scripts/find_tools.test.js`（3 项）、`native_dependency_cache.test.js`（7 项）、`macos_bundle_sidecars.test.ts`（3 项）、`content_copy.test.ts`（9 项）、`native-build-queue.test.ts`（6 项，测队列而非 pre_build 编排）。
- caller 与测试引用用根目录 `rg` 核对；测试数量只证明覆盖意图，不证明当前通过。
- 没有修改产品代码、依赖、配置或测试；没有启动 NSIS、Windows、Edge、Bun、下载、Tauri 或 App。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C087 `apps/screenpipe-app-tauri/src-tauri/windows/hooks.nsh` — reviewed + keep

**Interface 与调用方**

- 对外钩子：`NSIS_HOOK_PREINSTALL`（`:878`）、`NSIS_HOOK_POSTINSTALL`（`:896`）、`NSIS_HOOK_PREUNINSTALL`（`:905`）、`NSIS_HOOK_POSTUNINSTALL`（`:909`）；安装器主二进制定义 `SCREENPIPE_USER_MAIN_BINARY`（`:7`，值 `sp-desktop.exe`）。
- 私有 helper：`_SP_DerTlv`（`:19`）、`_SP_ReadDer`（`:93`）、`_SP_ValidateAcquisitionFilename`（`:108`）、`_SP_SaveAcquisitionGrant`（`:183`）、`_SP_KillProcesses`（`:711`）、`_SP_ClearLockedFile`（`:794`）。
- 调用方/契约：`src-tauri/tauri.windows.conf.json:9` 把本文件设为 `bundle.windows.nsis.installerHooks`；`src-tauri/build.rs:610-624` 在 Windows 目标构建时按字面前缀 `!define SCREENPIPE_USER_MAIN_BINARY "` 读取名称，断言非空且只含 `[A-Za-z0-9.-]`，并输出 `cargo:rustc-env`；`src-tauri/src/updates.rs:1034-1095/2258-2274` 在 App 启动时清扫 `*.sp-old-*`，与 `_SP_ClearLockedFile` 的 rename-aside 配套；`scripts/test_windows_browser_ads.ps1` 把 hooks.nsh include 进 fixture NSIS（`:134`）、插入 `_SP_SaveAcquisitionGrant`（`:172`），用 Edge 真实下载/改名/安装并断言 grant（`:340-387`）。
- 测试：本文件无单元测试。Windows 构建期只有 `build.rs` 的 define 断言；`test_windows_browser_ads.ps1` 是 Windows+Edge 的验收工具，不是可离线单元测试。两者本次均 not-run；静态计数。

**职责与关键不变量**

- 单一 job：Windows NSIS 安装/升级/卸载钩子。它保证 per-user 安装能在旧进程/杀软占用二进制时完成替换，并在 POSTINSTALL 记录一次安装来源（acquisition grant）；不拥有 Tauri 打包、应用更新或运行时业务。
- 钩子合同：四个 `NSIS_HOOK_*` 宏必须由 `installerHooks` 文件提供；`SCREENPIPE_USER_MAIN_BINARY` 必须是 hooks.nsh 中的普通文件名 define，供 build.rs 解析并注入 Rust 环境变量。任何引号、空白或 define 位置变化都会让 Windows 构建 panic。
- 进程清理合同：PREINSTALL/PREUNINSTALL 先用 `taskkill /F /T /IM screenpipe.exe`、`screenpipe-app.exe`，再用 PowerShell CIM 按 `$INSTDIR` 路径前缀杀进程（跳过 `uninstall.exe`）；PowerShell 用 UTF-16LE BOM + CRLF、`-NoProfile -NonInteractive`、RemoteSigned，30s 超时，之后固定 `Sleep 3000` 等句柄释放。整个过程是 best-effort，失败只记录到 installer log。
- 文件替换合同：`_SP_ClearLockedFile` 先以 `FileOpen "a"` 探测写权限，3 次/1s 后仍未解锁则把文件 rename 成 `.sp-old-<GetTickCount 掩码后>`；rename 依赖 `FILE_SHARE_DELETE`；同名残留先删，1000 次仍失败则 MessageBox + `Abort`，避免进入不可恢复的“Error opening file for writing”。POSTINSTALL 删除 `*.sp-old*`，App 启动再扫一次。
- Grant 合同：POSTINSTALL 只在 `$INSTDIR\acquisition-grant` 不存在时尝试；来源优先级为 embedded certificate > `Zone.Identifier` 的 `HostUrl=` > 安装器文件名；接受的文件名恰为 `screenpipe-<36 字符 UUID v4 小写 variant>.exe`（总长 51）；embedded 证书必须是非 critical、UUID 派生 2.25 扩展、恰好一个 71 字节 DER UTF8String，内容为 33 字节 `urn:screenpipe:acquisition-grant:` + 36 字节 UUID；重复扩展、长度/标记错误、ADS 重复或溢出都只写 closed-protocol 诊断，不阻断安装。
- ADS 合同：只读 `$EXEPATH:Zone.Identifier` 的 `[ZoneTransfer]` 段；`HostUrl=https://...` 必须满足长度与路径形状，query/fragment/反斜杠不当作路径；逻辑行 1023 字符预算，CRLF/EOF 的 0/38/80 错误按普通结束处理；读失败与“没有 ADS”区分（2/3 不算错误）。
- 卸载合同：仅当 `$DeleteAppDataCheckboxState = 1` 且 `$UpdateMode <> 1` 时递归删除 `$PROFILE\.screenpipe`；删除失败时用 `RemoveDirectoryW ?e` 捕获 Windows 结果，写 `update-install.log` 并提示数据保留。`$LOCALAPPDATA\screenpipe\git-portable` 与 `bun-baseline` 是无条件的运行时下载缓存清理，`$LOCALAPPDATA\screenpipe` 只在空时删除。
- 寄存器/宏纪律：宏 Push/Pop 所有使用寄存器，`${__LINE__}` 生成唯一标签并 `!undef`，因此可重复插入；输出寄存器不得与 Base/Cursor/ParentEnd/scratch 别名。

**Depth / deletion test**

- 删除该 Module 会把进程清理、锁文件替换、卸载数据边界与 grant 解析推回 Tauri 的 NSIS 模板或额外脚本；但 Tauri 只接受一个 `installerHooks` 文件，build.rs 又要求 define 留在本文件，二者构成实际外部契约。`_SP_SaveAcquisitionGrant` 的 DER/ADS 解析与 `_SP_ClearLockedFile` 的 rename-aside 是两个内部宏族，但它们共享同一套 NSIS 全局寄存器/错误标志纪律与同一次安装生命周期；拆成 `!include` 只移动文本、不改变 Interface 或 Depth，也没有第二个 consumer。当前文件长度来自一个安装器钩子文件的完整职责，不是多个可独立替换的 Module；在没有 Windows NSIS 编译验收的情况下移动 500 行寄存器敏感宏是风险大于收益。

**Behavior clues（不在本项修复）**

- C087-B1：`build.rs:610-624` 的字面前缀匹配是比 `installerHooks` 更强的耦合；改 define 的引号、缩进、换行或移到 include 文件都会让 Windows 构建失败。
- C087-B2：`acquisition-grant` 与 `acquisition-grant-diagnostic` 全仓没有 app 侧读者（`rg` 只命中 hooks.nsh、PS 脚本与 macOS 文档）；installer 写、当前代码不读。按 C156-B6 先例记录为“当前无消费方”，是否接线是产品决定，不要据此删除宏或判定死代码。
- C087-B3：`docs/retirement-audit-2026-11-22.md:84` 提到的 `SCREENPIPE_PERSISTENT_INSTALLER` 死分支（行 937/966/983/1025）与 `_SP_StopPersistenceService`（行 710）在当前 943 行文件中已不存在；旧审计行号已过期，REMAINING-WORK 的“删除”是历史计划，不是本项授权。
- C087-B4：寄存器复用是主要阅读风险：`$8`/`$9` 先当 HostUrl 计数/ADS grant（`:214-223`），后当 extension 计数/embedded grant（`:283/291-293/374/448`）；`$R3` 先当证书 store handle（`:234`），后当逻辑行长（`:469-519`）。改动时必须保持生命周期不重叠。
- C087-B5：`${__LINE__}` 标签与 `!undef` 是宏可重复插入的前提（PREINSTALL/PREUNINSTALL 都插入 `_SP_KillProcesses`）；不要合并宏或删掉 `!undef`。
- C087-B6：文件名校验用 `StrCmpS` 只接受小写 `a-f`；大写 UUID 会被拒绝。长度固定 51，前缀 `screenpipe-`、后缀 `.exe`。
- C087-B7：ADS 解析的 1023 字符预算、CRLF 处理与 EOF 错误码 0/38/80 是逐行手工状态机；不要把 `FileRead` 的 EOF 错误当成读失败。
- C087-B8：`_SP_SaveAcquisitionGrant` 在入口用 `Push $R7` + `IfErrors` 保存调用方错误标志，出口 `SetErrors`/`ClearErrors` 恢复；宏内部任何提前返回都必须保持这条透明性。
- C087-B9：`_SP_KillProcesses` 的 taskkill 按进程名，可能命中同名非本安装进程；真正的兜底是后续按 `$INSTDIR` 前缀的 CIM 清扫与 rename-aside，不要把 taskkill 当唯一保证。
- C087-B10：`_SP_ClearLockedFile` 的 rename-aside 依赖文件以 `FILE_SHARE_DELETE` 打开；若持有者拒绝共享删除，会走 1000 次后的 MessageBox/Abort，而不是无限重试。
- C087-B11：卸载只对 `$PROFILE\.screenpipe` 应用“删除 AppData”复选框与更新模式门；`git-portable`/`bun-baseline` 无论复选框状态都会被删除，它们是运行时可再下载缓存。
- C087-B12：没有单元测试；`build.rs` 断言仅 Windows 目标编译时执行，`test_windows_browser_ads.ps1` 需要 Windows + Edge + 证书夹具。二者本次均 not-run，不能宣称 Windows 安装器已验证。

**风险与下一步**

- 真实 makensis/NSIS 编译、Windows 安装/升级/卸载、Edge 下载与 NTFS 改名、UAC/杀软占用、PowerShell 5.1、`.sp-old` 启动清扫与 grant 消费方未运行；无单元测试，acceptance 仍 not-run。
- 保持单一 `installerHooks` 文件与四个钩子宏；若未来 grant 需要 app 侧读取、进程清理需要独立复用，或 Windows CI 能稳定编译 NSIS，再以具体变化考虑 `!include` 拆分；B1..B12 不在本项顺手修。

## C048 `apps/screenpipe-app-tauri/scripts/pre_build.js` — reviewed + keep

**Interface 与调用方**

- 入口：Bun 脚本，顶层执行；`process.env.SCREENPIPE_NATIVE_PREBUILD_COMPLETE === '1'` 时打印并 `exit(0)`（`:16-19`）；`process.chdir(src-tauri)`（`:23`）；`platform` 映射 windows/macos/linux（`:24-28`）；`process.argv[2]` 含 `--build`/`--dev` 时才在末尾 chdir 回 App 并执行 `bun install` + `bun x tauri dev|build`（`:1070-1084`）。
- 主要内部函数：`copyBunBinary`（`:97`）、`copyFile`（`:270`）、`validateFileSize`（`:274`）、`validateMacosBinary`（`:283`）、`populateZipBinary`（`:306`）、`ensureMacosMlxMetallibSidecar`（`:322`）、`linkSystemBinary`（`:354`，无 caller）、`isSymlink`（`:370`）、`downloadStaticLinuxFfmpeg`（`:378`）、`copySystemLinuxFfmpeg`（`:404`）、`verifyMacosSidecarsSelfContained`（`:488`）、`runWithTimeout`（`:462`）、`verifyMacosSidecarsRun`（`:551`）、`findOnPath`（`:597`）、`getMsvcCrtDirFromInstallRoot`（`:753`）、`findVc143CrtDir`（`:777`）、`copyVcredistDlls`（`:828`）、`setupWindowsFfmpeg`（`:861`）、`setupMacosFfmpegSidecars`（`:920`）。
- 生产 caller：`package.json:72-73` 的 `predev`/`prebuild`；`scripts/native-build-queue.ts:342/353` 在 `test`/`warmup` 模式调用，`:487` 在 `dev` 模式先 warmup 再以 `SCREENPIPE_NATIVE_PREBUILD_COMPLETE=1` 让实时 dev 跳过重复预构建；CI 直接运行它（`ci.yml:237-239/478-483`、`release-app.yml:741-742`、`linux-appimage-smoke.yml:160-166`），并用 `hashFiles('.../pre_build.js')` 做缓存键（`macos-intel-launch-smoke.yml:153` 等）；README `:237` 记录手动入口。
- 依赖模块：`setup_openblas.js`、`macos_bundle_sidecars.js`、`find_tools.js`（`downloadFile`/`find7z`）、`native_dependency_cache.js`（`ensureCachedFile`/`ensureCachedDirectory`）、`content_copy.js`（`copyFileIfChanged`）。
- 测试：pre_build 本身无直接测试。相邻覆盖为 `find_tools.test.js` 3 项（下载重试/截断体）、`native_dependency_cache.test.js` 7 项（缓存校验/写入）、`macos_bundle_sidecars.test.ts` 3 项、`content_copy.test.ts` 9 项、`native-build-queue.test.ts` 6 项（队列行为，不测 pre_build 编排）。静态计数未运行。

**职责与关键不变量**

- 单一 job：桌面 App 的原生依赖预构建。它在 dev/build/test 前把 Tauri 需要的 sidecar/工具铺到 `src-tauri`，并导出构建环境；不拥有前端构建（`build-frontend.js`）或 Rust 编译。
- 入口合同：`SCREENPIPE_NATIVE_PREBUILD_COMPLETE=1` 是构建队列的跳过信号；无 `--build/--dev` 参数时只铺依赖，不启动 Tauri；`GITHUB_ENV` 存在时追加 `FFMPEG_DIR`（mac/win）、`WHISPER_METAL_EMBED_LIBRARY=ON`（mac）、`OPENBLAS_PATH`（win）。
- Bun 合同：Windows 从 npm prefix/`where.exe bun`/常见安装路径查找 `bun.exe`，按目标 triple 复制为 `bun-<triple>.exe`，找不到即失败；Linux 下载 `@oven/bun-linux-x64-baseline` 1.3.10 的 npm tarball，失败回退 system bun，再失败 exit 1；macOS 总是下载 armeabi/x64 两份（或按 `SCREENPIPE_RELEASE_TARGET` 选一份），用 `file` 校验 Mach-O arch 并 chmod 755。
- macOS sidecar 合同：ffmpeg/ffprobe 用 osxexperts.net 静态二进制并经缓存校验；MLX metallib 仅 aarch64 需要，≥1MB，先提升旧的无后缀副本，再写入 sidecar 并复制回 `mlx.metallib`；所有 `*-aarch64/x86_64-apple-darwin` sidecar 必须通过 `file` arch 检查与 `otool -L` 的 `/usr/lib/`、`/System/Library/`、`@executable_path`、`@rpath`、`@loader_path` 白名单；host-arch ffmpeg/ffprobe 还要在 `sandbox-exec` 拒绝 `/opt/homebrew`、`/usr/local/Cellar`、`/opt/local` 后跑 `-version`。
- Linux 合同：本地非 CI 才用 sudo apt 安装缺失包；ffmpeg 优先下载 johnvansickle 静态包并清理旧 `ffmpeg-*-amd64-static` 目录，失败回退 system ffmpeg/ffprobe 并生成 `qt-faststart` wrapper；tesseract 与 `tessdata/eng.traineddata` 走缓存下载并在 CI 优先复制 apt 数据。
- Windows 合同：ffmpeg x64 使用 gyan.dev 8.0.1 并校验 README 版本；arm64 从 `tordona/ffmpeg-win-arm64` 的 GitHub latest release 解析 `shared.*win-arm64.7z`，只校验 bin 存在；VC CRT 按 `VCToolsRedistDir` → vswhere → 标准 VS 安装路径找 `Microsoft.VC14{3,4,5}.CRT`，复制 5 个 DLL；CI 失败为致命，本地仅 warn。
- 缓存/失败合同：所有下载走 `ensureCachedFile`/`ensureCachedDirectory` 的 validate+populate，失败重试并清理临时文件；缓存命中也会被校验（macOS sidecar 验证无条件运行）；`GITHUB_ENV` 写入失败会直接抛出（没有 catch）。

**Depth / deletion test**

- 删除该脚本会把 Bun/ffmpeg/ffprobe/MLX/tesseract/tessdata/VC CRT 的平台查找、下载、校验、缓存与 macOS dyld 回归守卫推回 package scripts、`native-build-queue` 与多个 CI YAML；这些入口共享同一份 sidecar 命名、缓存键与 `FFMPEG_DIR`/`OPENBLAS_PATH` 环境合同。已有依赖模块（OpenBLAS、bundle sidecars、download、cache、copy）已经按职责抽出，剩余部分是平台互斥的编排；按平台再拆只会增加 dispatcher 与跨文件状态，不改变脚本入口或 Depth，且没有第二 consumer。macOS sidecar 校验若拆成独立脚本，目前也没有第二个调用点或第二实现。

**Behavior clues（不在本项修复）**

- C048-B1：pre_build 没有直接测试；`find_tools.test.js`、`native_dependency_cache.test.js`、`macos_bundle_sidecars.test.ts`、`content_copy.test.ts`、`native-build-queue.test.ts` 测的是依赖/队列，不是平台编排。不能写成“pre_build 有测试”。
- C048-B2：CI 用 `hashFiles('scripts/pre_build.js')` 做缓存键，`native-build-queue` 在 `test`/`warmup` 先调它、在 `dev` 用 `SCREENPIPE_NATIVE_PREBUILD_COMPLETE=1` 跳过；删改入口会同时影响本地构建队列与多条 workflow。
- C048-B3：`process.argv[2]` 只有包含 `--build`/`--dev` 才启动 Tauri；`predev`/`prebuild` 不带参数，因此只铺依赖，真正的 `tauri dev/build` 由上层命令执行。
- C048-B4：Linux 的 `copyBunBinary` 只要目标文件存在就提前返回，不校验它是否仍是 baseline 或可执行；与 macOS 的 arch/size 校验不同。Windows 复制 bun 时也不校验架构，Windows ARM64 可能拿到 x64 bun。
- C048-B5：macOS 的 bun 永远下载架构对应二进制，因为 Intel 构建曾在 arm64 runner 上把 arm64 bun 打进 Intel App；`SCREENPIPE_RELEASE_TARGET` 只选一个 target，未知 target 直接抛错。
- C048-B6：`verifyMacosSidecarsSelfContained` 对缺失/错误 arch/非便携 dylib 直接抛错；`verifyMacosSidecarsRun` 的 sandbox 超时只 warn 并继续（视为工具问题），非零退出才抛错。两者都不是纯函数测试。
- C048-B7：Windows x64 ffmpeg 用 README 的 `Version: 8.0.1-` 做校验，arm64 只检查 bin 存在；arm64 的缓存键 `ffmpeg-windows-arm64-latest` 不带日期，缓存命中后不会刷新 daily autobuild。
- C048-B8：VC CRT 在 CI 是硬失败，本地失败只 warn；`findVc143CrtDir` 同时接受 143/144/145，复制固定 5 个 DLL。
- C048-B9：`linkSystemBinary` 当前没有 caller；`isSymlink` 用于 Linux ffmpeg/tesseract 的“符号链接视为不可打包”判断。不要为清 dead helper 顺手改行为。
- C048-B10：`GITHUB_ENV` 写入没有错误处理；CI 环境变量导出失败会让脚本直接失败。`--dev` 路径额外设置 `LIBCLANG_PATH`、`PATH`（追加 CMake）与 `WHISPER_METAL_EMBED_LIBRARY`。
- C048-B11：Linux apt 安装只在非 CI 执行，可能触发 sudo；下载失败回退 system 二进制，静态 ffmpeg 失败还会生成 `qt-faststart` sh wrapper。
- C048-B12：没有运行任何下载、解压、chmod、file/otool、sandbox-exec、NSIS、Tauri 或 App；脚本的平台行为是静态阅读，acceptance 仍 not-run。

**风险与下一步**

- 真实下载/重试/缓存、GitHub API、7z/unzip/tar、file/otool、sandbox-exec、codesign、NSIS、Tauri 构建与 CI 缓存键未运行；无直接测试，5 个相邻测试文件为静态核对，acceptance 仍 not-run。
- 保持单一预构建入口与平台分支；若未来需要构建后复验 `.app`、出现第二个 sidecar 校验消费者，或 `native-build-queue` 之外需要独立复用平台准备逻辑，再以具体变化重定 seam；B1..B12 不在本项顺手修。
