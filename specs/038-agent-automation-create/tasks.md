# Tasks: Agent 自动化可视新建与任务面中文化

**Input**: `specs/038-agent-automation-create/` 的 [spec.md](spec.md)、[plan.md](plan.md)、[research.md](research.md)、[data-model.md](data-model.md)、[contracts/pipes-create.md](contracts/pipes-create.md)、[quickstart.md](quickstart.md)。
**代码基线**: `16eb547adee7a3c47e78a4d7e7821ca7b5e3f378`
**分支顺序**: 三个切片都改 `pipes-section.tsx` 或 `PipeConfig`，因此按 ① → ② → ③ 顺序建 worktree 与合并，不并行改同一文件。

## Format & Evidence

- 任务格式：`- [ ] T001 [P] [US1] 动作、准确路径、FR/SC 对应项和完成证据`。
- `[P]` 只用于文件与状态都互不冲突且无未完成依赖的任务。
- 每个 Task 完成即单独 commit 到当前 worktree，不攒批。
- 勾选表示工作完成；验收结果写入 `acceptance.md`，未执行/阻塞如实标注。
- 21 条内置任务只做静态守卫与人工审阅，不实际运行。

## Phase 1: 基线、旧英文 fixture 与前置核对

- [x] T001 记录本切片基线：在 `apps/screenpipe-app-tauri` 执行 `bun run typecheck`、`bun run test:vitest components/settings components/rewind lib`；在仓库根执行 `cargo test -p screenpipe-core pipes::`、`cargo test -p screenpipe-engine pipes_api::`；把退出码与失败清单写入 `specs/038-agent-automation-create/acceptance.md` 的「基线」段，对应 SC-007。
- [x] T002 [P] 在翻译前把 **`BUNDLED_BUILTIN_PIPES` 里的 21 条**英文 `crates/screenpipe-core/assets/pipes/<name>/pipe.md` 逐字复制到 `crates/screenpipe-core/assets/pipes-legacy/<name>/pipe.md`；不重排、不改行尾；用 `git diff --no-index` 或 `cmp` 逐条确认为字节一致，对应 FR-015、SC-006。
  - 文件集以 `crates/screenpipe-core/src/pipes/mod.rs` 的 `BUNDLED_BUILTIN_PIPES` 为准，**不要**按目录遍历：`assets/pipes/` 下还有 22 个 `pipe.md`（多出 `ai-prompt-journal`，它不在 `BUNDLED_BUILTIN_PIPES` 中），以及被 `builtin_migrations.rs` 用 `include_str!` 当作迁移锚点的英文文件（`workflow-discovery/legacy-v1.md`、`workflow-discovery/legacy-before-notifications.md`、`legacy-workflow-prompts/*.md`）。这些文件必须保持英文原样，翻译它们会直接打断迁移链。
- [x] T003 [P] 核对 `chatDefaultAgentId` 的实际绑定：代码侧已确认 `apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx` 的 `makeDefaultAgents()` 中 Bob 是 `id: "local-ai"`，`DEFAULT_SETTINGS.chatDefaultAgentId` 也是 `"local-ai"`；在已安装 App 中确认当前用户设置的 `chatDefaultAgentId` 是否仍指向一个存在且非 ACP 的 Agent，把结论写入 `acceptance.md` 的「Agent 预选」段。代码只读取 `chatDefaultAgentId`，不硬编码 `local-ai`；若本机值不同，记录实际值，对应 FR-006、SC-001。

**Checkpoint**: fixture 已冻结、基线已记录、`chatDefaultAgentId` 的实际绑定有据可查。

## Phase 2: Foundational（阻塞所有用户故事）

**⚠️ 关键**：本阶段完成前，任何用户故事都不能开始；`title` 与旧英文识别同时影响列表、搜索、创建与迁移。

- [x] T004 [P] 在 `crates/screenpipe-core/src/pipes/mod.rs` 的 `PipeConfig` 增加 `title: Option<String>`，使用 `#[serde(default, skip_serializing_if = "Option::is_none")]`；在 `serialize_pipe` 的 `KNOWN_FIELDS` 加入 `"title"`（类型化后 serde 不再把它放进 extras，这一步只是与其他类型化字段保持一致的防御）；**同时在 `update_config` 的 match 增加 `"title" =>` 分支**（`v.is_null()` 清空、字符串则 `config.title = Some(..)`，与 `provider`/`timeout` 同形）。没有这个分支时，`POST /pipes/:id/config` 的 `{"title": "..."}` 会落进 extras，再被 `KNOWN_FIELDS` 从 extras 删掉、类型化字段仍为 `None`，结果是标题被静默丢弃。补单元测试：缺失可解析、存在可序列化、旧顶层 `title:` 进入类型化字段且不重复输出、`update_config` 能设置与清空 `title`，对应 FR-009、合同「任务定义格式」。
- [x] T005 [P] 在 `apps/screenpipe-app-tauri/components/settings/pipes-section.tsx` 的本地 `PipeConfig` 增加 `title?: string`；列表行、详情标题、搜索过滤改为 `title ?? name`，搜索同时匹配 `title` 与 `name`（当前搜索只匹配 `p.config.name`，见 `filteredPipes`）；同时把仍从 flatten extras 读标题的调用方改为读类型化 `p.config.title`，并为它们的内联类型补 `title?: string`。已核对的全部四处调用方：`lib/hooks/use-pipes.ts:62`（`toTemplatePipe`）、`lib/hooks/use-running-pipes.ts:159`（`RunningPipe.title`）、`components/settings/notification-pipe-controls.tsx:64`（通知静音列表）、`components/standalone-chat.tsx:2543`。漏改任一处，新增类型化字段后该处标题会退回目录名。不要改 `lib/utils/pipe-visibility.ts` 的 `shouldShowInMyPipes`：本轮只改标题与搜索，可见性规则不变；SC-003 按“可见入口”验收，而不是强制把 21 条全部塞进列表。不改任何 Tauri 生成绑定，对应 FR-009、SC-003。
- [x] T006 在 `crates/screenpipe-core/src/pipes/mod.rs` 增加 `LEGACY_BUNDLED_BUILTIN_PIPES`（`include_str!` 指向 `assets/pipes-legacy/`）与 `legacy_bundled_prompt()`，扩展 `is_bundled_builtin_pipe` 同时识别当前与旧英文内容（`ensure_pipe_write_allowed` 的限额豁免因此自动覆盖未迁移的旧副本）；在 `install_builtin_pipes()`（以及显式安装的 `install_bundled_pipe()`）的已存在分支按顺序处理：① 等于当前内容 → 跳过；② 等于旧 fixture → 写中文并 `continue`；③ 否则跑修复链，并把 `crates/screenpipe-core/src/pipes/builtin_migrations.rs` 里 `bundled_prompt()` 的替换来源改为 `legacy_bundled_prompt()`，避免中文锚点丢失或中文片段注入英文文档；④ 修复结果等于旧 fixture → 再翻译，否则写回英文。用户编辑副本、tombstone、写失败路径按 [data-model.md](data-model.md) 4.3 处理；补 `legacy_builtin` 测试覆盖未编辑/已编辑/tombstone/写失败/旧英文需先修复再翻译/修复不收敛保持英文，对应 FR-015、SC-006。
  - `bundled_prompt()` 有 36 个调用点，全部在 `builtin_migrations.rs`（`meeting_summary_*`、`migrate_staged_workflow_prompt`、`replace_prompt_body_when_hash_matches`、`meeting_summary_fast_path` 等）。改来源时不要逐个改调用点，只改 `bundled_prompt()` 本体，否则漏一处就会在英文文档里注入中文片段。
  - `migrate_staged_workflow_prompt` 与 `replace_prompt_body_when_hash_matches` 都用“body 等于 replacement 就跳过”做幂等短路。切换到旧 fixture 后，已是中文的副本不会再命中该短路——这正是 ① 必须在跑修复链之前短路的原因；不要在修复链内部再补中文判断。
  - 这些函数被**运行时**调用（`install_builtin_pipes` 与 `install_bundled_pipe`），不只是测试；改错会让所有已安装用户的下次启动写坏 `pipe.md`。先用 `cargo test -p screenpipe-core pipes::` 跑通既有修复测试再改顺序。
- [x] T007 新增 `apps/screenpipe-app-tauri/lib/pipes/create-task.ts` 的最小骨架：标识派生、`task-YYYYMMDD-HHmm` 回退、冲突后缀枚举；客户端校验直接复用 `apps/screenpipe-app-tauri/lib/team-pipes.ts` 的 `isSafePipeName()`（`^[a-zA-Z0-9][a-zA-Z0-9_-]*$` 且 ≤100），不复制正则；暂不接入 UI；补 `lib/pipes/__tests__/create-task.test.ts` 覆盖中文名、纯标点名、超长名、连续冲突，对应 FR-003、SC-002。

**Checkpoint**: 显示名可读可搜、旧英文可被正确识别与迁移、标识派生有测试。

## Phase 3: User Story 2 - 任务列表与内置任务可读可搜 (Priority: P1) 🎯 切片 ①

**Goal**: 21 条内置任务在可见入口（任务列表或模板/首页卡片）显示中文标题与正文；搜索中文标题或目录标识都能命中；任务面不再有明显错译或硬编码英文。可见性过滤不变。对应 FR-009–FR-012、SC-003/SC-004/SC-008。
**Independent Test**: 隔离数据根安装内置任务，可见入口显示中文标题；用中文标题与目录名分别搜索；逐条人工审阅 21 条内容与机器令牌。
**Dependencies**: T002、T004、T005、T006。
**Evidence**: `acceptance.md` 的「翻译」与「文案」条目。

- [x] T008 [US2] 翻译 `BUNDLED_BUILTIN_PIPES` 的 21 条 `crates/screenpipe-core/assets/pipes/<name>/pipe.md`：`title`、正文自然语言、输出标题改为中文（`meeting-summary` 的 `## Summary` 除外，见下）；保留 API 路径、HTTP 方法、JSON 键、CLI 命令、`Api(...)` 等权限规则、frontmatter 键与 `kind` 取值；英文 locale 也显示中文，对应 FR-010、FR-011、SC-003。
  - **不翻译**：`workflow-discovery/output.md`、`workflow-review/output.md`（`workflow_catalog.rs` 用 `include_str!` 当机器合同）；`ai-prompt-journal/pipe.md` 与 `ai-prompt-journal/README.md`（不在 `BUNDLED_BUILTIN_PIPES` 内）；`workflow-discovery/legacy-v1.md`、`legacy-before-notifications.md`、`legacy-workflow-prompts/**`（迁移锚点，见 T006）；**`meeting-summary/pipe.md` 里的 `## Summary` 标题行**——`apps/screenpipe-app-tauri/components/meeting-notes/meeting-summary-stream.ts:38` 的正则与 `crates/screenpipe-engine/src/meeting_summary/notes.rs:18` 的 `is_summary_heading` 都只认英文 `summary`，翻译会让会议 UI 的实时流式与笔记合并静默失效。
  - 两个例外需要单独判断：`skill-learning` 的 `title: Improve my skills` 与 `workflow-*` 系列的 `title: Discover workflows` 等是用户可见标题，翻译；但它们同时被 `crates/screenpipe-semantic/evals/pipes/cases.json` 按 pipe 名引用（不是按标题），改名安全。
  - 与 TS 侧硬编码 prompt 保持同步的资产：`meeting-summary`（`lib/utils/meeting-context.ts:590` 的注释要求与 `pipe.md` 措辞同步）、`automate-my-work`（`lib/summary-templates.ts` 的 `buildAutomateMyWorkPrompt` 是另一份活副本）。翻译 `pipe.md` 后这两处会与中文版不一致——本轮只改资产、不改 TS prompt（见 T029 的文档记录），但必须在验收里写明这个已知不一致，不要声称“提示词完全一致”。
- [x] T009 [US2] 新增 `apps/screenpipe-app-tauri/scripts/i18n/__tests__/builtin-pipe-tokens.test.ts`：读取当前 21 条资产与 `assets/pipes-legacy/`，提取并比较机器令牌集合；允许自然语言与输出标题不同，不要求整段代码块逐字一致；测试失败时打印差异条目。另对**当前中文资产**单独断言固定锚点仍为英文（至少 `meeting-summary/pipe.md` 含 `## Summary`）——T006 把 `builtin_migrations` 的测试源切到旧英文 fixture 后，原有的 `contains("## Summary")` 类断言不再保护当前资产。对应 FR-011、SC-004。
- [x] T010 [US2] 修因翻译而失效的英文断言：
  - `crates/screenpipe-core/src/pipes/mod.rs` 的 `explicit_install_migrates_existing_meeting_speaker_rules_end_to_end` 用 `BUNDLED_BUILTIN_PIPES` 里的英文锚点（`step 2d — give every distinct speaker`、`  - audio \`content\`:`、`bun -e 'const d=await Bun.file("/tmp/audio.json")`）构造旧副本。拆成两个断言：① 在 `builtin_migrations` 的单元测试里用旧英文 fixture 验证修复链仍把旧副本修成当前英文；② 安装测试改为断言安装结果等于当前中文资产（逐字），不再断言英文句子。
  - `apps/screenpipe-app-tauri/lib/automation-pipe-evals.test.ts` 对 `automate-my-work/pipe.md` 的英文 `toContain` 断言改为机器令牌（URL、命令、字段名）与中文关键句，保留每条断言的意图，不整段删除。
  - `builtin_migrations.rs` 的 `bundled()` 测试助手继续用旧英文 fixture（见 T006），所以其 200+ 条英文断言无需改动；只有显式读 `BUNDLED_BUILTIN_PIPES` 的测试需要处理。
  对应 FR-010、FR-011、SC-004。
- [x] T011 [US2] 修正任务面文案。下面四类是核对 `pipes-section.tsx` 与 `pipe-trigger-picker.tsx` 后列出的清单；实施时以清单为准，并做一次 `rg` 复核是否有新增漏项，不得声称已穷举：
  - **未包 `ui()` 的硬编码英文**（`components/settings/pipes-section.tsx`）：`NEW`（2537-2545 的 `Button` 文本）、`Run now`（3053）、`Optimize`（3078）、`Config` 标签页（3258）、`Advanced` 标签页（3276）、`Runtime`（3592）、`Task definition`（3892）及其副标题。逐个包 `ui()` 并补 `zh-CN.json` 条目。注意 `"Run history"` 已包，`Config` 未包——同一 `TabsList` 里两种写法并存，改成一致。
  - **已包 `ui()` 但词典缺条目**：`Task details`（`components/settings/pipe-detail-viewport.tsx:169,185`）；`zh-CN.json` 里确实没有该键，补齐。
  - **词典条目存在但译错**：`"NEW": "新消息"` 是把这个按钮的 `NEW` 当成“新消息”译了。包上 `ui()` 后改用正确中文（如「新建任务」），并确认没有其他界面真的需要 `"NEW" → 新消息` 这个键——已核对源码，除本按钮外没有 `ui("NEW")` 调用点。
  - `components/settings/pipe-trigger-picker.tsx`：`When to run`（199）、`Add trigger`（225/290/442）、以及 `eventLabel()`（137-161）与 `optionLabel()`（420-438）返回的字面英文（`When a meeting starts`、`On a schedule` 等）都未包。第 105 行的 `msg("On a schedule", {})` 已包，同一字符串两种状态，统一走 `ui()`。
  - 左栏入口改为「Agent 自动化」时**不要直接改 `zh-CN.json` 的 `"Automations"` 条目**（`chat-sidebar.tsx:2037`、`app/(main)/home/page.tsx:1124`、pipes-section 的「Teammates can turn it on from their Automations page」等多处共用该键）；在任务入口的两个调用点（`components/chat-sidebar.tsx`、`app/(main)/home/page.tsx` 的 `navGroups.pipes`）改用新键 `ui("Agent automations")` 并新增词典条目，其他 `Automations` 文案不动；`components/__tests__/sidebar-nav-list.test.tsx` 的 `"Automations"` 只是组件夹具的任意标签，不必改。
  - **保留英文、明确不在本轮范围**（`pipes-section.tsx`）：`No scheduled tasks yet`（2636）、`Scheduled tasks run locally over your screen data…`（2638）、`Scheduled tasks`（4097）、`Select a scheduled task`（4106、4188）、`Or start from an example`（4168）与 `PIPE_EXAMPLES` 的示例标签（433 起）。这些是任务面可见英文但未列入前三类；要么本轮一并接入 `ui()`，要么在 `acceptance.md` 显式记录为“保留英文”，不能声称任务面英文已穷举修正。
  - 不扩展到全 App；`zh-CN.json` 有 139 条含 “scheduled task” 的条目，本轮只动上面列出的任务面条目，对应 FR-012、SC-008。
- [x] T012 [US2] 执行并记录：`cd apps/screenpipe-app-tauri && bun run test:vitest scripts/i18n/__tests__/builtin-pipe-tokens.test.ts`、`bun run typecheck`；人工审阅 21 条中文内容并逐条记录「令牌未变、可读」；`bun run dev:web` 分别检查任务列表与模板/首页卡片两个入口的中文标题、中英文搜索，并确认 7 条无自动触发的原装模板仍不出现在「我的任务」列表；结果写入 `acceptance.md`，明确写「静态守卫通过、运行未验证」，对应 SC-003、SC-004、SC-008。

**Checkpoint**: 切片 ① 可独立合并；列表与内置任务可读可搜，迁移不覆盖用户编辑。

## Phase 4: User Story 1 - 从任务列表直接创建任务 (Priority: P1) 🎯 切片 ②

**Goal**: `NEW` 在空列表也可见并打开模态框；五字段表单；中文显示名派生合法 ASCII 标识；直接创建后选中新任务。对应 FR-001–FR-006、FR-013、FR-014、SC-001/SC-002。
**Independent Test**: 隔离数据根清空列表 → `NEW` → 填中文名与描述 → 直接创建 → 任务被选中、可手动运行。
**Dependencies**: 切片 ① 已合入 `Master-2`；T007。
**Evidence**: `acceptance.md` 的「创建接口」「Agent」「通知/触发」「UI」条目。

- [x] T013 [US1] 在 `crates/screenpipe-core/src/pipes/mod.rs` 实现 `PipeManager::create_pipe(name, content)`：复用 `validate_pipe_identifier`、`parse_frontmatter`、`ensure_pipe_write_allowed(name, None)`；确保 `pipes_dir` 存在后对目标目录做排他 `create_dir`，`AlreadyExists` 返回冲突；`atomic_write` 后 `remove_tombstone`、`load_pipes()` 并核对内存中出现该 `name`；失败只清理本次临时文件/空目录；补单元测试覆盖非法名、已存在、符号链接、解析失败、重载未出现，对应 FR-013、SC-006。
  - `validate_pipe_identifier` 只拒绝空名/分隔符/绝对路径/盘符/非单段，**没有长度上限**；`isSafePipeName` 有 100 字符上限。前端派生已截断到 100，但服务端不能只靠前端——`create_pipe` 应显式拒绝超长名（否则会创建超长目录名，在部分文件系统上直接 `ENAMETOOLONG`，错误码会变成 `io_error` 而不是 `invalid_name`）。
  - `ensure_pipe_write_allowed(name, None)` 传 `None` 是刻意的：传 `Some(content)` 会让“用户复制内置任务全文”获得内置豁免。但注意它的实现里对已存在文件会读盘再判 `is_bundled_builtin_pipe`——创建时目录尚不存在，走的是 `NotFound` 分支，逻辑正确，不要“顺手优化”成先读盘。
  - `load_pipes()` 内部 `scan_pipes_from_disk()` 失败只 `warn!` 后 `return Ok(())`，所以它的 `Result` 不可信；核对内存 map 是唯一可靠的成功判据。`load_pipes()` 会 `pipes.clear()` 再填充，核对要在它返回之后做。
- [x] T014 [US1] 在 `crates/screenpipe-engine/src/pipes_api.rs` 增加 `CreatePipeRequest` 与 `create_pipe` handler，按 [contracts/pipes-create.md](contracts/pipes-create.md) 返回 400/409/500 与 `error_code`；在 `crates/screenpipe-engine/src/server.rs` 的 pipe router 中把 `POST /create` 注册在 `/:id` 之前；补 HTTP 测试覆盖各错误分支与成功刷新，对应 FR-013、合同 1.3。
  - **这是本仓库第一个返回非 200 状态的 pipe handler**：现有 handler（`install_pipe`、`delete_pipe` 等）一律 `Json<Value>` + 200，错误只靠 body。所以 handler 签名要返回 `impl IntoResponse`（或 `Response`），不能沿用 `Json<Value>`；否则 400/409 根本发不出去。
  - `pipe_setup_failure()` 已经产出 `{error, error_code}`，但状态码需要新判定：它只按 io kind 给 `error_code`，不知道“已存在”该是 409。建议在 handler 里先判 `AlreadyExists` → 409 `already_exists`，其余走 `pipe_setup_failure` 并按 code 映射状态（`invalid_name`/`invalid_content`/`free_pipe_limit_reached`/`permission_denied` → 400，其余 → 500）。
  - 合同 1.3 要求客户端同时读状态与 `error_code`——这正是因为老接口只有 200。新接口两者都给，但不要因此假设客户端已改成只看状态。
- [x] T015 [US1] 在 `apps/screenpipe-app-tauri/lib/pipes/create-task.ts` 完成组装：frontmatter `title`、`description`、`enabled`、可选 `ai_agent`；无触发写 `schedule: manual`，定时写 `schedule_config`，事件写 `trigger`，两者可并存；正文为描述原文；勾选通知时末尾追加 `完成后用 POST <apiBase>/notify 通知我，正文附结果摘要。`，未勾选不写 `permissions`；实现 409 后刷新与后缀重试（一律换下一个后缀、保留用户输入；不以同名存在判定成功）；补测试覆盖触发映射、通知行、API 地址来源，以及“并发同名冲突时失败方不得选中他人任务”，对应 FR-003–FR-005、FR-014、SC-002。
  - **`description` 必须同时写进 frontmatter**，不能只写正文：列表行（`pipes-section.tsx:2754`）、`use-pipes.ts` 的 `toTemplatePipe`、通知静音列表都读 `config.description`（flatten extras），只写正文会让新建任务在列表里没有描述。21 条内置任务的 `description:` 就是这么写的。
  - 没有 `description` 的类型化字段，所以它走 extras，`serialize_pipe` 的 `KNOWN_FIELDS` 不含它——不要顺手加进去，否则会把用户字段从 extras 删掉又不落类型化字段，等于丢数据。
  - `schedule: manual` 是 `PipeConfig::default_schedule()` 的默认值，显式写出来是为了让 `pipe.md` 自解释，不是必需；但“无触发”这一判断必须由表单状态决定，不能靠反查默认值。
- [x] T016 [US1] 新增 `apps/screenpipe-app-tauri/components/settings/pipe-create-dialog.tsx`：显示名、描述、触发时机、Agent、完成后通知五字段；显示名与描述必填；高级区展示最终标识并允许修改；底部「直接创建」「交给 AI 完善」两个动作；错误与加载状态内联展示；对应 FR-001、FR-002、FR-003。
- [x] T017 [US1] 在 `apps/screenpipe-app-tauri/components/settings/pipe-trigger-picker.tsx` 增加可选 `onTriggerChange?: (trigger: Trigger | undefined) => void`：存在时事件保存只更新父级草稿，不调用 `applyOptimistic`、不 POST；`PipeScheduleBuilder` 的 `onSaveSchedule` 在新建时更新本地 `scheduleConfig`；详情页调用方不传该回调，行为不变；对应 FR-005。
- [x] T018 [US1] 在 `pipe-create-dialog.tsx` 接入 `AgentsSelector` 受控单选：`controlledAgentId`、`onControlledSelect`、`allowNone`、`agentFilter` 排除 ACP；初始值取 `settings.chatDefaultAgentId`，仅当解析到存在且非 ACP 的 Agent 时预选，缺失/`null`/ACP 留空；不按显示名匹配、不硬编码 ID；配置状态非「可执行」仍可选，不置灰不拦截；对应 FR-006、SC-001。
- [x] T019 [US1] 在 `apps/screenpipe-app-tauri/components/settings/pipes-section.tsx` 整合入口：`NEW` 去掉 `filteredPipes.length > 0` 条件并打开 `PipeCreateDialog`；空列表示例改为填充表单；删除 `creating` 详情面板、`startPipeGeneration` 创建路径与 `PIPE_CREATION_PROMPT`（`startPipeGeneration` 有 4 个调用点：2649 空列表示例、4149 创建框提交、4175 创建框示例、以及定义处 1233，删除时一并清理）；创建成功后刷新列表、选中并展开新任务，toast 显示最终标识；对应 FR-001、FR-004、FR-009。
  - **必须同时改 `apps/screenpipe-app-tauri/lib/dev/browser-engine-mock.ts`**：当前 mock 没有 `/pipes/create` 路由，未知 POST 会落到 `if (method !== "GET") return Response.json({ success: true })`，即“假装成功”；而 `/pipes` 恒返回固定的 `mockDailyRecapPipe()`。结果是 Browser Mock 下创建永远看不到新任务，T020 的组件测试与 T021 的 mock 手工验收都会假通过。补：一个可变的 mock pipes 数组、`POST /pipes/create` 写入该数组（重名返回 409）、`/pipes` 返回该数组。这是本任务的一部分，不是可选项。
  - **切片 ② 的过渡态**：本任务删除 `PIPE_CREATION_PROMPT` 与 `startPipeGeneration` 后，共享知识模块（T022）与「交给 AI 完善」（T024）要到切片 ③ 才就绪。切片 ② 合并时，「交给 AI 完善」要么隐藏，要么临时复用 `schedule-prompt-dialog.tsx` 的 `PIPE_CONTEXT` 并在 T023 替换；不得在 `pipes-section.tsx` 再留第二份知识副本，也不得留下点击后无反应的死按钮。
- [x] T020 [US1] 新增 `apps/screenpipe-app-tauri/components/settings/__tests__/pipe-create-dialog.test.tsx` 覆盖：空列表入口、必填校验、中文名派生、冲突后缀提示、并发同名 409 时不选中他人任务、Agent 预选（合成 `chatDefaultAgentId`）、缺失/ACP 留空、通知勾选与不勾选、直接创建参数；执行 `bun run test:vitest components/settings/__tests__/pipe-create-dialog.test.tsx` 并记录，对应 SC-001、SC-002。
- [x] T021 [US1] 执行并记录切片 ② 验收：`cargo test -p screenpipe-core create_pipe`、`cargo test -p screenpipe-engine pipes_api::`、`bun run typecheck`、`bun run dev:web` 手工走 quickstart 第 4 节全部场景；结果与截图/文字写入 `acceptance.md`，对应 SC-001、SC-002、SC-006。

**Checkpoint**: 切片 ② 可独立合并；空列表可新建，创建不覆盖，通知与触发语义正确。

## Phase 5: User Story 3 - 把新建任务交给 AI 完善 (Priority: P2) 🎯 切片 ③

**Goal**: 共享中文 authoring 知识；「交给 AI 完善」先以停用状态落盘再跳 Chat；Agent 用 config API 写回，用户确认后才启用。对应 FR-007、FR-016、SC-005。
**Independent Test**: 表单点「交给 AI 完善」→ 任务停用出现 → Chat 收到全部字段与草案 → Agent 写回 → 用户确认启用。
**Dependencies**: 切片 ② 已合入；T014、T015、T016、T018。
**Evidence**: `acceptance.md` 的「AI 路径」条目。

- [x] T022 [US3] 新增 `apps/screenpipe-app-tauri/lib/pipes/authoring-prompt.ts`：中文的 screenpipe/Pipe 知识、`pipe.md` 格式、connections、context header、search API、artifacts、格式规则；只存知识，不含创建/安装/启用动作；导出创建草案上下文与 Optimize 上下文的组装函数（可接受 `apiBase`、`name`、`title`、触发描述、Agent 显示名、通知意愿、`rawContent`）；对应 FR-016。
- [x] T023 [US3] 在 `apps/screenpipe-app-tauri/components/chat/schedule-prompt-dialog.tsx` 改用共享知识模块，删除本地 `PIPE_CONTEXT` 与指向已废弃技能 `screenpipe-pipe-creator` 的注释；保留该弹窗自己的创建/安装/启用动作尾部；对应 FR-016。
- [ ] T024 [US3] 在 `pipe-create-dialog.tsx` 实现「交给 AI 完善」：先用同一 create API 以 `enabled: false` 落盘，再 `navigateHomeAndPrefill`；`context` 含共享知识、标识与文件路径、显示名、触发时机、Agent、通知意愿、完整草案与「这是编辑已有任务，不要重新创建」要求；`prompt` 为描述原文；`displayLabel` 为摘要；对应 FR-007、SC-005。
- [ ] T025 [US3] 在 `apps/screenpipe-app-tauri/lib/pipes/__tests__/authoring-prompt.test.ts` 断言：创建上下文包含全部已确认字段与完整草案、使用传入的 `apiBase`、明确“编辑已有任务”；知识模块不含“创建/安装/启用”动作；Optimize 上下文含当前配置；执行并记录，对应 FR-007、FR-016、SC-005。
- [ ] T026 [US3] 执行并记录 AI 路径验收：`bun run test:vitest lib/pipes/__tests__/authoring-prompt.test.ts`、`bun run dev:web:live` 手工走 quickstart 第 5 节；确认草案 `enabled: false`、离开 Chat 仍停用、`raw_content` 写回后标识不变、确认后启用且本机覆盖未遮住；结果写入 `acceptance.md`，对应 SC-005。

**Checkpoint**: 切片 ③ 的创建路径可独立验证；不再有第二份创建知识。

## Phase 6: User Story 4 - 用 AI 优化已有任务 (Priority: P2)

**Goal**: Optimize 携带当前显示名、触发时机、Agent、connections 与通知权限，保留执行记录与 session 检查，正文中文化。对应 FR-008、SC-005。
**Independent Test**: 对已有任务点 `Optimize`，Chat 上下文含当前配置；Agent 改一个字段后标识不变。
**Dependencies**: T022。
**Evidence**: `acceptance.md` 的「Optimize」条目。

- [ ] T027 [US4] 在 `apps/screenpipe-app-tauri/components/settings/pipes-section.tsx` 重写 `buildOptimizePrompt`：前置当前 `title`、触发时机、Agent、connections、通知权限；保留原有执行记录查询（`/pipes/<name>/executions?limit=5`）与 Pi session 检查；正文中文化；命令、URL、参数名、字段名、路径保持原样；使用当前 `apiBase`；对应 FR-008。
- [ ] T028 [US4] 执行并记录 Optimize 验收：`bun run dev:web:live` 对一条已有任务点 `Optimize`，确认上下文含当前配置与执行检查；让 Agent 修改一个字段，确认标识不变；结果写入 `acceptance.md`，对应 FR-008、SC-005。

## Phase 7: Polish、文档与回归

- [ ] T029 [P] 更新文档：`docs/features/pipes.md` 把草案段改为实际状态（或保留未完成项并标明）；`docs/features/agent.md` 的任务侧入口与缺口；`docs/features/README.md` 的状态列；`GLOSSARY.md` 如有术语变化同步；`AGENTS.md` 路由行如入口名变化同步；保持「现状」与「目标」分离，对应 FR-017。
- [ ] T030 [US1] 回归检查并记录：`cargo test -p screenpipe-core pipes::`、`cargo test -p screenpipe-engine pipes_api::`、任务相关 Vitest；手工确认 `enabled` 不阻止手动运行、`ai_agent` 与 `agent` 未合并、权限模型不变、详情页通知开关仍生效、`/pipes/install` 仍可用、Workflows 名称不变；结果写入 `acceptance.md`，对应 FR-017、SC-007。
- [ ] T031 汇总 `acceptance.md`：被测 SHA、未提交 diff、每条命令的精确文本/时间/退出码、手工场景结果、未执行项（21 条内置任务运行验证、`chatDefaultAgentId` 实际绑定若未验证）与原因；确认没有把 blocked/not-run 写成通过，对应 SC-004、SC-006、SC-007。

## Dependencies

```text
T003（独立核对 chatDefaultAgentId，可与 T001–T005 并行）

T001 ── T002 ── T006 ── T008 ── T009 ── T010 ── T011 ── T012   （切片 ①，合并后）
   │
T004 ── T005 ── T006
   │
T007 ── T013 ── T014 ── T015 ── T016 ── T018 ── T019 ── T020 ── T021   （切片 ②）
                            │        │
                            │        └── T017（与 T016 并行，不同文件）
                            │
T022 ── T023 ── T024 ── T025 ── T026   （切片 ③）
   │
   └── T027 ── T028
T029、T030、T031 在切片 ③ 后
```

- 切片 ① 必须先合入，因为 ②、③ 都改 `pipes-section.tsx` 的列表/搜索/创建入口。
- 切片 ② 必须先于 ③，因为「交给 AI 完善」复用 create API 与表单。
- T004 与 T005 可并行（不同文件）；T007 与 T013 可并行（前端纯函数 vs Rust）。
- T017 与 T016 可并行（不同文件），但都依赖 T015 的组装契约。

## Parallel Execution Examples

```text
切片 ① 内：
  T002 冻结 fixture
  T004 Rust title        ─┐
  T005 前端 title/搜索    ─┴─ 不同文件，可并行
  T009 令牌守卫测试       ── 依赖 T002/T008
  T010 修英文断言        ── 依赖 T002/T008

切片 ② 内：
  T007 标识派生纯函数     ─┐
  T013 core create_pipe  ─┴─ 不同语言/文件，可并行
  T016 表单组件          ─┐
  T017 触发器草稿模式     ─┴─ 不同文件，可并行
  T018 Agent 选择        ── 依赖 T016

切片 ③ 内：
  T022 共享知识模块
  T023 定时弹窗迁移       ── 依赖 T022
  T024 表单 AI 路径       ── 依赖 T016、T022
```

## Implementation Strategy

1. **MVP 顺序**：切片 ①（可读可搜）→ 切片 ②（可创建）→ 切片 ③（AI 辅助）。每个切片单独 worktree、单独 commit、`--no-ff` 合并。
2. **不实现超出规格的行为**：不预设 artifacts、不做 Agent 自动路由、不新增 per-Agent 权限、不改 Workflows、不做全 App 翻译校对。
3. **验证边界**：21 条内置任务只做静态守卫与人工审阅；`chatDefaultAgentId` 实际绑定与真实引擎 AI 路径作为本机验收，未验证标 blocked。
4. **失败处理**：创建失败不覆盖、不半写入；迁移失败保留旧文件；AI 草案放弃后保持停用，不自动删除。
