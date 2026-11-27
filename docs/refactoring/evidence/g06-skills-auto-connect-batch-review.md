<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G06 批次二十六：原生 skills 与 AI 工具自动连接职责复核

基线：当前计划分支 HEAD `2c7597cdcc3024b960622f5594930e293a3c4bc0`；产品树 `Master-2@8b303bf5f29833ea83ccabded2f23e56f2344635`（仅比 `e81e5e300` 多 048 docs/queue 勘误，产品代码不变）。C073 路径由 `git hash-object` 与 `git ls-tree Master-2` 核对：queue `current.blob` 等于工作树与 `Master-2`，`drift` 为 `unchanged`。结论为 **C073 reviewed + refactor**，已写出有界切片计划。本次是静态结构复核，未运行 Cargo、Tauri、App、绑定生成、文件系统或任何真实 AI 工具配置；候选 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`apps/screenpipe-app-tauri/src-tauri/src/skills.rs` 1387 行（生产 1021 行 + 测试 366 行，14 个 `#[test]`/`#[tokio::test]`）。
- 核对 caller：`src-tauri/src/main.rs:179` 的 `mod skills;` 与 `:1357` 的 `skills::connect_detected_ai_tools_in_background(&local_api_config)`；`src-tauri/src/grokbot.rs:82/121/267/270` 对 `crate::skills::ai_tool_auto_connect_opt_out_dir` 与 `crate::skills::set_ai_tool_auto_connect_opt_out_in` 的引用；`lib/first-run/agent-handoff.ts:9` 的路径注释；`lib/utils/tauri.ts` 中 10 个 skills 命令绑定。
- 核对命令收集机制：`Cargo.toml:23` 的 `tauri-helper` git 依赖（rev `e25ff1d2c5026189305a0251a1e06788efe1d2b3`）；本地 checkout 源码 `src/lib.rs` 的 `collect_rs_files` 递归扫描 `src/`、`sort_by_fn_name` 排序并去重，命令路径由 `module_path + fn_name` 组成。先例：`commands/starred_sessions.rs`、`window/capture_protection.rs`、`calendar/reminders.rs` 都在嵌套模块中声明 `#[tauri::command]`。
- 核对引擎边界：`crates/screenpipe-engine/src/cli/agent.rs:798-803` 的 `DesktopAgentReconciler::reconcile`、`:1322` 的 `resolve_config_path`、`:1485` 的 `install_skills`、`:1508` 的 `remove_skills`；app 侧只做 Tauri 宿主、本地 store 与注册表下载。
- 测试按簇静态计数：AI 工具自动连接 5 项（4 tokio + 1 sync），skills store/registry 9 项；未运行。
- 没有修改产品代码、依赖、配置或测试；没有启动 App、Tauri、Cargo、绑定生成或真实 agent 配置写入。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C073 `apps/screenpipe-app-tauri/src-tauri/src/skills.rs` — reviewed + refactor

**Interface 与调用方**

- 对外 Tauri 命令（10 个）：`resolve_ai_tool_config_path`（`:308`）、`install_external_agent_skills`（`:319`）、`remove_external_agent_skills`（`:345`）、`scan_device_skills`（`:553`）、`list_imported_skills`（`:587`）、`import_skill`（`:636`）、`remove_imported_skill`（`:663`）、`fetch_skills_registry`（`:736`）、`install_registry_skill`（`:942`）、`set_ai_tool_auto_connect_opt_out`（`:108`）。
- crate 内公共面：`AI_TOOL_CHECK_INTERVAL`（`:27`，pub(crate)）、`ai_tool_auto_connect_opt_out_dir`（`:54`，pub(crate)）、`set_ai_tool_auto_connect_opt_out_in`（`:66`，pub(crate)）、`connect_detected_ai_tools_in_background`（`:175`，pub）。数据结构 `DeviceSkill`（`:283`）、`ImportedSkill`（`:298`）、`RegistrySkill`（`:370`）。
- 生产 caller：`main.rs:1357` 启动后台自动连接；`grokbot.rs:82` 读 opt-out 目录、`:121` 写 Grok Bot 的 opt-out 标记（测试 `:267/270` 复用）；`lib/utils/tauri.ts` 是 10 个命令的生成绑定，UI 经 `lib/ai-tools-mcp.ts`、`lib/external-agent-skills.ts`、`components/settings/skills-browser.tsx`、`lib/skills-registry.ts` 调用。
- 引擎侧：`screenpipe_engine::cli::agent::{DesktopAgentReconciler, resolve_config_path, install_skills, remove_skills}` 拥有实际配置发现、MCP/skills 写入与符号链接解析；本文件不重复实现这些。
- 测试：14 项。自动连接簇 5 项（`ai_tool_poll_connects_later_installs_and_honors_disconnect`、`ai_tool_setup_waits_for_effective_lan_auth_key`、`grokbot_network_work_does_not_block_other_ai_tool_choices`、`ai_tool_auto_connect_opt_out_is_per_target_and_reversible`、`explicit_opt_out_waits_for_in_flight_reconciliation`）；skills 簇 9 项（`skill_key`、frontmatter、bundled registry、坏条目、repo/ref/subpath 校验、safe_join、legacy team metadata、reserved names）。无 ignored、无平台门控。静态计数未运行。

**职责与关键不变量**

- 文件实际包含两个互不依赖的 job。**AI 工具自动连接**（`:27-271` + 5 项测试）：15 个目标的白名单、opt-out 标记持久化、60s 后台 reconciler、API key 等待、启动重试与 e2e/dev 隔离；它只调用引擎 reconciler 与 `crate::{pi, store, dev_isolation, grokbot}`，不触碰 skills store。**Skills store/registry**（`:273-1020` + 9 项测试）：`<data_dir>/skills` 的扫描/导入/列表/删除、frontmatter 解析、保留名保护、内置与远程注册表、GitHub tree/raw 下载、校验与 staging 原子换入。
- 两边没有共享 helper：`skill_key`、`parse_skill_frontmatter`、`RESERVED_SKILL_NAMES`、`skills_store_dir` 只被 skills 簇使用；自动连接簇不需要它们。模块文档只描述“Agent skills importer”，未描述前 271 行的实际职责。
- 自动连接合同：`AI_TOOL_AUTO_CONNECT_TARGETS` 是 15 个受支持的 target；`ai_tool_auto_connect_opt_outs_in` 只把白名单内的标记文件视为 opt-out；opt-out 目录是 `<data_dir>/ai-tool-auto-connect-opt-outs-v1`。后台循环每次尝试都在 `AI_TOOL_AUTO_CONNECT_LOCK` 下读取标记再调用 reconciler，使 Settings 断开与旧修复之间存在顺序屏障。失败时最多 3 次、间隔 2s/4s 的启动重试，之后固定 60s 扫描；成功或失败都不并发重入。`api_auth` 开启时无限等待进程级 API key，刻意没有墙钟期限；关闭时立即返回 None。e2e 构建只认 `SCREENPIPE_E2E_AI_TOOLS_HOME`/`SCREENPIPE_E2E_BUN_PATH`；非 e2e 构建优先 `dev_isolation::AI_TOOLS_HOME_ENV`，否则用真实 home。
- Grok Bot 合同：`set_ai_tool_auto_connect_opt_out_serialized_in` 对 `grokbot` 使用 `GROKBOT_CONNECTION_LOCK`，其他 target 使用 `AI_TOOL_AUTO_CONNECT_LOCK`；`grokbot.rs` 同时读取同一 opt-out 目录与自有的 `grokbot-last-connected` 标记。因此 app 侧存在 `grokbot -> skills` 与 `skills -> grokbot` 的双向模块引用，今天即可编译，本次不重排。
- Skills store 合同：`skill_key` 小写化、非 `[a-z0-9_-]` 折叠为 `-`、去首尾 `-`；`RESERVED_SKILL_NAMES` 三个内置名在本地导入与注册表安装两条路径都被拒绝；本地导入先校验 `SKILL.md` 与目录，再整目录替换；删除同时清理 `pi-chat/.pi/skills/<key>` 的活动副本。注册表合同：离线 bundle + 4s 远程超时回退；`owner/repo`、ref、subpath 三段校验；tree 递归一次枚举、raw 逐个下载；最多 300 文件、单文件 10 MiB、总计 40 MiB；下载到 `store/.<key>.tmp-<pid>` 后 rename 原子换入。
- 外部 agent 内置 skills：`install_external_agent_skills` 只接受 6 个 target 并映射到 `claude-code`，与 15 项自动连接白名单不同；这两个集合的差异是既有产品合同，不在本项统一。

**Depth / deletion test**

- 删除自动连接簇，App 启动不再自动修复已检测 AI 工具的 MCP/skills 配置，Settings 的断开选择失去持久化，`main.rs` 与 `grokbot.rs` 的 caller 断裂；它已有两个真实消费方与 5 项测试，不是假设的 seam。删除 skills store/registry 簇，设备扫描、导入、删除、内置注册表与 GitHub 安装会推回前端或引擎，store 所有权也会分叉。
- 两簇的 Interface 都不小，但各自深：自动连接对外只需 2 个 crate 内函数 + 1 个 Tauri 命令，内部包含锁顺序、重试、key 等待与 e2e 隔离；skills 簇的 10 个命令共享一个 store 与一套校验。当前问题不是“文件太长”，而是两个不相关 job 共处一文件、模块名只描述其中一个。把自动连接实现搬入 `skills/auto_connect.rs`、在父模块保留 re-export，是 Locality 收益，不新增抽象、不改命令名或调用方；skills store 与 registry 共享 `skill_key`/frontmatter/store，继续同文件，不按行数再拆。

**切片计划（planned，尚未实施）**

- 新建 `apps/screenpipe-app-tauri/src-tauri/src/skills/auto_connect.rs`，移动 `skills.rs:27-271` 的自动连接簇与 `:1026-1208` 的 5 项测试，以及它们独占的 import（`BTreeSet`、`once_cell::sync::Lazy`）。
- `skills.rs` 增加 `pub(crate) mod auto_connect;`，并保留旧路径的显式 re-export：`pub use auto_connect::connect_detected_ai_tools_in_background;` 与 `pub(crate) use auto_connect::{ai_tool_auto_connect_opt_out_dir, set_ai_tool_auto_connect_opt_out_in};`。`main.rs:1357`、`grokbot.rs:82/121/267/270` 不改。
- `skills.rs` 保留 `RESERVED_SKILL_NAMES` 起的 store/registry 全部代码与 9 项测试；`#[cfg(test)] pub(crate) mod tests` 仍在父模块。
- 非目标：不改命令名、签名、TS 绑定、`skills-registry.json`、`skill_key`/frontmatter/保留名、注册表限额、GitHub URL、外部 agent skills 三个命令、引擎 `cli::agent`、`grokbot.rs` 行为；不把 store 与 registry 再拆；不保留 `skills::auto_connect` 之外的兼容转发。
- 验收前置（由接手 Agent 实跑）：`bun run test:tauri skills::auto_connect::tests`（5 项）与 `bun run test:tauri skills::tests`（9 项）；`bun run bindings:check`；命令集合对比 `rg -o 'TAURI_INVOKE\("[a-z_]+"' lib/utils/tauri.ts | sort` 前后一致；`rg` 旧符号审计；`git diff --check`；`git status --porcelain` 只应有 `skills.rs` 与 `skills/auto_connect.rs`。原生测试可能改写 `src-tauri/gen/schemas/`，只还原这部分生成噪声。
- 停止条件：需要改命令名/签名或绑定，需要把内部 helper 暴露成新 pub 面，命令集合或测试筛选变化，或出现任何非纯搬运行为 diff；任一出现即退回 keep 或缩小切片。

**Behavior clues（不在本项修复）**

- C073-B1：一个文件混有两个不相关 job；模块文档“Agent skills importer”只覆盖 `:273-1020`，前 271 行是 AI 工具自动连接。按 job 拆分成立，但不能据此按行数拆 skills store 与 registry。
- C073-B2：`skills.rs` 与 `grokbot.rs` 今天互相引用（`skills -> grokbot::GROKBOT_CONNECTION_LOCK`，`grokbot -> skills` 的 opt-out 函数）；Rust 允许模块环，搬移保持该结构，不要顺手解耦。
- C073-B3：Grok Bot 的 opt-out 写使用 `GROKBOT_CONNECTION_LOCK`，其他 target 使用 `AI_TOOL_AUTO_CONNECT_LOCK`；`grokbot_network_work_...` 测试固定了“Grok Bot 的网络工作不阻塞其他 AI 工具选择”。
- C073-B4：后台循环用 `std::mem::take` 把 reconciler 状态搬进 blocking 任务再搬回；失败重试为 2s/4s 两次，之后固定 60s，不追赶休眠期间错过的 tick。
- C073-B5：`wait_for_background_api_key` 在 `api_auth` 开启时无限轮询（1s），刻意没有墙钟期限；测试用 3s timeout 验证它能在第二次尝试恢复。
- C073-B6：e2e 构建与 dev 隔离分别通过 `SCREENPIPE_E2E_AI_TOOLS_HOME`/`SCREENPIPE_E2E_BUN_PATH` 与 `dev_isolation::AI_TOOLS_HOME_ENV` 指向假 home；普通 release 仍写真实 home。搬移不得改变这些 cfg/环境分支。
- C073-B7：`connect_detected_ai_tools_in_background` 在没有 home 或 bundled Bun 时只记录并返回，不阻塞启动；Grok Bot 因需要显式凭据访问，不在普通自动连接目标内。
- C073-B8：tauri-helper 递归扫描 `src/` 并按函数名排序去重，嵌套模块命令已有多个先例；因此把 `set_ai_tool_auto_connect_opt_out` 搬入 `skills::auto_connect` 预期不改变命令集合或绑定顺序。本项只读了依赖源码，未运行生成。
- C073-B9：父模块测试模块是 `pub(crate) mod tests`，没有外部引用；搬走 5 项后 `bun run test:tauri skills::tests` 只命中剩余 9 项，必须同时跑 `skills::auto_connect::tests`，不能把单个过滤结果当全量。
- C073-B10：`resolve_ai_tool_config_path`、`install_external_agent_skills`、`remove_external_agent_skills` 留在 skills.rs；它们负责把内置 skills 写进外部 agent，是 C039 `ai-tools-mcp.ts` 的依赖面，搬入自动连接簇会扩大切片且改变归属。
- C073-B11：`docs/retirement-audit-2026-11-22.md:107` 引用的 `skills.rs:1054`/`:175-205` 是旧布局行号；搬移后这些行号不再对应，历史审计不重写，REMAINING-WORK 的删除仍是历史计划。
- C073-B12：14 项测试只覆盖纯函数、临时目录与 mock reconciler，不启动真实 App、Tauri、GitHub 或真实 agent 配置；自动连接 Tauri 命令 wrapper 本身也没有直接测试。搬运后仍需同样的 not-run 记账。

**风险与下一步**

- 未运行 Cargo/Tauri/绑定生成/真实 agent 配置写入；命令收集机制只通过依赖源码与既有嵌套模块先例核对，`bindings:check` 与两簇测试筛选必须由实施者实跑。14 项测试为静态计数，acceptance 仍 not-run。
- 搬移可能漏 import、改变测试模块路径或触碰 `src-tauri/gen/schemas/` 生成噪声；`skills::tests` 与 `skills::auto_connect::tests` 必须分别计数。B1..B12 不在本项顺手修；接收 Agent 从最新 `Master-2` 建独立 worktree，若出现非纯搬运 diff 或需要改公开面即退回 keep。
