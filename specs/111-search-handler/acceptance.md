# Acceptance: 搜索主 handler 职责归位

- 基线：`40d2a4a1e84ad0869972342323d02733117a3541`。T001 记录迁移前事实；T002 机械迁移完成后补记。

## T001（迁移前合同）

- 产品原文：`crates/screenpipe-engine/src/routes/search.rs` 2066 行，blob `9d9cd3dfb2bc94e4d40e9d683c72f856a4363e4b`，SHA256 `3261f92facafb76d14274a10ff3d65966b51167965e4a38f82062ca8fbc61109`；待迁块 338–1014（注释 + `#[oasgen]` + `search` + 尾空行，677 行）；父 1392 行 / 子 682 行；函数保持 `pub(crate) async fn`，父级 `mod handler;` 与 `pub(crate) use handler::search;` 接线；块内两处 `&super::starred::stamp(` 改写为 `&super::super::starred::stamp(`；可逆性逐字节通过。
- 生产源码零改动；`selfcheck` 输出 29 declared / 29 runnable / 0 ignored、父 1392 / 子 682 行。
- `rehearse`：首轮即通过（29 passed / 0 ignored、`VERIFIED: after`、子模块无新告警）；冻结前无勘误。
- `freeze`：`evidence/manifest.json` SHA256 `6019e81b4270237e634d5a387edff1deb28c873767c4105e5b5eadfa633700b4`，runner SHA256 `98aadf3d9733763464509d5bf1caadadb0e248c7d9c74373e5f3493ba8d929f7`，1553 fixed / 1543 protected，29 项 before_tests/tests 相同。
- `before` 两次：`evidence/preflight-01.log` SHA256 `935d22910ec92c16a29fb6c3356f5a23e61c2707ce66251adb7ed4d803b16802`、`evidence/before.log` SHA256 `0c9110685c9bd983edf419492f6966f6f7e1a7147492a0f0926500059f64d299`，均 29 passed / 0 failed / 0 ignored。
- 隔离：stable Rust 1.98.0（`88d9e12ae 2026-08-18`）、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target、本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4250` sccache；不启动 App/engine。
- 已知构建告警（非本片引入）：`screenpipe-core` 的 `cloud_provider_base_url` unused import、`screenpipe-connect` 的 `McpServersFile`、`screenpipe-redact` 的 `model_labels`、engine 的 `elements.rs`/`ui_recorder.rs` unused import 与 `pipes_api.rs` unused mut；`cpal` build script 的 `rust-objcopy`/`libLLVM.dylib` 告警。均未失败。
