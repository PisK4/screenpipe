# 082 Acceptance：UI 事件批量写入职责归位

状态：T001/T002 完成，待集成与登记。本文件只记录本局部切片的真实命令、结果与边界，不替代 039/C187 整体验收。

## 环境与基线

- 基线：`8b3156a5d098367d897e9fa8bceb6a5e24437694`（本地 `Master-2`），源 blob `fa9359df2cee796f2bf31d37d2cecabb802f68e0`。
- 分支/worktree：`feature/refactor-082-ui-flush` / `.claude/worktrees/feature+ui-flush`。
- 工具链：stable rustc/cargo 1.98。
- 测试命令：`cargo test --offline --locked -p screenpipe-engine --lib ui_recorder:: -- --test-threads=1`。
- 隔离：Seatbelt 禁全部网络，仅放行本地 sccache `localhost:4229`；临时 `HOME`/`TMPDIR`/data 固定为 `/tmp/screenpipe-082-sandbox` 并在每次运行前清空；真实 HOME 只读白名单、Keychains 拒绝；`ORT_LIB_PATH` 指本机 ONNX Runtime 缓存；复用既有 target/cache。
- 冻结/测试时产品路径 diff 为空；本 Task 的未提交内容仅限 `specs/082-ui-flush/`。

## 一致性分析（只读，无阻断）

- 65 声明 = 父 52（`event_batch_tests` 15 + `capture_trigger_kind_tests` 20 + `tests` 17）+ `ui_recorder/scroll_burst.rs` 的 `scroll_burst_tests` 13；迁移前后全名完全不变，0 ignored。
- 迁移区为 `flush_batch` 全文（1016-1103 行，88 行含行尾空行）：空批返回、成功清批/通知 linker、失败计数/保留批、retryable stall 分类与日志降噪。
- 2 处 `pub(super)`：`flush_batch` 与父 `record_ui_event_flush`（子模块唯一状态计数入口）。
- 父删除 `EventPersisted` import、从组合 import 移除 `LinkerMessage`；`LinkerSender`/`next_correlation_id` 仍被父使用。
- 无新增公共名、依赖、caller 或测试断言变更；无 [NEEDS CLARIFICATION]、无重复需求、无未覆盖 FR。T001/T002 串行依赖成立。

## T001：合同与 before

- [x] self-check：`python3 -I -B specs/082-ui-flush/scripts/checks.py self-check` → `SELF-CHECK: reversible source, 52 parent + 13 scroll = 65 declared tests (15 event_batch + 20 trigger + 17 other), no ignored, forged-output rejection passed`；runner SHA-256 `110a59eca021dfbebaf799f57ab7dee09662b9fddc1628820be3a737c1bb94cb`，与 manifest 一致。
- [x] preflight：`python3 -I -B specs/082-ui-flush/scripts/checks.py preflight specs/082-ui-flush/evidence/preflight-01.log` → exit 0；`running 65 tests`；`65 passed; 0 failed; 0 ignored; 1641 filtered out`；日志 SHA-256 `4ed5066ea58f1c945dbd551da3d3f14c39cd1ff6fab7d6a175926715b0a5bcb2`，与 manifest 的 `preflight_sha256` 一致。
- [x] freeze：`python3 -I -B specs/082-ui-flush/scripts/checks.py freeze` → `FROZEN: flush batch policy, 52 parent tests (15 event_batch + 20 trigger + 17 other) + 13 scroll tests, 65 runnable`；一次创建 `manifest.json`（SHA-256 `308c0418ed57dff16b183060aceb1dc4ff0b7c3d8c98ff405fa990ed674f0d1c`）与 `names.json`（SHA-256 `287bf1f8103b46787f2294a3961e097a91a72b958a02c584827a25dbae470dc9`）；固定文件 548 个；`declared=65`、`runnable=65`、`ignored=0`、`moved_tests=0`；`before` 全文 2201 行（SHA-256 `f8b51dcb50ea5868e59f43bcf15950db7f5e54c3e15d4084197b19b4ff6cfcda`），预期父 2115 行（SHA-256 `f75ba7e23594c71eb1cd4fdfbbef74bb6d045621b62159875ce124c002896d1e`）/ 子 102 行（SHA-256 `ccc31fd8d9881611901ca2a4e5c6c037d3afa5a4df5b1052db2e79cdd6df5afc`）。
- [x] before：`python3 -I -B specs/082-ui-flush/scripts/checks.py before specs/082-ui-flush/evidence/before.log` → exit 0；同 65 项声明、65 passed / 0 ignored / 0 failed；日志 SHA-256 `0b369885e8b0abd391a32e85cbf019e50617d6d7d4ae42e1613a7231cc57ffd4`。
- [x] audit-log preflight/before：两次 `audit-log` 分别审计 `preflight-01.log` 与 `before.log` → `AUDITED: 65 declared tests, 0 ignored`；冻结日志不被覆盖。
- [x] 冻结前演练：在 worktree 内用一次未留证据的产品演练（写父/子、跑同 after 合同、随后 `git checkout` 源文件并删子文件）验证 import/可见性可编译且 65 项结果正确；输出 `REHEARSAL OK`，日志只写 `/tmp/screenpipe-082-rehearsal.log`，未进入证据；恢复后源 blob 仍为 `fa9359df…`、产品路径 status 为空。

## T002：归位与 after

- [x] write：`python3 -I -B specs/082-ui-flush/scripts/checks.py write` → `VERIFIED: before`、`WROTE: parent and child from manifest`；只从冻结 manifest 写出父/子全文。
- [x] verify：`python3 -I -B specs/082-ui-flush/scripts/checks.py verify` → `VERIFIED: after`；父/子 SHA-256 分别为 `f75ba7e23594c71eb1cd4fdfbbef74bb6d045621b62159875ce124c002896d1e`、`ccc31fd8d9881611901ca2a4e5c6c037d3afa5a4df5b1052db2e79cdd6df5afc`，blob 为 `a6d7d8481bbf094cabdd6c953718b7664c985b6f`、`cebba272795cc5650c2a1b6889391040b0c12cf2`，与 manifest 的 `expected_parent`/`expected_child` 逐字节一致；548 个固定文件无漂移；父文件 2115 行，子文件 102 行。
- [x] after：`python3 -I -B specs/082-ui-flush/scripts/checks.py after specs/082-ui-flush/evidence/after.log` → exit 0；`running 65 tests`；`65 passed; 0 failed; 0 ignored; 1641 filtered out`；65 项全名与 before 完全相同；日志 SHA-256 `6bcb1bffaa493b3b86b92c66aad31982ffc729f08107e72131027b59a067c10b`。
- [x] audit-log after/before：`audit-log after.log` → `AUDITED: 65 declared tests, 0 ignored`；复审计 `before.log` → `AUDITED: 65 declared tests, 0 ignored`。
- [x] git diff --check / status 范围：`git diff --check` → exit 0；`git status --porcelain -uall -- crates apps packages vendor` 恰为 ` M crates/screenpipe-engine/src/ui_recorder.rs` 与 `?? crates/screenpipe-engine/src/ui_recorder/flush.rs`；父 diffstat `5 insertions(+), 91 deletions(-)`（删 88 行函数、两条 import 与旧可见性行；增接线 3 行、新 import 与 `pub(super)` 各 1 行）。
- [x] 独立 commit：本 Task 唯一提交，含产品两路径、成功 after 证据与 acceptance/tasks 更新；T002 哈希由集成记录补记。

## 未运行

- 真实 engine/App、真实 DB 停摆/写锁/checkpoint、真实 frame linker 通道压力、真实 UI 事件/截图/数据库写入、权限/显示/睡眠、Windows/Linux、性能/RSS、打包安装与完整隐私链。
- C187 顶层与 039 不因本片关闭。