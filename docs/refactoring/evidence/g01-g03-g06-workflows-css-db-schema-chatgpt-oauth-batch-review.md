<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G01/G03/G06 批次十二：Workflows 外壳样式、Hybrid schema owner 与 ChatGPT OAuth 职责复核

基线：当前计划分支 HEAD `6eab88b6c`；产品树 `Master-2@e81e5e300`。三个路径由 `git hash-object` 与 `git ls-tree Master-2` 逐个核对：C219/C147/C053 的 queue `current.blob` 均等于工作树与 `Master-2`，`drift` 均为 `unchanged`。结论为 **C219 / C147 / C053 reviewed + keep**。本次是静态结构复核，未运行 Cargo、SQLite、Vitest、React、构建、Tauri、OAuth 网络、secret store 或真实登录；三个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`packages/workflows-ui/src/workflows-app.module.css` 930 行（0 项直接测试）、`crates/screenpipe-db/src/storage/schema.rs` 893 行（4 项文件内测试，其中 1 项 `#[ignore]`）、`apps/screenpipe-app-tauri/src-tauri/src/chatgpt_oauth.rs` 975 行（13 项文件内测试）。
- C219 另核对 7 个 `import styles from "./workflows-app.module.css"` 的 TSX 与同目录 17 个其它 CSS module 的分工；C147 另核对 `storage/read_schema.rs`、`maintenance.rs`、`in_place.rs`、`db/setup.rs`、`bulk/elements.rs`、`bulk/schema.rs`、`lifecycle.rs`、`reclaim.rs` 的调用；C053 另核对 `pi.rs:4733/4755` 与 `main.rs:59/347/1939`。
- caller 用根目录 `rg` 核对 Rust crate、App、packages 与测试；测试数量只证明覆盖意图，不证明当前通过。
- 没有修改产品代码、样式、依赖、配置或测试；没有启动 App、Tauri、SQLite、OAuth 网络、secret store、真实登录或构建。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C219 `packages/workflows-ui/src/workflows-app.module.css` — reviewed + keep

**Interface 与调用方**

- Interface 是 CSS module 导出的 className 集合与 `.app` 上定义的 CSS 变量：根布局（`.app`/`.sidebar`/`.workspace`/`.topbar`/`.main`）、导航（`.nav`/`.embeddedNav`/`.navigationCollapsed`/`.navigationResize`）、命令面板（`.commandBackdrop`/`.commandPalette`/`.command*`）、技能对话框（`.skillBackdrop`/`.skillDialog*`/`.skill*`）、catalog/profile/context 页面骨架（`.catalog*`/`.profile*`/`.context*`）、workflow 详情（`.detailMain`/`.detailTopbar`/`.workflowBreadcrumb`）与 replay 面板（`.replay*`）。
- 生产调用方（7 个，均为同一 module 的全量导入）：`app-shell.tsx:18`、`workflows-app.tsx:61`、`workflow-detail-view.tsx:21`、`profile-view.tsx:13`、`context-composer.tsx:10`、`workflow-replay.tsx:10`、`workflow-run-progress.tsx:8`。
- 同目录另有 17 个更细的 CSS module（`workflow-editor`/`workflow-guide`/`workflow-collection`/`workflow-assistant`/`workflow-map`/`document-actions` 等），由各自子组件导入；本文件已是“外壳与页面骨架共享层”，不是把全部样式堆在一个文件里。
- 无直接测试；样式通过组件渲染、构建与视觉验收验证，静态复核不能替代。

**职责与关键不变量**

- 单一 job：Workflows 应用外壳的视觉合同。同一组变量与断点服务 sidebar、topbar、页面容器、命令面板、技能对话框与 replay；子组件的专属样式已在各自 module。
- 主题合同：`.app, .commandBackdrop` 定义 `--ink/--muted/--line/--paper/--panel/--soft/--lime/--signal/--chart-secondary/--heading-font/--warm/--topbar`，`:global(.dark)` 覆盖为暗色；`color-scheme` 随主题切换。
- 布局合同：`.app` 是 `--navigation-width` 两列网格；960px 以上 docked assistant 才加第三列；`.appEmbedded` 单列并隐藏 sidebar；`.workspace` 是 `container-type: inline-size` 的 `workflow-pane`，子组件的 `@container workflow-pane` 规则依赖该容器名。
- 宿主外观合同：`data-desktop-appearance="true"` 使用宿主 `--text-*` 与 hsl 变量覆盖字体、颜色、间距与 sidebar；`data-native-window="true"` 设置 `--native-navigation-left`；`.macos-vibrancy` 覆盖 sidebar 背景。这些选择器由 App 宿主注入，不是本文件的私有状态。
- 层叠合同：同文件后段对 `.filterBar`、`.processing`、`.processingHead`、`.bigTimeBar`、`.quietCatalogHeader h1` 等有二次覆盖，后定义规则生效；拆文件会改变导入顺序与层叠结果。
- 动效/可访问性合同：`prefers-reduced-motion` 分组关闭 spinner/卡片/命令面板/技能对话框动画；`@media (hover: none)` 让卡片打开标签常显；移动断点 680/820/1050px 与容器查询 540/720/900px 分工明确。

**Depth / deletion test**

- 删除该 module 会把外壳变量、网格、断点、主题与宿主外观覆盖推回 7 个组件，或迫使它们各自复制同一组变量/断点；这会立刻产生 7 份必须同步的视觉合同。
- 它的 interface（className 与变量）稳定、实现集中，子组件已经按职责拆到各自 module；继续按页面再拆只会把共享变量与层叠顺序拆散，并要求每个组件从多个 module 取类名，locality 变差。没有第二种主题/外壳实现需要内部 seam。

**Behavior clues（不在本项修复）**

- C219-B1：`.app` 同时是变量作用域与布局根；把变量移到 `:root` 会让命令面板以外、未挂 `.app` 的浮层失去同一套主题。
- C219-B2：`.workspace` 的 `container-name: workflow-pane` 是跨文件合同；子组件的 `@container workflow-pane` 断点依赖它，改名会静默失效。
- C219-B3：`data-desktop-appearance`/`data-native-window`/`.macos-vibrancy` 由宿主注入；组件测试或无宿主 web 预览不会覆盖这些分支。
- C219-B4：文件后段的重复类名（`.filterBar`、`.processing`、`.bigTimeBar`、`.quietCatalogHeader h1`）是刻意的层叠覆盖，不是死代码；拆文件前必须保留顺序。
- C219-B5：`.replay*` 是 workflow-replay 的视觉合同，与会议回放组件 C017 无关；同名容易误判为重复实现。
- C219-B6：`--navigation-width`/`--assistant-width` 由宿主或布局状态设置，本文件只消费默认值。

**风险与下一步**

- 真实浏览器渲染、响应式断点、暗色/桌面外观/原生窗口/vibrancy、减少动效与可访问性未运行；0 项直接测试，acceptance 仍 not-run。
- 保持单一外壳 module；若未来出现第二个独立的 Workflows 外壳主题、需要把页面骨架拆成真正独立的包，或宿主变量合同改变，再以具体变化重定 seam；B1..B6 不在本项顺手修。

## C147 `crates/screenpipe-db/src/storage/schema.rs` — reviewed + keep

**Interface 与调用方**

- `pub(super)`/`pub(crate)` 面：`construction_sql`（`:12`）、`construction_checkpoint`（`:26`）、`converted_step`（`:55`）、`finish_step`（`:65`）、`bootstrap_in_place`（`:78`）、`stage_frames`（`:125`）、`construction_rows`（`:157`）、`LEGACY_FTS`（`:178`）、`hybrid_fts_schema`（`:181`）、`BYTES`（`:237`）、`upgrade_resident_frames`（`:346`）、`upgrade_recording`（`:389`）、`ensure_cleanup_indexes`（`:428`）、`ensure_resident_table_hooks`（`:442`）、`bootstrap`（`:481`）、`verify`（`:535`）。内部：`CATALOG`（`:186`）、`EMPTY_SURFACES`（`:238`）、`triggers`（`:240`）、`frame_triggers`（`:246`）。
- caller 覆盖 storage 全部迁移/清理路径：`storage/read_schema.rs:112`、`storage/maintenance.rs:44/102/432`、`storage/in_place.rs:158/176/212/214/257/501`、`db/setup.rs:537/551/563/565/570/574`、`storage/bulk/elements.rs:146/159/167/178/181/187/193/215`、`storage/bulk/schema.rs:81/95/100/102/114/116`、`storage/lifecycle.rs:834/952/1519`、`storage/reclaim.rs:195/321/403/508`。
- 文件内 4 项测试（`:570-893`，静态计数）：`recording_upgrade_replaces_existing_guards_once`（`:576`）、`#[ignore] recording_write_cost`（`:717`）、`upgrades_existing_oversized_frame_accounting_once_without_changing_v1_identity`（`:773`）、`construction_waits_for_finishing_readers_and_rejects_pinned_snapshots`（`:845`）。

**职责与关键不变量**

- 单一 job：hybrid storage 的 catalog/trigger owner 与离线构造协议。定义 `CATALOG` DDL、frame 触发器（v1/v4/v6 三种生成形态）、conversion step 记账、WAL checkpoint、bootstrap/verify/upgrade，以及 resident 表 hook 的补装；caller 只提供连接和阶段顺序。
- schema 身份合同：v1 checksum = `sha256(CATALOG + triggers())`，测试固定为 `f6e17a76ded55aeb312b6c7a15fb6498289f38881f3f860629931790802ed81d`（`:781`）；v4 resident / v6 recording 各有独立 checksum 前缀（`resident-frames-v1`、`recording-v6`）。任何 SQL 字节变化都会改变已安装身份，必须走新版本而不是原地改。
- checkpoint 合同：`construction_checkpoint` 在事务内直接返回；事务外执行 `PRAGMA wal_checkpoint(FULL)`，`busy != 0` 或 `pages != copied` 报错。构造 SQL 每执行完一条语句就 checkpoint，checkpoint 在 commit 之后而不是事务内。
- 构造/staging 合同：`bootstrap_in_place` 跳过 `CATALOG` 里的全量 `INSERT INTO frames_fts` 与 `UPDATE frames SET`，历史 payload 由 `stage_frames` 按主键窗口分批注册；`stage_frames` 用 `maintenance=1` 暂停 capture 触发器，结束后恢复，staging_bytes 只累计 `bytes<=record_limit` 的行。
- 录制优先合同：`frame_triggers(retain_oversized, recording)` 在 `recording=true` 时移除所有 admission RAISE，录制不会因归档预算/ staging 上限被拒绝；`retain_oversized` 让超过 record_limit 的帧不计入 staging 但保留字节。
- 幂等/升级合同：`upgrade_resident_frames`（v4）与 `upgrade_recording`（v6）先查版本 checksum，相同返回成功、不同报错；`upgrade_recording` 返回 bool 表示是否发生替换，并在 `has_bulk` 时同步升级 bulk schema。
- resident hook 合同：`ensure_resident_table_hooks` 只给缺少 4 个 hook 的普通表补 trigger 与 read hook，跳过 bulk 表；`ensure_cleanup_indexes` 委托 bulk。`hybrid_fts_schema` 从 `CATALOG` 文本截取 FTS DDL，`LEGACY_FTS` 是 migration 原文 include。
- verify 合同：校验存储 descriptor 相等、`maintenance=0`、v1 checksum；有 bulk capability 时再校验 v2 manifest checksum。

**Depth / deletion test**

- 删除该 Module 会把 DDL、触发器、checksum 身份、构造 checkpoint、staging 分批、录制/归档预算分流与升级幂等推回 `in_place.rs`、`bulk/*`、`setup.rs`、`lifecycle.rs` 等 8 个 caller；这些 caller 共享同一套阶段顺序与 checksum 合同，分散后无法保证一致。
- 4 项测试通过 `DatabaseManager::new_hybrid`、`stage_frames`、`construction_checkpoint` 与固定 checksum 固定了最容易静默回归的升级/预算/读者阻塞语义；没有第二种 storage schema 实现需要内部 seam。按“DDL 文本 / trigger 生成 / 升级”拆文件只会让必须一起改的 checksum 与 SQL 分离。

**Behavior clues（不在本项修复）**

- C147-B1：v1 checksum 被测试硬编码为 `f6e17a76…`；`CATALOG` 或 `triggers()` 任一字节变化都必须升 migration 版本或同步测试与已装库身份，不能只改常量。
- C147-B2：`construction_checkpoint` 在事务内是 no-op；调用方必须在 commit 后调用，不能把 checkpoint 塞进 schema 事务。
- C147-B3：`bootstrap_in_place` 刻意跳过全量 FTS 回填与 frames UPDATE，历史 payload 由 `stage_frames` 分批处理；恢复“一次性回填”会重新引入长时间 WAL。
- C147-B4：`stage_frames` 从 `CATALOG` 的 `UPDATE frames SET` 片段提取列清单；改 CATALOG 文本会同时影响 staging 路径，必须一起验证。
- C147-B5：`recording=true` 的触发器没有任何 admission 拒绝；归档预算只在非录制模式生效，这是“录制优先”的核心合同。
- C147-B6：`upgrade_resident_frames` 会把既有超过 record_limit 的 staged 行从 staging_bytes 中扣除；该扣除是幂等的，重复启动不会重复扣。
- C147-B7：`ensure_resident_table_hooks` 跳过 bulk 表是刻意行为；bulk 表由 `bulk::bootstrap` 的专用 trigger 管理，通用 hook 会与 sealing 语义冲突。
- C147-B8：`#[ignore] recording_write_cost` 是手动吞吐对比，不进入默认测试；不能用它推断当前性能。
- C147-B9：`verify` 依赖 `_hybrid_migrations` 的 version 1/2 行；迁移中途崩溃会由后续启动的升级/verify 路径暴露，不会静默当作健康库。

**风险与下一步**

- 真实 SQLite、WAL checkpoint、读者阻塞、hybrid 转换、录制写入吞吐、bulk sealing 与 Windows/Linux 未运行；4 项测试为静态核对（含 1 项 ignored），acceptance 仍 not-run。
- 保持单一 schema owner；若未来出现第三种 storage 布局、DDL 需要独立发布版本，或 trigger 生成被非 storage consumer 复用，再以具体变化重定 seam；B1..B9 不在本项顺手修。

## C053 `apps/screenpipe-app-tauri/src-tauri/src/chatgpt_oauth.rs` — reviewed + keep

**Interface 与调用方**

- 公共面：`ChatGptOAuthStatus`（`:48`）、`get_valid_token`（`:401`）、`start_background_refresh`（`:455`）、5 个 Tauri 命令 `chatgpt_oauth_login`（`:579`）、`chatgpt_oauth_status`（`:705`）、`chatgpt_oauth_get_token`（`:738`）、`chatgpt_oauth_models`（`:744`）、`chatgpt_oauth_logout`（`:810`）、`chatgpt_oauth_check_token`（`:818`）。
- 内部：`OAuthTokens`（`:39`）、`open_secret_store`（`:58`）、`read_tokens_from_store`（`:70`）、`write_tokens_to_store`（`:111`）、`delete_tokens_from_store`（`:140`）、`is_token_expired`（`:148`）、`extract_chatgpt_account_id`（`:186`）、`generate_pkce`（`:203`）、`RefreshError`（`:220`）、`refresh_error`（`:233`）、`save_reauth_required`（`:247`）、`do_refresh_token`（`:260`）、`do_refresh_token_as_owner`（`:289`）、`wait_for_callback`（`:527`）、`chatgpt_models_request`（`:771`）、`parse_chatgpt_models`（`:786`）。
- 生产 caller：`pi.rs:4733/4755` 调用 `get_valid_token` 供 Codex provider；`main.rs:59` 声明模块、`:347` 注册 `ChatGptOAuthStatus` 类型、`:1939` 启动后台刷新；命令由 Tauri 前端调用。
- 文件内 13 项测试（`:825-975`，静态计数）：models 请求构造/可见 slug 去重/空目录拒绝、JWT account-id 提取与 5 类无效 token、`refresh_token_reused`/`invalid_grant` 归为 reauth、服务端失败归为 transient、旧 token 默认不需要 reauth。

**职责与关键不变量**

- 单一 job：ChatGPT（OpenAI Codex）订阅登录的 OAuth Adapter。PKCE 登录、本地回调、token exchange、secret store 读写、刷新租约、账户 id 校验、后台主动刷新与 models 发现都在同一 Module 后面；pi/main 只消费“取有效 token”与命令。
- 协议合同：client id、issuer、token URL、scope、`codex_cli_simplified_flow` 与 `originator=codex_cli_rs` 与 Codex CLI 对齐；回调端口优先 1455，失败回退 `[::1]:1455` 再回退随机端口；登录整体 120 秒超时。
- 凭据合同：token 存 `screenpipe_secrets` 的 `oauth:chatgpt` key；登录与刷新都要求 JWT 含 `https://api.openai.com/auth.chatgpt_account_id`，否则拒绝登录/不覆盖旧 token 并标记 `reauth_required`。
- 刷新并发合同：刷新前通过 secret store 的 refresh lease（45 秒租约，最多 140×250ms 等待）选一个 owner；owner 重读当前 token，若 `refresh_token` 已被其他进程换掉则直接返回新 token，不重复请求。
- 错误分类合同：`refresh_token_reused`/`invalid_grant` → ReauthRequired 并持久化标记；其他 HTTP/网络错误 → Transient；`get_valid_token` 对 Transient 只重试一次（1 秒后）。
- 持久化合同：写 token 3 次重试（200ms×attempt）；刷新成功但落盘失败时标记 reauth_required 并返回错误，避免内存新 token 与磁盘旧 token 分叉。
- 后台刷新合同：每 5 分钟检查，到期前 10 分钟主动刷新；连续 3 次失败冷却 1 小时；`reauth_required` 时只空转不刷新。
- 目录合同：models 用 `chatgpt.com/backend-api/codex/models`（订阅目录，不是 API key catalog），只取 `visibility=list` 的非空 `slug` 并去重；空目录报错。
- 回执合同：`chatgpt_oauth_status` 不触发网络刷新、3 秒超时；`check_token` 吞掉错误返回 false；登录成功后调用 `oauth::activate_app_after_oauth_impl`，不强制打开 main 窗口或改保存的窗口状态。

**Depth / deletion test**

- 删除该 Module 会把 PKCE/回调/租约/reauth 状态/Codex 目录/后台刷新推回 `pi.rs`、`main.rs` 或前端；这些细节共享同一个 secret key、错误分类与租约合同，分散后无法保证一致。
- 13 项测试通过纯函数（JWT 提取、models 解析、refresh 错误分类）固定了最容易静默回归的账户/重认证语义；网络、secret store 与 Tauri 命令仍靠静态复核。

**Behavior clues（不在本项修复）**

- C053-B1：账户 id 缺失是企业/商业 workspace 最常见的失败；登录与刷新都在写库前拒绝，错误文案直接给用户可执行的下一步。
- C053-B2：刷新返回无 account id 的 token 时，旧 token 不会被覆盖；这是防止一次坏刷新让已工作凭据失效。
- C053-B3：refresh lease 是跨进程协调；删掉租约会在多窗口/多请求下产生 refresh token 竞态（`refresh_token_reused`）。
- C053-B4：owner 重读 token 后发现 `refresh_token` 已变化时直接返回当前 token；不要把“变化”当作错误重试。
- C053-B5：`chatgpt_oauth_status` 只读本地状态，不刷新；前端若需要有效 token 应调用 `get_token`。
- C053-B6：后台刷新对 reauth 错误不累计失败、不重试，只等待用户重新登录；其他错误累计 3 次后冷却 1 小时。
- C053-B7：登录回调服务器接受任意路径的 `code` 查询参数，但只绑定 localhost/127.0.0.1；不要把它暴露到非回环地址。
- C053-B8：models 目录按 `client_version` 查询，结果只用于展示；模型是否可用仍由实际 chat 请求决定。

**风险与下一步**

- 真实 OAuth 网络、浏览器回调、secret store/keychain、refresh lease 跨进程、Tauri 命令与真实模型目录未运行；13 项测试为静态核对，acceptance 仍 not-run。
- 保持单一 ChatGPT OAuth Adapter；若未来出现第二种 Codex 认证（API key/企业 SSO）、secret 后端需要抽象，或刷新调度被非 App 宿主复用，再以具体变化重定 seam；B1..B8 不在本项顺手修。
