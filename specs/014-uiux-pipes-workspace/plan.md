# Implementation Plan: SDD 008 F6a Pipes 任务详情面板

**Branch**: `feature/uiux-pipes` | **Date**: 2026-11-20 | **Spec**: [spec.md](spec.md)
**代码基线**：`e4d8d7e5e3c77376e4307a2baef23bfffbfb10f4`

## Summary

为现有 Pipes 主从布局增加局部详情显示状态和响应式面板容器。列表选择及详情数据状态继续由 `PipesSection` 持有；详情通过 CSS 隐藏/显示而不卸载，开合不调用现有选择与加载回调。宽屏保留并列布局，窄窗口在列表之上显示临时面板；关闭入口和 Escape 归还焦点。

## Technical Context

- **模块与路径**：`apps/screenpipe-app-tauri/components/settings/pipes-section.tsx`；新增 `components/settings/pipe-detail-viewport.tsx` 和相应组件测试。
- **语言与依赖**：现有 React、Tailwind CSS、Vitest、Testing Library 与 `lucide-react`；无新依赖。
- **接口与调用方**：Home 的 Pipes 分区挂载 `PipesSection`；内部列表通过 `selectPipe` 选择任务，现有深链可以选择任务；只包裹已有列表与详情节点，不更改公共 props、路由或 Tauri 命令。
- **数据与部署**：纯前端展示，不改 API、执行、配置、存储、OS 权限或平台部署。
- **验证工具**：Bun 定向 Vitest、`bun run typecheck`、`git diff --check`、`bun run dev:web` Chromium mock。
- **性能与资源约束**：不增加轮询、查询、渲染依赖或全局事件；仅在面板打开期间监听 Escape 与视口变化（若实现需要）。

## Constitution Check

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线与阶段明确 | spec 固定完整 SHA，采用 F6a 已批准的 Pipes 范围；不涵盖 Connections。 |
| 复用现有模块；兼容、迁移和恢复路径明确 | 选择与数据仍由 `PipesSection` 管理；无数据迁移，回退前端切片可恢复。 |
| 录制持久化、单 writer、隐私与资源约束 | 不触及采集、存储、密钥、权限或录制路径。 |
| 本地 eval 和目标平台验证进入任务 | 定向 Vitest、类型检查、Chromium mock；不触及原生边界，不做原生构建。 |
| 需求、任务与验收对应 | tasks 按规格、回归、实现、视觉证据、收尾分阶段；结果写入 acceptance。 |

## Project Structure

### Documentation (this feature)

```text
specs/014-uiux-pipes-workspace/
├── spec.md
├── plan.md
├── tasks.md
└── acceptance.md
```

### Source Code

| 路径 | 创建/修改/删除 | 责任与影响 |
|---|---|---|
| `apps/screenpipe-app-tauri/components/settings/pipes-section.tsx` | 修改 | 连接局部可收起容器；保留列表选择、深链、执行、创建和任务详情内容。 |
| `apps/screenpipe-app-tauri/components/settings/pipe-detail-viewport.tsx` | 新增 | 显示/隐藏按钮、宽窄视口呈现、Escape 与焦点归还；不拥有 Pipe 数据。 |
| `apps/screenpipe-app-tauri/components/settings/__tests__/pipe-detail-viewport.test.tsx` | 新增 | 覆盖可访问控制关系、状态保持、Escape 和焦点归还。 |
| `specs/008-uiux-design-system-refresh/tasks.md` | 收尾时修改 | 仅在 F6a 验收完成后勾选总任务 T013。 |

## Implementation & Dependencies

1. 写 `PipeDetailViewport` 行为合同测试并记录基线失败；测试与组件实现顺序执行。
2. 实现局部开合、宽屏两列/列表扩展、窄窗临时浮层、关闭/Escape/焦点归还；已有 list/detail 节点维持挂载。
3. 将 `PipesSection` 现有 JSX 接入容器，测试既有选中/深链/创建状态和请求边界。
4. 在真实 `dev:web` mock 夹具中检查 1440×900、1024×768、900×720、640×720 的开合与溢出，保存截图及完整测试结果。

不得因容器包裹而变更 `selectPipe`、`toggleExpand`、`expandedRef`、`fetchLogs`、`fetchExecutions` 的语义。

## Migration & Recovery

无数据迁移、配置迁移或不可逆操作。回退本切片即可恢复详情常显布局。不要更改 Pipes 设置、localStorage、服务端任务或任何真实用户令牌。

## Validation Plan

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期结果 | 证据位置 |
|---|---|---|---|---|
| FR-001、SC-001 | `bun x vitest run --config vitest.config.ts components/settings/__tests__/pipe-detail-viewport.test.tsx` | 组件测试合成列表/详情 | 名称、expanded/controls 关系正确 | `acceptance.md` T002/T004 |
| FR-002、FR-005、SC-002 | 同上及 Pipes 相关现有定向测试 | Testing Library 合成任务 | 收起/打开后子树和选择保持；开合本身不触发副作用 | `acceptance.md` T003/T004 |
| FR-003/004、SC-003 | `bun run dev:web`；按指定视口与主题检查 | Chromium app mock、假 Pipes 数据 | 宽屏可收起，窄窗可开关和 Escape 关闭，焦点归还，无页面级横向溢出 | `acceptance.md` T004 |
| FR-006、SC-004 | `bun run typecheck` 与 `git diff --check` | 当前 WorkTree | 类型和差异格式检查通过；无依赖/接口/存储变化 | `acceptance.md` T004/T005 |

`acceptance.md` 应记录被测 SHA、精确命令、退出码、mock/fixture、截图路径和未执行检查。
