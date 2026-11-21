# Acceptance: SDD 008 F8 Workflows 消费端字体角色

## 状态

- 当前状态：完成。
- WorkTree：`feature/uiux-interaction-states`。
- 基线：`597dfd5c277dd7edc975283a844f4074a1ca96fa`。
- 变更：仅修改共享 `packages/workflows-ui/src/workflow-collection.module.css`；目录正文和控件统一显式使用 Inter 系统无衬线字体栈，工作流标题显式保留 `--font-workflow-heading`（Space Grotesk）角色。
- 协议复核：未改执行、存储、来源、API、依赖或持久化。

## 检查结果

| 消费端 | 检查 | 结果与边界 |
|---|---|---|
| 桌面 Workflows | `bun x vitest run --config vitest.config.ts components/workflows/integrated-workflows.test.tsx components/workflows/workflow-loading.test.tsx components/workflows/cloud-workflows.test.tsx components/workflows/workspace-width.test.tsx` | 4 个文件、61 项通过。运行时有既存 React `act` 警告和模拟失败状态日志；均未导致测试失败。 |
| 桌面前端 | `bun run typecheck`（`apps/screenpipe-app-tauri`） | 通过。 |
| 独立 Web | `bun run typecheck`（`apps/screenpipe-workflows-web`） | 通过。为解析此工作树中由脚本直接引用的共享包源码，检查期间临时将忽略目录 `packages/workflows-ui/node_modules` 链到 Web 宿主依赖；该临时链接已移除，不属于提交内容。 |
| 独立 Web 浏览器 mock | Chromium，`http://127.0.0.1:1431/preview`，1440×900，fictional fixture | 修改前 Sort workflows 为 Space Grotesk；修改后为 Inter；卡片标题继续为 Space Grotesk；字体加载完成；文档宽高均与视口相同。亮暗截图分别见下方。暗色通过给 `.dark` 类注入模拟，不代表系统外观或原生验收。 |
| 桌面外观样式模拟 | 同一 Web fictional fixture，临时设置 `data-desktop-appearance="true"`，1440×900 | 检查共享 CSS 的桌面字体角色：修改前排序控件和卡片标题均继承 Inter；修改后排序控件为 Inter、卡片标题为 Space Grotesk；页面无溢出。此图是 Chromium 合成样式夹具，不是 Tauri 页面或 WebKit 验收。 |

### 截图

- Web 修改前：[亮色](evidence/t029/before-web-light-1440x900.png)、[模拟暗色](evidence/t029/before-web-dark-simulated-1440x900.png)
- Web 修改后：[亮色](evidence/t029/after-web-light-1440x900.png)、[模拟暗色](evidence/t029/after-web-dark-1440x900.png)
- 桌面外观合成夹具修改前：[亮色](evidence/t029/before-desktop-mock-light-1440x900.png)、[模拟暗色](evidence/t029/before-desktop-mock-dark-1440x900.png)
- 桌面外观合成夹具修改后：[亮色](evidence/t029/after-desktop-mock-light-1440x900.png)、[模拟暗色](evidence/t029/after-desktop-mock-dark-1440x900.png)

原先的桌面开发预览截图缺少 `data-desktop-appearance`，不代表桌面集成样式，因此不作为 T029 对照。真实 Tauri/WebKit 页面、原生字体渲染及 macOS/Windows 对照未运行；本验收不作这些声明。

## 提交

T029 代码、验收记录与总任务状态一并保存在提交 `89a36a074` 中。
