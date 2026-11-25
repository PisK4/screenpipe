# 039 后续：保留项与 core／a11y 职责复核

## 范围、基线与证据级别

本报告只调查指定的 9 项：复核 039 的 R17–R19，并首次补查下表其余 6 个候选。其余 6 项按路径标识，不占用或臆造 039 的 R21–R25 编号。本报告不是全仓收敛记录，也不是实施规格。

- 调查日期：2026-11-25。
- 当前实施基线／本报告全部源码与 caller 行号所属提交：`e7203685b6f933116be7a5f9f825b653c775f163`，下文记作 I。
- 039 的固定研究基线：`c8f42f664c8faf112195da96a0ffc2f297475315`，下文记作 B。
- 039 研究文档所在提交：`14b02b63481333ee5e86ba80f3468052b4eec810`。本调查不改写其历史文档。
- 阅读工作树：`feature/refactor-control`；开始及写报告前核对 HEAD 均为 I，工作树无已有修改。九项磁盘文件的 `git hash-object` 与 I 的 blob 逐项一致。
- B→I 的九个指定路径无内容差异、改名或删除。这只证明目标文件未漂移，不证明 caller 未变；下文另外核对了 I 的实际 caller。
- 本任务只进行源码、测试源码、Cargo／模块配置和项目文档的静态阅读。**所有产品测试、构建、真实平台／模型验收均为 `not-run`**。未启动产品／采集，未读取用户录制、凭据或 editor 状态，未访问外部服务，未修改产品源码，未提交。

行数含注释、空行及同文件测试；实现／测试边界是物理分区，不是复杂度评分。

| 039 标识或路径 | I 的 blob | 总行数；实现／内嵌测试分界 | 静态结构建议 |
|---|---|---|---|
| R17 `crates/screenpipe-semantic/src/parsers/families.rs` | `9abb35e4c00a9bf90c199789b162ec0fad694ee8` | 2207；无内嵌测试 | 保持现有深模块；定向复核，未逐一重审全部平台变体 |
| R18 `crates/screenpipe-redact/src/pipeline.rs` | `53a42b0aa84abca855046c88289eca3b7e4b5cf7` | 989；测试从 580 开始 | 保持 |
| R19 `crates/screenpipe-secrets/src/store.rs` | `c061f5fecfeba2068df7d35c16189667e7011523` | 1702；测试从 860 开始 | 保持 |
| `crates/screenpipe-core/src/pii_removal.rs` | `3fffac22bd48784d84360b2d43f7a121526f7f7a` | 1249；测试从 269 开始 | 保持；不与 required release gate 合并 |
| `crates/screenpipe-core/src/health_diagnostics.rs` | `6ffedd765cddc92fc046b9c8557eedeb937b9f28` | 974；测试从 626 开始 | 保持 |
| `crates/screenpipe-core/src/memories/external_sync.rs` | `f32ab4d1e8a402ebbc3e5fc8600728dbfc9b9be5` | 1069；测试从 573 开始 | 建议有界整理：外部记忆格式与通用原子文本写入的归属 |
| `crates/screenpipe-core/src/workflows/workspace.rs` | `269db04676320057a3ea68bfd804fb6fc49c2e58` | 830；测试从 400 开始 | 保持 |
| `crates/screenpipe-a11y/src/platform/retained_tree.rs` | `b2fdfff918b92235375f25e88e448a47f04f66a2` | 843；测试从 439 开始 | 保持；真实 Windows 宿主证据未执行 |
| `crates/screenpipe-a11y/src/tree/electron_docs.rs` | `9b3b43f940cd193d5af030774b74343c88d484e2` | 807；测试从 472 开始 | 保持；递归上限说明需补独立证据 |

“保持”是当前 interface／locality 的结构判断，不是功能正确性认证，更不是永久豁免。任何产品改动仍须走独立 SDD、相关本地验证及真实 acceptance；不能用这份静态证据替代。

## 1. R17：FamilyParser 的有序语义降级

**身份**：提交 I=`e7203685b6f933116be7a5f9f825b653c775f163`；路径 `crates/screenpipe-semantic/src/parsers/families.rs`；blob `9abb35e4c00a9bf90c199789b162ec0fad694ee8`。

### 实际 interface 与规则

- `FamilyParser`（20–23）只保存 family 与 manifest；六个构造入口在 26–73，manifest 的属性需求、优先级和 parser version 在 75–100。公开能力通过 `SemanticParser::manifest/parse`（103–131）提供，不向 caller 暴露各平台 helper。
- `parse(context, tree) -> Result<ParseOutcome, ProjectionError>`：没有 family profile 时 `NotHandled`；实现结果为空也是 `NotHandled`，不是声称该屏幕已被识别为空。该实现读取输入树，未发现 I/O／模型调用。
- conversation 的顺序在 133–189：结构 marker → labeled UIA turns → Fluent control turns → Fluent chat list → Discord action anchors → macOS Codex surface／Chromium chat list。前一种已产生消息时不能并行汇合后续路径，否则可能重复或改变身份依据。
- mail 的顺序在 494–566：结构消息 → mail list rows → Gmail persisted parser／Proton 原生结构 → abstain。document 的 surface、search-field 排除、最大正文候选和标题 fallback 在 659–709；task 的结构字段和状态优先级在 712–837；calendar／terminal 在 839–961。
- `MAX_STRUCTURAL_CANDIDATES=256`（18）被 marker 候选收集（1702–1729）等路径使用；它不是全部树遍历的统一硬上限。marker cap 在去除祖先候选之前生效，不能因整理而改成 cap 之后收集。
- 共享正文上限 48 KiB 在 1767–1795，UTF-8 安全截断在 1838–1847；相邻重复文本、动作标签排除、已选 tab、native message id 和 duplicate key 等规则在 1797–2207。UIA buffer 的专属上限声明在 1073–1075，未将其冒称所有平台变体已逐行核实。

### I 的真实 caller、导出与测试

- `crates/screenpipe-semantic/src/parsers/mod.rs:9,19`：模块私有、类型从原 `parsers::FamilyParser` 路径导出；`:25–48` 构建 builtin registry，并在 35–41 注册各 family。
- 注册顺序本身不是最终执行顺序：`crates/screenpipe-semantic/src/registry.rs:112–131` 按 scope precedence、version specificity、priority、id 排序；`:135–145,173–209` 执行候选链、记录错误并继续 fallback。这是当前读取的新 caller 证据，而非仅沿用 039 的行号。
- 生产消费端是 `crates/screenpipe-engine/src/semantic_worker.rs:222–233,343`：创建 builtin registry，之后通过 registry 对转换后的树执行 parse；未直接访问 family 内部 helper。
- `crates/screenpipe-semantic/tests/family_parsers.rs:42–89` 的 fixture helper 走真实 builtin registry；`:94,111,139,261,275,287,301` 定位 conversation／leaf task／mail／document／task／calendar／terminal fixture；`:501–535` 检查 app override→family 的 abstain 链。`:315,348,419,465,565,633,722–766` 等为平台变体与误识别回归定位。
- `crates/screenpipe-semantic/tests/messaging_contract.rs:54,88,195,202` 定位时间、actor/body、存储状态名和版本失效合同；本次定位而未全读所有 fixture。
- `crates/screenpipe-semantic/Cargo.toml:8–23`：生产依赖为确定性的树／哈希／时间处理；fixture 的 serde_json／tempfile／core 等在 dev-dependencies。没有为本调查启用 feature 或执行 Cargo。

### Depth／locality／deletion test 与建议

**保持**。当前 caller 只需选择 registry／family，复杂的 app marker、actor/time/identity、ordered fallback、正文预算留在 module 内；小 interface 具有实际深度。删掉 module 后这些识别和降级知识会回流 registry 或 semantic worker，而不是消失。把每个 helper 单独公开只会增加 caller 要了解的格式和顺序。

代价：2207 行的变体导航仍有成本，conversation 专属路径占比较高；未来若有独立变更证据，可在保留原公开类型及分派顺序的前提下按 family 内聚抽取实现，但当前没有据此批准一次全面物理拆分。本次没有完整重审 macOS Codex、labeled／Fluent／Chromium 的全部函数体，不能把此项标为全分支重新验收完成。B08 的 cap 可见性问题独立保留，不改 cap、不添加新产品警告。

## 2. R18：Pipeline 的三种错误合同

**身份**：提交 I=`e7203685b6f933116be7a5f9f825b653c775f163`；路径 `crates/screenpipe-redact/src/pipeline.rs`；blob `53a42b0aa84abca855046c88289eca3b7e4b5cf7`。

### 实际 interface 与规则

- `PipelineConfig`（41–61）默认 AI 最少 12 chars、regex spans 达 5 时跳过可选 AI，policy 使用其原默认值；`Pipeline` 与构造入口在 128–188。pseudonym 由可选 `Arc<Pseudonymizer>` 配置。
- regex → policy → AI 的处理顺序、span-less 输出保留、原输入上的 regex spans／RedactionMap 一致性在 65–125、471–576。不能假定返回 spans 包含全部 AI 检出：当前合成输出保留 regex 的 spans，AI 主要替换 redacted 字符串。
- 普通 `redact_batch`（471–563）允许 AI 错误后返回 regex 结果并记录错误链；batched 路径（193–319）合并相同 cache miss，再按 backend preferred size 推理，保持原输入位置及顺序；backend 返回数量不符按错误处理后保留 regex 结果。`batch_size.max(1)` 避免零分片。
- `redact_complete`（423–450）在达到既有阈值且有 AI 时传播 detector error，不能复用普通 fallback 的成功判定；它本身不等价于“必须有模型”。
- `RequiredPipeline`（322–383）、`required_session/redact_required`（393–405）首先要求 `provides_model_detection`，即使短文本／regex 已匹配也不能用 regex-only 结果认证 required processing。每次 step 可返回 `None` 继续，错误传播；同步完成包装在 step 间 `yield_now`。
- 普通、complete、required 的 cache namespace／policy identity 不同（214、333–337、407–428、486），不能为了消重复而混成一个缓存成功语义。这里没有新增 timeout、remote backoff 或调度控制。

### I 的真实 caller、导出与测试

- `crates/screenpipe-redact/src/lib.rs:73,86` 保留 `pipeline::Pipeline` 和 crate 根重导出路径；`:153–248` 的 Redactor／RequiredRedaction 合同要求 concurrent-safe、不持久占锁、batch 顺序保留。
- `crates/screenpipe-redact/src/worker/hybrid.rs:10–26` 的 `CompleteRedactor` 显式调用 `redact_complete`，用错误传播区别于普通处理。
- `crates/screenpipe-redact/src/worker/release.rs:92–119` 为每个字段保存 `required_session`；`:141–143` 明确 partial record 在原子发布前不可见。caller 确实依赖这三种入口的差异。
- 构造 caller 定位：`apps/screenpipe-app-tauri/src-tauri/src/server_core.rs:1294,1316,1329`；`crates/screenpipe-engine/src/bin/screenpipe-engine.rs:1868,1897,1910`；`apps/screenpipe-app-tauri/src-tauri/src/feedback_redact.rs:41` 使用显式 feedback policy。这里只定位构造选择，未执行任一宿主。
- 同文件测试区 580–989；实际抽读 765–866：默认 secrets-only（765）、AI 顺序（781）、唯一 miss batching／缓存／原序（794）、span-less 输出（825）、repeat cache（843）、全 batch AI failure fallback（855）。pseudonym 与默认 policy 测试另定位到 905、918、955、972。
- `crates/screenpipe-redact/tests/privacy_release.rs:164–168` 直接断言 regex-only 不能认证 required processing。最初猜测的 `pipeline_correctness.rs`／`required_text_release.rs` 不存在，已经改为真实测试路径，不将猜测写成证据。
- `crates/screenpipe-redact/Cargo.toml:83–109`：默认 features 为空；ONNX、CoreML、DirectML、OPF、MLX 各自启用。静态合成 adapter 测试不能证明真实 backend 能力。

### Depth／locality／deletion test 与建议

**保持**。module 封装的不是参数转发，而是 policy、可选降级、required 能力、batch/cache 顺序的组合。删除它会迫使 release/hybrid/feedback 等 caller 自己复制这套区别；按“regex/AI/cache”机械拆文件会把安全相关判定分散。约 579 行非测试实现与同 subject 测试相邻可保留。

代价：serial／batched／complete／required 有刻意重复，但抽公共 helper 必须先证明三个错误合同和各自 namespace 不变；本报告不作“统一错误处理”或重新锚定 AI spans 等行为修正。真实模型、缓存压力、调度时延未验证。

## 3. R19：SecretStore 的凭据数据库生命周期

**身份**：提交 I=`e7203685b6f933116be7a5f9f825b653c775f163`；路径 `crates/screenpipe-secrets/src/store.rs`；blob `c061f5fecfeba2068df7d35c16189667e7011523`。

### 实际 interface 与规则

- `secrets_database_path`（25–33）与生产 `open_for_data_dir`（307–329）把凭据指向独立 `secrets.sqlite`；显式 path／外部 pool 构造入口仍保留，不能把 `new(pool, key)` 当与生产 owned-path 生命周期完全相同。
- process-wide pool cache、canonical physical path key 在 35–92。连接 options（97–106）是 DELETE journal、FULL synchronous、mmap=0、busy timeout=5s，owned pool（112–183）单连接且无 idle/max lifetime churn。
- 首次 open 在 pool cache 锁内准备 quarantine reserve，再取 coordinator write permit；已登记 hard fault 必须关闭旧 pool、检查／验证或 quarantine 后才重新准入。失败 open 不缓存；15s 等待旧 pool 关闭超时会传播错误，不自动重建有确认损坏的凭据库。
- `DatabaseErrorHook`（41–64）只桥接 typed SQLx error；JSON、crypto、filesystem 失败不能冒充主库故障。owned store 每次操作通过 `operation_database`（500–508）重新解析当前 verified pool，避免长寿命 store 留住退休 generation。
- CRUD／JSON 入口在 518–715。写入先取 write permit；无 key 的行用 base64+全零 nonce；读取按行 nonce 区分格式，encrypted 行无 key 必须报错（611–651）。不能改为以当前进程的 encryption flag 推断全部行格式。
- refresh lease（559–608）持久在凭据 DB；只有 owner 相同或过期才能获取，release 带 owner 条件，避免释放后继 owner 的 lease。它是跨进程 credential 兑换协调，不是 caller 内局部 mutex 的替代品。
- legacy 迁移（364–498）只读旧 capture DB，把行和完成 marker 在 destination transaction 中一起提交；recovery（336–362）要求 caller 持独占 source ownership，重放绕过一次性 marker、保留 ciphertext/nonce/expiry。
- enable／disable 格式转换（720–817）取 writer permit后逐行转换，不是全表单事务；出错可留下混合格式。当前 `get` 支持逐行识别，不能借结构调整把其改为全有或全无。writer permit helper 在 837–858。

### I 的真实 caller、导出与测试

- `crates/screenpipe-secrets/src/lib.rs:16,22–25`：store 模块私有，原 crate 根路径导出 `SecretStore`、pool/path/error hook。单独 crate 已分出 crypto/keychain/migration/state/telemetry，不是全部凭据逻辑仍未分层。
- `crates/screenpipe-connect/src/connections/mod.rs:522–538,573–606` 实际使用 `get_json/set_json/delete`，并由 caller 维护旧文件 fallback；load 与 save 的 fallback 合同并不相同，不能在 store 抽取时统一。
- `apps/screenpipe-app-tauri/src-tauri/src/chatgpt_oauth.rs:260–286`：有界等待 lease、作为 owner 执行 refresh、之后带 owner release；core pipe 的对应使用定位到 `crates/screenpipe-core/src/pipes/mod.rs:1920,1966`。
- `apps/screenpipe-app-tauri/src-tauri/src/commands.rs:2368–2455`：启用时逐目录重加密，关闭时先检查 encrypted count／取现有 key／全部处理成功后移除 opt-in flag。caller 对错误和顺序有依赖，不只依赖类型签名。
- `crates/screenpipe-db/src/storage/lifecycle.rs:475–507`：在保留 legacy migration source 前调用 `recover_legacy_source`，失败保留两份文件，关闭连接后再处理生命周期。
- 当前 shutdown/recovery caller 还定位到 `apps/screenpipe-app-tauri/src-tauri/src/recording/db_wedge.rs:306`、`server_core.rs:584,1060,1078,1510` 的 `close_all_secret_pools`。这些 caller 只定位，未逐项重审全部恢复分支。
- 同文件测试从 860 开始；故障 generation／lease／retry／verified corruption 分别定位 893、925、969、997；双格式读取 1124／1144、转换 1158／1197；path aliases 1299；迁移与 capture WAL 隔离 1316；quarantine 1405；回滚重试 1435；coordinator 等待 1514；checkpoint storm 1544。实际抽读 1120–1199、1310–1424，不把测试名索引当所有函数体已读。
- `crates/screenpipe-secrets/Cargo.toml:7–16,25–28` 直接依赖 SQLx／sqlite coordinator／crypto；tempfile、serial_test 支持隔离测试。未打开真实 secret DB／keychain。

### Depth／locality／deletion test 与建议

**保持**。约 859 行实现把 physical path、verified pool generation、writer、行格式和 refresh lease 收束为一个凭据 owner；caller 不必知道 nonce 或准入规则。删除此 module 会使 App、CLI／Pipe、connect、DB recovery 重建同样的 pool/key/lease 知识。将 open、CRUD、lease 各自变成独立 writer owner 反而破坏 locality。

代价：保留较长实现与大量临时 DB 测试；下一次 lifecycle 修改仍需串联 coordinator、caller 及故障测试。B09 的逐行转换／混合态属于待明确的行为合同，不在本次改为事务，也未复现中断场景。

## 4. core/pii_removal：可选采集时 pattern filter

**身份**：提交 I=`e7203685b6f933116be7a5f9f825b653c775f163`；路径 `crates/screenpipe-core/src/pii_removal.rs`；blob `3fffac22bd48784d84360b2d43f7a121526f7f7a`。

### 实际 interface 与规则

- 非测试实现只有 268 行，主要为有序 `PII_PATTERNS`、专属 context pattern 与 RegexSet（9–184）。同步入口是 `remove_pii`（186–233）、`remove_pii_from_text_json`（239–252）、`contains_pii`（255–257）、`get_pii_type`（260–267）。无 I/O／模型请求／release receipt。
- `remove_pii` 先对原输入运行 RegexSet；无命中直接复制返回。先做 context 特殊替换以保留 label，再按原先命中的 pattern 索引顺序依次处理。部分 provider token 使用 capture 保留末尾 delimiter（206–225）；重排／去重 pattern 不是纯结构变动。
- `get_pii_type` 返回 pattern 顺序中的第一个命中，不是全部类型；OCR JSON 入口 clone 每条 map，仅改 `text` 字段，保留坐标和其他字段。
- `crates/screenpipe-core/src/lib.rs:64–68` 在 `security` feature 下同时导出 module 路径及根函数；`Cargo.toml:62–70` 默认启用 `security`。这两个兼容路径都应保留。
- `docs/pii-release-gate.md:3–20,80–85` 明确可选 capture pattern filter 与 required model receipt 分离。本 module **不是** PII release gate 的准入／认证 owner，也不能替代 R18 的 required processing。

### I 的真实 caller 与测试

- `crates/screenpipe-capture/src/paired_capture.rs:711–728` 按既有 `use_pii_removal` 开关在持久化前处理文字和 OCR JSON；`:1134` 使用 JSON helper。禁止因本次整理将同步 filter 改成会阻塞录制的模型操作。
- `crates/screenpipe-audio/src/transcription/transcription_result.rs:116–138` 对新文本及 previous-transcript update 都遵守同一个开关。
- a11y 三平台实际引用定位：`platform/linux.rs:448,463,583,620,651`、`platform/macos.rs:599,953–959,2444–2447`、`platform/windows.rs:1297–1298,1360–1361`。这些 caller 的 OS 调用未运行。
- 另有 `crates/screenpipe-engine/src/routes/content.rs:499–505` 与 `semantic_worker.rs:473` 的旧模式调用，未将模块“纯函数”误写成仅在单一采集入口使用。
- 内嵌测试 269–1249 占大部分行数；基本匹配 274–319、phone false positives 357–396／1138–1249、OCR 保留字段 520–574、provider prefix/边界 731–800。本次实际抽读 269–320、731–802；其余测试定位而未逐个通读。跨 caller 回归另定位 paired_capture.rs:1526,1545,1555 与 transcription_result.rs:412–535。

### Depth／locality／deletion test 与建议

**保持**。单一有序 pattern owner 通过四个纯函数服务多个采集表示。删除它会让 OCR／AX／audio 各自复制 regex、顺序和 delimiter 规则；把 pattern／replacement 分成需 caller 协调的模块反而使同一规则四散。1249 的物理行数主要来自同 subject 测试，不构成独立拆分动机。

代价：现有可选模式与 required gate 需要保持明确命名／证据边界；regex recall、false positive、真实录制性能都未在本任务验证。未整理重复 provider pattern，未改变开关默认值或扩大过滤范围。

## 5. core/health_diagnostics：观察、归因和启动 checkpoint

**身份**：提交 I=`e7203685b6f933116be7a5f9f825b653c775f163`；路径 `crates/screenpipe-core/src/health_diagnostics.rs`；blob `6ffedd765cddc92fc046b9c8557eedeb937b9f28`。

### 实际 interface 与规则

- 数据结构 18–147、状态入口 156–331、启动 checkpoint 333–475、`snapshot`／投影 478–624；测试从 626 开始。
- `snapshot(audio_disabled)`（484–487）只 clone 已观察到的 state，再投影；不主动找 binary、spawn process、下载模型或读取 checkpoint。**不能把整个 module 叫零 I/O**：`begin_startup`（386–419）读旧 checkpoint、检查 PATH／环境变量名称是否存在并写新状态。
- `STATE` 与 `STARTUP_WRITER`（148–154）职责不同；锁顺序为 startup writer→state，写磁盘前释放 state（344–365）。慢 startup 写入不能使媒体观测／health 读等待该磁盘 I/O；startup writer 自己仍是同步串行写入，不等于后台无等待。
- `MediaOperation`（202–276）在 start/finish/Drop 生命周期点统计；错误 Display 格式化在共享锁外；Drop 用 saturating_sub，取消不泄漏 running count。按 pipeline 保存失败，一个 pipeline 的成功不能清除另一个的故障。
- audio completions 为一分钟滚动事件，至多 4096（227–238）；detail 最多 2048 chars（367–369）。transcription generation（283–311）拒绝迟到旧模型状态；snapshot 对过期失败、未知、下载中、可选 ffprobe、audio_disabled／media_required 作不同投影，不能把“未知”强行改为坏状态。
- `write_startup`（333–339）为同目录 tempfile+file sync+persist；写错误更新 `data_dir_writable`，不向媒体 caller 返回 fatal error。未据此证明掉电持久性。

### I 的真实 caller、配置与测试

- `crates/screenpipe-core/src/lib.rs:38` 直接导出此模块；无专属 feature gate。
- `crates/screenpipe-engine/src/routes/health.rs:1949–1957` 消费 snapshot 的 dependencies/runtime/startup/faults，不触发发现流程。
- `crates/screenpipe-audio/src/utils/ffmpeg.rs:15–31` 用 guard 包裹真实编码操作；模型 owner `transcription/engine.rs:238–272` 在新建前取 generation，完成后报告 status。
- `apps/screenpipe-app-tauri/src-tauri/src/server_core.rs:355–363` 在启动时 begin/configure；CLI 对应入口定位到 `crates/screenpipe-engine/src/bin/screenpipe-engine.rs:527,629,814,940,1306,1696`。
- ffmpeg binary owner 在 `crates/screenpipe-core/src/ffmpeg.rs:129,185–187,461–500` 报告观察；其他媒体 owner 定位 hd_recorder.rs:491、snapshot_compaction.rs:588、video_utils.rs:1192。
- 已完整静态阅读内嵌测试：632 guard／按 pipeline 失败／旧 generation；676 slow checkpoint 不阻塞媒体与 health；731 checkpoint 失败恢复；756 可选 probe 不降级；814–966 状态矩阵、时间窗口、启动故障恢复。785 的 latency eval 有 ignored 标记，未执行，更不作为性能实测。

### Depth／locality／deletion test 与建议

**保持**。虽然输入事件多，module 统一回答的是“已观察到的依赖和运行状态说明什么”，而不是替 caller 发现或修复依赖。删除它会使 health route、媒体 owner、App/CLI 各自定义故障窗口、generation 与启动恢复。约 625 行实现内的两个锁边界有真实语义，贸然按 binary/model/startup 拆 owner 会使归因和锁顺序分散。

代价：全局状态测试需要隔离；如将来抽内部 startup writer，仍要验证串行 checkpoint 不覆盖新 phase，不能把慢 I/O 移进 STATE 锁。本任务未测真实启动、设备、延迟、磁盘失败。

## 6. core/memories/external_sync：记忆格式与跨领域文件写入

**身份**：提交 I=`e7203685b6f933116be7a5f9f825b653c775f163`；路径 `crates/screenpipe-core/src/memories/external_sync.rs`；blob `f32ab4d1e8a402ebbc3e5fc8600728dbfc9b9be5`。

### 实际 interface 与规则

- `MemoryEntry`（56–66）是 DB 无关的渲染形状；`Destination` 及常量（72–149）集中 filename、sidecar、owns_target、agent_context，防人类导出与 Agent startup 混用。
- schema=3（37）；Agent destination 的 `render_digest_with_count`（201–204）无条件返回静态 MCP recall guidance、entry count=0，不嵌入 memory rows。Claude Code 的 outer block 是 sidecar import，Codex inline guidance；Obsidian 为全 owned 人类导出、独立 connection id（98–130,176–230）。保留的 legacy agent caps 为 source compatibility，不借此次调查删分支。
- 人类导出按 importance DESC、updated_at DESC，最多 200（159,330–370）；格式、heading 转义、确定性由该 module 拥有。
- `splice_block`（405–441）替换第一段 marker，保留其前后 bytes；旧块缺 end 时把 EOF 作为 end。`remove_block`（446–462）缺 end 则报错。这是不同既有合同，不能合并成一个“统一修复 marker”策略。
- 文件入口 `write_atomic`／`write_atomic_full`（489–500）和 `remove_agent_injection`（505–530）**执行 I/O**。移除仅针对 agent destination，先改 outer file，再删 owned sidecar；NotFound 可忽略，其他错误传播，不是多文件原子事务。
- `write_file_if_changed`（532–563）跟随 symlink 写其 canonical target、比较 UTF-8 内容、不变则不写、创建父目录、同目录临时文件、write+sync、继承旧 permissions、persist；非 UTF-8 读取失败传播，不当作空文件覆盖。这里只有同文件 atomic replacement，没看到 CAS／多 writer 锁或父目录 fsync，不能扩大为跨 writer／掉电完整性承诺。

### I 的真实 caller、配置与测试

- `crates/screenpipe-core/src/memories/mod.rs:10` 保留现有公开路径；module 不依赖 DB 或 scheduler。
- `crates/screenpipe-engine/src/external_memory_sync.rs:310–440` 是实际调度侧消费：加载连接、执行 owned/full 或 marker/sidecar 写入，再检查 agent connection 是否于同步中断开并 cleanup。**core 文件 B→I 未变，但此 engine caller 已变**；已按 I 阅读该段，不把 core blob 相等误当调度器未漂移，也未全审 scheduler 全文件。
- `crates/screenpipe-connect/src/connections/mod.rs:764–800`：断开连接后执行 cleanup，失败尝试恢复 connection 以供重试，最后记录 tombstone。该错误／顺序必须由 caller 保留，不能移入无 connection 知识的 writer。
- 通用 `write_atomic_full` 已被非记忆职责复用：calendar/reminders.rs:223、notifications/store.rs:165、notifications/workflow.rs:163、first_run_summary.rs:234、disk_pressure_notifications.rs:114、workflows_runtime.rs:945–947、engine/agent_skills.rs:241,464。此处是符号定位，不宣称逐个宿主流程已经审完。
- 完整静态阅读测试 573–1069：614／644 防 raw memory/source-header 指令注入；658／678 sidecar/inline；708–785 人类格式／确定性；809–875 marker；889–1068 临时目录、无效 UTF-8、symlink+permissions、不变跳写、cleanup、不留 temp sibling。
- `crates/screenpipe-core/Cargo.toml:15,60` 已依赖 screenpipe-fs／tempfile；现有 `crates/screenpipe-fs/src/lib.rs:24–47` 只提供 file sync 等底层能力，**并没有相同的 atomic UTF-8 writer**。

### Depth／locality／deletion test 与建议

**建议有界整理，不立即拆源码**。记忆 rendering／destination／marker 仍是一个深 domain module；但通用原子 UTF-8 写入已成为跨领域能力，通过 `memories::external_sync` 路径服务通知、日历、skills 和 workflow，这是当前 caller 证据支持的归属 seam，不是因为 1069 行超过阈值。

独立切片的候选边界：让一个深文件写入 module 完整拥有 read/compare、symlink、permissions、sibling-temp/persist、UTF-8 错误规则；现有 `memories::external_sync::{write_atomic,write_atomic_full,...}` 兼容入口保留，优先重导出而非增加参数转发层。marker/domain 逻辑是否随 writer 接口保留在 memory 侧，以及新 owner 在 core 还是 screenpipe-fs，需要在该切片里明确，本文不预定新的公共 API。

Deletion test：删 renderer，排序、Agent/human 隔离、marker ownership 会回流 scheduler；删 atomic writer，多个领域会重复文件完整性知识。两组复杂度均有独立存在理由，不应把它们变成 caller 自己执行的步骤。

代价与前提：需要所有已知 caller 的导入兼容、现有字节级 fixture、跨平台替换/权限失败和 cleanup 顺序验证；不能顺手改变 marker malformed 语义、disconnect 重试或同步 connection 检查。现有 screenpipe-fs::sync_all 的 macOS ENOTSUP fallback 与本文件直接 `File::sync_all` 不同；是否复用它属于行为选择，不能在“机械搬移”中悄然启用。本任务不将该差异断言为已复现缺陷。

## 7. core/workflows/workspace：有界持久草稿状态机

**身份**：提交 I=`e7203685b6f933116be7a5f9f825b653c775f163`；路径 `crates/screenpipe-core/src/workflows/workspace.rs`；blob `269db04676320057a3ea68bfd804fb6fc49c2e58`。

### 实际 interface 与规则

- TASKS／state/readiness（10–71）、Change（74–85）、pause/start（89–137）、apply（139–263）、发布／retry／receipt（266–365）、normalization 校验（369–398）属于同一 durable workspace 状态机；研究策略在 prompt，HTTP／持久化在 caller。
- readiness：无 cycle 仅 discover；pause 后自动 discover 等 24h，complete 后等 1h，避免 completion event 自激；pause 恢复同一 cycle／drafts；新周期保留各角色至多 8000 chars 研究 note，窗口为 checkedThrough−2h、默认 7d、下限 90d。
- apply 的顺序是 task→expected_revision→running→非空 note，再校验 action。checkpoint 不收 draft/payload/assignee；draft ownership、handoff、自交接必须真改 payload、review finish 必须走 catalog atomic commit 都在该 owner 内。
- history 最多 30、drafts 最多 200、JSON 最多 2,000,000 bytes；不保证 `Err` 时传入内存 Value 一定未变：容量检查（251–255）在 action 变更之后。当前 HTTP caller 对 clone 操作并在 `?` 错误时不 persist；不可在重构中无证据承诺所有错误路径自动 rollback。
- `check_publish`／`publication_payload` 允许重试取得已发布 receipt，但不能用不同 payload 隐藏另一修改；retry guard 根据 draft version、running/open/review owner 拒绝迟到更新。发布时 workspace 与 catalog 必须一起持久化，不由这些纯内存函数自行写盘。
- `validate_publication` 检查 workflow/stage/procedure 项数量不被 normalization 静默缩减，不认证真实来源正确性，也不代替 caller 的证据验证。

### I 的真实 caller、配置与测试

- `crates/screenpipe-core/src/workflows/mod.rs:7` 公开导出；`workflows/pipeline.rs:30,61,90` 选择 workspace task／endpoint，`pipes/mod.rs:8106–8107` 添加对应运行引导。
- 已读 `crates/screenpipe-engine/src/routes/workflow_workspace.rs:1–260`：权限身份检查、context、publish/finish、持久 retry guard、WRITER 锁、late stop 检查、clone→apply→persist→notify 顺序。`:251–258` 是上述 Err 内存变更不持久化的真实 caller 证据。
- 已读 `routes/workflow_catalog.rs:435–544`：耗时验证在锁外，取得 WRITER 后重读并复核 workspace/catalog revision、token、cycle end，再 reconcile、`workspace::published` 与 catalog 一起 persist，之后 notify。不能把一个 draft 发布误写成整个窗口 coverage 已完成。
- 完整阅读内嵌测试 400–830；checkpoint 404／444，retained notes 466／503，hourly discover 530，stop/resume 574，retry guard 613／635／670，procedure 695，receipt/payload 706，自 handoff 746，多 drafts 773，completion/stale revision 799／818。
- `crates/screenpipe-engine/tests/workflow_catalog_contract_test.rs:278–324` 定位真实路由的 publication／retry 拒绝误 reject 覆盖，未执行。没有重审全部 HTTP 和 UI 的草稿交互。

### Depth／locality／deletion test 与建议

**保持**。非测试实现不足 400 行，830 总行数主要反映相邻状态机测试。删除该 module 后，每个 HTTP task、catalog publish 和 scheduler 都需要知道 ownership、revision、paused、retry guard、completion 规则，复杂度将回流多方。按 action 拆 handler 或新增 adapter 会使一个状态机的 guard 分散，而非加深 module。

代价：JSON Value 形状依赖和 String 错误保持现状；若将来引入强类型，应作为完整迁移切片保留格式与 caller 合同，不在这次结构调查夹带。未验证真实 Agent 写回、并发、取消或磁盘故障。

## 8. a11y/retained_tree：provider-independent continuation owner

**身份**：提交 I=`e7203685b6f933116be7a5f9f825b653c775f163`；路径 `crates/screenpipe-a11y/src/platform/retained_tree.rs`；blob `b2fdfff918b92235375f25e88e448a47f04f66a2`。

### 实际 interface 与规则

- `pub(super) Element/Provider/Progress/RetainedTree`（14–79）只对 platform 父模块可见。Provider 三个方法 refresh/first_child/next_sibling 原样返回关联 Error；Progress 为 Complete／Deferred／Capacity。
- tree 持有 identity→path/handle、work queue、root、revision；`changed`（233–258）接收 K，未知 identity 返回 false；结构变动清该 branch，property 变动保留 children。
- branch property refresh（127–152）保留 traversal continuation，重复通知合并至有界 follow-up；`refresh_matching`（162–228）按 limit/deadline，可排除某 ancestor control，value/identity 变动时使旧后代失效。
- `advance`（266–409）由 caller 提供 provider call budget、node cap、deadline；Deferred 保留 continuation，node cap／128-depth／重复 identity 以 Capacity 表达；identity 变化 resync，provider error 用 `?` 传播。这是 cooperative 边界，不保证单次 native call 能被 deadline 中断。
- revision 只服务实际变更后重投影；node/path helper 在 411–436。生产实现约 438 行，843 的其余部分是状态机测试。

### I 的真实 adapter、cfg 与测试

- `crates/screenpipe-a11y/src/platform/mod.rs:5–6` 为 `cfg(any(target_os="windows", test))`；纯状态机 tests 可在非 Windows 编译，但不能据此代替 Windows COM 宿主验收。
- `platform/windows_uia.rs:369–387,458–519,820–840`：实际 `RetainedUiaCapture` 包装 tree，Provider 使用 RuntimeId／IUIAutomationElement，refresh/navigation 各记两个底层 provider calls；导航 null/E_POINTER 被 adapter 转为 None，其他错误传播。
- 已读 `windows_uia.rs:881–1103`：先做 fresh browser document validation、处理有界 notice、event overflow/unknown identity recovery，再扣减 event/provider calls 后 `/2` 传给 tree.advance；映射 Capacity/Deferred 到真实 partial projection，并仅在 revision 变动时 clone root。
- 不能把模块头的“Only identities enter via events”扩写成“所有事件回调都不携 handle”：`windows_uia.rs:264–300` 的有界队列存 AddRef clone 的 COM proxy，callback 不取 RuntimeId，owner walker 在 975–993 才解析 key 并调用 changed。tree 的 key seam 与 adapter 的 callback 队列是两层不同边界；这里按实现记录，不修改 callback。
- 完整阅读 tests 439–843：525 大 baseline resume／后段变更不重走 prefix，551 branch 删除，577 零预算和 cap 后 property 更新，600 resync，614 privacy refresh，643 浅 unchanged，669 document 失效，701／758 repeated notification，732 nested document 排除，797 stale identity。
- `Cargo.toml:11–18,51–86` 分离 DB optional／OS native dependency；没有启动 Windows VM／UIA，也没运行 native tests。

### Depth／locality／deletion test 与建议

**保持**。这是已从 Windows adapter 中抽出的深纯状态机，隐藏 path/identity/continuation/revision 的耦合，adapter 只需实现 Provider 并给预算。删除后 native UIA owner 将重新携带整套恢复和遍历算法；进一步把 queue、entries、mutation 拆成各自公开模块会迫使 caller 协调不变量。

代价：保留局部平台可见性与 generic Fake tests；真实 COM 延迟／callback apartment／privacy fresh URL 必须另有宿主证据。未把预算检查误称硬实时上限，也未声称模块头的句子足以证明 handle 线程安全。

## 9. a11y/electron_docs：已分组的 editor-state fallback

**身份**：提交 I=`e7203685b6f933116be7a5f9f825b653c775f163`；路径 `crates/screenpipe-a11y/src/tree/electron_docs.rs`；blob `9b3b43f940cd193d5af030774b74343c88d484e2`。

### 实际 interface 与规则

- 单入口 `resolve_electron_doc_path(app_lower) -> Option<String>`（68–90）按 lowercased app dispatch，catch_unwind 后以 None fallback；不识别／缺数据／读取或形状错误也返回 None，没有把 caller 变成 editor config 专家。
- 文件内部已经用 obsidian（92–200）和 vscode_fork（202–427）组织；共同 CachedJson/read_cached 在 429–470；非测试实现约 471 行，不是 807 行无分层实现。
- Obsidian 根据 config 中首个 open vault、workspace active leaf 找文件；只接受 file-bearing view，递归 helper 在 162 起显式使用 MAX_JSON_DEPTH=64（44）。这只界定该 JSON walk，不是全部 I/O 的耗时／字节硬预算。
- Code／Insiders／Cursor／Windsurf／VSCodium／Trae 映射在 211–220。选 workspaceStorage 中 `state.vscdb` 文件本身 mtime 最新项（279–295）；这是当前启发式，不是已验证的系统前台身份合同。
- 读取 SQLite 用 URI `immutable=1` + READ_ONLY|URI（310–339），不重放 WAL／写 editor DB；读 memento、activeGroup、MRU（缺省／越界 fallback first editor）、双层 JSON，只接受 scheme=file 的 fsPath（373–398）。
- CACHE_TTL=800ms（50），cache 按路径、每个 cache 存一个 Value；文件读取／SQLite read 在 mutex 外，缓存命中／更新在锁内。该 module 同步读本地文件，TTL 不覆盖所有目录枚举成本，不能叫零 I/O／固定毫秒完成。
- 模块头 29–32 声称 recursive JSON walks depth-bounded；VS Code `find_group_by_id`（403–424）未见像 Obsidian 一样显式 depth guard。仅登记需补证据：尚未分析 serde_json 自身解析上限及可达输入深度，未复现 panic／stack overflow，也不把 catch_unwind 当能捕获所有进程级失败的证明。

### I 的真实 caller、配置与测试

- `crates/screenpipe-a11y/src/tree/mod.rs:17` 私有 module。
- macOS `tree/macos.rs:184–190` 先取有效 AXDocument file URL，再调用 fallback；Windows `tree/windows.rs:657–661` 和 Linux `tree/linux.rs:1375–1380` 在 walk 后直接调用此 resolver。整理不能反转 macOS 优先级或把 None 改成伪造路径。
- `crates/screenpipe-a11y/Cargo.toml:39–48` 明确跨平台 dirs、`rusqlite = =0.39.0` bundled，与工作区 libsqlite3-sys 对齐；不能为拆 module 新引入另一套 SQLite／编辑器写入连接。
- 完整阅读 tests 472–807：unknown app 484；503 用临时 HOME／合成 SQLite 的 macOS fixture（没有在本任务执行）；Obsidian 568–626；missing/TTL/invalid JSON 637–658；fork mapping 665；activeGroup/MRU/non-file/missing 680–807。Snap/Flatpak config roots 不覆盖是文件现有说明（25–27），不是本调查新增修复。

### Depth／locality／deletion test 与建议

**保持现有结构，同时需补独立防御／资源证据**。module 已将各 editor 私有格式隔离在窄 Option interface 后。删除它会把配置路径、SQLite flags、memento、TTL 逻辑复制进三个 OS tree walker；为每个 editor 建转发 adapter 不增加深度。

代价：现有同步 metadata/read、mtime 启发式和 per-format防御需要专门 fixture；本次不修改递归、配置根、cache、focus 推断或 fallback 行为。不能由 807 物理行数直接生成拆分 task，也不能将未执行平台 fixture 写成宿主验收。

## 独立行为／证据线索：本任务不修复

| 线索 | 当前静态依据 | 未确认部分与处理边界 |
|---|---|---|
| 039 B08：family 256 候选 cap 的可见性 | families.rs:18,1702–1729；cap 在 leaf-most 过滤前 | 未运行边界 fixture，产品是否须显式呈现 partial 的期望未定；保持顺序和 cap，不夹带警告或扩大结果 |
| 039 B09：凭据逐行格式转换的混合态 | store.rs:720–817，读取按 nonce 分行识别于 611–651；当前 commands.rs:2368–2455 消费结果 | 未故障注入／中断复现；渐进转换还是全局原子为期望尚未确认；不把转换改为新事务 |
| 新的独立证据缺口：Electron 递归上限说明范围 | electron_docs.rs:29–44,162–198 与 403–424 的显式 guard 不同 | 需结合 serde_json 解析上限、合成深输入及产品期望复核；只是说明／保证的证据缺口，不是已确认运行故障或漏洞 |

workspace 的 Err 可改变传入 clone、retained adapter 的 proxy notice、原子文件写入不等于多文件事务／掉电认证，均已写入各项实际 interface；不据此新增行为修复。B01–B11 的其余项目不在本任务调查范围，不声称已关闭。

## 实际阅读范围与遗漏

| 目标 | 实际源码阅读 | 当前 caller／测试阅读程度与遗漏 |
|---|---|---|
| R17 families | 1–250、450–1087、1677–2207；函数名索引覆盖全文件 | 缺 251–449、1088–1676 的函数体重审；registry/mod 和 fixture helper／候选链已读；其余 family／messaging tests 主要定位。保持结论限模块级结构，不给全部变体功能认证 |
| R18 pipeline | 实现 1–578；tests 765–866；其余 tests 有名称索引 | Redactor trait、hybrid adapter、release step、required-model fixture 已读；全部工厂 caller 仅定位；真实 backend／其余测试体未全读 |
| R19 store | 实现 1–859（实际 Read 至 864）；tests 1120–1199、1310–1424；全测试名称索引 | connect CRUD、OAuth lease、commands、DB lifecycle 已读；其余 shutdown／pool recovery caller 仅定位；crypto/keychain/coordinator 的所有实现未在此任务重审 |
| pii_removal | 1–320、731–802；其余测试名称索引 | paired_capture 与 audio 应用顺序已读；OS caller 主要定位；未全读 321–730、803–1249 的测试体 |
| health_diagnostics | 1–974 全文含测试 | 读 health route、audio guard、model generation caller、App begin/configure；其余媒体／CLI caller 定位，未复核完整 startup pipeline |
| memories/external_sync | 1–1069 全文含测试 | 读 engine/external_memory_sync.rs:310–455、connect disconnect:750–822、screenpipe-fs:1–73；非记忆 writer caller 主要定位；未完整审 scheduler |
| workflows/workspace | 1–830 全文含测试 | workflow_workspace.rs:1–260 与 catalog.rs:435–544 已读；engine 合同测试定位，未全审权限中间件／UI／调度取消 |
| retained_tree | 1–843 全文含测试 | windows_uia.rs:246–325、350–519、790–1154 已读；未审全部 UIA context、worker watchdog、native tests，不验证 COM 宿主 |
| electron_docs | 1–807 全文含测试 | 三 OS 的 document_path caller 段与 Cargo 配置已读；未执行 resolver，未读取任何实际 editor config／SQLite |

Cargo／export 证据除正文逐项引用外，还用固定路径搜索核对 core 的 feature gates、memories/workflows 的公开路径及 a11y 的平台 cfg。没有全量重读工作区 Cargo.lock 或验证可用编译工具链。

## 命令与结果记录

下列 `W` 为总控工作树路径；`B`／`I` 为本文开头完整 SHA。路径均为工作树相对路径。命令在原研究工作树启动，通过绝对路径或 `git -C` 读取总控工作树，没有 cd 到主 checkout。

### 基线和内容核对

实际执行的只读 Git 参数如下（工具中使用完整绝对 W）：

```bash
git -C "$W" status --short
git -C "$W" rev-parse HEAD
git -C "$W" ls-tree "$I" -- "${targets[@]}"
git -C "$W" diff --name-status "$B" "$I" -- "${targets[@]}"
```

`targets` 为开头九项的完整路径。开始和报告写入前工作树输出为空，HEAD 为 I，ls-tree 输出见身份表，diff 输出为空。相关 Bash 调用退出 0。另以 `python3 -I` 分别执行每项 `git -C W rev-parse I:path` 和 `git -C W hash-object -- path`，18 个 subprocess 的退出码全部为 0，9 对 blob 全相同。

```bash
git -C "$W" diff --name-status "$B" "$I" -- crates/screenpipe-engine/src/external_memory_sync.rs
```

退出 0，输出 `M crates/screenpipe-engine/src/external_memory_sync.rs`；这是 memory 调度 caller 的漂移，不是 core 目标文件的漂移。

### 当前引用批量检索

实际以 `python3 -I` 调用以下同一命令形式，保留每个 subprocess 的退出码与原始命中行数：

```bash
git -C "$W" grep -n -E '<模式>' -- <路径列表>
```

以下每组列出标签、原样 ERE 参数、路径列表及原始结果；模式整体作为一个参数传入，不是 shell pipe。

```text
family-entries
  pattern: FamilyParser|family_parsers
  paths: crates apps packages
  exit: 0; matches: 19
redaction-entries
  pattern: regex_then_ai|regex_only_with_policy|required_session|redact_complete|redact_required
  paths: crates/screenpipe-redact/src crates/screenpipe-engine/src apps/screenpipe-app-tauri/src-tauri/src
  exit: 0; matches: 35
secret-entries
  pattern: SecretStore|shared_secret_pool|close_all_secret_pools
  paths: crates apps packages
  exit: 0; matches: 436
pii-entries
  pattern: pii_removal|remove_pii\(|remove_pii_from_text_json\(|contains_pii\(|get_pii_type\(
  paths: crates apps packages
  exit: 0; matches: 366
health-entries
  pattern: health_diagnostics::|MediaOperation::|begin_startup\(|startup_phase\(|startup_failed\(
  paths: crates apps packages
  exit: 0; matches: 57
core-memory-entries
  pattern: external_sync::|render_block_body\(|render_owned_note\(|remove_agent_injection\(|write_atomic_full\(
  paths: crates apps packages
  exit: 0; matches: 41
workspace-entries
  pattern: workspace::|workflows::workspace
  paths: crates apps packages
  exit: 0; matches: 76
a11y-entries
  pattern: retained_tree|RetainedTree|resolve_electron_doc_path
  paths: crates/screenpipe-a11y
  exit: 0; matches: 29
```

这些数字包含定义、import、注释、内嵌测试及无关同名 workspace，不是生产 caller 数；调查按正文将它们分层。过滤展示和摘读没有把所有命中都冒称为逐行阅读。

补充定向检索同样由 `python3 -I` 调 `git -C W grep -n -E`：

- `^fn .*|builtin_parser_registry|FamilyParser`，路径 `crates/screenpipe-semantic/tests/{family_parsers,messaging_contract}.rs`：退出 0，41 行。
- `retained_tree|RetainedTree|retained\.(advance|refresh|changed|revision|runnable)|impl Provider|impl.*Provider|resolve_electron_doc_path|mod electron_docs`，路径 `crates/screenpipe-a11y/src`：退出 0，33 行。
- `required.*(pipeline|model)|redact_required|regex_only_cannot|provides_model_detection|required_session`，路径 `crates/screenpipe-redact/tests crates/screenpipe-redact/src/worker/release.rs`：退出 0，12 行。
- `try_acquire_refresh_lease|release_refresh_lease|reencrypt_unencrypted_secrets|decrypt_encrypted_secrets|recover_legacy_source`，路径 `crates apps`：退出 0，32 行。
- `\.advance\(|\.refresh_matching\(|\.refresh_branch_properties\(|\.changed\(|WALK_CALL|MAX_RETAINED|tree\.revision|tree\.resync`，路径 `crates/screenpipe-a11y/src/platform/windows_uia.rs`：退出 0，11 行。
- `fn parse\(|manifest.priority|sort_by|parser.manifest`，路径 `crates/screenpipe-semantic/src/{registry,lib}.rs`：退出 0，18 行。
- `pub .*fn .*atomic|pub .*fn .*write|tempfile|sync_all|persist\(`，路径 `crates/screenpipe-fs/src`：退出 0，4 行。
- `builtin_parser_registry\(|register_builtin_parsers\(`，路径 `crates/screenpipe-engine/src crates/screenpipe-semantic/src`：退出 0，6 行；`registry\.parse\(` 对 semantic_worker.rs：退出 0，1 行。

函数／测试索引用 Python 读取本地源码并打印匹配的定义行及准确行号；只读脚本退出 0。上文各项注明了真正通过 Read 阅读的范围，索引本身不算全量函数体审查。

### 未命中／路径纠正，不是产品测试失败

- 最初对 `crates/screenpipe-redact/tests/pipeline_correctness.rs`、`required_text_release.rs` 搜索 `async fn .*|required_session|redact_required|redact_complete`：git grep 退出 1、0 行。
- 之后分别执行 `git -C W ls-files --error-unmatch -- <path>`：上述两个 path 各退出 1；真实 `tests/privacy_release.rs` 退出 0。已改读真实文件的 150–180。
- 批量 grep 的大输出被工具持久化，读取了相关分页和定向命中；未把截断 preview 当完整阅读。

### 写入边界与未执行验证

执行 `mkdir -p "$W/docs/refactoring/evidence"` 退出 0；本任务唯一写入为本报告 `docs/refactoring/evidence/keep-and-core-review.md`。不改历史 039、不创建源码、不 commit。交付前 `git -C W rev-parse HEAD` 仍为 I，`git -C W status --short --untracked-files=all` 只有 `?? docs/refactoring/evidence/keep-and-core-review.md`，`git -C W diff --name-only` 为空，三项命令本身退出 0。另执行 `git -C W diff --no-index --check /dev/null W/docs/refactoring/evidence/keep-and-core-review.md` 退出 1、无空白诊断；完整组合调用因保留该状态而退出 1。此为新增文档的 no-index 检查记录，不计作产品测试。最终核对不还原其他会话变更。

| 验证类别 | 状态 | 说明 |
|---|---|---|
| 固定 SHA／九项 blob／磁盘内容一致性 | 已完成静态核对 | 各命令退出状态如上；不是产品运行结论 |
| 当前 caller／export／Cargo 定向阅读 | 已完成所列范围 | 遗漏明确在逐项范围表 |
| Rust unit／integration／eval | `not-run` | 本任务只读，未运行 Cargo／Bun／native wrapper |
| Windows／macOS／Linux 产品宿主、真实模型、隐私释放 | `not-run` | 未启动产品，不读取真实数据 |
| fault injection、性能、并发／取消、掉电恢复 | `not-run` | 源码测试存在不等于本次执行 |

## 汇总给总控

- R17–R19 不是凭 blob 相等直接沿用旧结论：已重新确认 I 的 interface 与真实 caller，建议保持深 owner；R17 的未读平台变体范围必须随结论保留。
- 新查六项里，PII、health、workspace、retained tree、Electron resolver 的大文件大多包含 336–981 行同 subject 测试或已成形内部子模块；没有为压行数生成拆分任务。
- external_sync 的后续价值来自**通用文件写入被跨领域 caller 消费，却挂在 memory namespace**这一已观察事实。建议另立有界切片，保留旧导入和全部错误／顺序／资源合同；不是本报告已经批准的具体 API 设计。
- 结构建议和行为线索分开。全部运行验收为 `not-run`；本报告不能把九项或全仓队列标为产品验收完成。
