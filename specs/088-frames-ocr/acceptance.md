# Acceptance: 帧 OCR 职责归位

- 基线：`a3d5c17a8287a553c4ba8e0baa633963b1e7a3ca`。T001 记录迁移前事实；T002 机械迁移完成后补记。
- 产品原文未变：`crates/screenpipe-engine/src/routes/frames.rs` SHA256=`6802cafe88c703e22be96e505ef67b70445f3476cccce53d688b47ed473c487a`，blob `1bc46a2473bc5b436f76596f92f1b7ee98b31382`；`frame_media.rs` SHA256=`efc3d696b388ef40dbc7ae85662959fc14dd05e42c71d72a9d422ffff58eb8e2`，blob `610907a113b8520c52beb023f3b906ef80baf6a9`。
- 隔离：stable Rust 1.98、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target、本机 ORT 缓存；真实 HOME 与 Keychains 读保护；内存 SQLite 与合成数据；Seatbelt 禁全网，仅放行本机 sccache `4229`。

## T001：合同与迁移前基线

- `selfcheck`：`routes::frames::` 共 13 项声明；迁移前 `ocr_tests` 2 项 + `frame_media::thumbnail_tests` 11 项；期望父 858 行、子 498 行；父级无 OCR 生产/测试残片，子级仅两个 handler 与 `FrameOcrQuery` 为 `pub`。
- 冻结前演练：临时写入父子，执行同 after 合同，12 项 passed / 0 failed / 1 ignored；随后按基线原文恢复父文件并删除子文件，产品 status 为空。演练日志仅写临时目录，已删除，不计证据。
- 冻结 manifest SHA256=`c34ae3136379bd5e7d55e4859e82c1bfe46007d54dc1847cda42f21082e4c923`：完整 `before`/`parent`/`child` 全文、13 项全名（2 项 OCR 测试迁入 `ocr::`）、1530 个固定 caller/依赖/迁移文件、1243 个历史规格与总账文件摘要。
- 静态 runner SHA256=`01d6d4e024a313b3767cc6536997683549d62e8704c5213f1f81d1e0324e1616`；冻结后未再修改。
- Preflight：`python3 -I specs/088-frames-ocr/scripts/checks.py before specs/088-frames-ocr/evidence/preflight-01.log`，exit 0；12 passed / 0 failed / 1 ignored，`running 13 tests`。日志 SHA256=`95e2c226344dcccb867dd5b59325fbe943a15ba2abf007f6523a0d5c394cf5ae`。
- Before：`python3 -I specs/088-frames-ocr/scripts/checks.py before specs/088-frames-ocr/evidence/before.log`，exit 0；12 passed / 0 failed / 1 ignored；`VERIFIED: before`。日志 SHA256=`3213d85a7dac567adb5e78807ea222ae6332213e9841c85c4e1dd81ed19f959a`。
- 13 项名单与基线逐字相同：`routes::frames::ocr_tests::persisting_ocr_writes_when_the_caller_opts_in`、`routes::frames::ocr_tests::read_only_ocr_preserves_canonical_text_and_search_index`，以及 `routes::frames::frame_media::thumbnail_tests::*` 11 项（含 `benchmark_real_frame_thumbnail_workload` ignored）。
- `git diff --check` 对两个产品路径 exit 0；runner 的根守卫断言 `git rev-parse --show-toplevel` 等于本 worktree 根，本次写入与运行只发生在 088 worktree。

## T002：机械迁移与迁移后回归

- 迁移方式：`python3 -I specs/088-frames-ocr/scripts/checks.py write`，只读取冻结 manifest 写入父/子目标，未重新计算或手改源码。
- 父文件：1335 → 858 行；diffstat 5 insertions / 482 deletions；blob `897810d5f43e9cfadbc18e7a1f384f561ac08474`，SHA256=`5731f8fa6cbcd1f3a7db428ac9906a175c61a1512bebb7e973a6f6c94dfecc08`。新增私有 `mod ocr;` 与三名字 `pub use`；删除 OCR 生产块、`ocr_tests`、`OcrTextBlock` 与原子计数 import；`FrameTextResponse`、`FrameTextQuery`、`serve_file`、`frame_media` 及权限 helper 留原位。
- 子文件：新建 `crates/screenpipe-engine/src/routes/frames/ocr.rs` 498 行；blob `dbcced8b375ad8e9f635e984719e5451a1427485`，SHA256=`80450b103fb42ce40e975044518e85a11b985241bb78a0b0be2b33dc26ea6ea9`。`FrameOcrQuery`、`get_frame_text_data`、`run_frame_ocr` 是仅有的三个 `pub`；`OcrInflightGuard`、静态计数与 `persist_on_demand_ocr` 保持私有；`ocr_tests` 仅 2 项随迁。
- After：`python3 -I specs/088-frames-ocr/scripts/checks.py after specs/088-frames-ocr/evidence/after.log`，在 T001 提交 `ab8068f64` 之上运行，exit 0；12 passed / 0 failed / 1 ignored；`VERIFIED: after`。日志 SHA256=`57dd0406df5312a78b40f4dc469764c445398104ea96a35d2e147343d7a0b94f`。
- 独立 `verify` 再次 exit 0：父子全文与 manifest 逐字节相等，13 项全名集合等于冻结名单（2 项 OCR 测试仅增加 `ocr::` 前缀），1530 个固定 caller/依赖/迁移文件与 1243 个历史规格/总账文件摘要未变，`frame_media.rs` 仍等于基线。
- `git diff --check` 对父/子两个产品路径 exit 0；`git status --porcelain -uall` 恰为父文件修改、子文件新增与 `after.log` 未跟踪，无其他产品或证据漂移。

## 未运行与剩余风险

- 未执行真实 OCR、ffmpeg 抽帧、真实快照/视频帧、缓存命中或平台分支；只在 macOS 合成测试范围内成立。
- 未覆盖真实 `/frames` HTTP/OpenAPI、App native、负载、Windows/Linux 分支与完整权限/隐私链。
- 本片只证明同名同结果、父子逐字节等于冻结目标与调用方边界；不关闭 C174、075 或 039。