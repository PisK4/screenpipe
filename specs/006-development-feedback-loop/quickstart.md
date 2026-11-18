# Quickstart：浏览器开发反馈循环

以下步骤供 006 实施后使用。先按 [tasks.md](tasks.md) 的 T001 核对实际源码版本和相关 diff，使用锁定的 Bun 依赖。只使用独立浏览器上下文和合成输入，不加载用户设置、历史或凭据。

## 启动浏览器 mock

从 `apps/screenpipe-app-tauri/` 执行。依赖未就绪时先执行 `bun install --frozen-lockfile`；下面使用未被真实引擎占用的测试端口（示例为 `34306`）。

```bash
SCREENPIPE_WEB_API_PORT=34306 SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run dev:web
```

保持服务运行。在 [AI 设置](http://127.0.0.1:1420/settings?section=ai&mockProvider=none) 观察实际表单，在 [Home](http://127.0.0.1:1420/home?mockProvider=valid-local) 打开 Chat。将 `mockProvider` 值换成要检查的 ID，并完整加载文档。合法场景须显示“仅浏览器模拟”和当前场景。

| 场景 ID | 使用 006 自有输入时的检查 |
|---|---|
| `none` | 显示可编辑的未配置项，Settings 可读写。 |
| `legacy-cloud` | 当前生产组件消费无真实凭据的旧 Cloud 输入；最终修复交互等 `001 T014`。 |
| `stale-preset` | 预置已不存在的 active ID，当前生产 resolver 返回 `null`；最终修复与选择交互等 `001 T014/T015`。 |
| `valid-local` | 有效虚构连接及启用模型可被生产 resolver 消费；发送合成消息后显示固定成功结果。 |
| `valid-local-auth-failure`、`valid-local-timeout`、`valid-local-unavailable` | 同一有效绑定，分别观察合成认证失败、超时、不可用。失败来自合成执行，并非三个无效配置。 |

在同文档编辑并核对读回与 `store://change`。记录一次真实组件变动从源码保存到同一文档 DOM 更新的 HMR 时间，注明冷暖状态，保存未被对话框、迁移提示或 Next overlay 遮挡的改前/改后证据。`ready/empty/backend-error` 仍独立控制通用 mock engine。

## 001 fixture 和产品依赖

以提交树为准。`001 T003` 未进入共同基线时，继续上述 006 自有场景、合成会话和未模拟边界；共享 fixture 对照标 blocked，不导入未提交文件。正式接入后，在 A-SCENARIO 记录源提交、blob SHA、`sourceCaseId` 与场景映射，重跑受影响检查。

产品断言另按 [001 责任归属](plan.md#001-责任归属) 核对交付。旧 Cloud 与失效选择的当前呈现可以记录，未交付修复不算产品通过。每日总结按次同意、取消与重试等 `001 T024` 交付后，在 browser mock 中用虚构数据目录与合成 Pi IPC/事件复验生产组件；不启动真实 Pi、不读取录制数据。006 模拟层不替代 001 的原生集成证据，也不接管 001 的截图验收。

**每日总结范围**：`001 T024` 交付前只检查实际 Settings 中的 memory 控制与精确摘要 cache 键。交付后可在 browser mock 中操作生产组件，以虚构数据目录、合成 Pi IPC 和事件复验按次同意、取消与重试；禁止启动真实 Pi、查询录制数据或连接真实数据目录。原生集成与持久化证据仍由 001 验收。

## 前端合同测试

从 `apps/screenpipe-app-tauri/` 执行。T003 会新建 `lib/dev/browser-tauri-mock.test.ts`，含该路径的命令须在文件存在后执行。确认各目标文件实际匹配用例；环境未就绪或零用例均不是功能通过。

```bash
bun x vitest run --config vitest.config.ts \
  lib/dev/browser-runtime.test.ts \
  lib/dev/browser-tauri-mock.test.ts \
  lib/active-ai-preset.test.ts \
  lib/ai/resolve-connection.test.ts \
  lib/ai-preset-deletion.test.ts \
  lib/hooks/__tests__/settings-collection-normalization.test.ts
```

本地反复改动可用 `bun run test:watch lib/dev/browser-runtime.test.ts lib/dev/browser-tauri-mock.test.ts`。在 A-SCENARIO 或 A-IPC 记录当前版本、实际命令、用例数和耗时。`001 T024` 对应实现交付后，再执行总结的组件与调用合同测试：

```bash
bun x vitest run --config vitest.config.ts \
  lib/daily-summary-pi.test.ts \
  components/rewind/timeline/daily-summary.test.tsx
```

上述是前端层证据，不证明真实 Pi、Provider 或原生文件持久化。

## 局部显式失败与出站请求

1. 在独立浏览器上下文预先打开请求观察，用已知同源资源加载确认记录有效。将 browser mock engine 端口与 11434、配置的 Provider endpoint 和 Screenpipe 账号刷新目标区分；对这些目的地设拒绝观察规则，不启动真实服务。DevTools 网络记录不能证明被页面直接 fetch 尝试但浏览器/CSP 拒绝的请求；请加 window `fetch`/XHR 观测替身（先记录目的地再拒绝）或测试受控 CSP。记录与合成操作对齐的时间窗，保留目标、路径和结果，不保留请求正文、headers 或凭据。
2. 用 `valid-local` 发送一条合成消息；另起一轮使其在待响应时取消。核对生产消费者可见的固定结果、取消后无晚到结果，且同一会话仍可重试。将其与 T013 覆盖的三种故障、两种状态读取、停止和多会话合同一起记录。
3. 在 AI Settings 的 AI Connections 中触发合成连接的模型发现。操作拒绝时浏览器 console 需要出现不含敏感内容的“此浏览器场景未模拟”诊断；表单可沿用通用请求错误，但不得伪造模型目录或连接成功。此路径使用 Tauri HTTP plugin mock，不应产生真实 HTTP 请求。Chat 的本地预检 `fetch` 是独立浏览器出站路径，必须单独观察；IPC 拒绝清单由 T013 核对。
4. 操作结束后分别记录合成引擎内部处理和浏览器出站。受检操作发往 Provider/模型网关、真实引擎的分析请求及账号刷新尝试均须为 0，被拦截的尝试也计入。零请求结论须由调用边界和浏览器出站观测共同支持；DevTools 空记录或 IPC ledger 单独不足以证明为零。Next/HMR 等静态资源另计；任何相关边界观测未正常工作时，结果标 `not-run`，不写成零请求通过。证据写 A-IPC。

此检查只覆盖指定 browser mock 操作，不代表全站网络隔离，也不外推到 `dev:web:live` 或真实 Pi 子进程。

## 模式及恢复核对

- 缺省 `mockProvider` 时，普通 `ready/empty/backend-error` 不受影响；未知 ID 有明确提示，store 不注入场景。
- 在合法场景内导航或 HMR，提示只安装一次，同一文档的设置编辑继续可用。完整刷新按当前 query 重建，save/reload 仍是内存模拟。
- 用合成初值核对恢复：只还原 active-preset 和场景日期摘要键，原来缺失则移除对应键，无关键保留。`pagehide` 普通离开时应恢复，`pagehide.persisted` 为 true 时保留供 BFCache 使用。同文档导航/HMR 不清理。storage 缺失或抛错时，内存仍可预览并显示降级提示；浏览器异常退出不保证清理。
- live 与 packaged 均不读取 Provider query 或显示该提示，用 T014 的模式测试核对，无需构建 App。另有授权时可用专用开发引擎验证 `dev:web:live`，它仍模拟 Tauri IPC/store，不使用生产 key。

## 原生与集成边界

006 不运行原生 build、WDIO、签名安装或 capture。后续需要真实 Pi、重启或录制验证，按 [001 Quickstart](../001-local-ai-provider-defaults/quickstart.md) 及 [macOS 开发入口](../../docs/macos-dev-builds.md) 使用官方队列。真实 App E2E 用 `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run build:tauri:e2e`，测试若断言英文须在 fixture 固定语言。队列或缓存不可用记 blocked，不能改用裸 Cargo/Tauri。

隔离 launcher、preserve-data、PID/端口所有权与 Pi `.migrated-from-global` 属 `001 T011`。真实 capture 与 TCC 由 `001 T035` 用已授权设备检查。浏览器与 no-recording 不替代这些证据，也不干扰生产 recorder。
