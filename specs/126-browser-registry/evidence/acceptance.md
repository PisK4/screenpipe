# Acceptance: 126 Browser registry handlers 职责归位

- **日期**：2026-11-28
- **基线/被测版本**：`911478863fe791418d4141cbb17eb13b98f7b4f7`。
- **Worktree**：`.claude/worktrees/feature+browser-registry`，分支 `feature/refactor-126-browser-registry`。
- **当前阶段**：T001 与 T002 的本地检查均已完成；仅局部结构迁移验收通过，不代表 R10 或 SDD 039 完成。
- **T001**：`518596f046b8f94d4f5defbe3d02b28c4d5ca880`；证据格式修正追加提交 `a821d96ae1cd5b8e19a603be4e5cd9374aa484ee`。
- **T002 被测状态**：HEAD 为上述证据修正提交，工作区仅父/子产品源码机械 diff；产品 blobs 见下表。after、verify 均 exit 0。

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

## T002：机械迁移与验收

| 检查 | 精确命令 | 实测结果 |
|---|---|---|
| write | `python3 -I specs/126-browser-registry/scripts/checks.py write` | exit 0；从冻结 manifest 生成完整父/子，未手工撰写子文件 |
| after | `python3 -I specs/126-browser-registry/scripts/checks.py after specs/126-browser-registry/evidence/after.log` | exit 0；99 passed / 0 failed / 0 ignored；逐项全名与 before 一致，前后 verify 通过 |
| verify | `python3 -I specs/126-browser-registry/scripts/checks.py verify` | exit 0；完整父/子目标、可逆、1567 固定/1739 保护文件、集合与路径/空白检查通过 |
| diff audit | `git diff --check` 及暂存区/基线净差异检查 | after 日志规范状态行尾后通过；产品只含父/子两条路径 |

| 产品 | 行数 | blob | SHA-256 |
|---|---|---|---|
| `connections_api.rs` | 3338 → 2952 | `c0d7b73fa82de711654a6d6b7ea3e8af625313af` | `e3634c7fbb3a8f65ab925a636bb61ea7b1db9fcd8c6e3c4923e9499b4fa49f72` |
| `connections_api/browser_registry.rs` | 新建 401 | `92aa290ffa332793d41363c1950807e69495f309` | `ce52c1b4c32790fc8618ac62f9355fd8dacd9298335f916cca3058e946ad056e` |

`after.log` SHA-256：`71bf7a11208b06b2c6fc026e8e920b89837c5ab613441b0d9b10fbbf4205edd7`。与 before 同样，仅移除 sccache 状态行末空格再校验输出合同，未改结果；冻结 runner/manifest 哈希不变。

父文件 diff 为 +9/−395（含类型导入替换），净减少 386 行；子文件只含 header、导入与冻结块，12 处可见性和两处嵌入路径是允许变化。独立核对 router 起至 EOF 完整后缀以及四个测试模块均逐字节等于基线；JS 两文件、其他产品和旧 evidence 均保持哈希。

### 需求结果

FR-001/002/003/005、SC-001/003：完整目标、脚本路径/哈希、原 router/父 tests、可逆与范围审计 passed。FR-004、SC-002：演练/preflight/before/after 同 99 项 passed。FR-006：本地隔离、离线与真实数据保护按日志执行。SC-004：实际环境、命令、版本、产品身份、格式修正历史及未运行项均有记录；T002 随本验收记录独立提交。

## 未运行与覆盖限制

既有测试只包括 description/脚本字符串结构、URL parser 与合成 browser owner 等回归；未运行 JS DOM/lint、六条 registry 路由完整 HTTP 合同、真实浏览器/扩展、App/native、多平台、性能或真实数据测试。不声称它们已验证；本片不提升 R10 或 SDD 039 顶层状态。
