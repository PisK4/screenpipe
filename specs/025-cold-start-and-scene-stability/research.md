# Research: 冷启动安装与截图场景校验

**Feature**: `specs/025-cold-start-and-scene-stability`
**Baseline**: `49a241ece503df21dd84f717a046456e73a714b2`

## 1. 上游核查结论

- 上游仓库：`mediar-ai/screenpipe`，`main` 当前为 `b2f787a84`（2.7.153，2026-11-19）。
- macOS 隐私截图相关提交：
  - `887fb7165`（2026-11-15，`#7950`）：让整屏截图源与场景变化解耦，已是本地基线的一部分。
  - `4e0017051`（2026-11-18，`#7979`）：持久 redacted display stream 主要改 Windows；macOS 文件只补了 3 个 `CapturedPixels` 字段。
- 上游 `same_composition` / `validate_scene_excluding` 与本地当前实现一致，没有针对瞬时浮层的后续修复。
- `install-local-macos.ts` 是本 fork 的本地安装脚本，上游没有对应实现，因此没有可直接 cherry-pick 的安装修复。

**Decision**: 不等待上游；在本地做最小改动。保留上游已有的持久截图源和 policy generation 架构。

## 2. 安装状态分类

### 现状

`install-local-macos.ts` 在 `:224-231` 只接受 3030/11435 同 PID，并要求 `persistedFrames` 非空；`:267-268` 构建后再次检查；`:301-321` 要求新 PID 的帧计数连续增长；`:325` 用单一 120 秒窗口判定失败。

### 可行判据

- **完全未运行**：没有 3030/11435 listener，且 `ps` 中没有已安装可执行路径的 App 进程和交接 helper。
- **运行中暂停**：3030/11435 同 PID，且有已注册的主动交接身份；采集意图为 false，且 `/health` 的 `startup.phase=ready`。启动中的实例不得按 paused 放行。
- **运行中录制**：同 PID，采集意图为 true，现有健康检查继续适用。
- 仅凭 `persistedFrames` 不能区分“主动暂停”和“采集故障”，所以必须新增只读的 capture intent 暴露；不能从“没有新帧”推断。`not_running` 的暂停只能来自 `search-session.json` 的 `capture_paused=true`；解析失败或字段缺失按不可信处理。

### Decision

在 App 控制端口 11435 增加只读 `GET /install-state`，返回 `pid`、`capture_intended`、`capture_running`、`search_only`、`keep_search_after_quit`。安装脚本先用 3030/11435 同 PID 和交接身份核验，再读取该状态；无 listener 时归类为 `not_running`。新的 HTTP 契约只返回布尔状态，不含屏幕内容或密钥。

**Alternatives considered**:
- 从 `~/.screenpipe/search-session.json` 推断：只覆盖 Quit-to-search，覆盖不了托盘停止，且文件可能过期。
- 给 engine `/health` 加字段：engine 不知道 Tauri 的 `RecordingState`，需要跨 crate 传原子状态，改动更大。
- 用 `frames_db_written` 是否增长：正是当前 bug 的来源，不能区分主动暂停与采集故障。

## 3. 暂停意图保留

### 现状

`manual_handoff::prepare` 调用 `search_only::prepare_manual_handoff()`，后者 `persist(false)`；`search_only::restore_at` 对普通手动启动会清除 `capture_paused`，所以替代实例会重新开始录制。`CAPTURE_BEFORE_HANDOFF` 只在失败回滚时恢复旧实例，不影响成功后的新实例。

### Decision

安装脚本在确认旧实例 `capture_intended=false` 后，写入一个仅当前用户可读的 handoff intent 标记（内容含目标 CDHash、时间戳、`search_only` 标志）。旧实例的 `manual_handoff::prepare` 不读取该标记，继续只做排空；新实例在启动早期读取并校验标记（version、TTL、目标 CDHash 等于当前进程 CDHash），有效时保持 `capture_intended=false`，用户显式恢复后才清除。普通无标记启动仍沿用现有启动语义。标记在成功启动后删除，失败时由安装脚本清理；实现必须覆盖标记残留、过期和错误哈希三种情况。

`not_running` 路径在交换前读取 `~/.screenpipe/search-session.json`：仅当解析成功且 `capture_paused=true` 时写入同一标记（`search_only` 取 `resume_search_only`），否则按现有正常启动语义并记录诊断。

**Alternatives considered**:
- 修改 `search_only::prepare_manual_handoff` 对所有手动启动都保留暂停：会改变普通“打开新版本”的用户语义，范围过大。
- 通过 `osascript` 传环境变量：Apple event 不接受环境变量，且容易泄漏。
- 只处理 Quit-to-search，不处理托盘停止：不能覆盖用户所说的“暂停”。

## 4. 截图场景校验

### 现状

`same_composition` 比较全部 `Surface` 的 id/pid/app/x/y/w/h/alpha/layer；`validate_scene_excluding` 在比较前先要求 `before.len() == after.len()` 并调用 `same_composition(before, after)`。任何允许窗口的动画、浮层出现或消失都会产生 `SceneChanged`；`retry_scene_changes` 的 5 秒预算耗尽后整帧丢弃。

### 隐私分析

- 被排除窗口的像素必须在 `before` 计算出的 mask 中遮黑。若被排除窗口在取帧后移动、放大或新出现到未遮黑区域，当前帧可能包含未遮黑像素。
- 允许窗口的像素本来就是要记录的；它们的移动、alpha 或 layer 变化不改变“哪些像素属于排除窗口”的边界。允许窗口重新排序也不会让排除像素进入输出。
- 因此安全的放宽不是“只比较 allowed”，而是“对被排除表面保持严格；对允许表面只校验标题/策略”。这与交接文档中列出的“只比较 allowed=true”方向相反，但更符合隐私边界。
- 新出现的表面必须按当前过滤器判断：如果应被排除，则拒绝；如果允许，则放行。排除窗口的身份、几何、alpha、layer 或可见性变化都按 spec FR-006 严格拒绝；不放行“缩小后被旧 mask 覆盖”的窗口，避免在安全边界上引入不必要的几何推理。

### Decision

重写 `validate_scene_excluding` 的比较逻辑：

1. 保留 `before.len() == allowed.len()` 内部一致性检查。
2. 按稳定身份（id/pid/app）匹配 `before`/`after`；不再要求全量数组长度、顺序和所有字段相等。before/after 继续用 `retain_content_surfaces`/`is_desktop_backdrop` 剔除桌面 backdrop，规则不变。
3. 对每个 `before` 排除表面，`after` 必须仍存在且几何/alpha/layer 完全不变；消失、移动、缩放或层级变化都返回 `SceneChanged`。
4. 对每个 `after` 新表面，若按当前过滤器应排除则返回 `SceneChanged`；允许表面可以出现/消失/变化。
5. 对共同表面的标题变化保留现有策略检查；任何 allowed↔excluded 的策略转换都拒绝。
6. `same_dock_coverage` 和 Dock alpha 采样保持原样；Dock 覆盖变化仍拒绝。

**Alternatives considered**:
- 只比较 `allowed=true`：会忽略排除窗口移动/新出现，存在隐私泄漏风险，拒绝。
- 排除所有 `layer != 0`：菜单栏、Dock、状态栏等壳层需要遮黑，直接排除会泄漏，拒绝。
- 连续 N 次变化后放弃：最终仍可能用旧 mask 输出变化后的场景，不能证明安全；只应拒绝。
- 用旧 mask 包含关系放行排除窗口缩小：理论上被旧遮罩覆盖，但与 spec FR-006 的严格可见性要求不一致，也增加几何判断面，拒绝。
- 只延长 5 秒重选预算：不解决持续动画下的根本问题，且增加延迟。

## 5. 测试策略

- Bun：安装状态分类、阶段 A/阶段 B 决策、`--check` 输出、保留暂停标记的纯函数测试。
- Rust：`screenpipe-screen` 的 `validate_scene_excluding` 矩阵：允许窗口几何/alpha/layer/出现消失放行；排除窗口移动/放大/新出现拒绝；标题策略与 Dock 覆盖保持。
- 真实 App：`bun run app:install:local --check` 在当前环境分别验证正常录制与暂停（不实际替换）；真实替换需要用户单独授权。场景修复的真实观察以日志计数和 `/health` 对比为准，不承诺固定帧率。
