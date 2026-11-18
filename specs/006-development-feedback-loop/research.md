# Research: 浏览器开发反馈循环

**代码基线**：`b4d1c5fafa1b11011b75077fee9eb87706033dd7`。

## 决策

1. 复用现有 `dev:web`、Vitest/watch、`dev:tauri`、官方 native queue，不添加服务、runner 或依赖。
2. opt-in mock store 场景复用既有 `createDefaultSettingsObject()` 生成完整设置，再覆盖合成字段。Settings 组件若发现非空设置，不会自动补齐所有缺少字段；不能用部分对象作预览输入。浏览器 runtime 在 layout 中提前导入，场景初始化需延迟加载设置工厂、幂等处理并行 store load。
3. 使用 `mockProvider=<有限ID>` 选择场景；只在 mock 模式读取。保留现有 ready/empty/backend-error 行为。只保存和恢复当前场景所用的 active-preset 和 summary-cache 键，不清空整份 storage；刷新重新初始化。
4. 未模拟命令只在 opt-in 场景针对 AI/native HTTP 调用明确报错，其余现有 mock/live 行为不变。provider 连接检查走 native HTTP plugin 多阶段 IPC；不模拟这套 transport，不把 null 或 grokbot 内存状态写作连接成功。
5. 合成事件复用当前 agent_event/session 形状；只证明生产 React 的状态和可见输出，不证明真实 Pi、Provider、网络隔离、磁盘持久化或重启。
6. 开发说明复用既有命令，并说明证据层级；构建耗时测量只附着于原本要运行的原生构建，不额外触发冷构建。

## 依据

`apps/screenpipe-app-tauri/package.json:5-8,27,70-82`；`scripts/dev-web.ts:16-49`；`lib/dev/browser-runtime.ts:38-83`；`lib/dev/browser-tauri-mock.ts:491-814,1092-1100`；`lib/hooks/use-settings.tsx:733-918,1122-1137`；`lib/active-ai-preset.ts:9-30`；`components/rewind/timeline/daily-summary.tsx:59-89`；Tauri HTTP plugin `node_modules/@tauri-apps/plugin-http/dist-js/index.js:92-175`；`lib/events/types.ts:81-87`。

001 T011 launcher 隔离、Pi harness、T033/T035 集成与真实 capture 仍归 001。Rust 模块拆分、incremental/profile/cache 调整待原生测量证明瓶颈后另行规格化，不属于 006。