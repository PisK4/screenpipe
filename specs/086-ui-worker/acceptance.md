# 086 Acceptance：UI 录制 worker 职责归位

状态：T001/T002 完成，待集成。本文件只记录本局部切片的真实命令、结果与边界，不替代 039/C187 整体验收。

## 环境与基线

- 基线：`fa6b8fe406a6a6f87d1a0d52933e43834fd8e487`（本地 `Master-2`），源 blob `47646dc447b34e3998016d43209df876ae32ec9e`，源文件 SHA-256 `760865877c80864bd58c7e527a5e75240f1d9b431a4061ac681ff1d4d7971181`。
- 分支/worktree：`feature/refactor-086-ui-worker` / `.claude/worktrees/feature+ui-worker`。
- 工具链：stable rustc/cargo 1.98。
- 测试命令：`cargo test --offline --locked -p screenpipe-engine --lib ui_recorder:: -- --test-threads=1`。
- 隔离：Seatbelt 禁全部网络，仅放行本地 sccache `localhost:4229`；临时 `HOME`/`TMPDIR`/data 固定为 `/tmp/screenpipe-086-sandbox` 并在每次运行前清空；真实 HOME 只读白名单、Keychains 拒绝；`ORT_LIB_PATH` 指本机 ONNX Runtime 缓存；复用既有 target/cache。
- 冻结/测试时产品路径 diff 为空；本 Task 的未提交内容仅限 `specs/086-ui-worker/`。

## 一致性分析（只读，无阻断）

- 迁移前 65 = 父 44（15 event_batch + 20 trigger + 9 tests）+ `config::tests` 4 + `status::tests` 1 + `tree_walker::tests` 3 + scroll 13；迁移后 65 = 父 35（15 + 20）+ `worker::tests` 9 + config 4 + status 1 + tree walker 3 + scroll 13。9 项 moved 只加 `worker::` 前缀，`names.json` 冻结 before/after 映射；spec/plan/tasks/runner 四处一致。
- 两段生产为句柄 struct 53-59（7 行）与 impl/spawn 76-141（65 行）；父 `ui_event_is_ignored`、热循环与两个具名测试模块留在原位。父热循环三处构造 literal、一处调用 spawn，均经 3 个字段与 `spawn_ui_recorder_worker` 的 `pub(super)` 保持；外部 caller `capture_session.rs`、`lib.rs` 只用类型/重导出，不进入产品 diff，其哈希在固定文件集合中。
- 父接线为 `mod worker;`、`pub use worker::UiRecorderHandle;` 与私有 `use worker::spawn_ui_recorder_worker;`，插在 status 私有 `use` 后；子模块零 `pub(crate)`、零 `pub use`，无新增顶层 `pub`。
- 无 [NEEDS CLARIFICATION]、无重复需求、无未覆盖 FR。T001/T002 串行依赖成立。
- 冻结前在 worktree 做一次未留证据的演练（写出 expected 父/子，用临时 manifest 跑同 after 合同，再按基线原文恢复源并删子文件）；演练输出 `running 65 tests`、`65 passed; 0 failed; 0 ignored`、`EXIT 0`；恢复后源 SHA-256 仍为 `76086587…`、产品路径 status 为空。演练日志只写 `/tmp/086-rehearsal.log`，已删除，不进入证据。

## T001：合同与 before

- [x] self-check：`python3 -I -B specs/086-ui-worker/scripts/checks.py self-check` → `SELF-CHECK: reversible source, 44 parent + 4 config + 1 status + 3 tree_walker + 13 scroll = 65 declared tests (15 event_batch + 20 trigger + 9 worker), after = 35 parent + 9 worker + 4 config + 1 status + 3 tree_walker + 13 scroll, 9 mapped renames, no ignored, forged-output rejection passed`；runner SHA-256 `9d4e3838b6669e59ee7aebfe4bf264ab57d2634a96a1f1adb56dc2d643727129`，与 manifest 一致。
- [x] preflight：`python3 -I -B specs/086-ui-worker/scripts/checks.py preflight specs/086-ui-worker/evidence/preflight-01.log` → exit 0；`running 65 tests`；`65 passed; 0 failed; 0 ignored`；日志 SHA-256 `40b7e98c042cc553bca68324ebb6e5edda92969891138ad814d878d83b35d805`。
- [x] freeze：`python3 -I -B specs/086-ui-worker/scripts/checks.py freeze` → `FROZEN: ui worker cluster, 44 parent tests (15 event_batch + 20 trigger + 9 worker) + 4 config + 1 status + 3 tree_walker + 13 scroll tests, 65 runnable; after = 35 parent + 9 worker + 4 config + 1 status + 3 tree_walker + 13 scroll`；一次创建 `manifest.json`（SHA-256 `296bfef0a830425b5e73758fe29e9ea341cacc639d82f9f152c32506da650092`）与 `names.json`（SHA-256 `226b6464ea9b5185257b2e36fefa56aeff85fae8791418eb2ef30cda6ff73e35`）；固定文件 605 个；`parent_lines=1155`、`child_lines=247`、`moved_tests=9`、`declared=65`、`runnable=65`、`ignored=0`。
- [x] before：`python3 -I -B specs/086-ui-worker/scripts/checks.py before specs/086-ui-worker/evidence/before.log` → exit 0；同 65 项声明、65 passed / 0 ignored / 0 failed；日志 SHA-256 `a35be8837444d95194c1277f2b10cbc0b0879f65914c72377cb93ec526630400`。
- [x] audit-log before：分别审计 `preflight-01.log` 与 `before.log` → `AUDITED: 65 declared tests, before, 0 ignored`；冻结日志不被覆盖。
- [x] expected 目标：父 1155 行（SHA-256 `7eef55888ee379c2468652bed8f742a1c68bb0f08f44da780ddd56f88c1c0649`），子 247 行（SHA-256 `37aa68e79d1ad6b4d5113db6188cd8aa473989256a5a641fd8ecdb249081f537`）；只从冻结 manifest 写出。
- [x] 独立 commit：T001 仅含 spec、runner、证据、acceptance 与 tasks 勾选；产品源保持基线。

## T002：归位与 after

- [x] write：`python3 -I -B specs/086-ui-worker/scripts/checks.py write` → `VERIFIED: before`、`WROTE: parent and child from manifest`；只从冻结 manifest 写出父/子全文。
- [x] verify：`python3 -I -B specs/086-ui-worker/scripts/checks.py verify` → `VERIFIED: after`；父/子 SHA-256 分别为 `7eef55888ee379c2468652bed8f742a1c68bb0f08f44da780ddd56f88c1c0649`、`37aa68e79d1ad6b4d5113db6188cd8aa473989256a5a641fd8ecdb249081f537`，与 manifest 的 `expected_parent`/`expected_child` 逐字节一致；605 个固定文件无漂移；父文件 1155 行，子文件 247 行。
- [x] after：`python3 -I -B specs/086-ui-worker/scripts/checks.py after specs/086-ui-worker/evidence/after.log` → exit 0；`running 65 tests`；`65 passed; 0 failed; 0 ignored`；父 35 + `ui_recorder::worker::tests` 9 + config 4 + status 1 + tree walker 3 + scroll 13；9 项 worker 测试全名多 `worker::` 前缀，其余 56 项同名；日志 SHA-256 `8e114446ffa199b89cb105901bfe88ecd302c8b03a9f4930126241ac70e81c45`。
- [x] audit-log after：`audit-log after after.log` → `AUDITED: 65 declared tests, after, 0 ignored`；复审计 before 仍通过。
- [x] git diff --check / status 范围：`git diff --check` → exit 0；`git status --porcelain -uall` 恰为 ` M crates/screenpipe-engine/src/ui_recorder.rs`、`?? crates/screenpipe-engine/src/ui_recorder/worker.rs` 与 `?? specs/086-ui-worker/evidence/after.log`（后者随本 Task 提交）。
- [x] 独立 commit：本 Task 唯一提交，含产品两路径、成功 after 证据与 acceptance/tasks 更新；T002 哈希由集成记录补记。

after 成功轮次编译仅含既有警告（与本片无关）；无 error。65 项测试中父 `event_batch_tests` 15 项、`capture_trigger_kind_tests` 20 项、`worker::tests` 9 项、`config::tests` 4 项、`status::tests` 1 项、`tree_walker::tests` 3 项、scroll 13 项。父产品 diff 为 4 insertions / 237 deletions（句柄 7 行 + impl/spawn 65 行 + tests 165 行），新子文件 247 行。

## 未运行

- 真实 engine/App、真实 tokio runtime 取消、真实采集线程/句柄持有路径、真实数据库/录制/凭据、Windows/Linux、性能/RSS、打包与完整隐私链。
- C187 顶层与 039 不因本片关闭。