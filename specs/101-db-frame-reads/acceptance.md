# Acceptance: 数据库帧读侧与时间戳职责归位

- 基线：`2cdba0a0f12ae3af3db167c1e642fd52dfba61f9`。T001 记录迁移前事实；T002 机械迁移完成后补记。

## T001（迁移前合同）

- 产品原文：`crates/screenpipe-db/src/db/search.rs` 327 行，blob `9763ec5a4e5453066514719a2a1a0bed3f6e0d41`，SHA256 `19077ee24c3b05ba07c95663634f772f7a00a54866bfd0ea5a4985510962c3f4`；待迁块 228–324 行（97 行，四个公开读方法及各自 doc），父 230 行 / 子 105 行；方法全部保持 `pub`，零正文调整；可逆性逐字节通过；父级四个方法调用计数均为 0（调用方为 engine/capture 与 ignored 压力测试）。
- 生产源码零改动；`selfcheck` 输出 42 declared / 42 runnable / 0 ignored、父 230 / 子 105 行。
- `rehearse` 首轮通过：写入父子后跑 42 项（0 failed / 0 ignored），verify after 与恢复基线断言均通过；未留证据。
- `freeze`：`evidence/manifest.json` SHA256 `3617f11e884ba7f68eabdd7a5f1c80106a329f363a502bb91bd6a0f002a3317f`，runner SHA256 `fe7508653ff19ea9c894fe33bd9bd980fd1259f050e0ec2a4fe4a62d9c363858`，1543 fixed / 1412 protected，42 项 before_tests/tests 相同。
- `before` 两次：`evidence/preflight-01.log` SHA256 `206d68521539bd43a3024696143915bda66c644e90bfd72e6a38f6166bb89f3d`、`evidence/before.log` SHA256 `c7ae04d26500f3abd1c62cdc70dd6114d2e9e82884ee7646ac762bb8ac1f6e08`，均 42 passed / 0 failed / 0 ignored。
- 隔离：stable Rust 1.98.0、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target、本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4240` sccache；不启动 App/engine。

## T002（机械迁移后）

- 父 `crates/screenpipe-db/src/db/search.rs`：230 行，blob `30156a5697392f0aa4ab940316b85406a19fb747`，SHA256 `f9899c7e25e92e736a6fc043d9996df01f303ed70f2e6b4479ba57cce0e69951`；新增 `mod frame_reads;`，删除四个读方法；父文件只剩四个公开检索入口与子模块声明。
- 子 `crates/screenpipe-db/src/db/search/frame_reads.rs`：105 行，blob `02f9de25203285cac33e2225d652d37f87875d94`，SHA256 `4913fa3007300d14963246e5a30416d47bb4d47f49cae173eeed812bf4225605`；`use super::*` + `impl DatabaseManager` 包裹，四个方法保持 `pub`。
- `after`：`evidence/after.log` SHA256 `7637028c5c6677938f3c22e79795df2ac56459d03d936375d070b1b88f8f077a`，42 passed / 0 failed / 0 ignored，与 before 名单一致。
- `verify`：父子全文逐字节等于 manifest、runner 与 1543 fixed/1412 protected 哈希未变、42 项名单与声明一致、`git diff --check` 与未跟踪子文件 `--no-index --check` 无空白错误；除两产品路径外无产品改动。
- 未覆盖范围：`db.rs` 42 项不直接调用这四个方法；未运行 engine frames 路由 lib 单测、`memory_pressure_test` ignored 压力测试、全量 `screenpipe-db` 测试、App/engine、真实录制或凭据。本片以编译、父子逐字节与同文件回归证明不破坏，不宣称行为级覆盖；C140 顶层四维状态不因本片提升。
