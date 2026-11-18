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
bun scripts/diagnostics-summarize.ts --hours 24
```

更长窗口用 `--hours 168`（7 天）；指定文件用 `--file <path>`。输出已按 PID/`engine_started_at` 分段差分，可直接粘贴给 Agent 或团队。

## 新会话触发语

对话关闭后，在新的 Claude Code 会话中打开本仓库并粘贴：

```text
读取 specs/005-performance-diagnostics/observation-runbook.md 和 acceptance.md，
运行 bun scripts/diagnostics-summarize.ts --hours 24，汇报最近 24 小时的采样结果。
只读：不要调整 LaunchAgent、不要重启 App、不要修改采样数据。
如果发现异常，按手册列出证据和建议，等我决定下一步。
```

## 每周检查

```bash
launchctl print gui/$(id -u)/com.screenpipe.diagnostics-sample | rg "state|runs|last exit"
tail -1 ~/.screenpipe/diagnostics/resources-$(date -u +%F).jsonl
wc -l ~/.screenpipe/diagnostics/*.jsonl
bun scripts/diagnostics-summarize.ts --hours 168
```

关注顺序：

1. **是否还在采样**：最后一条 `ts` 距今不超过约 10 分钟；`last exit code = 0`。
2. **采集是否受损**：`frames_dropped`、`silent_loss` 的增量；所有样本应为 `healthy`/`frame_status=ok`。
3. **内存趋势**：RSS 与 `footprint` 是否跨重启仍单调上升；单次波动不算。
4. **热缓存**：`frame_entries` 与 `estimated_total_bytes` 的增长速度。
5. **合成开销**：`render_bytes`、`prepare_bytes` 的每分钟分配流水，以及 `capture_renders/prepared_frames`。
6. **数据库**：读池/写池是否接近 `max`，`cache_size_error` 是否出现。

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