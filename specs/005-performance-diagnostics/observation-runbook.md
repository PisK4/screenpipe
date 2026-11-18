<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 常驻诊断采样观察手册

**启动日期**：2026-11-18  
**任务**：`com.screenpipe.diagnostics-sample`（用户级 LaunchAgent）  
**plist**：`~/Library/LaunchAgents/com.screenpipe.diagnostics-sample.plist`  
**调度**：`StartInterval 300`、`RunAtLoad true`；每次执行 `bun scripts/diagnostics-sample.ts --once`  
**数据**：`~/.screenpipe/diagnostics/resources-YYYY-MM-DD.jsonl`（目录 0700、文件 0600，保留 14 天）  
**日志**：`~/Library/Logs/screenpipe-diagnostics.log`

安装时可能因 `RunAtLoad` 与手动 kickstart 出现两条相邻记录；稳定后间隔为 300 秒。

## 汇报

在当前 `Master-2` checkout 执行：

```bash
# 完整交接包：窗口统计 + 任务状态 + 数据新鲜度 + App 身份/健康 + key 可用性 + 日志尾部
mkdir -p ~/.screenpipe/diagnostics/reports
bun scripts/diagnostics-summarize.ts --hours 24 --report > ~/.screenpipe/diagnostics/reports/report-$(date +%Y%m%d-%H%M).txt
```

报告写在 `~/.screenpipe/diagnostics/reports/`，比 `/tmp` 更耐久，重启后仍在。新会话可以直接读取最新报告文件，也可以把内容整段粘贴。更长窗口用 `--hours 168`（7 天）；指定文件用 `--file <path>`。报告已按 PID/`engine_started_at` 分段差分，并对日志做密钥脱敏。

## 新会话触发语

对话关闭后，在新的 Claude Code 会话中打开本仓库并粘贴：

```text
先读取 ~/.screenpipe/diagnostics/reports/ 下最新的 report-*.txt，以及
specs/005-performance-diagnostics/observation-runbook.md、acceptance.md、spec.md。
如果最新报告不存在，先运行：
bun scripts/diagnostics-summarize.ts --hours 24 --report

然后按报告定位问题。要求：
1. 先按手册的排障表归类，列出证据（哪个字段、哪一行）。
2. 给出根因假设和最小修复方案；区分“口径正常”与“真实异常”。
3. 不要重启 App、不要改 LaunchAgent、不要改采样数据、不要提交；
   涉及代码、安装或权限的改动，先说明并等我确认。
4. 如果报告不足以判断，列出还需要的最小命令或信息，不要猜。
```

## 每周检查

```bash
launchctl print gui/$(id -u)/com.screenpipe.diagnostics-sample | rg "state|runs|last exit"
tail -1 ~/.screenpipe/diagnostics/resources-$(date -u +%F).jsonl
wc -l ~/.screenpipe/diagnostics/*.jsonl
bun scripts/diagnostics-summarize.ts --hours 168
```

`state=not running` 在 `StartInterval` 两次运行之间是正常的；看 `runs` 是否增长、`last exit code` 是否为 0、最新 `ts` 是否新鲜。

关注顺序：

1. **是否还在采样**：最后一条 `ts` 距今不超过约 10 分钟；`last exit code = 0`。
2. **采集是否受损**：`frames_dropped`、`silent_loss` 的增量；所有样本应为 `healthy`/`frame_status=ok`。
3. **内存趋势**：RSS 与 `footprint` 是否跨重启仍单调上升；单次波动不算。
4. **热缓存**：`frame_entries` 与 `estimated_total_bytes` 的增长速度。
5. **合成开销**：`render_bytes`、`prepare_bytes` 的每分钟分配流水，以及 `capture_renders/prepared_frames`。
6. **数据库**：读池/写池是否接近 `max`，`cache_size_error` 是否出现。

## 排障表

| 报告症状 | 先查 | 常见原因 | 修复 |
|---|---|---|---|
| `LaunchAgent：未加载或不可读` | plist 是否存在；`launchctl print gui/$(id -u)/com.screenpipe.diagnostics-sample` | 未加载、域名不对 | `launchctl bootstrap gui/$(id -u) <plist>`；不要覆盖同名任务 |
| `state=not running` 但 `runs` 增长、`last exit=0` | `runs`、最新 `ts` | `StartInterval` 两次运行之间，正常 | 无需处理 |
| 最新 `ts` 超过约 10 分钟 | 日志、`last exit`、`command -v bun` | 未触发、bun 路径失效、脚本报错 | 修正 plist `ProgramArguments[0]`，`bootout` 后 `bootstrap` |
| `last exit` 非 0 | 日志尾部 | 参数、路径或权限错误 | 按日志修复；不要反复 kickstart |
| `API key：不可用` 或 JSONL `HTTP 403` | `screenpipe auth token`、App 是否运行 | CLI 取不到 token、key 轮换 | 恢复 CLI/secret store；保持 auth 开启，不要豁免 |
| `健康：请求失败` / `App：未在监听` | `/health`、App 日志、端口配置 | App 未运行、端口变化、启动失败 | 正常启动 App；端口变化时给 plist 加 `--port` |
| `status != healthy` 或 `frame_status != ok` | `/health` 的 `preflight`、`unhealthy_reasons`、App 日志 | 权限、暂停、隐私过滤 | 按 App 提示修复权限或恢复录制；不要绕过 TCC |
| `silent_loss` / `frames_dropped` 增长 | 同一窗口的 health 计数、App 日志 | 真实采集丢失、系统负载、权限 | 先排除人为暂停/锁屏；真实丢失另立分析 |
| RSS/footprint 跨重启单调上升 | 多日趋势、热缓存条目、分配计数 | 泄漏或缓存增长 | 用 30s 窗口定位；无证据不改缓存或帧率 |
| `render_bytes`/`prepare_bytes` 很大 | 与 `prepared_frames` 的比率 | 正常分配流水 | 不当作泄漏；优化需另立切片和 A/B |
| `schema_version != 1` | `git log`、spec | 端点演进 | 更新汇总脚本或固定解析版本；不要盲解析 |
| 数据文件异常增长或未清理 | `ls -l`、prune 逻辑、时钟 | `keep-days`、权限、系统时间 | 手动归档；不要删当日文件；修正权限 |
| 计数器突然归零 | `pid`、`engine_started_at` | App 重启 | 正常；按重启段重新基线，不是丢数据 |

## 口径与限制

- 所有计数是进程内累计值：必须差分；进程重启后归零，按 `pid` 与 `engine_started_at` 分段。
- `render_bytes`/`prepare_bytes` 是分配/复制量，不是 RSS 或峰值。
- `restore_layer_clones` 含被 `Skip`/`Sample` 丢弃的克隆，不是复用率；复用看 `restore_reuses`。
- 300 秒分辨率适合趋势与回归检测，不适合毫秒级归因；短时爆发用按需窗口：

```bash
bun scripts/diagnostics-sample.ts --duration 30m --interval 30s --out-dir /tmp/diag-window
```

- 没有 A/B 对照，不能据此宣称任何优化收益；`page_cache_usage_bytes` 恒为 `null`。

## 停止与清理（需用户确认）

```bash
launchctl bootout gui/$(id -u)/com.screenpipe.diagnostics-sample
```

保留 `~/.screenpipe/diagnostics/` 供复盘；确认不再需要后再归档或删除。数据量约 0.5 MB/天、14 天约 7 MB。不要删除正在写入的当日文件。

## 已知运维点

- plist 的 `ProgramArguments[0]` 是安装时的 `command -v bun` 结果；若 nvm/工具链变动导致该路径失效，任务会报错，需要更新 plist 并重新加载。
- key 由 `screenpipe auth token` 每次解析，不写入 plist 或日志；出现 401/403 时先检查 CLI 是否能取到 token。
- 采样脚本只读计数，不读取屏幕、窗口标题或转写；不要为“更多信息”给它加正文采集。