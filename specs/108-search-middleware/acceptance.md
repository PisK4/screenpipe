# Acceptance: 搜索读快照 middleware 职责归位

- 基线：`68869453972e1c40a211f31c72ac9f1761a47c08`。T001 记录迁移前事实；T002 机械迁移完成后补记。

## T001（迁移前合同）

- 产品原文：`crates/screenpipe-engine/src/routes/search.rs` 2234 行，blob `8f7af2cb18cd8b4d64fbf492ffa87fb1d4e9d672`，SHA256 `cb6507a4c9c04892f7cbd762093e7765736b5809b810eda088f73b335d4223e1`；待迁块 2207–2234（`storage_snapshot_middleware` 及 doc，28 行；连同前导空行删除以避免 EOF 空行）；父 2208 行 / 子 34 行；零可见性调整；可逆性逐字节通过。
- 生产源码零改动；`selfcheck` 输出 29 declared / 29 runnable / 0 ignored、父 2208 / 子 34 行。
- `rehearse`：首轮即通过（29 passed / 0 ignored、`VERIFIED: after`、子模块无新告警）；冻结前无勘误。
- `freeze`：`evidence/manifest.json` SHA256 `e3ea2615cb8423acd59a3928b94144b2b12e90118e4806dae7400de5a1ccc51e`，runner SHA256 `5bdce17c59b3ef70eb18077a3081d8f84b03c3ac5dc7d5fe9c373deb7a94aa0d`，1550 fixed / 1504 protected，29 项 before_tests/tests 相同。
- `before` 两次：`evidence/preflight-01.log` SHA256 `ab24301ae8d0ea6d74d0086b976d6c4a000dea570b97069a298445e11d7d23a3`、`evidence/before.log` SHA256 `8a0bdb5b59661f4ec2a1c032c64e8e89a44a83cd721f32fb1afa159791fd4dec`，均 29 passed / 0 failed / 0 ignored。
- 隔离：stable Rust 1.98.0、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target、本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4247` sccache；不启动 App/engine。
- 已知构建告警（非本片引入）：`screenpipe-core` 的 `cloud_provider_base_url` unused import、`screenpipe-connect` 的 `McpServersFile`、`screenpipe-redact` 的 `model_labels`、engine 的 `elements.rs`/`ui_recorder.rs` unused import 与 `pipes_api.rs` unused mut；`cpal` build script 的 `rust-objcopy`/`libLLVM.dylib` 告警。均未失败。

## T002（机械迁移后）

- 父 `crates/screenpipe-engine/src/routes/search.rs`：2208 行，blob `abea9f0adf84994e667a65fae704bb81087f6b18`，SHA256 `a91ca5fbaee30e379c159673decbf5fa5e94b6c6ec56e3f64f94bef0b9ce6fa0`；diff +3 / −29（末尾块与前导空行；新增 `mod middleware;` 与 `pub(crate) use` 及一个空行）。
- 子 `crates/screenpipe-engine/src/routes/search/middleware.rs`：34 行，blob `4977e09d3e979bfb77cfeb7eab34e2a24f77c525`，SHA256 `75c676cdba15ea81653fcd63b07b409c349cec3285f6199188fa042e20bb31cc`；原块保持 `pub(crate) async fn`，`use super::*` 取得 `AppState`/`Arc`/`StatusCode`。
- `after`：`evidence/after.log` SHA256 `ff43462eb883cc42789273dc8b247d44b46cbb97c49f8fc10067546076cebd33`，29 passed / 0 failed / 0 ignored，与 before 名单一致；子模块未产生新告警。
- `verify`：父子全文逐字节等于 manifest、runner 与 1550 fixed/1504 protected 哈希未变（含 `server.rs`）、29 项名单与声明一致、`git diff --check` 与未跟踪子文件 `--no-index --check` 无空白错误；除两产品路径与 after.log 外无产品改动。
- 未覆盖范围：未运行真实 HTTP `/search`、`/elements`、帧子路径或 `/raw_sql`，未验证运行时共享快照；middleware 无专属单测，注册路径仅由 `server.rs` 固定哈希与编译保证；R11 顶层四维状态不因本片提升。
