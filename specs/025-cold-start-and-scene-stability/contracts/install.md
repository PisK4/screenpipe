# Contract: 本地安装接口

**Feature**: `specs/025-cold-start-and-scene-stability`

## `GET http://127.0.0.1:11435/install-state`

新增只读路由，挂在现有 App 控制端口，沿用 `with_control_server_boundary`（loopback + Origin/Host guard）。仅用于本机安装脚本；不返回屏幕内容或密钥。

### 请求

- 无参数、无认证头（与现有本机控制端口一致；外部 Origin 仍被拦截）。
- 安装脚本仅在已核验 3030/11435 同 PID 且交接身份匹配后调用。

### 响应 200

```json
{
  "pid": 34175,
  "capture_intended": true,
  "capture_running": true,
  "search_only": false,
  "keep_search_after_quit": true
}
```

字段均为布尔/整数；未知副作用无。无法提供服务时返回非 200（例如 capture 锁忙、状态不一致或启动未就绪）；安装脚本必须拒绝，不得猜测为 paused。

## `bun run app:install:local [--check]`

### 模式

| 模式 | 预检 | 替换 | 验证 |
|---|---|---|---|
| `recording` | 3030/11435 同 PID、交接身份、capture_intended=true、`persistedFrames` | 原子交换 + `aevtrapp` | stage A + stage B 帧增长且 `frame_status=ok` |
| `paused` | 同 PID、交接身份、capture_intended=false、`/health.startup.phase=ready` | 原子交换 + `aevtrapp` + 意图标记 | stage A + `capture_intended=false` |
| `not_running` | 无 3030/11435 listener、无当前用户 `screenpipe-app` 主进程/helper（含其他 worktree 构建）、bundle 签名/版本 | 原子交换 + `open -a` | stage A；`search-session.json.capture_paused=true` 时写意图标记并保持暂停，否则正常启动并记录诊断 |

### 退出语义

- `0`：阶段 A 通过；阶段 B 对 `recording` 通过，或 `paused`/可信持久暂停的意图验证通过；`not_running` 无持久暂停时 stage A 通过即成功。
- 非 0：预检、构建、交换或阶段 A 失败；保留 `install.json` 与备份。
- `recording` 阶段 B 超时：安装本身已替换成功；receipt 记 `capture_unverified`，stdout/stderr 必须明确区分“替换成功、采集未确认”，不得报成 stage A 失败。

### 意图标记

`~/.screenpipe/install-handoff.json`（0600）由安装脚本在 `paused` 或 `not_running` 可信持久暂停路径写入；旧 App 的 `manual_handoff::prepare` 不读取，新 App 启动早期读取并消费。普通手动打开 App 不读取；过期（600 秒）或 hash 不匹配时忽略并清理。
