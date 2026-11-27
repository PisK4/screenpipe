# Acceptance: 搜索缓存编码与键职责归位

- 基线：`3cd59847da8e6be7d225c3c5d5e33d627ecea26e`。T001 记录迁移前事实；T002 机械迁移完成后补记。

## T001（迁移前合同）

- 产品原文：`crates/screenpipe-engine/src/routes/search.rs` 2414 行，blob `61de237bb92c84d4a6164f97264aa9e07a9955a0`，SHA256 `662919ac3f9c63a4b86916ea24371aa55ba3ec24d2f4e93f48dce2f38f82fe43`；两个待迁块 375–404（`SearchCacheEntry`、两个常量、`weight`、`build_search_cache_entry`，30 行）、416–456（`compute_search_cache_key`，41 行），共 71 行；父 2347 行 / 子 78 行；5 处可见性调整；可逆性逐字节通过。
- 生产源码零改动；`selfcheck` 输出 29 declared / 29 runnable / 0 ignored、父 2347 / 子 78 行。
- `rehearse` 首轮通过：写入父子后跑 29 项（0 failed / 0 ignored），verify after 与恢复基线断言均通过；未留证据，冻结后无勘误。
- `freeze`：`evidence/manifest.json` SHA256 `54e6d1fe51e062d9caac83ebfad37c0b2b4260810de35c310b59c2baf164af66`，runner SHA256 `8d5586ac405889fd6adbdda5dc39643181843d363365b47c32442211b811d1e9`，1546 fixed / 1452 protected，29 项 before_tests/tests 相同。
- `before` 两次：`evidence/preflight-01.log` SHA256 `668864cd288485dcdb794bd39fa9146975b643282ce97980267e1d3157bd3ed4`、`evidence/before.log` SHA256 `323f9cd7edc094d820cb28d5c9bd92264395d5b164b2abbea5271d6bf0c16fb0`，均 29 passed / 0 failed / 0 ignored。
- 隔离：stable Rust 1.98.0、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target、本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4243` sccache；不启动 App/engine。
- 已知构建告警（非本片引入）：`screenpipe-core` 的 `cloud_provider_base_url` unused import、`screenpipe-connect` 的 `McpServersFile`、`screenpipe-redact` 的 `model_labels`、engine 的 `elements.rs`/`ui_recorder.rs` unused import 与 `pipes_api.rs` unused mut；`cpal` build script 的 `rust-objcopy`/`libLLVM.dylib` 告警。均未失败。

## T002（机械迁移后）

- 父 `crates/screenpipe-engine/src/routes/search.rs`：2347 行，blob `7792619a16644c12c672f706f1c153f60007461d`，SHA256 `270df81178c1591a3635954a22b53dbe027a3dd3d31d657820e4eab2e9f23960`；diff +6 / −73（71 行迁移块 + 2 个块尾空行；新增 `mod cache;`、函数私有 `use`、`#[cfg(test)]` 常量 `use`、`pub use cache::SearchCacheEntry;` 与一个空行）。
- 子 `crates/screenpipe-engine/src/routes/search/cache.rs`：78 行，blob `cfea47c805c9f01418ec2c54bf3f8c31f918d8bf`，SHA256 `8674bdef313aff1b7293676d642c48f9c8c21145fad29861605dde98f048568c`；`use super::*` + 原两块（5 处可见性调整）。
- `after`：`evidence/after.log` SHA256 `8169b56840272d79bc0f2a191fbfc51f977e6d72f7eb63d36720807f935a8d2f`，29 passed / 0 failed / 0 ignored，与 before 名单一致。
- `verify`：父子全文逐字节等于 manifest、runner 与 1546 fixed/1452 protected 哈希未变、29 项名单与声明一致、`git diff --check` 与未跟踪子文件 `--no-index --check` 无空白错误；除两产品路径与 after.log 外无产品改动。
- 未覆盖范围：未运行真实 `/search` HTTP、engine 运行时、moka 缓存命中统计、App/native、多平台、性能/负载或真实录制/凭据。29 项 unit tests 中 4 项缓存键测试与 1 项上限测试直接覆盖迁移符号，但不构成 HTTP 端到端验收；R11 顶层四维状态不因本片提升。
