# Acceptance: 搜索历史访问策略应用职责归位

- 基线：`7ea8898b50cc82e4881e529e4c0529a910d0fdfb`。T001 记录迁移前事实；T002 机械迁移完成后补记。

## T001（迁移前合同）

- 产品原文：`crates/screenpipe-engine/src/routes/search.rs` 2307 行，blob `a3bdc9881fd8031ca27bff44bbe6902a13778525`，SHA256 `87bfaa7b7b0eeb51ed2a0892aa274ff06fc4c46a1319fd3cfcbce17dd457c9e5`；待迁块 424–455（`apply_search_history_access`、`apply_search_query_history_access` 及 doc/行内注释，32 行；含块尾空行共 33 行）；父 2277 行 / 子 38 行；2 处可见性调整；可逆性逐字节通过。
- 生产源码零改动；`selfcheck` 输出 29 declared / 29 runnable / 0 ignored、父 2277 / 子 38 行。
- `rehearse`：首轮即通过（29 passed / 0 ignored、`VERIFIED: after`、子模块无新告警）；冻结前无勘误。
- `freeze`：`evidence/manifest.json` SHA256 `06071e0ccbc5954c1264bf52d72023fcce2959026447b9e4f7b6ef2d989e0c57`，runner SHA256 `11f1c68926ed657254085bffd447e64c6bf2fb539adfda5fddd531087faacae3`，1548 fixed / 1478 protected，29 项 before_tests/tests 相同。
- `before` 两次：`evidence/preflight-01.log` SHA256 `dba690b1a85a4b28301276ac58841e904286dbd980787c0fb6207392ec3dcf6f`、`evidence/before.log` SHA256 `97d10256f96a198be8dc7189141300e857d716e489542d7fb6dc2a9c09a5c9ed`，均 29 passed / 0 failed / 0 ignored。
- 隔离：stable Rust 1.98.0、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target、本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4245` sccache；不启动 App/engine。
- 已知构建告警（非本片引入）：`screenpipe-core` 的 `cloud_provider_base_url` unused import、`screenpipe-connect` 的 `McpServersFile`、`screenpipe-redact` 的 `model_labels`、engine 的 `elements.rs`/`ui_recorder.rs` unused import 与 `pipes_api.rs` unused mut；`cpal` build script 的 `rust-objcopy`/`libLLVM.dylib` 告警。均未失败。

## T002（机械迁移后）

- 待 T002 完成后补记。
