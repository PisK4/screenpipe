# Research: 浏览器开发反馈循环

**初次研究基线**：`b4d1c5fafa1b11011b75077fee9eb87706033dd7`。**设计复核基线**：`01e9093478ebdda5f04c244419788899e24b9e2e`。历史实测在[效率评估报告](../../docs/superpowers/2026-11-18-development-feedback-evaluation.md)中保留各自版本，不用旧耗时证明本轮实现。下列短路径相对于 `apps/screenpipe-app-tauri/`，行号对应设计复核基线。

| 决策 | 当前依据 |
|---|---|
| 复用现有开发入口 | `package.json:5`、`:27`、`:79` 与 `scripts/dev-web.ts:16–49` 已有 browser、watch 和原生队列入口；`lib/dev/browser-runtime.ts:38–83` 在 layout 初始化时安装一次，只有 mock 拦截引擎。复用此入口加有限 `mockProvider` 与可见提示，live 和普通 mock 保持原行为。 |
| 延迟种子化完整 Settings | `lib/hooks/use-settings.tsx:890` 提供完整默认值，`:1003–1028` 加载实际设置 store。默认 `aiConnections` 为空；部分对象不能代替完整 Settings。`lib/dev/browser-tauri-mock.ts:757–814` 已按 path 复用 resource ID，延迟加载时保留并发幂等。 |
| 有效输入使用连接和启用模型 | `lib/ai/resolve-connection.ts:97–177` 按精确 `connectionId`、协议、endpoint 和启用模型解析。`openai-completions` 允许无 key。`lib/ai/migrate-ai-connections.ts` 负责生产迁移；`lib/active-ai-preset.ts:88–99` 对已失效的显式 ID 返回 `null`，只有未选时查默认或首项。不在 mock 重写这套规则。 |
| 页面内状态与恢复 | `lib/active-ai-preset.ts:66–85` 使用 `ACTIVE_AI_PRESET_STORAGE_KEY`，`components/rewind/timeline/daily-summary.tsx:54–79` 提供日期 cache key，仅供 UI preview。场景精确记录并占用对应键；同文档导航/HMR 保留状态，普通离开还原，BFCache 保留，完整刷新重建。storage 不可用则降级，不清空 origin。 |
| 复用现有会话合同 | `lib/utils/tauri.ts:3607–3618` 的 `PiInfo` 用于状态读取，`lib/hooks/use-pi-thinking-level.ts:52–58` 消费 `response/get_state`。`src-tauri/src/pi.rs:2596–2649`、`:2710–2745` 和 `:5006–5045` 确认 `"chat"` 默认键、busy 保留与两种取消入口。`lib/events/types.ts:81–87`、`lib/daily-summary-pi.ts:167–214` 提供事件与终止边界；只模拟验收所需状态，不复制队列。 |
| 局部拒绝与真实出站分别观察 | `lib/dev/browser-tauri-mock.ts:917–943` 已模拟 `pi_pending` 和扩展包，`:1092` 附近允许未知命令回落 `null`。模型发现走 `lib/ai/discover-models.ts:199–229` 的 Tauri HTTP，多阶段命令在锁定依赖 `@tauri-apps/plugin-http` 确认。`lib/dev/browser-engine-mock.ts:899–916` 对非匹配地址回落原生 fetch，`lib/chat/provider-errors.ts:460–477` 有浏览器 preflight 路径。IPC ledger 不能单独证明浏览器零外呼。 |

复核基线没有 `001 T003` fixture。006 自有场景仅作开发输入；正式交付后绑定所需 case 并记录源提交、blob SHA 和 `sourceCaseId`。产品状态不因已有连接/preset 代码或合成输出自动通过，按 [001 责任归属](plan.md#001-责任归属) 核对实际交付。

真实 Pi、launcher 隔离、持久重启和 capture 仍由 001 验收。Rust 模块拆分或 incremental/profile/cache 调整待有相应原生计时证据后另行规格化；这次不加服务、runner 或冷构建。
