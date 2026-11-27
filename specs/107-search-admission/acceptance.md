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

- 待 T002 完成后补记。
