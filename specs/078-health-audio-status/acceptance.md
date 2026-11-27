# 078 Acceptance：音频捕获状态分类职责归位

状态：T001 完成，T002 待执行。本文件只记录本局部切片的真实命令、结果与边界，不替代 039/C175 整体验收。

## 环境与基线

- 基线：`018edec7513176191140c98b07baa8796ed5e71e`（本地 `Master-2`），源 blob `bc3fb260931be23a9c8d5d8ba079217cb302bd7e`。
- 分支/worktree：`feature/refactor-078-health-audio-status` / `.claude/worktrees/feature+health-audio-status`。
- 工具链：stable rustc/cargo 1.98。
- 测试命令：`cargo test --offline --locked -p screenpipe-engine --lib routes::health:: -- --test-threads=1`。
- 隔离：Seatbelt 禁全部网络，仅放行本地 sccache `localhost:4229`（服务器在沙箱外启动）；临时 `HOME`/`TMPDIR`/data 固定为 `/tmp/screenpipe-078-sandbox` 并在每次运行前清空；真实 HOME 只读白名单、Keychains 拒绝；`ORT_LIB_PATH` 指本机 ONNX Runtime 缓存；复用既有 target/cache。
- 冻结/测试时产品路径 diff 为空；本 Task 的未提交内容仅限 `specs/078-health-audio-status/`。

## 一致性分析（只读，无阻断）

- 59 声明 = 父 `routes::health::tests` 37 + `routes::health/vision.rs` 三模块 22；迁移前后全名完全不变，0 ignored；spec/plan/tasks/runner 四处一致。
- 12 个 `pub(super)`（8 函数 + 1 struct + 2 字段 + 1 常量）与父 handler/测试的引用逐项对应；两个父常量与 `CaptureStatusInfo` 留在父文件，子模块经 `super` 引用。
- 父 import 收窄只删 `AudioCaptureMode`（生产唯一使用随簇迁出），测试模块显式补回；`HashMap` 父生产/测试仍用，保留。
- 无新增公共名、依赖、caller 或测试断言变更；无 [NEEDS CLARIFICATION]、无重复需求、无未覆盖 FR。T001/T002 串行依赖成立。

## T001：合同与 before

- [x] self-check：`python3 -I -B specs/078-health-audio-status/scripts/checks.py self-check` → `SELF-CHECK: reversible source, 59 declared parent tests (37 health + 22 vision), no ignored, forged-output rejection passed`；runner SHA-256 `a141dffd39935ebc798319bf21f23cd7feb13ee913cf8fac8e2a2d4f62dff935`，与 manifest 一致。
- [x] preflight：`python3 -I -B specs/078-health-audio-status/scripts/checks.py preflight specs/078-health-audio-status/evidence/preflight-01.log` → exit 0；`running 59 tests`；`59 passed; 0 failed; 0 ignored`；日志 SHA-256 `3b61e094627be774761b08ebbf67b6b821a45047348bf8305b6a30ab097eb5c7`。
- [x] freeze：`python3 -I -B specs/078-health-audio-status/scripts/checks.py freeze` → `FROZEN: audio status production cluster, 59 parent tests (37 health + 22 vision), 59 runnable`；一次创建 `manifest.json`（SHA-256 `346f78e46934a145e5bdf0b6e40a777a6fa8ed64447377ffe2643a430e450135`）与 `names.json`（SHA-256 `38e877cc592d63348b46af289af2de878bf23843463718d6a666c3a81798d69c`）；固定文件 492 个；`parent=37`、`vision=22`、`declared=59`、`runnable=59`、`ignored=0`、`moved_tests=0`；预期父 2643 行 / 子 319 行。
- [x] before：`python3 -I -B specs/078-health-audio-status/scripts/checks.py before specs/078-health-audio-status/evidence/before.log` → exit 0；同 59 项声明、59 passed / 0 ignored / 0 failed；日志 SHA-256 `98f95596fc706d9641347efd30775b4e3fea5aeb3e3ae6bbf8abcddb5b2a5775`。
- [x] audit-log preflight/before：两次 `audit-log` 分别审计 `preflight-01.log` 与 `before.log` → `AUDITED: 59 declared tests, 0 ignored`；冻结日志不被覆盖。
- [x] 冻结前演练：在 worktree 内用一次未留证据的 `expected` 产品演练（写父/子、跑同 after 合同、`finally` 逐字节恢复基线并删子文件）验证 import/可见性可编译且 59 项结果正确；日志只写 `/tmp/078-rehearse.log`，未进入证据；恢复后源 blob 仍为 `bc3fb260…`、产品路径 status 为空。

## T002：归位与 after

- [x] write：`python3 -I -B specs/078-health-audio-status/scripts/checks.py write` → `VERIFIED: before`、`WROTE: parent and child from manifest`；只从冻结 manifest 写出父/子全文。
- [x] verify：`python3 -I -B specs/078-health-audio-status/scripts/checks.py verify` → `VERIFIED: after`；父/子 SHA-256 分别为 `73ec3a0c0b6c8f0cd32248d451e8d464494d0c61dff23ee7f7f165d51f7e2e50`、`525ebb4ad8cb314b92ea2f4896ba1a6b47cf65435ef5580250231ed8e8af125a`，blob 为 `de162d11a8a8ac84d32e897d9f2a2af8e25a65c0`、`20079046965e0b07729dffbabb414422bdab4c93`，与 manifest 的 `expected_parent`/`expected_child` 逐字节一致；492 个固定文件无漂移；父文件 2643 行，子文件 319 行。
- [x] after：`python3 -I -B specs/078-health-audio-status/scripts/checks.py after specs/078-health-audio-status/evidence/after.log` → exit 0；cargo 重新编译 `screenpipe-engine`（51.94s）；`running 59 tests`；`59 passed; 0 failed; 0 ignored`；59 项全名与 before 完全相同；日志 SHA-256 `6a538c88061ab6908e041e42993f6f04a704c40301b55f3f69e3e7270b290533`。
- [x] audit-log after/before：`audit-log after.log` → `AUDITED: 59 declared tests, 0 ignored`；复审计 `before.log` → `AUDITED: 59 declared tests, 0 ignored`。
- [x] git diff --check / status 范围：`git diff --check 018edec75… -- crates/screenpipe-engine/src/routes/health.rs crates/screenpipe-engine/src/routes/health/audio_status.rs` → exit 0；`git status --porcelain -uall -- crates apps packages vendor` 恰为 ` M crates/screenpipe-engine/src/routes/health.rs` 与 `?? crates/screenpipe-engine/src/routes/health/audio_status.rs`。
- [x] 独立 commit：本 Task 唯一提交，含产品两路径、成功 after 证据与 acceptance/tasks 更新；T002 哈希由集成记录补记。

成功轮次编译警告与 preflight 相同（`model_labels` 未用、`BoundsResponse`/`ElementState` 未用、一个可变绑定等既有项），无新增警告、无 error。after 的 59 项测试仍全部属于 `routes::health::tests` 与 `routes::health::vision::*`，父文件保留测试模块。

## 未运行

- 真实 engine/App、真实 HTTP `/health`、运行时 `/openapi.json`、真实音频设备/数据库/录制/凭据、Windows/Linux、性能/RSS、打包与完整隐私链。
- C175 顶层与 039 不因本片关闭。