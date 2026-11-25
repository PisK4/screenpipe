# 039 基线分类账与轻量清单

基线：`c8f42f664c8faf112195da96a0ffc2f297475315`；tree：`1d9ffd4c6547f5a37dfaf8ddcf87e7f73da599f7`。方法与完整命令见 [method.md](method.md)。本文件是中间证据；正式地图在 [research.md](../research.md)。

## 互斥合计

| 主类别 | 源码型路径数 | 生产入选 | 排除 | 待核 |
|---|---:|---:|---:|---:|
| vendor | 66 | 0 | 66 | 0 |
| generated | 14 | 0 | 14 | 0 |
| locale | 0 | 0 | 0 | 0 |
| fixture-example | 95 | 0 | 95 | 0 |
| test | 1301 | 0 | 1301 | 0 |
| docs-agent | 56 | 0 | 56 | 0 |
| production | 1975 | 1975 | 0 | 0 |
| unknown | 0 | 0 | 0 | 0 |

受管 tree 共 6988 路径；源码型 3507，非源码 3481；互斥合计 3507，路径唯一。读取失败/非法 UTF-8/二进制源码候选：0；待核分类 0。

## 严格 >800 生产文件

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

## 独立测试单列

独立测试/eval/harness 共 1301 文件、305983 物理行，其中严格 >800 为 55 文件。样例/fixture 按优先级另计，不混入该测试分母。所有产品测试均已定位未运行。

| >800 独立测试路径 | 总行数 |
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

## 热度窗口

最近 200 个非 merge 提交，最新 `c8f42f664c8faf112195da96a0ffc2f297475315`，最旧 `de4051bd7df9a37b870b91547b162d76b7ffe1a6`。一次批量日志原文见 [history.numstat](history.numstat)，解析后路径计数见 [history.json](history.json)。路径触碰不继承改名前历史，不是缺陷率。

## 逐路径主分类账

完整机器记录含 blob id、读取错误与 Rust 区间，见 [inventory.json](inventory.json)。下表每条源码型路径恰好一次，顺序与 Git tree 一致；同类路径遵循 method 的已核用途规则。

| 基线路径 | 主类别 | 总行数 | 分类依据 |
|---|---|---:|---|
| `.archify/settings-demo-20261117/ai-connections-demo.html` | docs-agent | 830 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `.devcontainer/scripts/linux_integration.sh` | production | 55 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `.devcontainer/scripts/postCreateCommand.sh` | production | 10 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `.github/actions/install-windows-frontend-dependencies/prune-dependencies.test.ts` | test | 62 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `.github/actions/install-windows-frontend-dependencies/prune-dependencies.ts` | production | 55 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `.github/actions/refresh-windows-signing-trust/SigningTlsProbe.java` | production | 26 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `.github/actions/refresh-windows-signing-trust/refresh.ps1` | production | 42 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `.github/ci/ort-smoke/src/main.rs` | production | 67 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `.github/scripts/apt-install-with-retries.sh` | production | 84 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `.github/scripts/assert_windows_audio_rms.ps1` | production | 253 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `.github/scripts/check-macos-builder-load.py` | production | 93 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `.github/scripts/check_logs.sh` | production | 19 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `.github/scripts/close-new-contributor-prs.test.ts` | test | 97 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `.github/scripts/cloud_setup.sh` | production | 69 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `.github/scripts/create-headless-dmg.sh` | production | 34 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `.github/scripts/dependabot-lockfiles.sh` | production | 32 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `.github/scripts/dependabot-lockfiles.test.ts` | test | 110 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `.github/scripts/dmgbuild-settings` | production | 32 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `.github/scripts/e2e/lib.ts` | test | 364 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `.github/scripts/e2e/run-all.ts` | test | 131 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `.github/scripts/e2e/test-api.ts` | test | 81 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `.github/scripts/e2e/test-app-launch.ts` | test | 136 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `.github/scripts/e2e/test-capture-fidelity.ts` | test | 365 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `.github/scripts/e2e/test-chat.ts` | test | 46 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `.github/scripts/e2e/test-lifecycle.ts` | test | 497 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `.github/scripts/e2e/test-main-window.ts` | test | 120 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `.github/scripts/e2e/test-onboarding.ts` | test | 53 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `.github/scripts/e2e/test-permissions.ts` | test | 81 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `.github/scripts/e2e/test-recording.ts` | test | 228 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `.github/scripts/e2e/test-settings.ts` | test | 65 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `.github/scripts/e2e/test-tray.ts` | test | 258 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `.github/scripts/e2e/test-windows.ts` | test | 262 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `.github/scripts/finalize-macos-updater.sh` | production | 126 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `.github/scripts/install_dependencies.sh` | production | 21 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `.github/scripts/linux/bundle-appimage-runtime-deps.sh` | production | 351 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `.github/scripts/linux/pipewire-context-smoke.c` | test | 34 | PipeWire smoke 验证程序 |
| `.github/scripts/linux/test-bundle-appimage-runtime-deps.sh` | test | 247 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `.github/scripts/linux/test-verify-pipewire-runtime-packages.sh` | test | 80 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `.github/scripts/linux/verify-pipewire-runtime-packages.sh` | production | 28 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `.github/scripts/macos/wrap-binary-as-app-bundle.sh` | production | 58 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `.github/scripts/prepare-mlx-cache.sh` | production | 47 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `.github/scripts/purge_crabnebula.sh` | production | 52 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `.github/scripts/release-performance.test.ts` | test | 233 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `.github/scripts/release-workflows.test.ts` | test | 171 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `.github/scripts/run_screenpipe.sh` | production | 12 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `.github/scripts/setup-ninja-windows.ps1` | production | 60 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `.github/scripts/setup-release-sccache.sh` | production | 31 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `.github/scripts/setup-vulkan-windows.ps1` | production | 135 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `.github/scripts/setup_audio.sh` | production | 14 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `.github/scripts/setup_display.sh` | production | 23 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `.github/scripts/stop_screenpipe.sh` | production | 3 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `.github/scripts/test_audio_capture.sh` | test | 22 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `.github/scripts/test_ocr.sh` | test | 47 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `.github/scripts/tests/setup-vulkan-windows.Tests.ps1` | test | 54 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `.github/scripts/upload-release-artifacts.sh` | production | 102 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `.github/scripts/verify_tesseract.sh` | production | 4 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `.specify/scripts/bash/check-prerequisites.sh` | generated | 249 | Spec Kit 受管生成内容；docs/sdd.md:15-18,121-124 与 manifest |
| `.specify/scripts/bash/common.sh` | generated | 942 | Spec Kit 受管生成内容；docs/sdd.md:15-18,121-124 与 manifest |
| `.specify/scripts/bash/create-new-feature.sh` | generated | 505 | Spec Kit 受管生成内容；docs/sdd.md:15-18,121-124 与 manifest |
| `.specify/scripts/bash/resolve-template.sh` | generated | 57 | Spec Kit 受管生成内容；docs/sdd.md:15-18,121-124 与 manifest |
| `.specify/scripts/bash/setup-plan.sh` | generated | 89 | Spec Kit 受管生成内容；docs/sdd.md:15-18,121-124 与 manifest |
| `.specify/scripts/bash/setup-tasks.sh` | generated | 94 | Spec Kit 受管生成内容；docs/sdd.md:15-18,121-124 与 manifest |
| `apps/screenpipe-app-tauri/app/(main)/home/page.tsx` | production | 1597 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/(main)/layout.tsx` | production | 33 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/(main)/settings/page.tsx` | production | 481 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/chat/page.tsx` | production | 11 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/dev/ui-controls/page.tsx` | production | 138 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/dev/workflows-ux/page.tsx` | production | 66 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/error.tsx` | production | 63 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/global-error.jsx` | production | 21 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/global-error.tsx` | production | 113 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/globals.css` | production | 1198 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/layout.tsx` | production | 314 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/not-found.tsx` | production | 12 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/notification-inbox/page.tsx` | production | 41 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/notification-panel/layout.tsx` | production | 31 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/notification-panel/page.test.tsx` | test | 190 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/app/notification-panel/page.tsx` | production | 898 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/onboarding/page.test.tsx` | test | 415 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/app/onboarding/page.tsx` | production | 372 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/overlay/page.tsx` | production | 393 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/page.tsx` | production | 37 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/permission-recovery/page.test.tsx` | test | 356 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/app/permission-recovery/page.tsx` | production | 406 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/providers.test.tsx` | test | 34 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/app/providers.tsx` | production | 98 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/search/page.test.tsx` | test | 74 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/app/search/page.tsx` | production | 149 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/shortcut-reminder/audio-equalizer.tsx` | production | 123 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/shortcut-reminder/drag-stage.tsx` | production | 117 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/shortcut-reminder/format-shortcut.ts` | production | 72 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/shortcut-reminder/layout.tsx` | production | 29 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/shortcut-reminder/overlay-anchor.test.ts` | test | 350 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/app/shortcut-reminder/overlay-anchor.ts` | production | 267 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/shortcut-reminder/page.test.tsx` | test | 957 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/app/shortcut-reminder/page.tsx` | production | 1040 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/shortcut-reminder/transcript-history.test.tsx` | test | 69 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/app/shortcut-reminder/transcript-history.tsx` | production | 47 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/shortcut-reminder/use-meeting-overlay.test.ts` | test | 149 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/app/shortcut-reminder/use-meeting-overlay.ts` | production | 318 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/shortcut-reminder/use-overlay-data.ts` | production | 352 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/shortcut-reminder/use-overlay-drag.ts` | production | 540 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/starred-sessions/page.test.tsx` | test | 180 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/app/starred-sessions/page.tsx` | production | 121 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/viewer/layout.tsx` | production | 13 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/app/viewer/page.tsx` | production | 188 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/__tests__/chat-sidebar-archive-all.test.tsx` | test | 253 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/__tests__/chat-sidebar-focus.test.tsx` | test | 369 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/__tests__/chat-sidebar-grouping.test.ts` | test | 853 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/__tests__/clean-pipe-stdout.test.ts` | test | 366 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/__tests__/codeblock-render.test.tsx` | test | 71 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/__tests__/command-palette.test.tsx` | test | 201 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/__tests__/design-token-contract.test.ts` | test | 202 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/__tests__/dialog-motion.test.tsx` | test | 164 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/__tests__/file-viewer-html-render.test.tsx` | test | 149 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/__tests__/file-viewer-preview-flow.test.tsx` | test | 123 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/__tests__/global-chat-mentions.test.ts` | test | 551 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/__tests__/markdown-local-image.test.tsx` | test | 327 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/__tests__/markdown-local-media.test.tsx` | test | 323 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/__tests__/markdown-viewer-link.test.ts` | test | 208 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/__tests__/markdown-web-link.test.tsx` | test | 52 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/__tests__/motion-feedback-contract.test.ts` | test | 43 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/__tests__/pipe-activity-indicator.test.ts` | test | 33 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/__tests__/pipe-ndjson-to-chat.test.ts` | test | 655 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/__tests__/pipe-store-error-state.test.tsx` | test | 130 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/__tests__/pipe-store-submission.test.tsx` | test | 64 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/__tests__/pipes-load-state.test.ts` | test | 195 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/__tests__/pipes-toolbar.test.tsx` | test | 77 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/__tests__/recording-status.test.tsx` | test | 157 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/__tests__/reduced-motion.test.ts` | test | 107 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/__tests__/sidebar-contrast.test.ts` | test | 91 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/__tests__/sidebar-nav-list.test.tsx` | test | 285 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/__tests__/standalone-chat-stop.test.ts` | test | 39 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/__tests__/text-overlay.test.tsx` | test | 395 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/__tests__/ui-controls-contract.test.tsx` | test | 102 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/__tests__/url-detection-benchmark.test.ts` | test | 443 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/activity-ledger.test.tsx` | test | 2675 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/activity-ledger.tsx` | production | 2416 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/advisory-overlay.test.tsx` | test | 46 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/advisory-overlay.tsx` | production | 108 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/agent-roles/__tests__/agent-avatar.test.tsx` | test | 79 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/agent-roles/agent-avatar.tsx` | production | 90 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/agent-roles/agent-roles-section.test.tsx` | test | 157 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/agent-roles/agent-roles-section.tsx` | production | 324 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/app-sidebar.tsx` | production | 284 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/app-sidebar.window-drag.test.tsx` | test | 137 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/browser-pairing-dialog.tsx` | production | 148 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/browser-sidebar.test.tsx` | test | 399 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/browser-sidebar.tsx` | production | 1861 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/changelog-dialog.tsx` | production | 222 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat-sidebar.tsx` | production | 3411 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/agent-flow/__tests__/agent-flow.test.tsx` | test | 173 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/agent-flow/agent-flow.tsx` | production | 231 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/agent-flow/follow-bottom.tsx` | production | 32 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/agent-flow/phase-chips.tsx` | production | 65 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/agent-flow/trace-list.tsx` | production | 90 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/agent-flow/trace-timeline.tsx` | production | 45 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/archive-undo-toast.test.tsx` | test | 77 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/archive-undo-toast.tsx` | production | 106 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/charts/chart-fence-eval.test.ts` | test | 186 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/charts/chart-fence-eval.ts` | test | 139 | 仅评估 harness 与测试导入；不属于产品 renderer |
| `apps/screenpipe-app-tauri/components/chat/charts/chart-frame.tsx` | production | 177 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/charts/chart-markdown.test.tsx` | test | 143 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/charts/chart-marks.tsx` | production | 1605 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/charts/chart-palette.ts` | production | 158 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/charts/chart-prompt-contract.test.ts` | test | 115 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/charts/chart-spec.test.ts` | test | 597 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/charts/chart-spec.ts` | production | 679 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/charts/chat-chart.test.tsx` | test | 650 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/charts/chat-chart.tsx` | production | 191 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/chat-action-menu.tsx` | production | 279 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/chat-history-view.tsx` | production | 1172 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/chat-inspector.test.tsx` | test | 244 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/chat-inspector.tsx` | production | 325 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/chat-panel-home.tsx` | production | 172 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/chat-split-pane.test.tsx` | test | 76 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/chat-split-pane.tsx` | production | 161 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/chat-tab-strip.test.tsx` | test | 785 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/chat-tab-strip.tsx` | production | 570 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/chat-web-link.tsx` | production | 101 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/custom-summary-builder.tsx` | production | 398 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/home-card-agent-actions.module.css` | production | 45 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/home-card-agent-actions.test.tsx` | test | 245 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/home-card-agent-actions.tsx` | production | 280 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/import-chats-dialog.test.tsx` | test | 92 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/import-chats-dialog.tsx` | production | 204 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/link-preview-anchor.test.tsx` | test | 175 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/link-preview-anchor.tsx` | production | 347 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/markdown-block.test.tsx` | test | 662 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/markdown-block.tsx` | production | 329 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/pipe-context-banner.tsx` | production | 80 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/recent-chat-switcher.tsx` | production | 128 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/schedule-prompt-dialog.tsx` | production | 184 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/source-citation-footer.test.tsx` | test | 172 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/source-citation-footer.tsx` | production | 294 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/acp-config-selector.test.tsx` | test | 591 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/acp-config-selector.tsx` | production | 443 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/acp-permission-selector.test.tsx` | test | 580 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/acp-permission-selector.tsx` | production | 472 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/acp-sign-in-dialog.test.tsx` | test | 92 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/acp-sign-in-dialog.tsx` | production | 308 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/activity-icon.tsx` | production | 105 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/ask-user-tool-card.test.tsx` | test | 136 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/ask-user-tool-card.tsx` | production | 402 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/attached-context.test.tsx` | test | 127 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/attached-context.tsx` | production | 96 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/attachment-tray.tsx` | production | 150 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/chat-composer.tsx` | production | 115 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/chat-jump-to-latest.test.tsx` | test | 59 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/chat-jump-to-latest.tsx` | production | 19 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/chat-main-pane.test.tsx` | test | 272 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/chat-main-pane.tsx` | production | 303 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/chat-message-list.retry.test.tsx` | test | 104 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/chat-message-list.test.tsx` | test | 393 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/chat-message-list.tsx` | production | 703 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/chat-response-feedback.test.tsx` | test | 295 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/chat-response-feedback.tsx` | production | 156 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/chat-title-menu.test.tsx` | test | 135 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/chat-title-menu.tsx` | production | 233 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/collapsed-steer-work-row.tsx` | production | 56 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/composer-controls-row.effort.test.tsx` | test | 128 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/composer-controls-row.test.tsx` | test | 664 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/composer-controls-row.tsx` | production | 291 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/composer-effort-slider.test.tsx` | test | 352 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/composer-effort-slider.tsx` | production | 305 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/composer-input-box.test.tsx` | test | 231 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/composer-input-box.tsx` | production | 102 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/composer-settings-popover.test.tsx` | test | 135 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/composer-settings-popover.tsx` | production | 151 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/composer-suggestions.tsx` | production | 221 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/composer-types.ts` | production | 212 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/composer-utility-menu.tsx` | production | 423 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/composer-worktree-toggle.tsx` | production | 129 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/connect-apps-nudge.test.tsx` | test | 145 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/connect-apps-nudge.tsx` | production | 140 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/drop-overlay.tsx` | production | 36 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/__tests__/acp-warmup.test.ts` | test | 245 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/__tests__/chat-turn-intents.test.ts` | test | 50 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/__tests__/pi-active-turn.test.ts` | test | 50 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/__tests__/pi-agent-switch.test.tsx` | test | 618 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/__tests__/pi-event-handlers.test.ts` | test | 201 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/__tests__/pi-provider-selection.test.tsx` | test | 77 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/__tests__/pi-terminal-error.test.tsx` | test | 346 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/__tests__/send-immediate-feedback.test.ts` | test | 163 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/pi-event-handlers.ts` | production | 204 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/pi-log-listener.ts` | production | 68 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/pi-message-preparation.ts` | production | 117 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/pi-reauth-listener.ts` | production | 43 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/pi-steering-helpers.ts` | production | 51 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/pi-types.ts` | production | 329 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-acp-warmup.ts` | production | 150 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-chat-attachments.split.test.tsx` | test | 184 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-chat-attachments.ts` | production | 375 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-chat-composer-draft-sync.test.tsx` | test | 113 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-chat-composer-draft-sync.ts` | production | 89 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-chat-composer-shell.escape.test.ts` | test | 146 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-chat-composer-shell.ts` | production | 405 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-chat-connections.ts` | production | 235 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-chat-conversation-events.ts` | production | 32 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-chat-export-menu.ts` | production | 90 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-chat-external-events.ts` | production | 62 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-chat-mentions.ts` | production | 753 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-chat-message-actions.ts` | production | 310 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-chat-panel-effects.test.ts` | test | 153 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-chat-panel-effects.ts` | production | 88 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-chat-pipe-watch.ts` | production | 54 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-chat-prefill-events.ts` | production | 75 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-chat-queue.ts` | production | 192 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-chat-scroll.test.tsx` | test | 254 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-chat-scroll.ts` | production | 187 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-chat-session-runtime.test.tsx` | test | 255 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-chat-session-runtime.ts` | production | 344 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-chat-stream-render.ts` | production | 62 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-chat-template-settings.ts` | production | 58 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-chat-turn-intents.ts` | production | 106 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-chat-window-events.test.tsx` | test | 171 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-chat-window-events.ts` | production | 713 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-coding-workspace.test.tsx` | test | 386 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-coding-workspace.ts` | production | 346 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-context-usage.test.tsx` | test | 171 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-context-usage.ts` | production | 124 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-next-turn-attachments.ts` | production | 39 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-pi-chat-state.ts` | production | 97 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-pi-foreground-events.ts` | production | 1701 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-pi-live-send.ts` | production | 147 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-pi-message-queue-transport.ts` | production | 117 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-pi-send-transport-worktree.test.ts` | test | 95 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-pi-send-transport.ts` | production | 1103 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-pi-session-lifecycle.ts` | production | 679 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-pi-steering-transport.ts` | production | 612 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-pipe-watch-session.ts` | production | 261 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-session-draft-field.test.tsx` | test | 65 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-session-draft-field.ts` | production | 55 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-split-chat-actions.test.tsx` | test | 88 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-split-chat-actions.ts` | production | 152 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-try-in-chat-event.ts` | production | 36 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-turn-liveness.test.tsx` | test | 106 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/hooks/use-turn-liveness.ts` | production | 101 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/image-viewer-dialog.tsx` | production | 89 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/inline-chat-history.tsx` | production | 225 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/mention-dropdown.tsx` | production | 104 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/message-content.activity-icons.test.tsx` | test | 210 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/message-content.agent-action.test.tsx` | test | 89 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/message-content.answer-recovery.test.tsx` | test | 123 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/message-content.image-preview.test.tsx` | test | 57 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/message-content.mcp-status.test.tsx` | test | 122 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/message-content.plan.test.tsx` | test | 85 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/message-content.repeated-tools.test.tsx` | test | 78 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/message-content.rich-results.test.tsx` | test | 92 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/message-content.streaming.test.tsx` | test | 121 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/message-content.structured-output.test.tsx` | test | 100 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/message-content.tsx` | production | 2092 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/plan-block.test.tsx` | test | 57 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/plan-block.tsx` | production | 69 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/prefill-context-banner.test.tsx` | test | 51 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/prefill-context-banner.tsx` | production | 107 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/private-model-verification.test.tsx` | test | 27 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/private-model-verification.tsx` | production | 17 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/queued-prompts-list.test.tsx` | test | 35 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/queued-prompts-list.tsx` | production | 139 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/rich-result-card.test.tsx` | test | 65 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/rich-result-card.tsx` | production | 136 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/selected-text-actions.test.tsx` | test | 208 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/selected-text-actions.tsx` | production | 240 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/split-chat-composer.tsx` | production | 329 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/standalone-chat-header.test.tsx` | test | 99 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/standalone-chat-header.tsx` | production | 187 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/structured-output.tsx` | production | 94 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/standalone/turn-status.test.tsx` | test | 271 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/standalone/turn-status.tsx` | production | 295 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/chat/summary-cards.test.tsx` | test | 477 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/chat/summary-cards.tsx` | production | 499 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/close-tab-or-window-shortcut.tsx` | production | 52 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/command-palette.tsx` | production | 330 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/connected-share-app-icon.tsx` | production | 68 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/connected-share-dialog.test.tsx` | test | 955 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/connected-share-dialog.tsx` | production | 1541 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/conversation-bubble.tsx` | production | 357 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/deeplink-handler.tsx` | production | 607 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/file-preview-sidebar.tsx` | production | 124 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/file-viewer-html-frame.tsx` | production | 122 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/file-viewer.tsx` | production | 464 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/first-run/agent-handoff-picker.tsx` | production | 137 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/first-run/learning-banner.test.tsx` | test | 395 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/first-run/learning-banner.tsx` | production | 301 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/first-run/learning-window-provider.test.tsx` | test | 66 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/first-run/learning-window-provider.tsx` | production | 69 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/first-run/next-steps.test.tsx` | test | 382 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/first-run/next-steps.tsx` | production | 655 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/first-run/search-shortcut-practice.test.tsx` | test | 208 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/first-run/search-shortcut-practice.tsx` | production | 364 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/history-swipe-indicator.test.tsx` | test | 165 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/history-swipe-indicator.tsx` | production | 161 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/hooks/use-chat-conversations.ts` | production | 2055 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/language-selector.tsx` | production | 34 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/live-signal.tsx` | production | 26 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/live-view-onboarding-follow-up.tsx` | production | 72 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/login-dialog.tsx` | production | 61 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/markdown.tsx` | production | 323 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/markdown/code-block.test.tsx` | test | 155 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/markdown/code-block.tsx` | production | 294 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/markdown/image-alt-text.tsx` | production | 13 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/markdown/local-markdown-image.tsx` | production | 89 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/markdown/prism-languages.test.tsx` | test | 57 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/markdown/prism-languages.ts` | production | 109 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-calendar-reminder.tsx` | production | 171 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-join-notification.test.tsx` | test | 95 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-join-notification.tsx` | production | 110 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/__tests__/editor-commands.test.ts` | test | 96 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/__tests__/image-utils.test.ts` | test | 97 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/__tests__/meeting-one-tap-send.test.tsx` | test | 190 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/__tests__/note-editor-paste-images.test.tsx` | test | 257 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/__tests__/note-editor-paste.test.ts` | test | 93 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/__tests__/note-editor-placeholder.test.ts` | test | 65 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/__tests__/note-editor-remote-images.test.ts` | test | 442 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/__tests__/note-editor-roundtrip.test.ts` | test | 119 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/__tests__/transcript-highlight.test.ts` | test | 66 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/attendees-pill.tsx` | production | 325 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/calendar-connect-dialog.tsx` | production | 459 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/calendar-nudge.tsx` | production | 97 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/coming-up.test.tsx` | test | 79 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/coming-up.tsx` | production | 333 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/copy-meeting.test.ts` | test | 138 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/copy-meeting.ts` | production | 79 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/editor-commands.ts` | production | 186 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/editor-menus.tsx` | production | 533 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/image-utils.ts` | production | 127 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/index.test.tsx` | test | 309 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/index.tsx` | production | 744 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/list-view-recording.test.tsx` | test | 62 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/list-view.tsx` | production | 406 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/listening-sticks.tsx` | production | 127 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/meeting-app-label.tsx` | production | 51 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/meeting-chat-citations.test.ts` | test | 217 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/meeting-chat-citations.ts` | production | 247 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/meeting-chat-panel.test.tsx` | test | 553 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/meeting-chat-panel.tsx` | production | 562 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/meeting-chat-prompt.test.ts` | test | 153 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/meeting-chat-state.test.ts` | test | 286 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/meeting-chat-state.ts` | production | 242 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/meeting-chat-stream.test.ts` | test | 280 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/meeting-chat-stream.ts` | production | 246 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/meeting-chat-width.ts` | production | 34 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/meeting-context.ts` | production | 4 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/meeting-share-menu.test.tsx` | test | 457 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/meeting-share-menu.tsx` | production | 474 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/meeting-summary-agents.test.ts` | test | 133 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/meeting-summary-agents.ts` | production | 75 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/meeting-summary-lifecycle.test.ts` | test | 400 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/meeting-summary-lifecycle.ts` | production | 280 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/meeting-summary-run.test.ts` | test | 116 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/meeting-summary-run.ts` | production | 124 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/meeting-summary-stream.test.ts` | test | 156 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/meeting-summary-stream.ts` | production | 152 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/meeting-summary-transition.test.tsx` | test | 108 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/meeting-summary-transition.tsx` | production | 114 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/meeting-workspace.test.tsx` | test | 660 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/meeting-workspace.tsx` | production | 561 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/note-editor.tsx` | production | 950 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/note-save-queue.test.ts` | test | 68 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/note-save-queue.ts` | production | 88 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/note-view.tsx` | production | 3309 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/past-meetings.test.tsx` | test | 132 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/past-meetings.tsx` | production | 539 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/receipts.test.tsx` | test | 128 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/receipts.tsx` | production | 245 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/replay-audio.test.tsx` | test | 147 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/replay-audio.tsx` | production | 176 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/replay-strip.test.tsx` | test | 395 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/replay-strip.tsx` | production | 907 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/share-summary.test.ts` | test | 97 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/share-summary.ts` | production | 48 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/transcript-focus.test.ts` | test | 88 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/transcript-focus.ts` | production | 67 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/transcript-highlight.ts` | production | 38 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/transcript-open-state.ts` | production | 14 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/transcript-panel-alignment.test.tsx` | test | 94 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/transcript-panel-copy.test.ts` | test | 67 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/transcript-panel-performance.test.tsx` | test | 438 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/transcript-panel.tsx` | production | 1482 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/transcript-recovery-copy.ts` | production | 29 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/use-meeting-chat.test.tsx` | test | 213 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/meeting-notes/use-meeting-chat.ts` | production | 378 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/meeting-notes/use-meeting-one-tap-send.ts` | production | 143 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/model-download-tracker.tsx` | production | 228 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/notification-action-button.test.tsx` | test | 63 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/notification-action-button.tsx` | production | 111 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/notification-bell.test.tsx` | test | 103 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/notification-bell.tsx` | production | 657 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/notification-feedback.test.tsx` | test | 123 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/notification-feedback.tsx` | production | 222 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/notification-handler.tsx` | production | 310 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/onboarding/acquisition-step.test.tsx` | test | 72 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/onboarding/acquisition-step.tsx` | production | 141 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/onboarding/engine-startup.test.tsx` | test | 605 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/onboarding/engine-startup.tsx` | production | 847 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/onboarding/final-setup-step.test.tsx` | test | 274 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/onboarding/final-setup-step.tsx` | production | 181 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/onboarding/first-run-guide.test.tsx` | test | 401 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/onboarding/first-run-guide.tsx` | production | 691 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/onboarding/focused-spotlight.test.tsx` | test | 59 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/onboarding/focused-spotlight.tsx` | production | 245 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/onboarding/particle-stream.tsx` | production | 649 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/onboarding/permissions-step.test.tsx` | test | 443 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/onboarding/permissions-step.tsx` | production | 457 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/onboarding/setup-connections.tsx` | production | 125 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/onboarding/timeline-choice.test.tsx` | test | 222 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/onboarding/timeline-choice.tsx` | production | 352 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/onboarding/trust-disclosure.tsx` | production | 156 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/pipe-activity-indicator.tsx` | production | 133 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/pipe-ai-icon.test.tsx` | test | 86 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/pipe-ai-icon.tsx` | production | 428 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/pipe-install-dialog.test.tsx` | test | 197 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/pipe-install-dialog.tsx` | production | 258 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/pipe-store-submission.tsx` | production | 95 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/pipe-store.tsx` | production | 1697 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/post-install-connections-modal.test.tsx` | test | 120 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/post-install-connections-modal.tsx` | production | 570 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/recording-status.tsx` | production | 402 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/rewind/__tests__/current-frame-timeline.test.tsx` | test | 292 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/rewind/__tests__/mermaid-diagram.test.tsx` | test | 60 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/rewind/__tests__/mermaid-sandbox.test.ts` | test | 169 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/rewind/__tests__/near-viewport.test.tsx` | test | 76 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/rewind/__tests__/search-result-strip.test.tsx` | test | 84 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/rewind/__tests__/thumbnail-highlight-overlay.test.ts` | test | 62 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/rewind/__tests__/timeline-empty-state.test.tsx` | test | 499 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/rewind/agents-selector.test.tsx` | test | 1130 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/rewind/agents-selector.tsx` | production | 2166 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/rewind/current-frame-timeline.tsx` | production | 757 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/rewind/hooks/__tests__/use-live-text.test.tsx` | test | 338 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/rewind/hooks/use-date-navigation.ts` | production | 429 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/rewind/hooks/use-frame-actions.ts` | production | 102 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/rewind/hooks/use-frame-loading.ts` | production | 581 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/rewind/hooks/use-live-text.ts` | production | 396 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/rewind/hooks/use-scroll-zoom.ts` | production | 385 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/rewind/hooks/use-search-focus.ts` | production | 93 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/rewind/hooks/use-timeline-filters.ts` | production | 266 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/rewind/hooks/use-timeline-keyboard.ts` | production | 363 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/rewind/media.test.tsx` | test | 50 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/rewind/media.tsx` | production | 296 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/rewind/mermaid-diagram.tsx` | production | 207 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/rewind/mermaid-sandbox.ts` | production | 171 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/rewind/native-timeline-attach.test.tsx` | test | 277 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/rewind/native-timeline.test.tsx` | test | 101 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/rewind/native-timeline.tsx` | production | 580 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/rewind/near-viewport.tsx` | production | 54 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/rewind/search-modal.tsx` | production | 3396 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/rewind/search-result-strip.tsx` | production | 93 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/rewind/thumbnail-highlight-overlay.tsx` | production | 185 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/rewind/timeline.tsx` | production | 1751 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/rewind/timeline/app-context-popover.tsx` | production | 412 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/rewind/timeline/audio-transcript.tsx` | production | 987 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/rewind/timeline/daily-summary.test.tsx` | test | 498 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/rewind/timeline/daily-summary.tsx` | production | 594 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/rewind/timeline/favicon-utils.test.tsx` | test | 43 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/rewind/timeline/favicon-utils.tsx` | production | 120 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/rewind/timeline/subtitle-bar.test.tsx` | test | 67 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/rewind/timeline/subtitle-bar.tsx` | production | 310 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/rewind/timeline/timeline-controls.test.ts` | test | 50 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/rewind/timeline/timeline-controls.tsx` | production | 399 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/rewind/timeline/timeline-tag-toolbar.tsx` | production | 555 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/rewind/timeline/timeline.tsx` | production | 2125 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/rewind/ui/popover.tsx` | production | 48 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/right-panel-tab-strip.test.tsx` | test | 133 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/right-panel-tab-strip.tsx` | production | 183 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/selectable-text-layer.tsx` | production | 282 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/__tests__/account-section.subscription-gate.test.tsx` | test | 74 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/activities-settings.test.tsx` | test | 56 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/agents-configure-models-cta.test.tsx` | test | 134 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/agents-connection-binding.test.tsx` | test | 161 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/agents-delete-last.test.tsx` | test | 112 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/agents-identity.test.tsx` | test | 273 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/agents-legacy-cloud.test.tsx` | test | 84 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/ai-connections-panel.test.tsx` | test | 181 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/ai-tools-card.test.tsx` | test | 326 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/artifact-html-body.test.tsx` | test | 140 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/brain-overview.test.tsx` | test | 2532 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/brain-section.filter.test.tsx` | test | 834 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/compact-markdown.test.tsx` | test | 69 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/composio-card.test.tsx` | test | 158 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/connect-state-icon.test.tsx` | test | 29 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/connection-credential-forms.test.tsx` | test | 246 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/connection-descriptions.test.tsx` | test | 148 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/connection-detail-viewport.test.tsx` | test | 182 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/display-section.sidebar-layout.test.tsx` | test | 97 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/google-disconnect.test.tsx` | test | 89 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/grokbot-panel.test.tsx` | test | 54 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/integration-icon-keys.test.ts` | test | 153 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/live-view-ai-composer.test.tsx` | test | 219 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/live-view-canvas.test.tsx` | test | 962 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/live-view-card.test.tsx` | test | 212 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/live-view-dashboard-switcher.test.tsx` | test | 123 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/live-view-interactive-list.test.tsx` | test | 222 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/live-view-model-dropdown.test.tsx` | test | 71 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/notification-registry.test.ts` | test | 137 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/notifications-settings.reminders.test.tsx` | test | 50 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/permissions-section.test.tsx` | test | 178 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/pi-extensions-card.test.tsx` | test | 293 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/pipe-create-dialog.test.tsx` | test | 319 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/pipe-detail-viewport.test.tsx` | test | 208 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/pipe-trigger-picker.test.tsx` | test | 241 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/provider-automations-panel.test.tsx` | test | 284 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/provider-skill-catalog.test.tsx` | test | 125 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/retention-settings.compaction.test.tsx` | test | 121 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/retention-settings.free-plan.test.tsx` | test | 146 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/settings-navigation.test.tsx` | test | 145 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/shortcut-section.test.tsx` | test | 66 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/__tests__/whatsapp-panel.test.tsx` | test | 129 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/account-section.tsx` | production | 110 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/acp-agent-connect.test.tsx` | test | 246 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/acp-agent-defaults.tsx` | production | 570 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/acp-agent-picker.tsx` | production | 368 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/acp-boundaries.test.tsx` | test | 65 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/acp-boundaries.tsx` | production | 125 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/acp-cloud-routing.test.tsx` | test | 53 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/acp-install-gate.test.tsx` | test | 121 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/acp-install-gate.tsx` | production | 251 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/acp-setup-progress.test.tsx` | test | 126 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/acp-setup-progress.tsx` | production | 192 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/activities-settings.tsx` | production | 83 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/agent-card.tsx` | production | 685 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/agents.test.tsx` | test | 512 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/agents.tsx` | production | 2931 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/ai-connections-panel.tsx` | production | 924 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/ai-provider-choices.test.tsx` | test | 231 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/ai-provider-choices.tsx` | production | 279 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/ai-settings.test.tsx` | test | 18 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/ai-settings.tsx` | production | 65 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/ai-tools-card.tsx` | production | 520 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/apple-calendar-card.tsx` | production | 322 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/apply-restart-bar.tsx` | production | 89 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/artifact-html-body.tsx` | production | 137 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/battery-saver-section.tsx` | production | 281 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/brain-overview.tsx` | production | 3196 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/brain-section.tsx` | production | 2854 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/browser-url-card.tsx` | production | 265 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/capture-filters/app-filter-list.tsx` | production | 221 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/capture-filters/category-switches.tsx` | production | 119 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/capture-filters/content-filters-card.tsx` | production | 333 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/capture-filters/icon-urls.ts` | production | 19 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/capture-filters/website-filter-list.test.tsx` | test | 110 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/capture-filters/website-filter-list.tsx` | production | 212 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/compact-markdown.tsx` | production | 130 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/composio-card.tsx` | production | 619 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/confirm-delete-dialog.tsx` | production | 55 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/connect-state-icon.tsx` | production | 42 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/connection-detail-viewport.tsx` | production | 200 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/connections-section.tsx` | production | 4740 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/custom-mcp-card.tsx` | production | 1155 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/disk-usage-section.tsx` | production | 345 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/display-section.tsx` | production | 491 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/feedback-section.test.tsx` | test | 45 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/feedback-section.tsx` | production | 227 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/general-settings.tsx` | production | 441 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/google-calendar-card.tsx` | production | 434 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/google-docs-card.tsx` | production | 293 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/google-oauth-unverified-app-hint.tsx` | production | 67 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/grokbot-panel.tsx` | production | 53 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/hooks/__tests__/use-openai-models.test.ts` | test | 56 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/hooks/__tests__/use-transcription-diagnostics.test.ts` | test | 155 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/hooks/use-input-monitoring-permission.ts` | production | 120 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/hooks/use-openai-models.ts` | production | 133 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/hooks/use-transcription-diagnostics.ts` | production | 236 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/hooks/use-voice-training.ts` | production | 92 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/ics-calendar-card.tsx` | production | 350 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/imap-card.tsx` | production | 272 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/input-monitoring-card.tsx` | production | 110 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/live-view-ai-composer.tsx` | production | 347 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/live-view-canvas.tsx` | production | 1752 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/live-view-card.tsx` | production | 694 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/live-view-create-dashboard-dialog.tsx` | production | 97 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/live-view-dashboard-switcher.tsx` | production | 241 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/live-view-interactive-list.tsx` | production | 207 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/live-view-item-controls.tsx` | production | 290 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/live-view-layout-editor.tsx` | production | 698 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/live-view-line-chart.tsx` | production | 175 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/live-view-list-item-text.tsx` | production | 137 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/live-view-onboarding-activation.tsx` | production | 262 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/live-view-onboarding-guide.tsx` | production | 135 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/live-view-template-gallery.tsx` | production | 166 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/meeting-apps-picker.tsx` | production | 336 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/notification-pause-control.tsx` | production | 200 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/notification-pipe-controls.tsx` | production | 240 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/notification-registry.ts` | production | 326 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/notifications-settings.tsx` | production | 380 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/permissions-section.tsx` | production | 443 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/perplexity-setup.tsx` | production | 63 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/pi-extensions-card.tsx` | production | 727 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/pipe-agent-chain.test.tsx` | test | 148 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/pipe-agent-chain.tsx` | production | 196 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/pipe-chat-destination-picker.test.tsx` | test | 151 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/pipe-chat-destination-picker.tsx` | production | 300 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/pipe-create-dialog.tsx` | production | 381 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/pipe-detail-viewport.tsx` | production | 205 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/pipe-schedule-builder.test.tsx` | test | 151 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/pipe-schedule-builder.tsx` | production | 370 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/pipe-trigger-picker.tsx` | production | 1078 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/pipes-section.tsx` | production | 3858 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/privacy-processing-status.test.tsx` | test | 83 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/privacy-processing-status.tsx` | production | 121 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/privacy-section.tsx` | production | 1638 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/provider-automations-panel.tsx` | production | 699 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/provider-skill-catalog.tsx` | production | 227 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/recording-detail-card.test.tsx` | test | 34 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/recording-detail-card.tsx` | production | 51 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/recording-settings.tsx` | production | 3865 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/registry-browser.tsx` | production | 376 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/remote-agent-card.tsx` | production | 298 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/retention-settings.tsx` | production | 869 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/saf-sop-view.tsx` | production | 256 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/schedule-settings.tsx` | production | 437 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/screenshot-frame-rate-card.test.tsx` | test | 42 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/screenshot-frame-rate-card.tsx` | production | 68 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/setting-previews.tsx` | production | 372 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/settings-search.tsx` | production | 548 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/settings-write-queue.test.ts` | test | 76 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/settings-write-queue.ts` | production | 34 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/shortcut-row.tsx` | production | 370 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/shortcut-section.tsx` | production | 127 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/skills-browser.tsx` | production | 381 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/skills-card.test.tsx` | test | 61 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/skills-card.tsx` | production | 284 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/speakers-section.tsx` | production | 1354 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/starter-skills-card.test.tsx` | test | 131 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/starter-skills-card.tsx` | production | 196 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/storage-migration-card.test.tsx` | test | 134 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/storage-migration-card.tsx` | production | 203 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/storage-section.test.tsx` | test | 118 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/settings/storage-section.tsx` | production | 290 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/tool-logos.tsx` | production | 42 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/user-browser-card.tsx` | production | 166 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/voice-memos-card.tsx` | production | 68 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/whatsapp-panel.tsx` | production | 400 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/settings/window-picker.tsx` | production | 317 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/shortcut-keycap.tsx` | production | 23 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/shortcut-reminder.tsx` | production | 23 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/sidebar-footer.tsx` | production | 48 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/sidebar-nav-list.tsx` | production | 456 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/speaker-assign-popover.test.tsx` | test | 203 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/speaker-assign-popover.tsx` | production | 392 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/speaker-badge.tsx` | production | 40 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/splash-screen.tsx` | production | 105 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/standalone-chat.tsx` | production | 2797 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/starred-sessions/compact-session-controls.tsx` | production | 164 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/starred-sessions/session-history.test.tsx` | test | 105 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/starred-sessions/session-history.tsx` | production | 179 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/starred-sessions/starred-session-panel.tsx` | production | 388 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/starred-sessions/starred-sessions.test.tsx` | test | 255 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/starred-sessions/starred-timeline.tsx` | production | 96 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/starred-sessions/use-starred-sessions.ts` | production | 174 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/startup-loader.module.css` | production | 68 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/startup-loader.tsx` | production | 43 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/status/permission-banner.test.tsx` | test | 51 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/status/permission-banner.tsx` | production | 130 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/status/permission-buttons.tsx` | production | 194 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/storage-migration-gate.test.tsx` | test | 221 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/storage-migration-gate.tsx` | production | 169 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/storage-migration-prompt.test.tsx` | test | 265 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/storage-migration-prompt.tsx` | production | 135 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/text-overlay.tsx` | production | 487 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/theme-provider.test.tsx` | test | 175 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/theme-provider.tsx` | production | 168 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/thinking-level-selector.chat-switch.test.tsx` | test | 106 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/thinking-level-selector.test.tsx` | test | 229 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/thinking-level-selector.tsx` | production | 218 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/alert-dialog.tsx` | production | 146 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/alert.tsx` | production | 59 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/badge.tsx` | production | 40 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/button.tsx` | production | 64 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/calendar.tsx` | production | 66 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/card.tsx` | production | 84 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/checkbox.tsx` | production | 37 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/codeblock.test.tsx` | test | 40 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/ui/codeblock.tsx` | production | 155 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/command.tsx` | production | 168 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/context-menu.tsx` | production | 202 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/dialog.tsx` | production | 136 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/dropdown-menu.tsx` | production | 202 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/help-tooltip.tsx` | production | 39 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/icons.tsx` | production | 597 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/input.tsx` | production | 37 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/label.tsx` | production | 26 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/model-picker.test.tsx` | test | 94 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/ui/model-picker.tsx` | production | 211 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/multi-select.tsx` | production | 511 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/popover.tsx` | production | 31 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/progress.tsx` | production | 28 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/select.tsx` | production | 165 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/separator.tsx` | production | 31 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/shared-controls.test.tsx` | test | 141 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/ui/skeleton.tsx` | production | 18 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/slider.tsx` | production | 28 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/switch.tsx` | production | 34 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/tabs.tsx` | production | 55 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/textarea.tsx` | production | 27 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/toast.tsx` | production | 129 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/toaster.tsx` | production | 42 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/tooltip.tsx` | production | 33 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/use-toast.ts` | production | 196 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/validated-input.test.tsx` | test | 92 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/ui/validated-input.tsx` | production | 224 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/ui/validated-textarea.tsx` | production | 219 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/update-banner.test.tsx` | test | 40 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/update-banner.tsx` | production | 334 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/usage/context-usage-panel.test.tsx` | test | 79 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/usage/context-usage-panel.tsx` | production | 158 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/usage/usage-meter.tsx` | production | 135 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/usage/usage-popover.test.tsx` | test | 156 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/usage/usage-popover.tsx` | production | 77 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/workflows/captured-moment.test.tsx` | test | 91 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/workflows/context-navigation.test.tsx` | test | 123 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/workflows/first-task-choice.test.tsx` | test | 38 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/workflows/first-task-choice.tsx` | production | 51 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/workflows/integrated-workflows.test.tsx` | test | 158 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/workflows/integrated-workflows.tsx` | production | 94 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/workflows/product-switcher.tsx` | production | 48 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/workflows/rollout.test.tsx` | test | 32 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/workflows/saved-catalog-smoke.test.tsx` | test | 42 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/workflows/step-evidence.test.tsx` | test | 276 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/workflows/workflow-agent-actions.module.css` | production | 9 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/workflows/workflow-agent-actions.test.tsx` | test | 60 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/workflows/workflow-agent-actions.tsx` | production | 75 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/workflows/workflow-block-types.test.tsx` | test | 47 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/workflows/workflow-chat-launcher.test.tsx` | test | 58 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/workflows/workflow-feedback.test.tsx` | test | 143 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/workflows/workflow-loading.test.tsx` | test | 359 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/workflows/workflow-model-selector.test.tsx` | test | 22 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/workflows/workflow-model-selector.tsx` | production | 108 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/workflows/workflow-questions.test.tsx` | test | 88 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/workflows/workflow-rich-text-toolbar.test.tsx` | test | 52 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/workflows/workflow-run-progress.test.tsx` | test | 156 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/workflows/workflow-tasks-prompt.module.css` | production | 14 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/workflows/workflow-tasks-prompt.test.tsx` | test | 126 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/workflows/workflow-tasks-prompt.tsx` | production | 180 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/workflows/workflow-timing.test.tsx` | test | 99 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/workflows/workflow-usage.test.tsx` | test | 38 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/workflows/workflows-help-dialog.test.tsx` | test | 22 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/components/workflows/workflows-help-dialog.tsx` | production | 18 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/components/workflows/workspace-width.test.tsx` | test | 51 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/fixtures/f9-focus-checks.test.ts` | fixture-example | 151 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `apps/screenpipe-app-tauri/e2e/fixtures/f9-focus-checks.ts` | fixture-example | 93 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `apps/screenpipe-app-tauri/e2e/fixtures/f9-focus.test.ts` | fixture-example | 71 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `apps/screenpipe-app-tauri/e2e/fixtures/f9-focus.ts` | fixture-example | 63 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `apps/screenpipe-app-tauri/e2e/fixtures/mock-acp-agent.ts` | fixture-example | 808 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `apps/screenpipe-app-tauri/e2e/fixtures/workflow-video-preview.tsx` | fixture-example | 48 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `apps/screenpipe-app-tauri/e2e/helpers/api-utils.ts` | test | 138 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/helpers/app-launcher.test.ts` | test | 375 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/helpers/app-launcher.ts` | test | 972 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/helpers/desktop-local-ai.test.ts` | test | 88 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/helpers/desktop-local-ai.ts` | test | 73 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/helpers/gateway-request-ledger.ts` | test | 122 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/helpers/macos-f9-focus.swift` | test | 276 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/helpers/pi-conversation-harness.test.ts` | test | 124 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/helpers/pi-conversation-harness.ts` | test | 890 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/helpers/reporter-utils.ts` | test | 45 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/helpers/runtime-coverage-reporter.ts` | test | 126 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/helpers/screenshot-utils.ts` | test | 28 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/helpers/search.ts` | test | 52 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/helpers/seed-capture-activity.ts` | test | 71 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/helpers/spotlight.ts` | test | 139 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/helpers/tauri.ts` | test | 149 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/helpers/test-recorder.ts` | test | 152 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/helpers/test-utils.ts` | test | 258 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/local-ai-restart.e2e.ts` | test | 220 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/local-edition.e2e.ts` | test | 219 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/mock-updates/packaged-update-restart.e2e.ts` | test | 563 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/mock-updates/updater-harness.ts` | test | 305 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/run.sh` | test | 15 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/scripts/generate-coverage-report.ts` | test | 855 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/scripts/verify-spotlight-exclusion.ts` | test | 20 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/search-only.e2e.ts` | test | 257 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/acp-backend.spec.ts` | test | 1312 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/acp-onboarding-ux.spec.ts` | test | 132 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/agent-store-upgrade.spec.ts` | test | 100 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/api-key-cold-spawn.spec.ts` | test | 98 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/api-search-stress.spec.ts` | test | 558 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/api.spec.ts` | test | 247 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/app-lifecycle.spec.ts` | test | 233 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/artifacts-api.spec.ts` | test | 310 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/brain-overview.spec.ts` | test | 2467 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/brain-section.spec.ts` | test | 794 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/capture-frequency-floor.spec.ts` | test | 103 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/capture-loop-liveness.spec.ts` | test | 127 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/capture-restart-device-recovery.spec.ts` | test | 185 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/capture-stall-recovery.spec.ts` | test | 409 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/capture-stall-stage-marker.spec.ts` | test | 284 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-agent-activity-sidebar.spec.ts` | test | 596 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-ask-user-tool-card.spec.ts` | test | 210 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-automation-card-duplicate.spec.ts` | test | 438 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-coding-worktree.spec.ts` | test | 388 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-composer-isolation.spec.ts` | test | 170 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-connections-context-duplicate.spec.ts` | test | 219 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-context-usage-providers.spec.ts` | test | 777 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-cross-window-transcript-sync.spec.ts` | test | 375 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-empty-space.spec.ts` | test | 271 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-hosted-retry-feedback.spec.ts` | test | 322 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-inline-charts.spec.ts` | test | 464 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-jump-to-latest.spec.ts` | test | 262 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-new-chat-first-message-ux.spec.ts` | test | 309 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-new-session-stale-save.spec.ts` | test | 188 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-newchat-duplicate.spec.ts` | test | 250 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-newchat-fresh.spec.ts` | test | 204 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-overlapping-switch-isolation.spec.ts` | test | 255 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-parallel-jobs-duplicate.spec.ts` | test | 200 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-prefill-context-leak.spec.ts` | test | 160 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-prefill-duplicate.spec.ts` | test | 172 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-queue-burst-pending.spec.ts` | test | 122 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-renderer-reload-hydration.spec.ts` | test | 261 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-rich-result-cards.spec.ts` | test | 319 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-right-panel-tabs.spec.ts` | test | 169 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-selected-text-side-chat.spec.ts` | test | 535 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-settings-background-stream.spec.ts` | test | 249 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-sidebar-groups.spec.ts` | test | 559 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-sidebar-navigation.spec.ts` | test | 333 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-sidebar-pipe-inventory.spec.ts` | test | 648 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-sidebar-repeated-prompt.spec.ts` | test | 171 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-sidebar-stub-dedup.spec.ts` | test | 196 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-source-file-preview.spec.ts` | test | 226 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-steer-continuation.spec.ts` | test | 235 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-stop-midturn.spec.ts` | test | 118 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-streaming-performance.spec.ts` | test | 925 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-stuck-queue-guard.spec.ts` | test | 235 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-subagent-async-completion.spec.ts` | test | 84 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-switch-context-loss.spec.ts` | test | 224 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-tool-activity.spec.ts` | test | 624 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-turn-liveness.spec.ts` | test | 158 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-window-title-run-state.spec.ts` | test | 400 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-window-title-stop-recovery.spec.ts` | test | 137 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-window.spec.ts` | test | 203 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-within-session-context-loss.spec.ts` | test | 327 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/chat-workspace-tabs.spec.ts` | test | 389 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/connected-share.spec.ts` | test | 897 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/daily-summary-local-provider.spec.ts` | test | 104 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/db-hard-fault-fail-closed.spec.ts` | test | 263 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/first-run-agent-handoff.spec.ts` | test | 298 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/first-run-ai-summary.spec.ts` | test | 668 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/first-run-guide.spec.ts` | test | 207 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/first-run-learning-window.spec.ts` | test | 521 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/first-run-local-edition.spec.ts` | test | 297 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/first-run-reset-learning-window.spec.ts` | test | 126 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/focus-server.spec.ts` | test | 195 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/focus-warm-pause.spec.ts` | test | 106 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/hd-recording-pipeline.spec.ts` | test | 270 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/help-discord-link.spec.ts` | test | 80 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/history-swipe-navigation.spec.ts` | test | 194 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/home-window.spec.ts` | test | 96 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/html-artifact-render.spec.ts` | test | 189 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/live-view-item-actions.spec.ts` | test | 454 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/live-view-pinch-zoom.spec.ts` | test | 445 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/macos-ui-performance.spec.ts` | test | 348 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/main-overlay-visibility.spec.ts` | test | 99 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/main-window-close-reopen.spec.ts` | test | 106 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/main-window.spec.ts` | test | 139 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/meeting-apps-picker.spec.ts` | test | 223 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/meeting-back-to-back-rooms.spec.ts` | test | 213 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/meeting-calendar-url-match.spec.ts` | test | 157 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/meeting-chat-panel.spec.ts` | test | 406 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/meeting-note-bottom-click.spec.ts` | test | 464 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/meeting-overlay-pin.spec.ts` | test | 182 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/meeting-overlay-stream.spec.ts` | test | 216 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/meeting-replay-player.spec.ts` | test | 341 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/meeting-restart-live-transcription.spec.ts` | test | 167 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/meeting-summary-recovery.spec.ts` | test | 592 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/meeting-workspace-tabs.spec.ts` | test | 630 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/meetings-only-audio-lifecycle.spec.ts` | test | 254 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/notification-viewer-link.spec.ts` | test | 174 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/onboarding-background-ai-tools.spec.ts` | test | 439 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/onboarding-first-run.spec.ts` | test | 511 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/onboarding-h1-follow-up.spec.ts` | test | 202 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/onboarding-redirect.spec.ts` | test | 236 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/onboarding-trust-affordances.spec.ts` | test | 349 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/owned-browser-tabs.spec.ts` | test | 127 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/owned-browser.spec.ts` | test | 71 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/permission-recovery.spec.ts` | test | 166 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/pi-extensions.spec.ts` | test | 170 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/pii-redaction-coordination.spec.ts` | test | 152 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/pipe-continuous-chat.spec.ts` | test | 558 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/pipes-mcp-connections.spec.ts` | test | 439 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/pipes.spec.ts` | test | 607 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/privacy-api-auth-enforcement.spec.ts` | test | 225 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/privacy-api-auth.spec.ts` | test | 125 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/privacy-first-click-settings.spec.ts` | test | 101 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/privacy-installed-apps.spec.ts` | test | 132 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/recording-health-focus-cold.spec.ts` | test | 123 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/recording-health-return-race.spec.ts` | test | 46 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/renderer-recovery.spec.ts` | test | 492 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/sck-startup-recovery.spec.ts` | test | 94 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/screen-recording-restart.spec.ts` | test | 125 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/screenshot-frame-rate-windows.spec.ts` | test | 93 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/search-request-priority.spec.ts` | test | 133 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/search/search-bugs-4645.spec.ts` | test | 1009 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/settings-sections.spec.ts` | test | 696 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/speaker-rename-scope.spec.ts` | test | 248 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/spotlight-exclusion.spec.ts` | test | 24 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/starred-session-popover.spec.ts` | test | 113 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/timeline-daily-summary.spec.ts` | test | 112 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/timeline.spec.ts` | test | 264 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/tray-recording-status.spec.ts` | test | 51 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/tray-recording-toggle.spec.ts` | test | 61 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/tray-search.spec.ts` | test | 161 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/updater-banner.spec.ts` | test | 238 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/viewer-deeplink.spec.ts` | test | 135 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/webview-remote-ipc.spec.ts` | test | 117 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/webview-shell-scope.spec.ts` | test | 117 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/window-activation.spec.ts` | test | 161 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/window-lifecycle.spec.ts` | test | 107 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/windows-core-recording.spec.ts` | test | 1201 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/windows-system-integration.spec.ts` | test | 627 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/windows-user-journey.spec.ts` | test | 1125 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/zz-owned-browser-background-nav.spec.ts` | test | 711 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/zzz-browser-state-chat-switch.spec.ts` | test | 271 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/zzz-owned-browser-headless.spec.ts` | test | 411 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/specs/zzz-sdd008-f9-browser-focus.spec.ts` | test | 268 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/tests/app-lifecycle.js` | test | 276 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/tests/db-stress.js` | test | 220 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/tests/health-check.js` | test | 109 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/tests/mcp-integration.js` | test | 165 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/tests/onboarding-flow.js` | test | 187 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/tests/search-api.js` | test | 194 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/tests/settings-navigation.js` | test | 109 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/tests/settings-persistence.js` | test | 428 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/tests/timeline-navigation.js` | test | 269 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/tests/timeline-performance.js` | test | 208 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/tests/websocket-performance.js` | test | 206 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/tests/window-overlay.js` | test | 183 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/e2e/wdio.conf.ts` | test | 171 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/eslint.effects.config.mjs` | production | 48 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/__tests__/advisories.test.ts` | test | 47 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/agent-avatar.test.ts` | test | 24 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/agent-role.test.ts` | test | 141 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/ai-tools-mcp.test.ts` | test | 829 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/api.test.ts` | test | 178 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/browser-state-cache.test.ts` | test | 49 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/chat-agent-binding.test.ts` | test | 111 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/chat-default-agent.test.ts` | test | 60 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/chat-history-injection.test.ts` | test | 127 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/chat-merge.test.ts` | test | 115 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/chat-queue-controls.test.ts` | test | 73 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/chat-storage-concurrency.test.ts` | test | 294 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/chat-storage.test.ts` | test | 777 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/chat-store.test.ts` | test | 1464 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/chat-switch-save-race.test.ts` | test | 104 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/chat-title-generation.test.ts` | test | 370 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/chat-utils-title-filter.test.ts` | test | 88 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/chat-utils.test.ts` | test | 59 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/close-tab-shortcut.test.ts` | test | 75 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/composer-commands.test.ts` | test | 59 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/connected-share-preference.test.ts` | test | 128 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/connected-share-send.test.ts` | test | 95 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/connected-share.test.ts` | test | 198 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/context-pruning.test.ts` | test | 470 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/external-deeplink.test.ts` | test | 150 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/generate-title-with-agent.test.ts` | test | 54 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/grokbot-connection.test.ts` | test | 65 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/grokbot-installer.test.ts` | test | 231 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/language-support.test.ts` | test | 104 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/load-conversation-hydration.test.tsx` | test | 418 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/markdown-remote-images.test.ts` | test | 135 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/mcp-registry.test.ts` | test | 249 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/mock-acp-agent.test.ts` | test | 372 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/motion-lifecycle.test.ts` | test | 91 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/notification-actions.test.ts` | test | 203 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/onboarding-setup-request.test.ts` | test | 75 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/owned-browser-ownership.test.ts` | test | 160 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/parallel-chat.integration.test.ts` | test | 178 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/pi-event-router.test.ts` | test | 1451 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/pi-extension-catalog.test.ts` | test | 125 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/pi-project-dir.test.ts` | test | 34 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/pipe-advisories.test.ts` | test | 107 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/pipe-chat-policy.test.ts` | test | 79 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/pipe-conversation.test.ts` | test | 128 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/pipe-errors.test.ts` | test | 129 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/pipe-stop.test.ts` | test | 109 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/saf.test.ts` | test | 213 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/save-conversation-race.test.tsx` | test | 715 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/semantic-context-mode.test.ts` | test | 29 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/shell-capability-scope.test.ts` | test | 135 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/shortcuts.test.ts` | test | 143 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/skill-learning-extension.test.ts` | test | 8 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/skills-registry.test.ts` | test | 179 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/source-citations.test.ts` | test | 721 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/team-crypto.test.ts` | test | 296 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/timeline-deeplink.test.ts` | test | 52 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/tinfoil-transport.test.ts` | test | 398 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/__tests__/webview-remote-ipc.test.ts` | test | 80 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/acp-rollout.test.ts` | test | 73 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/acp-rollout.ts` | production | 42 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/actions/get-start-date.ts` | production | 75 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/actions/has-frames-date.ts` | production | 232 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/actions/video-actions.ts` | production | 17 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/active-agent.test.ts` | test | 100 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/active-agent.ts` | production | 126 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/activity-history-persistence.test.ts` | test | 158 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/activity-history-persistence.ts` | production | 282 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/activity-review-prompt.ts` | production | 452 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/advisories.ts` | production | 85 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/aec-mode.test.ts` | test | 46 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/aec-mode.ts` | production | 26 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/agent-avatar.ts` | production | 15 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/agent-deletion.test.ts` | test | 137 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/agent-deletion.ts` | production | 95 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/agent-role.ts` | production | 141 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/ai-feedback.test.ts` | test | 159 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/ai-feedback.ts` | production | 124 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/ai-tools-mcp.ts` | production | 1170 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/ai/connection-templates.test.ts` | test | 88 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/ai/connection-templates.ts` | production | 130 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/ai/discover-models.test.ts` | test | 317 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/ai/discover-models.ts` | production | 332 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/ai/hosted-gateway.ts` | production | 50 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/ai/migrate-ai-connections.ts` | production | 185 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/ai/resolve-connection.test.ts` | test | 320 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/ai/resolve-connection.ts` | production | 211 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/api.ts` | production | 338 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/artifact-deeplink.test.ts` | test | 86 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/artifact-deeplink.ts` | production | 85 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/auth-guard.test.tsx` | test | 448 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/auth-guard.tsx` | production | 316 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/automation-pipe-evals.test.ts` | test | 148 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/automation-pipe-evals.ts` | production | 284 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/browser-state-cache.ts` | production | 122 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/browser/__tests__/browser-scripts.test.ts` | test | 320 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/browser/__tests__/owned-browser-bridge.test.ts` | test | 146 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/cache.ts` | production | 64 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/calendar-nudge.test.tsx` | test | 331 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/calendar-nudge.ts` | production | 109 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat-dedup.ts` | production | 150 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat-merge.ts` | production | 142 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat-queue-controls.ts` | production | 85 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat-stop.ts` | production | 28 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat-storage.ts` | production | 911 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat-utils.test.ts` | test | 307 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat-utils.ts` | production | 1256 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/acp-plan.test.ts` | test | 125 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/acp-spawn-signature.test.ts` | test | 45 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/activity-episode-retrieval-eval.test.ts` | test | 76 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/activity-summary.test.ts` | test | 30 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/agent-action-card.test.ts` | test | 132 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/agent-flow.test.ts` | test | 157 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/assistant-text-phases.test.ts` | test | 57 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/auth-errors.test.ts` | test | 56 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/chat-send-telemetry.test.ts` | test | 148 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/codex-image-import.test.ts` | test | 61 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/connect-card.test.ts` | test | 56 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/connection-suggestions.test.ts` | test | 156 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/context-usage.test.ts` | test | 153 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/conversation-history.test.ts` | test | 80 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/conversation-title.test.ts` | test | 78 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/cross-window-transcript-sync.test.ts` | test | 261 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/external-chat-parser.test.ts` | test | 501 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/image-content.test.ts` | test | 34 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/large-context.test.ts` | test | 45 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/mcp-connections.test.ts` | test | 47 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/message-rendering.test.ts` | test | 421 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/model-allowance-cost.test.ts` | test | 190 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/pi-project-dir.test.ts` | test | 27 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/provider-errors.test.ts` | test | 659 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/queued-display.test.ts` | test | 36 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/quota-errors.test.ts` | test | 520 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/run-state-title.test.ts` | test | 37 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/search-tool-results.test.ts` | test | 84 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/system-prompt.test.ts` | test | 255 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/tool-presentation.test.ts` | test | 632 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/turn-liveness.test.ts` | test | 106 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/__tests__/turn-phase.test.ts` | test | 259 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/acp-fallback.test.ts` | test | 126 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/acp-fallback.ts` | production | 77 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/acp-plan.ts` | production | 112 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/acp-spawn-signature.ts` | production | 32 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/activity-episode-retrieval-eval.ts` | test | 164 | 合成评估用例与评分逻辑；eval 脚本/测试消费 |
| `apps/screenpipe-app-tauri/lib/chat/agent-action-card.ts` | production | 110 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/agent-flow.ts` | production | 168 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/agent-refusal.test.ts` | test | 97 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/assistant-text-phases.ts` | production | 66 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/attached-context.ts` | production | 93 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/auth-errors.ts` | production | 37 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/branch-conversation.test.ts` | test | 88 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/branch-conversation.ts` | production | 87 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/connect-card.ts` | production | 55 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/connection-suggestions.ts` | production | 410 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/context-usage.ts` | production | 185 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/conversation-history.ts` | production | 61 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/conversation-link.test.ts` | test | 18 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/conversation-link.ts` | production | 7 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/conversation-title.ts` | production | 80 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/cross-window-transcript-sync.ts` | production | 258 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/ephemeral-side-conversation.ts` | production | 28 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/external-chat-import.test.ts` | test | 888 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/external-chat-import.ts` | production | 511 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/external-chat-parser.ts` | production | 782 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/external-chat-storage.test.ts` | test | 174 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/external-chat-sync.test.ts` | test | 192 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/external-chat-sync.ts` | production | 190 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/image-content.ts` | production | 55 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/imported-chat-agent.test.ts` | test | 94 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/imported-chat-agent.ts` | production | 60 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/large-context.ts` | production | 173 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/link-preview.test.ts` | test | 338 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/link-preview.ts` | production | 511 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/markdown-export.test.ts` | test | 25 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/markdown-export.ts` | production | 92 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/mcp-connections.ts` | production | 50 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/message-rendering.ts` | production | 257 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/model-allowance-cost.ts` | production | 159 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/open-ai-settings.test.ts` | test | 23 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/open-ai-settings.ts` | production | 14 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/pi-project-dir.ts` | production | 44 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/provider-errors.ts` | production | 651 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/queued-display.ts` | production | 29 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/quota-errors.ts` | production | 416 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/quota-plan-label.test.ts` | test | 47 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/response-feedback.ts` | production | 261 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/rich-results.test.ts` | test | 108 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/rich-results.ts` | production | 282 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/run-state-title.ts` | production | 19 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/search-tool-results.ts` | production | 67 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/suggestion-telemetry.ts` | production | 55 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/system-prompt.ts` | production | 270 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/tool-presentation.ts` | production | 1130 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/turn-liveness.ts` | production | 115 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/turn-phase.ts` | production | 251 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/types.ts` | production | 212 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/chat/use-agent-reassignment.test.tsx` | test | 80 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/chat/use-agent-reassignment.ts` | production | 62 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/close-tab-shortcut.ts` | production | 51 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/cloud-agents.ts` | production | 164 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/composer-commands.ts` | production | 109 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/composio.test.ts` | test | 93 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/composio.ts` | production | 150 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/connect-errors.test.ts` | test | 104 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/connect-errors.ts` | production | 120 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/connected-share-preference.ts` | production | 183 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/connected-share-send.ts` | production | 121 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/connected-share.ts` | production | 396 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/connections-events.ts` | production | 16 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/connections/foreground-oauth.test.ts` | test | 35 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/connections/foreground-oauth.ts` | production | 15 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/connections/inline-connect.ts` | production | 154 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/connections/mcp-oauth.ts` | production | 10 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/constants/__tests__/connections-suggestions.test.ts` | test | 126 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/constants/colors.ts` | production | 208 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/constants/connections.ts` | production | 349 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/daily-summary-pi.test.ts` | test | 511 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/daily-summary-pi.ts` | production | 300 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/daily-summary-prompt-evals.test.ts` | test | 123 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/daily-summary-prompt.ts` | production | 174 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/dev/browser-engine-mock.ts` | fixture-example | 1097 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `apps/screenpipe-app-tauri/lib/dev/browser-runtime.test.ts` | test | 602 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/dev/browser-runtime.ts` | production | 203 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.test.ts` | test | 1041 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.ts` | fixture-example | 1703 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `apps/screenpipe-app-tauri/lib/dev/workflow-tasks-fixture.ts` | fixture-example | 30 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `apps/screenpipe-app-tauri/lib/e2e/native.ts` | test | 12 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/events/__tests__/bus.test.ts` | test | 287 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/events/__tests__/error-text.test.ts` | test | 52 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/events/__tests__/pipe-run-recorder.test.ts` | test | 454 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/events/__tests__/pipe-watch-writer.test.ts` | test | 304 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/events/__tests__/tauri-events.test.ts` | test | 82 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/events/__tests__/types.test.ts` | test | 74 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/events/bus.ts` | production | 319 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/events/error-text.ts` | production | 32 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/events/pipe-run-recorder.ts` | production | 378 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/events/pipe-watch-writer.ts` | production | 551 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/events/tauri-events.ts` | production | 104 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/events/types.ts` | production | 162 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/external-agent-skills.ts` | production | 62 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/external-deeplink.ts` | production | 160 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/first-run-guide.test.ts` | test | 105 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/first-run-guide.ts` | production | 109 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/first-run/agent-handoff.test.ts` | test | 248 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/first-run/agent-handoff.ts` | production | 322 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/first-run/learning-window.test.ts` | test | 692 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/first-run/learning-window.ts` | production | 795 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/first-run/recent-activity.test.ts` | test | 65 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/first-run/recent-activity.ts` | production | 84 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/first-run/recent-media.test.ts` | test | 190 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/first-run/recent-media.ts` | production | 194 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/first-run/seed-summary-chat.test.ts` | test | 30 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/first-run/seed-summary-chat.ts` | production | 97 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/first-run/summarize-with-ai.session.test.ts` | test | 325 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/first-run/summarize-with-ai.test.ts` | test | 206 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/first-run/summarize-with-ai.ts` | production | 375 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/first-run/summary-notification.test.ts` | test | 65 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/first-run/summary-notification.ts` | production | 79 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/first-run/use-agent-handoff.test.ts` | test | 241 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/first-run/use-agent-handoff.ts` | production | 162 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/first-run/use-learning-window.test.ts` | test | 262 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/first-run/use-learning-window.ts` | production | 209 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/frame-thumbnails.test.ts` | test | 68 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/frame-thumbnails.ts` | production | 72 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/generated/screenpipe-skills.ts` | generated | 90 | 文件头第1行生成声明；scripts/gen-skill-content.js |
| `apps/screenpipe-app-tauri/lib/grokbot-connection.ts` | production | 45 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/grokbot-installer.mjs` | production | 254 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/ai-connections-migration.test.ts` | test | 350 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/claude-mcp-stale.test.ts` | test | 92 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/default-settings-activities.test.ts` | test | 16 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/default-settings-headless.test.ts` | test | 22 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/default-settings-input-capture.test.ts` | test | 13 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/default-settings-local-controls.test.ts` | test | 20 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/default-settings-pii.test.ts` | test | 22 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/server-poll-logic.test.ts` | test | 892 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/server-push-old-frames.test.ts` | test | 339 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/settings-collection-normalization.test.ts` | test | 223 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/settings-input-capture.test.tsx` | test | 114 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/settings-logout-persistence.test.tsx` | test | 139 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/timeline-empty-state.test.ts` | test | 378 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/timeline-live-edge-shift.test.ts` | test | 153 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/timeline-liveness.test.ts` | test | 106 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/timeline-playback-navigation.test.ts` | test | 47 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/timeline-reconnection.test.ts` | test | 397 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/timeline-store-logic.test.ts` | test | 605 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/timeline-ui-issues.test.ts` | test | 520 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/use-chat-file-preview.test.tsx` | test | 123 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/use-event-listener.test.tsx` | test | 93 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/use-frame-text-data.test.ts` | test | 321 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/use-installed-apps.test.tsx` | test | 72 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/use-interval.test.tsx` | test | 67 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/use-keyword-search-store.test.ts` | test | 474 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/use-meetings.test.ts` | test | 59 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/use-onboarding.test.ts` | test | 192 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/use-permission-monitor.test.tsx` | test | 208 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/use-pi-models.test.tsx` | test | 46 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/use-pi-thinking-level.test.ts` | test | 113 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/use-tauri-event.test.tsx` | test | 103 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/__tests__/window-focus-refresh.test.ts` | test | 300 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/timeline-empty-state.test.ts` | test | 33 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/timeline-empty-state.ts` | production | 68 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/timeline-frame-merge.ts` | production | 352 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/timeline-frame-navigation.ts` | production | 150 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/timeline-live-edge.ts` | production | 44 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/timeline-liveness.ts` | production | 82 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/timeline-playback-navigation.ts` | production | 67 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-audio-playback.tsx` | production | 526 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-auto-suggestions.ts` | production | 101 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-changelog-dialog.tsx` | production | 39 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-chat-file-preview.ts` | production | 132 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-chat-inspector.test.ts` | test | 131 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/use-chat-inspector.ts` | production | 159 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-copy-to-clipboard.tsx` | production | 44 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-current-frame.tsx` | production | 31 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-debounce.tsx` | production | 17 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-device-monitor.ts` | production | 377 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-disk-usage.tsx` | production | 129 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-event-listener.ts` | production | 80 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-frame-context.ts` | production | 180 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-frame-text-data.ts` | production | 300 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-hardcoded-tiles.ts` | production | 264 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-health-check.tsx` | production | 330 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-installed-apps.tsx` | production | 50 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-interval.ts` | production | 32 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-is-fullscreen.tsx` | production | 48 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-keyword-search-store.tsx` | production | 567 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-meetings.tsx` | production | 262 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-notification-panel.ts` | production | 44 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-onboarding.tsx` | production | 215 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-permission-monitor.tsx` | production | 141 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-pi-models.ts` | production | 23 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-pi-thinking-level.ts` | production | 89 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-pipe-favorites.ts` | production | 95 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-pipes.ts` | production | 115 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-platform.tsx` | production | 69 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-recording-storage.test.tsx` | test | 89 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/use-recording-storage.ts` | production | 84 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-running-pipes.ts` | production | 273 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-search-highlight.ts` | production | 34 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx` | production | 1770 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-sidebar-width.tsx` | production | 112 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-sql-autocomplete.tsx` | production | 306 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-status-dialog.tsx` | production | 15 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-tauri-event.ts` | production | 64 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-timeline-cache.test.tsx` | test | 121 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/use-timeline-cache.tsx` | production | 219 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-timeline-data.tsx` | production | 53 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-timeline-selection.tsx` | production | 186 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-timeline-store.tsx` | production | 885 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/hooks/use-timeline-stream-completion.test.ts` | test | 71 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/hooks/use-unified-artifacts.ts` | production | 148 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/http/__tests__/tauri-fetch.test.ts` | test | 507 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/http/tauri-fetch.ts` | production | 314 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/i18n/definitions.ts` | production | 30 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/i18n/format.ts` | production | 20 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/i18n/generated-json.d.ts` | production | 9 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/i18n/locale.ts` | production | 19 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/i18n/message.ts` | production | 8 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/i18n/offline-provider.tsx` | production | 19 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/i18n/provider.tsx` | production | 94 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/i18n/runtime.test.tsx` | test | 60 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/i18n/test-utils.tsx` | test | 15 | 导入 testing-library，仅供测试 render helper |
| `apps/screenpipe-app-tauri/lib/language.ts` | production | 309 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/live-views/__tests__/canvas-layout-evals.test.ts` | test | 435 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/live-views/__tests__/freshness.test.ts` | test | 135 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/live-views/__tests__/generate-live-view-proposal.test.ts` | test | 233 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/live-views/__tests__/generate-live-view-with-pi.test.ts` | test | 468 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/live-views/__tests__/item-actions.test.ts` | test | 127 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/live-views/__tests__/onboarding-activation.test.ts` | test | 171 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/live-views/__tests__/onboarding-fallback-plan.test.ts` | test | 157 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/live-views/__tests__/onboarding-follow-up.test.ts` | test | 196 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/live-views/__tests__/onboarding-live-view.test.ts` | test | 621 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/live-views/__tests__/source-cadence.test.ts` | test | 131 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/live-views/__tests__/source-status.test.ts` | test | 78 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/live-views/__tests__/time-range.test.ts` | test | 57 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/live-views/canvas-layout.ts` | production | 387 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/live-views/constants.ts` | production | 5 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/live-views/freshness.ts` | production | 166 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/live-views/generate-live-view-with-pi.ts` | production | 596 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/live-views/item-actions.ts` | production | 99 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/live-views/onboarding-activation.ts` | production | 407 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/live-views/onboarding-fallback-plan.ts` | production | 248 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/live-views/onboarding-follow-up.ts` | production | 237 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/live-views/onboarding-goals.ts` | production | 77 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/live-views/onboarding-live-view.ts` | production | 865 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/live-views/source-cadence.ts` | production | 109 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/live-views/source-status.ts` | production | 71 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/live-views/time-range.ts` | production | 78 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/local-edition.ts` | production | 5 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/logging/__tests__/browser-log.test.ts` | test | 137 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/logging/browser-log.ts` | production | 251 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/mcp-registry.ts` | production | 310 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/model-metadata.test.ts` | test | 121 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/model-metadata.ts` | production | 159 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/notifications/actions.test.ts` | test | 113 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/notifications/actions.ts` | production | 425 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/notifications/app-server.test.ts` | test | 47 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/notifications/app-server.ts` | production | 29 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/notifications/meeting-join-execution.test.ts` | test | 52 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/notifications/meeting-join.ts` | production | 47 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/notifications/priority.test.ts` | test | 53 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/notifications/priority.ts` | production | 74 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/onboarding-connection-error.ts` | production | 27 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/onboarding-diagnostics.ts` | production | 23 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/onboarding-setup-request.ts` | production | 77 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/open-external-url.ts` | production | 25 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/owned-browser-ownership.ts` | production | 113 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/pi-extension-catalog.ts` | production | 313 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/pi/extract-document.ts` | production | 230 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/pipe-advisories.ts` | production | 77 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/pipe-chat-policy.ts` | production | 71 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/pipe-connections.test.ts` | test | 111 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/pipe-connections.ts` | production | 138 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/pipe-conversation.ts` | production | 170 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/pipe-errors.ts` | production | 224 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/pipe-execution-status.ts` | production | 117 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/pipe-install-receipt.test.ts` | test | 46 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/pipe-install-receipt.ts` | production | 37 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/pipe-ndjson-to-chat.ts` | production | 512 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/pipe-publisher.test.ts` | test | 52 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/pipe-publisher.ts` | production | 40 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/pipe-stop.ts` | production | 71 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/pipe-store-submission.ts` | production | 48 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/pipes/__tests__/authoring-prompt.test.ts` | test | 128 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/pipes/__tests__/create-task.test.ts` | test | 264 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/pipes/authoring-prompt.ts` | production | 215 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/pipes/create-task.ts` | production | 210 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/pipes/pipe-name.ts` | production | 9 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/privacy-processing.ts` | production | 5 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/query-client.ts` | production | 32 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/retired-enclave-models.ts` | production | 13 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/saf.ts` | production | 154 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/search-input-behavior.ts` | production | 14 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/search-result-navigation.test.ts` | test | 127 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/search-result-navigation.ts` | production | 102 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/search/__tests__/app-entities.test.ts` | test | 128 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/search/__tests__/result-facets.test.ts` | test | 95 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/search/app-entities.ts` | production | 124 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/search/result-facets.ts` | production | 82 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/semantic-context-mode.ts` | production | 26 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/settings-sections.test.ts` | test | 109 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/settings-sections.ts` | production | 110 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/settings/__tests__/capture-categories.test.ts` | test | 368 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/settings/__tests__/capture-filters.test.ts` | test | 626 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/settings/capture-categories.ts` | production | 319 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/settings/capture-filters.ts` | production | 613 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/shortcuts.ts` | production | 261 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/sidebar-pipes.ts` | production | 21 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/skills-registry.ts` | production | 173 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/source-citations.ts` | production | 784 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/stores/acp-boot-state.test.ts` | test | 101 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/stores/acp-boot-state.ts` | production | 108 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/stores/acp-session-config.test.ts` | test | 224 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/stores/acp-session-config.ts` | production | 332 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/stores/chat-store.ts` | production | 1357 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/stores/pi-event-router.ts` | production | 1261 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/summary-templates.ts` | production | 283 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/team-crypto.ts` | production | 158 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/timeline-deeplink.ts` | production | 59 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/timeline-navigation.ts` | production | 33 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/update-channel.test.ts` | test | 26 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/update-channel.ts` | production | 24 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/usage-allowance.ts` | production | 16 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils.ts` | production | 272 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/__tests__/html-sandbox.test.ts` | test | 256 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/__tests__/sidebar-nav-layout.test.ts` | test | 216 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/agent-appearance.test.ts` | test | 163 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/agent-appearance.ts` | production | 306 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/ai-agent-connection.test.ts` | test | 696 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/ai-agent-connection.ts` | production | 301 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/ai-endpoint-url.test.ts` | test | 32 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/ai-endpoint-url.ts` | production | 22 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/ai-model-list.test.ts` | test | 110 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/ai-model-list.ts` | production | 59 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/artifact-display.test.ts` | test | 85 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/artifact-display.ts` | production | 95 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/artifact-origin.test.ts` | test | 92 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/artifact-origin.ts` | production | 68 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/brain-search.test.ts` | test | 54 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/brain-search.ts` | production | 92 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/calendar.test.ts` | test | 454 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/calendar.ts` | production | 601 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/chat-sidebar-grouping.ts` | production | 505 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/chat-test-body.test.ts` | test | 175 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/chat-test-body.ts` | production | 89 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/chat-title.ts` | production | 111 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/chatgpt-agent.test.ts` | test | 24 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/chatgpt-agent.ts` | production | 82 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/clipboard-image.test.ts` | test | 77 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/clipboard-image.ts` | production | 56 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/connection-chip.test.ts` | test | 71 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/connection-chip.ts` | production | 60 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/connection-credentials.test.ts` | test | 56 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/connection-credentials.ts` | production | 44 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/deep-link-log.test.ts` | test | 33 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/deep-link-log.ts` | production | 17 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/font-size.test.ts` | test | 145 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/font-size.ts` | production | 39 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/gemini-agent.test.ts` | test | 36 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/gemini-agent.ts` | production | 34 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/generate-title-with-agent.ts` | production | 287 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/html-sandbox.test.ts` | test | 248 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/html-sandbox.ts` | production | 194 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/incognito-permission.test.ts` | test | 63 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/incognito-permission.ts` | production | 63 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/internal-session.ts` | production | 26 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/is-primary-window.ts` | production | 24 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/live-capture-state.test.ts` | test | 279 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/live-capture-state.ts` | production | 298 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/media-file-path.test.ts` | test | 350 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/media-file-path.ts` | production | 142 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/meeting-context.test.ts` | test | 242 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/meeting-context.ts` | production | 1072 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/meeting-format.test.ts` | test | 51 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/meeting-format.ts` | production | 141 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/meeting-state.test.ts` | test | 137 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/meeting-state.ts` | production | 96 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/meeting-summary-share.test.ts` | test | 173 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/meeting-summary-share.ts` | production | 295 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/memory-display.test.ts` | test | 132 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/memory-display.ts` | production | 290 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/model-label.ts` | production | 16 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/notification-toggle.test.ts` | test | 442 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/notification-toggle.ts` | production | 165 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/permission-flow.test.ts` | test | 80 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/permission-flow.ts` | production | 645 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/permission-requirements.ts` | production | 10 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/pick-pipe-agent.test.ts` | test | 76 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/pick-pipe-agent.ts` | production | 59 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/pipe-visibility.test.ts` | test | 77 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/pipe-visibility.ts` | production | 52 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/sanitize-tool-call-xml.test.ts` | test | 58 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/sanitize-tool-call-xml.ts` | production | 53 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/schedule-builder.test.ts` | test | 133 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/schedule-builder.ts` | production | 266 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/schedule-format.test.ts` | test | 167 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/schedule-format.ts` | production | 181 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/select-worktree-repository.test.ts` | test | 185 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/select-worktree-repository.ts` | production | 199 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/settings-deep-link.test.ts` | test | 24 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/settings-deep-link.ts` | production | 19 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/sidebar-nav-layout.ts` | production | 224 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/tauri.ts` | generated | 4127 | 文件头第5行 tauri-specta 生成声明 |
| `apps/screenpipe-app-tauri/lib/utils/validation.test.ts` | test | 313 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/utils/validation.ts` | production | 572 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/utils/window.ts` | production | 9 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/web-url.guard.test.ts` | test | 91 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/web-url.ts` | production | 38 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/workflows/agent-runner.ts` | production | 98 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/workflows/assistant-prompt.ts` | production | 40 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/workflows/assistant.test.ts` | test | 212 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/assistant.ts` | production | 63 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/workflows/catalog-loading.test.ts` | test | 15 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/cloud-processing.test.ts` | test | 52 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/cloud-processing.ts` | production | 43 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/workflows/confidential-verification.test.tsx` | test | 33 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/context.test.ts` | test | 49 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/context.ts` | production | 29 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/workflows/desktop-platform.ts` | production | 191 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/workflows/disk-storage.ts` | production | 221 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/workflows/document-actions.test.tsx` | test | 45 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/document-blocks.test.tsx` | test | 74 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/entry-preference.ts` | production | 16 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/workflows/feedback-learning.test.ts` | test | 52 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/guide-images.test.ts` | test | 66 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/guide-storage.test.ts` | test | 153 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/guide-video-adapter.test.ts` | test | 65 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/guide-video-edit.test.ts` | test | 98 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/guide-video-edit.ts` | production | 42 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/workflows/guide-video.test.tsx` | test | 346 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/guide-video.ts` | production | 117 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/workflows/guide.test.tsx` | test | 516 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/guides-adapter.test.ts` | test | 84 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/guides.ts` | production | 104 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/workflows/library.test.tsx` | test | 165 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/local-editor-parity.test.tsx` | test | 178 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/luna.ts` | production | 39 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/workflows/model-choice-events.test.ts` | test | 20 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/model-choice.test.tsx` | test | 44 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/model-choice.ts` | production | 41 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/workflows/model-preference.test.ts` | test | 48 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/model-provider.test.ts` | test | 123 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/model-provider.ts` | production | 80 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/workflows/navigation.test.ts` | test | 21 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/navigation.ts` | production | 15 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/workflows/notification.test.ts` | test | 39 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/notification.ts` | production | 68 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/workflows/original-screenshot.ts` | production | 23 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/workflows/rollout.ts` | production | 22 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/workflows/run-activity.test.ts` | test | 61 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/run-activity.ts` | production | 46 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/workflows/runtime.ts` | production | 143 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/workflows/scheduled-discovery.test.ts` | test | 285 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/scheduled-discovery.ts` | production | 284 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/workflows/screenshot-scroll.test.tsx` | test | 69 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/sop-images.test.tsx` | test | 45 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/source-screenshot.test.ts` | test | 82 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/source-screenshot.ts` | production | 120 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/workflows/video-chat.test.tsx` | test | 78 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/video-generation-chat.test.tsx` | test | 134 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/video-project.test.ts` | test | 46 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/video-project.ts` | production | 66 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/lib/workflows/video-render-tool.test.ts` | test | 63 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/workflow-document-exports.test.tsx` | test | 95 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/workflow-edits.test.ts` | test | 47 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/workflow-map-layout.test.ts` | test | 111 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/workflow-map.test.tsx` | test | 37 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/lib/workflows/workflow-walkthrough.test.tsx` | test | 198 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/next.config.mjs` | production | 50 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/postcss.config.mjs` | production | 8 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/scripts/build-frontend.js` | production | 270 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/scripts/build-frontend.test.js` | test | 113 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/build-production.ts` | production | 17 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/scripts/build_macos.sh` | production | 30 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/scripts/bun-test-files.ts` | test | 50 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/chat-stream-render-benchmark.tsx` | test | 297 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/content_copy.js` | production | 70 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/scripts/content_copy.test.ts` | test | 130 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/dev-frontend.ts` | production | 10 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/scripts/dev-web.test.ts` | test | 157 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/dev-web.ts` | production | 99 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/scripts/eval-activity-episode-retrieval.ts` | test | 86 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/eval-chart-fence.ts` | test | 290 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/eval-chat-sidebar-actions.mjs` | test | 107 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/eval-daily-summary-prompt.ts` | test | 243 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/eval-glm-compaction.ts` | test | 164 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/eval-pi-answer-recovery.ts` | test | 117 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/eval-pi-compaction.ts` | test | 47 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/eval-pi-extensions.ts` | test | 132 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/eval-private-ai.ts` | test | 39 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/eval-split-chat-composers.mjs` | test | 231 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/eval-workflow-assistant.ts` | test | 68 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/eval-workflow-discovery.ts` | test | 81 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/eval-workflow-evidence.ts` | test | 43 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/eval-workflow-guide.ts` | test | 119 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/eval-workflow-pipeline.ts` | test | 499 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/eval-workflow-quality.test.ts` | test | 53 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/eval-workflow-quality.ts` | test | 48 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/eval-workflow-video-edit.test.ts` | test | 6 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/eval-workflow-video-plans.ts` | test | 40 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/eval-workflow-workspace.ts` | test | 301 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/eval-workflows-context.ts` | test | 35 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/find_tools.js` | production | 81 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/scripts/find_tools.test.js` | test | 124 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/gen-skill-content.js` | production | 73 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/scripts/gen-skill-content.test.ts` | test | 93 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/i18n/__tests__/builtin-pipe-tokens.test.ts` | test | 181 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/i18n/collect.mjs` | production | 25 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/scripts/i18n/collect.test.ts` | test | 44 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/i18n/compiler.mjs` | production | 22 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/scripts/i18n/compiler.test.ts` | test | 26 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/i18n/config.mjs` | production | 24 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/scripts/i18n/local-catalog.mjs` | production | 37 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/scripts/i18n/local-catalog.test.ts` | test | 49 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/i18n/prepare.mjs` | production | 253 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/scripts/i18n/prepare.test.ts` | test | 306 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/i18n/release-snapshot.mjs` | production | 14 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/scripts/i18n/service.mjs` | production | 177 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/scripts/i18n/service.test.ts` | test | 140 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/i18n/validate.mjs` | production | 130 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/scripts/install-local-macos.test.ts` | test | 260 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/install-local-macos.ts` | production | 613 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/scripts/macos_bundle_sidecars.js` | production | 54 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/scripts/macos_bundle_sidecars.test.ts` | test | 57 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/native-build-lock.ps1` | production | 48 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/scripts/native-build-queue.test.ts` | test | 110 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/native-build-queue.ts` | production | 509 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/scripts/native_dependency_cache.js` | production | 201 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/scripts/native_dependency_cache.test.js` | test | 197 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/pre_build.js` | production | 1084 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/scripts/preview-shortcut-overlay.sh` | production | 107 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/scripts/preview-timeline.sh` | production | 119 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/scripts/preview-workflow-video.ts` | production | 31 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/scripts/probe-screen-recording-permission-state.sh` | production | 106 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/scripts/run-bun-tests.ts` | test | 26 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/setup_openblas.js` | production | 141 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/scripts/test-meeting-transcript-scroll.sh` | test | 41 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/test-shortcut-overlay.sh` | test | 41 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/test-timeline.sh` | test | 165 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/timeline-parity-export.ts` | production | 139 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/scripts/webdriver-transport.test.ts` | test | 55 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/workflow-timing-fixture.test.ts` | test | 52 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/scripts/workflow-timing-fixture.ts` | fixture-example | 45 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `apps/screenpipe-app-tauri/src-tauri/assets/extensions/__tests__/connection-gate.test.ts` | test | 155 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/src-tauri/assets/extensions/__tests__/context-usage.test.ts` | test | 204 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/src-tauri/assets/extensions/__tests__/live-views.test.ts` | test | 557 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/src-tauri/assets/extensions/__tests__/mcp-read.test.ts` | test | 39 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/src-tauri/assets/extensions/answer-recovery.ts` | production | 66 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/assets/extensions/connection-gate.ts` | production | 442 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/assets/extensions/context-usage.ts` | production | 396 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/assets/extensions/live-views.ts` | production | 744 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/assets/extensions/mcp-bridge.ts` | production | 322 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/assets/extensions/save-artifact.ts` | production | 148 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/assets/mcp/__tests__/fixed-date.cjs` | test | 20 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/src-tauri/assets/mcp/__tests__/screenpipe-tools.test.ts` | test | 308 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/src-tauri/build.rs` | production | 1357 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/c/bswap_shim.c` | production | 49 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/livetext-stress/build.rs` | test | 80 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/src-tauri/livetext-stress/src/bin/frame-scope.rs` | test | 338 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/src-tauri/livetext-stress/src/bin/interactive.rs` | test | 258 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/src-tauri/livetext-stress/src/bin/window-scope.rs` | test | 266 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/src-tauri/livetext-stress/src/main.rs` | test | 213 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/src-tauri/livetext-stress/swift/support.swift` | test | 134 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/src-tauri/livetext-stress/tests/stress.rs` | test | 53 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/src-tauri/sign-ssl.ps1` | production | 243 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/activity_history.rs` | production | 2473 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/agent_avatars.rs` | production | 399 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/agent_event_emitter.rs` | production | 157 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/app_panic.rs` | production | 57 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/audio_exclusions.rs` | production | 357 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/auth_session/apple.rs` | production | 237 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/auth_session/mod.rs` | production | 14 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/auth_token.rs` | production | 985 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/brain_views.rs` | production | 1135 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/browser_scripts/owned_browser_bridge.js` | production | 89 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/calendar.rs` | production | 491 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/calendar/reminders.rs` | production | 426 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/calendar/reminders/tests.rs` | test | 355 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/src-tauri/src/calendar/snapshots.rs` | production | 256 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/capture_session.rs` | production | 551 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/chat_control.rs` | production | 676 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/chatgpt_oauth.rs` | production | 975 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/coding_workspace.rs` | production | 309 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/commands.rs` | production | 4478 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/commands/native_actions.rs` | production | 1907 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/commands/overlay_anchor.rs` | production | 331 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/commands/starred_sessions.rs` | production | 444 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/config.rs` | production | 408 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/db_recovery_notifications.rs` | production | 336 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/db_relaunch.rs` | production | 253 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/db_self_heal.rs` | production | 19 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/deep_link.rs` | production | 134 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/dev_isolation.rs` | production | 241 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/diagnostic_logs.rs` | production | 1643 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/diagnostic_logs/storage.rs` | production | 347 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/disk_pressure_notifications.rs` | production | 421 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/disk_usage.rs` | production | 970 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/dock_menu.rs` | production | 171 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/e2e/commands.rs` | test | 1069 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/src-tauri/src/e2e/mod.rs` | test | 12 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/src-tauri/src/e2e/seeds.rs` | test | 892 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/src-tauri/src/engine_events.rs` | production | 142 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/engine_events/audio_device.rs` | production | 238 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/engine_events/audio_health.rs` | production | 152 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/engine_events/permission.rs` | production | 118 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/engine_events/power.rs` | production | 247 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/events.rs` | production | 213 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/feedback_redact.rs` | production | 105 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/first_run_summary.rs` | production | 508 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/focus_handoff.rs` | production | 77 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/google_calendar.rs` | production | 365 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/grokbot.rs` | production | 274 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/hardware.rs` | production | 73 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/headless.rs` | production | 276 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/health.rs` | production | 4373 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/icons.rs` | production | 1229 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/ics_calendar.rs` | production | 396 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/linux_webkit_env.rs` | production | 63 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/livetext.rs` | production | 491 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/livetext_ffi.rs` | production | 73 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/local_edition.rs` | production | 6 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/localization.rs` | production | 324 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/log_files.rs` | production | 375 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/main.rs` | production | 2217 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/manual_handoff.rs` | production | 175 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/manual_handoff/kernel_signature.rs` | production | 256 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/manual_handoff/macos.rs` | production | 769 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/manual_handoff/signing.rs` | production | 396 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/media_commands.rs` | production | 293 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/meeting_export.rs` | production | 257 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/meeting_live_notes.rs` | production | 903 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/meeting_stall_notifications.rs` | production | 117 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/monitor_events.rs` | production | 256 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/native_notification.rs` | production | 95 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/native_overlay_win.rs` | production | 473 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/native_shortcut_reminder.rs` | production | 269 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/native_timeline.rs` | production | 736 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/notifications/client.rs` | production | 222 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/notifications/gate.rs` | production | 990 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/notifications/mod.rs` | production | 13 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/notifications/rewrite.rs` | production | 227 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/notifications/routes.rs` | production | 1090 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/notifications/store.rs` | production | 437 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/notifications/workflow.rs` | production | 436 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/oauth.rs` | production | 1205 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/overlay_health.rs` | production | 1682 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/owned_browser.rs` | production | 2723 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/owned_browser_cookies.rs` | production | 1405 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/owned_browser_transport.rs` | production | 318 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/permissions.rs` | production | 1667 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/pi.rs` | production | 10689 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/pi_command_queue.rs` | production | 2892 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/port_conflict.rs` | production | 650 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/power_awake.rs` | production | 9 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/process_exit.rs` | production | 1060 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/provider_automations.rs` | production | 1029 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/recording.rs` | production | 2014 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/recording/authorized_start.rs` | production | 414 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/recording/db_wedge.rs` | production | 472 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/recording/recovery_log.rs` | production | 145 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/recording/retry.rs` | production | 380 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/recording/server_shutdown.rs` | production | 84 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/retention.rs` | production | 169 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/safe_icon.rs` | production | 53 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/search_only.rs` | production | 766 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/secrets.rs` | production | 28 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/server.rs` | production | 1379 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/server_core.rs` | production | 1882 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/shortcuts.rs` | production | 492 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/skills.rs` | production | 1387 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/space_monitor.rs` | production | 111 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/specta_bindings.rs` | production | 202 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/staged_update.rs` | production | 610 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/stale_tier.rs` | production | 484 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/storage_migration.rs` | production | 1249 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/store.rs` | production | 6058 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/suggestions.rs` | production | 1451 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/tray.rs` | production | 2563 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/update_diagnostics.rs` | production | 68 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/update_restart.rs` | production | 91 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/updates.rs` | production | 2761 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/vault.rs` | production | 121 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/viewer.rs` | production | 595 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/voice_training.rs` | production | 249 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/web_base.rs` | production | 61 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/whisper_vulkan_tests.rs` | test | 30 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/src-tauri/src/window/capture_protection.rs` | production | 196 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/window/content_process.rs` | production | 226 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/window/first_responder.rs` | production | 113 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/window/focus.rs` | production | 361 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/window/gesture.rs` | production | 526 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/window/mod.rs` | production | 466 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/window/panel.rs` | production | 124 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/window/renderer_watchdog.rs` | production | 592 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/window/show.rs` | production | 2187 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/window/util.rs` | production | 62 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/windows_ca_bundle.rs` | production | 146 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/windows_crash_dump.rs` | production | 187 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/windows_overlay.rs` | production | 378 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/windows_process_diagnostics.rs` | production | 441 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/windows_webview_env.rs` | production | 238 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/workflow_video.rs` | production | 264 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/workflow_video_cli.rs` | production | 47 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/workflows_depth_evals.rs` | test | 227 | workflows_runtime.rs:1180-1182 cfg(test) 引入，合成断言 |
| `apps/screenpipe-app-tauri/src-tauri/src/workflows_media.rs` | production | 162 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/src/workflows_runtime.rs` | production | 1885 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/swift/UILocalization.swift` | production | 81 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/swift/livetext_bridge.swift` | production | 899 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/swift/meeting_transcript_scroll_tests.swift` | test | 171 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/src-tauri/swift/notification_panel.swift` | production | 2030 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/swift/shortcut_reminder.swift` | production | 4221 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/swift/shortcut_reminder_preview.swift` | production | 152 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/swift/shortcut_reminder_render.swift` | production | 220 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/swift/shortcut_reminder_tests.swift` | test | 698 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/src-tauri/swift/timeline/TimelineAPI.swift` | production | 679 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/swift/timeline/TimelineAudioPlayer.swift` | production | 215 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/swift/timeline/TimelineCore.swift` | production | 1811 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/swift/timeline/TimelineIcons.swift` | production | 186 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/swift/timeline/TimelineLiveText.swift` | production | 216 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/swift/timeline/TimelineModels.swift` | production | 455 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/swift/timeline/TimelinePanels.swift` | production | 440 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/swift/timeline/TimelineScrubberView.swift` | production | 358 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/swift/timeline/TimelineTheme.swift` | production | 131 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/swift/timeline/TimelineViewModel.swift` | production | 1675 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/swift/timeline/TimelineViews.swift` | production | 1353 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/swift/timeline/TimelineWindow.swift` | production | 1414 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/swift/timeline_deletion_tests.swift` | test | 177 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/src-tauri/swift/timeline_ffi_tests.c` | test | 105 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/src-tauri/swift/timeline_interaction_tests.swift` | test | 1205 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/src-tauri/swift/timeline_media_tests.swift` | test | 205 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/src-tauri/swift/timeline_parity_tests.swift` | test | 141 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/src-tauri/swift/timeline_performance_tests.swift` | test | 228 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/src-tauri/swift/timeline_preview.swift` | production | 292 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/swift/timeline_render_tests.swift` | test | 1199 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/src-tauri/swift/timeline_stream_tests.swift` | test | 75 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/src-tauri/swift/timeline_tests.swift` | test | 1362 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/src-tauri/tests/shutdown_tasks.rs` | test | 84 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/src-tauri/wer-dump-helper/src/lib.rs` | production | 200 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/src-tauri/windows/hooks.nsh` | production | 943 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/tailwind.config.ts` | production | 260 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/types/css-modules.d.ts` | production | 7 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-app-tauri/vitest.config.ts` | test | 57 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-app-tauri/vitest.setup.ts` | test | 68 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-workflows-web/app/enterprise-preview/page.tsx` | production | 27 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-workflows-web/app/globals.css` | production | 12 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-workflows-web/app/layout.tsx` | production | 16 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-workflows-web/app/localization-provider.tsx` | production | 14 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-workflows-web/app/page.tsx` | production | 8 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-workflows-web/app/preview/page.tsx` | production | 70 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-workflows-web/app/workflows-client.tsx` | production | 19 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-workflows-web/next.config.mjs` | production | 15 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-workflows-web/scripts/build.js` | production | 12 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-workflows-web/scripts/check-workflow-timing-browser.cjs` | production | 94 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `apps/screenpipe-workflows-web/scripts/eval-cloud-workflow-editing.mjs` | test | 84 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-workflows-web/scripts/eval-library-editor.cjs` | test | 83 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-workflows-web/scripts/eval-schedule-toggle.mjs` | test | 57 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-workflows-web/scripts/eval-sop-chat.cjs` | test | 57 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-workflows-web/scripts/eval-sop-inline-editor.cjs` | test | 304 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-workflows-web/scripts/eval-source-preview.cjs` | test | 28 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-workflows-web/scripts/eval-source-review.cjs` | test | 38 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-workflows-web/scripts/eval-step-controls.cjs` | test | 148 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-workflows-web/scripts/eval-video-chat.cjs` | test | 79 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-workflows-web/scripts/eval-workflow-block-types.cjs` | test | 70 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-workflows-web/scripts/eval-workflow-editor.cjs` | test | 344 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-workflows-web/scripts/eval-workflow-notifications.ts` | test | 93 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-workflows-web/scripts/eval-workflow-rich-text.cjs` | test | 54 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `apps/screenpipe-workflows-web/scripts/eval-workflow-storage.cjs` | test | 42 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-a11y/examples/linux_debug.rs` | fixture-example | 248 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-a11y/examples/linux_deep.rs` | fixture-example | 165 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-a11y/examples/linux_e2e.rs` | fixture-example | 109 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-a11y/examples/linux_test.rs` | fixture-example | 69 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-a11y/examples/macos_ax_fixture.swift` | fixture-example | 33 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-a11y/examples/macos_axbatch_bench.rs` | fixture-example | 180 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-a11y/examples/macos_walk_bench.rs` | fixture-example | 157 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-a11y/examples/macos_weburl_probe.rs` | fixture-example | 165 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-a11y/examples/semantic_capture_probe.rs` | fixture-example | 200 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-a11y/examples/windows_probe_harness.rs` | fixture-example | 139 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-a11y/src/activity_feed.rs` | production | 248 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/budget.rs` | production | 342 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/capture_diagnostics.rs` | production | 83 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/config.rs` | production | 608 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/events.rs` | production | 1081 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/incognito/linux.rs` | production | 42 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/incognito/macos.rs` | production | 467 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/incognito/mod.rs` | production | 236 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/incognito/titles.rs` | production | 346 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/incognito/windows.rs` | production | 43 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/lib.rs` | production | 117 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/platform/linux.rs` | production | 1762 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/platform/macos.rs` | production | 3947 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/platform/macos/clipboard_delivery.rs` | production | 304 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/platform/macos/input_focus.rs` | production | 103 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/platform/macos/text_buffer.rs` | production | 244 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/platform/macos_click_attribution_e2e.rs` | test | 1082 | macos.rs:3313-3315 cfg(test) 引入；文件头实机回归测试 |
| `crates/screenpipe-a11y/src/platform/macos_click_attribution_eval.rs` | test | 1088 | macos.rs:3317-3319 cfg(test) 引入；文件头100例评分 harness |
| `crates/screenpipe-a11y/src/platform/mod.rs` | production | 131 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/platform/retained_tree.rs` | production | 843 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/platform/windows.rs` | production | 2890 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/platform/windows_uia.rs` | production | 3326 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/platform/windows_uia_tests.rs` | test | 1103 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-a11y/src/scroll.rs` | production | 593 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/tree/app_version.rs` | production | 136 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/tree/cache.rs` | production | 247 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/tree/electron_docs.rs` | production | 807 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/tree/enhanced_mode_cache.rs` | production | 364 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/tree/linux.rs` | production | 1587 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/tree/linux_lines.rs` | production | 304 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/tree/macos.rs` | production | 3775 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/tree/macos_lines.rs` | production | 555 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/tree/mod.rs` | production | 1518 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/tree/windows.rs` | production | 2203 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/tree/windows_lines.rs` | production | 125 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/src/url_filter.rs` | production | 699 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-a11y/tests/e2e_obsidian.rs` | test | 257 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-a11y/tests/e2e_tree_walker.rs` | test | 582 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio-eval/build.rs` | test | 20 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio-eval/evals/download_librispeech.sh` | test | 54 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio-eval/evals/download_voxconverse.sh` | test | 83 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio-eval/src/bin/compose_fixture.rs` | test | 57 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio-eval/src/bin/eval_diarization.rs` | test | 196 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio-eval/src/bin/eval_transcription.rs` | test | 427 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio-eval/src/bin/pipeline_replay.rs` | test | 732 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio-eval/src/bin/screenpipe_fixtures.rs` | test | 392 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio-eval/src/compose.rs` | test | 518 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio-eval/src/der.rs` | test | 641 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio-eval/src/lib.rs` | test | 25 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio-eval/src/librispeech.rs` | test | 191 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio-eval/src/rttm.rs` | test | 149 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio-eval/src/wer.rs` | test | 248 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/build.rs` | production | 191 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/examples/bench_engines.rs` | fixture-example | 342 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-audio/examples/bench_parakeet.rs` | fixture-example | 173 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-audio/examples/bench_quality.rs` | fixture-example | 443 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-audio/examples/bench_quality2.rs` | fixture-example | 729 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-audio/examples/bt_reopen_probe.rs` | fixture-example | 215 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-audio/examples/coreaudio_tap_signal_probe.rs` | fixture-example | 123 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-audio/examples/coreaudio_tap_stage_probe.rs` | fixture-example | 237 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-audio/examples/exclusion_probe.rs` | fixture-example | 124 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-audio/examples/meeting_input_probe.rs` | fixture-example | 232 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-audio/examples/meeting_tap_probe.rs` | fixture-example | 184 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-audio/examples/parakeet_bench.rs` | fixture-example | 146 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-audio/examples/race_repro.rs` | fixture-example | 100 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-audio/examples/screenpipe-audio.rs` | fixture-example | 89 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-audio/examples/transport_probe.rs` | fixture-example | 66 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-audio/examples/wer_battle_test.rs` | fixture-example | 203 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-audio/scripts/gen_wer_corpus.sh` | production | 58 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/audio_manager/builder.rs` | production | 386 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/audio_manager/device_monitor.rs` | production | 3551 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/audio_manager/manager.rs` | production | 4050 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/audio_manager/meeting_piggyback.rs` | production | 2755 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/audio_manager/mod.rs` | production | 20 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/audio_manager/piggyback_listeners.rs` | production | 268 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/audio_manager/reconciliation.rs` | production | 3166 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/audio_manager/windows_output_follow.rs` | production | 1006 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/audio_manager/write_retry.rs` | production | 109 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/core/aec.rs` | production | 360 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/core/device.rs` | production | 2143 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/core/device_detection.rs` | production | 426 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/core/e2e_ghost_word_silent_room.rs` | production | 219 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/core/engine.rs` | production | 186 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/core/meeting_audio/macos.rs` | production | 337 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/core/meeting_audio/mod.rs` | production | 73 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/core/meeting_audio/null.rs` | production | 27 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/core/meeting_audio/windows.rs` | production | 233 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/core/mod.rs` | production | 132 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/core/process_tap/counters.rs` | production | 85 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/core/process_tap/macos.rs` | production | 1761 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/core/process_tap/mod.rs` | production | 34 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/core/process_tap/null.rs` | production | 38 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/core/process_tap/windows.rs` | production | 1307 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/core/pulse.rs` | production | 471 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/core/run_record_and_transcribe.rs` | production | 1613 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/core/sck_output_watchdog.rs` | production | 388 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/core/source_buffer.rs` | production | 392 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/core/stream.rs` | production | 1304 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/core/vpio_process.rs` | production | 541 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/device/device_manager.rs` | production | 633 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/device/mod.rs` | production | 6 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/device/vpio_health.rs` | production | 231 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/idle_detector.rs` | production | 148 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/lib.rs` | production | 189 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/meeting_detector.rs` | production | 368 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/meeting_processes.rs` | production | 1040 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/meeting_streaming/config.rs` | production | 227 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/meeting_streaming/controller.rs` | production | 1528 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/meeting_streaming/events.rs` | production | 240 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/meeting_streaming/mod.rs` | production | 15 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/meeting_streaming/selected_engine.rs` | production | 550 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/metrics.rs` | production | 480 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/models/download.rs` | production | 712 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/models/mod.rs` | production | 7 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/segmentation/mod.rs` | production | 1 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/segmentation/segmentation_manager.rs` | production | 217 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/speaker/embedding.rs` | production | 216 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/speaker/embedding_manager.rs` | production | 402 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/speaker/identify_gate.rs` | production | 171 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/speaker/mod.rs` | production | 387 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/speaker/models.rs` | production | 204 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/speaker/prepare_segments.rs` | production | 180 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/speaker/segment.rs` | production | 527 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/transcription/diarization.rs` | production | 32 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/transcription/engine.rs` | production | 1482 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/transcription/handle_new_transcript.rs` | production | 507 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/transcription/mod.rs` | production | 58 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/transcription/openai_compatible/batch.rs` | production | 770 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/transcription/openai_compatible/mod.rs` | production | 5 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/transcription/parakeet_windows.rs` | production | 241 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/transcription/stt.rs` | production | 412 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/transcription/text_utils.rs` | production | 40 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/transcription/transcription_result.rs` | production | 629 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/transcription/whisper/batch.rs` | production | 229 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/transcription/whisper/detect_language.rs` | production | 102 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/transcription/whisper/mod.rs` | production | 4 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/transcription/whisper/model.rs` | production | 90 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/utils/audio/convert.rs` | production | 118 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/utils/audio/mod.rs` | production | 13 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/utils/audio/music_detection.rs` | production | 325 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/utils/audio/normalization.rs` | production | 35 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/utils/audio/pcm_decode.rs` | production | 91 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/utils/audio/resample.rs` | production | 318 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/utils/audio/spectral_subtraction.rs` | production | 60 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/utils/ffmpeg.rs` | production | 474 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/utils/mod.rs` | production | 6 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/utils/ort_watchdog.rs` | production | 129 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/vad/mod.rs` | production | 93 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/vad/silero.rs` | production | 251 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/src/vad/webrtc.rs` | production | 65 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-audio/tests/accuracy_test.rs` | test | 180 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/audio_pipeline_benchmark/audio_fixtures.rs` | test | 243 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/audio_pipeline_benchmark/cross_device_benchmark.rs` | test | 256 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/audio_pipeline_benchmark/ground_truth.rs` | test | 202 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/audio_pipeline_benchmark/main.rs` | test | 52 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/audio_pipeline_benchmark/meeting_benchmark.rs` | test | 470 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/audio_pipeline_benchmark/metrics.rs` | test | 331 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/audio_pipeline_benchmark/pipeline_benchmark.rs` | test | 449 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/audio_pipeline_benchmark/quality_regression.rs` | test | 370 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/audio_pipeline_benchmark/smart_mode_benchmark.rs` | test | 392 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/audio_pipeline_benchmark/vad_benchmark.rs` | test | 842 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/batch_deferral_test.rs` | test | 415 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/bluetooth_gap_hallucination_test.rs` | test | 225 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/channel_lag_test.rs` | test | 151 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/continuous_recall_stress_test.rs` | test | 531 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/continuous_recall_test.rs` | test | 372 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/core_tests.rs` | test | 446 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/dedup_benchmark/fixtures.rs` | test | 432 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/dedup_benchmark/integration.rs` | test | 466 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/dedup_benchmark/main.rs` | test | 46 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/dedup_benchmark/metrics.rs` | test | 469 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/dedup_benchmark/scenarios.rs` | test | 614 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/dedup_benchmark/simulation.rs` | test | 588 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/hf_tls_test.rs` | test | 117 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/music_detection_real.rs` | test | 168 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/onnx_model_test.rs` | test | 185 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/overlap_dedup_test.rs` | test | 534 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/speaker_identification.rs` | test | 222 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/speaker_identity_gate_real_audio_test.rs` | test | 334 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/speaker_identity_gate_test.rs` | test | 420 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/vad_frame_continuity_test.rs` | test | 281 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-audio/tests/vad_min_speech_ratio_gate_test.rs` | test | 53 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-capture/examples/ocr_gate_ab.rs` | fixture-example | 873 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-capture/src/lib.rs` | production | 26 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-capture/src/ocr_gate.rs` | production | 225 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-capture/src/paired_capture.rs` | production | 2561 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-capture/src/tree_walker_worker.rs` | production | 1235 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-config/src/defaults.rs` | production | 678 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-config/src/lib.rs` | production | 34 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-config/src/persistence.rs` | production | 98 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-config/src/recording.rs` | production | 1709 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-config/src/screen_lock.rs` | production | 85 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/calendar.rs` | production | 406 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/calendar_windows.rs` | production | 291 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connection_state.rs` | production | 161 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/airtable.rs` | production | 72 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/asana.rs` | production | 68 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/bee.rs` | production | 468 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/bitrix24.rs` | production | 88 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/brex.rs` | production | 63 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/browser/bridge.rs` | production | 389 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/browser/mod.rs` | production | 284 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/browser/owned.rs` | production | 460 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/browser/user.rs` | production | 82 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/calcom.rs` | production | 99 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/calendly.rs` | production | 82 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/claude_code.rs` | production | 153 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/clickup.rs` | production | 64 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/codex.rs` | production | 162 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/confluence.rs` | production | 82 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/discord.rs` | production | 49 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/email.rs` | production | 112 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/financialsense.rs` | production | 80 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/fireflies.rs` | production | 82 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/github_issues.rs` | production | 108 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/glean.rs` | production | 87 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/google_calendar.rs` | production | 94 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/google_docs.rs` | production | 186 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/granola.rs` | production | 63 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/hermes.rs` | production | 79 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/hubspot.rs` | production | 113 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/imap.rs` | production | 805 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/intercom.rs` | production | 65 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/jira.rs` | production | 114 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/lexi.rs` | production | 432 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/limitless.rs` | production | 64 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/linear.rs` | production | 75 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/logseq.rs` | production | 50 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/loops.rs` | production | 72 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/make.rs` | production | 49 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/microsoft365.rs` | production | 136 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/mochi.rs` | production | 73 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/mod.rs` | production | 1676 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/monday.rs` | production | 69 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/n8n.rs` | production | 49 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/notion.rs` | production | 72 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/ntfy.rs` | production | 50 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/obsidian.rs` | production | 88 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/obsidian_memories.rs` | production | 271 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/odoo.rs` | production | 172 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/openclaw.rs` | production | 65 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/otter.rs` | production | 73 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/outlook_email.rs` | production | 186 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/perplexity.rs` | production | 64 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/pipedrive.rs` | production | 75 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/pocket.rs` | production | 90 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/posthog.rs` | production | 94 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/pushover.rs` | production | 59 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/quickbooks.rs` | production | 104 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/readwise.rs` | production | 64 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/resend.rs` | production | 69 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/salesforce.rs` | production | 73 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/sentry.rs` | production | 76 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/slack.rs` | production | 158 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/stripe.rs` | production | 77 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/supabase.rs` | production | 115 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/teams.rs` | production | 133 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/telegram.rs` | production | 137 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/todoist.rs` | production | 64 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/toggl.rs` | production | 64 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/trello.rs` | production | 107 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/vercel.rs` | production | 84 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/whatsapp.rs` | production | 71 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/workflowy.rs` | production | 77 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/zapier.rs` | production | 49 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/zendesk.rs` | production | 153 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/connections/zoom.rs` | production | 132 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/ics_calendar.rs` | production | 592 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/lib.rs` | production | 95 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/mcp_servers.rs` | production | 2895 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/mdns.rs` | production | 197 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/oauth.rs` | production | 2492 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/oauth_refresh_scheduler.rs` | production | 759 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/unstructured_ocr.rs` | production | 112 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/whatsapp/gateway.mjs` | production | 402 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-connect/src/whatsapp/mod.rs` | production | 790 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/assets/acp/screenpipe-tools.mjs` | production | 1394 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/assets/extensions/chat-control.test.ts` | test | 136 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-core/assets/extensions/chat-control.ts` | production | 253 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/assets/extensions/context-pruning.ts` | production | 324 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/assets/extensions/lib/glm-protocol.ts` | production | 357 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/assets/extensions/lib/tinfoil-transport.ts` | production | 136 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/assets/extensions/mcp-bridge.ts` | production | 290 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/assets/extensions/orphan-guard.ts` | production | 55 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/assets/extensions/register-artifact.ts` | production | 146 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/assets/extensions/screenpipe-permissions.test.ts` | test | 383 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-core/assets/extensions/screenpipe-permissions.ts` | production | 872 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/assets/extensions/self-improvement.test.ts` | test | 145 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-core/assets/extensions/self-improvement.ts` | production | 225 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/assets/extensions/skill-learning.test.ts` | test | 223 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-core/assets/extensions/skill-learning.ts` | production | 204 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/assets/extensions/structured-output.ts` | production | 251 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/assets/extensions/sub-agent.test.ts` | test | 88 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-core/assets/extensions/sub-agent.ts` | production | 202 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/assets/extensions/tinfoil.ts` | production | 84 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/assets/extensions/workflow-workspace.test.ts` | test | 239 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-core/assets/extensions/workflow-workspace.ts` | production | 146 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/assets/pi-context-compaction.test.ts` | test | 377 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-core/assets/pi-transport-cause.test.ts` | test | 103 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-core/benches/voice_trigger_sql.py` | test | 95 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-core/examples/cron.rs` | fixture-example | 10 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-core/examples/patch_pi_compaction.rs` | fixture-example | 11 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-core/examples/pi-settings-migrate.rs` | fixture-example | 18 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-core/examples/probe_accessibility.rs` | fixture-example | 113 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-core/examples/probe_screen_recording.rs` | fixture-example | 21 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-core/src/actions.rs` | production | 1 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/agents/acp/executor.rs` | production | 534 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/agents/acp/extensions.rs` | production | 570 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/agents/acp/mod.rs` | production | 79 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/agents/acp/runtime.rs` | production | 7417 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/agents/acp/schedule_extension.rs` | production | 195 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/agents/acp/steering_extension.rs` | production | 137 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/agents/bash_env.rs` | production | 439 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/agents/chat_control.rs` | production | 2134 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/agents/chat_destination.rs` | production | 184 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/agents/cli_runtime.rs` | production | 828 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/agents/mod.rs` | production | 235 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/agents/pi.rs` | production | 6059 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/agents/pi_compaction.rs` | production | 241 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/agents/worktree.rs` | production | 1241 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/display_topology.rs` | production | 277 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/ffmpeg.rs` | production | 706 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/health_diagnostics.rs` | production | 974 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/language.rs` | production | 455 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/lib.rs` | production | 70 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/memories/external_sync.rs` | production | 1069 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/memories/mod.rs` | production | 10 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/no_window.rs` | production | 101 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/paths.rs` | production | 346 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/permissions.rs` | production | 523 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/pii_removal.rs` | production | 1249 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/pipes/agent_fallback.rs` | production | 695 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/pipes/builtin_migrations.rs` | production | 1869 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/pipes/connection_triggers.rs` | production | 2531 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/pipes/connection_triggers/voice.rs` | production | 636 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/pipes/connections.rs` | production | 31 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/pipes/favorites.rs` | production | 251 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/pipes/mcp_access.rs` | production | 73 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/pipes/mod.rs` | production | 15218 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/pipes/permissions.rs` | production | 1085 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/pipes/trajectory.rs` | production | 240 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/starter_skills.rs` | production | 517 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/strings.rs` | production | 99 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/thread_priority.rs` | production | 164 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/video.rs` | production | 265 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/window_pattern.rs` | production | 397 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/workflow_video.rs` | production | 375 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/workflows/evidence.rs` | production | 458 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/workflows/mod.rs` | production | 1814 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/workflows/model_choice.rs` | production | 108 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/workflows/pipeline.rs` | production | 253 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/workflows/timing.rs` | production | 184 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/src/workflows/workspace.rs` | production | 830 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-core/tests/no_console_flash.rs` | test | 321 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-core/tests/profile_memory_prompt.rs` | test | 36 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-core/tests/workflow_media_storage.rs` | test | 35 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-cpu-features/src/lib.rs` | production | 84 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/benches/db_benchmarks.rs` | test | 114 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/benches/new_db_benchmark.rs` | test | 51 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/benches/search_accuracy.rs` | test | 276 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/examples/migration_element_probe.rs` | fixture-example | 116 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-db/src/bin/screenpipe-storage.rs` | production | 28 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/cancellable_query.rs` | production | 422 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/db/accessibility.rs` | production | 680 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/db/activity_ledger.rs` | production | 1137 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/db/audio.rs` | production | 1054 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/db/display_layout.rs` | production | 47 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/db/elements.rs` | production | 843 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/db/feedback.rs` | production | 301 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/db/frames.rs` | production | 1588 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/db/maintenance.rs` | production | 2492 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/db/meetings.rs` | production | 1715 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/db/memories.rs` | production | 506 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/db/mod.rs` | production | 506 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/db/outputs.rs` | production | 554 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/db/planner_stats_tests.rs` | test | 683 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/src/db/privacy_exports.rs` | production | 857 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/db/privacy_release.rs` | production | 1302 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/db/search.rs` | production | 2518 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/db/semantic.rs` | production | 1402 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/db/setup.rs` | production | 1612 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/db/source_identity.rs` | production | 233 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/db/speakers.rs` | production | 1526 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/db/starred.rs` | production | 274 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/db/tags.rs` | production | 210 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/db/tests.rs` | test | 757 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/src/db/text_positions.rs` | production | 384 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/db/truncation_tests.rs` | test | 12 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/src/db/write_ops.rs` | production | 369 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/failpoint_vfs.rs` | test | 870 | lib.rs:32-33 cfg(test)；文件头 test-only VFS |
| `crates/screenpipe-db/src/lib.rs` | production | 86 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20240703111257_screenpipe.sql` | production | 43 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20240715121444_indexes.sql` | production | 11 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20240716120000_add_fields_to_ocr_text.sql` | production | 13 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20240716120001_update_ocr_text_table.sql` | production | 17 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20240716120002_snake_case.sql` | production | 3 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20240716120003_add_timestampt_to_audio_chunks.sql` | production | 6 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20240716120004_app_name.sql` | production | 4 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20240805120005_V2_create_inverted_index_table.sql` | production | 23 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20240808120006_V2_add_transcription_engine.sql` | production | 5 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20240808120007_V2_add_friends_request_table.sql` | production | 12 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20240808120008_V2_remove_fields.sql` | production | 7 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20240808120009_remove_columns_from_ocr_text.sql` | production | 28 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20240808120010_create_unique_index_on_chunked_text_index.sql` | production | 2 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20240811010614_add_fields_to_friend_wearable_requests.sql` | production | 5 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20240812202755_add_is_successful_to_friend_wearable_requests.sql` | production | 3 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20240812205501_add_fts_index.sql` | production | 23 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20240815201445_add_window_name_to_ocr_text.sql` | production | 3 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20240815214646_remove_app_name_from_frames.sql` | production | 2 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20240815215557_add_focused_to_ocr_text.sql` | production | 2 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20240821074222_create_tags.sql` | production | 30 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20240917213422_add_device_info_to_audio_transcriptions.sql` | production | 6 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20241024181218_add_device_name_to_chunks.sql` | production | 1 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20241103222151_timeline_indexes.sql` | production | 9 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20241106031800_create_ui_monitoring.sql` | production | 27 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20241108202826_create_speaker_table.sql` | production | 17 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20241127172038_create_speaker_id_col_final.sql` | production | 11 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20241127220428_add_hallucination_column.sql` | production | 1 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20241204191424_fts.sql` | production | 125 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20241207202831_add_speaker_id_to_fts.sql` | production | 38 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20241210111055_add_fts_update_delete_triggers.sql` | production | 55 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20241210205142_fix_audio_transcriptions.sql` | production | 90 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20241213220649_create_segment_start_time_and_end_time_columns.sql` | production | 67 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20250117134500_create_ocr_text_embeddings.sql` | production | 8 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20250117180530_add_frame_names.sql` | production | 15 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20250130101751_add_text_length_columns.sql` | production | 11 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20250131000000_add_cloud_sync_columns.sql` | production | 45 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20250131232938_add_device_name_to_frame.sql` | production | 2 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20250202000000_add_accessibility_and_input_tables.sql` | production | 154 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20250219212616_add-browser_url-column.sql` | production | 2 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20250223204844_browser_url_fts_and_move_window_app_to_frames.sql` | production | 84 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260126200000_dedupe_audio_transcriptions.sql` | production | 47 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260206200000_add_fps_to_video_chunks.sql` | production | 3 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260207000000_index_video_chunks_device_name.sql` | production | 11 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260207100000_backfill_fps_defaults.sql` | production | 4 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260209000000_drop_unused_sync_indexes.sql` | production | 21 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260209000001_deferred_fts_indexing.sql` | production | 40 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260210000000_speaker_centroid.sql` | production | 5 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260210100000_fix_orphaned_speaker_transcriptions.sql` | production | 11 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260210200000_reset_fts_progress_for_backfill.sql` | production | 12 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260213000000_create_pipe_executions.sql` | production | 29 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260218000000_add_accessibility_fts_progress.sql` | production | 7 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260220000000_event_driven_capture.sql` | production | 121 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260221000000_fix_missing_frame_columns.sql` | production | 6 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260224000000_restore_fts_triggers.sql` | production | 57 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260225000000_create_meetings.sql` | production | 13 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260301000000_create_elements_table.sql` | production | 60 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260301100000_fts_external_content.sql` | production | 99 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260301200000_drop_ui_monitoring.sql` | production | 16 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260306000000_delete_empty_transcriptions.sql` | production | 5 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260309000000_add_cloud_blob_id.sql` | production | 13 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260310000000_create_memories.sql` | production | 48 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260311000000_drop_unused_tables.sql` | production | 15 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260312000000_consolidate_search_to_frames_full_text.sql` | production | 131 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260312000001_drop_dead_fts_tables.sql` | production | 20 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260312000002_drop_accessibility_tags.sql` | production | 7 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260315000000_add_frame_id_to_memories.sql` | production | 3 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260316000000_add_elements_activity_summary_index.sql` | production | 11 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260317000000_add_elements_automation_props.sql` | production | 3 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260318000000_add_elements_ref_frame_id.sql` | production | 4 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260319000000_add_sync_id_indexes.sql` | production | 12 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260320000000_add_note_to_meetings.sql` | production | 1 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260324000000_drop_ocr_text_delete_trigger.sql` | production | 10 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260326000000_add_session_path_to_pipe_executions.sql` | production | 2 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260411000000_add_elements_ref_frame_id_index.sql` | production | 26 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260415000000_frames_fts_external_content.sql` | production | 125 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260423000000_add_speaker_id_indexes.sql` | production | 37 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260429000000_add_evicted_at_to_chunks.sql` | production | 9 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260501000000_add_redacted_columns.sql` | production | 68 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260502000000_add_elements_on_screen.sql` | production | 24 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260503000000_add_frames_image_redacted.sql` | production | 34 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260504120000_add_document_path_column.sql` | production | 6 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260506120000_add_memories_sync_columns.sql` | production | 16 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260507000000_drop_redaction_duplicate_columns.sql` | production | 44 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260514000000_create_meeting_transcript_segments.sql` | production | 26 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260515000000_audio_diarization_tables.sql` | production | 63 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260520180000_audio_chunk_processing_status.sql` | production | 53 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260528090000_add_end_reason_to_meetings.sql` | production | 13 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260601000000_create_outputs.sql` | production | 25 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260603000000_one_open_meeting_invariant.sql` | production | 43 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260603120000_meeting_transcript_speaker_id.sql` | production | 11 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260612000000_add_saf_columns_to_outputs.sql` | production | 12 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260613000000_add_elements_redacted_at.sql` | production | 27 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260613000001_add_frames_full_text_redacted_at.sql` | production | 34 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260613130000_unify_ocr_text_into_frames.sql` | production | 91 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260616120000_speaker_filter_autocomplete_indexes.sql` | production | 6 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260618120000_frames_app_name_timestamp_index.sql` | production | 22 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260619000000_add_frames_derived_text_redacted_at.sql` | production | 39 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260619120000_add_frames_browser_url_redacted_at.sql` | production | 19 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260622000000_create_output_search_index.sql` | production | 20 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260627000000_add_frames_text_json_redacted_at.sql` | production | 41 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260702000000_add_frames_snapshot_pending_index.sql` | production | 30 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260702130000_capture_action_fidelity.sql` | production | 36 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260709000000_make_redacted_at_indexes_partial.sql` | production | 52 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260719000000_index_meeting_transcript_segments_captured_at.sql` | production | 9 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260724000000_create_semantic_context_tables.sql` | production | 119 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260727000000_create_semantic_actors.sql` | production | 53 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260728000000_create_pipe_event_runs.sql` | production | 24 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260729130000_index_outputs_original_path.sql` | production | 9 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260730180000_create_feedback.sql` | production | 29 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260805000000_add_pipe_execution_conversation_id.sql` | production | 6 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260812120000_restore_orphaned_speaker_references.sql` | production | 48 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260813000000_add_calendar_event_id_to_meetings.sql` | production | 12 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260817000000_create_activity_ledger.sql` | production | 143 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260817160000_rebuild_activity_ledger_for_week_backfill.sql` | production | 17 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260818133000_activity_ledger_query_indexes.sql` | production | 9 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20260828143000_scope_live_meeting_speakers.sql` | production | 16 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20261002190000_starred_sessions.sql` | production | 11 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20261016210000_starred_session_sync.sql` | production | 25 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/migrations/20261021170000_parsed_frame_time_index.sql` | production | 9 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/planner_stats.rs` | production | 406 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/recovery.rs` | production | 725 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/sqlite_error.rs` | production | 212 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/backup.rs` | production | 232 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/bindings.rs` | production | 46 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/bulk/cache.rs` | production | 147 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/bulk/codec.rs` | production | 277 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/bulk/connection.rs` | production | 308 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/bulk/element_index.rs` | production | 182 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/bulk/elements.rs` | production | 230 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/bulk/elements/lifecycle.rs` | production | 744 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/bulk/elements/retention.rs` | production | 181 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/bulk/elements/vtab.rs` | production | 876 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/bulk/lifecycle.rs` | production | 548 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/bulk/mod.rs` | production | 363 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/bulk/schema.rs` | production | 186 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/bulk/tests.rs` | test | 1001 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/src/storage/codec.rs` | production | 374 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/command.rs` | production | 79 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/diagnostics.rs` | production | 766 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/faults.rs` | production | 44 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/import.rs` | production | 14 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/in_place.rs` | production | 544 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/inventory.rs` | production | 82 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/lifecycle.rs` | production | 1907 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/maintenance.rs` | production | 444 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/mod.rs` | production | 585 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/parity.rs` | production | 160 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/read_schema.rs` | production | 352 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/reader.rs` | production | 894 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/reclaim.rs` | production | 557 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/schema.rs` | production | 893 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/sealing.rs` | production | 643 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/snapshot.rs` | production | 240 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/sql.rs` | production | 80 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/storage/validation.rs` | production | 466 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/text_normalizer.rs` | production | 318 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/text_similarity.rs` | production | 390 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/types.rs` | production | 1142 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/video_db.rs` | production | 45 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/src/write_queue.rs` | production | 4026 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-db/tests/accessibility_late_materialization_test.rs` | test | 179 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/audio_duplicate_test.rs` | test | 777 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/audio_search_speaker_join_test.rs` | test | 231 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/audio_segment_search_test.rs` | test | 98 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/bulk_storage.rs` | test | 509 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/cancellable_query_test.rs` | test | 135 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/cancellation_performance_bench.rs` | test | 259 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/chunk_outcome_test.rs` | test | 458 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/close_severs_connections_test.rs` | test | 184 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/continuous_audio_recall_test.rs` | test | 871 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/db.rs` | test | 2963 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/db_config_test.rs` | test | 109 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/display_layout_test.rs` | test | 80 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/element_pagination.rs` | test | 170 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/evict_media_null_chunk_test.rs` | test | 157 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/frame_offset_sync_test.rs` | test | 435 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/fts_contention_test.rs` | test | 297 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/fts_dots_test.rs` | test | 678 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/heavy_read_test.rs` | test | 188 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/hybrid_recovery.rs` | test | 133 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/hybrid_storage.rs` | test | 1890 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/in_place_migration.rs` | test | 1734 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/keyword_search_accessibility_test.rs` | test | 347 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/keyword_search_order_test.rs` | test | 225 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/live_coverage_marker_test.rs` | test | 286 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/meeting_context_test.rs` | test | 117 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/meeting_end_generation_test.rs` | test | 74 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/meeting_end_reason_test.rs` | test | 343 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/meeting_playback_regression_test.rs` | test | 126 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/meeting_transcript_dedup_test.rs` | test | 289 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/memory_pressure_test.rs` | test | 470 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/migration_foreign_keys.rs` | test | 167 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/migration_source_recovery.rs` | test | 491 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/multi_pool_wal_parity_test.rs` | test | 297 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/ocr_elements_bulk_test.rs` | test | 248 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/on_screen_filter_test.rs` | test | 285 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/orphan_chunk_null_poisoning_test.rs` | test | 329 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/output_audio_liveness_test.rs` | test | 227 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/output_search_test.rs` | test | 578 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/outputs_saf_test.rs` | test | 253 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/physical_disk_full_vm_test.rs` | test | 97 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/quarantine_self_heal_test.rs` | test | 449 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/query_plan_test.rs` | test | 1088 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/range_export_frame_sources_test.rs` | test | 138 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/search_issue_4474_bench.rs` | test | 1133 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/search_ocr_snapshot_test.rs` | test | 494 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/semantic_storage_test.rs` | test | 875 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/single_open_meeting_invariant_test.rs` | test | 208 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/snapshot_compaction_test.rs` | test | 355 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/speaker_benchmark.rs` | test | 772 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/speaker_delete_test.rs` | test | 110 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/speaker_identity_eval.rs` | test | 597 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/speaker_reassignment_test.rs` | test | 1139 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/sqlite_architecture_invariants_test.rs` | test | 198 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/sqlite_runtime_version.rs` | test | 45 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/storage_compaction.rs` | test | 480 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/storage_snapshots.rs` | test | 481 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/storage_staging_drain.rs` | test | 603 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/suggestions_frames_table_test.rs` | test | 123 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/support/writer_recovery.rs` | test | 151 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/tag_autocomplete_query_test.rs` | test | 393 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/tag_filter_bench.rs` | test | 558 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/timeline_frameless_audio_test.rs` | test | 338 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/timeline_live_meeting_index_test.rs` | test | 124 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/timeline_live_meeting_test.rs` | test | 843 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/timeline_parquet_test.rs` | test | 108 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/timeline_performance_test.rs` | test | 819 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/ui_events_batch_test.rs` | test | 263 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/untranscribed_chunks_test.rs` | test | 721 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-db/tests/wal_chaos_e2e_test.rs` | test | 518 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/benches/alloc_counter.rs` | test | 192 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/benches/hot_frame_cache.rs` | test | 215 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/build.rs` | production | 35 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/examples/iphone_recording/capture.sh` | fixture-example | 25 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-engine/examples/meeting_scan_stress.rs` | fixture-example | 473 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-engine/examples/timeline_ui_simple/index.html` | fixture-example | 270 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-engine/src/activity_ledger.rs` | production | 723 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/agent_chats.rs` | production | 192 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/agent_profile.rs` | production | 594 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/agent_skills.rs` | production | 726 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/atomic_file.rs` | production | 224 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/auth_key.rs` | production | 687 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/auto_destruct.rs` | production | 71 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/bin/screenpipe-engine.rs` | production | 2167 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/browser_scripts/act.js` | production | 115 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/browser_scripts/snapshot.js` | production | 324 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/calendar_speaker_id.rs` | production | 1397 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/capture_exclusions.rs` | production | 407 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/cli/agent.rs` | production | 3663 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/cli/agents.rs` | production | 743 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/cli/audio.rs` | production | 42 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/cli/auth.rs` | production | 26 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/cli/backup.rs` | production | 104 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/cli/browser.rs` | production | 23 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/cli/connection.rs` | production | 336 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/cli/db.rs` | production | 2982 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/cli/debug.rs` | production | 219 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/cli/diagnose.rs` | production | 230 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/cli/export.rs` | production | 127 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/cli/install.rs` | production | 253 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/cli/login.rs` | production | 313 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/cli/mcp.rs` | production | 315 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/cli/mod.rs` | production | 3516 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/cli/pipe.rs` | production | 825 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/cli/profile.rs` | production | 215 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/cli/search.rs` | production | 304 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/cli/service.rs` | production | 365 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/cli/starred.rs` | production | 108 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/cli/status.rs` | production | 820 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/cli/store_file.rs` | production | 410 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/cli/survey.rs` | production | 33 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/cli/vault.rs` | production | 115 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/cli/view.rs` | production | 426 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/cli/vision.rs` | production | 39 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/cli_reminder.rs` | production | 106 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/compaction_encoder.rs` | production | 545 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/connections_api.rs` | production | 5880 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/crash_log.rs` | production | 102 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/diagnostic_shutdown.rs` | production | 104 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/disk_pressure.rs` | production | 466 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/drm_detector.rs` | production | 1059 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/event_driven_capture.rs` | production | 6711 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/external_memory_sync.rs` | production | 931 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/fd_limit.rs` | production | 70 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/focus_aware_controller.rs` | production | 720 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/focus_tracker/darwin.rs` | production | 490 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/focus_tracker/linux.rs` | production | 60 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/focus_tracker/mod.rs` | production | 109 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/focus_tracker/null.rs` | production | 36 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/focus_tracker/windows.rs` | production | 458 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/frame_linker.rs` | production | 694 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/frame_linker_actor.rs` | production | 321 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/hd_recorder.rs` | production | 1005 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/health_identity.rs` | production | 67 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/high_fps_controller.rs` | production | 976 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/history_access.rs` | production | 116 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/hot_frame_cache.rs` | production | 760 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/lib.rs` | production | 126 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/live_views.rs` | production | 1761 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/local_chat.rs` | production | 206 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/logging.rs` | production | 812 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/macos_run_loop.rs` | production | 82 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/mcp_servers_api.rs` | production | 999 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_export.rs` | production | 893 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_summary/extract.rs` | production | 203 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_summary/finalizer.rs` | production | 789 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_summary/mod.rs` | production | 35 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_summary/notes.rs` | production | 216 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_watcher/audio_process/e2e.rs` | production | 233 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_watcher/audio_process/events.rs` | production | 127 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_watcher/audio_process/lifecycle.rs` | production | 636 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_watcher/audio_process/macos.rs` | production | 135 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_watcher/audio_process/mod.rs` | production | 567 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_watcher/audio_process/model.rs` | production | 281 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_watcher/audio_process/null.rs` | production | 23 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_watcher/audio_process/resolve.rs` | production | 1172 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_watcher/audio_process/room_change.rs` | production | 364 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_watcher/audio_process/state.rs` | production | 670 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_watcher/audio_process/suppress.rs` | production | 252 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_watcher/audio_process/tests.rs` | test | 4969 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/src/meeting_watcher/audio_process/windows.rs` | production | 52 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_watcher/mod.rs` | production | 185 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_watcher/shared/calendar.rs` | production | 637 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_watcher/shared/events.rs` | production | 145 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_watcher/shared/ignore.rs` | production | 543 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_watcher/shared/mod.rs` | production | 22 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_watcher/shared/profiles.rs` | production | 600 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_watcher/shared/scanner.rs` | production | 76 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_watcher/shared/signal_match.rs` | production | 223 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_watcher/shared/state.rs` | production | 402 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_watcher/ui_scan/events.rs` | production | 114 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_watcher/ui_scan/lifecycle.rs` | production | 445 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_watcher/ui_scan/macos.rs` | production | 828 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_watcher/ui_scan/mod.rs` | production | 318 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_watcher/ui_scan/null.rs` | production | 44 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_watcher/ui_scan/pipeline.rs` | production | 254 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/meeting_watcher/ui_scan/tests.rs` | test | 3225 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/src/meeting_watcher/ui_scan/windows.rs` | production | 779 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/oauth_result_page.rs` | production | 301 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/permission_monitor.rs` | production | 462 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/pipe_permissions_middleware.rs` | production | 450 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/pipe_store.rs` | production | 1511 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/pipe_stream.rs` | production | 423 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/pipes_api.rs` | production | 1608 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/power/awake.rs` | production | 320 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/power/awake_tests.rs` | test | 397 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/src/power/manager.rs` | production | 277 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/power/mod.rs` | production | 30 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/power/monitor.rs` | production | 301 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/power/profile.rs` | production | 569 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/privacy_filter.rs` | production | 106 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/process_priority.rs` | production | 130 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/recording_config.rs` | production | 980 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/recording_coverage.rs` | production | 298 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/recording_detail.rs` | production | 236 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/resource_monitor.rs` | production | 482 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/retention.rs` | production | 1301 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/activity_ledger.rs` | production | 611 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/activity_summary.rs` | production | 3197 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/activity_summary_hybrid_tests.rs` | test | 177 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/src/routes/activity_summary_key_text_tests.rs` | test | 221 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/src/routes/ai_feedback.rs` | production | 482 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/artifacts.rs` | production | 2179 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/audio.rs` | production | 235 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/browser.rs` | production | 349 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/capture.rs` | production | 186 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/connect_broker.rs` | production | 291 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/content.rs` | production | 852 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/data.rs` | production | 625 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/diagnostics.rs` | production | 88 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/elements.rs` | production | 1618 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/frames.rs` | production | 2563 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/health.rs` | production | 3627 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/live_views.rs` | production | 158 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/meeting_summary_status.rs` | production | 307 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/meetings.rs` | production | 1584 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/memories.rs` | production | 513 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/mod.rs` | production | 48 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/pipe_store.rs` | production | 785 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/power.rs` | production | 50 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/privacy_release.rs` | production | 632 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/response_format.rs` | production | 352 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/retranscribe.rs` | production | 1021 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/search.rs` | production | 2862 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/semantic.rs` | production | 233 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/speakers.rs` | production | 565 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/starred.rs` | production | 255 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/streaming.rs` | production | 1573 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/structured_outputs.rs` | production | 375 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/time.rs` | production | 267 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/timezone.rs` | production | 234 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/transcribe.rs` | production | 244 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/vault.rs` | production | 111 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/vision.rs` | production | 168 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/websocket.rs` | production | 830 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/workflow_catalog.rs` | production | 845 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/workflow_edits.rs` | production | 969 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/workflow_pipeline.rs` | production | 493 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/workflow_workspace.rs` | production | 260 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/routes/workflows.rs` | production | 365 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/schedule_monitor.rs` | production | 310 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/search_only.rs` | production | 199 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/semantic_worker.rs` | production | 829 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/server.rs` | production | 1796 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/sleep_monitor.rs` | production | 1120 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/snapshot_compaction.rs` | production | 1197 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/structured_outputs.rs` | production | 1759 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/ui_recorder.rs` | production | 2874 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/video.rs` | production | 12 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/video_cache.rs` | production | 1223 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/video_utils.rs` | production | 1519 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/vision_manager/manager.rs` | production | 1372 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/vision_manager/mod.rs` | production | 12 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/vision_manager/monitor_watcher.rs` | production | 1830 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/src/visual_probe.rs` | production | 253 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-engine/tests/audio_vision_integration_test.rs` | test | 61 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/tests/cli_search_storage.rs` | test | 120 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/tests/compaction_encoder_test.rs` | test | 238 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/tests/consumer_sleep_test.rs` | test | 292 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/tests/endpoint_test.rs` | test | 2072 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/tests/first_frames_test.rs` | test | 458 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/tests/frame_extraction_test.rs` | test | 480 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/tests/frame_linker_actor_integration.rs` | test | 448 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/tests/frame_locator_test.rs` | test | 239 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/tests/health_debounce_test.rs` | test | 474 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/tests/meeting_detection_eval.rs` | test | 408 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/tests/native_multi_monitor.rs` | test | 573 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/tests/retention_lean_test.rs` | test | 356 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/tests/router_contract_test.rs` | test | 84 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/tests/storage_compaction_api.rs` | test | 138 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/tests/stream_frames_test.rs` | test | 642 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/tests/tags_test.rs` | test | 472 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/tests/timeline_refresh_bug_test.rs` | test | 859 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/tests/transcribe_test.rs` | test | 285 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/tests/video_cache_test.rs` | test | 627 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/tests/video_utils_test.rs` | test | 225 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/tests/websockets_test.rs` | test | 32 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/tests/workflow_catalog_contract_test.rs` | test | 328 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-engine/tests/workflow_timing_e2e.rs` | test | 381 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-events/benches/events.rs` | test | 59 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-events/src/custom_events/audio_devices.rs` | production | 121 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-events/src/custom_events/audio_health.rs` | production | 127 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-events/src/custom_events/connections.rs` | production | 81 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-events/src/custom_events/db_recovery.rs` | production | 64 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-events/src/custom_events/disk_pressure.rs` | production | 93 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-events/src/custom_events/mod.rs` | production | 13 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-events/src/custom_events/permissions.rs` | production | 94 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-events/src/custom_events/pipes.rs` | production | 42 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-events/src/custom_events/power.rs` | production | 41 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-events/src/custom_events/workflow.rs` | production | 88 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-events/src/events_manager.rs` | production | 229 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-events/src/lib.rs` | production | 18 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-events/tests/cross_crate_events_test.rs` | test | 156 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-events/tests/events_manager_test.rs` | test | 208 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-fs/src/lib.rs` | production | 101 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-meeting-eval/build.rs` | test | 20 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-meeting-eval/src/bin/eval_state.rs` | test | 63 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-meeting-eval/src/bin/replay_trace.rs` | test | 51 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-meeting-eval/src/lib.rs` | test | 895 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-overlay-win/src/actions.rs` | production | 254 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-overlay-win/src/anim.rs` | production | 219 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-overlay-win/src/bin/overlay_preview.rs` | production | 18 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-overlay-win/src/drag_stage.rs` | production | 228 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-overlay-win/src/layout.rs` | production | 932 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-overlay-win/src/lib.rs` | production | 59 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-overlay-win/src/notification.rs` | production | 307 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-overlay-win/src/preview.rs` | production | 559 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-overlay-win/src/render.rs` | production | 1099 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-overlay-win/src/snapshot.rs` | production | 415 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-overlay-win/src/state.rs` | production | 367 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-overlay-win/src/text.rs` | production | 266 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-overlay-win/src/transcript.rs` | production | 375 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-overlay-win/src/window.rs` | production | 1696 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-redact/examples/onnx_text_memory_probe.rs` | fixture-example | 72 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-redact/examples/pii_eval.rs` | fixture-example | 869 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-redact/examples/pii_load.rs` | fixture-example | 99 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-redact/examples/rfdetr_continuation_audit.rs` | fixture-example | 117 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-redact/examples/rfdetr_end_to_end.rs` | fixture-example | 85 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-redact/examples/rfdetr_ep_probe.rs` | fixture-example | 69 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-redact/examples/rfdetr_tiling_check.rs` | fixture-example | 68 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-redact/examples/v45_phase3_smoke.rs` | fixture-example | 51 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-redact/examples/work_slice_benchmark.rs` | fixture-example | 211 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-redact/src/a11y_context.rs` | production | 596 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-redact/src/adapters/mod.rs` | production | 54 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-redact/src/adapters/national_id.rs` | production | 2289 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-redact/src/adapters/onnx.rs` | production | 1190 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-redact/src/adapters/opf.rs` | production | 474 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-redact/src/adapters/regex.rs` | production | 2609 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-redact/src/adapters/rfdetr.rs` | production | 960 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-redact/src/adapters/rfdetr_mlx.rs` | production | 477 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-redact/src/cache.rs` | production | 97 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-redact/src/error.rs` | production | 38 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-redact/src/image/frame_redactor.rs` | production | 286 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-redact/src/image/mod.rs` | production | 168 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-redact/src/image/secret_continuation.rs` | production | 720 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-redact/src/image/worker.rs` | production | 942 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-redact/src/lib.rs` | production | 283 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-redact/src/ocr_json.rs` | production | 249 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-redact/src/pipeline.rs` | production | 989 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-redact/src/pseudonym.rs` | production | 362 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-redact/src/redaction_map.rs` | production | 369 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-redact/src/sessions.rs` | production | 234 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-redact/src/span.rs` | production | 493 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-redact/src/tree_json.rs` | production | 637 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-redact/src/worker/backlog_tests.rs` | test | 56 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-redact/src/worker/columns.rs` | production | 311 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-redact/src/worker/hybrid.rs` | production | 169 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-redact/src/worker/mod.rs` | production | 1213 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-redact/src/worker/release.rs` | production | 286 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-redact/src/worker/tables.rs` | production | 1534 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-redact/tests/hybrid_frames.rs` | test | 214 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-redact/tests/opf_integration.rs` | test | 103 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-redact/tests/privacy_release.rs` | test | 2559 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-redact/tests/privacy_stress.rs` | test | 938 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-redact/tests/worker_integration.rs` | test | 1885 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-resource/src/background_work.rs` | production | 51 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-resource/src/cpu.rs` | production | 447 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-resource/src/lib.rs` | production | 24 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-resource/src/monitor.rs` | production | 474 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-rfdetr-mlx/src/backbone/dinov2.rs` | production | 185 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-rfdetr-mlx/src/backbone/encoder_block.rs` | production | 296 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-rfdetr-mlx/src/backbone/mod.rs` | production | 152 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-rfdetr-mlx/src/backbone/projector.rs` | production | 285 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-rfdetr-mlx/src/backbone/windowed_attn.rs` | production | 26 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-rfdetr-mlx/src/decoder/heads.rs` | production | 28 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-rfdetr-mlx/src/decoder/layer.rs` | production | 26 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-rfdetr-mlx/src/decoder/mod.rs` | production | 712 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-rfdetr-mlx/src/decoder/object_queries.rs` | production | 21 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-rfdetr-mlx/src/deformable_attn/grid_sample.rs` | production | 167 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-rfdetr-mlx/src/deformable_attn/mod.rs` | production | 198 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-rfdetr-mlx/src/encoder/layer.rs` | production | 18 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-rfdetr-mlx/src/encoder/mod.rs` | production | 25 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-rfdetr-mlx/src/encoder/positional.rs` | production | 14 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-rfdetr-mlx/src/lib.rs` | production | 309 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-rfdetr-mlx/src/postprocess.rs` | production | 26 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-rfdetr-mlx/src/transformer.rs` | production | 125 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-rfdetr-mlx/src/util.rs` | production | 36 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-rfdetr-mlx/src/weights.rs` | production | 113 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/benches/apple_leak_bench.rs` | test | 110 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-screen/benches/frame_comparison_bench.rs` | test | 241 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-screen/benches/multi_monitor_bench.rs` | test | 483 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-screen/benches/ocr_benchmark.rs` | test | 203 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-screen/build.rs` | production | 3 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/examples/ocr_gate_ab_windows.rs` | fixture-example | 517 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-screen/examples/ocr_scale_bench.rs` | fixture-example | 176 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-screen/examples/privacy-fixture/linux.py` | fixture-example | 24 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-screen/examples/privacy-fixture/macos.m` | fixture-example | 46 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-screen/examples/screenshot_privacy_probe.rs` | fixture-example | 94 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-screen/examples/screenshot_redaction_probe.rs` | fixture-example | 158 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-screen/examples/text_regions_probe.rs` | fixture-example | 57 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-screen/examples/wgc_cpu_probe.rs` | fixture-example | 207 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-screen/examples/wgc_session_ab.rs` | fixture-example | 299 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-screen/examples/windows_privacy_fixture.rs` | fixture-example | 228 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-screen/src/apple.rs` | production | 475 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/browser_utils/linux.rs` | production | 311 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/browser_utils/macos.rs` | production | 454 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/browser_utils/mod.rs` | production | 258 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/browser_utils/windows.rs` | production | 97 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/capture_screenshot_by_window.rs` | production | 2401 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/core.rs` | production | 815 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/custom_ocr.rs` | production | 94 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/frame_comparison.rs` | production | 735 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/lib.rs` | production | 196 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/metrics.rs` | production | 1209 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/microsoft.rs` | production | 699 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/monitor.rs` | production | 328 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/monitor/linux.rs` | production | 238 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/monitor/linux_portal.rs` | production | 1514 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/monitor/linux_portal_dbus_tests.rs` | test | 394 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-screen/src/monitor/linux_portal_token.rs` | production | 272 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/monitor/linux_wayland.rs` | production | 313 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/monitor/macos.rs` | production | 1881 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/monitor/windows.rs` | production | 475 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/ocr_cache.rs` | production | 581 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/ocr_worker.rs` | production | 121 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/screenshot_privacy.rs` | production | 314 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/screenshot_privacy/cg_window.rs` | production | 212 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/screenshot_privacy/consent.rs` | production | 353 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/screenshot_privacy/linux.rs` | production | 424 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/screenshot_privacy/macos.rs` | production | 3154 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/screenshot_privacy/sampling.rs` | production | 215 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/screenshot_privacy/scene.rs` | production | 375 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/screenshot_privacy/stream.rs` | production | 857 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/screenshot_privacy/windows.rs` | production | 560 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/screenshot_rate.rs` | production | 151 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/snapshot_writer.rs` | production | 270 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/tesseract.rs` | production | 374 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/text_regions.rs` | production | 734 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/utils.rs` | production | 264 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/src/wgc_capture.rs` | production | 1585 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-screen/tests/apple_vision_test.rs` | test | 58 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-screen/tests/capture_error_test.rs` | test | 189 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-screen/tests/capture_retry_test.rs` | test | 496 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-screen/tests/custom_ocr_test.rs` | test | 161 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-screen/tests/empty_window_name_test.rs` | test | 368 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-screen/tests/frame_window_mismatch_test.rs` | test | 452 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-screen/tests/monitor_cache_test.rs` | test | 203 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-screen/tests/url_timing_test.rs` | test | 265 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-screen/tests/windows_vision_test.rs` | test | 187 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-secrets/src/crypto.rs` | production | 54 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-secrets/src/keychain.rs` | production | 340 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-secrets/src/lib.rs` | production | 25 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-secrets/src/migration.rs` | production | 417 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-secrets/src/state.rs` | production | 107 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-secrets/src/store.rs` | production | 1702 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-secrets/src/telemetry.rs` | production | 233 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-semantic/evals/context/mod.rs` | test | 494 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-semantic/evals/pipes/installed.rs` | test | 1529 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-semantic/evals/pipes/mod.rs` | test | 638 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-semantic/evals/quality/mod.rs` | test | 104 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-semantic/examples/context_eval.rs` | fixture-example | 133 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-semantic/examples/context_quality.rs` | fixture-example | 10 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-semantic/examples/pipe_eval.rs` | fixture-example | 104 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-semantic/examples/replay.rs` | fixture-example | 330 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-semantic/examples/web_content_eval.rs` | fixture-example | 16 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `crates/screenpipe-semantic/src/capture.rs` | production | 266 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-semantic/src/context.rs` | production | 318 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-semantic/src/lib.rs` | production | 52 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-semantic/src/messaging.rs` | production | 868 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-semantic/src/model.rs` | production | 442 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-semantic/src/parsers/catalog.rs` | production | 828 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-semantic/src/parsers/chatgpt.rs` | production | 872 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-semantic/src/parsers/claude.rs` | production | 1002 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-semantic/src/parsers/editor.rs` | production | 600 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-semantic/src/parsers/families.rs` | production | 2207 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-semantic/src/parsers/mod.rs` | production | 49 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-semantic/src/parsers/native_macos.rs` | production | 1399 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-semantic/src/parsers/obsidian.rs` | production | 363 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-semantic/src/parsers/persisted_web.rs` | production | 381 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-semantic/src/parsers/web_content.rs` | production | 917 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-semantic/src/registry.rs` | production | 756 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-semantic/src/storage.rs` | production | 332 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-semantic/src/tree.rs` | production | 607 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-semantic/src/validation.rs` | production | 323 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-semantic/tests/builtin_catalog.rs` | test | 256 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-semantic/tests/capture_adapter.rs` | test | 268 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-semantic/tests/claude_obsidian_parsers.rs` | test | 426 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-semantic/tests/committed_data_privacy.rs` | test | 81 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-semantic/tests/context_efficiency.rs` | test | 107 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-semantic/tests/context_quality.rs` | test | 22 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-semantic/tests/editor_family.rs` | test | 165 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-semantic/tests/family_parsers.rs` | test | 779 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-semantic/tests/messaging_contract.rs` | test | 224 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-semantic/tests/native_macos_parsers.rs` | test | 977 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-semantic/tests/parser_robustness.rs` | test | 311 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-semantic/tests/persisted_tree_regressions.rs` | test | 326 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-semantic/tests/storage_dedup.rs` | test | 93 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-semantic/tests/web_app_coverage.rs` | test | 260 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-semantic/tests/web_content.rs` | test | 657 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `crates/screenpipe-sqlite-coordinator/src/lib.rs` | production | 878 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-sqlite-coordinator/src/quarantine.rs` | production | 882 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-sqlite-coordinator/src/verification.rs` | production | 295 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-sqlite-recovery/build.rs` | production | 27 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-sqlite-recovery/src/lib.rs` | production | 525 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-sqlite-recovery/vendor/sqlite-3.51.3-recovery/dbdata.c` | vendor | 1023 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `crates/screenpipe-sqlite-recovery/vendor/sqlite-3.51.3-recovery/sqlite3recover.c` | vendor | 2907 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `crates/screenpipe-sqlite-recovery/vendor/sqlite-3.51.3-recovery/sqlite3recover.h` | vendor | 249 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `crates/screenpipe-vault/src/crypto.rs` | production | 398 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-vault/src/error.rs` | production | 31 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-vault/src/lib.rs` | production | 29 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-vault/src/manager.rs` | production | 476 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `crates/screenpipe-vault/src/migration.rs` | production | 246 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `docs/benchmarks/pii-release-gate/fixtures.py` | docs-agent | 15 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/benchmarks/pii-release-gate/plot.py` | docs-agent | 29 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/benchmarks/pii-release-gate/run.py` | docs-agent | 52 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/coverage/scripts/generate-core-engine-coverage-report.ts` | docs-agent | 952 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/coverage/scripts/generate-unified-coverage-report.ts` | docs-agent | 170 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/mintlify/docs-mintlify-mig-tmp/style.css` | docs-agent | 27 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/mintlify/validate-docs.mjs` | docs-agent | 197 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/screenshot-frame-rate/macos-cache/run-matrix.py` | docs-agent | 51 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/screenshot-frame-rate/macos/analyze-native-matrix.py` | docs-agent | 28 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/screenshot-frame-rate/macos/native-demand-harness.swift` | docs-agent | 227 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/screenshot-frame-rate/macos/run-native-matrix.py` | docs-agent | 31 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/screenshot-frame-rate/windows/run-e2e-proof.ps1` | docs-agent | 27 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/screenshot-frame-rate/windows/run-fresh-probe.ps1` | docs-agent | 25 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/screenshot-frame-rate/windows/run-matrix.ps1` | docs-agent | 98 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/screenshot-frame-rate/windows/run-normal-app.ps1` | docs-agent | 27 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/MacRace.swift` | docs-agent | 13 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/PrivacyFixture-final.swift` | docs-agent | 47 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/PrivacyFixture.swift` | docs-agent | 44 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/baseline-final.py` | docs-agent | 11 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/baseline-soak/baseline_linux.rs` | docs-agent | 172 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/baseline-soak/baseline_macos.rs` | docs-agent | 182 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/baseline-soak/baseline_redaction_soak.rs` | docs-agent | 124 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/benchmark-baseline-equal.py` | docs-agent | 19 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/benchmark-clean.py` | docs-agent | 15 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/benchmark-final.py` | docs-agent | 19 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/benchmark-long.py` | docs-agent | 19 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/final-native.py` | docs-agent | 59 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/linux-cases-final.py` | docs-agent | 18 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/linux-cases-v4.py` | docs-agent | 18 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/linux-fixture-final.py` | docs-agent | 58 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/linux-fixture.py` | docs-agent | 38 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/linux-multi-fixture.py` | docs-agent | 39 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/linux-race.py` | docs-agent | 12 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/linux-recorder-final.py` | docs-agent | 23 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/mac-cases-final.py` | docs-agent | 18 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/mac-multi.py` | docs-agent | 24 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/mac-race.py` | docs-agent | 12 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/mac-recorder.py` | docs-agent | 23 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/mac-retina-cap.py` | docs-agent | 26 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/mac-retina.py` | docs-agent | 26 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/probe-final-smoke.py` | docs-agent | 24 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/recorder-multi-final.py` | docs-agent | 38 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/render-windows-recorder.py` | docs-agent | 34 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/verify-alpha-opacity.py` | docs-agent | 14 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/verify-linux-multi.py` | docs-agent | 13 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/verify-linux-pixels-final.py` | docs-agent | 17 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/verify-mac-multi.py` | docs-agent | 15 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/verify-mac-pixels-final.py` | docs-agent | 14 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/verify-multi-index.py` | docs-agent | 12 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/harness/verify-recorder-final.py` | docs-agent | 29 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/pr-assets/selective-window-redaction/windows/recorder-release/audit-windows-recorder-jpegs.py` | docs-agent | 18 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/testing/nas-storage/filesystem-probe.py` | docs-agent | 18 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/testing/nas-storage/flush-benchmark.rs` | docs-agent | 41 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `docs/testing/nas-storage/native-history-fixture.rs` | docs-agent | 48 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `evals/coding-agent/binary-fixtures.test.ts` | test | 76 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-acp-billing-recovery.test.js` | test | 55 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-acp-warmup.test.js` | test | 62 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-active-storage-volume.test.js` | test | 39 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-attachment-owner.test.js` | test | 38 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-audio-drop.test.js` | test | 46 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-audio-inventory.test.js` | test | 41 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-audio-policy.test.js` | test | 37 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-audio-segments.test.js` | test | 50 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-auth-host.test.js` | test | 31 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-auth-logout.test.js` | test | 53 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-auth-schedule.test.js` | test | 50 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-bounded-preview.test.js` | test | 42 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-browser-consent.test.js` | test | 44 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-calendar-unavailable.test.js` | test | 39 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-canvas-outcome.test.js` | test | 57 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-capacity-plan-picker.test.js` | test | 53 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-capture-cadence.test.js` | test | 32 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-capture-recovery.test.js` | test | 48 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-card-login.test.js` | test | 52 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-certificate-error.test.js` | test | 30 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-chat-html-outcomes.test.js` | test | 54 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-chat-overlap.test.js` | test | 35 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-chat-repeat-identity.test.js` | test | 100 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-chat-save.test.js` | test | 62 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-chat-timeline-offset.test.js` | test | 49 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-cloud-terminal-routes.test.js` | test | 57 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-codex-images.test.js` | test | 39 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-compressed-sqlx-upgrade.test.js` | test | 62 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-connection-probe.test.js` | test | 68 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-daily-summary-errors.test.js` | test | 51 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-device-identity.test.js` | test | 30 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-enterprise-policy-waits.test.js` | test | 56 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-external-chat-scan.test.js` | test | 34 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-foreground-save.test.js` | test | 52 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-free-evidence.test.js` | test | 33 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-grok-consent.test.js` | test | 25 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-html-viewer.test.js` | test | 44 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-imported-agent-settings.test.js` | test | 38 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-keyboard.test.js` | test | 49 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-learning-save-readback.test.js` | test | 33 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-local-api-authority.test.js` | test | 46 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-local-presets.test.js` | test | 31 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-localization-recovery.test.js` | test | 27 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-log-share-redaction.test.js` | test | 54 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-manual-grant.test.js` | test | 37 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-manual-sync.test.js` | test | 47 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-markdown-remote-images.test.js` | test | 86 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-mcp-browser-boundary.test.js` | test | 37 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-mcp-db-boundary.test.js` | test | 36 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-mcp-home-scope.test.js` | test | 30 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-mcp-package-dispatch.test.js` | test | 41 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-mcp-search-evidence.test.js` | test | 33 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-mcp-session-lifecycle.test.js` | test | 35 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-mcp-team-reload.test.js` | test | 53 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-media-file-url.test.js` | test | 58 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-meeting-background.test.js` | test | 44 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-meeting-handoff.test.js` | test | 33 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-meeting-speaker-source.test.js` | test | 46 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-meeting-stop.test.js` | test | 73 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-memory-tag-filter.test.js` | test | 49 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-migration-startup-retry.test.js` | test | 58 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-migration-unicode.test.js` | test | 62 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-note-paste.test.js` | test | 47 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-notification-transport.test.js` | test | 49 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-onboarding-assignment.test.js` | test | 96 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-onboarding-sdk.test.js` | test | 95 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-orphan-guard-stdin.test.js` | test | 41 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-pipe-directory.test.js` | test | 29 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-pipe-prompt.test.js` | test | 50 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-pipe-run-outputs.test.js` | test | 54 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-pipe-run-terminal.test.js` | test | 38 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-pipe-store-error.test.js` | test | 52 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-pipe-watch-switch.test.js` | test | 48 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-pipe-write-hook.test.js` | test | 55 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-preset-save.test.js` | test | 29 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-privacy-ownership.test.js` | test | 73 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-private-reasoning.test.js` | test | 25 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-recency.test.js` | test | 49 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-recording-resume.test.js` | test | 70 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-recording-status-authority.test.js` | test | 61 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-replay-images.test.js` | test | 50 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-restricted-onboarding.test.js` | test | 28 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-running-pipes.test.js` | test | 37 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-search-focus.test.js` | test | 57 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-settings-falsy.test.js` | test | 35 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-settings-restart.test.js` | test | 28 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-sharing-entry.test.js` | test | 43 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-stale-policy.test.js` | test | 30 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-telemetry-identity.test.js` | test | 51 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-terminal-quota.test.js` | test | 51 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-transcription-custom-headers.test.js` | test | 48 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-trial-upgrade.test.js` | test | 46 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-vault-cli.test.js` | test | 39 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-wal-read-cleanup.test.js` | test | 77 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-workflow-ids.test.js` | test | 29 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-workflow-receipt.test.js` | test | 42 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/calibrate-zero-channel-downmix.test.js` | test | 58 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/fingerprints.test.ts` | test | 85 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/glm-compaction-cases.test.ts` | test | 51 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/glm-compaction-cases.ts` | test | 52 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/glm-compaction-regressions.ts` | test | 38 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/grader-outcome.mjs` | test | 104 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/migration-rollout-review.mjs` | test | 46 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/migration-rollout-review.test.js` | test | 61 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/mine-history.mjs` | test | 108 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/mine-history.test.ts` | test | 87 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/retention-grader-adapter.test.js` | test | 55 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/run.mjs` | test | 576 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/run.test.ts` | test | 354 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/score-glm-compaction.ts` | test | 45 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `evals/coding-agent/wrapped-setup.test.ts` | test | 43 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `infra/release-artifact-uploader/src/index.js` | production | 212 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `infra/release-artifact-uploader/src/index.test.js` | test | 144 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `infra/release-linux-runner/bootstrap.sh` | production | 88 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `infra/release-linux-runner/configure-runner.sh` | production | 69 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `infra/release-linux-runner/deploy.sh` | production | 38 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `infra/release-linux-runner/main.bicep` | production | 275 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `infra/release-linux-runner/register.sh` | production | 27 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `infra/release-linux-runner/status.sh` | production | 28 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `infra/release-mac-runner/configure-runner.sh` | production | 75 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `infra/release-mac-runner/deploy.sh` | production | 140 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `infra/release-windows-runner/bootstrap.ps1` | production | 226 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `infra/release-windows-runner/configure-runner.ps1` | production | 112 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `infra/release-windows-runner/configure-runner.sh` | production | 50 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `infra/release-windows-runner/deploy.sh` | production | 56 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `infra/release-windows-runner/main.bicep` | production | 369 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `infra/release-windows-runner/status.ps1` | production | 50 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `infra/release-windows-runner/status.sh` | production | 45 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `infra/windows-dev-image/autonomous-bootstrap.ps1` | production | 87 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `infra/windows-dev-image/autonomous-worker.ps1` | production | 367 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `infra/windows-dev-image/build.sh` | production | 160 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `infra/windows-dev-image/dispatch-autonomous.sh` | production | 165 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `infra/windows-dev-image/github-app-token.mjs` | production | 68 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `infra/windows-dev-image/github-app-token.test.mjs` | test | 77 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `infra/windows-dev-image/provision.ps1` | production | 263 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `infra/windows-dev-image/smoke.ps1` | production | 69 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/browser-extension/dist/options.html` | production | 236 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/browser-extension/dist/options.js` | generated | 280 | package.json:6 指定 bun build 的三个输入及 dist 输出 |
| `packages/browser-extension/dist/popup.html` | production | 211 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/browser-extension/dist/popup.js` | generated | 302 | package.json:6 指定 bun build 的三个输入及 dist 输出 |
| `packages/browser-extension/dist/worker.js` | generated | 365 | package.json:6 指定 bun build 的三个输入及 dist 输出 |
| `packages/browser-extension/src/config.ts` | production | 58 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/browser-extension/src/options.ts` | production | 361 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/browser-extension/src/popup.ts` | production | 368 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/browser-extension/src/types.ts` | production | 55 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/browser-extension/src/worker.ts` | production | 507 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/cli/npm-e2e/cli.ts` | test | 94 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/cli/npm-e2e/lib/linux-payload.test.ts` | test | 219 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/cli/npm-e2e/lib/linux-payload.ts` | test | 39 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/cli/npm-e2e/lib/process.ts` | test | 58 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/cli/npm-e2e/lib/registry.ts` | test | 191 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/cli/npm-e2e/lib/stage.ts` | test | 257 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/cli/npm-e2e/lib/utils.ts` | test | 103 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/cli/npm-e2e/runner.ts` | test | 28 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/cli/npm-e2e/setup.ts` | test | 45 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/cli/npm-e2e/tests/record.ts` | test | 78 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/cli/screenpipe/lib/cli.js` | production | 82 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/cli/screenpipe/lib/index.js` | production | 69 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/cli/screenpipe/lib/telemetry.test.js` | test | 39 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/cli/screenpipe/scripts/postinstall.js` | production | 33 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/cli/screenpipe/scripts/postinstall.sh` | production | 101 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/e2e/local/cli.ts` | test | 124 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/e2e/local/tart.ts` | test | 219 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/e2e/local/tests.ts` | test | 157 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/e2e/src/runner.ts` | test | 99 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/e2e/src/suites/api.ts` | test | 175 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/e2e/src/suites/cli.ts` | test | 147 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/e2e/src/suites/models.ts` | test | 172 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/screenpipe-mcp/scripts/assert-pack-contents.js` | production | 193 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/screenpipe-mcp/scripts/build-installers.mjs` | production | 49 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/screenpipe-mcp/scripts/build.mjs` | production | 36 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/screenpipe-mcp/scripts/gen-bundled-skills.mjs` | production | 17 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/screenpipe-mcp/scripts/hermes-smoke.py` | production | 55 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/screenpipe-mcp/scripts/openclaw-smoke.mjs` | production | 59 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/screenpipe-mcp/src/activity-summary-format.test.ts` | test | 109 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/screenpipe-mcp/src/activity-summary-format.ts` | production | 262 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/screenpipe-mcp/src/activity-summary-tool.test.ts` | test | 152 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/screenpipe-mcp/src/activity-summary-tool.ts` | production | 79 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/screenpipe-mcp/src/api-base.test.ts` | test | 39 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/screenpipe-mcp/src/api-base.ts` | production | 24 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/screenpipe-mcp/src/bundled-skills-transport.test.ts` | test | 52 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/screenpipe-mcp/src/bundled-skills.test.ts` | test | 39 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/screenpipe-mcp/src/bundled-skills.ts` | production | 34 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/screenpipe-mcp/src/chat-search-transport.test.ts` | test | 63 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/screenpipe-mcp/src/chat-search.test.ts` | test | 33 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/screenpipe-mcp/src/chat-search.ts` | production | 32 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/screenpipe-mcp/src/cli.ts` | production | 47 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/screenpipe-mcp/src/element-format.test.ts` | test | 22 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/screenpipe-mcp/src/element-format.ts` | production | 17 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/screenpipe-mcp/src/export-video.test.ts` | test | 142 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/screenpipe-mcp/src/generated/bundled-skills.ts` | generated | 116 | 文件头第1行生成声明；scripts/gen-bundled-skills.mjs |
| `packages/screenpipe-mcp/src/http-origin.test.ts` | test | 50 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/screenpipe-mcp/src/http-server.test.ts` | test | 397 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/screenpipe-mcp/src/http-server.ts` | production | 432 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/screenpipe-mcp/src/index.ts` | production | 2068 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/screenpipe-mcp/src/installers.test.ts` | test | 120 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/screenpipe-mcp/src/notification-request.test.ts` | test | 64 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/screenpipe-mcp/src/notification-request.ts` | production | 27 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/screenpipe-mcp/src/pack-contents.test.ts` | test | 148 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/screenpipe-mcp/src/qualified-value.test.ts` | test | 52 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/screenpipe-mcp/src/qualified-value.ts` | production | 42 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/screenpipe-mcp/src/request-context.test.ts` | test | 41 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/screenpipe-mcp/src/request-context.ts` | production | 27 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/screenpipe-mcp/src/screen-search.test.ts` | test | 80 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/screenpipe-mcp/src/search-result.test.ts` | test | 22 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/screenpipe-mcp/src/search-result.ts` | production | 75 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/screenpipe-mcp/src/self-contained-pack.test.ts` | test | 115 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/screenpipe-mcp/src/stdio-lifecycle.test.ts` | test | 48 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/screenpipe-mcp/src/stdio-startup.test.ts` | test | 460 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/screenpipe-mcp/src/time-normalization.test.ts` | test | 94 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/screenpipe-mcp/src/time-normalization.ts` | production | 90 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/screenpipe-mcp/src/version.test.ts` | test | 117 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/screenpipe-mcp/src/version.ts` | production | 28 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/screenpipe-mcp/src/workflow-tools.test.ts` | test | 74 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/screenpipe-mcp/src/workflow-tools.ts` | production | 85 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/screenpipe-mcp/src/workflow-transport.test.ts` | test | 62 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/screenpipe-mcp/ui/search.html` | production | 559 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/screenpipe-mcp/vitest.config.ts` | test | 20 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/sdk/Package.swift` | production | 29 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/sdk/Sources/Screenpipe/NodeJSONLineTransport.swift` | production | 414 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/sdk/Sources/Screenpipe/Resources/screenpipe-node-bridge.mjs` | production | 134 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/sdk/Sources/Screenpipe/ScreenpipeClient.swift` | production | 120 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/sdk/Sources/Screenpipe/ScreenpipeError.swift` | production | 31 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/sdk/Sources/Screenpipe/ScreenpipeModels.swift` | production | 445 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/sdk/Sources/Screenpipe/ScreenpipeTransport.swift` | production | 37 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/sdk/Tests/ScreenpipeTests/PublicAPITests.swift` | test | 236 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/sdk/Tests/ScreenpipeTests/ScreenpipeClientTests.swift` | test | 642 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/sdk/__test__/_helpers.mjs` | test | 148 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/sdk/__test__/bridge_telemetry_env.test.mjs` | test | 78 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/sdk/__test__/electron_helper.test.mjs` | test | 322 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/sdk/__test__/examples_e2e.test.mjs` | test | 120 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/sdk/__test__/lifecycle.test.mjs` | test | 111 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/sdk/__test__/node_json_bridge.test.mjs` | test | 90 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/sdk/__test__/options.test.mjs` | test | 145 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/sdk/__test__/public_api.test.mjs` | test | 87 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/sdk/__test__/recording.test.mjs` | test | 177 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/sdk/__test__/sensors.test.mjs` | test | 174 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/sdk/__test__/session_events.test.mjs` | test | 203 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/sdk/__test__/snapshot.test.mjs` | test | 108 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/sdk/__test__/stress.test.mjs` | test | 110 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/sdk/__test__/tauri_helper.test.mjs` | test | 125 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/sdk/__test__/telemetry.test.mjs` | test | 226 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/sdk/__test__/telemetry_tauri.test.mjs` | test | 52 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/sdk/bridges/node-json-session.mjs` | production | 134 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/sdk/build.rs` | production | 9 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/sdk/electron/index.d.ts` | production | 72 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/sdk/electron/index.js` | production | 114 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/sdk/electron/preload.d.ts` | production | 64 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/sdk/electron/preload.js` | production | 66 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/sdk/examples/electron-app/index.html` | fixture-example | 146 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `packages/sdk/examples/electron-app/main.js` | fixture-example | 170 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `packages/sdk/examples/electron-app/preload.js` | fixture-example | 7 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `packages/sdk/examples/electron-app/renderer.js` | fixture-example | 186 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `packages/sdk/examples/electron-app/smoke-app.mjs` | fixture-example | 43 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `packages/sdk/examples/electron-app/smoke.mjs` | fixture-example | 124 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `packages/sdk/examples/preflight-and-record.mjs` | fixture-example | 80 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `packages/sdk/examples/record-10s.mjs` | fixture-example | 41 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `packages/sdk/examples/record-with-paired-10s.mjs` | fixture-example | 78 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `packages/sdk/examples/record-with-privacy-filter.mjs` | fixture-example | 86 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `packages/sdk/examples/swift-app/Package.swift` | fixture-example | 25 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `packages/sdk/examples/swift-app/Sources/ScreenpipeExample/ScreenpipeExampleApp.swift` | fixture-example | 311 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `packages/sdk/examples/tauri-app/index.html` | fixture-example | 29 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `packages/sdk/examples/tauri-app/smoke.mjs` | fixture-example | 113 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `packages/sdk/examples/tauri-app/src-tauri/build.rs` | fixture-example | 7 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `packages/sdk/examples/tauri-app/src-tauri/src/main.rs` | fixture-example | 29 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `packages/sdk/examples/tauri-app/src/main.js` | fixture-example | 90 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `packages/sdk/examples/tauri-app/src/styles.css` | fixture-example | 24 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `packages/sdk/examples/tauri-app/vite.config.js` | fixture-example | 35 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `packages/sdk/index.d.ts` | generated | 232 | 文件头第4行 NAPI-RS 生成声明 |
| `packages/sdk/index.js` | generated | 316 | 文件头第5行 NAPI-RS 生成声明 |
| `packages/sdk/recorder-core/src/a11y.rs` | production | 36 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/sdk/recorder-core/src/audio.rs` | production | 277 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/sdk/recorder-core/src/lib.rs` | production | 139 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/sdk/recorder-core/src/platform/mod.rs` | production | 18 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/sdk/recorder-core/src/platform/recorder.rs` | production | 1652 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/sdk/recorder-core/src/platform/stub.rs` | production | 53 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/sdk/recorder-core/tests/sqlite_coordinator.rs` | test | 62 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `packages/sdk/session/index.d.ts` | production | 176 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/sdk/session/index.js` | production | 620 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/sdk/src/lib.rs` | production | 344 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/sdk/tauri/index.d.ts` | production | 96 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/sdk/tauri/index.js` | production | 128 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/sdk/tauri/rust/build.rs` | production | 24 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/sdk/tauri/rust/src/lib.rs` | production | 1211 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/assistant.ts` | production | 83 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/catalog-loading.ts` | production | 14 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/catalog.ts` | production | 243 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/chat-primitives.module.css` | production | 29 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/chat-primitives.tsx` | production | 178 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/cloud-workflow-chat.tsx` | production | 503 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/cloud-workflow-editor.tsx` | production | 237 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/cloud-workflow.module.css` | production | 30 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/cloud-workflow.ts` | production | 171 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/confidential-verification.tsx` | production | 84 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/context-composer.tsx` | production | 104 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/context-import.ts` | production | 216 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/context-import.worker.ts` | production | 7 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/context-tool.ts` | production | 108 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/controllability.ts` | production | 52 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/document-actions.module.css` | production | 25 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/document-actions.tsx` | production | 71 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/document-block-editor.module.css` | production | 143 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/document-block-editor.tsx` | production | 361 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/document-blocks.ts` | production | 85 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/document-export.ts` | production | 38 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/feedback-tool.ts` | production | 27 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/filters.ts` | production | 138 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/fixture-platform.ts` | fixture-example | 625 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `packages/workflows-ui/src/guide-assistant.tsx` | production | 124 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/guide-images.ts` | production | 40 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/guide-source-review.tsx` | production | 53 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/guide-video-panel.tsx` | production | 185 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/guide-video.ts` | production | 100 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/guide.ts` | production | 292 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/index.ts` | production | 37 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/inline-text.tsx` | production | 65 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/model-choice.module.css` | production | 17 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/model-choice.tsx` | production | 81 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/model.ts` | production | 303 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/navigation.ts` | production | 27 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/page-assistant.ts` | production | 16 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/platform.ts` | production | 188 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/procedure-markdown.ts` | production | 156 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/rich-text.module.css` | production | 100 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/rich-text.tsx` | production | 294 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/screenshots.ts` | production | 22 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/sidebar-shortcuts.ts` | production | 31 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/skill-document.ts` | production | 8 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/sop-document.module.css` | production | 54 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/sop-document.tsx` | production | 61 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/sop-screenshot.tsx` | production | 61 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/source-sop-screenshot.tsx` | production | 23 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/timing-disclosure.module.css` | production | 14 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/timing-disclosure.tsx` | production | 66 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/timing.ts` | production | 28 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/use-context-profile.ts` | production | 87 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/use-navigation-width.ts` | production | 141 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/use-source-screenshot.ts` | production | 57 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/use-workflow-run-activity.ts` | production | 62 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/use-workflow-usage.ts` | production | 28 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/video-edit-prompt.ts` | production | 6 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/video-tool.ts` | production | 161 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/web-platform.ts` | production | 89 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-answers.ts` | production | 30 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-assistant.module.css` | production | 118 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-assistant.tsx` | production | 460 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-collection.module.css` | production | 119 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-collection.tsx` | production | 75 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-details-sheet.tsx` | production | 24 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-document-exports.tsx` | production | 57 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-editor.module.css` | production | 266 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-editor.tsx` | production | 850 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-edits.ts` | production | 154 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-guide.module.css` | production | 644 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-guide.tsx` | production | 726 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-library.module.css` | production | 43 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-library.tsx` | production | 181 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-map-app-icon.tsx` | production | 181 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-map-assets.ts` | production | 52 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-map-graph.ts` | production | 119 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-map-layout.ts` | production | 84 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-map-model.ts` | production | 10 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-map-timing.ts` | production | 16 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-map.module.css` | production | 80 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-map.tsx` | production | 410 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-markdown.ts` | production | 24 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-more-actions.module.css` | production | 18 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-more-actions.tsx` | production | 93 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-question.module.css` | production | 27 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-questions.tsx` | production | 72 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-reading-views.tsx` | production | 60 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-replay.tsx` | production | 122 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-run-progress.tsx` | production | 79 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-search.tsx` | production | 183 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-step-evidence.module.css` | production | 45 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-step-evidence.tsx` | production | 144 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-variable-model.ts` | production | 75 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-variable-panel.tsx` | production | 296 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-variables.ts` | production | 210 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflow-version-panel.tsx` | production | 113 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflows-app.module.css` | production | 930 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `packages/workflows-ui/src/workflows-app.tsx` | production | 1365 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `scripts/benchmark-search-4474.ts` | test | 445 | 文件头明确 manual HTTP load benchmark |
| `scripts/capture-wedge-repro.sh` | production | 133 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `scripts/capture-wedge-repro.test.sh` | test | 33 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `scripts/check-doc-freshness.ts` | production | 148 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `scripts/dev-vm/provision.sh` | production | 120 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `scripts/dev-vm/run.sh` | production | 40 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `scripts/dev-vm/setup.sh` | production | 111 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `scripts/dev-vm/ssh.sh` | production | 14 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `scripts/dev/pr-evidence` | production | 63 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `scripts/dev/sp-dev-app` | production | 136 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `scripts/dev/sp-dev-cli` | production | 85 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `scripts/dev/sp-update-src` | production | 113 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `scripts/diagnostics-sample.test.ts` | test | 70 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `scripts/diagnostics-sample.ts` | production | 260 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `scripts/diagnostics-summarize.test.ts` | test | 74 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `scripts/diagnostics-summarize.ts` | production | 272 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `scripts/enrich-openapi.py` | production | 616 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `scripts/eval-meeting-summary-retrieval.py` | test | 86 | 离线 retrieval eval 入口 |
| `scripts/eval-semantic-replay.sh` | test | 363 | semantic replay eval 入口 |
| `scripts/evals/workflow-video/cases.ts` | test | 33 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `scripts/evals/workflow-video/contracts.test.ts` | test | 48 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `scripts/evals/workflow-video/grade.test.ts` | test | 46 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `scripts/evals/workflow-video/grade.ts` | test | 30 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `scripts/evals/workflow-video/regrade.ts` | test | 20 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `scripts/evals/workflow-video/run.ts` | test | 125 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `scripts/lib/skill-bundle.mjs` | production | 25 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `scripts/memory-leak/leak_hunt.py` | production | 1244 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `scripts/memory-leak/leak_probe.py` | production | 665 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `scripts/memory-leak/test_leak_hunt.py` | test | 98 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `scripts/native-test-fixtures/macos/display-fixture.mm` | fixture-example | 198 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `scripts/native-test-fixtures/macos/recorder-acceptance.py` | fixture-example | 170 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `scripts/native-test-fixtures/macos/title-churn.swift` | fixture-example | 66 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `scripts/package-attribution-carrier.py` | production | 625 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `scripts/package-attribution-dmg.py` | production | 126 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `scripts/regenerate-locks.sh` | production | 50 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `scripts/spec-kit.test.ts` | test | 92 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `scripts/tcc-grant/tcc-grant.sh` | production | 416 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `scripts/test-starter-skills.mjs` | test | 23 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `scripts/test_attribution_carrier.py` | test | 500 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `scripts/test_windows_browser_ads.ps1` | test | 446 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `scripts/update-openapi.sh` | production | 89 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `scripts/windows-focused-recorder.ps1` | production | 48 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `scripts/windows-uac-click.cs` | production | 21 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `scripts/windows-uac-session-launcher.ps1` | production | 25 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `scripts/windows/cpu-investigation/experiments/measure-ui-latency.ps1` | production | 81 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `scripts/windows/cpu-investigation/walker-fix-verification/verify-walker-fix.ps1` | production | 166 | 第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核 |
| `specs/001-local-ai-provider-defaults/fixtures/validate-local-ai-provider-cases.mjs` | fixture-example | 213 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `specs/001-local-ai-provider-defaults/fixtures/validate-local-ai-provider-cases.test.mjs` | fixture-example | 44 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `specs/007-telemetry-gates-retirement/evidence/20261121-acceptance-recovery/skills-local-import.spec.ts` | test | 99 | 独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest |
| `specs/008-uiux-design-system-refresh/evidence/prototype/uiux-design-review.html` | docs-agent | 502 | 文档/规格/Agent 工具产物；不属于产品构建 |
| `specs/023-acceptance-findings-repair/fixtures/verify-localization.mjs` | fixture-example | 53 | 样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现 |
| `vendor/cpal/asio-sys/asio-link/helpers.cpp` | vendor | 29 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/asio-sys/asio-link/helpers.hpp` | vendor | 16 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/asio-sys/build.rs` | vendor | 596 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/asio-sys/examples/enumerate.rs` | vendor | 60 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/asio-sys/examples/test.rs` | vendor | 17 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/asio-sys/src/bindings/asio_import.rs` | vendor | 7 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/asio-sys/src/bindings/errors.rs` | vendor | 113 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/asio-sys/src/bindings/mod.rs` | vendor | 1078 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/asio-sys/src/lib.rs` | vendor | 12 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/build.rs` | vendor | 14 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/examples/android.rs` | vendor | 82 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/examples/beep.rs` | vendor | 138 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/examples/enumerate.rs` | vendor | 74 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/examples/feedback.rs` | vendor | 181 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/examples/ios-feedback/build_rust_deps.sh` | vendor | 19 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/examples/ios-feedback/ios-src/AppDelegate.h` | vendor | 15 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/examples/ios-feedback/ios-src/AppDelegate.m` | vendor | 49 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/examples/ios-feedback/ios-src/ViewController.h` | vendor | 14 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/examples/ios-feedback/ios-src/ViewController.m` | vendor | 22 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/examples/ios-feedback/ios-src/main.m` | vendor | 18 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/examples/ios-feedback/src/feedback.rs` | vendor | 108 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/examples/ios-feedback/src/lib.rs` | vendor | 6 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/examples/record_wav.rs` | vendor | 197 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/examples/record_wav_aec.rs` | vendor | 177 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/examples/synth_tones.rs` | vendor | 191 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/examples/vpio_probe.rs` | vendor | 119 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/examples/wasm-beep/index.html` | vendor | 11 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/examples/wasm-beep/src/lib.rs` | vendor | 112 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/error.rs` | vendor | 292 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/host/alsa/enumerate.rs` | vendor | 109 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/host/alsa/mod.rs` | vendor | 1168 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/host/asio/device.rs` | vendor | 232 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/host/asio/mod.rs` | vendor | 138 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/host/asio/stream.rs` | vendor | 719 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/host/coreaudio/ios/enumerate.rs` | vendor | 43 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/host/coreaudio/ios/mod.rs` | vendor | 434 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/host/coreaudio/macos/enumerate.rs` | vendor | 152 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/host/coreaudio/macos/mod.rs` | vendor | 1554 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/host/coreaudio/macos/property_listener.rs` | vendor | 90 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/host/coreaudio/macos/vpio.rs` | vendor | 266 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/host/coreaudio/mod.rs` | vendor | 121 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/host/emscripten/mod.rs` | vendor | 422 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/host/jack/device.rs` | vendor | 268 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/host/jack/mod.rs` | vendor | 177 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/host/jack/stream.rs` | vendor | 464 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/host/mod.rs` | vendor | 32 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/host/null/mod.rs` | vendor | 160 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/host/oboe/android_media.rs` | vendor | 62 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/host/oboe/convert.rs` | vendor | 82 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/host/oboe/input_callback.rs` | vendor | 90 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/host/oboe/mod.rs` | vendor | 499 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/host/oboe/output_callback.rs` | vendor | 90 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/host/screencapturekit/enumerate.rs` | vendor | 119 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/host/screencapturekit/mod.rs` | vendor | 484 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/host/wasapi/com.rs` | vendor | 57 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/host/wasapi/device.rs` | vendor | 1079 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/host/wasapi/mod.rs` | vendor | 104 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/host/wasapi/stream.rs` | vendor | 560 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/host/webaudio/mod.rs` | vendor | 528 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/lib.rs` | vendor | 940 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/platform/mod.rs` | vendor | 796 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/samples_formats.rs` | vendor | 181 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
| `vendor/cpal/src/traits.rs` | vendor | 229 | 受管 vendor 副本；由所在 Cargo patch/README/许可证确认 |
