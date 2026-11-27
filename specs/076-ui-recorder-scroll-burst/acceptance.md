# 076 Acceptance：滚动 burst 捕获节流职责归位

状态：T001 完成，T002 待执行。本文件只记录本局部切片的真实命令、结果与边界，不替代 039/C187 整体验收。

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
- 无新增公共名、依赖、caller 或测试断言变更；无 [NEEDS CLARIFICATION]、无重复需求、无未覆盖 FR。T001/T002 串行依赖成立。

## T001：合同与 before

- [x] self-check：`python3 -I -B specs/076-ui-recorder-scroll-burst/scripts/checks.py self-check` → `SELF-CHECK: reversible source, 65 declared names (52 parent + 13 child, 0 ignored) and forged-output rejection passed`；runner SHA-256 `26e3226e2f8116439f3668dd6bed3b6d1f4138166a6f90343ee95eca2d57480c`，与 manifest 一致。
- [x] preflight：`python3 -I -B specs/076-ui-recorder-scroll-burst/scripts/checks.py preflight specs/076-ui-recorder-scroll-burst/evidence/preflight-01.log` → exit 0；`running 65 tests`；`65 passed; 0 failed; 0 ignored`；日志 SHA-256 `c7c22b1ce592c1daa1d0f008dd65afacde4f09b0310f4b43d19be0f6011712ff`。
- [x] freeze：`python3 -I -B specs/076-ui-recorder-scroll-burst/scripts/checks.py freeze` → `FROZEN: scroll burst cluster, 12 moved tests + 1 event_batch test + 52 parent tests = 65 declared (0 ignored)`；一次创建 `manifest.json`（SHA-256 `0c63ea3a7b60a845cce4b5207715c3906b74e81b0f907baa76e5b7dd7d617e06`）与 `names.json`（SHA-256 `087db420aff6846376241caf8ff6cf209c15877a099512abcd04ea5066328fda`）；固定文件 460 个；`moved=13`、`parent=52`、`declared=65`、`runnable=65`、`ignored=0`；预期父 2405 行 / 子 496 行。
- [x] before：`python3 -I -B specs/076-ui-recorder-scroll-burst/scripts/checks.py before specs/076-ui-recorder-scroll-burst/evidence/before.log` → exit 0；同 65 项声明、65 passed / 0 ignored / 0 failed；日志 SHA-256 `99e749f50c07a12fe227046fceaecebdc2ea74b22e1b8b0994bebb0044599be7`。
- [x] audit-log preflight/before：两次 `audit-log before` 分别审计 `preflight-01.log` 与 `before.log` → `AUDITED: 65 declared tests, 0 ignored (before)`；冻结日志不被覆盖。
- [x] 独立 commit：T001 仅含 spec、runner、证据、acceptance 与 tasks 勾选；产品源保持基线。提交哈希由集成记录补记。

## T002：归位与 after

- [ ] write / verify / after / audit / diff / status / 独立 commit：待执行。

## 未运行

- 真实 engine/App、真实录制/焦点/滚动事件、真实数据库写入、Windows/Linux、性能/RSS、打包与完整隐私链。
- C187 顶层与 039 不因本片关闭。