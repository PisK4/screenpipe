# Acceptance: 搜索查询参数类型簇职责归位

- 基线：`6c181c37a7a28d5a605d886f36d1af0ccbd97381`。T001 记录迁移前事实；T002 机械迁移完成后补记。

## T001（迁移前合同）

- 产品原文：`crates/screenpipe-engine/src/routes/search.rs` 1392 行，blob `e3b92fe4c24b1c219fa7fb5a71a72efa51a48add`，SHA256 `85e6bf5dbdb949dd827fd82f9ab8a52a2762e50a3b17951ce186f4165ce6371f`；待迁三段 A 95–136（42 行）、B 137–308（172 行）、C 341–428（88 行），共 302 行；父 1098 行 / 子 307 行；`SearchContentType` 2 个方法与 41 个字段改 `pub(super)`，`deserialize_flexible_bool`/`_option`/`parse_flexible_bool` 3 个函数改 `pub(super) fn`，4 处 `"super::time::deserialize_flexible_datetime_option"` 改写为 `"super::super::time::..."`；父级 `mod query;`、私有 `use query::parse_flexible_bool;` 与多行 `pub(crate) use query::{...}` 接线；可逆性逐字节通过。
- 生产源码零改动；`selfcheck` 输出 29 declared / 29 runnable / 0 ignored、父 1098 / 子 307 行。
- `rehearse`：首轮即通过（29 passed / 0 ignored、`VERIFIED: after`、子模块无新告警）；冻结前无勘误。
- `freeze`：`evidence/manifest.json` SHA256 `5ec4d8d9c2adbb0155ad9d95346f2b558639ab704249e266c761cf387bd5b66d`，runner SHA256 `9ff1ed1abb1e15d61b5ad34a79e2c0e70d31e0a3d68fb6d66409dfa24f2712d5`，1554 fixed / 1556 protected，29 项 before_tests/tests 相同。
- `before` 两次：`evidence/preflight-01.log` SHA256 `c97d55364a1391cada783e5fdbef794373f575dff01416ad3791d06c794eed0f`、`evidence/before.log` SHA256 `007d710b6c06bcee89ab299a2533a9cc716f8b6a98e179898991443fc07d5851`，均 29 passed / 0 failed / 0 ignored。
- 隔离：stable Rust 1.98.0（`88d9e12ae 2026-08-18`）、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target、本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4251` sccache；不启动 App/engine。
- 已知构建告警（非本片引入）：`screenpipe-core` 的 `cloud_provider_base_url` unused import、`screenpipe-connect` 的 `McpServersFile`、`screenpipe-redact` 的 `model_labels`、engine 的 `elements.rs`/`ui_recorder.rs` unused import 与 `pipes_api.rs` unused mut；`cpal` build script 的 `rust-objcopy`/`libLLVM.dylib` 告警。均未失败。

## T002（机械迁移后）

- 父 `crates/screenpipe-engine/src/routes/search.rs`：1098 行，blob `fdf62ea1ecf3baee420c8bc87ce5925da9395ff7`，SHA256 `7a41287cfdec6af518ea90f12ea24509ce0cd937f79a84da4b104b42f59ca409`；三段 302 行迁出，接线 3 行换 11 行。
- 子 `crates/screenpipe-engine/src/routes/search/query.rs`：307 行，blob `13a4e4bda55c0464ac938c41e9b6bcddd94fa662`，SHA256 `950e96fef21e79f7474f28ed4c8996111e82d5947323d7b0959346029e4d972c`；三段拼接（`use super::*`），46 处 `pub(super)`、4 处 `super::super::time::deserialize_flexible_datetime_option`。
- `after`：`evidence/after.log` SHA256 `88478a6e76f4d1af817d15bb14f139ad5205266fccc68a01b027c5153e0ce81a`，29 passed / 0 failed / 0 ignored，与 before 名单一致；子模块未产生新告警。
- `verify`：父子全文逐字节等于 manifest、runner 与 1554 fixed/1556 protected 哈希未变、29 项名单与声明一致、`git diff --check` 与未跟踪子文件 `--no-index --check` 无空白错误；除两产品路径与 after.log 外无产品改动。
- `speakers.rs:15` 的 `default_speaker_ids`/`from_comma_separated_array` 路径由父级 `pub(crate) use` 与固定文件哈希证明零改动；`keyword.rs` 的 `KeywordSearchRequest` 字段读取由 `pub(super)` 编译期证明。
- 未覆盖范围：未运行真实 `GET /search`/`GET /search/keyword` HTTP、参数组合矩阵、App/native、多平台、性能/负载或真实录制/凭据。`parse_flexible_bool` 由 1 项单测直接覆盖，其余测试作为同二进制回归基线；不构成 HTTP 端到端验收；R11 顶层四维状态不因本片提升。
