<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Browser Mock 开发循环反馈收敛实施计划

> **执行说明：** 此文是前期反馈复核与候选计划，不是修复验收。2026-11-20 用户要求修补 SDD 方案后，已由 [SDD 022](../../../specs/022-browser-development-loop-hardening/spec.md) 接管正式需求、计划与任务；后续只执行 022 当前任务，不把本文六项建议当成并列实施授权。本文保留前期证据，Task 4 归 008，Task 5 不在 022 必做范围，Task 6 的外部依赖/原生事项仍各归原规格。这份前期评估没有实施产品代码；后续实施和验收状态以 [SDD 022 验收](../../../specs/022-browser-development-loop-hardening/acceptance.md) 为准。本文不授权启动多 Agent workflow、提交、合并、推送、发布或继续 SDD 001 产品实现。

**Goal:** 修复现有 SDD 006 浏览器循环在并行 WorkTree、复用上下文、提前卸载和 Connections 详情检查时暴露的确定问题，并正确归因 008 本地化与验收限制。

**Architecture:** 保留 Next、Tauri IPC mock、engine mock 和生产 React 消费者。修改只落在启动参数、合成输入和已有存储生命周期；不新建 Mock 框架、不放宽生产合同、不为测试工具改变原生窗口。

**Tech Stack:** Bun 1.4.4、Next 15.5.21、Vitest 1.6.1/jsdom、GT 2.21.3、gt-react 11.4.0；不增加依赖。

**Spec:** `specs/006-development-feedback-loop/{spec,plan,tasks,quickstart,acceptance}.md`；008 调用点修正归其实施分支，原生焦点仍归 008 T030 / 021 T001。

## Global Constraints

- 集成基线：`042e4a9e9a663e1f880f6506ebb87485a9d9ba59`（`Master-2`）。
- 隔离工作树：`screenpipe-worktrees/browser-mock-feedback-followup`，分支 `fix/browser-mock-feedback-followup`。主 checkout 和其他 WorkTree 的未提交输入没有带入。
- 主 checkout 的 001 规格修改与未跟踪 fixture 不构成共同交付，不复制、暂存或改写。
- 两份交接对提交的授权冲突；按 `AGENTS.md` 从严，本轮不提交、合并、推送或发布。
- JS/TS 只用 Bun；窄测试在 App 目录执行，使用 `bun x --no-install vitest`。
- 精确占用/恢复存储键，不清空 origin。读取/改写失败不导致原值被删除；普通卸载恢复，BFCache 保留；保留取消、事件顺序、sessionId 与 fail-closed 边界。
- 不为普通 UI/工具改动构建 Tauri；Chromium、jsdom 不能验收多 WebView 原生焦点。
- 不将 English-only 快照当作中文验收；不用 `--ignore-errors`，不改 `node_modules`。
- 新注释使用中文，源码保留 Screenpipe header；不增加依赖。
- 实施前同步 006 的有界任务与验收记录；Spec Kit 脚本显式传 `SPECIFY_FEATURE_DIRECTORY`、`SPECIFY_FEATURE_NO_PERSIST=1`。

---

## 1. 基线与复核结论

### 1.1 必须区分集成状态和分支状态

| 内容 | 当前事实 |
|---|---|
| 006 历史修复 `f8629ab97` | 已在 Master-2；本轮两个文件共 64 tests passed，不重复实现 |
| 008 实施末端 `a68789d344f585a020ad6280a8c958f6d524cce6` | 不在 Master-2；008 子规格 015/016/017/020/021 不在集成提交树 |
| 陈列页主题同步 `3772fcaf0310566b03ff9469a1d5e17f776e17ee` | 是 a68789d34 的祖先，不是 Master-2 的祖先；Master-2 尚无该陈列页。结论是“分支已修、未集成”，不是回归或重复开发项 |
| 001 正式 fixture | `git ls-tree HEAD -- specs/001-local-ai-provider-defaults/fixtures/local-ai-provider-cases.json` 无输出；006 T009 仍 blocked |
| 1420 端口 | 本轮发现另一个 node 进程监听；没有终止该进程。`scripts/dev-web.ts:32,36` 仍写死端口 |

008 的五处条件翻译调用、主题修复和原生验收记录取自 `git show a68789d34:<path>`，没有使用该工作树的三份未提交修改。

### 1.2 第一份交接的七项

| ID | 反馈 | 本轮结论与处理 |
|---|---|---|
| A1 | dev:web 写死页面端口 | **仍存在，建议修复**。Next 参数与打印 URL 都固定 1420；`SCREENPIPE_WEB_API_PORT` 仅为 engine 端口。见 Task 1 |
| A2 | cached 本地化失败 | **集成基线未复现；008 调用形式已复现失败**。不是泛化的 aria-label 扫描器缺口，见 Task 4 |
| A3 | Linear / Slack 详情报错 | **两条消费者路径分别复现**。最终同源于 `/connections` fixture 缺必填 fields；仅修 mock，见 Task 3 |
| A4 | Next 开发浮标进入截图 | **便利建议，不是功能故障**。Next 15.5.21 支持 devIndicators:false；只在 browser dev 关闭，保留错误可见性，见 Task 5 |
| A5 | Workflows 缺桌面外观标记 | **已有正确入口覆盖，不新增运行时入口**。桌面 `/home?mode=workflows` 经 IntegratedWorkflows 传 desktopAppearance；独立 Web `/preview` 默认 Web 外观是正确行为。合成桌面截图应显式断言标记，见 Task 6 |
| A6 | 原生子 WebView 焦点 | **需要独立原生验收任务**。本轮未重跑；不能用 Chromium 结果关闭 008 T030 / 021 T001 |
| A7 | 共享陈列页主题同步 | **008 分支已修，未集成**。不重新实现，合并后跑已有 ui-controls-contract 测试 |

### 1.3 第二份交接的十项

| ID | 反馈 | 本轮结论与处理 |
|---|---|---|
| B1 | 状态行为合同 | **已有主要覆盖**：006 FR-005/FR-007、T007/T013/T022–T025、相应测试。补文档导航与新生命周期边界，不建第二套协议 |
| B2 | Mock 证明范围 | **已有覆盖，继续严格标注**：README 验证层表、006 quickstart、acceptance。jsdom 不证明浏览器/原生/Provider/录制 |
| B3 | 并发测试 | **会话并发已有覆盖，存储卸载交错存在缺口**。本轮新增探针确认 B7，纳入 Task 2；不批量增加无场景的并发测试 |
| B4 | 调试可观察性 | **已有轻量诊断**：未知场景可见提示，IPC 拒绝输出命令名与参数键、不输出 token/正文。当前不新增诊断 API 或事件 ledger 框架 |
| B5 | fixture 清理隔离 | **主要已有覆盖，初始化/卸载不闭合**。沿用现有 afterEach、pagehide 与精确恢复，补 Task 2；失败探针已移出自动测试目录 |
| B6 | none 继承旧 active-preset | **已复现，尚未修复**。预置 previous-selection 后安装 none，仍读回旧值；现有测试只有干净 storage。见 Task 2 |
| B7 | ready/pagehide 竞争 | **已复现，尚未修复**。普通 pagehide 先恢复后，异步摘要又覆盖 previous-summary；BFCache 对照通过。见 Task 2 |
| B8 | 001/006 共同 fixture | **需要独立交付任务**。正式提交树缺失，不从未跟踪输入绑定；006 自有场景继续可用 |
| B9 | 出站观测范围 | **已有说明，结论须收紧**。006 acceptance:135–146 说明页面 fetch/XHR、IPC 拒绝与 native-ollama preflight 未运行。本轮未重跑网络，不能宣称全链路零请求 |
| B10 | HMR 时间 | **需要校准证据，不是 HMR 已坏**。约 6.5 秒为工具观察间隔，脚本约 4ms 也不是 HMR 延迟；不据此比较原生效率。没有需求前不扩建 benchmark |

四项历史问题（读错误清理、取消后正文、重复 start busy、显式 sessionId 归一化）仍有实现和回归，当前两个文件 64 tests passed；这不替代全部 006 测试、真实 Provider 或录制验收。

## 2. 本轮实际运行证据

### 环境和命令

前端依赖只在新工作树离线安装，执行 `bun install --cwd=<新工作树>/apps/screenpipe-app-tauri --offline --frozen-lockfile --ignore-scripts`，退出 0，无 lockfile 差异。以下正式命令从新工作树的 `apps/screenpipe-app-tauri/` 执行：

| 命令/方法 | 本轮结果 |
|---|---|
| `bun x --no-install vitest run --config vitest.config.ts lib/dev/browser-runtime.test.ts lib/dev/browser-tauri-mock.test.ts` | **passed，退出 0**：2 files / 64 tests，1.92s；已存在 Vite CJS 弃用提示 |
| `SCREENPIPE_I18N_MODE=cached bun scripts/i18n/prepare.mjs` | **passed，退出 0**：zh-CN frontend 5799/5922、native 359/359；ja frontend 0/5922、native 0/359；有 English fallback 警告，不是全量中文覆盖 |
| 临时 `browser-feedback-review.probe.test.ts`，Vitest JSON reporter | **failed，退出 1（预期复现）**：5 tests，4 failed / 1 passed。none、普通早卸载、Linear、Slack 四项失败；BFCache 早卸载对照通过 |
| 三种最小 i18n fixture 调用真实 prepareLocalization(cached) | `ui(open ? A : B)` 提取失败；`open ? ui(A) : ui(B)` 成功提取两个分支；直接条件 aria-label 虽退出成功但提取为 0，不能当成翻译通过 |
| Git 基线/祖先/fixture 检查 | 如 §1.1；主 checkout 未被修改，未操作他人进程 |

最初误在仓库根目录执行了无配置的 `bun x vitest ...` 和 `bun scripts/i18n/prepare.mjs`，均退出 1（找不到配置/模块）；不是产品测试失败。已改为 App 目录及 `--no-install` 后执行上表正式命令。一次工具基础设施暂不可用没有执行命令，后续成功执行。

### 可重跑的本地探针

本地证据目录（非唯一事实源，关键输入和结果已写在本文）：`/tmp/screenpipe-mock-feedback-evidence.6lJF29/`。

- `runtime-probe-results.json`：五项原始结果。
- `browser-feedback-review.probe.test.ts`：五项探针源码。运行后已从 `lib/dev/` 移出，**当前自动测试目录没有永久失败探针**。
- `probe-i18n.mjs`、`i18n-probe-results.json`：三个 GT 最小复现与原始结果。

运行存储/连接探针时，将该探针复制到本工作树 `lib/dev/browser-feedback-review.probe.test.ts`，执行下列命令后立即移回证据目录，避免污染默认测试：

```sh
bun x --no-install vitest run --config vitest.config.ts \
  lib/dev/browser-feedback-review.probe.test.ts \
  --reporter=json --outputFile=/tmp/screenpipe-mock-feedback-evidence.6lJF29/runtime-probe-results.json
```

复跑 i18n 探针（仅合成源码，不使用外部翻译服务）：

```sh
bun /tmp/screenpipe-mock-feedback-evidence.6lJF29/probe-i18n.mjs \
  /Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe-worktrees/browser-mock-feedback-followup/apps/screenpipe-app-tauri \
  /tmp/screenpipe-mock-feedback-evidence.6lJF29
```

核心可移植复现逻辑：

```ts
localStorage.setItem(ACTIVE_AI_PRESET_STORAGE_KEY, "previous-selection");
const none = installProviderScenarioStorage("none", { now });
await none.ready;
expect(localStorage.getItem(ACTIVE_AI_PRESET_STORAGE_KEY)).toBeNull(); // 当前失败
none.restore();

localStorage.setItem(dailySummaryCacheKey(now), "previous-summary");
const local = installProviderScenarioStorage("valid-local", { now });
window.dispatchEvent(new Event("pagehide"));
await local.ready;
expect(localStorage.getItem(dailySummaryCacheKey(now))).toBe("previous-summary"); // 当前失败
local.restore();
```

连接探针先调 `mockLocalApiResponse(new URL("http://localhost:3030/connections"), undefined, "ready")`，取 Linear/Slack 后分别调用 `existing.is_oauth || existing.fields.length > 0` 和 `visibleConnectionCredentials(existing.fields, {})`，两者均抛 TypeError。

**未运行：** 真实浏览器点击/截图、typecheck、完整 006 回归、HMR 计时、网络捕获、原生构建、真实 Pi/Provider/录制。没有产品修复，所以上述 failed 不是修复后的回归结果。

## 3. 文件与接口地图

| 文件 | 待修改责任及消费者 |
|---|---|
| `apps/screenpipe-app-tauri/scripts/dev-web.ts` | 页面端口 → Next CLI 与启动 URL；mock/live 两入口共用；保留 engine 端口和 loopback 绑定 |
| `scripts/dev-web.test.ts`（新增） | 默认、覆盖、启动参数、打印 URL 合同；不启动真实 Provider |
| `lib/dev/browser-tauri-mock.ts` | installProviderScenarioStorage 的精确占用、普通恢复、异步关闭 |
| `lib/dev/browser-tauri-mock.test.ts` | 旧键、失败读写、提前卸载、BFCache、恢复幂等 |
| `lib/dev/browser-engine-mock.ts` | /connections 合成条目，不是 AIConnection / settings.aiConnections |
| `lib/dev/browser-runtime.test.ts` | /connections 形状和两条详情消费路径回归 |
| `components/settings/connections-section.tsx`、`lib/utils/connection-credentials.ts` | 仅追踪调用，不用可选链掩盖 fixture 缺失 |
| `README.md`、006 tasks/acceptance/quickstart | 启动用法、边界、精确命令及结果 |
| 008 分支三个组件 | 五处 useGT 条件首参；保留两分支文案及无障碍语义 |
| `next.config.mjs` | 可选的 browser-dev 浮标关闭，不改变原生 dev 默认 |

## 4. 待执行任务

### Task 1：支持并行 WorkTree 的页面端口

**Files:** `scripts/dev-web.ts`、新增 `scripts/dev-web.test.ts`、App README、006 tasks/acceptance。

**Interfaces:** 输入 `SCREENPIPE_WEB_PORT`（默认 `1420`）；独立保留 `SCREENPIPE_WEB_API_PORT`（默认 `3030`）。输出相同页面端口到 `next dev -p` 与打印 URL；不改 Tauri devUrl。

- [ ] 先补默认/覆盖/CLI 参数/打印 URL 的合同测试。若需要导入脚本，把入口包在 `if (import.meta.main)`，导出最小端口/启动参数函数；不要建立通用 launcher。
- [ ] 验证当前实现不支持覆盖，再作最小修改：

```ts
const webPort = process.env.SCREENPIPE_WEB_PORT ?? "1420";
console.log(`[web dev] open http://127.0.0.1:${webPort}/home`);
// Next 参数使用 webPort；engine 仍使用现有 port。
```

- [ ] 在 README 写 `SCREENPIPE_WEB_PORT=1427 SCREENPIPE_I18N_MODE=cached bun run dev:web`；说明各 eval 的目标 URL 要同步，不能混淆 engine 端口。
- [ ] `bun test scripts/dev-web.test.ts` 通过后，在空闲端口运行上述启动命令、观察真实 URL。不要终止其他 WorkTree 服务；端口冲突应显式失败，不静默跳号。
- [ ] 将命令、退出状态、实际端口和未覆盖原生边界写入 006 acceptance。不提交。

### Task 2：闭合场景存储的占用/恢复生命周期

**Files:** `lib/dev/browser-tauri-mock.ts`、`.test.ts`、006 spec/tasks/acceptance 对应补充。

**Interfaces:** 保留 `installProviderScenarioStorage(scenario, {onNotice?, now?}) -> {ready, restore(persisted?)}`，不新增全局状态接口。

- [ ] 将已失败的 none、普通早卸载和已通过的 BFCache 三项探针迁入现有测试；再覆盖原键不存在、removeItem 失败、read 失败但可写、重复 restore。
- [ ] 把占用值扩展为 `string | null`；null 表示场景要求该精确键临时不存在。**先成功读取原值，再成功写入/删除，最后才登记 saved**；异常不登记恢复，不破坏 T022。

```ts
const original = readStorageSlot(key);
if (value === null) window.localStorage.removeItem(key);
else window.localStorage.setItem(key, value);
saved.set(key, original);
```

- [ ] none 也占用 active-preset 键，不清空其他键。加 closed 标志：`restore(false)` 先关闭生命周期再还原；`restore(true)` 不关闭。异步 import 返回后、任何后续 write 之前检查 closed，防止卸载后重写；重复 restore 幂等。
- [ ] `bun x --no-install vitest run --config vitest.config.ts lib/dev/browser-tauri-mock.test.ts`；保留全部历史会话/取消测试，记录红→绿结果。不提交。

### Task 3：修正 Connections 的合成 API 合同

**Files:** `lib/dev/browser-engine-mock.ts`、`lib/dev/browser-runtime.test.ts`；复用现有 Connections 组件测试。

**Interfaces:** `/connections` 返回 `{data: IntegrationInfo[]}`；消费端为 ConnectionsSection、ApiIntegrationPanel、ConnectionCredentialForm，以及 Workflows 的 Slack 分享入口和安装后连接面板。

- [ ] 为 Linear `.fields.length`、Slack `visibleConnectionCredentials` 分别建回归，先见红；另断言四条数据的必填字段、empty 返回空数组。
- [ ] 补完整 `IntegrationInfo` 形状，不只添加 fields 以消除异常。根据 `crates/screenpipe-connect/src/connections/` 的定义：Slack `fields:[] / is_oauth:true / supports_oauth_instances:true`；Notion OAuth、无实例；Linear `api_key` 字段且 `mcp:true`；Obsidian `vault_path`、`daily_note_folder`。保留合成 description，不放真实凭据；保留 empty 场景。
- [ ] 不改生产组件成 `fields ?? []`；生产 `IntegrationDef` 和 `ConnectionInfo` 保证字段存在。线索：`connections-section.tsx:2575–2584,2621,4242`、`connection-credentials.ts:15–20`、engine mock:263–272。
- [ ] 运行 `bun x --no-install vitest run --config vitest.config.ts lib/dev/browser-runtime.test.ts lib/dev/browser-tauri-mock.test.ts`。
- [ ] 用 ego-browser 在自己的 Mock 服务对 Linear、Slack 各点击一次详情，保存前后证据；不执行真实 OAuth、连接或断开。另确认 `/home?mode=workflows` 分享入口不再因缺字段崩溃。未跑的浏览器步骤保持 not-run。不提交。

### Task 4：在 008 实施切片修正 GT 不支持的调用形式

**Files（008 分支）:** `components/activity-ledger.tsx`、`components/settings/connection-detail-viewport.tsx`、`pipe-detail-viewport.tsx`；现有 `scripts/i18n/collect.test.ts` / `compiler.test.ts` 的最小 fixture；相关 acceptance。

**Interfaces:** 固定版本 useGT 的首参是可静态提取的字符串；分支选择在外，翻译调用各自输入常量。保留原文案、ARIA 和运行结果。

- [ ] 在拥有 008 文件的隔离切片协调五处调用；不覆盖该 WorkTree 已存在的未提交改动。
- [ ] 根据最小复现使用下式，不改翻译扫描器、不开忽略错误、也不把字符串改成同一句：

```tsx
aria-label={isOpen ? ui("Hide connection details") : ui("Show connection details")}
```

- [ ] fixture 断言两个分支都被提取，并经现有 compiler 测试校验运行转换一致；只看到命令退出 0 不够，直接条件属性可能一个分支都没收集。
- [ ] `bun test scripts/i18n/collect.test.ts scripts/i18n/compiler.test.ts`；`SCREENPIPE_I18N_MODE=cached bun scripts/i18n/prepare.mjs`；再做同路由的中文 Mock 检查并记录 locale/覆盖率。
- [ ] 在 008 acceptance 追加结果，不抹掉 off 模式历史记录，也不把集成基线准备成功当作 008 已验收。不提交。

### Task 5：可选的截图去噪

**Files:** `next.config.mjs`、App README、最小 config 合同测试。

**Interfaces:** 仅 `NEXT_PUBLIC_SCREENPIPE_WEB_DEV === "mock" || "live"` 时 `devIndicators:false`；未设置时保留原生与普通 Next 默认。

- [ ] 先验证 Next 15.5.21 配置支持；本轮已检查类型 `config-shared.d.ts:895`。
- [ ] 如果采纳，按上述 browser dev 门控设置，测试 mock/live/未设置三种配置；不升级 Next、不隐藏编译错误或 React 异常。
- [ ] 截图确认浮标移除、真实控件仍在；保留“仅浏览器模拟”的来源提示，不能让截图被误认作真实 App。不提交。

### Task 6：补证据边界，不扩建运行时

**Files:** 006 quickstart/acceptance，008 分支 020 plan/acceptance，原生待办。

**Interfaces:** 每项证据固定 commit、WorkTree、route、scenario、locale、viewport、theme、appearance 和验证层。网络证据分页面 API、mock 拒绝与未覆盖路径。

- [ ] 修正 020 plan 中 `/home?section=workflows` 为实际 `/home?mode=workflows`；独立 Web `/preview` 不默认加桌面外观，桌面截图断言 `data-desktop-appearance="true"`。
- [ ] 006 验收保留约 6.5s 为观察间隔而非 HMR benchmark；若确需测量，再使用同一时钟的源码保存/编译/DOM 时间和重复冷暖样本。
- [ ] 保留 T009 blocked，等 001 正式 fixture 交付后记录源 commit/blob SHA/sourceCaseId 映射；不重新实现已经修过的会话诊断或主题同步。
- [ ] 原生焦点独立评估 WebDriver 枚举/重选 WebView 或可复核的 macOS 键盘走查；不为工具限制改产品窗口，不以 mock 关闭 T030。

## 5. 实施后的统一收尾要求（尚未执行）

- [ ] 在各任务窄测试外，复跑 006 acceptance:250–263 的八文件回归、`bun test lib/events/__tests__/bus.test.ts` 和 `bun run typecheck`，报告精确匹配数/退出码；不把本轮 64 项结果称作全量通过。
- [ ] 用自己的空闲页面端口补 Connections / none / valid-local 的浏览器交互与截图；不修改用户原生配置、访问真实 Provider 或清空整个 origin。
- [ ] `git diff --check`，检查没有生成 snapshot、node_modules、临时失败探针及他人输入；只更新对应规格验收。
- [ ] 检查最新 Master-2 是否变化，再交付 diff。用户未明确要求前，不提交、合并、推送、安装或发布。

## 6. SDD 001 的边界

主 checkout 的当前 tasks 标 T001–T003 完成、T004–T038 未完成，但这是在途规格输入，且 acceptance 存在分阶段历史记录；不能据此推断所有代码都未实现。本轮只读核对其 fixture 交付依赖，没有继续 001 产品实现、修改任务勾选或复核全部原生消费点。001 剩余实现应独立按其最新 spec/plan/tasks 推进，不由本次工具改进验收替代，也不被可选的浮标/HMR 工作阻塞。
