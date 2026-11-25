# 大文件职责地图与可导航性规划

**状态：已完成静态研究验收；产品运行检查未执行**

## 先看结论

本轮不是拆代码，而是固定基线的可复验职责地图。**240 个严格 >800 行生产文件**全部进入轻量清单；**20 个主文件**完成有界静态取证，**220 个明确待调查**，不宣称全仓已深读。

- **可优先评审**：R16 共享 workflow UI、R09 连接面板、R08 前端设置，再考虑 R13 的一个 IPC 小域和 R10 的一个连接路由域。保持已有 interface 的内部文件化即可改善定位，不先发明新抽象。
- **先补合同再切**：MCP、search、Pipe/Agent、SDK。权限、queue、数据目录与过滤含未确认语义，不在纯移动中顺手统一。
- **高风险延后**：设置耐久恢复、健康轮询、音频、AX/隐私截图、采集 loop、单 writer。近期热度 0 不代表无风险，7/8 次触碰也不自动意味着先改。
- **明确保持**：R17 家族 parser、R18 脱敏 pipeline、R19 凭据 store。大不等于 interface 浅；删除它们会让复杂规则回流多个 caller。
- **约600行只是软目标**。每个预计 >800 的被评估文件都有职责、保留理由和代价；不迁测试造瘦身。建议路径未创建，产品行为零变化。
- B01–B11 全为源码线索，无产品合成复现或运行复现。结构与行为分开；**用户尚未选择源码首批**，本轮不自动进入改码。

## 版本、范围与复验入口

- 固定研究 B：`c8f42f664c8faf112195da96a0ffc2f297475315`；tree：`1d9ffd4c6547f5a37dfaf8ddcf87e7f73da599f7`。源码路径/行号/热度均属 B。
- 执行分支按用户授权 rebase 到 `e7203685b6f933116be7a5f9f825b653c775f163`，不混用其内容。7项已提交主线漂移见 [acceptance.md](acceptance.md)，其中 App pi 的 BYOK 修复须在未来切片重新核对。
- Git 2.55.0 / Python 3.14.7 / ripgrep 15.2.0，离线读取 Git 对象；没有产品构建/测试、真实采集、用户数据、凭据或模型请求，无 HTML。
- 复验命令和口径完整附在文末；原始账在 [inventory.json](evidence/inventory.json)，逐路径可读账在 [inventory.md](evidence/inventory.md)，实际命令/符号/退出状态在 [source-evidence.json](evidence/source-evidence.json)，实际验收在 [acceptance.md](acceptance.md)。本文件自身包含完整轻量清单、20条深入记录、布局、例外、行为项与排序，不以链接代替地图。
- 用户授权先完成研究再统一本地 commit 一次；不 push、merge、发布。

## 覆盖与互斥分类

| 主类别 | 源码型路径 | 纳入第一方生产 | 排除出生产 | 待核 |
|---|---:|---:|---:|---:|
| vendor | 66 | 0 | 66 | 0 |
| generated | 14 | 0 | 14 | 0 |
| locale | 0 | 0 | 0 | 0 |
| fixture-example | 95 | 0 | 95 | 0 |
| test | 1301 | 0 | 1301 | 0 |
| docs-agent | 56 | 0 | 56 | 0 |
| production | 1975 | 1975 | 0 | 0 |
| unknown | 0 | 0 | 0 | 0 |

受管路径 6988 = 源码型 3507 + 非源码 3481；源码型互斥计数之和 3507，每路径唯一。读取失败/非文本源码/未知分类均0。`src-tauri`纳入；`.d.ts`按正面生成证据区分，browser mock/eval/fixture不冒充生产。完整后缀、无后缀脚本与人工纠正见文末方法。

独立测试/eval/harness共1301文件、305983物理行，严格>800为55项；不和production/Rust内嵌测试混算。fixture-example优先单列，非测试数字不是净逻辑行。

热度为B可达最近200个非merge提交，最新`c8f42f664c8faf112195da96a0ffc2f297475315`、最旧`de4051bd7df9a37b870b91547b162d76b7ffe1a6`；一次批量numstat计不同提交触碰，改名不继承旧路径热度，不是缺陷率。

## 完整 >800 生产轻量清单

测试范围是词法近似，非Rust未识别内嵌测试标未知；非已识别测试部分不叫净生产逻辑。未深入项只是待调查，不因体量推定缺陷。

| 基线路径 | module / 职责线索 | 总行数 | 测试统计与精度 | 200提交触碰 | 分类依据 | 深入状态 / 未知项 |
|---|---|---:|---|---:|---|---|
| `apps/screenpipe-app-tauri/app/(main)/home/page.tsx` | 桌面UI/app/(main) | 1597 | 内嵌未识别/未知；总行非净逻辑 | 2 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/app/globals.css` | 桌面UI/app/globals.css | 1198 | 内嵌未识别/未知；总行非净逻辑 | 1 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/app/notification-panel/page.tsx` | 桌面UI/app/notification-panel | 898 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/app/shortcut-reminder/page.tsx` | 桌面UI/app/shortcut-reminder | 1040 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/activity-ledger.tsx` | 桌面UI/components/activity-ledger.tsx | 2416 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/browser-sidebar.tsx` | 桌面UI/components/browser-sidebar.tsx | 1861 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/chat-sidebar.tsx` | 桌面UI/components/chat-sidebar.tsx | 3411 | 内嵌未识别/未知；总行非净逻辑 | 1 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/chat/charts/chart-marks.tsx` | 桌面UI/components/chat | 1605 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/chat/chat-history-view.tsx` | 桌面UI/components/chat | 1172 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-pi-foreground-events.ts` | 桌面UI/components/chat | 1701 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-pi-send-transport.ts` | 桌面UI/components/chat | 1103 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/chat/standalone/message-content.tsx` | 桌面UI/components/chat | 2092 | 内嵌未识别/未知；总行非净逻辑 | 1 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/connected-share-dialog.tsx` | 桌面UI/components/connected-share-dialog.tsx | 1541 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/hooks/use-chat-conversations.ts` | 桌面UI/components/hooks | 2055 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/meeting-notes/note-editor.tsx` | 桌面UI/components/meeting-notes | 950 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/meeting-notes/note-view.tsx` | 桌面UI/components/meeting-notes | 3309 | 内嵌未识别/未知；总行非净逻辑 | 1 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/meeting-notes/replay-strip.tsx` | 桌面UI/components/meeting-notes | 907 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/meeting-notes/transcript-panel.tsx` | 桌面UI/components/meeting-notes | 1482 | 内嵌未识别/未知；总行非净逻辑 | 1 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/onboarding/engine-startup.tsx` | 桌面UI/components/onboarding | 847 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/pipe-store.tsx` | 桌面UI/components/pipe-store.tsx | 1697 | 内嵌未识别/未知；总行非净逻辑 | 1 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/rewind/agents-selector.tsx` | 桌面UI/components/rewind | 2166 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/rewind/search-modal.tsx` | 桌面UI/components/rewind | 3396 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/rewind/timeline.tsx` | 桌面UI/components/rewind | 1751 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/rewind/timeline/audio-transcript.tsx` | 桌面UI/components/rewind | 987 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/rewind/timeline/timeline.tsx` | 桌面UI/components/rewind | 2125 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/settings/agents.tsx` | 桌面UI/components/settings | 2931 | 内嵌未识别/未知；总行非净逻辑 | 3 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/settings/ai-connections-panel.tsx` | 桌面UI/components/settings | 924 | 内嵌未识别/未知；总行非净逻辑 | 1 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/settings/brain-overview.tsx` | 桌面UI/components/settings | 3196 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/settings/brain-section.tsx` | 桌面UI/components/settings | 2854 | 内嵌未识别/未知；总行非净逻辑 | 1 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/settings/connections-section.tsx` | 桌面UI/components/settings | 4740 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | R09：A层，见深入地图；仅静态证据 |
| `apps/screenpipe-app-tauri/components/settings/custom-mcp-card.tsx` | 桌面UI/components/settings | 1155 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/settings/live-view-canvas.tsx` | 桌面UI/components/settings | 1752 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/settings/pipe-trigger-picker.tsx` | 桌面UI/components/settings | 1078 | 内嵌未识别/未知；总行非净逻辑 | 3 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/settings/pipes-section.tsx` | 桌面UI/components/settings | 3858 | 内嵌未识别/未知；总行非净逻辑 | 7 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/settings/privacy-section.tsx` | 桌面UI/components/settings | 1638 | 内嵌未识别/未知；总行非净逻辑 | 2 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/settings/recording-settings.tsx` | 桌面UI/components/settings | 3865 | 内嵌未识别/未知；总行非净逻辑 | 1 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/settings/retention-settings.tsx` | 桌面UI/components/settings | 869 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/settings/speakers-section.tsx` | 桌面UI/components/settings | 1354 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/components/standalone-chat.tsx` | 桌面UI/components/standalone-chat.tsx | 2797 | 内嵌未识别/未知；总行非净逻辑 | 4 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/lib/ai-tools-mcp.ts` | 桌面UI/lib/ai-tools-mcp.ts | 1170 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/lib/chat-storage.ts` | 桌面UI/lib/chat-storage.ts | 911 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/lib/chat-utils.ts` | 桌面UI/lib/chat-utils.ts | 1256 | 内嵌未识别/未知；总行非净逻辑 | 1 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/lib/chat/tool-presentation.ts` | 桌面UI/lib/chat | 1130 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx` | 桌面UI/lib/hooks | 1770 | 内嵌未识别/未知；总行非净逻辑 | 6 | 第一方 implementation/脚本，非已证排除类别 | R08：A层，见深入地图；仅静态证据 |
| `apps/screenpipe-app-tauri/lib/hooks/use-timeline-store.tsx` | 桌面UI/lib/hooks | 885 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/lib/live-views/onboarding-live-view.ts` | 桌面UI/lib/live-views | 865 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/lib/stores/chat-store.ts` | 桌面UI/lib/stores | 1357 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/lib/stores/pi-event-router.ts` | 桌面UI/lib/stores | 1261 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/lib/utils/meeting-context.ts` | 桌面UI/lib/utils | 1072 | 内嵌未识别/未知；总行非净逻辑 | 1 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/scripts/pre_build.js` | 桌面UI/scripts/pre_build.js | 1084 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/build.rs` | 桌面原生/build.rs | 1357 | 测试≈0；非已识别测试≈1357；区间 未识别严格 cfg(test) item；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/src/activity_history.rs` | 桌面原生/activity_history.rs | 2473 | 测试≈783；非已识别测试≈1690；区间 1691–2473；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/src/auth_token.rs` | 桌面原生/auth_token.rs | 985 | 测试≈521；非已识别测试≈464；区间 465–985；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/src/brain_views.rs` | 桌面原生/brain_views.rs | 1135 | 测试≈155；非已识别测试≈980；区间 981–1135；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/src/chatgpt_oauth.rs` | 桌面原生/chatgpt_oauth.rs | 975 | 测试≈151；非已识别测试≈824；区间 825–975；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/src/commands.rs` | 桌面原生/commands.rs | 4478 | 测试≈484；非已识别测试≈3994；区间 53–224,681–721,1132–1178,1404–1427,1657–1693,1770–1785,2090–2185,3242–3245,3257–3260,3307–3349；词法近似 | 1 | 第一方 implementation/脚本，非已证排除类别 | R13：A层，见深入地图；仅静态证据 |
| `apps/screenpipe-app-tauri/src-tauri/src/commands/native_actions.rs` | 桌面原生/commands | 1907 | 测试≈407；非已识别测试≈1500；区间 1501–1907；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/src/diagnostic_logs.rs` | 桌面原生/diagnostic_logs.rs | 1643 | 测试≈1345；非已识别测试≈298；区间 113–116,303–1643；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/src/disk_usage.rs` | 桌面原生/disk_usage.rs | 970 | 测试≈379；非已识别测试≈591；区间 592–970；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/src/health.rs` | 桌面原生/health.rs | 4373 | 测试≈2257；非已识别测试≈2116；区间 707–719,2130–4373；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | R14：B层，见深入地图；仅静态证据 |
| `apps/screenpipe-app-tauri/src-tauri/src/icons.rs` | 桌面原生/icons.rs | 1229 | 测试≈298；非已识别测试≈931；区间 817–864,977–1048,1050–1157,1159–1194,1196–1229；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/src/main.rs` | 桌面原生/main.rs | 2217 | 测试≈93；非已识别测试≈2124；区间 52–53,2124–2148,2150–2165,2167–2212,2214–2217；词法近似 | 2 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/src/meeting_live_notes.rs` | 桌面原生/meeting_live_notes.rs | 903 | 测试≈205；非已识别测试≈698；区间 699–903；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/src/notifications/gate.rs` | 桌面原生/notifications | 990 | 测试≈556；非已识别测试≈434；区间 125–137,211–216,454–990；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/src/notifications/routes.rs` | 桌面原生/notifications | 1090 | 测试≈327；非已识别测试≈763；区间 124–127,768–1090；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/src/oauth.rs` | 桌面原生/oauth.rs | 1205 | 测试≈196；非已识别测试≈1009；区间 772–967；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/src/overlay_health.rs` | 桌面原生/overlay_health.rs | 1682 | 测试≈815；非已识别测试≈867；区间 458–474,885–1682；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/src/owned_browser.rs` | 桌面原生/owned_browser.rs | 2723 | 测试≈137；非已识别测试≈2586；区间 1584–1720；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/src/owned_browser_cookies.rs` | 桌面原生/owned_browser_cookies.rs | 1405 | 测试≈33；非已识别测试≈1372；区间 1373–1405；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/src/permissions.rs` | 桌面原生/permissions.rs | 1667 | 测试≈228；非已识别测试≈1439；区间 1437–1568,1570–1596,1598–1647,1649–1667；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/src/pi.rs` | 桌面原生/pi.rs | 10689 | 测试≈3301；非已识别测试≈7388；区间 2525–2538,2940–2951,2953–2970,7433–10689；词法近似 | 2 | 第一方 implementation/脚本，非已证排除类别 | R02：A层，见深入地图；仅静态证据 |
| `apps/screenpipe-app-tauri/src-tauri/src/pi_command_queue.rs` | 桌面原生/pi_command_queue.rs | 2892 | 测试≈1380；非已识别测试≈1512；区间 1513–2892；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/src/process_exit.rs` | 桌面原生/process_exit.rs | 1060 | 测试≈134；非已识别测试≈926；区间 927–1060；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/src/provider_automations.rs` | 桌面原生/provider_automations.rs | 1029 | 测试≈193；非已识别测试≈836；区间 837–1029；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/src/recording.rs` | 桌面原生/recording.rs | 2014 | 测试≈370；非已识别测试≈1644；区间 1641–1857,1859–1900,1902–1952,1954–1974,1976–2014；词法近似 | 1 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/src/server.rs` | 桌面原生/server.rs | 1379 | 测试≈390；非已识别测试≈989；区间 990–1379；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/src/server_core.rs` | 桌面原生/server_core.rs | 1882 | 测试≈368；非已识别测试≈1514；区间 1515–1882；词法近似 | 3 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/src/skills.rs` | 桌面原生/skills.rs | 1387 | 测试≈366；非已识别测试≈1021；区间 1022–1387；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/src/storage_migration.rs` | 桌面原生/storage_migration.rs | 1249 | 测试≈212；非已识别测试≈1037；区间 1038–1249；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/src/store.rs` | 桌面原生/store.rs | 6058 | 测试≈3017；非已识别测试≈3041；区间 459–467,3050–3078,3080–6058；词法近似 | 4 | 第一方 implementation/脚本，非已证排除类别 | R07：A层，见深入地图；仅静态证据 |
| `apps/screenpipe-app-tauri/src-tauri/src/suggestions.rs` | 桌面原生/suggestions.rs | 1451 | 测试≈78；非已识别测试≈1373；区间 1374–1451；词法近似 | 2 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/src/tray.rs` | 桌面原生/tray.rs | 2563 | 测试≈219；非已识别测试≈2344；区间 2345–2563；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/src/updates.rs` | 桌面原生/updates.rs | 2761 | 测试≈794；非已识别测试≈1967；区间 1968–2761；词法近似 | 1 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/src/window/show.rs` | 桌面原生/window | 2187 | 测试≈20；非已识别测试≈2167；区间 2168–2187；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/src/workflows_runtime.rs` | 桌面原生/workflows_runtime.rs | 1885 | 测试≈705；非已识别测试≈1180；区间 1180–1182,1184–1885；词法近似 | 1 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/swift/livetext_bridge.swift` | 桌面原生/livetext_bridge.swift | 899 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/swift/notification_panel.swift` | 桌面原生/notification_panel.swift | 2030 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/swift/shortcut_reminder.swift` | 桌面原生/shortcut_reminder.swift | 4221 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/swift/timeline/TimelineCore.swift` | 桌面原生/timeline | 1811 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/swift/timeline/TimelineViewModel.swift` | 桌面原生/timeline | 1675 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/swift/timeline/TimelineViews.swift` | 桌面原生/timeline | 1353 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/swift/timeline/TimelineWindow.swift` | 桌面原生/timeline | 1414 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `apps/screenpipe-app-tauri/src-tauri/windows/hooks.nsh` | 桌面原生/hooks.nsh | 943 | 内嵌未识别/未知；总行非净逻辑 | 1 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-a11y/src/events.rs` | screenpipe-a11y/ | 1081 | 测试≈143；非已识别测试≈938；区间 939–1081；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-a11y/src/platform/linux.rs` | screenpipe-a11y/platform | 1762 | 测试≈201；非已识别测试≈1561；区间 1562–1762；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-a11y/src/platform/macos.rs` | screenpipe-a11y/platform | 3947 | 测试≈635；非已识别测试≈3312；区间 2890–2893,3313–3315,3317–3319,3321–3835,3837–3851,3853–3947；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-a11y/src/platform/retained_tree.rs` | screenpipe-a11y/platform | 843 | 测试≈407；非已识别测试≈436；区间 8–9,439–843；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-a11y/src/platform/windows.rs` | screenpipe-a11y/platform | 2890 | 测试≈519；非已识别测试≈2371；区间 2372–2890；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-a11y/src/platform/windows_uia.rs` | screenpipe-a11y/platform | 3326 | 测试≈1338；非已识别测试≈1988；区间 133–188,193–194,420–424,426–434,436–448,453–456,1110–1118,2087–3326；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-a11y/src/tree/electron_docs.rs` | screenpipe-a11y/tree | 807 | 测试≈336；非已识别测试≈471；区间 472–807；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-a11y/src/tree/linux.rs` | screenpipe-a11y/tree | 1587 | 测试≈153；非已识别测试≈1434；区间 1435–1587；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-a11y/src/tree/macos.rs` | screenpipe-a11y/tree | 3775 | 测试≈1084；非已识别测试≈2691；区间 1204–1358,2056–2059,2182–2185,2819–2820,2824–2829,2863–3775；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | R12：B层，见深入地图；仅静态证据 |
| `crates/screenpipe-a11y/src/tree/mod.rs` | screenpipe-a11y/tree | 1518 | 测试≈598；非已识别测试≈920；区间 704–735,953–1518；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-a11y/src/tree/windows.rs` | screenpipe-a11y/tree | 2203 | 测试≈911；非已识别测试≈1292；区间 479–483,514–518,1303–2203；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-audio/src/audio_manager/device_monitor.rs` | screenpipe-audio/audio_manager | 3551 | 测试≈1093；非已识别测试≈2458；区间 2457–2463,2465–2490,2492–3551；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-audio/src/audio_manager/manager.rs` | screenpipe-audio/audio_manager | 4050 | 测试≈1398；非已识别测试≈2652；区间 2653–4050；词法近似 | 1 | 第一方 implementation/脚本，非已证排除类别 | R05：B层，见深入地图；仅静态证据 |
| `crates/screenpipe-audio/src/audio_manager/meeting_piggyback.rs` | screenpipe-audio/audio_manager | 2755 | 测试≈1122；非已识别测试≈1633；区间 430–435,1640–2755；词法近似 | 2 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-audio/src/audio_manager/reconciliation.rs` | screenpipe-audio/audio_manager | 3166 | 测试≈1350；非已识别测试≈1816；区间 25–27,1820–3166；词法近似 | 1 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-audio/src/audio_manager/windows_output_follow.rs` | screenpipe-audio/audio_manager | 1006 | 测试≈503；非已识别测试≈503；区间 504–1006；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-audio/src/core/device.rs` | screenpipe-audio/core | 2143 | 测试≈450；非已识别测试≈1693；区间 1688–1842,1845–1877,1879–1894,1896–1922,1924–1974,1976–2143；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-audio/src/core/process_tap/macos.rs` | screenpipe-audio/core/process_tap | 1761 | 测试≈502；非已识别测试≈1259；区间 252–331,1340–1761；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-audio/src/core/process_tap/windows.rs` | screenpipe-audio/core/process_tap | 1307 | 测试≈205；非已识别测试≈1102；区间 1074–1173,1203–1307；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-audio/src/core/run_record_and_transcribe.rs` | screenpipe-audio/core | 1613 | 测试≈767；非已识别测试≈846；区间 847–1613；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-audio/src/core/stream.rs` | screenpipe-audio/core | 1304 | 测试≈361；非已识别测试≈943；区间 601–622,624–645,986–1211,1213–1248,1250–1304；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-audio/src/meeting_processes.rs` | screenpipe-audio/ | 1040 | 测试≈373；非已识别测试≈667；区间 313–348,362–456,799–1040；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-audio/src/meeting_streaming/controller.rs` | screenpipe-audio/meeting_streaming | 1528 | 测试≈519；非已识别测试≈1009；区间 1010–1528；词法近似 | 1 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-audio/src/transcription/engine.rs` | screenpipe-audio/transcription | 1482 | 测试≈178；非已识别测试≈1304；区间 119–124,144–147,187–197,1326–1482；词法近似 | 1 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-capture/src/paired_capture.rs` | screenpipe-capture/ | 2561 | 测试≈1424；非已识别测试≈1137；区间 1138–2561；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-capture/src/tree_walker_worker.rs` | screenpipe-capture/ | 1235 | 测试≈648；非已识别测试≈587；区间 516–517,590–1235；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-config/src/recording.rs` | screenpipe-config/ | 1709 | 测试≈588；非已识别测试≈1121；区间 1120–1638,1640–1668,1670–1709；词法近似 | 4 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-connect/src/connections/imap.rs` | screenpipe-connect/connections | 805 | 测试≈322；非已识别测试≈483；区间 459–568,575–786；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-connect/src/connections/mod.rs` | screenpipe-connect/connections | 1676 | 测试≈487；非已识别测试≈1189；区间 1190–1676；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-connect/src/mcp_servers.rs` | screenpipe-connect/ | 2895 | 测试≈777；非已识别测试≈2118；区间 2119–2895；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-connect/src/oauth.rs` | screenpipe-connect/ | 2492 | 测试≈1210；非已识别测试≈1282；区间 1235–2444；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-core/assets/acp/screenpipe-tools.mjs` | screenpipe-core/acp | 1394 | 内嵌未识别/未知；总行非净逻辑 | 1 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-core/assets/extensions/screenpipe-permissions.ts` | screenpipe-core/extensions | 872 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-core/src/agents/acp/runtime.rs` | screenpipe-core/agents/acp | 7417 | 测试≈2097；非已识别测试≈5320；区间 1267–1322,1375–1385,5388–7417；词法近似 | 1 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-core/src/agents/chat_control.rs` | screenpipe-core/agents | 2134 | 测试≈375；非已识别测试≈1759；区间 1760–2134；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-core/src/agents/cli_runtime.rs` | screenpipe-core/agents | 828 | 测试≈370；非已识别测试≈458；区间 459–828；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-core/src/agents/pi.rs` | screenpipe-core/agents | 6059 | 测试≈1894；非已识别测试≈4165；区间 4166–6059；词法近似 | 5 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-core/src/agents/worktree.rs` | screenpipe-core/agents | 1241 | 测试≈447；非已识别测试≈794；区间 795–1241；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-core/src/health_diagnostics.rs` | screenpipe-core/ | 974 | 测试≈349；非已识别测试≈625；区间 626–974；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-core/src/memories/external_sync.rs` | screenpipe-core/memories | 1069 | 测试≈497；非已识别测试≈572；区间 573–1069；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-core/src/pii_removal.rs` | screenpipe-core/ | 1249 | 测试≈981；非已识别测试≈268；区间 269–1249；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-core/src/pipes/builtin_migrations.rs` | screenpipe-core/pipes | 1869 | 测试≈901；非已识别测试≈968；区间 969–1869；词法近似 | 2 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-core/src/pipes/connection_triggers.rs` | screenpipe-core/pipes | 2531 | 测试≈780；非已识别测试≈1751；区间 1752–2531；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-core/src/pipes/mod.rs` | screenpipe-core/pipes | 15218 | 测试≈5819；非已识别测试≈9399；区间 9276–9287,9322–9326,9417–15218；词法近似 | 8 | 第一方 implementation/脚本，非已证排除类别 | R01：A层，见深入地图；仅静态证据 |
| `crates/screenpipe-core/src/pipes/permissions.rs` | screenpipe-core/pipes | 1085 | 测试≈425；非已识别测试≈660；区间 661–1085；词法近似 | 2 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-core/src/workflows/mod.rs` | screenpipe-core/workflows | 1814 | 测试≈226；非已识别测试≈1588；区间 1589–1814；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-core/src/workflows/workspace.rs` | screenpipe-core/workflows | 830 | 测试≈431；非已识别测试≈399；区间 400–830；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-db/src/db/activity_ledger.rs` | screenpipe-db/db | 1137 | 测试≈333；非已识别测试≈804；区间 805–1137；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-db/src/db/audio.rs` | screenpipe-db/db | 1054 | 测试≈0；非已识别测试≈1054；区间 未识别严格 cfg(test) item；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-db/src/db/elements.rs` | screenpipe-db/db | 843 | 测试≈185；非已识别测试≈658；区间 570–600,690–843；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-db/src/db/frames.rs` | screenpipe-db/db | 1588 | 测试≈0；非已识别测试≈1588；区间 未识别严格 cfg(test) item；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-db/src/db/maintenance.rs` | screenpipe-db/db | 2492 | 测试≈701；非已识别测试≈1791；区间 1792–2492；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-db/src/db/meetings.rs` | screenpipe-db/db | 1715 | 测试≈0；非已识别测试≈1715；区间 未识别严格 cfg(test) item；词法近似 | 1 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-db/src/db/privacy_exports.rs` | screenpipe-db/db | 857 | 测试≈0；非已识别测试≈857；区间 未识别严格 cfg(test) item；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-db/src/db/privacy_release.rs` | screenpipe-db/db | 1302 | 测试≈0；非已识别测试≈1302；区间 未识别严格 cfg(test) item；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-db/src/db/search.rs` | screenpipe-db/db | 2518 | 测试≈0；非已识别测试≈2518；区间 未识别严格 cfg(test) item；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-db/src/db/semantic.rs` | screenpipe-db/db | 1402 | 测试≈73；非已识别测试≈1329；区间 1330–1402；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-db/src/db/setup.rs` | screenpipe-db/db | 1612 | 测试≈408；非已识别测试≈1204；区间 1205–1612；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-db/src/db/speakers.rs` | screenpipe-db/db | 1526 | 测试≈0；非已识别测试≈1526；区间 未识别严格 cfg(test) item；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-db/src/storage/bulk/elements/vtab.rs` | screenpipe-db/storage/bulk/elements | 876 | 测试≈0；非已识别测试≈876；区间 未识别严格 cfg(test) item；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-db/src/storage/lifecycle.rs` | screenpipe-db/storage | 1907 | 测试≈254；非已识别测试≈1653；区间 16–269；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-db/src/storage/reader.rs` | screenpipe-db/storage | 894 | 测试≈333；非已识别测试≈561；区间 562–894；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-db/src/storage/schema.rs` | screenpipe-db/storage | 893 | 测试≈324；非已识别测试≈569；区间 570–893；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-db/src/types.rs` | screenpipe-db/ | 1142 | 测试≈49；非已识别测试≈1093；区间 1094–1142；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-db/src/write_queue.rs` | screenpipe-db/ | 4026 | 测试≈1384；非已识别测试≈2642；区间 2498–2501,2647–4026；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | R04：A层，见深入地图；仅静态证据 |
| `crates/screenpipe-engine/src/bin/screenpipe-engine.rs` | screenpipe-engine/bin | 2167 | 测试≈55；非已识别测试≈2112；区间 2113–2167；词法近似 | 5 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/calendar_speaker_id.rs` | screenpipe-engine/ | 1397 | 测试≈651；非已识别测试≈746；区间 747–1397；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/cli/agent.rs` | screenpipe-engine/cli | 3663 | 测试≈1642；非已识别测试≈2021；区间 2022–3663；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/cli/db.rs` | screenpipe-engine/cli | 2982 | 测试≈1186；非已识别测试≈1796；区间 1797–2982；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/cli/mod.rs` | screenpipe-engine/cli | 3516 | 测试≈1308；非已识别测试≈2208；区间 2209–3516；词法近似 | 2 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/cli/pipe.rs` | screenpipe-engine/cli | 825 | 测试≈0；非已识别测试≈825；区间 未识别严格 cfg(test) item；词法近似 | 1 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/cli/status.rs` | screenpipe-engine/cli | 820 | 测试≈275；非已识别测试≈545；区间 546–820；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/connections_api.rs` | screenpipe-engine/ | 5880 | 测试≈2148；非已识别测试≈3732；区间 3726–3791,3793–3848,3854–3916,3918–5880；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | R10：A层，见深入地图；仅静态证据 |
| `crates/screenpipe-engine/src/drm_detector.rs` | screenpipe-engine/ | 1059 | 测试≈431；非已识别测试≈628；区间 629–1059；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/event_driven_capture.rs` | screenpipe-engine/ | 6711 | 测试≈2219；非已识别测试≈4492；区间 839–842,4496–4499,4501–6711；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | R03：A层，见深入地图；仅静态证据 |
| `crates/screenpipe-engine/src/external_memory_sync.rs` | screenpipe-engine/ | 931 | 测试≈411；非已识别测试≈520；区间 521–931；词法近似 | 2 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/hd_recorder.rs` | screenpipe-engine/ | 1005 | 测试≈216；非已识别测试≈789；区间 789–1004；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/high_fps_controller.rs` | screenpipe-engine/ | 976 | 测试≈469；非已识别测试≈507；区间 507–960,962–976；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/live_views.rs` | screenpipe-engine/ | 1761 | 测试≈521；非已识别测试≈1240；区间 1241–1761；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/logging.rs` | screenpipe-engine/ | 812 | 测试≈415；非已识别测试≈397；区间 110–118,407–812；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/mcp_servers_api.rs` | screenpipe-engine/ | 999 | 测试≈232；非已识别测试≈767；区间 768–999；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/meeting_export.rs` | screenpipe-engine/ | 893 | 测试≈151；非已识别测试≈742；区间 743–893；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/meeting_watcher/audio_process/resolve.rs` | screenpipe-engine/meeting_watcher/audio_process | 1172 | 测试≈146；非已识别测试≈1026；区间 864–929,1093–1172；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/meeting_watcher/ui_scan/macos.rs` | screenpipe-engine/meeting_watcher/ui_scan | 828 | 测试≈207；非已识别测试≈621；区间 620–709,711–787,789–828；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/pipe_store.rs` | screenpipe-engine/ | 1511 | 测试≈904；非已识别测试≈607；区间 608–1511；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/pipes_api.rs` | screenpipe-engine/ | 1608 | 测试≈908；非已识别测试≈700；区间 701–1608；词法近似 | 1 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/recording_config.rs` | screenpipe-engine/ | 980 | 测试≈401；非已识别测试≈579；区间 580–980；词法近似 | 3 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/retention.rs` | screenpipe-engine/ | 1301 | 测试≈602；非已识别测试≈699；区间 700–1301；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/routes/activity_summary.rs` | screenpipe-engine/routes | 3197 | 测试≈1694；非已识别测试≈1503；区间 648–650,652–654,1495–1506,1520–1968,1970–3015,3017–3197；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/routes/artifacts.rs` | screenpipe-engine/routes | 2179 | 测试≈784；非已识别测试≈1395；区间 1396–2179；词法近似 | 2 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/routes/content.rs` | screenpipe-engine/routes | 852 | 测试≈57；非已识别测试≈795；区间 796–852；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/routes/elements.rs` | screenpipe-engine/routes | 1618 | 测试≈679；非已识别测试≈939；区间 926–1604；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/routes/frames.rs` | screenpipe-engine/routes | 2563 | 测试≈529；非已识别测试≈2034；区间 2034–2152,2154–2563；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/routes/health.rs` | screenpipe-engine/routes | 3627 | 测试≈1332；非已识别测试≈2295；区间 117–153,391–408,2345–2463,2469–2704,2706–3627；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/routes/meetings.rs` | screenpipe-engine/routes | 1584 | 测试≈179；非已识别测试≈1405；区间 1406–1584；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/routes/retranscribe.rs` | screenpipe-engine/routes | 1021 | 测试≈91；非已识别测试≈930；区间 931–1021；词法近似 | 1 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/routes/search.rs` | screenpipe-engine/routes | 2862 | 测试≈964；非已识别测试≈1898；区间 1870–2833；词法近似 | 2 | 第一方 implementation/脚本，非已证排除类别 | R11：B层，见深入地图；仅静态证据 |
| `crates/screenpipe-engine/src/routes/streaming.rs` | screenpipe-engine/routes | 1573 | 测试≈599；非已识别测试≈974；区间 975–1573；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/routes/websocket.rs` | screenpipe-engine/routes | 830 | 测试≈98；非已识别测试≈732；区间 733–830；词法近似 | 1 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/routes/workflow_catalog.rs` | screenpipe-engine/routes | 845 | 测试≈170；非已识别测试≈675；区间 676–845；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/routes/workflow_edits.rs` | screenpipe-engine/routes | 969 | 测试≈426；非已识别测试≈543；区间 544–969；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/semantic_worker.rs` | screenpipe-engine/ | 829 | 测试≈310；非已识别测试≈519；区间 520–829；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/server.rs` | screenpipe-engine/ | 1796 | 测试≈311；非已识别测试≈1485；区间 1486–1796；词法近似 | 3 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/sleep_monitor.rs` | screenpipe-engine/ | 1120 | 测试≈315；非已识别测试≈805；区间 806–1120；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/snapshot_compaction.rs` | screenpipe-engine/ | 1197 | 测试≈304；非已识别测试≈893；区间 894–1197；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/structured_outputs.rs` | screenpipe-engine/ | 1759 | 测试≈483；非已识别测试≈1276；区间 1277–1759；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/ui_recorder.rs` | screenpipe-engine/ | 2874 | 测试≈1390；非已识别测试≈1484；区间 1302–1324,1505–1873,1875–2181,2183–2459,2461–2874；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/video_cache.rs` | screenpipe-engine/ | 1223 | 测试≈53；非已识别测试≈1170；区间 1171–1223；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/video_utils.rs` | screenpipe-engine/ | 1519 | 测试≈196；非已识别测试≈1323；区间 1257–1452；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/vision_manager/manager.rs` | screenpipe-engine/vision_manager | 1372 | 测试≈327；非已识别测试≈1045；区间 1046–1372；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-engine/src/vision_manager/monitor_watcher.rs` | screenpipe-engine/vision_manager | 1830 | 测试≈578；非已识别测试≈1252；区间 172–186,216–235,1288–1830；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-overlay-win/src/layout.rs` | screenpipe-overlay-win/ | 932 | 测试≈441；非已识别测试≈491；区间 491–902,904–932；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-overlay-win/src/render.rs` | screenpipe-overlay-win/ | 1099 | 测试≈0；非已识别测试≈1099；区间 未识别严格 cfg(test) item；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-overlay-win/src/window.rs` | screenpipe-overlay-win/ | 1696 | 测试≈119；非已识别测试≈1577；区间 1578–1696；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-redact/src/adapters/national_id.rs` | screenpipe-redact/adapters | 2289 | 测试≈508；非已识别测试≈1781；区间 1782–2289；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-redact/src/adapters/onnx.rs` | screenpipe-redact/adapters | 1190 | 测试≈112；非已识别测试≈1078；区间 1074–1156,1162–1190；词法近似 | 1 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-redact/src/adapters/regex.rs` | screenpipe-redact/adapters | 2609 | 测试≈707；非已识别测试≈1902；区间 1903–2609；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-redact/src/adapters/rfdetr.rs` | screenpipe-redact/adapters | 960 | 测试≈196；非已识别测试≈764；区间 765–960；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-redact/src/image/worker.rs` | screenpipe-redact/image | 942 | 测试≈437；非已识别测试≈505；区间 506–942；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-redact/src/pipeline.rs` | screenpipe-redact/ | 989 | 测试≈410；非已识别测试≈579；区间 580–989；词法近似 | 2 | 第一方 implementation/脚本，非已证排除类别 | R18：C层，见深入地图；仅静态证据 |
| `crates/screenpipe-redact/src/worker/mod.rs` | screenpipe-redact/worker | 1213 | 测试≈2；非已识别测试≈1211；区间 18–19；词法近似 | 1 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-redact/src/worker/tables.rs` | screenpipe-redact/worker | 1534 | 测试≈758；非已识别测试≈776；区间 777–1534；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-screen/src/capture_screenshot_by_window.rs` | screenpipe-screen/ | 2401 | 测试≈1113；非已识别测试≈1288；区间 1289–2401；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-screen/src/core.rs` | screenpipe-screen/ | 815 | 测试≈107；非已识别测试≈708；区间 709–815；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-screen/src/metrics.rs` | screenpipe-screen/ | 1209 | 测试≈380；非已识别测试≈829；区间 830–1209；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-screen/src/monitor/linux_portal.rs` | screenpipe-screen/monitor | 1514 | 测试≈317；非已识别测试≈1197；区间 1197–1199,1201–1514；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-screen/src/monitor/macos.rs` | screenpipe-screen/monitor | 1881 | 测试≈676；非已识别测试≈1205；区间 879–884,1212–1881；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-screen/src/screenshot_privacy/macos.rs` | screenpipe-screen/screenshot_privacy | 3154 | 测试≈1433；非已识别测试≈1721；区间 820–842,1745–3154；词法近似 | 7 | 第一方 implementation/脚本，非已证排除类别 | R06：A层，见深入地图；仅静态证据 |
| `crates/screenpipe-screen/src/screenshot_privacy/stream.rs` | screenpipe-screen/screenshot_privacy | 857 | 测试≈190；非已识别测试≈667；区间 668–857；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-screen/src/wgc_capture.rs` | screenpipe-screen/ | 1585 | 测试≈367；非已识别测试≈1218；区间 1219–1585；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-secrets/src/store.rs` | screenpipe-secrets/ | 1702 | 测试≈843；非已识别测试≈859；区间 860–1702；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | R19：C层，见深入地图；仅静态证据 |
| `crates/screenpipe-semantic/src/messaging.rs` | screenpipe-semantic/ | 868 | 测试≈139；非已识别测试≈729；区间 730–868；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-semantic/src/parsers/catalog.rs` | screenpipe-semantic/parsers | 828 | 测试≈0；非已识别测试≈828；区间 未识别严格 cfg(test) item；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-semantic/src/parsers/chatgpt.rs` | screenpipe-semantic/parsers | 872 | 测试≈246；非已识别测试≈626；区间 627–872；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-semantic/src/parsers/claude.rs` | screenpipe-semantic/parsers | 1002 | 测试≈0；非已识别测试≈1002；区间 未识别严格 cfg(test) item；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-semantic/src/parsers/families.rs` | screenpipe-semantic/parsers | 2207 | 测试≈0；非已识别测试≈2207；区间 未识别严格 cfg(test) item；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | R17：C层，见深入地图；仅静态证据 |
| `crates/screenpipe-semantic/src/parsers/native_macos.rs` | screenpipe-semantic/parsers | 1399 | 测试≈0；非已识别测试≈1399；区间 未识别严格 cfg(test) item；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-semantic/src/parsers/web_content.rs` | screenpipe-semantic/parsers | 917 | 测试≈0；非已识别测试≈917；区间 未识别严格 cfg(test) item；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-sqlite-coordinator/src/lib.rs` | screenpipe-sqlite-coordinator/ | 878 | 测试≈273；非已识别测试≈605；区间 606–878；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `crates/screenpipe-sqlite-coordinator/src/quarantine.rs` | screenpipe-sqlite-coordinator/ | 882 | 测试≈220；非已识别测试≈662；区间 663–882；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `packages/screenpipe-mcp/src/index.ts` | screenpipe-mcp/ | 2068 | 内嵌未识别/未知；总行非净逻辑 | 1 | 第一方 implementation/脚本，非已证排除类别 | R15：B层，见深入地图；仅静态证据 |
| `packages/sdk/recorder-core/src/platform/recorder.rs` | sdk/src/platform | 1652 | 测试≈448；非已识别测试≈1204；区间 1205–1652；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | R20：B层，见深入地图；仅静态证据 |
| `packages/sdk/tauri/rust/src/lib.rs` | sdk/rust/src | 1211 | 测试≈215；非已识别测试≈996；区间 997–1211；词法近似 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `packages/workflows-ui/src/workflow-editor.tsx` | workflows-ui/ | 850 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `packages/workflows-ui/src/workflows-app.module.css` | workflows-ui/ | 930 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |
| `packages/workflows-ui/src/workflows-app.tsx` | workflows-ui/ | 1365 | 内嵌未识别/未知；总行非净逻辑 | 2 | 第一方 implementation/脚本，非已证排除类别 | R16：A层，见深入地图；仅静态证据 |
| `scripts/memory-leak/leak_hunt.py` | scripts/memory-leak | 1244 | 内嵌未识别/未知；总行非净逻辑 | 0 | 第一方 implementation/脚本，非已证排除类别 | 待调查；本轮按职责群/证据优先有界取样，未因体量推定缺陷；混杂/布局未确认 |

## >800 独立测试单列

| 路径 | 物理总行数 |
|---|---:|
| `apps/screenpipe-app-tauri/app/shortcut-reminder/page.test.tsx` | 957 |
| `apps/screenpipe-app-tauri/components/__tests__/chat-sidebar-grouping.test.ts` | 853 |
| `apps/screenpipe-app-tauri/components/activity-ledger.test.tsx` | 2675 |
| `apps/screenpipe-app-tauri/components/connected-share-dialog.test.tsx` | 955 |
| `apps/screenpipe-app-tauri/components/rewind/agents-selector.test.tsx` | 1130 |
| `apps/screenpipe-app-tauri/components/settings/__tests__/brain-overview.test.tsx` | 2532 |
| `apps/screenpipe-app-tauri/components/settings/__tests__/brain-section.filter.test.tsx` | 834 |
| `apps/screenpipe-app-tauri/components/settings/__tests__/live-view-canvas.test.tsx` | 962 |
| `apps/screenpipe-app-tauri/e2e/helpers/app-launcher.ts` | 972 |
| `apps/screenpipe-app-tauri/e2e/helpers/pi-conversation-harness.ts` | 890 |
| `apps/screenpipe-app-tauri/e2e/scripts/generate-coverage-report.ts` | 855 |
| `apps/screenpipe-app-tauri/e2e/specs/acp-backend.spec.ts` | 1312 |
| `apps/screenpipe-app-tauri/e2e/specs/brain-overview.spec.ts` | 2467 |
| `apps/screenpipe-app-tauri/e2e/specs/chat-streaming-performance.spec.ts` | 925 |
| `apps/screenpipe-app-tauri/e2e/specs/connected-share.spec.ts` | 897 |
| `apps/screenpipe-app-tauri/e2e/specs/search/search-bugs-4645.spec.ts` | 1009 |
| `apps/screenpipe-app-tauri/e2e/specs/windows-core-recording.spec.ts` | 1201 |
| `apps/screenpipe-app-tauri/e2e/specs/windows-user-journey.spec.ts` | 1125 |
| `apps/screenpipe-app-tauri/lib/__tests__/ai-tools-mcp.test.ts` | 829 |
| `apps/screenpipe-app-tauri/lib/__tests__/chat-store.test.ts` | 1464 |
| `apps/screenpipe-app-tauri/lib/__tests__/pi-event-router.test.ts` | 1451 |
| `apps/screenpipe-app-tauri/lib/chat/external-chat-import.test.ts` | 888 |
| `apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.test.ts` | 1041 |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/server-poll-logic.test.ts` | 892 |
| `apps/screenpipe-app-tauri/src-tauri/src/e2e/commands.rs` | 1069 |
| `apps/screenpipe-app-tauri/src-tauri/src/e2e/seeds.rs` | 892 |
| `apps/screenpipe-app-tauri/src-tauri/swift/timeline_interaction_tests.swift` | 1205 |
| `apps/screenpipe-app-tauri/src-tauri/swift/timeline_render_tests.swift` | 1199 |
| `apps/screenpipe-app-tauri/src-tauri/swift/timeline_tests.swift` | 1362 |
| `crates/screenpipe-a11y/src/platform/macos_click_attribution_e2e.rs` | 1082 |
| `crates/screenpipe-a11y/src/platform/macos_click_attribution_eval.rs` | 1088 |
| `crates/screenpipe-a11y/src/platform/windows_uia_tests.rs` | 1103 |
| `crates/screenpipe-audio/tests/audio_pipeline_benchmark/vad_benchmark.rs` | 842 |
| `crates/screenpipe-db/src/failpoint_vfs.rs` | 870 |
| `crates/screenpipe-db/src/storage/bulk/tests.rs` | 1001 |
| `crates/screenpipe-db/tests/continuous_audio_recall_test.rs` | 871 |
| `crates/screenpipe-db/tests/db.rs` | 2963 |
| `crates/screenpipe-db/tests/hybrid_storage.rs` | 1890 |
| `crates/screenpipe-db/tests/in_place_migration.rs` | 1734 |
| `crates/screenpipe-db/tests/query_plan_test.rs` | 1088 |
| `crates/screenpipe-db/tests/search_issue_4474_bench.rs` | 1133 |
| `crates/screenpipe-db/tests/semantic_storage_test.rs` | 875 |
| `crates/screenpipe-db/tests/speaker_reassignment_test.rs` | 1139 |
| `crates/screenpipe-db/tests/timeline_live_meeting_test.rs` | 843 |
| `crates/screenpipe-db/tests/timeline_performance_test.rs` | 819 |
| `crates/screenpipe-engine/src/meeting_watcher/audio_process/tests.rs` | 4969 |
| `crates/screenpipe-engine/src/meeting_watcher/ui_scan/tests.rs` | 3225 |
| `crates/screenpipe-engine/tests/endpoint_test.rs` | 2072 |
| `crates/screenpipe-engine/tests/timeline_refresh_bug_test.rs` | 859 |
| `crates/screenpipe-meeting-eval/src/lib.rs` | 895 |
| `crates/screenpipe-redact/tests/privacy_release.rs` | 2559 |
| `crates/screenpipe-redact/tests/privacy_stress.rs` | 938 |
| `crates/screenpipe-redact/tests/worker_integration.rs` | 1885 |
| `crates/screenpipe-semantic/evals/pipes/installed.rs` | 1529 |
| `crates/screenpipe-semantic/tests/native_macos_parsers.rs` | 977 |

## 深入名单总览

| 编号 | 主文件 | 分层/职责群 | 总行/测试估计 | 热度 | 入选证据 |
|---|---|---|---|---:|---|
| R01 | `crates/screenpipe-core/src/pipes/mod.rs` | A / 自动化运行 | 15218 / 5819 | 8 | PipeManager 聚合创建/持久化、调度/触发、权限/执行、运行历史；59/2491/9379 行分别可见错误合同、进程分类、会话清理，8次触碰，需检查规则是否在多个入口外泄 |
| R02 | `apps/screenpipe-app-tauri/src-tauri/src/pi.rs` | A / 桌面Agent桥接 | 10689 / 3301 | 2 | 同文件有 InternalAgentEvent 广播、prompt/token 归一、MCP预热/安装及会话命令，2次触碰；核对App与core的职责接缝，不预设Agent首批 |
| R03 | `crates/screenpipe-engine/src/event_driven_capture.rs` | A / 采集编排 | 6711 / 2219 | 0 | 触发归并、focus/视觉等待、图像遮罩/损坏检测及采集主循环共置；58/467/2511/4497行显示不同知识，0次触碰仍是核心入口 |
| R04 | `crates/screenpipe-db/src/write_queue.rs` | A / 持久化 | 4026 / 1384 | 0 | 写暂停、FatalRunEscalation、UI写入、SyncTable与数据库可打开检查共置；单writer合同牵涉多个caller，0次触碰不等于低风险 |
| R05 | `crates/screenpipe-audio/src/audio_manager/manager.rs` | B / 音频生命周期 | 4050 / 1398 | 1 | EngineBuildCoordinator与AudioManager Drop/状态/设备管理共置，1次触碰；需区分合理编排与可拆实现，非按4050行直接判缺陷 |
| R06 | `crates/screenpipe-screen/src/screenshot_privacy/macos.rs` | A / 隐私图像 | 3154 / 1433 | 7 | 像素预算、shell surface筛选、prepare/rgba同文件，7次触碰；直接影响隐私与恢复预算，优先核对规则归属与保留例外 |
| R07 | `apps/screenpipe-app-tauri/src-tauri/src/store.rs` | A / 设置持久化 | 6058 / 3017 | 4 | Windows错误重试、SettingsStore、反序列化与脚本转义共置，4次触碰；与前端设置入口共同调查重复知识 |
| R08 | `apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx` | A / 设置前端 | 1770 / 未知 | 6 | 设置类型、effective filters、provider与hook共置，6次触碰；可与R07对照但独占名额 |
| R09 | `apps/screenpipe-app-tauri/components/settings/connections-section.tsx` | A / 连接配置UI | 4740 / 未知 | 0 | 图标目录、OAuthPanel、IntegrationField、MCP OAuth与ConnectionsSection在同文件，0次触碰仍有直接多职责线索 |
| R10 | `crates/screenpipe-engine/src/connections_api.rs` | A / 连接HTTP | 5880 / 2148 | 0 | ConnectionsState、browser pairing、Google Calendar解析、Bee配对与router共置，0次触碰；跨Provider规则与公开入口关系需要调查 |
| R11 | `crates/screenpipe-engine/src/routes/search.rs` | B / 查询合同 | 2862 / 964 | 2 | OptionalPipePerms、结果转换、字符串数组解析、storage snapshot middleware同文件，2次触碰；需要判定是合理查询深度还是职责扩散 |
| R12 | `crates/screenpipe-a11y/src/tree/macos.rs` | B / 无障碍树 | 3775 / 1084 | 0 | app排除/browser识别、terminal文本修整与AX属性填充共置，0次触碰；关联采集但单独核查平台规则locality |
| R13 | `apps/screenpipe-app-tauri/src-tauri/src/commands.rs` | A / 桌面IPC入口 | 4478 / 484 | 1 | native timeline bridge、keychain、chat目录、autostart与截图fps命令共置，1次触碰；入口定位问题可直接从导出面观察 |
| R14 | `apps/screenpipe-app-tauri/src-tauri/src/health.rs` | B / 桌面健康 | 4373 / 2257 | 0 | BootPhaseSnapshot、CPU兼容、音频状态、OCR通知与check_health共置，0次触碰；需分清诊断策略与恢复副作用 |
| R15 | `packages/screenpipe-mcp/src/index.ts` | B / 外部Agent协议 | 2068 / 未知 | 1 | 2068行外部协议入口且近期1次触碰；代表packages消费侧，需核对工具注册、HTTP与凭据/错误合同 |
| R16 | `packages/workflows-ui/src/workflows-app.tsx` | A / 共享工作流UI | 1365 / 未知 | 2 | CommandPalette、AppShell、WorkflowsView、WorkflowDetail、WorkflowsApp多导出层级共置，2次触碰；调查共享包而非只看App UI |
| R17 | `crates/screenpipe-semantic/src/parsers/families.rs` | C / 语义提取 | 2207 / 0 | 0 | FamilyParser和多个应用家族解析helper共置，0次触碰；作为大而可能内聚的反例，不能规模即拆 |
| R18 | `crates/screenpipe-redact/src/pipeline.rs` | C / 脱敏策略 | 989 / 410 | 2 | PipelineConfig、policy、RequiredPipeline/Redactor共一实现，2次触碰，989行中测试约410；检验小interface深module保留价值 |
| R19 | `crates/screenpipe-secrets/src/store.rs` | C / 凭据存储 | 1702 / 843 | 0 | shared_secret_pool、database error hook、写permit在同文件，0次触碰；检查单writer与秘密信息约束下是否宜保持内聚 |
| R20 | `packages/sdk/recorder-core/src/platform/recorder.rs` | B / SDK采集入口 | 1652 / 448 | 0 | Recorder Drop、FilterState、UI config、capture_loop/trigger与permissions共置，0次触碰；覆盖独立SDK调用方，不假定等同App引擎 |

## 深入地图、建议布局与排序

## T006 — 名单、取舍与停止依据

研究基线始终为 `c8f42f664c8faf112195da96a0ffc2f297475315`。稳定名单见 [selection.json](evidence/selection.json)，本轮深入 **20 个主文件**，R01–R20；R21–R25 未分配。关联 caller、测试与领域文档仅作支撑，不消耗额外名额，也不声称已完成这些支撑文件的全职责调查。

### 选择方法与边界

先由 240 候选的职责群、批量 200 提交热度及轻量入口声明浏览，按 A 直接职责混杂/知识分散线索 → B 大且活跃/职责待核 → C 内聚反例选择；没有以总行数取 Top 25。D 分类未知在人工复核后为 0，不为凑层级造待核对象。A/B 的混杂是选取线索，不是深入前已经确认的缺陷。准确路径、编号、层次和逐项入选证据保存在 selection.json，正式地图会完整呈现。

R01 虽最大且热度 8，但入选理由是创建/调度/执行/历史同时存在；R09 connections UI 热度 0，仍因图标/OAuth/provider 表单/MCP 共置入选；R18 脱敏 pipeline 仅 989 行、约 410 测试行，作为 depth/locality 反例而非机械拆分目标。R19 凭据存储与 R20 SDK 覆盖独立责任域。多个同领域文件均占名额，没有合并计数。

**停止在 20 的原因**：已覆盖自动化、Agent 桥接、采集、写入、音频、隐私、设置/前端状态、连接 UI/HTTP、查询、平台树、桌面 IPC/健康、MCP、共享 workflow UI、语义、脱敏、凭据与 SDK；前三层代表已有具体源码入口。追加 5 个相近主文件会主要重复音频/Agent/桌面状态领域，本轮没有足够直接证据证明边际定位收益更高，因此保留名额而不凑数。未选文件仍待调查，不以群已覆盖冒充各文件完成。

### 层内取舍与未选代表

- `crates/screenpipe-core/src/agents/pi.rs`（6059 行，热度 5）与 `agents/acp/runtime.rs`（7417 行，热度 1）：待调查。本轮先读 App pi 桥接与 PipeManager 检查 caller 知识；未断言 core 两文件无结构问题。后续依跨层证据判断，不默认 Agent 为首批。
- `components/settings/pipes-section.tsx`（3858 行，热度 7）与 recording-settings（3865 行，热度 1）：前者与 R01 自动化链重叠、后者与 R07/R08 设置链重叠，暂延后；仍待调查，不据熟悉度预定首批。
- 音频 device_monitor（3551 行，0）、reconciliation（3166 行，1）、meeting_piggyback（2755 行，2）：R05 先核对上层生命周期与依赖，不能把 manager 结论外推到这三个实现。
- shortcut_reminder.swift（4221 行，0）、Windows 平台树、timeline/rewind 与 meeting UI：平台/显示验收成本高，轻量声明不足以优先于已见职责交叉；保持待调查，不代表无问题或允许跳过实机验收。
- DB maintenance（2492 行，0）、storage lifecycle（1907 行，0）、redact regex（2609 行，0）：R04/R18 先覆盖写入/脱敏调用 seam；这些底层实现尚未深入，不能直接推荐拆分。
- 其余 220 个未深入项均保留在 inventory.md / research.md 的完整清单，并标注有界职责群取样的延后理由、混杂与布局未知。不是规模排行榜，也不是待重构工单。

## 取证组织与实际命令

T007–T010 的四批各覆盖已选 5 个主文件。只读取证可分工，单一写入者串行整合本文件和正式地图；调查者不改源码、不改共享文档、不运行产品或访问用户数据。T011 的 R21–R25 无实际主文件，记录不适用并核对累计 20。

实际重放入口（完整20组 Git 数组命令与退出状态另存 source-evidence.json）：

```bash
python3 -I specs/039-large-file-navigation/scripts/collect_evidence.py
```

以下逐项记录以源码证据为主；测试只定位、不运行，未确认行为合同独立登记，不以结构建议夹带语义变更。

## T007 — R01–R05

本批委派曾因 API 429 终止，没有交付可采纳结论；由主执行者直接用固定 B 的 git show/git grep 取证完成。429 不是产品失败，也不是研究通过证据。阅读主要职责实现与所有公开入口，关联文件只核对相关使用点；不声称每个条件分支均已做运行证明。

### R01 — 自动化运行与调度

**现状**：`crates/screenpipe-core/src/pipes/mod.rs`，15218 行，已识别内嵌测试≈5819，非已识别测试≈9399，热度8。职责从配置/创建（`crates/screenpipe-core/src/pipes/mod.rs:524,3611,7940`）、本地覆盖与墓碑（同文件`:1069,1138`），到执行/结果分类（`:2491,4279,4897`）、调度/事件（`:6248,7728,8478`）、历史与会话清理（`:3996,4048,9379`）。调度属于 Pipe，不属于 AIAgent；`docs/features/pipes.md` 与 `docs/features/agent.md` 的区分必须保持。

**现有 interface**：`PipeManager::new` 接受目录、executor map、可选 PipeStore、API port（`:3229`）；caller 要设置本地 key/token registry、回调、run guard/context（`:3377–3425,6233–6248`），再 load/start scheduler。`create_pipe` 先验证标识/长度和 frontmatter、写入准入，再原子落盘；加载失败保留完整文件并报 ReloadFailed，不覆盖已存在目录（`:3611–3656`）。`run_pipe` 阻塞到执行结束，禁止持外层 manager mutex 等待（`:4198–4202`）；后台入口先在短锁内取快照，拒绝 suspended、同名运行及存活 PID（`:4279–4328`）。执行还要准备权限/token、上下文、Agent fallback；不能把手动/事件/定时的权限差异当重复代码直接合并。`start_scheduler` 先 stop 旧 loop，再增加 generation，防重启残留（`:6248–6263`）。`PipeStore` 是现有持久化 seam，CLI 的 None 仅 best-effort；默认 event claim 永远成功，不可承诺跨进程去重（`:1663–1700`）。错误包含配置/已存在/准入/进程/结构化模型错误，读取工具失败另分类，不等于所有非零输出可重试（`:2423–2960`）。资源条件是不能长持 manager 锁、同 Pipe 在途互斥、后台停用信号及执行清理；本轮未测容量或调度延迟。

**caller / 依赖**：App `apps/screenpipe-app-tauri/src-tauri/src/server_core.rs:821,828,919` 创建、注入 guard、启动；CLI/独立引擎 `crates/screenpipe-engine/src/bin/screenpipe-engine.rs:1339,1377`、`crates/screenpipe-engine/src/cli/pipe.rs:42` 消费。core 依赖 executor/PipeStore；engine/App 适配持久化和 UI，不应让 core 依赖 App。`pipes_api.rs` 通过共享 manager 对外，不应绕过创建准入。公开配置/调度 helper 被调用处经符号检索核对，未宣称全部外部脚本已枚举。

**重复 / 测试**：后台执行与同步执行分别在`:4279`和`:4897`维护在途/PID/Agent/权限流程，是可见重复知识；是否可合并必须先比对语义，当前不是纯移动。测试主区为`crates/screenpipe-core/src/pipes/mod.rs:9417–15218`，另`:9276–9287,9322–9326`；覆盖创建、frontmatter、调度、错误/日志等，**已定位未运行**。相关`pipes/builtin_migrations.rs`测试仅作支撑，未深入。

**结构建议**：按职责整理，不新造公共 interface。保留现有`pipes/mod.rs`导出与manager组合，拟议`pipes/config.rs`配置/序列化≈900–1200、`pipes/local_files.rs`覆盖/墓碑/PID/日志存储≈1000–1400、`pipes/agent_resolution.rs`≈600–800、`pipes/process_result.rs`≈600–750、`pipes/schedule.rs`≈1200–1500、`pipes/event_dispatch.rs`≈600–800、`pipes/execution.rs`≈1600–2200；manager/registry facade≈1300–1800。均为非测试implementation粗估，测试留在所属规则旁，物理行会更高。**>800例外**：配置需兼容读写一体；local_files保留写入/恢复顺序；schedule保留时区/next-run同一规则；execution保留权限→进程→完成/清理事务；manager保留共享状态及公开surface。代价是仍有较大文件，后续按实际读写合同再切，不能此轮假装已达600。

Deletion test：删除这些实现文件，复杂度会回到同一个manager/多个运行入口，并不会消失；它们承担规则，不是参数转发。阅读收益是从文件名定位配置/调度/执行，locality提升；caller只认既有导出，不学习新生命周期。验证成本高，涉及持久化/时区/并发/权限；先保持行为搬迁，语义归并另立切片。**行为线索**：本批未确认新增独立缺陷；CLI无持久化的去重限制是现有合同，不标bug。未知：完整executor差异及所有事件触发适配未逐个深入。

### R02 — 桌面 Agent 会话桥接

**现状**：`apps/screenpipe-app-tauri/src-tauri/src/pi.rs`，10689行，测试≈3301，热度2。聚合事件投影（`:25,213,660`）、安装/扩展修复（`:1847–2656`）、Provider映射/准入（`:2716,2972,3567–3970`）、会话池/进程（`:1176,1521`）、启动（`:3988`）、prompt/queue/steer/abort（`:5582–6053`）、热切模型/ACP操作（`:6088–6540`）及清理（`:7132`）。这里是App适配层，不与core Agent executor视为同一职责。

**现有 interface**：Tauri命令和内部`pi_start_inner/pi_prompt_inner`并存；session默认`chat`，内部用途由可信`PiStartScope`区分（`:3275–3305,3547`）。启动先拒绝search-only、读取已初始化设置快照、通过connection/启用模型/Provider准入，后验证项目目录和launch fingerprint，再复用或创建进程（`:3988–4042`）。fingerprint、runtime_id、provider_snapshot和set_model_guard约束并发复用/热切，不能只按session字符串复用（`:1521–1565`）。prompt取得conversation lease、prepare/附上下文后进统一命令队列，收到启动确认再mark_synced（`:5603–5631`）；queued prompt与steer/abort的取消范围不相同（`:5634,5976–6003`）。错误为String但经投影过滤，不应泄露原始stderr/凭据；后台安装失败和extension safe-mode另处理（`:660,906,2125–2337`）。pool锁、子进程EOF/终止、queue drain及临时内部会话清理是资源条件；本轮不运行进程。

**caller / 依赖**：`activity_history.rs:997–1013`订阅内部事件并start/prompt；`apps/screenpipe-app-tauri/src-tauri/src/chat_control.rs:110,219,237,333`构造配置和调度。前端发送路径经Tauri注册/生成绑定；内部用途不允许被交互caller伪造。App→core ACP/Pi、secret store、settings、queue；不把App状态反向塞入core。

**重复 / 测试**：Provider错误分类与R01进程结果分类都理解结构化模型错误，但面向用户投影与自动化fallback合同不同，不能凭字符串相似归并。配置准入同时在start与投递路径检查是防陈旧快照，不是无意义重复。测试`apps/screenpipe-app-tauri/src-tauri/src/pi.rs:7433–10689`及`:2525–2538,2940–2970`，**已定位未运行**；queue测试仅相关使用点。**基线漂移**：最新Master-2已修改本文件的BYOK准入，地图仍描述B，后续实施必须重新核对该修复，不能回搬B的旧实现。

**结构建议**：保留现有`pi.rs`命令/再导出，拟议`pi/provider_config.rs`≈1100–1400、`pi/process_install.rs`≈1000–1400、`pi/error_projection.rs`≈650–800、`pi/extensions.rs`≈700–1000、`pi/session.rs`≈1000–1400、`pi/launch.rs`≈1400–1800、`pi/commands.rs`≈800–1100。为非测试粗估，subject测试同行。**>800例外**：Provider写配置与准入同目标；安装探测/修复同恢复链；extensions保留必需包信任规则；session/launch保留并发身份与清理；commands保留队列操作语义。代价是首轮仅改善导航，不把复杂launch拆成参数隧道。

Deletion test：删除新文件会把安装、身份、协议和错误知识回填命令caller，复杂度并不消失；公共Tauri名、session和queue合同不变，caller负担不增加。阅读收益高，locality较高；热度2但近期修复敏感；验证需原生队列+并发/重启/后台准入，不宜最先切。**行为问题**：不把B与Master-2差异当新发现bug；本轮未确认其他运行缺陷。未知：所有外部Provider/ACP进程与真实凭据均未验收。

### R03 — 事件驱动采集编排

**现状**：`crates/screenpipe-engine/src/event_driven_capture.rs`，6711行，测试≈2219，热度0。trigger/归并（`:343–558`）、capture节奏/活动状态（`:638–765`）、power/high-FPS与warm等待、主loop（`:1017`）、焦点元数据/遮罩/显示器归属（`:2507–3201`）、截图+AX/OCR与paired persistence（`:3345–4007`）、损坏检查（`:4478`）。

**现有 interface**：`event_driven_capture_loop`接收DB、monitor/identity、SnapshotWriter、activity feed、walker config、trigger channel、stop信号、metrics/cache及隐私/DRM/语言/power/focus等（`:1017–1043`）。caller必须提供同一monitor的状态，不得用cursor替代窗口center归属（`:3190–3201`）。截图禁用与视觉检查分别解析（`:1054–1066`）；主loop维持last_db_write、elements hash/cache与correlation，不能把旧frame hash当新树复用依据（`:1150–1155,2100–2110`）。截图走privacy-filtered入口（`:3356–3363`），AX worker超时/饱和记录并降级（`:3632–3660`），resolved URL再次过滤（`:4000–4007`）；保留原始授权捕获与推迟语义投影的原则不改变。stop/monitor任务结束时RAII释放截图source（`:1049–1052`）；timeout不是能取消任意OS阻塞的保证。

**caller / 依赖**：主loop实际caller为`crates/screenpipe-engine/src/vision_manager/manager.rs:779`；engine依赖screen/a11y/capture/db与snapshot writer，semantic_tx为下游可选投影，不应反向阻塞录制。`CaptureTrigger::as_str`是SDK等记录格式知识，和R20存在重复线索，不能擅改字符串。

**重复 / 测试**：共享focus/trigger/过滤知识也见SDK，但生命周期、默认节奏不同，先登记合同再考虑规则归属。内嵌测试`crates/screenpipe-engine/src/event_driven_capture.rs:4501–6711`，另`:839–842,4496–4499`；shared debug/test cfg不算纯测试，**已定位未运行**。测试存在不证明多屏隐私/时序已过。

**结构建议**：保持loop的状态owner，拟议`event_driven_capture/trigger.rs`≈450–650、`timing.rs`≈400–650、`focus_metadata.rs`≈600–800、`frame_capture.rs`≈1400–1800，`event_driven_capture.rs`主loop≈1400–1900（非测试粗估）。**>800例外**：frame_capture保留截图/AX身份一致性→隐私→持久化序列；主loop保留节奏/stop/correlation/last-write共享状态，代价是仍长，未来若无完整时序合同不继续切细。测试随subject，不迁测试降指标。

Deletion test：删除提取的trigger/focus/capture实现会让loop或SDK各自背负规则，不是消灭复杂度；只作内部文件组织，不加第二adapter。阅读收益高、locality中高、热度0、验证极高（多屏/暂停/隐私/OS超时）、回归风险极高，延后于纯UI导航切片。**行为问题**：未确认独立缺陷；fallback是否保留足够原始捕获需未来实机验收，不从静态源码断言丢数据。未知：所有OS实机时序与负载。

### R04 — 单 writer 写队列

**现状**：`crates/screenpipe-db/src/write_queue.rs`，4026行，测试≈1384，热度0。pause/resume（`:49–55`）、错误/故障升级/health（`:153–515`）、写入DTO与WriteOp（`:583–899`）、submit/drain（`:905–1170`）、事务/SQLite执行（`:1170–2405`）、UI行及文件可打开检查（`:2410–2646`）。

**现有 interface**：`WriteQueue::submit`通过有界mpsc/oneshot回响应，关闭映射PoolClosed（`:905–915`）；`spawn_write_drain_with`只启动一个drain并使用caller提供的共享semaphore、DB path、admission/failure/health/shutdown（`:538–581,942–952`）。全局pause区别于终止；drain按batch处理、更新contention与fatal状态，shutdown关闭rx后排空已入队尾批（`:976–1157`）。事务前清理遗留未提交事务，使用同一路径writer准入与SQLite锁，不得新建第二writer（`:1303–1310`）；fatal generation由生命周期owner恢复，本队列只上报（`:536–537`）。submit可能背压，不能把它描述成无界/永不等待，也不能把SQL执行拆到多个独立worker。错误分类区分争锁、pool饥饿、硬故障；重试预算不代表数据完整性错误可原地重开。

**caller / 依赖**：内部DB方法`db/accessibility.rs:493,518,537`、`db/audio.rs:41,403,510`、`db/frames.rs:80`等submit WriteOp；外部只经DatabaseManager。`screenpipe-db/src/lib.rs:80`再导出pause，`screenpipe-engine/src/sleep_monitor.rs:585`消费。db→sqlite-coordinator，engine不能获得随意write pool绕过队列。

**重复 / 测试**：不同WriteOp的SQL分支很长但不是多writer；故障策略与storage lifecycle交互是必要ownership，不能抽一个泛化retry helper改变错误语义。测试`crates/screenpipe-db/src/write_queue.rs:2647–4026`及`:2498–2501`，还有`screenpipe-db/tests/sqlite_architecture_invariants_test.rs`相关规则，**已定位未运行**；未执行数据库/故障注入。

**结构建议**：拟议`write_queue/types.rs`≈350–500、`health.rs`≈450–650、`execute.rs`≈1100–1400；现有`write_queue.rs`保留submit、drain、事务准入/提交顺序≈650–800，subject测试随实现保留。**>800例外**：execute集中typed WriteOp→SQL与结果映射，避免caller复制SQL/事务；含测试的drain/health仍可能超800，允许保留以证明故障状态。不引入多个drain或新的adapter。Deletion test：删execute/health则SQL/故障策略回流单writer或多个DB方法，复杂度不消失；public surface不变，caller负担低。阅读收益中高，locality高，热度0，验证/回归风险极高，先补写入合同回归再实施。

**行为问题与未知**：未确认独立bug；shutdown尾批执行失败如何被上层消费需要单独故障验收，不能仅看忽略返回值断言丢写。真实低盘、IOERR、重启恢复均未运行。

### R05 — 音频生命周期与设备编排

**现状**：`crates/screenpipe-audio/src/audio_manager/manager.rs`，4050行，测试≈1398，热度1。构造/选项应用（`:372,470`）、start/stop/restart（`:521,687,754`）、设备/会话设备/用户禁用（`:766–1318`）、transcription model构建/能力刷新（`:2190`）、central handlers/stale recovery（`:2290–2514`）、Drop teardown（`:2610–2652`）。

**现有 interface**：`AudioManager::new(options, db)`先解析Windows AEC/macOS VPIO互斥并构造DeviceManager（`:372–383`）；`start`对disabled和已Running幂等，标Running再执行start_internal（`:521–532`）；`apply_options`必要时先停旧管线（`:470–476`），`restart`先stop再start，`stop_internal`先取消恢复，不等待native inference阻塞停止采集（`:687–751`）。session设备、用户disabled、suspended、meeting piggyback是不同状态，不得归并为一个enabled bool（`:1087–1310,2062–2103`）。shutdown停捕获并abort receiver tasks（`:1878–1889`）；Drop只有最后一个liveness owner拥有teardown（`:2610–2621`），clone drop不得终止仍被使用的manager。模型构建与录制句柄生命周期独立，失败/能力变化需保留已授权录制，不能为排版改先后。

**caller / 依赖**：`audio_manager/builder.rs:365`构造；`audio_manager/mod.rs`再导出，engine/App经builder及管理interface消费。manager→device_manager/recording handlers/DB/transcription；device_monitor/reconciliation/meeting_piggyback已有独立实现，不能再造一层纯转发。

**重复 / 测试**：start_device与start_session_device的共同资源与不同meeting归属须比对，当前不确认是应消除重复；选取线索不是缺陷。内嵌测试`crates/screenpipe-audio/src/audio_manager/manager.rs:2653–4050`，构造/start用例在`:2672,2758,2854,2956`附近，**已定位未运行**。docs/TESTING.md的音频切换/暂停/蓝牙合同未实测。

**结构建议**：保留manager组合/生命周期owner，拟议`audio_manager/engine_build.rs`≈500–700、`device_sessions.rs`≈600–800、`handler_recovery.rs`≈450–650；现有manager≈900–1200非测试行，**>800例外**是start/stop/apply/Drop共享资源owner应集中，含1398行subject测试后仍更大；代价是生命周期需整段阅读，不以移走测试制造达标。Deletion test：删新文件后构建/恢复复杂度回到manager和设备caller，不消失；只增加内部实现文件、不增加public seam，caller学习负担不变。阅读改善中，locality中高，热度1，验证极高且硬件敏感，风险高，延后。

**独立行为线索**：`start`在`start_internal`成功前标Running（`:531–532`），失败路径是否回滚需结合内部恢复/状态消费者核验；当前/期望合同未确认，不称复现bug。需独立合成失败与设备重启验收。未知：所有蓝牙/原生推理/会议竞争时序未运行。

## T008 — R06–R10

### R06 — macOS 隐私截图事务

**现状**：`crates/screenpipe-screen/src/screenshot_privacy/macos.rs`，3154行，测试≈1433，热度7。Policy/Producer（同文件`:111,117`）、worker/超时（`:460`）、壁纸与不可见shell判定（`:611–650`）、scene一致性（`:847`）、Dock masks（`:991`）、layer恢复缓存（`:1123,1168`）、prepare/rgba（`:1400,1698`）构成一次隐私截图。

**现有 interface**：`capture_filtered`、`cached_preview`、`evict_layers`、`render_stats`为现有入口（`crates/screenpipe-screen/src/screenshot_privacy/macos.rs:48,164,294,1131`）；前置macOS≥14、OS consent允许、stream slot active且未deferred（`:171,1408–1415`）。5秒capture/1秒queue期限，generation取消；超时后worker仍持permit防堆积，不是超时即OS工作已消失（`:17–21,460–500`）。排除身份/几何/层序必须一致，校验失败重试后扣留截图，不能降级发布未经隐私检查帧；日志不含窗口标题（`:189–202,399–428,816–819`）。caller不能因fresh标记就假设缓存语义（`:169`）。

**caller / 依赖**：`crates/screenpipe-screen/src/screenshot_privacy.rs:25,97,144,169`注册与调用，`screenshot_privacy/stream.rs:169`驱逐；engine经`event_driven_capture.rs:3356`，screen core/visual probe及HD采集消费共同入口。screen依赖consent/stream/a11y，不把过滤职责留给HTTP/UI。窗口匹配还涉及`screenshot_privacy.rs:204`、`capture_screenshot_by_window.rs:287`、`screenpipe-core/src/window_pattern.rs:41–99`；属于不同调用场景，不先断言可直接合并。

**测试**：`crates/screenpipe-screen/src/screenshot_privacy/macos.rs:1746–3154`主区，其他cfg测试区按inventory保留；**已定位未运行**。`docs/TESTING.md:72`和incognito/DRM条目要求真实SCK验证，本轮没有。**结构建议**：内部拟议`macos/capture.rs`≈500、`scene_filter.rs`≈230、`layer_cache.rs`≈230；现存`macos.rs`保留policy/prepare/render≈1100（非测试粗估）。**>800例外**：prepare/render保留采集→校验→合成→恢复的隐私事务，代价是仍长；1433行测试留在所属规则附近，capture/scene文件物理行可能超800，理由是并列测试证明失效不释放，代价是物理数不能代表生产复杂度。

Deletion test：若删除这些implementation文件，SCK/scene/cache知识回到同一隐私module，不消失；不创造第二adapter，外部caller仍只认filtered入口。阅读收益高、locality高、热度7但验证/隐私风险极高，**不是因为热度高就建议先动**。**行为线索B01**：`_fresh`参数未使用（`:169`），当前/期望合同未确认，需另行测缓存新鲜度与撤回过滤后的帧，不能本轮顺手更改。未知：实机空间/壁纸/多屏恢复及竞态未验证。

### R07 — 设置耐久持久化与恢复

**现状**：`apps/screenpipe-app-tauri/src-tauri/src/store.rs`，6058行，测试≈3017，热度4。Windows重试/ACL（`:19–263`）、SPSTORE1/keychain（`:280–903`）、durable write（`:367–467`）、last-good快照/L1–L5恢复（`:486–636,1047–1262`）、缓存（`:1001–1304`）、schema/default/migration（`:1306–2653`）、init/onboarding/ICS/故障告警（`:2654–3048`）。

**现有 interface**：`get_store`缓存与tokio内block_in_place（`apps/screenpipe-app-tauri/src-tauri/src/store.rs:1269`），`SettingsStore::for_ai_admission`只取准入快照（`:2232`），`get`清洗回写（`:2265`），recording转换是同步热路径（`:2310,2338`）。先读探针防空覆盖，再解密交插件；无法解密且无有效快照要Err，反序列化失败不覆盖源（`:1060–1090,2734–2743`），Unix0600与fsync/rename不许因拆文件丢失。restart前需persist（`:990`）。错误恢复分级有顺序，不能把每个fallback当独立可交换helper。

**caller / 依赖**：`apps/screenpipe-app-tauri/src-tauri/src/main.rs:147,1146,1151,1234`导出/初始化/告警；`recording.rs`、`storage_migration.rs`消费recording转换；`apps/screenpipe-app-tauri/src-tauri/src/pi.rs:3791,4003,6097`消费admission。`activity_history.rs:395,1631`与`storage_migration.rs:250`使用reencrypt。Rust类型经tauri-specta给前端，再被R08扩展；App→store/secrets/vault，没有第二持久化owner。

**重复 / 测试**：默认忽略列表`store.rs:1926–1974`对比`lib/hooks/use-settings.tsx:566–597`，作用域字符串/Windows条目有差别；shortcut默认两端也不同（`:2040–2105`对前端`:702–787`）。是具体重复知识，但新装/已有store优先级不同，不把差异直接叫bug。测试`store.rs:3051–3078,3081–6058`，**已定位未运行**；keychain与Windows重试未实测。

**结构建议**：保留`store.rs`初始化/缓存≈600；拟议`store/durable.rs`≈600–800、`crypto.rs`≈400、`recovery.rs`≈600–800、`schema.rs`≈700、`migrations.rs`≈400、`platform/windows_store.rs`≈260，均非测试粗估，subject测试随规则。**>800例外**：recovery/durable/schema含对应测试后预计仍超800，保留故障矩阵与读写规则同处，代价是物理行仍多；若阶段一只拆schema，原store仍大，接受而不搬测试凑数。Deletion test：删除内部实现会使解密/耐久恢复回流init及多caller，复杂度不消失；保留get_store导出可避免扩散。阅读高、locality中高、热度4、验证/启动恢复风险高，晚于纯UI；**行为线索B02**是默认值双源，期望权威侧未定，先独立验证新装、缺字段、旧store和重启。未知：系统keychain和Windows文件系统错误未运行。

### R08 — 前端设置合同与写队列

**现状**：`apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx`，1770行，内嵌测试未识别/未知，热度6。Settings扩展类型（`:296–544`）、默认/迁移（`:546–843`）、FIFO写队列（`:847–889`）、token镜像后剥离（`:922–988`）、store单例/迁移（`:991–1305`）、Provider/字体/auth副作用（`:1358–1757`）。

**现有 interface**：`useSettings/useOptionalSettings`、SettingsProvider、getStore/saveAndEncrypt/flush入口（`apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx:887,891,922,1759,1768`）。写入串行且写前迁移/归一，token成功镜像secret store后才剥离（`:849–854,938–963`）；restart前flush，缺store才seed默认，不能把parse失败当新装（`:996–1000`）。platform失败保留平台无关默认（`:766–790`）。hook需在Provider内，不能让caller直接绕过queue写插件；这里不是新设置权威。

**caller / 依赖**：`app/providers.tsx:70`挂Provider，`components/settings/agents.tsx:20`、`components/standalone-chat.tsx:17`消费DEFAULT_PROMPT；全仓符号检索显示大量导入，不把一次import计数当所有动态调用已枚举。前端→Tauri store/secret commands和migration helper；跨端设置类型从生成绑定扩展，有显式双源注释（`:295`）。DEFAULT_PROMPT在`components/rewind/agents-selector.tsx:184`另有文本，默认值与R07具体差异属于B02。

**测试**：`lib/hooks/__tests__/default-settings-*.test.ts`、`settings-collection-normalization.test.ts`、`settings-input-capture.test.tsx`、`settings-logout-persistence.test.tsx`、`ai-connections-migration.test.ts`、`settings/settings-write-queue.test.ts`，**已定位未运行**；完整Provider副作用直接覆盖未找到。

**结构建议**：拟议`lib/hooks/settings/types.ts`、`defaults.ts`≈350、`store-client.ts`≈470、`provider.tsx`≈420（implementation粗估），现存`use-settings.tsx`保留兼容导出，不新增转发行为。预计无>800生产块；未来若subject测试随块后超800，明确是测试归属而非可搬走的行数。Deletion test：去掉store-client/Provider实施，写序列/迁移知识回流各hook caller；保留旧导出而不是改全部import。阅读收益中高、locality中高、热度6、验证中、设置持久化风险中高；应优先于R07做职责定位但**不顺手统一默认值**。未知：所有auth变化/重启竞态未运行。

### R09 — 连接配置 UI

**现状**：`apps/screenpipe-app-tauri/components/settings/connections-section.tsx`，4740行，内嵌测试未知，热度0。安装探测（`:237–434`）、图标/tile目录（`:745`）、多CLI/Provider面板、OAuthPanel（`:2315`）、API字段（`:2571`）、MCP OAuth目录与面板（`:3317,3356`）、容器（`:3793`）。面板不是同一生命周期：CLI安装/卸载、token表单保存、配对轮询和OAuth取消不能仅按相似按钮合并。

**现有 interface**：props含focusConnectionId/category/scopeVariant/requestId、consume回调、panelOnly/close（`connections-section.tsx:3786–3801`）。GitHub release请求30s预算（`:99–101`）、API cache30s（`:4017–4048`），焦点请求必须消费防重放；provider id须与connector id同名（`:3315`）。Grok等安装失败恢复idle并显示friendlyToolError（`:1457–1475`），不能把失败标已连接；API表单校验/凭据持久化与OAuth轮询分别拥有清理。静态SVG不作为业务职责复杂度。

**caller / 依赖**：`app/(main)/home/page.tsx:1070`、`components/workflows/integrated-workflows.tsx:72`及post-install/nudge消费；`lib/connections/inline-connect.ts:10`复用目录知识。UI→lib/api/Tauri安装与engine连接HTTP。`MCP_OAUTH_PROVIDERS`（`:3317`）与`crates/screenpipe-engine/src/connections_api.rs:305–336`和`src-tauri/assets/extensions/connection-gate.ts:37–49`三份URL表，并有Keep in sync注释，是确认的知识复制，不等于已确认数据漂移。

**测试 / 限制**：`connection-credential-forms.test.tsx`、`connection-descriptions.test.tsx`、`integration-icon-keys.test.ts`、`connect-apps-nudge.test.tsx`、`post-install-connections-modal.test.tsx`、`integrated-workflows.test.tsx`，**已定位未运行**；主容器/安装探测直接覆盖未找到。调查者最初对520–2280/2620–3300仅声明浏览，主执行者已补读各面板的状态/错误/副作用，静态SVG/纯展示JSX没有逐字符审计；不声称所有provider实机安装都已验证。

**结构建议**：拟议`connections/detection.ts`≈200–300、`tiles.tsx`≈350–500、`panels/cli.tsx`≈700–1000、`panels/oauth.tsx`≈600–800、`panels/api.tsx`≈600–800、`panels/memory.tsx`≈500–700，原容器≈700。**>800例外**：CLI家族若合在同文件≈1000，保留同安装状态/文案配对关系，代价是仍长；进一步按实际Provider文件分开而不造通用策略。Deletion test：面板/探测文件删除后复杂度回容器，不是新抽象；caller仍旧导出。阅读与locality高、热度0、验证中、风险中；三份目录统一属于语义/跨端变更，另立验收，不能混入纯移动。未知：跨OS安装和三端URL集合运行一致性。

### R10 — 连接 HTTP 域路由

**现状**：`crates/screenpipe-engine/src/connections_api.rs`，5880行，测试以inventory区间为准。聚合连接状态/多实例、WhatsApp、native/ICS/GCal日历、OAuth、凭据proxy（`:1901–2515`）、Slack（`:2576–2935`）、browser pairing/bridge/registry（`:2943–3470`）、Bee（`:3472–3616`）、router（`:3618`），热度0。

**现有 interface**：router接收cm/wa/screenpipe_dir/secret_store/browser_bridge/registry/api_auth_key（`connections_api.rs:3618–3639`），caller须传共享状态，不为每域新建secret pool。MCP OAuth随机server id按URL反查connector（`:305–336`）；browser配对仅loopback+extension origin、TTL2分钟（`:103,2963`），proxy占位符URL解析失败即错且跳过指定OAuth字段（`:1910,1926`）；browser列表稳定排序、navigate fire-and-forget（`:3120–3162`）。跨Provider错误保持原status/body映射，不因拆router统一成200。资源为共享凭据/配对TTL、外部HTTP取消和secret store单writer。

**caller / 依赖**：`crates/screenpipe-engine/src/server.rs:1241–1250`注册；前端OAuthPanel通过oauthListInstances/Status/Connect/Cancel/Disconnect消费，browser handlers委托`routes/browser.rs`（`:3055–3075`）；`include_str!`依赖相对browser_scripts路径（`:3243,3302`）。engine→connect/secret store/浏览器bridge，前端只消费HTTP，不让router倒依赖UI。

**重复 / 测试**：MCP provider URL三副本同R09；wrapper仅适配state，不据此判shallow缺陷；三日历后端归一规则尚未证明等价。内嵌`mcp_oauth_connector_tests`（`:3727–3791`）、GCal（`:3794–3848`）、error responses（`:3855–3916`）、主tests（`:3919–5880`），**已定位未运行**。

**结构建议**：拟议`connections/mod.rs`state+router≈150–300，`pairing.rs`、`calendar/{native,ics,gcal}.rs`各≈300–600、`proxy.rs`≈610、`slack.rs`≈360、`browser.rs`≈530、`bee.rs`≈140、其他连接CRUD/WhatsApp/Telegram各≈300–600；现存connections_api保留兼容入口。无预计>800的非测试块；calendar/proxy/browser若带现有大量测试后物理超800，保留同subject错误/凭据矩阵，代价是阅读仍需按test区区分。Deletion test：删除域实现后相关HTTP/凭据规则回router，不会消失；共享state与route名不变，caller负担低。阅读/locality高、热度0、验证中高、凭据风险高；可比原生恢复更早，但须端点回归与include_str路径检查。**行为项**：三目录是否漂移未运行确认；本轮未确认新增缺陷。未知：全部外部连接和日历后端未实际调用。

## T009 — R11–R15

### R11 — 查询合同、投影与准入

**现状**：`crates/screenpipe-engine/src/routes/search.rs`，2862行，测试≈964，热度2。参数与pipe权限（`:21–393`）、帧/related tags（`:473–555`）、缓存/投影/去重（`:556–981`）、search/keyword handler（`:1036–1781`）、全路由storage snapshot middleware（`:2837–2862`）。

**现有 interface**：`search(Query<SearchQuery>, State<Arc<AppState>>, OptionalPipePerms)`（`search.rs:1036`）。顺序是format/fields→pipe权限→parsed限制→history cutoff→storage token/privacy epoch→可用缓存→route-wide permit→DB查询→related tags降级→释放permit→投影/权限过滤/去重/PII/可选帧→stars与缓存。缓存读侧要求非history受限、不含frame、可缓存render且非pipe数据受限，并匹配privacy epoch（`:1195–1209`）；写侧另要求starred metadata可用（`:1681–1693`），不能把两侧条件写成完全相同。许可满返回503；数据库分类只单列PoolTimedOut→503 overloaded与SQLite interrupt→408 timeout，其余由helper返回None，不存在独立“争锁”分类分支（`:934–973`）。handler另先处理InvalidArgument→400，未分类错误→500（`:1403–1421`）。related tags超时降None不导致整查询失败（`:1400–1459`）。帧并发4、每次最多20，不能移除资源上限。caller不应在外层复制过滤顺序或自行复用旧token。

**caller / 依赖**：`crates/screenpipe-engine/src/server.rs:740,817,1335`注册两端点与middleware；`cli/search.rs:26,93`直接复用结果投影。OptionalPipePerms定义/trait在`search.rs:21,23,46`，除本handler（`:1039`）外还被8个文件消费：`crates/screenpipe-engine/src/agent_chats.rs:6,85`、`crates/screenpipe-engine/src/routes/activity_summary.rs:323`、`crates/screenpipe-engine/src/routes/starred.rs:4,73,160`、`crates/screenpipe-engine/src/routes/workflow_catalog.rs:7,28,49,68,90,275,611`、`crates/screenpipe-engine/src/routes/workflow_edits.rs:7,516`、`crates/screenpipe-engine/src/routes/workflow_pipeline.rs:7,85,343`、`crates/screenpipe-engine/src/routes/workflow_workspace.rs:5,44,69`、`crates/screenpipe-engine/src/routes/workflows.rs:6,158,195`；这些是权限extractor的跨域消费点，不把测试构造或符号命中统算为caller。engine→db/core/semantic；MCP经HTTP，没有反向Rust依赖。

**重复 / 测试**：权限类型与shared privacy helper挂在search文件，是知识定位外泄；MCP stdio与HTTP另有参数表，不默认应完全相同。重复default_limit常量本身不足以判同一规则。内嵌`search.rs:1870–2833`和`crates/screenpipe-engine/tests/endpoint_test.rs:967,1077`，**已定位未运行**。

**结构建议**：拟议`routes/query_params.rs`≈180、`search_view.rs`≈280、`pipe_perms.rs`≈180、`search_cache.rs`≈200，原search handler/keyword/related≈1100（非测试粗估）。**>800例外**：handler需集中cache→permit→降级→privacy先后，代价是仍需通读；subject测试归所属实现后search/cache等物理可超800，保留端点/策略断言不搬测试。Deletion test：删这些实现，参数/权限/投影复杂度回各route/CLI，不消失；已有名字及返回合同不变。阅读/locality高、热度2、验证中高、权限隐私风险高，宜在纯UI之后，只作机械移动。

**行为线索B03**：受限pipe在`search.rs:1490–1496`把total设为retain后长度，随后`:1499`再去重，total可能与最终返回条数不同；当前计数注释确认的是避免泄露，期望是否必须等于去重后数量未定。需独立endpoint合同用例，非运行复现。未知：所有query组合和DB负载未测。

### R12 — macOS AX 树 implementation

**现状**：`crates/screenpipe-a11y/src/tree/macos.rs`，3775行，测试≈1084，热度0。app/semantic policy（`:22–161`）、document/browser URL/Arc（`:184–724`）、walker与增强AX（`:725–1100`）、terminal识别（`:1101–1621`）、批量AX读取（`:1622–2055`）、walk/extract/bounds（`:2033–2468`）、焦点解析与节点发射（`:2492–2861`）。

**现有 interface**：`MacosTreeWalker`实现`TreeWalkerPlatform`，trait在`tree/mod.rs:770–788`，walk在autorelease pool内（`macos.rs:751–764`）。前置AX权限、配置max_nodes/depth/timeout；返回Found/Skipped/NotFound，不能将Skipped当空树删除旧语义。排除/ignored/incognito/include与增强AX settle顺序不得重排（`:790–952`）；单次batch XPC与周期yield、URL探测深度/访问量预算都属于性能interface（`:338–339,2033–2046`）。AX失败跳过节点/返回状态，不代表OS权限被绕过。

**caller / 依赖**：`tree/mod.rs:865`工厂；`screenpipe-capture/src/tree_walker_worker.rs:106`、`paired_capture.rs:824–845`、engine`event_driven_capture.rs:3174,3632`、SDK`recorder.rs:802`经walker消费。点击路径通过`tree/mod.rs:25`再导出browser URL，`platform/macos.rs:2072`调用。a11y→window_pattern/url_filter/incognito，engine/capture→a11y，反向不存在。

**重复 / 测试**：EXCLUDED_APPS另在`tree/linux.rs:206`、`tree/windows.rs:42`，名单同义与平台例外未核清；BROWSER_NAMES已有`url_filter.rs:15`集中例子，不能自动将所有名单统一。terminal字符串提取未找到其他副本。主tests`macos.rs:2863–3775`，另`:1204–1358`及小型cfg测试item均保留；`tests/e2e_tree_walker.rs`、`e2e_obsidian.rs`为支撑，**已定位未运行**，有依赖AX权限的ignored live测试。

**结构建议**：拟议`tree/app_policy.rs`≈180、`macos_browser_url.rs`≈520、`macos_focus.rs`≈230、`macos_terminal.rs`≈210、`macos_ax_batch.rs`≈430，原walk/文本发射≈900。**>800例外**：单次walk共享depth/budget/terminal状态，硬切会参数隧道；含现有测试的terminal/walk物理仍可能超800，保留对应解析断言，代价是规模仍不能一眼读完。Deletion test：删除URL/batch实现，unsafe/AppleScript与AX知识回到walker，而非消失；保留trait和工厂，caller负担不变。阅读/locality高、热度0、验证需真实AX窗口、隐私/OS风险高，延后。

**行为线索B04**：两条incognito判定一处传pid、另一处传0（`macos.rs:790–800,908–952`），但`incognito/macos.rs:226`当前忽略pid，未证差异。登记为合同统一疑问而非bug；未来需匿名窗口/点击路径独立验收。未知：其他平台与Arc TCC未实测。

### R13 — 桌面 IPC 命令聚合

**现状**：`apps/screenpipe-app-tauri/src-tauri/src/commands.rs`，4478行，测试≈484，热度1。窗口/tray、keychain/chat、onboarding、login、通知/shortcut reminder、缓存/自启动/fps等命令共置（`:30,268,408,763,873,2034,2271,2515,3087,4273,4444,4465`）。

**现有 interface**：Tauri/specta命令名及生成绑定是外部surface；`apps/screenpipe-app-tauri/src-tauri/src/main.rs:330,911`注册。`get_local_api_config`必须try_lock不能await长启动锁（`commands.rs:268–306`）；chat列表以单readdir取mtime避免大量IPC（`:2323–2364`）；window操作按主线程要求，错误返回Result<String>或日志而不是忽略全部失败。caller需区分调用失败与窗口生命周期完成；不能改宏命令路径导致invoke名变化（`:9`说明registry使用完整handler路径）。

**caller / 依赖**：`src-tauri/src/main.rs`、`tray.rs:5,11`、`window/show.rs:1033–1655`、`shortcuts.rs:18,373`、`process_exit.rs:677`、`apps/screenpipe-app-tauri/src-tauri/src/server.rs:196,897`、`notifications/routes.rs:437`等；前端`lib/chat-storage.ts:88`和workflow desktop platform消费生成命令。commands→window/store/secrets/recording/notifications，同时其他原生域直接依赖commands的便利helper，产生导航枢纽。

**重复 / 测试**：`update_show_screenpipe_shortcut`自行unregister_all后仅重建show（`commands.rs:873–904`），而`shortcuts.rs:193`拥有全部shortcut应用规则；默认快捷键在R07/R08/tray也重复。静态检索该旧命令只找到定义/生成surface，当前UI主要走updateGlobalShortcuts，不能推断已经触发用户故障。10个cfg测试区间完整见inventory，起点`:53,681,1132,1404,1657,1770,2090,3242,3257,3307`，**已定位未运行**。

**结构建议**：保留`commands.rs`兼容导出/共享helper≈400–600；拟议`commands/windows.rs`≈600–800、`notifications.rs`≈900–1100、`onboarding.rs`≈300–500、`chat_secrets.rs`≈400–600、`system.rs`≈400–600、`login.rs`≈400–600。**>800例外**：notifications含overlay尺寸/路由/生命周期同一规则，先保留≈1000而不硬切成相互转发，代价是仍长；对应tests会进一步增加物理行。Deletion test：删除域实现后各窗口/IPC caller须各自背负相同规则，不消失；保留再导出避免大面积import改动。阅读/locality高、热度1、验证需原生命令注册/绑定与窗口、风险中高。小域可早切，全部命令不可一次搬空。

**行为线索B05**：旧shortcut入口可能清其他键；实际活跃caller未找到，期望合同须另确认。`get_chats_dir`含legacy复制（`:408–451`），数据目录隔离期望未确认，需独立合成目录验收，不读真实历史。未知：完整TS动态invoke面和跨OS窗口未验收。

### R14 — 桌面健康信号与恢复编排

**现状**：`apps/screenpipe-app-tauri/src-tauri/src/health.rs`，4373行，测试≈2257，热度0。boot/CPU（`:60–213`）、设备/recording cache（`:215–390`）、health response/signals（`:461–740`）、overlay/status决策（`:742–913`）、respawn（`:915–1148`）、tray icon（`:1233–1298`）、1Hz轮询（`:1400–2023`）、通知（`:2027–2128`）。

**现有 interface**：`start_health_check(AppHandle)`启动主题与主loop；`check_health`非2xx仍解析body（`health.rs:1400,2091–2128`）。先poll/计数，再status/capture/manual recovery、respawn、设备/cache/tray/stall/overlay，顺序是行为合同。1秒poll、5秒HTTP、90次capture stall阈值、300秒通知cooldown，respawn窗口/次数限制（`:586–650,938–959`）；连接瞬断不立即把Recording变错，避免闪烁。调用方需共享cache与boot状态，不在tray重复poll或重复启动watchdog。

**caller / 依赖**：`apps/screenpipe-app-tauri/src-tauri/src/main.rs:225,1896`启动，`server_core.rs:365,417,577`、`apps/screenpipe-app-tauri/src-tauri/src/permissions.rs:393–409`更新boot；`tray.rs`、`updates.rs`、`recording.rs`读写cache；`overlay_health.rs:528`及engine_events消费。health→recording/store/overlay/stale_tier与命令，反向读接口不能变成各域自建健康规则。

**重复 / 测试**：overlay detail的英文字符串既由`health.rs:766–768`产生又在`:788–799`匹配，并被前端测试断言，是跨文件隐式协议；不能为去重直接改文案/错误码。tests`health.rs:2130–4373`及`:707–719`，**已定位未运行**；纯函数覆盖不代表轮询/OS状态已验证。

**结构建议**：拟议`health/boot_phase.rs`≈170、`status_cache.rs`≈200、`signals.rs`≈300、`decisions.rs`≈240、`respawn.rs`≈220、`tray_icon.rs`≈90，原轮询+通知≈750，均非测试预估。**>800例外**：signals/decisions含现有大测试矩阵后预计物理超800，理由是边界断言跟随规则，代价是测试量大；若loop加subject tests超800，保留有序聚合而不为行数拆时序。Deletion test：删cache/decision则tray/update/overlay自行理解状态，复杂度回caller；保留现有interface更深。阅读/locality高，热度0，验证原生队列+真实轮询，告警/录制恢复风险高，延后。

**行为项**：过时行号注释只属文档修正线索；`vision_process_exhausted`分阶段填充并在loop覆盖，不凭中间默认值断言bug。本批未确认独立运行缺陷。未知：所有真实时序/平台差异未验收。

### R15 — 外部 MCP stdio 入口

**现状**：`packages/screenpipe-mcp/src/index.ts`，2068行，内嵌测试未识别/未知，热度1。argv/base URL（`:42–67`）、API key discovery（`:88–267`）、tool catalog（`:285–881`）、resources（`:887–1058`）、HTTP/error（`:1069–1157`）、dispatcher（`:1203–2041`）、stdio lifecycle（`:2043`）。

**现有 interface**：`packages/screenpipe-mcp/src/cli.ts:41`动态import入口；先connect stdio再懒加载key，不让attach依赖60秒认证发现；env支持SCREENPIPE_LOCAL_API_KEY/SCREENPIPE_API_KEY（`index.ts:88,248,2043–2056`）。fetch注入Authorization/request id/client/agent headers，非2xx与backend-down分类，再转MCP content/isError（`:1069–1157,2031–2040`）。tool名字/schema/error形状是对外合同，拆文件不能顺手更名。文件系统工具和HTTP工具的失败语义不同，caller须收到明确error；秘密不进stdout。

**caller / 依赖**：`packages/screenpipe-mcp/src/cli.ts:41`；`http-server.ts:166,236,303`是独立实现而非本文件caller。index→search-result/time-normalization/chat-search/workflow-tools/notification-request，HTTP→engine；没有Rust导入。

**重复 / 测试**：stdio search schema/handler与`http-server.ts:166,236`复制且支持集合不完全同，差异意图未定；`create-pipe`硬编码`os.homedir()/.screenpipe`（`index.ts:1265`），而core路径helper支持数据目录，属于位置知识外泄。`screen-search.test.ts`、`stdio-startup.test.ts`、`stdio-lifecycle.test.ts`、`http-server.test.ts`、`search-result.test.ts`、`notification-request.test.ts`经dist黑盒验证，**已定位未运行**。

**结构建议**：拟议`client.ts`认证+headers+error≈300、`resources.ts`≈180、`tools/{search,meetings,pipes,system}.ts`各≈200–400；原index保留transport/dispatch≈600–800，若仅注册再导出可≈200，但不要同时保留巨大映射再造空wrapper。无预计>800块。Deletion test：删client则key/header/error回每handler，复杂度不消失；同一transport/tool合同caller学习负担不变。阅读/locality高、热度1、验证需build/pack内容和stdio/HTTP黑盒、凭据/外部协议风险中高。

**行为线索B06**：自定义数据目录时create-pipe可能写错位置（`:1265`），期望合同未定；export-video catch返回普通content与通用isError不同（`:1580–1590`），也需独立协议验收。不在结构移动中统一行为。未知：全tool端点映射、安装包和远程连接未运行。

## T010 — R16–R20

### R16 — 共享工作流 UI 组合根

**现状**：`packages/workflows-ui/src/workflows-app.tsx`，1365行，内嵌测试未识别/未知，热度2。CommandPalette（`:181–257`）、AppShell（`:260–448`）、三个小helper EmptyWorkMap/ProcessingView/ErrorNotice（`:450–473`）、WorkflowsView（`:475–556`）、CatalogPlaceholder、skill dialog（`:588–699`）、WorkflowDetail（`:714–825`）、ProfileView（`:826–913`）与WorkflowsApp控制器（`:914–1365`）共置。

**现有 interface**：`WorkflowsAppProps`/`WorkflowsPlatform`在`packages/workflows-ui/src/platform.ts:40–188`，host提供真实能力而非UI自己创建后端。catalog刷新和迟到结果有cancel/AbortController守卫（`workflows-app.tsx:1038–1087`），merge保留较新revision（`:1053,1325–1331`）；个人scope才允许answers/edit/correction（`:1319–1333`）；409重载但保留原冲突和草稿，不能“刷新成功”吃掉用户编辑（`:1321–1329`）。任务轮询/命令数量上限是资源interface，卸载后不得写状态。错误内联重试/重连不替换已开editor。

**caller / 依赖**：`packages/workflows-ui/src/index.ts:4`再导出；桌面宿主`apps/screenpipe-app-tauri/components/workflows/integrated-workflows.tsx:79`与独立Web宿主`apps/screenpipe-workflows-web/app/workflows-client.tsx:18`消费。包内另有`packages/workflows-ui/src/cloud-workflow-editor.tsx:15,225`直接消费WorkflowDetail，不属于Web宿主目录。内部依赖catalog/filter/model/platform/editor，包不倒依赖桌面宿主。App级command palette另有`apps/screenpipe-app-tauri/components/command-palette.tsx`，宿主范围不同，不默认需要强行复用。revision回调在同文件多处读同一规则，归并可能改变冲突处理，不是纯移动。

**测试**：`apps/screenpipe-app-tauri/lib/workflows/local-editor-parity.test.tsx:6,144`、`library.test.tsx:8`、`components/workflows/workflow-loading.test.tsx:6,12`、`context-navigation.test.tsx:7,37`、`workflow-usage.test.tsx:6,15`，**已定位未运行**。

**结构建议**：保留现存`workflows-app.tsx`控制器/列表≈650–750，EmptyWorkMap/ProcessingView/ErrorNotice三个小helper仍归组合根的列表/状态展示侧，不借机删未使用helper；拟议`app-shell.tsx`≈300（含command palette）、`workflow-detail-view.tsx`≈230、`profile-view.tsx`≈95；index及workflows-app保留现有导出，使包内cloud editor与双宿主的导入兼容，不设计新的platform interface。不按400行下限填充小视图，预计无>800生产文件。Deletion test：删除视图实现，渲染/交互复杂度回组合根，非空转发；不增加controller↔host知识。阅读/locality收益高、热度2、验证双宿主mock及包内cloud editor为主、风险相对较低，列早期候选但不是用户已选首批。

**行为线索B07**：`WorkflowsView`声明reviewIds/documentFilters，但body未消费，caller仍传（`workflows-app.tsx:475–556,1318`）；是否应在此层过滤未确认，不能从prop名推定权限缺陷。需独立reviewRequest/scope集合验收。死代码/未使用prop清理也不夹带此次纯拆。未知：双宿主实际加载/取消/冲突未运行。

### R17 — 应用家族语义解析

**现状**：`crates/screenpipe-semantic/src/parsers/families.rs`，2207行，严格测试cfg未识别到（不能外推不存在测试），热度0。FamilyParser按conversation/mail/document/task/calendar/terminal分派（`:20–130`），家族解析和surface fallback（`:133–1675`）、共享树/文本/键helper（`:1677–2207`）。

**现有 interface**：`SemanticParser::manifest/parse`，由profile匹配；无profile或无item返回NotHandled让registry继续，不是Empty（`families.rs:103–130`）。conversation按标记→labeled UIA→Fluent→chat list→Discord/Codex/Chromium回退（`:150–187`）；顺序改变会改变输出归属。manifest priority与catalog profile联动，candidate上限256、正文/缓冲限制是资源条件（`:18,1072–1075,1770`）。caller只学parse/manifest，不应学习各应用树细节。

**caller / 依赖**：`crates/screenpipe-semantic/src/parsers/mod.rs:9,19,35–41`注册，依赖`parsers/catalog.rs`与persisted_web，投影由semantic registry消费。`families.rs:274–411`的Codex surface与`parsers/chatgpt.rs:41–66`、Slack/Discord与`native_macos.rs:598,790`存在有序重叠；高priority/不同平台fallback有意保留，不先当重复bug。`key_component`在`families.rs:2194`与多个parser另有实现，语义是否完全相同未证。

**测试**：外部`crates/screenpipe-semantic/tests/family_parsers.rs:93–779`、`messaging_contract.rs:88,223`，**已定位未运行**；fallback用例位置`:501`。没有产品运行/fixture回放结果。

**结构建议：保持原样**。当前文件仍2207>800，显式例外：六家族+共享caps/fallback集中，interface小而隐藏大量应用知识；代价是定位某家族要跳较长区段。未来可按家族命名implementation文件，但未证明收益大于shared helper可见性/顺序认知成本，本轮不推荐机械拆。Deletion test：删除FamilyParser会把多家族应用识别/归一逻辑回registry/其他parser，复杂度显著回流caller，深module成立。阅读改善中、locality当前高、热度0、验证fixture较丰富但语义风险高，保持/延后。

**行为线索B08**：256候选截断在密集标记树中的可见性影响未验证；当前资源上限明确，期望是否告知截断未定，不能称已证丢失。未知：平台真实树、所有应用profile覆盖与重复键等价性。

### R18 — 脱敏策略与降级管线

**现状**：`crates/screenpipe-redact/src/pipeline.rs`，989行，测试≈410，非已识别测试≈579，热度2。regex前置/policy/config（`:41–185`）、batch去重（`:193–320`）、RequiredPipeline（`:322–385`）、Redactor实现（`:386–578`）。

**现有 interface**：regex_only/regex_only_with_policy/regex_then_ai与pseudonyms组合（`pipeline.rs:145,154,170,185`），默认AI阈值12字符、regex spans≥5跳AI（`:53–59`）；cache key区分普通/complete/required。普通batch/串行AI失败保留regex输出（`:276–296,535–557`），complete路径用`?`传播模型失败（`:423–449`），required有独立能力要求；三种错误合同不能为“去重”合并。batch相同key只推理一次，policy/pseudonym/version决定缓存身份。

**caller / 依赖**：App `src-tauri/src/server_core.rs:1294,1316,1329`、engine bin`screenpipe-engine.rs:1868,1897,1910`构造；engine `privacy_filter.rs:31`、feedback_redact.rs:41与redact worker消费。regex render与本文件span render有类似实现，policy前后差异待核，不先统一。

**测试**：`pipeline.rs:580–989`、`crates/screenpipe-redact/tests/hybrid_frames.rs:118`、`crates/screenpipe-redact/tests/privacy_release.rs:164`、`worker_integration.rs:601,1474,1624`，**已定位未运行**；regex-only不能冒充required model detection已有合同测试线索，非本轮通过。

**结构建议：保持原样**，989>800显式例外：约579非测试行已接近600，410行内嵌测试跟随fallback/policy；代价是物理阈值超出，但移动测试只改变指标。Deletion test：删除管线，regex/policy/cache/AI降级/required知识回至少多个caller，深module价值明确；拆required只把内部耦合暴露给caller。阅读中、locality高、热度2、验证较丰富、PII回归风险高，保持。**行为项**：未找到本轮可确认的独立缺陷；陈旧remote/backoff注释不是授权修行为。未知：缓存容量与真实检测质量未验收。

### R19 — 凭据存储与共享池

**现状**：`crates/screenpipe-secrets/src/store.rs`，1702行，测试≈843，热度0。秘密库池注册/隔离（`:25–200`）、SecretStore打开/迁移/恢复（`:201–500`）、CRUD/加密/lease（`:518–835`）、write permit（`:847`）。

**现有 interface**：按规范路径共享pool；单连接/DELETE journal/FULL/mmap0（`store.rs:97–105,112–185`），写入经coordinator permit（`:847–856`），破损代隔离与恢复有owner。nonce全零表示base64明文，非零加密；读支持混合存储格式，但无key不可读加密项（`:620–648`）。legacy marker迁移与显式replay不同（`:336–465`），refresh lease单owner（`:559–594`）。caller不能新开第二writer、不能把加密失败当不存在秘密。

**caller / 依赖**：App `auth_token.rs:97`、`apps/screenpipe-app-tauri/src-tauri/src/oauth.rs:48,684`、`chatgpt_oauth.rs:60,266`、`apps/screenpipe-app-tauri/src-tauri/src/pi.rs:5470`、`server_core.rs:713`；engine `auth_key.rs:262`、core `crates/screenpipe-core/src/pipes/mod.rs:1892,1920`、CLI connection等共同消费。commands里的reencrypt/decrypt是使用者（`apps/screenpipe-app-tauri/src-tauri/src/commands.rs:2379,2435`），不是第二凭据存储。typed DB error hook知识与redact有相似链遍历；架构测试直接字符串匹配内部pragma（`screenpipe-db/tests/sqlite_architecture_invariants_test.rs:111–115`），移动实现需同步验证而非删除测试。

**测试**：`store.rs:860–1702`、`crates/screenpipe-db/tests/migration_source_recovery.rs:110–446`、`crates/screenpipe-db/tests/multi_pool_wal_parity_test.rs:65–153`及DB架构不变量，**已定位未运行**。

**结构建议：保持原样**。1702>800例外：≈859非测试行的打开/密钥探测/迁移/单writer集中，再加843测试；代价是较长，但拆pool/store会扩大敏感生命周期可见面，测试也不能移走以达标。Deletion test：删除module，12+使用者需回填pool/加密/恢复，复杂度与风险回流，interface depth成立。阅读改善中、locality高、热度0、验证故障矩阵较多、凭据/单writer风险极高，保持。

**行为线索B09**：reencrypt/decrypt循环逐行UPDATE无包围整批事务（`store.rs:720–815`），中途失败可能混合态，读逻辑原本支持混合格式；期望是允许渐进还是原子迁移未确认。需要独立合成故障/重启验收，不能直接断言丢凭据。未知：跨进程文件锁/实际keychain与低盘未运行。

### R20 — SDK 录制编排

**现状**：`packages/sdk/recorder-core/src/platform/recorder.rs`，1652行，测试≈448，热度0。Recorder生命周期/MP4（`:85–446`）、monitor选择（`:448–611`）、MP4 loop（`:612–702`）、focus filter（`:703–858`）、paired capture（`:860–1189`）、permissions（`:1190–1204`）。

**现有 interface**：平台mod对mac/windows用真实实现、Linux走stub（`packages/sdk/recorder-core/src/platform/mod.rs:11–17`）。重复start报错，ffmpeg启动失败回滚；paired启动失败仅warn保留MP4（`recorder.rs:231–273,325–353`）；stop先标flag、排空MP4 trailer、filter再paired，保留首错但尽量清理全部（`:357–400`）；Drop只置flag/停UI hook不能替代async stop（`:107–138`）；snapshot可独立于录制。capture defaults/monitor归属/PII参数是caller使用条件，不等同engine所有默认。`TreeWalkerConfig`在blocking线程创建，walker不是Send（`:1077–1085`）。

**caller / 依赖**：NAPI `packages/sdk/src/lib.rs:229`起与Tauri plugin`packages/sdk/tauri/rust/src/lib.rs:754,805,955`消费；SDK→screen/a11y/capture/db，不能倒依赖桌面App。trigger字符串与engine`crates/screenpipe-engine/src/event_driven_capture.rs:525–537`重复，注释声称matches的节奏与engine默认有差异；是否应统一需先确认SDK独立合同。ignore-incognito多处透传不是可删除授权。

**测试**：`recorder.rs:1205–1652`、`packages/sdk/__test__/lifecycle.test.mjs`、`options.test.mjs`，**已定位未运行**；原生媒体与双平台未运行。

**结构建议**：拟议`platform/filters.rs`≈180、`monitors.rs`≈165、`paired.rs`≈330；现存`recorder.rs`剩余≈530非测试+448所属测试≈980物理行。**>800例外**：生命周期与其测试同处，不把测试拿走造瘦身；代价是物理依然超800。Deletion test：删这些文件，filter/monitor/paired实施回recorder，不消失；只是内部文件组织，不新增public adapter。测试引用私有helper需移动import/可见性，宿主interface不变。阅读/locality高、热度0、验证中高、隐私/媒体生命周期风险高，先澄清B10再选源码切片。

**行为线索B10**：paired walker仅设置monitor/incognito（`recorder.rs:1080–1085`），MP4另有ignored windows/URLs filter；options文档仅明确暂停MP4，DB是否同样过滤未定，不能从此断言隐私漏洞。需用合成窗口、忽略配置与隔离DB检验并确认合同，不读真实用户数据。未知：DB捕获过滤/SDK与engine节奏是否需一致。

## T011 — 名额与空批次核验

R21–R25未分配；已覆盖全部实际20个主文件，本批无新增调查对象，记为不适用但完成名额核对。R01–R20路径唯一、全部属于240候选，每个占1名额，关联callers/tests没有重复计为主文件；20≤25，余220保留待调查。R09有静态装饰内容未逐字符审计、所有条目均无运行证明，这些限制不得隐去。

## T012 — 结构与行为分流

各条目的建议路径均为**拟议**，不是已创建源码；400–800/约600仅为导航软目标，小于400不填充，超过800按上述职责/保留理由/代价逐项记录。所有数字为粗估，subject测试不搬走以达标；未深入的220项没有布局承诺。公共interface不变优先于小文件；不引入通用adapter或长期导航站点。

| 编号 | 源码线索 / 当前合同 | 期望合同状态 | 后续独立范围与验收 |
|---|---|---|---|
| B01 / R06 | `screenshot_privacy/macos.rs:169`接收未使用fresh；当前缓存实现可查 | fresh是否必须禁缓存未确认 | 合成场景变更/缓存失效/过滤撤回后的新鲜度；先确认不能放松隐私 |
| B02 / R07/R08 | Rust/TS默认忽略与快捷键存在文本差别，当前已有store与新装路径不同 | 哪一侧权威未确认，文本等价也须辨别 | 新装/缺字段/旧store/重启defaults矩阵，规则统一不得算纯移动 |
| B03 / R11 | 受限total在去重前计算，源码先后可确认 | total是否应等于去重后返回数未确认 | 隔离endpoint样例，避免泄露拒绝项计数 |
| B04 / R12 | incognito入口pid实参不同、当前实现忽略pid | 是否应统一使用pid未确认，无已证行为差别 | 匿名窗口/点击/树路径合同，不因统一参数绕过过滤 |
| B05 / R13 | 旧shortcut入口unregister_all后只恢复show；未找到活跃caller | 该入口应保留/弃用/修复未确认 | 合成多快捷键调用、注册名兼容；legacy chat复制另核隔离路径 |
| B06 / R15 | create-pipe写固定home；export-video catch普通content | 自定义data-dir和MCP isError期望需确认 | 临时目录+mock engine/stdout协议测试；独立修复不要顺手改协议 |
| B07 / R16 | reviewIds/documentFilters在WorkflowsView未读、caller仍传 | UI过滤应在哪层未确认 | review/scope列表与edit能力合同；不由prop名断言权限漏洞 |
| B08 / R17 | 256候选资源上限明确 | 是否要求显示截断未知 | 合成密集树与fallback覆盖，不能取消上限影响热路径 |
| B09 / R19 | 重加密逐行写，读取本来支持混合nonce格式 | 渐进/原子批迁移期望未确认 | 中途写失败+重启+混合读，数据不丢；不碰真实凭据 |
| B10 / R20 | paired walker与MP4过滤配置不同；options仅明示MP4 | DB是否同样受ignore规则未确认 | 隔离窗口+DB+SDK配置矩阵，确认授权/隐私范围后另立切片 |
| B11 / R05 | start先标Running再start_internal，错误回滚需结合内部路径 | 状态错误时对外合同未确认 | 模型/设备合成失败及restart状态机，不能从两行推定永久Running |

全部B项为**源码线索**，无合成产品复现、无运行复现；工具的合成assert仅验证研究统计，不验证上述行为。R01/R02/R03/R04/R10/R14/R18未确认新的独立行为缺陷。结构条目与规则归并/行为修复后续必须分范围、验收及提交。

## T013 — 可比较优先级与依赖（仅供用户选择）

建议等级：S1=可优先评审的有界结构切片，S2=先补合同/测试再切，S3=高风险热路径延后，K=保持。不是精确收益评分；同层先后只是相对建议。热度为固定200提交路径触碰，0不等于稳定/安全。**源码首批尚未由用户选择**。

| 排序 | 主文件 | 阅读/定位改善 | 规则 locality / caller负担 | 热度 | 验证成本 | 回归风险 / 依赖 / 不确定性 |
|---|---|---|---|---:|---|---|
| 1 / S1 | R16 | shell/detail/profile文件名能直接定位，减少组合根混读 | 保持platform/index导出，host不学新interface；revision规则不顺手归并 | 2 | 中；双宿主mock、加载/取消/409用例 | 较低至中；B07另验，不承诺prop过滤已经修好 |
| 2 / S1 | R09 | 面板/图标/探测从4740行中分离，路径收益直接 | 先内部搬迁，三端provider表统一另立合同 | 0 | 中；表单、OAuth取消、安装探测mock，跨OS安装较高 | 中；依赖现有导出兼容，B02不混入 |
| 3 / S1 | R08 | 类型/default/store-client/Provider分开，写队列易找 | FIFO/token镜像仍单owner，旧hook导出不变 | 6 | 中；migration/写队列/重启flush回归 | 中高；依R07现有合同，不改默认权威；B02需独立决策 |
| 4 / S1 | R13 | 只选一个IPC域整理，消除通用commands导航枢纽 | 维持registry/re-export/命令名，不顺手清旧快捷键 | 1 | 中高；原生队列/TS绑定/窗口 | 中高；先小域，不一次搬全文件；B05独立 |
| 5 / S1 | R10 | calendar/proxy/browser等路由域显式分布 | 共享state/secret owner保留，provider目录跨端另议 | 0 | 中高；端点/错误映射/include_str路径 | 高；凭据/配对origin不能放松；与R09表复制仅事实关联 |
| 6 / S2 | R15 | catalog/client/resources/dispatch分开，工具定位好 | key/header/error集中，stdio/HTTP差异先保留 | 1 | 中高；build/pack/黑盒双transport | 中高；B06先确认，打包清单需同步 |
| 7 / S2 | R11 | shared权限/参数/投影脱离巨型handler | 多route不再向search学extractor，CLI投影仍同规则 | 2 | 高；endpoint+权限/cache/epoch/资源限制 | 高；先冻结顺序与B03计数合同，不改结果格式 |
| 8 / S2 | R01 | config/schedule/process-result/registry可按文件找 | 保留PipeManager/PipeStore与executor；执行分支归并另做 | 8 | 高；创建/持久化/时区/权限/并发/CLI | 高；按一个职责切，需与现有038/退役基线重新核对 |
| 9 / S2 | R02 | installation/provider/errors/session分开 | Tauri与内部scope、queue owner保持，不把core/App强合并 | 2 | 极高；原生队列、进程、并发、准入 | 高；最新Master-2已修BYOK，必须以新切片基线复核后再动 |
| 10 / S2 | R20 | filter/monitor/paired的定位收益明确 | public SDK interface不变，默认/trigger跨engine不自动统一 | 0 | 高；NAPI/Tauri/macOS/Windows媒体与隔离DB | 高；先确认B10过滤合同，不以拆文件扩大采集授权 |
| 11 / S3 | R07 | durable/crypto/recovery/schema导航收益高 | 恢复入口集中，caller仍同get_store | 4 | 极高；keychain/Windows/损坏恢复/重启 | 极高；依B02默认矩阵，不能以较少import代替恢复合同 |
| 12 / S3 | R14 | boot/cache/decision/respawn局部可读 | 不让tray/updates各自poll；字符串协议不顺改 | 0 | 极高；原生时序、通知、sleep/restart | 高；需录制/健康状态回归，纯helper测试不足 |
| 13 / S3 | R05 | model build/device session/recovery易定位 | lifecycle/Drop/liveness归一个owner，复用已有音频实现文件 | 1 | 极高；设备/蓝牙/推理/会议竞争 | 极高；B11需失败回滚矩阵，不能先拆再猜状态 |
| 14 / S3 | R12 | URL/AX batch/terminal位置清楚 | 保留trait/factory，平台名单语义未统一 | 0 | 极高；AX/真实窗口/Arc TCC/多屏 | 极高；B04与平台差异未知，不能跨平台搬策略表制造行为变化 |
| 15 / S3 | R06 | scene/cache/worker分开可找 | 隐私事务仍同module，不把恢复责任推caller | 7 | 极高；SCK/scene变更/过滤/恢复/OS阻塞 | 极高；B01先确认，高热度不是先改理由 |
| 16 / S3 | R03 | trigger/timing/focus/capture位置明确 | state owner保留，semantic下游不阻塞录制 | 0 | 极高；多屏/时序/暂停/隐私/资源负载 | 极高；依R06/R12既有合同，不同时跨多个热路径重构 |
| 17 / S3 | R04 | SQL DTO/health/drain可分别定位 | 单drain/同路径writer绝不拆散；DB方法不学事务细节 | 0 | 极高；IOERR/FULL/contention/shutdown/重启 | 极高；写入合同优先，先补最窄故障回归，不能按行数提前改 |
| K | R17 | 家族很大但有有序fallback，导航收益未压倒成本 | 当前parse interface深；拆共享helper可能反增跨文件跳转 | 0 | 中高；fixture丰富但覆盖仍需复验 | 高语义风险；保持2207行例外，B08另证 |
| K | R18 | 非测试≈579，硬拆收益低 | policy/cache/required/fallback已有高locality | 2 | 中高；PII/required/batch能力矩阵 | 高；保持989行含测试，render归并不是纯移动 |
| K | R19 | 安全owner集中比缩行更有价值 | pool/key/nonce/lease/迁移归一module，多caller少知识 | 0 | 极高；凭据/故障/单writer/重启 | 极高；保持1702行含测试，B09另确认 |

### 取证重放入口

```bash
python3 -I specs/039-large-file-navigation/scripts/collect_evidence.py
```

实际执行退出0，读取20个B blob、保存SHA-256/总行数，按59个实际符号组成的20组查询进行20次`git grep -n -F ... B -- apps crates packages scripts`，记录1222个命中。准确数组命令、符号、退出状态和未裁剪命中见[source-evidence.json](evidence/source-evidence.json)，脚本[collect_evidence.py](scripts/collect_evidence.py)可直接复验，不依赖调查者口头声明或本机临时输出。命中不等于每条都是caller，文中已按definition/import/caller/test区分；不把grep退出0当产品测试通过。

## 附录：完整复验方法与口径变更

## 输入、工具与边界

- B = `c8f42f664c8faf112195da96a0ffc2f297475315`；tree = `1d9ffd4c6547f5a37dfaf8ddcf87e7f73da599f7`。
- 执行分支已按用户授权 rebase 到本地 `e7203685b6f933116be7a5f9f825b653c775f163`，但**源码、行号、分类和热度一律读取 B**，不用工作树产品文件。
- Python 3.14.7 标准库、Git 2.55.0、ripgrep 15.2.0；不导入产品代码，不联网，不访问用户数据。
- 纯 shell 无法可靠同时处理 NUL tree、UTF-8、Git C quote、Rust 多测试区和互斥分类。因此创建最小一次性工具 [scan.py](scripts/scan.py)，仅位于本规格内，不新增依赖或产品构建入口。输出是可重建研究证据，不是长期统计框架。

## 完整可重放命令

从本仓库 worktree 根执行。输出仅在本规格目录；`rebuild-*` 可留在调用者自己创建的空临时目录，非交付依赖。

```bash
B=c8f42f664c8faf112195da96a0ffc2f297475315
S=specs/039-large-file-navigation
python3 -I "$S/scripts/scan.py" self-test
python3 -I "$S/scripts/scan.py" inventory --output "$S/evidence/inventory.json"
git log --no-merges --no-renames --numstat -n 200 --format='@@%H' "$B" > "$S/evidence/history.numstat"
python3 -I "$S/scripts/scan.py" history --input "$S/evidence/history.numstat" --output "$S/evidence/history.json"
# 两个新进程分别重新读取 tree/blob，不共享 Python 缓存；重复副本不是交付依赖
TMP=$(mktemp -d -t screenpipe-039-rebuild)
python3 -I "$S/scripts/scan.py" inventory --output "$TMP/rebuild-a.json"
python3 -I "$S/scripts/scan.py" inventory --output "$TMP/rebuild-b.json"
shasum -a 256 "$S/evidence/inventory.json" "$TMP/rebuild-a.json" "$TMP/rebuild-b.json"
cmp "$S/evidence/inventory.json" "$TMP/rebuild-a.json"
cmp "$TMP/rebuild-a.json" "$TMP/rebuild-b.json"
python3 -I "$S/scripts/collect_evidence.py"
python3 -I "$S/scripts/render_inventory.py"
python3 -I "$S/scripts/assemble_research.py"
python3 -I "$S/scripts/validate.py"
# 只有统计、内容审阅、FR/SC 和范围检查全部通过后才使用 --accepted
python3 -I "$S/scripts/assemble_research.py" --accepted
python3 -I "$S/scripts/validate.py"
```

T003/T004 的完整枚举为 `git ls-tree -r -z B`；逐记录分离 mode/type/blob/path，按 blob id 输入 `git cat-file --batch` 并按 Git 返回的字节长度读取，不执行文件。与 `git cat-file blob B:path` 内容等价，避免数千子进程。读取/UTF-8/NUL 失败保留 unknown 或直接失败，不跳过。脚本不写产品目录。统计 JSON 是完整机器分类账，Markdown 是阅读视图。

## 分类口径 v1

互斥优先顺序：`vendor → generated → locale → fixture-example → test → docs-agent → production → unknown`。每个源码型路径恰好一个主类别；各类别之和必须等于源码型全集，production 中严格 `>800` 是轻量候选。非源码资产不进分母。

### 源码识别与扩展名完整复核

allowlist：`.rs .ts .tsx .js .jsx .mjs .cjs .py .sh .bash .zsh .swift .go .ps1 .c .h .hpp .cpp .m .mm .java .cs .html .css .sql .bicep .nsh`。实际 tree 各后缀和数量写在 inventory.json 的 `suffix_audit`，未列入的在 `non_source_counts`。JSON/JSONL/TOML/YAML/XML/plist/pbxproj/xcworkspacedata/storyboard/lock 是配置、fixture 数据或工程资产；MD/MDX 是文字；SVG/图像/音视频/模型/归档/二进制/日志等非源码。未发现需要扩充的代码语言后缀。

额外纳入无后缀的 `.github/scripts/dmgbuild-settings`（Python 赋值/调用代码）和 `scripts/dev/{pr-evidence,sp-dev-app,sp-dev-cli,sp-update-src}`（第一方 executable+shebang shell）。完整 39 个无后缀路径均检查 blob 头与 mode，结果在 `no_suffix_audit`：两份 ui_monitor 是 Mach-O；`.agents/skills` 是符号链接；Dockerfile 是容器配置，ignore/LICENSE/占位不是源码。没有仅因 executable mode 就纳入 `.gitignore`。所有有后缀文件先按完整后缀集合复核，shebang 不用于排除已识别源码。

### 正面证据与人工判类

- `vendor/cpal/**` 与 `crates/screenpipe-sqlite-recovery/vendor/**`：CPAL/SQLite 第三方副本，按完整 `vendor` 目录段；用各许可证/Cargo patch 与 SQLite 源文件头确认。
- 生成物不是按 `generated` 名称猜测：`apps/screenpipe-app-tauri/lib/utils/tauri.ts:5` 有 tauri-specta 生成声明；`lib/generated/screenpipe-skills.ts:1` 与 `packages/screenpipe-mcp/src/generated/bundled-skills.ts:1` 有生成声明及对应脚本；`packages/sdk/index.js:5`、`packages/sdk/index.d.ts:4` 有 NAPI-RS 声明；浏览器扩展 dist 的三个 JS 由 `packages/browser-extension/package.json:6` 明确生成。dist 的 HTML 没有生成合同，**保留 production**，不把目录整体排除。
- `.specify/scripts/**` 与 `.claude/skills/speckit-*/**`：`AGENTS.md`、`docs/sdd.md:15-18,121-124` 明确为受管生成资产；按优先级归 generated，再说明实际用途是开发工具。
- `.d.ts` 手写声明保留：`apps/screenpipe-app-tauri/lib/i18n/generated-json.d.ts:4-9` 是为生成 JSON 补类型的手写声明，不是生成文件；`types/css-modules.d.ts`、`packages/sdk/{electron,session,tauri}/**/*.d.ts` 也是手写 interface。文件名出现 generated 不足以排除。
- i18n 的 definitions/format/locale/message/provider 等是运行时 implementation，不是翻译 catalog，**保留 production**；实际翻译内容主要是 JSON，不在源码分母，locale 源码类别允许为 0。
- examples 的 Rust main、Swift/JS SDK 示例入口等不被产品构建当库导入；fixture 用于合成环境，例如 `e2e/fixtures/workflow-video-preview.tsx:3-11`、`scripts/native-test-fixtures/macos/README.md:3-7`。按完整目录段归 fixture-example，不对含有 example 字符串的普通产品路径作排除。
- tests/e2e/evals/benches 和 `.test.`/`.spec.`/`_test.`/`test_*`/`test-*` 先作为线索，再核对测试框架/断言/Cargo eval manifest 与导入方向。`crates/screenpipe-audio-eval/Cargo.toml:9,24–32` 与 `crates/screenpipe-meeting-eval/Cargo.toml:9,21–26` 明确是只消费生产库的 eval；不是生产 implementation，全部源码归 test。`lib/i18n/test-utils.tsx:5-14` 仅测试 helper；`scripts/eval-*` 和 PipeWire smoke C 程序归 test。
- `build.rs`、`src-tauri`、发布/诊断/i18n 构建脚本、数据库 migrations、infra Bicep 及 `.github` 中真正的构建/维护代码保留 production；不把“不在 workspace”或 build 名称当排除依据。
- 最终读取失败、无法判类项单列；unknown 不能消失在总账外。

## 行数与内嵌测试

- 唯一总行数：UTF-8 解码后 `len(text.splitlines())`；空行和注释包含在内。空字符串 0，CRLF 一次换行，无末尾换行仍计该行；800 不入选，801 入选。
- Rust：用屏蔽字符串/raw string/字符/行注释/嵌套块注释但保留偏移的词法扫描，枚举每一个严格 `#[cfg(test)]` 的后继 item，按平衡花括号/分号找结束。attribute 与声明计测试；相邻/重叠区间合并，测试后生产代码不截断。报告的是**词法近似行数**，不是净生产逻辑：`cfg(any/all(...test...))`、宏展开及未标 cfg 的测试逻辑可能遗漏；前置独立 attribute/doc comment 可能不计。无法匹配的 attribute 行号在 `unknown_attributes`，必须复核。
- 其他语言未识别到内嵌测试时标“未识别/未知”，不把 0 当精确不存在。Rust 总数减已识别测试区段只能叫“非已识别测试行”，不能叫净生产逻辑。
- 自检覆盖：空、CRLF、无末尾换行、800/801；两个 Rust 测试区之间与之后有生产代码；raw string 中假括号、嵌套注释、字符括号；截断 item；名称不证明 generated；vendor 优先；build 保留；Git C quote 非 ASCII+tab、二进制 numstat、同提交重复路径去重。

## 历史热度

一次批量执行上述固定 `git log`，原始完整输出落 `history.numstat`；严格按 `@@40位sha` 分段，每段不同路径算一次，二进制 `-` 也算。Git 的 C quote 八进制按 UTF-8 字节解码，不能用字符串替换造成路径损坏。窗口首尾与实际提交数进 inventory/research。后续复验重放原始日志解析，并用独立 NUL numstat/不同实现交叉检查；不逐文件 git log。

`--no-renames` 仅表示路径热度：新路径不继承旧路径历史，不代表 module 年龄、缺陷率或改造收益。统计只来自 B 可达的最多 200 个非 merge 提交，rebase 后新增主线变化不混入。

最终静态复验入口为 [validate.py](scripts/validate.py)：它不导入 scan.py，独立重建源码集合与行数，检查全部3481个非源码路径的 shebang/executable 漏项，以 NUL numstat 解析交叉核验200提交/1162路径热度，重放实际符号查询，并校验完整地图、来源行号、表格、链接与变更范围。分类16样本按人工正面证据复核；检查器断言和两份重建相等均不能替代内容审阅。实际结果与工具失败/修正在 acceptance.md 记录。

## 口径复核与变更记录

1. 首次启发式输出为 245 候选；T003 人工检查生产目录中的 test/eval/mock/fixture 命名与 caller 后修正：browser mocks 仅开发合成环境使用；macOS click attribution e2e/eval 和 failpoint VFS 被 `cfg(test)` 引入；独立 eval 脚本/Swift `Tests`/SDK `__test__` 属测试，fixture-platform 属样例。重算后为 240 候选。`chat-test-body.ts` 实际被 AI connection 的连接测试消费、`automation-pipe-evals.ts` 的类型被产品 summary 消费，仍保留 production；不按名字一刀切。
2. T004 对 175 个 Rust 候选额外审计所有含 test 的 cfg，发现 `cfg(all(test,...))` 也应计入测试区。工具 v2 增加严格 `cfg(test)` 和递归 `all` 中必要 test 条件；`any(test, windows)` 等共享代码与 `not(test)` 不能算纯测试，行号另列 `shared_or_non_test_cfg_lines`。增加 2 个 assert 并重算所有行数/区间；候选集合和总物理行数未变。范围和主类别优先级未变。前述严格 cfg(test) 限制说明应连同本条阅读：当前以 v2 为准。
3. 完成主分类后再对 production 的测试框架导入/文件头作内容交叉审计，发现 `src-tauri/livetext-stress/Cargo.toml:1-3` 明确为不进入 App 构建的独立压力测试；将该包另外 6 个源码从 production 改为 test（包内 tests/stress.rs 原已归 test）。新增 1289 测试行；240 个大文件候选与深入名单完全不变。保留此纠正，避免用候选集合不变掩盖分母错误。
4. 最终源码型分母 3507，production 1975、test 1301、fixture-example 95、generated 14、vendor 66、docs-agent 56；locale/unknown 0。独立测试305983物理行。无读取错误。生成名/测试名人工纠正已进入工具显式表和逐路径分类账。

## 取证命令合同

每个入选主文件用 `git show B:路径` 完整阅读；调用方用 `git grep -n -F -e 符号 B --`，记录实际路径、符号及基线行号。实际使用的符号和命令保存 review-notes 及研究取证记录。测试只有“已定位未运行/未找到”，不借旧结果声称本轮运行通过。建议不设计新函数/interface；结构与可能改变语义的规则归并分开。

## 交付与后续决策

本研究只交付规划快照。最终静态验收的命令、哈希、引用/表格/相对链接/范围检查与FR/SC逐项结果见[acceptance.md](acceptance.md)，自动复验摘要见[validation.json](evidence/validation.json)；产品测试未运行不是passed。下一步由用户评审地图选择首批，然后另立有界源码规格，固定新基线、公共合同、恢复边界和本地eval。本轮不自动开始重构，不建立持续导航/行数门禁。
