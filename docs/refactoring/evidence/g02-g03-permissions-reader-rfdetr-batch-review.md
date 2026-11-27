<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# G02/G03 批次五：Pi 权限扩展、存储读取准入与 RF-DETR 图像适配器职责复核

基线：当前计划分支 HEAD `529abdecda946905f2ef67528f269f4d1281e97b`；产品树 `Master-2@e81e5e300`。三个路径由 `git hash-object` 与 `git ls-tree Master-2` 逐个核对，blob 均等于 queue 的 `current.blob`，`drift` 均为 `unchanged`。结论为 **C118 / C146 / C198 reviewed + keep**。本次是静态结构复核，未运行 TS、Bun、Vitest、Cargo、ONNX、模型下载、真实图像、SQLite、App 或平台流程；三个候选的 acceptance 仍 not-run。

## 范围与证据级别

- 完整阅读：`crates/screenpipe-core/assets/extensions/screenpipe-permissions.ts` 872 行、`crates/screenpipe-db/src/storage/reader.rs` 894 行（7 项文件内测试）、`crates/screenpipe-redact/src/adapters/rfdetr.rs` 960 行（9 项文件内测试）。
- C118 另有同目录测试 `screenpipe-permissions.test.ts`，静态计数 30 项 `it`；C129 复核时曾在隔离 worktree 实跑 30/30（见 [C129 报告](c129-pipe-permissions-review.md)），本批未重跑，不把那次结果算作本批验收。
- caller 用根目录 `rg` 核对 Rust、TS、App、engine、examples 与测试；测试数量只证明覆盖意图，不证明当前通过。
- 没有修改产品代码、依赖、配置、模型或权限文件；没有启动真实 App、Pi 子进程、curl 拦截、SQLite、ONNX、真实图像/采集或网络。
- `docs/refactoring/README.md` 顶部计数仍是交接时点快照；本分支未改 README，由集成 Agent 合并时统一刷新。

## C118 `crates/screenpipe-core/assets/extensions/screenpipe-permissions.ts` — reviewed + keep

**Interface 与调用方**

- 默认导出 `function (pi: ExtensionAPI)`（`:827`），只在权限文件存在时注册两个 hook：
  - `before_agent_start`：把 `buildPermissionRules()` 生成的规则文本追加到 system prompt；
  - `tool_call`：先按 `FILE_WRITE_TOOLS` 拦截内置文件工具，再对 `bash` 做文件系统沙箱、Screenpipe API 客户端与 curl 解析检查。
- 测试面是显式导出的 `__testing`（`:231-241`）：`extractUrlFromCurl`、`checkCurlCommand`、`checkFilesystemWrite`、`checkFileToolWrite`、`isFileWriteTool`、`setPermissions`。`PermissionRule` / `Permissions` 未导出，但字段形状就是 `.screenpipe-permissions.json` 的跨语言数据合同。
- 安装者：`crates/screenpipe-core/src/agents/pi.rs:698-716` 的 `ensure_permissions_extension`。仅当 `PipePermissions::has_any_restrictions()` 为真时，把 `include_str!("../../assets/extensions/screenpipe-permissions.ts")` 原样写到 `<pipe>/.pi/extensions/screenpipe-permissions.ts`；无限制时删除旧文件。安装器只写这一个文件，不复制 `lib/` 依赖。
- 同目录测试 `screenpipe-permissions.test.ts` 30 项 `it`，覆盖 curl 循环主机/伪装主机、文件系统沙箱允许/拒绝、所有操作数、运行时展开、解释器、`git` 重定位、复合命令、重定向、文件工具，以及通过模拟 `pi.on("tool_call")` 验证 hook 接线。

**职责与关键不变量**

- 单一客户端权限闸门，加载一次权限 JSON（`process.cwd()/.screenpipe-permissions.json`）；文件缺失或 JSON 无效时整个扩展 no-op（`:46-75`）。
- API 检查顺序是 **deny → allow → 默认白名单 → reject**；没有任何 API 规则且未启用默认白名单时直接允许（`:98-125`）。curl 只接受精确 `localhost` / `127.0.0.1`，解析失败或非回环主机一律拒绝（`:192-229`）。
- app 名用忽略大小写的双向 substring；content type 只做精确匹配。存在 content 限制时必须显式给出具体类型，`all` 被拒绝。
- 文件系统沙箱是 fail-closed：shell tokenizer 保留引号/转义/操作符，收集重定向与命令所有写目标；运行时展开、无法静态分析的代码解释器、脚本文件参数、过深嵌套都拒绝；`sh -c` 内联片段按同一规则递归扫描，深度上限 3（`:658-698`）。
- 文件工具不经过 bash，必须单独按目标路径拦截；缺少路径也拒绝（`:714-737`）。
- 单文件自包含是部署合同：安装器只复制 `screenpipe-permissions.ts`，拆分到 `lib/` 会要求同时改安装逻辑与用户 pipe 目录布局。`globMatch` 的 `i` 标志、`buildPermissionRules` 的规则文本、`pipe_token` 注入也都是现有合同（`:81-92`、`:739-825`）。

**Depth / deletion test**

- 删除该 Module 会把 shell 写目标分析、curl 解析、app/content 判定、提示词生成与 hook 接线推回 Pi 宿主或 Rust server；这些正是客户端权限不能外移的知识。30 项测试通过 `__testing` 和默认导出的 hook 固定了行为。
- 文件内部按“加载/API 判定/文件系统沙箱/提示词/hook”分区，但不是四个不相关 job：它们共享 `PERMS` 单例、同一评估顺序与同一安装/启用边界。按行拆成多个文件会破坏“单文件安装产物”，并迫使 `PERMS`、消息文本和测试 seam 跨文件暴露；没有第二种客户端权限策略或第二个安装者。

**Behavior clues（不在本项修复）**

- C118-B1：TS 默认白名单 14 条，Rust `PipePermissions::DEFAULT_ALLOWED_ENDPOINTS`（`crates/screenpipe-core/src/pipes/permissions.rs:125`）为 19 条。Rust-only 为 `GET /starred-sessions`、`GET /workflows`、`GET /workflows/*`、`GET /outputs/targets`、`POST /outputs/targets/*/submit`；Rust 还有 bound-output 例外，TS 无对应分支。C129-B1 已从 Rust 侧记录，本项从 TS 侧确认：启用 `use_default_allowlist` 的 pipe 会被客户端提前拦截这些默认允许的端点。
- C118-B2：window/time/day 只出现在 `buildPermissionRules` 的提示文本里，`checkCurlCommand` 不求值 `window` 规则；window 的实际执行在 Rust `routes/search.rs:271-274`（`is_window_allowed(window_name)`）。客户端是提示层，不是这些维度的执行层。
- C118-B3：权限 JSON 在模块初始化时只读一次，运行中修改需要重启 Pi 进程；文件存在但 JSON 损坏会走 catch 并让客户端闸门 no-op，此时只剩 server middleware 的 backstop。不要把客户端加载失败当作全链放行。
- C118-B4：`buildPermissionRules` 会把 `pipe_token` 明文写入 system prompt，这是为了让 agent 带上 `Authorization: Bearer`；提示内容会进入会话上下文，属既有设计。
- C118-B5：`isAppAllowed` 是双向 substring，Rust 侧也是双向 substring；`globMatch` 带 `i` 而 Rust endpoint 匹配大小写敏感，跨语言语义并非逐项相同。C129-B2 已记录，不在本项统一。

**风险与下一步**

- 真实 Pi 子进程、curl 拦截、token 生命周期、完整 engine HTTP 403、真实录制、App 原生、Windows/Linux 均未运行；30 项测试本批未重跑，keep 不是端到端权限验收。
- 保持单文件客户端闸门；B1 是已证实的默认白名单漂移，需要单独的权限合同修复/生成方案，不并入本结构复核。若未来出现第二个客户端消费者、需要共享 shell 沙箱实现，或安装器改为复制整个扩展目录，再重新评估拆分。

## C146 `crates/screenpipe-db/src/storage/reader.rs` — reviewed + keep

**Interface 与调用方**

- 公共/半公共面分四组：
  - 读取准入：`StorageReadToken`（`:27`，`validate_privacy` `:46`、`admit` `:62`）、`DatabaseManager::consistent_read`（`:100`，`pub(crate)`）、`admit_storage_revision`（`:125`）、`storage_export_token`（`:145`）、`storage_mode`（`:171`）、`storage_read_token`（`:179`）。
  - 负载读取：`frame_payloads`（`:192`）、`frame_payload_previews`（`:232`，`pub(crate)`）、`hydrate_ocr_rows`（`:246`）、`hydrate_frame_rows`（`:277`）、`hydrate_accessibility_rows`（`:297`）。
  - 修订错误：`is_revision_change_message`（`:320`）、`is_revision_change`（`:324`），由 `storage/mod.rs:40` re-export。
  - Hybrid 读取：`HybridStorage::read_token`（`:329`）、`read`（`:368`）、私有 `read_with_preview`（`:377`）。
- 模块声明 `storage/mod.rs:22` 的 `mod reader;`，仅 re-export 错误判定与 `StorageReadToken`；其余方法通过 `DatabaseManager` / `HybridStorage` 的 impl 对 crate 与外部 crate 可见。
- 生产 caller 覆盖主要读路径：`db/frames.rs:850/1149/1296`、`db/search.rs:261/693/933/1802/1833/1975`、`db/accessibility.rs:47/137/199/271`、`db/elements.rs:26/177/211/366/406/545`、`db/maintenance.rs:82/1846`、`storage/lifecycle.rs:1639/1775`、`storage/sealing.rs:35/611`；跨 crate 有 `screenpipe-redact/src/worker/hybrid.rs:68-69`、`screenpipe-engine/src/routes/search.rs:1170`、App `recording.rs:1687` 与 `diagnostic_logs.rs:809`；集成测试 `tests/bulk_storage.rs:201/237`、`privacy_release.rs:178/1543/1632/2291`。
- 文件内 7 项测试（`:562-894`）：export metadata 不等待 payload lane、export 与写入并发时 commit 后撤销、recording 允许但删除/脱敏撤销、cleanup 文件租约不阻塞 writer 准入、shutdown 取消排队 decode 并排空已准入 pin、privacy 撤销重试直到预算、取消 decode 释放文件租约。

**职责与关键不变量**

- 一个读取准入协议：`StorageReadToken` 同时携带 storage revision、可选 revocation、privacy revision、storage 与文件租约；`validate_privacy` 独立查询 `_privacy_policy`，`admit` 再检查 closing、writer gate 与当前 revision/revocation，保证已选 payload 不会被旧隐私策略或已删除数据授权。
- `consistent_read` 只在 revision-change 错误上按 `budget.read_attempts` 重试，其他错误立即返回；snapshot 内直接读，不再嵌套快照。
- `storage_export_token` 用单条 SQL 读 metadata，不占 payload lane、不持文件租约，最终仍靠 `admit` 拒绝 prepare 之后的删除/隐私变更；这允许上传期间继续录制，但不能让删除/脱敏后的字节通过。
- SQLite 与 Hybrid 共用同一公共读取面：SQLite 用 `json_each` + projection，Hybrid 先做响应字节预检，再从 staged SQLite 或 sealed Parquet 解码；search/detail 两个投影按 generation 对齐，preview 在 SQL 或解码后截断并在累加前丢弃全文。
- `HybridStorage::read_token` 先取文件读租约再进 writer gate，避免 cleanup 持租约提交时与读取互等；snapshot 模式从 `snapshot::revision` 取 revision 与 revocation，否则在 gate 内读 `storage_metadata`。
- `is_revision_change` 只认 `sqlx::Error::Protocol` 且消息以 `"frame storage: read revision changed;"` 开头；跨 API/错误包装的路径用 contains 版本。前缀是错误分类合同。

**Depth / deletion test**

- 删除该 Module 会把 privacy/storage revision、gate/lease 顺序、导出元数据 token、SQLite/Hybrid 投影与预算、preview 截断、hydration 和错误分类推回所有 db 读模块、redact worker、engine 搜索路由与 App 调用点；复杂度不会消失，且会把安全准入复制成多份。
- `StorageReadToken`、`consistent_read` 与 `read_with_preview` 共享同一准入与重试协议；把 token/admission 拆成 `token.rs`、读取拆成 `payload.rs` 会迫使私有字段与 gate/lease 顺序变成跨文件 interface，并让同一协议的两个阶段分开评审。没有第二种存储后端或第二个准入策略需要独立 seam。

**Behavior clues（不在本项修复）**

- C146-B1：`frame_payload_previews` 在纯 SQLite 模式直接返回空 `BTreeMap`（`:237-239`），而 `frame_payloads` 有 SQLite 回退；调用方必须把空 map 当作“没有 preview”，不能当作“没有数据”（`db/frames.rs:1296`）。
- C146-B2：privacy 变更被包装成同一种 revision-change 协议错误，因此也走 `consistent_read` 的完整重试；其他错误不重试。包装层必须保留该前缀，否则重试失效。
- C146-B3：`storage_export_token` 不占 payload 读取 lane、不持文件租约，最终 `admit` 才拒绝删除/隐私变更；三项测试固定了“录制可继续、删除/脱敏必须撤销”的边界。
- C146-B4：Hybrid preview 在 SQL 里按 `chars*4` 计入准入，解码后再逐文件截断并丢弃全文；SQLite preview 用 `SUBSTR` 截断，保留嵌入 NUL 的终止语义。`debug_assert!` 要求 preview 只配 `Projection::Search`。
- C146-B5：`read_token` 的先租约后 gate 顺序是 cleanup 死锁修复的一部分；取消 decode 与 shutdown 的测试依赖租约排空，不能改成普通的按需加锁。
- C146-B6：`is_revision_change_message` 用 contains，`is_revision_change` 用 `starts_with`；两者对包装误差的容忍度不同，跨 API 层应使用 message 版本。

**风险与下一步**

- 真实 SQLite/Parquet、并发写入、cleanup、shutdown、隐私撤销、Windows/Linux 与长运行未验证；7 项测试为静态核对，acceptance 仍 not-run。
- 保持单一读取准入 owner；若出现第二种存储后端、独立读取协议或非 `DatabaseManager` 的消费者，再以具体变化重定 seam；B1..B6 不在本项顺手修。

## C198 `crates/screenpipe-redact/src/adapters/rfdetr.rs` — reviewed + keep

**Interface 与调用方**

- 公共面：`RfdetrConfig`（`:117`，含 `default_model_path` `:188`、`HF_DOWNLOAD_URL` `:200`、`EXPECTED_SHA256` `:209`、`ensure_model_present` `:221`）、`RfdetrRedactor`（`onnx-cpu` 下 `:387`，否则 stub `:730`）、`load_or_download`（`:397`）、`load`（`:405`），以及 `ImageRedactor` 的 `name`/`version`/`detect` 实现（`:687-702`）。`RFDETR_VERSION` 是 `pub(crate)`（`:80`），`inference_windows`/`suppress_overlaps` 是 `pub(super)` 测试 seam（`:637`、`:661`）。
- 生产 caller：App `apps/screenpipe-app-tauri/src-tauri/src/server_core.rs:1377` 与 engine `crates/screenpipe-engine/src/bin/screenpipe-engine.rs:2003` 都用 `RfdetrRedactor::load_or_download(RfdetrConfig::default())`；`lib.rs:274` 把 `RFDETR_VERSION` 计入组合版本；`image/worker.rs:100/108` 以 `Arc<dyn ImageRedactor>` 消费。examples `rfdetr_end_to_end.rs`、`rfdetr_continuation_audit.rs`、`rfdetr_tiling_check.rs`、`rfdetr_ep_probe.rs` 与 `tests/privacy_stress.rs:466/566` 使用同一 Interface。
- 同一 trait 有第二个 adapter `adapters/rfdetr_mlx.rs`；`ImageRedactor` 是真实的运行时 seam，本文件是 ONNX 侧的一个 Adapter。
- 文件内 9 项测试（`:765-960`，静态计数）：整帧窗口永不丢失、2×2 tile 覆盖全帧且重叠、重叠框抑制、缺失模型返回 `Unavailable`、默认路径、SHA-256 长度/十六进制、已知空串哈希、损坏模型返回 `Runtime`、`ensure_model_present` 对错误校验和文件的行为；其中 3 项整项受 `onnx-cpu` 门控。

**职责与关键不变量**

- 模型工件合同：默认 `~/.screenpipe/models/rfdetr_v38.onnx`，下载 URL 固定 `main`，下载后先校验 `EXPECTED_SHA256` 再原子 `rename`；`.partial` 可残留并由下次清理。版本、URL、SHA 必须一起升。
- 会话合同：`create_session_safe` 用 `catch_unwind` 把 ORT 初始化 panic 转成 `Runtime`；CPU path 固定 2 个 intra-op 线程、关闭 spinning、关闭 arena；CoreML/DirectML 作为 EP 链，CPU 作为回退。
- 推理合同：tiling 的第一个窗口永远是整帧，tiles 只是追加而不是替换；整帧 secret 框才做换行延展；跨 tile 用 IoU 0.55 抑制重复；logits 按类别 sigmoid 取最佳类别，再套 `conf_threshold` 与 per-class floor；坐标从窗口归一化映射回全帧像素。
- 特征关闭时 stub 对 `load`/`load_or_download`/`detect` 都返回 `Unavailable`，保证 trait 在无 ORT 构建下仍可接线。

**Depth / deletion test**

- 删除该 Module 会把模型下载/校验、EP/线程策略、tiling 与坐标映射、类别解码、secret 延展和重叠抑制推回 App/engine 调用点或 examples；9 项测试通过 `inference_windows`、`suppress_overlaps` 与配置面固定了最容易静默回归的 tiling/路径语义。
- 配置、下载与推理共享 `RfdetrConfig`、`RFDETR_VERSION`、URL/SHA 与同一 ONNX 输出布局；拆成 `config.rs` + `infer.rs` 会把“必须一起改”的模型工件合同与消费点分开，并要求公共路径 re-export 才能保持 examples/callers 不变。第二个 adapter 已由 `ImageRedactor` trait 承担 seam，不需要在本文件内部再造 seam。

**Behavior clues（不在本项修复）**

- C198-B1：`ensure_model_present` 在首次运行会真实下载约 60 MB 模型并校验 SHA；文件内测试只覆盖错误校验和路径，且明确接受“网络可用则 Ok、否则 Err”的两种结果，不是下载验收。
- C198-B2：`detect_input_size` 通过 `format!("{shape:?}")` 字符串匹配 320/384/512；新模型若用其他输入尺寸，会静默回退 384 并在每帧触发 ORT invalid-dimensions。注释已警告必须同步此清单。
- C198-B3：tiled inference 是 5 次前向（整帧 + 4 tiles），成本与召回权衡写在配置文档；整帧 secret 延展只对第一个窗口生效，这是结构性防过度打码，不是可随意放宽的标志。
- C198-B4：`RfdetrRedactor` 用 `Mutex<Session>` 串行化 `detect`，`detect` 走 `block_in_place`，要求多线程 tokio runtime；`create_session_safe` 只捕获初始化 panic，不捕获推理期 panic。
- C198-B5：版本/SHA/URL 的同步只是文档合同；测试只检查 SHA 形状与已知空串哈希，不证明磁盘上的模型与发布文件一致。模型升级只影响新捕获帧（worker 不回溯已处理帧）。

**风险与下一步**

- ONNX Runtime、真实模型、真实图像、EP（CoreML/DirectML/CPU）、网络下载与 macOS/Windows 差异均未运行；9 项测试为静态核对，acceptance 仍 not-run。
- 保持单一 ONNX Adapter；若未来出现第三种图像运行时、模型工件需要独立发布流程，或配置/下载需要被非推理 consumer 复用，再以具体变化重定 seam；B1..B5 不在本项顺手修。

## 批次结论

- 三项均 **reviewed + keep**，不新增切片计划，不改变产品代码、依赖、配置、模型或权限文件。
- C118 是单文件、单安装产物的客户端权限闸门；C146 是 SQLite/Hybrid 共用的读取准入与 payload 组装 owner；C198 是 `ImageRedactor` seam 上的 ONNX 适配器。三者均不因行数或“文件内有多个分区”拆分。
- C118-B1（TS 14 条 / Rust 19 条默认白名单漂移）与 C129-B1 是同一已记录事实；它是权限合同修复线索，不是结构拆分理由。
- 真实 Pi/curl、TS 测试、SQLite/Parquet、ONNX/模型/真实图像、App 与平台验收均 not-run；三个候选 acceptance 仍 not-run，integration 仍 not-integrated。
