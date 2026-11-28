<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C098 设备监控与中央 handler 重启预算职责复核

日期：2026-11-28。完整静态阅读、必要 caller/相邻 owner 核对与测试声明定位已完成；产品零变更。133 只完成设计与一次阻塞预检，未完成任何实施 Task。

## 基线与结构决定

- 代码基线：`17476b82f8fe1c5732af0a37e42c5a1e13bf4764`；独立分支 `feature/refactor-c098-device-monitor-review`，worktree `.claude/worktrees/feature+c098-device-monitor-review`。
- `crates/screenpipe-audio/src/audio_manager/device_monitor.rs`：3551 行 / 166956 字节；Git blob `2dc2edb7b24e37d7e4a0cae7a95e268c3f2daabe`；SHA-256 `6eac5f2eabbbe108a113468447fd0d5956fac8cbe6a332e7ba7e595252906a80`。与历史 blob 相同，但本次仍完整阅读，不以身份一致代替职责调查。
- **决定 refactor，限中央重启预算局部。** 四个生产记账点重复窗口/阈值规则，测试专用 RestartCooldown 又与生产到期恢复分叉。私有预算 Module 能集中实际规则并让测试直接调用，具有具体 Locality/Leverage，不是为减少行数搬文件。
- 其他监控编排当前 keep，理由和替代方案见下文；不改变默认设备切换、权限门、模型/设备生命周期或停止语义。R05/C099/C100 只读必要相邻位置，均不因本调查关闭。
- C098 的调查/决定推进为 reviewed/refactor；完整候选 implementation/acceptance/integration 保持 not-started/not-run/not-integrated。局部 133 是 planned/blocked/not-integrated；blocked 指预检，不是 Cargo 或产品测试失败。

## 完整文件分区与 Interface

| 物理行区间 | 职责及条件 |
|---|---|
| 1–89 | imports、macOS legacy output 判断、enabled/session 的 running 与 stream 状态组合 |
| 93–167 | 锁屏及 meetings-only 纯 gate；锁屏类型为 macOS 或 test 共享，并非全平台生产 |
| 176–335 | DeviceRecoveryBackoff、默认切换重试、枚举检查、错误分类、日志节流及断连恢复 helper |
| 342–550 | pinned fallback 类型、输入快照及纯决策 |
| 552–621 | 全局 DEVICE_MONITOR slot、SystemDefaultTracker |
| 624–688 | 保留配置意图的流释放编排、会议状态唤醒 |
| 690–2130 | start_device_monitor：初始默认设备同步、门控、健康/能力/断连恢复、sweep 与等待 |
| 2132–2145 | MonitorWake 与普通设备事件 500ms floor |
| 2151–2375 | pinned fallback effect sweep |
| 2399–2445 | Bluetooth mic gate effect sweep |
| 2447–2453 | stop_device_monitor：取出 handle 后 abort，不 join |
| 2455–2490 | test-only RestartCooldown 的文档、类型与实现，36 行 |
| 2492–3551 | cfg(test) tests，1060 行；2491 为分隔空行 |

表中未逐列的空行、文档和属性仍在完整阅读范围内。1–2454 是生产编排所在区间，不代表每行在所有平台编入；不能把 2492 之前全部当作生产实现。

`audio_manager/mod.rs:18` 公开复导出私有 device_monitor Module 的 pub 项，且 `lib.rs:47` 的 audio_manager 本身公开。因此 start_device_monitor、stop_device_monitor、DEVICE_MONITOR 是公开可达路径；crate 内 helper/fallback 词汇不因此变成 crate 外公开。不得因仓内 caller 少而缩窄路径。

仓内直接生产调用：manager.rs:564 启动、:703 停止、:1895 shutdown、:2638 Drop 异步清理；monitor 自己 :694 在启动前调用 stop。全局 slot 的单次锁不证明整个 start/stop 协议原子化，也不证明多个 manager 的全局串行。

## 相邻 owner 与状态合同

| 已核 owner / 位置 | C098 必须保留的区别 |
|---|---|
| manager.rs:495–579,740–1324 | start_device 可能因 gate 返回 Ok 而不启动；普通停止移除 enabled，stop_device_recording 保留意图，session 停止另移 bookkeeping |
| manager.rs:1875–2524 | current_devices 来自 recording_handles；模型能力刷新/handler 实际重启在 manager，三次/300 秒预算在 monitor；stale cleanup 排除 session 并核对 Arc 身份 |
| device/device_manager.rs:65–344 | per-device 操作准入后由独立 task 持有 guard；调用方取消/超时不撤销操作所有权，native teardown 失败保留 stream |
| meeting_piggyback.rs / piggyback_listeners.rs:1–64 | 会议设备选择/抑制由既有 owner 处理；监听 callback 只通知 Notify，不在 callback 执行设备恢复 |
| windows_output_follow.rs:350–502 | 平台输出跟随和 speaker watchdog 已有 owner；far-end piggyback active 时该 sweep 整体短路 |

is_device_actively_streaming 仅组合 DeviceManager::is_running、stream 存在与未 disconnected；不证明 callback 交付、非静音信号或录音 handle 存在。release helper 的名称集合前后差也不是所有 native 资源均已释放的证明。

锁屏 gate 连续 locked tick 仍要求 EnforceSuspended，先于 meetings-only gate；manager 的设备启动前后还有独立 gate。初始默认输入同步仍是 stop-old-first，初始输出及运行中普通默认切换有 start-first 分支；Windows communications 另有先停旧的流程，不能统一叙述为所有切换无缝或同一回滚合同。

尾部 sweep 顺序为 pinned fallback → meeting piggyback → Bluetooth gate → Windows output follow。普通尾部 DeviceEvent 才补足整轮 500ms floor；MeetingState 不受该 floor。Notify 不是事件队列，串行 await 可延长下一轮实际响应时间；不承诺固定两秒内恢复。

## 中央预算：四个真实记账点与测试分叉

状态只在单个 monitor task 内访问：Vec<Instant>、初始 false 的局部 AtomicBool、model_restart_pending 和本轮标志。重启执行不迁入预算 Module。

| 源码位置 | 当前生产行为与必须留在调用点的副作用 |
|---|---|
| 1631–1640 | 既有健康检查入口仅在 exhausted 时清理 age<300s；len<3 才清耗尽；不移到 pass 开头或新增 timer |
| 1642–1660 | 普通健康检查任一 handler 实际重启才 push 一次、清过期；设置 this_cycle，达到阈值输出原耗尽日志 |
| 1673–1706 | 能力变化且本轮已重启，仍可再实际重启并另记一次；达到阈值不清 pending，未耗尽才清；debug/warn 原文保留 |
| 1708–1732 | 本轮此前未重启的能力变更；成功设置 this_cycle 并记一次，未实际重启则 pending=true |
| 1742–1766 | pending 且未耗尽、且本轮未重启才尝试；成功记一次，未耗尽才清 pending；无重启时保留请求 |

窗口严格使用 age<300s，恰好 300 秒过期。记录仍先 push 再 retain；记录不因清理旧项而自动清除 sticky 耗尽位。record_restart 的返回值应表示本次清理后是否达到阈值，与持久 exhausted 位区分。四条耗尽日志均使用 len，故只读数量具有生产用途。

四个生产调用点均先检查未耗尽；测试直接调用预算 Interface 的第四次记录只是内部不变量场景，不证明生产会在耗尽后继续重启。同轮两次真实调用可分别记账；一次调用同时重启两个 handler 仍只记一次。

旧 RestartCooldown 仅 cfg(test)，耗尽后 record_restart 永久早返，无生产的到期恢复入口；只由四项旧测试使用。不能直接取消 cfg(test) 就接入生产，更不能运行旧替身测试后声称生产预算已验证。

## 测试：44 项同步声明，全部未运行

| 分组 | 数量 | 范围与限制 |
|---|---:|---|
| 普通设备事件 floor | 1 | 人工 elapsed，不测调度/真实通知时延 |
| 锁屏 gate | 3 | 边缘、连续 enforce、短序列；不打开/释放 native stream |
| meetings-only gate | 2 | 人工 waiting 序列，不运行会议或设备 |
| RestartCooldown | 4 | 测试替身，不覆盖生产到期恢复或四调用点 |
| backoff/重试/枚举外错误分类与日志节流 | 15 | 人工状态、时刻与错误，不执行完整设备恢复 |
| 默认输入变化与枚举 | 2 | 含 DefaultInputSwitchRepro 流程替身，不是生产 effect 执行 |
| pinned fallback | 17 | 纯输入决策；不证明 fallback 设备实际启停 |
| **合计** | **44** | **44 sync、0 async、0 ignored；无这些测试自身的 env 早退门控；全部 not-run** |

四项旧预算测试为 test_cooldown_allows_restarts_under_limit、test_cooldown_exhausted_at_limit、test_cooldown_stays_exhausted、test_cooldown_evicts_old_entries。133 计划保留 40 项原名、将四场景映射到真实策略，另补边界/序列；manifest 和 after 实际数量尚未冻结，不声称前后同名同集。

fallback_adopts_already_running_default_without_restart 实际断言 Idle，不能据测试名称声称覆盖 Engage(start_fallback=false)。纯 gate/decider/人工时刻不证明设备启动、资源清理、授权响应、callback、音频连续性或实际恢复时延。

## 结构收益、替代方案与代价

1. **中央重启预算：实施有价值但未开始。** 私有 device_monitor/central_restart_budget.rs 计划用小 Interface 隐藏时间窗口/阈值/sticky/恢复状态，四调用点及直接测试共享。删除该 Module 会使同一规则重新分散到四段记账和恢复段，测试再容易漂移，具有实际 deletion test 证据。代价包括保持时钟取值点、返回值与耗尽位区别、日志/pending/this_cycle 的非相同副作用，以及四测试映射；因此须先 before、许可逆转和独立基线模型，不能只机械搬代码。
2. **默认设备切换与断连恢复：当前 keep。** 私有抽取技术可行，但初始/运行中、输入/输出/communications、enabled/session/gate 的顺序不同，迁整个块仍需同一组 manager、tracker、失败集合和 backoff。backoff/枚举/分类已有具名 helper，本次未发现另一个可减少这些合同的集中策略；不为主函数长度创建通用设备恢复框架。
3. **锁屏/会议门与流释放：当前 keep。** gate 已是纯决策、effect 已有共用 release helper；再迁移只改变导航，实际准入/取消所有权在 manager/DeviceManager。不能以抽取代价为借口说技术上无法迁，也不借整理补上 join 或更强资源保证。
4. **pinned fallback 与 Bluetooth sweep：当前 keep。** fallback 已分纯决定与 effect，状态/决策具名且测试跨该 Seam；Bluetooth 规则来源和会议抑制各有 owner。没有为行数引入 Adapter trait、额外通用状态容器或单纯搬测试的收益。
5. **监听/唤醒与全局 slot：当前 keep。** 平台 callback 已在独立 Module，monitor 是串行协调者；移动 wait 或 start/stop 不自动获得原子协议。潜在行为变更另立任务，不把 abort 包装成已完成停止。

## 行为线索：登记，不顺手修复

- **C098-B1 — 状态不等价。** running、handle、stream 未断连、交付与信号分别核对；current_devices 不直接表示健康流。
- **C098-B2 — gate 多层与重复执行。** 锁屏/会议 gate 连续 enforce，manager 前后仍门控；单次 monitor 检查不证明 in-flight 启动全部取消。
- **C098-B3 — 默认切换顺序不同。** 初始输入 stop-first，普通运行切换 start-first 且部分失败回滚 tracker；用户禁用/BT 与 communications 分支不同，不能统一承诺无中断。
- **C098-B4 — stop 非 join。** 全局 slot 不是完整 start/stop 互斥；abort 不证明已准入独立设备操作停止或 native 资源全部释放。
- **C098-B5 — 多套恢复状态。** disconnected、默认切换失败、类型级 backoff 与 stale Arc 身份清理各自有范围；设备回归可绕过断连 backoff，空枚举只避免判全断连，不等于整轮停止恢复。
- **C098-B6 — 预算与替身分叉。** 三次/严格 300 秒及既有检查点恢复在生产，旧替身耗尽后永久早返；四处记账之外的日志/pending/this_cycle 保留原位。
- **C098-B7 — 同轮再次重启。** 能力变化可在健康重启之后再重启并分别计数；不能依旧注释把它优化成一次，达到阈值时 pending 分支有区别。
- **C098-B8 — 唤醒不保证响应上限。** 500ms floor 仅普通尾部 DeviceEvent，会议唤醒另行处理；Notify 单 permit 与串行 await 不等于事件队列或固定 tick。
- **C098-B9 — sweep 所有权。** pinned/meeting/BT/Windows 的顺序和 piggyback 短路保留，不合并相邻候选职责。
- **C098-B10 — 测试声明非运行。** 44 sync/0 ignored 尚未运行；四项是测试替身，默认输入重现流程和 fallback 测试名称不等于生产 effect 覆盖。
- **C098-B11 — 133 环境前提阻塞。** Seatbelt 下 sccache 启动 exit2 EPERM、预检整体 exit1；没有 before/after/manifest，不推断缓存损坏或机器队列整体不可用，不重试或绕过隔离。

## 133 检查点与未解决项

[133 acceptance](../../../specs/133-central-restart-budget/acceptance.md)及[原始失败日志](../../../specs/133-central-restart-budget/evidence/preflight.log)保留原字节。只有预检辅助六条断言通过；true/rustc/cargo 版本命令通过不证明可构建。T001/T002 均未勾选，checks.py/manifest/before/after/新 Rust Module 均不存在。

只读 analyze 已结束；其三项 MEDIUM 发现保留，不把 Stop hook 或顾问建议当作修订批准：

- C1：`.gitignore:57` 的 `*.py` 会漏掉预检/后续 runner。本检查点仅将既有 preflight.py 精确强制纳入版本控制，不修改仓库级忽略规则；后续 checks.py 仍须同样核对。
- I1：research.md:27 仍写失败前的“下一步启动”方案，与 tasks.md:42 的当前停止条件冲突。当前必须遵从 tasks/acceptance 的停止条件；待明确修订批准后校正文案，本次不改这两份规格材料。
- U1：SC-002 的“错误清待办”应由父调用点保护检查及负例证明，不能由预算单测冒领。现有任务提及逆转/模型，但具体证据对应待修订明确；本次不以报告代替该验证。

## 总账、保护与验证范围

本检查点将 C098 的完整静态调查登记为 reviewed/refactor，主 slice 指向 133 并分层保存 planned/blocked/not-integrated；完整候选三维运行状态不提升，其他 239 候选及 followups 原样。

静态登记后计数由 97 pending /143 reviewed、93 undecided /123 keep /24 refactor，变为 **96 pending /144 reviewed、92 undecided /123 keep /25 refactor**。implementation 仍 235 not-started /5 implemented；acceptance 仍 235 not-run /4 passed /1 blocked；integration 仍 236 not-integrated /4 integrated。完整 passed+integrated 仍仅 R15/R16/C210/C214，C125 仍 blocked；133 的局部 blocked 不计入候选级 blocked 数量。

本次核验源码行/字节/blob/SHA、44 项声明、公开路径及 caller；`git diff 17476b82f8fe1c5732af0a37e42c5a1e13bf4764 -- crates apps packages` 为空。只读对照 `/tmp/screenpipe-130-main-wip-snapshot.json`，主 checkout 的九 WIP 状态、九 SHA-256 与完整 features binary diff 均一致。登记后 Python3 -I 断言通过：240 项仅 C098 对象变化、其他 239 项与 followups 原样，所有 origin 及候选级 implementation/acceptance/integration/task_commits 原样；144 项 reviewed_against:path 均复算等于 reviewed_blob，五维计数与上文一致。两 Task 未勾选、无 checks.py/manifest/before/after/新 Rust Module、产品零差异检查通过。暂存前 `git diff --check` exit0 只覆盖当时已跟踪的总控文档，不覆盖新增日志；完整暂存后的空白检查结果另列如下。这些是文档/身份检查，不是行为验收。

### 原始日志空白与精确暂存

- `git diff --cached --check` 实际 exit2，仅报告 `specs/133-central-restart-budget/evidence/preflight.log` 第 1、2、4 行 `trailing whitespace.`；原始日志不清洗、不覆盖，不把这次检查写成通过。
- `git diff --cached --check -- . ':(exclude)specs/133-central-restart-budget/evidence/preflight.log'` exit0，除该原始日志外的暂存文件无空白错误。
- 日志磁盘/暂存字节相同：32878 字节，SHA-256 `e98af4ebff1319b1f12e5dbccf1b0344ec7ab772374ff27a7ef420208cde5931`；预检脚本磁盘/暂存字节相同：7354 字节，SHA-256 `550798db2b4d766b6f13c3fcdb7cc738a999ba4155b85320453803e6dcd80a0f`。脚本已精确强制暂存，没有改仓库级忽略规则。
- 本检查点仅 14 条文档/验证材料路径，不含产品或主九条 WIP；不是 T001/T002 的完成提交，不登记 Task commit，不集成产品或清理阻塞 worktree。

未运行 Cargo、44 项测试、App/native、真实活动/录制/会议/设备/凭据、模型或 Provider；无下载、业务网络、安装、发布或 push。真实音频、多平台、完整取消/并发/故障/PII/性能均 not-run；043/C125 不重试，039 未完成。
