# Acceptance: SDD 008 F6b Connections 详情工作区

## 状态

- 当前状态：T001–T005 完成
- 初始代码基线：`a652a8a2bf0f70a9f9ed38b16d106d295a6fb838`
- 验收前同步：合入 `Master-2` 的 `62ea361b6`；合并提交 `7d7826e5b1e86c309ad4fdc25b85398b0a7eb78c`
- WorkTree：`feature/uiux-connections`
- 实际实施、命令、结果与视觉证据：按 T001–T005 记录于本文件。

## 范围证据

| 要求 | 检查 | 状态 |
|---|---|---|
| FR-001–007 / SC-001–004 范围与兼容 | 核对 `connections-section.tsx`、`app/(main)/home/page.tsx`、`components/workflows/integrated-workflows.tsx` 与 `workflow-source.test.tsx` | passed（T001）：普通目录复用现有连接详情逻辑；Home 提供深链 ID/分类/scope/request；Workflows 使用 `panelOnly` 和关闭回调；实现将普通呈现与对话框调用分开 |
| FR-001–004 / SC-001 | `bun x vitest run --config vitest.config.ts components/settings/__tests__/connection-detail-viewport.test.tsx` | expected-red（T002）：1 suite failed、0 tests；缺少待实现的 `connection-detail-viewport` 模块。三项测试定义了状态保持、ARIA、窄窗键盘/焦点和选中项变化合同 |
| FR-005–006 / SC-002 | `bun x vitest run --config vitest.config.ts components/settings/__tests__/connection-detail-viewport.test.tsx components/settings/__tests__/connection-credential-forms.test.tsx components/settings/__tests__/connection-descriptions.test.tsx components/settings/__tests__/integration-icon-keys.test.ts components/workflows/integrated-workflows.test.tsx` | passed（T003）：5 个文件、36 项通过；Workflows 的 `panelOnly` 和关闭回调既有回归通过。Home 深链行为仍走现有 `focusRequestId` effect，代码检查确认服务、分类、scope 和消费回调未改 |
| FR-003–004 / SC-003 | Chromium `dev:web`：`/home?section=connections`；1440×900、1024×768、900×720、640×720；打开/隐藏详情、Escape、窄窗关闭按钮；字体状态 `loaded` | passed（T004，合成 `ready` fixture）：宽屏详情并列/收起；窄窗浮层打开/关闭；每个视口 document/body scroll width 均等于视口宽度。收起时详情仍挂载、`aria-hidden=true`，按钮焦点恢复；Escape 与关闭按钮均可关闭且焦点返回。亮暗主题截图已保存 |
| FR-003–004 / SC-003：暗色对照 | 改动前使用基线 `a652a8a2bf0f70a9f9ed38b16d106d295a6fb838`、改后使用实现提交 `bef54b6bb`，同路由、Google Calendar 合成项和视口 | 截图：`evidence/before-1440x900-dark-selected.png`、`before-1024x768-dark-selected.png`、`before-900x720-dark-selected.png`、`before-640x720-dark-selected.png`；对应改后 `after-<宽>x<高>-dark-open.png` 与 `-dark-closed.png` |
| FR-003–004 / SC-003：亮色与关闭入口 | Chromium `dev:web`，1440×900 亮色展开；900×720 关闭按钮 | 截图：`evidence/after-1440x900-light-open.png`、`evidence/after-900x720-dark-close-button.png`；亮色检查为临时切换根节点主题类，不写入用户设置 |
| FR-007 / SC-004 | `bun run typecheck` | passed（T003）：`tsc --noEmit` 退出码 0 |
| FR-007 / SC-004 | `git diff --check` | passed（T004）：退出码 0 |

## T003 实施记录

- 普通连接目录接入 `ConnectionDetailViewport`，宽屏选中时并排显示详情，窄窗显示临时浮层；切换显示只改本地呈现状态，详情子树保持挂载。
- Home 明确发起的 `focusRequestId` 继续使用当前 Dialog，维持从聊天、Pipe trigger 等上下文带入连接 ID 和授权范围的直接设置流程。Workflows `panelOnly` 仍使用 Dialog 并保留关闭回调。
- 连接选择、查询、凭据、OAuth 与错误恢复处理仍由原有 `ConnectionsSection`/服务卡片执行；没有新增接口、依赖或持久设置。

## T004 浏览器证据与边界

- 服务以 `bun run dev:web -- --hostname 127.0.0.1` 启动，场景为 `ready`；截图来自 Chromium mock，不含真实凭据。改前基线截图取自 `a652a8a2b` 的独立只读 WorkTree；完成后移除了该临时 WorkTree。
- 改前选中 Google Calendar 时以 Dialog 遮罩目录；改后宽屏详情与目录并列，收起保留选择/详情节点，窄窗以临时浮层呈现。宽/窄视口均无页面级横向溢出；窄窗 Escape 和关闭按钮关闭后焦点回到显示按钮。
- 浏览器尝试点选 mock 中的 Linear 项时，组件因 mock 连接项未提供 `fields` 而在原有 `existing.fields.length` 读取处报错。该详情分支未由本轮改变；为完成布局验收使用字段完整的 Google Calendar 合成项。此观察属于 mock fixture 与现有连接项结构不一致，未把它描述成授权失败或生产连接器验证。
- `not-run`：真实 Tauri/WebKit、第三方 OAuth/授权、真实连接/断开及其他操作系统。浏览器 mock 不能证明这些边界。

真实 Tauri/WebKit、第三方授权和生产连接器行为不从浏览器 mock 推断。

## T005 收敛记录

- 调用方核对：Home 通过 `focusConnectionId`、分类、scope variant、递增请求号和消费回调传递深链；连接区仍在一个 effect 中应用完整请求。`IntegratedWorkflows` 继续传入 `panelOnly`，并依赖原 Dialog 的关闭回调。连接卡片的授权、断开和错误恢复仍由既有卡片与服务逻辑处理，没有移入视口容器。
- `openConnection` 核对：当前前端只有连接页读取并清除这个 sessionStorage 项，没有找到写入者；保留读取兼容。它设置目录当前选择，普通页面显示对应详情面板，不再强制弹出“设置连接”Dialog。这符合该页面新的普通详情呈现；显式 Home 请求与 `panelOnly` 仍使用 Dialog。
- 合入当前 `Master-2` 后复跑：`bun x vitest run --config vitest.config.ts components/settings/__tests__/connection-detail-viewport.test.tsx components/settings/__tests__/connection-credential-forms.test.tsx components/settings/__tests__/connection-descriptions.test.tsx components/settings/__tests__/integration-icon-keys.test.ts components/workflows/integrated-workflows.test.tsx`，5 个文件、36 项通过，退出码 0。
- 合入当前 `Master-2` 后复跑：`bun run typecheck`，通过，退出码 0。
- `git diff --check`：通过，退出码 0。
- 限制：Home 深链保持由代码路径复核，没有单独的 Home 组件级请求测试；真实第三方授权、连接/断开、副作用恢复及 Tauri/WebKit 仍为 `not-run`。浏览器 mock 和 jsdom 不证明这些行为。
