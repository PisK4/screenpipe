# Implementation Plan: 浏览器开发反馈循环

**Branch**: `feature/dev-feedback-evaluation` | **Date**: 2026-11-18 | **Spec**: [spec.md](spec.md)
**Input**: `specs/006-development-feedback-loop/spec.md`
**代码基线**：`fa8a724850616eb51128957b62a4896bc1d02eae`（当前 `Master-2`）。评估 worktree 已从 `ef68cc116` fast-forward 至 `b4d1c5faf`，之后为同步诊断文档再快进到本 SHA。主 checkout 的 001 未提交改动未复制或修改。

## Summary

复用 browser mock/HMR 和 Vitest/watch，为 001 增加 opt-in Provider 场景，使用生产 Settings、Chat、每日总结组件和既有事件合同；在该场景中，对实际依赖但未模拟的 AI/native HTTP 调用明确报错；在 App README 补按改动选择 browser、native contract、Pi E2E、签名 capture 的命令梯度。

不实施真实 Pi/Provider、E2E launcher 重构、TCC、录制或 Rust build/profile 优化。001 隔离 launcher 仍归 T011；006 是独立工具切片，不是 001 整体开工的前置条件。

## Technical Context

- **模块与路径**：`apps/screenpipe-app-tauri/lib/dev/` browser runtime、生产 Settings/Chat/每日总结/`lib/events/types.ts`、`scripts/dev-web.ts` 与现有 `package.json`、`apps/screenpipe-app-tauri/README.md`。
- **语言与依赖**：TypeScript/React、Next.js、Tauri JS mocks、Vitest、Bun；不新增依赖、runner、服务或 IPC bridge。
- **接口与调用方**：新增 mock-only `mockProvider=<有限 ID>`；保留 `SCREENPIPE_WEB_SCENARIO`、现有 IPC/options、store 事件和 `agent_event` session 合同。
- **数据与部署**：仅内存、受限 localStorage 键及合成输入；不写 `store.bin`、SQLite、生产目录、Pi 配置或凭据。live 保留真实 engine API 与 mock IPC，packaged 不读取场景。
- **验证工具**：定向 Vitest、`dev:web`、浏览器截图循环；原生验证仅引用 `bun run test:tauri`、`bun run build:tauri:e2e` 等官方入口，不裸跑 Cargo/Tauri。
- **性能与资源约束**：不承诺整体提速、不更改 profile/cache/target/录制关键路径/SQLite writer。记录样本与被测版本，不把旧 HMR 数字当目标。

## Constitution Check

| 检查 | 规划前依据 | 设计后结论 |
|---|---|---|
| 范围、基线与阶段明确；后续建议未被当作授权 | 本轮只处理 browser feedback，基线为当前 `Master-2@fa8a72485`；Rust 拆分、launcher 改造不纳入。 | 006 只改 browser/dev docs；001 T011 与真实 capture 保留原责任。通过。 |
| 复用现有模块；兼容、迁移和恢复路径明确 | 已有 runtime、store mock 与生产组件。001 T003 fixture 仍为主 checkout 的未提交输入，不作为本 worktree 依赖。 | fixture 可从共同基线读取时固定 SHA，否则场景绑定 pending；不新增 context/bridge。通过。 |
| 适用的录制持久化、单 writer、隐私与资源约束已覆盖 | 本轮不启动录制、不写 SQLite、不接真实 Provider。 | 明确浏览器不能证明持久化/capture；不读生产凭据，生产链不变。通过。 |
| 本地 eval 和目标平台验证进入任务，原生检查使用官方队列 | 本轮改动位于 browser/web docs，不预期改 native 行为。 | Vitest/browser 验收；原生只复用既有官方入口记录，不裸跑 Cargo/Tauri。通过。 |
| 需求、任务与验收对应；未执行和阻塞不会算通过 | spec FR/SC 与现有 001 责任分开。 | 每项验证记录在 006 `acceptance.md`；未实施产品状态和 001 交付依赖不伪报通过。通过。 |

## Project Structure

### Documentation (this feature)

```text
specs/006-development-feedback-loop/
├── spec.md
├── plan.md
├── research.md
├── quickstart.md        # 浏览器与原生边界的实际验证步骤
└── acceptance.md        # 实施开始后创建，不预填通过记录
```

本轮不生成 `data-model.md` 或 `contracts/`：开发场景和合成会话是内部 browser fixture，不新增公共 API、CLI、MCP 或持久化数据合同。`quickstart.md` 给出有限场景条件下的浏览器、请求边界和未模拟项核查步骤。

### Source Code (repository root)

| 路径 | 创建/修改/删除 | 责任与影响 |
|---|---|---|
| `apps/screenpipe-app-tauri/lib/dev/browser-runtime.ts` | 修改 | 仅在 mock 模式解析有限 Provider 场景并传给 IPC mock；live/packaged 不启用。 |
| `apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.ts` | 修改 | 复用完整 Settings 基底；场景内提供 store/选择状态和最小合成命令；关键未模拟 AI/native HTTP 明确失败，普通兜底保持兼容。 |
| `apps/screenpipe-app-tauri/lib/dev/browser-engine-mock.ts` | 仅在必要时修改 | 提供合成 API/故障输入；不模拟真实 Provider 请求。 |
| `apps/screenpipe-app-tauri/lib/dev/browser-runtime.test.ts` | 修改 | 覆盖场景解析、模式隔离、刷新边界、状态写入。 |
| `apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.test.ts` | 新建（若无等价现有测试） | 覆盖并发初始化、读写合同、合成 session 事件与未模拟错误。 |
| `apps/screenpipe-app-tauri/README.md` | 修改 | 写明入口梯度、mock/native/Pi/capture 的证明边界及禁止的捷径。 |
| `specs/006-development-feedback-loop/acceptance.md` | 新建于实施阶段 | 记录 SHA、diff、实际场景、用例数、截图和剩余缺口。 |

不改 `package.json` 或 `scripts/dev-web.ts`：入口已存在。001 的 `e2e/helpers/app-launcher.ts`、`pi-conversation-harness.ts`、产品 Settings/Chat/daily-summary 与 `store.rs`/`pi.rs` 不属于 006；前者归 001 T011，产品执行和验收按对应 T 任务执行。

## Implementation & Dependencies

### Phase 1 — 场景传输和完整 Settings 种子

1. 定义有限 `mockProvider` 场景映射；未知 ID 在 mock 页面显示明确未知场景，不读取任意 URL JSON。
2. 通过延迟初始化复用 `createDefaultSettingsObject()`，只覆盖 fixture 指定字段。`plugin:store|load` 的同一路径共享初始化 promise，避免并发创建多个 resource 或在 runtime 安装前循环导入 Settings。
3. 场景只触及 active preset 和本轮 summary cache 键；初始化、保存、刷新、storage 不可用均有测试。
4. 001 T003 fixture 当前是主 checkout 未提交输入，并未进入本 feature worktree，也未纳入当前 HEAD。实施前先核对该 fixture 的最终提交 SHA 和结构；只有在它已被提交且进入共同基线时，才从该版本选取所需场景并在本 feature 内固定来源与哈希。否则本轮只实现场景解析/边界测试，fixture 绑定保持 pending；不复制主 checkout 的未提交 WIP，也不自行构造与 001 不同含义的“等价”场景。

依赖：先完成场景类型和 Settings 种子，再添加 Chat/summary 的合成结果。场景入口与 mock 边界可在 001 T002 等待期间实施；引用 001 输入和展示目标产品修复/每日总结状态依赖 T002/T003 与 Provider 交付。每日总结 consent/取消/重试依赖 001 T024；旧 Cloud 修复提示依赖 T014。未交付时仅验证工具边界，产品断言标 pending，不伪装通过。

### Phase 2 — 合成结果和局部 fail-closed

1. 对既有前端实际会调用的少数命令提供固定成功/认证失败/timeout/unavailable/取消结果；sessionId、agent_event、终止顺序使用现有类型。
2. 对 opt-in 场景依赖但未实现的 `pi_*`、Tauri HTTP plugin 多阶段调用或其他 AI/native 边界抛出可见开发错误；不把 `null` 当成功，不实现完整 HTTP adapter。
3. 普通 mock、live 和 packaged 继续原行为；Provider 场景只有 mock + 明确 query 才启用。网络观察只断言没有 Provider/网关分析请求，不把 Next/HMR 请求算作业务外呼。
4. 测试取消后晚到事件、未知场景、重复调用、多 session 和刷新。若当前生产组件尚未接入 001 目标行为，则只验证工具边界并在 acceptance 标 pending。

依赖：Phase 1；同一 `browser-tauri-mock.ts` 不拆并行所有权。事件逻辑完成后再补 README。

### Phase 3 — 使用说明和收尾

1. 在 README 现有“fast browser UI development”后增加命令梯度：UI/组件→browser；React 合同→Vitest；真实 HTTP 页面→`dev:web:live`；Rust→官方 `test:tauri`/`dev:tauri`；Pi→一次 `build:tauri:e2e` 后复用 binary；TCC/capture→签名 App。
2. 明确 `dev:web:live` 仍 mock Tauri，默认 E2E launcher 会清理目录/端口且不能证明重启持久性；这些能力归 001 T011。
3. 不新增 package script；运行文档链接/命令检查和定向测试，记录实际版本与未检查项。

可并行边界：Phase 3 文档可在 Phase 1 场景名称稳定后编写；Phase 1/2 共享 mock 文件不可并行修改。

## Migration & Recovery

无产品配置、fixture schema、数据库或外部服务迁移。所有新状态属于 opt-in browser runtime 的页面级内存；mock store save/reload 的边界明确，刷新按 query 重建，不记录为可靠持久化。

场景只临时占用精确的 active-preset ID 和本轮日期摘要 cache 键；在页面卸载、显式退出场景或清理开发存储时恢复进入前值。storage API 被禁用或抛错时显示存储不支持/使用内存状态，不清空整个 origin。

撤销通过移除 mock-only 场景入口/相关 fixture 和 README 段落恢复现有默认 mock。无真实文件写入或不可逆副作用；不得把 001 的真实 store / 持久化验收用 mock 替代。

## Validation Plan

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期结果 | 证据位置 |
|---|---|---|---|---|
| FR-001/SC-001：浏览器无原生 build 即可种子化、操作实际组件 | 从 `apps/screenpipe-app-tauri` 运行 `bun run dev:web`，打开 README 指定的 mock 页面和 Provider 场景；以浏览器观察 DOM/截图 | mock-only、合成 Settings、无 native 权限 | 场景标签清楚；操作生产组件；无 App build；截图记录真实可见状态，不以被遮挡 DOM 替代视觉证据 | `acceptance.md` A-UI |
| FR-002/FR-003/FR-007：Settings 默认、保存、active ID、刷新生命周期 | `bun x vitest run --config vitest.config.ts lib/dev/browser-runtime.test.ts lib/dev/browser-tauri-mock.test.ts lib/ai-preset-deletion.test.ts lib/hooks/__tests__/settings-collection-normalization.test.ts` | 合成 fixtures；stub storage 并覆盖 storage 不可用 | 完整默认基底、fixture 覆盖、同文档保存/事件、刷新重新 seed；不得声称跨重启持久性 | `acceptance.md` A-SCENARIO |
| FR-004/FR-005/SC-002：AI IPC 未模拟与事件生命周期 | 以上 mock tests 加现有 `lib/daily-summary-pi.test.ts`、`components/rewind/timeline/daily-summary.test.tsx`（仅实现了相关模拟合同后） | 固定 session ID、成功/错误/取消事件与 mock request ledger | 未模拟命令拒绝；取消不接受旧事件；显式请求只生成合成响应，Provider/网关分析请求数为 0 | `acceptance.md` A-IPC |
| FR-006/SC-003：运行模式隔离与浏览器兼容 | 跑 `lib/dev/browser-runtime.test.ts`、`lib/dev/browser-tauri-mock.test.ts`；在 `mockProvider` absent/unknown、普通 mock、live 下做浏览器检查 | 不起真实 Provider；live 引擎若启用仅为已授权专用开发实例 | query 仅在 mock 有效；原通用 scenario 保持；live 不注入 Provider 场景；未知选择明确告警 | `acceptance.md` A-MODE |
| FR-008/FR-009/SC-004：命令说明与责任边界 | 执行 README 命令示例静态核对；执行 `git diff --check`；核对 001 T011/T017/T024/T033/T035 文档仍独立 | 当前 feature 文档与 README | 入口有效、native queue/tcc/capture 边界清楚；不把 browser test、001 pending、历史样本写作通过 | `acceptance.md` A-DOC |

本轮拟新增 `lib/dev/browser-tauri-mock.test.ts`。该文件创建前，Validation Plan 中含此路径的命令不可执行，也不得把模块缺失记为断言失败；应先建文件并确认实际匹配用例数大于零。

## Complexity Tracking

**新增场景入口与针对性 fail-closed**：必要性在于当前 opt-in 开发预览无法有界选择 001 输入，且未知 IPC 返回 null 会制造成功假象。替代方案“修业务 UI 后再一次性看 App”反馈太迟；全局 strict/mock HTTP adapter 又会扩大范围。以一个有限 query 和少量有界命令 mock 控制复杂度；若无法在 opt-in 场景局部实现，则停下缩小，不扩成通用 IPC mock framework。
