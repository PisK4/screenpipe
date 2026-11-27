# 079 Acceptance：UI 事件即时触发判定职责归位

状态：T001/T002 完成，待集成与登记。本文件只记录本局部切片的真实命令、结果与边界，不替代 039/C187 整体验收。

## 环境与基线

- 基线：`b159f590631d72ba1ba8820f490dd35e833139b9`（本地 `Master-2`），源 blob `d13b73a0309eb5c12f3ea8e5dce15ae8e99e50cd`。
- 分支/worktree：`feature/refactor-079-ui-recorder-trigger` / `.claude/worktrees/feature+ui-recorder-trigger`。
- 工具链：stable rustc/cargo 1.98。
- 测试命令：`cargo test --offline --locked -p screenpipe-engine --lib ui_recorder:: -- --test-threads=1`。
- 隔离：Seatbelt 禁全部网络，仅放行本地 sccache `localhost:4229`；临时 `HOME`/`TMPDIR`/data 固定为 `/tmp/screenpipe-079-sandbox` 并在每次运行前清空；真实 HOME 只读白名单、Keychains 拒绝；`ORT_LIB_PATH` 指本机 ONNX Runtime 缓存；复用既有 target/cache。
- 冻结/测试时产品路径 diff 为空；本 Task 的未提交内容仅限 `specs/079-ui-recorder-trigger/`。

## 一致性分析（只读，无阻断）

- 65 声明 = 父 `ui_recorder` 三模块 52（`event_batch_tests` 15 + `capture_trigger_kind_tests` 20 + `tests` 17）+ 076 已迁出 `ui_recorder::scroll_burst::scroll_burst_tests` 13；`ui_recorder::` 过滤集合整体计数，迁移前后全名完全不变，0 ignored。
- 迁出块只有 `TriggerGates` 文档与 struct、`event_target_point`、`capture_trigger_kind_with_ignored` 文档与函数；紧跟其后的 `#[cfg(test)] fn capture_trigger_kind` 与测试模块留在父文件。
- 2 处 `pub(super)`（`TriggerGates`、`capture_trigger_kind_with_ignored`）；`event_target_point` 保持私有；父热循环调用点 845/940 与参数顺序不变。
- 子 imports 只补 `use screenpipe_db::InsertUiEvent;`；父 `WindowPattern`/`window_pattern`/`InsertUiEvent`/`ScrollBurstTracker` import 保留。
- 迁出文档的 `[`ScrollBurstTracker`]` 机械改为 `[`ScrollBurstTracker`](super::scroll_burst::ScrollBurstTracker)`，文案不变。
- 无新增公共名、依赖、caller 或测试断言变更；无 [NEEDS CLARIFICATION]、无重复需求、无未覆盖 FR。T001/T002 串行依赖成立。

## T001：合同与 before

- [x] self-check：`python3 -I -B specs/079-ui-recorder-trigger/scripts/checks.py self-check` → `SELF-CHECK: reversible source, 52 parent + 13 scroll = 65 declared tests (15 event_batch + 20 trigger + 17 other), no ignored, forged-output rejection passed`；runner SHA-256 `54907497898c40c164259a5da0041f12d15a72e2e1aeb4200d640f1f11230ff3`，与 manifest 一致。
- [x] preflight：`python3 -I -B specs/079-ui-recorder-trigger/scripts/checks.py preflight specs/079-ui-recorder-trigger/evidence/preflight-01.log` → exit 0；`running 65 tests`；`65 passed; 0 failed; 0 ignored; 1641 filtered out`；日志 SHA-256 `a92d5252129bec4da0cc64177b9422f72b40ac1d07e13a1fdbf4d96fb13520bc`，与 manifest 的 `preflight_sha256` 一致。
- [x] freeze：`python3 -I -B specs/079-ui-recorder-trigger/scripts/checks.py freeze` → `FROZEN: immediate trigger production cluster, 52 parent tests (15 event_batch + 20 trigger + 17 other) + 13 scroll tests, 65 runnable`；一次创建 `manifest.json`（SHA-256 `3b5a01e9fe89091e7f9c6af64999a3657acc3ae346fdd7e55a8e137825525db8`）与 `names.json`（SHA-256 `287bf1f8103b46787f2294a3961e097a91a72b958a02c584827a25dbae470dc9`）；固定文件 506 个；`declared=65`、`runnable=65`、`ignored=0`、`moved_tests=0`；`before` 全文 2404 行（SHA-256 `1d78b8b3f9e3ab0f924fb0ed20f65175fcae0ea5204569e344aea3fe4c3af08b`），预期父 2337 行（SHA-256 `7c724e0090d0e73aaa8a1b5c5d7448ca2be9441db288ea28eac2957eab0bd77a`）/ 子 76 行（SHA-256 `1a1b4fd0898569e8381d91190001c552a2f6c77add877bfa33a328aaa3bd9ee9`）。
- [x] before：`python3 -I -B specs/079-ui-recorder-trigger/scripts/checks.py before specs/079-ui-recorder-trigger/evidence/before.log` → exit 0；同 65 项声明、65 passed / 0 ignored / 0 failed；日志 SHA-256 `749beba2c0cf47a43c5515b448cadd6d465f25f65d5e58bdacf1da22f071c348`。
- [x] audit-log preflight/before：两次 `audit-log` 分别审计 `preflight-01.log` 与 `before.log` → `AUDITED: 65 declared tests, 0 ignored`；冻结日志不被覆盖。
- [x] 冻结前演练：在 worktree 内用一次未留证据的产品演练（写父/子、跑同 after 合同、`finally` 逐字节恢复基线并删子文件）验证 import/可见性可编译且 65 项结果正确；输出 `REHEARSE OK` / `RESTORED: True`，未进入证据；恢复后源 blob 仍为 `d13b73a…`、产品路径 status 为空。

## T002：归位与 after

- [x] write：`python3 -I -B specs/079-ui-recorder-trigger/scripts/checks.py write` → `VERIFIED: before`、`WROTE: parent and child from manifest`；只从冻结 manifest 写出父/子全文。
- [x] verify：`python3 -I -B specs/079-ui-recorder-trigger/scripts/checks.py verify` → `VERIFIED: after`；父/子 SHA-256 分别为 `7c724e0090d0e73aaa8a1b5c5d7448ca2be9441db288ea28eac2957eab0bd77a`、`1a1b4fd0898569e8381d91190001c552a2f6c77add877bfa33a328aaa3bd9ee9`，blob 为 `682bf92274d1ab7b1ff1b5f1bf6715146935a7e7`、`372298c5ce63c2a24d95881fad0dcc2cedc90a70`，与 manifest 的 `expected_parent`/`expected_child` 逐字节一致；506 个固定文件无漂移；父文件 2337 行，子文件 76 行。
- [x] after：`python3 -I -B specs/079-ui-recorder-trigger/scripts/checks.py after specs/079-ui-recorder-trigger/evidence/after.log` → exit 0；`running 65 tests`；`65 passed; 0 failed; 0 ignored; 1641 filtered out`；65 项全名与 before 完全相同；日志 SHA-256 `063618c3fab792792bcee84f3bdb0e7c1d57ab88792d80f23cd136f53668a3de`。
- [x] audit-log after/before：`audit-log after.log` → `AUDITED: 65 declared tests, 0 ignored`；复审计 `before.log` → `AUDITED: 65 declared tests, 0 ignored`。
- [x] git diff --check / status 范围：`git diff --check` → exit 0；`git status --porcelain -uall -- crates apps packages vendor` 恰为 ` M crates/screenpipe-engine/src/ui_recorder.rs` 与 `?? crates/screenpipe-engine/src/ui_recorder/trigger.rs`；父 diffstat `3 insertions(+), 70 deletions(-)`。
- [x] 独立 commit：本 Task 唯一提交，含产品两路径、成功 after 证据与 acceptance/tasks 更新；T002 哈希由集成记录补记。

## 未运行

- 真实 engine/App、真实 UI 事件/截图/滚动/焦点/剪贴板/按键、真实数据库/录制/凭据、Windows/Linux、性能/RSS、打包与完整隐私链。
- C187 顶层与 039 不因本片关闭。