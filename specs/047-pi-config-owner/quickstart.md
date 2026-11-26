# 047 窄验收运行指南

适用 `feature/pi-config-owner` 独立worktree，基线 `5c1f06e25c071491dcb9612809f85432446445cf`。不启动App/Pi/Bun/Provider，不查询真实数据。

## 前提

macOS、stable Rust/Cargo1.98、`/usr/bin/sandbox-exec`、既有Cargo缓存与 `feature+atomic-text-writer/target`。不安装/下载、不改权限或全局构建。缺前置则blocked；不裸编App。

全部命令从PRIMARY发起；`<047>`指隔离worktree的绝对路径。新runner定位自身ROOT，Cargo子进程cwd为047。SDD脚本每次显式目录与 `SPECIFY_FEATURE_NO_PERSIST=1`。

## 顺序

1. analyze产物一致后，T001：`python3 -I <047>/specs/047-pi-config-owner/scripts/checks.py baseline`。冻结manifest，独占写baseline.log，精确66项和example compile全部exit0；保护快照不变即更新Task/acceptance并立即单独commit。
2. T002：严格按manifest原文迁移。`python3 -I <047>/specs/047-pi-config-owner/scripts/checks.py after`，19项改路径、47项不动，同66逻辑名通过，example compile exit0。
3. `python3 -I <047>/specs/047-pi-config-owner/scripts/checks.py verify`；检查父子完整内容、8+1入口、cfg/doc/测试、caller/资产/依赖/指针/历史证据。主线程connected-code review，acceptance逐FR记录后立即单独commit。
4. 总控登记局部切片，保留C122整候选not-run，再核主线最新状态、有界检查与no-ff集成。

日志均 `open('x')`；已存在即拒绝，不覆盖。失败保留原记录，查原因后若有必要用新的日志名和明确证据，不放宽沙箱。C122 runner/log绝不重跑。

## 结果解释

66/66仅隔离合成，example只编译。产品结构切片passed不表示App native、Windows/Linux、真实Pi/Provider、进程/并发负载或完整权限/PII链通过；043仍blocked，039整轮仍在进行。
