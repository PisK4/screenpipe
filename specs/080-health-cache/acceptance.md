# 080 Acceptance：健康缓存与降级快照职责归位

状态：T001/T002 完成，待集成与登记。本文件只记录本局部切片的真实命令、结果与边界，不替代 039/C175 整体验收。

## 环境与基线

- 基线：`84b605c265cda60603863c65fbcf3200b9cc9759`（本地 `Master-2`），源 blob `de162d11a8a8ac84d32e897d9f2a2af8e25a65c0`。
- 分支/worktree：`feature/refactor-080-health-cache` / `.claude/worktrees/feature+health-cache`。
- 工具链：stable rustc/cargo 1.98。
- 测试命令：`cargo test --offline --locked -p screenpipe-engine --lib routes::health:: -- --test-threads=1`。
- 隔离：Seatbelt 禁全部网络，仅放行本地 sccache `localhost:4229`；临时 `HOME`/`TMPDIR`/data 固定为 `/tmp/screenpipe-080-sandbox` 并在每次运行前清空；真实 HOME 只读白名单、Keychains 拒绝；`ORT_LIB_PATH` 指本机 ONNX Runtime 缓存；复用既有 target/cache。
- 冻结/测试时产品路径 diff 为空；本 Task 的未提交内容仅限 `specs/080-health-cache/`。

## 一致性分析（只读，无阻断）

- 59 声明 = 父 `routes::health::tests` 37 + `routes::health/vision.rs` 三模块 22；迁移前后全名完全不变，0 ignored。
- 两段生产区：A 337-411 行（`unix_now_secs`、`cached_health_or_refresh` 与行尾空行）、B 439-493 行（`degraded_response` 与行尾空行）；中间的 `health_check` handler、缓存静态实例与响应结构保留父文件。
- 2 处 `pub(super)`（`cached_health_or_refresh`、`degraded_response`）；`unix_now_secs` 保持私有；父热路径只经 `health_check` 与测试调用。
- 子 imports 只补 `serde_json::json`、`tokio::sync::{Mutex, RwLock}`、`super::{CaptureStatusInfo, HealthCheckResponse}`；父 `json!`/`RwLock`/`Mutex`/`warn!` 仍被静态实例、handler 与其余生产使用。
- 无新增公共名、依赖、caller 或测试断言变更；无 [NEEDS CLARIFICATION]、无重复需求、无未覆盖 FR。T001/T002 串行依赖成立。

## T001：合同与 before

- [x] self-check：`python3 -I -B specs/080-health-cache/scripts/checks.py self-check` → `SELF-CHECK: reversible source, 59 declared tests (37 health + 22 vision), no ignored, forged-output rejection passed`；runner SHA-256 `4f80a922c322e9b74ad4e345c8e431afe62bd68bc950a810a63db4fcc1d3d7b4`，与 manifest 一致。
- [x] preflight：`python3 -I -B specs/080-health-cache/scripts/checks.py preflight specs/080-health-cache/evidence/preflight-01.log` → exit 0；`running 59 tests`；`59 passed; 0 failed; 0 ignored; 1647 filtered out`；日志 SHA-256 `f30f3e4b6e7a9a39176a188cd575f5efb8d2f72539a14ea3612b6ba512c194eb`，与 manifest 的 `preflight_sha256` 一致。
- [x] freeze：`python3 -I -B specs/080-health-cache/scripts/checks.py freeze` → `FROZEN: health cache and degraded snapshot cluster, 37 parent tests (37 health + 22 vision), 59 runnable`；一次创建 `manifest.json`（SHA-256 `1bf093f870323aab09951691b70b0d2b7f137addbd09bc035ad8922221594825`）与 `names.json`（SHA-256 `b5486e826cb4c1279408b1872edbfb24b1c95cd4b6b326b515fca17530b345d5`）；固定文件 520 个；`declared=59`、`runnable=59`、`ignored=0`、`moved_tests=0`；`before` 全文 2643 行（SHA-256 `73ec3a0c0b6c8f0cd32248d451e8d464494d0c61dff23ee7f7f165d51f7e2e50`），预期父 2515 行（SHA-256 `9d3afd2b745245f1f740dd740b93d988acaebc1038960c2a1432df3ab4d38dcc`）/ 子 139 行（SHA-256 `ab8acc341ea9337b052e0df1236d59883cf210dda6f5f57f3588da88680c591b`）。
- [x] before：`python3 -I -B specs/080-health-cache/scripts/checks.py before specs/080-health-cache/evidence/before.log` → exit 0；同 59 项声明、59 passed / 0 ignored / 0 failed；日志 SHA-256 `3abe862cedcea2fd6ba2a6530faba20e9d7ac4c5ce8d5043c07563b6722e9d41`。
- [x] audit-log preflight/before：两次 `audit-log` 分别审计 `preflight-01.log` 与 `before.log` → `AUDITED: 59 declared tests, 0 ignored`；冻结日志不被覆盖。
- [x] 冻结前演练：在 worktree 内用一次未留证据的产品演练（写父/子、跑同 after 合同、`finally` 逐字节恢复基线并删子文件）验证 import/可见性可编译且 59 项结果正确；输出 `REHEARSE OK` / `RESTORED: True`，日志只写 `/tmp/screenpipe-080-rehearse.log`，未进入证据；恢复后源 blob 仍为 `de162d11a…`、产品路径 status 为空。

## T002：归位与 after

- [x] write：`python3 -I -B specs/080-health-cache/scripts/checks.py write` → `VERIFIED: before`、`WROTE: parent and child from manifest`；只从冻结 manifest 写出父/子全文。
- [x] verify：`python3 -I -B specs/080-health-cache/scripts/checks.py verify` → `VERIFIED: after`；父/子 SHA-256 分别为 `9d3afd2b745245f1f740dd740b93d988acaebc1038960c2a1432df3ab4d38dcc`、`ab8acc341ea9337b052e0df1236d59883cf210dda6f5f57f3588da88680c591b`，blob 为 `6111036464ce84b9c0bce7588f5d8e4f96c63b94`、`66296e8b651b26ab2f86839a768009eb15d0e27e`，与 manifest 的 `expected_parent`/`expected_child` 逐字节一致；520 个固定文件无漂移；父文件 2515 行，子文件 139 行。
- [x] after：`python3 -I -B specs/080-health-cache/scripts/checks.py after specs/080-health-cache/evidence/after.log` → exit 0；`running 59 tests`；`59 passed; 0 failed; 0 ignored; 1647 filtered out`；59 项全名与 before 完全相同；日志 SHA-256 `aff39557e0994417285303e7091f82547d4f1406da67906e31a2a9c656c6f846`。
- [x] audit-log after/before：`audit-log after.log` → `AUDITED: 59 declared tests, 0 ignored`；复审计 `before.log` → `AUDITED: 59 declared tests, 0 ignored`。
- [x] git diff --check / status 范围：`git diff --check` → exit 0；`git status --porcelain -uall -- crates apps packages vendor` 恰为 ` M crates/screenpipe-engine/src/routes/health.rs` 与 `?? crates/screenpipe-engine/src/routes/health/cache.rs`；父 diffstat `2 insertions(+), 130 deletions(-)`。
- [x] 独立 commit：本 Task 唯一提交，含产品两路径、成功 after 证据与 acceptance/tasks 更新；T002 哈希由集成记录补记。

## 未运行

- 真实 engine/App、真实 `/health` HTTP/超时/并发轮询、真实采集/权限/显示/休眠/数据库、Windows/Linux、性能/RSS、打包安装与完整隐私链。
- C175 顶层与 039 不因本片关闭。