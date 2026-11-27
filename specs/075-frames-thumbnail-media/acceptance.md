# 075 Acceptance：帧预览与缩略图职责归位

状态：T001 完成，T002 待执行。本文件只记录本局部切片的真实命令、结果与边界，不替代 039/C174 整体验收。

## 环境与基线

- 基线：`d33fe4278123d175f1ae80d818ede6adc3cf2725`（本地 `Master-2`），源 blob `1269fe3c3171a694bffcbddd7f681fc7c5e57b92`。
- 分支/worktree：`feature/refactor-075-frames-thumbnail-media`。
- 工具链：`rustc 1.98.0 (88d9e12ae 2026-08-18)`、`cargo 1.98.0 (797e8a9bc 2026-08-05)`。
- 测试命令：`cargo test --offline --locked -p screenpipe-engine --lib routes::frames -- --test-threads=1`。
- 隔离：Seatbelt 禁全部网络，仅放行本地 sccache `localhost:4229`（服务器在沙箱外启动）；临时 `HOME`/`TMPDIR`/data 固定为 `/tmp/screenpipe-075-sandbox` 并在每次运行前清空；真实 HOME 只读白名单、Keychains 拒绝；`ORT_LIB_PATH` 指本机 ONNX Runtime 缓存；复用既有 target/cache。
- 冻结/测试时产品路径 diff 为空；本 Task 的未提交内容仅限 `specs/075-frames-thumbnail-media/`。

## T001：合同与 before

- [x] self-check：`python3 -I -B specs/075-frames-thumbnail-media/scripts/checks.py self-check` → `SELF-CHECK: reversible source, 13 declared names (1 ignored) and forged-output rejection passed`；当前 runner SHA-256 `d50a0f92e290905075413eb9db7cb28cb1a2e69514f85fb8a79cfbcae0028afd`，与 manifest 一致。
- [x] preflight：`python3 -I -B specs/075-frames-thumbnail-media/scripts/checks.py preflight specs/075-frames-thumbnail-media/evidence/preflight-01.log` → exit 0；`running 13 tests`；`12 passed; 0 failed; 1 ignored`；日志 SHA-256 `c5abe08450672a776160ad6a351143a3bdcb8d7f314d8a6bdcd17868f3afa253`。
- [x] freeze：`python3 -I -B specs/075-frames-thumbnail-media/scripts/checks.py freeze` → `FROZEN: frame media cluster, 11 moved tests + 2 parent = 13 declared (1 ignored)`；一次创建 `manifest.json`（SHA-256 `72ecc076ab27ed8bfbe239be4d6e8f2df91edbf5fa11aea48892455de106b10a`）与 `names.json`（SHA-256 `a21c0af0d5d446bb72f45de4d356da859f2287cf177a6846364d6156f44b6c0c`）；固定文件 444 个；`moved=11`、`parent=2`、`declared=13`、`runnable=12`、`ignored=1`；预期父 1335 行 / 子 1265 行。
- [x] before：`python3 -I -B specs/075-frames-thumbnail-media/scripts/checks.py before specs/075-frames-thumbnail-media/evidence/before.log` → exit 0；同 13 项声明、12 passed / 1 ignored benchmark / 0 failed；日志 SHA-256 `3902dd5a3032746fb99b8cb25bf6d6219b2c74306273a6e33afdaf29449cf4be`。
- [x] audit-log preflight/before：两次 `audit-log before` 分别审计 `preflight-01.log` 与 `before.log` → `AUDITED: 13 declared tests, 1 ignored (before)`；冻结日志不被覆盖。
- [x] 独立 commit：待记录（T001 提交仅含本 spec、runner、证据、acceptance 与 tasks 勾选）。

### 冻结前 runner 校准

- 首次 preflight 的 runner 把 ignored 行写成 `... ignored`，实际 libtest 输出为 `... ignored, manual real-data benchmark`；测试本身已正确运行（12 passed / 1 ignored / 0 failed），但 `check_output` 断言失败。未冻结任何合同物。
- 修正 runner：ignored 正则接受可选原因，self-check 的伪输出同步使用真实格式；修正后 self-check 与 preflight 通过。
- 失败的首轮 preflight 日志原样保留在 `evidence/superseded-01/preflight-01.log`，未覆盖或改写；冻结引用的是成功轮次 `evidence/preflight-01.log`。合同名单未受校准影响（仍 13 声明、1 ignored）。

## T002：归位与 after

- [ ] write、verify、after、audit-log；记录父/子 SHA-256、行数、固定文件无漂移、diff/status 范围。
- [ ] 独立 commit（同时补记 T001/T002 提交哈希）。

## 未运行

- 真实 engine/App、真实 `/frames/*` HTTP、`/openapi.json` router 构造、真实采集/权限/显示/数据库、真实 benchmark、Windows/Linux、性能/RSS、打包与完整隐私链。
- C174 顶层与 039 不因本片关闭。