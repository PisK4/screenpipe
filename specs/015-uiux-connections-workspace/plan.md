# Implementation Plan: SDD 008 F6b Connections 详情工作区

**Branch**: `feature/uiux-connections` | **Date**: 2026-11-20 | **Spec**: [spec.md](spec.md)
**代码基线**：`a652a8a2bf0f70a9f9ed38b16d106d295a6fb838`

## Summary

普通连接页把当前 Dialog 详情改为组件内的宽屏并列面板和窄窗临时浮层。连接选择与业务详情仍由 `ConnectionsSection` 持有；隐藏时通过视觉隐藏保留详情子树。`panelOnly` 保留原 Dialog，避免改变 Workflows 嵌入行为。

## Technical Context

- **实现文件**：`components/settings/connections-section.tsx`；可新增 `components/settings/connection-detail-viewport.tsx` 与测试。
- **调用方**：`app/(main)/home/page.tsx` 为普通连接设置和深链入口；`components/workflows/integrated-workflows.tsx` 使用 `panelOnly` 并依赖 Dialog 关闭回调。
- **业务状态**：`selected`、`requestedScopeVariant`、`selectedTile`、`renderPanel()`、`refreshIntegrationConnection()` 和既有卡片负责连接数据、授权与恢复；容器不得接管这些状态或调用方。
- **测试 fixture**：现有 `connection-credential-forms.test.tsx`、`connection-descriptions.test.tsx`、`integration-icon-keys.test.ts`，新增容器行为测试；Workflows 的 `integrated-workflows.test.tsx` 验证调用合同。
- **验证**：Bun 定向 Vitest、`bun run typecheck`、`git diff --check`、`bun run dev:web` Chromium mock。
- **性能/隐私**：无新请求、轮询、持久状态、连接遥测字段或真实凭据；不改变连接组件挂载生命周期。

## Constitution Check

| 检查 | 本轮处理 |
|---|---|
| 范围与基线 | 完整 SHA 固定；只实现 F6b 详情呈现合同。 |
| 调用方和兼容 | Home 深链与 Workflows `panelOnly` 明确保留并定向验证。 |
| 隐私、授权与数据 | 不触及凭据或授权逻辑，原错误恢复和业务处理留在现有组件。 |
| 实际验收 | 浏览器 mock 证明前端布局，不替代 Tauri/WebKit 或真实第三方授权。 |
| 规格一致性 | 每个任务更新独立 tasks 与 acceptance，所有结果按实记录。 |

## Implementation & Dependencies

1. 为局部容器建立行为测试，验证 ARIA、状态保留、窄窗 Escape/焦点及选择变化。
2. 增加/复用局部视口模式并接入普通连接页；宽屏选中时目录与详情并列，收起后目录扩展；窄窗提供临时详情浮层。
3. 保持 `panelOnly` 使用原 Dialog；验证 Home 深链与 Workflows 关闭回调。
4. 执行连接相关回归、类型检查、浏览器 mock 视口/主题检查并保存前后截图。
5. 收敛任务、更新 SDD 008 T014；记录原生及真实授权检查边界。

## Migration & Recovery

无状态迁移。所有新增呈现状态为组件本地内存状态；回退该前端切片恢复原 Dialog 详情。

## Validation Plan

| 范围 | 检查 | 环境/证据 |
|---|---|---|
| FR-001–004 / SC-001 | `bun x vitest run --config vitest.config.ts components/settings/__tests__/connection-detail-viewport.test.tsx` | 合成 DOM；可访问关系、状态与键盘行为 |
| FR-005–006 / SC-002 | 连接凭据/描述/icon tests 与 `components/workflows/integrated-workflows.test.tsx` | mocks；保留连接业务及嵌入关闭合同 |
| FR-003–004 / SC-003 | `bun run dev:web`，同一连接 fixture 与视口 | Chromium；1440×900、1024×768、900×720、640×720；开合、焦点、溢出 |
| FR-007 / SC-004 | `bun run typecheck`、`git diff --check` | 本地 WorkTree，无新依赖/持久状态 |

未运行的真实 Tauri/WebKit、第三方 OAuth 与原生授权须标为 `not-run`。
