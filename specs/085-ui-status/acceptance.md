# 085 Acceptance：UI 录制状态职责归位

状态：T001/T002 完成，待集成。本文件只记录本局部切片的真实命令、结果与边界，不替代 039/C187 整体验收。

## 环境与基线

- 基线：`9b1d0ef69d68250365961fc86c36302d24024178`（本地 `Master-2`），源 blob `3cfcf3b59b3b041563a25177f62809a6604f0872`，源文件 SHA-256 `c73467e797987d881e2cbb72aed6349bc4af43c3c5ae0f3d062d860f69ce0bb5`。
- 分支/worktree：`feature/refactor-085-ui-status` / `.claude/worktrees/feature+ui-status`。
- 工具链：stable rustc/cargo 1.98。
- 测试命令：`cargo test --offline --locked -p screenpipe-engine --lib ui_recorder:: -- --test-threads=1`。
- 隔离：Seatbelt 禁全部网络，仅放行本地 sccache `localhost:4229`；临时 `HOME`/`TMPDIR`/data 固定为 `/tmp/screenpipe-085-sandbox` 并在每次运行前清空；真实 HOME 只读白名单、Keychains 拒绝；`ORT_LIB_PATH` 指本机 ONNX Runtime 缓存；复用既有 target/cache。
- 冻结/测试时产品路径 diff 为空；本 Task 的未提交内容仅限 `specs/085-ui-status/`。

## 一致性分析（只读，无阻断）

- 迁移前 65 = 父 45（15 event_batch + 20 trigger + 10 tests）+ `config::tests` 4 + `tree_walker::tests` 3 + scroll 13；迁移后 65 = 父 44（15 + 20 + 9）+ `status::tests` 1 + config 4 + tree walker 3 + scroll 13。1 条 moved 只加 `status::` 前缀，`names.json` 冻结 before/after 映射；spec/plan/tasks/runner 四处一致。
- 状态区 49-179（131 行）的 `UiRecorderMode`/`UiRecorderStatus`/`ui_recorder_status_snapshot` 经父 `pub use` 保持 `crate::ui_recorder::*` 路径；外部 caller `recording_coverage.rs`、`routes/health.rs`、`vision_manager/watchdog.rs` 不进入产品 diff，其哈希在固定文件集合中。`flush.rs` 经父私有 `use status::record_ui_event_flush;` 保持原 import，字节不变。
- 父收尾 3 行原子清零改调 `status::clear_running_flags()`，helper 只清运行标志；configured/clipboard 与累计计数/时间戳保留。子模块 7 个原子私有，3 个 `pub(super)` 函数，零 `pub(crate)`，无新增顶层 `pub`。
- 无 [NEEDS CLARIFICATION]、无重复需求、无未覆盖 FR。T001/T002 串行依赖成立。
- 冻结前在 worktree 做一次未留证据的演练（写出 expected 父/子，跑同 after 合同，再按基线原文恢复源并删子文件）；演练输出 `EXIT 0` / `REHEARSAL PASS: 65 after tests parent 1388 child 207`；恢复后源 SHA-256 仍为 `c73467e7…`、产品路径 status 为空。演练日志只写 `/tmp/085-rehearsal.log`，不进入证据。

## T001：合同与 before

- [x] self-check：`python3 -I -B specs/085-ui-status/scripts/checks.py self-check` → `SELF-CHECK: reversible source, 45 parent + 4 config + 3 tree_walker + 13 scroll = 65 declared tests (15 event_batch + 20 trigger + 10 other), after = 44 parent + 1 status + 4 config + 3 tree_walker + 13 scroll, 1 mapped rename, no ignored, forged-output rejection passed`；runner SHA-256 `521c95715d436c838c84f3d7c664a924c1e43293cae97b2556f25c65374c8efc`，与 manifest 一致。
- [x] preflight：`python3 -I -B specs/085-ui-status/scripts/checks.py preflight specs/085-ui-status/evidence/preflight-01.log` → exit 0；`running 65 tests`；`65 passed; 0 failed; 0 ignored`；日志 SHA-256 `8372630dd047a9c4eb5c25362101e6a62dfae56ccca544c1cd7efef314a1fd0f`。
- [x] freeze：`python3 -I -B specs/085-ui-status/scripts/checks.py freeze` → `FROZEN: ui status cluster, 45 parent tests (15 event_batch + 20 trigger + 10 other) + 4 config + 3 tree_walker + 13 scroll tests, 65 runnable; after = 44 parent + 1 status + 4 config + 3 tree_walker + 13 scroll`；一次创建 `manifest.json`（SHA-256 `69060f7395db2790f5252af5313d3f7d09fb5c13c02cf45e646767e274625b82`）与 `names.json`（SHA-256 `bdef1c1b8a6113733d3483d713580091778cf1303251988edd75ac4e82f4b90d`）；固定文件 590 个；`parent_lines=1388`、`child_lines=207`、`moved_tests=1`、`declared=65`、`runnable=65`、`ignored=0`。
- [x] before：`python3 -I -B specs/085-ui-status/scripts/checks.py before specs/085-ui-status/evidence/before.log` → exit 0；同 65 项声明、65 passed / 0 ignored / 0 failed；日志 SHA-256 `d4e7298f9a9618d58d1ce8d071bc035eac5b9acd132366f77be145fcf831059b`。
- [x] audit-log before：分别审计 `preflight-01.log` 与 `before.log` → `AUDITED: 65 declared tests, before, 0 ignored`；冻结日志不被覆盖。
- [x] 独立 commit：T001 仅含 spec、runner、证据、acceptance 与 tasks 勾选；产品源保持基线。

## T002：归位与 after

- [x] write：`python3 -I -B specs/085-ui-status/scripts/checks.py write` → `VERIFIED: before`、`WROTE: parent and child from manifest`；只从冻结 manifest 写出父/子全文。
- [x] verify：`python3 -I -B specs/085-ui-status/scripts/checks.py verify` → `VERIFIED: after`；父/子 SHA-256 分别为 `760865877c80864bd58c7e527a5e75240f1d9b431a4061ac681ff1d4d7971181`、`5be58af8b0186c934f9cd251f749f127540e6cf7989fa84791135629a9ed0efe`，与 manifest 的 `expected_parent`/`expected_child` 逐字节一致；590 个固定文件无漂移；父文件 1388 行，子文件 207 行。
- [x] after：`python3 -I -B specs/085-ui-status/scripts/checks.py after specs/085-ui-status/evidence/after.log` → exit 0；`running 65 tests`；`65 passed; 0 failed; 0 ignored`；父 44 + `ui_recorder::status::tests` 1 + config 4 + tree walker 3 + scroll 13；1 项状态测试全名多 `status::` 前缀，其余 64 项同名；日志 SHA-256 `3332530d089058811cd2bea15918895495ad7987910b9653af88fbe69c3a2a05`。
- [x] audit-log after：`audit-log after after.log` → `AUDITED: 65 declared tests, after, 0 ignored`；复审计 before 仍通过。
- [x] git diff --check / status 范围：`git diff --check -- crates/screenpipe-engine/src/ui_recorder.rs crates/screenpipe-engine/src/ui_recorder/status.rs` → exit 0；`git status --porcelain -uall` 恰为 ` M crates/screenpipe-engine/src/ui_recorder.rs`、`?? crates/screenpipe-engine/src/ui_recorder/status.rs` 与 `?? specs/085-ui-status/evidence/after.log`（后者随本 Task 提交）。
- [x] 独立 commit：本 Task 唯一提交，含产品两路径、成功 after 证据与 acceptance/tasks 更新；T002 哈希由集成记录补记。

after 成功轮次编译仅含既有警告（与本片无关）；无 error。65 项测试中父 `tests` 9 项、`status::tests` 1 项、`config::tests` 4 项、`tree_walker::tests` 3 项、`event_batch_tests` 15 项、`capture_trigger_kind_tests` 20 项、scroll 13 项。父产品 diff 为 6 insertions / 192 deletions（状态区 131 行 + 1 项测试 57 行 + import 1 行 + 收尾 3 行），新子文件 207 行。

## 未运行

- 真实 engine/App、真实 `/health` 响应、真实采集权限与事件、真实数据库/录制/凭据、Windows/Linux、性能/RSS、打包与完整隐私链。
- C187 顶层与 039 不因本片关闭。