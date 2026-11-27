# Acceptance: 搜索相关标签分组与命名空间职责归位

- 基线：`18fe2ca10b9cb0e5a8346776c82ff1d1957d1a26`。T001 记录迁移前事实；T002 机械迁移完成后补记。

## T001（迁移前合同）

- 产品原文：`crates/screenpipe-engine/src/routes/search.rs` 2347 行，blob `7792619a16644c12c672f706f1c153f60007461d`，SHA256 `270df81178c1591a3635954a22b53dbe027a3dd3d31d657820e4eab2e9f23960`；两个待迁块 332–342（两个相关标签常量与 doc，11 行）、347–379（`related_namespace_key`、`group_related_tags` 与 doc，33 行），共 44 行；父 2307 行 / 子 49 行；4 处可见性调整；可逆性逐字节通过。
- 生产源码零改动；`selfcheck` 输出 29 declared / 29 runnable / 0 ignored、父 2307 / 子 49 行。
- `rehearse`：首轮合同通过（29 passed / 0 ignored、`VERIFIED: after`），但子模块照搬 `use super::*` 产生 unused import 告警；去掉该行（块只用 prelude 与全限定 `std::collections::HashMap`）后复演通过，子 51 → 49 行；发生在 freeze 之前，冻结后无勘误。
- `freeze`：`evidence/manifest.json` SHA256 `cf7f97f18e52497011c45f9d70fdc84042458bd4a2b4b0bd6be72a7e177950fd`，runner SHA256 `60f3b5b87ced02eca67a514177caeff0f6b88e83d253b9b8669b373e7d9782b0`，1547 fixed / 1465 protected，29 项 before_tests/tests 相同。
- `before` 两次：`evidence/preflight-01.log` SHA256 `51153ab034b24fdb68b9bf5d43f016ad42903004e1c16d1f54175b823a94644c`、`evidence/before.log` SHA256 `f913e968ee4f9d989469cb161a7ccd7517f105a09878f4b43ea9ef0d0247e3bb`，均 29 passed / 0 failed / 0 ignored。
- 隔离：stable Rust 1.98.0、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target、本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4244` sccache；不启动 App/engine。
- 已知构建告警（非本片引入）：`screenpipe-core` 的 `cloud_provider_base_url` unused import、`screenpipe-connect` 的 `McpServersFile`、`screenpipe-redact` 的 `model_labels`、engine 的 `elements.rs`/`ui_recorder.rs` unused import 与 `pipes_api.rs` unused mut；`cpal` build script 的 `rust-objcopy`/`libLLVM.dylib` 告警。均未失败。

## T002（机械迁移后）

- 父 `crates/screenpipe-engine/src/routes/search.rs`：2307 行，blob `a3bdc9881fd8031ca27bff44bbe6902a13778525`，SHA256 `87bfaa7b7b0eeb51ed2a0892aa274ff06fc4c46a1319fd3cfcbce17dd457c9e5`；diff +5 / −45（44 行迁移块 + B 块尾空行；新增 `mod related_tags;`、四名字分组 `use` 与一个空行）。
- 子 `crates/screenpipe-engine/src/routes/search/related_tags.rs`：49 行，blob `a0d4507e2741c1b0353b4225e11607a15bef5482`，SHA256 `50841530f87ffa608b4e690321985c12c7f36f4e6d932cefdd86c1ccf333d579`；原两块（4 处可见性调整，无额外 import）。
- `after`：`evidence/after.log` SHA256 `decd8879b628aaa19a669e58c68c025436f78dc34eb977d008e48e6955cfa6e9`，29 passed / 0 failed / 0 ignored，与 before 名单一致；子模块未产生新告警。
- `verify`：父子全文逐字节等于 manifest、runner 与 1547 fixed/1465 protected 哈希未变、29 项名单与声明一致、`git diff --check` 与未跟踪子文件 `--no-index --check` 无空白错误；除两产品路径与 after.log 外无产品改动。
- 未覆盖范围：未运行真实 `/search` HTTP、engine 运行时 `related` 块、超时/DB 错误降级、App/native、多平台、性能/负载或真实录制/凭据。3 项命名空间/分桶测试直接覆盖迁移函数，`unrestricted_search_preserves_range_and_related_tags` 覆盖 handler 正常路径，但不构成 HTTP 端到端验收；R11 顶层四维状态不因本片提升。
