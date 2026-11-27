# 076 Acceptance：滚动 burst 捕获节流职责归位

状态：T001 完成（含一次 runner 勘误），T002 待执行。本文件只记录本局部切片的真实命令、结果与边界，不替代 039/C187 整体验收。

## 环境与基线

- 基线：`0dd243dc67a9151651997874afb87bfb064ea37b`（本地 `Master-2`），源 blob `619ae987dfcc42aaa64b51d0d1411c7501140ed2`。
- 分支/worktree：`feature/refactor-076-ui-recorder-scroll-burst` / `.claude/worktrees/feature+ui-recorder-scroll-burst`。
- 工具链：stable rustc/cargo 1.98。
- 测试命令：`cargo test --offline --locked -p screenpipe-engine --lib ui_recorder:: -- --test-threads=1`。
- 隔离：Seatbelt 禁全部网络，仅放行本地 sccache `localhost:4229`（服务器在沙箱外启动）；临时 `HOME`/`TMPDIR`/data 固定为 `/tmp/screenpipe-076-sandbox` 并在每次运行前清空；真实 HOME 只读白名单、Keychains 拒绝；`ORT_LIB_PATH` 指本机 ONNX Runtime 缓存；复用既有 target/cache。
- 冻结/测试时产品路径 diff 为空；本 Task 的未提交内容仅限 `specs/076-ui-recorder-scroll-burst/`。

## 一致性分析（只读，无阻断）

- 65 声明 = 父 52（`event_batch_tests` 15 + `capture_trigger_kind_tests` 20 + `tests` 17）+ 子 13（`scroll_burst_tests` 12 + 移入 1）；spec/plan/tasks/runner 四处一致。
- 9 个 `pub(super)` 项与父侧 890/898/903/932/962/963/1074/1075/1697/1701/1710/1713/1737/1746/1749 的使用逐项对应；字段私有。
- 父模块需要 `__at` 变体供 3 项超时测试直接调用；`VecDeque` 在簇迁出后父模块不再使用，随导入收窄删除。
- 无新增公共名、依赖、caller 或测试断言变更；无 [NEEDS CLARIFICATION]、无重复需求、无未覆盖 FR。T001/T002 串行依赖成立。

## T001：合同与 before（勘误后有效轮次）

- [x] self-check：`python3 -I -B specs/076-ui-recorder-scroll-burst/scripts/checks.py self-check` → `SELF-CHECK: reversible source, 65 declared names (52 parent + 13 child, 0 ignored) and forged-output rejection passed`；runner SHA-256 `981a259b8d647b3a6c856f6dd0b44c911add49fa1c7dabf7c866d7d80faf84f0`，与 manifest 一致。
- [x] preflight：`python3 -I -B specs/076-ui-recorder-scroll-burst/scripts/checks.py preflight specs/076-ui-recorder-scroll-burst/evidence/preflight-01.log` → exit 0；`running 65 tests`；`65 passed; 0 failed; 0 ignored`；日志 SHA-256 `c221784c564cada28db14559c96b29ff3f5b3b8f9f7a6262d7e3939117de9858`。
- [x] freeze：`python3 -I -B specs/076-ui-recorder-scroll-burst/scripts/checks.py freeze` → `FROZEN: scroll burst cluster, 12 moved tests + 1 event_batch test + 52 parent tests = 65 declared (0 ignored)`；一次创建 `manifest.json`（SHA-256 `d0406270e5db7a061efc677f35d3850be8ec5834506a28d8e43832580c6a0072`）与 `names.json`（SHA-256 `087db420aff6846376241caf8ff6cf209c15877a099512abcd04ea5066328fda`）；固定文件 460 个；`moved=13`、`parent=52`、`declared=65`、`runnable=65`、`ignored=0`；预期父 2404 行 / 子 496 行。
- [x] before：`python3 -I -B specs/076-ui-recorder-scroll-burst/scripts/checks.py before specs/076-ui-recorder-scroll-burst/evidence/before.log` → exit 0；同 65 项声明、65 passed / 0 ignored / 0 failed；日志 SHA-256 `d9b6056527a5edc664f4a098b0cb3c2da3fa45d046176c75dce819c8342b7755`。
- [x] audit-log preflight/before：两次 `audit-log before` 分别审计 `preflight-01.log` 与 `before.log` → `AUDITED: 65 declared tests, 0 ignored (before)`；冻结日志不被覆盖。
- [x] 独立 commit：T001 初版仅含 spec、runner、证据、acceptance 与 tasks 勾选；产品源保持基线。勘误提交在 T002 前单独记录。

### 勘误记录（T002 首次 after 失败）

- 首次 `write`/`verify` 逐字节通过（父 2405 行 / 子 496 行），随后 `after` 编译失败：`E0425 cannot find function next_ui_event_recv_timeout_at` ×3（父 `event_batch_tests` 1528/1540/1558），并警告父 `use std::collections::VecDeque;` 未使用。
- 根因是冻结目标的两处缺陷：父 wiring 漏掉 `next_ui_event_recv_timeout_at`；`VecDeque` 只随 `ScrollBurstTracker` 使用，迁出后应从父 import 删除。
- 处理：失败 `after.log` 与勘误前的 `manifest.json`/`names.json`/`preflight-01.log`/`before.log` 原样移入 `evidence/superseded-01/`；修正 runner（父 use 增补 `_at`、删除父 `VecDeque` 并入可逆性、断言父无/子有该导入）与 spec/plan/investigation；从基线重新 self-check → preflight → freeze → before。旧证据未被改写，冻结合同名单未变（仍 65/52/13、0 ignored）。
- 勘误后有效证据即本节上方所列；`superseded-01/` 仅用于追溯首次失败，不作为合同依据。

## T002：归位与 after

- [x] write：`python3 -I -B specs/076-ui-recorder-scroll-burst/scripts/checks.py write` → `VERIFIED: before`、`WROTE: parent and child from manifest`；只从冻结 manifest 写出父/子全文。
- [x] verify：`python3 -I -B specs/076-ui-recorder-scroll-burst/scripts/checks.py verify` → `VERIFIED: after`；父/子 SHA-256 分别为 `1d78b8b3f9e3ab0f924fb0ed20f65175fcae0ea5204569e344aea3fe4c3af08b`、`8f19eade4ed29cb6e8444751f9bfdf111a0aa8bf2cf1f42eea175da03d133586`，与 manifest 的 `expected_parent`/`expected_child` 逐字节一致；460 个固定文件无漂移；父文件 2404 行，子文件 496 行。
- [x] after：`python3 -I -B specs/076-ui-recorder-scroll-burst/scripts/checks.py after specs/076-ui-recorder-scroll-burst/evidence/after.log` → exit 0；`running 65 tests`；`65 passed; 0 failed; 0 ignored`；13 项迁移测试全名多 `scroll_burst::` 前缀；日志 SHA-256 `b3114002392f80de31685df4e1c34066059369d74044b5f4b99b017e37b5659d`。
- [x] audit-log after/before：`audit-log after after.log` → `AUDITED: 65 declared tests, 0 ignored (after)`；复审计 `before.log` → `AUDITED: 65 declared tests, 0 ignored (before)`。
- [x] git diff --check / status 范围：`git diff --check 0dd243dc67a9151651997874afb87bfb064ea37b -- crates/screenpipe-engine/src/ui_recorder.rs crates/screenpipe-engine/src/ui_recorder/scroll_burst.rs` → exit 0；`git status --porcelain -uall -- crates apps packages vendor` 恰为 ` M crates/screenpipe-engine/src/ui_recorder.rs` 与 `?? crates/screenpipe-engine/src/ui_recorder/scroll_burst.rs`。
- [x] 独立 commit：本 Task 唯一提交，含产品两路径、成功 after 证据与 acceptance/tasks 更新；T002 哈希由集成记录补记。

成功轮次编译仅含既有警告（`screenpipe-core` 未使用导入、`cpal` build script、`screenpipe-redact` dead_code、`pipes_api.rs:845` unused_mut、`block` future-compat），与本片无关；无 error，无新的 `VecDeque` 未使用警告。after 的 13 项迁移测试全名多 `scroll_burst::`，其余 52 项父测试保持原路径。

## 未运行

- 真实 engine/App、真实录制/焦点/滚动事件、真实数据库写入、Windows/Linux、性能/RSS、打包与完整隐私链。
- C187 顶层与 039 不因本片关闭。