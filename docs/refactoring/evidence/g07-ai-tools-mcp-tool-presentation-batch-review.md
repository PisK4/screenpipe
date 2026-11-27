<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G07 批次二十四：本地 AI 工具 MCP 连接矩阵与聊天工具呈现职责复核

基线：当前计划分支 HEAD `1d0dcddc8f4d7546abf5c0c4930740e3d8b92a1f`；产品树 `Master-2@8b303bf5f29833ea83ccabded2f23e56f2344635`（仅比 `e81e5e300` 多 048 docs/queue 勘误，产品代码不变）。两个路径由 `git hash-object` 与 `git ls-tree Master-2` 逐个核对：C039/C042 的 queue `current.blob` 均等于工作树与 `Master-2`，`drift` 均为 `unchanged`。结论为 **C039 / C042 reviewed + keep**。本次是静态结构复核，未运行 Vitest、React、Tauri、真实文件系统、Skills 安装、Grok Bot、ACP、网络或 App；两个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`apps/screenpipe-app-tauri/lib/ai-tools-mcp.ts` 1170 行（52 个测试声明：42 个 `it` + 10 个 `it.each`，展开 76 个用例）、`apps/screenpipe-app-tauri/lib/chat/tool-presentation.ts` 1130 行（60 项直接测试 + 3 项 activity summary 测试）。
- C039 另核对 `components/settings/ai-tools-card.tsx:37`、`components/settings/connections-section.tsx:69/80`、`components/settings/perplexity-setup.tsx:9`、`lib/first-run/use-agent-handoff.ts:9`、`lib/first-run/agent-handoff.ts:31`、`components/first-run/agent-handoff-picker.tsx:11`；测试 `lib/__tests__/ai-tools-mcp.test.ts`（内存 fs、`node:path` posix/win32、skills/tauri 命令 mock）；`use-agent-handoff.test.ts:28` 与 `ai-tools-card.test.tsx:45` 是 `vi.mock` 该模块，不计直接覆盖。文件头声明的原生侧入口为 `crates/screenpipe-engine/src/cli/agent.rs`，Tauri 配置路径/symlink 解析在 `src-tauri/src/skills.rs:308`。
- C042 另核对 `components/chat/standalone/message-content.tsx:30-34/40-47`、`components/chat/standalone/chat-message-list.tsx:33`、`lib/workflows/run-activity.ts:6`、`components/chat/standalone/activity-icon.tsx:29`；测试 `lib/chat/__tests__/tool-presentation.test.ts` 60 项与 `lib/chat/__tests__/activity-summary.test.ts` 3 项（仅覆盖 `summarizeToolActivities`/`toolActivityFileName`，不算 `presentToolActivity` 覆盖）。
- caller 用根目录 `rg` 核对 App 与测试；测试数量只证明覆盖意图，不证明当前通过。
- 没有修改产品代码、依赖、配置或测试；没有启动 App、Tauri、Vitest、React、真实文件系统、Skills 安装、Grok Bot、ACP 或网络。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C039 `apps/screenpipe-app-tauri/lib/ai-tools-mcp.ts` — reviewed + keep

**Interface 与调用方**

- 工具矩阵与检测：`CONNECT_ALL_TOOL_IDS`（`:42`）、`ConnectAllToolId`（`:59`）、`CONNECT_ALL_TOOL_NAMES`（`:61`）、`detectAiTools`（`:88`）、`isPerplexityDetected`（`:859`）。15 个 id：claude、claude-code、codex、cursor、gemini、openclaw、hermes、runner、windsurf、vscode、opencode、antigravity、cline、kiro、grokbot。
- MCP 命令：`buildMcpConfig`（`:165`）、`buildPerplexitySetupCommand`（`:869`）；私有 `resolveLocalApiKeyForMcp`（`:143`）。
- 安全配置 IO：`MAX_CONFIG_BACKUPS=2`（`:200`）、`resolveConfigPath`（`:202`）、`readConfigText`（`:213`）、`readJsonConfigStrict`（`:229`）、`backupConfigIfExists`（`:250`）、`writeConfigAtomic`（`:274`）、`replaceConfig`（`:292`）、`writeJsonConfig`（`:298`）；私有 `screenpipeServerKey`/`getScreenpipeServer`/`setScreenpipeServer`/`removeScreenpipeFromJsonConfig`（`:302-334`）。
- 各客户端 Adapter（路径/安装/卸载/已装检测）：Claude Desktop（`:338-420`）、Codex TOML（`buildCodexMcpToml:385`、`removeCodexMcpConfig:432`）、OpenClaw JSON5（`:450-519`）、Hermes YAML（`:524-578`）、VS Code JSONC（`:581-645`）、OpenCode 三层（`:649-726`）、Windsurf（`:732-755`）、Runner（`:762-785`）、Gemini（`:791-814`）、本地 JSON 三工具 antigravity/cline/kiro（`:818-857`）。
- 事务编排与结果：`SKILLS_TARGET`（`:881`）、`INSTALL_MCP`（`:891`）、`UNINSTALL_MCP`（`:908`）、`connectAiTool`（`:937`）、`disconnectAiTool`（`:970`）、`AiToolOperationFailure`/`AiToolOperationResult`（`:995`/`:1000`）、`connectAiToolTargets`（`:1010`）、`disconnectAiToolTargets`（`:1038`）。
- UI 错误与健康检查：`FriendlyToolError`（`:1060`）、`tildify`（`:1069`）、`friendlyToolError`（`:1073`）、`isToolConfigHealthy`（`:1111`）。
- 生产 caller：`components/settings/ai-tools-card.tsx:37` 导入各 `is*Installed`、`friendlyToolError`、`CONNECT_ALL_TOOL_NAMES` 与 `connectAiToolTargets`/`disconnectAiToolTargets`；`components/settings/connections-section.tsx:69/80` 导入连接/断开编排、`detectAiTools`、`installClaudeMcp`、`buildMcpConfig`、`buildCodexMcpToml` 与错误映射；`components/settings/perplexity-setup.tsx:9` 只调用 `buildPerplexitySetupCommand`；first-run 只消费 `ConnectAllToolId` 与 `detectAiTools`（`use-agent-handoff.ts:9`）。
- 测试：`lib/__tests__/ai-tools-mcp.test.ts` 829 行，52 个测试声明（42 个 `it` + 10 个 `it.each`），参数化展开后 76 个用例。分组：safe config IO 8 个普通 + 2 组参数化（3+2）；OpenClaw 3 个普通 + 1 组参数化（5）；Hermes 5 个普通 + 1 组参数化（4）；Runner 2；Claude Code 3；Gemini 2；friendlyToolError 2；transactional 4 + 1 组参数化（2）；Grok Bot 2；VS Code 2 + 1 组参数化（5）；OpenCode 5 + 1 组参数化（4）；additional local AI apps 4 个普通 + 3 组参数化（各 3）。文件用内存 fs 与 `node:path` posix/win32 模拟 Tauri，skills 与 tauri commands 是 mock。静态计数未运行。

**职责与关键不变量**

- 单一 job：Settings 侧“显式连接/断开本地 AI 工具 MCP”的连接矩阵。它把 15 个客户端的配置文件格式差异收敛到同一套安全 IO 与事务编排；原生启动 reconciliation 在 `cli/agent.rs`，本文件不拥有它。
- 安全 IO 合同：缺失文件 = 全新配置（`{}`/空文本），存在但无效 = 抛错且不写入，存在但不可读 = 抛错而不是当空；每次修改前先做带时间戳的备份，写入走同目录 `.tmp` + rename，模式 `0o600`；`resolveConfigPath` 在读写前解析 symlink，避免把符号链接替换成普通文件。
- 备份合同：每个配置文件最多保留 2 个 `.screenpipe-backup-*`，清理是 best-effort；备份失败会中止本次修改，不修改无法备份的配置。
- 服务项合同：screenpipe 键大小写不敏感地识别与归一；安装时删除所有大小写变体后只写一个 `screenpipe`；删除只删该键，保留其他 server 与用户设置。
- 格式合同：Claude/Cursor/Windsurf/Runner/Gemini/本地 JSON 走严格 JSON；Codex 用 TOML 表（`[mcp_servers.screenpipe]` + env 子表）；OpenClaw 用 JSON5 的 `mcp.servers` 并迁移 legacy `mcpServers`；Hermes 用 YAML document tree 保留注释；VS Code/OpenCode 用 `jsonc-parser` 的 `modify`/`applyEdits` 保留 JSONC、其他 server 与用户选项。
- OpenCode 合同：全局配置按 `opencode.jsonc` → `opencode.json` → `config.json` 优先级识别，安装写首个存在文件（否则 jsonc），断开遍历三层；写入前移除旧 remote/standard 字段（url/headers/oauth/args/env/transport），保留 timeout/cwd 等本地选项。
- 事务合同：连接先 `setAiToolAutoConnectOptOut(id,false)` 再装 skills、最后写 MCP；MCP 失败时回滚 skills（回滚失败只 warn）并抛原错；断开先持久化 opt-out=true，再删 MCP（错误保留），继续删 skills（失败只 warn），最后重抛 MCP 错误。批量操作去重 target，单工具失败不阻断其他工具；Claude Desktop/Claude Code 共享 skills 目录，一方成功一方失败时恢复共享 skills。
- MCP 命令合同：优先桌面内置 `bun x screenpipe-mcp@latest`，`bunCheck` 不可用时回退 `npx -y screenpipe-mcp@latest` 并 `console.warn`；`forceNpx` 供复制粘贴配置。`resolveLocalApiKeyForMcp` 在 auth 开启时最多重试一次（固定 1500ms），仍无 key 就显式失败，绝不写 keyless 的坏配置；`auth_enabled === false` 才允许 keyless。
- 错误映射合同：`friendlyToolError` 依赖 IO/密钥层抛出的原始消息子串（`not valid JSON`/`not valid YAML`、`could not read`、`mcp_servers block`、`local API key isn't available`、`unsupported platform`），`path` 保持绝对路径供“打开文件”，展示时 `~` 化；未知错误回退为 `~` 化原文。这是字符串契约，不是类型契约。
- 健康检查合同：缺失配置视为健康（首次安装可写），无效配置返回 false；当前实现覆盖全部 15 个 id 的格式预检。

**Depth / deletion test**

- 删除该 Module 会把 15 种配置格式、备份/原子写/symlink 解析、skills 回滚、批量隔离与用户可见错误映射推回 `ai-tools-card.tsx`/`connections-section.tsx`；这些调用点共享同一份 `McpCommand` 与 `ConnectAllToolId` 词汇，分散后每个面板都要重新实现“拒绝坏配置 + 备份 + 原子写”的安全边界。
- `friendlyToolError` 与被它映射的 IO/密钥错误当前在同一 Module 内：错误文案的生产与消费只跨函数，不跨文件。先拆文件会把这条字符串契约变成跨 Module 契约，locality 变差；若将来要拆，第一步应是把错误文案升级为带 code 的错误类型，而不是按行数切文件。现有 15 个 Adapter 都依赖同一组私有 IO helper，单独拆出会迫使公开内部 helper 或复制安全逻辑；safe IO 当前没有第二个 consumer，按“一个 adapter 是假 seam”不引入抽象。接口宽是因为产品矩阵有 15 个工具，不是多个不相关 job。

**Behavior clues（不在本项修复）**

- C039-B1：`backupConfigIfExists` 用 `configPath.split("/")` 取文件名；Windows 解析后的路径使用 `\`，`base` 会是整条路径，`startsWith` 前缀过滤不到备份文件名，因此 Windows 上超过 2 个的备份不会被清理。POSIX 路径正常；不要据此宣称跨平台备份轮转已验证。
- C039-B2：`isToolConfigHealthy` 全仓只有测试调用，生产 caller 为零；文件文档说它是 onboarding connect-all 的预检。按 C156-B6 先例，记录为“当前无生产 caller”，不删不改，也不当作已接线的首启证据。
- C039-B3：OpenClaw 读取用 `JSON5.parse`，写入走 `writeJsonConfig` 的 `JSON.stringify`，安装/断开会重排并丢失 JSON5 注释与格式；Hermes（YAML doc）与 VS Code/OpenCode（`jsonc-parser`）才保留注释。不要因为“OpenClaw 是 JSON5”就假定写入保真。
- C039-B4：`uninstallOpenclawMcp` 会先把 legacy `mcpServers` 迁移进 `mcp.servers` 再删 screenpipe，断开可能产生迁移副作用并留下空 `mcp`/`mcp.servers` 对象；只要 legacy `root.mcpServers` 存在，`isOpenclawMcpInstalled` 就返回 false，即使 native 位置已有 screenpipe。
- C039-B5：VS Code 安装只改写 `type/command/args/env`，不清除旧 remote 字段（url/headers），也不保留嵌套 env 里的其他键；它会保留 server 对象上的 `sandboxEnabled`/`cwd` 等用户选项，并删除 primary 之外的重复 screenpipe 项。
- C039-B6：OpenCode 则显式移除 remote/standard 字段并写 `type:"local"`、`command`、`environment`、`enabled`，保留 timeout/cwd；断开遍历全部三层，避免旧层重新生效。
- C039-B7：连接先写 opt-out=false 再装 skills；skills 安装本身抛错时不会尝试 MCP，opt-out 保持 false（下次启动可重试）；只有 MCP 写失败才回滚 skills，且回滚失败只 warn。断开先写 opt-out=true，删除 MCP 失败仍继续删 skills。
- C039-B8：Grok Bot 走 `grokBotConnection` 原生协调，连接检查 `status.connected`，断开只依赖命令抛错，不校验返回的 `connected === false`；它不写本地 MCP/skills。
- C039-B9：`buildMcpConfig` 的内置 bun 路径优先、npx 回退仅 `console.warn`；只有 VS Code 与 OpenCode 安装器会把实际 `getLocalApiConfig().port` 写进 `SCREENPIPE_API_URL`，其他客户端依赖默认 3030。原生 `install_external_agent_skills` 也把 `http://localhost:3030` 写死（`src-tauri/src/skills.rs`），自定义端口不会传到 skills。
- C039-B10：`resolveLocalApiKeyForMcp` 的“最多两次、间隔 1500ms”与 `auth_enabled` 缺省按开启处理，是“宁可显式失败也不写坏配置”的合同；不要把它当 flaky 优化掉或放宽成无限重试。
- C039-B11：`friendlyToolError` 的分类顺序有意义：`not valid JSON/YAML` 先于 `could not read`，`mcp_servers block` 先于通用回退；路径正则取第一个绝对路径，展示时才 `~` 化。改任意一侧文案都会破坏映射。
- C039-B12：76 个用例全部是 mock/内存 fs 的直接接口测试；没有真实 Tauri FS、symlink、权限、engine、skills 安装、Grok Bot 或 App 集成，acceptance 仍 not-run。

**风险与下一步**

- 真实 Tauri 文件系统、symlink/权限、engine 启动竞态下的 API key、skills 安装/回滚、Grok Bot 原生协调、Settings/onboarding UI 与 15 个客户端实际配置未运行；52 个测试声明（展开 76 用例）为静态核对，acceptance 仍 not-run。
- 保持单一 Settings MCP 连接矩阵与共享安全 IO；若未来出现第二个配置写入 consumer、错误映射需要独立本地化，或某个客户端格式需要独立依赖，再以具体变化重定 seam；B1..B12 不在本项顺手修。

## C042 `apps/screenpipe-app-tauri/lib/chat/tool-presentation.ts` — reviewed + keep

**Interface 与调用方**

- 原始命令/结果分类：`SearchInfo`/`parseSearchCommand`（`:10`/`:16`）、`curlBodyJson`（`:40`）、`curlMethod`（`:53`）、`trunc`（`:59`）、`sqlTables`（`:63`）、`sqlVerb`（`:71`）、`WebTargetKind`/`WebTargetPresentation`/`CurlPresentation`（`:84`/`:86`/`:93`）、`parseUrlCandidate`（`:100`）、`urlsInCommand`（`:112`）、`isLocalScreenpipeUrl`（`:118`）、`domainForUrl`（`:122`）、`displayWebUrl`（`:126`）、`webTargetFromUrl`（`:132`）、`webTargetFromUrlString`（`:142`）、`firstExternalWebTarget`（`:147`）、`externalCurlLabel`（`:155`）、`classifyCurl`（`:166`）、`endpointFamily`（`:364`）、`parseToolResultJson`（`:389`）、`summarizeToolResult`（`:398`）、`formatToolResult`（`:448`）、`sanitizeCommand`（`:455`）。
- 活动呈现：`PresentableToolCall`（`:462`）、`ToolActivityPresentation`（`:480`）、`ToolActivityIcon`（`:486`）、`GENERIC_ACTIVITY`（`:507`）、`mcpStartupServerName`（`:792`）、`McpStartupState`/`McpStartupPresentation`（`:796`/`:802`）、`redactMcpStartupDetail`（`:823`）、`presentMcpStartup`（`:849`）、`mcpScreenpipeCommand`（`:880`）、`presentToolActivity`（`:960`）、`presentToolActivityStatus`（`:1074`）、`toolActivityFileName`（`:1096`）、`summarizeToolActivities`（`:1107`）。
- 私有 helper：`ADAPTER_RELAY_TAG_RE`（`:446`）、`providerToolActivity`（`:513`）、`activity`（`:526`）、`SKILL_FILE_RE`/`SAFE_SKILL_NAME_RE`（`:534`/`:535`）、`humanizeSkillName`（`:537`）、`skillNameFromPath`（`:555`）、`skillActivity`（`:573`）、`connectionActivity`（`:587`）、`curlActivity`（`:623`）、`commandActivity`（`:692`）、`MCP_PREFIX_RE`（`:733`）、`MCP_SCREENPIPE_ENDPOINTS`（`:735`）、`MCP_QUERY_ALIASES`（`:765`）、`bareMcpName`（`:781`）、`MCP_STARTUP_RE`（`:788`）、`MCP_AUTH_REQUIRED_RE`（`:808`）、`redactAssignedCredential`（`:813`）、`displayMcpServerName`（`:837`）、`kindActivity`（`:923`）、`humanizeToolName`（`:948`）。
- 生产 caller：`components/chat/standalone/message-content.tsx:30-34/40-47` 同时消费原始分类（`classifyCurl`/`endpointFamily`/`summarizeToolResult`/`formatToolResult`/`sanitizeCommand`）与活动呈现（`presentToolActivity`/`presentToolActivityStatus`/`summarizeToolActivities`/`toolActivityFileName`）以及 `presentMcpStartup`/`mcpScreenpipeCommand`；`components/chat/standalone/chat-message-list.tsx:33` 只消费 `presentMcpStartup`；`lib/workflows/run-activity.ts:6` 消费 `GENERIC_ACTIVITY`/`presentToolActivity`；`components/chat/standalone/activity-icon.tsx:29` 只用 `ToolActivityIcon` 类型。
- 测试：`lib/chat/__tests__/tool-presentation.test.ts` 60 项（trunc、curlMethod、curlBodyJson、sqlTables/sqlVerb、URL helper、parseSearchCommand、classifyCurl、endpointFamily、summarizeToolResult、formatToolResult、sanitizeCommand、presentToolActivity、presentToolActivityStatus、mcpScreenpipeCommand、ACP kind、MCP startup 四状态与脱敏、adapter relay tag）；`activity-summary.test.ts` 3 项只覆盖 `summarizeToolActivities`/`toolActivityFileName`。全部是纯字符串 characterization 测试；静态计数未运行。

**职责与关键不变量**

- 单一 job：把 pi/ACP 的原始 bash/curl/SQL 工具调用与结果转换成用户可读标签。文件头说明它从 `standalone-chat.tsx` 原文抽出，不依赖 React 或组件。
- 两层呈现合同：`classifyCurl`/`endpointFamily`/`summarizeToolResult`/`formatToolResult`/`sanitizeCommand` 服务于显式展开后的技术视图；`presentToolActivity` 及其下游只输出粗粒度活动，绝不包含 command 源码、参数、路径、查询或结果。两层共享同一份 URL/method 分类与 endpoint 词汇。
- 本地/外部合同：`isLocalScreenpipeUrl` 只认 `localhost`/`127.0.0.1` 且端口 3030；内部端点按 path/method/body 生成标签与 connection icon；外部 curl 生成 `Fetched/Checked/Posted to <domain>`；`webTargetFromUrl` 对本地 screenpipe 返回 null，避免把自己的 API 显示成外部网站。
- MCP 复用合同：screenpipe MCP 工具通过 `MCP_SCREENPIPE_ENDPOINTS` + `MCP_QUERY_ALIASES` 合成等价的本地 curl 字符串，再交给同一个 `curlActivity`/`classifyCurl` 词汇表；未知的 screenpipe MCP 工具仍合成裸本地 URL，落到“Working in screenpipe”。
- MCP 启动诊断合同：`mcp__<server>__startup` 是 codex-acp 的诊断，不是 agent 选择的工具；`presentMcpStartup` 区分 connecting/connected/auth-required/error，名称按 server 展示，detail 在进入 React/截图/可访问文本前脱敏，长度截到 280。
- 活动标签合同：subagent 容器按任务描述或类型展示，不按 `think` kind 显示“Thought it through”；skill 只接受 `skills/<name>/SKILL.md` 形态的 manifest 名称并 humanize，随机父目录不会暴露；文件名只显示 basename；未知工具只有在 ACP `kind` 或 `mcp__` 前缀存在时才 humanize 工具名，否则回退 provider 或通用标签。
- 汇总合同：`summarizeToolActivities` 只统计非 running 且非 error 的调用，按 icon+completedLabel 分组，文件类用去重后的完整路径计数、展示 basename；`presentToolActivityStatus` 依次取最后一个 running、最后一个非 running，再回退 preparing/working。

**Depth / deletion test**

- 删除该 Module 会把 curl/URL/SQL 解析、endpoint 词汇、MCP 工具到 REST 的映射、启动诊断脱敏与活动标签推回 `message-content.tsx`、`chat-message-list.tsx` 与 `run-activity.ts`；这些调用点共享同一份“原始命令 → 用户标签”的词汇与隐私边界，分散后每个界面都要重新实现粗粒度脱敏。
- 两层虽然可命名（技术标签 vs 粗粒度活动），但共享 `curlMethod`/`urlsInCommand`/`isLocalScreenpipeUrl`/`parseSearchCommand` 等私有 helper，且活动层依赖分类层；单独拆出原始分类会迫使这些 helper 公开或复制，而当前原始分类的生产 consumer 只有 `message-content.tsx` 一个文件、活动层才有三个 consumer。按“一个 adapter 是假 seam”，没有第二实现或第二 consumer 需要新 seam；60+3 项 characterization 测试锁住的是同一套词汇。文件长来自一个聊天呈现 Module 的两级粒度，不是多个不相关 job。

**Behavior clues（不在本项修复）**

- C042-B1：`parseSearchCommand` 匹配任意 `http(s)://…/search?…`，不要求本地 host；`classifyCurl` 先走 search 分支，所以外部站点的 `/search` curl 会被标成“Searched …”并落到 screenpipe 搜索词汇，而不是外部 fetch。
- C042-B2：`isLocalScreenpipeUrl` 要求端口恰为 3030；CLI `-p` 自定义端口时本地 API 会被当作外部网站（“Fetched localhost”），`mcpScreenpipeCommand` 也把 `http://localhost:3030` 写死。与 C162-B6/C184-B4 同属固定端口偏差，不在本项修。
- C042-B3：`curlBodyJson` 只解析单引号或双引号包裹的 `-d/--data*` body；heredoc、`@file`、`$'…'` 等形态拿不到 JSON，标签退回 `Ran SQL`/通用路径。
- C042-B4：`sqlTables` 只识别 `FROM/JOIN` 后的裸标识符，带引号或 schema 前缀的表名会被截成错误片段；`sqlVerb` 把 `WITH` 一律标成 `Queried`，即使 CTE 最终是写入。
- C042-B5：`sanitizeCommand` 只匹配 ` -H 'Authorization: Bearer …'` 这一种形态；`--header`、大小写变体、其他空白形态不会脱敏。它是展示清洗，不是安全边界；真正的密钥不应进入命令字符串。
- C042-B6：`summarizeToolResult(result, family)` 的 `family` 实际是 URL path 或 `"web"`，不是 `endpointFamily()` 的 chip；调用方 `message-content.tsx:153/190` 就是这么传的，connection 成功摘要按 path 前缀匹配。
- C042-B7：`classifyCurl`、`endpointFamily`、`curlActivity` 是三个并行的 endpoint 分支，新增 endpoint family 时必须一起更新；它们服务不同粒度（精确标签/家族 chip/粗活动），当前保持一致。若未来出现第四个 consumer，再考虑把它们收敛为单一 endpoint 表；现在拆表会改大量标签行为。
- C042-B8：`presentToolActivity` 的隐私合同是“粗粒度、不含源码”；`humanizeToolName` 只在 ACP kind 或 `mcp__` 前缀存在时使用，避免把内部工具名暴露给用户。
- C042-B9：`presentMcpStartup` 在既非 running 也非 error 时判定 `connected`；脱敏覆盖 bearer/basic/authorization/api key/token/secret/password 的赋值形态，但不覆盖 URL 内嵌凭据或没有键名的裸 token。detail 只来自启动诊断路径。
- C042-B10：`presentToolActivityStatus` 不区分错误；最后一个非 running 调用即使 isError 也会返回其 completedLabel（MCP startup 除外）；`summarizeToolActivities` 混合成败时只汇总成功项，全失败才显示“Activity failed”。
- C042-B11：`toolActivityFileName` 对 `toolName` 先小写，但 `tool.kind` 直接 `includes(["read","edit"])`，ACP 给 `Read`/`Edit` 大写 kind 时拿不到文件名；`summarizeToolActivities` 按完整路径去重但展示 basename，同名不同目录会显示“Updated N files”。
- C042-B12：60+3 项测试是纯字符串 characterization；没有 React 渲染、ACP adapter、Tauri、网络或真实会话，acceptance 仍 not-run。

**风险与下一步**

- 真实聊天渲染、ACP adapter 事件、MCP 工具调用、启动错误文本、脱敏后的截图/可访问文本与 workflow activity 事件未运行；60+3 项测试为静态核对，acceptance 仍 not-run。
- 保持单一聊天工具呈现 Module 与两层粒度；若未来出现第二个原始命令 consumer、活动呈现需要独立服务（如通知/日志），或 endpoint 词汇增长到需要单一表驱动，再以具体变化重定 seam；B1..B12 不在本项顺手修。
