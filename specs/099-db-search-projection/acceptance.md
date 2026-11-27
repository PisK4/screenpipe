# Acceptance: 数据库搜索投影分发职责归位

- 基线：`90d68d93ce9d8e49ce93cb8083e310cd6f2be582`。T001 记录迁移前事实；T002 机械迁移完成后补记。

## T001（迁移前合同）

- 产品原文：`crates/screenpipe-db/src/db/search.rs` 800 行，blob `f2d605a760ab015ecf6946aae14f793b73577100`，SHA256 `eca56cf2e08de538680593ee0fe3e21525e701959a05aa7ad8cbabcaca0aafc9`；待迁块 227–602 行（376 行，含方法上方 `#[allow(clippy::too_many_arguments)]`），父 425 行 / 子 383 行；唯一正文调整 `async fn` → `pub(super) async fn`；可逆性逐字节通过；父级保留其余四个既有 allow 属性，投影方法调用计数 2。
- 生产源码零改动；`selfcheck` 输出 46 declared / 46 runnable / 0 ignored、父 425 / 子 383 行。
- 演练修正：初版块边界未含 `#[allow]` 属性，属性会遗留在父级并改挂到下一个方法，子模块投影方法则失去该 allow；已把属性纳入迁移块并复演通过，旧预冻结产物未提交、已删除。
- `rehearse` 通过：写入父子后跑 46 项（0 failed / 0 ignored），verify after 与恢复基线断言均通过。
- `freeze`：`evidence/manifest.json` SHA256 `a089d3c7490b92907b8f273188b96097178db91d7dff6efb1f2fe6866ed7bcfc`，runner SHA256 `c7f1d6155f71d58241fe7cbf14686e585fb6acafe26aa96f9e6887dba62b9fd8`，1541 fixed / 1386 protected，46 项 before_tests/tests 相同。
- `before` 两次：`evidence/preflight-01.log` SHA256 `533db1387eeb7a329373867e522e997f7f12d69712e9eb032523aa6879e7cef6`、`evidence/before.log` SHA256 `52da4bf6d6edbd4d524a1e80994ffef05e69996b1a296c12b5089ea7ed55b099`，均 46 passed / 0 failed / 0 ignored。
- 隔离：stable Rust 1.98.0、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target、本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4238` sccache；不启动 App/engine。

## T002（机械迁移后）

- 父 `crates/screenpipe-db/src/db/search.rs`：425 行，blob `9b0b0014e94a734b5d9c4d7821f04c079d4eaad1`，SHA256 `f8ef2c1aff1ab61ee51780829a2d37c9486d66e119c1a4958c7465f0064cdeaa`；新增 `mod projection;`，删除投影方法及其属性。
- 子 `crates/screenpipe-db/src/db/search/projection.rs`：383 行，blob `15969d24380e2ff5dfaff7d556a8f7a30868c0bb`，SHA256 `b9de8c26db0da102e1da11aff584eb551b991e267c9cf8bfd0b3a343a99788a2`；`use super::*` + `impl DatabaseManager` 包裹，投影方法含原 `#[allow]` 属性并改为 `pub(super)`。
- `after`：`evidence/after.log` SHA256 `0b928250559ba7fa9b6e9cc58aed301e91c45183ef24928234142cc657342c74`，46 passed / 0 failed / 0 ignored，与 before 名单一致。
- `verify`：父子全文逐字节等于 manifest、runner 与 1541 fixed/1386 protected 哈希未变、`--test` 名单与 46 项声明一致、`git diff --check` 与未跟踪子文件 `--no-index --check` 无空白错误；除两产品路径外无产品改动。
- 未覆盖范围：未运行全量 `screenpipe-db` 测试、clippy、App/engine、真实录制或凭据；C140 顶层四维状态不因本片提升。
