# Acceptance: 通用图标与品牌素材

## 状态

- 当前状态：T001–T003 完成。
- 切片基线：`175119893`。
- WorkTree：`feature/uiux-interaction-states`。
- 真实 Tauri/WebKit、VoiceOver、真实连接授权和第三方服务：`not-run`。

## T001 / SDD 008 T026

- 状态：passed。
- 基线：`1751198937569432448e4dabd3c6c5e5da8676c0`。
- 调用方：`components/ui/codeblock.tsx`、`components/chat/standalone/standalone-chat-header.tsx`、`components/browser-sidebar.tsx`。
- 改动：代码块下载/复制改用 Lucide `Download`、`Copy`、`Check`，保留 16px 图标和既有按钮尺寸；聊天历史按钮增加显式可访问名称；浏览器后退、前进、Cookie 和重载按钮增加语义焦点环；装饰图标标记为隐藏。没有改动点击行为、路由、浏览器状态或原生命令。
- 回归文件：`components/ui/codeblock.test.tsx`、`components/chat/standalone/standalone-chat-header.test.tsx`、`components/browser-sidebar.test.tsx`。
- 定向测试：在 `apps/screenpipe-app-tauri` 执行 `bun x vitest run --config vitest.config.ts components/chat/standalone/standalone-chat-header.test.tsx components/browser-sidebar.test.tsx components/ui/codeblock.test.tsx`；3 个文件、18 项通过，退出码 `0`。
- 类型检查：在 `apps/screenpipe-app-tauri` 执行 `bun run typecheck`；退出码 `0`。
- 空白检查：在仓库根执行 `git diff --check`；退出码 `0`。
- 未运行：真实 Tauri/WebKit、VoiceOver、真实浏览器会话授权及第三方服务；它们不由 jsdom 测试证明。

## T002 / SDD 008 T027

- 状态：passed（无缺失资产需要新增）。
- 基线：`0b209fc94`（T026 提交）。
- 核对调用方：`components/settings/tool-logos.tsx`、`components/settings/connections-section.tsx`、`components/connected-share-app-icon.tsx`、`components/connected-share-dialog.tsx`、`components/meeting-notes/meeting-share-menu.tsx` 与 `public/images/`。
- 核对结果：设置连接目录用本地图片或内联图形呈现服务品牌；Cursor、Slack、Obsidian 使用既有组件/内联图形，分享入口的 Linear、Notion 使用 `/images/linear.svg`、`/images/notion.svg`，Slack 和 Obsidian 使用内联图形。`IntegrationIcon` 对未知 key 回退到 Lucide `Send`。品牌标记与连接状态分别由 `IntegrationIcon` 和连接卡片状态/文字呈现。
- 静态资源路径检查：在仓库根执行 `bun -e 'import { readFileSync, existsSync } from "node:fs"; const files = ["apps/screenpipe-app-tauri/components/settings/connections-section.tsx", "apps/screenpipe-app-tauri/components/connected-share-app-icon.tsx"]; const refs = files.flatMap((file) => [...readFileSync(file, "utf8").matchAll(/src="(\\/images\\/[^\\"]+)"/g)].map((m) => [file, m[1]])); const missing = refs.filter(([, ref]) => !existsSync(`apps/screenpipe-app-tauri/public${ref}`)); console.log(JSON.stringify({references: refs.length, missing}, null, 2));'`；51 个字面 `/images/` 引用，缺失路径 `[]`。`ConnectedShareAppIcon` 的两条动态路径另外核对到同名本地 SVG 存在。
- 来源/版本/许可边界：现有 Linear、Notion 素材由仓库提交 `7718419a3d26d3cc7580258844c1dfbd8d0de169` 引入；该提交未记录上游固定版本或许可/品牌要求。其余历史素材也未在本轮重新溯源或核验许可。没有新增或改动素材，因此没有新的第三方来源或许可声明；不得将仓库提交误写成上游素材版本或授权证明。
- 结果：不新增素材、不加图标依赖、不产生 CDN 请求；未登记品牌继续使用通用 `Send` 回退。逐项补齐旧素材来源和许可资料不属于本任务证据，保留为后续素材治理风险。
- 未运行：真实 Tauri/WebKit、品牌方授权确认和第三方连接授权；静态路径检查不证明图形法律许可或真实连接状态。

## T003 / SDD 008 T028

- 状态：passed。
- 代码版本：T028 实现、测试与视觉证据提交 `597dfd5c2`；父提交为 `add91a5291df7c80884ac40903877c5b398efca9`。
- 源码与测试：`connections-section.tsx` 为已连接行的 `Try in Chat` 增加 `focus-visible` 可见焦点状态；`integration-icon-keys.test.ts` 覆盖未知品牌回退到 Lucide `Send` 且已知 Slack 不回退；`connection-descriptions.test.tsx` 覆盖 Linear 品牌图与连接状态图标分离、`Try in Chat` 名称、点击事件隔离。
- 定向测试：在 `apps/screenpipe-app-tauri` 执行 `bun x vitest run --config vitest.config.ts components/settings/__tests__/integration-icon-keys.test.ts components/settings/__tests__/connection-descriptions.test.tsx`；2 个文件、21 项通过，退出码 `0`。
- 类型检查：在 `apps/screenpipe-app-tauri` 执行 `bun run typecheck`；退出码 `0`。
- 空白检查：在仓库根执行 `git diff --check`；退出码 `0`。
- 浏览器 mock：`NEXT_PUBLIC_SCREENPIPE_WEB_DEV=mock NEXT_PUBLIC_SCREENPIPE_WEB_SCENARIO=ready NEXT_PUBLIC_SCREENPIPE_WEB_API_PORT=3030 bun x next dev -H 127.0.0.1 -p 1427`；路由 `/home?section=connections`，合成 ready 数据。
- 视觉证据：
  - [暗色 1440×900，键盘焦点](evidence/t028/connections-dark-1440x900-focus.png)：`Try in Chat` 获得焦点时可见背景和 2px 焦点环；5 个已连接操作均有可访问名称。
  - [亮色 1440×900](evidence/t028/connections-light-1440x900.png)：Linear、Notion 品牌图加载成功，连接状态以独立 Check 图标显示。
  - [暗色 900×720](evidence/t028/connections-dark-900x720.png)：连接目录仍可扫描，`document.scrollWidth === innerWidth`，无横向溢出。
- 浏览器检查结果：亮色与暗色根主题均实际检查；1440×900 与 900×720 的文档宽度分别为视口宽度；`Notion` 和 `Linear` 图片 `naturalWidth > 0`；浏览器焦点状态 `:focus-visible` 为 `true`、按钮透明度为 `1`、焦点环宽度为 `2px`。
- 未运行：真实 Tauri/WebKit、VoiceOver、真实连接授权、第三方服务和真实 App 键盘交接；浏览器 mock 证据只证明 Chromium mock 页面在合成数据下的呈现与 DOM 交互，不证明原生窗口或生产连接状态。
