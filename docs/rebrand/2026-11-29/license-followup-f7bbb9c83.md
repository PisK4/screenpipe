# License 后续切片复核：4edad0274 / f7bbb9c83

- 日期：2026-11-29。
- 固定实现分支：`feature/mit-license-followup`，HEAD `f7bbb9c83c4c140a30358d6372b64a715138e61b`。
- 修复提交：`4edad02743246506a46fb95dd2f1cff0371eba2a`；元数据提交：`f7bbb9c83c4c140a30358d6372b64a715138e61b`。
- 对照问题基线：`648c0902e4322c5e11f77920ebcf334a8938fcb2`。
- 合入提交：`508af576c455d382affefe14ec6619980f86e45b`，`Master-2` 的两个父提交分别为 `64e256c3db5f4120ece7eddc2f3c5249468dbcaa` 与 `f7bbb9c83c4c140a30358d6372b64a715138e61b`；follow-up 已合入，祖先关系检查退出 0。
- 范围：固定提交的 Cargo 打包对照、npm／MCP 许可字段静态检查、独立桌面 Cargo manifest 元数据检查，并在合入后的主 checkout 对真实 `screenpipe-cpu-features` crate 归档复验。复核阶段只更新评估材料，产品切片通过上述 merge commit 合入；未 push、不发布。

## 结论

`4edad0274` 的 Cargo 修复已在 follow-up 分支通过固定版本归档对照；`f7bbb9c83` 更新了 npm／MCP 许可元数据，但测试仅作静态核对；两个提交已通过 `508af576c455d382affefe14ec6619980f86e45b` 合入 `Master-2`。合入后的主线真实 Cargo 归档复验也通过；MCP schema／测试和其他未覆盖项仍未验证。

1. `4edad0274` 在分支上恢复了根 workspace 的 MIT SPDX 标识与 `LICENSE.md` 文件路径，并让 22 个 workspace 成员继承两项。Cargo 1.94.0／1.98.0 对 `screenpipe-cpu-features` 与 `screenpipe-fs` 的隔离归档对照均复现：问题基线的 `.crate` 缺少 LICENSE，follow-up 包含与固定根文件逐字节一致的 `LICENSE.md`，归档文件集合只多出该许可证文件。
2. `f7bbb9c83` 将五个 CLI npm 包和 MCP manifest 的许可元数据统一为 `MIT`，并修正 SDK README 对随包许可证的说明。固定提交全树搜索没有发现旧的 `SEE LICENSE IN LICENSE.md` 许可字段残留；唯一 `SEE LICENSE` 子串位于 OCR 基准夹具 `apps/screenpipe-app-tauri/components/__tests__/url-detection-benchmark-data.json:87238` 的屏幕文本 `MIT - see LICENSE.`，是合法测试数据，不是字符串断言。MCP manifest 的 license 保持 JSON 字符串形态，`packages/screenpipe-mcp/scripts/build-installers.mjs:17,25–35` 只读取并复制许可文件／字段，不解析许可字符串；`installers.test.ts:82–95` 调用外部 `VERSIONED_MANIFEST_SCHEMAS["0.3"].safeParse`，但本地没有 `node_modules`，未安装 schema 包，**schema 层面与测试均未运行**。不将此静态检查描述为 schema 兼容性已验证或测试通过。
3. 两个提交已合入 `Master-2@508af576c455d382affefe14ec6619980f86e45b`。旧专项报告 `license-review-648c0902e.md` 对固定提交 `648c0902e` 的 Cargo 漏带发现仍是历史事实；合入和主线归档复验没有改写该固定提交结论，也不代表整体许可发布闭环。

## Cargo 打包证据

复核固定分支的 22 个 workspace package manifest，22/22 同时继承 `license.workspace = true` 与 `license-file.workspace = true`。

脚本从固定 Git blob 构建仅含目标成员的临时 workspace，保留依赖声明，不改产品 manifest。问题基线取 `648c0902e`，修复版本取 `f7bbb9c83`；全程使用 `cargo package --offline --no-verify --allow-dirty`，不编译、不运行测试、不发布。复跑命令：

```sh
python3 -I docs/rebrand/2026-11-29/check_license_followup.py \
  --repo . \
  --cargo /opt/homebrew/opt/rustup/bin/cargo \
  --toolchains 1.94.0 1.98.0 \
  --output docs/rebrand/2026-11-29/license-packaging-followup-f7bbb9c83.json
```

结果：**退出 0，8/8 个 Cargo case 通过**。两个 crate 在两条工具链上，问题基线归档均无 `LICENSE.md`，follow-up 均新增该文件且内容逐字节等于对应提交根 `LICENSE.md`；`.crate` 内生成的 `Cargo.toml` 均包含 `license-file = "LICENSE.md"`。集合差异逐项计算，follow-up 相对基线只增加 `LICENSE.md`，没有其他新增或缺失文件。

合入后又在主 checkout 以 Cargo 1.98.0 对真实工作树运行 `cargo package -p screenpipe-cpu-features --offline --no-verify`，退出 0，报告 `Packaged 6 files`。归档成员为 `.cargo_vcs_info.json`、`Cargo.lock`、`Cargo.toml`、`Cargo.toml.orig`、`LICENSE.md`、`src/lib.rs`；唯一比隔离夹具多出的 `.cargo_vcs_info.json` 是 Cargo 写入的 VCS 元数据。归档中的 `LICENSE.md` 与主线根文件 SHA-256 均为 `fe1c65fe3787b1b3ac9f110afc2be3374d9925c81b3b49965b166b0fdc05ccc1`，逐字节一致；生成 manifest 的 `license-file` 为 `LICENSE.md`。将 `CARGO_TARGET_DIR` 指向 `/tmp`，复验后主 checkout 无构建产物或工作树改动。

`screenpipe-fs` 有 workspace dev-dependency `tempfile`。脚本使用机器现有 `~/.cargo` 缓存并设置 `CARGO_NET_OFFLINE=true`，未联网下载；在未缓存该依赖的机器复跑会因离线索引缺包而失败。`screenpipe-fs` 的 warning `manifest has no documentation, homepage or repository` 在基线和 follow-up 两侧都出现，属于原有包元数据提示，不是修复新引入的回归。Cargo 输出的 warning／packaged 文件数与完整归档成员均保存在结果 JSON。初版临时夹具曾对 follow-up 重复插入 `license-file` 而报 duplicate key；最终脚本已改为固定提交间对照，结果不包含该初版失败。

## 未覆盖的发布候选与边界

- 执行 `cargo metadata --no-deps --offline --format-version 1` 于 `apps/screenpipe-app-tauri/src-tauri`，退出 0。结果中 `screenpipe-app` 为 `license = "MIT"`、`license_file = null`、`publish = null`；该 manifest 位于 workspace 外，是一个**未覆盖的 Cargo 可发布候选**。未执行其 Cargo 包归档测试，不能断言它实际漏带许可证，也不能断言它不可发布。
- 跟踪与归档不覆盖桌面／CLI 安装包根许可证携带与第三方 notice；这些既有 W8／W10 发布尾项仍未关闭。
- 来源／再许可授权没有由本轮独立核实；SPDX 和归档文件只证明声明与打包行为，不构成来源权利证据。
- 未运行 MCP installer 测试；没有为此安装或下载依赖。
