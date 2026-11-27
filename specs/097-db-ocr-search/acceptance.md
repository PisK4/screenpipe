# Acceptance: 数据库 OCR 搜索职责归位

- 基线：`ddc984fe0ff8913288bccc50de112824a9279621`。T001 记录迁移前事实；T002 机械迁移完成后补记。
- 产品原文未变：`crates/screenpipe-db/src/db/search.rs` 1654 行、SHA256=`73d0cfcaf900342ad96d94fd4b307efac5befc91224e13f64c3bf9a665ec3414`，blob `b49196cd0814db53296da54b30eebfe1d5f47dfb`。
- 调用方：`screenpipe-engine` 通过 `DatabaseManager::search`/`search_with_tags*` 公开方法调用；`search.rs` 内 `search_with_tags_ordered_projection` 三处调用 `search_ocr`（两处 `self.search_ocr(`、一处链式 `.search_ocr(`）。`db/mod.rs`、`storage/reader.rs` 与 engine 源码不改变。
- 隔离：stable Rust 1.98、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target、本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4236` sccache；不启动 App/engine。

## T001：合同与迁移前基线

- `selfcheck`：46 项声明（全部常规、0 ignored）；期望父 1324 行、子 338 行；父级无 OCR 搜索三方法残片、保留 `use super::*`、`mod audio;` 与其余方法并新增 `mod ocr;`，子级一个 `impl DatabaseManager`、三个方法。
- `rehearse`：首轮即通过（`RESULT: 46 passed / 0 ignored; fixed files unchanged`、`VERIFIED: after`、`EXIT: 0`），源文件按基线恢复、子文件删除，未写证据日志。
- 一次 `freeze`：`FROZEN: 46 declared / 46 runnable / 0 ignored; parent 1324 / child 338 lines; 1539 fixed; 1360 protected`。manifest SHA256=`0643ad89fb92ae6cb4f1f093c310d9e451314c2a8d4b1a6bb68b05a875ae5622`；runner SHA256=`5b1dc2e950964d8f0f95dfb3c9b069526a7f8443e5492dfaa6a177cc204b198c`。
- `preflight-01.log`：`VERIFIED: before`、5 个二进制 46 项声明、`RESULT: 46 passed / 0 ignored; fixed files unchanged`、`EXIT: 0`，SHA256=`146d8774bbf73e009c73a5b72c348354695eece6ce2487c7c3bc3295be1a9885`。
- `before.log`：同上 46 项声明与 46 passed / 0 ignored，SHA256=`aea07c60ec71142279f5a354d29cadc8817a9afb78f934ec2e31ac1e9af6bee9`。两项日志均独占创建，失败未覆盖。

## T002：机械迁移与 after 验收

- `write` 只从 manifest 写入：`db/search.rs` 1324 行、SHA256=`c9cfefdcffe704c36df27a564ab7b9e00d96ae4459ac85f59a4172b4e15869af`、blob `c7f47c51acf8b080519a73e9b7c93911aaea2cdc`；新建 `db/search/ocr.rs` 338 行、SHA256=`dc216cd2e83c16198fb46f395b7e1d596538cd81b4a0201325cbe2f0e0c6fd77`、blob `c6d2768df62aabc5d8d6955b088ffde86964e0d4`，EOF 为单 `}\n`。
- `after.log`：`VERIFIED: after`、5 个二进制 46 项声明、`RESULT: 46 passed / 0 ignored; fixed files unchanged`、`EXIT: 0`，SHA256=`21ee73d60c9be42b02e2be4b122231a7aa8862648a9bee379e4bdf67f370dcc6`。
- 独立 `verify` 返回 `VERIFIED: after`：父子全文与 manifest 逐字节相等；46 项名单不变；`db/mod.rs`、`storage/reader.rs`、engine caller、依赖与历史证据摘要未变（1539 固定 / 1360 保护文件）；父路径 `git diff --check` 与未跟踪子文件 `git diff --no-index --check` 均无空白输出；除 `search.rs` 与新子文件外无产品变更。
- 未覆盖：真实 `/search` HTTP、engine 运行时查询、真实屏幕/数据库、真实采集/权限、Windows/Linux 与 App/native；本片只证明机械迁移与同组集成测试不变。C140 顶层状态不因本局部切片提升。
