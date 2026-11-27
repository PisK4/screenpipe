# Acceptance: 搜索路由 Pipe 权限边界职责归位

- 基线：`409bbe74e1c8686a380950057e9a0648a066299b`。T001 记录迁移前事实；T002 机械迁移完成后补记。

## T001（迁移前合同）

- 产品原文：`crates/screenpipe-engine/src/routes/search.rs` 2542 行，blob `e621b149734160094a9a5b173c073f37c2ea2396`，SHA256 `c709da57cd5ecd6af5c0c0515c8af1e951e16322d7eea3f81bbc99d7377c57f6`；两个待迁块 18–46（`OptionalPipePerms` 与两个 impl，29 行）、254–355（两个权限函数，102 行），共 131 行；父 2414 行 / 子 142 行；2 处可见性调整；可逆性逐字节通过。
- 生产源码零改动；`selfcheck` 输出 29 declared / 29 runnable / 0 ignored、父 2414 / 子 142 行。
- `rehearse` 首轮通过：写入父子后跑 29 项（0 failed / 0 ignored），verify after 与恢复基线断言均通过；未留证据。首轮试写曾用 `pub use` 复导出 `pub(crate)` 的 `OptionalPipePerms`，编译报 E0364，改为 `pub(crate) use` 后通过；发生在 freeze 之前。
- `freeze`：`evidence/manifest.json` SHA256 `027745b42a474d5d18000422851c24dde5ecfaf3c03f378f8f3ee694f8c5dc1d`，runner SHA256 `8fbc15197636d3ada4ad702e0b43332ea121840570fb4c4327dc59c086bef37a`，1545 fixed / 1439 protected，29 项 before_tests/tests 相同。
- `before` 两次：`evidence/preflight-01.log` SHA256 `6f92b9dc8173f4e128cf1d79214e08f77e2fdbcafe7c4a6d6ed35b7d9e674b57`、`evidence/before.log` SHA256 `924a172cc2d441aeaed0011e330e0f00b71b36920faf94802dd9144acb7ff625`，均 29 passed / 0 failed / 0 ignored。
- 隔离：stable Rust 1.98.0、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target、本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4242` sccache；不启动 App/engine。
- 已知构建告警（非本片引入）：`screenpipe-core` 的 `cloud_provider_base_url` unused import、`screenpipe-connect` 的 `McpServersFile`、`screenpipe-redact` 的 `model_labels`、engine 的 `elements.rs`/`ui_recorder.rs` unused import 与 `pipes_api.rs` unused mut；`cpal` build script 的 `rust-objcopy` 剥离告警。均未失败。

## T002（机械迁移后）

待 T002 完成后补记。
