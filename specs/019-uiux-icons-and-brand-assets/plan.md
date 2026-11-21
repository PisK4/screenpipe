# Implementation Plan: 通用图标与品牌素材

**Branch**: `feature/uiux-interaction-states` | **Date**: 2026-11-20 | **Spec**: [spec.md](spec.md)
**代码基线**：`175119893`

## Scope and Callers

| 总任务 | 实际调用方 | 定向验证 |
|---|---|---|
| T026 | `components/ui/codeblock.tsx`、`components/chat/standalone/standalone-chat-header.tsx`、`components/browser-sidebar.tsx` | 新增/现有代码块测试、`standalone-chat-header.test.tsx`、`browser-sidebar.test.tsx` |
| T027 | `components/settings/tool-logos.tsx`、`components/connected-share-app-icon.tsx`、`components/settings/connections-section.tsx`、`public/images/` | 静态资产盘点；无新增素材时记录来源边界和回退 |
| T028 | 连接目录 `IntegrationIcon` 与连接卡片操作 | `components/settings/__tests__/integration-icon-keys.test.ts`、连接目录现有测试、前端浏览器 mock |

## Implementation Decisions

- 复用已安装的 `lucide-react`，不建图标包装层或注册中心。
- 仅给本轮实际触及的按钮补名称/焦点，避免把 T020 已覆盖的其它页面扩成全量审计。
- 现有本地图片和内联品牌图继续使用；未知品牌使用通用 `Send` 图标。若盘点未发现缺失项，不新增资产。
- 连接状态继续由当前连接记录、授权结果和状态文字提供，品牌图不承担状态含义。

## Validation

- 每个任务运行其受影响的定向 Vitest；涉及 TS/TSX 时运行 `bun run typecheck`。
- T028 用浏览器 mock 检查连接目录的合成连接状态、亮暗主题和布局；记录截图及视口。
- 真实 Tauri/WebKit、VoiceOver、真实授权和第三方服务标为 `not-run`。
