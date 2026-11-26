# SDD045 实际执行记录

## 状态与版本

**状态：T001 基线验收 passed；T002 not-run；SDD045 尚未完成。**

- 日期：2026-11-26；工作区 `feature+acp-event-projection`，分支 `feature/acp-event-projection`。
- 固定基线及 T001 执行时 HEAD：`56442b1e57ca2fbcf46c7b8a371d0eac4cf14a63`。
- T001 相关未提交差异：`runtime.rs` 仅新增六个 characterization，共 166 行；产品区与所有既有测试逐字保持基线。准确 diff、源文和新增测试摘要见 `evidence/baseline-diff-02.patch`、`evidence/baseline.json`。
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

## 需求对应结果

| 对应项 | 检查 | 当前结果与限制 |
|---|---|---|
| FR-001/002/005、SC-001、US1 | 六个 characterization + 17 既有测试 | **基线 passed 23/23**；尚无迁移后结果，不据此宣布 SC-001 最终完成 |
| FR-003/004、SC-002、US2 | baseline 产品区与既有测试原文 | **passed（迁移前保护）**；T002 未开始，目标职责位置尚未形成 |
| FR-006、SC-003、US3 | 隔离、白名单、依赖原文、合成输入 | **T001 passed**；禁网及祖先内容拒绝规则保持。没有真实模型、数据、凭据或权限调用 |
| FR-007、SC-004、US3 | worktree 活动指针前后摘要 | **passed**；`evidence/pointers-before.json`，全部已有 worktree 的值保持一致 |
| FR-007 | 源码、规格与脚本的差异/文本空白检查 | **passed**；完整 staged `git diff --cached --check` 首次因原始 `.patch` 的空白上下文行退出 2。保留原始补丁，不清理证据；最终对 `*.rs`、`*.md`、`*.json`、`*.py` 限定检查，不将原始 log/patch 视为已规范化文本 |
| FR-001—007、SC-001—004 | T002 after、verify 与 connected-code review | **not-run**；只在 T001 单独 commit 后开始 |

## 提交纪律与恢复

T001 的规格、分析结论、六个测试、runner 与基线证据一并单独提交，然后才实施 T002。runner 被根 `.gitignore` 的 `*.py` 规则忽略，提交时仅对这一个文件使用 `git add -f`，不改全局 ignore。首次失败日志保留；不改写历史或清理他人工作区。

当前不合并、不 push、不 install、不删除 worktree。SDD039 是固定研究，C119 仍有其他职责未调查/验收；本切片不关闭任何总体状态。

## 未执行范围

T002 的迁移、改后回归与最终原文检查尚未执行。真实 ACP/模型、录制/用户数据、凭据、OS 权限、终端生命周期、App native/实机、pin 1.94 工具链及全仓验收均 not-run，不用合成结果替代。
