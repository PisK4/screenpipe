# SDD045 实际执行记录

## 状态与版本

**状态：T001 已独立提交；T002 迁移、同测、原文检查与 connected-code review passed；045 局部验收通过。T002 独立提交为本记录所属提交；未集成，不表示 C119、SDD039 或全仓完成。**

- 日期：2026-11-26；工作区 `feature+acp-event-projection`，分支 `feature/acp-event-projection`。
- 固定基线及 T001 执行时 HEAD：`56442b1e57ca2fbcf46c7b8a371d0eac4cf14a63`。
- T001 提交：`dce14f272cf9ff0ae477ad6a58204fb741a560ba`。`runtime.rs` 仅新增六个 characterization，共 166 行；产品区与所有既有测试逐字保持基线。准确 diff、源文和新增测试摘要见 `evidence/baseline-diff-02.patch`、`evidence/baseline.json`。
- T002 在该提交且工作区干净后开始；源码差异仅为父 runtime 移出 16 函数、增加 mod/use 及新私有模块。源码统计 318 行新增、306 行移除，不改变算法或调用点。
- T002 源码 SHA-256：父 runtime `a17973839997ef425e436f1387d9934146f7c3f30a288a117ab1a58cd2faf717`；新模块 `261b9499346e080850e3298486a1827794961703ce19c15aa20dbb40d6872ede`。
- 工具链：`rustc 1.98.0 (88d9e12ae 2026-08-18)`；`cargo 1.98.0 (797e8a9bc 2026-08-05)`。不是仓库 pin 的 1.94.0 验收。
- 输入：六个新增断言及 17 个固定既有测试，只用合成 JSON、内存状态及 `ParentOutput::Buffer`。完整白名单和传递调用审查见 plan.md。

## 精确执行入口与环境

在本 worktree 执行：

```sh
python3 -I specs/045-acp-event-projection/evidence/run-checks.py baseline
```

各次 stdout/stderr 分别保存，不覆盖原始失败日志。日志内包含准确 cwd、HEAD、相关 diff、源文/测试摘要、全部 argv、23 个完整测试名、环境及完整 Seatbelt profile。底层为已有 stable Cargo 的 `test --offline --locked -p screenpipe-core --features acp --lib -- --exact --test-threads=1`，后附全部 23 个精确名称。runner 要求汇总与每项 `... ok` 同时满足，0 tests 或仅编译不计通过。

环境白名单：PATH、临时 HOME/TMPDIR、显式 CARGO_HOME/RUSTUP_HOME/RUSTUP_TOOLCHAIN=stable、CARGO_NET_OFFLINE、既有 `feature+atomic-text-writer/target`、locale 和禁彩色输出。不继承用户 Provider、凭据或其他 shell 构建变量。Cargo 仅使用已有离线依赖；不下载、不升级、不改锁文件。

Seatbelt 拒绝网络、未列入允许范围的用户目录内容和系统 Keychain；仅放行源码、工具链和现有构建缓存。必要祖先 literal 只可读取元数据，显式拒绝 `file-read-data`，不允许列出祖先目录内容；没有调整 OS 授权或系统设置。

## T001 尝试与诊断历史

| 证据 | 结果 | 实际范围与处理 |
|---|---|---|
| `evidence/baseline.log`，06:27 | **failed**，Cargo 101、runner 1 | Cargo 加载 workspace 时无法展开 `crates/*`；未编译或执行测试。保留日志 |
| `evidence/sandbox-diagnosis-01.log` | **诊断** | 原 profile 下 worktree crates 可枚举，但祖先元数据访问被拒；同 profile 的 cargo metadata 101，不运行测试 |
| `evidence/sandbox-diagnosis-02.log` | **passed（隔离修正检查）** | 必要祖先仅放行元数据后 stat 成功，用户 HOME 的 ls 仍 EPERM，cargo metadata 成功解析 22 个 workspace packages。没有放行祖先子树或用户文件内容；先更新 plan 再改 runner |
| `evidence/baseline-02.log`，06:37 | **failed**，22 passed / 1 failed；Cargo 101、runner 1 | 全部 23 项实际执行；新增文本断言的 JSON 键序预期与基线不符。仅改新增测试预期为基线实际字符串，不改产品实现 |
| `evidence/baseline-03.log`，06:38 | **passed**，23 passed / 0 failed；Cargo 0、runner 0 | 同一 23 项完整名称均实际通过。仅这一记录作为 T001 成功证据；包含工具链及原始 warning |

首次失败后的源文保护检查与最终成功检查均确认产品实现和原有测试未变化。`baseline-02` 与 `baseline-03` 的新增测试摘要不同，差异仅为错误键序预期修正，未将失败测试伪装为同一测试版本。最终新增测试 SHA-256：`246fa2a548e8ed6811e56120f6ad16ca8ae70f160384f6adaa3f9f40177c852c`。

现有 `block v0.1.6` 的 future-incompat warning 保留；不为此升级依赖。共享 target 因环境/编译产物差异重新编译了本地依赖，均为 offline；不把已有缓存等同于完全不编译。

## T002 实际执行与复核

全部在同一 045 worktree、T001 已提交后执行；未重做 setup、未改 requirements checklist。先从固定 Git 基线提取原文，再只增加计划中的可见性、私有 mod 与显式 use；未手写转换规则。

| 精确命令或检查 | 实际结果 | 证据 |
|---|---|---|
| `git diff --cached --check -- '*.rs' '*.md' '*.json' '*.py'`（T001 提交前） | **passed，退出 0**；20 个暂存文件均在本切片范围；提交后工作区干净 | T001 提交 `dce14f272` 与终端实际回执 |
| `python3 -I specs/045-acp-event-projection/evidence/run-checks.py after` | **passed**；2026-11-26 11:12:17 +08:00 开始；23 passed / 0 failed / 780 filtered out；Cargo 0、runner 0，每个固定完整名称均 `ok` | `evidence/after.log`、`evidence/after.json`、`evidence/after-diff.patch` |
| `python3 -I specs/045-acp-event-projection/evidence/run-checks.py verify` | **passed，runner 0**；11:12:55 +08:00；固定原文、全部既有测试、T001 新增测试摘要、依赖、指针与文本空白一致 | `evidence/verify.log`、最终文档状态复核 `evidence/verify-final.log` 及对应原始 diff patch |
| 主线程 connected-code review | **passed**；核对文本/计划、工具开始/更新/收尾、回合关闭、调度观察、权限详情、能力注册与测试内存 sink，无本切片新引入的阻断发现 | `evidence/review.md` |
| `hooks.after_implement` 存在性检查 | `.specify/extensions.yml` 实际不存在，无需分发 hook | 实际文件检查；不以历史状态推断 |

两次成功测试均使用相同 23 项、相同新增测试块与固定期望，迁移后没有修正断言。改后环境继续使用临时 HOME、白名单、离线锁定依赖及同一 Seatbelt 禁网/内容拒绝规则。所有 11 个注册 worktree 的 feature 指针摘要与 `pointers-before.json` 相同，含 044；未写其他 worktree。

## 需求对应结果

| 对应项 | 检查 | 当前结果与限制 |
|---|---|---|
| FR-001/002/005、SC-001、US1 | 六个 characterization + 17 既有测试 | **passed**；迁移前、后均 23/23；纳入样例结果一致率 100%，差异 0，不扩大为任意真实输入的运行证明 |
| FR-003/004、SC-002、US2 | 16 函数、剩余产品与既有测试原文及 connected-code review | **passed**；13 个 `pub(super)`、3 个内部私有；仅位置/可见性及 mod/use 变化。能力、发送与状态未迁移；范围外行为变更 0 |
| FR-006、SC-003、US3 | 隔离、白名单、依赖原文、合成输入 | **passed**；新增公共 Interface/依赖变更为 0；未调用真实模型、数据、凭据或 OS 权限入口；不代表实机验收 |
| FR-007、SC-004、US3 | 11 个 worktree 活动指针前后摘要、命令/结果/限制 | **passed**；全部保持一致，计划检查和失败尝试均有记录；不关闭 C119 |
| FR-007 | 源码、规格与脚本的差异/文本空白检查 | **passed**；T001 限定 staged 检查与 T002 verify 均退出 0。最初完整 staged `git diff --cached --check` 因原始 `.patch` 的空白上下文行退出 2，保留补丁，不清理证据；最终提交继续对 `*.rs`、`*.md`、`*.json`、`*.py` 限定检查 |
| FR-001—007、SC-001—004 | T002 after、verify 与 connected-code review | **局部 passed**；仅 SDD045 事件转换切片，不表示 C119、039 或全仓完成 |

quickstart 与 plan 中的裸 `git diff --check` 是工作区检查；新生成的未跟踪 log/patch 不被它覆盖。包含原始 patch 的 staged 检查应使用本节限定命令，不能宣称全范围 staged 检查通过。原始 patch、失败日志与 warning 均保持原样。

## 提交纪律与恢复

T001 的规格、分析结论、六个测试、runner 与基线证据已单独提交为 `dce14f272cf9ff0ae477ad6a58204fb741a560ba`，随后才实施 T002。T002 的产品迁移、改后证据、review、验收与任务勾选在本记录所属提交中单独交付；提交前仍以限定 staged 检查为门禁。runner 被根 `.gitignore` 的 `*.py` 规则忽略，T001 仅对这一个文件使用 `git add -f`，未改全局 ignore。首次失败日志保留；不改写历史或清理他人工作区。

当前不合并、不 push、不 install、不删除 worktree。SDD039 是固定研究，C119 仍有其他职责未调查/验收；本切片不关闭任何总体状态。

## 未执行范围

真实 ACP/模型、录制/用户数据、凭据、OS 权限、终端生命周期、App native/实机、pin 1.94 工具链、性能基准、集成到 Master-2 及全仓验收均 not-run，不用合成结果替代。SDD045 两个 Task 的合成验证已实际执行，不存在未执行的迁移后测试。
