# Acceptance: 权限守卫与文件服务职责归位

- 基线：`36337cec99dbdb770bdbf7b3a0d6b6df0afd94ab`。T001 记录迁移前事实；T002 机械迁移完成后补记。
- 产品原文未变：`crates/screenpipe-engine/src/routes/frames.rs` 149 行、SHA256=`92afb88442d0975d2a3da479834f3b5e5427be2f7eb46fd2546a0d5b0d96e5e6`，blob `eb7e5ea31e7fcb863d1e668e27ac47012e118fbc`；`routes/frames/ocr.rs` SHA256=`80450b103fb42ce40e975044518e85a11b985241bb78a0b0be2b33dc26ea6ea9`；`routes/frames/frame_media.rs` SHA256=`efc3d696b388ef40dbc7ae85662959fc14dd05e42c71d72a9d422ffff58eb8e2`；`routes/frames/context.rs` SHA256=`5c6c6cbb5ed522a8a6639597a5387f40b669d79f10e04ab250fe2e20adfe3e34`；`routes/frames/data.rs` SHA256=`b075677e9b2806dc346718737c0a9329bfdf88190f733bfcff20b63cd11fa679`；`routes/frames/meta.rs` SHA256=`3e783f3552944063d0d40d072414923bcf54d2e4821bad06ae27dd23e96e19e2`。
- 子模块引用：`frame_media.rs` 经 `super::{history_forbidden, require_frame_history_access, require_image_release}`；`ocr.rs`/`data.rs` 经 `super::{require_frame_history_access, require_image_release, ...}`；`context.rs`/`meta.rs` 经 `super::require_frame_history_access`；`data.rs` 另经 `super::serve_file`。全仓无其他 `frames::serve_file`/`frames::require_*`/`frames::history_forbidden` 引用。所有子模块源码均不改变，由父级私有 `use` 解析。
- 隔离：stable Rust 1.98、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target、本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4233` sccache；不启动 App/engine。

## T001：合同与迁移前基线

- `selfcheck`：13 项声明（`routes::frames::ocr::ocr_tests::*` 2 + `routes::frames::frame_media::thumbnail_tests::*` 11，含 1 ignored benchmark）；期望父 37 行、子 119 行；父级无守卫/服务定义、保留五个 `mod` 与全部 re-export，子级三个 `pub(super)` 守卫与一处 `pub(crate)` `serve_file`、零测试块。
- 冻结前演练（首轮失败）：直接搬移后编译报 E0603——父模块不能导入子模块私有项；三个守卫需在子模块标 `pub(super)` 才能被父级私有 `use` 导入。修正后重演通过，未写证据日志，合同名单未变。首份误生成的 manifest 已删除，未纳入提交。
- 冻结 manifest SHA256=`0aef1868bc213d76c0f322594196a67e742c11ac1375d3b9bfcf21ba7d8305ba`：完整 `before`/`parent`/`child` 全文、13 项全名、1536 个固定 caller/依赖文件、1309 个历史规格与总账文件摘要。
- 静态 runner SHA256=`8bce591a413e048e9521b2bffc3b54c1c571499b62cbdf6c77fb5c1f3421c1da`；冻结后未再修改。
- Preflight：`python3 -I specs/094-frames-access/scripts/checks.py before specs/094-frames-access/evidence/preflight-01.log`，exit 0；13 项 12 passed / 0 failed / 1 ignored；`VERIFIED: before`。日志 SHA256=`92280b265ac8d68a5f6ca98602a8525cc26ab491fb25358e8ab01a7557682734`。
- Before：`python3 -I specs/094-frames-access/scripts/checks.py before specs/094-frames-access/evidence/before.log`，exit 0；13 项 12 passed / 0 failed / 1 ignored；`VERIFIED: before`。日志 SHA256=`aa36ab23b6a2f1235cd7a8331b9bd3824c4c1c7bbbe1a83969159b103a225ffd`。
- 13 项名单与基线逐字相同：`ocr.rs` 的 `ocr_tests::*` 2 项、`frame_media.rs` 的 `thumbnail_tests::*` 11 项；本片不移动测试，且守卫/文件服务没有专属测试。
- T001 产品源码零改动：`git diff --name-only BASE -- crates apps packages vendor` 为空；runner 的根守卫断言 `git rev-parse --show-toplevel` 等于本 worktree 根，本次写入与运行只发生在 094 worktree。

## T002：机械迁移与迁移后回归

- 迁移方式：`python3 -I specs/094-frames-access/scripts/checks.py write`，只读取冻结 manifest 写入父/子目标，未重新计算或手改源码。
- 父文件：149 → 37 行；diffstat 3 insertions / 115 deletions；blob `84cd301c2cef09bc07c3bd48daef0bb8d9760c08`，SHA256=`d2a4284c5b3d00614e7a66a942a09b4a10440dcc47ccf07cd0ad1621eaaf1c02`。整块删除原 import，在 `pub use data::get_frame_data;` 后新增 `mod access;` 与四名字私有 `use`；五个 `mod`、全部 `pub use` 与两条 re-export 原位；父文件只剩装配层。
- 子文件：新建 `crates/screenpipe-engine/src/routes/frames/access.rs` 119 行；blob `4e219a661166dad3c63296b588e4eb69b4b3192d`，SHA256=`bd28a2de90d453256452c41ff92f8d65438a832aa76e85aba1fb16c4b0dfb487`。三个守卫标 `pub(super)` 供父级导入，`serve_file` 保持 `pub(crate)`；零其他可见性、零 `pub use`、零测试块；子模块引用五个既有文件的 `super::` 路径均未改。
- After：`python3 -I specs/094-frames-access/scripts/checks.py after specs/094-frames-access/evidence/after.log`，在 T001 提交 `f9600f469` 之上运行，exit 0；13 项 12 passed / 0 failed / 1 ignored；`VERIFIED: after`。日志 SHA256=`aa9a86a4ffe7ed58895fafefe056122a9df4b060e9e5a1f479ff0e3e8ad5822e`。
- 独立 `verify` 再次 exit 0：父子全文与 manifest 逐字节相等，13 项全名集合等于冻结名单，1536 个固定 caller/依赖与 1309 个历史规格/总账文件摘要未变，`ocr.rs`/`frame_media.rs`/`context.rs`/`data.rs`/`meta.rs` 仍等于基线。
- 空白检查：worktree 内 `git diff --check BASE -- frames.rs access.rs` 返回 0，但新建子文件当时未跟踪、实际只覆盖父文件；父路径 exit 0。新建 `access.rs` 同样保留原块尾空行，合并树复查结果记录在[集成记录](../../docs/refactoring/094-integration-2026-11-27.md)。`git status --porcelain -uall` 恰为父文件修改、子文件新增与 `after.log` 未跟踪，另有本 Task 的 acceptance/tasks 文档更新，无其他产品或证据漂移。
- 调用方保持零改动：五个子模块的 `super::{...}` 引用、`server.rs`/`workflows.rs` 的 handler 导入与 `FrameContent`/`extract_hq_frame` 两条 re-export 均由父级原路径解析。

## 未运行与剩余风险

- 守卫与文件服务没有专属测试；本片只以编译期类型检查、父子全文逐字节与五个子模块 `super::` 解析作为行为证据。
- 未执行真实帧请求、历史窗口策略、隐私释放、图片文件服务、数据库或 App native。
- 未覆盖真实 engine/App、真实凭据、负载、打包安装与权限/隐私链；Windows/Linux 分支未验证。
- 本片只证明同名同结果、父子逐字节等于冻结目标与调用方边界；不关闭 C174、075/088/091/092/093 或 039。
