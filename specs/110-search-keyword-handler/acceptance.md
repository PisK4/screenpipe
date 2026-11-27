# Acceptance: 搜索关键词端点 handler 职责归位

- 基线：`26ab77b238285a12819f75bf38c5f589b24182ae`。T001 记录迁移前事实；T002 机械迁移完成后补记。

## T001（迁移前合同）

- 产品原文：`crates/screenpipe-engine/src/routes/search.rs` 2134 行，blob `0245766643f32ef222f7e1b9db116ad9b8299b52`，SHA256 `e771ef4f44b481b973e73c24aedd1714b2c7443c41baf8c5a3a27dd424bb3192`；待迁块 1012–1082（`#[oasgen]` + `keyword_search_handler` + 尾空行，71 行）；父 2066 行 / 子 76 行；函数保持 `pub(crate) async fn`，父级 `mod keyword;` 与 `pub(crate) use keyword::keyword_search_handler;` 接线；可逆性逐字节通过。
- 生产源码零改动；`selfcheck` 输出 29 declared / 29 runnable / 0 ignored、父 2066 / 子 76 行。
- `rehearse`：首轮即通过（29 passed / 0 ignored、`VERIFIED: after`、子模块无新告警）；冻结前无勘误。
- `freeze`：`evidence/manifest.json` SHA256 `9399095ff230d330e1669e502cc8cc06d74b53813ce484c858af87708c3d0e47`，runner SHA256 `68bd66c5d81ab8f4e398dd6eecd6ab18f45c53cd55133a7320b947cfb515c127`，1552 fixed / 1530 protected，29 项 before_tests/tests 相同。
- `before` 两次：`evidence/preflight-01.log` SHA256 `0298a869cf21b9f937a3ffa597a8bfd80b8177c0c1fd6cd3065b9f11c8898cdf`、`evidence/before.log` SHA256 `d52ef2f56a9ad9a935c6821f7e0c8e5165e250e1b7c67191e034b620ba3a64b8`，均 29 passed / 0 failed / 0 ignored。
- 隔离：stable Rust 1.98.0（`88d9e12ae 2026-08-18`）、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target、本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4249` sccache；不启动 App/engine。
- 已知构建告警（非本片引入）：`screenpipe-core` 的 `cloud_provider_base_url` unused import、`screenpipe-connect` 的 `McpServersFile`、`screenpipe-redact` 的 `model_labels`、engine 的 `elements.rs`/`ui_recorder.rs` unused import 与 `pipes_api.rs` unused mut；`cpal` build script 的 `rust-objcopy`/`libLLVM.dylib` 告警。均未失败。

## T002（机械迁移后）

- 待 T002 完成后补记。
