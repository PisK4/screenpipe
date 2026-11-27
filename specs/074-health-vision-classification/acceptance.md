# 074 Acceptance：vision 健康分类职责归位

状态：T001 完成，T002 待执行。本文件只记录本局部切片的真实命令、结果与边界，不替代 039/C175 整体验收。

## 环境与基线

- 基线：`e697cd4b2c82504ccc96da8140691dae69318646`（本地 `Master-2`），源 blob `fd9bf29432bcd24708daa51216c29031b6c1abf8`。
- 分支/worktree：`feature/refactor-074-health-vision-classification`。
- 工具链：`rustc 1.98.0 (88d9e12ae 2026-08-18)`、`cargo 1.98.0 (797e8a9bc 2026-08-05)`。
- 测试命令：`cargo test --offline --locked -p screenpipe-engine --lib routes::health -- --test-threads=1`。
- 隔离：Seatbelt 禁全部网络，仅放行本地 sccache `localhost:4229`（服务器在沙箱外启动）；临时 `HOME`/`TMPDIR`/data 固定为 `/tmp/screenpipe-074-sandbox` 并在每次运行前清空；真实 HOME 只读白名单、Keychains 拒绝；`ORT_LIB_PATH` 指本机 ONNX Runtime 缓存；复用既有 target/cache。
- 冻结/测试时产品路径 diff 为空；本 Task 的未提交内容仅为 `specs/074-health-vision-classification/`。

## T001：合同与 before

- [x] self-check：`python3 -I -B specs/074-health-vision-classification/scripts/checks.py self-check` → `SELF-CHECK: reversible source, 59 names and forged-output rejection passed`（冻结前执行；runner SHA-256 `71a05db958af42f72dfb472366e474e65a2370622b42c2eac6cd29d3ba6bcc58` 与 manifest 一致）。
- [x] preflight：`python3 -I -B specs/074-health-vision-classification/scripts/checks.py preflight specs/074-health-vision-classification/evidence/preflight-01.log` → exit 0；`running 59 tests`；`test result: ok. 59 passed; 0 failed; 0 ignored; 0 measured; 1647 filtered out`；日志 SHA-256 `20bf497c02444469c7dcb6f661a0317f6202b8e27902fcc31df30089a159293c`。
- [x] freeze：`python3 -I -B specs/074-health-vision-classification/scripts/checks.py freeze` → `FROZEN: vision cluster, 22 moved tests + 37 parent = 59 names`；一次创建 `manifest.json`（SHA-256 `fc5a38319994f07b5f0f8bb4bde13e5ff906db4afd95a5a25eac92281c2e335c`）与 `names.json`（SHA-256 `35be2f6463928c70d27e79cd4a9d88725ba1fc62f37c000be76a442c603082b7`）；固定文件 424 个；`moved=22`、`parent=37`、`before_names=59`、`after_names=59`。
- [x] before：`python3 -I -B specs/074-health-vision-classification/scripts/checks.py before specs/074-health-vision-classification/evidence/before.log` → exit 0；`running 59 tests`；`test result: ok. 59 passed; 0 failed; 0 ignored; 0 measured; 1647 filtered out`；日志 SHA-256 `9aaeb320a627458dd1c68acdd98b98ed14c472c6fddf0e09cf19357214adaf00`。
- [x] audit-log preflight/before：两次 `audit-log before` 分别审计 `preflight-01.log` 与 `before.log` → `AUDITED: 59 exact tests (before)`；冻结日志不被覆盖。
- [x] 独立 commit：`test(074): 冻结 vision 健康分类 59 项合同与 before`（本 Task 唯一提交，包含 F1 的 plan 执行顺序勘误与 `acceptance.md` 记录）。

## T002：归位与 after

- [ ] write（manifest 全文）
- [ ] verify（父/子逐字节、固定文件、产品 diff）
- [ ] after（59 项）
- [ ] audit-log after（并按 tasks.md 复审计 before）
- [ ] git diff --check / status 范围
- [ ] 独立 commit

## 未运行

- 真实 engine/App、真实 `/health` HTTP、真实采集/权限/显示/数据库、Windows/Linux、性能/RSS、打包与完整隐私链。
- C175 顶层与 039 不因本片关闭。