# 后续 UI 切片验证指南

这是未来实施者的操作指南，不代表本轮已经运行前端、浏览器或原生检查。每个实施规格应删去不适用步骤，补入该切片的准确路由、fixture、命令和预期结果。

本指南随规划基线 `ae90fc63d19ea45a1c247cd04be1079a7f78d400` 编写。实施时必须使用所选切片自己的最新基线。

## 先看 HTML 评审原型

直接打开 [uiux-design-review.html](evidence/prototype/uiux-design-review.html)。它不需要启动服务：左侧切换 Ask、活动回看、会议、自动化和设置；底部切换 A/B/C 页面组织方向，也支持在地址后使用 `?variant=A`、`?variant=B` 或 `?variant=C` 分享当前方向。页面内容是虚构数据，所有按钮只显示演示反馈。

这个原型用于先确定视觉方向和页面信息层级。确认方向后，再为选定范围建立独立 SDD 规格和 `tasks.md`；不要把原型 HTML 直接当作生产组件。

## 开始前

1. 在隔离 worktree 里确认分支、基线和改动范围：

   ```bash
   git branch --show-current
   git rev-parse HEAD
   git status --short --branch
   ```

2. 从 `apps/screenpipe-app-tauri/README.md` 复核当前浏览器 mock 能力和可用场景。纯布局/React 改动默认使用假数据和 mock，不接真实账户、Provider 凭据或录制库。
3. 使用当前前端目录下已有依赖运行检查。不要为外观验证构建 Tauri；触及原生边界才走仓库规定的官方入口。

## React 组件与类型检查

在 `apps/screenpipe-app-tauri` 执行切片对应的 Vitest 文件。F1 的已知起点如下；每轮需按最新基线重新选取并核对测试仍存在：

```bash
bun x vitest run --config vitest.config.ts \
  components/__tests__/design-token-contract.test.ts \
  components/__tests__/reduced-motion.test.ts \
  components/__tests__/dialog-motion.test.tsx \
  components/__tests__/sidebar-contrast.test.ts \
  components/ui/model-picker.test.tsx \
  components/ui/validated-input.test.tsx
bun run typecheck
```

需要检查 Home/Settings 导航时，按改动加上仍适用的 `components/app-sidebar.window-drag.test.tsx`、`components/__tests__/sidebar-nav-list.test.tsx`、`components/workflows/workspace-width.test.tsx` 和对应浏览器 E2E。会议、回看、连接、Pipes 等页面分别运行真实相关的定向测试。不得仅因某文件名在计划里出现就声称其测试覆盖全部相关行为；记录 Vitest 实际匹配和通过数量，0 tests 必须视为检查无效。

## 浏览器 mock 与视觉检查

在前端目录启动：

```bash
bun run dev:web
```

按所选切片打开真实页面或项目维护的 mock 陈列页；若页面有对应的 `empty`、`backend-error` 或 provider 合成场景，使用 README 中记录的 query/env 入口。每个截图都要标明是 mock 和对应 fixture，不能显示真实用户资料。

至少比较以下条件中与切片相关的组合：

| 维度 | 检查点 |
|---|---|
| 视口 | 1440×900、1024×768、900×720；640×720 只作压力检查，不代表移动端支持 |
| 主题 | 亮色和暗色；检查正文、次要文字、边框、选中态、禁用态与错误态 |
| 交互 | 鼠标悬停和按下；Tab/Shift+Tab 焦点；Select/Menu 的方向键与 Escape；Dialog 关闭后的焦点归还；可见图标操作名称 |
| 右侧上下文面板 | 宽窗收起后主内容扩展；重新展开仍是原来的来源/选中项；窄窗从页头打开浮层，关闭按钮与 Escape 都可关闭并把焦点还给页头按钮；收起不重新加载或清空内容 |
| 内容 | 简体中文长标题、长服务名、长 URL、空/加载/失败/运行状态、长列表滚动与长对话换行 |
| 动态效果 | 系统或浏览器模拟 `prefers-reduced-motion: reduce`；状态仍能辨认，等待和关闭流程仍结束 |
| 字体 | 截图前在开发者工具确认 `document.fonts.status` 为 `loaded`；主字体失败时明确记录实际回退，不将回退截图当作目标字形证据 |

手工走查只记录实际看到的结果。jsdom 的键盘/ARIA 断言能证明 DOM 行为，不能证明真实焦点环、字形或布局几何；浏览器 mock 也不能证明 WebKit 行为。

每个问题/变更切片都保存改前、改后视觉证据，并在对应 PR 或交付记录里写绝对截图/录像路径。截图要使用同一路由、fixture、视口、主题和字号；不要只截经过挑选的成功状态。

## 真实 Tauri/WebView 边界

若改动影响主窗口拖拽区域、透明背景、窗口/子窗口尺寸定位、原生时间线或浏览器面板、原生焦点/快捷键交接、OS 权限、文件访问或菜单，浏览器检查不够。先阅读 `docs/TESTING.md` 和 `docs/macos-dev-builds.md`，再按仓库文档使用 `bun run dev:tauri` 或目标验收所需的官方原生入口。绝不直接运行裸 Cargo/Tauri 命令；队列或 sccache 不可用时记录阻塞并停止原生检查。

需要 Windows 原生证据时，使用仓库列出的 `develop-screenpipe-windows` Skill 与一次性环境。macOS、Linux 或 Chromium 的结果不能替代。只有真实录制、TCC 或安装身份是行为边界时才走签名 App 路径；外观调整不应顺带操作已安装 App。

## 每轮证据记录

在该实施切片自己的 `acceptance.md` 记录：

- 规格编号、切片和完整代码 SHA；相关未提交 diff 与工作树状态。
- 精确命令、实际匹配/通过/失败测试数、退出码；每个未执行项目标 `not-run`，机器条件阻塞标 `blocked`。
- 浏览器/原生环境、主题、字号、视口、mock fixture、操作步骤和预期/实际结果。
- 改前后截图/录像路径及证据能证明与不能证明的内容。
- 受影响调用者和已有行为回归结果；失败、跳过和剩余风险。

不要把规划审查、静态源码阅读、合成 fixture 或浏览器截图写成生产录制、Tauri/WebKit、跨平台或性能验收。
