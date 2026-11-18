# Provider Stage 1 评审修复 Implementation Plan

<!-- doc-covers: apps/screenpipe-app-tauri/components/chat/standalone/hooks, apps/screenpipe-app-tauri/components/settings/ai-presets.tsx, apps/screenpipe-app-tauri/components/rewind/ai-presets-selector.tsx, apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx, apps/screenpipe-app-tauri/src-tauri/src/pi.rs, apps/screenpipe-app-tauri/e2e -->
<!-- doc-verified: 90f16c8361b6363ab46b0b21093f412bead80592 -->

> 2026-11-18：代码修复和本地定向检查完成；真实 E2E 未运行，浏览器旧 Cloud 注入与截图被自动审批阻塞。以下完成状态只指所列测试边界。结果见 [验收记录](2026-11-18-provider-stage1-review-results.md)。

> **执行方式：** 本会话按任务直接实施；E2E 文件由原 reviewer 单独修复，不并行改同一文件。用户于 2026-11-18 授权提交本轮修复；合并、推送和发布不在本次操作范围。

**Goal:** 补齐路径 B 的 fail-closed、旧配置修复提示和阶段一验证，不开始连接存储迁移。

**Architecture:** 沿用既有 Pi、Chat 和 preset 编辑器；启动前先解析所选 Provider，Chat 不自动换连接，旧 Cloud 保留内容并提示修复。测试使用现有 Vitest、官方 native queue 和本地合成数据。

**Tech Stack:** Rust/Tauri、TypeScript/React、Bun/Vitest。

**Spec:** 主 checkout `docs/superpowers/plans/2026-11-17-provider-stage1-reevaluation.md` §4 路径 B、`2026-11-17-provider-stage1-implementation.md`；基线 `90f16c8361b6363ab46b0b21093f412bead80592`。

## Global Constraints

- 2026-11-18 用户再次确认沿原路径 B 移除运营方云端依赖；SDD 由用户另一线程纠正，本轮不改 `specs/001`。
- 所有构建的桌面 Pi 移除 Cloud；内置功能保留，用户显式配置的远程 Provider 继续可用。
- 不迁移凭据、不改变 store 健康规则、不改采集链，不扩到 core PiExecutor、Workflow/建议独立云调用或企业删除。
- 原生测试只用 `bun run test:tauri`；不调用真实 Provider，不读取生产设置。
- 独立评审证据：组件组 78 文件/615 测试中 1 个旧 Cloud 选择测试失败；lib 312 文件/3658 测试通过。属于 reviewer 运行结果，不冒充本轮复跑。

## Task 1：所选连接失败后不自动发送到其他连接

**Files:** `components/chat/standalone/hooks/use-pi-send-transport.ts`，同目录 `__tests__/pi-provider-selection.test.tsx`（均相对 app）。

**Interfaces:** 保留 `usePiSendTransport` / `sendMessage`；`settings.aiPresets` 不再作为隐式 fallback 队列。

- [x] 用真实 hook、mock `piInfo` / `piStart` / `piPrompt` 验证旧 Cloud、未配置 custom、认证失败时只尝试 active preset；无 active preset 时不启动其他配置。
- [x] 删除其他 presets 的自动尝试及成功 toast；失败保留输入恢复和 ACP 错误处理。
- [x] `bun x vitest run components/chat/standalone/hooks/__tests__/pi-provider-selection.test.tsx components/chat/standalone/hooks/__tests__/pi-preset-switch.test.tsx`。

## Task 2：两处编辑器与设置播种一致

**Files:** `components/settings/ai-presets.tsx`、`components/settings/__tests__/ai-presets-legacy-cloud.test.tsx`、`components/rewind/ai-presets-selector.tsx` / `.test.tsx`、`lib/hooks/use-settings.tsx`、`lib/hooks/__tests__/settings-collection-normalization.test.ts`。

**Interfaces:** 旧 preset 内容保持；`upgradeAnonymousDefaultPreset(settings): boolean` 返回任何需要持久化的变更（包括首次 marker）。

- [x] 真实渲染旧 Cloud 编辑器，断言目录请求为零、配置待修复、可选择其他连接；替换源码字符串断言。
- [x] 旧 Cloud 不显示有效；ACP rollout 关闭时清空选择并阻止提交，不切到隐藏 Cloud。
- [x] 旧 selector 测试改为可见 Pi/Codex 选择流程，保留命名行为覆盖。
- [x] marker 首次写入返回 true，再次调用返回 false；测试保留用户配置和非 Pro 登录。
- [x] `bun x vitest run components/settings/__tests__/ai-presets-legacy-cloud.test.tsx components/rewind/ai-presets-selector.test.tsx lib/hooks/__tests__/settings-collection-normalization.test.ts`。

## Task 3：Pi 配置拒绝先于副作用，补停机测试

**Files:** `src-tauri/src/pi.rs` 内实现与内联测试；公共 IPC 签名保持。

**Interfaces:** 提取已有 Provider/model 解析为内部 helper，启动入口在 fast reuse、文件写入和安装前调用；复用 manager 的 stop。

- [x] 空配置、Cloud、坏 custom URL、缺模型在内部解析处返回对应配置错误；保留有效 Provider 默认 endpoint 与 ACP 路径。
- [x] 移除 PiManager 未读取的 AppHandle 成员，使已有进程 stop 可用合成子进程测试，无须引入 mock WebView。
- [x] 测试清理 chat 后该进程已退出、其他 session 不受影响、没有 chat 时幂等；解析测试覆盖 None 与有效 ACP。
- [x] `bun run test:tauri provider_stage1`、`bun run test:tauri test_build_models_json`、`bun run test:tauri store_json_has_presets_rejects_empty_or_missing`；使用已安装 rustup PATH。

## Task 4：E2E 合同与验收记录

**Files:** `e2e/helpers/pi-conversation-harness.ts`、`e2e/specs/chat-local-ai-gateway.spec.ts`、`e2e/specs/chat-new-chat-first-message-ux.spec.ts`；本轮验收 Markdown。

- [x] 改写 Cloud 专属 E2E 合同，要求实际 IPC 拒绝和 gateway 零目录/推理请求；通用首消息 UX 改用本地 custom mock。三个 E2E 文件定向类型检查通过；真实执行仍为 not-run。
- [x] 不运行会杀未知实例的 launcher；真实 E2E 缺环境时标 not-run。
- [x] 完成聚焦前端回归、`bun x tsc --noEmit`、`git diff --check`；记录精确退出状态。
- [ ] 浏览器 mock 验证两个入口并留截图：已验证首页和设置默认项未配置；旧 Cloud 注入与截图被自动审批拒绝。两处旧 Cloud 编辑器的实际组件测试已通过，浏览器覆盖仍不完整。
- [x] 列出未迁移的 Workflow/建议/core PiExecutor/web-search 依赖；Stage 2 仍等待 schema 决策，不将本轮称为全产品离线完成。
