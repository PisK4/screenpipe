# 133 实际检查与阻塞记录

日期：2026-11-28。代码基线和当前HEAD均为 `17476b82f8fe1c5732af0a37e42c5a1e13bf4764`；实际分支 `feature/refactor-c098-device-monitor-review`。产品零差异；尚未冻结基线manifest、运行before或开始T002。

## 实际执行

| 检查 | 精确命令 | 结果与证据 |
|---|---|---|
| 预检辅助函数自检 | `python3 -I specs/133-central-restart-budget/scripts/preflight.py selfcheck` | exit0；6条断言通过，仅检查bases解析/匹配拒绝条件，不是产品测试 |
| 隔离与共享缓存预检 | `python3 -I specs/133-central-restart-budget/scripts/preflight.py specs/133-central-restart-budget/evidence/preflight.log` | 整体exit1，blocked；原始日志独占保留 |
| Seatbelt基本执行 | 上述日志中完整sandbox-exec前缀运行 `/usr/bin/true` | exit0，只证明该命令可执行 |
| 工具版本 | 同profile执行固定工具链 `rustc --version`、`cargo --version` | 均exit0；rustc1.98.0、Cargo1.98.0，不是构建 |
| 共享服务启动 | 同profile执行 `/opt/homebrew/bin/sccache --start-server`，SCCACHE_SERVER_PORT=4226 | exit2：`failed to start server process` / `Operation not permitted (os error 1)`；没有进入bases验证 |

完整环境白名单、临时HOME/TMPDIR/data、Seatbelt profile、36条活跃worktree bases、命令和traceback见 [preflight.log](evidence/preflight.log)。没有在宿主启动缓存、放宽隔离、换端口、下载、编译或运行产品测试。

此前只读定位发现现行4226、退役4227及历史4266均未监听；临时HOME执行show-stats曾exit0但显示无bases的空配置，不能算缓存可用。只读pgrep未发现sccache。失败发生在隔离启动这一步，**不能据此断言机器级队列整体不可用、缓存损坏或确定是哪条sandbox规则拒绝**；未进一步诊断或重试。

## 需求对应与阶段

| 项 | 实际状态 |
|---|---|
| FR001–004 / SC001–002 / US1 | not-run；仅完成设计，未创建生产预算Module、未替换四处记账/旧替身 |
| FR005 / SC003 | 产品当前仍等于基线；最终全保护集合/逆转尚未实施，不能提前passed |
| FR006 / SC004 | 预检blocked；6条脚本自检不是44项基线或行为等价验证 |
| FR007 | T001保持未完成，T002 not-started；保存检查点不算Task完成或产品落地 |

当前没有checks.py、manifest、before.log、after.log或新增Rust产品/测试。源码现有44项同步测试、0 ignored均未运行。只有spec/plan等材料与预检脚本/日志；不得把它们计作implemented/passed/integrated。

## 剩余与停止条件

当前保留blocked现场，不反复启动服务、放宽隔离、宿主回退或换端口。未来续接必须先核对实际分支/产品/环境及授权范围，使用新日志名；不覆盖本次失败，也不重跑历史runner。T001实际完成前禁止T002产品修改。

未运行Cargo构建、audio测试、App/native、真实活动/录制/会议/设备/凭据、模型或Provider；无下载、业务网络、安装、发布或push。真实音频、多平台、并发/取消/资源完整性、PII和性能仍not-run。043/C125不重试，039未完成。
