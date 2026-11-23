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

## 5. 安装与录制验证通过，人工验收待完成

先说明一段走不通的路：用临时 example 探针走真实
`capture_monitor_frame_filtered`，被辅助功能权限挡住：

```
WARN continuous screenshot source could not prepare the next frame
  error=sharing-control scene metadata unavailable:
        pid=690: Accessibility permission unavailable for sharing-control identification
```

终端（运行探针的进程）没有辅助功能授权，`sharing_controls` 拒绝出帧，探针
随后被终止。**没有绕过 AX 检查。** 改用已安装的 `screenpipe.app`（自带权限）
采集真实帧来验收。

顺带修正一处早先的错误判断：移除 WindowManager 的 layer-0 表面**不会**让
AX 查询消失，其他应用的 sharing-control 查询同样需要辅助功能权限。

### 5.1 安装

```
$ bun run app:install:local
Build completed successfully!  (native-build-queue 6m 8s)
安装验证通过：PID 51011，持久帧连续增长，原数据目录不变。
旧 App 备份：/Applications/.screenpipe-local-install.CStvEF/screenpipe.app
```

签名身份 `Fenri Local`，版本仍为 2.7.151（debug-dev 构建）。

### 5.2 帧亮度前后对照

用 `ffmpeg -vf "format=gray,scale=1:1:flags=area"` 取每帧平均亮度
（`~/.screenpipe/data/data/2026-11-22/*_m4.jpg`）：

| 时间窗 | 帧数 | 整屏黑帧（`yavg=0`） | 说明 |
|---|---|---|---|
| 23:08–23:13（旧版） | 78 | 72 | 黑帧亮度恒为 0 |
| 23:14–23:16（旧版） | 14 | 0 | 同一旧版进程自行恢复，亮度 19–21 |
| 23:17:35–23:31:21（新版） | 199 | **0** | 亮度 4–193，均值 88.1 |

旧版在 23:14 自行恢复，说明该 bug 是间歇性的：新版的判断依据是安装后
199 帧无一整屏黑，而不是「旧版 100% 全黑」。最低亮度那帧（`yavg=4`，
23:30:01）是一段影院暗场动画，画面内容完整可辨，不是遮罩。

需要说明这个亮度指标的局限：整屏遮罩之外只剩一个亮 widget 的故障帧，平均
亮度也不是 0（旧版 23:08:42 那帧为 0 是因为 widget 极小）。所以判定主要靠
逐帧看图，亮度只作辅助。

修复前后的直接对照：

- 旧版 23:08:42 帧：整屏纯黑，只剩右上角一个天气 widget 亮块——正是本
  bug 的现场形态。
- 新版 23:17:05 起的帧：Herdr / Claude Code / Chrome 全部完整可见。

日志同时给出剔除证据（每个进程一次）：

```
INFO screenpipe_screen::screenshot_privacy::macos:
  ignoring WindowServer desktop backdrop surfaces in screenshot composition
  count=2 app=墙纸 layer=-2147483625
```

### 5.3 隐私未退化

- `cargo test -p screenpipe-screen` 中
  `fullscreen_excluded_user_windows_survive_filtering_and_stay_black` 走真实
  过滤链：全屏 `Private` / `Incognito` 仍在场景内且 `allowed=false`，渲染结果
  整帧全黑。
- `ordinary_apps_cannot_impersonate_shell_surfaces` 覆盖「普通应用取名
  Wallpaper / WindowManager、标题叫 Gesture Blocking Overlay」的情形，均不被
  当作 shell 表面剔除。
- 真机上未构造 `Private` 窗口做人工复核，**这一项留给手动验收**。

### 5.4 尚未覆盖

- **人工验收**：时间线端到端查看已由用户确认「看着还行」（2026-11-23）。
  真机上构造 `Private` / `Incognito` 窗口确认仍被涂黑，这一项仍未做。
- 旧版在 23:14 自行恢复的原因未查明，本记录不做因果解释。
- 见 §2.1：SCK 完全不返回壁纸窗口时仍会退回整屏遮罩，当前机器未触发。

### 5.5 合并与覆盖事故

修复最初只存在于 `fix/macos-desktop-backdrop` 分支。2026-11-23 01:31 有人从主
checkout（`Master-2`，不含修复）构建并安装了本地 App，覆盖掉 11-22 23:16 装的
修复版，当天上午黑屏复现。这不是构建问题，是修复未合入主干。

2026-11-23 12:56 以 `--no-ff` 合并进 `Master-2`（`d8ffb5f91`）后重新构建安装，
主干自此自带修复，同一路径的本地安装不会再退回 bug 状态。

判断当前装的是否修复版：

```
codesign -d --verbose=4 /Applications/screenpipe.app 2>&1 | grep CDHash
# 修复版（2026-11-23 12:56 安装）：70e12232...
```

再对照 `/Applications/.screenpipe-local-install.*/install.json` 的 `source`
字段确认构建来源。

## 6. 未做

- 未 push、未合并。
- `MAX_SAMPLES_PER_PREPARE = 4` 是否该按重要性分配名额，未改。
- `event_driven_capture.rs` 的黑帧放行判据（纵深防御）未改。
