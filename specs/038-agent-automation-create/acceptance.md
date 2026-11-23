# Acceptance: 038-agent-automation-create

被测基线：`Master-2@28b4bf0b0`（= 设计落档合并提交；worktree `feature-agent-automation-zh`）。
切片 ① 验收时分支 HEAD：`fac8fa6b6`（含 T001–T011 与 T012 验收修复）；本条记录随后单独提交。
所有命令在切片 ① worktree 执行；前端命令工作目录 `apps/screenpipe-app-tauri`。

## 基线（T001，2026-11-23）

| 命令 | 结果 | 退出码 |
|---|---|---|
| `bun run typecheck` | `bun x tsc --noEmit` 无输出 | 0 |
| `bun run test:vitest components/settings components/rewind lib` | 360 test files / 3891 tests 全部通过（Duration ≈31s） | 0 |
| `cargo test -p screenpipe-core pipes::` | 352 passed; 0 failed（lib unittests；其余 target 0 匹配） | 0 |
| `cargo test -p screenpipe-engine pipes_api::` | 16 passed; 0 failed（1685 filtered out） | 0 |

环境备注：

- 新 worktree 需先 `bun install`；`cargo` 不在 PATH，使用 `~/.rustup/toolchains/stable-aarch64-apple-darwin/bin`。
- 首次并发跑 core/engine 两个 cargo 命令时，engine 的 `pipes_api::` 过滤返回 0 匹配（并发共享 target 目录的编译竞态）；缓存预热后单独重跑为 16 passed，上表以重跑为准。
- 参考记录：`cargo test -p screenpipe-engine` 全量（无过滤）存在与本 feature 无关的既有失败（`compaction_encoder_test` 3 例中 1 例失败）；T030 回归只按 `pipes::` / `pipes_api::` 过滤对比，不受其影响。

## Agent 预选（T003，2026-11-23）

- 代码种子：`makeDefaultAgents()` 的 Bob 为 `id: "local-ai"`，`DEFAULT_SETTINGS.chatDefaultAgentId = "local-ai"`（代码侧核对，与 research §8 一致）。
- 本机实际值：`~/.screenpipe/store.bin`、`store.bin.last-good`、`store.bin.last-good.prev` 三份快照中 `"chatDefaultAgentId": null`。
- 结论：**本机用户未设置默认对话 Agent**。按 FR-006，新建表单在本机打开时 Agent 留空，不写 `ai_agent`，运行时按现有默认规则解析。代码不硬编码 `local-ai`，行为与本机值一致。
- 对应 SC-001 的「Agent 预选」子项在本机表现为留空路径；预选路径由合成 `chatDefaultAgentId` 的 Vitest 用例覆盖（切片 ② T020）。

## 翻译（T008–T010，2026-11-23）

- 范围：`BUNDLED_BUILTIN_PIPES` 的 21 条 `crates/screenpipe-core/assets/pipes/<name>/pipe.md` 全部中文化（`title`、正文自然语言、输出标题）；目录名、frontmatter 键、`kind`、API 路径/方法、JSON 键、CLI 命令、`Api(...)/App(...)/Window(...)/Content(...)` 权限规则保持原样。
- 逐条人工审阅 21 条内容：标题与正文可读，未发现语义断裂；`meeting-summary` 的 `## Summary` 保持英文（`assets/pipes/meeting-summary/pipe.md:97`、`:123`），其余输出标题已译。`automate-my-work` 保留原有的 `http://localhost:3030` 端点与 `http://localhost:11435/notify` 通知动作（原资产行为，不在翻译范围）。
- `speaker-reconciliation` 的权限 deny 规则、批准/撤销命令格式、证据阈值全部保持原样；`workflow-*` 系列保留 `workflow_workspace`、`screenpipe-api skill` 等机器标识。
- 范围外未动：`assets/pipes/ai-prompt-journal/`、`assets/pipes/workflow-*/output.md`、`legacy-*.md`、`legacy-workflow-prompts/**`。
- 旧英文 fixture：21 条翻译前的英文原文逐字保存在 `assets/pipes-legacy/<name>/pipe.md`（T002，`cmp` 逐条校验一致）。
- **已知不一致（不得声称提示词一致）**：`meeting-summary` 与 `automate-my-work` 在 TS 侧仍有硬编码英文 prompt 副本（`lib/utils/meeting-context.ts`、`lib/summary-templates.ts`），本轮只翻译 `pipe.md` 资产，未同步这两处；`pipe.md` 与 TS 副本的结构化输出小节名也可能不同。
- **迁移限制**：修复链无法收敛的更老英文副本保持英文并计为用户任务；未编辑的旧英文副本按 T006 规则迁移为中文。对应 `legacy_builtin` 测试组（7 组）已通过。
- **未执行**：21 条内置任务未实际运行，只做静态守卫与人工审阅。**静态守卫通过、运行未验证。**

## 令牌守卫（T009，2026-11-23）

| 命令 | 结果 | 退出码 |
|---|---|---|
| `bun run test:vitest scripts/i18n/__tests__/builtin-pipe-tokens.test.ts` | 22 tests passed（25ms；12:17 首次跑，12:29 复核仍全过） | 0 |

- 守卫逐条比较当前中文资产与 `assets/pipes-legacy/` 旧英文 fixture 的机器令牌集合：URL、HTTP 方法、API 路径、JSON 键、CLI 命令、`Api/App/Window/Content` 权限规则；自然语言与输出标题允许变化。
- 对当前中文资产单独断言固定锚点仍为英文：`meeting-summary/pipe.md` 含 `## Summary`，数量与旧 fixture 一致，且不含 `## 摘要` / `## 总结`。
- 令牌提取使用 CJK 安全正则，避免把中文标点并入 URL/路径；失败时打印差异条目。

## 文案（T011，2026-11-23）

- 任务面按钮/标签接入词典：`NEW`、`Run now`、`Optimize`、`Config`、`Advanced`、`Runtime`、`Task definition`、空列表态、溢出菜单等 18+ 处；触发器选择器 `eventLabel`/`sourceLabel`/`detailTitle` 改为接收 `ui`；任务入口两处（`chat-sidebar.tsx`、`home/page.tsx`）改用新键 `Agent automations`（中文「Agent 自动化」），共用键 `Automations` 未改动。
- `NEW` 词典值为「新建任务」；`Run now`→「立即运行」；`Runtime`→「运行时」；触发相关条目已中文化。
- 旧创建面板（`PIPE_EXAMPLES` 等）**有意未包**，按计划由切片 ② T019 删除；其英文文案仍存在。
- **T012 手工验收发现并修复的缺陷**（提交 `fac8fa6b6`）：
  - `pipe-trigger-picker.tsx` 的 `ui()` 首参是三元表达式，GT 提取器拒绝非字面量，导致 `SCREENPIPE_I18N_MODE=cached` 下 i18n 快照构建失败、`dev:web` 无法启动；已改为两个字面量 `ui()` 分支。
  - `"{value1} PM"` 曾译为「{value1} 项目经理」（PM=项目经理），任务列表显示「每天 · 5 项目经理」；已改为「下午 {value1} 点」，`AM` 同步改为「上午 {value1} 点」。
  - `Daily at {value1}` / `Daily at {value1}:{value2}` / `Weekdays at {value1}` / `every day at {value1}` 的「at」曾被译成地点或语序错乱（显示「05每天在:00」）；已改为「每天 05:00」「工作日 {value1}」等。
  - `Hide task details` / `Show task details` 缺词典条目，显示英文；已补「隐藏任务详情」「显示任务详情」。
  - 发现页分类按钮 `All` 是动态值未走词典；已按 `ui("All")` 显示「全部」。
- i18n 快照构建（cached 模式）实测：`zh-CN` frontend 5250/5470、native 353/353；`ja` 0/5470（当前仓库只有 `zh-CN` 词典，日文回退英文属预期）。
- 本记录不声称任务面文案已穷举；`rg` 复核与手工走查覆盖列表、详情、配置入口、触发器与发现页。

## 切片 ① 手工验收（T012，2026-11-23）

环境：`cd apps/screenpipe-app-tauri && SCREENPIPE_I18N_MODE=cached SCREENPIPE_LOCAL_EDITION=1 bun run dev:web`（Browser Mock，端口 1420，Next.js 15.5.21）。浏览器语言覆盖为 `zh-CN`，通过页内点击侧栏「Agent 自动化」进入 `/home?section=pipes`；未使用 `goto` 直跳（交接记录该页直跳超时）。

| 检查 | 结果 |
|---|---|
| 首页加载 | 通过；侧栏出现「Agent 自动化」入口，中文 locale 生效（`document.documentElement.lang=zh-CN`） |
| 任务面文案 | 通过：说明「按计划、会议结束后或事件触发时运行任务。」、页签「我的任务 / 发现」、搜索框「搜索计划任务…」、`NEW` 显示「新建任务」 |
| 日程展示 | 通过：`daily-recap` 显示「每天 · 下午 5 点」；另一条调度条目显示「每天 05:00」（修复后） |
| 详情折叠按钮 | 通过：显示「隐藏任务详情」 |
| 目录标识搜索 | 通过：输入 `daily` 保留 `daily-recap`；输入「不存在的任务」显示「没有与您的搜索相匹配的计划任务」 |
| 中文标题显示 | 通过（临时数据）：临时给 mock 的 `daily-recap` 加 `title: "每日回顾"` 后，列表显示「每日回顾」，搜索「每日」与 `daily` 均命中；验证后已还原 mock，工作树不保留该改动。默认 mock 数据无 `title`，此时列表回退显示目录名 `daily-recap`，与 FR-009 一致 |
| 发现页 | 通过（空数据）：欢迎说明、搜索、排序、分类「全部」、空状态「未找到计划任务」均为中文；mock 不提供社区任务 |
| 首页卡片入口 | 通过（空数据）：首页「Agent 自动化」卡片显示「尚无自动化运行」 |
| 7 条无自动触发模板不出现在「我的任务」 | **未在 UI 验证（not-run）**：Browser Mock 只返回一条固定任务，未提供 21 条内置任务；可见性规则本轮未改，`bun run test:vitest lib/utils/pipe-visibility.test.ts` 5 tests passed（exit 0） |
| 21 条中文标题的实机展示 | **未在 UI 逐条验证（not-run）**：mock 无内置任务，本机 3030 端口是旧版已安装引擎（内置任务仍为英文），不能代表本轮资产；已通过静态审阅 + T009 令牌守卫 + 临时 mock 标题路径验证 `title` 显示与搜索 |
| 旧创建面板 | 保留英文；切片 ② T019 将删除该路径 |

**结论**：切片 ① 的代码路径与中文文案在 Browser Mock 下可用；21 条内置任务的静态守卫通过、运行未验证；内置任务的实机中文展示与 7 条模板的列表可见性留待切片 ② 的 UI 完整数据环境（T021）复核。

## 切片 ② 验收（T021，2026-11-23）

- worktree：`feature-agent-automation-create`（分支 `feature/agent-automation-create`）。
- 最终被测 HEAD：`3f1e79ccf`（13:14 CST）；Browser Mock 手工主流程在 `ff3d92698`（T019）与 `f2adfa318`（T020）上执行，示例标签中文化后在 `3f1e79ccf` 复验。
- 前端命令工作目录：`apps/screenpipe-app-tauri`；cargo 使用 `~/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin`（cargo 1.94.0）。

### 命令与结果

| 命令 | 结果 | 退出码 |
|---|---|---|
| `cargo test -p screenpipe-core create_pipe` | 6 passed; 0 failed; 710 filtered out | 0 |
| `cargo test -p screenpipe-engine pipes_api::` | 20 passed; 0 failed; 1685 filtered out | 0 |
| `bun run typecheck` | `bun x tsc --noEmit` 无输出 | 0 |
| `bun run test:vitest lib/pipes/__tests__/create-task.test.ts` | 20 passed | 0 |
| `bun run test:vitest lib/dev/browser-runtime.test.ts` | 28 passed（含 3 条新建 mock 用例） | 0 |
| `bun run test:vitest components/settings/__tests__/pipe-create-dialog.test.tsx` | 11 passed | 0 |
| `bun run test:vitest components/__tests__/pipes-toolbar.test.tsx components/__tests__/pipes-load-state.test.ts` | 16 passed | 0 |
| `SCREENPIPE_I18N_MODE=cached SCREENPIPE_LOCAL_EDITION=1 bun run i18n:prepare` | `zh-CN: frontend 5270/5490; native 353/353`；`ja: 0/5490`（ja 无词典，回退英文属预期） | 0 |

### Browser Mock 手工场景（quickstart §4）

环境：`SCREENPIPE_WEB_PORT=1421 SCREENPIPE_WEB_SCENARIO=empty SCREENPIPE_I18N_MODE=cached SCREENPIPE_LOCAL_EDITION=1 bun run dev:web`；浏览器 locale 覆盖 `zh-CN`；页内切换「我的任务」进入任务列表。

| quickstart 步骤 | 结果 |
|---|---|
| 1. 空列表仍可见 `NEW` | 通过：空状态显示「目前还没有计划任务」，工具栏仍显示「新建任务」 |
| 2. 点击 `NEW` 打开模态框而非跳 Chat | 通过：打开「创建计划任务」dialog，URL 不变 |
| 3. 中文名「每日开发总结」+ 描述、不选触发，直接创建 | 通过：请求 `POST /pipes/create`；派生标识 `task-20261123-1311` |
| 4. 新任务被选中并展开；中文显示名；ASCII 标识；手动；启用；可 Run now | 通过（Run now 见下方限制）：列表出现「每日开发总结」，详情自动展开；标识为 `task-20261123-1311`；详情显示「手动操作」；启用开关 `aria-checked="true"`；「立即运行」按钮存在 |
| 5. 同名再创建得到 `-2` 后缀并在提示中显示最终标识 | 通过：高级区固定同一标识后创建，toast 为「任务已创建 / task-20261123-1311-2」 |
| 6. 中文标题与目录标识搜索均命中 | 通过：搜索「每日」与 `task-20261123-1311` 都保留「每日开发总结」行 |
| 7. 通知勾选/不勾选的任务正文 | 通过（以请求体为准）：勾选时正文恰好一行「完成后用 POST http://localhost:3030/notify 通知我，正文附结果摘要。」；不勾选无该行；两者均无 `permissions` 字段 |

抓取到的创建请求体（mock 内 `window.fetch` 记录）：

```yaml
# 勾选通知
---
title: 通知测试开启
description: 验收通知行
enabled: true
ai_agent: local-ai
schedule: manual
---

验收通知行

完成后用 POST http://localhost:3030/notify 通知我，正文附结果摘要。
```

未勾选时仅缺少最后的通知行，frontmatter 相同且没有 `permissions`。

### Agent 预选与示例

- Browser Mock 设置中 `chatDefaultAgentId = "local-ai"`（显示名 Bob），表单按 T018 预选 Bob，创建请求写入 `ai_agent: local-ai`。这是 **mock 合成设置** 的验证；T003 记录的本机真实 `chatDefaultAgentId` 仍为 `null`，真实设置绑定仍 **未验证（blocked）**。
- 空列表三个示例标签已中文化为「每日回顾 / 记录我遇到的人 / 我的时间去哪了」，点击后以中文显示名预填表单（`每日回顾`）；示例描述仍为原始英文任务说明。GT 翻译策略不翻译可执行 prompt，本轮不改写这些说明，用户可在创建前编辑。

### 未验证与限制（不得读作通过）

- 21 条内置任务与 7 条无自动触发模板的实机列表可见性：Browser Mock 不提供内置任务，**未在 UI 验证（not-run）**；沿用 T009 静态守卫与切片 ① 记录。
- `pipe.md` 落盘内容：Browser Mock 不写磁盘，只能核对 `POST /pipes/create` 的请求体；真实写入、重载与拒绝路径由 `cargo test -p screenpipe-core create_pipe` 的 6 条用例覆盖。
- `Run now`：按钮可见可点，但 mock 不产生真实执行记录，**运行结果未验证（not-run）**。
- mock 详情对新建任务显示「下次运行：1 小时后」来自 `mockDailyRecapPipe()` 的固定 `next_run` 字段，不代表手动任务的产品行为。
- 切片 ② 过渡态：「交给 AI 完善」按 T019 约定隐藏，FR-007 的 UI 路径留待 T024/T026；创建对话框当前只有「取消 / 创建」两个动作。
- 远端设备：`createTask` 已改为把 POST 与冲突刷新发往传入的 `apiBase`；本机 Browser Mock 与单测覆盖了 URL 构造，**未对真实远端引擎验证（not-run）**。

**结论**：切片 ② 的直接创建路径在 Browser Mock + 单元/HTTP 测试下可用；中文命名、标识派生、冲突后缀、触发器草稿、Agent 预选与通知正文均有可复核证据。真实引擎的磁盘写入与远端创建未运行验证，已逐项标注。
---

## 切片 ③ AI 路径验收（T026）

**日期**：2026-11-23
**被测提交**：`8a437aee5`（T022–T025、T027 已提交；本轮只提交验收与文档）
**环境**：Browser Mock（`SCREENPIPE_WEB_PORT=1420 SCREENPIPE_I18N_MODE=cached SCREENPIPE_LOCAL_EDITION=1 bun run dev:web`，中文 locale）；真实引擎（本机已装 screenpipe 2.7.151，`http://127.0.0.1:3030`，带本机 API key）。

### 命令

| 命令 | 结果 | 退出码 |
|---|---|---|
| `bun run test:vitest lib/pipes/__tests__/authoring-prompt.test.ts` | 10 passed（T025 时为 8，T027 补 describeTrigger 与通知权限断言后 10） | 0 |
| `bun run test:vitest components/settings/__tests__/pipe-create-dialog.test.tsx` | 12 passed（含 AI 路径：落盘停用、context 含草案与 config 写回、prompt/displayLabel/autoSend、不回调 onCreated） | 0 |
| `bun run typecheck` | `bun x tsc --noEmit` 无输出 | 0 |
| `bun run i18n:prepare` | 无输出（成功）；词典含 `Refine task: {value1}` → `完善任务：{value1}` | 0 |

### Browser Mock 手工场景（quickstart §5 第 1–3 步）

操作：进入「Agent 自动化」→「新建任务」；显示名 `038 验收通知`、描述「每天下班前总结今天的开发工作，并通知我。」、打开「完成后通知我」；点击「交给 AI 完善」。

| 检查项 | 结果 |
|---|---|
| 点击后跳转 `section=home` | 通过 |
| 任务先以停用状态落盘 | 通过（以草案为准）：`enabled: false` 出现在 `context` 的「当前草案」 |
| `context` 含标识与文件路径 | 通过：`038`、`~/.screenpipe/pipes/038/pipe.md` |
| `context` 含显示名/触发/Agent/通知意愿 | 通过：显示名「038 验收通知」；触发「手动触发」；Agent「Bob」（mock 合成 `chatDefaultAgentId=local-ai`）；完成通知「用户希望完成后通知」 |
| `context` 含「这是编辑已有任务，不要重新创建」 | 通过 |
| 写回接口指向当前实例 | 通过：`POST http://localhost:3030/pipes/038/config`，请求体 `{"raw_content": ...}` |
| `prompt` / `displayLabel` / `autoSend` | 通过：prompt 为描述原文；displayLabel「完善任务：038 验收通知」；autoSend=true |
| 创建请求 | 通过（mock 内 `POST /pipes/create` 成功）；请求体为完整 `pipe.md` |

**限制**：Browser Mock 的任务存在页面内存态；`window.location` 整页重载后 mock 模块重置，新建任务不再出现。因此「离开 Chat 后仍停用、仍可见」**无法在 mock 下验证（blocked）**，需真实引擎。

### 真实引擎路径（`bun run dev:web:live`）—— blocked

- 以 `SCREENPIPE_WEB_PORT=1421 SCREENPIPE_LOCAL_API_KEY=<本机 key> bun run dev:web:live` 启动并打开任务面（真实引擎数据可见：14 条任务列表）。
- 填表点击「交给 AI 完善」后，对话框显示「Could not create the task」；抓取请求：`POST http://localhost:3030/pipes/create` → **405**。
- 直接探测本机引擎：

  ```text
  POST /pipes/create -> 405 Method Not Allowed; allow: GET,HEAD,DELETE
  GET  /pipes/create -> 200 {"error":"pipe 'create' not found"}
  ```

  原因：本机已装应用版本 2.7.151 早于切片 ②，引擎没有 `POST /pipes/create`，`create` 被当作 pipe id 捕获。

**未验证（not-run）**：真实磁盘写入、离开 Chat 后保持停用、Agent 用 `raw_content` 写回、标识不变、用户确认后启用、`load_local_overrides` 核对。均需带本 feature 引擎的构建；本轮不替换用户正在录制的已装应用，也未在真实任务上写入。

**方法备注**：mock 与 live 两个 Next dev server 同时从同一 worktree 启动会共用 `.next` 导致 `NEXT_PUBLIC_SCREENPIPE_WEB_DEV` 混用（页内 dataset 曾显示 `live`）；出现后已停掉两个 server、清 `.next`、只启 mock 重跑。上表 mock 证据来自隔离后的运行。

---

## 切片 ③ Optimize 验收（T028）

**日期**：2026-11-23
**环境**：`SCREENPIPE_WEB_PORT=1421 SCREENPIPE_LOCAL_API_KEY=<本机 key> bun run dev:web:live`（真实引擎 2.7.151）；在「Agent 自动化」展开真实任务 `Meeting Summary`，点击 `Optimize`。
**抓取方式**：页面内 patch `Storage.prototype.setItem`，把 `pendingChatPrefill` 原样存到 `window.name`；跳转后读取实际发送内容。

| 检查项 | 结果 |
|---|---|
| 跳转 Chat | 通过：`section=home` |
| `context` 长度 | 21309 字符 |
| 当前配置前置 | 通过：显示名 `Meeting Summary`；触发时机「会议结束时」（来自 `trigger.events`）；Agent「任务默认 Agent」；connections「无」；完成通知「权限规则允许」 |
| 完整 `pipe.md` | 通过：`## 当前 pipe.md` 含 real `raw_content`（frontmatter 含 `preset`、`trigger.events` 等） |
| 写回接口使用当前 `apiBase` | 通过：`POST http://127.0.0.1:3030/pipes/meeting-summary/config`，请求体 `{"raw_content": ...}` |
| 执行记录查询保留 | 通过：`GET http://127.0.0.1:3030/pipes/meeting-summary/executions?limit=5` |
| Pi session 检查保留 | 通过：`~/.screenpipe/pi-config/sessions/` |
| 正文中文化、机器令牌原样 | 通过：要求为中文；URL/字段名/路径保持原样 |
| `prompt` / `displayLabel` / `autoSend` | 通过：`帮我优化任务「Meeting Summary」。` / `Optimize scheduled task: meeting-summary` / true |

**未验证（not-run）**：让真实 Agent 修改一个字段并用 `raw_content` 写回、确认标识不变。原因：`dev:web:live` 的 Chat/Tauri IPC 仍是 mock，没有真实 Agent 执行通道；本轮也刻意未对用户的真实任务 `meeting-summary` 发 `POST /config`，避免改动本机任务。写回合同本身由 `cargo test -p screenpipe-engine pipes_api::` 的 config 用例覆盖。

---

## 回归（T030）

**日期**：2026-11-23 13:39–13:44
**Rust 运行位置**：主检出 `/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe`，HEAD `39c2b830e`（本 feature 分支的合并基点）。切片 ③ 无 Rust 改动，故与 feature 分支的 Rust 代码一致。
**前端运行位置**：feature worktree，HEAD `8a437aee5`（仅验收/文档未提交）。

| 命令 | 结果 | 退出码 |
|---|---|---|
| `cargo test -p screenpipe-core pipes::` | lib unittests：363 passed；0 failed；353 filtered out | 0 |
| `cargo test -p screenpipe-engine pipes_api::` | 20 passed；0 failed；1685 filtered out（含 `installs_a_trusted_bundled_pipe_without_the_remote_store`） | 0 |
| `bun run test:vitest components/settings/__tests__/pipe-create-dialog.test.tsx components/settings/__tests__/pipe-trigger-picker.test.tsx components/settings/__tests__/pipe-detail-viewport.test.tsx components/__tests__/pipes-load-state.test.ts components/__tests__/pipe-store-error-state.test.tsx components/__tests__/pipes-toolbar.test.tsx components/__tests__/clean-pipe-stdout.test.ts lib/pipes/__tests__/authoring-prompt.test.ts lib/pipes/__tests__/create-task.test.ts lib/dev/browser-runtime.test.ts lib/utils/notification-toggle.test.ts` | 11 files / 186 passed；0 failed | 0 |
| `bun run test:vitest lib/utils/notification-toggle.test.ts` | 60 passed | 0 |
| `bun run typecheck` | `bun x tsc --noEmit` 无输出 | 0 |

### 手工/静态确认

| 项 | 结果 |
|---|---|
| `enabled` 不阻止手动运行 | 通过（代码核对）：`run_pipe_now` 与 `PipeManager::run_pipe` 均不检查 `enabled`；`enabled` 只被调度器使用。未在真实任务上点 `Run now`（避免真实执行），运行期验证 not-run。 |
| `ai_agent` 与 `agent` 未合并 | 通过（结构核对）：`PipeConfig` 保留独立字段；core `ai_agent` fallback 相关用例在 363 passed 内。 |
| 权限模型不变 | 通过：切片 ③ 未触及 `permissions` 解析/写入；`notification-toggle` 60 用例通过。 |
| 详情页通知开关 | 通过（单测）：`isNotificationsDenied` / `toggleNotificationInContent` 60 用例通过；未在真实任务上切换。 |
| `/pipes/install` 仍可用 | 通过：路由未改；engine `pipes_api::` 20 passed，含 bundled pipe 安装用例。 |
| Workflows 名称不变 | 通过（核对）：本分支无 Workflows 文案改动；界面仍为「工作流 / Workflows」。 |

---

## 验收汇总（T031）

**汇总日期**：2026-11-23
**切片 ③ 提交**：`c3ab7aa90`（T022）→ `57e778cf9`（T023）→ `8bc6d96ea`（T024）→ `3b685ea58`（T025）→ `8a437aee5`（T027）→ `fdb2a73db`（T029）→ `be017c5bb`（T026）→ `ae88f8b8a`（T028）→ `79ebd2909`（T030）。
**被测代码 SHA**：前端命令在 `8a437aee5` 执行（之后只有文档与验收提交，无运行时改动）；Rust 命令在主检出 `39c2b830e`（同 feature 基点，切片 ③ 无 Rust diff）。测试时工作区无运行时未提交 diff。

### 证据索引

| 范围 | 位置 |
|---|---|
| 切片 ① 术语与翻译 | 同文件「切片 ①」各节（历史记录） |
| 切片 ② 可视新建 | 同文件「切片 ②」各节 |
| 切片 ③ AI 路径 | 同文件「切片 ③ AI 路径验收（T026）」 |
| 切片 ③ Optimize | 同文件「切片 ③ Optimize 验收（T028）」 |
| 回归 | 同文件「回归（T030）」 |
| 每条命令的精确文本 | 对应小节表格；退出码均为 0，仅有 blocked/not-run 例外已逐条标注 |

### 未执行项与原因（不得读作通过）

- **21 条内置任务实际运行**：按规格只做静态令牌守卫与人工审阅，本轮不运行用户任务。
- **真实引擎 `POST /pipes/create`**：本机已装 2.7.151 无该路由，实测 405；未构建/替换用户正在录制的应用。
- **真实 Agent 的 `raw_content` 写回**：`dev:web:live` 的 Chat 仍为 Tauri mock，没有 Agent 执行通道。
- **离开 Chat 后保持停用、确认后启用、`load_local_overrides` 核对**：依赖上两项，blocked。
- **`chatDefaultAgentId` 真实绑定**：T003 记录本机真实值为 `null`；只验证了 mock 合成设置下的 Bob 预选。
- **远端设备创建**：`createTask` 已按传入 `apiBase` 构造请求，单测覆盖；未对真实远端引擎验证。
- **新建任务 `Run now` 真实执行**：mock 不产生执行记录；未在真实任务上运行。
- **详情页通知开关实际切换**：仅 `notification-toggle` 60 个单测覆盖，未在真实任务上切换。

**结论**：切片 ③ 的代码、单测、Mock 预填与 Optimize 上下文均已落地并有可复核证据；真实引擎的创建、Agent 写回与启用链路因本机应用版本与 Web Chat mock 限制记录为 blocked/not-run，未写成通过。

---

## 补遗：写回保持停用的显式要求（2026-11-23）

手动验收前复查 FR-007 发现：`buildDraftContext` 只写了「用户确认后再写回」，没有明确要求写回时保留 `enabled: false`、不要自行启用。已补一行要求：

```text
写回时保持 enabled: false，不要自行启用；启用由用户在确认后通过 App 完成。
```

并在 `lib/pipes/__tests__/authoring-prompt.test.ts` 增加对应断言（11 passed）。此改动随修复提交合入后重新构建安装，再进入用户手动验收。
