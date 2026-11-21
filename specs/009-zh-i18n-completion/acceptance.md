<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 简体中文界面补全验收

2026-11-20 在 `feature/zh-i18n-completion` 独立工作树验收，代码基线为 `3ce2c16a2d0ab7ba23238283e2e1105698ad9a13`。

## 离线词表

运行 `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run i18n:prepare`（工作目录：`apps/screenpipe-app-tauri`），退出状态为 0。词表从真实源文离线生成，没有调用在线翻译服务。

| 快照 | 前端 | 原生界面 |
|---|---:|---:|
| 改动前 | 1,173 / 5,861 | 356 / 359 |
| 改动后 | 5,807 / 5,922 | 359 / 359 |

生成结果没有拒绝的翻译、结构错误或其他未解决原因（`rejected.json`、`unresolved.json` 为空，`coverage.json` 的 `causes` 为空）。前端剩余 115 条英文回退均逐条对照 `.localization/source/en.json` 和对应文件路径核对：它们是 Screenpipe、第三方品牌和模型名，命令、路径、配置键、协议或地址，快捷键，数值/时长格式、占位符及标点符号。回退中没有发现完整的待翻译界面句子。`Cal.com` 是产品名，`Claude API` 是产品/接口名称，按原样保留。原生 359 条均有中文结果。

macOS 中文权限说明已生成到 `.localization/macos-resources/zh-Hans.lproj/InfoPlist.strings`，覆盖屏幕录制、麦克风、系统音频、日历、提醒事项和浏览器标签页说明。

## 自动检查

以下命令均在 `apps/screenpipe-app-tauri` 运行：

| 检查 | 命令 | 结果 |
|---|---|---|
| 国际化脚本与词表 | `bun test scripts/i18n` | 28 项通过，0 失败。 |
| i18n、会议、设置和工作流相关前端回归 | `TZ=UTC bun run test:vitest lib/i18n/runtime.test.tsx lib/i18n/rollout.test.tsx components/meeting-notes/coming-up.test.tsx components/meeting-notes/past-meetings.test.tsx components/meeting-notes/list-view-recording.test.tsx components/meeting-notes/meeting-workspace.test.tsx components/settings/pipe-schedule-builder.test.tsx components/settings/__tests__/retention-settings.compaction.test.tsx components/settings/__tests__/composio-card.test.tsx components/workflows/workflow-run-progress.test.tsx components/workflows/workflow-loading.test.tsx components/workflows/rollout.test.tsx` | 12 个文件、123 项通过。 |
| 本地个人版前端构建 | `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run build` | 完整 TypeScript 检查、前端构建和静态导出已通过。最终复跑时命令以 0 退出，并确认 `out/` 已是最新而跳过重建。构建仍报告 Tailwind `duration-[250ms]` 类名警告及工作流视频工具动态依赖警告；不阻断构建。 |
| 原生翻译与会议通知单测 | 官方队列命令 `bun scripts/native-build-queue.ts test --bin screenpipe-app -- localization::tests meeting_live_notes::tests` | 已运行，17 项通过。日志：`apps/screenpipe-app-tauri/.localization/zh-evidence/native-tests.log`。 |
| 补丁格式 | `git diff --check` | 通过。 |

Workflows 日期回归在当前上海时区单独运行时，有一项既有断言因日期显示为 9 月 17 日而非固定期待的 9 月 16 日失败；将同一测试设为 `TZ=UTC` 后通过，随后 12 个文件的整组回归也在 UTC 下全部通过。未更改这项与本地时区相关的行为。

## 浏览器检查和画面

使用隔离的浏览器 mock 查看首页、工作流列表/筛选、权限、AI、外观、保留期限和常规设置。常规设置的语言菜单读屏名称为“语言”；选择 English 后，同一页面无需重载便显示英文“General”“Language”等文案，再选“中文（中国）”立即恢复中文。浏览器 TaskSpace 已关闭。浏览器 mock 不连接原生 Rust 服务。

- 首页：[改动前](evidence/home-before.png) · [简体中文](evidence/home-zh.png)
- 权限设置：[改动前](evidence/permissions-before.png) · [简体中文](evidence/permissions-zh.png)
- 外观设置：[改动前](evidence/appearance-before.png) · [简体中文](evidence/appearance-zh.png)
- Workflows：[English](evidence/workflows-en.png) · [简体中文](evidence/workflows-zh.png) · [筛选菜单](evidence/workflow-filters-zh.png)

界面样例：

![简体中文首页](evidence/home-zh.png)

![简体中文 Workflows 筛选菜单](evidence/workflow-filters-zh.png)

## 验收边界

本轮验证离线词表、模拟界面、前端构建和原生单元测试。没有在真实安装的 App 中测试系统权限弹窗、原生菜单、真实录制或音频采集；macOS 系统弹窗显示语言由 macOS 控制。浏览器 mock 和单元测试不能替代这些实机检查。没有改动用户数据格式、录制流程或权限决策。原生测试生成的四个 `src-tauri/gen/schemas/` 差异已按基线恢复。
