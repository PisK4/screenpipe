# Research: macOS 分享控制 AX 故障隔离

**Date**: 2026-11-18  
**代码基线**: `e9a54cfd8ef9d01f415d26a027dff1f0e366b1d2`  
**流程参考**: `64b191af381fcc1ec8597c70d1081515f6e9408a`  
**性质**: 源码研究与待验证设计，不包含 native 或应用验收通过。

## R1 — 采集修复独立于 Provider 001

- **Decision**: 建立 `002-macos-sharing-control-ax` 规划；不改 001、不建第二份 superpowers 实施计划。
- **Rationale**: 001 的非目标明确不改采集，但 FR-009/SC-005 要求故障期间真实持续落盘；长期重构保留采集底座，C 不会自然消失。
- **Alternatives considered**: 塞入 Provider 会扩大共享链和验收归属；把所有 C–F 打包为重构前置缺乏证据。

## R2 — 正向识别与用户过滤不是同一个合同

- **Decision**: 完整无匹配保留普通内容语义；读取不完整单独分类，不能宣称已证明用户隐私泄露。
- **Rationale**: `screenshot-frame-rate/README.md:84` 和 a11y 查询注释明确 unknown windows remain content；children/role/title 读取失败会被跳过，但尚未有实际分享控制窗口上的错误正例。
- **Alternatives considered**: 一律 None→Err 会把正常可选属性缺失扩大成录制故障；一律 Ok([]) 则无法区分未完成的读取。
- **原生闸门**: 在可信 TCC 身份下确定合法缺失与无法完成的 native 状态映射。此证据尚未获取；计划固定了测试路径，未把原生语义写成已解决事实。

## R3 — 当次局部隔离作为推荐候选

- **Decision**: 可隔离失败时，目标 PID 全部 surface 不输出或 restore，其他窗口沿用当前过滤；全局权限失败仍返回错误。下一次 prepare 必须重新查询。
- **Rationale**: 当前整帧 withhold 导致旧帧；整 PID 收紧有可验证的保守方向，但遮罩与其他 restore/Dock 的交互必须测像素。
- **Alternatives considered**: 只关一扇窗口遗漏同进程其他 surface；删 ensure 后直接放行不保护未知像素；永久名单阻止正常恢复；新 worker/negative cache 缺乏当前证据。
- **放行闸门**: 零禁止像素与其他应用新持久记录缺一不可；失败时保留安全行为且需求未完成。

## R4 — 前后分类不能任意切换

- **Decision**: before 失败集合传给 after，同次不解除；未失败 PID 仍需原始 scene/native 复核。after 新失败/ID 集变化时拒绝旧操作，进入有限重试。
- **Rationale**: 两次独立查询可能解除遮罩或反复重试；完全删除 after 查询又减弱现有校验。title 校验必须包含当次失败 PID，不把强制 false 与基础 true 比较。
- **Alternatives considered**: before/after 互不关联、复用所有 before 结果、对所有 CG 空图像改 SceneChanged 均超出安全依据。

## R5 — 最小测试缝和缓存身份

- **Decision**: 注入 FnMut 查询闭包，测试使用本地 cache；完整缓存绑定 policy Arc、surfaces 全字段和 PID 集。失败结果不命中成功缓存。
- **Rationale**: 当前唯一生产调用可以集中修；现有 restore 本就绑定 policy 和 window/PID/geometry。无须引入通用 AX trait 或重写 compositor。
- **Alternatives considered**: 测试重置全局状态会和并发用例冲突；只测 matcher 无法证明 failure/recovery/cache 生命周期。

## R6 — 测试入口复用队列

- **Decision**: 在现有 native-build-queue 增加限定 capture-test 模式，仅两个采集 crate；保留旧 test:tauri。
- **Rationale**: `nativeTestCommand` 固定 `screenpipe-app` 与独立 src-tauri manifest，不能自然执行根 workspace 的两个 library。原生测试仍须系统锁和 sccache。
- **Alternatives considered**: 裸 cargo 绕开机器级要求；复制锁/cache 脚本会产生第二事实源；扩为任意 shell runner 没有需要。

## R7 — 双进程与持久化证据必须分层

- **Decision**: 扩展既有 macos.m 的角色模式与序号；ignored native eval 验证像素，隔离 App E2E 验证新持久历史。主故障 lane 先证明 target 正常可录，再自然改变 scene 失效缓存、观察实际 AX 失败与新帧遮罩，最后证明恢复；明确用户排除另作 lane。旧 PreparedFrame 按来源区分，不能充当故障后新进度。
- **Rationale**: 原 fixture 两窗同 PID；macos_ax_fixture.swift 无真实可见 NSWindow/native ID；probe 的 SnapshotWriter 文件不等于 App DB 写入。旧图重复写入也不能证明新鲜度。
- **Alternatives considered**: healthy 标志、warning 减少、同 PID 两窗、模拟 marker 和重写旧 receipt 均不满足验收。

## R8 — 资源策略先测量

- **Decision**: 保持 try_lock、单次 timeout、containment 和既有 restore 采样配置；先记录三阶段查询/成本，再决定是否另做冷却优化。
- **Rationale**: 当前新窗口日志全为 -25204，旧 busy 观测不能直接证明当前锁竞争主导；warning 去重无法提供查询频率。Dock 单次 42+29ms 未复验，不能据此静默降低 OCR 宽度。
- **Alternatives considered**: 提前拷贝 sampling.rs 的 5/60 秒常量、负缓存成功结果或每 PID worker 缺乏数字依据且会改变恢复语义。

## 尚需实施取证的边界

- AX 可选属性与不完整读取的 native 状态；实际分享控制正例。
- 保守隔离的重叠/半透明/Dock/cache 像素验证。
- 新内容通过原 writer 进入隔离 App 历史与故障恢复。
- 原生查询成本与长期失败的帧新鲜度。

以上属于明确验收闸门，不能由本研究文档或纯单测“推导通过”。
