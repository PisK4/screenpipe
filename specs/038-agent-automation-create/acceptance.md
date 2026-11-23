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