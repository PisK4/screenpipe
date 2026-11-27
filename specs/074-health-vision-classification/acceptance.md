# 074 Acceptance：vision 健康分类职责归位

状态：T001/T002 完成（T001 含一次 runner 勘误与重冻）。本文件只记录本局部切片的真实命令、结果与边界，不替代 039/C175 整体验收。

## 环境与基线

- 基线：`e697cd4b2c82504ccc96da8140691dae69318646`（本地 `Master-2`），源 blob `fd9bf29432bcd24708daa51216c29031b6c1abf8`。
- 分支/worktree：`feature/refactor-074-health-vision-classification`。
- 工具链：`rustc 1.98.0 (88d9e12ae 2026-08-18)`、`cargo 1.98.0 (797e8a9bc 2026-08-05)`。
- 测试命令：`cargo test --offline --locked -p screenpipe-engine --lib routes::health -- --test-threads=1`。
- 隔离：Seatbelt 禁全部网络，仅放行本地 sccache `localhost:4229`（服务器在沙箱外启动）；临时 `HOME`/`TMPDIR`/data 固定为 `/tmp/screenpipe-074-sandbox` 并在每次运行前清空；真实 HOME 只读白名单、Keychains 拒绝；`ORT_LIB_PATH` 指本机 ONNX Runtime 缓存；复用既有 target/cache。
- 冻结/测试时产品路径 diff 为空；本 Task 的未提交内容仅限 `specs/074-health-vision-classification/`。

## T001：合同与 before

- [x] self-check：`python3 -I -B specs/074-health-vision-classification/scripts/checks.py self-check` → `SELF-CHECK: reversible source, 59 names and forged-output rejection passed`；当前 runner SHA-256 `cb704ac94ee6e726fcc27f9a79b0881ce024d9b0a83833c60466b617e96a80f3`，与 manifest 一致。
- [x] preflight：`python3 -I -B specs/074-health-vision-classification/scripts/checks.py preflight specs/074-health-vision-classification/evidence/preflight-01.log` → exit 0；`running 59 tests`；`test result: ok. 59 passed; 0 failed; 0 ignored; 0 measured; 1647 filtered out`；日志 SHA-256 `7fb5277a4cf883c42df2342ccd34ce9c13148c10b01302cda9671c70345a070a`。
- [x] freeze：`python3 -I -B specs/074-health-vision-classification/scripts/checks.py freeze` → `FROZEN: vision cluster, 22 moved tests + 37 parent = 59 names`；一次创建 `manifest.json`（SHA-256 `efc26925b63cd90f7f1b0fbd815addbd555cc1ab1df6140c4e70a3e10a41bbcf`）与 `names.json`（SHA-256 `35be2f6463928c70d27e79cd4a9d88725ba1fc62f37c000be76a442c603082b7`）；固定文件 424 个；`moved=22`、`parent=37`、`before_names=59`、`after_names=59`。
- [x] before：`python3 -I -B specs/074-health-vision-classification/scripts/checks.py before specs/074-health-vision-classification/evidence/before.log` → exit 0；`running 59 tests`；`test result: ok. 59 passed; 0 failed; 0 ignored; 0 measured; 1647 filtered out`；日志 SHA-256 `d5af4eb94b565b54ff85f47241952552b7b5403c766df7fd82159a840c7a166f`。
- [x] audit-log preflight/before：两次 `audit-log before` 分别审计 `preflight-01.log` 与 `before.log` → `AUDITED: 59 exact tests (before)`；冻结日志不被覆盖。
- [x] 独立 commit：`test(074): 冻结 vision 健康分类 59 项合同与 before`（`eddb0b2774be434a598d7138f64918df9d0e763b`）、`test(074): 补入 T001 冻结 runner`（`dfff10a71`），以及本次勘误提交；产品源码在勘误期间已还原为基线。

## 勘误记录（T002 首次尝试）

- T002 首次执行 `write` 成功（`VERIFIED: before`、`WROTE: parent and child from manifest`），但 `verify` 在 `paths <= {SOURCE, CHILD}` 断言失败：runner 的 `git status --porcelain` 未带 `-uall`，把未跟踪的 `health/vision.rs` 折叠成目录 `health/`；`after` 与 `audit-log after` 随之失败，未产生有效测试轮次。
- 保留失败与旧冻结物：`evidence/superseded-01/`（首版 `manifest.json`、`names.json`、`preflight-01.log`、`before.log` 与失败的 `after.log`）；中断的 preflight 保留于 `evidence/superseded-02/preflight-01.log`。不修饰、不覆盖这些旧文件。
- runner 三处勘误：状态查询加 `-uall`；`verify_baseline` 允许 HEAD 位于基线的证据提交之上（仍要求 `merge-base(BASE, HEAD) == BASE`、产品源逐字节等于基线）；after 模式的 `verify_manifest` 用冻结的迁移前全文调用 `self_check`，避免把已迁移父文件误当基线。
- 产品源已用 `git checkout --` 还原、子文件已移除；重跑 `self-check`、`preflight`、`freeze`、`before` 与两次审计全部通过。合同名单未变（`names.json` SHA 与首版相同）。

## T002：归位与 after

- [x] write：`python3 -I -B specs/074-health-vision-classification/scripts/checks.py write` → `VERIFIED: before`、`WROTE: parent and child from manifest`；只从冻结 manifest 写出父/子全文。
- [x] verify：`python3 -I -B specs/074-health-vision-classification/scripts/checks.py verify` → `VERIFIED: after`；父/子 SHA-256 分别为 `f66f9d43a990a66aab08c8d778335877c2576c178ebbdb5afbe566fbc9cd07bc`、`0a78508e91830d1fb99602b4dfed24f73f42e69bbef5a0153001a17a03790ca9`，与 manifest 的 `expected_parent`/`expected_child` 逐字节一致；424 个固定文件无漂移；父文件 2941 行、子文件 705 行。
- [x] after：`python3 -I -B specs/074-health-vision-classification/scripts/checks.py after specs/074-health-vision-classification/evidence/after.log` → exit 0；`running 59 tests`；`test result: ok. 59 passed; 0 failed; 0 ignored; 0 measured; 1647 filtered out`；日志 SHA-256 `a5ca17ae02a5977d9c21af108ffa08f718093f6e61068a383543b67eca8621f8`。
- [x] audit-log after/before：`audit-log after after.log` → `AUDITED: 59 exact tests (after)`；复审计 `before.log` → `AUDITED: 59 exact tests (before)`。
- [x] git diff --check / status 范围：`git diff --check e697cd4b2c82504ccc96da8140691dae69318646 -- crates/screenpipe-engine/src/routes/health.rs crates/screenpipe-engine/src/routes/health/vision.rs` → exit 0；`git status --porcelain -uall -- crates apps packages vendor` 恰为 ` M crates/screenpipe-engine/src/routes/health.rs` 与 `?? crates/screenpipe-engine/src/routes/health/vision.rs`。
- [x] 独立 commit：`refactor(074): vision 健康分类归位`（本 Task 唯一提交，含产品两路径、成功 after 证据与 acceptance/tasks 更新）。

T002 首次尝试的失败与 runner 勘误见上节；成功轮次的 `after.log` 位于标准路径，失败轮次保留在 `evidence/superseded-01/after.log`，未覆盖或改写。

## 未运行

- 真实 engine/App、真实 `/health` HTTP、真实采集/权限/显示/数据库、Windows/Linux、性能/RSS、打包与完整隐私链。
- C175 顶层与 039 不因本片关闭。