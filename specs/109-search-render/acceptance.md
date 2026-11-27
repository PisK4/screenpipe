# Acceptance: 搜索渲染簇职责归位

- 基线：`0f85297ef95a7a263c9e438ac595556faa7bf4a5`。T001 记录迁移前事实；T002 机械迁移完成后补记。

## T001（迁移前合同）

- 产品原文：`crates/screenpipe-engine/src/routes/search.rs` 2208 行，blob `abea9f0adf84994e667a65fae704bb81087f6b18`，SHA256 `a91ca5fbaee30e379c159673decbf5fa5e94b6c6ec56e3f64f94bef0b9ce6fa0`；五个待迁块 308–319（`captured_at`，12 行）、342–348（`search_privacy`，7 行）、349–358（`is_screenpipe_app` 及 doc，10 行）、359–386（`render_search` 及 doc、`render_cached_search`，28 行）、387–408（`empty_search_response`，22 行），共 79 行（含接缝空行）；父 2134 行 / 子 84 行；4 处 `pub(super)` 调整、两处父级复导出、一处 `super::super::starred` 路径改写；可逆性逐字节通过。
- 生产源码零改动；`selfcheck` 输出 29 declared / 29 runnable / 0 ignored、父 2134 / 子 84 行。
- `rehearse`：首轮即通过（29 passed / 0 ignored、`VERIFIED: after`、子模块无新告警）；冻结前无勘误。
- `freeze`：`evidence/manifest.json` SHA256 `a7252bbf87f68a8c44223546dc6aac86aabe307c81619fef2e7930a7a3415c3b`，runner SHA256 `5f7ecc5f14b8fdbe29a1f56b909ff083c60ca1f3bdd9d3bb7b384758472ef92d`，1551 fixed / 1517 protected，29 项 before_tests/tests 相同。
- `before` 两次：`evidence/preflight-01.log` SHA256 `e8e712e770fc0f8e4b26d69330922ae0b4e0499eac1dfed5c7ffa835df097dee`、`evidence/before.log` SHA256 `8477cc49d518afe39e8004d0f5690686cb45b74b074f8cb7c3df7f2c56a1dec3`，均 29 passed / 0 failed / 0 ignored。
- 隔离：stable Rust 1.98.0（`88d9e12ae 2026-08-18`）、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target、本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4248` sccache；不启动 App/engine。
- 已知构建告警（非本片引入）：`screenpipe-core` 的 `cloud_provider_base_url` unused import、`screenpipe-connect` 的 `McpServersFile`、`screenpipe-redact` 的 `model_labels`、engine 的 `elements.rs`/`ui_recorder.rs` unused import 与 `pipes_api.rs` unused mut；`cpal` build script 的 `rust-objcopy`/`libLLVM.dylib` 告警。均未失败。

## T002（机械迁移后）

- 待 T002 完成后补记。
