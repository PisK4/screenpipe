# Acceptance: 数据库音频搜索职责归位

- 基线：`4d84f0635918b2e44e0c25a5b26827a46ea87d63`。T001 记录迁移前事实；T002 机械迁移完成后补记。
- 产品原文未变：`crates/screenpipe-db/src/db/search.rs` 2228 行、SHA256=`c4ed75314786da38be9d55d83dfa7f871f8abd33b261b9287fbe7a7332f6949d`，blob `6d0422e981ddcb638090a6f7753b0f917a043c32`。
- 调用方：`screenpipe-engine` 通过 `DatabaseManager::search_audio`/`search_audio_ordered` 等公开方法调用；`search.rs` 内 `count_search_results_with_tags_filtered` 调用 `count_live_meeting_transcript_results`。`db/mod.rs` 与 engine 源码不改变。
- 隔离：stable Rust 1.98、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target、本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4235` sccache；不启动 App/engine。

## T001：合同与迁移前基线

- `selfcheck`：47 项声明（44 常规 + 3 ignored）；期望父 1654 行、子 583 行；父级无行类型/音频方法残片、保留 `use super::*` 与其余方法并新增 `mod audio;`，子级一个 `impl DatabaseManager`、一个私有行类型。
- 首轮 rehearsal 的产品迁移与 47 项测试已通过（44 passed / 3 ignored、`EXIT: 0`），但 runner 的 `... ok` 行正则被测试进程插入的 sqlite coordinator INFO 日志打断；改为按 `test <name> ... ` 前缀解析（非贪婪）后第二轮 rehearsal 通过（`VERIFIED: after`、源文件按基线恢复）。两轮均未写证据日志。
- 一次 `freeze`：`FROZEN: 47 declared / 44 runnable / 3 ignored; parent 1654 / child 583 lines; 1538 fixed; 1347 protected`。manifest SHA256=`bc67fbedd73c689175f1d6af465b80b67b2f77abf9c289d26fc21bd46426c914`；runner SHA256=`0ac594209b6c2bd63735d62f5df116f5e0e00907afd0538c7d2d6a6b796bc41d`。
- `preflight-01.log`：`VERIFIED: before`、5 个二进制 47 项声明、`RESULT: 44 passed / 3 ignored; fixed files unchanged`、`EXIT: 0`，SHA256=`2d5b9947ac5684fe649e024c46d1f5d76fe402295843bd07248ac9cfd4d351a2`。
- `before.log`：同上 47 项声明与 44 passed / 3 ignored，SHA256=`1fb89865401b7e050781c04d8f715da3fe56d66cf3c99f0083d7eaeec19459ae`。两项日志均独占创建，失败未覆盖。

## T002：机械迁移与 after 验收

- `write` 只从 manifest 写入：`db/search.rs` 1654 行、SHA256=`73d0cfcaf900342ad96d94fd4b307efac5befc91224e13f64c3bf9a665ec3414`、blob `b49196cd0814db53296da54b30eebfe1d5f47dfb`；新建 `db/search/audio.rs` 583 行、SHA256=`b456d14fbe244804a7c2a090180a3d037114f8324b0e30835d6c5e5f28a9380d`、blob `2a27bad76920a3d457fc87750d62acf774d713fc`，EOF 为单 `}\n`。
- `after.log`：`VERIFIED: after`、5 个二进制 47 项声明、`RESULT: 44 passed / 3 ignored; fixed files unchanged`、`EXIT: 0`，SHA256=`65e69510ba68da6ffb6c3d507e0ae6d36b8e9abd1a2c3eef3a84819d47c1e003`。
- 独立 `verify` 返回 `VERIFIED: after`：父子全文与 manifest 逐字节相等；47 项名单不变；`db/mod.rs`、engine caller、依赖与历史证据摘要未变（1538 固定 / 1347 保护文件）；父路径 `git diff --check` 与未跟踪子文件 `git diff --no-index --check` 均无空白输出；除 `search.rs` 与新子文件外无产品变更。
- 未覆盖：真实 `/search` HTTP、engine 运行时查询、真实音频/数据库、真实采集/权限、Windows/Linux 与 App/native；本片只证明机械迁移与同组集成测试不变。C140 顶层状态不因本局部切片提升。
