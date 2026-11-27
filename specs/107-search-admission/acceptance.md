# Acceptance: 搜索 admission 与降级响应职责归位

- 基线：`974b0bfc919522fac75eab75ac8f8ff99203c72f`。T001 记录迁移前事实；T002 机械迁移完成后补记。

## T001（迁移前合同）

- 产品原文：`crates/screenpipe-engine/src/routes/search.rs` 2277 行，blob `c5e8ae802d648f4b5184d22dceed21f02d794f9e`，SHA256 `c2f6209c57407f8b77fd126f8d1ec6e5fd16fb5d9aeef02246e5d39a8e1859da`；三个待迁块 340–343（`SEARCH_RETRY_AFTER_SECS` 及 doc）、382–409（`search_overloaded_response`、`search_timeout_response`）、410–426（`classified_search_database_response` 及 doc、`try_acquire_search_permit`），共 49 行（含接缝空行）；父 2234 行 / 子 54 行；5 处可见性调整；可逆性逐字节通过。
- 生产源码零改动；`selfcheck` 输出 29 declared / 29 runnable / 0 ignored、父 2234 / 子 54 行。
- `rehearse`：首轮即通过（29 passed / 0 ignored、`VERIFIED: after`、子模块无新告警）；冻结前无勘误。
- `freeze`：`evidence/manifest.json` SHA256 `e096e4033655aa2e0058ce9ea6346aa31396eee2f24ab5b9c430bb66a89ea449`，runner SHA256 `1c3162540b323dd4a341c871a9862b621dae62c2a597097051d9173a22674265`，1549 fixed / 1491 protected，29 项 before_tests/tests 相同。
- `before` 两次：`evidence/preflight-01.log` SHA256 `766eb147e1e9fd22da6a03b2bd0a3d756d6fa074297c165d2831869312ac894e`、`evidence/before.log` SHA256 `b787254d13397210f62d5b14f687ccac056f6e60e407ed0206db9321296cd94f`，均 29 passed / 0 failed / 0 ignored。
- 隔离：stable Rust 1.98.0、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target、本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4246` sccache；不启动 App/engine。
- 已知构建告警（非本片引入）：`screenpipe-core` 的 `cloud_provider_base_url` unused import、`screenpipe-connect` 的 `McpServersFile`、`screenpipe-redact` 的 `model_labels`、engine 的 `elements.rs`/`ui_recorder.rs` unused import 与 `pipes_api.rs` unused mut；`cpal` build script 的 `rust-objcopy`/`libLLVM.dylib` 告警。均未失败。

## T002（机械迁移后）

- 父 `crates/screenpipe-engine/src/routes/search.rs`：2234 行，blob `8f7af2cb18cd8b4d64fbf492ffa87fb1d4e9d672`，SHA256 `cb6507a4c9c04892f7cbd762093e7765736b5809b810eda088f73b335d4223e1`；diff +6 / −49（三块与接缝空行；新增 `mod admission;`、五名字分组 `use` 与一个空行）。
- 子 `crates/screenpipe-engine/src/routes/search/admission.rs`：54 行，blob `9c1b5c540f436c0d027029aaa92f77101240c58c`，SHA256 `6127fea9729a1f2bbe44bd4e4a9a53a42764d0798a721e2fa40da70b30bf9372`；三块（5 处 `pub(super)`，`use super::*` 取得响应/信号量/错误类型绑定）。
- `after`：`evidence/after.log` SHA256 `fb83cdf5eae035a16661fe92060d8a36b65fddd532486cdb1739c3aa627efa58`，29 passed / 0 failed / 0 ignored，与 before 名单一致；子模块未产生新告警。
- `verify`：父子全文逐字节等于 manifest、runner 与 1549 fixed/1491 protected 哈希未变、29 项名单与声明一致、`git diff --check` 与未跟踪子文件 `--no-index --check` 无空白错误；除两产品路径与 after.log 外无产品改动。
- 未覆盖范围：未运行真实 `/search` HTTP、engine 运行时信号量耗尽、真实 SQLite interrupt/PoolTimedOut 注入、App/native、多平台、性能/负载或真实录制/凭据。2 项 admission/错误分类测试直接覆盖迁移符号，但不构成 HTTP 端到端验收；R11 顶层四维状态不因本片提升。
