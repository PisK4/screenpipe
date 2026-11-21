<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Implementation Plan: SDD 008 F3 聊天与 Ask

**Branch**: `feature/uiux-chat-ask` | **Date**: 2026-11-20 | **Spec**: [spec.md](spec.md)
**代码基线**: `8417f6ad94e47a4efcd469c9179b4d4acc2c7ce3`；包含已验收 F2 主窗口外框。无其他改动。

## Summary

沿用 `useChatInspector` 得到的当前会话来源与产物，取代窄弹层为宽屏并排上下文栏和窄屏临时对话层。面板开合用现有内存态，不触碰 `BrowserSidebar` 已有的会话持久状态；聊天消息树持续挂载。仅在有直接视觉收益的聊天阅读/输入/来源组件中对齐 F1 层级。

## Technical Context

- **模块与路径**：`apps/screenpipe-app-tauri/components/standalone-chat.tsx`、`components/chat/chat-inspector.tsx`、`components/chat/standalone/{chat-main-pane,chat-message-list,composer-input-box,chat-composer}.tsx` 及对应测试。
- **语言与依赖**：TypeScript/React；使用项目现有 Radix Dialog 和 Tailwind，不新增依赖。
- **接口与调用方**：`StandaloneChat` 是主调用方；`useChatInspector(messages, pipeRunArtifactSource)` 是来源/产物数据入口；`ChatInspector` 仍用 `onOpenFile` 进入既有文件预览回调。`BrowserSidebar` 只接收已算好的保留宽度，不改变 API/持久化合同。
- **数据与部署**：无数据、API、路由或部署变化；mock 使用合成会话。
- **验证工具**：定向 Vitest、`bun run typecheck`、`git diff --check`、README 的 `bun run dev:web` Chromium mock；无窗口/IPC 改动则不运行 Tauri。
- **性能与资源约束**：开合不得触发额外查询或重新创建聊天组件；不做生产构建或全仓测试。

## Constitution Check

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线与阶段明确；后续建议未被当作授权 | 本 F3 切片从 F2 已验收提交 `8417f6ad` 建立独立分支，用户已授权完成 SDD 008 |
| 复用现有模块；兼容、迁移和恢复路径明确 | 复用 `useChatInspector`、来源跳转、文件打开和 Radix Dialog；不迁移，回退仅限 UI 文件 |
| 适用的录制持久化、单 writer、隐私与资源约束已覆盖 | 无录制、DB、采集或权限变化；不读取真实 Provider 密钥 |
| 本地 eval 和目标平台验证进入任务，原生检查使用官方队列 | React 验收按 F3 测试和浏览器 mock；原生浏览器子窗行为不变，不运行原生构建 |
| 需求、任务与验收对应；未执行和阻塞不会算通过 | 每个 task 更新对应 acceptance 行；Tauri/跨平台明确 not-run |

## Project Structure

### Documentation (this feature)

```text
specs/011-uiux-chat-ask/{spec.md,plan.md,tasks.md,acceptance.md}
```

### Source Code (repository root)

| 路径 | 操作 | 责任与影响 |
|---|---|---|
| `apps/screenpipe-app-tauri/components/standalone-chat.tsx` | 修改 | 连接触发器、上下文列和既有浏览器/分屏宽度预算；保留聊天树常驻 |
| `apps/screenpipe-app-tauri/components/chat/chat-inspector.tsx` | 修改 | 用同一内容组件呈现宽屏上下文列与窄屏 Dialog；保留来源/产物动作和空态 |
| `apps/screenpipe-app-tauri/components/chat/chat-inspector.test.tsx` | 修改 | 验证开合、ARIA、ESC/焦点、空态、文件回调和状态保留 |
| `apps/screenpipe-app-tauri/components/chat/standalone/chat-main-pane.tsx` | 按需修改 | 只在当前实际层级不足时整理阅读列，不改变对话生命周期 |
| `apps/screenpipe-app-tauri/components/chat/standalone/chat-message-list.tsx` | 按需修改 | 长对话、工具状态及来源表现；保留真实错误和来源路径 |
| `apps/screenpipe-app-tauri/components/chat/standalone/composer-input-box.tsx`、`chat-composer.tsx` | 按需修改 | 输入区的紧凑层级和焦点；保留提交/停止/队列/附件行为 |
| `apps/screenpipe-app-tauri/components/chat/source-citation-footer.tsx` | 按需修改 | 仅当上下文面板集成暴露可访问性缺口时修改；保留引用结构和跳转 |
| `apps/screenpipe-app-tauri/components/chat/standalone/*.test.tsx` | 按需修改 | 仅覆盖实际改动的聊天 UI 状态；不做镜像实现的快照测试 |

## Implementation & Dependencies

1. 先用现有来源、产物和会话测试确定行为基线并补足可访问的面板合同。
2. 将 `ChatInspector` 内容保持为纯展示组件；开合由 `StandaloneChat` 的临时 React 状态控制。宽屏面板在同一 flex 容器中并排，窄屏用 Radix Dialog 做浮层及焦点约束。
3. 将上下文占用宽度合入 `BrowserSidebar.additionalReservedWidth`，使两侧面板共存时仍遵守浏览器现有最小对话宽度计算；不修改 `BrowserSidebar` 存储。
4. 最后整理实际需要的消息/输入层级，保留 F1 字体、圆角、焦点和动效合同。

同一个 `standalone-chat.tsx` 以及 header/聊天状态所有者顺序串行修改，不并行分派。

## Migration & Recovery

无数据或设置迁移。面板开合不写 URL、设置、会话文件或 localStorage。来源/产物依赖原 hook 和消息对象。回退不删除 `browserState`、会话文件或用户消息；若窄屏焦点行为无法可靠复现，保留原 popover 并将功能标为未完成，不使用自制不完整焦点陷阱。

## Validation Plan

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期结果 | 证据位置 |
|---|---|---|---|---|
| FR-001–004，SC-001–002 | `bun x vitest run --config vitest.config.ts components/chat/chat-inspector.test.tsx lib/hooks/use-chat-inspector.test.ts components/chat/source-citation-footer.test.tsx` | jsdom 合成引用/产物/空态 | 面板状态、数据、焦点和来源回调合同通过 | `acceptance.md` |
| FR-005，SC-003 | `bun x vitest run --config vitest.config.ts components/chat/standalone/chat-main-pane.test.tsx components/chat/standalone/chat-message-list.test.tsx components/chat/standalone/composer-input-box.test.tsx components/__tests__/standalone-chat-stop.test.ts`（仅运行仍存在且覆盖实际修改的文件） | jsdom 合成长对话、流式、错误和来源 | 现有消息、错误、停止与来源用法通过 | `acceptance.md` |
| FR-001–007，SC-002–005 | `bun run typecheck`; `git diff --check` | F3 WorkTree | 类型和差异格式检查通过 | `acceptance.md` |
| FR-002–006，SC-002–003 | `bun run dev:web` 的 Home 聊天路线 mock | 合成上下文；1440×900、1024×768、900×720、640×720；亮/暗主题 | 宽屏并排、窄屏弹层、关/开/ESC、无横溢，截图同路由/字号/主题 | `evidence/` |

## Complexity Tracking

- 窄屏和宽屏采用两种展示容器、共享一份来源数据，是为满足浮层焦点管理与桌面并排几何；不新增面板存储、抽象布局框架或通用业务状态 API。
