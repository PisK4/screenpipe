<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Implementation Plan: 浏览器开发循环加固

**Branch**: `fix/browser-mock-feedback-followup` | **Date**: 2026-11-20 | **Spec**: [spec.md](spec.md)
**Input**: `specs/022-browser-development-loop-hardening/spec.md`
**代码基线**：`042e4a9e9a663e1f880f6506ebb87485a9d9ba59`，与 spec 一致。实际 checkout 由 `git branch --show-current` 核对，不能把 Spec Kit 返回的 feature 名当成 Git 分支已切换。

## Summary

沿用 SDD 006 的开发循环，分三份可独立验证的修补：页面端口、Connections fixture、存储生命周期。精确输入校验和恢复安全不以“最小改动”为由省略。用户调用 `/speckit-implement` 后实施，相关未提交 diff 和实际结果见 [acceptance.md](acceptance.md)。006 的旧任务和验收不变，只追加本规格指针。

## Technical Context

- **模块**：App 的 `scripts/dev-web.ts`、`lib/dev/`、README；生产 Connections/凭据消费者和 Rust 定义只作合同依据。
- **现有工具**：Bun 1.4.4、Next 15.5.21、Vitest 1.6.1/jsdom、TypeScript/React；不新增依赖、runner、服务或公共 API。
- **端口合同**：`SCREENPIPE_WEB_PORT` 缺省 1420，十进制 1–65535；API 端口仍用 `SCREENPIPE_WEB_API_PORT`，缺省 3030。Next 始终收到显式 `-p` 和 `-H 127.0.0.1`。固定 Next 在显式端口时 `allowRetry=false`，但实施实测 EADDRINUSE 经 `next-dev.js:271–297` 仍退出 0；launcher 透明转发 stderr，并用有界跨 chunk 标记将该错误的 0 校正为 1，其他退出码原样传递。用自己占用的端口验证，不依赖他人服务或预探测的 TOCTOU 保证。
- **fixture 合同**：`IntegrationInfo` 的 id/name/icon/category/description/fields/connected/is_oauth/supports_oauth_instances，加既有 `mcp?: boolean`；不是 AI Provider 的 `AIConnection`，不把其类型错接入本任务。
- **存储合同**：保留 `installProviderScenarioStorage(scenario, {onNotice?, now?}) -> {ready: Promise<void>, restore(persisted?: boolean): void}`。仅页面内元数据；没有产品 schema 迁移。
- **平台与资源**：Bun 启动和合同用例应不依赖 macOS 命令；本轮浏览器结果只声明实际运行的平台。无逐帧路径、native build、网络服务或 recorder 变更，不引入性能倍率要求。
- **已知问题和决策**：前期复现与 17 项处置在 [acceptance.md](acceptance.md)。GT 条件首参、Next 浮标、Workflows 外观、001 fixture 和原生焦点均非本规格实现，不新增 research/data-model/contracts/quickstart 复制既有事实源。

## Constitution Check

规划前及文档完成后均按 `.specify/memory/constitution.md` 与 `AGENTS.md` 检查。

| 检查 | 依据与门槛 |
|---|---|
| 有界、版本可追溯 | 四类缺陷、六个 FR 和明确非目标；保留已交付 006，不回写其旧勾选或验收 |
| 复用与兼容 | 复用现有启动脚本/Mock/消费者，默认值和 IPC 不变；不因 fixture 缺字段修改生产必填合同 |
| 数据、隐私与资源 | 合成数据，精确键恢复，读/写/删成功后才登记；不访问用户数据、真实 Provider 或录制 |
| 本地证据 | 三条定向测试链、浏览器点击和旧合同回归；原生与网络未覆盖明确 not-run |
| 流程一致性 | FR/SC → tasks → acceptance；有实际证据才勾选实施任务，方案检查不替代修复验收；不持久化 feature pointer |

没有需要豁免的原则。设计完成后若任务扩大到其他源码或原生边界，应停下同步规格，而非就地扩展。

## Project Structure

### 本规格文档

- `spec.md`：需求、合同与边界。
- `plan.md`：技术决策、源码/fixture 地图、精确验证入口。
- `tasks.md`：三条实施链与证据收尾。
- `acceptance.md`：分开记录前期复核、方案检查与实施验收。
- `checklists/requirements.md`：需求质量自检，不是功能完成证明。

### 源码及受影响调用方

以下路径相对于仓库根目录。

| 路径 | 实施动作 | 调用方和责任 |
|---|---|---|
| `apps/screenpipe-app-tauri/scripts/dev-web.ts` | 修改 | mock/live 两入口共用页面解析结果；保持 API env、信号转发和本地化，仅校正 Next 的端口占用零退出 |
| `apps/screenpipe-app-tauri/scripts/dev-web.test.ts` | 新增 | 启动合同的 Bun 测试；导入不能启动真实服务 |
| `apps/screenpipe-app-tauri/lib/dev/browser-engine-mock.ts` | 修改 | `/connections` 四个条目补完整生产形状，保留 ready/empty 与其他 endpoint |
| `apps/screenpipe-app-tauri/lib/dev/browser-runtime.test.ts` | 修改 | 完整形状、Linear 字段读取、Slack 凭据筛选与 empty 的回归；保留模式测试 |
| `apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.ts` | 修改 | `none` 的精确键缺失占用，普通恢复后关闭写入，BFCache 保留 |
| `apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.test.ts` | 修改 | 旧值/缺失、初始化-卸载顺序、删除失败与恢复幂等；保留历史会话测试 |
| `apps/screenpipe-app-tauri/README.md` | 修改 | 页面/API 端口、fixture、恢复与验证边界；各任务串行修改 |
| `specs/006-development-feedback-loop/tasks.md` | 仅追加指针 | 旧规格实施与验收保持历史，不重复建立相同待办 |
| `docs/superpowers/plans/2026-11-20-browser-mock-feedback-followup.md` | 仅加接管声明 | 保留前期证据；旧六项建议不再作为直接执行清单 |

**只读合同依据与全部已知消费者**：

- `components/settings/connections-section.tsx:2575–2584` 的 `IntegrationInfo`，`:4242` 的 Linear `fields.length`；`ConnectionCredentialForm`、`ApiIntegrationPanel` 和 OAuth 详情。
- `lib/utils/connection-credentials.ts:15–20` 的 `visibleConnectionCredentials`；`components/post-install-connections-modal.tsx` 也读取 fields。
- `components/workflows/integrated-workflows.tsx` 的 Slack 分享入口复用 `ConnectionsSection`，入口为 `/home?mode=workflows`。
- `crates/screenpipe-connect/src/connections/{mod,slack,notion,linear,obsidian}.rs` 定义完整目录与字段。不得从 Rust 的帮助 URL 提取真实凭据或运行连接器。
- `lib/active-ai-preset.ts` 与 `components/rewind/timeline/daily-summary.tsx` 提供真实精确键；不复制 key 算法或改变生产选择规则。
- `package.json` 的 dev:web/dev:web:live、`src-tauri/tauri*.json` 的原生 devUrl 只核对，不修改。

## Implementation & Dependencies

### 1. 页面端口（US1 / FR-001、FR-006）

在 `scripts/dev-web.ts` 导出一个纯函数；把有副作用的现有启动流程放到 `if (import.meta.main)` 内，避免测试导入触发本地化、spawn、监听信号或退出进程。纯函数只处理页面信息，不接收 key、Provider 或 API 配置。

```ts
export function webDevPageConfig(rawPort: string | undefined): {
  port: string;
  url: string;
  command: string[];
} {
  const value = rawPort ?? "1420";
  const number = Number(value);
  if (!/^\d+$/.test(value) || !Number.isInteger(number) || number < 1 || number > 65535) {
    throw new Error("SCREENPIPE_WEB_PORT 必须是 1–65535 的十进制整数");
  }
  const port = String(number);
  return {
    port,
    url: `http://127.0.0.1:${port}/home`,
    command: ["bun", "x", "next", "dev", "-H", "127.0.0.1", "-p", port],
  };
}
```

入口在任何 prepare/spawn 前调用该函数，异常清楚输出、退出 1。日志只读取返回 url，spawn 只读取返回 command；API env 沿用现有逻辑。保留子进程退出码和 stop 信号行为，仅校正 Next 的 `EADDRINUSE + exit 0` 为 1；stderr 原样转发，扫描仅保留标记长度的后缀，支持标记跨 chunk，不缓存整份日志。不建立预探测、自动找端口或进程管理器。该兼容处理绑定当前 Next 行为，升级依赖时以真实占用回归复核。

T002 先做不改变启动行为的最小可测试整理：导出页面配置（仍固定旧值 1420、不支持覆盖），并把副作用放入 main guard。先确认默认路径/导入无副作用，再用下面“1427 覆盖”断言得到行为性 RED；缺导出、模块错误或直接 import 触发 Next 都不算复现。T003 才加入变量读取和校验；不为测试建立第二个 launcher。

```ts
expect(webDevPageConfig(undefined).port).toBe("1420");
expect(webDevPageConfig("1427")).toMatchObject({ port: "1427", url: "http://127.0.0.1:1427/home" });
expect(webDevPageConfig("1427").command.slice(-4)).toEqual(["-H", "127.0.0.1", "-p", "1427"]);
for (const input of ["", "0", "-1", "65536", "1.5", "1427x", " 1427 "]) {
  expect(() => webDevPageConfig(input)).toThrow("SCREENPIPE_WEB_PORT");
}
```

冲突测试由本次测试进程在 loopback 自建占用端口，运行自己的 dev:web 子进程确认退出非零且没有打印成另一地址；finally 只关闭测试 listener/自己的 child。不接管任何已存在服务。mock/live 的参数传递可以用合成 API key、替换 spawn/prepare 的合同测试完成，不运行真实 live engine。

### 2. Connections fixture（US2 / FR-002、FR-006）

先在 runtime 测试中分别重现 `fields.length` 和 `visibleConnectionCredentials` 两条失败。使用类型导入 `IntegrationInfo`（可带 `mcp?: boolean` 的本地交叉类型）检查 fixture，不运行时导入整棵 Settings 组件，不另建通用 schema。

| 条目 | 字段与能力 | 保留状态 |
|---|---|---|
| Slack | icon=slack、category=notification、fields=[]、is_oauth=true、supports_oauth_instances=true | connected=true |
| Notion | icon=notion、category=productivity、fields=[]、is_oauth=true、supports_oauth_instances=false | connected=true、mcp=true |
| Linear | icon=linear、category=productivity、api_key（secret=true），label/placeholder/help_url 完整；is_oauth=false、实例=false | connected=true、mcp=true |
| Obsidian | icon=obsidian、category=productivity，vault_path/daily_note_folder 两个非 secret 字段完整；is_oauth=false、实例=false | connected=true |

description 保留明确的合成说明。字段元数据按上述 Rust 定义，不添加 token/value 或实际 vault 路径。OAuth 的真实 token/实例状态仍不由 fixture 的 connected 声明证明。`scenario === "empty"` 继续返回空列表。

```ts
const response = mockLocalApiResponse(new URL("http://localhost:3030/connections"), undefined, "ready");
const { data } = await response.json();
const linear = data.find((entry: IntegrationInfo) => entry.id === "linear");
const slack = data.find((entry: IntegrationInfo) => entry.id === "slack");
expect(() => linear.is_oauth || linear.fields.length > 0).not.toThrow();
expect(() => visibleConnectionCredentials(slack.fields, {})).not.toThrow();
```

还需逐条断言所有必填字段、field 元数据、能力布尔值及 empty；不能只让两个表达式不抛错。浏览器分别点击 Linear、Slack 实际详情，不点击授权/连接/断开；同一来源的 Workflows 分享入口记录为受影响消费点，不假装已执行。

### 3. 场景存储（US3 / FR-003–FR-006）

在现有函数内把写入操作支持为 `string | null`，null 明确表示“场景需要该键缺失”。none 也调用此精确键占用，不使用 truthy 跳过。

```ts
// 只有安全读取并改写成功后才登记恢复所有权。
const original = readStorageSlot(key);
if (value === null) window.localStorage.removeItem(key);
else window.localStorage.setItem(key, value);
saved.set(key, original);
```

普通 restore 首先将本次租期置为 closed，移除自己的 pagehide 监听，再逐键恢复并释放 saved；重复 restore 没有副作用。`persisted=true` 在关闭之前返回。写入口检查 closed（包括 await 后）而不是只清 saved；任何迟到动态导入都不能再次写入。保留异常捕获和降级提示，不把读取失败视为原键缺失，不为失败占用安排恢复。

测试沿用生产 `dailySummaryCacheKey(now)` 和固定合成日期，用立即 pagehide/显式 restore 阻断 await，然后等待 ready 验证没有迟到写入；再在恢复后写入“新所有者”值，确保旧续体与重复 restore 不覆盖。BFCache 对照允许初始化继续，最终普通卸载仍恢复原值。已有 T022 三类读写故障、取消/busy/sessionId 回归必须继续通过。

### 执行顺序与共享写入

T001 复核基线后，端口链 T002→T003、fixture 链 T004→T005、存储链 T006→T007 可按此顺序逐份验收；不在同一时刻修改 README/acceptance。runtime 测试和 tauri mock 测试各有唯一写入任务，不另保留失败 probe 文件。三条链完成后 T008 统一回归、T009 浏览器验证、T010 汇总。

## Migration & Recovery

没有真实数据迁移。停止本次服务、移除新增配置即可恢复旧启动默认；回退实现 diff 不影响 recorder、原生 store、Provider 或用户 auth。存储恢复按 FR-003–FR-005 精确执行，无法读取原状态不占用，改写失败不登记，恢复失败显示降级而非清空或强制重试。正常退出/早卸载的行为必须测试，浏览器崩溃继续不承诺恢复。

旧 006 的完成项和 acceptance 保留。旧六项评估中的 Task 1–3 由本规格接管；Task 4 在 008 协调，Task 5 不采纳为必做，Task 6 仅证据边界/外部归属进入本规格文档，原生与共享 fixture 仍留在原规格。

## Validation Plan

下列 App 命令从 `apps/screenpipe-app-tauri/` 运行，实际执行结果见 [acceptance.md](acceptance.md)。依赖按锁文件安装，不使用根目录裸 bunx 发现最新版本；方案检查不能代替修复后的运行证据。

| 需求 | 精确命令/操作 | 预期与证据 |
|---|---|---|
| FR-001 | `bun test scripts/dev-web.test.ts` | 缺省/覆盖/边界/非法值、main 导入无副作用、mock/live 参数合同和自有端口冲突；A-PORT，非零匹配 |
| FR-002 | `bun x --no-install vitest run --config vitest.config.ts lib/dev/browser-runtime.test.ts` | 完整目录、两条消费路径、empty/模式测试；A-CONNECTIONS，先红后绿 |
| FR-003–FR-005 | `bun x --no-install vitest run --config vitest.config.ts lib/dev/browser-tauri-mock.test.ts` | 旧键/缺失、早卸载/显式恢复/BFCache、读写删失败、新所有者、幂等；A-STORAGE，先红后绿 |
| FR-005 | 下方八文件 Vitest + bus + typecheck | 历史状态、事件和模式合同不退化；A-REGRESSION |
| FR-001/FR-002/FR-003 | `SCREENPIPE_WEB_PORT=1427 SCREENPIPE_WEB_API_PORT=34306 SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run dev:web`（先确认 1427 空闲；否则另选并记录） | 实际 URL、Connections 两条详情和 none/valid-local 独立上下文；A-PORT/A-CONNECTIONS/A-STORAGE 的浏览器证据 |
| FR-006 | 静态核对 README、本规格和 006 指针；`git diff --check` | 无角色越界、无过强“零请求”/HMR 表述，无生成物；A-CLOSE |

```sh
bun x --no-install vitest run --config vitest.config.ts \
  lib/dev/browser-runtime.test.ts \
  lib/dev/browser-tauri-mock.test.ts \
  lib/active-ai-preset.test.ts \
  lib/ai/resolve-connection.test.ts \
  lib/ai-preset-deletion.test.ts \
  lib/hooks/__tests__/settings-collection-normalization.test.ts \
  components/chat/standalone/hooks/__tests__/pi-event-handlers.test.ts \
  components/chat/standalone/hooks/use-chat-session-runtime.test.tsx
bun test lib/events/__tests__/bus.test.ts
bun run typecheck
```

浏览器证据分两次采集：T001 在任何源码修改前保存基线的 Connections 错误/场景状态，T009 保存修复后的同条件画面并配对。两次均使用 ego-browser 和自己的 task space/服务，记录 route、scenario、locale、viewport、theme、appearance、commit/diff。旧入口只能用 1420；若已被占用，先从 App 目录执行 `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun scripts/i18n/prepare.mjs`，再用下面的临时直启命令采集旧 fixture/存储问题（页面端口先确认空闲）。必须注明这是绕过旧 launcher 的基线采样，不是页面变量已修；端口问题以源码/失败日志和 ASCII 状态留证。不要为了截图终止其他服务或改动基线源码。

```sh
NEXT_PUBLIC_SCREENPIPE_WEB_DEV=mock \
NEXT_PUBLIC_SCREENPIPE_WEB_SCENARIO=ready \
NEXT_PUBLIC_SCREENPIPE_WEB_API_PORT=34306 \
NEXT_PUBLIC_SCREENPIPE_WEB_API_KEY= \
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached \
bun x --no-install next dev -H 127.0.0.1 -p 1427
```

T009 还须同时运行两个自己管理的隔离工作目录，各有独立 `.next` 和独立空闲页面端口；两份实现的代码 SHA/相关 diff 一致，不借用或改动他人的 WorkTree。可在测试临时目录从同一基线展开源码，再只应用本轮实现 patch，依赖按锁文件安装，无需新增提交。分别确认打印 URL、页面可访问及第一实例在第二实例启动后仍存活；不能用同目录双进程或单实例替代 SC-001。只关闭自己的子进程并清理自己创建的临时目录。若双实例受环境阻塞，A-PORT 记录 blocked，不填 SC-001 通过。

不清空整个 origin，只在自己的上下文预置/恢复合成键。默认截图不是 Tauri 或 WebKit 证据，native-ollama preflight、Tauri HTTP、Pi 子进程和真实录制保持 not-run。若 cached 本地化报错，报告而非静默改 off。

同一版本相关 diff 未变时可复用同批修复结果，不重复建立测试框架。共享 fixture 的 006 T009 或外部原生任务未完成不阻塞本规格，但本规格也不能把它们关闭。
