# Acceptance: 搜索路由内容投影职责归位

- 基线：`46107838f98d56970c6a326b9457bf2696c31f62`。T001 记录迁移前事实；T002 机械迁移完成后补记。

## T001（迁移前合同）

- 产品原文：`crates/screenpipe-engine/src/routes/search.rs` 2862 行，blob `d5c9218c6ce7c207da5e8e3f7338b3ca54c7e44d`，SHA256 `fce098e83b5e2116376b51f6d9e272d1b1f080f59399882c55e81fa5227b33de`；三个待迁块 461–520（60 行）、588–610（23 行）、622–862（241 行），共 324 行；父 2542 行 / 子 332 行；5 处可见性调整；可逆性逐字节通过。
- 生产源码零改动；`selfcheck` 输出 29 declared / 29 runnable / 0 ignored、父 2542 / 子 332 行。
- `rehearse` 首轮通过：写入父子后跑 29 项（0 failed / 0 ignored），verify after 与恢复基线断言均通过；未留证据。
- `freeze`：`evidence/manifest.json` SHA256 `b038dfd6e57438e5c3a6580f8d75f8a7d8edb079c9bea92f9a3ebd3889800a42`，runner SHA256 `26f806f89f1f8cc9cd0ac888ba48bd956888e948c8844614c745d2f60ad6b689`，1544 fixed / 1426 protected，29 项 before_tests/tests 相同。
- `before` 两次：`evidence/preflight-01.log` SHA256 `6319bcca01eeac558c829d925c316a4446c0952e2c6b519a25f9eb2b7f3b7606`、`evidence/before.log` SHA256 `425dd11767a11dff611587e5adee6714839ef2c6a561635e9dad79a376268446`，均 29 passed / 0 failed / 0 ignored。
- 隔离：stable Rust 1.98.0、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target、本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4241` sccache；不启动 App/engine。
- 已知构建告警（非本片引入）：`screenpipe-core` 的 `cloud_provider_base_url` unused import、`screenpipe-connect` 的 `McpServersFile`、`screenpipe-redact` 的 `model_labels`、engine 的 `elements.rs`/`ui_recorder.rs` unused import 与 `pipes_api.rs` unused mut；`cpal` build script 的 `rust-objcopy` 剥离告警。均未失败。

## T002（机械迁移后）

- 待 T002 补记。
