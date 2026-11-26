# 046 实际验收

## 基线与范围

代码基线 `5b0c29823f7d8e217300bba6a21420cfeb293287`，设计提交 `b072822e714ba16047e120064b15f4c23b83fad4`。只验证ACP catalog宿主职责行为保持迁移；不把本片结果外推为C119整体或039全仓验收。

## T001：passed，产品未改

2026-11-26，在 `feature/acp-catalog-host` worktree执行，HEAD为设计提交，只有本片evidence未提交。`runtime.rs` Git blob `5a32fd064dc0c4287aa438d86faa585fea3f7158`，SHA-256 `a17973839997ef425e436f1387d9934146f7c3f30a288a117ab1a58cd2faf717`；目标catalog Module尚不存在。

| 检查/需求 | 精确命令 | 实际结果与证据 |
|---|---|---|
| runner语法 | `python3 -I -c 'import ast; from pathlib import Path; ast.parse(Path("specs/046-acp-catalog-host/evidence/run-checks.py").read_text()); print("runner语法检查通过")'` | exit0；此后修复仅日志标准流收尾 |
| 首轮baseline | `python3 -I specs/046-acp-catalog-host/evidence/run-checks.py baseline` | **外层failed，exit120**；Cargo exit0、80 passed/0 failed/0 ignored。日志关闭后解释器flush异常，不算Task通过；保留 `evidence/baseline.log`、`baseline.json` |
| 修复后baseline / FR-006–007，其他FR及SC的固定基线 | 同上 | **外层exit0、Cargo exit0，80/80、0 failed/ignored**；全部完整名称逐项ok，`evidence/baseline-02.log`、`baseline-02.json`。0.28s构建检查、0.22s测试 |
| 原文/依赖/资产/caller/pointer / FR-001–005、007 | baseline入口内自检及前后verify | passed；固定四个生产块、五组12项测试块、80项before/after映射；13个已注册worktree的pointer存在状态/摘要与两份043保护日志均不变 |

固定manifest SHA-256为 `35d43264dfe158c73b928287e646c167e61229e13ea7c5c28cab6424fb6a0440`；修复后的runner SHA-256为 `690574bb7d534f5116eb4744160a5c944c053e9916f84e4007096575c0ae686c`。manifest保存完整原文块摘要、资产/依赖/caller摘要及80个互异完整名称，11项仅映射到catalog tests，`install_status_only_gates_binary_agents`不在运行清单。

### 环境与副作用审查

- macOS arm64；rustc `1.98.0 (88d9e12ae 2026-08-18)`，cargo `1.98.0 (797e8a9bc 2026-08-05)`。复用既有043 core target，在本worktree编译/运行core；不是App native。
- 完整argv、Seatbelt profile、白名单环境、临时HOME/TMPDIR、cwd/HEAD/diff均在日志/JSON。Cargo `--offline --locked -p screenpipe-core --features acp --lib -- --exact --test-threads=1`，后接manifest精确80名称。
- 仅内存JSON/状态、mock `Channel::duplex`协议、temp项目/AGENTS及合成profile。profile测试用`/bin/sh -ec`在temp写读伪credential，不是login shell，不读Keychain；terminal测试仅创建/清理自有Unix进程组。MCP注册测试只在temp staging声明，不启动MCP。
- `install_status`可能启动真实login shell，默认不执行；未运行真实登录/安装/HTTP/MCP/模型/录制/用户凭据或OS授权。没有下载或降低隔离。
- 保留既有 `block v0.1.6` future-incompat warning，不借本片升级依赖。

## T002：passed，有界结构验收

2026-11-26，HEAD `0a7dd9d7085657b9d5e5419a659207203bafcb50`（T001），被测diff只有父runtime删除/导入和新增catalog；完整diff/新文件在 `evidence/after-diff.patch`、`verify-diff.patch`。父源码SHA-256 `d9b2e3111082b277132b3389c356ff2717964bdf2cae1b526c33ee2ae8a9fe10`，子Module `b191b546ddeb6cb55196af85575de0d2502489d7f49d182c8ca795ddc469b6f8`；manifest与修复后runner摘要均与T001相同。

| 需求/成功标准 | 精确命令或检查 | 结果与证据 |
|---|---|---|
| FR-001–006、SC-001–003 | `python3 -I specs/046-acp-catalog-host/evidence/run-checks.py after` | 外层exit0、Cargo exit0；**80 passed、0 failed/ignored**，逐项完整名称ok；14.77s编译、0.23s测试。`evidence/after.log`、`after.json` |
| FR-001–005、007、SC-002–003 | `python3 -I specs/046-acp-catalog-host/evidence/run-checks.py verify` | exit0；四生产块、12项测试含cfg/doc原文、父其余文本完整一致；资产/依赖/caller/13pointer与保护日志相等。`evidence/verify.log`、`verify.json` |
| FR-007 | `git diff --check -- '*.rs' '*.md' '*.json' '*.py'`；提交前另跑`git diff --cached --check` | exit0；只检查本片源码/文档，不重写历史045 patch空白 |
| FR-001、003–005、SC-001–003 | 主线程connected-code review | passed（有界）；已读新Module全文、父调用/清理、mod/executor/App/engine链。`evidence/review.md`列明阅读及未查范围 |

公共类型与8函数在子中保持pub，父同名re-export；仅6内部操作pub(super)。RUNTIME_ONLY_ENV唯一留父；include唯一改路径，资产内容不变；无wrapper、依赖或caller改码。12项测试原样归owner，11项只映射Module路径；install_status已编译未运行。core executor随lib test编译并两项窄回归通过，不把它说成App native验收。

新增一条保留旧公共面的`cloud_provider_base_url` unused-import warning，实际编译不阻断；没有删入口、改行为或抑制warnings，详见review。不能称warning-free或`-D warnings`通过。既有block future-incompat warning未变。

## 限制与集成

App native、Windows/Linux、pin1.94、真实Provider/登录/installer/Keychain、性能/压力和完整隐私链全部not-run。043官方native前置blocked未重试、未改配置。本片尚未合入Master-2，无push、安装、发布或worktree删除。
