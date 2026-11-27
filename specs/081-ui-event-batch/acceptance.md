# 081 Acceptance：UI 事件批容器职责归位

状态：T001/T002 完成，待集成与登记。本文件只记录本局部切片的真实命令、结果与边界，不替代 039/C187 整体验收。

## 环境与基线

- 基线：`33e944e08cb1c9c7ae0d53403736501d6a3e69a0`（本地 `Master-2`），源 blob `682bf92274d1ab7b1ff1b5f1bf6715146935a7e7`。
- 分支/worktree：`feature/refactor-081-ui-event-batch` / `.claude/worktrees/feature+ui-event-batch`。
- 工具链：stable rustc/cargo 1.98。
- 测试命令：`cargo test --offline --locked -p screenpipe-engine --lib ui_recorder:: -- --test-threads=1`。
- 隔离：Seatbelt 禁全部网络，仅放行本地 sccache `localhost:4229`；临时 `HOME`/`TMPDIR`/data 固定为 `/tmp/screenpipe-081-sandbox` 并在每次运行前清空；真实 HOME 只读白名单、Keychains 拒绝；`ORT_LIB_PATH` 指本机 ONNX Runtime 缓存；复用既有 target/cache。
- 冻结/测试时产品路径 diff 为空；本 Task 的未提交内容仅限 `specs/081-ui-event-batch/`。

## 一致性分析（只读，无阻断）

- 65 声明 = 父 52（`event_batch_tests` 15 + `capture_trigger_kind_tests` 20 + `tests` 17）+ `ui_recorder/scroll_burst.rs` 的 `scroll_burst_tests` 13；迁移前后全名完全不变，0 ignored。
- 两段生产区：A 38-162 行（`EventBatch` 文档/struct/impl 与 5 个合并 helper、行尾空行）、B 1138-1151 行（`cap_retained_batch` 文档与函数、行尾空行）；中间的热循环、flush、滚动 burst、触发判定保留父文件。
- 11 处 `pub(super)`：`EventBatch`、`events`/`correlation_ids` 两字段、7 个方法与 `cap_retained_batch`；5 个合并 helper 保持私有。
- 子 imports 补 `screenpipe_db::InsertUiEvent` 与 `crate::frame_linker::CorrelationId`；父 `frame_linker` import 收缩为仅 `EventPersisted`，避免迁移后 unused import。
- 无新增公共名、依赖、caller 或测试断言变更；无 [NEEDS CLARIFICATION]、无重复需求、无未覆盖 FR。T001/T002 串行依赖成立。

## T001：合同与 before

- [x] self-check：`python3 -I -B specs/081-ui-event-batch/scripts/checks.py self-check` → `SELF-CHECK: reversible source, 52 parent + 13 scroll = 65 declared tests (15 event_batch + 20 trigger + 17 other), no ignored, forged-output rejection passed`；runner SHA-256 `7952adcc67325794b05470d1dc5bd677260c22ab0287f52d4c5bece93ac3ec5b`，与 manifest 一致。
- [x] preflight：`python3 -I -B specs/081-ui-event-batch/scripts/checks.py preflight specs/081-ui-event-batch/evidence/preflight-01.log` → exit 0；`running 65 tests`；`65 passed; 0 failed; 0 ignored; 1641 filtered out`；日志 SHA-256 `eaa8393ec23919cbce61a3371d6d29e0e2fd6cdfa44bcf08b33297b6de6ffcdc`，与 manifest 的 `preflight_sha256` 一致。
- [x] freeze：`python3 -I -B specs/081-ui-event-batch/scripts/checks.py freeze` → `FROZEN: event batch container, 52 parent tests (15 event_batch + 20 trigger + 17 other) + 13 scroll tests, 65 runnable`；一次创建 `manifest.json`（SHA-256 `37e0a0ee33c958c55812f1c91457c8a49f82fd71a9047d2f07443f777073a94a`）与 `names.json`（SHA-256 `287bf1f8103b46787f2294a3961e097a91a72b958a02c584827a25dbae470dc9`）；固定文件 534 个；`declared=65`、`runnable=65`、`ignored=0`、`moved_tests=0`；`before` 全文 2337 行（SHA-256 `7c724e0090d0e73aaa8a1b5c5d7448ca2be9441db288ea28eac2957eab0bd77a`），预期父 2201 行（SHA-256 `f8b51dcb50ea5868e59f43bcf15950db7f5e54c3e15d4084197b19b4ff6cfcda`）/ 子 147 行（SHA-256 `c2627cbd962b01beb1c9b2b16f9002b735a786f002fd4366bcf8651095aecdd2`）。
- [x] before：`python3 -I -B specs/081-ui-event-batch/scripts/checks.py before specs/081-ui-event-batch/evidence/before.log` → exit 0；同 65 项声明、65 passed / 0 ignored / 0 failed；日志 SHA-256 `50e1aaf905e20cda4c206e561b8b77f9fef7af935d5250a1526a832b7c69c0e0`。
- [x] audit-log preflight/before：两次 `audit-log` 分别审计 `preflight-01.log` 与 `before.log` → `AUDITED: 65 declared tests, 0 ignored`；冻结日志不被覆盖。
- [x] 冻结前演练：在 worktree 内用一次未留证据的产品演练（写父/子、跑同 after 合同、随后 `git checkout` 源文件并删子文件）验证 import/可见性可编译且 65 项结果正确；输出 `REHEARSAL OK`，日志只写 `/tmp/screenpipe-081-rehearsal.log`，未进入证据；恢复后源 blob 仍为 `682bf922…`、产品路径 status 为空。

## T002：归位与 after

- [x] write：`python3 -I -B specs/081-ui-event-batch/scripts/checks.py write` → `VERIFIED: before`、`WROTE: parent and child from manifest`；只从冻结 manifest 写出父/子全文。
- [x] verify：`python3 -I -B specs/081-ui-event-batch/scripts/checks.py verify` → `VERIFIED: after`；父/子 SHA-256 分别为 `f8b51dcb50ea5868e59f43bcf15950db7f5e54c3e15d4084197b19b4ff6cfcda`、`c2627cbd962b01beb1c9b2b16f9002b735a786f002fd4366bcf8651095aecdd2`，blob 为 `fa9359df2cee796f2bf31d37d2cecabb802f68e0`、`2016cb2090a5b65d9dd92898e1257e72d00d3232`，与 manifest 的 `expected_parent`/`expected_child` 逐字节一致；534 个固定文件无漂移；父文件 2201 行，子文件 147 行。
- [x] after：`python3 -I -B specs/081-ui-event-batch/scripts/checks.py after specs/081-ui-event-batch/evidence/after.log` → exit 0；`running 65 tests`；`65 passed; 0 failed; 0 ignored; 1641 filtered out`；65 项全名与 before 完全相同；日志 SHA-256 `b7d647d1675ad4f0d5656b38949a31d8b42339b0a5c3d459d470e40d07a83d64`。
- [x] audit-log after/before：`audit-log after.log` → `AUDITED: 65 declared tests, 0 ignored`；复审计 `before.log` → `AUDITED: 65 declared tests, 0 ignored`。
- [x] git diff --check / status 范围：`git diff --check` → exit 0；`git status --porcelain -uall -- crates apps packages vendor` 恰为 ` M crates/screenpipe-engine/src/ui_recorder.rs` 与 `?? crates/screenpipe-engine/src/ui_recorder/event_batch.rs`；父 diffstat `4 insertions(+), 140 deletions(-)`（删两段 139 行、改 import 1 行；增接线 3 行、新 import 1 行）。
- [x] 独立 commit：本 Task 唯一提交，含产品两路径、成功 after 证据与 acceptance/tasks 更新；T002 哈希由集成记录补记。

## 未运行

- 真实 engine/App、真实 UI 事件/点击补充/截图/数据库写入、真实采集/权限/显示/休眠、Windows/Linux、性能/RSS、打包安装与完整隐私链。
- C187 顶层与 039 不因本片关闭。