<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C111 专用树遍历 worker 职责复核

日期：2026-11-28。仅静态阅读、caller 检索和 Git 身份复算；不改产品，不运行 Cargo、测试、App 或真实数据查询。

## 基线、身份与范围决定

- 复核基线：`ccbc4d00a500fc2492eb755d1092676e050a58d5`，独立分支 `feature/refactor-c111-worker-review`。
- `crates/screenpipe-capture/src/tree_walker_worker.rs`：1235 行 / 46859 字节；Git blob `94da9ad027840411cf5f292dd7d6741dfa6e90e5`；SHA-256 `2d8f7200dcc42fff0767da9375c4b1fdc4572911d4614e90924567a329540e80`。与 origin/current 历史 blob 相同；身份相同不代替本次完整职责调查。
- **当前结构判 keep，不创建产品 slice**。专用线程、请求串行、generation、超时隔离、暂停清理和后台续读共同实现同一个 worker 生命周期；平台 walker、录制写入和隐私最终门已有各自 owner。
- C111 由 pending / undecided 变为 reviewed / keep；implementation、acceptance、integration 仍为 not-started / not-run / not-integrated。结构结论不是行为验收。

## 完整文件与 Interface

以下为物理行区间，含原注释和空行；子区间不重复累计：

| 行区间 | 内容 | 职责 |
|---|---|---|
| 1–25 | header、Module 文档、imports、线程上限 | 不可取消的平台调用由专用线程承载，逻辑池上限为 2 |
| 27–135 | command、slot、retired/state、metrics、公开结果/诊断、runner/factory、pending/dispatch | 同一生命周期的消息、所有权和状态表达；不是独立的存储或业务域 |
| 137–455 | `TreeWalkerWorker` 及 impl | 创建、串行请求、接收等待、隔离/恢复、暂停与只读诊断 |
| 457–561 | `spawn_worker_thread`、`run_worker` | 在线程内创建并使用 runner；处理 Walk/Suspend 与后台续读 |
| 563–588 | 三个私有策略 helper | publishable、需要续读、按实际 provider 时间退让 |
| 589 | 分隔空行 | 不调整格式 |
| 590–1235 | `#[cfg(test)] mod tests` | 646 行，含 fake runner、fixture、8 项合成测试和 1 项 Windows ignored 原生测试 |

生产区间 1–588 共 588 物理行，不把注释/空行扣除后称为另一种“代码行数”。没有为缩短 1235 行文件搬走测试。

| 公开 Interface | caller 需要知道的合同 |
|---|---|
| `spawn(name, initial_config) -> Result<Self>` | 创建命名 OS 线程；runner factory 在线程内执行；返回不代表真实平台初始化或首轮 walk 已成功 |
| `walk_with_timeout(config, timeout) -> Result<TreeWalkerWorkerOutcome>` | 跨 clone 先串行；通道失败走重启后重试一次，超时则返回 TimedOut 并隔离旧 slot；饱和是 outcome，不是正常完成 |
| `stats() -> TreeWalkerWorkerStats` | 清理已标完成的 retired 后返回逻辑 slot 数与累计计数；不是 OS 线程采样或延迟 SLA |
| `take_background_ready() -> bool` | 仅消费 current 的 ready 位；它不携带 snapshot，不直接写入数据库 |
| `suspend_with_timeout(timeout) -> Result<bool>` | 在 owner thread 排队 Suspend；true 是 current 的 ack，false 可以是无 current 或等待超时；不等于强制取消 COM 调用，也不证明所有 retired 已完成 |

上述三个公开类型在 `screenpipe-capture/src/lib.rs:20,26` 保留公开 Module 及 crate 根 re-export。私有 `TreeWalkRunner` / `RunnerFactory` / `spawn_with_factory` 已提供真实平台与多个 fake runner 使用的 internal seam，不新增 trait 或第二层 worker。

## 状态 owner 与跨层调用

### worker 内部

- `:186–207,237–305` 的 `request_serial` 跨 clone 串行化 walk/suspend；传入 timeout 包裹各自 response 等待，不包含此前取得串行锁的等待，不将它解释成整个调用的挂钟上限。
- `:307–343` response 超时先标 abandoned、计 timeout，再按 generation 隔离；TimedOut 是成功返回的 outcome，不走 `walk_with_timeout` 的 Err 重试分支。
- `:345–455` current/retired 的清理、两 slot 门、generation 和重启集中在同一 owner。超时后排队 Suspend 成功时，retired 跟踪的是清理完成标志，而非仅旧 Walk 完成；没有 current 时由下一次 dispatch 按上限懒创建。
- `:237–305,380–420` Suspend 保留在旧 walk 后方，不能安全中断正在执行的 provider 调用。暂停超时不立即新建 replacement，且不抛弃尚未完成的清理记账。
- `:457–561` factory、walk、suspend 均在线程闭包内使用；后台通过 `recv_timeout` 给新 command 先到达的机会，不把它误述成能抢占已开始的 OS 调用。
- `:496–558,563–588` Pending、retained work、UrlPending 触发续读；非 Pending Found 才 publishable。首次 publishable 与最终 quiescence 可以分别通知，ready 是可合并的位，不是每个 snapshot 的队列。续读延迟为实测 provider 时间与 10ms 的较大者，无上限 clamp；这是代码策略，不是实测 CPU 占比。

### 唯一仓内生产消费者：engine

全仓 tracked 源码检索公开类型与方法名后，直接生产 consumer 为 `crates/screenpipe-engine/src/event_driven_capture.rs`：

| 位置 | 用法与归属 |
|---|---|
| `:27,320,1172–1182` | 导入、CaptureParams 引用、每屏创建一个 worker |
| `:58–62,3642–3668` | 平台预算加 grace 后等待 walk；Completed / TimedOut / Saturated 分开处理；后两者通知 walk budget 与既有 UI 指标 owner |
| `:1384` | 锁屏、电源、DRM、schedule 暂停入口 Suspend |
| `:1479` | 焦点离开 Active 时 Suspend |
| `:3487` | 仅允许过滤后像素的路径 Suspend，不保留焦点文字 |
| `:3672` | 当前屏不承载焦点时 Suspend |
| `:3770` | 非 UrlPending 的 Skipped 结果 Suspend |
| `:3787` | NotFound 结果 Suspend |
| `:3805` | walk 期间丢失屏幕焦点所有权时 Suspend、丢弃 snapshot |
| `:1889–1895` | 无现成 trigger 才消费 ready，转为 Manual，经普通采集门与 SnapshotWriter 路径再次采集 |

Suspend 实际为 **7 处**，并非 6 处。仓内未找到生产 `stats()` caller，但该方法及返回类型是公开诊断合同，不能据此删除，也不能推定仓外没有使用者。App/CLI/MCP 不直接取得或持久化这个 worker 的后台结果。

### 平台和持久化不是本文件的新职责

- `PlatformTreeWalkRunner:103–119` 先 update_config，再调用 `paired_capture::run_accessibility_tree_walk`。后者 `paired_capture.rs:850–879` 将平台错误记录后转为 NotFound；因此 worker 的通道 Err 重试不等于每个 provider 错误都会重启。
- `screenpipe-a11y/src/tree/mod.rs:770–783,859–884` 已拥有平台 walker Interface 和选择工厂；`:913–939` 的 URL decorator 保留过滤并转发 update_config/suspend，不在 C111 重建平台 Adapter。
- `tree/windows.rs:208–278` 构造状态后在线程首次使用时 lazy 初始化 COM/UIA；`:281–304` 的 Drop/suspend 负责订阅与 retained 私有状态清理。专用线程不能改成随意复用的 blocking pool，suspend 不得移到 caller 线程执行。
- engine 的暂停、焦点/URL/截图一致性门、paired capture 与 SnapshotWriter 仍拥有最终录制判断和持久化。worker ready 不能绕过这些门，后台也不新增 writer。
- 已读 `docs/features/user-context/screen-context.md` 的采集/过滤/AX-OCR/持久化链及 `docs/TESTING.md:100–116,534–588` 的多屏、COM、前台响应和文字提取要求。其原生检查未执行；不能以该 checklist 中另一路 a11y recorder 的默认 tree 开关推断本 worker 不运行。

## 具名测试（仅源码定位，未运行）

全路径前缀为 `tree_walker_worker::tests::`。以下为源码声明，不是 binary 枚举名单或本次测试结果：

| 声明行 | 名称 | 源码断言范围 |
|---|---|---|
| 703 | `production_command_suspends_runner_before_resume_walk` | Suspend command 调用 fake runner，再恢复 walk |
| 734 | `pending_walk_continues_without_more_capture_requests` | 无新采集请求时后台到达 terminal、ready 可消费 |
| 769 | `publishable_capacity_snapshot_continues_retained_refresh_once` | 已可发布的 MaxNodes 仍续读 retained work、完成通知一次 |
| 833 | `discovery_notifies_once_while_full_cap_refresh_keeps_running` | discovery 首次可发布与最终 quiescence 分开通知，期间不刷屏 |
| 918 | `slow_provider_cost_controls_first_continuation_delay` | fake 的 30ms walk 加退让；55ms 断言不是生产性能测量 |
| 955 | `terminal_background_filter_suspends_without_another_request` | 后台进入 ExcludedApp 后自动 suspend、无 ready |
| 985 | `timed_out_request_never_starts_retired_continuation_or_repeat_teardown` | abandoned 旧请求不续读，旧 runner 只清理一次 |
| 1037 | `native_platform_worker_suspends_and_reacquires` | `#[cfg(target_os = "windows")] #[ignore]`；真实 Platform runner、专有 URL fixture、5000 节点/marker、suspend 后重新获取 |
| 1167 | `stuck_platform_calls_never_spawn_unbounded_workers` | fake 阻塞下两 slot、快速 Saturated、解除后恢复和 retired 清理 |

合计 9 项声明，其中 8 项 fake-runner 合成测试、1 项仅 Windows 编译且默认 ignored 的原生测试。本机为 macOS，本次全部未运行。合成测试在真实 OS 线程上执行 fake walk，不覆盖真实 UIA/COM，也未证明所有 clone 并发、任务取消、panic/通道失败、generation 回绕或 OS 线程退出时序。

## 结构判断：Depth、Locality 与 deletion test

删除这个 Module，线程亲和、串行请求、generation、隔离/恢复、排队清理与后台续读就会回流到 engine 热循环；它不是一个无价值的转调壳。caller 只提交 config、处理 outcome、请求 suspend 和消费 ready，复杂的线程状态留在 Interface 后，已有 Depth。

可以在不改变公开 Interface 的前提下将线程循环、状态或测试放到私有子模块；这在 Rust 中不是技术上做不到，也不必然扩大公开权限。此次不采用的原因是：状态和 command 本就在同一生命周期内集中，拆分不会消除 caller 的顺序/错误知识，也未发现分散的业务规则需要重新收拢，反而引入跨文件私有接线。纯策略 helper 很小且仅服务这个循环；为其另造 Module 不增加 Leverage。

已有 runner seam 同时承载真实 Platform Adapter 与多个 fake Adapter，已能在不碰桌面的情况下表达生命周期测试。仅搬走 646 行测试或提取 20 行平台包装不增加可验证能力，不以文件行数充当收益。保持当前 Locality，不创建 spec、依赖、公共路径或产品变更。

## 行为维护线索（不作为已确认缺陷）

- **C111-B1 — timeout 不是强制取消或整体 SLA**：`:195,238,277,326–335` 先串行再等待 response；超时只隔离并排队清理，正在执行的平台调用仍可继续，暂停 false 不代表全部私有状态已立即释放。
- **C111-B2 — retired 记账必须等清理**：`:245–260,395–419` 排队成功后用 Suspend completion 替代 Walk completion；否则先完成的 walk 可能掩盖尚未完成的旧清理。stats 的 slot 数不是 OS 线程实测。
- **C111-B3 — ready 是通知，不是数据交付**：`:496–518,563–580` 后台 terminal Found 直接置 ready，Pending 依靠 needs_background_continuation 先进入续读分支；修改两项分类必须一起复核。engine 再触发普通采集，不能直接写后台 snapshot。
- **C111-B4 — owner thread 与平台错误层次**：`:103–119,457–481` factory/walk/suspend 同线程；COM lazy-init 和 retained 清理归平台，paired_capture 将 provider Err 转 NotFound，不能混同于通道失败的单次重启。
- **C111-B5 — 公开诊断不因仓内无生产 caller 删除**：`:78–84,209–232` 与 lib re-export 保留；指标/ready 的原子操作各有用途，不为统一风格改变 memory ordering 或把 ready 当事件计数。

## 结论、状态与未运行

只新增本报告并更新唯一 queue、README 和 HANDOFF。C111 reviewed + keep；无产品 slice、无 Task 实施或候选级验收提升。总账由 103 pending / 137 reviewed 变为 **102 pending / 138 reviewed**；decision 由 99 undecided / 117 keep / 24 refactor 变为 **98 undecided / 118 keep / 24 refactor**。其余三维不变，完整 passed/integrated 仍仅 R15、R16、C210、C214。

未运行 Cargo、测试、App、真实录制/会议/凭据查询、原生验收、网络或 Provider 请求；未运行 Windows/Linux、多屏切换、真实 COM 退订、实际线程/CPU/延迟/负载、全部并发/故障/低盘/断电矩阵。结构 keep 不保证这些行为已通过。043/C125 保持 blocked，不重试；039 整轮继续，不关闭其他完整候选。
