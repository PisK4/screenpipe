# Implementation Plan: 共享工作流 UI 职责整理

> **For agentic workers:** 按项目 SDD 的 `speckit-implement` 逐 Task 内联实施；用户已授权普通结构步骤，不停下来另选执行方式。每完成一项立即本地提交。

**Goal:** 将共享工作区 shell、详情和 Context 的实现知识局部化，保持所有现有调用及用户行为。
**Architecture:** 沿用 `@screenpipe/workflows-ui` 的现有 module 与平台 seam，只在内部按职责移动 Implementation。旧 `workflows-app` 直接重导出原函数身份；控制流程与视图挂载位置不动。shell 单独拥有导航表及唯一 context，详情只消费它，防止复制规则和循环引用。
**Tech Stack:** TypeScript/React 18.3.1、Next 15.5.21、gt-react 11.4.0、lucide-react；Bun 1.4.4（manifest 声明 1.3.10，实际工具差异如实记录）、Vitest 1.6.1/jsdom 24.1.3；不加依赖。
**Spec:** [spec.md](./spec.md)

**Branch**: `feature/workflow-ui-responsibilities` | **Date**: 2026-11-25
**Input**: `specs/040-workflow-ui-responsibilities/spec.md`
**代码基线**: `e7203685b6f933116be7a5f9f825b653c775f163`，产品源码尚无差异。setup-plan 的 BRANCH 字段来自显式 spec 覆盖，不是真实 Git 分支；真实分支以上述 Git 核对为准。

## Global Constraints

- 不改变平台能力、UI 文案/布局/交互、导航 URL、设置键、revision/409、草稿、错误/恢复、能力 gate 或资源预算。
- 保留 CommandPalette/AppShell/WorkflowsView/WorkflowDetail/CatalogPlaceholder/WorkflowsApp、包入口别名及旧导入路径。
- 不修 B07，不改 039，不清理无关死代码，不统一语义不同的错误回调，不搬测试凑行数。
- 不 push、merge、安装、删 worktree、读取真实录制/凭据、启动采集、调用付费模型/外部业务或修改 OS 授权。不生成 HTML。
- 每 Task 完成即本地独立 commit；新增源码 header 保留，新增注释中文。

## Summary

现有外壳含命令面板/导航/assistant/拖动及布局状态，详情拥有 skill/guide/correction，Context 视图拥有字段与局部填充显示；这些知识不应与目录请求、轮询及路由控制混在同一 Implementation 文件。移动真实函数而不是给旧文件加透传包装，不改变现有 seam。三个视图长度不设目标。

## Technical Context

- **模块与路径**：`packages/workflows-ui/src/workflows-app.tsx`（基线 1365 行），公共入口 `src/index.ts`；共享 CSS 不动。
- **接口与调用方**：桌面 `components/workflows/integrated-workflows.tsx`、Web `app/workflows-client.tsx`/`app/preview/page.tsx`、包内 `cloud-workflow-editor.tsx:15,225`。测试既有包入口引用也有直引源码，均需覆盖。
- **数据与部署**：不迁移持久数据、不部署。测试 fixture 仅内存/localStorage；宿主包 `file:` 的安装副本必须同步本轮源文件后比较，不能测旧副本。
- **验证工具**：收窄的 Bun/Vitest、宿主 tsc、Next 静态构建、两个隔离 mock 浏览器宿主。无原生改动，不编译 Rust；Browser Mock 不证明 OS 原生拖动，mock 参数/事件检查仅证明 JS 条件未变。
- **性能与资源约束**：控制流程原文保留：job 90×2s、managed idle30s/running3s、palette 工作流最多80、trail最多10、profile KPI最多6、hourly0..10000，及既有字段长度。diff/受控时钟回归验证，不宣称性能提升。
- **依赖准备**：App/root node_modules 用 APFS clone 复制到本 worktree，非 symlink 原 checkout、非共享可写目录。Web 运行 `bun install --frozen-lockfile --ignore-scripts`；无锁文件变更。实际 Bun1.4.4 与声明1.3.10不同，记录环境，不改依赖版本。

## Constitution Check

| 检查 | 规划前与设计后证据 |
|---|---|
| 范围、基线与阶段明确；后续建议未被当作授权 | 仅 R16 既有 UI Implementation；B07 与全仓后续不夹带 |
| 复用现有模块；兼容、迁移和恢复路径明确 | 复用旧 seam/props/CSS/fixture；旧路径直接 re-export，同一函数和 context |
| 录制持久化、单 writer、隐私与资源约束 | 不触录制/存储路径；仅 mock；状态/预算原文保留 |
| 本地 eval 与目标平台验证进入任务 | T001–T003 各自真实检查；T004 两宿主构建/合成浏览器；无裸 native 命令 |
| 需求、任务与验收对应，未执行/阻塞不算通过 | FR 映射在 Validation Plan；acceptance 严格状态与基线记录 |

规划前与设计后均未发现违例，无需 complexity 豁免。

## Project Structure

### Documentation (this feature)

spec.md / checklists/requirements.md / plan.md / research.md / contracts/ui-compatibility.md / quickstart.md / tasks.md / analysis.md / acceptance.md；无新数据模型，不造重复 data-model.md。

### Source Code (repository root)

| 路径 | 操作 | 单一职责与影响 |
|---|---|---|
| `packages/workflows-ui/src/app-shell.tsx` | 创建 | 移入 primaryNavigation、PaletteCommand、handleWindowDrag、BrandMark/Pill、CommandPalette、WorkflowShellContext、AppShell；内部导出导航表/type/context供两个真实 consumers使用 |
| `packages/workflows-ui/src/workflow-detail-view.tsx` | 创建 | 移入 readableSkillInstructions、WorkflowSkillDialog、WorkflowCorrection、WorkflowDetail；guide/skill/answer错误原文保留 |
| `packages/workflows-ui/src/profile-view.tsx` | 创建 | 移入 formatCurrency、EMPTY_PROFILE_KPI、ProfileView；只从内部导出 ProfileView，不加包 export |
| `packages/workflows-ui/src/workflows-app.tsx` | 修改 | 保留 controller、目录/empty/loading 实现、请求/轮询/路由/props构造/原React位置；import新实现并直接re-export旧公开名字；只移除确属搬走块的imports |
| `packages/workflows-ui/src/index.ts` | 不改 | 旧入口已经从 workflows-app 重导出，不需改调用者知识 |
| `apps/screenpipe-app-tauri/components/workflows/workflow-shell-contract.test.tsx` | 创建 | 经旧 seam测公开identity、命令面板、同一context/breadcrumb、拖动/嵌入/活动 gate |
| `apps/screenpipe-app-tauri/components/workflows/workflow-detail-contract.test.tsx` | 创建 | 经旧 seam补skill保存锁定/失败与旧receipt、409回答；不测私有helper |
| 原 loading/context/integrated/library/guide/editor 等测试 | 只运行 | 保留其内容与位置，不搬测试 |

## Implementation & Dependencies

### T001：shell 的兼容抽取（US1；FR001/002/003/005）

- [ ] 经旧 `workflows-app` import 新增 shell contract。断言包别名与旧导出同一函数；导航仍使用原 props；外壳中的 WorkflowDetail 不重复 breadcrumb，单独详情保留 breadcrumb。CommandPalette 的 disabled、query、ArrowUp/Down、Enter close→action、Escape/遮罩原行为不变。
- [ ] 跑新增及既有 shell/loading/integrated 测试，先证明基线行为；此为 refactor characterization，不强造行为红测。实现归属断言在文件创建前应因目标module不存在而失败，抽取后通过。
- [ ] 按基线块逐字搬入 app-shell；`export const primaryNavigation`、`export type PaletteCommand`、`export const WorkflowShellContext` 只供内部 import，不扩包入口。
- [ ] 在旧文件使用 `import { AppShell, CommandPalette, primaryNavigation, WorkflowShellContext, type PaletteCommand } from "./app-shell"; export { AppShell, CommandPalette } from "./app-shell";`。详情尚留旧文件时继续消费唯一 context。shell不依赖workflows-app或detail。
- [ ] 跑精确回归、App类型检查并更新 acceptance/tasks，立即本地 commit。

### T002：详情 Implementation 局部化（US2；FR001/002/004/005）

- [ ] 增补经旧 WorkflowDetail 的合成 skill/409 characterization：受控save Promise，保存中Escape/遮罩禁关闭、失败保留draft、legacy receipt不推断外部目的地；409刷新及原文案，非个人能力gate由controller既有回归验证。
- [ ] 将基线580–816真实函数全部搬入workflow-detail-view，不改函数体；`import { WorkflowShellContext } from "./app-shell"`，不从旧组合根回导入。旧文件import并直接re-export WorkflowDetail。
- [ ] 运行详情/guide/library/loading/feedback/旧导出与类型，立即提交。保留两种409路径差异：详情answers刷新失败可传播次错误；controller edits明确保留原conflict；本片不统一。

### T003：Context Implementation 局部化（US2；FR002/004/005）

- [ ] 搬入formatCurrency、EMPTY_PROFILE_KPI与ProfileView，名字/props/函数体不改，只增加内部export。
- [ ] controller scope-keyed隐藏div及ProfileView JSX位置保持原文；useContextProfile仍在controller，ContextComposer仍在视图，不重做state owner。
- [ ] 跑context-navigation、已有context及loading回归和类型，确认隐藏期间draft/fill继续、换scope/卸载取消、late fields隔离。立即提交。

### T004：双宿主完整验收（全部FR/SC）

- [ ] 同步两个宿主安装的file:包，`diff -qr`确认src一致，保存精确命令；清新本worktree构建缓存，不接入真实业务。
- [ ] 全部本片收窄回归、两宿主typecheck、两宿主build、Web现有editor eval及Desktop Browser Mock交互；页面仅合成fixture，阻止外部网络与真实3030。
- [ ] 结构diff审查：新实现与基线体相同，旧controller/资源/挂载原样，单一context/导航表，无循环/新增caller复杂度；完成advisor复核后再宣称slice状态。
- [ ] acceptance记录完整SHA、各Task提交与相关diff、精确命令/退出/结果/限制；缺必需项则blocked，不勾完成。立即本地验收提交；总控独立提交更新，不集成。

三个移动Task依赖前项，不能并行改组合根；不再委派实施。总队列其他独立调查可并行，但不重复已委派调查。

## Migration & Recovery

无数据或配置迁移，原localStorage键/props/URL不变。旧路径重导出与新实现同一函数身份；调用者无需迁移。若验收发现回归，修复本worktree本片差异，不改写历史、不git reset、不清用户目录。未集成前回退不影响运行App。

## Validation Plan

以下命令除说明外在 `apps/screenpipe-app-tauri` 执行；新测试名在Task创建后加入。所有实际输出写acceptance，表中的预期不当作通过。

| 需求/场景 | 精确命令或操作 | 环境与fixture | 预期 | 证据 |
|---|---|---|---|---|
| shell/旧interface | `bun run test:vitest components/workflows/workflow-shell-contract.test.tsx components/workflows/integrated-workflows.test.tsx components/workflows/workspace-width.test.tsx components/workflows/workflow-chat-launcher.test.tsx` | jsdom、fixture、mock IPC | 旧导出identity、context、键盘/拖动gate与宿主接线均通过 | acceptance T001 |
| detail/恢复 | `bun run test:vitest components/workflows/workflow-detail-contract.test.tsx components/workflows/captured-moment.test.tsx components/workflows/workflow-questions.test.tsx components/workflows/workflow-feedback.test.tsx lib/workflows/guide.test.tsx lib/workflows/library.test.tsx lib/workflows/local-editor-parity.test.tsx` | mock model与受控Promise，不访问模型或磁盘用户目录 | skill/409/guide/草稿/原索引保持 | acceptance T002 |
| controller/profile | `bun run test:vitest components/workflows/workflow-loading.test.tsx components/workflows/context-navigation.test.tsx components/workflows/workflow-usage.test.tsx lib/workflows/context.test.ts` | fake timers、合成scope/profile | loading重试/取消/late response/草稿及Context保持 | acceptance T003 |
| 全部TypeScript调用 | App `bun run typecheck`；Web `bun run typecheck` | 两宿主真实tsconfig，file:副本已核对 | exit0；若现有错误，记录精确错误和基线再现，必需项未过不完成 | acceptance T004 |
| 宿主打包 | App `SCREENPIPE_I18N_MODE=off SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_FRONTEND_CACHE_DIR=off SCREENPIPE_FORCE_FRONTEND_BUILD=1 NEXT_TELEMETRY_DISABLED=1 bun run build`；Web `NEXT_TELEMETRY_DISABLED=1 bun run build` | 新worktree，无共享artifact恢复，无model；Next静态生成不访问真实API | 两个构建通过、无私有import丢失 | acceptance T004 |
| Web实际交互 | `NEXT_TELEMETRY_DISABLED=1 bun run dev --hostname 127.0.0.1 --port 1431`；另终端 `NODE_OPTIONS='--require=/private/tmp/sdd040-eval-isolation.cjs' WORKFLOWS_PREVIEW_URL=http://127.0.0.1:1431/preview WORKFLOW_EDITOR_ARTIFACTS=/private/tmp/sdd040-web-editor bun run test:editor` | 新浏览器context、仅合成/preview、loopback网络护栏；运行前查端口空闲 | 原目标仍是完整editor交互通过。实测脚本基线定位器已陈旧，本片未满足，T004 blocked；专项交互只是部分证据，不能降低门槛 | acceptance T004，原始失败与脚本留存evidence |
| Desktop实际交互 | `SCREENPIPE_WEB_PORT=1440 SCREENPIPE_I18N_MODE=off NEXT_TELEMETRY_DISABLED=1 bun run dev:web`；用浏览器对`/home?mode=workflows`执行list→detail→command/Context→return | Mock Tauri+engine，不用dev:web:live，阻止外部/3030 | mock宿主导航、detail、draft和面板可用 | acceptance T004 |
| 纯结构/合规 | 仓库根 `git diff --check`、逐块基线比较及module依赖/旧导出审查 | 固定基线/当前工作区 | 无body改动、无API/资源差异、无生成物/secret提交 | acceptance T004 |

原生window/拖动真实OS行为未触及，本片不要求原生build/装机；JS事件条件必须自动验证。真实模型/采集/平台OS测试为not-run范围外，绝不声称通过。若双宿主必需build/合成交互被环境阻塞，保持slice blocked。
