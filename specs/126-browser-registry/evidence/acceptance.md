# Acceptance: 126 Browser registry handlers 职责归位

- **日期**：2026-11-28
- **基线/被测版本**：`911478863fe791418d4141cbb17eb13b98f7b4f7`。
- **Worktree**：`.claude/worktrees/feature+browser-registry`，分支 `feature/refactor-126-browser-registry`。
- **当前阶段**：T001 已完成；产品仍为基线，T002 机械迁移与 after 尚未运行。此记录不认定产品迁移已验收。

## T001：冻结与迁移前验证

| 检查 | 精确命令 | 实测结果 |
|---|---|---|
| prerequisites | `SPECIFY_FEATURE_DIRECTORY=specs/126-browser-registry SPECIFY_FEATURE_NO_PERSIST=1 .specify/scripts/bash/check-prerequisites.sh --json --require-spec --require-tasks --include-tasks` | exit 0，路径与产物齐全 |
| selfcheck | `python3 -I specs/126-browser-registry/scripts/checks.py selfcheck` | exit 0；99 declared / 99 runnable / 0 ignored；父 2952/子 401 行；五种无效测试输出被拒绝 |
| rehearse | `python3 -I specs/126-browser-registry/scripts/checks.py rehearse` | exit 0；99 passed / 0 failed / 0 ignored；完整目标、可逆与 after verify 通过；父文件恢复基线、临时子文件移除 |
| freeze | `python3 -I specs/126-browser-registry/scripts/checks.py freeze` | exit 0，仅执行一次；1567 固定文件、1739 保护文件 |
| preflight-01 | `python3 -I specs/126-browser-registry/scripts/checks.py before specs/126-browser-registry/evidence/preflight-01.log` | exit 0；99 项全名一致；99 passed / 0 failed / 0 ignored；前后 verify 通过 |
| before | `python3 -I specs/126-browser-registry/scripts/checks.py before specs/126-browser-registry/evidence/before.log` | exit 0；同 99 项全名与结果；前后 verify 通过 |

调查、规格、计划、任务只读一致性分析见 `analysis.md`，FR/SC 10/10 有任务覆盖，无阻断；需求质量 checklist 16/16。分析与勾选不替代上表实际测试。正式 before 后确认父文件仍与基线逐字节相同，子文件不存在；T001 只有本片 SDD/evidence/runner 变化，无产品改动。

### 冻结目标

394 行迁移块（682–1075，含尾空行）；父级新增 8 行接线，父 3338 → 2952 行，子 401 行。12 处 `pub(super)`（9 函数/常量、3 请求体类型），字段与 `ACT_ACTIONS` 私有；拆分 BrowserRegistry 与 BrowserSummary/EvalError 导入；只改两处 `include_str!` 相对路径，两个 JS 原文件不动。逆向检查从实际子目标正文恢复路径、可见性与尾空行，再撤销父接线/导入并拼回，逐字节还原基线；父 router 和四个测试模块全文后缀不变。

### 证据哈希

| 文件 | SHA-256 |
|---|---|
| `scripts/checks.py` | `d65644153b223d8ab9a203e017e8a300ad4f6a0425ba91186fb8ddedde61c5f0` |
| `evidence/manifest.json` | `2969b8e0e81ed93bc8b75895b3d029b165dea77046be390460b1261ab15851c1` |
| `evidence/preflight-01.log` | `e3217bda1fa03f4b4f25ce712cbe69fbbd0b82ec4b7cf3e6033cef8c6cb97195` |
| `evidence/before.log` | `2b0212feba9dba4c7d9d392192ce87e1c416dbc3dc24c9ae874ffc24dba4f62e` |

## 隔离环境与观察

Rust stable 1.98.0；Cargo `test --offline --locked -p screenpipe-engine --lib connections_api:: -- --test-threads=1`；既有 target 与 ORT cache、临时 HOME/TMPDIR/data、显式白名单环境。Seatbelt 禁外网，只允许 loopback mock/sccache（4265），保护真实 HOME 与 Keychains。没有启动 App/engine 或真实浏览器，没有查询真实活动、录制或凭据。

隔离 profile 的 AST 与 125 原样一致，仅运行 ROOT 为本片、端口为 4265。演练出现若干既有 unused/dead-code warning，以及 `rust-objcopy` 缺少 libLLVM、剥离 debug info 未成功的非阻断 warning；Cargo exit 0、99 项通过，无本片新增可见性或导入 warning。不为这些既有问题扩大切片。Cargo 输出写入时规范行尾空白，输出校验仍使用原始 stdout；冻结后没有重写 runner 或 manifest。

**T001 证据格式修正**：T001 提交 `518596f046b8f94d4f5defbe3d02b28c4d5ca880` 前的 `git diff --cached --check` 检出两份日志各有一处 sccache 状态行末空格；该 shell 调用的换行后 commit 没有被前一失败截停，T001 已提交。另以追加提交仅移除这两个行尾空格并更新本表哈希，不 amend 或改写历史，不改产品、runner、manifest、测试命令或结果。修正后再检查净 diff 与每份日志的精确名单；该格式修正不重复运行 Cargo。

## 未运行与覆盖限制

T002 的 write/after/verify 尚未运行，产品迁移尚未验收。既有测试只包括 description/脚本字符串结构、URL parser 与合成 browser owner 等回归；未运行 JS DOM/lint、六条 registry 路由完整 HTTP 合同、真实浏览器/扩展、App/native、多平台、性能或真实数据测试。不声称它们已验证；本片不提升 R10 或 SDD 039 顶层状态。
