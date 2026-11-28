<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C096 跨平台树遍历 Interface 职责复核

日期：2026-11-28。仅静态阅读、检索和 Git 身份复算，不修改产品、不运行 Cargo、测试、App 或真实数据查询。

## 基线与决定

- 基线：`481d25710053cbb99475d16144ddfbeb1169e029`；分支 `feature/refactor-c096-tree-interface-review`。
- `crates/screenpipe-a11y/src/tree/mod.rs`：1518 行 / 60567 字节；Git blob `f4196d1a7b33aa36842d04fd27a35a0a342bc95d`；SHA-256 `a80c76214368658e0b81afbee7e223b65111be65c8303ea6af903e9569c70f3c`。与 origin/current 历史 blob 相同，仍完整阅读当前职责、caller 和测试，不以身份相同代替调查。
- **当前结构 keep，不建产品 slice**。跨平台树词汇、配置、共用策略、平台 Interface/工厂和过滤适配保留；平台遍历、缓存、URL policy、worker 和持久化已有 owner。
- C096 pending/undecided → reviewed/keep；implementation/acceptance/integration 保持 not-started/not-run/not-integrated，不计为行为验收。

## 完整范围与合同

| 物理行区间 | 职责 |
|---|---|
| 1–44 | header、平台 cfg 装配、公开 cache Module、macOS crate 内 re-export、imports |
| 46–240 | NodeBounds、LineSpan、AccessibilityTreeNode、构造与 serde |
| 242–346 | 相交、多行启发式、LineBudget |
| 348–480 | TruncationReason、WindowBounds、TreeSnapshot、hash/SimHash/Hamming |
| 482–659 | TreeWalkerConfig、默认值、模式解析/复用、有效预算 |
| 661–703 | TreeWalkResult、FocusedWindowFilterResult、deferred admission |
| 704–735 | 第一个 cfg(test) 岛，1 项测试 |
| 736–856 | SkipReason/Display、TreeWalkerPlatform、平台轻量过滤入口与共用匹配 |
| 858–951 | 平台工厂、URL decorator、unsupported stub |
| 952 | 分隔空行 |
| 953–1518 | 第二个 cfg(test) 岛，38 项测试和 fixture |

非测试区间为 1–703 与 736–952，共 920 物理行；测试为 704–735 与 953–1518，共 598 行；含注释/空行总计 1518。不把前 952 行全算生产，不以搬测试降低行数。

- NodeBounds 归一化节点几何；WindowBounds 不限制在 0–1，跨屏窗口可以负或超 1，不能因字段相似而合并。
- LineSpan 的 char_start/char_count 是 Unicode scalar 数，不是字节偏移。节点保留历史 text/bounds/on_screen/lines、可选 automation 属性及不序列化的 semantic/策略字段；TreeSnapshot 的 semantic_nodes 和 retained_work_pending 供内存侧使用，不等于另一份持久化 schema。
- rects_intersect 拒绝退化矩形、边缘相切不算相交，部分重叠算可见；不是内滚动容器遮挡或注意力证明。node_looks_multiline 按字符数/几何估容量，ratio 至少 1。
- LineBudget 同时检查 call cap 与 Instant deadline，拒绝时不消费；不强制取消已开始的原生调用。默认 line budget 400ms 与 walk 250ms 是各自配置，不推导整体硬时限。
- TreeSnapshot::compute_hash 用 DefaultHasher；compute_simhash 按最多三词 shingle 投票，空输入为 0、平票 bit 为 0；Hamming 用 XOR/count_ones。不宣称跨版本稳定 hash 格式。
- Config 保留公开原始规则与 parsed cache；compile_patterns_reusing 按 raw strings 相等复用，resolved_* 在 cache 空而 raw 非空时补解析，并非任意不一致状态都会自动刷新。effective_* 优先 override。默认配置不是本机或桌面最终配置。
- TreeWalkResult 区分 Found/Skipped/NotFound；SkipReason 含 UrlPending，不能当终态过滤而重置续读。TreeWalkerPlatform: Send 只提供 walk/update_config/suspend；不表示可并发调用，Windows owner-thread 合同仍有效。
- check_focused_window_filters 编译模式后分派平台；apply_focused_window_filters 按 excluded、native/title incognito、ignored、includes 顺序返回。permits_deferred_capture 必须 Allowed 且 ignored_windows/ignored_urls/included_urls 全空，不是只凭 Allowed 就放行。
- create_tree_walker 仅在构造时规则非空才包 UrlFilteredWalker；decorator 仅过滤 Found，规则变化时重建 policy并转发 update_config，suspend 转发给 inner。URL 匹配归既有 url_filter::UrlPolicy，不在本文件复制域名解析。

## caller 分类与现有 owner

以下是已核实的直接引用，不将全仓名字命中数当作类型消费者数量：

| 消费方 | 当前直接合同 |
|---|---|
| tree/linux.rs、macos.rs、windows.rs | 实现平台 trait、生产 snapshot/node、消费 config 与过滤结果；轻量入口调用共用 helper |
| tree/*_lines.rs | 三平台通过 super 引用 LineBudget/LineSpan/NodeBounds；行提取已在各平台子文件 |
| tree/cache.rs:12,46–51 | 直接消费 TreeSnapshot 和 hamming_distance；独立拥有去重/TTL/容量 |
| capture/paired_capture.rs:20,824–879 | 直接消费 config、工厂、trait、结果；Windows thread-local walker 更新配置，其他平台该入口新建 walker |
| capture/tree_walker_worker.rs:12–14,99–119 | 专用线程 Adapter；隔离/清理/后台续读归 C111，不在 C096 重造 worker |
| engine/event_driven_capture.rs:58–62,3174,3632–3633 | 有效 timeout、轻量 gate 和 deferred admission；最终录制/焦点/隐私门留在 engine |
| engine/vision_manager/manager.rs:623,668 起 | 装配配置、窗口/URL 规则和显示器几何 |
| engine/semantic_worker.rs:13,45–71 | 直接消费 a11y 节点/快照，再适配到独立 semantic 模型 |
| engine/cli/debug.rs:28,64–65,111 | 工厂、结果及多行判断；examples 为显式探针，不冒称生产采集调用 |
| sdk/recorder-core/src/a11y.rs:12,25–34 | 单次工厂与结果投影 |
| sdk/recorder-core/src/platform/recorder.rs:25–26,795–826 | 直接调用轻量检查/工厂；SDK 自有过滤流程不等于 engine 全链 |

`lib.rs:70` 保留 pub mod tree；本文件 pub mod cache/enhanced_mode_cache 与 macOS 的 clicked_window_browser_url crate 内 re-export 都是路径合同，不删未见显式 caller 的公开项。

同名与镜像要分开：semantic/src/tree.rs 自有 NodeBounds；semantic/capture.rs:6,25 与 semantic_worker.rs:18 的 NodeBounds 来自 semantic，不是 a11y 类型。DB element_write.rs:322–345 用本地 AxNode 解码镜像；text_positions.rs:185 只在注释提 LineSpan；redact/tree_json.rs:10–40 描述节点 JSON、实际按 Value 脱敏。它们是 JSON 合同消费者，不计直接 Rust 类型引用。budget.rs:32–34、macos.rs:713–724 对 config/工厂的文字说明也不计调用。

## 测试形态：仅源码声明，全部未运行

本文件 39 项 = deferred_capture_tests 1 项 + tests 38 项，无本文件 ignored 声明。分组如下，行号为测试属性位置，不是已运行名单：

| 组 | 数量 | 声明位置与范围 |
|---|---:|---|
| deferred admission | 1 | :708；backoff_preserves_privacy_and_requires_known_window_metadata |
| 轻量过滤 | 3 | :997,1013,1022；normal/native-incognito/scoped-pattern |
| URL decorator | 5 | :1035,1048,1061,1074,1096；block/pass/missing-browser-url/native-app/allowlist |
| hash/SimHash/Hamming | 7 | :1131,1138,1177,1184,1234,1252,1258；确定性、差异、空与距离 |
| config 默认 | 1 | :1145；test_default_config，不覆盖所有字段和所有热更新矩阵 |
| parser 瞬态字段 | 1 | :1158；parser_only_fields_do_not_expand_persisted_node_json |
| 矩形相交 | 7 | :1275,1282,1292,1301,1309,1318,1327 |
| 多行启发式 | 7 | :1352,1358,1365,1374,1379,1385,1394；含 CJK 与 ratio clamp |
| line budget | 4 | :1406,1418,1426,1434；call cap、0、deadline、exact cap |
| serde/旧帧 lines | 3 | :1445,1456,1500；缺字段、roundtrip、None 省略 |

FakeWalker 与 NativeWalker 是合成 Adapter，不调用真实桌面。仅 budget_denies_after_deadline 使用 sleep 检查时钟；不代表生产性能。现有 decorator 测试未直接断言无 wrapper→有规则的热更新、update_config/suspend 转发、全部错误/Skipped/NotFound 透传；不把静态测试数量当完整覆盖。

独立集成测试另列，不并入 39：
- tests/e2e_tree_walker.rs:21 起 macOS 模块中有 8 项 #[test]，未标 ignore；通过 AppleScript 打开/关闭真实 App，依赖焦点与辅助功能授权，包括性能/快速切换/密码/节点上限/持续 CPU。**本次不能运行整包 cargo test 来顺便执行它们**。
- tests/e2e_obsidian.rs:23 起 macOS 模块有 3 项，均 #[ignore]，需要真实已安装 Obsidian；本次未运行。
- tree/cache 的具名测试及各平台测试是相邻验证面，本次没有把它们计成 C096 内联测试通过数。

## 结构判断与候选 seam

词汇本身不是因为被很多文件引用就必须留在一个文件。保持的依据是：平台代码、capture、engine 和 SDK 当前共享相同 Interface；几何、预算、hash、配置及过滤的 Implementation 各已集中，没有跨 caller 复制这些实现的证据。移走类型再 re-export 能保持兼容，但主要改变导航位置，不减少 caller 必须知道的坐标、序列化、线程和过滤知识。

删除共用 Module 会让平台分别定义节点/快照/config、重复几何/预算/指纹或过滤适配，并将平台选择推给 capture/SDK；已有 Interface 在承担实际 Leverage。平台 trait 由三平台和 fake Adapter 实现，是既有真实 seam，不另造统一 backend trait。

明确考察两个可迁簇：
1. UrlFilteredWalker（:887–940）包含真实适配规则而非空壳，但域名知识已在 url_filter::UrlPolicy。再加一个私有文件不收拢新的分散知识，也不缩小 Interface，当前保留。
2. FocusedWindowFilterResult/deferred admission 与 check/apply（:673–702,785–856）是轻量隐私合同。独立文件技术上可行；平台与公开返回路径仍需接线，尚无额外 Locality 收益。完整 walk 与轻量检查分阶段、不同元数据的重复，不能通过机械搬文件解决。

测试可以迁为私有子模块并保留公开路径，不声称技术上必然扩大权限；仅搬走 598 行测试或拆字段布局不当作产品收益。保留当前结构、旧路径、平台 cfg 和现有 private seam；不新建 spec/依赖或改源码。

## 行为线索：登记而不修复

- **C096-B1 — 类型与 JSON 词汇不是同一引用面**：:46–240,348–426 保留坐标、Unicode char、Option/skip 与瞬态字段；semantic NodeBounds 是另一类型，DB/redact 使用镜像/Value。变更数据合同须同时核这些真正消费者，不能按 grep 计数裁决。
- **C096-B2 — URL wrapper 由构造时规则决定**：:859–884 仅在初始规则非空时包 decorator；:927–938 已有 decorator 才能在 update_config 重建 policy并转发。初始无 wrapper 的 inner 更新配置不会自动变为 wrapper，不能假定两条热更新路径完全相同；本次不确认运行缺陷、不修复，后续须核真实配置生命周期。
- **C096-B3 — lightweight/deferred 不是完整准入**：:696–700,816–855 的 Allowed/Skipped/NotFound 与拒绝顺序保持；deferred 还需三组规则全空，URL 和扩展弹窗约束不能只凭轻量元数据忽略。engine 与 SDK 仍有各自后续门。
- **C096-B4 — 共用 helper 不等于所有 walk 共用过滤流程**：轻量平台入口 linux:1214、macos:808、windows:198 调 apply；完整 walk 另有 linux:1278–1299、macos:830–843,913–948、windows:404–429 的分阶段判断。仅登记潜在语义维护分散，不断言顺序可等价合并；tree 平台 owner 是 C095/R12/C097，不误归 platform/* 的 C089/C090/C092，也不顺手重构相邻候选。
- **C096-B5 — 单测与原生测试有不同执行后果**：39 项仅源码声明；另 8 项 macOS E2E 默认不 ignored、3 项 Obsidian ignored。任何后续 runner 应显式选择合成范围，不以整包测试触发真实 App/焦点/隐私数据。
- **C096-B6 — cfg 与既有注释不是运行证据**：头部 macOS/定时/存表描述不能覆盖实际三平台工厂或外部 writer；Send 不等于 Sync。复用 config cache、行预算、hash 算法和 worker 线程合同分别维护，不从注释推导当前产品默认或安全保证。

## 状态与未运行

本次只新增报告及更新 queue/README/HANDOFF 四条文档路径。C096 reviewed + keep；其余 239 候选及三维运行状态不变。总账由 102 pending / 138 reviewed 变为 **101 pending / 139 reviewed**；decision 由 98 undecided / 118 keep / 24 refactor 变为 **97 undecided / 119 keep / 24 refactor**。完整候选 passed/integrated 仍只有 R15、R16、C210、C214。

未运行 Cargo、测试、构建、真实 AX/UIA/AT-SPI、App、E2E、用户录制/会议/凭据、网络/Provider 或付费模型；没有验证真实过滤矩阵、首启授权、热配置、owner-thread/COM、各平台、多屏、性能/负载/全部故障。keep 仅为结构裁决，acceptance 仍 not-run；043/C125 保持 blocked 不重试，039 整轮继续。
