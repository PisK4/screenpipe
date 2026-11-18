# Implementation Plan: 浏览器开发反馈循环

**Branch**: `feature/dev-feedback-evaluation` | **Date**: 2026-11-18 | **Spec**: [spec.md](spec.md)
**Input**: `specs/006-development-feedback-loop/spec.md`
**代码基线**：`01e9093478ebdda5f04c244419788899e24b9e2e`（本次复核时的 `Master-2`）。[T001](tasks.md#phase-1-范围与前置条件) 核对实际实施版本、祖先关系及相关源码 diff；历史基线保留在 [spec.md](spec.md) 和 [research.md](research.md)。

## Summary

复用 `dev:web`、HMR 和 Vitest/watch，为 001 提供显式选择的 Provider 场景。真实 Settings、Chat 组件接收合成设置并复用现有事件合同。未支持的 AI/native HTTP 操作在 opt-in 场景内明确拒绝。每日总结交付前只预览设置与 cache；`001 T024` 交付后，可用虚构数据目录、合成 Pi IPC 和事件复验按次同意、取消与重试，不启动真实 Pi 或读取录制数据。

不实现真实 Pi 子进程、Provider/引擎请求或 AI/native HTTP adapter，不改 E2E launcher、安全隔离、TCC、录制或 Rust build/profile，也不阻塞 001 整体开工。README 补充验证入口梯度属于本次范围。

## Technical Context

- **模块**：App 的 `lib/dev/`、生产 Settings/Chat/每日总结、`lib/events/types.ts`、已有开发脚本与 README。每日总结交付前只预览 memory controls 和 cache；交付后通过虚构数据目录、合成 Pi IPC 和事件复验生产组件，不触发真实执行。
- **工具链**：TypeScript/React、Next.js、Tauri JS mocks、Vitest、Bun。不新增依赖、runner、服务或 IPC bridge。
- **合同**：仅 mock 模式解析有限 `mockProvider`；保留 `SCREENPIPE_WEB_SCENARIO`、store 事件和 `agent_event`。有效输入由生产 preset/connection resolver 核对，不在 mock 中重写选择、迁移或 consent。
- **数据**：完整 Settings 默认值加合成字段。场景内存和精确浏览器存储键仅用于开发预览，不读或写真实 `store.bin`、SQLite、Pi 配置、用户历史与凭据。live 仍用 mock IPC/store 与真实引擎 HTTP/WS；packaged 不读场景。
- **验证与成本**：定向 Vitest 和浏览器观察为主。原生入口仅引用官方队列命令，耗时随既有检查采集，不另外冷编译。不改 profile/cache/target、录制热路径或 SQLite writer，不承诺整体提速倍数。

## Constitution Check

| 检查 | 设计依据与门槛 |
|---|---|
| 范围与可追溯性 | 以本页 `01e9093478ebdda5f04c244419788899e24b9e2e` 为复核基线，T001 记录实际版本并核对漂移。006 只改开发运行时、其测试和说明。 |
| 复用、兼容与恢复 | 使用已有 runtime、store、Settings 工厂和生产消费者。复核基线提交树缺 `001 T003` fixture，T002 实施时复查。场景先用自有输入，绑定共享 case 时保留来源。 |
| 录制、持久化与隐私 | 不启动录制，不连真实 Provider，不写原生 store，不读取生产密钥。单 writer、原生权限和恢复合同不变；浏览器不代替实机证据。 |
| 以证据验收 | 纯浏览器行为分别用定向 Vitest 与 browser QA。实际出站单独观察。原生检查由所属规格走官方入口，队列或缓存不可用即 blocked。 |
| 流程资产一致 | 本轮实际结果写 `acceptance.md`。区分工具自检、共享 fixture 对照和 001 产品交付；未测或阻塞不计通过。 |

## Project Structure

| 路径 | 责任 |
|---|---|
| `apps/screenpipe-app-tauri/lib/dev/browser-runtime.ts` | 有限场景解析、mock 门控、页面可见状态提示，保留现有 runtime 安装标记。 |
| `apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.ts` | 完整种子、最小合成会话、精确存储占用与恢复、局部拒绝。 |
| `apps/screenpipe-app-tauri/lib/dev/browser-runtime.test.ts` | 验证模式、提示、同文档及刷新边界。 |
| `apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.test.ts` | T003 新建，验证 store、会话状态/事件和拒绝合同。 |
| `apps/screenpipe-app-tauri/README.md` | 现有入口的验证梯度和证据边界。 |
| `specs/006-development-feedback-loop/acceptance.md` | 实施时创建，记录实际版本、命令、结果与限制。 |

需要补同一合成引擎的输入或局部出站防护时才触及 `apps/screenpipe-app-tauri/lib/dev/browser-engine-mock.ts`；不扩成通用网络模拟。现有 `package.json` 和 `scripts/dev-web.ts` 不改。生产 Settings、Chat、每日总结、真实 launcher/harness 与 `store.rs`/`pi.rs` 仅作为调用方及合同依据，不由 006 修改。不新增公共 API、数据模型或持久化合同。

## Implementation & Dependencies

### Phase 1 — 场景与 Settings 种子

沿现有 browser runtime 入口解析有限 ID。合法场景显示“仅浏览器模拟”和当前场景；未知 ID 显示通用未知状态、不启用覆盖。存储失败复用同一可见提示。普通 `ready/empty/backend-error`、live、packaged 保持原行为。提示不挡住主要交互，状态不只靠颜色表达。

延迟调用 `createDefaultSettingsObject()`，仅向生产 Settings 对应的 mock store 写场景字段。同一 store path 的并发 `load` 共享初始化 promise 和 resource ID。`valid-local` 及三种故障使用相同的虚构 `aiConnections` 与启用模型，preset 的 `connectionId`/`model` 精确绑定。未配置项、旧 Cloud 输入和失效 active ID 由当前组件及 resolver 消费。

先跑 006 自有场景，包括合成成功、认证失败、超时、不可用及取消。`001 T003` 已正式交付时，按 T009 绑定所需 case，记录源提交、blob SHA、`sourceCaseId` 与目标 ID；更新后重跑相关检查。T009 缺失只阻塞共享对照。产品断言按下方责任表独立判断。不得从相邻 worktree 导入未提交材料。

### Phase 2 — 合成结果与局部拒绝

T012 按现有消费路径提供 `PiInfo`、`pi_request_state` 的 `response/get_state` 事件、prompt 请求 ID 及成功/错误事件。成功会话还需按 Chat 可消费的 `agent_start`、assistant text delta、`message_end` 和 `agent_end` 顺序呈现最终内容。支持可空 ID 的命令沿用 `"chat"`。活动轮取消保留合成会话，完整中止覆盖旧待投递工作，idle stop 保留 busy 会话。测试同会话重试、多会话和迟到事件；只模拟验收路径所需的内存行为，不复制原生队列。

T011 用有效的“仅浏览器模拟”提示 fail-closed：IPC 层明确拒绝并记录命令名/非敏感上下文，页面可见开发提示；不吞掉异常，不把 `null` 或任意成功值伪装成被支持的操作。拒绝清单由实际调用方收口，并排除已支持的扩展包、pending 和 T012 会话分支。出站观测独立于 IPC ledger：同时记录 mock engine 响应和 browser 请求尝试，包括被拦截请求；明确覆盖 `lib/ai/discover-models.ts` 的原生 HTTP 封装及 `lib/chat/provider-errors.ts` 的 browser `fetch` 预检。零尝试结论须由调用边界和浏览器出站观测共同支持；被拦截请求计入，DevTools 空记录或 IPC ledger 单独均不足，未覆盖的边界标 `not-run`。

### Phase 3 — 开发说明与收尾

在 README 现有浏览器开发说明后列出 `dev:web`、`test:watch`、`dev:web:live`、官方 `test:tauri`/`dev:tauri`、本地版 `build:tauri:e2e` 与签名 capture 的使用边界。说明同版本 binary 可复用，相关源码、前端产物或构建设置变化后需重建。README 可在 T004 固定场景 ID 后与核心实现并行起草，T018 待实现和说明都就绪后核对。共享 mock、测试及验收记录的写入顺序见 [tasks.md](tasks.md#dependencies--execution-order)。

### 001 责任归属

来源：[001 tasks.md](../001-local-ai-provider-defaults/tasks.md)。这些证据留在 001 的 `acceptance.md`；006 记录自己的工具证据，不能替代 001 检查。

| 001 任务 | 保留的责任 |
|---|---|
| T002 / T003 | 核验 Provider 正式交付版本；准备前后端共用的合成 fixture。 |
| T011 | 隔离 launcher / Pi harness、preserve-data、PID 与端口所有权、避免导入全局 Pi auth。 |
| T014 / T015 | 旧 Cloud 编辑器修复；失效选择与 Chat resolver/lifecycle。 |
| T017 | 001 设置、旧 Cloud 修复和失效引用的阶段性前端证据。 |
| T024 | 每日总结的按次同意、取消、故障与重试产品合同。 |
| T033 / T034 / T035 | 隔离的 Pi 与重启集成；真实拒绝/Chat UX 集成；授权设备上的持久录制与 TCC。 |

## Migration & Recovery

无需产品 store、数据库或外部服务迁移。用独立开发浏览器上下文，只暂时触及 active-preset 与对应日期摘要键，先保存原值或缺失状态。普通页面卸载时恢复；同文档导航/HMR 不重置；BFCache 保留的文档不做恢复。storage 被禁用或抛错时保留内存预览并显示提示。浏览器进程异常退出不保证清理；不得清空整个 origin。

完整刷新按当前 query 建立新的内存 store，save/reload 仍是 no-op。移除 opt-in 场景入口、输入和说明可回到既有默认 mock；无需迁移真实文件或更改 001 的持久化验收。

## Validation Plan

下列是实施阶段的验证项。从 `apps/screenpipe-app-tauri/` 按 [quickstart.md](quickstart.md) 运行。`lib/dev/browser-tauri-mock.test.ts` 由 T003 创建后，才可运行引用它的命令；逐条确认非零匹配数。T020 执行适用核对，T021 汇总实测证据。

| 需求/场景 | 命令或操作 | 通过条件与证据 |
|---|---|---|
| FR-001–FR-003、FR-007 / SC-001：生成、编辑与 HMR | 按 Quickstart [启动浏览器 mock](quickstart.md#启动浏览器-mock)；T010 做同文档交互、完整刷新和已知场景预览 | 可见提示、实际组件、输入来源、未遮挡证据和 HMR 样本；T024 交付前总结只看 settings/cache，交付后用合成 IPC/事件复验同意、取消、重试；无需原生构建。A-UI / A-SCENARIO |
| FR-002、FR-003、FR-007 / SC-001：设置与存储合同 | 执行 Quickstart [前端合同测试](quickstart.md#前端合同测试) 的定向 Vitest | 完整种子、有效连接与失效选择、并发 load 幂等、store change、恢复原值或缺失、storage 降级；记录实际匹配用例数和耗时。A-SCENARIO |
| FR-004、FR-005 / SC-002：会话与出站 | T013 mock IPC 用例及 T015 [局部显式失败与出站请求](quickstart.md#局部显式失败与出站请求)；001 T024 交付后按 Quickstart 用合成 browser mock 复验总结交互 | 合成事件、状态与取消符合合同；零外呼须由调用边界和浏览器出站双观测证明，被拦截尝试计入；观测不完整标 `not-run`。A-IPC |
| FR-006 / SC-003：模式与提示 | `bun x vitest run --config vitest.config.ts lib/dev/browser-runtime.test.ts lib/dev/browser-tauri-mock.test.ts`；按 Quickstart 核对浏览器提示和兼容性 | 缺省/未知/有效输入与 UI 一致，普通 mock 保持原行为，live/packaged 不注入场景。A-MODE |
| FR-008、FR-009 / SC-004：说明与责任 | 静态核对 README 与 App `package.json`、上述 001 责任表；`git diff --check` | 文档入口、队列、证据及所有权匹配；未交付、未执行和历史样本不写作通过。A-DOC |

## Complexity Tracking

单一白名单 query 加一组有限合成命令即可覆盖日常开发路径。假定所有未知 IPC 都失败会破坏已有 mock；实现通用 HTTP adapter 又会扩大需要维护的边界。本轮限定在显式场景，并给出可复验的调用与出站证据。
