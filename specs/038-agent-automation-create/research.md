# Research: Agent 自动化可视新建与任务面中文化

**Feature**: `038-agent-automation-create`
**基线**: `16eb547adee7a3c47e78a4d7e7821ca7b5e3f378`
**日期**: 2026-11-23

本文只记录会影响实现边界的技术决定；产品行为以 [spec.md](spec.md) 和 [plan.md](plan.md) 为准。

## 1. 新建接口：复用 `PipeManager` 而不是直接写文件

**Decision**: 新增 `PipeManager::create_pipe(name, content)` 与 `POST /pipes/create`。复用 `validate_pipe_identifier`、`parse_frontmatter`、`ensure_pipe_write_allowed`、`atomic_write`、`load_pipes`、`remove_tombstone`。标识长度上限需在 core 侧补：`validate_pipe_identifier` 不检查长度，只有前端 `isSafePipeName` 有 100 字符上限。

**Rationale**:
- `validate_pipe_identifier` 已拒绝空名、`/`、`\`、绝对路径、盘符前缀和非单段名；新建接口不能另造一套更宽松的校验。
- `parse_frontmatter` 是任务定义的唯一解析入口；先解析再落盘，能在写文件前发现 YAML 错误。
- `ensure_pipe_write_allowed(name, None)` 复用现有写入准入与限额。传 `None` 而不是 `Some(content)`，避免用户复制内置任务内容来冒领内置豁免。
- `atomic_write` 已处理同目录临时文件 + rename；新建接口不应自己拼写入逻辑。

**Alternatives considered**:
- 前端直接通过 Tauri 文件 API 写 `~/.screenpipe/pipes/...`：绕过 core 校验、限额、tombstone 与内存刷新，否决。
- 复用 `POST /pipes/install`：它面向 URL/本地路径，不接收完整内容，也不是为表单创建设计的，否决。
- 新增独立 `PipeCreator` 抽象：当前只有一个创建入口，属于过度设计，否决。

**Evidence**: `crates/screenpipe-core/src/pipes/mod.rs` 的 `validate_pipe_identifier`、`parse_frontmatter`、`ensure_pipe_write_allowed`、`atomic_write`、`load_pipes`；`crates/screenpipe-engine/src/pipes_api.rs` 的 `/pipes/install` 与 `/pipes/:id/config`。

## 2. 目录创建：排他 `create_dir`，不先 `exists`

**Decision**: 先确保受信的 `pipes_dir` 存在，再对 `<pipes_dir>/<name>` 调用一次 `std::fs::create_dir`。`AlreadyExists` 即冲突；不采用“先 `exists` 再 `create_dir_all`”的两步写法。

**Rationale**:
- `exists` 与 `create_dir_all` 之间有明显竞态：两个并发创建都可能通过 `exists` 检查，随后 `create_dir_all` 对已存在目录返回成功，造成覆盖或半写入。
- `create_dir` 是原子的“创建或失败”操作，正好表达“不覆盖已有任务”的合同。
- 目录已存在（包括同名文件或符号链接）时统一返回 409；不在 API 层尝试区分“用户目录”和“符号链接”，避免错误地跟随链接写入。

**Alternatives considered**:
- `create_dir_all` + `pipe.md` 是否存在判断：竞态窗口更大，否决。
- 先写临时文件再移动到目标目录：需要先创建目录，仍绕不开排他性，增加复杂度，否决。

**Recovery**: 写入失败时只清理本次调用创建的临时文件与空目录；不删除任何既有内容。写入成功后清除该 name 的 tombstone；若 `load_pipes()` 没有把新任务装入内存，保留完整文件并返回“已保存但未加载”的错误。

## 3. `load_pipes()` 会吞掉扫描错误，创建后必须核对内存

**Decision**: `create_pipe` 在 `atomic_write` 后调用 `load_pipes()`，然后检查内存 map 是否出现该 name。未出现时返回 500，并明确“文件已保存，刷新或重启后可加载”；不删除文件。

**Rationale**:
- 当前 `load_pipes()` 在 `scan_pipes_from_disk()` 出错时只 `warn!` 并 `return Ok(())`，不会把 I/O 失败传给调用方。
- 如果创建 handler 只看 `load_pipes()` 的 `Result`，会把“已写盘但未加载”误报成成功。
- 保留完整文件是数据保护要求；删除它会让用户的创建永久丢失。

**Alternatives considered**:
- 改 `load_pipes()` 全局返回错误：会影响启动、重载、调度等所有调用方，超出本轮边界，否决。
- 创建后不重载，等前端轮询发现：用户看不到新任务，体验不可接受，否决。

**Evidence**: `load_pipes()` 的 `Err(e) => { warn!(...); return Ok(()); }` 分支。

## 4. `PipeConfig.title`：类型化顶层字段，缺失回退目录名

**Decision**: 在 Rust `PipeConfig` 增加 `title: Option<String>`，serde 使用 `default` 与 `skip_serializing_if = "Option::is_none"`；前端本地 `PipeConfig` 增加 `title?: string`。列表、详情、搜索读取 `title ?? name`，不强制迁移旧文件。

**Rationale**:
- 当前 `PipeConfig` 没有顶层 `title`；`ArtifactDeclaration.title` 是 artifact 的标题，不是任务显示名，不能复用。
- 顶层 `title:` 目前会进入 `#[serde(flatten)] config` 自由字段；加入类型化字段后，旧文件里的 `title:` 会自然成为显示名。这是期望行为，不需要迁移。
- 可选字段保证旧任务继续解析；缺失时用目录名，保持现有可见性。
- `serialize_pipe` 会把类型化字段写回 frontmatter；flatten 不再捕获它，避免重复键。

**Alternatives considered**:
- 直接读 `config["title"]`：无类型、与用户自由字段冲突、序列化行为不稳定，否决。
- 另建 sidecar 元数据文件：引入第二份任务身份，否决。
- 把显示名派生为目录名：中文名无法稳定表达，且会改变已有标识，否决。

**补充（写入路径）**: `update_config` 是 `POST /pipes/:id/config` 的实现，它对未知键走 `config.config.insert(k, v)` 兜底，而 `serialize_pipe` 的 `KNOWN_FIELDS` 会把 `title` 从 extras 删掉。两处叠加的结果是：只加 `PipeConfig.title` 而不加 `update_config` 的 `"title"` 分支，配置接口写标题会“成功但被丢弃”。因此 `"title"` 分支是字段定义的一部分，不是可选的收尾。

**Evidence**: `PipeConfig`、`ArtifactDeclaration`、`serialize_pipe`、`update_config`；前端 `pipes-section.tsx` 的本地 `PipeConfig` 接口；四处 extras 读取点 `lib/hooks/use-pipes.ts:62`、`lib/hooks/use-running-pipes.ts:159`、`components/settings/notification-pipe-controls.tsx:64`、`components/standalone-chat.tsx:2543`。

## 5. 旧内置迁移：逐字 fixture，不用哈希做覆盖依据

**Decision**: 在翻译前把 `BUNDLED_BUILTIN_PIPES` 的 21 条英文 `pipe.md` 逐字复制到 `crates/screenpipe-core/assets/pipes-legacy/`（按常量枚举，不按目录遍历）。迁移与内置识别都按完整字节比较；FNV-1a 哈希只作为人工核对辅助，不作为迁移或覆盖用户的唯一依据。

**Rationale**:
- `is_bundled_builtin_pipe` 当前按 `name + content` 精确比较；翻译会改变内容，未编辑旧副本会被误判为用户任务，进而计入限额。
- FR-015 要求“只迁移与已知旧英文版本逐字一致的副本”。64 位哈希存在碰撞可能，不能满足“逐字一致”的合同；完整字节比较没有这个问题。
- 旧 fixture 同时是翻译令牌守卫的基线，一份资产服务两个目的，避免另造快照。
- 用户改过的副本字节不同，天然不会被迁移；tombstone 只阻止缺失文件重新安装，已存在旧副本迁移不会复活删除任务。

**Alternatives considered**:
- 只存 21 个 FNV-1a 哈希：代码更小，但无法满足逐字一致，且碰撞会误覆盖用户文件，否决。注意现有 `AUTOMATE_MY_WORK_LEGACY_PROMPT_HASHES` 正是这种哈希迁移的先例，本轮不为它扩写；它继续按“body 哈希命中 → 替换为当前内容”工作，只是在旧英文 fixture 生效后要确认它不会把中文 body 当成旧英文——它比的是旧哈希，中文 body 哈希不同，天然不命中。
- 在代码里内嵌 21 段旧英文全文：与 fixture 等价但更难审阅，否决。
- 按 `title` 或 `source_hash` 识别旧版本：`title` 可被用户编辑，`source_hash` 不是逐字比较，否决。

**Recovery**: 迁移写失败保留旧文件并记录；下次启动重试。迁移成功不清理 tombstone。`is_bundled_builtin_pipe` 同时识别当前中文与旧英文，覆盖迁移失败窗口。

**执行顺序与“英文修复链 → 终态翻译”**：现有 `migrate_builtin_pipe_text` 的替换文本大量通过 `section_between(bundled_prompt(name)?, ...)` 从**当前内置资产**切片（`meeting_summary_*`、`migrate_staged_workflow_prompt` 等）。资产一旦翻成中文，这些锚点会找不到，英文旧副本的修复会静默降级，甚至可能把英文锚点替换成中文片段。因此迁移顺序固定为：

1. 已存在文件若等于当前内置内容（中文）→ 不做任何修复，直接跳过。
2. 若等于旧英文 fixture（`assets/pipes-legacy/`）→ 一次性 `atomic_write` 中文并 `continue`。
3. 否则跑现有修复链，但修复链的“内置来源”改为旧英文 fixture（新增 `legacy_bundled_prompt()`，`builtin_migrations` 的 `bundled_prompt()` 调用点改用它），让英文副本先在英文谱系内收敛到当前英文。
4. 修复结果若等于旧英文 fixture → 再翻译成中文；否则按现有行为写回修复结果，保持英文、按用户任务处理。

这样英文修复语义不变、不会把中文片段注入英文文档，也不会出现“两次启动才翻译”的窗口。

**已知限制（与今天行为一致，不是本轮新增回归）**：
- 迁移按整文件逐字比较。只改过 `schedule` 等 frontmatter、但正文仍是旧英文的副本不会命中 ②/④，会保持英文并计为用户任务。
- 通过详情页暂停内置任务走 `set_local_override()`，不改 `pipe.md`，所以“我把它关掉了”不会破坏逐字匹配，仍会正常翻译。
- 修复链无法收敛的更老英文副本同样保持英文并计为用户任务。

验收必须记录这些边界，不能声称“所有旧副本都会被翻译”。

**翻译范围**：只翻 `BUNDLED_BUILTIN_PIPES` 的 21 条。`assets/pipes/` 下共有 22 个 `pipe.md`（多出 `ai-prompt-journal`，不在常量里，`crates/screenpipe-semantic/evals/pipes/cases.json` 按 pipe 名引用它），另有 `workflow-discovery/legacy-v1.md`、`legacy-before-notifications.md` 与 `legacy-workflow-prompts/**` 被 `builtin_migrations.rs` 用 `include_str!` 当作迁移锚点。翻译这些会让迁移链在编译期之外静默失效。

**幂等短路的位置**：`migrate_staged_workflow_prompt` 与 `replace_prompt_body_when_hash_matches` 都以“body 等于 replacement 就返回 None”做幂等。replacement 换成旧英文 fixture 后，已翻译的中文副本不再命中这个短路——所以 ①（等于当前中文内容 → 跳过）必须在调用修复链之前完成，不能在修复链内部补中文判断。

**Evidence**: `is_bundled_builtin_pipe`、`install_builtin_pipes`、`install_bundled_pipe`、`migrate_builtin_pipe_text`、`migrate_staged_workflow_prompt`、`replace_prompt_body_when_hash_matches`、`ensure_pipe_write_allowed`；`bundled_prompt()` 36 个调用点全部在 `builtin_migrations.rs`；启动顺序 `install_builtin_pipes()` → `load_pipes()` 在 `server_core.rs` 与 `screenpipe-engine.rs` 均可核对。

## 6. 启动顺序：迁移放在 `install_builtin_pipes()`

**Decision**: 旧英文迁移放在现有 `install_builtin_pipes()` 内，不新增启动钩子。

**Rationale**:
- App 的 `server_core.rs` 与 standalone 的 `screenpipe-engine.rs` 都在 `load_pipes()` 前调用 `install_builtin_pipes()`；把迁移放在这里可以保证扫描前完成。
- 该函数已经负责“缺失则安装、已存在则只做已知修复”，是内置任务生命周期的唯一入口；另开迁移函数会增加调用点漂移。

**Alternatives considered**:
- 在 `load_pipes()` 内迁移：会被重载路径反复调用，且把迁移与读取耦合，否决。
- 在 Tauri 启动命令里迁移：standalone/engine 路径不会执行，否决。

## 7. 翻译令牌守卫：Vitest，比较令牌集合

**Decision**: 在 `apps/screenpipe-app-tauri/scripts/i18n/__tests__/builtin-pipe-tokens.test.ts` 用 Vitest 读取当前 21 条资产与旧英文 fixture，提取机器令牌集合并比较。允许自然语言、标题、输出标题变化；不要求整段代码块逐字不变。

**Rationale**:
- core 的 `regex` 是可选依赖，为一个测试启用它不划算；Vitest/Node 已有正则与文件读取能力。
- 令牌集合比全文 diff 更贴近 FR-011：只冻结 API 路径、HTTP 方法、JSON 键、CLI 命令、`Api(...)`、frontmatter 键、`kind` 取值。
- 旧英文 fixture 已为迁移保留，可直接作为基线，不需要再存一份快照。

**已有英文断言的处置**：`crates/screenpipe-core/src/pipes/mod.rs` 的 `explicit_install_migrates_existing_meeting_speaker_rules_end_to_end` 从 `BUNDLED_BUILTIN_PIPES` 切片 `step 2d — give every distinct speaker` 等英文锚点来构造旧副本；`apps/screenpipe-app-tauri/lib/automation-pipe-evals.test.ts` 对 `automate-my-work/pipe.md` 有大量英文 `toContain`。资产翻译后这些断言必然失败。处置：锚点改从 `LEGACY_BUNDLED_BUILTIN_PIPES` 取；对当前中文资产只断言机器令牌与关键结构字段，不删除测试意图。

**Alternatives considered**:
- Rust 测试内嵌全文比较：会把自然语言和输出标题也冻结，违背“允许翻译”的要求，否决。
- 只做人工审阅：无法防止后续改动漏掉令牌，否决。
- 引入第三方 markdown/token 解析器：新增依赖且过度，否决。

## 8. Agent 预选：`chatDefaultAgentId`，不硬编码 Bob

**Decision**: 表单的初始 Agent 取设置里的显式默认对话 Agent `settings.chatDefaultAgentId`。只有该 ID 能解析到一个存在的非 ACP `AIAgent` 时才预选；缺失、显式 `null`、找不到或属于 ACP 时留空。`AgentsSelector` 使用受控模式 `controlledAgentId` / `onControlledSelect`，`agentFilter` 排除 ACP，`allowNone`，非「可执行」仍可选。

**已核对的种子值**：`makeDefaultAgents()` 的 Bob 是 `id: "local-ai"`、`displayName: "Bob"`、`defaultAgent: true`；`DEFAULT_SETTINGS.chatDefaultAgentId` 也是 `"local-ai"`。因此默认安装会预选 `local-ai`。用户实际设置可能已改成别的 ID 或显式 `null`，代码不假设它等于 `local-ai`。

**Rationale**:
- 设置里有两个不同概念：`defaultAgent` 是后台任务读取的默认标记；`chatDefaultAgentId` 是显式的默认对话智能体。用户当前指定的 Bob 属于后者，不能混用。
- 不按显示名匹配，也不硬编码猜测的 ID；测试用合成 Agent（例如 `bob-test`）验证预选规则，实际 `chatDefaultAgentId` 绑定作为本机验收项。
- 受控模式避免 `AgentsSelector` 在未受控时回退到 `defaultAgent` 或第一个 Agent。

**Alternatives considered**:
- 硬编码 `"Bob"` 或猜测 ID：用户改名/换 ID 就失效，且可能选错，否决。
- 用 `defaultAgent: true`：那是后台任务默认值，与用户指定的对话 Agent 不是同一字段，否决。
- 无条件选 `aiAgents[0]`：会把 ACP 或用户未选的 Agent 带进来，否决。

**Local acceptance**: 已安装 App 中确认 `chatDefaultAgentId` 仍指向一个存在且非 ACP 的 Agent（当前用户指向 Bob）；若否则按规格留空并在验收记录中标明“当前用户未设置可用的默认对话 Agent”，不把未验证写成已验证。

## 9. 触发时机：复用 `PipeTriggerPicker` 的草稿模式

**Decision**: 给 `PipeTriggerPicker` 增加可选 `onTriggerChange?: (trigger: Trigger | undefined) => void`。存在该回调时，事件保存只更新父级本地草稿，不调用 `applyOptimistic`、不 POST；不存在时保持详情页现有持久化行为。日程继续通过 `PipeScheduleBuilder` 与 `onSaveSchedule` 更新本地草稿。

**Rationale**:
- 新建时任务目录尚不存在，原选择器会向 `/pipes/<name>/config` POST，必然失败。
- 复制一份选择器会引入第二套触发器 UI 和持久化逻辑，容易漂移。
- 一个可选回调把“持久化”和“编辑草稿”分开，详情页调用方不需要改行为。

**Alternatives considered**:
- 在新建表单里只做简化 cron 输入：丢失事件触发、连接源和现有 UI，否决。
- 先创建空任务再打开详情页选择器：用户会看到一个未完成的启用任务，且多一次写入，否决。

## 10. 通知：意愿与权限分开

**Decision**: 新建表单的「完成后通知我」只控制正文是否追加一行通知请求；未勾选不写任何 `permissions` 规则。详情页现有 `toggleNotificationInContent` 与 `Api(POST /notify)` deny 规则保持权威。

**Rationale**:
- 未勾选不等于拒绝：默认权限仍允许 `POST /notify`，这是已接受的边界；写 deny 会改变权限模型，超出表单意愿。
- 勾选也不改权限；它只是给 Agent 的任务说明。
- 通知行使用当前实例的实际 `apiBase`，不硬编码 `localhost:3030`。

**Alternatives considered**:
- 勾选时写 allow 规则：默认已允许，重复且可能覆盖用户自定义规则，否决。
- 未勾选时写 deny 规则：把“没选”误当成“禁止”，否决。

## 11. API 地址、Chat 预填与写回

**Decision**: 所有新建/优化上下文使用调用方已有的 `apiBase`（`pipes-section.tsx` 的 `apiBase`，来自 `getApiBaseUrl()` 或选中的远程设备），不硬编码端口。AI 写回使用 `POST /pipes/:name/config` 的 `raw_content`；启用走现有启用路径并核对 `load_local_overrides`。

**Rationale**:
- 当前实例可能是远程设备或非 3030 端口；硬编码会让 Agent 写错实例。
- Chat 预填把 `displayLabel` 作为可见摘要，完整 `context` 可能不在界面逐字展示；不能把“上下文已发送”写成“用户能完整看到”。
- 直接编辑 `pipe.md` 后的重载行为尚未确认；配置接口是现有写回路径，行为更可控。

**Alternatives considered**:
- 让 Agent 直接编辑文件：可能绕过内存重载与本机覆盖，否决（保留为调试手段，不作为产品路径）。
- 只传 `pipeName` 让 Agent 自己读配置：现有 Optimize 的缺口正是信息不足，否决。

## 12. 共享 authoring 模块与切片顺序

**Decision**: 新建 `lib/pipes/authoring-prompt.ts`，只保存中文知识；创建/优化/定时弹窗各自拼动作尾部。三个切片按 ① → ② → ③ 顺序集成，因为都改 `pipes-section.tsx` 或 `PipeConfig`。

**Rationale**:
- 当前 `PIPE_CREATION_PROMPT` 与 `schedule-prompt-dialog.tsx` 的 `PIPE_CONTEXT` 是两份活副本，Optimize 是第三份英文正文；三处容易漂移。
- 知识模块不含“创建/安装/启用”，避免把 Chat 定时弹窗的动作错误地用于“编辑已有任务”的 AI 路径。
- 同一文件/共享类型的改动不标成可并行，符合项目对 worktree 和提交边界的约定。

**Alternatives considered**:
- 保留两份并同步维护：已经漂移，否决。
- 做一个运行时 prompt 模板引擎：当前只有三个调用点，过度，否决。
- 三个切片并行：`pipes-section.tsx` 与 `PipeConfig` 冲突，否决。

**Evidence**: `PIPE_CREATION_PROMPT`、`PIPE_CONTEXT`、`buildOptimizePrompt`、`startPipeGeneration`、`creating` 详情面板；`yaml@^2.8.1` 已在前端依赖中。

## 13. 未决事项的处置

| 规格待定项 | 研究结论 | 处置 |
|---|---|---|
| 预选 Agent 的稳定 ID | 使用 `chatDefaultAgentId`；不硬编码 | 合成 Agent 自动化测试；实际绑定列本机验收，未验证则标 blocked |
| 当前实例 API 地址 | `apiBase` 由调用方传入，可能来自远程设备 | 所有上下文与通知行使用实际 `apiBase` |
| 直接编辑 `pipe.md` 后是否重载 | 未确认 | AI 写回优先 config API；文件编辑只作为调试路径 |
| 旧英文迁移映射 | 21 条逐字 fixture 已确定 | 迁移测试覆盖未编辑/已编辑/tombstone/写失败 |
| 静态守卫的边界 | 只冻结机器令牌，不冻结自然语言 | Vitest 令牌集合测试 + 人工审阅；不声称运行验证 |
