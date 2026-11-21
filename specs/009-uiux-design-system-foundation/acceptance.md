<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Acceptance: SDD 008 F1 设计规范与共享控件

## 当前状态

- 状态：已完成；T001–T008 均已完成。
- WorkTree：`/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe-worktrees/uiux-design-system-implementation`
- 分支：`feature/uiux-design-system-implementation`
- 实施起始基线：`3ce2c16a2d0ab7ba23238283e2e1105698ad9a13`
- 任务边界：每个完成项单独提交；T005 已在本地验证，提交 SHA 记录于 git 历史。

## 检查记录

| 需求/场景 | 检查与精确命令 | 环境、代码 SHA 与 diff | 结果/退出状态 | 证据、限制和下一步 |
|---|---|---|---|---|
| FR-001–006、SC-001–005：T001 范围建立 | 已阅读 SDD 008 spec/plan/tasks/roadmap/design-system contract/quickstart、项目 AGENTS、VISION、DESIGN 和 F1 入口测试 | `3ce2c16a2d0ab7ba23238283e2e1105698ad9a13`；尚无产品源码改动 | passed（文档范围） | 建立独立实施 SDD；不代表组件或产品验收通过 |
| FR-001–005：T002 调用方/fixture 盘点 | 搜索 `app/`、`components/` 的六类共享控件调用点、显式 mono 用法、既有测试和 `scripts/dev-web.ts` mock 环境开关 | 同一基线；结果记录在 `plan.md` 的 T002 小节 | passed（源码盘点） | 代码静态检索不能证明渲染、键盘、焦点或字体外观；T006/T007 运行合同测试和浏览器 mock |
| FR-001、SC-001/004：T003 视觉规范与字体/token | `bun x vitest run --config vitest.config.ts components/__tests__/design-token-contract.test.ts`；`bun run typecheck`；`git diff --check` | F1 WorkTree；定向测试 1 文件、7 项 | passed（7/7；typecheck exit 0；diff check exit 0） | Inter 变量映射至无衬线角色；mono 独立使用 `--font-mono`；tertiary token 在 #F6F6F3 与 #0A0A0A 背景的对比度均至少 4.5:1；保留字号、主题和 Workflow 标题字体 |
| FR-004、SC-003：T006 mock 陈列合同 | `bun x vitest run --config vitest.config.ts components/__tests__/ui-controls-contract.test.tsx` | F1 WorkTree；Chromium mock 路由 `/dev/ui-controls`，合成控件值 | passed（1 文件、5 项；无 React `act` 警告） | 测试确认仅 mock 可见、禁用按钮、输入错误关联、Select/Switch/Tabs/Dialog 交互、焦点返回、主题恢复且无 fetch/storage 写入；陈列页监听应用当前主题，避免系统主题异步初始化时按钮文案与画面不一致；共享控件样式在 T004/T005 完成，亮暗视觉已于 T007 记录 |
| FR-002、SC-002：T004 六类共享控件 | `bun x vitest run --config vitest.config.ts components/ui/shared-controls.test.tsx components/__tests__/ui-controls-contract.test.tsx components/__tests__/dialog-motion.test.tsx components/ui/model-picker.test.tsx components/ui/validated-input.test.tsx`；`bun run typecheck`；`git diff --check` | F1 WorkTree；Vitest/jsdom、合成状态；共享调用方见 `plan.md` T002 | passed（5 文件、19 项；typecheck exit 0；diff check exit 0） | 维持 Button/Input/Select/Switch/Tabs/Dialog props/ref/Radix 操作；普通文案用 sans，技术值可由调用方显式 mono；错误输入有 aria-invalid 焦点状态；Dialog 关闭名使用 `useGT` 当前语言；Select 菜单半径 8px，按钮/触发器 6px，菜单项 4px；弹窗继续只做 150ms 透明度动效。浏览器亮暗主题对照在 T007 归档 |
| FR-003、SC-001/002/004：T005 相邻控件与技术字体 | `bun x vitest run --config vitest.config.ts components/__tests__/design-token-contract.test.ts components/__tests__/reduced-motion.test.ts components/__tests__/dialog-motion.test.tsx components/__tests__/sidebar-contrast.test.ts components/ui/shared-controls.test.tsx components/ui/model-picker.test.tsx components/ui/validated-input.test.tsx components/__tests__/ui-controls-contract.test.tsx components/__tests__/file-viewer-html-render.test.tsx components/__tests__/file-viewer-preview-flow.test.tsx`；`bun run typecheck`；`git diff --check` | F1 WorkTree；jsdom 合成字段及文件查看器 fixtures；T005 改动 | passed（10 文件、46 项；typecheck exit 0；diff check exit 0） | Label 与验证控件关联；验证说明保留调用方 `aria-describedby`，失焦回调持续触发；对话框适配窄视口；弹出菜单和卡片标题遵循字体/表面层级；代码、路径继续等宽，普通错误/空态/操作文案改为无衬线；保留 Windows 原生 `<select>`。亮暗主题截图和完整视觉走查在 T007 记录 |
| FR-002–005、SC-002/004/005：T007 最终定向验证 | 在 `apps/screenpipe-app-tauri` 执行：`bun x vitest run --config vitest.config.ts components/__tests__/design-token-contract.test.ts components/__tests__/reduced-motion.test.ts components/__tests__/dialog-motion.test.tsx components/__tests__/sidebar-contrast.test.ts components/ui/shared-controls.test.tsx components/ui/model-picker.test.tsx components/ui/validated-input.test.tsx components/__tests__/ui-controls-contract.test.tsx components/__tests__/file-viewer-html-render.test.tsx components/__tests__/file-viewer-preview-flow.test.tsx`；`bun run typecheck`；`git diff --check` | WorkTree `befddd196`；Vitest/jsdom；Ego Browser Chromium mock `/dev/ui-controls`，1440×900、deviceScaleFactor 1；同一合成 fixture 和 Inter 字体已加载 | passed（10 文件、46 项；typecheck exit 0；diff check exit 0；视觉与交互走查通过） | 对照 `ui-controls-before-light.png`、`ui-controls-after-light.png`、`ui-controls-after-dark.png`；Tab 键焦点环可见，禁用按钮不可用，错误字段 `aria-invalid=true` 且描述文本可读，Radix Select 用键盘选项后状态更新；对话框 Escape 关闭并在关闭动画完成后归还焦点；reduced-motion 下对话框动画时长为 `0.00001s`，仍完成关闭。视口无横向溢出。Chromium 不证明 Tauri/WebKit、Windows 或 Linux 行为；原生 `<select>` 兼容通过保留调用方代码审查，不是实机测试。截图可见 Next.js 开发浮标，属于 mock 环境工具，不是产品 UI |
| FR-005/006、SC-003–005：T008 规格和范围核对 | `rg -n "/dev/ui-controls|ui-controls" apps/screenpipe-app-tauri/app apps/screenpipe-app-tauri/components`；`git diff --name-only 3ce2c16a2d0ab7ba23238283e2e1105698ad9a13..HEAD`；`git diff --check` | F1 WorkTree；全切片文件与规格对照 | passed（未发现依赖清单/锁文件变更、业务/API/数据/权限/录制变化；陈列路由只由 mock 环境门控且未接入导航） | `spec.md`、`plan.md`、`tasks.md`、`acceptance.md`、F1 总任务状态已对齐；本轮仅包含设计规则、共享控件、开发陈列和合同/验收材料。原生 Tauri/WebKit、Windows、Linux 未运行；不宣称跨平台验收。代码检查版本为 `befddd196`，T007 证据提交为 `d04701785` |
| FR-004、SC-005：T007 改前视觉基线 | Ego Browser TaskSpace 32；1440×900、亮色、`/dev/ui-controls`、Inter loaded；截图 `evidence/ui-controls-before-light.png` | WorkTree；合成 fixture；Chromium 开发 mock | passed（已保存基线） | 截图作为 T004/T005 改前对照；T007 使用相同路由、fixture、亮色主题和 1440×900 视口保存改后对照；额外保存改后暗色截图。Next.js 开发工具浮标可见，非产品 UI |

## 截图与剩余工作

- 改前截图：`evidence/ui-controls-before-light.png`；改后亮/暗主题截图：`evidence/ui-controls-after-light.png`、`evidence/ui-controls-after-dark.png`。
- 原生 Tauri/WebKit、Windows、Linux：not-run；本切片未触及原生边界，浏览器检查不能证明这些平台行为。
- 本 F1 切片没有剩余实现任务；后续 F2–F9 仍是 SDD 008 的独立工作切片。
