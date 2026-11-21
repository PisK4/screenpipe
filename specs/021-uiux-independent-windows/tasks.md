---
description: "F9 独立窗口与快捷键收尾任务"
---

# Tasks: 独立窗口与快捷键呈现边界

- [ ] T001 对照调用方、改动历史、现有测试及窗口状态所有者核对独立窗口与 BrowserSidebar（不恢复 SDD 007 已退役的 ShortcutGuide）；运行定向测试与类型检查，按官方 Tauri 入口验证已触及的 WebView 焦点。2026-11-21 Master-2 续验已确认 Chat 窗口与 AX 控件，但 E2E App 不是系统前台，受控 helper 在输入前安全阻断；子 WebView attach、Tab 顺序和焦点环仍未证实。T001 保持未完成，详见 [Master-2 续验](acceptance.md#master-2-续验)。

- [x] T002 为 FR-005 提供启动前 `no-capture` 隔离：纯 seed 判断、采集意图钳制、CaptureSession 首行兜底与定向单测；保留旧 `no-recording` 语义和所有生产权限/暂停条件。2026-11-21 两项新增单测与 53 项 recording 回归通过，详见 acceptance；运行时无采集仍须 T003 fixture 在激活前后断言。
- [x] T003 为 FR-004/FR-006 提供 feature-only Chat 原生状态查询、E2E ACL、受控 macOS helper 与专用启动 fixture/spec；启动与退出阶段的 `no-capture` 门槛经真实隔离 API 检查均保持三表为零。真实窗口与 AX 初始观察成功，但非前台守卫阻止发送任何点击/按键；child attach、Tab 顺序和焦点环转 T001/T030 后续，不将支持就绪当作 T001 完成。组件/fixture/self-test 命令、精确结果和 remaining limits 详见 [Master-2 续验](acceptance.md#master-2-续验)。

## Order

```text
T002 → T003 → T001
```

2026-11-21 用户已批准最小测试支持。T001 的 2026-11-20 阻塞记录保留；T002/T003 完成后才可重试原生焦点，不重做父规格 T031/T032。
