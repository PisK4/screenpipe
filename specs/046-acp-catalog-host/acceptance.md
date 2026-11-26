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

## T002：not-run

尚未迁移产品，after/verify/connected-code review未执行；FR与SC的迁移后验收不因baseline通过而标passed。

## 限制与集成

App native、Windows/Linux、pin1.94、真实Provider/登录/installer/Keychain、性能/压力和完整隐私链全部not-run。043官方native前置blocked未重试、未改配置。本片尚未合入Master-2，无push、安装、发布或worktree删除。
