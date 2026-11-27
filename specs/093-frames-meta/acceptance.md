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

## T002：机械迁移与迁移后回归

- 迁移方式：`python3 -I specs/093-frames-meta/scripts/checks.py write`，只读取冻结 manifest 写入父/子目标，未重新计算或手改源码。
- 父文件：292 → 149 行；diffstat 7 insertions / 150 deletions；blob `eb7e5ea31e7fcb863d1e668e27ac47012e118fbc`，SHA256=`92afb88442d0975d2a3da479834f3b5e5427be2f7eb46fd2546a0d5b0d96e5e6`。在 `pub use data::get_frame_data;` 后新增 `mod meta;` 与七名字 `pub use`；收缩 axum extract、oasgen、chrono `DateTime`、`TextPosition` 与 serde 五处 import；权限 helper、`serve_file`、四个既有子模块与两条 re-export 留原位；`chrono::Utc`、`serde_json::{json, Value}`、`Arc`、`File`、`ReaderStream`、`Body`、`Response` 保留。
- 子文件：新建 `crates/screenpipe-engine/src/routes/frames/meta.rs` 163 行；blob `edeba65c65acd4ef46d5506434c150fd257c0b46`，SHA256=`3e783f3552944063d0d40d072414923bcf54d2e4821bad06ae27dd23e96e19e2`。`get_next_valid_frame`/`get_frame_metadata` 与三个响应类型保持 `pub`，`FrameTextQuery` 与两个默认值辅助保持原可见性；`use super::require_frame_history_access;` 使用父级保留项；零 `pub(crate)`、零 `pub(super)`、零测试块。
- After：`python3 -I specs/093-frames-meta/scripts/checks.py after specs/093-frames-meta/evidence/after.log`，在 T001 提交 `d8cf9880e` 之上运行，exit 0；13 项 12 passed / 0 failed / 1 ignored；`VERIFIED: after`。日志 SHA256=`d477f35d73f74a974ca9f1dfdab73593d318ba7f7f79c8bc5e2c13ed4e14d3e6`。
- 独立 `verify` 再次 exit 0：父子全文与 manifest 逐字节相等，13 项全名集合等于冻结名单，1535 个固定 caller/依赖与 1296 个历史规格/总账文件摘要未变，`ocr.rs`/`frame_media.rs`/`context.rs`/`data.rs` 仍等于基线。
- 空白检查：worktree 内 `git diff --check BASE -- frames.rs meta.rs` 返回 0，但子文件当时未跟踪、实际只覆盖父文件；合并后在提交树复查，父路径 exit 0，新建 `meta.rs` 第 163 行报 `new blank line at EOF`（原块尾分隔空行，与 091 `context.rs`、092 `data.rs` 同构，详见[集成记录](../../docs/refactoring/093-integration-2026-11-27.md)）。`git status --porcelain -uall` 恰为父文件修改、子文件新增与 `after.log` 未跟踪，另有本 Task 的 acceptance/tasks 文档更新，无其他产品或证据漂移。
- 调用方保持零改动：`server.rs` 的路由导入/注册、`routes/workflows.rs:256` 的 `super::frames::get_frame_metadata` 与 `ocr.rs:20` 的 `super::{FrameTextResponse, FrameTextQuery}` 均由父级七名字 `pub use` 解析。

## 未运行与剩余风险

- 非图片帧端点没有专属测试；本片只以编译期类型检查、父子全文逐字节与三个调用点 re-export 解析作为行为证据。
- 未执行真实 `/frames/next-valid`、`/frames/:id/metadata` 或 `/frames/:id/text` 请求，未触碰真实数据库、历史窗口策略、文件系统或 App native。
- 未覆盖真实 engine/App、真实凭据、负载、打包安装与权限/隐私链；Windows/Linux 分支未验证。
- 本片只证明同名同结果、父子逐字节等于冻结目标与调用方边界；不关闭 C174、075/088/091/092 或 039。
