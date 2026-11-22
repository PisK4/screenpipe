# Data Model: 冷启动安装与截图场景校验

**Feature**: `specs/025-cold-start-and-scene-stability`
**Note**: 本轮不新增数据库表、不迁移用户数据；以下为安装过程与场景校验的内存/文件状态。

## InstallMode

| 值 | 判定条件 | 允许的替换路径 |
|---|---|---|
| `recording` | 3030/11435 同 PID；`/install-state.capture_intended=true`；旧交接身份有效 | 现有 `aevtrapp` 交接；预检和 stage B 要求持久帧 |
| `paused` | 3030/11435 同 PID；`capture_intended=false`；`/health.startup.phase=ready`；旧交接身份有效 | 现有 `aevtrapp` 交接；不要求帧；保留暂停意图 |
| `not_running` | 3030/11435 无 listener；`ps` 无当前用户任何 `screenpipe-app` 主进程或交接 helper（含其他 worktree 构建） | swap 后 `open -a`；只要求 stage A |

任一条件冲突（例如有 listener 但 `/install-state` PID 不匹配、有进程但无 listener、paused 与 recording 信号矛盾、启动未就绪）→ 拒绝安装，不猜测。

`not_running` 在交换前读取 `~/.screenpipe/search-session.json`：仅当解析成功且 `capture_paused=true` 时视为可信持久暂停并写意图标记；解析失败、缺失或字段不可信时按现有正常启动语义并记录诊断。

## InstallStateResponse

由 App 控制端口 `11435` 的 `GET /install-state` 返回，仅 loopback，内容为布尔状态：

| 字段 | 类型 | 语义 |
|---|---|---|
| `pid` | integer | 当前 App 进程 PID；脚本必须与 listener owner 一致 |
| `capture_intended` | boolean | 用户当前是否希望采集（`RecordingState.capture_intended()`） |
| `capture_running` | boolean | 当前是否有捕获会话 |
| `search_only` | boolean | 是否处于 Quit-to-search 后台模式 |
| `keep_search_after_quit` | boolean | 当前设置；用于解释 search-only，不改变安装决策 |

响应不得包含屏幕内容、路径、密钥、数据库内容或用户文本。

## HandoffIntent

安装脚本在交接前写入的一次性文件 `~/.screenpipe/install-handoff.json`，权限 `0600`：

| 字段 | 类型 | 校验 |
|---|---|---|
| `version` | integer | 必须为 `1` |
| `target_hash` | string | 必须等于候选包 CDHash |
| `created_at` | RFC3339 string | 超过 600 秒视为过期 |
| `capture_intended` | boolean | 必须为 `false`（`paused`，或 `not_running` 的可信持久暂停路径写入） |
| `search_only` | boolean | `paused` 来自 `/install-state`；`not_running` 来自 `search-session.json.resume_search_only` |

生命周期：
1. 安装脚本在 `paused`（或 `not_running` 可信持久暂停）替换前原子写入；
2. 旧 App 的 `manual_handoff::prepare` 不读取该标记，保留现有排空语义；
3. 新 App 启动早期读取意图，校验 `target_hash`/TTL；有效则保持暂停/搜索模式并消费标记，用户显式恢复后清除暂停；
4. 成功启动或安装失败后由安装脚本清理；残留由下次启动按 TTL 清理并记录诊断。

## InstallReceipt

`install.json` 保留现有字段（source/backup/oldPid/oldHash/newHash/startedAt/newPid），新增 `mode` 与阶段：

`precheck` → `building` → `staged` → `swapped` → `launching` → `startup_verified` → `capture_verified` / `capture_unverified` / `intent_verified`

- `startup_verified`：stage A 通过（新 PID 注册、CDHash、端口、原 DB、startup.phase=ready）。
- `capture_verified`：stage B 通过（仅 `recording`，要求帧增长且 `frame_status=ok`）。
- `capture_unverified`：stage A 通过但采集写入未在独立截止时间内确认；不代表替换失败。
- `intent_verified`：`paused` 或 `not_running` 持久暂停路径的新实例仍保持 `capture_intended=false`。

## SceneValidation

内部输入/输出，不落盘：

- `Surface`：id、pid、app、title、x、y、width、height、alpha、layer。
- `Allowed`：每个 `before` Surface 的隐私判定；`false` 表示必须遮黑。
- `AfterAllowed`：每个 `after` Surface 按同一策略计算的当前隐私判定。
- `SceneDecision`：`Allowed` 或 `SceneChanged(reason)`。
- 规则：
  - 允许表面的几何/alpha/layer/出现/消失变化不单独拒绝；
  - `is_desktop_backdrop` 识别并由 `retain_content_surfaces` 剔除的 WindowServer 桌面 backdrop 不在比较集合内；before/after 必须使用同一剔除规则；
  - 排除表面消失、移动、缩放、alpha/layer 变化 → 拒绝；
  - 新出现 Surface 的 `AfterAllowed=false` → 拒绝；`AfterAllowed=true` → 允许；
  - 共同 Surface 的 allowed↔excluded 转换 → 拒绝；
  - 标题可用性变化（空↔非空）→ 拒绝；
  - Dock 覆盖变化 → 拒绝。
