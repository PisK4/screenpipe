<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G06/G01 批次四：磁盘用量、通知闸门与 Tauri SDK 宿主职责复核

基线：当前计划分支 HEAD `ba41990ab75b63dd308ea91a998c6bf2cf2e4d52`；产品树 `Master-2@e81e5e300`。三个路径由 `git hash-object` 与 `git ls-tree Master-2` 逐个核对，blob 均等于 queue 的 `current.blob`，`drift` 均为 `unchanged`。结论为 **C056 / C060 / C217 reviewed + keep**。本次是静态结构复核，未运行 Rust、Tauri、App、真实磁盘扫描、设置读取、通知面板或平台流程；三个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`apps/screenpipe-app-tauri/src-tauri/src/disk_usage.rs` 970 行（9 项测试）、`apps/screenpipe-app-tauri/src-tauri/src/notifications/gate.rs` 990 行（36 项测试）、`packages/sdk/tauri/rust/src/lib.rs` 1211 行（11 项测试）。
- caller 用根目录 `rg` 核对 Rust 模块、Tauri 命令、生成的 TS 绑定与 JS 客户端；测试数量只证明覆盖意图，不证明当前通过。
- 没有修改产品代码、依赖、配置或迁移；没有启动真实 App、Tauri runtime、recorder、磁盘扫描、设置存储或通知面板。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C056 `apps/screenpipe-app-tauri/src-tauri/src/disk_usage.rs` — reviewed + keep

**Interface 与调用方**

- 公共面：`Freshness`（`:37`）、`DiskUsage`（`:52`）、`MonitorUsage`（`:67`）、`DiskUsedByMedia`（`:74`）、`DiskUsedByOther`（`:82`）、`CachedDiskUsage`（`:91`）、`get_cache_dir`（`:102`）、`directory_size`（`:118`）、`TreeScan`（`:142`）、`scan_tree`（`:280`）、`readable`（`:306`）、`disk_usage`（`:376`）；`disk_usage_in` 是 `pub(crate)` 的测试 seam（`:390`），允许注入缓存目录而不碰用户真实缓存。
- 唯一生产 caller：`commands.rs:1050` 的 `get_disk_usage`，在 `:1063`/`:1065` 按 `force_refresh` 选择 `Freshness::Force`/`UseCache`，`:1068` 调用 `disk_usage`；前端绑定在 `lib/utils/tauri.ts:676`。`scan_tree`、`directory_size`、`readable` 没有模块外生产 caller，主要被本文件测试使用。
- 文件内 9 项测试（`:592-970`）：单趟扫描与旧实现参考值逐项对拍、媒体/音频/显示器归属、`recording_since` 只看 `data/` 直接子项、缺失目录空扫描、symlink 环不递归、`CachedOnly` 不扫描、8 个并发调用合并为一次扫描、温缓存/`Force`、数据目录切换使缓存失效。

**职责与关键不变量**

- 单趟递归扫描同时产出总大小、视频/音频、按显示器视频、`pipes/`、根目录 `*.log` 与最早录制日期；旧实现为总大小、媒体、pipes 各走一遍。
- `Freshness` 是真实的 CPU 合同：`CachedOnly` 永不扫描（后台遥测），`UseCache` 接受 1 小时缓存并在拿到扫描锁后重读一次以合并突发请求，`Force` 总是扫描且跳过锁后重读（显式刷新必须反映当下）。
- 缓存以 `canonical_dir_key` 绑定数据目录；空目录键或目录不匹配即失效（#2987），缓存内容含 `---` 也视为不完整重算；缓存写入失败只 warn，不影响返回值。
- 扫描器不下降 symlink，按链接自身大小计入总量；不可读子目录跳过并 warn，不让一个坏目录失败整次扫描；数据库大小包含 `secrets.sqlite` 与 journal；`other` 用 saturating subtraction。
- `readable` 的 0/GB/TB 格式是前端展示合同。

**Depth / deletion test**

- 删除该 Module 会把单趟扫描、`Subtree` 归属、缓存目录键、TTL/单飞与 `Freshness` 语义推回 `commands.rs` 或前端调用点；9 项测试正是通过这个 Interface 固定这些行为。
- 扫描器、缓存与格式化共享 `TreeScan`/`CachedDiskUsage`/目录键；把它们拆成多个文件只会围绕同一份扫描状态传递，增加浅层。没有第二种扫描策略、缓存后端或消费者需要独立 seam。

**Behavior clues（不在本项修复）**

- C056-B1：`Force` 故意跳过拿锁后的缓存重读，与 `UseCache` 的合并路径不同；这是产品语义，不是遗漏。
- C056-B2：缓存键先 canonicalize，失败才退回字符串裁剪；旧缓存空 `screenpipe_dir` 必须失效，避免切换数据目录后返回旧位置的大小。
- C056-B3：`SCAN_LOCK` 是进程级单飞；`SCAN_COUNT` 也是进程级计数，测试用 `TEST_SERIAL` 串行化相关断言。
- C056-B4：`scan_tree` 只把 `data/` 直接子项用于 `recording_since`，嵌套媒体仍计大小但不参与最早日期。

**风险与下一步**

- 真实大数据目录、权限失败、symlink 竞态、缓存文件系统错误与长时间运行未验证；9 项测试本轮未运行，keep 不是功能验收。
- 保持；若出现第二种扫描器/缓存策略或非 App 消费者，再以具体变化重定 seam；B1..B4 不在本项顺手修。

## C060 `apps/screenpipe-app-tauri/src-tauri/src/notifications/gate.rs` — reviewed + keep

**Interface 与调用方**

- 公共面分三组：
  - 降噪状态：`CRITICAL_TYPES` 与三个类型常量、`is_critical_type`、`QuietHours`、`within_quiet`、`NotificationGuard`、`suppressed`、`load_guard`、`guard_from_extra`、`parse_hhmm`、`suppressed_now`。
  - 重复抑制：`DEFAULT_REPEAT_COOLDOWN_MS`、`repeat_cooldown_ms`、`repeat_key`、`repeat_suppressed`、`repeat_suppressed_now`、`repeat_suppressed_peek`。
  - payload 提取：`notification_type_from_payload`、`title_from_payload`、`body_from_payload`、`pipe_name_from_payload`。
- 生产 caller：`notifications/routes.rs:270`（`suppressed_now`）与 `:290`（`repeat_suppressed_peek`）；`commands.rs:3414-3436` 是唯一记录点，调用 `suppressed_now` 与 `repeat_suppressed_now`；`disk_pressure_notifications.rs:272` 使用磁盘压力常量；`calendar/reminders.rs:306` 对会议提醒调用 `suppressed_now`。
- 文件内 36 项测试（静态计数，未运行）：master 默认/显式关闭、critical 穿透所有状态、snooze 边界、quiet 同日/跨午夜/空窗口、VIP 穿透 snooze/quiet 但不穿透 master、`HH:MM` 解析、guard 字段读取、payload 提取、重复键分隔、冷却边界、回拨时钟 fail-open、ledger 上限/淘汰、critical 不记录、peek 不写入、无标题不抑制。

**职责与关键不变量**

- 单一投递闸门：critical 类型（录制中断）绕过所有降噪状态，包括 master-off；master-off 压制一切（含 VIP）；VIP pipe 只穿透 snooze/quiet；无类型 payload 只在有降噪状态时被压制；设置读取/解析失败 fail-open。
- quiet hours 以本地分钟表示，`start == end` 为空窗口，`start > end` 跨午夜。
- 重复抑制键是 `(type, pipe, title, body)`，用 `\u{1}` 分隔防伪碰撞；默认冷却 90 秒，`system` 600 秒、`meeting` 300 秒；critical 与无标题告警不参与；回拨时钟不抑制；ledger 上限 256，先清过最长冷却的项，再淘汰最旧项。
- 一次告警只能由一个 choke point 记录：`/notify` 先用 `repeat_suppressed_peek` 只读，`show_notification_panel` 用 `repeat_suppressed_now` 检查并记录；两处都记录会把 HTTP 告警在毫秒内吃掉。

**Depth / deletion test**

- 删除该 Module 会把 critical/VIP/master/snooze/quiet 的优先级、重复键与有界 ledger 推回 routes、commands、calendar 与直接调用通知面板的生产者；36 项测试正是通过纯决策函数和注入时钟固定这些合同。
- 纯决策 `suppressed`/`repeat_suppressed` 与设置读取/ledger 共享同一个 `NotificationGuard` 与 choke-point 语义；拆成 policy/settings/ledger 多个文件会把必须一起读的优先级拆散，并扩大 Interface。没有第二种通知闸门或第二套配置来源。

**Behavior clues（不在本项修复）**

- C060-B1：只有 choke point 可以 check-and-record；`/notify` 的 peek 不写 ledger，这是修复“同一告警被问两次而丢失”的关键。
- C060-B2：critical 类型永远不被重复抑制，也不会写入 ledger；录制中断的第二次告警必须继续出现。
- C060-B3：设置读取/解析失败与回拨时钟都选择 fail-open；通知闸门宁可多显示，不可静默吞掉。
- C060-B4：ledger 的淘汰先按最长可能冷却清理，再退化为淘汰最旧项；上限 256 是有意的内存边界。

**风险与下一步**

- 真实 `AppHandle`/设置存储、系统时区/DST、通知面板渲染与 OS 通知权限未运行；36 项测试为静态核对，acceptance 仍 not-run。
- 保持；若出现第二种通知策略、第二种设置来源或独立消费者，再以具体变化重定 seam；B1..B4 不在本项顺手修。

## C217 `packages/sdk/tauri/rust/src/lib.rs` — reviewed + keep

**Interface 与调用方**

- 公共面：`init(config) -> TauriPlugin`（`:976`）、`ScreenpipeConfig`（`:154`）、`StartOptions`（`:214`）、`UiCaptureOptions`（`:255`）、`PermissionOptions`（`:205`）、`ScreenpipeState`（`:359`）、`ScreenpipeTauriError`（`:178`）、事件常量 `SCREENPIPE_EVENT_CHANNEL`（`:62`）与 `SCREENPIPE_EVENTS`（`:68`），以及权限/状态/快照 DTO。Tauri 命令本身私有，由 `generate_handler!` 注册：permissions/start/stop/status/snapshot/reveal/dispose/events（`:978-987`）。
- caller：`packages/sdk/examples/tauri-app/src-tauri/src/main.rs:13` 使用 `init`/`ScreenpipeConfig`；JS 客户端 `packages/sdk/tauri/index.js:8-15` 固定命令字符串 `plugin:screenpipe|screenpipe_*`，`:68-101` 逐一 invoke；`Cargo.toml` 的 `links = "screenpipe"` 与 `PluginBuilder::new("screenpipe")` 对齐权限命名空间。crate 标 `publish = false`，但 example 与 JS 客户端是实际消费者。
- 文件内 11 项测试：`UiCaptureOptions` 转换逐字段（2 项）、`StartOptions::into_recorder_options` 逐字段（2 项）、`resolve_output` 优先级/默认前缀/`.mp4` 补全/非 mp4 扩展（7 项）。命令接线、事件循环与错误路径没有单元测试。

**职责与关键不变量**

- 单一 `Recorder` 藏在 tokio mutex 后；`start` 拒绝 `AlreadyStarted`，`stop` 先 abort 两个事件任务再取走 recorder，`dispose` 尽力 stop 并清空状态；`status`/`snapshot` 读同一状态。
- focus 循环跳过首个 tick，间隔下限 50ms，连续 3 次 focused_app 错误后禁用该轮询并发出 fatal 事件；frames 循环 `interval_ms = 0` 时直接退出；两个循环在 recorder 消失时自然结束，并由 stop/dispose abort。
- `resolve_output` 优先级：显式 `output` > 单次 `output_dir` > 配置 `output_dir`；显式 `filename` 原样使用，仅在没有扩展名时补 `.mp4`；否则用 `filename_prefix` 或默认 `screenpipe` 拼时间戳文件名。
- 事件名表必须与 JS 侧 `SCREENPIPE_EVENTS`（`packages/sdk/session/index.js`）保持同一宇宙；plugin 识别名 `screenpipe` 必须与 JS 命令前缀和权限 schema 一致。

**Depth / deletion test**

- 删除该 Module 会把 recorder 生命周期、两个轮询任务、Tauri 命令序列化、输出路径解析与事件 taxonomy 推回宿主 App 或 JS bridge；11 项测试通过公共转换/`resolve_output` 固定了最容易漂移的字段和路径语义。
- 命令、事件循环与状态共享 `ScreenpipeState`/`SessionInner`；按命令或循环拆文件会把同一把 mutex 和生命周期分散，增加浅层。没有第二种 Tauri 宿主实现或第二个 recorder 适配器。

**Behavior clues（不在本项修复）**

- C217-B1：`SCREENPIPE_EVENTS` 与 JS 侧事件表是两份手工同步的清单，没有跨语言测试；新增事件必须两边同时改。
- C217-B2：`screenpipe_start` 在持有 `state.session` 锁时等待 `Recorder::start().await`（`:747-771`），并发的 status/snapshot/stop 会等启动完成。
- C217-B3：`screenpipe_stop` 先 `take()` recorder 再等待 `rec.stop().await`（`:805-822`）；stop 报错时状态已不再 recording，返回 Err 但 recorder 已移除。
- C217-B4：11 项测试只覆盖纯转换与输出路径；命令注册、事件循环、错误事件、权限超时与 reveal 都没有直接单元测试。

**风险与下一步**

- Tauri runtime、真实 recorder 启停、权限请求、事件投递、OS reveal 与 example App 未运行；11 项测试为静态核对，acceptance 仍 not-run。
- 保持；若出现第二种 Tauri 宿主/JS bridge 或 recorder 生命周期需要独立演化，再以具体变化重定 seam；B1..B4 不在本项顺手修。

## 批次结论

- 三项均 **reviewed + keep**，不新增切片计划，不改变产品代码、依赖或配置。
- C056 是单趟磁盘扫描 + 缓存/单飞的深 Module；C060 是通知投递的唯一策略闸门；C217 是 recorder 的单一 Tauri 宿主适配器。三者均不因行数或“文件内有多个分区”拆分。
- 真实 Rust/Tauri/App、磁盘、设置、通知与平台验收均 not-run；候选 acceptance 仍 not-run，integration 仍 not-integrated。
