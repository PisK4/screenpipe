# Acceptance: 数据库搜索计数职责归位

- 基线：`ef3e13d9956922dcb1a43fd7103f117bae73169d`。T001 记录迁移前事实；T002 机械迁移完成后补记。
- 产品原文未变：`crates/screenpipe-db/src/db/search.rs` 1324 行、SHA256=`c9cfefdcffe704c36df27a564ab7b9e00d96ae4459ac85f59a4172b4e15869af`，blob `c7f47c51acf8b080519a73e9b7c93911aaea2cdc`。
- 调用方：`screenpipe-engine` 通过三个公开计数方法调用；三方法只在本簇内互调，父文件其余方法不调用；`cancellable_query.rs`/`storage/reader.rs`/`db/accessibility.rs`/`search/audio.rs` 均不改。
- 隔离：stable Rust 1.98、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target、本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4237` sccache；不启动 App/engine。

## T001：合同与迁移前基线

- `selfcheck`：46 项声明（全部常规、0 ignored）；期望父 800 行、子 532 行；父级无计数三方法残片、保留 `use super::*`、`mod audio;`、`mod ocr;` 与其余方法并新增 `mod count;`，子级一个 `impl DatabaseManager`、三个公开方法、零可见性调整。
- `rehearse`：首轮即通过（`RESULT: 46 passed / 0 ignored; fixed files unchanged`、`VERIFIED: after`、`EXIT: 0`），源文件按基线恢复、子文件删除，未写证据日志。
- 一次 `freeze`：`FROZEN: 46 declared / 46 runnable / 0 ignored; parent 800 / child 532 lines; 1540 fixed; 1373 protected`。manifest SHA256=`917a6d3b934df3bb31ae364abcc010f1f5b30b0bb95b3c76090d6e6813f99a5e`；runner SHA256=`bc27e1262ff420f45a5691378e749a1934dcfc99aa70a3e0c1331bb429994fbe`。
- `preflight-01.log`：`VERIFIED: before`、3 个二进制 46 项声明、`RESULT: 46 passed / 0 ignored; fixed files unchanged`、`EXIT: 0`，SHA256=`a4c787129f28bb3d6472a0a49edbc5c8af09b8216668d7d6df5ac3bf1e593c15`。
- `before.log`：同上 46 项声明与 46 passed / 0 ignored，SHA256=`11b2277193e4f1313640c14c9045a74642b916f25f083c73e407e71cff988142`。两项日志均独占创建，失败未覆盖。

## T002：机械迁移与 after 验收

- `write` 只从 manifest 写入：`db/search.rs` 800 行、SHA256=`eca56cf2e08de538680593ee0fe3e21525e701959a05aa7ad8cbabcaca0aafc9`、blob `f2d605a760ab015ecf6946aae14f793b73577100`；新建 `db/search/count.rs` 532 行、SHA256=`7f9ceac424edb90089c64e808e8d30336dbe12c89ce43d382e2f1331ccbcd815`、blob `26f508aea90528190072585ae3a804472b92482c`，EOF 为单 `}\n`。
- `after.log`：`VERIFIED: after`、3 个二进制 46 项声明、`RESULT: 46 passed / 0 ignored; fixed files unchanged`、`EXIT: 0`，SHA256=`0bffbe43c352a8038f09eb8c66c75b1806cb0583a48cc69fd5357be26ce0000d`。
- 独立 `verify` 返回 `VERIFIED: after`：父子全文与 manifest 逐字节相等；46 项名单不变；`db/mod.rs`、`cancellable_query.rs`、`storage/reader.rs`、`db/accessibility.rs`、`search/audio.rs`、engine caller、依赖与历史证据摘要未变（1540 固定 / 1373 保护文件）；父路径 `git diff --check` 与未跟踪子文件 `git diff --no-index --check` 均无空白输出；除 `search.rs` 与新子文件外无产品变更。
- 未覆盖：真实 `/search` HTTP、engine 运行时查询、真实屏幕/数据库、真实采集/权限、Windows/Linux 与 App/native；本片只证明机械迁移与同组集成测试不变。C140 顶层状态不因本局部切片提升。
