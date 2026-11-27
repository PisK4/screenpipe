# Acceptance: 帧上下文职责归位

- 基线：`0fb676fd20ccb5ea027058e04ee837d7f0198ec9`。T001 记录迁移前事实；T002 机械迁移完成后补记。
- 产品原文未变：`crates/screenpipe-engine/src/routes/frames.rs` 858 行、SHA256=`5731f8fa6cbcd1f3a7db428ac9906a175c61a1512bebb7e973a6f6c94dfecc08`，blob `897810d5f43e9cfadbc18e7a1f384f561ac08474`；`routes/frames/ocr.rs` SHA256=`80450b103fb42ce40e975044518e85a11b985241bb78a0b0be2b33dc26ea6ea9`；`routes/frames/frame_media.rs` SHA256=`efc3d696b388ef40dbc7ae85662959fc14dd05e42c71d72a9d422ffff58eb8e2`。
- 隔离：stable Rust 1.98、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target、本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4230` sccache；不启动 App/engine。

## T001：合同与迁移前基线

- `selfcheck`：13 项声明（`routes::frames::ocr::ocr_tests::*` 2 + `routes::frames::frame_media::thumbnail_tests::*` 11，含 1 ignored benchmark）；期望父 629 行、子 253 行；父级无上下文类型/handler/URL 辅助残片，子级零 `pub(crate)`、零 `pub(super)`、零测试块。
- 冻结前演练：临时写入父子，执行同 after 合同，13 项 12 passed / 0 failed / 1 ignored；随后按基线原文恢复父文件并删除子文件，产品 status 为空。演练日志仅写临时目录，未计证据。
- 冻结 manifest SHA256=`b49d8ad0e26987b0658176fe0df679614253fa463ad83947df753097c1bdfeac`：完整 `before`/`parent`/`child` 全文、13 项全名、1533 个固定 caller/依赖文件、1282 个历史规格与总账文件摘要。
- 静态 runner SHA256=`689f9037552b9744fc9619ec86a9796b720d8a53fa9edf6f4a07fc0cc05f9b95`；冻结后未再修改。
- Preflight：`python3 -I specs/091-frames-context/scripts/checks.py before specs/091-frames-context/evidence/preflight-01.log`，exit 0；13 项 12 passed / 0 failed / 1 ignored；`VERIFIED: before`。日志 SHA256=`75468c68055d12b5418272ff9ece0db108c4783dd3ed47dc386188a597b9c830`。
- Before：`python3 -I specs/091-frames-context/scripts/checks.py before specs/091-frames-context/evidence/before.log`，exit 0；13 项 12 passed / 0 failed / 1 ignored；`VERIFIED: before`。日志 SHA256=`618c81658372e5c9265ec012006557c9b641eb71da7d9d8f66ac3aaaad5b2ad3`。
- 13 项名单与基线逐字相同：`ocr.rs` 的 `ocr_tests::*` 2 项、`frame_media.rs` 的 `thumbnail_tests::*` 11 项；本片不移动测试，且 context 没有专属测试。
- `git diff --check` 对两个产品路径 exit 0；runner 的根守卫断言 `git rev-parse --show-toplevel` 等于本 worktree 根，本次写入与运行只发生在 091 worktree。

## T002：机械迁移与迁移后回归

- 迁移方式：`python3 -I specs/091-frames-context/scripts/checks.py write`，只读取冻结 manifest 写入父/子目标，未重新计算或手改源码。
- 父文件：858 → 629 行；diffstat 6 insertions / 235 deletions；blob `fe10fe9dde974c0c51e48f39eaeda13b59385630`，SHA256=`88c333ba46334ae7a68f6633ac2f41fffc9636d87eab0be1d9a7ddb4afddd1d6`。在 `pub use ocr::...` 后新增私有 `mod context;` 与五名字 `pub use`；权限 helper、帧数据、try-extract/nearest、next-valid、metadata、`FrameTextResponse`/`FrameTextQuery`、`serve_file` 与两条 re-export 留原位。
- 子文件：新建 `crates/screenpipe-engine/src/routes/frames/context.rs` 253 行；blob `1c886e036a9d513a6de435b73a52ab0f99565132`，SHA256=`5c6c6cbb5ed522a8a6639597a5387f40b669d79f10e04ab250fe2e20adfe3e34`。四个类型与 handler 保持 `pub`，两个 URL 辅助保持私有；`use super::require_frame_history_access;` 使用父级权限 helper；零测试块。
- After：`python3 -I specs/091-frames-context/scripts/checks.py after specs/091-frames-context/evidence/after.log`，在 T001 提交 `7f7792661` 之上运行，exit 0；13 项 12 passed / 0 failed / 1 ignored；`VERIFIED: after`。日志 SHA256=`965c0080985a4355a76e9fe2d62e832831c412bb8e2e7005eb85b88b841f2a6d`。
- 独立 `verify` 再次 exit 0：父子全文与 manifest 逐字节相等，13 项全名集合等于冻结名单，1533 个固定 caller/依赖与 1282 个历史规格/总账文件摘要未变，`ocr.rs`/`frame_media.rs` 仍等于基线。
- `git diff --check` 对父/子两个产品路径 exit 0；`git status --porcelain -uall` 恰为父文件修改、子文件新增与 `after.log` 未跟踪，另有本 Task 的 acceptance/tasks 文档更新，无其他产品或证据漂移。

## 未运行与剩余风险

- 帧上下文没有专属测试；本片只以编译期类型检查、父子全文逐字节与 `server.rs`/`workflows.rs` re-export 解析作为行为证据。
- 未执行真实帧上下文请求、真实 accessibility/OCR 数据、数据库、Windows/Linux 分支或 App native。
- 未覆盖真实 engine/App、真实凭据、负载、打包安装与完整权限/隐私链。
- 本片只证明同名同结果、父子逐字节等于冻结目标与调用方边界；不关闭 C174、088 或 039。