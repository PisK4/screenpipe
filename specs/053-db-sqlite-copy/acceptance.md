# 053 SQLite 物理 copy/compact 局部验收

## 当前状态与基线

- 日期：2026-11-27。
- 分支：`feature/refactor-053-sqlite-copy`；worktree：`.claude/worktrees/feature+sqlite-copy`。
- 代码基线：`579ac9a1dcdc21740ab28a1a08996cde10ded1ca`，开始时 clean。
- T001 已完成并本地提交 `f06223cc3`；T002 已完成并本地提交 `291c961f`，产品以 `2a89faf35` no-ff 合入 Master-2（见 [053 集成记录](../../docs/refactoring/053-integration-2026-11-27.md)）。
- 只读 analyze：8 项 FR、4 项 SC 均映射两个串行 Task，无阻断。规格质量 16/16，不表示代码验收。
- T001 只增加 runner、质量清单、quickstart、acceptance 与冻结证据；四个产品路径、caller、依赖和 049/050/051/052 旧材料均未改。

## 已执行的静态检查

| 检查 | 命令/操作 | 结果 |
|---|---|---|
| 基线/范围 | `verify_baseline()` 断言 branch/HEAD/三个 Git blob 及 `git diff --name-only BASE -- crates apps packages vendor` 为空 | lifecycle=`3bab6e72c0e4ebfd2e1fba111fc64900b790f08b`；mod=`25189c3260e3175a4fd93f74acf08e265c60c8ff`；maintenance=`5d5351badab375e2e630d06020a767e5d4210de6`；产品 diff 为空 |
| runner 自检 | `python3 -I -B specs/053-db-sqlite-copy/scripts/checks.py self-check` | exit 0：`SELF-CHECK: reversible four targets/11 names/exact-output rejection passed` |
| preflight | runner `preflight <绝对preflight-03.log>`；之后 `audit-log <同路径>` | 两命令 exit 0；11 exact 成功，0 failed/ignored；日志审计通过 |
| freeze | runner `freeze` | exit 0：manifest 单次创建，拒绝重冻；固定 375 项；runner SHA 与 manifest 一致 |
| 正式 before | runner `before <绝对before.log>`；随后 `audit-log <同路径>` | 均 exit 0；11/11 通过，`CHECK: screenpipe-db compiled`，`RESULT: 11 exact tests passed; 0 failed; 0 ignored.` |
| T002 verify | runner `verify`（按 manifest 写入四文件后） | exit 0：`VERIFIED: after`；四目标与冻结完整目标逐字相等，375 个固定文件无漂移，preflight 日志与 runner SHA 不变 |
| T002 正式 after | runner `after <绝对after.log>`；随后对 before/after 各一次 `audit-log` | 均 exit 0；11/11 通过，`CHECK: screenpipe-db compiled`，唯一 `RESULT`，0 failed/ignored |
| T002 产品范围 | `git diff --name-only BASE -- crates apps packages vendor` 与 `git status --porcelain` | 仅 `storage/{lifecycle,mod,maintenance}.rs` 修改 + `storage/sqlite_copy.rs` 新增；其它产品路径零改动 |
| T002 原文搬运 | 从基线 blob 按 marker 切块，与 child 内容做字节包含比对 | 块 A 66 行、块 B 76 行在 `sqlite_copy.rs` 中逐字节存在且顺序不变；parent `pub(super)` 由 10 降至 7；`use sqlx::Connection;` 仍在 parent 行 1621 |
| 运行环境 | 日志记录 rustc/Cargo、sandbox profile 与白名单 env | stable 1.98.0、offline/locked、既有 target/cache、临时 HOME/TMPDIR/data、Seatbelt 禁网及真实 HOME/Keychains 保护；保留既有 `block v0.1.6` future-incompatibility warning |
| 精确 scope | 全仓 `git grep` 三函数引用、caller 检查、可逆目标与 inventory | 三函数只在 `lifecycle.rs` 定义、只在 `maintenance.rs` 调用；`compact_candidate` 内部自调 `live_index_bytes`；manifest 固定 375 项 |
| 忽略与流程 | 既有 .gitignore / 受管 SDD 入口 / 质量门 | 本片 runner 被 `*.py` 忽略，提交时只对该路径精确 `add -f`，不改忽略规则；无 extensions.yml，无持久化 feature pointer |

冻结前的两轮失败均由我自己的 runner 缺陷造成，且都发生在 Cargo 启动之前或日志标签层：

1. 第一轮把四个集成测试写成 `tests::<name>`，实际这些文件用顶层函数，`--exact` 命中 0 个测试，`check_output` 拒绝空跑。修正为无前缀名称后通过。
2. 第二轮 `cargo check` 也用 `EXIT:` 标签，审计把 12 条退出行当 11 条测试退出。改为 `CHECK-EXIT:` 后重跑 preflight 并重新冻结。

两次失败日志 `preflight-01.log`、`preflight-02.log` 与首份 before 均原样保留，未被改写；`manifest.json` 只在我尚未提交时重建过一次。

## 运行证据

禁网/临时 HOME,TMPDIR,data/显式 env/stable 1.98/offline/locked/既有 target 的 preflight、一次 freeze、正式 before 与正式 after 均已完成；preflight、before、after 各为独立 11 项单轮，不相加声称 33 项覆盖或稳定性。before 与 after 两份日志各经一次独立 `audit-log` 通过。

- manifest SHA256 = `52538ab04dc27a26557412fbc94172cf16070fb27b7814f52f6ef09fa461bb71`
- 正式 preflight-03 日志 SHA256 = `76015cd915b34dc3410463f994e87fb13fa54e203bdfcd3f9b64bbae8d5bc042`
- 正式 before 日志 SHA256 = `44f612cd8cc9444e3b0cc76e3da867a41f05b8c8d3027935dcfbe7ba6ebfd867`
- 正式 after 日志 SHA256 = `4ba51e3442b2d51f53771304271fca02e08a2f71463b1f14658ca0158bc80468`
- runner SHA256 = `bf80e5446ab98ad64e3920579a51509cefa8a2526dc325aa668cd7fc28d8347a`
- 050 profile 生成器 SHA256 = `a86baa5b776378e2e33dfcbc1e0d4dc53cc17e5bbc1fe3b7057128a1e24e4ce3`

每项 Cargo 命令由本片 runner 以 `--exact --test-threads=1` 执行，完整 selector/名单见 plan，命令/环境/profile 和原始输出保存在独占日志。复用 050 生成器前核 SHA；只在内存绑定 ROOT 为本片，不改 050 文件。

冻结目标已核对：child 150 行（三行 header + 三行 import + 块 A + 块 B），parent 1765 行；`mod sqlite_copy;` 紧跟 `pub(crate) mod sql;`；maintenance 的新 import 行与三处 `sqlite_copy::` 前缀替换正确，`lifecycle::table_receipts(` 仍两处。

## 未运行与限制

- `screenpipe-engine --test storage_compaction_api` 的唯一测试带 `#[ignore = "explicit API parity and timing acceptance"]`，无法以 `--exact` 正常命中。
- `retention_lean_test::compact_returns_free_pages_to_the_os_after_deletion` 走 `DatabaseManager::compact`（VACUUM），不经被移代码。

两者都不覆盖本片被移代码，明确 not-run；两个文件字节仍固定在 manifest 里，以发现漂移。不把跳过说成通过。

真实 Hybrid/用户库、App/native、Windows/Linux、性能/RSS/积压、真实媒体/录制/服务/凭据、物理低盘/断电与完整 PII/OS 权限链均 not-run。临时库与临时 Hybrid 只证明相应 fixture。043 必需 native 仍 blocked。C145、`lifecycle.rs` 所属候选和 039 整轮仍未关闭；没有 push、PR、安装、发布或删除 worktree。
