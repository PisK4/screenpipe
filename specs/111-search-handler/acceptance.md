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

## T002（机械迁移后）

- 父 `crates/screenpipe-engine/src/routes/search.rs`：1392 行，blob `e3b92fe4c24b1c219fa7fb5a71a72efa51a48add`，SHA256 `85e6bf5dbdb949dd827fd82f9ab8a52a2762e50a3b17951ce186f4165ce6371f`；diff +3 / −677（单块与尾空行；新增 `mod handler;`、`pub(crate) use` 与一个空行）。
- 子 `crates/screenpipe-engine/src/routes/search/handler.rs`：682 行，blob `48b1e74b7170a3feb8b473380e1b19eaeb5fa9f7`，SHA256 `514dc070f0317203819c05d497b9a5f4e79450592c6a572933de05a5aab827ca`；单块（注释 + `#[oasgen]` + `pub(crate) async fn`，`use super::*` 取得查询/响应/缓存/权限/历史访问/admission/render 绑定），两处 `&super::super::starred::stamp(`。
- `after`：`evidence/after.log` SHA256 `e922b41ffcd028d4b2657fbb05fff9dce3f1ca81e0328fe128e0e334134c97ea`，29 passed / 0 failed / 0 ignored，与 before 名单一致；子模块未产生新告警。
- `verify`：父子全文逐字节等于 manifest、runner 与 1553 fixed/1543 protected 哈希未变、29 项名单与声明一致、`git diff --check` 与未跟踪子文件 `--no-index --check` 无空白错误；除两产品路径与 after.log 外无产品改动。
- `server.rs` 的 `search` 导入与 `GET /search` 注册由固定文件哈希证明零改动，父级 `pub(crate) use` 保持 `crate::routes::search::search` 路径。
- 未覆盖范围：未运行真实 `GET /search` HTTP、缓存命中/写回、数据库查询、App/native、多平台、性能/负载或真实录制/凭据。handler 无专属单测；`database_failures_map_to_retryable_http_semantics` 与 `search_admission_fails_fast_with_retry_after` 只覆盖其错误分类/admission 辅助，不构成 HTTP 端到端验收；R11 顶层四维状态不因本片提升。
