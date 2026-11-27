# 077 Acceptance：元素响应构造与 outline/automation 文本视图职责归位

状态：T001 完成，T002 待执行。本文件只记录本局部切片的真实命令、结果与边界，不替代 039/C173 整体验收。

## 环境与基线

- 基线：`c2e52663a7d5cc0ee03b39333909329c3ded3ed6`（本地 `Master-2`），源 blob `9bba5bb8f523e69318116a908536507fa5a6061a`。
- 分支/worktree：`feature/refactor-077-elements-text-views` / `.claude/worktrees/feature+elements-text-views`。
- 工具链：stable rustc/cargo 1.98。
- 测试命令：`cargo test --offline --locked -p screenpipe-engine --lib routes::elements:: -- --test-threads=1`。
- 隔离：Seatbelt 禁全部网络，仅放行本地 sccache `localhost:4229`（服务器在沙箱外启动）；临时 `HOME`/`TMPDIR`/data 固定为 `/tmp/screenpipe-077-sandbox` 并在每次运行前清空；真实 HOME 只读白名单、Keychains 拒绝；`ORT_LIB_PATH` 指本机 ONNX Runtime 缓存；复用既有 target/cache。
- 冻结/测试时产品路径 diff 为空；本 Task 的未提交内容仅限 `specs/077-elements-text-views/`。

## 一致性分析（只读，无阻断）

- 26 声明 = 整测试模块（25 常规 + 1 ignored `dump_token_samples`）；迁移前属 `routes::elements::tests`，迁移后属 `routes::elements::element_views::tests`；spec/plan/tasks/runner 四处一致。
- 4 个 `pub(super)` helper（`wants_preferred`、`prefers_automation`、`elements_outline_response`、`automation_context_response`）与父 handler 2×2 次调用逐项对应；5 个 `pub(crate)` 类型与 2 个 `pub(crate)` 判定函数由父模块重导出，crate 内路径不变。
- 父 import 收窄只删 `sha2` 与 `Element`，并把 `Serialize` 收窄为 `Deserialize`；两个 handler、查询类型、`default_limit` 与 `FrameElementsQuery` 不动。
- 无新增公共名、依赖、caller 或测试断言变更；无 [NEEDS CLARIFICATION]、无重复需求、无未覆盖 FR。T001/T002 串行依赖成立。
- 冻结前在 worktree 做一次未留证据的演练（写 expected 产品、跑同 after 合同、逐字节恢复基线）；演练通过，恢复后源 blob 仍为 `9bba5bb8…`、产品路径 status 为空。演练未写入 `specs/` 证据，不作为合同依据。

## T001：合同与 before

- [x] self-check：`python3 specs/077-elements-text-views/scripts/checks.py self-check` → `SELF-CHECK: reversible source, 26 declared names (25 runnable + 1 ignored) and forged-output rejection passed`；runner SHA-256 `e039171a6b4c9812d2588e3f28db3d574fd98a566d2439b3dbdaf37c1df99382`，与 manifest 一致。
- [x] preflight：`python3 specs/077-elements-text-views/scripts/checks.py preflight specs/077-elements-text-views/evidence/preflight-01.log` → exit 0；`running 26 tests`；`25 passed; 0 failed; 1 ignored`；ignored 恰为 `routes::elements::tests::dump_token_samples`；日志 SHA-256 `3d54c0d346d821e3f0d306f95727f548dee6a1629aabbb601aaadb387a41606b`。
- [x] freeze：`python3 specs/077-elements-text-views/scripts/checks.py freeze` → `FROZEN: element view cluster, 26 moved tests, 25 runnable + 1 ignored`；一次创建 `manifest.json`（SHA-256 `4a1d9289367bd1ce5acbd102cf8bb6bc6df3c08f8148e87072f07101c3dc6056`）与 `names.json`（SHA-256 `1ee73b1f374fabaabcd2817ba49e0db9861b6917c8fa2cedee6b05e7becaf90a`）；固定文件 478 个；`moved=26`、`parent=0`、`declared=26`、`runnable=25`、`ignored=1`；预期父 255 行 / 子 1391 行。
- [x] before：`python3 specs/077-elements-text-views/scripts/checks.py before specs/077-elements-text-views/evidence/before.log` → exit 0；同 26 项声明、25 passed / 1 ignored / 0 failed；日志 SHA-256 `68cf8649471e6c8ac0d75d4a5f1d064058d5226d5bd5abe4641b8f37924d47b4`。
- [x] audit-log preflight/before：两次 `audit-log before` 分别审计 `preflight-01.log` 与 `before.log` → `AUDITED: 26 declared tests, 1 ignored (before)`；冻结日志不被覆盖。
- [x] 独立 commit：T001 仅含 spec、runner、证据、acceptance 与 tasks 勾选；产品源保持基线。

## T002：归位与 after

- [x] write：`python3 -I -B specs/077-elements-text-views/scripts/checks.py write` → `VERIFIED: before`、`WROTE: parent and child from manifest`；只从冻结 manifest 写出父/子全文。
- [x] verify：`python3 -I -B specs/077-elements-text-views/scripts/checks.py verify` → `VERIFIED: after`；父/子 SHA-256 分别为 `11f5ff023fa97c8ab59e24b58b95202996feeb16ff846fb63dd4984be5e4953c`、`c8806baf10d8b5c908cc1317ac8ae09054c8b82462f630de9b72bbd30b989eaa`，与 manifest 的 `expected_parent`/`expected_child` 逐字节一致；478 个固定文件无漂移；父文件 255 行，子文件 1391 行。
- [x] after：`python3 -I -B specs/077-elements-text-views/scripts/checks.py after specs/077-elements-text-views/evidence/after.log` → exit 0；`running 26 tests`；`25 passed; 0 failed; 1 ignored`；26 项全名均多 `element_views::` 前缀，ignored 恰为 `routes::elements::element_views::tests::dump_token_samples`；日志 SHA-256 `1fd9b87f9fe68f5cfab4bcbfbfdaaf43f53fdab9c6e464a65fa2db4c42440fe2`。
- [x] audit-log after/before：`audit-log after after.log` → `AUDITED: 26 declared tests, 1 ignored (after)`；复审计 `before.log` → `AUDITED: 26 declared tests, 1 ignored (before)`。
- [x] git diff --check / status 范围：`git diff --check c2e52663a7d5cc0ee03b39333909329c3ded3ed6 -- crates/screenpipe-engine/src/routes/elements.rs crates/screenpipe-engine/src/routes/elements/element_views.rs` → exit 0；`git status --porcelain -uall -- crates apps packages vendor` 恰为 ` M crates/screenpipe-engine/src/routes/elements.rs` 与 `?? crates/screenpipe-engine/src/routes/elements/element_views.rs`。
- [x] 独立 commit：本 Task 唯一提交，含产品两路径、成功 after 证据与 acceptance/tasks 更新；T002 哈希由集成记录补记。

成功轮次编译仅含既有警告（与本片无关）；无 error。after 的 26 项测试全部位于 `routes::elements::element_views::tests`，父文件不再保留测试模块。

## 未运行

- 真实 engine/App、真实 HTTP `/elements`、运行时 `/openapi.json`、真实数据库/录制/凭据、Windows/Linux、性能/RSS、打包与完整隐私链。
- ignored 的 `dump_token_samples` token harness 未运行。
- C173 顶层与 039 不因本片关闭。