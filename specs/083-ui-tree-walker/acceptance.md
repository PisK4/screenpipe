# 083 Acceptance：UI tree walker 指标职责归位

状态：T001/T002 完成，待集成。本文件只记录本局部切片的真实命令、结果与边界，不替代 039/C187 整体验收。

## 环境与基线

- 基线：`18d125954b0c7969acaaad0840c60732fd426334`（本地 `Master-2`），源 blob `a6d7d8481bbf094cabdd6c953718b7664c985b6f`。
- 分支/worktree：`feature/refactor-083-ui-tree-walker` / `.claude/worktrees/feature+ui-tree-walker`。
- 工具链：stable rustc/cargo 1.98。
- 测试命令：`cargo test --offline --locked -p screenpipe-engine --lib ui_recorder:: -- --test-threads=1`。
- 隔离：Seatbelt 禁全部网络，仅放行本地 sccache `localhost:4229`；临时 `HOME`/`TMPDIR`/data 固定为 `/tmp/screenpipe-083-sandbox` 并在每次运行前清空；真实 HOME 只读白名单、Keychains 拒绝；`ORT_LIB_PATH` 指本机 ONNX Runtime 缓存；复用既有 target/cache。
- 冻结/测试时产品路径 diff 为空；本 Task 的未提交内容仅限 `specs/083-ui-tree-walker/`。

## 一致性分析（只读，无阻断）

- 迁移前 65 = 父 52（15 event_batch + 20 trigger + 17 tests）+ scroll 13；迁移后 65 = 父 49（15 + 20 + 14）+ `ui_recorder::tree_walker::tests` 3 + scroll 13。3 条 moved 只加 `tree_walker::` 前缀，`names.json` 冻结 before/after 映射；spec/plan/tasks/runner 四处一致。
- 生产区 196-396 的 4 个 `pub` 名经父单行 `pub use` 保持 `crate::ui_recorder::*` 路径；`event_driven_capture.rs` 与 `routes/health.rs` 不进入产品 diff，其哈希在固定文件集合中。子模块零 `pub(super)`/`pub(crate)`，无新增公共名、依赖、caller 或测试断言变更。
- 无 [NEEDS CLARIFICATION]、无重复需求、无未覆盖 FR。T001/T002 串行依赖成立。
- 冻结前在 worktree 做一次未留证据的演练（写 expected 产品、跑同 after 合同、`git checkout` 恢复源并删子文件）；演练输出 `REHEARSAL OK`，恢复后源 SHA-256 仍为 `f75ba7e2…`、产品路径 status 为空。演练日志只写 `/tmp/screenpipe-083-rehearsal.out`，不进入证据。

## T001：合同与 before

- [x] self-check：`python3 -I -B specs/083-ui-tree-walker/scripts/checks.py self-check` → `SELF-CHECK: reversible source, 52 parent + 13 scroll = 65 declared tests ..., after = 49 + 3 tree_walker + 13 scroll, 3 mapped renames, no ignored, forged-output rejection passed`；runner SHA-256 `c825ff928d6aa6cc1843a03e42d345d10df9084dc80512e71d76f68a29256eaf`，与 manifest 一致。
- [x] preflight：`python3 -I -B specs/083-ui-tree-walker/scripts/checks.py preflight specs/083-ui-tree-walker/evidence/preflight-01.log` → exit 0；`running 65 tests`；`65 passed; 0 failed; 0 ignored`；日志 SHA-256 `ac07f0e03fbe423e65556bc7debd1b68d58f2aaedd89229fd19a094f82d5e3a6`。
- [x] freeze：`python3 -I -B specs/083-ui-tree-walker/scripts/checks.py freeze` → `FROZEN: tree walker cluster, 52 parent tests ... + 13 scroll tests, 65 runnable; after = 49 parent + 3 tree_walker + 13 scroll`；一次创建 `manifest.json`（SHA-256 `ab5eaeef1ece9b387048e3895ea66cad2577c887cabfd34952b21388b7255562`）与 `names.json`（SHA-256 `be6d4fd2e4eb7d077b3617c462b7ec58dd58bef7c43abece5808b8e6c68c0702`）；固定文件 562 个；`parent_lines=1778`、`child_lines=350`、`moved_tests=3`、`declared=65`、`runnable=65`、`ignored=0`。
- [x] before：`python3 -I -B specs/083-ui-tree-walker/scripts/checks.py before specs/083-ui-tree-walker/evidence/before.log` → exit 0；同 65 项声明、65 passed / 0 ignored / 0 failed；日志 SHA-256 `86183f335b5f2cdb5befea8e4a3e46f4b956717a65e970632c5440c80d76a9be`。
- [x] audit-log before：分别审计 `preflight-01.log` 与 `before.log` → `AUDITED: 65 declared tests, before, 0 ignored`；冻结日志不被覆盖。
- [x] 独立 commit：T001 仅含 spec、runner、证据、acceptance 与 tasks 勾选；产品源保持基线。

## T002：归位与 after

- [x] write：`python3 -I -B specs/083-ui-tree-walker/scripts/checks.py write` → `VERIFIED: before`、`WROTE: parent and child from manifest`；只从冻结 manifest 写出父/子全文。
- [x] verify：`python3 -I -B specs/083-ui-tree-walker/scripts/checks.py verify` → `VERIFIED: after`；父/子 SHA-256 分别为 `83171d55c5be40d0d4f8c5b42afa1ba62696864a0810e47ebc8a14d7f6811e11`、`111a709effee6903b2fb572d9c25b3f4f4f715ff07f820dc2d5618d114a184b8`，与 manifest 的 `expected_parent`/`expected_child` 逐字节一致；562 个固定文件无漂移；父文件 1778 行，子文件 350 行。
- [x] after：`python3 -I -B specs/083-ui-tree-walker/scripts/checks.py after specs/083-ui-tree-walker/evidence/after.log` → exit 0；`running 65 tests`；`65 passed; 0 failed; 0 ignored`；父 49 + `ui_recorder::tree_walker::tests` 3 + scroll 13；3 项 tree walker 测试全名多 `tree_walker::` 前缀，其余 62 项同名；日志 SHA-256 `c6b3515e4f8686dd63ae1e80d28ff59720a0a94ef7bb4db8bdc022a72f0902c9`。
- [x] audit-log after：`audit-log after after.log` → `AUDITED: 65 declared tests, after, 0 ignored`；复审计 before 仍通过。
- [x] git diff --check / status 范围：`git diff --check -- crates/screenpipe-engine/src/ui_recorder.rs crates/screenpipe-engine/src/ui_recorder/tree_walker.rs` → exit 0；`git status --porcelain -uall` 恰为 ` M crates/screenpipe-engine/src/ui_recorder.rs`、`?? crates/screenpipe-engine/src/ui_recorder/tree_walker.rs` 与 `?? specs/083-ui-tree-walker/evidence/after.log`（后者随本 Task 提交）。
- [x] 独立 commit：本 Task 唯一提交，含产品两路径、成功 after 证据与 acceptance/tasks 更新；T002 哈希由集成记录补记。

after 成功轮次编译仅含既有警告（与本片无关）；无 error。65 项测试中父 `tests` 14 项、`tree_walker::tests` 3 项、`event_batch_tests` 15 项、`capture_trigger_kind_tests` 20 项、scroll 13 项。

## 未运行

- 真实 engine/App、真实 AX 树遍历、真实 `/health` HTTP、真实数据库/录制/凭据、Windows/Linux、性能/RSS、打包与完整隐私链。
- C187 顶层与 039 不因本片关闭。