# 050 验收记录

状态：T001=`e420fcfedc3dedcfc2ac02c16256750503b29749`、T002=`451d5230e577b18018d46fda67dc4fd366af375e` 已逐Task单独提交。本切片局部 implemented/passed/integrated，以 `fa5799a3a6fe8bc90fcc9db076f6645ccbc7eb18` no-ff合入Master-2；双父/tree/14路径及合并后冻结verify、日志审计见[集成记录](../../docs/refactoring/050-integration-2026-11-27.md)。合并后未重跑Cargo，原测试/runner/manifest/日志字节不变；C140整候选及039整轮未关闭。

## 基线、环境与范围

- 代码基线：`0102e810a0af94e50a9d0f073d3f827ab49c1849`；before 时产品源码与基线完全相同，仅新增测试和本目录材料。
- Rust：`rustc 1.98.0 (88d9e12ae 2026-08-18)`；Cargo：`cargo 1.98.0 (797e8a9bc 2026-08-05)`。
- 执行目录：`feature+db-frame-media` worktree；沿用既有 `feature+atomic-text-writer/target` 和 Cargo cache，无下载、无新 target 回退。
- runner 为每轮创建临时 HOME、TMPDIR、SCREENPIPE_DATA_DIR，以显式环境白名单运行。Seatbelt 禁止全部网络，禁止真实 HOME 读写（仅项目 worktree、既有 target/cache/toolchain 和 Cargo 缓存锁按需例外），禁止 Keychains。完整环境、沙箱规则和实际命令均在日志中。
- 只执行真实内存 SQLite 与现有 migrations；媒体位置只是 fixture 字符串，不打开媒体、不调用 ffmpeg/ffprobe，不启动 App 或录制。

## 实际检查

下列命令均在本 worktree 根执行。所有成功日志为单个 `open('x')` handle 一次写出，无追加或覆盖。manifest 只独占创建一次；冻结后 runner、manifest 和已产生日志不再改写。

| 需求/场景 | 精确命令 | 结果/退出状态 | 证据与边界 |
|---|---|---|---|
| FR-003/004，生成器和测试名单 | `python3 -I specs/050-db-frame-media/scripts/checks.py self-check` | 首次 failed，exit 1；修正后 passed，exit 0 | 初版正则把 `test_db` helper 当测试；改为只匹配 `#[tokio::test]` 后通过。此时无 manifest、无测试运行日志，未改产品或断言。另有自检明确拒绝空/错名/重复/零成功输出 |
| FR-001/003/005，冻结前预跑 | `python3 -I specs/050-db-frame-media/scripts/checks.py preflight specs/050-db-frame-media/evidence/preflight-01.log` | passed，exit 0；12 项 exact 全部通过 | `evidence/preflight-01.log`；验证 fixture 和旧实现后才冻结，预跑不冒充正式 before |
| FR-004，单次冻结 | `python3 -I specs/050-db-frame-media/scripts/checks.py freeze` | passed，exit 0 | `evidence/manifest.json`；源及期望父/子/模块全文、344 个固定文件、runner 和预跑日志哈希 |
| FR-002/004，旧实现文本 | `python3 -I specs/050-db-frame-media/scripts/checks.py verify-before` | passed，exit 0；`VERIFIED: before` | 源 blob `aad0c5c1837b41927e73ce920dc11057434fe6e2`；新私有 Module 尚不存在 |
| FR-001/003/005、SC-001/003，正式 before | `python3 -I specs/050-db-frame-media/scripts/checks.py before specs/050-db-frame-media/evidence/before.log` | passed，exit 0；12 项 exact 全部通过 | 每项真实成功名称恰 1 个、每条 Cargo exit 0；一条 `VERIFIED: before`、一条总汇总，无 traceback |
| SC-001/003，日志审计 | `python3 -I specs/050-db-frame-media/scripts/checks.py audit-log specs/050-db-frame-media/evidence/preflight-01.log`；同入口 `audit-log specs/050-db-frame-media/evidence/before.log` | 两次均 passed，exit 0 | 两轮分别恰 12 个指定成功名称、12 条 exit 0、一次 RESULT，无重复汇总或 traceback |
| FR-001–005、SC-001–003，after | `python3 -I specs/050-db-frame-media/scripts/checks.py after specs/050-db-frame-media/evidence/after.log` | passed，exit 0；同组 12 项 exact 全部通过 | T001 后只按冻结全文写三个 Rust 文件；成功名称/数量与 before 完全一致；一条 VERIFIED、一条 RESULT、12 条 exit 0、无 traceback |
| FR-002/004、SC-002，迁移全文 | `python3 -I specs/050-db-frame-media/scripts/checks.py verify`；`git diff --check` | 均 passed，exit 0；`VERIFIED: after` | 父/子/接线全文及 344 固定文件匹配；049 所有冻结材料和产品 caller 未改 |
| SC-001/003，after 日志审计 | `python3 -I specs/050-db-frame-media/scripts/checks.py audit-log specs/050-db-frame-media/evidence/after.log` | passed，exit 0 | 与 before 的 12 个真实成功名称逐一相等；仅局部合成 SQLite 合同 |

每项 Cargo 调用均为以下固定形式，实际绝对工具链路径及 sandbox-exec 包装见两份日志：

```text
cargo test --offline --locked -p screenpipe-db --lib db::tests::frame_preview_candidates_are_bucketed_indexed_and_reuse_existing_media -- --exact --test-threads=1
cargo test --offline --locked -p screenpipe-db --test frame_media_contract_test <下表中的精确名称> -- --exact --test-threads=1
cargo test --offline --locked -p screenpipe-db --test range_export_frame_sources_test <下表中的精确名称> -- --exact --test-threads=1
```

## 固定测试集合

| binary | 精确名称 | before | after |
|---|---|---|---|
| lib | `db::tests::frame_preview_candidates_are_bucketed_indexed_and_reuse_existing_media` | passed | passed |
| frame_media_contract_test | `frame_location_prefers_snapshot_over_video` | passed | passed |
| frame_media_contract_test | `frame_location_falls_back_for_null_and_empty_snapshot` | passed | passed |
| frame_media_contract_test | `frame_location_handles_missing_and_orphan_frames` | passed | passed |
| frame_media_contract_test | `frame_timestamp_roundtrips_and_missing_is_none` | passed | passed |
| frame_media_contract_test | `frame_ids_include_bounds_and_follow_timestamp_order` | passed | passed |
| frame_media_contract_test | `frame_neighbors_use_id_direction_and_limits` | passed | passed |
| frame_media_contract_test | `video_chunk_paths_filter_only_cloud_locations` | passed | passed |
| frame_media_contract_test | `video_chunk_time_range_tracks_extrema_and_empty_chunks` | passed | passed |
| range_export_frame_sources_test | `range_export_discovers_uncompacted_snapshot_frames` | passed | passed |
| range_export_frame_sources_test | `range_export_excludes_cloud_only_frame_sources` | passed | passed |
| range_export_frame_sources_test | `range_export_preserves_mixed_snapshot_and_video_chunk_frames` | passed | passed |

每个名称独立调用，使用 `--exact --test-threads=1`，不以 filter 命令退出 0 代替真实运行一项。8 项新增 integration 通过既有 `DatabaseManager` public Interface 查询；既有 1 项 preview unit 和 3 项 export integration 同属真实内存 SQLite，不用 stub 替代数据库。

## 冻结证据 SHA256

| 文件 | SHA256 |
|---|---|
| `scripts/checks.py` | `a86baa5b776378e2e33dfcbc1e0d4dc53cc17e5bbc1fe3b7057128a1e24e4ce3` |
| `evidence/manifest.json` | `c77feb55551b3c63c63de333e57349bca2623e424e7276cd47b35625edc7ecf7` |
| `evidence/preflight-01.log` | `5ce8104e4c993f7b8865858f310592bfca1ab46d2ec848d8a0fea9cb844a242e` |
| `evidence/before.log` | `9372536343c424561642b0be2a62ab9e753bcd035b24e69ab406d4f675926b24` |
| `evidence/after.log` | `0b8089ce327843559a7f2374df9e1bf4aa5b2bae4c5b0adf8a38e9347e34d173` |
| `../../crates/screenpipe-db/tests/frame_media_contract_test.rs` | `64f6bb80d2aeabf7ce8a4f537252f6e8dc5f7502056b3db2f365265fdd56f1cb` |

固定清单覆盖所有既有 DB crate 文件、新合同测试、8 方法直接 Rust caller、Cargo manifests/lock、构建脚本和工具链配置、049 既有全部材料。保留的 DB 源码、caller、测试和依赖逐文件哈希相等，三个待迁移文件则逐全文检查。旧 049 的 runner/manifest/log 不改写、不重新 freeze。

## 失败、警告与未运行范围

- 生成器开发自检首次失败如上保留记录；发生在冻结前，仅正则识别错误，没有 Cargo 测试失败、manifest 覆盖或日志重写。
- 提交前的文件计数断言曾把本机会话生成的 `scripts/__pycache__/checks.cpython-314.pyc` 算作交付文件而失败；随后明确排除缓存，只纳入 10 个计划源/文档/证据文件，未删除缓存、未改变冻结材料。此断言不是测试运行。
- 三轮 Cargo 均报告既有依赖 `block v0.1.6` 的 future-incompatibility warning；本片不改依赖，也未运行 Cargo future-incompat 报告。
- 产品 diff 仅三文件：`search.rs` 原文移出 290 行；新私有 `frame_media.rs` 为 297 行容器（header、`use super::*;`、inherent impl 与原方法）；`db/mod.rs` 增加一行声明。收益是职责的 Locality，不是行数或性能改善。
- 真实数据库/Hybrid、完整 C140 搜索/计数、真实媒体、HTTP 精确 domain 解析、App/native、Windows/Linux、故障/负载、性能及完整隐私/权限链均 not-run。043 native 的 blocked 不由本片处理。
- 没有 push、开 PR、发布、安装、删除 worktree、访问真实录制或调用外部服务。规格质量 16/16 与 analyze 无阻断均不等于产品验收。
