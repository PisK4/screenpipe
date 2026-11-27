# 084 Acceptance：UI 录制配置职责归位

状态：T001/T002 完成，待集成。本文件只记录本局部切片的真实命令、结果与边界，不替代 039/C187 整体验收。

## 环境与基线

- 基线：`f8f9d8e3f6e720cf69f01c163a27c9193f52e099`（本地 `Master-2`），源 blob `7e4241bda40d9f28bd91c8590b197a03dd55eec9`，源文件 SHA-256 `83171d55c5be40d0d4f8c5b42afa1ba62696864a0810e47ebc8a14d7f6811e11`。
- 分支/worktree：`feature/refactor-084-ui-config` / `.claude/worktrees/feature+ui-config`。
- 工具链：stable rustc/cargo 1.98。
- 测试命令：`cargo test --offline --locked -p screenpipe-engine --lib ui_recorder:: -- --test-threads=1`。
- 隔离：Seatbelt 禁全部网络，仅放行本地 sccache `localhost:4229`；临时 `HOME`/`TMPDIR`/data 固定为 `/tmp/screenpipe-084-sandbox` 并在每次运行前清空；真实 HOME 只读白名单、Keychains 拒绝；`ORT_LIB_PATH` 指本机 ONNX Runtime 缓存；复用既有 target/cache。
- 冻结/测试时产品路径 diff 为空；本 Task 的未提交内容仅限 `specs/084-ui-config/`。

## 一致性分析（只读，无阻断）

- 迁移前 65 = 父 49（15 event_batch + 20 trigger + 14 tests）+ `ui_recorder::tree_walker::tests` 3 + scroll 13；迁移后 65 = 父 45（15 + 20 + 10）+ `ui_recorder::config::tests` 4 + tree_walker 3 + scroll 13。4 条 moved 只加 `config::` 前缀，`names.json` 冻结 before/after 映射；spec/plan/tasks/runner 四处一致。
- 配置区 46-198（153 行）的 `UiRecorderConfig`/`Default`/`to_ui_config` 经父 `mod config;` + `pub use config::UiRecorderConfig;` 保持 `crate::ui_recorder::*` 路径；外部 caller `recording_config.rs`、`cli/mod.rs`、`lib.rs` 不进入产品 diff，其哈希在固定文件集合中。子模块零 `pub(super)`/`pub(crate)`，无新增公共名、依赖、caller 或测试断言变更。
- 无 [NEEDS CLARIFICATION]、无重复需求、无未覆盖 FR。T001/T002 串行依赖成立。
- 冻结前在 worktree 做一次未留证据的演练（写出 expected 父/子，跑同 after 合同，再从基线恢复源并删子文件）；演练输出 `EXIT 0` / `REHEARSAL PASS: 65 after tests parent 1574 child 220`；恢复后源 SHA-256 仍为 `83171d55…`、产品路径 status 为空。演练日志只写 `/tmp/084-rehearsal.log`，不进入证据。

## T001：合同与 before

- [x] self-check：`python3 -I -B specs/084-ui-config/scripts/checks.py self-check` → `SELF-CHECK: reversible source, 49 parent + 3 tree_walker + 13 scroll = 65 declared tests (15 event_batch + 20 trigger + 14 other), after = 45 parent + 4 config + 3 tree_walker + 13 scroll, 4 mapped renames, no ignored, forged-output rejection passed`；runner SHA-256 `8a008bc578029a80b7d17a81b7785f7f80ce4e0b4806f7bad24828d7b39e3273`，与 manifest 一致。
- [x] preflight：`python3 -I -B specs/084-ui-config/scripts/checks.py preflight specs/084-ui-config/evidence/preflight-01.log` → exit 0；`running 65 tests`；`65 passed; 0 failed; 0 ignored`；日志 SHA-256 `32fe0abb80452ced448ff3ecff1ecda43a59e8248c52e221531fca8482f4fe8b`。
- [x] freeze：`python3 -I -B specs/084-ui-config/scripts/checks.py freeze` → `FROZEN: ui config cluster, 49 parent tests (15 event_batch + 20 trigger + 14 other) + 3 tree_walker + 13 scroll tests, 65 runnable; after = 45 parent + 4 config + 3 tree_walker + 13 scroll`；一次创建 `manifest.json`（SHA-256 `b57b929627fa509c7f0dc3308e613a29d877a279d22d8f821003328b279e1dba`）与 `names.json`（SHA-256 `2cd03026c5498ace709ad03422f740cf5227dddad809c6b04353a86d1629d12f`）；固定文件 578 个；`parent_lines=1574`、`child_lines=220`、`moved_tests=4`、`declared=65`、`runnable=65`、`ignored=0`。
- [x] before：`python3 -I -B specs/084-ui-config/scripts/checks.py before specs/084-ui-config/evidence/before.log` → exit 0；同 65 项声明、65 passed / 0 ignored / 0 failed；日志 SHA-256 `ac4089409ec5f5888f65f2e6a28a71ed7d49335d104b59f027e025562653069b`。
- [x] audit-log before：分别审计 `preflight-01.log` 与 `before.log` → `AUDITED: 65 declared tests, before, 0 ignored`；冻结日志不被覆盖。
- [x] 独立 commit：T001 仅含 spec、runner、证据、acceptance 与 tasks 勾选；产品源保持基线。

## T002：归位与 after

- [x] write：`python3 -I -B specs/084-ui-config/scripts/checks.py write` → `VERIFIED: before`、`WROTE: parent and child from manifest`；只从冻结 manifest 写出父/子全文。
- [x] verify：`python3 -I -B specs/084-ui-config/scripts/checks.py verify` → `VERIFIED: after`；父/子 SHA-256 分别为 `c73467e797987d881e2cbb72aed6349bc4af43c3c5ae0f3d062d860f69ce0bb5`、`f5fa74828168e413bc911055ad9bf5ac90eeeb538bd4bf2df158bfeaf21c80a7`，与 manifest 的 `expected_parent`/`expected_child` 逐字节一致；578 个固定文件无漂移；父文件 1574 行，子文件 220 行。
- [x] after：`python3 -I -B specs/084-ui-config/scripts/checks.py after specs/084-ui-config/evidence/after.log` → exit 0；`running 65 tests`；`65 passed; 0 failed; 0 ignored`；父 45 + `ui_recorder::config::tests` 4 + tree_walker 3 + scroll 13；4 项配置测试全名多 `config::` 前缀，其余 61 项同名；日志 SHA-256 `0098c517c04923d63b2c6bbd6930e40d0d22ca1acabd0ff0c0f8253c8e691da3`。
- [x] audit-log after：`audit-log after after.log` → `AUDITED: 65 declared tests, after, 0 ignored`；复审计 before 仍通过。
- [x] git diff --check / status 范围：`git diff --check -- crates/screenpipe-engine/src/ui_recorder.rs crates/screenpipe-engine/src/ui_recorder/config.rs` → exit 0；`git status --porcelain -uall` 恰为 ` M crates/screenpipe-engine/src/ui_recorder.rs`、`?? crates/screenpipe-engine/src/ui_recorder/config.rs` 与 `?? specs/084-ui-config/evidence/after.log`（后者随本 Task 提交）。
- [x] 独立 commit：本 Task 唯一提交，含产品两路径、成功 after 证据与 acceptance/tasks 更新；T002 哈希由集成记录补记。

after 成功轮次编译仅含既有警告（与本片无关）；无 error。65 项测试中父 `tests` 10 项、`config::tests` 4 项、`tree_walker::tests` 3 项、`event_batch_tests` 15 项、`capture_trigger_kind_tests` 20 项、scroll 13 项。父产品 diff 为 4 insertions / 208 deletions（配置区 153 行 + 4 项测试 54 行 + import 收缩），新子文件 220 行。

## 未运行

- 真实 engine/App、真实采集权限与 a11y 提取、真实数据库/录制/凭据、Windows/Linux 默认差异、性能/RSS、打包与完整隐私链。
- C187 顶层与 039 不因本片关闭。