# Acceptance: 非图片帧端点职责归位

- 基线：`fdd98163598ebec3daca98b91fa546d3e6127df9`。T001 记录迁移前事实；T002 机械迁移完成后补记。
- 产品原文未变：`crates/screenpipe-engine/src/routes/frames.rs` 292 行、SHA256=`7afc7f6582d9fe7c27cac5f029f0679aae9b6eaac5ab70a237fa1b6039a464aa`，blob `385eb5b9ab692387b7402dbcb89c314978421cef`；`routes/frames/ocr.rs` SHA256=`80450b103fb42ce40e975044518e85a11b985241bb78a0b0be2b33dc26ea6ea9`；`routes/frames/frame_media.rs` SHA256=`efc3d696b388ef40dbc7ae85662959fc14dd05e42c71d72a9d422ffff58eb8e2`；`routes/frames/context.rs` SHA256=`5c6c6cbb5ed522a8a6639597a5387f40b669d79f10e04ab250fe2e20adfe3e34`；`routes/frames/data.rs` SHA256=`b075677e9b2806dc346718737c0a9329bfdf88190f733bfcff20b63cd11fa679`。
- 调用方：`server.rs:42/44/768/769` 导入并注册两个 handler；`routes/workflows.rs:256` 经 `super::frames::get_frame_metadata` 调用；`routes/frames/ocr.rs:20` 经 `super::{..., FrameTextResponse, FrameTextQuery}` 使用两个文本类型。三者源码均不改变，由父级七名字 `pub use` 解析。
- 隔离：stable Rust 1.98、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target、本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4232` sccache；不启动 App/engine。

## T001：合同与迁移前基线

- `selfcheck`：13 项声明（`routes::frames::ocr::ocr_tests::*` 2 + `routes::frames::frame_media::thumbnail_tests::*` 11，含 1 ignored benchmark）；期望父 149 行、子 163 行；父级无非图片帧 handler/类型残片、仍保留 `serve_file` 与权限 helper，子级零 `pub(crate)`、零 `pub(super)`、零测试块。
- 冻结前演练：首轮 rehearsal 临时写入父子后，隔离编译与同组 13 项测试一次通过（12 passed / 0 failed / 1 ignored，`VERIFIED: after`），随后按基线原文恢复父文件并删除子文件，未留证据。演练日志位于 `/tmp/screenpipe-093-rehearsal.log`，不属于证据集。
- 冻结 manifest SHA256=`ce7497062db347f649fef094cb6929e933d3d045adf03659869dd4414ac8783a`：完整 `before`/`parent`/`child` 全文、13 项全名、1535 个固定 caller/依赖文件、1296 个历史规格与总账文件摘要。
- 静态 runner SHA256=`dd4703df2a4634ec2b39ac78bc618d03d4ac2d5bb0223125dae3d5fe1a6fa47e`；冻结后未再修改。
- Preflight：`python3 -I specs/093-frames-meta/scripts/checks.py before specs/093-frames-meta/evidence/preflight-01.log`，exit 0；13 项 12 passed / 0 failed / 1 ignored；`VERIFIED: before`。日志 SHA256=`c3ed230f28a398c85f2083304cef80d96681d20d2b4fe5c438458685f81f7151`。
- Before：`python3 -I specs/093-frames-meta/scripts/checks.py before specs/093-frames-meta/evidence/before.log`，exit 0；13 项 12 passed / 0 failed / 1 ignored；`VERIFIED: before`。日志 SHA256=`97fbfa53da4f9de7ae72b019f542245ab74a8dc3a1817e3714005fa8d940cbc0`。
- 13 项名单与基线逐字相同：`ocr.rs` 的 `ocr_tests::*` 2 项、`frame_media.rs` 的 `thumbnail_tests::*` 11 项；本片不移动测试，且非图片端点没有专属测试。
- T001 产品源码零改动：`git diff --name-only BASE -- crates apps packages vendor` 为空；runner 的根守卫断言 `git rev-parse --show-toplevel` 等于本 worktree 根，本次写入与运行只发生在 093 worktree。
