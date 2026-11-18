# Implementation Plan: macOS 分享控制识别的故障隔离

**Branch**: `fix/macos-sharing-control-ax-plan` | **Date**: 2026-11-18 | **Spec**: [spec.md](spec.md)  
**Input**: `specs/002-macos-sharing-control-ax/spec.md`  
**代码基线**: `e9a54cfd8ef9d01f415d26a027dff1f0e366b1d2`  
**流程参考基线**: `64b191af381fcc1ec8597c70d1081515f6e9408a`

## Summary

把 C 与 AX 查询完整性放在同一采集切片。先更正文档，再建立可重复的窄测试入口和原生分类证据，最后验证按 PID 保守隔离。目标是同时满足禁止像素为零、其他应用的新内容进入持久历史；仅减少 warning 或生成黑帧不算完成。

推荐设计保留现有 `window_sharing_control_ids`、`SharingControlCache`、`prepare`、`PreparedFrame::render` 与 writer。失败 PID 的全部 surface 在当次准备中不允许输出或 restore；可靠复查后可恢复。局部隔离是需要验证的设计，不是已证明安全的实现。

本轮只生成规划产物。独立 worktree 同步被自动审批分类器拒绝，未重试其他 Git 手段。模板从流程参考基线只读解析；没有运行会在主工作区生成文件的 setup-plan/setup-tasks，没有写 feature pointer。实施必须先完成工作区同步和编号冲突检查。

## Technical Context

- **模块与路径**：`screenpipe-a11y/src/platform/macos.rs` 的分享控制查询；`screenpipe-screen/src/screenshot_privacy/macos.rs` 的 cache/prepare/validate/render；既有 Bun 原生队列及隐私 fixture。
- **语言与依赖**：Rust 2021；沿用 Cargo.lock 中的 Tokio、image、cidre、CoreGraphics、CoreFoundation、parking_lot 与 once_cell。a11y 的 cidre 固定于 `8d0f7307d201d75328ed82ea0d4ca7bb0a649716`。Bun 使用现有项目环境，不加包、不改 node_modules、不升级依赖。
- **接口与调用方**：`window_sharing_control_ids(pid: i32)` 当前返回 `Result<Vec<u32>, String>`，唯一仓内生产调用位于 `macos.rs:609`。合成器 `sharing_controls` 的调用位于 before `:1286` 与 after `:1402`；`validate_scene_excluding` 的生产调用和 test wrapper 需要同步。没有 Tauri IPC/生成绑定变更。
- **数据与部署**：只改变内存分类和当次帧计划；不改数据库、配置、HTTP/CLI/MCP、单 writer。macOS 26/27 真机/隔离桌面需要真实 screen recording 与 Accessibility 授权，不自动操作系统授权面板。
- **验证工具**：Bun 测试队列脚本；受同一机器锁与 sccache 保护的两 crate Rust 单测；现有隐私色块判定和隔离 E2E。`test:tauri` 固定测试 `screenpipe-app` 和 `src-tauri/Cargo.toml`，不能冒充根 workspace 的两个 crate 测试。
- **性能与资源约束**：保留 `try_lock` 非阻塞行为、单次 AX messaging timeout 0.1 秒、既有 5 秒 capture deadline / 1 秒 queue deadline 和 native worker containment。0.1 秒不是整次遍历总时限。不新增长锁等待、无界并发或逐帧日志；不预设失败冷却时长。

## Constitution Check

| 检查 | 规划前与设计后结论 |
|---|---|
| 范围、基线、授权清楚 | spec 明确只规划；双基线、同步阻塞及原生证据缺口已记录 |
| 复用模块与兼容 | 沿用 producer/compositor/writer；无数据迁移；唯一查询调用者同步 |
| 录制与隐私同时成立 | 像素和新持久记录是两个不可替代的闸门；失败不放松保护 |
| 原生入口与测量 | 复用同一队列，新增限定采集测试模式；冷却策略先取证后决定 |
| 需求、任务和验收对应 | 见 tasks coverage 与 acceptance；所有实施检查初始为 not-run/blocked |
| 过程事实一致 | SDD 已合入主分支，但此 worktree 尚未同步；不再沿用“脚手架尚未合入”的旧说法 |

规划内容符合宪章；工作区同步及 native 语义/像素验证是实施放行闸门，尚未通过。本文没有自批实现。

## Project Structure

### Documentation (this feature)

```text
specs/002-macos-sharing-control-ax/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── tasks.md
├── acceptance.md
└── checklists/requirements.md
```

不创建外部 API contracts：本切片无新增对外协议。内部函数合同在本计划/data-model 中固定。`docs/superpowers/plans/` 不再建立重复的实施计划。

### Source Code (repository root)

以下均为后续实施范围，本轮未修改。

| 路径 | 动作 | 责任 |
|---|---|---|
| `apps/screenpipe-app-tauri/scripts/native-build-queue.ts` | 修改 | 在现有队列新增限定 `capture-test`，不另建锁/cache |
| 同目录 `native-build-queue.test.ts` | 修改 | 命令映射、包范围与参数拒绝测试 |
| `apps/screenpipe-app-tauri/package.json` | 修改 | `test:capture` 指向现有队列 |
| `docs/macos-dev-builds.md` | 修改 | 新入口与被阻塞时的处理 |
| `crates/screenpipe-a11y/src/platform/macos.rs` | 修改 | 仅分享控制使用精确分类读取；同文件测试/ignored native eval |
| `crates/screenpipe-screen/src/screenshot_privacy/macos.rs` | 修改 | 注入查询缝、本地 cache 测试、当次隔离/前后复核及 render 回归 |
| `crates/screenpipe-screen/examples/privacy-fixture/macos.m` | 修改 | 保留 pair 模式，新增两进程角色和可识别变化序号 |
| 同目录 `README.md` | 修改 | fixture 使用与故障/颜色证据限制 |
| `apps/screenpipe-app-tauri/e2e/macos-sharing-control.e2e.ts` | 新增 | 安全端口预检、隔离数据、真实故障与新持久记录对应 |
| `docs/TESTING.md` | 修改 | 追加单 PID 故障→恢复、像素与落盘验收指针 |
| 原交接临时文件和 `/tmp` 复核 | 修改 | 单独文档任务，保留历史归属，不混入代码修复完成声明 |

## Implementation & Dependencies

### D0：修正文档证据（FR-006）

目标文件：

- `/var/folders/ml/fp6q35y16cdc2_mf4qv0zrw80000gn/T/screenpipe-macos-sck-consent-bug-handoff-2026-11-17.md`
- `/tmp/screenpipe-macos-sck-consent-handoff-review-2026-11-17.md`

修改前重读全部内容。临时文件若不在，按本文明确的纠正内容保留仓内修订说明，不生成假原件；不向外部服务上传私有材料。

更正内容：

1. `requireAlert` 命中仅表示方法名出现在日志，删除“稳态三项全部为 0”作为弹窗验收的断言。可见 UI 观察需单独记录；其余两个关键词也是辅助证据。
2. D 普通 CG 空图像错误由 producer 下一轮恢复，历史间隔约 0.6 秒；同一时段独立 SceneChanged 不证明该错误走即时重试。
3. C 补历史当前构建约 25 分钟窗口、14 条 warning、全部 AX -25204、未见 busy、已缓存帧与随后 recovery；warning 去重，不能当失败帧计数。
4. B 的 7 pass 是实际运行结果，helper 真值表不足以捕获调用点反转。本轮 TS 检查未完成；原交接的 typecheck 声明保留原会话归属，不冒称已重复验证。
5. WindowManager 行号 419 → 418，Dock 为 417，索引分别列明。
6. 旧复核第 1/2 项从当前 Must fix 中降为已取代的历史观察；去掉现行结论中的“已确认隐私 fail-open”“可靠复查恢复不安全”“requireAlert 假警报”。读取不完整尚未证明用户排除内容泄露。

D/E/Dock 性能只保留升级条件：持续无法恢复或新帧停滞；拿到原始身份与可见影响；测得实际热路径负担。F 见 quickstart 的独立授权安装附录。

### D1：受队列保护的采集测试（FR-005）

新增 `capture-test` 模式和 `captureTestCommand(args: string[]): string[]`。首参数只允许 `screenpipe-a11y` 或 `screenpipe-screen`；后续在 `--` 前只允许一个非 flag filter 和 `--features e2e`，filter 与 features 的先后顺序均接受并测试；在 `--` 后只允许本计划需要的 `--list`、`--nocapture`、`--ignored`、`--exact`。拒绝 `--manifest-path`、额外 `-p`、profile/target/cache 覆盖及缺失包；不引入任意命令执行接口。

```ts
// 命令构造结果示例；REPO_ROOT 沿用脚本现有常量。
[
  "cargo", "test", "--manifest-path", join(REPO_ROOT, "Cargo.toml"),
  "--profile", "debug-dev", "--lib", "-p", "screenpipe-screen",
  "screenshot_privacy", "--", "--list",
]
```

`BuildMode`、`modeLabel`、`perform`、main 白名单和 usage 一起增加模式。调用现有 `localSccacheEnvironment()` 与 `run`，持有现有队列锁；不改变旧 `nativeTestCommand` / `test:tauri`，不运行与 crate 单测无关的 frontend pre_build。

`package.json` 新增 `"test:capture": "bun scripts/native-build-queue.ts capture-test"`。先写命令构造/拒绝测试，确认失败，再实现并运行 Bun 测试；随后用 `--list` 确认两个 package 的过滤器实际匹配用例。命令在此任务完成前不存在，不应提前运行或声称通过。

### D2：查询完整性与 native 取证（FR-001、004）

推荐错误合同：

```rust
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum SharingControlError {
    PermissionUnavailable,
    Busy,
    Unavailable { stage: &'static str, cause: String },
}

pub fn window_sharing_control_ids(pid: i32)
    -> Result<Vec<u32>, SharingControlError>;
```

实现 `Display` / `Error`。stage 只用固定操作名 `AXWindows/AXChildren/AXRole/AXTitle/AXPID/AXWindowID`，cause 只保留 native error code 或固定类型错误，不输出属性值/窗口标题/上下文。全局权限失败不能转成局部成功；锁忙保留非阻塞。

**取证闸门**：比较可见普通 AppKit 窗口、合法不提供可选属性的窗口及本轮创建的暂停/恢复合成进程，记录各属性的实际状态。现有 `macos_ax_fixture.swift` 没有真实可见 NSWindow/native ID，仅可作 AX 读取对照，不是分享控制正例。确认合法 absent/unsupported 与 cannot-complete、timeout、invalid-element、类型错误的区别。不能区分的属性保持阻塞，不机械将所有 `None` 改为错误。

生产读取只读必要属性：先 role，明确非按钮不读 title；按钮才读取 marker title；child 或 window 的 PID/ID 不可信不能默默返回完整空集合。通用 `get_string_attr` 用于很多其他路径，保持其合同不变，专用读取留在分享控制函数附近。

纯判定缝及测试输入：

```rust
fn sharing_marker_matches(
    role: Result<Option<&str>, SharingControlError>,
    title: Result<Option<&str>, SharingControlError>,
) -> Result<bool, SharingControlError> {
    if role? != Some("AXButton") { return Ok(false); }
    Ok(title? == Some("WindowSharingSessionButton"))
}
```

| role | title | 预期 |
|---|---|---|
| AXButton | WindowSharingSessionButton | true |
| AXButton | 合法无值/其他 title | false |
| AXStaticText | 不读取/无关错误 | false，不产生 native title 查询 |
| 读取失败 | 任意 | Err |
| AXButton | 读取失败 | Err |

纯测试不证明 native absent 语义。原 marker 精确匹配测试保留；真实系统 marker 正例若没有环境，单独记录 not-run。错误类型变化与唯一生产调用者同步编译；此阶段可以保持 compositor 原来的整帧保护，直到 D3 全部通过。

### D3：当次失败隔离、缓存与前后校验（FR-002、003、004）

内部结果与测试缝：

```rust
struct SharingControls {
    ids: Arc<std::collections::HashSet<(u32, i32)>>,
    failed_pids: std::collections::HashSet<i32>,
}

fn sharing_controls_with(
    cache: &mut SharingControlCache,
    policy: &Arc<Policy>,
    surfaces: &[Surface],
    pids: &[i32],
    inherited_failures: &std::collections::HashSet<i32>,
    query: impl FnMut(i32) -> Result<Vec<u32>, SharingControlError>,
) -> Result<SharingControls, SharingControlError>;

fn apply_sharing_controls(
    surfaces: Vec<Surface>, allowed: Vec<bool>, controls: &SharingControls,
) -> (Vec<Surface>, Vec<bool>);
```

先提取查询闭包，保持旧行为并用本地 `SharingControlCache` 测试，不重置全局 cache；随后实现新合同。生产 wrapper 取得既有锁后传真实函数。保持 capture worker 的 containment，不新增线程或锁等待。

1. cache 增加 `Option<Arc<Policy>>`，完整复用要求 policy `Arc::ptr_eq`、原始 surfaces 全字段和 PID 集相同。每个 cache 仍有界，仅保存当前 scene，不建无限 PID map。
2. Busy/可隔离 Unavailable 写入当次失败 PID；PermissionUnavailable 原样失败。失败或继承当次失败集合时缓存为 `complete=false, policy=None`；只有完整成功结果保存 `Some(policy.clone())`，不新增其他失败标志。下一次 prepare 必须重新查询，不能因 scene 不变永远不恢复。
3. 对失败 PID 的**全部** surface（含非 layer-0）保留合成顺序，设 `allowed=false`。即使旧 cache 存有该 PID 的控制 ID，也不能把它先从 surface 中删掉而跳过黑遮罩。不得为该 PID 调 `restore_layer`，预置旧 layer 也不能绕过。
4. 对完整 PID 保留正向识别 ID 过滤；基础 allowed 只能保持或收紧，不能把用户原 false 改 true。
5. 原始 before scene 与基础 allowed 保留；生成当次分类与 operations，再做 after 的相同 backdrop 过滤及完整 scene/native 复核。
6. after 携带 before 失败集合；这些 PID 同次不重查或解除遮罩。其他 PID 保留原复核语义，不能无条件复用所有 before 结果并删除 after 查询。
7. after 新增失败，或有效控制 ID 集改变，意味着现有 operations 不再适用，拒绝该次帧并走现有有限 SceneChanged retry。下一次重新准备时才可以以新失败集合构建遮罩。
8. `validate_scene_excluding` 增加 `failed_pids: &HashSet<i32>`，标题变更时的判定为：

```rust
!failed_pids.contains(&after.pid)
    && !excluded_ids.contains(&after.id)
    && window_allowed(filters, detector, &after.app, &after.title, after.pid)
```

测试 wrapper 传空集合；所有调用者同步。保留空标题、原始 identity/geometry/stack/alpha、allowed native ID/PID 和 policy generation 的检查。被暂停的 PID 不影响其他应用 title 校验。

9. 通过当前 policy 校验后才 publish。可靠新查询后可正常恢复；失败名单仅属于一次 prepare，不成为永久黑名单。已准备帧仍保留自己的 policy/scene，旧层和缓存不能被用于另一身份。

**安全论证的限度**：整 PID 遮罩是收紧方向，但不能仅凭 false 推断所有像素安全。必须检查操作顺序、半透明 overlap、其他应用 restore、Dock 缩略图、旧 cache 和落盘图。证明不了时保持 withhold，该目标记未完成，不以更改需求接受原故障。

**必须的回归用例**：

| 场景 | 断言 |
|---|---|
| A 查询失败，B 成功 | A 的全部层 false、B 原 allowed 不变 |
| before A 失败、after 可能成功 | after 对 A 的 query 闭包若被调用即 panic；A 仍 false，稳定 scene 能发布 |
| before 成功、after 新失败或 IDs 改变 | 拒绝旧 operations，不发布未保护像素 |
| 下一次 prepare A 成功 | 确实重查，恢复基于当前 policy，不依赖重启 |
| 同 scene 不同 policy Arc | 不命中旧完整 cache |
| geometry/order/alpha/PID/window ID/title | 失效/重试符合原 policy 和当前失败集合 |
| 预置旧失败 PID restore layer | 无 Draw::Restore、无禁止像素 |
| 原本被排除窗口 | 永远不能由分类结果改成 true |
| 全局权限失败/第一帧前失败 | 明确失败，不吞掉授权，不冒称有效持久化 |

测试复用 `surface`、`test_policy`、`solid_buffer`、`solid_rgba`、`layer_rect` 和现有 render helpers。至少一个真实 PreparedFrame 渲染用例验证禁止 magenta 为零且健康 cyan 保留；不只测新 helper 返回的布尔值。

### D4：双进程原生故障与持续持久化（FR-001–005）

现有 `macos.m` 的 cyan/magenta 窗口同 PID，不能证明进程隔离。保持原输出目录参数和默认 pair 行为，新增 `pair/allowed/blocked` 角色。两进程模式不运行 pair 的重建对方窗口逻辑；每个进程输出 PID，健康窗口显示/改变合成序号或条码。序号从保存图中读取，避免旧缓存也使测试通过。

在现有 Rust tests 增加 ignored `sharing_control_isolated_pixel_eval`：测试持有原队列时，用系统编译器在独立临时目录编译 fixture；只管理自己创建并确认身份的合成进程。检测 TCC，短暂停止 target 响应并确认真实 AX 错误，恢复 target，退出清理必须先恢复。无目标错误或无权限记 blocked，不将“图像没变”记覆盖成功。

像素阈值复用 `screenshot_privacy_probe`：magenta `R>200,G<60,B>200`，cyan `R<60,G>200,B>200`；对全部内存像素和重新打开的 JPEG 计数。主故障 lane 用 `WindowFilters::new(&[], &[], &[])`，先证明正常 target magenta >100、healthy cyan >100；不能沿用旧 probe 默认 include/exclude 规则预先排除 target。暂停 target 后移动 healthy 窗口一次，使原 complete scene cache 自然失效；待 scene 稳定并观察到实际 AX 失败，故障后新准备帧的 magenta 必须为零、cyan >100。恢复 target 后 magenta 应重新出现。每张图记录 captured_at 与 prepare 阶段；旧 PreparedFrame 标明来源，不计入新进度或冒充故障后的新帧。故障期间至少三个不同健康序号在新增记录中出现；另外的明确用户排除 lane 始终要求其禁止标记为零。probe 的 SnapshotWriter 文件证明不等于 App DB 证明。

新增隔离 E2E `macos-sharing-control.e2e.ts`，复用现有测试模式但不能直接调用会终止占用端口进程的 launcher。先对独立数据、端口和实例身份预检，冲突停止；真实签名/TCC 与正确权限准备好后启动。用真实故障窗口对应健康新序号、截图文件、DB 新 ID/timestamp 与 `/search` 可读记录，旧历史仍可查。`/health`、计数增长只是辅助，重复旧图不算。

覆盖：不重叠、重叠、半透明边缘、用户明确排除窗口/Dock 缩略图、policy 变化、暂停恢复、正常隔离实例重启。不是对用户 App 或生产数据做故障测试。

同分辨率/采样/scene 下，正常、故障、恢复各测 60 秒；记录 AX 实际调用数/耗时、prepare p50/p95、超时、重试、新持久帧间隔、CPU/内存。默认采样及设备支持的最高配置分别观察，避免同时编译/额外录屏。现有预算无法满足时如实 failed/blocked，先解释原因；不临时新增 cooldown 或降低隐私让测试变绿。

## Migration & Recovery

无数据库/配置迁移。失败恢复通过下次完整查询，scene/policy 变化通过既有 generation/invalidations，不清用户目录。不要求安装或重启生产 App。隔离 fixture 的停止/恢复仅对本次创建且启动身份匹配的进程；测试终止也必须恢复目标。

F 仅随下一次明确授权的计划内安装执行现有 `app:install:local`：新 receipt verified、正确 PID/CDHash/端口/原数据库、旧历史可读与新帧连续增长。历史 receipt 不改写；没有新授权不执行安装。

## Validation Plan

精确执行顺序、命令与证据限制见 [quickstart.md](quickstart.md)。以下入口需 D1 实现后才存在。

| 需求/场景 | 命令或操作（应用目录） | 预期 | 证据 |
|---|---|---|---|
| FR-005 | `bun test scripts/native-build-queue.test.ts` | 旧入口不变、新命令及拒绝测试通过 | acceptance A1 |
| FR-001 | `bun run test:capture screenpipe-a11y sharing_control -- --list` 后专项运行 | 非零用例；完整/合法缺失/错误正确分类 | A2 |
| FR-002/003 | `bun run test:capture screenpipe-screen screenshot_privacy -- --nocapture` | isolation、scene/cache、原 render 回归通过 | A3 |
| FR-001/002/004 | `bun run test:capture screenpipe-screen sharing_control_isolated_pixel_eval -- --ignored --nocapture` | 实际 AX 故障、零禁止像素和健康新序号 | A4 |
| FR-002/003/004 | 隔离 E2E 新入口（见 quickstart） | 新 ID/时间/内容落盘、历史可查、恢复与暂停正确 | A5 |
| FR-005 | 三段 60 秒测量 | 记录实际查询、预算及新记录间隔 | A6 |
| FR-006 | 逐条核对临时文档修订 diff | 无过度结论或假 verified | A7 |

不盲跑全仓。受支持队列/cache 不可用则停止原生检查；零测试、静态代码检查、任务勾选或 SDD analyze 均不算功能通过。

## Complexity Tracking

- 仅查询闭包和本地 cache 是必要测试缝，不构造 AX 抽象框架。
- 队列仅增加固定两个 crate 的测试模式，原因是原 `test:tauri` 固定另一 workspace；不创建通用 shell runner。
- 两进程 fixture 必需，旧同 PID fixture 无法验证此缺陷。保留旧模式避免破坏既有隐私回归。
- 不引入负缓存、长期失败 PID map、每 PID worker、配置项或公共 API。
