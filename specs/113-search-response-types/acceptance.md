# Acceptance: 搜索响应类型簇职责归位

- 基线：`109ea29a8098d5e6012db6ed6019a043e6aa3038`。T001 记录迁移前事实；T002 机械迁移完成后补记。

## T001（迁移前合同）

- 产品原文：`crates/screenpipe-engine/src/routes/search.rs` 1098 行；`crates/screenpipe-engine/src/routes/search/render.rs` 84 行（末尾 `    )\n}\n`）；待迁块 103–134（`StarredSearchHit`/`SearchResponse`/`SearchPrivacy` 与尾空行，32 行）；父 1067 行 / 子 116 行；父级只新增 `pub use render::{SearchPrivacy, SearchResponse, StarredSearchHit};` 一行；零可见性调整、零路径改写；可逆性逐字节通过（父变换可逆、子追加段可还原、原 84 行前缀不变）。
- 生产源码零改动；`selfcheck` 输出 29 declared / 29 runnable / 0 ignored、父 1067 / 子 116 行。
- `rehearse`：首轮即通过（29 passed / 0 ignored、`VERIFIED: after`、父/子模块无新告警）；冻结前无勘误。
- `freeze`：`evidence/manifest.json` SHA256 `4c19818b17ac270e932a06b32eadf5037ecc7461427722eca5a32e2958a9e614`，runner SHA256 `b1dee93c99ee10aa0cd782c6268a70b8bebf22e74463ba26ceeec50252df3688`，1554 fixed / 1569 protected，29 项 before_tests/tests 相同。
- `before` 两次：`evidence/preflight-01.log` SHA256 `504299b9b26cde137e0dab8744867dfac66aa8b5f06e135a6097f1251322d8f7`、`evidence/before.log` SHA256 `9ff8ab2b9cac4c0acf28324fd0497a7e394d8577bc96c982669daa6e91eeeaed`，均 29 passed / 0 failed / 0 ignored。
- 隔离：stable Rust 1.98、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target、本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4252` sccache；不启动 App/engine。
- 已知构建告警（非本片引入）：`screenpipe-core` 的 `cloud_provider_base_url` unused import、`screenpipe-connect` 的 `McpServersFile`、`screenpipe-redact` 的 `model_labels`、engine 的 `elements.rs`/`ui_recorder.rs` unused import 与 `pipes_api.rs` unused mut；`cpal` build script 的 `rust-objcopy`/`libLLVM.dylib` 告警。均未失败。

## T002（机械迁移后）

- 父 `crates/screenpipe-engine/src/routes/search.rs`：1067 行，blob `41716b7a1b85b7f166a65c132e4fc2c0dffc328d`，SHA256 `c0e0a95318870e8a2f54327b87a13ca8c4bf90374cc33c34de242ad6efe4373b`；块 32 行迁出，接线 +1 行。
- 子 `crates/screenpipe-engine/src/routes/search/render.rs`：116 行，blob `4a5a9cc05ab284a21ea50bb258e9a874b05d828c`，SHA256 `0188f26d8e57bf037dcaa09d1e1130566ec01c9dc70e356c04af35437bcd35d5`；原 84 行前缀逐字节不变，追加空行与 31 行。
- `after`：`evidence/after.log` SHA256 `3738572f7be1e540035fe07587fdd1bcfb40ab4d28c11308b64d08ba9fc0b73c`，29 passed / 0 failed / 0 ignored，与 before 名单一致；父/子模块未产生新告警。
- `verify`：父子全文逐字节等于 manifest、runner 与 1554 fixed/1569 protected 哈希未变、29 项名单与声明一致、父/子路径 `git diff --check BASE` 无空白错误；除两产品路径与 after.log 外无产品改动。
- `server.rs:133`、`endpoint_test.rs:16`、`activity_summary.rs:246`、`activity_ledger.rs:112` 的 `SearchResponse`/`SearchPrivacy` 路径由父级 `pub use render::{...}` 与固定文件哈希证明零改动。
- 未覆盖范围：未运行真实 `GET /search` HTTP、序列化快照、App/native、多平台、性能/负载或真实录制/凭据。29 项测试作为同二进制回归基线；不构成 HTTP 端到端验收；R11 顶层四维状态不因本片提升。
