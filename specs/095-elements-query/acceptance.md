# Acceptance: 元素查询端点职责归位

- 基线：`b928b80432ec2b838dcb92aeffdb9befc8c14e44`。T001 记录迁移前事实；T002 机械迁移完成后补记。
- 产品原文未变：`crates/screenpipe-engine/src/routes/elements.rs` 255 行、SHA256=`11f5ff023fa97c8ab59e24b58b95202996feeb16ff846fb63dd4984be5e4953c`，blob `9120ae91a9d8e1cdf512e151f38547091fe8fa02`；`routes/elements/element_views.rs` 1391 行、SHA256=`c8806baf10d8b5c908cc1317ac8ae09054c8b82462f630de9b72bbd30b989eaa`，blob `f96d8190b7c12088503074a4becc794755f14a8b`。
- 调用方：`server.rs:40` 导入两个 handler、`833/834` 注册两条路由；全仓无其他 `elements::ElementsQuery`/`FrameElementsQuery` 引用。`server.rs` 与 `element_views.rs` 均不改变。
- 隔离：stable Rust 1.98、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target、本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4234` sccache；不启动 App/engine。

## T001：合同与迁移前基线

- `selfcheck`：26 项声明（25 常规 + 1 ignored `dump_token_samples`）；期望父 16 行、子 249 行；父级无 handler/查询类型残片、保留 `mod element_views;` 与两组 use，子级仅两个 `pub(crate)` handler、零测试块。父文件去掉迁移块前分隔空行形成的 EOF 尾随空行，保持单换行结尾；撤销 wiring/import 后可逐字节还原基线前缀（含该空行）。
- 未留证据 rehearsal 通过（写入父子 → 26 项同 after 合同 → 按基线恢复），随后一次 `freeze`：`FROZEN: 26 declared / 25 runnable / 1 ignored; parent 16 / child 249 lines; 1537 fixed; 1322 protected`。manifest SHA256=`56721ad93ae7b0308afbc119c1ac0b451093e2a668695c89a2741b971dea9f70`；runner SHA256=`17d919f4cc13457673dbdd15381299ef93ee97d3b65985482e7592aaeb2bacef`。
- `preflight-01.log`：`VERIFIED: before`、`RESULT: 25 passed / 1 ignored; fixed files unchanged`、`EXIT: 0`，SHA256=`7c98afde848dfed6271470bcc09ee41ddcd791330118b195a5e2f67a64e79169`。
- `before.log`：同上 26 项结果，SHA256=`32aa035fc8dd0a9c12c62007500837579732277cdc2c92a5b51212a0fb70e251`。两项日志均独占创建，失败未覆盖。

## T002：机械迁移与 after 验收

- `write` 只从 manifest 写入：`routes/elements.rs` 16 行、SHA256=`3ad1f9cecb9f7430449821a1e48be98b64f49e032215c818832ce90ed59d3c89`、blob `6aaebb01648baba2571b3354adc290ee8f1fd0bf`；新建 `routes/elements/query.rs` 249 行、SHA256=`8eef8dedc2e9da097fcdab57e338161e28ce22e112fad600ca5de47c1fdb644b`、blob `f6600f88d2004de46e408d1aff25741568fa8851`，EOF 为单 `}\n`。
- `after.log`：`VERIFIED: after`、`running 26 tests`、`test result: ok. 25 passed; 0 failed; 1 ignored`、`RESULT: 25 passed / 1 ignored; fixed files unchanged`、`EXIT: 0`，SHA256=`d50af9243cf5505bc9696b8c7dc96604cd59d08c3d4be5db5b8db96cea4ce9b2`。
- 独立 `verify` 返回 `VERIFIED: after`：父子全文与 manifest 逐字节相等；26 项名单不变；`element_views.rs`、`server.rs`、依赖与历史证据摘要未变；父路径 `git diff --check` 与未跟踪子文件 `git diff --no-index --check` 均无空白输出；除 `elements.rs` 与新子文件外无产品变更。
- 未覆盖：真实 `/elements` 与 `/frames/:id/elements` HTTP、router/OpenAPI 生成、跨平台行为；本片只证明机械迁移与同组测试不变。C173 顶层状态不因本局部切片提升。
