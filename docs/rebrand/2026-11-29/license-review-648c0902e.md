# MIT 许可切换复核：648c0902e

- 日期：2026-11-29。
- 复核提交：`648c0902e4322c5e11f77920ebcf334a8938fcb2`；第一父提交：`e3f8e98760ec34b727833001db59fec0e0117e34`；实现提交：`c0174e55c`。
- 复核时主分支：`Master-2@a3b2fe3652d628e9699df79df8e9f4457485b971`，主工作树干净。下列源码行号均指复核提交，不是旧评估 worktree 的源码。
- 范围：完整 45 文件 diff、固定提交的包清单、SDK／MCP 发布链、桌面／CLI 发布资源规则；仅在独立评估 worktree 更新文档、检查脚本及结果。不改产品代码、不提交、不合并、不推送、不安装／发布产品。
- 使用场景：下游单独获取源码包、npm 包或桌面／CLI 安装包；不假设下游同时克隆整个 monorepo。此次无运行时逻辑变更，不另做并发或性能压测。
- 后续修复：`4edad0274`／`f7bbb9c83` 已通过 `508af576c455d382affefe14ec6619980f86e45b` 合入 `Master-2`，恢复 Cargo 源码包许可文件携带并统一 npm／MCP SPDX 元数据；合入后主线 `screenpipe-cpu-features` 归档复验通过。见 [License 后续切片复核](license-followup-f7bbb9c83.md)。本报告以下关于固定提交 `648c0902e` 的结论仍保持不变。

## 1. 结论

**本变更已把第一方代码的根许可与 Rust 许可声明切为 MIT，不应再把当前代码描述为仍声明商业许可。** 这关闭了“许可文本／元数据切换尚未实施”这一项，但不能仅据提交说明宣布“独立分发的全部权利前提已经核实”。

发现 **1 项本次引入、应在分发独立 Cargo 源码包前修复的问题**：用 SPDX 标识替换 `license-file` 后，包不再自动带入根许可证全文。无需撤销 MIT，恢复文件路径与继承即可。

SDK／MCP 的规范发布流程已有许可证复制步骤；本轮离线 dry-run 确认复制后的 `LICENSE.md` 会收录，不能仅看 package 目录没有受控 LICENSE 就报漏带。桌面与 CLI 独立归档、第三方声明仍有发布尾项，归既有 W8／W10，不包装成此次新增回归。

## 2. 已核实的声明与范围

### 2.1 根文件与第一方 Rust 包

- `LICENSE.md:1–21` 是完整 MIT 文本；版权行为 `Copyright (c) 2024-2026 The Screenpipe Authors`，第 12–13 行要求保留版权及许可声明。没有附加产品账户、企业计划、竞争产品或商业用途限制。
- `Cargo.toml:20–26` 中 workspace 声明 `license = "MIT"`。22 个 workspace 包实际使用 `license.workspace = true`，包括本次补上的 `screenpipe-secrets`。
- 桌面 `apps/screenpipe-app-tauri/src-tauri/Cargo.toml:13` 明确为 MIT；它不在根 workspace 中，不误称从根继承。
- SDK 的 3 个 Rust manifest、独立 `screenpipe-rfdetr-mlx`、三个桌面辅助包、ORT smoke 与 Tauri 示例均明确为 MIT；没有发现第一方 Rust 包漏掉许可声明或仍写旧 Enterprise 标识。
- 盘点共 37 份 Cargo.toml：根 workspace-only 1 份、第一方 package 32 份、vendor 4 份。vendor 不纳入“统一换 MIT”。

### 2.2 npm 与现行文档

- `packages/sdk/package.json:39`、`packages/screenpipe-mcp/package.json:35` 都为 `MIT`。
- 全树 18 份 package.json；5 个可发布 CLI 包仍用 `SEE LICENSE IN LICENSE.md`，但其发布 workflow 会复制根 MIT 文件，引用不是失效的商业许可。其余无 license 的主要是 private 包或无 name 的 E2E 配置，不据此认定发布阻断。
- MCP 的 `manifest.json:19` 也仍以文件引用表达许可；`scripts/build-installers.mjs:17,28–34` 确实向 mcpb 放入根 MIT 文件。可以以后统一 SPDX 元数据，但这不是本轮阻断项。
- README、6w.json、SDK／MCP README、Mintlify FAQ／getting-started、韩语／俄语 README 的此次改动与 MIT 声明一致。`6w.json:23` 的变更是对外发现元数据中的许可口径，不是无关产品行为。
- `docs/mintlify/docs-mintlify-mig-tmp/vs-omi.mdx:57,75` 等比较页还沿用 source-available 与 open source 对比；旧商业价格、local edition 和上游 main 链接也未全面重写。这是既有 W7 的现行文档清理，不能把历史 changelog／evidence 中的旧许可描述全局替换。

### 2.3 第三方不能随根文件改为 MIT

`vendor/cpal/Cargo.toml:7` 仍是 Apache-2.0，并保留 `vendor/cpal/LICENSE`；Windows Vulkan 也有独立 `VulkanRT-License.txt`。这些不是本次漏改。根许可切换不代替第三方组件清单、notice、二进制来源和分发条件的核查。

官方 Cargo 文档区分许可标识 `license` 与文本路径 `license-file`，并说明指定的 license-file 会进入包；MIT 官方文本要求副本保留相应声明。此处仅据这些规则审查工程携带行为，不作本项目权利效力裁决。参考地址：

- Cargo Manifest：`https://doc.rust-lang.org/cargo/reference/manifest.html`。
- OSI MIT：`https://opensource.org/license/MIT`。

## 3. 必须修复：Cargo 源码归档丢掉许可证全文

**1. SPDX 标识不能代替随包许可证文件**

- **位置**：`Cargo.toml:25`，以及如 `crates/screenpipe-cpu-features/Cargo.toml:14` 的继承行。对照第一父提交，22 个 package manifest 移除了原 `license-file`；其中 21 个改为继承 `license`，另一个为独立的 `screenpipe-rfdetr-mlx`。当前 22 个继承者还包含本次新补许可字段的 secrets，两个“22”口径不能混同。
- **这是什么**：原根 workspace 提供 `license-file = "LICENSE.md"`，包通过继承取得文件；Cargo 打包时把根文件放进独立 `.crate`。
- **问题**：本次改成 `license = "MIT"`，同时移除了文件路径。根 LICENSE 在 crate 目录外，仅有 SPDX 名称不会把它写进 `.crate`；直接获取该包的下游只能看到许可名，看不到版权与许可全文。
- **具体复现**：用无依赖的 `screenpipe-cpu-features` 固定源码和原 manifest，分别配以父提交／本提交的 workspace.package；将 workspace 缩到此叶子包，避免解析整个项目。Cargo 1.94.0 与 1.98.0 都得到下表，不是仅靠 grep 的推断。
- **最小修复**：根 workspace 同时保留 `license = "MIT"` 与 `license-file = "LICENSE.md"`；需要分发的成员同时继承这两项。独立 crate 则显式设置指向实际许可文件的路径。不要把许可证改回商业文本，也不用改名或重建发布框架。
- **不修的结果**：单独分发这些 Cargo 包时，原有的许可文本携带保证消失。不是 App 运行崩溃，也不声称此次已向 crates.io 发布。

| 工具链 | 父提交夹具 | 本提交夹具 | 本提交 + 最小修复夹具 |
|---|---|---|---|
| Cargo 1.94.0 | 5 文件，含 LICENSE.md，内容与父根文件一致 | 4 文件，无任何 LICENSE | 5 文件，含 MIT LICENSE.md，内容与本提交根文件一致 |
| Cargo 1.98.0 | 5 文件，含 LICENSE.md，内容与父根文件一致 | 4 文件，无任何 LICENSE | 5 文件，含 MIT LICENSE.md，内容与本提交根文件一致 |

最小修复仅用于临时夹具，**未改产品 manifest**。被实测的 `screenpipe-cpu-features` 及 22 个 workspace 继承者均未设置 `publish = false`；独立的 rfdetr 与 SDK Rust 包则设置了禁发布，不把两类混成“所有包当前均可发布”。本轮验证的是叶子包实际归档结果及修复后的文本携带，没有运行 `cargo publish --dry-run` 或 registry 校验，不代表所有包已满足公开发布条件。

## 4. npm／mcpb：不能误报的通过项

| 渠道 | 固定版本的实际流程 | 本轮验证／边界 |
|---|---|---|
| SDK npm 主包 | `.github/workflows/sdk-release.yml:218–221` 复制根 LICENSE 到 SDK 与 npm/*/ | 固定包树复制同一根文件后，npm 11.17.0 离线 dry-run：53 文件，含 LICENSE.md；files 白名单不会把它排除 |
| SDK 平台 npm | 同一流程向每个平台目录复制 LICENSE | 仅静态跟踪；没有生成 napi 平台目录或构建 .node，不声称平台成品已验 |
| MCP npm | `.github/workflows/release-mcp.yml:64–66` 发布前复制 | 固定包树复制后 dry-run：63 文件，含 LICENSE.md；未构建 dist，不是完整包可运行性证明 |
| MCP mcpb | `packages/screenpipe-mcp/scripts/build-installers.mjs:17,28–34` 从根读许可证并显式加入暂存 | 静态确认完整文件的来源与归档输入；未执行 build/installers 或解包真实 mcpb |
| CLI npm 五包 | `.github/workflows/release-cli.yml:950–957` 给五包逐个复制根 LICENSE | 文件引用仍可解析到 MIT；仅静态确认，未下载 registry tarball |

这些发布步骤在本次 diff 中未改。`npm pack` 的本轮测试使用隔离目录、空 user/global 配置、`--ignore-scripts --offline`，无登录或上传；不能用它声称完整 CI 发布已经通过。

SDK README `packages/sdk/README.md:38` 的 `../LICENSE.md` 不是源码树的正确根相对路径；父版本相同，属于既有文档链接尾项，不当成许可切换的新回归。Swift mirror runbook 只同步 SDK 子树，独立来源包也要显式带入根许可；本轮未操作镜像仓库。

## 5. 既有发布缺口：纳入 W8／W10，不重复归因

桌面／CLI 专项只读审查与主线程定点复核，确认下列构建规则没有因本提交改变：

1. **CLI GitHub 独立归档**：`.github/workflows/release-cli.yml:214–246,493–538,843–868` 构造各平台 bin 目录再 tar／zip，未把根 LICENSE.md 加入这些归档；后续给 npm 包复制许可证，并不会倒过来修补已创建的 tar／zip。最小动作是在三处归档前放入根许可，并增加归档内容断言。
2. **桌面根许可**：`apps/screenpipe-app-tauri/src-tauri/tauri.prod.conf.json:11–44` 没有根许可资源；平台 bundle 配置也没有显式根 LICENSE／licenseFile 通道。不能把 Cargo 的 `license = "MIT"` 自动当作 `.app`／安装器携带全文的证明。最小动作是把文本列为安装后资源，并按所用 bundler 的实际输出校验；若需要安装器展示，再配置对应 licenseFile。未对 deb 自动生成元数据的行为下定论。
3. **Windows CLI npm 第三方文本遗漏**：同一 workflow `:509` 把 VulkanRT-License.txt 放入 Windows zip，但 `:948` 转装 npm 只取 exe 与 *.dll，丢掉这份文本。最小动作是显式复制该 notice，再断言最终包同时含 DLL 与声明。
4. **完整第三方 notice 未验收**：已有 Vulkan 独立文本不能证明其他 sidecar／动态库均已覆盖。应按实际随包组件、版本及构建选项核对（包括 ffmpeg／ffprobe、bun、ORT、OCR 和平台运行库），不凭组件名推断具体许可变体。名为 attribution 的 acquisition-grant 载体不是许可证 notice。

本轮没有下载／解包已发布 DMG、NSIS、AppImage、deb、CLI 归档或 registry 包；上述为发布输入与复制／归档规则的证据，不是对所有历史成品的全称断言。不用本机相同版本号替代固定提交可追溯的发行证据。

## 6. 来源／授权证据：仍未核实，不作无效推定

已确认的是当前文件声明与工程行为。提交说明把切换称作“权利前提”，但说明本身不提供谁有权许可哪些来源的独立凭证。

本轮在固定提交的根文件、README、.github、docs 中检索再许可、权利转移、贡献者协议等线索，未找到足以独立确认全部来源授权的材料。这只是本轮范围内“未能核实”，不等于维护者没有外部授权，也不据此断言 MIT 无效或违法。

分发准备应由维护者确认并留存：

- 当前代码各来源的许可依据，包括原许可切换后的贡献；如依赖授权／权利转移文件，保存可供审阅的依据。
- `The Screenpipe Authors` 版权表述与需保留的原作者／第三方声明；不因 rebrand 自动换成新产品主体。
- 第三方源码与随包二进制的独立许可／notice 清单。

原评估已取证的商业许可历史继续作为**旧快照事实**保留；不重写为从未存在，也不把旧商业文本继续套作当前根文件。没有在本轮估算法律调查或替换代码的确定工时。

## 7. 实际检查与可复跑证据

### 固定提交读取

```sh
git diff --no-ext-diff --no-renames 648c0902e^1 648c0902e -- LICENSE.md Cargo.toml README.md 6w.json .github apps crates packages docs
git ls-tree -r --name-only 648c0902e
git show 648c0902e:<path>
```

已完整阅读 45 文件 diff。包清单通过 Python 标准库 tomllib／json 解析固定 Git blob；发布链先静态跟踪，再对许可证收录做窄复现。主分支相对审查提交的关键 Cargo/npm manifest 与 SDK／MCP／CLI 发布路径无后续差异；这不把固定提交审查升级为整个当前 HEAD 审查。

### 持久化打包复现

在本评估 worktree 根目录执行：

```sh
python3 -I docs/rebrand/2026-11-29/check_license_packaging.py \
  --repo . \
  --cargo /opt/homebrew/opt/rustup/bin/cargo \
  --toolchains 1.94.0 1.98.0 \
  --output docs/rebrand/2026-11-29/license-packaging-648c0902e.json
```

结果：**退出 0；6 个 Cargo 对照与 2 个 npm LICENSE 收录检查均符合预期**。这里 PASS 表示成功复现“本提交漏带”及最小修复夹具恢复，不是产品缺陷已修。脚本和完整归档成员／工具版本／命令／stderr 见 [检查脚本](check_license_packaging.py)、[原始结果](license-packaging-648c0902e.json)。

脚本对每个 Cargo 夹具执行：

```sh
cargo +<toolchain> package -p screenpipe-cpu-features --offline --no-verify --allow-dirty
```

对复制了根许可的固定 npm 子树执行：

```sh
npm pack --dry-run --json --ignore-scripts --offline --audit=false --fund=false \
  --userconfig=<fixture>/user.npmrc --globalconfig=<fixture>/global.npmrc \
  --cache=<fixture>/npm-cache
```

- Node v24.19.0；npm 11.17.0；Cargo 1.94.0／1.98.0。没有执行 Cargo 编译验证、产品构建或发布。
- 首次探查未加 rustup PATH 时 Cargo 不在 PATH；改用显式路径。首次指定 +1.98.0 意外触发 rustup 下载该工具链，不能声称本轮全程离线；后续打包命令均离线。未改项目 pin 或依赖锁文件。
- 初次 npm 试跑把同一空文件同时作为 user/global config，因 `double-loading config` 在配置阶段失败；改成两个独立空配置后两项均退出 0。失败不属于产品问题，未用失败结果下结论。
- 没有运行原生 App 测试／安装，没有访问录制数据或真实凭据；通用 Cargo／MIT 官方文档查询不含用户或项目私有材料。

## 8. 对完整 rebrand 评估的更新

| 原项 | 现在怎样记 |
|---|---|
| 当前根许可仍是商业文本／许可声明切换未做 | **已被 648c0902e 的 MIT 声明切换覆盖**；原报告仅保留 ee4c766b3 历史口径 |
| Cargo 许可文本携带 | 新增一项明确、已复现的窄修复，归 W8；不要重新开启全仓许可迁移 |
| SDK／MCP 新 npm 许可复制 | 已有流程并通过本轮文本收录检查；平台成品与真实发行仍未验，不从头再做 |
| 桌面／CLI 归档、第三方 notice | 既有 W8／W10 发布尾项；以最终包内容为验收，不与本次 Cargo 回归混同 |
| 来源／授权核实 | 仍未独立核实；不把文本完成当成权利凭证，也不继续断言当前许可必为商业 |
| 全量剩余人日 | 原区间仍只属于 ee4c766b3 历史全量；不重复计许可声明迁移，也不凭此简单减一个固定天数 |

**审查结论：在独立 Cargo 源码包分发前修复第 1 项；MIT 声明切换已完成，但独立发行准备尚未闭环。**

未检查：完整来源权利链、所有第三方许可条件、已发布成品、三平台安装／更新、真实账号及运行验收。未修改产品代码；无提交／合并／push／产品安装／发布。
