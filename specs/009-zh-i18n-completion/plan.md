<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 简体中文界面补全实施计划

基线 `3ce2c16a2d0ab7ba23238283e2e1105698ad9a13` · [需求](spec.md) · [任务](tasks.md)

## 实现与调用方

- 基于 `apps/screenpipe-app-tauri/scripts/i18n/prepare.mjs` 的离线提取结果，补同目录 `catalogs/zh-CN.json`：词表以真实源文为键，同一句话可供多个消息使用。可复用历史中文译文，但须对上现行源文并核对用词，不带入旧实现或旧产品名。
- 前端由 `app/`、`components/`、`lib/` 和 `packages/workflows-ui/src/` 经现有 GT 提取及编译，`lib/i18n/provider.tsx` 读取离线快照。原生由现有 `ui_text`、`ui_format`、`uiText` 等调用，以及 `src-tauri/Info.plist` 权限说明共用词表。补验收中确认漏标的固定文案时，沿用当前调用方的翻译助手。
- 检查 `localCatalog` 与结构校验报告：富文本的所有叶子都需有结果；只有非文案、品牌和技术标识可按上下文保留原文。检查 ICU 参数、选择分支、嵌套元素和可读属性；任何调整先定位实际构建或页面证据。除非已有 fixture 因本次改动失效，不更新英文断言。
- 先保存基线结果和浏览器画面，再生成新快照并复查相同路径。无 API、配置、持久数据格式或系统权限变更；恢复只需使用上一版译文重新生成构建产物，不涉及用户数据。

## 验证

下列 Bun 命令在 `apps/screenpipe-app-tauri` 运行，浏览器只接隔离 mock。

| 对应需求 | 命令或步骤 | 证据 |
|---|---|---|
| FR-001、FR-002 | `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run i18n:prepare`，核对 `.localization/coverage.json`、源文和未改变条目；检查 `zh-Hans.lproj/InfoPlist.strings` | 覆盖数、剩余原文及原因、结构拒绝数、中文权限资源 |
| FR-001、FR-002、FR-003 | `bun test scripts/i18n` 和 `bun run test:vitest lib/i18n` | 本地词表、同步、缓存、切换及编译单元测试 |
| FR-002、FR-003 | `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run build` | 类型检查、前端编译与导出 |
| US1、FR-003 | 用 README 的浏览器 mock 环境启动 Next，独占 `127.0.0.1:1426`；复用仓库的 Playwright，在前后版本访问同一组页面 | 浏览器断言及截图；系统菜单、系统授权弹窗和真实录制不由此证明 |

规格、任务与结果独立记录。原生翻译资源以离线生成结果验证；如果修改原生行为而不只是文字，遵循官方原生队列重新验收。录制、隐私处理、数据库和部署均未迁移。
