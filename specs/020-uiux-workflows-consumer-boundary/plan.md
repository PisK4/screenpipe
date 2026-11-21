# Implementation Plan: Workflows 消费端字体角色

**Branch**: `feature/uiux-interaction-states` | **Date**: 2026-11-20 | **Spec**: [spec.md](spec.md)
**代码基线**：`597dfd5c277dd7edc975283a844f4074a1ca96fa`

## Scope and Callers

| 变更位置 | 消费者 | 验证入口 |
|---|---|---|
| `packages/workflows-ui/src/workflow-collection.module.css` | 桌面 `WorkflowsApp`、独立 Web `/`、`/preview`、`/enterprise-preview` | 两个宿主分别检查普通控件和工作流标题的计算字体；独立 Web 使用 `/preview` fictional fixture |
| `apps/screenpipe-app-tauri/components/workflows/integrated-workflows.tsx`、`app/dev/workflows-ux/page.tsx` | 桌面 `desktopWorkflowsPlatform`；开发预览使用 fixture adapter | `components/workflows/{integrated-workflows,cloud-workflows,workflow-loading,workspace-width}.test.tsx` 及 `/home?section=workflows` mock |
| `apps/screenpipe-workflows-web/app/workflows-client.tsx`、`app/preview/page.tsx`、`app/globals.css` | Web adapter 与 fixture adapter | `bun run typecheck`；浏览器 `/preview`；浏览器访问主宿主路由时只核其加载边界，不提供真实 API 数据 |

## Implementation Decisions

- 调整共享目录的正文字体默认值，使其遵循 F1 `Inter` 无衬线角色。
- 在目录标题上显式保留 Workflow 专用标题角色，避免把普通控件修正误当作移除标题设计。
- 不新增字体下载、包、宿主属性、数据接口或样式选项。
- 先后核对桌面 `data-desktop-appearance` 覆盖与 Web 缺省变量回退；分别验证两个消费者，不能从单个 mock 推断共享包的双端效果。

## Validation

- 桌面前端：在 `apps/screenpipe-app-tauri` 执行定向 Workflows Vitest 与 `bun run typecheck`。
- 独立 Web：在 `apps/screenpipe-workflows-web` 执行 `bun run typecheck`。
- Chromium：固定 1440×900，亮/暗主题下分别读取排序控件与卡片标题的 computed font、字体加载状态和横向宽度，并保存改前/改后截图。
- 不运行 workflow editor 全量交互 eval；本轮不改编辑、执行、存储、拖拽或保存行为。
