# 133 设计依据与环境调查

日期：2026-11-28；代码基线见spec。

## 策略归属

Decision：C098局部中央重启预算归私有子Module，其他职责keep。
Rationale：device_monitor四个记账点重复同一Vec/300秒/三次阈值；生产轮首有耗尽到期恢复，而test-only RestartCooldown没有恢复入口。manager仅执行重启，不拥有预算；R05/C099/C100无登记slice冲突。
Alternatives：保留现状会维持生产/替身分叉；直接复用旧替身会永久耗尽；整个默认切换或重连块迁移只增加近似全部状态参数。本片不采用这些方式。

## 内部Seam

Decision：device_monitor私有子Module，直接使用std Instant，不造时钟trait或通用限流框架。
Rationale：四真实调用点与测试共享策略；删除新Module会使窗口/恢复规则重新散到四处，具有实际Locality。保留返回“本次达到阈值”和持久耗尽位的区别，防止记录时清理意外解除耗尽。
Alternatives：兄弟Module需改audio_manager/mod.rs；闭包/泛型时钟不带来本片额外Leverage。私有抽取技术可行，不把可见性当禁止理由。

## 保护与行为证据

Decision：固定完整基线全文、四调用点预算片段和许可替换；从实际迁移后文件逆转许可替换，恢复完整基线。另比较所有日志、await、重启和pending语句；行为测试用独立基线模型，不只验证目标自洽。
Rationale：有限精确替换可以逆转，不能因顾问称“不现实”就降低为仅计数；逆转与独立模型相互补充，不由文本相同宣称真实音频等价。

## 构建入口与预检

- 现行native-build-queue.ts默认sccache端口4226，4227退役；132历史runner用4266，不照搬、不修改旧证据。
- sandbox-exec、sccache、既有target与ORT静态库存在，stable实测rustc1.98.0。
- 初次预检4226/4227/4266均未监听，pgrep无sccache；临时HOME的show-stats exit0只给空配置（无bases），不算成功，也没有发现运行服务。
- 下一步只允许在4226按全部活跃Screenpipe worktree bases启动一个共享服务；已有服务复用，不stop。启动后必须实际监听、stats逐项含bases，否则blocked，不换端口/宿主重试、不编译。
- 预检与Cargo均置于明确Seatbelt、临时HOME/data、白名单环境；外网、真实活动/凭据/Keychain被拒。只构建audio lib，执行精确合成名单。没有外部公开事实需要网络研究。

## 阶段约束

.specify/extensions.yml不存在，before/after_plan hooks不适用；feature.json保持不存在。setup-plan回显规格名不是git分支，runner检查实际feature/refactor-c098-device-monitor-review。未运行Cargo、测试、App或真实音频/模型；本调查不是运行证据。
