---
description: "SDD 008 F8 Workflows 消费端字体角色核对与修正"
---

# Feature Specification: Workflows 消费端字体角色

**Feature Branch**: `feature/uiux-interaction-states`
**Created**: 2026-11-20
**Status**: Complete
**Input**: 执行 SDD 008 T029，核对桌面 Workflows 与独立 Web 应用对 F1 字体角色的共同遵守情况。

## Baseline & Scope

- **代码基线**：`597dfd5c277dd7edc975283a844f4074a1ca96fa`。
- **覆盖模块**：`packages/workflows-ui/src/workflow-collection.module.css`；桌面消费者 `apps/screenpipe-app-tauri/components/workflows/integrated-workflows.tsx` 和 `/dev/workflows-ux` 合成入口；Web 消费者 `apps/screenpipe-workflows-web/app/workflows-client.tsx`、`app/preview/page.tsx` 与根字体样式。
- **当前问题**：共享目录的基础字体把 `--font-workflow-heading` 当作普通文字的首选回退。独立 Web 宿主没有 `--font-sans` 或 `--font-workflow-heading`，导致“Sort workflows”等控件计算为 Space Grotesk。目录和工具栏按钮也继承这项默认值。
- **目标**：普通目录文字和控件使用 F1 无衬线正文角色；工作流卡片标题继续使用专用 Workflow 标题角色。桌面集成和独立 Web 消费者均遵守此区分。
- **非目标**：不重写共享包、不更改执行、存储、来源权限、云/本地适配器、窗口行为或历史 Cue 品牌/路径；不新增 API、依赖、主题设置、布局偏好或远程字体请求。

## User Scenarios & Testing

用户在桌面或独立 Web 的 Workflow 目录中搜索、排序和切换视图时，普通控件清楚、易读；工作流名称保留专用标题字体。两个宿主继续消费同一共享 UI。

## Functional Requirements

- **FR-001**：共享 Workflow 目录的正文、表单控件与普通操作使用 Inter/系统无衬线回退，不以 Workflow 标题字体作为正文回退。
- **FR-002**：工作流标题继续使用专用 Workflow 标题角色；桌面及独立 Web 宿主的层级保持一致。
- **FR-003**：共享样式变化分别在桌面集成入口和独立 Web 入口检查；浏览器 mock 与合成预览不得冒充真实桌面或生产服务验收。
- **FR-004**：变化只影响呈现，不改变 Workflows 执行、持久化、数据来源、权限、云/本地行为或存储键。

## Migration & Recovery Boundaries

- 无数据、设置、API 或依赖迁移。
- 只变更共享 CSS 与对应规格；可通过回退该 CSS 提交恢复原样式。
- 浏览器证据使用桌面 mock 与独立 Web fictional preview。真实 Tauri/WebKit、企业登录、真实服务和真实执行状态另行标记。
