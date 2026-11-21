# T009 — 001 / 006 交集核对（只读）

**产出任务**: T009（只读；不修改 001/006 任何文件）
**比对基准**: 001 实施 worktree `screenpipe-worktrees/local-ai-provider-foundation`，实际 `HEAD = 0b509c2fe294c7fce49fa5848bbb842f1b341d2c`（提交 `docs(001): 分流 T006 证据门槛并补齐 T014 的 ACP 入口缺口`）。**注意**：协调消息里写的 `bdf1a3f8a` 是其父提交，不是当前 HEAD。该 worktree 另有 3 个未提交修改（`use-pi-session-lifecycle.ts`、`active-ai-preset.ts`、`ai-preset-deletion.ts`），本任务不读其内容作为交付依据、不修改。
**006**: 浏览器 mock 已在共同基线（`lib/dev/browser-runtime.ts`、`browser-tauri-mock.ts` 等随 `461b31721` 一同可见），无在途改动。

## 1. 交集文件（001 交付 vs 007 删除面）

001 相对 `Master-2` 改了 64 个文件，其中 7 个 Rust 文件、57 个前端/测试文件。与 007 删除面重叠的有 12 个：

| 文件 | 001 的改动 | 007 归属 | 交集处理 |
|---|---|---|---|
| `src-tauri/src/store.rs` | 455 行；新增 `AIPreset.provider`、`AIPreset.enterpriseManaged`（`:1870-1871,1897,2183`）与 `local-ai` 种子、`enterpriseManagedSettings` 读取（`:2531`）、相关测试（`:4562,6011`） | T036、T042、T052 | **只删 007 目标字段**（`analyticsEnabled`/`analyticsId`/`remoteControlPolicy`/商业状态/同步字段）；**保留** 001 的 provider 与 `local-ai` 种子。`AIPreset.enterpriseManaged` 按 007 决定在 T042 删除，001 的两个测试需同步改（属 007 变更内的测试维护，不算改 001 的 spec） |
| `src-tauri/src/activity_history.rs` | 98 行 | T041 | 只删 `activitiesQuotaPause` 与 allowance 调用；保留 001 的改动 |
| `src-tauri/src/workflows_runtime.rs` | 12 行 | T042（`user` 子字段） | 只读 `user.token`/`user.id`，007 保留这些字段 |
| `src-tauri/src/pi.rs`、`chat_control.rs`、`e2e/commands.rs`、`specta_bindings.rs` | 001 的 scope/校验改造 | 007 不在删除面 | **不碰** |
| `lib/hooks/use-settings.tsx` | 001 的 provider/连接集合/`LOCAL_EDITION` 处理 | T026、T027、T036、T037、T042 | 只删遥测/远控/商业分支（`:781-782,833-836,1220-1242,1845,1892-1894`）；**保留** `:737-738` 的 `uiLocale: LOCAL_EDITION ? "zh-CN"` 与 001 的 provider 逻辑 |
| `lib/utils/tauri.ts` | 001 重新生成的绑定 | T024、T047、T059 | **只由官方 `bindings:generate` 更新**；不手改 |
| `lib/acp-rollout.ts` | 001 的 ACP 入口接线 | T003/T027（flag 处置） | 按用户决定**本地化恒开**：删 flag 读取，`useAcpRolloutEnabled()` 恒 true；保留 001 的 adapters 逻辑 |
| `components/settings/ai-presets.tsx`、`components/rewind/ai-presets-selector.tsx`、`components/meeting-notes/note-view.tsx`、`components/workflows/workflow-access.tsx` | 001 接入 `useManagedPolicy` / `useUsageStatus` | T045（U7） | 见 §3 |
| `lib/ai/hosted-gateway.ts` | 001 的托管 origin 拒绝逻辑 | T058 分类 | 分类为「本地保留：托管 origin 拒绝」，**不删** |
| `lib/utils/validation.ts` | 001 的 presets 校验 | T036/T037（B10） | 只删 `remoteControlPolicy`/`Preferences` schema（`:75-126`）；保留 001 的 provider 校验 |
| `components/onboarding/engine-startup.tsx` | 001 的启动引导改造 | T032–T034 / T058 | 该文件含 `/api/logs` 直传链（T010 发现）；删除上传链，保留引导逻辑 |
| `e2e/helpers/{app-launcher.ts,pi-conversation-harness.ts}` | 001 T011 的隔离 launcher 与 Pi harness | **不在 007 删除面** | **共享且不改**；U10 的 E2E 任务（T063）不得覆盖 |

## 2. 编译闭环风险

| 风险 | 说明 | 处理 |
|---|---|---|
| `AIPreset.enterpriseManaged` | 001 的种子与两个测试读它；T042 删除后测试会失败 | T042 同变更内改这两处测试（`store.rs:4562`、`:6011`）；这是删除面的必然结果，不是改 001 规格 |
| 生成绑定 | T024/T047 删命令后 `lib/utils/tauri.ts` 必须重生成 | 用 `bun run bindings:generate`（官方队列），不手改 |
| `useManagedPolicy()` 无 Provider 时 throw | `lib/hooks/use-managed-policy.tsx:60-68`；001 已把三个入口接进来 | 见 §3 |
| `useUsageStatus` | 001 接入 `ai-presets.tsx` 等；T045 删除该 hook | T045 同变更移除消费分支，保留本地上下文用量 |

## 3. `useManagedPolicy` / `useUsageStatus` 的处置决定

`lib/hooks/use-managed-policy.tsx` 的实现整体依赖 `useEnterprisePolicyRuntime`（企业策略轮询），属 FR-014 删除面（T047/T048）。因此**不保留只返回本地默认值的 Provider**，选择「改造消费者」：

1. 删除 `lib/hooks/use-managed-policy.tsx` 与 `lib/hooks/use-enterprise-policy.ts`（随 T047/T048）；
2. 在 `app/providers.tsx` 移除 `ManagedPolicyProvider` 包装（T026 已在该文件做遥测删除，同一变更内完成）；
3. 逐调用点删除企业分支：`ai-presets.tsx`、`ai-presets-selector.tsx`、`note-view.tsx`、`workflow-access.tsx`、`general-settings.tsx`、`pipes-section.tsx` 等——这些分支在个人版下本应恒为「非托管」；
4. 41 个测试 mock 同步改为不提供 Provider 或删除（属测试维护）。

理由：保留一个恒返回默认值的 Provider 会留下一个没有消费者的抽象层，与 FR-018「删除即删尽、不留 no-op」冲突；改造消费者是最小完整变更。

**风险**：001 的这三个入口若在本轮删除企业分支后仍需 `isManagedDeployment` 判断，T045 必须保留其本地等价（例如恒 `false` 的局部常量），并在 `acceptance.md` 记录。

## 4. 001 未提交改动

`local-ai-provider-foundation` worktree 有 3 个未提交文件（`use-pi-session-lifecycle.ts`、`active-ai-preset.ts`、`ai-preset-deletion.ts`）。三者均不在 007 删除面，本任务不读、不改、不 stage。若它们后续提交并触碰 007 目标文件，按同一规则处理：只删 007 分支、重跑 001 回归。

## 5. 需要进 `acceptance.md` 的结论

1. 共享文件清单与「只删 007 目标分支」边界（上表 §1）。
2. 需要重跑的 001 回归：`components/settings/ai-presets.test.tsx`、`components/rewind/ai-presets-selector.test.tsx`、`lib/utils/ai-preset-connection.test.ts`、`lib/ai/resolve-connection.test.ts`、`lib/ai-preset-deletion.test.ts`、`lib/hooks/__tests__/settings-collection-normalization.test.ts`、`lib/acp-rollout.test.ts`（001 的 ACP 门控测试需随「恒开」调整）。
3. `e2e/helpers/*` 标「共享且不改」，T063 不覆盖。
4. `lib/ai/hosted-gateway.ts` 归「本地保留」。

## 6. 限制

- 只读比对，未运行任何 001 或 007 测试。
- 001 正在推进（worktree 有未提交改动），本结论以 `0b509c2fe` 为准；实施 U7/U8 前须再核一次当时 HEAD。
- 未逐行审阅 001 的 455 行 `store.rs` 改动，只核对与本轮字段/测试相关的锚点；T042/T052 执行时逐字段复核。