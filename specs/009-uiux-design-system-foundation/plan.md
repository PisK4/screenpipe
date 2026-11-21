<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Implementation Plan: SDD 008 F1 设计规范与共享控件

**Branch**: `feature/uiux-design-system-implementation` | **Date**: 2026-11-20 | **Spec**: [spec.md](spec.md)
**代码基线**：`3ce2c16a2d0ab7ba23238283e2e1105698ad9a13`

## Summary

把已加载的 Inter 接到正文默认字体角色，保留显式等宽技术内容；在不改变组件 API 和 Radix 行为的前提下统一共享控件视觉状态。先复用 SDD 008 已有 token、半径、减少动态效果规则和组件测试，再依据真实调用方审查结果做最小修正。提供仅开发 mock 可用的组件陈列页作为视觉检查入口。

## Technical Context

- **模块与路径**：`docs/`；`apps/screenpipe-app-tauri/app/`、`components/ui/`、`components/markdown/`、`components/__tests__/`。
- **语言与依赖**：中文 Markdown、TypeScript/React/Tailwind CSS、现有 Radix UI 与 Vitest；不新增依赖。
- **接口与调用方**：需保留共享控件的 props/ref、`asChild`、受控/非受控 value、Radix 键盘行为及现有 focus 语义；字体类被 App 内全体 React 页面消费，显式 mono 调用方需逐一核对。
- **数据与部署**：不改运行数据、用户设置、API 或原生端；陈列页只读合成状态，仅开发 mock 路由提供。
- **验证工具**：Bun、Vitest、TypeScript、`bun run dev:web` 浏览器 mock；仅受影响的前端检查，不构建 Tauri。
- **性能与资源约束**：无新增运行时逻辑和依赖；避免在公共组件引入逐帧或持续动画。

## Constitution Check

| 检查 | 本轮依据 |
|---|---|
| 范围、基线与阶段明确 | 本切片只承接 SDD 008 F1，基线固定为 `3ce2c16a…`；不把后续页面任务并入 |
| 复用现有模块并保兼容 | 复用既有 Inter、Tailwind 语义 token、Radix 组件与 CSS reduced-motion 规则 |
| 录制、隐私与资源约束 | 不触及录制、存储、权限、后端或用户数据；陈列页只用合成数据 |
| 本地 eval 与平台边界 | 定向 Vitest、typecheck 与浏览器 mock；不跨入原生边界，不声称实机通过 |
| 规格、任务与验收对应 | 以 FR/SC 映射任务；命令、截图和 not-run 项写入 acceptance |

## Project Structure

### 本切片文档

```text
specs/009-uiux-design-system-foundation/
├── spec.md
├── plan.md
├── tasks.md
└── acceptance.md
```

### 源码与测试

| 路径 | 计划操作 | 责任与影响 |
|---|---|---|
| `docs/DESIGN.md`、`docs/VISION.md` | 修改 | 明确本切片接受的字体、颜色、几何、密度、表面、动效和内容规则；VISION 只改 Design voice 留白条目 |
| `apps/screenpipe-app-tauri/app/globals.css`、`tailwind.config.ts`、`app/layout.tsx` | 修改 | 正文/mono token 与根字体变量一致；保留用户字号、主题、Inter 和 `--font-workflow-heading` |
| `apps/screenpipe-app-tauri/components/ui/{button,input,select,switch,tabs,dialog,alert-dialog,textarea,label,checkbox,validated-input,validated-textarea,model-picker,popover,dropdown-menu,context-menu,tooltip,card}.tsx` | 核心六控件及相邻组件按检查结果修改 | 共享接口兼容；正文默认无衬线，技术值保留 mono；焦点、禁用、按下、选中和控件/弹层半径按合同对齐 |
| `apps/screenpipe-app-tauri/components/ui/codeblock.tsx`、`components/markdown/code-block.tsx`、`components/file-viewer.tsx` | 审查，必要时修改 | 代码、路径和技术标识显式使用 mono；三个入口当前均已显式或通过 `--font-mono` 设置字体，除实测发现缺口外不改 |
| `apps/screenpipe-app-tauri/app/dev/ui-controls/page.tsx` | 新建 | 开发 mock 专用真实组件陈列，虚构值和状态 |
| `apps/screenpipe-app-tauri/components/__tests__/ui-controls-contract.test.tsx` | 新建 | 验证控件陈列结构和交互合同，不连后端、不持久化 |
| `apps/screenpipe-app-tauri/components/__tests__/{design-token-contract.test.ts,reduced-motion.test.ts,dialog-motion.test.tsx,sidebar-contrast.test.ts}`、`components/ui/{model-picker.test.tsx,validated-input.test.tsx}` | 按需扩展并复用 | 现有测试覆盖语义色/圆角/全局减动效/弹窗透明度及 ModelPicker 和受控输入；没有 Button、原生 Select、Switch、Tabs 的专门合同测试 |

### T002 调用方、测试与 fixture 基线盘点

- 正文字体由 `app/layout.tsx` 已加载的 Inter 提供；Tailwind 当前把 `font-sans`、`font-mono` 都指向等宽字体。显式技术文本消费者包括 `components/ui/codeblock.tsx`、`components/markdown/code-block.tsx` 和 `components/file-viewer.tsx`；三者当前都已设置 mono，不需为字体切换重写内容。
- 共享控件的高频调用样本：Button（`app/(main)/home/page.tsx`、`components/standalone-chat.tsx`、`components/settings/recording-settings.tsx`、`components/connected-share-dialog.tsx`）；Input（`components/chat/chat-history-view.tsx`、`components/settings/recording-settings.tsx`、`components/connected-share-dialog.tsx`）；Select（`components/settings/recording-settings.tsx`、`components/language-selector.tsx`、`components/settings/general-settings.tsx`）；Switch（`components/settings/general-settings.tsx`、`components/settings/recording-settings.tsx`、`components/settings/capture-filters/`）；Tabs（`components/chat-sidebar.tsx`、`components/settings/capture-filters/content-filters-card.tsx`）；Dialog（`components/connected-share-dialog.tsx`、`components/chat/chat-history-view.tsx`、`components/settings/recording-settings.tsx`）。这些仅用于回归抽样，不在 F1 改页面布局。
- 邻近平台例外：`components/chat/standalone/composer-settings-popover.tsx` 保留原生 `<select>` 以兼容 Windows WebView；不替换为 Radix Select。
- 可复用测试：`components/__tests__/design-token-contract.test.ts`（token/半径）、`reduced-motion.test.ts`（CSS 完成事件保障）、`dialog-motion.test.tsx`（Dialog/AlertDialog 只淡入淡出）、`sidebar-contrast.test.ts`（既有语义对比度）、`components/ui/model-picker.test.tsx`（选择器键盘及状态）、`validated-input.test.tsx`（受控值）。目前没有原生 Button/Input/Select/Switch/Tabs 组合合同；在 T006 中新增对真实控件的焦点、禁用和键盘组合检查，继续运行上述回归。
- 浏览器 fixture：`bun run dev:web` 固定设置 `NEXT_PUBLIC_SCREENPIPE_WEB_DEV=mock` 并安装内存 Tauri/引擎 mock；`app/dev/workflows-ux/page.tsx` 提供开发专用陈列范例。新陈列页复用相同 mock 环境开关，仅用本地合成值，不注入 recorder、用户设置或 Provider 数据。
- 实际调用位置由 `rg` 在本基线确认，提交前以测试结果验证范围；正式开发/生产构建不定义 mock 环境标记，陈列页返回空内容。

## Implementation & Dependencies

1. 固定 F1 的精确调用方、fixture 和测试范围（T001–T002）。
2. 更新视觉合同与字体/token 映射（T003）。
3. 先建立开发陈列页并拍摄共享控件改造前基线（T006），保证后续对照截图具有相同真实组件和 fixture。
4. 按核心控件、相邻控件/技术文本分两个提交面实施（T004–T005）。
5. 执行定向测试、类型检查、浏览器亮暗主题走查与对照截图，并完成验收/规格核对（T007–T008）。

同一文件按任务顺序修改，不并行编辑全局样式、公共控件或同一测试。后续 F2–F9 仅消费稳定的语义 token 和控件 API。

## Migration & Recovery

没有数据、配置、设置或路由迁移。若出现全局字体或控件回归，只回退本切片相关 CSS/类名和根布局映射，保留现有用户主题/字号存储与合同测试；不清理本地存储。

## Validation Plan

| 需求/场景 | 命令或操作 | 环境与 fixture | 预期结果 | 证据 |
|---|---|---|---|---|
| FR-001、SC-001/004 | `bun x vitest run --config vitest.config.ts components/__tests__/design-token-contract.test.ts`；`bun run typecheck` | `apps/screenpipe-app-tauri` | token、字体角色保持一致，普通 tertiary 文本在亮暗画布达到 4.5:1，类型通过 | `acceptance.md` |
| FR-002/003、SC-002/004 | `bun x vitest run --config vitest.config.ts components/__tests__/reduced-motion.test.ts components/__tests__/dialog-motion.test.tsx components/__tests__/sidebar-contrast.test.ts components/ui/model-picker.test.tsx components/ui/validated-input.test.tsx components/__tests__/ui-controls-contract.test.tsx` | jsdom、合成控件值 | 适用测试均匹配并通过；文字对比度满足合同 | `acceptance.md` |
| FR-004、SC-003/005 | `bun run dev:web`，访问 `/dev/ui-controls` | Chromium，浏览器 mock | 陈列只含合成值；亮/暗主题、键盘焦点、disabled/invalid、reduced-motion 可检查；记录截图和字体状态 | `acceptance.md` 与截图文件 |
| FR-006 | `git diff --check`；审查 `apps/screenpipe-app-tauri/package.json` 与锁文件 diff | WorkTree | 无新增依赖、无业务或数据改动 | `acceptance.md` |

实际 fixture、命令与匹配数在 T002 后确认；不适用的测试从精确命令中移除并记录理由。
