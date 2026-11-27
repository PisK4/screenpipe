# Acceptance: 帧数据读取职责归位

- 基线：`29328ef0fa4aad19166f7cf3177e7445f9e124f7`。T001 记录迁移前事实；T002 机械迁移完成后补记。
- 产品原文未变：`crates/screenpipe-engine/src/routes/frames.rs` 629 行、SHA256=`88c333ba46334ae7a68f6633ac2f41fffc9636d87eab0be1d9a7ddb4afddd1d6`，blob `fe10fe9dde974c0c51e48f39eaeda13b59385630`；`routes/frames/ocr.rs` SHA256=`80450b103fb42ce40e975044518e85a11b985241bb78a0b0be2b33dc26ea6ea9`；`routes/frames/frame_media.rs` SHA256=`efc3d696b388ef40dbc7ae85662959fc14dd05e42c71d72a9d422ffff58eb8e2`；`routes/frames/context.rs` SHA256=`5c6c6cbb5ed522a8a6639597a5387f40b669d79f10e04ab250fe2e20adfe3e34`。
- 隔离：stable Rust 1.98、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target、本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4231` sccache；不启动 App/engine。

## T001：合同与迁移前基线

- `selfcheck`：13 项声明（`routes::frames::ocr::ocr_tests::*` 2 + `routes::frames::frame_media::thumbnail_tests::*` 11，含 1 ignored benchmark）；期望父 292 行、子 357 行；父级无数据 handler/try 辅助残片、仍保留 `serve_file` 与文本响应类型，子级零 `pub(crate)`、零 `pub(super)`、零测试块。
- 冻结前演练：首轮临时写入父子后编译失败——子模块缺 `serde_json::json`，并多导入了未使用的 `OaSchema` 与 `video::video_quality_to_jpeg_q`；修正 import 后重跑，13 项 12 passed / 0 failed / 1 ignored，随后按基线原文恢复父文件并删除子文件。失败轮次未写证据日志，不计通过记录。
- 冻结 manifest SHA256=`af96e6a67baf878e1cbf4ac85201aae46dcad6693a8b019ec7e9c57300116b5d`：完整 `before`/`parent`/`child` 全文、13 项全名、1534 个固定 caller/依赖文件、1283 个历史规格与总账文件摘要。
- 静态 runner SHA256=`dbe35ab3004c867bf393046f9dfe6e57948950386ebf3b4770b8ad013047c4e4`；冻结后未再修改。
- Preflight：`python3 -I specs/092-frames-data/scripts/checks.py before specs/092-frames-data/evidence/preflight-01.log`，exit 0；13 项 12 passed / 0 failed / 1 ignored；`VERIFIED: before`。日志 SHA256=`978b2837479228ddb8be40f68e9a65d962f611952b5ceb8145f7548e7febd2e3`。
- Before：`python3 -I specs/092-frames-data/scripts/checks.py before specs/092-frames-data/evidence/before.log`，exit 0；13 项 12 passed / 0 failed / 1 ignored；`VERIFIED: before`。日志 SHA256=`5d16a1ee9485de7cbc308b3b5a096a9cf2e6664a3eb18d9aa8f35ad04d67a039`。
- 13 项名单与基线逐字相同：`ocr.rs` 的 `ocr_tests::*` 2 项、`frame_media.rs` 的 `thumbnail_tests::*` 11 项；本片不移动测试，且数据簇没有专属测试。
- `git diff --check` 对两个产品路径 exit 0；runner 的根守卫断言 `git rev-parse --show-toplevel` 等于本 worktree 根，本次写入与运行只发生在 092 worktree。

## T002：机械迁移与迁移后回归

- 迁移方式：`python3 -I specs/092-frames-data/scripts/checks.py write`，只读取冻结 manifest 写入父/子目标，未重新计算或手改源码。
- 父文件：629 → 292 行；diffstat 6 insertions / 343 deletions；blob `385eb5b9ab692387b7402dbcb89c314978421cef`，SHA256=`7afc7f6582d9fe7c27cac5f029f0679aae9b6eaac5ab70a237fa1b6039a464aa`。在 context re-export 后新增 `mod data;` 与 `pub use data::get_frame_data;`；收缩 std 时间、`tokio::time::timeout`、tracing `debug` 与 `video_utils::extract_frame_from_video` 四处 import；权限 helper、`serve_file`、next-valid、metadata、`FrameTextResponse`/`FrameTextQuery` 与两条 re-export 留原位。
- 子文件：新建 `crates/screenpipe-engine/src/routes/frames/data.rs` 357 行；blob `eba9deaaacb4da91367ebb138a439bca5590d413`，SHA256=`b075677e9b2806dc346718737c0a9329bfdf88190f733bfcff20b63cd11fa679`。`get_frame_data` 保持 `pub`，`try_extract_and_serve_frame`/`try_nearest_frame` 私有；`use super::{require_frame_history_access, require_image_release, serve_file, FrameDataQuery};` 使用父级保留项；零测试块。
- After：`python3 -I specs/092-frames-data/scripts/checks.py after specs/092-frames-data/evidence/after.log`，在 T001 提交 `ca9fdf0bb` 之上运行，exit 0；13 项 12 passed / 0 failed / 1 ignored；`VERIFIED: after`。日志 SHA256=`f14a00a82ed669e85944a3b395ee2c75b25978c8d4cf7741dbb3745af1562c13`。
- 独立 `verify` 再次 exit 0：父子全文与 manifest 逐字节相等，13 项全名集合等于冻结名单，1534 个固定 caller/依赖与 1283 个历史规格/总账文件摘要未变，`ocr.rs`/`frame_media.rs`/`context.rs` 仍等于基线。
- `git diff --check` 对父/子两个产品路径 exit 0；`git status --porcelain -uall` 恰为父文件修改、子文件新增与 `after.log` 未跟踪，另有本 Task 的 acceptance/tasks 文档更新，无其他产品或证据漂移。

## 未运行与剩余风险

- 帧数据簇没有专属测试；本片只以编译期类型检查、父子全文逐字节与 `server.rs` 路由导入解析作为行为证据。
- 未执行真实 `/frames/:frame_id` 请求、真实缓存/数据库/ffmpeg 抽帧、权限/隐私释放、Windows/Linux 分支或 App native。
- 未覆盖真实 engine/App、真实凭据、负载、打包安装与完整权限/隐私链。
- 本片只证明同名同结果、父子逐字节等于冻结目标与调用方边界；不关闭 C174、075/088/091 或 039。