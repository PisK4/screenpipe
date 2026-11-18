# Quickstart：浏览器开发反馈循环

本指南列出 006 实施后的验证步骤；生成此文档不表示已实施或通过。代码基线记录在 `spec.md`。使用仓库锁文件中的 Bun 依赖；浏览器状态预览不需要 native App build。

## 启动浏览器 mock

从 `apps/screenpipe-app-tauri/` 执行：

```bash
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run dev:web
```

保持服务运行，并使用 README 中列出的、受限的 `mockProvider` 场景 URL。场景参数只在 `mock` 模式生效。先确认页面标识“浏览器 mock/合成数据”，再观察真实组件。正式视觉证据不能被对话框、迁移提示或 Next 开发工具遮挡。

默认 `ready/empty/backend-error` 场景仍按原来控制 mock engine。新 Provider 场景只控制合成 Settings、preset 选择和已支持的合成结果，不启动真实 Pi、不调用真实 Provider，也不证明 engine 当前构建或 durable storage。

## 001 fixture 的条件

001 T003 fixture 目前是主 checkout 中尚未提交的文件，**不能从本地相邻 worktree 路径读取或纳入本轮实现**。实施时先核对正式提交并进入共同基线：

- 已接入：记录 fixture 的 commit、blob SHA 和实际 case ID，仅选择使用的 case。
- 未接入：仍可运行场景种子（006 自有合成输入）、query/mode gate、未知 IPC fail-closed 与合成事件；依赖 001 产品行为的断言（旧 Cloud 修复提示、失效 preset 修复、真实 Provider 解析语义）标 `blocked/not-run`。不复制 fixture，也不把 006 合成值表述成 001 的 case 或产品语义。

001 的旧 Cloud 修复 UI 依赖 T014；总结 consent/cancel/retry 依赖 T024。相应 UI 产品行为未进入当前代码时，只检验 006 的场景初始化与未模拟边界，不记产品验收通过。

## 前端合同测试

`lib/dev/browser-tauri-mock.test.ts` 是 006 **计划新增**的测试文件；文件尚创建前不得运行以下命令，也不能把 `Cannot find module` 记为产品断言失败或把 0 个匹配用例报告为通过。文件存在后才运行这条窄合同测试：

```bash
bun x vitest run --config vitest.config.ts \
  lib/dev/browser-runtime.test.ts \
  lib/dev/browser-tauri-mock.test.ts \
  lib/ai-preset-deletion.test.ts \
  lib/hooks/__tests__/settings-collection-normalization.test.ts
```

以下两个总结文件已经存在。只有 001 T024 对应的产品交互已交付，才在这一轮使用它们核对真实组件；否则记 pending：

```bash
bun x vitest run --config vitest.config.ts \
  lib/daily-summary-pi.test.ts \
  components/rewind/timeline/daily-summary.test.tsx
```

这两份测试可以证明单元逻辑，不证明真实 Pi、Provider 或原生持久化。若设置了筛选器但未匹配任何用例，不得记为通过。运行 screenshot/browser QA 时，操作前后分别记录清楚且未被遮挡的可见状态。

## 局部 fail-closed 与外呼边界

在 Provider mock 场景中操作一次受支持的合成路径、一次取消路径、一次未模拟 AI/native HTTP 操作。断言：

- 已支持的输入只改变页面内的 synthetic store/ledger，并按既有 `agent_event` session shape 显示固定结果。
- 取消的 session 不再收到晚到的合成结果。
- 不支持的关键命令明确报告“此浏览器场景未模拟”，不能返回 `null` 伪装成功。
- 在操作前后记录浏览器网络请求。断言该次操作未请求 Provider/model gateway；排除 Next/HMR 静态资源。此断言只涉及 browser mock 操作，不可外推 Pi 子进程或 `dev:web:live`。

未模拟的 native HTTP plugin 不通过浏览器伪造成功连接。完整 provider connection test、Pi dispatch、selection repair 和 summary execution 在 001 对应层测试。

## 模式及恢复核对

- 没有 Provider 场景：既有 `ready/empty/backend-error` 页面与运行时测试继续通过。
- `mockProvider` 有未知 ID：给出明确的未知场景状态，不接受任意 JSON 或 endpoint。
- `mockProvider` 搭配 `live`：场景不注入；live 仍用 mock Tauri、真实 local engine HTTP/WS。
- 同一页面内设置更新与 store event 正确；刷新后从当前 query 重新初始化，不能声称跨刷新持久化。
- 浏览器 storage unavailable/throw 时，内存状态仍可预览并清晰标记；只恢复场景用过的精确 key，不清空整个 browser origin。
- `packaged` 应用忽略场景选择和开发提示。

## 原生与集成边界

006 不运行 native build。若后续改动影响 Rust/Pi、真实 E2E launcher、绑定或 capture，按 001 的 `quickstart.md` 及仓库现行官方入口复用；App 原生只能从 `apps/screenpipe-app-tauri` 运行 `bun run test:tauri ...`、`bun run build:tauri:e2e` 等官方队列命令，queue/cache 不可用记 blocked。不运行裸 Cargo/Tauri，不运行签名安装仅为预览 UI。

隔离 launcher 的 preserve-data、PID/端口所有权、Pi `.migrated-from-global` 标记属于 001 T011，不由 006 的 browser QA 替代；真实持久录制和 TCC 由 001 T035 按专用设备验收。