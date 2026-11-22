# macOS 桌面 backdrop 误判修复：验证记录

日期：2026-11-22
分支：`fix/macos-desktop-backdrop`（worktree：
`../screenpipe-worktrees/macos-desktop-backdrop`）
基线：`3508fbf7a`（Master-2）

## 1. 修复的 bug

时间线截图出现「整屏黑 + 右上角一块亮窗」。

根因链（全部有代码锚点与现场实测）：

1. `is_desktop_backdrop` 用 `!has_native` 做守卫，假定桌面壁纸层在
   ScreenCaptureKit 里没有对应窗口。实测 `WindowManager/'Wallpaper'`、
   `墙纸/'Offscreen Wallpaper Window'`、`Window Server/'Display 4 Backstop'`
   的 `isOnScreen` 均为 `true`，守卫失效。
2. 默认忽略列表（`apps/screenpipe-app-tauri/src-tauri/src/store.rs`）里的
   `"Wallpaper"` 通过标题子串命中这两层，把它们判成要打码的窗口，各画一个
   全屏黑矩形。
3. 允许窗口要靠 `restore_layer` 逐个抓回来，但每次 prepare 只有
   `MAX_SAMPLES_PER_PREPARE = 4` 个名额，遍历顺序是从底到顶，名额被 Finder
   桌面、underbelly、通知中心 widget 吃光，用户真正在用的窗口全部留在黑色
   底下。

## 2. 最终代码行为

| 位置 | 改动 |
|---|---|
| `screenshot_privacy/macos.rs` `shell_owner()` | 新增 `ShellOwner` 枚举。有 owning application 时**只信 bundle id**（`com.apple.WindowManager`、`com.apple.wallpaper.agent`，均为现场实测）；Window Server 自身的表面没有 owning application，才按 owner 名识别。认不出来 → `Other` |
| 同上 `is_desktop_backdrop()` | 去掉 `!has_native`，改为「层区间 + `ShellOwner != Other` + 覆盖全屏」。签名里没有 `isOnScreen`，该标志无法影响判定 |
| 同上 `is_invisible_shell_chrome()` / `drop_invisible_shell_chrome()` | WindowManager 在 layer 0 的 `Gesture Blocking Overlay`（`kCGWindowAlpha=1.0` 但像素 alpha 全 0）直接不进入合成场景，不再抢恢复名额。`App Icon Window` 有真实像素，保留 |
| 同上 `prepare()` | 原生窗口查找拆成 `native_any_state`（id + pid）与 `native`（再要求可见）。身份识别与 backdrop 判定用前者，允许判定用后者 |
| `screenshot_privacy/sampling.rs` `decide()` | 名额归零时改为「有缓存则 `Reuse`，否则 `Skip`」：只停止新的原生采样，不连带丢弃已缓存的允许窗口图层 |

### 2.1 已知边界

- **`com.apple.wallpaper.agent` 未做签名校验**。它是 ScreenCaptureKit 报告的
  bundle id，不是经过代码签名验证的系统身份。名字与 bundle 都不认识的表面
  会保留并涂黑（安全降级）。
- **SCK 完全不返回壁纸窗口时不会剔除**。此时 `shell_owner` 只能拿到 `None`：
  中文 owner 名「墙纸」认不出来，`WindowManager` 也没有 bundle 可查 → 保留
  表面 → 该层若命中忽略规则仍会涂黑整屏。这是有意的安全降级，没有为此扩大
  名字白名单。现场（macOS 27.0 / Darwin 27.0.0）三个桌面层表面在 SCK 里都
  存在，所以当前机器上不会触发，但**这是一个尚未覆盖的场景**，不能当成已解决。
- **`isOnScreen` 翻转的原因未查明**。修复后判定不再依赖它，但别处若用它做
  隐私判断需要单独评估。

## 3. 自动化验证（已通过）

```
$ cargo test -p screenpipe-screen
test result: ok. 283 passed; 0 failed; 3 ignored   (lib)
集成测试全部通过（2 / 4 / 16 / 9 / 3 / 7 / 7 passed）
cargo 退出码 0

$ cargo fmt -p screenpipe-screen -- --check
（无输出）
```

新增/修改的测试：

| 测试 | 覆盖什么 |
|---|---|
| `window_server_backdrops_are_not_privacy_exclusions` | 四个 backdrop 层 × 现场真实身份（含中文「墙纸」+ bundle）；`Wallpaper` 名字配普通 bundle 不被剔除；无 bundle 时降级为保留 |
| `desktop_scene_never_blackens_the_whole_display` | 现场 11 个窗口 + 真实几何，过滤后不存在覆盖整屏的黑色矩形 |
| `fullscreen_excluded_user_windows_survive_filtering_and_stay_black` | 全屏 Private / Incognito 走**真实过滤链**后仍在场景且 `allowed=false`，按过滤结果渲染后整帧全黑 |
| `ordinary_apps_cannot_impersonate_shell_surfaces` | 名字叫 WindowManager、标题叫 Gesture Blocking Overlay 的普通应用都不受影响 |
| `invisible_shell_chrome_is_dropped_before_sampling` | 只跳过 WindowManager 的 `Gesture Blocking Overlay`，`App Icon Window` 保留 |
| `backdrop_removal_keeps_remaining_surfaces_in_their_original_order` | 剔除 backdrop 后其余表面顺序与判定不变 |
| `backdrop_appearance_is_removed_before_composition_is_compared` | before/after 用同一剔除规则，不产生假场景变化 |
| `sampling::tests::per_prepare_budget_ends_native_work` | 名额归零时缓存仍可复用 |

### 3.1 clippy

```
$ cargo clippy -p screenpipe-screen --lib -- -A clippy::while_immutable_condition
```

- **既有阻塞（与本改动无关）**：`crates/screenpipe-db/src/storage/in_place.rs:272`
  `clippy::while_immutable_condition` 是 deny 级错误，来自 Master-2
  （`6102ff07e`），会让整条 clippy 在 `screenpipe-db` 处中止。放行该 lint
  后 `screenpipe-screen` 才能检查完。
- 本次改动文件剩余 3 条 warning 均为既有代码（`chunks_exact`），不在改动区。

## 4. 现场模拟（仅窗口分类证据）

用真实窗口快照（2026-11-22 21:47，2560×1080）跑新旧判定对照：

| | 修复前 | 修复后 |
|---|---|---|
| 整屏黑矩形 | 2 个（墙纸 agent、WindowManager） | 0 |
| 不可见 shell 层进入合成场景 | 5 个 | 0（跳过） |

**这个模拟的适用范围有限**，只能作为「两个整屏黑矩形不再产生」的分类证据：

- 它只复刻了 backdrop 判定、忽略规则匹配与遍历顺序，**没有**复刻进程级
  `SAMPLE_MIN_INTERVAL = 5s` 节流，因此不能据此宣称「实际分配了 4 个采样
  名额」。
- 真实 `prepare` 会把 Dock 的整屏 bounds 记入 `redacted`，排在其后的
  Menubar 等表面仍可能进入恢复路径。所以也不能宣称「所有窗口都无需恢复」。

修复后是否真的出完整画面，需要真机帧来确认（见下一节）。

## 5. 真机验收：blocked

**未完成。** 尝试用临时 example 探针走真实
`capture_monitor_frame_filtered`，被辅助功能权限挡住：

```
WARN continuous screenshot source could not prepare the next frame
  error=sharing-control scene metadata unavailable:
        pid=690: Accessibility permission unavailable for sharing-control identification
```

终端（运行探针的进程）没有辅助功能授权，`sharing_controls` 拒绝出帧，探针
随后被终止。**没有绕过 AX 检查。**

因此以下证据**尚缺**：

- [ ] 修复后真实输出帧（时间线里应为完整桌面画面）
- [ ] 帧亮度（正常帧 `yavg` 应 > 20，故障时约 `0.77`）
- [ ] 时间线端到端验证

顺带修正一处早先的错误判断：移除 WindowManager 的 layer-0 表面**不会**让
AX 查询消失，其他应用的 sharing-control 查询同样需要辅助功能权限。

### 5.1 补齐真机验收的方法

在已授权辅助功能 + 屏幕录制的环境（例如已安装的 screenpipe.app）里：

1. 确认桌面层表面 `isOnScreen=true`（`/tmp/flip2` 或
   `SCShareableContent` 直接读）。
2. 让 screenpipe 采集若干帧。
3. 用亮度统计确认新帧 `yavg > 20`，且时间线显示完整桌面。
4. 用 `crates/screenpipe-screen/examples/screenshot_redaction_probe.rs` 确认
   被排除窗口（如 `Private`）仍然被涂黑。

## 6. 未做

- 未 push、未合并、未安装替换应用。
- `MAX_SAMPLES_PER_PREPARE = 4` 是否该按重要性分配名额，未改。
- `event_driven_capture.rs` 的黑帧放行判据（纵深防御）未改。
