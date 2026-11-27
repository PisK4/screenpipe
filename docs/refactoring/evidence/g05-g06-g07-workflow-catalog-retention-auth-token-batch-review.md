<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G05/G06/G07 批次十三：Workflow catalog 提交边界、保留设置面板与云 token 存储职责复核

基线：当前计划分支 HEAD `784d659a0`；产品树 `Master-2@e81e5e300`。三个路径由 `git hash-object` 与 `git ls-tree Master-2` 逐个核对：C180/C036/C051 的 queue `current.blob` 均等于工作树与 `Master-2`，`drift` 均为 `unchanged`。结论为 **C180 / C036 / C051 reviewed + keep**。本次是静态结构复核，未运行 Cargo、SQLite、Vitest、React、Tauri、secret store/keychain、真实登录或文件写入；三个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`crates/screenpipe-engine/src/routes/workflow_catalog.rs` 845 行（7 项文件内测试）、`apps/screenpipe-app-tauri/components/settings/retention-settings.tsx` 869 行（2 个测试文件共 9 项 Vitest）、`apps/screenpipe-app-tauri/src-tauri/src/auth_token.rs` 985 行（29 项文件内测试）。
- C180 另核对 `server.rs:837/841/861/865/870` 的路由注册，以及 `workflow_pipeline.rs:88/347/354`、`workflow_workspace.rs:47` 对 `allowed`/`WRITER` 的复用；C036 另核对 `disk-usage-section.tsx:207` 的唯一生产挂载与两个测试文件；C051 另核对 `main.rs:669`、`config.rs:269/281`、`commands.rs:504/515/544/570`、`store.rs:2306/2326/2382`、`updates.rs`、`activity_history.rs`、`workflows_runtime.rs`、`chat_control.rs` 与 e2e seeds。
- caller 用根目录 `rg` 核对 Rust crate、App、测试；测试数量只证明覆盖意图，不证明当前通过。
- 没有修改产品代码、依赖、配置或测试；没有启动 App、Tauri、SQLite、secret store、keychain、真实登录或构建。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C180 `crates/screenpipe-engine/src/routes/workflow_catalog.rs` — reviewed + keep

**Interface 与调用方**

- 公共面：`CommitRequest`（`:142`）、`reconcile`（`:156`）、`CorrectionRequest`（`:561`），以及路由 `rollout`（`:48`）、`catalog`（`:65`）、`context`（`:87`）、`commit`（`:272`）、`correct`（`:608`）。crate 内共享：`WRITER`（`:24`）、`error`（`:25`）、`allowed`（`:28`）、`persist`（`:228`）。
- 私有：`normalize_updates`（`:553`）、`apply_feedback`（`:567`）、`attach_stage_screenshots`（`:655`）、`context_source_refs`（`:132`）。
- 生产 caller：`server.rs:837/841/861/865/870` 注册五个路由；`workflow_pipeline.rs:88/347/354` 与 `workflow_workspace.rs:47` 复用 `allowed`/`WRITER`；前端/定时任务经 HTTP 调用。
- 文件内 7 项测试（`:676-845`，静态计数）：证据引用保留与 reload、context 源地址脱敏、pipe 不能自授 rollout、反馈字段白名单/revision、空提交只推进 checkpoint、更新保留身份/修正/未提及 workflow、未知 id 不产生别名。

**职责与关键不变量**

- 单一 job：workflow catalog 的提交边界。agent 调查并提议，engine 验证证据、应用 revision/checkpoint 规则、落盘并协调 workspace 发布；读（catalog/context）、写（commit/correct）、rollout 开关都围绕同一份 catalog 与同一把写锁。
- 权限合同：`allowed` 在 history access restricted 或 pipe perms 有数据/内容/隐私限制时拒绝维护；`rollout` 只允许 desktop（`perms.0.is_none()`），pipe 不能自授 rollout；desktop owner 在降级后仍可读派生 catalog。
- 提交权限矩阵：task pipe 必须带 `workspace_revision`；`workflow-discovery` 必须带 `pipeline_revision`；只有 `workflow-review` 能发布 workspace draft；已发布 draft 幂等返回 receipt；Finish 不得引入未评审变更。
- revision/checkpoint 合同：`checked_through` 在 `[now-90d, now]`、workflows ≤30；catalog `revision` 必须等于 `expected_revision`；checkpoint 不能后退；workspace cycle end 必须匹配。
- 验证顺序合同：证据解析（120s 超时）在写锁外，提交前在 `WRITER` 下重读并复查 workspace/revision/pipeline；避免长验证阻塞人类编辑，同时保证提交时状态未变。
- 证据合同：每个 workflow 至少要有一个非空 `procedure`；screenshot 只接受 evidence 中同 app、同 timestamp 的 frame id（match distance 0），不猜邻近帧；空 proposal 允许只推进 checkpoint。
- 落盘合同：`persist` 先剥离 screenshot pixels，检查 `MAX_CATALOG_BYTES`，然后在 blocking 线程里加 `catalog.lock`，先写 `catalog.backup.json` 再写 `catalog.json`，两者都走 `atomic_file`。
- reconcile 合同：未提及的 workflow 保留；`userCorrection`/`userEdits` 保留；更新 revision+1 且 id 稳定；新 workflow 用 uuid；重复 id、未知 id 报错。
- correction 合同：`changes` 只允许 title/description/trigger/outcome 且 ≤8000 bytes；已被人工编辑的字段拒绝；`correction` ≤20000 bytes；会置 `needsWorkflowReview` 并推进 workspace revision。

**Depth / deletion test**

- 删除该 Module 会把权限矩阵、revision/checkpoint、证据验证、screenshot 绑定、reconcile、workspace 发布与 atomic persist 推回 `server.rs`、pipeline/workspace 路由与前端；这些调用方共享 `WRITER` 与同一份 catalog 状态，分散后无法保证一致。
- 7 项测试通过 `reconcile`、`apply_feedback`、`attach_stage_screenshots`、`context_source_refs` 与 `persist` 固定了最容易静默回归的身份/证据/空提交语义。把只读 catalog/context 与写 commit/correct 拆文件会迫使 `allowed`/`error`/`WRITER` 跨模块导出，且不增加 depth。

**Behavior clues（不在本项修复）**

- C180-B1：`allowed` 的拒绝条件是 history restricted 或 pipe 有任意数据/内容/隐私限制；desktop owner 的派生 catalog 读取是刻意豁免。
- C180-B2：`rollout` 只允许 desktop；pipe token 即使有本地 API 权限也不能切换 rollout。
- C180-B3：workspace/revision 权限矩阵按 pipe 名称硬编码；改 pipe 名称会改变谁可以发布。
- C180-B4：证据解析在写锁外，提交前重读复查；不要为了“简化”把两者合并，否则长时间 verification 会阻塞桌面编辑。
- C180-B5：screenshot 必须是 evidence 中同 app + 同 timestamp 的 frame id；`matchDistanceSeconds` 必须为 0，不能接受“最近帧”。
- C180-B6：空 proposal 是成功的调查记录，只推进 checkpoint；full analysis 仍拒绝空/无证据 catalog。
- C180-B7：`persist` 先写 backup 再写主文件；两个文件都走原子替换，主文件失败保留上一个 catalog。
- C180-B8：`reconcile` 的 id 一旦生成就稳定；不能用标题做匹配，否则用户修正会丢。
- C180-B9：`WRITER` 是跨路由全局锁，`workflow_pipeline` 也用它；把它移进某个子模块会改变锁的作用域。

**风险与下一步**

- 真实 HTTP 路由、证据检索、atomic_file、workspace 发布、定时任务 token 与前端调用未运行；7 项测试为静态核对，acceptance 仍 not-run。
- 保持单一提交边界；若未来出现第二种 catalog 存储、证据验证移到独立服务，或只读 catalog 被非 workflow consumer 复用，再以具体变化重定 seam；B1..B9 不在本项顺手修。

## C036 `apps/screenpipe-app-tauri/components/settings/retention-settings.tsx` — reviewed + keep

**Interface 与调用方**

- 公共面：`RetentionSettings({availableBytes?, databaseBytes?, onStorageChanged?})`（`:94`）。私有：`RetentionMode`/`EffectiveMode` 类型、`RETENTION_OPTIONS`/`RECENT_DELETE_OPTIONS`、`formatBytes`、`ModeRow`。
- 唯一生产 caller：`components/settings/disk-usage-section.tsx:31` 导入、`:207` 挂载并传入可用空间、数据库大小与 `onStorageChanged`。
- 测试：`__tests__/retention-settings.compaction.test.tsx` 5 项、`__tests__/retention-settings.free-plan.test.tsx` 4 项，共 9 项 Vitest，全部通过公共组件渲染/交互。

**职责与关键不变量**

- 单一 job：存储与保留设置面板。四个卡片（最近数据删除、低磁盘保护、保留策略、压缩）都作用于同一份磁盘生命周期，共享 `fetchStatus`/`fetchStorageStatus`/`onStorageChanged`/toast。
- 状态合同：每 10 秒轮询 `/retention/status` 与 native `getStorageMigrationStatus`；retention fetch 错误静默（server 未就绪），storage 错误显示在压缩卡片。
- 模式合同：模式为 `media`/`lean`/`all`，关闭为 `off`；关闭直接 `applyConfig({enabled:false})`，启用/切换先弹确认；确认框展示 `/data/storage-preview?older_than_days=` 估算，pending 期间天数变化会重新拉取。
- 最近删除合同：`/data/delete-range` 带 `local_only=true` 与 `[now-minutes, now]`；成功后刷新状态并回调 `onStorageChanged`。
- 低磁盘合同：开关写 `settings.stopRecordingOnLowDisk`（默认 true）；阈值来自 native `getLowDiskGuardConfig`，读取失败保留“safety reserve”文案，不在前端编造第二阈值。
- 压缩合同：新压缩存储走 native `compactStorage(root,generation)`，要求 root/generation 未变且非 busy/pending/blocked；旧 SQLite 走 `/data/compact` VACUUM；磁盘预估 = `databaseBytes×2 + 512MB`，只在新 generation 缺失时显示；压缩成功后恢复录制偏好。
- 二次确认合同：最近删除、模式切换、压缩都通过 `AlertDialog` 确认；破坏性按钮使用 destructive 样式。

**Depth / deletion test**

- 删除该组件会把 retention 状态轮询、四种模式 UI、预览估算、最近删除、低磁盘开关、compact 双路径与确认框推回 `disk-usage-section.tsx`；这些卡片共享同一状态/回调与磁盘语义，拆成多个卡片组件会把共享状态变成多份 props，测试也要各自重建环境。
- 9 项测试通过组件公共 interface 覆盖压缩 native/VACUUM 两条路径、失败重试、未知 storage mode、free plan 偏好独立与低磁盘阈值；测试面与 interface 一致。

**Behavior clues（不在本项修复）**

- C036-B1：`/retention/status` 轮询失败被吞掉是刻意行为（server 未就绪）；storage 状态失败才显示错误。
- C036-B2：`databaseBytes` 用于压缩磁盘预估；传给组件的是 `other.database_size_bytes`，不是整个磁盘占用。
- C036-B3：压缩预估只在新压缩 generation 缺失时计算；旧 SQLite 的 VACUUM 走 `/data/compact`，没有同样的 2× 门槛。
- C036-B4：确认框里的预览估算在 `pendingMode` 打开或天数变化时重新拉取；不会在后台持续轮询。
- C036-B5：free plan 不改变已保存的 retention 偏好；entitlement 证据过期时也不改存储值。
- C036-B6：低磁盘阈值文案在 native 读取失败时保留泛化说法；不要在前端写死 10% 或固定 GB。
- C036-B7：`RetentionModePreview` 只在有效策略非 off 时渲染；它就是模式说明的单一来源。

**风险与下一步**

- 真实 React/Vitest、Tauri 命令、native storage migration、SQLite VACUUM、文件删除与磁盘预检未运行；9 项测试为静态计数，acceptance 仍 not-run。
- 保持单一设置面板；若未来出现第二个存储设置宿主、四个卡片需要独立懒加载，或 native compact 接口拆成独立页面，再以具体变化重定 seam；B1..B7 不在本项顺手修。

## C051 `apps/screenpipe-app-tauri/src-tauri/src/auth_token.rs` — reviewed + keep

**Interface 与调用方**

- 公共面：`seed_cloud_token`（`:50`）、`cached_cloud_token`（`:57`）、`store_cloud_token`（`:135`）、`migrate_plaintext_token`（`:192`）、`redact_token_in_store_json`（`:338`）。crate 内：`token_subject`（`:63`）、`looks_like_jwt`（`:287`）、`is_cloud_session_token`（`:294`）、`normalize_cloud_token`（`:301`）。
- 私有：`write_encryption_key`（`:81`）、`secret_store_at`（`:96`）、`store_token_at`（`:103`）、`load_token_at`（`:118`）、`load_session_token_at`（`:124`）、`clear_cloud_sessions`（`:157`）、`migrate_at`（`:209`）、`token_from_store_bytes`（`:263`）、`token_from_auth_json`（`:277`）、`plaintext_token`（`:310`）、`token_from_store_user_id`（`:327`）、`scrub_store_bin_token`（`:374`）、`scrub_signout_fallbacks`（`:413`）、`scrub_pi_auth_json`（`:424`）、`scrub_pi_models_json`（`:432`）、`rewrite_json_file`（`:446`）。
- 生产 caller：`main.rs:669` 启动迁移；`config.rs:269/281` 持久化/清除；`commands.rs:504/515/544/570` 读缓存、校验、规范化与写入；`store.rs:2306/2326/2382` 高频 hydration；`updates.rs`、`activity_history.rs`、`workflows_runtime.rs`、`chat_control.rs` 读缓存；`e2e/seeds.rs:79` 注入测试 token。
- 文件内 29 项测试（`:465-985`，静态计数）：纯 helper（JWT 形状/`sub` 提取/store 与 auth.json 读取/redact/scrub）、tempdir SecretStore 往返（明文/加密/清空）、迁移优先级/幂等/失败不 scrub/fresh install 不建库、sign-out 自定义目录与不可用 store。

**职责与关键不变量**

- 单一 job：cloud auth token 的安全持久化边界。把 Clerk 会话 JWT 从明文 `store.bin`/`auth.json` 迁到 `screenpipe_secrets::SecretStore`，维护进程缓存，登出时清理所有可复活会话的副本。
- 安全不变量：只有 token 确认写入 SecretStore 后才 scrub 明文；持久化失败（db 锁/keychain 拒绝）保留明文，绝不静默登出。
- 加密降级合同：`write_encryption_key` 在 keychain `AccessDenied` 时返回错误，拒绝把已加密安装降级为明文；`NotFound`/`Unavailable` 返回 `None`，按非加密安装处理。
- 文件形状合同：`STORE_MAGIC`（`SPSTORE1`）标记加密 store.bin，scrub 直接跳过；明文 scrub 只清 `settings.user.token`/`apiKey` 与 JWT 形状的 `settings.userId`，保留其他字段并原子 rename。
- token 形状合同：只接受 JWT（`eyJ` + 两个点）或显式 E2E 模式的 `e2e-fake-token-`；公开账号 id 不是 bearer；`token_subject` 只接受 `user_` + ≤100 位 ASCII alnum，用于判断账号是否真正变化。
- 迁移合同：优先级 SecretStore → `store.bin` `settings.user.token` → `store.bin` `settings.userId`（JWT 形状）→ `auth.json`；幂等，已有 SecretStore 时仍 scrub 陈旧明文但不覆盖；fresh install 不创建 db.sqlite。
- sign-out 合同：清理 `secret_store_dirs()` 中每个目录的 SecretStore 行、`auth.json`、`store.bin`、`store.bin.last-good`；pi 的 `auth.json` 只删 `screenpipe` provider，`models.json` 只把 screenpipe `apiKey` 重置为 `SCREENPIPE_API_KEY`；其他 provider 与连接 secret 保留。
- 缓存合同：`RESOLVED_CLOUD_TOKEN` 是进程级 RwLock，`seed_cloud_token` 在启动/登录/登出时更新，供高频 settings hydration 读取，避免 async SecretStore 往返。

**Depth / deletion test**

- 删除该 Module 会把加密/明文判定、迁移优先级、scrub 原子性、sign-out 的多目录/pi 清理与进程缓存推回 `main.rs`、`config.rs`、`commands.rs`、`store.rs` 等 9 个 caller；安全不变量（先持久化后 scrub、拒绝降级）会在多处重复且难以一致。
- 29 项测试通过纯函数与 tempdir 端到端固定了最容易静默回归的 token 形状、迁移失败/幂等与 sign-out 语义；这一 Interface 是安全边界，测试面与调用面一致。

**Behavior clues（不在本项修复）**

- C051-B1：plaintext scrub 以 SecretStore 写入成功为前提；任何“优化”先删后写都会造成静默登出或凭据丢失。
- C051-B2：keychain AccessDenied 时迁移推迟而不是以明文写入；这条规则防止加密安装被静默降级。
- C051-B3：`STORE_MAGIC` 文件不解析；加密 store.bin 的解密由 secrets 路径负责，scrub 不能碰它。
- C051-B4：sign-out 清理所有 `secret_store_dirs()`，包括旧自定义目录；只清一个目录会留下可复活会话。
- C051-B5：pi 的 `auth.json` 在迁移后刻意保留（pi subprocess cache），sign-out 才删除；彻底关闭需要 pi 侧改动。
- C051-B6：`settings.userId` 可能承载 JWT（CLI RecordingSettings 镜像），只在 JWT 形状时清空；普通 user id 不是秘密。
- C051-B7：`token_subject` 的 `user_` 前缀与长度限制是本地形状检查；签名仍由 API 校验，不能用它替代认证。
- C051-B8：迁移在 `main.rs:669` 启动时调用；迁移失败仍会用明文 token 播种当前会话，下次启动重试。
- C051-B9：测试刻意不调用 `scrub_signout_fallbacks`，避免清理开发者真实 `~/.pi`；路径参数化 helper 才是覆盖点。

**风险与下一步**

- 真实 keychain/SecretStore、SQLite 锁、启动迁移、Tauri 命令与真实登录/登出未运行；29 项测试为静态核对，acceptance 仍 not-run。
- 保持单一 token 存储边界；若未来出现第二种 secret 后端、token 需要跨设备同步，或 pi 侧彻底移除 auth.json 缓存，再以具体变化重定 seam；B1..B9 不在本项顺手修。
