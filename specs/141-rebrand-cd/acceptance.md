# Acceptance Evidence: Rebrand C＋D

**状态**：T002、T007 与 T008 局部验收通过（T008 为 macOS 官方队列原生合成测试 + 前端 mock）；T003 机制已有 connect 65 项及 engine 配置路由 9 项合成结果，后者用本机离线 ORT 缓存复验通过，Tauri 与真实 provider 仍未验收，T003 不勾选。T009 已恢复锁定 MCP 依赖，修复许可收集并生成真实 bundle；stage 14 项、定向 MCP 7 files／91 tests、包 typecheck 与实际 staged Bun stdio／HTTP 握手通过。2026-12-10 合并树的 App 编译、暂停态安装与资源复制已由官方队列验证（101 文件逐字节一致）；已安装 App 的运行期预热与 stdio／HTTP 握手、完整分发审核仍 blocked，Task 不勾选。T025 的 engine 编译身份／资源根切片已有合成验证；本地 payload 校验已接入 staging 与相关调用方；独立审查发现旧 MCP 合并残留后已补红测并修复，该历史切片最终两文件 43 项及共享 stage 14 项通过，四平台 npm pack／解包仅用合成内容。随后调用方预期身份切片增加成对摘要／版本比较与 stage 仓内版本预检，payload 56 项／188 expect 和共享 stage 16 项／94 expect 通过，不代表宿主身份已接线，不与历史计数相加。真实 bundle 曾因 Hono 缺正文被许可门禁拒绝；2026-12-09 内容绑定补充材料后隔离构建缺项为空，2026-12-10 合并树安装通过仓内收集门禁，但这不是完整分发权利审核。CLI 类型检查缺定义而阻塞，固定平台 Bun、正式归档／发布前必需门禁与真实平台运行仍未完成。T012 的 speaker 模型固定来源、运行期内容校验与缓存保护已有局部验证，模型导出链／许可归属和真实录音／平台验收仍 blocked。T013 的文本模型固定来源与校验切片已通过合并特征 lib 222 项测试。T014 的图像模型固定来源／共享单文件校验切片通过合并特征 lib 227 项，metallib／ORT 仅补静态盘点；真实权重推理、许可声明矛盾与分发门禁仍未关闭。T015 已完成 cpal 消费路径、固定内容与补丁的离线取证；SDK／vendor 不等价，正式上游、完整归属和平台未验，没有切换来源。T016 已核对 eventkit-rs 固定内容、两处 manifest、四份主要 lock 与 reset 补丁；仅离线静态证据，正式上游等价、归属和 macOS／TCC 未验，没有切换来源。T017 已核对 muda 固定内容、三份许可、App／SDK 独立 lock 与两段 macOS 补丁，并比较本机 registry 0.19.2 归档及其他版本源码；正式 0.19.3 制品等价、实际 feature 解析、归属与菜单平台行为未验，没有切换来源。T018 已核对 opf-rs 固定内容、原始许可、两处依赖声明、六份产品 lock 与本地演进历史；Rust runtime 的 NC 许可、golden／词表／传递依赖归属、实际 feature 和平台仍 blocked，没有切换来源。T019 已核对 rusty-tesseract 固定内容、MIT 原文、路径补丁、六份产品 lock 与外部 OCR 供给源码；正式候选等价、完整归属、外部引擎／语言数据权利与三平台 OCR 未验，没有切换来源。T020 已核对 sck-rs 固定内容、缺许可正文事实、独立 cidre pin、六份产品 lock 与采集调用边界；正式候选、许可／归属链和 macOS 真机行为仍 blocked，没有切换来源。T021 已核对 tauri-helper 固定内容、MIT 原文、三包 manifest、六份产品 lock 与命令／绑定生成接线；正式候选等价、完整归属、实际 feature 与官方队列原生／绑定验收仍 blocked，没有切换来源。T022 已核对 vad-rs-1 固定内容、许可正文／归属缺口、六份产品 lock、旧自带 lock 与 VAD／模型供给源码；正式候选等价、许可／归属、独立模型与 ORT、实际 feature 和三平台音频仍 blocked，没有切换来源。T009、T025、T012、T013、T014、T015、T016、T017、T018、T019、T020、T021、T022 均保持未勾选。D4 八项均只有离线静态检查点，不代表依赖自主化完成。T023 已完成状态矩阵与保真边界汇总；T024 勾选仅代表本轮局部复验记录完成，包含 engine 链接期 blocked 与其他 not-run 项，不代表全部 eval 通过。完整档案和真实集成仍未完成，未提升任何 FR／SC 状态。2026-12-11 用户决定：第三方资源可直接提供上游官方获取途径，D2 随包本地供给降为可选实现（已实现能力保留）；自有安装／更新渠道（H）暂缓。需求本身不变：固定版本、来源与许可可追溯、失败不回退 `main/latest`。对应修订见 spec／plan／tasks／supply-resources 同日记录。Rebrand C＋D 整体尚未完成，普通 OAuth 默认仍依赖旧 broker。
**代码基线**：`f928bab7f4f9d297081f80024f34e9909774b18d`。
**被测实现 SHA / 工作树差异**：T002：`f8219c034`；T007：`07c99d7b6`；T008：`c346a2603`（测试时为 `07c99d7b6` + 该 Task 差异）；bundled skills 派生同步：`e18df84c2`；T009 检查点：`923c11181`（验证时为 `e18df84c2` + 该提交的产品与测试差异，彼时尚未提交）；T009 锁定依赖／真实产物复验：`19ca91b2fa14fb478f3c9a8eaff911800eb5b1e1` + 本次许可收集器及三支测试差异（文件摘要与产物身份见新复验节）；T025 engine 切片：`599790d35`；T025 本地 payload 校验切片：`078be672b8e27bbeb73dd2f6adf77d95c9cd12a9` + 本次 CLI 产品／测试差异（文件摘要见新节）；T025 调用方预期身份切片：`bedb3f8d069e52041890c5be91b627786efe6433` + 本节六份产品／测试文件差异（另见本轮源码摘要表）；T012 切片：`c5e2ca017`（测试时为 `599790d35` + 该提交的 audio 产品／测试差异）；T013 切片：`3a9013297`（测试时为 `c5e2ca017` + 该提交的文本模型产品／测试差异）；T014 切片：`5ea1ab394`（测试时为 `3a9013297` + 该提交的图像模型／共享 helper 产品与测试差异；提交后定向复测见 T014 节）；T016 只读核对产品树：`47367f14fc75cca0b99a9649dd0effc700ff6d0e`（只补文档，无产品代码差异；外部依赖内容身份见 T016 节）；T017 只读核对产品树：`25a1dbfc638e3cec4627d88fd8d4f686f5944c8c`（本节只补文档，外部依赖内容身份见 T017 节）；T018 只读核对产品树：`2ffbda729bcf2abf5e8e6ff8c68601e6e3c547f5`（只补规格，外部源码身份见 T018 节）；T019 只读核对产品树：`afb598cc9ada369ec639f167b1d17b76de756dc6`（只补规格，外部源码身份见 T019 节）；T020 只读核对产品树：`d43fe5da5f23efe30dfc9ab609eec3cfcb6cfbf8`（只补规格，外部源码身份见 T020 节）；T021 只读核对产品树：`4fc287beb97e3475bc2917c8c8c0e393c1587a04`（只补规格，外部源码身份见 T021 节）；T022 只读核对产品树：`c752c80dd2de2bcd502b46e6f5b1663a08515d9d`（只补规格，外部源码身份见 T022 节）；T023 汇总核对版本：`210bc7e92cda080f1f0a4801c129f08579a9045f`（仅汇总已有证据，未复测产品）；T024 局部复验版本：`d193e717bc5f4a781fc7b4de98b1f67a9ad8348f`（三组 fixture 通过，engine 在离线 ORT 链接期 blocked，其余范围见 T024 节）；规划：`41421db1c`。

## 前置义务：140 T020/T021 未关闭

本轮继承 `specs/140-rebrand-ab-cleanup/acceptance.md` 的未关闭边界，不代替 AB 负责人关闭，也不改变 140 勾选状态：

- **T020**：授权持续采集写入与查询、运行期单 writer/资源/token 等待观测、完整故障和跨接口检查、真实安装替换后运行及 Windows/Linux 原生验证尚未完整完成。
- **T021**：完整档案保真、坏配置保护、非退役内容、撤回演练与 E1–E8 整体验收尚未收口。
- 本规格若修改上述路径，需由对应 Task 增补回归；合成、mock、局部原生测试不能替代真实持续采集、完整档案、撤回后运行或三平台证据。
- **本机 macOS 验收范围决定（2026-12-10）**：用户明确本轮只要求在本机 macOS 编译、安装与验收；Windows/Linux 不作为本轮本机验收的阻塞条件。相关 FR/SC、140 T020/T021 及各资源的平台状态仍须如实记录为未验或 blocked，不因范围收窄而标记为通过。

## FR/SC 验收矩阵

| FR/SC | 命令占位 / 检查 | 环境与证据类型 | 预期 | 状态 |
|---|---|---|---|---|
| FR-001 / SC-001 | `cargo test -p screenpipe-connect <实现时由 -- --list 收窄的过滤器>`；逐 provider 对照合同 | 合成 HTTP；真实供应商注册/授权另列 live | 17 家均有路线记录；默认旧 broker 请求尝试为零；不满足者逐 provider blocked | not-run |
| FR-002 / FR-004 / SC-002 | `PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" cargo test -p screenpipe-connect oauth::tests`（exit 0；50 passed） | 临时内存 SecretStore + wiremock 假 broker；被测基线 `41421db1c` + 本 T002 改动 | 刷新缺少 `access_token` 时返回错误且凭据 JSON/instance 不变；拒绝错误中已知 access/refresh token 字面值脱敏 | passed（合成 HTTP；真实 broker/provider 未验证；仅字面脱敏，编码/截断回显未覆盖） |
| FR-003 / SC-002 | `PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" cargo test -p screenpipe-connect oauth::tests`（exit 0；50 passed） | wiremock 错误响应 + 脱敏单测；引擎 callback 覆盖引用既有结果，未在本轮重跑 | exchange 错误中的授权 code 已验证脱敏；state 缺失/未知/重复/超时由既有 `oauth_callback_missing_code_and_state_is_invalid`、`oauth_callback_success_with_stale_state_reports_link_already_used`、`oauth_callback_after_timeout_reports_sign_in_expired` 等 8 个 callback 测试覆盖 | passed（connect 脱敏通过；引擎 callback 测试未重跑、日志级捕获未做；exchange 响应中新签发令牌值未知，依赖上游不回显） |
| FR-005 / SC-003 | 下文 T007 命令：connect `mcp_servers::`（35 passed）、engine `mcp_servers_api::tests`（20 passed） | 内存 SecretStore、临时配置目录、loopback wiremock；handler 直接调用，不是真实浏览器/deep-link | localhost 与两种既有 scheme/relay 分离，非法 scheme/自带 redirect 拒绝；state 缺失/未知/过期/错配/成功后重复及并发重复拒绝；交换/刷新直连 provider endpoint、Basic 认证与 token 轮换 | passed（合成）；真实 relay/deep-link、provider 授权 not-run |
| FR-006 / SC-003 | 下文 T007 命令：`bun run test:vitest lib/composio.test.ts`（11 passed） | 假 localFetch、合成 consumer key；沿用既有测试，未改 Composio 运行逻辑 | consumer 先探测再保存，实际 id、旧 relay 不覆盖/删除、坏 key 零请求、损坏响应/探测/保存失败保护 | passed（mock）；真实授权/重启/只读工具/撤权 not-run；configured 不代表 per-app authorized |
| FR-007 / SC-004–005 | 下文 T008 命令：`bun run test:tauri skills::tests -- --list`（18 项）与 `bun run test:tauri skills::tests -- --nocapture`（18 passed）；前端 Vitest 4 files / 64 passed；`bun run typecheck`；官方 `bun run bindings:generate` 后 `bun run bindings:check`（1 passed） | macOS 官方机器级队列、隔离临时目录、wiremock/原始 loopback 断流夹具；前端 mock | bundle-only 固定 14 项；严格 lock／内容／许可／mode 校验；实际字节上限；已有目标不联网不覆盖；失败清理 staging；并发至多一个原子 no-replace 安装 | passed（macOS 原生合成 + 前端 mock；真实 GitHub 安装、Windows/Linux 文件系统行为和第三方分发法律审查未验证） |
| FR-008 / SC-004–005 | 下文 T009 新复验：stage 14 passed；定向 MCP 7 files／91 tests 与包 typecheck 通过；真实 stage exit 0、98 文件，实际 staged Bun stdio／HTTP 局部合同通过；历史失败另节保留，不相加计数 | 合成 stage／认证 fixture、实际 Bun 与 staged 产物、临时 HOME 和应用层预加载审计；无真实后端／App 原生运行证据，非 OS 级断网证明 | ACP prewarm/spawn、CLI、UI 配置均解析为同一固定本地内容且不请求 `@latest`；失败不阻塞录制 | blocked（T009 真实产物与双传输局部通过；App 编译／预热／资源复制未验证，T025 供给及 T010/T011 未完成，第三方分发许可仍 blocked） |
| FR-009 / SC-004–005 | 下文 T012：下载器 13 passed／3 ignored、speaker 3 passed；T013：组合 redact lib 222 passed；T014：图像 ONNX 9、MLX 配置 4、共享合同 12，组合 lib 227 passed | 隔离缓存、loopback 与固定字节 fixture；speaker 实体另有取证，文本／图像权重仅核对固定 revision 元数据，未真实推理；metallib／ORT 仅静态盘点 | speaker、文本与图像模型固定 commit；缓存／下载校验、坏内容不提升与失败保留已接线；摘要不代替许可或实际来源自主 | partial（T012–T014 的模型完整性切片局部通过；导出链、许可／归属、真实运行与平台仍 blocked；metallib／ORT 的固定供给未实施） |
| FR-010 / SC-004 | 下文 T015：cpal 消费路径／补丁链；T016：eventkit-rs manifest／lock／reset；T017：muda 补丁及 registry 比较；T018：opf-rs 内容／许可／Metal 与解码；T019：rusty-tesseract 路径补丁／外部 OCR；T020：sck-rs 内容／缺许可正文／独立 cidre／六份 lock／采集门禁；T021：tauri-helper 三包／六份 lock／命令与绑定生成门禁；T022：vad-rs-1 许可缺口／六份 lock／旧自带 lock／VAD 与独立模型；八项静态断言最终均 exit 0 | 已有本机 Git 对象、checkout、registry 归档／展开缓存与仓内文件的离线静态取证；未运行本轮 Cargo／平台，未核实可直接替换的正式上游候选 | 八项依赖逐个可追溯；补丁/features/license 不丢；无等价上游或平台证据缺失则 blocked | partial（D4 八项均仅静态取证；正式候选等价／许可与逐补丁及传递依赖归属／独立模型及运行库权利／实际 Cargo target／feature 解析／平台运行仍 blocked，不代表依赖自主化完成） |
| FR-011 / SC-005 | 相关配置/SecretStore/SQLite 隔离 fixture 测试 | 临时 HOME、合成配置与历史 | 不清空/静默改写用户设置、凭据、Pipe、workflow、历史；disconnect 只清理本项目拥有且未被改写条目 | not-run |
| FR-012 / SC-005 | 下文 T012：首次校验在后台、好缓存零下载、刷新判断 2 passed；T013：合并特征 lib 222 passed；T014：共享流式／缓存合同 12 项通过，组合 lib 227 passed | 临时文件／loopback 合成测试；文本／图像获取沿用后台 worker 装配；无持续采集或硬件时延证据 | 模型通过校验前不作为可用资源；好缓存先读校验，失败保留；模型获取不加入录制启动等待；单 writer 与释放策略不变 | partial（T012–T014 局部合同通过，不证明零资源竞争；完整音频 section 4、持续录制、metallib／ORT、其他供给路径和平台未验） |
| FR-013 / SC-004–006 | acceptance 逐项核对环境、SHA、命令、结果 | mock/合成/隔离/真实服务按项标记 | 每项 passed/failed/blocked/not-run；mock 不冒充真实授权、分发许可或多平台验证 | not-run |
| FR-014 / SC-006 | 对照 140 T020/T021 最新 acceptance；受影响路径按 Task 加验 | 文档证据 + 真实环境另行记录 | 140 未关闭义务保持显式，不由本轮测试替代或改勾 | not-run |

## T003 自带 app 机制切片（2026-12-04）

按[实施合同](contracts/oauth-user-app.md) 已接入 connect 模块、engine owner-only 配置路由及 Tauri start／exchange。只支持运行期 id `google-docs`、`google-calendar`、`outlook-email`、`teams`、`microsoft365`；不接受源码文件名中的下划线别名，不新增 UI、tenant、任意 endpoint 或 scope，不改变 Tauri 命令签名。app 独立存于 `oauth-app:{id}`，不混入账号 token 或 Agent／Pipe 配置。三种配置方法均逐 handler 校验非空 owner key，拒绝所有 `sp_pipe_` token；无 SecretStore 或读取失败直接拒绝，不明文回退、不解释成“未配置”。

**被测身份**：connect 回归在设计提交 `fe07da983cb9381a83d5ad3cebb2a1349adebc54` 加机制实现差异时重新列举并实跑，随后产品／测试提交为 `d57988a4da0ba5b744cd565b51543f4812388b10`，不借用历史 T024 或早期 63 项记录。engine 离线复验在 `19de377a7e454b01485e093741f3ef22c9ac5569` 执行；下列五份产品文件的 SHA-256 与机制提交一致，复验未改源码。摘要只标识内容，运行范围以各组命令和结果为准，不表示 Tauri 或真实 provider 已验收。

| 文件 | SHA-256 |
|---|---|
| `crates/screenpipe-connect/src/oauth.rs` | `51070a25e5943ad3ba7674dd742b54cde5b8b3a80ab89c4a7e372a4ac5bc4303` |
| `crates/screenpipe-connect/src/oauth/user_app.rs` | `db05a2fe3b1a63c6eb0d7562db56f8c490959cb091044b34e3e18199f5b39b32` |
| `crates/screenpipe-engine/src/connections_api.rs` | `f1163040ee44d1b5fd2535543c45754a83e5e6bfe6c8fccd6f2785cd6c5af767` |
| `crates/screenpipe-engine/src/connections_api/oauth_app.rs` | `952aa7368c8c346bf242e0edf2125b90e909098e70fa5be0d02df5849e946e5c` |
| `apps/screenpipe-app-tauri/src-tauri/src/oauth.rs` | `fa596d66705e4e0d6bb05af972ce51e1c9902a9bee84b0d25d442f020de37170` |

**实际红测**（实现前）：

```bash
SCREENPIPE_DATA_DIR="$(mktemp -d "$PWD/target/t003-red-data.XXXXXX")" \
PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" \
CARGO_NET_OFFLINE=true \
cargo test --locked --offline -q -p screenpipe-connect --lib oauth::tests::user_app_ \
> target/t003-oauth-red.log 2>&1
```

exit **101**；`0 passed; 3 failed; 229 filtered out`，三支均为断言失败而非编译失败：`user_app_binding_survives_refresh_overlay`、`user_app_tagged_write_without_config_preserves_bytes`、`user_app_tagged_refresh_without_config_never_uses_broker`，分别揭示内部绑定会被覆盖、缺 app 仍可写带绑定 token、带绑定 token 缺 app 仍走 broker。随后在共享写入、刷新选路与合并处修复根因。

**当前源码 connect 回归**（提交前重新执行）：

```bash
eval_dir="$(mktemp -d "$PWD/target/t003-submit-eval.XXXXXX")"
SCREENPIPE_DATA_DIR="$(mktemp -d "$eval_dir/list-data.XXXXXX")" \
PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" \
CARGO_NET_OFFLINE=true \
cargo test --locked --offline -q -p screenpipe-connect --lib oauth:: -- --list \
> "$eval_dir/list.log" 2> "$eval_dir/list.stderr.log"
SCREENPIPE_DATA_DIR="$(mktemp -d "$eval_dir/run-data.XXXXXX")" \
PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" \
CARGO_NET_OFFLINE=true \
cargo test --locked --offline -q -p screenpipe-connect --lib oauth:: \
> "$eval_dir/run.log" 2> "$eval_dir/run.stderr.log"
```

实际目录 `target/t003-submit-eval.qPHegp`；list exit **0**，列举 **65 项**；run exit **0**，**65 passed; 0 failed; 179 filtered out**，两份 stderr 均 0 字节。范围为 50 支既有共享 OAuth 测试、5 支新增共享回归、10 支新模块测试，不能相加早期批次。内存 SQLite SecretStore、隔离 `SCREENPIPE_DATA_DIR` 与 loopback wiremock，不访问真实账号／Keychain／录制或供应商。覆盖 S256、public／secret form、固定端点、响应白名单、坏输入／存储故障、307／308 不跟随与错误不回显、app 改删前拒绝、secret 原地轮换、旧 token 不被新 app 接管、有效实例／metadata／绑定保留，以及同步轮换重试不跨 app 路线。没有日志捕获、OS 级断网或真实供应商证据。

**engine 配置路由测试：首次链接 blocked，本机离线复验通过**：

```bash
SCREENPIPE_DATA_DIR="$(mktemp -d "$PWD/target/t003-engine-list-data.XXXXXX")" \
PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" \
CARGO_NET_OFFLINE=true \
cargo test --locked --offline -q -p screenpipe-engine --lib \
connections_api::oauth_app::tests -- --list \
> target/t003-engine-list.log 2>&1
```

首次 exit **101**，`Undefined symbols for architecture arm64: "_OrtGetApiBase"`；`libonnxruntime` 未由 pkg-config 配置，离线模式未取得预构建库，`ORT_LIB_PATH`／`ORT_IOS_XCFWK_PATH` 未设置，最终 `could not compile screenpipe-engine (lib test)`。当时二进制未链接，九支配置路由测试**未成功收集或执行**，不能把该次失败记为断言失败。保留这份首次尝试记录，不用后续成功改写历史。

**离线复验（2026-12-04）**：递归核查发现本机已有 pyke arm64 静态库。仅在命令环境设置 `ORT_LIB_PATH`，取消继承 `ORT_PREFER_DYNAMIC_LINK`，走 `ort-sys 2.0.0-rc.12` 的单文件静态链接路径；没有下载、安装、改变 feature／lock，也没有修改 `.cargo/config.toml`、产品或 workflow。

| 本地输入 | 身份与限制 |
|---|---|
| 缓存目录 | `~/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4`；仅本机证据，缓存清理后即不可复用，不是仓内或 CI 固定供给 |
| `libonnxruntime.a` | 73,696,536 B；`lipo -info` 为 arm64，`strings` 含 `1.24.2`；实测文件 SHA-256：`4d53c916ea95f09203324f9aad7b76f75c16d8a4bc98f8a949ea0ac73c07604d` |
| pyke dist 表 | `ort-sys-2.0.0-rc.12/build/download/dist.txt` 的 `none / aarch64-apple-darwin / ms@1.24.2` 条目声明下载归档 SHA-256 为 `612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4`，与缓存目录名一致；**不是静态库文件摘要，也未在本轮取得归档字节复核** |

实际执行命令（先列举，再在独立临时数据目录执行）：

```bash
eval_dir=$(mktemp -d "$PWD/target/t003-engine-ort-eval.XXXXXX") || exit 1
mkdir "$eval_dir/data" || exit 1
printf 'EVIDENCE_DIR=%s\n' "$eval_dir"
env -u ORT_PREFER_DYNAMIC_LINK SCREENPIPE_DATA_DIR="$eval_dir/data" PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" CARGO_NET_OFFLINE=true ORT_LIB_PATH="/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4" cargo test --locked --offline -q -p screenpipe-engine --lib connections_api::oauth_app::tests -- --list > "$eval_dir/list.log" 2> "$eval_dir/list.stderr.log"
rc=$?
printf '%s\n' "$rc" > "$eval_dir/list.exit"
printf 'LIST_EXIT=%s\nEVIDENCE_DIR=%s\n' "$rc" "$eval_dir"
exit "$rc"
```

```bash
eval_dir="$PWD/target/t003-engine-ort-eval.1MViaI"
run_data=$(mktemp -d "$eval_dir/run-data.XXXXXX") || exit 1
env -u ORT_PREFER_DYNAMIC_LINK SCREENPIPE_DATA_DIR="$run_data" PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" CARGO_NET_OFFLINE=true ORT_LIB_PATH="/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4" cargo test --locked --offline -q -p screenpipe-engine --lib connections_api::oauth_app::tests > "$eval_dir/run.log" 2> "$eval_dir/run.stderr.log"
rc=$?
printf '%s\n' "$rc" > "$eval_dir/run.exit"
printf 'RUN_EXIT=%s\nEVIDENCE_DIR=%s\n' "$rc" "$eval_dir"
exit "$rc"
```

实际证据目录 `target/t003-engine-ort-eval.1MViaI`；list exit **0**，列举 **9 项**；run exit **0**，`9 passed; 0 failed; 0 ignored; 0 measured; 1734 filtered out; finished in 0.01s`。stderr 有既有 unused import／dead code／unused mut 告警，非空，没有新增错误，未为此修改无关代码。九项使用内存 SQLite SecretStore、临时目录与真实 router 的 tower `oneshot`，覆盖 owner／Pipe 鉴权、空 key、无 store、关闭 store、输入错误不回显、配置状态与删除后 token 保真；不是真实 HTTP 服务、OAuth 授权、Keychain 或 App 运行。新路由在通用 `/:id` 前且未加入 `is_api_auth_exempt_path` 的源码合同不变。本轮只解除这组 engine 路由的本机测试链接阻塞；T024 的其他过滤器历史不改写，ORT 来源／许可／分发与其他平台验收仍 blocked，Tauri 与真实 provider 仍未验收。

**Tauri 定向收集：官方队列 prebuild blocked**：

```bash
SCREENPIPE_DATA_DIR="$(mktemp -d "$PWD/target/t003-tauri-data.XXXXXX")" \
PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" \
CARGO_NET_OFFLINE=true \
bun run --cwd apps/screenpipe-app-tauri test:tauri \
oauth::tests --locked --offline -- --list \
> target/t003-tauri-list.log 2>&1
```

与 AB 协调后按本会话原授权尝试一次；exit **1**。官方队列取得槽位后运行 `pre_build.js`，在 `[stage-mcp-bundle] screenpipe-mcp 构建失败` 退出，缺少 `@modelcontextprotocol/sdk/server/index.js`、`server/streamableHttp.js`、`types.js`、`server/stdio.js` 的可解析依赖；队列已释放。**未进入 Tauri Rust 编译或测试收集**，也未运行 `bindings:check`、原生构建或 App。解除条件仍为 T009 的完整锁定 JS 依赖闭包与真实 stage，不安装依赖或裸跑 Tauri／Cargo 绕过；命令签名未变，不重生成 TS 绑定。

**交付与未解除边界**：带内部绑定的 token 仅使用匹配 app 直连；配置缺失／损坏／身份变化时失败并要求重新授权，不删除最后有效 token、不回退 broker。无绑定旧 token 即使后来保存新 app 也仍走原 broker；无配置的新授权保留旧路线。配置 `DELETE` 不撤销远端授权、不删账号／实例／墓碑。五家真实注册、后台 redirect／scopes、用户重新授权与交换／刷新逐家仍 **blocked**，固定 `http://localhost:3030/connections/oauth/callback` 是否被新 app 接受尚未核实。没有 UI 表单，没有读取或改写真实凭据、安装或启动 App。**机制落地但无人配置时默认仍走旧 broker，C 未完成。T003–T006 保持未勾选，FR／SC 矩阵不提升；140 T020／T021 的运行与完整档案义务不关闭。**

## T004 四家协议扩展（2026-12-05）

**范围与身份**：在 `9dbfd53f7689f148cc1c0d247321b53e48509a05` 加本切片未提交差异上，扩展 `hubspot`／`supabase`／`vercel`／`calcom` 的显式自带 app；协议选择及官方资料见 [T004 实施合同](contracts/oauth-user-app.md#t004-四家协议扩展2026-12-04实施合同)。不改变未配置 app 的默认 broker 路线，不接管无绑定旧 token。以下是本轮独立证据，不改绑 T003／T023 的历史记录，也不与历史 65／9 项相加。

绿测使用 `rustc 1.94.0 (4a4ef493e 2026-03-02)`。初轮完整回归 `connect-green`／`engine-green` 为 77／10 项通过，当时 `oauth.rs` 摘要为 `79894a16e2a97917237911f3ce6e3a070c1c6cbd54ef97821b634506f07055c9`。提交前该文件一处表达式换行变化，保留初轮记录并另跑下述 `*-final-*` 收集与回归，不改绑旧身份。最终两组受控文件摘要相同，均记录 `sources_unchanged: true`；提交前核对当前文件匹配：

| 文件 | 本轮绿测 SHA-256 |
|---|---|
| `crates/screenpipe-connect/src/oauth.rs` | `12aace8aae6fb89f072dfdbbcd1329447333b7c9fd6a992b0d6b6bfdb4e1812b` |
| `crates/screenpipe-connect/src/oauth/user_app.rs` | `0332c5d5704ddc535dd0234139a1a4898e86d686b09f521787425f956f3b58b2` |
| `crates/screenpipe-connect/src/oauth/user_app/provider_tests.rs` | `078b4de5b1adcfae9332bc875af6b1b8b70e12b00197a3c70fec178e27f7e3b3` |
| `crates/screenpipe-engine/src/connections_api/oauth_app.rs` | `865dc6c1dcde5b800e01fc1906d260427a9ccdfee05f3b8696e24fbcd47855e8` |
| `Cargo.lock`（未改动） | `83a750557e1404638d3cb5506895e6e4cec36ad4292642bcd5a54a322c69eece` |

**实际红测，保留各自历史身份**：

- `target/t004-provider-eval.0WzlLV/` 的 `red-list` exit **0**，收集 12 支；`red` exit **101**，`0 passed; 12 failed; 244 filtered out`。端点测试在 `hubspot` 支持断言失败，其余 11 支在保存 app 时收到 `OAuth app is not supported for this connector`。这是入口行为红，不是编译红，也不证明旧实现逐一到达了认证、PKCE 或并发断言。首轮小组绿测不替代下述完整回归及身份记录。
- `target/t004-submit-eval.4ZgFrG/engine-red-list` exit **0**，列举 10 项；`engine-red` exit **101**，`9 passed; 1 failed; 1734 filtered out`。失败为 `t004_providers_keep_owner_boundary_and_preserve_existing_tokens`，`hubspot` 缺必需 secret 时实际 **503**、预期 **400**。修复前 handler SHA-256 为 `5f06e8f009a8d682b3ccb55779e095c4f3d9fac527624da02808d2b0530fc046`；该红记录自己的 `sources_unchanged: true` 不等于绿测身份。将 handler 从通用 `validate_user_app` 接到 `validate_user_app_for(&id, &app)` 后，输入在保存前固定拒绝，旧 app 不被替换。

**完整绿测与可重放命令**：实际调用本机证据脚本（脚本与日志在 ignored `target/`，不作为随仓库分发的测试工具）：

```bash
python3 -I target/t004-submit-eval.4ZgFrG/run-eval.py \
  connect-final-list screenpipe-connect oauth:: --list
python3 -I target/t004-submit-eval.4ZgFrG/run-eval.py \
  connect-final-green screenpipe-connect oauth::
python3 -I target/t004-submit-eval.4ZgFrG/run-eval.py \
  engine-final-list screenpipe-engine connections_api::oauth_app::tests --list
python3 -I target/t004-submit-eval.4ZgFrG/run-eval.py \
  engine-final-green screenpipe-engine connections_api::oauth_app::tests
```

脚本逐次新建 `<记录名>-data/`，记录实际 argv、环境、HEAD、rustc、运行前后摘要、stdout／stderr 与 exit。其执行的 Cargo 命令和受控环境如下；重放须从本 worktree 根使用新的空证据目录，不覆盖上述历史日志：

```bash
eval_dir="$(mktemp -d "$PWD/target/t004-replay.XXXXXX")"
export PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH"
export CARGO_NET_OFFLINE=true

SCREENPIPE_DATA_DIR="$eval_dir/connect-list-data" \
  cargo test --locked --offline -q -p screenpipe-connect --lib oauth:: -- --list
SCREENPIPE_DATA_DIR="$eval_dir/connect-run-data" \
  cargo test --locked --offline -q -p screenpipe-connect --lib oauth::

ort_lib="/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4"
env -u ORT_PREFER_DYNAMIC_LINK ORT_LIB_PATH="$ort_lib" \
  SCREENPIPE_DATA_DIR="$eval_dir/engine-list-data" \
  cargo test --locked --offline -q -p screenpipe-engine \
  --lib connections_api::oauth_app::tests -- --list
env -u ORT_PREFER_DYNAMIC_LINK ORT_LIB_PATH="$ort_lib" \
  SCREENPIPE_DATA_DIR="$eval_dir/engine-run-data" \
  cargo test --locked --offline -q -p screenpipe-engine \
  --lib connections_api::oauth_app::tests
```

| 权威记录（`target/t004-submit-eval.4ZgFrG/`） | exit | 实际结果 | stderr |
|---|---:|---|---|
| `connect-final-list` | 0 | 列举 77 项，包含 12 支 T004 测试 | 0 B |
| `connect-final-green` | 0 | `77 passed; 0 failed; 179 filtered out` | 0 B |
| `engine-final-list` | 0 | 列举 10 项 | 2,661 B |
| `engine-final-green` | 0 | `10 passed; 0 failed; 1734 filtered out` | 2,661 B |

engine stderr 为既有 unused import／dead code／unused mut 告警，没有为此修改无关代码。本轮命令级借用本机 ORT 1.24.2 arm64 静态库；`libonnxruntime.a` 文件 SHA-256 为 `4d53c916ea95f09203324f9aad7b76f75c16d8a4bc98f8a949ea0ac73c07604d`。缓存目录名 `612739f7…` 是 dist 表声明的归档身份，不是库文件摘要；本轮没有复核归档字节，也不证明固定来源、许可或分发供给完成。

**格式与证据自检**：`PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" rustfmt --check --edition 2021 crates/screenpipe-connect/src/oauth/user_app.rs crates/screenpipe-connect/src/oauth/user_app/provider_tests.rs crates/screenpipe-engine/src/connections_api/oauth_app.rs` exit **0**。同命令单查 `crates/screenpipe-connect/src/oauth.rs` exit **1**，仅余 highwater 读取／写入两处既有换行差异；将 HEAD 原文件保存到隔离证据目录，用 `rustfmt --check --edition 2021 --config skip_children=true` 对照，同样 exit **1** 且只有这两处，不改无关格式债。`git diff --check` exit **0**；本机 `python3 -I target/t004-submit-eval.4ZgFrG/check-evidence.py` exit **0**，核对最终四份收集／运行记录、五项当前文件摘要，以及 FR 矩阵、T003／T023 历史和 Task 勾选状态未被改写；结果另存 `final-evidence-check.json`、`sources-after-final-eval.sha256`，不覆盖初轮证据。

**覆盖与证据边界**：77 项为一次当前 `oauth::` 回归，含旧五家与新增 12 支；10 项为一次当前配置路由组，含一支循环覆盖四家的新增测试。覆盖固定端点与旧指纹、provider 认证／PKCE 分化、响应过滤与错误不泄密、重定向拒绝、Vercel 双请求／installation／1–3600 秒 TTL、过期恢复与实例隔离、同一 SecretStore 对象内并发续签只发一次请求、失败保留 token 原字节，以及 owner-only／拒 Pipe、必需 secret 输入 400、删除 app 不删旧实例。内存 SQLite、loopback wiremock 与 router 的 tower `oneshot` 不是真实 HTTP 服务、Keychain、供应商 OAuth 或 App；`CARGO_NET_OFFLINE=true` 只约束 Cargo 依赖解析，不是 OS 级断网证明。没有新增依赖、DB 表或 migration，没有改 Tauri 命令签名／callback 或生成绑定，没有占用原生构建队列。

**提交后独立只读审查（2026-12-05）**：被审提交为 `92ff70f50e4c17ab536cef3d7e3099c35f187409`，其五项受控文件摘要已与上表最终身份逐一核对相同。审查未发现可证实的 T004 新增正确性或数据保真 bug；没有运行测试、构建或真实授权。两条既有观察不计作本切片新增：Cal.com 的连接测试读取现存 token，不像 proxy 调用那样按需续签；配置 GET 将损坏 app 与存储故障统一映射为 503，但不会将其解释为未配置或回退 broker。另保留一条未证实边界：显式 instance 未命中时的既有默认槽 fallback，若默认槽手工存在另一 installation 的绑定 Vercel token，可能跨 installation 返回；尚未找到产品写入该默认槽状态的路径，桌面正常保存会按 installation 生成具名实例。确认此项需找到可达写入路径并补针对性测试，或以调用链和测试排除该路径，不能将推测写成已确认缺陷。最终证据自检属于提交前的一次性记录，不因本段追加而改写旧日志、摘要或验收身份。

| Provider | 本轮机制 | 真实验收与解除条件 |
|---|---|---|
| HubSpot | form body secret，保守不发未核实 PKCE；refresh_token | **blocked**：新 app、后台 localhost redirect／scopes、用户重新授权及交换／刷新实测；文档未提 PKCE不等于不支持 |
| Supabase | Management API integration，Basic + form + S256；保留项目 metadata | **blocked**：新 app、后台 localhost redirect／scopes、用户重新授权及交换／刷新实测；完整 refresh 条件与 TTL 未验 |
| Cal.com | public S256／confidential secret 分化，form，refresh_token | **blocked**：新 app、后台 localhost redirect／scopes、用户重新授权及交换／刷新实测；是否强制字面 code_challenge_method 未验 |
| Vercel | Integration OAuth 的 installation_id → Basic client_credentials；不使用首个交换 token，无 refresh_token，按需续签 | **blocked**：具备可用短期路线的新 app、后台 localhost redirect／scopes、用户重新授权及交换／续签实测；不执行不可逆后台切换 |

同进程、同一 SecretStore 的槽位／installation 异步锁只协调本对象；前后重读不是跨进程锁，也不是数据库原子 compare-and-set。旧无绑定 token 不静默迁移、删除或改绑；app 的 DELETE 不宣称远端 revoke。Tauri／实际 App／其他平台本轮未跑。**T004 保持 `[ ]`，FR／SC 矩阵不提升，FR-008 blocked、FR-009／FR-010 partial、FR-011 not-run 与 SC-001 未满足不变；未配置新 app 时默认仍请求 `EXCHANGE_PROXY_URL`，C＋D 整体未完成。140 T020／T021 义务不关闭。**

## T005 三家协议扩展（2026-12-05）

**范围与身份**：在 `d4fa54e1e26d435ffb4a5079741a31255ef1b2a9` 加本切片产品／测试差异上，扩展运行期 id `notion`／`jira`／`github` 的显式自带 app。`github_issues` 仅是源码文件名，不接受为运行期别名，不重命名用户已存键。协议及官方资料见 [T005 实施合同](contracts/oauth-user-app.md#t005-三家协议扩展2026-12-05实施合同)。旧九家指纹与请求形态、未配置新 app 的默认 broker、无绑定旧 token 的原路线不变。以下证据独立于 T003／T004 历史，不改绑或相加计数。

最终六条收集／运行记录均使用 `rustc 1.94.0 (4a4ef493e 2026-03-02)`，`sources_unchanged: true`，受控文件摘要一致；提交前逐项核对当前文件匹配：

| 文件 | 本轮绿测 SHA-256 |
|---|---|
| `crates/screenpipe-connect/src/oauth.rs`（未改动） | `12aace8aae6fb89f072dfdbbcd1329447333b7c9fd6a992b0d6b6bfdb4e1812b` |
| `crates/screenpipe-connect/src/oauth/user_app.rs` | `fcf66c20614c5aa098d5e6419908c64e0d969153ab143ce9af100138c0dee175` |
| `crates/screenpipe-connect/src/oauth/user_app/provider_tests.rs` | `8ba2cdf559ee43442634a3cb6351594de1cde3a60e41f3125c16cebfd8b9e054` |
| `crates/screenpipe-connect/src/oauth/user_app/t005_tests.rs` | `e34d3f386785ab406b42df31f3d0f8c1b2b738cd9642b12f36bd1f8d56b8a0d8` |
| `crates/screenpipe-engine/src/connections_api/oauth_app.rs` | `6bfae6858f2410aff1f8d0247e3031b2cbaac1854d7bbdfb9454756bfd791df9` |
| `Cargo.lock`（未改动） | `83a750557e1404638d3cb5506895e6e4cec36ad4292642bcd5a54a322c69eece` |

**编译失败、入口红与测试隔离修正分开记录**（均在 `target/t005-provider-eval.Jhpmxm/`，保留各自 JSON、stdout／stderr、exit 与源码身份，不覆盖）：

1. 首次 `red-list` exit **101**：E0277，测试把 `Vec<Option<String>>` 与字符串数组比较，未完成收集，不算行为红。将预期实例改为 `[Some("alice".to_owned()), Some("bob".to_owned())]` 后，`red-list-2` exit **0**，列举 15 支。
2. `red` exit **101**：`0 passed; 15 failed; 256 filtered out`。一支在 `notion` 的支持列表断言失败，其余 14 支保存 app 时被 `OAuth app is not supported for this connector` 拒绝。这是入口行为红，未到达编码、metadata 或并发断言。其 `user_app.rs` SHA-256 为 `5138b6a316ebb6e09dba375d61df1f5f4d033f7cc167b209abb3b42b7af467eb`，新测试文件为 `564119b91a54e16f332305a63c4af869f0fdb35217ca4deebcf20ce5e50042ed`；其他四项及完整 argv／环境保存在该条 JSON，不当作上表绿测身份。
3. 实现后 `impl-list` exit **0**，列举 15 支；`impl-run` exit **101**，`13 passed; 2 failed; 256 filtered out`。失败只在精确代次断言：并发用例实际 4、预期 2，同步重试用例实际 5、预期 3。该记录 `sources_unchanged: true`，`user_app.rs` 摘要为 `9d09c5163b10f6403d139a2fbf6f9a33b6a7132c4feab51590b4e9e13407be69`，测试文件仍为 `564119b9…`，不是最终绿测身份。
4. 同一测试进程共享 `SCREENPIPE_DATA_DIR`，多个内存 SecretStore 的测试复用了文件级高水位键 `notion:account`；失败目录记录该键已到 5。`concurrency-isolated-list` exit **0**，列举 1 支；在全新目录单独运行 `concurrency-isolated-run` exit **0**，`1 passed; 0 failed; 270 filtered out`，请求期望仍为恰好 1 次。随后仅将两支代次用例改用独占的 `t005-concurrency`／`t005-synced-retry` 槽位，保留精确 1→2／2→3 断言；未改生产高水位逻辑、未用放宽断言求绿。格式化后另立下述最终记录。

**实际最终命令**：本机 runner 在 ignored `target/`，逐次新建 `<记录名>-data/`，记录实际 argv、cwd、环境、HEAD、rustc、运行前后六项摘要与输出。不是随仓库分发的测试工具。

```bash
python3 -I target/t005-provider-eval.Jhpmxm/run-eval.py \
  isolated-list screenpipe-connect oauth::user_app::t005_tests:: --list
python3 -I target/t005-provider-eval.Jhpmxm/run-eval.py \
  isolated-green screenpipe-connect oauth::user_app::t005_tests::
python3 -I target/t005-provider-eval.Jhpmxm/run-eval.py \
  connect-final-list screenpipe-connect oauth:: --list
python3 -I target/t005-provider-eval.Jhpmxm/run-eval.py \
  connect-final-green screenpipe-connect oauth::
python3 -I target/t005-provider-eval.Jhpmxm/run-eval.py \
  engine-final-list screenpipe-engine connections_api::oauth_app::tests --list
python3 -I target/t005-provider-eval.Jhpmxm/run-eval.py \
  engine-final-green screenpipe-engine connections_api::oauth_app::tests
```

对应 Cargo 命令与受控环境如下；重放从本 worktree 根新建空证据目录，不覆盖历史目录。runner 实际为每条命令创建目录，重放命令亦须保持每次独立数据目录：

```bash
eval_dir="$(mktemp -d "$PWD/target/t005-replay.XXXXXX")"
export PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH"
export CARGO_NET_OFFLINE=true

SCREENPIPE_DATA_DIR="$eval_dir/t005-list-data" \
  cargo test --locked --offline -q -p screenpipe-connect --lib oauth::user_app::t005_tests:: -- --list
SCREENPIPE_DATA_DIR="$eval_dir/t005-run-data" \
  cargo test --locked --offline -q -p screenpipe-connect --lib oauth::user_app::t005_tests::
SCREENPIPE_DATA_DIR="$eval_dir/connect-list-data" \
  cargo test --locked --offline -q -p screenpipe-connect --lib oauth:: -- --list
SCREENPIPE_DATA_DIR="$eval_dir/connect-run-data" \
  cargo test --locked --offline -q -p screenpipe-connect --lib oauth::

ort_lib="/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4"
env -u ORT_PREFER_DYNAMIC_LINK ORT_LIB_PATH="$ort_lib" \
  SCREENPIPE_DATA_DIR="$eval_dir/engine-list-data" \
  cargo test --locked --offline -q -p screenpipe-engine --lib connections_api::oauth_app::tests -- --list
env -u ORT_PREFER_DYNAMIC_LINK ORT_LIB_PATH="$ort_lib" \
  SCREENPIPE_DATA_DIR="$eval_dir/engine-run-data" \
  cargo test --locked --offline -q -p screenpipe-engine --lib connections_api::oauth_app::tests
```

| 权威记录（`target/t005-provider-eval.Jhpmxm/`） | exit | 实际结果 | stderr |
|---|---:|---|---|
| `isolated-list` | 0 | 列举 15 支 T005 测试 | 0 B |
| `isolated-green` | 0 | `15 passed; 0 failed; 256 filtered out` | 0 B |
| `connect-final-list` | 0 | 列举 92 项，含上述 15 支 | 0 B |
| `connect-final-green` | 0 | `92 passed; 0 failed; 179 filtered out` | 0 B |
| `engine-final-list` | 0 | 列举 11 项，含三家 owner-only 循环测试 | 2,661 B |
| `engine-final-green` | 0 | `11 passed; 0 failed; 1734 filtered out` | 2,661 B |

92 项为一次当前共享 OAuth 回归，已包含三家 15 支与旧用例；11 项为一次当前配置路由组，新增一支循环覆盖三家；不累加为 107 项，也不与历史 65／9、77／10 相加。engine stderr 为既有 unused import／dead code／unused mut 告警，未为此扩改无关代码。engine 只通过命令级 `ORT_LIB_PATH` 借既有本机 ORT 1.24.2 arm64 静态库，移除 `ORT_PREFER_DYNAMIC_LINK`；沿用 T004 的库身份说明，不把缓存目录名 `612739f7…` 当库文件摘要，也不声称固定来源／许可／分发闭环。

**覆盖与边界**：固定端点、必需 secret 与别名拒绝；授权参数保留与 PKCE 分化；Notion JSON + Basic + 版本头、Jira JSON body 凭据、GitHub form + S256 + JSON Accept（交换无 grant_type，刷新有）；Notion 嵌套 owner 白名单与类型拒绝、Jira 站点信息保留、GitHub 长期 token 可读／枚举且无虚构刷新、可选 refresh／TTL 与具名实例隔离；新 refresh 和既有 generation 保真；同进程同一 SecretStore 精确槽位并发只发一次请求、不同 SecretStore 不复用；同绑定同步轮换的一次重试，不跨 app 重试；断开／重连／换 app／删除 app 时不覆盖；错误／坏 JSON／重定向不泄密且保留原字节；无绑定旧 token 仍走原 broker。配置路由验证十二家支持、github_issues 别名 404、owner-only／拒 Pipe、缺 secret 400、GET 不回显、DELETE 只删 app 不删旧实例。

**格式与证据自检**：`rustfmt --check --edition 2021 crates/screenpipe-connect/src/oauth/user_app.rs crates/screenpipe-connect/src/oauth/user_app/provider_tests.rs crates/screenpipe-connect/src/oauth/user_app/t005_tests.rs crates/screenpipe-engine/src/connections_api/oauth_app.rs` 与 `git diff --check` 均通过。`python3 -I target/t005-provider-eval.Jhpmxm/check-final-evidence.py` exit **0**，核对六条最终收集／运行记录、六项当前源码摘要、历史 acceptance 逐字不变及 Task 勾选状态不变；plan／research／合同的 T005 小节各唯一。自检结果保存为 `final-evidence-check.json` 与 `sources-after-final-eval.sha256`，不覆盖入口红或中间失败记录。

**独立静态复核**：未发现本切片中可证实的新增代码缺陷；复核未执行测试、构建或真实授权。三家成功交换／刷新测试直接调用注入 mock endpoint 的 helper，未端到端驱动生产入口 `get_valid_token_instance`／`refresh_token_instance_at` 或 scheduler 验证绑定 token 的整条选路与写回；三家错误类型 `APP_FIELD` 的协调刷新、secret 原地轮换亦未直接测试。不同 SecretStore 用例验证各自结果不混用、不覆盖，并未证明锁对象不跨 store 共享；锁键的 store 身份仅有静态核对。通用入口／坏绑定／secret 轮换的旧 provider 覆盖不替代这些三家专项证据，均记为测试缺口而非已确认缺陷。

内存 SQLite、loopback wiremock 和 tower `oneshot` 不是真实 SecretStore／Keychain、供应商后台、HTTP 服务或 App；Cargo offline 不是 OS 级断网证明。没有新增依赖、DB 表或 migration，没有改 Tauri 命令签名、callback、内容代理版本或后台调度，没有占用原生队列、安装／重启 App、触碰真实用户配置／凭据／录制。只对本切片四个 Rust 文件执行格式检查，不扩大到既有 `oauth.rs` 的 highwater 格式债。

**提交前自检**：`python3 -I target/t005-provider-eval.Jhpmxm/check-final-evidence.py` exit **0**，核对六条收集／绿测记录的 exit、测试数、stderr、环境及六项当前源码摘要一致；除新增 T005 节外，历史 acceptance 逐字未变，Task 勾选态未变，plan／research／合同各只有一处 T005 小节。结果保存为本机 `final-evidence-check.json` 与 `sources-after-final-eval.sha256`，不覆盖红测或中间失败记录。Rust 1.94 的 `rustfmt --check --edition 2021` 对 `crates/screenpipe-connect/src/oauth/user_app.rs`、`crates/screenpipe-connect/src/oauth/user_app/provider_tests.rs`、`crates/screenpipe-connect/src/oauth/user_app/t005_tests.rs` 和 `crates/screenpipe-engine/src/connections_api/oauth_app.rs` 检查通过；`git diff --check` 通过。

| Provider | 本轮机制 | 真实验收与解除条件 |
|---|---|---|
| Notion | JSON + Basic + Notion-Version 2026-12-01，轮换及白名单 metadata；未返回 TTL 时不伪造有效期 | **blocked**：可用新 app、后台接受现有 localhost callback／权限、用户重新授权与真实交换／轮换均齐备；内容 API 版本未更改 |
| Jira | JSON body secret、保留 offline_access 等授权参数，轮换并保留 cloud_id／workspace_name | **blocked**：可用新 app、后台 localhost callback／scopes、用户重新授权与真实交换／轮换均齐备；PKCE 与轮换窗口不由 mock 推断 |
| GitHub | form + secret + S256 + JSON Accept，长期及可选刷新形态，保留具名实例 | **blocked**：可用新 OAuth app、后台接受现有 localhost callback／scopes、用户重新授权与真实交换／适用刷新均齐备；IP loopback 推荐不是当前 URI 已获准的证明 |

前后重读不是跨进程锁或数据库原子 CAS；同 app 的 secret 原地轮换不改指纹。旧账号、token、instance 和 metadata 不静默迁移、删除或改绑；app DELETE 不宣称远端 revoke。**T005 保持 `[ ]`，FR／SC 矩阵不提升；FR-008 blocked、FR-009／FR-010 partial、FR-011 not-run、SC-001 未满足不变。默认 `EXCHANGE_PROXY_URL` 仍在，C＋D 整体未完成，140 T020／T021 义务不关闭。**

## T005 本地边界补测（2026-12-05）

**范围与身份**：基于机制提交 `de4acf023231fe4131a9588262c9d4aa40de17e6`，仅在 `crates/screenpipe-connect/src/oauth/user_app/t005_tests.rs` 新增三支回归及同步文档；产品代码、接口、固定端点、manifest／lock 均未改。上节独立静态复核是当时的覆盖结论，原文保留；以下另记补测，不覆盖或改绑原 15／92／11 记录、旧摘要和失败历史。三支测试首次执行即绿，是覆盖补充，不是产品修复或新的产品红绿周期。

四条新记录的 HEAD 均为上述机制提交，使用 `rustc 1.94.0 (4a4ef493e 2026-03-02)`，`sources_unchanged: true`，六项摘要一致。与该提交相比，仅测试文件摘要变化；其余五项字节不变：

| 文件 | 本次补测 SHA-256 |
|---|---|
| `crates/screenpipe-connect/src/oauth.rs` | `12aace8aae6fb89f072dfdbbcd1329447333b7c9fd6a992b0d6b6bfdb4e1812b` |
| `crates/screenpipe-connect/src/oauth/user_app.rs` | `fcf66c20614c5aa098d5e6419908c64e0d969153ab143ce9af100138c0dee175` |
| `crates/screenpipe-connect/src/oauth/user_app/provider_tests.rs` | `8ba2cdf559ee43442634a3cb6351594de1cde3a60e41f3125c16cebfd8b9e054` |
| `crates/screenpipe-connect/src/oauth/user_app/t005_tests.rs` | `449645be32f74162137da8b777b1a0524bb2f201799f30edb2bab20194cbd9ed` |
| `crates/screenpipe-engine/src/connections_api/oauth_app.rs` | `6bfae6858f2410aff1f8d0247e3031b2cbaac1854d7bbdfb9454756bfd791df9` |
| `Cargo.lock` | `83a750557e1404638d3cb5506895e6e4cec36ad4292642bcd5a54a322c69eece` |

**实际命令与环境**：新本机 runner 位于 ignored `target/t005-review-eval.vfewHP/`，不是仓库分发工具；每次新建 `<记录名>-data/`，记录 argv、cwd、环境、HEAD、rustc、运行前后摘要、stdout／stderr 和 exit，不覆盖旧记录：

```bash
python3 -I target/t005-review-eval.vfewHP/run-eval.py \
  review-list oauth::user_app::t005_tests::t005_review_ --list
python3 -I target/t005-review-eval.vfewHP/run-eval.py \
  review-green oauth::user_app::t005_tests::t005_review_
python3 -I target/t005-review-eval.vfewHP/run-eval.py \
  connect-review-list oauth:: --list
python3 -I target/t005-review-eval.vfewHP/run-eval.py \
  connect-review-green oauth::
```

runner 为 PATH 前置 `/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin`，设置 `CARGO_NET_OFFLINE=true` 和各次隔离 `SCREENPIPE_DATA_DIR`。底层 Cargo argv 分别为：

```bash
cargo test --locked --offline -q -p screenpipe-connect --lib oauth::user_app::t005_tests::t005_review_ -- --list
cargo test --locked --offline -q -p screenpipe-connect --lib oauth::user_app::t005_tests::t005_review_
cargo test --locked --offline -q -p screenpipe-connect --lib oauth:: -- --list
cargo test --locked --offline -q -p screenpipe-connect --lib oauth::
```

网络守卫为每次执行 bind 一个不 listen 的 `127.0.0.1` 临时 TCP socket，并持有到测试子进程退出；大小写 `HTTP_PROXY`／`HTTPS_PROXY`／`ALL_PROXY` 均指向该地址，`NO_PROXY`／`no_proxy` 均为 `localhost,127.0.0.1,::1`，允许 loopback wiremock 直连。它使遵循这些代理变量的非 loopback HTTP 请求失败，不是 OS 级断网证明。重放须新建证据／数据目录与守卫，不复用本次端口或覆盖现有记录。

| 权威记录（`target/t005-review-eval.vfewHP/`） | exit | 实际结果 | stderr |
|---|---:|---|---|
| `review-list` | 0 | 列举 3 支新增补测 | 0 B |
| `review-green` | 0 | `3 passed; 0 failed; 271 filtered out` | 0 B |
| `connect-review-list` | 0 | 列举 95 项，含 18 支三家测试 | 0 B |
| `connect-review-green` | 0 | `95 passed; 0 failed; 179 filtered out` | 0 B |

95 项是一次完整共享 OAuth 回归，已包含三支补测及原三家测试，不与 3、15 或 92 相加。engine 配置路由文件未改，本轮未重跑，11 项仅为机制提交的历史结果。

**静态复核缺口的增量覆盖**：

- `t005_review_bound_entry_rejects_invalid_bindings_without_broker`：三家过期 token 的绑定分别为 null、数字或错配字符串时，经生产 `refresh_token_instance_at` 和 `get_valid_token_instance` 在请求前拒绝；broker mock 收到零请求，app／token 原字节保留，不创建默认槽。这只验证生产入口的前置拒绝，不证明有效绑定的成功直连整链。
- `t005_review_secret_rotation_keeps_binding_and_uses_new_secret`：同 client_id、secret 有无模式不变时，原地轮换 secret 不改绑定；Notion 用新 secret 的 Basic，Jira／GitHub body 用新 secret，mock 刷新轮换 token、保留 metadata，独占槽位精确代次为 1→2；随后生产读取入口取得有效缓存。成功刷新仍由注入 loopback endpoint 的 helper 驱动，不是固定真实端点的成功生产刷新。
- `t005_review_refresh_locks_share_only_exact_identity`：以 `Arc::ptr_eq` 直接验证同 store／provider／instance／installation 复用同一锁对象，不跨 store、provider、具名／默认槽或 installation 共享；不声称跨进程协调或数据库原子 CAS。

**格式与证据自检**：Rust 1.94 的 `rustfmt --check --edition 2021 crates/screenpipe-connect/src/oauth/user_app/t005_tests.rs` 与 `git diff --check` 通过。新自检命令为 `python3 -I target/t005-review-eval.vfewHP/check-evidence.py`，结果另存 `evidence-check.json` 与 `sources-after-eval.sha256`，核对四条记录、六项摘要、仅测试文件身份变化、历史 acceptance 原文及 Task 勾选态不变。旧 `target/t005-provider-eval.Jhpmxm/check-final-evidence.py` 对应原 92 项／旧测试摘要，本轮未重跑或修改，不用于验证当前树。

**保留边界**：成功生产直连刷新、scheduler 整链、三家真实 app／后台 callback／scopes／用户重新授权、App 与其他平台仍未覆盖；没有新增产品 endpoint 注入，没有真实凭据或录制读写，没有占用原生队列、安装或重启。T005 仍 `[ ]`；三家真实验收仍逐家 blocked，FR／SC 矩阵与默认旧 broker 不变，C＋D 未完成，140 T020／T021 义务不关闭。

## T006 Slack 用户令牌切片（2026-12-05）

**范围与被测身份**：基于 `44ae07798343f8bdddf0de1cab77bc30933a24a0` 加本片未提交的产品／测试差异，仅新增 Slack public app 路线；自带 app 支持从十二家扩展到十三家。固定 `https://slack.com/api/oauth.v2.access`、S256、既有 user_scope，拒绝 secret；按白名单投影用户／team，同步顶层与 authed_user，精确槽位协调刷新；test／send／read 共用绑定／形状／有效期检查及按需刷新。无绑定旧用户令牌和 webhook 不迁移、不接管刷新，旧十二家指纹与请求协议不变。另四家不增加 app 支持、不改 callback，不增加产品 endpoint 配置、UI、命令签名或 TS 绑定。

桌面已实现新 app flow 优先本机 callback，并把 3030 守卫前置于 pending 登记／开浏览器；未配置 app 时仍保留旧 relay。**两支 Tauri 源码测试未获官方队列排期，未编译／执行，状态 blocked**；下表记录该源码的字节身份仅供溯源，不能解释为原生验证通过。没有启动 App 或浏览器，没有真实注册／授权，没有访问真实凭据或录制数据。

### 最终源码与运行环境

最终十条 list／run 记录均为上述 HEAD、`rustc 1.94.0 (4a4ef493e 2026-03-02)`、exit 0、`sources_unchanged: true`，并在收尾时重算为下列同一组十一项 SHA-256。`oauth.rs` 与 `Cargo.lock` 未修改；Tauri 不在本次 Cargo lib 编译范围内。

| 受控文件 | SHA-256 |
|---|---|
| `crates/screenpipe-connect/src/oauth.rs` | `12aace8aae6fb89f072dfdbbcd1329447333b7c9fd6a992b0d6b6bfdb4e1812b` |
| `crates/screenpipe-connect/src/oauth/user_app.rs` | `d7cb6bedc9cec510936426ae7b86e263bba1fab646e1d5c0de82b2849ca7db22` |
| `crates/screenpipe-connect/src/oauth/user_app/slack.rs` | `d50973ae3e7b744755a485f0c73c3d38e466e5051a98059031f305f6d8880271` |
| `crates/screenpipe-connect/src/oauth/user_app/provider_tests.rs` | `f1e996651694b536e8e9426dd861080870b722b6780fee5f1afd12b5b5b59960` |
| `crates/screenpipe-connect/src/oauth/user_app/t005_tests.rs` | `29ee8e93ed70cdd559201e9bd25b3dbc97fc6b9bdced19e41c879eef753abd90` |
| `crates/screenpipe-connect/src/oauth/user_app/t006_slack_tests.rs` | `7ad9758f350c4b5cd84efa78e3b18999d62cea88527dbd38fa6627d002e7b508` |
| `crates/screenpipe-connect/src/connections/slack.rs` | `4a5e38fc531d1ec81df9a3019c9e72f76b81647683adb5462c9ea0985d37ad8e` |
| `crates/screenpipe-engine/src/connections_api/oauth_app.rs` | `07b5fd8f6a496f631219537d2ab0f5c281b1afddf8271d4ac381ffc6a5f82ed4` |
| `crates/screenpipe-engine/src/connections_api/slack_telegram.rs` | `e60a2fd836d518582143d0dae05e77f3afac67a4c10f321fbf316202991ce022` |
| `apps/screenpipe-app-tauri/src-tauri/src/oauth.rs` | `7e996f77861a0710539d3edb701cf9c57dbbc7cc1c0aaccfd5f74088b5bc6f06` |
| `Cargo.lock` | `83a750557e1404638d3cb5506895e6e4cec36ad4292642bcd5a54a322c69eece` |

证据目录与 runner 为 ignored 本机材料 `target/t006-slack-eval.fncMQB/`，不作为仓库分发工具。每次独占创建 `<记录名>-data/`、JSON、stdout、stderr 与 exit 文件，保存真实 Cargo argv、cwd、环境、HEAD、rustc 及运行前后摘要，不覆盖旧记录。PATH 前置 `/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin`，`CARGO_NET_OFFLINE=true`，`SCREENPIPE_DATA_DIR` 指向各自新目录；临时内存 SQLite／SecretStore 与 loopback wiremock，不读取 HOME／Keychain 的真实凭据。

每次持有一个 bind 但不 listen 的 `127.0.0.1` 临时 TCP socket，六个大小写 `HTTP_PROXY`／`HTTPS_PROXY`／`ALL_PROXY` 指向它；`NO_PROXY`／`no_proxy=localhost,127.0.0.1,::1` 放行 mock。记录原文为 `bound loopback socket without listen; held for the subprocess lifetime; not OS-level network isolation`。这是代理变量守卫，**不是 OS 级断网证明**，重放须另建记录名、数据目录与守卫。

engine 仅命令级设置 `ORT_LIB_PATH=/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4` 并移除 `ORT_PREFER_DYNAMIC_LINK`；既有 `libonnxruntime.a` SHA-256 为 `4d53c916ea95f09203324f9aad7b76f75c16d8a4bc98f8a949ea0ac73c07604d`，目录名是归档摘要，不是库摘要。借用不证明 ORT 固定来源、许可或可分发。

### 最终精确命令与结果

在本 worktree 根目录依次执行（每组先 list、确认非零匹配，再 run）：

```bash
python3 -I target/t006-slack-eval.fncMQB/run-eval.py engine-config-final2-list screenpipe-engine connections_api::oauth_app::tests:: --list
python3 -I target/t006-slack-eval.fncMQB/run-eval.py engine-config-final2-run screenpipe-engine connections_api::oauth_app::tests::
python3 -I target/t006-slack-eval.fncMQB/run-eval.py engine-slack-final2-list screenpipe-engine connections_api::slack_telegram::tests:: --list
python3 -I target/t006-slack-eval.fncMQB/run-eval.py engine-slack-final2-run screenpipe-engine connections_api::slack_telegram::tests::
python3 -I target/t006-slack-eval.fncMQB/run-eval.py slack-final2-list screenpipe-connect oauth::user_app::t006_slack_tests:: --list
python3 -I target/t006-slack-eval.fncMQB/run-eval.py slack-final2-run screenpipe-connect oauth::user_app::t006_slack_tests::
python3 -I target/t006-slack-eval.fncMQB/run-eval.py connect-final2-list screenpipe-connect oauth:: --list
python3 -I target/t006-slack-eval.fncMQB/run-eval.py connect-final2-run screenpipe-connect oauth::
python3 -I target/t006-slack-eval.fncMQB/run-eval.py integration-final2-list screenpipe-connect connections::slack::tests:: --list
python3 -I target/t006-slack-eval.fncMQB/run-eval.py integration-final2-run screenpipe-connect connections::slack::tests::
```

runner 的底层 argv 精确为 `cargo test --locked --offline -q -p <package> --lib <filter>`，list 再追加 `-- --list`；上述命令中的 package／filter 即实际值，不是未经核对的占位过滤器。

| 记录前缀（各有 list／run） | list 数／exit | run 结果／exit | 各条 stderr |
|---|---|---|---|
| `engine-config-final2` | 12／0 | `12 passed; 0 failed; 1739 filtered out`／0 | 2661 B，既有 unused import／dead code 告警 |
| `engine-slack-final2` | 5／0 | `5 passed; 0 failed; 1746 filtered out`／0 | 2661 B，同组既有告警 |
| `slack-final2` | 20／0 | `20 passed; 0 failed; 276 filtered out`／0 | 0 B |
| `connect-final2` | 115／0 | `115 passed; 0 failed; 181 filtered out`／0 | 0 B |
| `integration-final2` | 3／0 | `3 passed; 0 failed; 293 filtered out`／0 | 0 B |

115 项共享 OAuth 已包含 20 项 Slack；各组及 T003 65／9、T004 77／10、T005 15／92／11、补测 3／95 均不相加、不改绑旧身份。engine 告警位于未改动的 mcp_servers、redact adapters、connections_api、elements、search、ui_recorder、pipes_api 与 cli/browser，未为求无告警而扩大修改范围。

### 入口红、消费红与中间结果

历史记录继续保留自身身份，**不代表上述最终字节**。以下 runner 命令均带 `screenpipe-connect`：

```bash
python3 -I target/t006-slack-eval.fncMQB/run-eval.py red-list screenpipe-connect oauth::user_app::t006_slack_tests:: --list
python3 -I target/t006-slack-eval.fncMQB/run-eval.py red screenpipe-connect oauth::user_app::t006_slack_tests::
python3 -I target/t006-slack-eval.fncMQB/run-eval.py impl-slack-list screenpipe-connect oauth::user_app::t006_slack_tests:: --list
python3 -I target/t006-slack-eval.fncMQB/run-eval.py impl-slack-run screenpipe-connect oauth::user_app::t006_slack_tests::
python3 -I target/t006-slack-eval.fncMQB/run-eval.py consumer-red-list screenpipe-connect oauth::user_app::t006_slack_tests::t006_slack_consumer_ --list
python3 -I target/t006-slack-eval.fncMQB/run-eval.py consumer-red screenpipe-connect oauth::user_app::t006_slack_tests::t006_slack_consumer_
python3 -I target/t006-slack-eval.fncMQB/run-eval.py consumer-impl-list screenpipe-connect oauth::user_app::t006_slack_tests::t006_slack_consumer_ --list
python3 -I target/t006-slack-eval.fncMQB/run-eval.py consumer-impl-run screenpipe-connect oauth::user_app::t006_slack_tests::t006_slack_consumer_
```

- `red-list` 列举 14／exit 0；`red` 为 `0 passed; 14 failed; 274 filtered out`／exit 101。第一支命中不支持 Slack 的断言，其余在开始新 flow 时拒绝；这是入口行为红，不是编译失败或真实协议拒绝。
- `impl-slack-list` 列举 14／exit 0；`impl-slack-run` 为 `14 passed; 0 failed; 274 filtered out`／exit 0，仅对应当时协议／刷新实现。
- `consumer-red-list` 列举 6／exit 0；旧读取转发 stub 的 `consumer-red` 为 `1 passed; 5 failed; 288 filtered out`／exit 101。旧 user／webhook 兼容用例通过；app 检查、镜像检查、effective slot 刷新、刷新失败不返回旧 token、并发消费未满足。
- `consumer-impl-list` 列举 6／exit 0；补齐窄读取后的 `consumer-impl-run` 为 `6 passed; 0 failed; 288 filtered out`／exit 0。
- 上述记录均 `sources_unchanged: true`。入口红的旧 runner 只有十项受控源码（未含新 Slack 模块），不回填；其后三阶段含十一项。关键变更身份如下，完整集合留在各记录 JSON。

| 阶段 | user_app.rs | user_app/slack.rs | t006_slack_tests.rs |
|---|---|---|---|
| 入口红 | `290aec4a66c49878aa52a6b34aec70a50176344ac2df87d85fb553dce9f6f834` | 未纳入旧记录 | `8eebdf3b171567a6d45c7e3f94ad5b9d768b5faffff95b288dc91badc2e5abe6` |
| 原 14 支绿 | `20aaa53af52f82b86bee27c1b7850d8af1c08d2612fc002785081b915c2cab43` | `20a12d928acf340e7b8c04ed9ecbe3530fda9ccbe953b24c5225094c90480548` | `20d1272d6449bbebb3ad547d1085c528e2babfccdb90abdb084aa163fb1d4bb0` |
| 消费 stub 红 | `20aaa53af52f82b86bee27c1b7850d8af1c08d2612fc002785081b915c2cab43` | `ff7cead14b8d05bd631de41451c9f3f9b2f1191608a288961a8cac6582873359` | `fa7d5b1fd16a1e576f69219d098275a27f211800040a58369fb0dd34c42bebd8` |
| 消费修复绿 | `7a052a155f3f34c030d3cb8d74f78ca28ea192d45e75205d6dfab42a8d643f0d` | `eefd9a24e19153bde278ae9141681b825c3e8c461f086efeee77f1991f83ed0c` | `fa7d5b1fd16a1e576f69219d098275a27f211800040a58369fb0dd34c42bebd8` |

格式化后 `*-final1-{list,run}` 五组曾分别通过配置 14、Slack 接口 5、Slack 20、共享 115、连接测试 3 项；配置组存在重复覆盖。合并为一支 Slack owner／配置／账户保真测试后，配置组从 14 降到 12，重新完成上述 final2 十条记录，而不是删断言求绿。配置文件身份从 `5b27f0520523c0358a83d2afb8568428a211dc42916040548367c7d05c599a82` 变为最终 `07b5fd8f6a496f631219537d2ab0f5c281b1afddf8271d4ac381ffc6a5f82ed4`。旧记录不改绑。

### 覆盖、阻塞与交付边界

- Slack 20 项覆盖 S256／user_scope 与移除 bot scope、secret 拒绝、精确五字段交换／三字段刷新、HTTP 200 逻辑失败、用户与 team 白名单、长期／轮换形态、嵌套／平铺刷新、身份／镜像校验、精确槽位并发复用、同身份同步轮换一次重试、断开／重连／换 app 时零覆盖、重定向／坏响应／1 MiB 限制、失败不泄密及旧路线不接管。消费 helper 在读取缓存时也校验 app，过期时刷新 effective instance 并精确重读，失败不返回旧 nested token。
- 连接测试 3 项含既有多 workspace 声明及新增坏绑定前置拒绝／零请求、已配新 app 的旧 webhook 成功发送与字节保真。engine 配置 12 项含十三家支持列表、owner-only／拒 Pipe、Slack omitted／null secret 成功、带 secret 固定 400、GET 不泄密、DELETE 只删 app，保留默认与具名账户原字节。
- engine Slack 5 项覆盖四路由对坏 app／缓存绑定的前置 401、长期 user 与 workspace 选择、旧 webhook 成功发送、payload／channel／read 的既有 400 与上游逻辑失败的 502／提示。Telegram 路径未改。固定 Slack API 成功请求未端到端运行，成功用例使用 loopback webhook 或内部 helper seam，不是生产直连证明。
- 格式与空白：Rust 1.94 的 `rustfmt --check --edition 2021 --config skip_children=true` 对上述九份改动 Rust 文件通过，`git diff --check` 通过。证据自检命令 `python3 -I target/t006-slack-eval.fncMQB/check-slack-final-evidence.py` 为 exit 0，结果 `evidence-check: PASS; 10 records; 11 source hashes; 5 test groups; historical acceptance and task checkboxes unchanged; Tauri blocked`，另存 `slack-final-evidence-check.json` 与 `slack-final-sources.sha256`；核对实际 argv／非零收集／结果／环境、最终十一项身份、历史验收原文、Task 勾选不变、文档唯一段落与改动范围。不因静态检查或五组合成通过而把 Tauri 标为通过。

| 项目 | 本片状态 | 解除条件／剩余工作 |
|---|---|---|
| Slack | 机制合成 passed；真实授权 blocked | 用户自行启用不可逆 PKCE 设置，创建 public app、登记现行 localhost URI／用户权限并重新授权；实测固定端点交换及适用轮换，不请求旧 broker |
| Zoom | 路线 blocked；本片不新增配置支持 | 设计数字 loopback `127.0.0.1`／`[::1]` 的 provider-specific redirect、监听与端口合同；新 client／后台配置／重新授权。原页下载 404，不以摘录冒充已存原页 |
| Calendly | 路线 blocked；本片不新增配置支持 | 解决 Production HTTPS callback，澄清 native／server 认证组合与数值 TTL，再以新 client／后台配置／重新授权验证；Sandbox HTTP localhost 不算生产完成 |
| Zendesk | 路线 blocked；本片不新增配置支持 | 客户子域校验、固定模板 endpoint／指纹身份及生产 callback 合同；新 client／后台配置／重新授权，不开放任意 URL |
| QuickBooks | 路线 blocked；本片不新增配置支持 | 解决生产 HTTPS callback 与 Development／Production 凭据隔离，验证 Basic＋form、realmId 和适用刷新；新 app／后台配置／重新授权齐备 |
| Tauri | 两支源码测试 blocked，未编译／执行 | 获官方队列排期后，在 `apps/screenpipe-app-tauri` 用 `bun run test:tauri oauth::tests::t006_ -- --list`，确认两项再 `bun run test:tauri oauth::tests::t006_ -- --nocapture`；本片未执行，不能裸 Cargo／Tauri 绕行 |

**保留边界**：上述成功交换／刷新为 loopback 合成，不证明真实 Slack app、固定生产端点成功整链、scheduler 整链或真实 App／其他平台。没有 push／merge／发布／安装，没有读取、迁移或清理真实凭据、配置、Pipe、workflow 或录制。普通 OAuth 默认 `EXCHANGE_PROXY_URL` 仍为 `https://screenpi.pe/api/oauth/exchange`，未配置 app 的新授权与无绑定旧 token 保留旧路线；C／SC-001 未满足，T006 仍 `[ ]`，FR／SC 矩阵、其他 Task 勾选与 140 T020／T021 义务不变。

## T006 Zoom public-client 切片（2026-12-05）

**范围与被测身份**：基于 `d2dbcb6c2624f93f9d7cb5bbc955835e2ea482de` 加本片产品／测试差异，仅增加 Zoom 自带 public app，支持从十三家扩展到十四家。固定 `https://zoom.us/oauth/token`、S256、无 secret／Authorization 的 form 交换与刷新；严格投影 access／refresh／bearer／实际 TTL 与可选 scope，不伪造有效期。只为本次授权绑定一次性数字 loopback，完整 redirect_uri 进入 UserAppFlow、不进入持久 app 指纹；旧无绑定 Zoom token、旧 HTTPS relay、12h keep_alive、scope、内容代理及其他十三家协议／指纹不变。唯一 Slack 测试调整是把不支持列表中的合法 `zoom` 改为非法别名 `zoom:injected`，Slack 产品代码未改。

桌面接线已把配置了 Zoom app 的新流程分到一次性监听器，不登记 PENDING_OAUTH、不过旧 3030 守卫；无 app 继续共享旧 relay。新增两支 Zoom 源码测试，连同既有两支 Slack t006_ 测试共四支，**均未获官方队列排期、未编译／执行，Tauri 为 blocked**。下表记录 Tauri 字节仅供溯源，不是原生验证。未启动 App／浏览器、未执行真实授权、未读取真实凭据或用户数据。

### 官方原页与路线决定

大写 [Zoom PKCE URL](https://developers.zoom.us/docs/integrations/PKCE/) 原页保存在新建空目录 `target/t006-zoom-pkce-source.OSt8Ro/page.html`，593358 B，SHA-256 `db839b376d05cd8ed1b6492d4391941ccc88d8033939215cb90777ab3d00f723`。小写 URL 的 404 与空目录、上节 Slack 期记录保持原样，不改写成当时已取得原页。

原页要求数字 `127.0.0.1`／`[::1]` 而非 localhost、仅绑定回环、每次授权选新临时端口、收到响应立即关闭监听；注册 URI 匹配仅忽略端口，换码必须使用授权时同一个完整 redirect_uri。既有引擎为常驻服务，listen_on_lan 可使其绑定 0.0.0.0，因此没有复用其 3030 listener。本实现以既有 Tokio／reqwest 绑定 `127.0.0.1:0`，只在 AddrInUse 时重试一次，不加依赖、不开放任意 endpoint 或 callback 配置。用户仍须自行创建 public app、启用 Use Public Client OAuth、登记 `http://127.0.0.1/connections/oauth/callback` 的 public redirect／allow list 与权限、重新授权；本工具不代办后台设置。

### 最终源码与运行环境

最终六条 `*-final4-{list,run}` 记录均为上述 HEAD、`rustc 1.94.0 (4a4ef493e 2026-03-02)`、exit 0、`sources_unchanged: true`，使用下列同一组十二项 SHA-256。`connections/zoom.rs`、`provider_tests.rs`、`slack.rs`、`t005_tests.rs` 与 `Cargo.lock` 未修改；Tauri 不在 Cargo lib 测试的编译范围内。

| 受控文件 | SHA-256 |
|---|---|
| `crates/screenpipe-connect/src/oauth.rs` | `afc3cc0c41716cddf7db169b060962fba109166f7cb29ca26ab3a0badbad1d28` |
| `crates/screenpipe-connect/src/oauth/user_app.rs` | `fd1952c74f370f1fec5fee144d7602930e6e655e5e2ef15b7189ed140edc9530` |
| `crates/screenpipe-connect/src/connections/zoom.rs` | `5bb1b3452587b35c2b9e6080041ffe7d1cd775409f65cd0d2cae091d8ffcb40d` |
| `crates/screenpipe-engine/src/connections_api/oauth_app.rs` | `bef0cf53717d16b7dbf9362f1a627cb9102b8f7f79430ee0dc58caf50caf6abc` |
| `apps/screenpipe-app-tauri/src-tauri/src/oauth.rs` | `787533913cf51ba57c6575cea8d5bbb4ef31649c20642102dc82392bee0f8141` |
| `Cargo.lock` | `83a750557e1404638d3cb5506895e6e4cec36ad4292642bcd5a54a322c69eece` |
| `crates/screenpipe-connect/src/oauth/user_app/provider_tests.rs` | `f1e996651694b536e8e9426dd861080870b722b6780fee5f1afd12b5b5b59960` |
| `crates/screenpipe-connect/src/oauth/user_app/slack.rs` | `d50973ae3e7b744755a485f0c73c3d38e466e5051a98059031f305f6d8880271` |
| `crates/screenpipe-connect/src/oauth/user_app/t005_tests.rs` | `29ee8e93ed70cdd559201e9bd25b3dbc97fc6b9bdced19e41c879eef753abd90` |
| `crates/screenpipe-connect/src/oauth/user_app/t006_slack_tests.rs` | `c95efb42af8ccd9b6ea8405742c72f4f62367eba2ee6da5e4011c0ce6fb30fad` |
| `crates/screenpipe-connect/src/oauth/user_app/t006_zoom_tests.rs` | `d094c86dfc65e50f489456d7879e2fde3abb6257d4b8cbf4379dcb6b17f1826e` |
| `crates/screenpipe-connect/src/oauth/user_app/zoom.rs` | `e3bb42f248a7b696ac209d819bb22bc54690976c8774d1952ea7582e8d20db16` |

证据 runner 与日志为 ignored 本机材料 `target/t006-zoom-eval.2xJs23/`，不作为分发工具。每次独占创建 `<记录名>-data/`、JSON、stdout、stderr 与 exit，保存真实 argv、cwd、环境、HEAD、rustc 和运行前后摘要，不覆盖旧记录。PATH 前置 `/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin`，`CARGO_NET_OFFLINE=true`，`SCREENPIPE_DATA_DIR` 指向各自新目录；测试使用临时内存 SQLite／SecretStore、loopback wiremock 和真实本机回环 socket，不读真实 HOME／Keychain 凭据。

各子进程存活期间持有 bind 但不 listen 的 `127.0.0.1` socket，六个大小写 HTTP_PROXY／HTTPS_PROXY／ALL_PROXY 指向它，NO_PROXY／no_proxy 为 `localhost,127.0.0.1,::1`；记录原文 `bound loopback socket without listen; held for the subprocess lifetime; not OS-level network isolation`。这是代理变量守卫，**不是 OS 级断网证明**。重放必须另建记录名、数据目录和守卫。

engine 仅命令级设置 `ORT_LIB_PATH=/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4` 并移除 `ORT_PREFER_DYNAMIC_LINK`；既有静态库 SHA-256 `4d53c916ea95f09203324f9aad7b76f75c16d8a4bc98f8a949ea0ac73c07604d`。目录名是归档摘要，不是库摘要；借用不证明来源、许可或分发供给完成。

### 最终精确命令与结果

在本 worktree 根目录依次执行，每组先 list、确认非零收集，再 run：

```bash
python3 -I target/t006-zoom-eval.2xJs23/run-eval.py zoom-final4-list screenpipe-connect oauth::user_app::t006_zoom_tests:: --list
python3 -I target/t006-zoom-eval.2xJs23/run-eval.py zoom-final4-run screenpipe-connect oauth::user_app::t006_zoom_tests::
python3 -I target/t006-zoom-eval.2xJs23/run-eval.py connect-final4-list screenpipe-connect oauth:: --list
python3 -I target/t006-zoom-eval.2xJs23/run-eval.py connect-final4-run screenpipe-connect oauth::
python3 -I target/t006-zoom-eval.2xJs23/run-eval.py engine-config-final4-list screenpipe-engine connections_api::oauth_app::tests:: --list
python3 -I target/t006-zoom-eval.2xJs23/run-eval.py engine-config-final4-run screenpipe-engine connections_api::oauth_app::tests::
```

底层 argv 为 `cargo test --locked --offline -q -p <package> --lib <filter>`，list 追加 `-- --list`；实际 package／filter 即上述各条值。

| 记录前缀（各有 list／run） | list 数／exit | run 结果／exit | 各条 stderr |
|---|---|---|---|
| `zoom-final4` | 16／0 | `16 passed; 0 failed; 296 filtered out`／0 | 0 B |
| `connect-final4` | 131／0 | `131 passed; 0 failed; 181 filtered out`／0 | 0 B |
| `engine-config-final4` | 13／0 | `13 passed; 0 failed; 1739 filtered out`／0 | 2661 B，既有 unused import／dead code 告警 |

131 项共享 OAuth 已包含 Zoom 16 项及 Slack 20 项；三组不相加，不与 Slack 的历史 115／3／12／5、T005／T004／T003 计数累加或改绑。engine 告警仍位于 mcp_servers、redact adapters、connections_api、elements、search、ui_recorder、pipes_api 与 cli/browser，不为求零告警扩大改动。

### 红绿、旧拒绝集与格式修正轨迹

| 记录名 | 命令过滤器与实际结果 | 身份／判读 |
|---|---|---|
| `zoom-red-list`／`zoom-red` | 同 runner、`screenpipe-connect oauth::user_app::t006_zoom_tests::`，先追加 `--list` 再执行；收集 7，执行 exit 101，`0 passed; 7 failed; 296 filtered out` | 有效行为红：当时尚不支持 Zoom app；不是编译失败 |
| `zoom-impl-list`／`zoom-impl-run` | 同过滤器，收集 7，执行 exit 0，`7 passed; 0 failed; 296 filtered out` | 初始协议实现绿；尚未补完整生命周期用例 |
| `zoom-lifecycle-list`／`zoom-lifecycle-run` | 同过滤器，收集 16，执行 exit 0，`16 passed; 0 failed; 296 filtered out` | 追加交换／回环／取消等回归后的独立身份 |
| `zoom-final-list`／`zoom-final-run`、`connect-final-list`／`connect-final-run` | Zoom 16 项通过；共享收集 131 后执行 exit 101，`130 passed; 1 failed; 181 filtered out` | 唯一失败为旧 Slack 配置测试仍把合法 `zoom` 当不支持；engine 未在该失败链中执行 |
| `*-final2-{list,run}` | 三组分别 16／131／13，六条 exit 0 | 仅将 Slack 拒绝值换为 `zoom:injected`；保留原断言，不改 Slack 产品逻辑 |
| `*-final3-{list,run}` | 三组 16／131／13，六条 exit 0 | 新缓存校验调用按 rustfmt 拆行后另立身份复跑，不改绑 final2 |
| `*-final4-{list,run}` | 上述最终六条，16／131／13，全部 exit 0 | 修正两处 Tauri 测试源码阻断后另立身份；crate 回归不编译 Tauri，不把这次重跑当原生通过 |

final2 的 `oauth.rs` SHA-256 为 `d836bcd3c500f396ab7d349072f04d3d7f55a26ac8937711ce8c5acd005cdcf2`；final3 变为上表 `afc3cc0c…`，其余十一项身份当时相同。final3 的 Tauri `oauth.rs` 为 `81eb7c7f468f129af8a504729427a3c7666d2384ffd417f916112236867b1f87`；final4 仅此文件变为上表 `78753391…`，其余十一项相同。全部旧 JSON／stdout／stderr／exit 与运行前后摘要保持原记录。入口红／初始绿／生命周期绿的完整身份各自在其原始 JSON，不用本节最终 SHA 替换。

独立只读复核没有发现 connect／engine／Tauri 产品路径的可复现正确性缺陷，但指出新增 Tauri 测试的两个静态编译阻断：子模块未导入 oauth 模块本身，以及使用默认未启用的可选 sqlx 依赖。已把导入改为 `use screenpipe_connect::oauth::{self, ...}`，并沿用既有 `tempfile::tempdir()`＋`SecretStore::open`，不增加依赖或 feature。复核再次静态确认两处原阻断已消除；未编译／运行，因此不证明 Tauri 测试通过。实际 Safari／Chrome 请求形状、打开浏览器失败注入和 AddrInUse 重试没有运行证据；一次连接即关闭也意味着本机其他进程可抢先连接使该次授权失败，不把 state／PKCE 校验当作可用性保证。

### 格式与证据自检

`python3 -I target/t006-zoom-eval.2xJs23/check-zoom-final-evidence.py` 最终 exit **0**，输出 `evidence-check: PASS; 6 records; 12 source hashes; 16 focused / 131 shared / 13 config tests; historical acceptance and task checkboxes unchanged; existing format debt unchanged; Tauri blocked`。结果独占保存为 `zoom-final-evidence-check.json` 与 `zoom-final-sources.sha256`，不覆盖测试或旧身份。自检核对六条 final4 的实际 argv／环境／HEAD／rustc／exit、非零收集与执行结果、stderr 字节数、十二项当前源码摘要，final2→final3 仅共享 oauth.rs 格式变化、final3→final4 仅 Tauri 测试修正；新增 Zoom 节之外的 acceptance 与 HEAD 基线逐字节一致，所有 Task 勾选行不变，四处 SDD 进展标记唯一，十四家列表及 Zoom 表行无重复，改动范围仅本片十四路径。首次自检 exit **1** 是脚本误要求 PATH 中的工具链 bin 目录带尾斜线；仅修该断言为实际的冒号分隔形式后通过，未改源码、环境、日志或放宽测试断言。

Rust 1.94 的以下格式命令 exit **0**；自检另外用 `rustfmt --emit stdout` 分别处理 HEAD 原文件副本与当前共享 oauth.rs，确认后者仅余基线已存在的两处 highwater 读取／写入换行差异，新增缓存校验调用已无格式差异。整文件 `rustfmt --check` 对共享 oauth.rs 仍为 exit **1**，不宣称七文件全绿，也不顺手修改既有格式债。`git diff --check` exit **0**。`.specify/extensions.yml` 不存在，无可执行的扩展 hook。

```bash
PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" rustfmt --check --edition 2021 --config skip_children=true crates/screenpipe-connect/src/oauth/user_app.rs crates/screenpipe-connect/src/oauth/user_app/t006_slack_tests.rs crates/screenpipe-connect/src/oauth/user_app/t006_zoom_tests.rs crates/screenpipe-connect/src/oauth/user_app/zoom.rs crates/screenpipe-engine/src/connections_api/oauth_app.rs apps/screenpipe-app-tauri/src-tauri/src/oauth.rs
```

只读核对确认 Tauri 现有普通依赖含 screenpipe-secrets、reqwest、uuid，tempfile 已在 dev-dependencies 中；这仅排除新增测试原先的依赖引用阻断，不代替原生编译或执行。

### 覆盖与未验收边界

- 16 支 Zoom 回归覆盖配置拒 secret／坏存储保真、public form 五字段交换／三字段刷新、S256、完整 URI 任意差异请求前拒绝、app 交换前后重查、响应白名单／无溢出实际 TTL、不完整轮换与坏 JSON／重定向／超 1 MiB 零写回、精确槽位并发复用、断开／重连／换 app／同步替换时不覆盖、有效缓存的绑定／形状校验、旧无绑定 token 仍走 broker 及 keep_alive／relay 不变、Zoom invalid_grant 不重试。
- 真实回环 socket 覆盖一次 accept 后立即关闭监听、成功页面不回显、26 种 HTTP／Host／state／query 歧义拒绝、provider 拒绝安全分类、头上限／EOF／慢读、整体超时、drop／abort／cancel-before-wait／cancel-wait／cancel-reading 释放；旧 listener drop 不误删新登记、其他十三家返回无 listener 且指纹／redirect 不变。AddrInUse 重试分支没有可稳定强制注入的实跑证据，不把静态分支写成实测。
- engine 13 项含十四家支持与非法别名 404、owner-only／拒 Pipe、Slack／Zoom omitted／null secret 成功、带 secret 固定 400、GET 不泄密、DELETE 只删 app，默认与具名账号 token 字节保留。两家复用同一 public-app owner 边界 helper，没有复制整支大测试。
- Tauri 后续仅可在获准官方队列时，从 `apps/screenpipe-app-tauri` 执行 `bun run test:tauri oauth::tests::t006_ -- --list`，核实预期四项，再 `bun run test:tauri oauth::tests::t006_ -- --nocapture`；**本片没有执行**，不裸 Cargo／Tauri，不以格式检查代替编译。浏览器打开失败仅由源码持有对象的 drop 路径说明，没有真实桌面失败注入证据。

| 项目 | 当前本片状态 | 解除条件／剩余工作 |
|---|---|---|
| Zoom | 机制合成 passed；真实授权 blocked | 用户自建 public app、启用 public client、登记 allow list／权限并重新授权；实测固定端点交换与适用轮换、旧 broker 零请求 |
| Slack | 沿用已提交机制与原历史证据；真实授权 blocked | 用户自行后台配置与重新授权；固定端点成功整链、scheduler 与 Tauri 未验 |
| Calendly | 结构性路线 blocked | Production HTTPS callback、native／server 认证组合、单次刷新与数值 TTL；新 app／后台配置／重新授权齐备 |
| Zendesk | 结构性路线 blocked | 客户子域校验、固定模板 endpoint／绑定身份及生产 callback；新 app／后台配置／重新授权齐备，不开放任意 URL |
| QuickBooks | 结构性路线 blocked | 生产 HTTPS callback、Development／Production 凭据隔离、Basic＋form／realmId 与适用刷新；新 app／后台配置／重新授权齐备 |
| Tauri／真实 App／其他平台 | blocked／not-run | 官方队列原生验证与实际运行分别承接，不由 crate mock 或静态接线代替 |

**保留边界**：成功 provider 请求为 loopback mock，未实测真实 Zoom app、固定生产 endpoint、scheduler 整链、真实 App 或其他平台。没有 push／merge／发布／安装，没有读取、迁移或清理真实 SecretStore、用户配置、MCP、Pipe、workflow 或录制。普通 OAuth 默认仍为 `https://screenpi.pe/api/oauth/exchange`，未配置 app 的新授权与无绑定旧 token 保持旧路线；T006 仍 `[ ]`，FR／SC 矩阵、其他 Task 勾选、C／SC-001 与 140 T020／T021 义务不提升。以上新增节之外的历史验收原文保持不变。

## T006 Zendesk 租户绑定切片（2026-12-05）

**范围与基线**：在 Zoom 机制提交 `6f9f9ce640a711421d4f1701097af33629cb5545` 上增加 Zendesk 自带 app 的租户绑定、直连交换／刷新及完整消费快照；支持配置从十四家扩到十五家，app 仍只有 client_id／可选 secret，不新增子域配置或任意 URL。实施依据见 [Zendesk 合同](contracts/oauth-user-app.md#t006-zendesk-租户绑定切片2026-12-05实施合同)。下述 check2 记录在同一基线 HEAD、同一组二十项源码字节下分别编译收集和执行；Tauri 文件纳入身份不表示被 workspace crate 测试编译。Zoom 节及 T023 等历史节保持原文，其中 Zendesk 当时的 blocked 描述只适用于该历史切片；本节新增的机制通过不回写历史状态。

### 现行机制与用户边界

- 严格子域只接受 1–63 字节的小写 ASCII 字母、数字及中间连字符，拒绝首尾连字符、URL、点号、路径、端口、空格和大写。flow 只绑定一次；授权 URL 与换码 endpoint 来自同一子域。provider 支持判断、静态模板与可执行 endpoint 分离，不能执行未绑定模板。
- 原 app 指纹使用固定 endpoint 模板，旧十四家指纹不变；Zendesk token 另摘要 app 指纹与完整租户 endpoint。同一 global app 可用于多个租户，但改 token.subdomain、错实例槽或换 app 不能沿用旧绑定。secret 原地轮换仍使用新 secret，不摘要 secret 原文。
- 沿用 `http://localhost:3030/connections/oauth/callback`；Tauri 在登记 pending 前绑定严格子域、检查 3030，保存槽位＝子域，metadata 只核对不改绑。官方注册页允许 localhost／127.0.0.1 使用 HTTP，但完整 URI／端口匹配规则和真实 client 接受性未核实，不套用 Zoom 忽略端口规则。
- JSON 直连 `https://<subdomain>.zendesk.com/oauth/tokens`，S256、既有 `read write` scope；secret 可选，不发 Basic／Authorization。刷新不发 redirect_uri 或 PKCE。10 秒 connect／30 秒 request、禁 redirect、1 MiB 响应上限与固定安全错误沿用共享实现。
- 严格投影有效 access／refresh／bearer、可选 scope 和实际 TTL；非 null TTL 必须正整数且安全相加。缺失／null access TTL 清旧 expires_in／expires_at，缺 refresh TTL 清旧字段，不伪造期限。未知回显、伪造子域／绑定不落盘，已有账号 metadata 保留。
- 刷新 endpoint 只从已存 token 子域生成；同进程同一 SecretStore 的精确槽位锁内重读、复用有效结果、请求后重查 app 与槽位，断开／重连／换租户／同步替换不覆盖。仅 400／401 JSON error 精确等于 invalid_grant，且同步到同绑定／租户的不同 refresh token 时重试一次；invalid_scope、仅正文包含 invalid_grant、403 不重试。不宣称跨进程锁或数据库原子 CAS。
- 连接 Test 与 proxy 共用完整快照 loader，刷新后只精确重读原槽；地址子域与 Bearer 从同一份 JSON 取得。绑定、显式实例／非空手工子域冲突、歧义及存储读取失败直接报错，不降级 Basic。通用 resolve_base_url 仍是 creds 优先，Zendesk loader 在此前拒绝冲突，不宣称全局解析规则已改。
- owner-only 配置保留拒 Pipe、GET 不泄 secret、DELETE 只删 app，默认／具名账号字节不变；无绑定旧 OAuth、纯手工凭据、未配置 app 的旧 relay／broker 均保留，不自动迁移或接管。

### check2 二十项源码身份

十二条记录中的 sources_sha256 完全相同，最终提交必须与下列被测字节一致；不是 Zoom final4 的十二项，也不是早期 Zendesk 的十五／十六项集合。

| 路径 | SHA-256 |
|---|---|
| `crates/screenpipe-connect/src/oauth.rs` | `114dc39e37f1d9d38d039f9240a726ec5de3e505efa4b7c831ee2f03dc6f89ec` |
| `crates/screenpipe-connect/src/oauth/user_app.rs` | `ef56f2c9d815d4c17ccbae3d4aa7df9490e3f8458383e0c7ecf302efdffe8147` |
| `crates/screenpipe-connect/src/oauth_refresh_scheduler.rs` | `02be222883d0ec87d7cad0adffd19f473b722e1c7a9ba50e8b31e3383bfe0c73` |
| `crates/screenpipe-connect/src/connections/zendesk.rs` | `57f5acc3d8af010f633c1e236fa7422236e2e6d2b42e47a2787c2c6a17fbe678` |
| `crates/screenpipe-connect/src/connections/mod.rs` | `574bf9d44ec3e66d5ba485d8589f68774bf1419d82e6f185adb22f0745e5ccbb` |
| `crates/screenpipe-connect/Cargo.toml` | `77eac91194eba0ba59a4130175d7ad1183ec064c69950965711b943cec7a05a8` |
| `crates/screenpipe-engine/src/connections_api.rs` | `f1163040ee44d1b5fd2535543c45754a83e5e6bfe6c8fccd6f2785cd6c5af767` |
| `crates/screenpipe-engine/Cargo.toml` | `35ae830a016387ae47f5b0bac31027f889f03f2acbcb1d34e5843e640b16e918` |
| `crates/screenpipe-engine/src/connections_api/oauth_app.rs` | `896540ef8ed8a364278fcc0edbce8c43fc4d562af826215dc44e6c60b7f4d9e1` |
| `crates/screenpipe-engine/src/connections_api/credential_proxy.rs` | `529eaaebf2f03afb00e52a3aad9790520d48cdfda4a1f2faf177e60a1293fc18` |
| `apps/screenpipe-app-tauri/src-tauri/src/oauth.rs` | `034fbd2fb75367ee3b76e1346613180ea590a00e0eae8a6ba771acb25fe54066` |
| `Cargo.lock` | `83a750557e1404638d3cb5506895e6e4cec36ad4292642bcd5a54a322c69eece` |
| `crates/screenpipe-connect/src/oauth/user_app/provider_tests.rs` | `f1e996651694b536e8e9426dd861080870b722b6780fee5f1afd12b5b5b59960` |
| `crates/screenpipe-connect/src/oauth/user_app/slack.rs` | `d50973ae3e7b744755a485f0c73c3d38e466e5051a98059031f305f6d8880271` |
| `crates/screenpipe-connect/src/oauth/user_app/t005_tests.rs` | `29ee8e93ed70cdd559201e9bd25b3dbc97fc6b9bdced19e41c879eef753abd90` |
| `crates/screenpipe-connect/src/oauth/user_app/t006_slack_tests.rs` | `ae26f6cad90e04cf5d5d95a003801ce688f4b3498d338b5a03d0b070ba8b16dd` |
| `crates/screenpipe-connect/src/oauth/user_app/t006_zendesk_tests.rs` | `e59a8237124d0e8403d3e570449b4e86afe2791551cefde7e1ccc59189f13b5b` |
| `crates/screenpipe-connect/src/oauth/user_app/t006_zoom_tests.rs` | `8a1aaffaefc89a16355ddf8145f7457c48b676210382f58bdda20c888f0755fc` |
| `crates/screenpipe-connect/src/oauth/user_app/zendesk.rs` | `9185790ec85fb5f9980eabb38543fc206b7cb157b4cf70f55d288fa440e5d4f3` |
| `crates/screenpipe-connect/src/oauth/user_app/zoom.rs` | `e3bb42f248a7b696ac209d819bb22bc54690976c8774d1952ea7582e8d20db16` |

### 精确命令、环境与实际结果

runner 为 ignored 本机证据工具 `target/t006-zendesk-eval.OPwsjZ/run-eval.py`，每次新建独占 `<name>-data`，记录 argv／cwd／HEAD／rustc／环境白名单／二十项摘要／exit／stdout／stderr／sources_unchanged。工作目录是本 worktree，工具链 `rustc 1.94.0 (4a4ef493e 2026-03-02)`，PATH 前置对应 bin，CARGO_NET_OFFLINE=true；没有安装依赖。六个大小写 proxy 变量指向本次 bind 但不 listen、持有至子进程退出的 loopback socket，NO_PROXY/no_proxy=localhost,127.0.0.1,::1；这是代理变量守卫，**不是 OS 级断网**。engine 仅命令级借本机 ORT，并移除 ORT_PREFER_DYNAMIC_LINK；ORT_LIB_PATH 为 `/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4`，静态库 SHA-256 沿用 `4d53c916ea95f09203324f9aad7b76f75c16d8a4bc98f8a949ea0ac73c07604d`，不代表来源／许可／可分发已验。

```bash
python3 -I target/t006-zendesk-eval.OPwsjZ/run-eval.py zd-check2-list screenpipe-connect oauth::user_app::t006_zendesk_tests:: --list
python3 -I target/t006-zendesk-eval.OPwsjZ/run-eval.py zd-check2-run screenpipe-connect oauth::user_app::t006_zendesk_tests::
python3 -I target/t006-zendesk-eval.OPwsjZ/run-eval.py connect-check2-list screenpipe-connect oauth:: --list
python3 -I target/t006-zendesk-eval.OPwsjZ/run-eval.py connect-check2-run screenpipe-connect oauth::
python3 -I target/t006-zendesk-eval.OPwsjZ/run-eval.py scheduler-check2-list screenpipe-connect oauth_refresh_scheduler::tests:: --list
python3 -I target/t006-zendesk-eval.OPwsjZ/run-eval.py scheduler-check2-run screenpipe-connect oauth_refresh_scheduler::tests::
python3 -I target/t006-zendesk-eval.OPwsjZ/run-eval.py engine-app-check2-list screenpipe-engine connections_api::oauth_app::tests:: --list
python3 -I target/t006-zendesk-eval.OPwsjZ/run-eval.py engine-app-check2-run screenpipe-engine connections_api::oauth_app::tests::
python3 -I target/t006-zendesk-eval.OPwsjZ/run-eval.py engine-proxy-check2-list screenpipe-engine connections_api::credential_proxy::tests:: --list
python3 -I target/t006-zendesk-eval.OPwsjZ/run-eval.py engine-proxy-check2-run screenpipe-engine connections_api::credential_proxy::tests::
python3 -I target/t006-zendesk-eval.OPwsjZ/run-eval.py engine-resolve-check2-list screenpipe-engine connections_api::tests::test_resolve_ --list
python3 -I target/t006-zendesk-eval.OPwsjZ/run-eval.py engine-resolve-check2-run screenpipe-engine connections_api::tests::test_resolve_
```

底层 argv 为 `cargo test --locked --offline -q -p <package> --lib <filter>`，list 命令末尾追加 `-- --list`；list 只证明编译／收集，不计为断言执行。十二条记录全部 exit 0、sources_unchanged=true：

| 记录前缀（均含 list／run） | 实际收集 | run 断言结果 | list／run stderr |
|---|---:|---|---|
| `zd-check2` | 17 | `17 passed; 0 failed; 312 filtered out` | 各 0 B |
| `connect-check2` | 148 | `148 passed; 0 failed; 181 filtered out` | 各 0 B |
| `scheduler-check2` | 15 | `15 passed; 0 failed; 314 filtered out` | 各 0 B |
| `engine-app-check2` | 14 | `14 passed; 0 failed; 1744 filtered out` | 各 2661 B，既有 unused／dead_code 告警 |
| `engine-proxy-check2` | 5 | `5 passed; 0 failed; 1753 filtered out` | 各 2661 B，同上 |
| `engine-resolve-check2` | 22 | `22 passed; 0 failed; 1736 filtered out` | 各 2661 B，同上 |

**148 项共享 OAuth 已包含 Zendesk 17 项、Zoom 16 项和 Slack 20 项；六组不相加，历史 16／131／13、20／115／3／12／5、95、77／10、65／9 不累加也不改绑。**

### 红绿、消费错误与编译失败轨迹

| 独立记录 | 实际结果与修复 |
|---|---|
| `zendesk-red-list` | exit 101，E0428：测试模块挂载重复；未执行断言，只删除重复声明、保留一份 |
| `zendesk-red2-list`／`zendesk-red2-run` | list exit 0 收集 8；run exit 101，`0 passed; 8 failed; 312 filtered out`，是入口行为红 |
| `zendesk-impl1-list`／`zendesk-impl1-run` | 旧八项身份下 list／run 均 exit 0，`8 passed; 0 failed; 312 filtered out`，不替代当前十七项 |
| `zendesk-consumer-red-list`／`zendesk-consumer-red-run` | list exit 0 收集 13；run exit 101，`11 passed; 2 failed; 312 filtered out`：子域实例身份为 None 而不是 t006-zd-write，以及坏候选 JSON 被 Option 回退吞掉；分别补带绑定 Zendesk identity／写槽验证和候选键逐个 get_json 的固定错误传播 |
| `engine-impl1-list` | exit 0 收集 11 项 resolve_base_url，只是历史编译收集，不冒充执行或本轮 22 项 |
| `zd-check1-list` | exit 101，E0603：父层 oauth.rs 不能调用 pub(super) subdomain；最小改为 pub(in crate::oauth)，后续链未执行，不称行为红 |
| 十二条 `*-check2-*` | 扩为二十项身份并完成最小可见性修复后，六组先 list 再 run，结果见上表 |

以上红／旧绿／check1 JSON、stdout、stderr、exit 与摘要保留原字节；不使用 check2 SHA 覆盖它们。Slack／Zoom 旧拒绝集只将合法 zendesk 改为 zendesk:injected，不改变两家产品语义。

### 格式与证据自检

`python3 -I target/t006-zendesk-eval.OPwsjZ/check-zendesk-final-evidence.py` exit **0**，实际输出：

```text
evidence-check: PASS; 12 records; 20 source hashes; 17 focused / 148 shared / 15 scheduler / 14 config / 5 proxy / 22 resolve tests; historical acceptance and task checkboxes unchanged; 17 changed paths; existing format debt unchanged; Tauri blocked
```

结果独占保存为同目录 `zd-final-evidence-check.json`、`zd-final-evidence-check.sources.sha256` 与 `zd-final-evidence-check.format.log`，不覆盖任何历史记录。追加验收说明后又以 `zd-submit-evidence-check` 前缀运行，同样 exit **0**；两次报告的文档摘要分别绑定各自执行时的字节，不改绑到后续追加内容。核验十二条 argv／cwd／HEAD／rustc／环境／exit、非零收集与实际断言结果、二十项身份等于当前源码，以及验收新节之外正文逐字节等于 `acceptance-base-zd-final.md`、Task checkbox 行等于 `tasks-base-zd-final.md`；两份基线与 HEAD 中原文一致。改动限本片十个源码／测试路径和七个功能／SDD 文档；Cargo manifest／lock、其余 provider 产品模块不变。Slack／Zoom 两份旧拒绝集仅替换非法别名。静态核对共有六支 t006_、其中 Zendesk 两支，不把数到源码当原生收集或执行。

最终文档与暂存区使用新的 `zd-precommit-evidence-check` 输出身份核对，不覆盖前两次报告；核验后不再向验收文件追加结果，避免文档摘要因自述而再次变化。复核命令：`python3 -I target/t006-zendesk-eval.OPwsjZ/check-zendesk-final-evidence.py zd-precommit-evidence-check`；随后比较暂存区二十项源码与七份文档摘要。

脚本实际以 Rust 1.94 的 `rustfmt --check --edition 2021 --config skip_children=true` 检查本片九个改动文件（共享 `oauth.rs` 除外），exit **0**。共享 `crates/screenpipe-connect/src/oauth.rs` 的整文件检查 exit **1**：与 `oauth-base-zd-final.rs` 相比，仍只有两处相同的既有 highwater 换行差异；脚本对基线和当前分别格式化到 stdout，比较差异片段而不改源码。不能宣称十文件格式全绿；`git diff --check` exit **0**。`.specify/extensions.yml` 不存在，没有执行扩展 hook。Trace Canvas 的 MCP 连接返回 ECONNREFUSED，本片未能写入 trace，不伪造日志或将连接故障解释为能力未配置。

### 验证覆盖与未验收边界

- 17 支 Zendesk 回归覆盖可选 secret／旧配置形状、独立复算 app＋租户摘要、一次 flow 绑定／非法子域／未绑定交换拒绝、JSON／S256／精确请求字段、交换前后 app 重查、严格投影／TTL 清理、精确槽位并发、精确 invalid_grant 一次同步轮换重试及反例、请求期间删 token／重连／换 app／换租户不覆盖、旧 broker／手工配置保真、坏绑定／错槽零 broker、快照冲突／歧义／坏候选／pool closed，以及真实调用 Zendesk.test() 的坏绑定不降级 Basic。mock 请求等待有 2 秒上限，合成实例键独占，成功轮换 generation 断言不放宽。
- engine 配置 14 项包含十五家支持、非法别名、owner／Pipe 边界；参数化 helper 只新增 secret_allowed，Slack／Zoom 仍拒 secret，Zendesk omitted／null／提供 secret 均允许。GET 不回显、DELETE 只删 app、账号原始字节保留。
- proxy 5 项中四项真实调用 `/zendesk/proxy/...` Router，验证坏绑定／手工子域冲突／显式实例冲突／多账号歧义返回 401 且不泄合成 secret；一项仅校验成功完整快照的 URL／Bearer 解析，**不是成功的外部 HTTP 转发**。地址／认证解析 22 项与 scheduler 15 项是共享合成回归，不是生产 provider 或 scheduler 整链。
- 新增 Zendesk 两支 Tauri 源码测试，连同 Slack／Zoom 四支共有六支 `oauth::tests::t006_`；本片未获官方原生排期，**六支均未编译／执行**。未来只有在获准队列时，从 `apps/screenpipe-app-tauri` 先执行 `bun run test:tauri oauth::tests::t006_ -- --list` 核实六项，再执行 `bun run test:tauri oauth::tests::t006_ -- --nocapture`；本片没有执行，不裸 Cargo／Tauri、不以 rustfmt 代替原生编译。

| 项目 | 本片结论 | 解除条件／仍待验证 |
|---|---|---|
| Zendesk | 机制合成 passed；真实授权 blocked | 用户新 app、后台 callback／read write、重新授权、固定生产 endpoint 交换／刷新；旧 broker 零请求的真实证据 |
| Slack／Zoom | 已提交机制与各自历史证据保留 | 真实 app／后台配置／重新授权、scheduler 生产整链及 Tauri 原生 |
| Calendly／QuickBooks | 结构性路线仍 blocked | 分别落实生产 HTTPS callback、实际认证／轮换与环境凭据／realmId；不套本片 localhost 路线 |
| Tauri／真实 App／其他平台 | blocked／not-run | 官方队列原生验证及实际运行分别承接 |

**保留边界**：没有真实 provider client、浏览器授权、固定生产 endpoint 或 App 运行证据。没有 push／merge／发布／安装，没有读取、迁移或清理真实凭据、SecretStore、用户配置、MCP、Pipe、workflow 或录制。普通 OAuth 默认仍为 `https://screenpi.pe/api/oauth/exchange`；未配置 app 的新授权与无绑定旧 token 保留旧路线。T006 保持 `[ ]`，其他 Task checkbox、FR／SC 矩阵、C／SC-001 与 D、140 T020／T021 义务均不提升。本节之外的历史验收正文不改写。

### 独立审查修复与 review3 最终身份

独立只读审查发现一处兼容性回归：已有 alpha／beta 两个绑定 OAuth 账号时，对无关 gamma 租户使用手工凭据，selector 未选中 OAuth，但 loader 因存在任意绑定账号而拒绝。没有通过收窄“手工路径保留”的合同接受该问题，而是补两支回归、先观察行为红，再只修 selector 无结果分支。

- 没有选中 OAuth 时，非空手工子域不匹配任何绑定槽名或其 token 子域，才返回 None 交回原 Basic 路线；存在绑定账号但手工子域缺失／为空、匹配任一绑定槽／子域，或存储读取失败时仍拒绝。测试也覆盖 token 子域被改为不同于槽名的情形：原槽名和被改子域均不能掩盖绑定错误。
- 已选中 token 后的 validate_slot／bound_subdomain／bound_token_app 校验不变。唯一可恢复绑定账号且 instance=None 时，既有 Fallback B 会先选中该账号；另一租户的手工子域仍作为冲突拒绝，不复刻原实现静默优先 OAuth 的行为。这是明确保留的安全边界，不宣称所有手工输入都优先于 OAuth。
- 新增两支为 t006_zendesk_review_manual_route_with_unselected_unrelated_oauth 与 t006_zendesk_review_manual_rejects_matching_bound_tenant_and_store_errors。前者验证无关租户可回原手工路线及账号／app 字节保真；后者验证缺失／空子域、匹配槽名／token 子域、错位租户、坏 JSON 和 pool closed 仍失败。原有冲突／歧义等断言未放宽。

定向红绿命令（底层 argv、环境与证据格式仍按上述 runner 合同）：

```bash
python3 -I target/t006-zendesk-eval.OPwsjZ/run-eval.py zd-manual-red-list screenpipe-connect oauth::user_app::t006_zendesk_tests::t006_zendesk_review_manual_ --list
python3 -I target/t006-zendesk-eval.OPwsjZ/run-eval.py zd-manual-red-run screenpipe-connect oauth::user_app::t006_zendesk_tests::t006_zendesk_review_manual_
python3 -I target/t006-zendesk-eval.OPwsjZ/run-eval.py zd-manual-green-list screenpipe-connect oauth::user_app::t006_zendesk_tests::t006_zendesk_review_manual_ --list
python3 -I target/t006-zendesk-eval.OPwsjZ/run-eval.py zd-manual-green-run screenpipe-connect oauth::user_app::t006_zendesk_tests::t006_zendesk_review_manual_
```

| 独立记录 | 收集与实际断言 | exit／stderr |
|---|---|---|
| `zd-manual-red-list`／`zd-manual-red-run` | list 收集 2；run 为 `1 passed; 1 failed; 329 filtered out`，唯一失败是无关手工租户用例得到 OAuth app token changed Zendesk tenant | 0／101；list 0 B，run 64 B（Cargo test failed 提示） |
| `zd-manual-green-list`／`zd-manual-green-run` | list 收集 2；run 为 `2 passed; 0 failed; 329 filtered out` | 均 0；各 0 B |

四条记录 sources_unchanged=true。首次新 checker 错把 red-run stderr 也要求为零，exit 1；实际 64 B 仅为 `error: test failed, to rerun pass ` 后接 Cargo 的 `-p screenpipe-connect --lib` 提示，未增加产品错误。只修该核验断言并保留实际失败记录，不覆盖红测。定向红使用新增测试摘要与 check2 的旧 loader 摘要；定向绿和下述 review3 使用同一组最终二十项身份。相对 check2，仅以下两项改变，其余十八项逐字节相同；完整集合仍为上表二十项，不混用 Zoom final4 或更早集合：

| 路径 | SHA-256 |
|---|---|
| `crates/screenpipe-connect/src/oauth/user_app/t006_zendesk_tests.rs` | `cfeb7db805be6dd9b3fa774dc0d0d1436d9663410d2c0775ffe2b57458def103` |
| `crates/screenpipe-connect/src/oauth/user_app/zendesk.rs` | `afaf54448579b5620f9315608241008031948c6b90bc34760bdd465ce6a45de4` |

**最终提交身份以 review3 为准**：本小节之前的 check2 身份表、17／148 计数、旧 checker 与三次旧证据报告原样保留，属于修复前历史；其中“最终提交必须与下列被测字节一致”及旧 precommit 的表述不再约束修复后提交，不把旧报告改绑到本轮字节。修复前 Zendesk 验收节另存 `acceptance-zd-pre-review3.md`（17005 B，SHA-256 `598e030931d8b0b7cf3270dca2cb65a695b7e9445fcdbd11850052b26a7413f8`），供核验原节未被改写。

修复后完整回归使用全新记录名，每组先收集再执行：

```bash
python3 -I target/t006-zendesk-eval.OPwsjZ/run-eval.py zd-review3-list screenpipe-connect oauth::user_app::t006_zendesk_tests:: --list
python3 -I target/t006-zendesk-eval.OPwsjZ/run-eval.py zd-review3-run screenpipe-connect oauth::user_app::t006_zendesk_tests::
python3 -I target/t006-zendesk-eval.OPwsjZ/run-eval.py connect-review3-list screenpipe-connect oauth:: --list
python3 -I target/t006-zendesk-eval.OPwsjZ/run-eval.py connect-review3-run screenpipe-connect oauth::
python3 -I target/t006-zendesk-eval.OPwsjZ/run-eval.py scheduler-review3-list screenpipe-connect oauth_refresh_scheduler::tests:: --list
python3 -I target/t006-zendesk-eval.OPwsjZ/run-eval.py scheduler-review3-run screenpipe-connect oauth_refresh_scheduler::tests::
python3 -I target/t006-zendesk-eval.OPwsjZ/run-eval.py engine-app-review3-list screenpipe-engine connections_api::oauth_app::tests:: --list
python3 -I target/t006-zendesk-eval.OPwsjZ/run-eval.py engine-app-review3-run screenpipe-engine connections_api::oauth_app::tests::
python3 -I target/t006-zendesk-eval.OPwsjZ/run-eval.py engine-proxy-review3-list screenpipe-engine connections_api::credential_proxy::tests:: --list
python3 -I target/t006-zendesk-eval.OPwsjZ/run-eval.py engine-proxy-review3-run screenpipe-engine connections_api::credential_proxy::tests::
python3 -I target/t006-zendesk-eval.OPwsjZ/run-eval.py engine-resolve-review3-list screenpipe-engine connections_api::tests::test_resolve_ --list
python3 -I target/t006-zendesk-eval.OPwsjZ/run-eval.py engine-resolve-review3-run screenpipe-engine connections_api::tests::test_resolve_
```

| 记录前缀（均含 list／run） | 实际收集 | run 断言结果 | list／run stderr |
|---|---:|---|---|
| `zd-review3` | 19 | `19 passed; 0 failed; 312 filtered out` | 各 0 B |
| `connect-review3` | 150 | `150 passed; 0 failed; 181 filtered out` | 各 0 B |
| `scheduler-review3` | 15 | `15 passed; 0 failed; 316 filtered out` | 各 0 B |
| `engine-app-review3` | 14 | `14 passed; 0 failed; 1744 filtered out` | 各 2661 B，与 check2 相同的既有告警 |
| `engine-proxy-review3` | 5 | `5 passed; 0 failed; 1753 filtered out` | 各 2661 B，同上 |
| `engine-resolve-review3` | 22 | `22 passed; 0 failed; 1736 filtered out` | 各 2661 B，同上 |

十二条记录均 exit 0、sources_unchanged=true、相同二十项源码摘要；cwd／HEAD／rustc、独占数据目录、代理变量守卫及 engine 命令级 ORT 条件与上述合同一致。**150 项共享 OAuth 已包含 Zendesk 19、Zoom 16、Slack 20；六组不相加，也不与 check2 或其他历史计数累加。** scheduler 的 filtered 为 316，不沿用 check2 的 314。代理变量守卫仍不是 OS 级断网，engine 仍仅借现存 ORT。

最终核验使用新脚本与新输出，不修改旧 checker 或报告：`python3 -I target/t006-zendesk-eval.OPwsjZ/check-zd-review3-evidence.py zd-review3-final-evidence-check`。核验内容包括十二条最终记录、四条定向红绿记录、二十项当前源码身份、原 check2 表和修复前验收节保真、Zendesk 节外历史正文与 Task checkbox 行不变、17 路径范围、格式债与六支 Tauri 源码边界；报告保存七份最终文档摘要，冻结后再比较暂存区及提交字节，不向文档追加自身报告结果造成摘要循环。

本次仅交付 **Zendesk 机制切片（含手工连接兼容修复）**。Tauri 六支仍未编译／执行，真实新 app／后台 callback／重新授权、固定生产端点、成功外部代理、scheduler 生产整链、真实 App 和其他平台仍未验；T006 保持 `[ ]`，默认 broker、C／SC-001、FR／SC 与 D 状态均不提升。

## T011 Rust 桌面后台配置切片（2026-12-05）

**范围与基线**：在 `feature/rebrand-cd`、HEAD `ad32d677c297e1aa9d5927a5ab314c2841c731a5` 上验证本次未提交实现。仅交付 Rust 桌面后台配置生成及其调用方源码，不代表 T011 整体完成。以下 T023 汇总表和 T010／T025 前置核查中的“Rust 桌面仍生成 bun x @latest”是各自核对版本的历史事实；当前 `desktop_launch_config()` 已切本地入口，`cli_launch_config()`、`cli/mcp.rs` 与 TS 生成面仍未切换。历史节正文和所有 Task checkbox 行保持原样，当前进展以本节为准。

### 行为与保真合同

- `desktop_launch_config()` 接收宿主校验后的 `McpBundle`，通过 `mcp_bundle::stdio_args()` 生成 Bun 直接运行的绝对本地入口，设置 `SCREENPIPE_MCP_LOCAL_ONLY=1`，保留本地 key、API URL、client、OpenClaw transport 和 VS Code／Runner type。
- `auto_connect.rs` 源码在独立 blocking 任务中校验一次，轮询只传递结果，不反复读取整份 bundle。缺失／损坏供给时配置和 skills 零写入，不借 registry 或任意缓存修复；opt-out 和本会话成功缓存仍保留。
- JSON、OpenClaw JSON5、VS Code／OpenCode JSONC、Codex TOML、Hermes YAML 复用已有解析器判断完整启动信息。只有精确历史默认或当前入口允许迁移；自定义启动器／包／参数／环境／远端 URL／未经验证的本地路径及禁用条目保留，独立计为 `preserved`，不计连接成功、不加入成功缓存。
- 归属预检发生在安装 skills 之前；六种格式的写入器还会检查自身实际读到的快照，避免预检后用户编辑仍被覆盖。原有 symlink、写前比较、备份、owner-only 和原子替换机制继续使用。OpenClaw 的旧 `mcpServers` 与原生 `mcp.servers` 两处都检查。
- Hermes YAML 解绑只移除已识别的历史默认，或匹配当前可信入口且带 local-only 的条目。无供给仍能移除历史默认；普通 CLI 没有宿主供给环境时，本地条目保留并提示手动处理。JSON／TOML 显式 remove 仍按原有 key／表名删除，本切片没有为它们增加归属保护。

### 红测与修正历史

证据目录为 `target/t011-native-mcp-eval.obu9n14j/`。早期十项源码身份的 `run-eval.py` 与最终十四项身份的 `run-final-eval.py` 分开保留，不修改旧记录：

| 记录 | 实际结果 | 解释 |
|---|---|---|
| `desktop-red-list/run` | list exit 0；run exit 101，0 passed／4 failed／1758 filtered | 断言证实旧 launch 仍用浮动包、缺供给覆盖配置、实际 argv 没有 local-only；不是编译失败 |
| `desktop-green1-list/run` | 均 exit 0；4 passed／1758 filtered | 最初四支转绿，仍未保护有效供给下的自定义配置 |
| `agent-green1-list/run` | 均 exit 0；53 passed／1709 filtered | 历史 49 项与当时四支新测试的包含关系，不累加 |
| `desktop-own-red-list/run` | list exit 0；run exit 101，4 passed／2 failed／1758 filtered | 36 组合被覆盖及 Hermes 本地条目删不掉的行为红 |
| `desktop-own-green1-list/run` | 均 exit 0；6 passed／1758 filtered | 两支保真红测转绿 |
| `agent-own-green1-list/run` | list exit 0；run exit 101，54 passed／1 failed／1709 filtered | 旧测试要求重新启用 disabled 条目，与现行保真合同冲突 |
| `agent-own-green2-list/run` | 均 exit 0；55 passed／1709 filtered | 改为断言 disabled 字节不变、计 preserved、不自动重连；旧默认迁移能力仍另有测试 |

随后增加 OpenClaw 双位置保真及预检成功后写入器快照复检两支测试。`desktop-final3-list/run` 与 `agent-final3-list/run` 均 exit 0，分别收集并执行 8／57 项，但其十四项身份包含一处错误的手工 Tauri lock 引用：误填根 lock 的 `toml 0.8.23`，而独立 Tauri lock 实际只有 `0.8.2`。这不会被 engine workspace 测试发现；提交前静态核验在“引用须对应已锁 package”的断言失败后发现错误。修正为 Tauri 已锁定的 `toml 0.8.2`，根 lock 不变，再以全新的 `final4` 记录重新列举和执行。所有历史红绿及 `final3` 身份保持原样，不改绑为当前源码或更大的测试数。

### 最终命令与结果

精确执行入口（先列举，再执行断言）：

```bash
python3 -I target/t011-native-mcp-eval.obu9n14j/run-final-eval.py desktop-final4-list cli::agent::t011_tests:: --list
python3 -I target/t011-native-mcp-eval.obu9n14j/run-final-eval.py desktop-final4-run cli::agent::t011_tests::
python3 -I target/t011-native-mcp-eval.obu9n14j/run-final-eval.py agent-final4-list cli::agent:: --list
python3 -I target/t011-native-mcp-eval.obu9n14j/run-final-eval.py agent-final4-run cli::agent::
```

runner 对应的实际 Cargo 命令为：

```bash
cargo test --locked --offline -q -p screenpipe-engine --lib cli::agent::t011_tests:: -- --list
cargo test --locked --offline -q -p screenpipe-engine --lib cli::agent::t011_tests::
cargo test --locked --offline -q -p screenpipe-engine --lib cli::agent:: -- --list
cargo test --locked --offline -q -p screenpipe-engine --lib cli::agent::
```

| 记录 | list 收集 | run 结果 | exit／源码稳定性／stderr |
|---|---:|---|---|
| `desktop-final4-list/run` | 8 | `8 passed; 0 failed; 0 ignored; 0 measured; 1758 filtered out` | 两条均 exit 0、sources_unchanged=true，各 2661 B 既有告警 |
| `agent-final4-list/run` | 57 | `57 passed; 0 failed; 0 ignored; 0 measured; 1709 filtered out` | 两条均 exit 0、sources_unchanged=true，各 2661 B 同类告警 |

**57 项包含这 8 项，不相加。** `-- --list` 只证明编译和非零收集，不作为执行断言通过。八支覆盖本地 launch／local-only、缺供给保真及 opt-out、坏 manifest、六格式各六种自定义启动信息（36 组合仍只算一支）、OpenClaw 两处键、六格式写入器快照复检、Hermes 可信解绑及逐字节还原其他内容、Unix 假 Bun 的序列化 argv／隔离 env。

四条记录的 cwd／HEAD 一致，使用 `rustc 1.94.0 (4a4ef493e 2026-03-02)`；PATH 首段为 `/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin`，`CARGO_NET_OFFLINE=true`，每条独占 `SCREENPIPE_DATA_DIR=<证据目录>/<记录名>-data`。移除 `ORT_PREFER_DYNAMIC_LINK` 后确认其缺失，命令级设置 `ORT_LIB_PATH=/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4`；这只是借用现存本机静态 ORT 解除链接阻塞，不证明其供给／许可。

六个大小写 proxy 变量指向同一个 bind 但不 listen 的 loopback socket，socket 持续至子进程退出，`NO_PROXY=no_proxy=localhost,127.0.0.1,::1`。记录原文为 `bound loopback socket without listen; held for the subprocess lifetime; not OS-level network isolation`。**这是代理变量守卫，不是 OS 级断网隔离。** 测试只使用临时目录、合成 key／bundle 与假 Bun，没有读取真实用户配置、SecretStore、录制数据或执行真实供应商授权。

### 最终源码身份

最终 runner 扩为十四项，包含独立 Tauri manifest／lock 及新增生产模块；四条最终记录采用同一份身份，当前磁盘与下表一致。把路径纳入身份不表示编译了该路径，特别是 `src-tauri` 不在 engine workspace 内。

```text
c1d7ff99d79e20762b6e22987738b845eecc10774c3b968dde9aff3ad9daf3e3  crates/screenpipe-engine/src/cli/agent.rs
accc5edd463ec8ab7d9412d572b1881c5ca552d3aee97f9b28255d76e70133cc  crates/screenpipe-engine/src/cli/agent/t011_tests.rs
e7fa1c3b50094290e9a16200d298181cf3e8f83aeeecd6a31412f79649a95512  crates/screenpipe-engine/src/cli/agent/managed_mcp.rs
1e10935142e70b6c722b526f2a12f5f92f9d451306674a1cf9c6579b02ec3a08  crates/screenpipe-engine/src/cli/mcp_bundle.rs
7af9653c00e497e4c4a7dff18405eea07aaf6ed070f3de35e3e664c9c1b4c668  crates/screenpipe-engine/build.rs
d70f9e8f8b45c6de07239b62dee608450b20a5621acdcab4eb6582c23ce77723  crates/screenpipe-engine/Cargo.toml
ac5fb45bde3f8a928d79bc78fae06dc5e5ea6e7b7713e8f6b0989743d351f65b  crates/screenpipe-core/src/agents/mcp_bundle.rs
8b2721152eb04fbc9bc26bc4a279ea20629b4240cc3d10a38d86eda4db5bf03a  crates/screenpipe-core/Cargo.toml
c26c637231c6f3de84bdbd8f587ab200a64787967e9bb1b509075fab6562a6c9  crates/screenpipe-core/src/agents/acp/runtime.rs
d9a7a70b06d5c518909f8b2112f7b52d64a63052b92fe907cc7ac9bfbcedef71  apps/screenpipe-app-tauri/src-tauri/src/skills/auto_connect.rs
3cf8224df168f3b93287fc0877fbd883630c7dde1c2dd36529f8424db2bb237a  apps/screenpipe-app-tauri/src-tauri/Cargo.toml
ef13952ef5ea239582170002d3e5d7d877b271e19a1bf7e2bd0fb06724302e49  apps/screenpipe-app-tauri/src-tauri/Cargo.lock
0f3d4728e065c92b5229a5c2fafaf45b215a0d143e8efcba38abf341b6e1442f  Cargo.toml
096a3bb09b6413f3a76ad324e1d82c5d23bdb85757fc6415bdca2df50fbd2507  Cargo.lock
```

### 未验证部分与剩余边界

- engine 新增 workspace `toml = "0.8"` 直接依赖。根 lock 已锁 `toml 0.8.23`，独立 Tauri lock 已锁 `toml 0.8.2`；各自在 engine 依赖数组补本份 lock 中已有版本的引用，没有新增 package 或改版本。静态检查确认两份 TOML 可解析，引用各自对应唯一已锁 package；根 lock 经上述 `cargo test --locked --offline` 验证，独立 `src-tauri/Cargo.lock` 仅手工对齐，**未由其 Cargo／原生构建验证**。
- 本次没有申请官方原生队列时段，没有运行 `test:tauri`、原生构建或 bindings。`auto_connect.rs` 源码和三支 `skills::auto_connect::tests` 未编译／执行；engine 57 项不能代替持久 opt-out、轮询与显式 disconnect 的 Tauri 验收。
- `should_preserve_text()` 只认当前精确 launch 或已知历史默认。Bun 路径、MCP 入口或 API URL 变化时旧本地条目保留而不自动改绑；不是所有版本变化都会改变入口路径。本会话成功缓存不会每轮重读用户编辑，供给也只在后台启动时校验一次。
- Bun 仍由既有存在性发现获得，未验证固定实体 size／hash／CPU 或原始许可；假 Bun argv 不等于真实 Bun／MCP 运行。真实 App 资源复制、Windows／Linux 和分发审核仍按 T009／T025 保持未完成；`@hono/node-server@1.19.9` 缺 LICENSE／NOTICE 正文的问题未关闭。
- `lib/ai-tools-mcp.ts` 仍生成浮动包配置，`lib/hooks/use-hardcoded-tiles.ts` 的四条历史默认识别表保留，TS 生成／迁移未切换；T010 的 `cli_launch_config()` 仍用 npx，`cli/mcp.rs` 仍走 GitHub main＋uv。本切片不把 `from_env()` 当 standalone CLI 信任根。UI 生成面已由 2026-12-08 源码切片替换，见下文。
- `.specify/extensions.yml` 不存在，没有 extension hooks 可执行；没有 push／merge／发布／上传／安装／重启 App，没有修改真实用户配置或凭据。**T011 保持 `[ ]`，T009／T025／T010、FR／SC、C＋D 与 140 T020／T021 的状态均不提升。**

## T011 保留条目诊断增补（2026-12-05）

**范围与基线**：在 `feature/rebrand-cd`、HEAD `93e8298c092fddc5c8e287d5e7547054aa8451af` 上验证诊断增补。该基线已交付上一节的 Rust 桌面后台切片；本节仅增加保留条目的安全诊断及 Tauri 日志源码接线，不重做该切片，也不提升 T011 整体状态。上一节 final4 命令、8／57 结果、源码身份和失败历史保持原样，本次身份独立记录。

### 行为与安全边界

- API 端口变更会使旧 `SCREENPIPE_API_URL` 与当前 launch 不一致。没有历史 launch 归属记录时，不能据此区分本项目旧端口与用户手改的另一个实例；因此不放宽归属、不自动恢复旧端口，也不自动改 URL。`managed_mcp.rs` 与基线及 final4 字节相同，SHA-256 为 `e7fa1c3b50094290e9a16200d298181cf3e8f83aeeecd6a31412f79649a95512`。
- `DesktopAgentSetupReport.preserved_entries` 只含固定工具名和检查启动命令、API URL／`SCREENPIPE_API_URL`、启用状态的固定提示，不回显 key、URL 值、路径、argv、env 或底层错误。当前使用英文固定诊断，与既有日志风格一致；不是配置差异或具体故障原因的回显。
- 归属预检与实际 setup／写入器返回 `Preserved` 的两条分支共用 `record_preserved()`，同时累计 `preserved` 和提示。不计连接成功或失败，不进入成功缓存；仅有保留项不触发 failures 的快速重试分支。
- `auto_connect.rs` 源码对新增提示逐条告警，按上一轮报告去重；其他工具状态变化时，同一提示不重复输出。提示消失后再次出现可以重新告警，不是跨重启永久去重。**Tauri 日志接线未编译／执行**，engine 回归不能证明该原生日志效果。
- 新增合成测试遍历 Cursor、OpenClaw、OpenCode、VS Code、Codex、Hermes 六种布局：先写旧端口 launch，再以新端口对账，断言保留计数与安全提示、无成功／失败、配置字节及父目录项不变、skills 不落盘、重复报告稳定；另验 opt-out 与缺供给不误产保留提示。该端口场景直接覆盖预检路径，写入器保真仍由既有专项测试覆盖。

### 失败历史与身份

证据仍在 `target/t011-native-mcp-eval.obu9n14j/`，采用十四项身份的 `run-final-eval.py`。以下记录均先列举再执行，list exit 0；失败是运行期断言失败，不是编译失败，名称中的 green 不代表实际通过。旧记录不改绑为当前身份：

| 记录 | run 实际结果 | 原因与处置 |
|---|---|---|
| `desktop-diagnostic-red-list/run` | exit 101；0 passed／1 failed／1767 filtered | `preserved == 1` 但 `preserved_entries` 为空，确认缺少逐条诊断 |
| `desktop-diagnostic-green1-list/run` | exit 101；8 passed／2 failed／1758 filtered | 两支端口测试的前缀合同不一致；另一处对无 skills 目录的工具 `unwrap()` 导致 panic。保存合并前快照后合并重复测试，保留零写入、不泄密、稳定报告和分流断言，目录判断改为 `is_none_or()` |
| `desktop-diagnostic-green2-list/run` | exit 101；8 passed／1 failed／1758 filtered | 生产已使用英文固定提示和工具名前缀，合并后的测试仍要求旧前缀；统一测试为当前英文合同后另取 green3 身份 |

上述每组 list／run 具有相同的本组十四项身份；除下表三项外，其他十一项与 final4 相同。完整摘要保留在各自 JSON，最终核验器逐项比较，不拿当前摘要替代历史摘要：

| 记录组 | `agent.rs` SHA-256 | `t011_tests.rs` SHA-256 | `auto_connect.rs` SHA-256 |
|---|---|---|---|
| `desktop-diagnostic-red` | `abf71224b501d878457b16add802bf48742730e41245124fe28d8a22a3b5812b` | `1b37fee4e31989b8d3d84c7780e19837c3070596f794ab14cc60bb831b0a742c` | `d9a7a70b06d5c518909f8b2112f7b52d64a63052b92fe907cc7ac9bfbcedef71` |
| `desktop-diagnostic-green1` | `7b453fdad462f0c2856038e08bcc3c34b25c70e1fab88015052af605d5856201` | `1b37fee4e31989b8d3d84c7780e19837c3070596f794ab14cc60bb831b0a742c` | `bba6ea9a2f0d6d2e365854ea77182a6a96f8339a2768458508b653dd3f68b917` |
| `desktop-diagnostic-green2` | `75f44556d4a3b324dabf99c52e39970ed0a4a928644e0ec443f78bdb1697e18c` | `833eb5f683ec7929148b3744efa86f256a1b095fbb8997a80064c206536025cc` | `bba6ea9a2f0d6d2e365854ea77182a6a96f8339a2768458508b653dd3f68b917` |

每组 list 的 stderr 为 2661 B 既有告警，失败 run 为 2724 B，额外包含 Cargo 的测试失败提示；失败输出与本组身份均保留。历史 final3／final4 不修改。

### green3 精确命令与结果

```bash
python3 -I target/t011-native-mcp-eval.obu9n14j/run-final-eval.py desktop-diagnostic-green3-list cli::agent::t011_tests:: --list
python3 -I target/t011-native-mcp-eval.obu9n14j/run-final-eval.py desktop-diagnostic-green3-run cli::agent::t011_tests::
python3 -I target/t011-native-mcp-eval.obu9n14j/run-final-eval.py agent-diagnostic-green3-list cli::agent:: --list
python3 -I target/t011-native-mcp-eval.obu9n14j/run-final-eval.py agent-diagnostic-green3-run cli::agent::
```

底层分别为 `cargo test --locked --offline -q -p screenpipe-engine --lib cli::agent::t011_tests::` 和 `cargo test --locked --offline -q -p screenpipe-engine --lib cli::agent::`，列举时追加 `-- --list`。

| 记录 | list 收集 | run 结果 | exit／源码稳定性／stderr |
|---|---:|---|---|
| `desktop-diagnostic-green3-list/run` | 9 | `9 passed; 0 failed; 0 ignored; 0 measured; 1758 filtered out`，0.60s | 两条均 exit 0、sources_unchanged=true，各 2661 B 既有告警 |
| `agent-diagnostic-green3-list/run` | 58 | `58 passed; 0 failed; 0 ignored; 0 measured; 1709 filtered out`，5.38s | 两条均 exit 0、sources_unchanged=true，各 2661 B 同类告警 |

**58 项包含这 9 项，不相加。** 当前九项保留原八项，并增加一支合并后的端口诊断测试；旧 8／57 不是本轮重跑结果。`-- --list` 只证明编译和非零收集，不等于执行断言。新增字段和报告的合成验证不替代 Tauri 轮询、日志及持久 opt-out 的原生验收。

四条 green3 的 cwd／HEAD 一致，使用 `rustc 1.94.0 (4a4ef493e 2026-03-02)`，PATH 首段 `/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin`，`CARGO_NET_OFFLINE=true`，每条独占 `SCREENPIPE_DATA_DIR=<证据目录>/<记录名>-data`。`ORT_PREFER_DYNAMIC_LINK` 缺失，命令级 `ORT_LIB_PATH=/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4` 仅借用本机缓存解除链接阻塞，不证明供给、许可或可分发。

六个大小写 proxy 变量同指 bind 但不 listen、持续至子进程退出的 loopback socket，`NO_PROXY=no_proxy=localhost,127.0.0.1,::1`。记录原文 `bound loopback socket without listen; held for the subprocess lifetime; not OS-level network isolation`。**这是代理变量守卫，不是 OS 级断网隔离。** 测试使用临时 HOME、合成 key／bundle 与假 Bun，没有读取真实用户配置、SecretStore、Keychain 或录制数据。

### 本次十四项源码身份

四条 green3 使用以下同一身份，与提交前源码字节核对。相对 final4 只有 `agent.rs`、`t011_tests.rs`、`auto_connect.rs` 三项变化；`managed_mcp.rs`、manifest 和 lock 均未改。把 Tauri 路径纳入身份不表示编译了它。

```text
75f44556d4a3b324dabf99c52e39970ed0a4a928644e0ec443f78bdb1697e18c  crates/screenpipe-engine/src/cli/agent.rs
5cfaaaec39c7d42742d0371f2acf7959924b9d0689e14484a83569205c5d6b91  crates/screenpipe-engine/src/cli/agent/t011_tests.rs
e7fa1c3b50094290e9a16200d298181cf3e8f83aeeecd6a31412f79649a95512  crates/screenpipe-engine/src/cli/agent/managed_mcp.rs
1e10935142e70b6c722b526f2a12f5f92f9d451306674a1cf9c6579b02ec3a08  crates/screenpipe-engine/src/cli/mcp_bundle.rs
7af9653c00e497e4c4a7dff18405eea07aaf6ed070f3de35e3e664c9c1b4c668  crates/screenpipe-engine/build.rs
d70f9e8f8b45c6de07239b62dee608450b20a5621acdcab4eb6582c23ce77723  crates/screenpipe-engine/Cargo.toml
ac5fb45bde3f8a928d79bc78fae06dc5e5ea6e7b7713e8f6b0989743d351f65b  crates/screenpipe-core/src/agents/mcp_bundle.rs
8b2721152eb04fbc9bc26bc4a279ea20629b4240cc3d10a38d86eda4db5bf03a  crates/screenpipe-core/Cargo.toml
c26c637231c6f3de84bdbd8f587ab200a64787967e9bb1b509075fab6562a6c9  crates/screenpipe-core/src/agents/acp/runtime.rs
bba6ea9a2f0d6d2e365854ea77182a6a96f8339a2768458508b653dd3f68b917  apps/screenpipe-app-tauri/src-tauri/src/skills/auto_connect.rs
3cf8224df168f3b93287fc0877fbd883630c7dde1c2dd36529f8424db2bb237a  apps/screenpipe-app-tauri/src-tauri/Cargo.toml
ef13952ef5ea239582170002d3e5d7d877b271e19a1bf7e2bd0fb06724302e49  apps/screenpipe-app-tauri/src-tauri/Cargo.lock
0f3d4728e065c92b5229a5c2fafaf45b215a0d143e8efcba38abf341b6e1442f  Cargo.toml
096a3bb09b6413f3a76ad324e1d82c5d23bdb85757fc6415bdca2df50fbd2507  Cargo.lock
```

### 未验证部分与交付边界

- 本轮未申请原生队列时段，未运行 `test:tauri`、原生构建或 bindings；Tauri 日志去重、轮询与持久 opt-out 未编译／执行。独立 Tauri lock 沿用上一节手工对齐状态，未由其 Cargo／原生构建验证。
- 诊断不自动恢复旧端口，仍需用户检查对应工具的 MCP 设置并手动调整。它不把任意 loopback URL 或相似路径认领为本项目条目，不覆盖用户自定义或禁用配置。
- TS 生成／迁移、CLI 消费面、固定 Bun 实体、真实 MCP 制品、实际资源复制、Windows／Linux 和分发许可仍开放；`@hono/node-server@1.19.9` 的 LICENSE／NOTICE 缺项未关闭。合成 bundle 与假 Bun 不等于真实供给验收。
- 新核验器 `check-diagnostic-evidence.py` 保留旧 final4 核验器与报告，核对四条 green3、六条本轮失败历史、十四项源码、七份文档、历史验收逐字节保真、所有 Task checkbox 整行不变、十个变更路径、Rust 格式与 diff 检查。此前三次核验在标题唯一性断言处退出 1，未生成通过报告；随后回读发现五份同名草稿，已将全部字节保存到 `target/t011-native-mcp-eval.obu9n14j/acceptance-diagnostic-drafts.hfaepzxc/` 后收敛为一份。不能把这些核验器退出记作产品测试失败或通过。
- `.specify/extensions.yml` 不存在，没有 extension hooks 可执行；无 push／merge／发布／上传／安装／重启 App，未改真实凭据、用户 MCP 配置、Pipe、workflow 或录制数据。**T011 保持 `[ ]`，T009／T025／T010、FR／SC、C＋D 与 140 T020／T021 的状态均不提升。**

## T011 UI 配置生成前置（2026-12-05）

**核对基线**：`81d56ab6acdb7d6c531a25ff5208ac2a663c70a3`，诊断增补已提交；本节仅记录后续 UI 切换的接口前置与阻塞，不修改产品、生成绑定、manifest／lock 或用户文件，不重跑产品测试，不改绑上节 9／58、final4 或任何失败记录。

- 源码盘点：`lib/ai-tools-mcp.ts::buildMcpConfig()` 仍生成 `bun x`／`npx -y` 浮动包；`bunCheck()` 只给 Bun 路径，TS 尚无宿主校验后的 launch。Rust 的 bundle 校验与编译身份不能仅靠 UI 拼路径复现。`forceNpx` 只有定义、注释和分支，未发现传入选项的仓内调用；不据此新增远端下载例外。
- 调用面：配置安装器、`buildPerplexitySetupCommand()` 及 `connections-section.tsx` 的 Grok／Claude 两处共享该函数。后续切换须一起验证，保留 `use-hardcoded-tiles.ts` 的四条历史识别与自定义配置守卫；目标见 [UI 可信启动接口](contracts/supply-resources.md#t011-ui-可信启动接口待实现)。
- 前置核实：`package.json` 中 `bindings:generate` 为 `UPDATE_TAURI_BINDINGS=1 bun scripts/native-build-queue.ts test export_typescript_bindings -- --nocapture`，`bindings:check` 为 `bun scripts/native-build-queue.ts test tauri_bindings_are_current -- --nocapture`；二者都需要原生队列，不能靠手改绑定或直接 invoke 绕过。
- **状态：blocked**。AB 联系窗口确认自身无运行／计划中的原生工作，但明确不是全机协调负责人、不能承诺时段；历史 `build:tauri:status` 的 idle 仅为观测，未获得机器级时段。本轮不启动 bindings／`test:tauri`／原生构建，不安装或启动 App。
- **协调复核（2026-12-06）**：在 `7a8200121` 干净工作树上，再向已知联系会话 `screenpipe-c9` 核实协调渠道与时段。对方明确回复不是机器级协调人，无权批准队列时段，也没有已确认的协调联系人或全机排期；其当前无构建／测试计划仅说明该会话无冲突。对方转述的 140／AB 目标已清除不视为本会话用户撤销预约前置或 140 T020／T021 验收义务的指令。此渠道未能解除阻塞，不再重复向其请求审批；需由本会话用户明确协调渠道或调整预约前置，随后仍只走官方队列并要求共享缓存可用。本次未探测队列／缓存、未运行原生命令，不增加产品测试通过数，也不提升任何 Task／FR／SC。
- **解除条件**：确认官方机器级时段与可用共享缓存后，按红测先行新增宿主可信 launch、官方生成并检查绑定，完成定向前端与原生验证；实际资源复制、固定 Bun 和许可证据仍分别验收，不将接口测试算作供给完成。
- 本次只检查文档差异、唯一标题／链接及历史正文与 Task 勾选行保真；无新增产品测试通过数。`auto_connect.rs` 日志接线继续为未编译／执行，T011 仍 `[ ]`；T009／T010／T025、FR／SC、C＋D 与 140 T020／T021 状态不提升。

## T011 UI 宿主 launch 源码切片（2026-12-08）

**被测源码**：基线提交 `bbc663a8bb1edbd0bf3b696d92184ad1b53dc827`，本切片共涉及 14 个跟踪文件（10 个源码／测试／生成绑定文件与 4 份文档）：`apps/screenpipe-app-tauri/components/settings/connections-section.tsx`、`apps/screenpipe-app-tauri/lib/__tests__/ai-tools-mcp.test.ts`、`apps/screenpipe-app-tauri/lib/ai-tools-mcp.ts`、`apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.test.ts`、`apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.ts`、`apps/screenpipe-app-tauri/lib/hooks/use-hardcoded-tiles.ts`、`apps/screenpipe-app-tauri/lib/utils/tauri.ts`、`apps/screenpipe-app-tauri/src-tauri/src/commands.rs`、`apps/screenpipe-app-tauri/src-tauri/src/recording.rs`、`crates/screenpipe-engine/src/cli/agent.rs`、`docs/features/README.md`、`docs/features/agent.md`、`specs/141-rebrand-cd/tasks.md`，以及本文件。

- 实现：UI 的 `buildMcpConfig({ client })` 唯一请求宿主 `get_mcp_launch_config`；宿主白名单限制 client，在阻塞线程中校验随包 Bun／MCP bundle。所有 MCP 配置安装出口透传同一 launch；检查发生在 opt-out、skills 与配置写入前。`local_api_auth_required` 直接读取 `SettingsStore`，按 `api_auth || listen_on_lan` 判断；设置不可读时保守要求认证，避免经数据目录解析触发额外文件系统副作用。`use-hardcoded-tiles.ts` 只识别四种历史默认是有意的保守边界，不按路径或 loopback URL 猜测用户配置归属。
- `bun run test:vitest lib/__tests__/ai-tools-mcp.test.ts lib/dev/browser-tauri-mock.test.ts` → 2 files／144 tests passed（删除重复 provider 场景用例后复跑）。覆盖宿主配置透传、失败时无配置／opt-out／skills 写入及 provider 场景 mock。
- `TZ=UTC bun run test:vitest` → 580 files passed、1 skipped；6511 tests passed、1 skipped。`packages/workflows-ui/src/workflow-run-progress.tsx:47` 的 `toLocaleString([])` 未指定 `timeZone`；本机默认 UTC+8 时 `2026-09-16T21:08:00Z` 显示为 Sep 17，导致既有 Sep 16 断言失败。固定 UTC 的全量通过确认这是时区假设，不是本切片回归；本切片不改该测试或格式化逻辑。
- `bun run test:bun` → 35 files／431 tests passed、0 failed，1387 `expect()` calls。
- `PATH="/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin:$PATH" ORT_LIB_PATH="/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4" CARGO_NET_OFFLINE=true /Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin/cargo test -p screenpipe-engine --lib cli::agent::t011_tests -- --nocapture` → 9 passed、0 failed、1758 filtered out。此为 workspace 内 `screenpipe-engine` 普通 crate 测试，不是 `src-tauri` 编译或 Tauri 原生测试。
- `PATH="/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin:$PATH" ORT_LIB_PATH="/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4" CARGO_NET_OFFLINE=true SCREENPIPE_I18N_MODE=cached bun run bindings:generate` → 官方 `native-build-queue.ts` 队列成功，`export_typescript_bindings` 1 passed；队列用时 1m41s，生成 `getMcpLaunchConfig(client: string): Promise<Result<McpLaunchConfig, string>>` 与 `McpLaunchConfig.env: { [key in string]: string }`。`apps/screenpipe-app-tauri/lib/utils/tauri.ts` 仅增加该 command 与类型。
- `PATH="/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin:$PATH" ORT_LIB_PATH="/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4" CARGO_NET_OFFLINE=true SCREENPIPE_I18N_MODE=cached bun run bindings:check` → `tauri_bindings_are_current` 1 passed；首次未设置 Rust PATH 的调用因队列子进程找不到 `cargo` 而退出 1，随后按原生工具链要求补 PATH 后官方检查通过。
- `PATH="/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin:$PATH" ORT_LIB_PATH="/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4" CARGO_NET_OFFLINE=true SCREENPIPE_I18N_MODE=cached bun run test:tauri commands::tests -- --list` → Tauri app 成功编译并收集 `commands::tests` 18 项。随后新增源码守卫并通过官方队列执行：`PATH="/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin:$PATH" ORT_LIB_PATH="/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4" CARGO_NET_OFFLINE=true SCREENPIPE_I18N_MODE=cached bun run test:tauri commands::tests -- --nocapture` → 19 passed、0 failed、1123 filtered out。新增守卫检查 16 个 client 白名单、认证检查早于 bundle 校验、非阻塞锁读取及 `api_auth || listen_on_lan`／`unwrap_or(true)` 源码合同；它不运行真实 `AppHandle`／`SettingsStore`／bundle，认证运行期分支仍未端到端验证。
- `bun run typecheck` → 通过。
- SDK 阻塞曾由错误探测路径 `sdk/server/index.js` 导致；实际 `@modelcontextprotocol/sdk` 的 `exports` 将 `./server` 映射到 `dist/esm/server/index.js`，该文件存在，构建阶段成功复用已校验的 MCP bundle。本轮没有安装依赖。构建输出中的 `rust-objcopy`／`libLLVM.dylib` 提示为非致命警告，官方队列完成并释放。
- 未对 `src-tauri` 裸跑 Cargo；所有 Tauri bindings 与测试均走官方原生队列。commands 源码守卫测试通过，但真实 `SettingsStore`／`AppHandle` 的认证三分支尚未端到端测试；真实 App 运行未验。
- T011 保持 `[ ]`；本切片不宣称 T011、T009、T010 或 D2 完成，也不提升 FR／SC、C＋D、T009／T025／T026／T027 或 140 T020／T021 状态。

## T023 状态汇总与保真边界（2026-12-04）

**核对版本**：`210bc7e92cda080f1f0a4801c129f08579a9045f`。本 Task 只汇总已有证据、补正现行文档；没有改产品、manifest／lock 或用户文件，没有重新运行产品测试、真实授权、下载、推理、原生构建或 App。下表的测试数沿用各 Task 的被测版本与实际命令，不是 HEAD 复测，也不相加作为新通过数。`passed` 仅限括号内的证据范围，`partial` 表示局部已有证据，`blocked` 表示缺必要条件，`not-run` 表示未执行；文档汇总完成不代表 C＋D 完成。

### C：逐 provider 与独立授权路径

普通 OAuth 的共同证据 C0：基线 `f928bab7f4f9d297081f80024f34e9909774b18d` 的[逐家路线合同](contracts/oauth-provider-routes.md)；从基线到上述核对版本，`connections/` 子目录无跟踪文件差异；crate 内 `oauth.rs`／`mcp_servers.rs` 有 T002／T007 的共享保真与回调修复，但没有切换普通 OAuth 默认 broker。当前 `oauth.rs:1042,1272,2636` 的生产 exchange／refresh 仍使用 `https://screenpi.pe/api/oauth/exchange`，包括共享刷新链；测试 URL 注入没有改变默认路线。C0 是静态证据，不是供应商后台或真实授权证据，**SC-001 未满足**。

C1 解除条件统一指：该 provider 的可用新 client／app、供应商后台 redirect／scopes 配置和用户重新授权验证均齐备，并实测交换／刷新不再请求旧 broker；旧 client 获取的 token 与 instance 不静默迁移、删除或改绑。远端 revoke 均未核实，本地 disconnect 不宣称撤权成功。回调“localhost”指 `http://localhost:3030/connections/oauth/callback`，“旧 HTTPS”指 `https://screenpi.pe/api/oauth/callback`。

| Provider | Task | 当前 callback | 证据类型／当前状态 | 解除条件 |
|---|---|---|---|---|
| google_docs | T003 | localhost | 静态 C0；blocked | C1 |
| google_calendar | T003 | localhost | 静态 C0；blocked | C1 |
| outlook_email | T003 | localhost | 静态 C0；blocked | C1 |
| teams | T003 | localhost | 静态 C0；blocked | C1 |
| microsoft365 | T003 | localhost | 静态 C0；blocked | C1 |
| hubspot | T004 | localhost | 静态 C0；blocked | C1 |
| supabase | T004 | localhost | 静态 C0；blocked | C1 |
| vercel | T004 | localhost | 静态 C0；blocked | C1 |
| calcom | T004 | localhost | 静态 C0；blocked | C1 |
| notion | T005 | localhost | 静态 C0；blocked | C1 |
| jira | T005 | localhost | 静态 C0；blocked | C1 |
| github_issues | T005 | localhost | 静态 C0；blocked | C1 |
| zendesk | T006 | 旧 HTTPS | 静态 C0；blocked | C1，另须解除旧 relay 依赖 |
| zoom | T006 | 旧 HTTPS | 静态 C0；blocked | C1，另须解除旧 relay 依赖 |
| calendly | T006 | 旧 HTTPS | 静态 C0；blocked | C1，另须解除旧 relay 依赖 |
| slack | T006 | 旧 HTTPS | 静态 C0；blocked | C1，另须解除旧 relay 依赖 |
| quickbooks | T006 | 旧 HTTPS | 静态 C0；blocked | C1，含 Intuit app／审核与旧 relay 依赖 |

| 独立路径 | 证据版本／类型 | 当前状态 | 未验项／解除条件 |
|---|---|---|---|
| MCP localhost callback | T007 `07c99d7b6`；connect 35、engine 20 项合成测试，含两种回调与 state 绑定 | passed（合成） | 真实 provider 授权 not-run；需获准测试账户与浏览器回调验证，不能由 handler 直接调用替代 |
| MCP scheme／relay callback | 同一 T007 合成批次；仅既有 screenpipe／screenpipe-enterprise，token endpoint 仍直连 provider | passed（合成） | 真实线上 relay／deep-link not-run；后续身份规格决定新 scheme，本轮不发明或声称已解除旧 relay |
| Composio consumer MCP | T007 `07c99d7b6`；11 项 helper mock，沿用 134 consumer 合同 | passed（mock） | 真实授权、重启、只读工具、撤权 not-run／安全账户前提 blocked；配置成功不等于逐应用授权，不改写 134 历史验收 |

### D：逐资源与依赖状态

内容身份、许可原文、校验和完整命令留在本文件对应 Task 及[供给合同](contracts/supply-resources.md)，本表不重复大文件摘要。测试证据和静态来源证据分列解释；固定 commit 仍可能依赖旧方服务，不能据此称来源自主。

| 资源／入口 | 证据提交／类型 | 当前状态 | 未验项／解除条件 |
|---|---|---|---|
| 桌面 Skills registry（14 项） | T008 `c346a2603`；macOS 原生合成 18、前端 64 项及内容／许可 lock | passed（局部安装合同） | 真实 GitHub 安装、Windows／Linux no-replace 与对外分发权利审核仍未验；新增项须先有内容与许可材料 |
| MCP bundled skills（22 项） | `e18df84c2` 派生同步；T009 正文合同 11 项，计入 client／skills 38 项批次 | partial | 真实 built transport、产物摘要与实际分发材料待 T009；不混作桌面第三方技能目录 |
| 桌面 MCP 预热／ACP stdio／HTTP | T009 `923c11181`；core 8、runtime 66、stage／入口 18、client／skills 38 项合成；真实 stage exit 1、HTTP 加载失败 0 test | blocked | 完整锁定 JS 闭包（含 zod@4.3.5）、真实 stage／transport、第三方材料与官方队列 App 资源复制；此前 sccache 4226 拒绝连接不是当前可用性探测 |
| standalone CLI 的 MCP／Bun payload | T025 `599790d35`；合成身份 10 项、既有配置 49 项；无供给开发构建与 required 缺供给负例 | blocked | 实际 MCP、目标平台固定 Bun／许可／校验、本地 stage、归档／npm 必需清单和运行证据；编译身份不是可运行 payload |
| CLI agent setup 与 mcp setup | T010；基线至核对版本两文件无改动，静态见 cli/agent.rs、cli/mcp.rs | blocked | T025 完整供给后再切换；当前仍 npx @latest／GitHub main＋uv。须先验证再写配置／skills，保留各格式、用户修改和无包解绑 |
| TS／Rust 桌面配置生成 | T011；静态见 ai-tools-mcp.ts、use-hardcoded-tiles.ts、desktop_launch_config() 与 skills/auto_connect.rs | blocked | 仍生成 @latest，不能用 T009 ACP spawn 代替；需可信本地供给及 local-only、opt-out、用户修改／disconnect 回归 |
| Speaker segmentation ONNX | T012 `c5e2ca017`；固定实体身份，下载器 13 passed／3 ignored、speaker 3、刷新 2 项（两模型共用） | partial | ONNX 导出链、模型专用许可／归属、受控来源、真实录音与平台；保留正确缓存，不由摘要证明权利 |
| Speaker embedding ONNX | 同一 T012 批次与独立实体摘要，不重复计数 | partial | 同上；wespeaker 上游许可线索不替代具体导出实体的 attribution 与分发材料 |
| 文本 PII ONNX | T013 `3a9013297`；固定 revision 元数据、合并特征 lib 222 项合成 | partial | README／LICENSE 矛盾、缺上游文本、权利链、真实实体重算与推理／平台；不以项目 MIT 覆盖 |
| 文本 PII OPF v6 | 同一 T013 批次；固定 revision 元数据与缓存 helper | partial | 固定 v6 缺许可正文，代码／权重权利分开核定；真实实体／推理与来源控制仍 blocked |
| 图像 PII ONNX v38 | T014 `5ea1ab394`；9 项适配器、共享合同 12 项，合并 lib 227 项 | partial | 固定 revision 的 LICENSE／NOTICE 归属矛盾、权利与真实实体／推理／平台；227 与 222 不相加 |
| 图像 PII MLX v9 | 同一 T014；4 项不编入 MLX 的配置测试与固定历史元数据 | partial | macOS 26+ 实际 MLX 编译／推理、历史实体与原始声明；配置测试不是 MLX 运行通过 |
| MLX metallib | T014 静态盘点 `5ea1ab394` | blocked | tag／最小体积不是内容身份；需资产 SHA、产出链、原始声明、stage／平台验收 |
| ORT／DirectML 实际运行库 | T014 静态盘点；T022 交叉核对，非真实运行库测试 | blocked | 按平台核定实际加载实体、完整性与随包声明；crate checksum 不代替 dylib／DLL，Windows 本地版本漂移未验 |
| Bun runtime（含 Windows baseline） | 供给合同中的 1.3.10 为脚本静态 pin；T025 未交付真实平台 payload | not-run | 逐平台固定实体、校验、许可与 CPU／下载失败合同；不把系统 Bun 或版本号当随包证据 |
| ffmpeg | 基线研究与供给合同；第三方路径静态登记 | not-run | 若修改该供给，须单独核对实体、许可、失败／缓存与平台，不因品牌字样删除能力 |
| Whisper | 基线研究与供给合同；第三方路径静态登记 | not-run | 同上；当前没有可据以关闭该资源的真实模型／运行证据 |
| Silero 模型 | T022 `210bc7e92` 静态取证；与 vad-rs 代码分开 | blocked | 产品仍从 master 获取、仅存在性复用，缺状态码／SHA／尺寸门禁；独立模型实体／许可、缓存竞争与三平台音频待验 |

D4 共同解除条件 D4-1：可实施的受控来源或正式候选与现用补丁等价、原始许可及逐补丁／传递依赖归属、全部受影响 manifest／lock 配对、实际 Cargo target／feature 与相关平台验收均齐备。**D4 八项均只有离线静态检查点，不代表依赖自主化完成；八个实施 Task 保持 `[ ]`，FR-010 保持 `partial`。**

| 依赖 | 检查点提交／证据类型 | 当前状态 | D4-1 之外须特别保留／核定 |
|---|---|---|---|
| cpal | T015 `47367f14f`；静态内容／补丁／lock | blocked | SDK 与 vendor 不等价，保留 VPIO／SCK／WASAPI 修复，SDK 旧 cidre 与音频平台分列 |
| eventkit-rs | T016 `25a1dbfc6`；静态内容／Apache 原文／reset | blocked | 产品正在调用 reset；WriteOnly 门禁与 macOS TCC／宿主权限未验 |
| muda | T017 `2ffbda729`；静态内容／三份原始许可／本机 registry 比较 | blocked | 0.19.3 正式候选未证实；Rc 生命周期和通用子菜单补丁需菜单／窗口平台验收 |
| opf-rs | T018 `afb598cc9`；静态内容／CC BY-NC 4.0 原文 | blocked | runtime 代码与模型权重权利独立，不能因权重不随包解除代码许可；保留解码与 UTF-8 修复 |
| rusty-tesseract | T019 `d43fe5da5`；静态内容／MIT 原文／外部供给 | blocked | 同号不证明 find_tesseract_path API 等价；外部 binary／traineddata 权利及无超时 OCR 待验 |
| sck-rs | T020 `4fc287beb`；静态内容／许可缺口／采集边界 | blocked | 缺 LICENSE 正文，cidre MIT 不补授权；Retina、排除、热插拔／恢复与持续采集待验 |
| tauri-helper | T021 `c752c80dd`；静态三包／MIT 原文／命令生成 | blocked | 破坏性宏 API 与双清单不能按同号替换；绑定漂移与原生 build 仅经官方队列验证 |
| vad-rs-1 | T022 `210bc7e92`；静态内容／许可缺口／音频调用 | blocked | 缺 LICENSE 正文；模型与 ORT 分开，初始化 watchdog 不取消底层线程，compute 无超时 |

### 用户配置／数据保真与平台边界

下列局部证据不足以关闭 FR-011 的**完整档案集成验收**；该行仍 `not-run`。真实 SecretStore／Keychain、手工字段和注释、Pipe／workflow／历史的完整往返、升级／撤回后运行均未在本 Task 执行。没有通过读取真实用户档案来补证。

| 对象 | 已有证据与版本 | 不能外推的结论／解除条件 |
|---|---|---|
| OAuth token／instance | T002 `f8219c034`，T007 复跑 50 项合成；refresh_without_access_token_preserves_the_stored_instance、refresh_error_redacts_the_stored_tokens 等验证失败后 JSON 保留 | 不是实际 broker／Keychain 验收；字面脱敏不覆盖编码／截断回显、新签发未知令牌或所有日志；旧 token 不自动迁到新 client |
| MCP 配置／header | T007 engine 20 项含 header 占位保留、显式覆盖、删除不复活；错配 callback 不建配置 | upsert 保留 created_at／auth_mode／oauth、disconnect 回落 Headers 只有静态机制，未据此声明完整档案或所有用户修改已测试 |
| Composio 旧 relay／secret | T007 11 项 mock，包含无 DELETE、同名避让、坏 key 零请求与探测失败不保存 | 不是实际旧 secret 的迁移／撤权／恢复；旧 Pipe 裸 id 不批量改写，实际权限仍待验证 |
| 第三方技能已有目录 | T008 macOS 18 项含 registry_install_keeps_user_changes_without_network、land_noreplace_installs_once_and_preserves_every_existing_target；前端 64 项 | 不覆盖导入器既有重导入行为、真实 GitHub 或其他系统文件语义；不将系统调用源码当跨平台通过 |
| 外部工具 opt-out／用户 MCP 修改 | 现有 skills/auto_connect.rs 为静态机制；T025 的 49 项为既有 CLI 配置回归，不是新本地供给集成 | **T008 的 skills::tests 18 项不包含 skills::auto_connect::tests**；opt-out 与显式 disconnect 的新供给回归归 T011，当前 not-run |
| 模型缓存 | T012 下载器 13 passed／3 ignored、speaker 3、刷新 2；T013 lib 222、T014 lib 227／共享 12，均为临时缓存／固定字节夹具 | 坏缓存保留不是坏缓存可用；好文件不覆盖不等于跨进程无竞态；不覆盖 Silero、metallib、ORT 或真实推理 |
| 设置／Pipe／workflow／录制历史 | 140 已有局部合成／no-capture 记录，141 本轮未增完整档案证据 | FR-011 完整集成 not-run；持续写入／查询、运行期单 writer、全档案与撤回后运行仍由 140 T020／T021 与受影响 Task 承接 |

| 平台／真实环境 | 已有证据类型 | 当前状态 | 解除条件 |
|---|---|---|---|
| macOS 本机局部合同 | T008 官方队列原生合成 18 项与绑定；其他所列 workspace／前端合成 | partial | T009 stage／预热／复制、D4 运行、持续采集和全档案均未被这些结果覆盖；新 App 原生验证先与 AB 约时走官方队列，缓存不可用即停 |
| Intel macOS 制品／实际运行库 | T014 仅静态来源与构建路径盘点 | not-run | 目标机器构建、加载身份、模型／MCP 运行与打包材料；本机共享实现测试不能外推 |
| Windows 原生 | T008 文件系统分支、T014 ORT／DirectML、T022 音频仅静态登记 | blocked | 获准隔离原生环境与官方命令、CPU／运行库／设备／出包证据；不把 cross-compile 或源码断言算通过 |
| Linux 原生 | no-replace、Tesseract／语言数据、ORT 与音频仅静态登记 | blocked | 获准原生环境的文件语义、OCR／音频／资源及持续采集；App 与 CLI 的 tessdata 合同分别验收 |
| 真实 OAuth／Composio／下载／推理 | 未执行，本 Task 无真实账户或用户内容操作 | not-run | 独立明确授权、安全测试账户／资源、内容权利材料与逐项运行证据；已有 OS 授权不自动授权真实采集 |

**现行文档同步范围**：Agent 补齐 T025／T010／T011 与自动连接缺口；Data Connector 更正“所有 OAuth 都直接回 localhost”的简化说法，区分五家旧 relay，并保留默认 broker 未退出；用户上下文地图登记 D4／独立 Silero 与采集验收边界；总索引同步。Composio 与 Pipe 正文已区分配置／授权、旧条目保留和真实运行未验，无行为变化，本 Task 不重复改写。历史 `specs/134-composio-account-decoupling/` 与 `specs/140-rebrand-ab-cleanup/` 不改。

**验收映射**：FR-001–004／SC-001–002 见 C 表和 T002；FR-005–006／SC-003 见 MCP／Composio 表与 T007；FR-007–010／SC-004 见 D 表与 T008–T022／T025；FR-011–012／SC-005 见保真／平台表（完整档案仍 not-run、录制与资源隔离仍 partial）；FR-013–014／SC-006 只核对证据分类与历史义务登记。T024 局部复验已记录在下文；本次文档检查与局部复验均不等同完整产品验收，也不关闭 140 T020／T021。

**文档检查实跑**：在核对版本 `210bc7e92cda080f1f0a4801c129f08579a9045f` 加本 T023 六份文档差异上，从本 worktree 根执行；临时脚本留在 ignored `target/`，不作为产品测试或供给制品提交。

- `python3 -I target/t023-doc-evidence-check.py`：exit 0；T023 恰一节，25 个唯一 Task 且勾选集不变；17 provider／18 资源／8 依赖／5 平台配对；FR／SC 原矩阵逐行不变；四份现行文档同步；12 个改动链接及锚点有效。此检查只核对文档和既有路线合同，不执行授权、下载、编译、推理或采集。
- `python3 -I target/t020-doc-evidence-check.py`：exit 0；T015–T022 各单节且未勾选，FR-010 保持 partial，既有四份规格的内容身份、许可缺口及未验边界一致；没有重新展开第三方归档或复跑八项取证。
- `git diff --check`：exit 0；`git check-ignore target/t023-doc-evidence-check.py`：exit 0，输出该 ignored 路径。T023 提交时已勾选（仅状态汇总），当时 T024 为 `[ ]`；后续局部复验见 T024 节。这是当时的文档检查结果，未提升任何 FR／SC，未改写 134／140 历史验收。

## T024 局部复验与环境边界（2026-12-04）

**被测版本**：`d193e717bc5f4a781fc7b4de98b1f67a9ad8348f`（测试时工作树干净；随后仅修改 `acceptance.md` 与 `tasks.md`）。本节记录本轮执行的三组通过项、一组 engine 链接阻塞，以及其他未复跑范围，不代表全部适用 eval 已通过。未提升 FR／SC，不替代真实 OAuth／Composio、完整档案、持续采集、原生平台或分发验收。日志留在 ignored `target/`，不作为制品提交。工具链独立核对输出为 `rustc 1.94.0 (4a4ef493e 2026-03-02)`、`cargo 1.94.0 (85eff7c80 2026-01-15)`；宿主 Bun 为 `1.4.5`，不是 T025 尚待提供的固定 Bun payload。

### 可复跑且通过的局部 fixture

```bash
PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" CARGO_NET_OFFLINE=true cargo test --locked --offline -q -p screenpipe-connect --lib oauth::tests
# exit 0；running 50 tests；50 passed，0 failed，179 filtered，0.02s

SCREENPIPE_MCP_TEST_PORTS=48751,48752,48753,48754,48755,48756,48757,48758,48759,48760,48761,48762,48763,48764,48765,48766,48767,48768,48769,48770,48771,48772,48773,48774 PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" CARGO_NET_OFFLINE=true cargo test --locked --offline -q -p screenpipe-connect --lib mcp_servers::
# exit 0；running 35 tests；35 passed，0 failed，194 filtered，1.84s

cd apps/screenpipe-app-tauri
ln -s /Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe/apps/screenpipe-app-tauri/node_modules node_modules
bun run test:vitest lib/composio.test.ts
# exit 0；Vitest 1.6.1；1 file，11 passed，585ms；使用假 localFetch 与合成 consumer key
unlink node_modules
```

前两组使用 Rust 1.94、wiremock／临时内存 SecretStore／临时配置目录及固定 loopback 端口；第三组复用主 checkout 已有依赖，未执行安装或修改 package／lock。它们不是真实 provider、broker、Composio 授权或用户档案测试。connect 两个过滤器在 `-- --list` 时分别列出 50／35 项，与实际运行数一致。

执行轨迹：最初 Rust 命令在 Cargo 返回后使用 zsh 只读变量 `status` 保存退出码，包装命令报错，不能用其 exit 1 判断测试失败；已改用 `rc=$?` 重新运行两组并得到 Cargo exit 0，以上结果取最终复跑。engine 首次列表命令的管道未传递 Cargo 失败码，曾输出 `collected 0 tests`；随后用 `set -o pipefail` 核对为链接期 exit 101，零收集不当作测试通过。Composio 的 `trap` 复合命令被 worktree 隔离拒绝且未执行，后拆成建立链接、官方测试脚本、`unlink` 三次独立调用；未重试被拒绝的复合命令。

### 环境 blocked 与未运行边界

- 完整命令为 `PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" CARGO_NET_OFFLINE=true cargo test --locked --offline -q -p screenpipe-engine --lib mcp_servers_api::tests`。未进入测试，链接期 exit 101；`target/t024-engine-mcp.log` 中 `ort-sys` 报告未通过 pkg-config 配置 `libonnxruntime`，离线模式或未启用 download-binaries 不会获取预构建库，且未设置 `ORT_LIB_PATH`／`ORT_IOS_XCFWK_PATH`；最终 `Undefined symbols for architecture arm64`、`_OrtGetApiBase`。这里只确认离线链接条件未满足，不据此判断产品测试回归或非离线构建必然通过。
- ORT 快速查找仅检查 `target/debug`、`~/.cache`、`~/Library/Caches` 三个目录顶层的库文件匹配，未递归，不能推断本机其他位置不存在库。当前 Apple Silicon manifest 请求 `download-binaries`／`tls-native`／`coreml`，但声明不等于库已供应。该项与 T014／T022 的 ORT 供给边界同源，保持 blocked；解除需核定兼容本地库，或在后续获准供给验证中由官方构建路径取得并核验预构建库，再重跑列表和测试。本轮未取消 offline、未下载、未改 feature／lock。
- 未运行 T009 真实 stage／HTTP／built transport、`src-tauri` 原生 build／bindings、真实 OAuth／Composio、真实下载／推理、完整档案、持续采集／运行期单 writer、Windows／Linux 或分发权利验收；这些继续保持 blocked/not-run。
- `target/t024-connect-oauth-rerun.log` 与 `target/t024-connect-mcp-rerun.log` 是本轮局部日志，均为 ignored 临时文件；临时 `node_modules` 链接已移除，当前 worktree 不含该链接。

### 文档与既有日志自检

在被测提交 `d193e717bc5f4a781fc7b4de98b1f67a9ad8348f` 加本次两份规格差异上执行：

- `python3 -I target/t024-doc-evidence-check.py`：exit 0；T023／T024 各一节且已勾选，25 个唯一 Task，仅两份规格变化，FR／SC 原矩阵逐行不变；17 provider／18 资源／8 依赖／5 平台仍保留边界，connect 50／35 项日志与记录一致，engine 链接 blocked，临时依赖链接已移除。脚本没有重跑产品测试，Composio 11 项结果来自上述本轮测试输出。
- 该脚本另从 `210bc7e92`→`61ad15fac` 的原 T023 汇总差异重新核对 12 个链接／锚点，全部有效；不与后续仅勾选提交的 0 个新增链接混计。旧 `t023-doc-evidence-check.py` 的固定 HEAD／差异／勾选集断言是历史提交前口径，本轮未重跑该脚本。
- `python3 -I target/t020-doc-evidence-check.py`：exit 0；T015–T022 各单节且未勾选，FR-010 保持 partial，既有四份规格内容身份、许可缺口及未验边界一致；未重新展开归档或执行第三方代码。
- `git diff --check`：exit 0。自检脚本与本轮日志均位于 ignored `target/`，不提交、不作为产品供给制品。

T024 已勾选，仅代表上述局部复验与阻塞记录完成，不代表全部 eval 通过或完整产品验收；FR／SC 状态不变。

## engine MCP API 离线复验（2026-12-04）

**被测版本**：`b057799f0ace4849f4258e944ce4466fb7a73856`，执行时工作树干净，未改产品源码。`crates/screenpipe-engine/src/mcp_servers_api.rs` 实测 SHA-256 为 `eff13433dc65f4856f0d004019a4a72ee6771e92c0b45d5b3570601151ea4412`。这是对 T024 当时链接失败的同一过滤器所作的新一次复验，不改写上节 `d193e717b` 的历史失败，也不重计 T007 的历史结果或 T003 的九项配置路由测试。

仅使用上文 T003 离线复验中已核对的本机 pyke 缓存：ONNX Runtime 1.24.2／arm64，`libonnxruntime.a` 为 73,696,536 B，文件 SHA-256 为 `4d53c916ea95f09203324f9aad7b76f75c16d8a4bc98f8a949ea0ac73c07604d`。路径中的 `612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4` 是 dist 表声明的下载归档摘要，不是静态库摘要，本轮未复核原归档字节。该绝对路径只作本机证据，缓存清理后不可复用，不是项目默认供给或发布来源。

先列举，确认成功收集后再执行同一过滤器；两次分别使用新建的隔离数据目录：

```bash
eval_dir=$(mktemp -d "$PWD/target/t024-engine-mcp-ort-eval.XXXXXX") || exit 1
mkdir "$eval_dir/list-data" || exit 1
env -u ORT_PREFER_DYNAMIC_LINK \
  SCREENPIPE_DATA_DIR="$eval_dir/list-data" \
  PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" \
  CARGO_NET_OFFLINE=true \
  ORT_LIB_PATH="/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4" \
  cargo test --locked --offline -q -p screenpipe-engine --lib \
  mcp_servers_api::tests -- --list \
  > "$eval_dir/list.log" 2> "$eval_dir/list.stderr.log"
rc=$?
printf '%s\n' "$rc" > "$eval_dir/list.exit"
# 确认收集成功后，才执行以下命令。
run_data=$(mktemp -d "$eval_dir/run-data.XXXXXX") || exit 1
env -u ORT_PREFER_DYNAMIC_LINK \
  SCREENPIPE_DATA_DIR="$run_data" \
  PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" \
  CARGO_NET_OFFLINE=true \
  ORT_LIB_PATH="/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4" \
  cargo test --locked --offline -q -p screenpipe-engine --lib \
  mcp_servers_api::tests \
  > "$eval_dir/run.log" 2> "$eval_dir/run.stderr.log"
rc=$?
printf '%s\n' "$rc" > "$eval_dir/run.exit"
```

证据目录 `target/t024-engine-mcp-ort-eval.OU7NGa`：list exit **0**，列举 **20 项**；run exit **0**，**`20 passed; 0 failed; 0 ignored; 0 measured; 1723 filtered out; finished in 0.02s`**。两份 stderr 保留既有 unused import／dead code／unused mut 告警，没有编译或链接错误，未为此修改无关代码。

覆盖范围是 header 合并与保留、名称归一化和 CR/LF/NUL 校验、localhost 回调路径编码、仅接受既有两种 app scheme、拒绝调用方自选 redirect、缺 code／state 时直接调用 callback 的零写入与不回显、已注册 Pipe session 的 MCP allowlist 判定及 registry 展平。使用合成字符串、临时配置目录与内存 session registry；不启动真实 HTTP 服务、不联系 provider／relay、不进行 token 交换，不读取真实 SecretStore／Keychain，也不验证全局 HTTP 鉴权 middleware、App 或真实 Pipe 执行。

本轮没有下载、安装、取消 offline 或改 feature／lock／项目配置／workflow，仅解除这组 engine lib 测试的本机链接阻塞。ORT 来源／许可／分发、T009 真实 stage、Tauri 预构建及逐 provider 真实授权仍按各自记录保持 blocked/not-run；T003–T006、T009–T022、T025 的勾选及 FR／SC 矩阵不提升，140 T020／T021 义务不关闭。

## T011 认证与 opt-out 路径纯函数测试（2026-12-08）

**被测源码**：`apps/screenpipe-app-tauri/src-tauri/src/recording.rs` 的 `auth_required_for_settings` 与 `local_api_auth_required`、`apps/screenpipe-app-tauri/src-tauri/src/skills/auto_connect.rs` 的 opt-out 子目录解析，以及 `apps/screenpipe-app-tauri/src-tauri/src/commands.rs` 的 `mcp_launch_config_checks_clients_auth_and_non_blocking_access` 守卫。本次增补仅测试目录映射纯函数，不执行命令入口依赖的进程级数据目录解析。

**认证决策测试**（先列举再运行；两次命令均由 `scripts/native-build-queue.ts` 持有原生队列）：

```bash
PATH="/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin:$PATH" ORT_LIB_PATH="/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4" CARGO_NET_OFFLINE=true SCREENPIPE_I18N_MODE=cached bun run test:tauri recording::mcp_auth_tests -- --list
PATH="/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin:$PATH" ORT_LIB_PATH="/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4" CARGO_NET_OFFLINE=true SCREENPIPE_I18N_MODE=cached bun run test:tauri recording::mcp_auth_tests -- --nocapture
```

列举 exit **0**，3 项；运行 exit **0**，**3 passed、0 failed、1142 filtered out**。覆盖 `api_auth=true`、`api_auth=false && listen_on_lan=false`、`listen_on_lan=true` 的纯函数布尔结果。

**源码守卫复验**：

```bash
PATH="/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin:$PATH" ORT_LIB_PATH="/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4" CARGO_NET_OFFLINE=true SCREENPIPE_I18N_MODE=cached bun run test:tauri commands::tests -- --list
PATH="/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin:$PATH" ORT_LIB_PATH="/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4" CARGO_NET_OFFLINE=true SCREENPIPE_I18N_MODE=cached bun run test:tauri commands::tests -- --nocapture
```

列举 exit **0**，19 项；运行 exit **0**，**19 passed、0 failed、1126 filtered out**，其中 `mcp_launch_config_checks_clients_auth_and_non_blocking_access` 通过。守卫确认命令认证检查先于 bundle 后台校验、16 项 client 白名单、非阻塞锁路径、纯函数布尔映射，以及 `local_api_auth_required` 中 `.unwrap_or(true)` fail-closed 源码仍在；它不执行这些运行期行为。提交 `4d1f7d0f7` 后在提交字节上复跑同一 `commands::tests -- --nocapture`，源码守卫仍通过，19 项结果一致（19 passed、0 failed、1126 filtered out），官方队列耗时 1m12s。两组测试共享 1,145 项测试二进制：纯函数组 3 + 1,142 filtered，commands 组 19 + 1,126 filtered，计数一致。

**边界与解除条件**：`store::get_store` 返回固定 `Store<tauri::Wry>` 且使用进程级 `STORE_CACHE`，MockRuntime 无法走 `SettingsStore::get` 的命令调用链；本切片因此只证明纯布尔映射和源码合同。设置读取 `Err`／`None` 时 `.unwrap_or(true)` 的真实运行期结果仍未测试，只有源码守卫。T011 完成前仍须：①在真实 `AppHandle`／`SettingsStore` 下验证认证运行期三分支；若采用 MockRuntime，须先在另一切片泛型化 store 运行时；②验证真实 App 运行，需启动／安装 App，本轮未获授权；③持久 opt-out 的目录子路径已有纯函数定向测试，但 command 入口仍调用进程级 `default_screenpipe_data_dir()`，该调用本身未在测试中执行；marker 语义已有 `_in` 系列合成测试覆盖。故 **T011 保持 `[ ]`**，不据此提升 T009／T010／T025、FR／SC、C＋D 或 140 T020／T021 状态；未安装依赖、未生成绑定、未 push／merge／发布／安装。

## T011 认证判定结果 seam 补强（2026-12-09）

`recording.rs` 将 `SettingsStore::get(app)` 返回值交给私有 `local_api_auth_required_from_store_result` 判定函数，再由原 `local_api_auth_required` 保留 `AppHandle` 入口。新增测试覆盖 `Err`、`Ok(None)`、可读设置的关闭认证／启用 API 认证，并保留 LAN 监听强制认证；这是**入参可构造的判定纯函数 seam**，真实 `SettingsStore` 读取仍不可注入，无产品行为变更，不等同于真实 `AppHandle`／磁盘 store 验收。

下列代码块分别在独立 shell 中从 worktree 根目录 `screenpipe-worktrees/feature-rebrand-cd` 开始执行。

```bash
cd apps/screenpipe-app-tauri
PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" \
  bun run test:tauri recording::mcp_auth_tests -- --list
# exit 0；列出 6 项认证测试

PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" \
  bun run test:tauri recording::mcp_auth_tests -- --nocapture
# exit 0；6 passed、0 failed、1143 filtered out
```

```bash
PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" \
  rustfmt --check --edition 2021 --config skip_children=true \
  apps/screenpipe-app-tauri/src-tauri/src/recording.rs
# exit 1；本次变更区域已按 rustfmt；全文件仍有既有格式漂移：
# recording.rs:477、:837、:1374，均不在本次改动 diff 中

git diff --check
# exit 0
```

```bash
cd apps/screenpipe-app-tauri
PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" \
  bun run test:tauri commands::tests -- --nocapture
# exit 0；19 passed、0 failed、1130 filtered out；源码守卫已同步检查包装函数调用链与判定函数的 fail-closed 分支
```

源码在本检查点的 SHA-256：
- `apps/screenpipe-app-tauri/src-tauri/src/recording.rs`: `c4775e5a0eaa0fbeb02be98946edf938c5a349eef21ae383f3c00bf2aa077dc6`
- `apps/screenpipe-app-tauri/src-tauri/src/commands.rs`: `8bc760c66ec20030e3334506ad6f4e2497b38c676a0377b26e0887a101adf91d`

**边界与解除条件**：本节仅验证可构造的设置读取结果对应的认证判定，以及命令调用链的源码守卫；不执行真实 `AppHandle`／`SettingsStore`、磁盘 store 或进程级 `STORE_CACHE` 的读取链路，也不验证真实 App 运行。上述运行期集成仍未验，App 启动／安装仍需单独授权。故 **T011 保持 `[ ]`**，不据此提升 T009／T010／T025、FR／SC、C＋D 或 140 T020／T021 状态。

## T011 进程级数据目录解析覆盖补强（2026-12-09）

这是覆盖补强，无产品行为变更，不关闭 T011。`crates/screenpipe-core/src/paths.rs` 新增独占子进程测试，使用隔离 `HOME` 与 `SCREENPIPE_DATA_DIR`，覆盖设置为自定义目录、空字符串按默认处理、未设置按 `HOME/.screenpipe` 处理三分支；父测试校验子测试确实按 `--exact` 执行，避免过滤名失配时假绿。

```bash
PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" \
rustfmt --check --edition 2021 --config skip_children=true \
crates/screenpipe-core/src/paths.rs
# exit 0

PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" \
cargo test --locked --offline -q -p screenpipe-core --lib \
paths::data_dir_tests:: -- --nocapture
# exit 0；1 passed、0 failed、1 ignored、727 filtered out

git diff --check
# exit 0
```

父测试通过环境变量 marker 启动同一测试二进制的 `--exact paths::data_dir_tests::process_environment_child --ignored` 子进程；子进程断言三种环境输入对应的实际 `default_screenpipe_data_dir()`，不读取真实用户目录、不修改产品环境。源码在本检查点的 SHA-256 为 `e4f9d404b2399c1c9108d85759196f86fbb83eef0bbe077dcbf5365cdc33b722`（提交前最终文件）。该切片只收窄本节既有解除条件③/④：command 入口的进程级解析已有独立覆盖；真实 `AppHandle`／`SettingsStore` 三分支、真实 App 运行与安装授权仍未验证。故 **T011 保持 `[ ]`**，不据此提升 T009／T010／T025、FR／SC、C＋D 或 140 T020／T021 状态。

## T011 UI 手动配置宿主 launch 接线（2026-12-09）

`connections-section.tsx` 的 Cursor、Codex、Grok 三个 Manual config 面板改用 `ManualMcpConfig`，由 `buildManualMcpConfig` 请求宿主校验后的 `get_mcp_launch_config` 结果，再按客户端格式渲染；宿主 launch 失败时显示不可用，不回退到 `npx` 或其他包管理器来源。重复的 Grok 格式化辅助函数移入共享 MCP 模块，避免安装路径与手动配置路径漂移。

```bash
cd apps/screenpipe-app-tauri
bun run test:vitest lib/__tests__/ai-tools-mcp.test.ts
# exit 0；1 file，86 passed、0 failed

bun run typecheck
# exit 0

bun run i18n:prepare
# exit 0
```

前端合成测试覆盖三种目标格式的宿主 launch、禁止 `npx`／`@latest`／裸 `screenpipe-mcp`，以及宿主错误不回退。源码在本检查点的 SHA-256：
- `apps/screenpipe-app-tauri/components/settings/connections-section.tsx`: `c12b3867a1103097e58db019861512d07d97d456647b98d73c274a07fd8b09ce`
- `apps/screenpipe-app-tauri/lib/ai-tools-mcp.ts`: `a44cd35a8c6cc705633b6830e39ade7794a50d45e37278062ab441e79353c559`
- `apps/screenpipe-app-tauri/lib/__tests__/ai-tools-mcp.test.ts`: `36cc2a32aa17e93587be6662047f0b6670a77d9644b2f2b95d20a5cecaf29ead`

这是前端合成证据，不证明真实 `get_mcp_launch_config`、Bun、MCP bundle、`AppHandle`／`SettingsStore`、真实 App 或第三方客户端加载。AnythingLLM、Msty、Warp 的其他手动配置片段，以及 `remote-agent-card.tsx`，仍保留既有 `npx` 文案；本检查点不能声称所有生成配置已统一。故 **T011 保持 `[ ]`**，不提升 T009／T010／T025、FR／SC、C＋D 或 140 T020／T021 状态。

## T011 AnythingLLM 手动配置宿主 launch（2026-12-09）

AnythingLLM 手动配置面板现在复用 `buildManualMcpConfig("anythingllm")` 与宿主校验后的 `get_mcp_launch_config`，按官方 `mcpServers.screenpipe` 形状渲染，并保留 `SCREENPIPE_API_URL`、`SCREENPIPE_LOCAL_API_KEY`（若有）、`SCREENPIPE_MCP_CLIENT` 与 `SCREENPIPE_MCP_LOCAL_ONLY` 环境变量。面板在宿主配置加载期间显示加载态、宿主失败时显示不可用且不回退 `npx`，配置未就绪时禁止复制。宿主白名单及源码守卫测试数组同步加入 `anythingllm`；没有加入 connect-all、自动连接或 MCP 包 client 分类。

```bash
cd apps/screenpipe-app-tauri
bun ./node_modules/vitest/vitest.mjs run --config vitest.config.ts \
  lib/__tests__/ai-tools-mcp.test.ts \
  components/settings/__tests__/anythingllm-manual-mcp.test.tsx \
  components/settings/__tests__/connection-descriptions.test.tsx
# exit 0；3 files，95 passed、0 failed

bun ./node_modules/typescript/bin/tsc --noEmit
# exit 0；日志为空

bun run i18n:prepare
# exit 0
```

红测先验证了实现缺口：相同定向前端命令 exit 1，2 files failed、4 tests failed、91 passed；生成器输出错误的 Grok 包装，面板缺少加载／成功／失败接线。改动后 3 files／95 tests 通过；证据日志保存在 `target/t011-anythingllm-eval-20261209/` 的 `frontend-red.log`、`frontend-green.log`、`typecheck.log` 与 `i18n-prepare.log`。

本切片源码 SHA-256（提交前最终文件）：
- `apps/screenpipe-app-tauri/components/settings/connections-section.tsx`: `e859da28e0d97f158b5c9030e03860dcd5dbf0e9bca0c07d9e766a3ad635be85`
- `apps/screenpipe-app-tauri/lib/ai-tools-mcp.ts`: `7eb4e0a477c48bae13ac2e0b758b872a2e8bad264e0e6a4128c1dfeef11cc8d4`
- `apps/screenpipe-app-tauri/lib/__tests__/ai-tools-mcp.test.ts`: `f77e1c81d2419738e8177ab4cc4eea7dc75b81e39fae17e86aa31dd578f7fd98`
- `apps/screenpipe-app-tauri/components/settings/__tests__/anythingllm-manual-mcp.test.tsx`: `a018d86b2ec78dc499ba0ee9d074d00bab5a5393f6e3700466c20cf431574a5b`
- `apps/screenpipe-app-tauri/src-tauri/src/commands.rs`: `4ea3ae24070db6695219ca9168f451a987844085fd0141a94809ea95a494eb8f`

原生守卫命令本轮未执行：没有已确认的 AB 机器级队列时段，不能以当前 queue idle 或 Browser Mock 代替授权。真实 `AppHandle`／`SettingsStore`、Bun／MCP bundle、宿主认证分支、真实 App 与 AnythingLLM 加载仍未验。Msty、Warp、LM Studio、`remote-agent-card.tsx`、复制命令 `Result.status` 既有缺陷均不在本切片。故 **T011 保持 `[ ]`**，FR-008、T009、T010、T025 及 C＋D 整体状态不变。

## T011 Msty 手动配置宿主 launch（2026-12-09）

本切片基于 `e922c3b73f74cccee22577c8ae5136645f89ae61`，只将 Msty 手动配置改为复用 `buildManualMcpConfig("msty")` → `buildMcpConfig` → 宿主 `get_mcp_launch_config`。格式依据是 [Msty Studio 2.x 官方工具配置示例](https://docs.msty.ai/studio/v2/toolbox/tools)中的扁平 `command`／`args`／`env` 对象；`buildMstyMcpJson` 直接序列化宿主 launch，不添加 `mcpServers` 或 Grok 的 `mcp.servers` 包装。该示例不是 Studio 3.x 精确 schema 或实际导入证明，面板已明确标注 `Msty Studio 2.x`。

共享 `ManualMcpClient` 类型覆盖生成器、hook 和组件 props，同时消除 props 漏掉 AnythingLLM 的类型漂移。宿主白名单及源码守卫数组同步加入 `msty`（17→18 项），命令签名未变，不重生成 bindings。配置完整保留宿主提供的 API URL、client、local-only 与可选本地 key；无 key 时不补造。面板在等待中禁用复制，成功时复制展示的同一文本，宿主 error Result 或 IPC reject 时显示不可用、无可复制配置、不回退包管理器。没有将 Msty 加入 connect-all、自动安装／卸载或 skills 集合，也不写任何第三方客户端配置。

### 前端红绿与最终复验

从 worktree 的 `apps/screenpipe-app-tauri` 运行，直接使用已安装文件，不下载依赖：

```bash
bun ./node_modules/vitest/vitest.mjs run --config vitest.config.ts \
  lib/__tests__/ai-tools-mcp.test.ts \
  components/settings/__tests__/anythingllm-manual-mcp.test.tsx \
  components/settings/__tests__/connection-descriptions.test.tsx
# 修正参数化夹具后的红测：exit 1；2 files failed／1 passed，6 failed／100 passed
# 实现后的绿测及最终复验：exit 0；3 files，106 passed／0 failed

bun ./node_modules/typescript/bin/tsc --noEmit
# 最终复验 exit 0；日志为空

SCREENPIPE_I18N_MODE=off bun run i18n:prepare
# exit 0；显式关闭联网翻译，仅准备 off 模式产物，不证明翻译生成或 cached 模式覆盖
```

最终 106 项包含 `ai-tools-mcp.test.ts` 94 项、`anythingllm-manual-mcp.test.tsx` 8 项、`connection-descriptions.test.tsx` 4 项，不与历史切片计数相加。保留原组件测试文件名，但它现在通过 `describe.each` 覆盖 AnythingLLM 与 Msty：从真实 `ConnectionsSection` focus 路径挂载，不 mock 面板、hook 或 formatter；IPC、HTTP、文件探测等外围服务仍为合成夹具，不代表真实宿主或第三方客户端。

红测日志中的 6 项失败均对应实现缺口：2 项 Msty 生成器错误落到 Grok 包装（含无 key 场景），4 项 Msty 面板仍是静态 `npx`、缺少加载／成功／两类失败接线；AnythingLLM 回归通过。此前将夹具函数误作 launch 返回值的试跑不计为行为红灯。生成器对带 key／无 key 的配置分别完整比较预期对象，并覆盖 error Result／IPC reject 后文件、opt-out、skills 零副作用。

证据目录 `target/t011-msty-eval-20261209/` 保留 `frontend-red.log`、`frontend-green.log`、`frontend-green-final.log`、`typecheck.log`、`typecheck-final.log`、`i18n-prepare.log`；最终前端日志开始时间为本机 `2026-12-09 21:11:59 +0800`。日志与翻译生成物均在忽略范围，未纳入提交；i18n 准备后没有新增需入库的生成文件变更。Vite CJS API 弃用警告保留在日志中，非断言失败。

本切片源码 SHA-256（最终复验文件）：

- `apps/screenpipe-app-tauri/lib/ai-tools-mcp.ts`: `40c936dcfdc079112585dbad808ba34d6c131ec9e0598c5471d7b1c1f81b1264`
- `apps/screenpipe-app-tauri/components/settings/connections-section.tsx`: `436ca13bf77e42293f6f772ac672f36a08fe98751171251781ba5380db209d63`
- `apps/screenpipe-app-tauri/src-tauri/src/commands.rs`: `78690ef4022f80b7fe7ae55cc643fafe8104e4f5076c7f3f5a30cc3eb11845c3`
- `apps/screenpipe-app-tauri/lib/__tests__/ai-tools-mcp.test.ts`: `c2b7020437c5bea038382c61baeda6d6cbb37325a218376bc5a4f6f12e3855d1`
- `apps/screenpipe-app-tauri/components/settings/__tests__/anythingllm-manual-mcp.test.tsx`: `db33a597fe7928f00d56631489254cee0058d183e73b286f14b0916b62715335`

### 原生与剩余边界

本轮没有已确认的 AB 机器级队列时段，下列官方队列命令均 **未执行（blocked）**，不能用 queue idle、Browser Mock 或上述前端合成测试代替：

```bash
bun run test:tauri commands::tests::mcp_launch_config_checks_clients_auth_and_non_blocking_access -- --list
bun run test:tauri commands::tests::mcp_launch_config_checks_clients_auth_and_non_blocking_access -- --exact --nocapture
```

取得已确认时段后仍须先列举、再精确执行；该测试本身也只是源码守卫，不执行真实 command／`AppHandle`／`SettingsStore`。本轮未构建、安装或启动／重启本地 App。用户已有本地操作授权仍以确认时段和官方安装检查为前提，不改变暂停态或认证设置。真实宿主认证运行期分支、真实 Bun／MCP bundle、实际 App 面板、Msty 2.x 导入／完整 MCP 会话、3.x、Windows／Linux 与分发许可均未由本切片验收。

Warp 官方多服务器格式与当前 `CLI Server (Command)` 输入框合同未对齐，按既定范围暂缓；LM Studio deeplink 与 `remote-agent-card.tsx` 未迁移，不能宣称所有手动入口已统一。LM Studio 的 `lmstudio://` opener scope 缺项只是独立静态发现，不是本轮实测故障，本切片不改 capability。既有复制命令未检查 `Result.status`、重复 `useUiLocale` 导入、Browser Mock 未校验 client 白名单与 MCP 包将 `msty` 分类为 `unknown`（影响 `x-screenpipe-agent` 头）均未修复。此前检查点保留其当时事实；本节只补 Msty 范围。故 **T011 保持 `[ ]`、FR-008 保持 `blocked`**，T009／T010／T025、140 T020／T021 及 Rebrand C＋D 整体状态不变。

## T010／T025 前置核查（2026-12-03）

前置核查提交 `af4e85496` 仅修订 SDD，没有修改 CLI／桌面自动连接产品代码。其后 T025 的 engine 切片及局部验证见下节；T010、T011、T025 均未勾选，FR-008 仍 blocked。

- 前置核查时 standalone CLI 的部署归档、npm 平台包与本地 staging 清单没有 MCP 或 Bun，engine build.rs 也没有 MCP 编译身份；T025 切片 `599790d35` 已补可选编译身份与相邻资源根，但 payload／Bun 与出包清单仍未完成。App 编译值不传给 engine，不能改用 arbitrary env 作为 CLI 信任根。
- 原“四处入口”遗漏 `cli/mcp.rs` 的 GitHub main + uv 供给；`cli/agent.rs::desktop_launch_config()` 则是 T011 的 Rust 桌面配置生成面，仍使用 bun x @latest。原有浮动来源尚未移除，不声称离线可用或零下载。
- T025 补 CLI payload／平台 Bun／编译身份／资源路径／出包必需清单；供给成立后 T010 才切换两条 CLI 入口。不能省略 local-only 来掩盖缺 key，也不能让所有既有 setup 必然失败后宣称完成。
- 后续红测要求：缺供给或必要认证时配置与 skills 零写入；JSON／JSONC／TOML／YAML 及其他 MCP 保真；解绑不依赖 bundle；禁止 registry／分支／uv／discovery 回退；旧 directory／update／purge 不静默删除用户内容。真实 bundle、目标平台 Bun 与原生出包分别验收，合成夹具不替代。

事实与任务拆分见 [research §2.2](research.md#22-d2-第一方-mcp-包与预热)、[供给合同](contracts/supply-resources.md) 与 [tasks](tasks.md)。本次不运行 release workflow，不发布或安装。

## T015 cpal 消费路径与补丁离线取证（2026-12-03）

**只读取证，未完成 Task**：被核对产品树为 `5ea1ab394f8cc58cac602cd81355ea8f7c49d3c4`；本节所属提交只补文档。没有改任何 manifest、lock、vendor 源码或产品行为，没有运行 Cargo／原生构建／硬件录音，也没有联网获取正式上游、创建镜像。T015 保持 `[ ]`，FR-010 只有 cpal 的静态证据为 partial，不表示八项依赖或来源自主化通过。

### 消费者、target 与 lock

| 消费面 | manifest／调用 | 当前解析与边界 |
|---|---|---|
| 主引擎／App | `crates/screenpipe-audio/Cargo.toml` 为 `cpal = { path = "../../vendor/cpal" }`；App 经 `screenpipe-audio` 间接使用；vendor 被根 workspace 排除 | 根 `Cargo.lock` 与 `apps/screenpipe-app-tauri/src-tauri/Cargo.lock` 均为 path `cpal 0.15.3`，没有 source／checksum；cpal 的 macOS cidre 为 `0.16.1`、rev `8d0f7307d201d75328ed82ea0d4ca7bb0a649716`。lock 不证明 vendor 内容身份，须结合下方逐文件比对 |
| SDK recorder | `packages/sdk/recorder-core/Cargo.toml` Git `https://github.com/screenpipe/cpal.git`、rev `01b68e60c80a59bbc1cac3629e725cf3bb2e4901`；SDK napi 与 `packages/sdk/tauri/rust` 间接消费 | `packages/sdk/Cargo.lock` 的 cpal 为该 Git SHA；传递 cidre 为 `0.15.1@7049fbfbb92a5b3ed034d3c3162e2fccf3dd5f3e`，source 没有 `?rev=`。图中另经 screenpipe-screen 带入 `0.16.1@8d0f730`，不是所有 cidre 都已升到 0.16.1 |
| SDK Tauri example | `packages/sdk/examples/tauri-app/src-tauri/Cargo.toml` 依赖 SDK 插件，独立 workspace／lock | 同一 cpal SHA 的无 rev cidre 来源锁到 `0.15.1@8481f3f0dc7dd39bb5be80d9424bfac0cad3801a`，与 SDK 根 lock 不同；其 screenpipe-screen 条目仍依赖带 rev 的 cidre 0.15.1，而当前 screenpipe-screen manifest 已为 `8d0f730`／0.16.1。尚未运行解析，不声称此 lock 当前可用 |
| SDK 插件目录旧 lock | `packages/sdk/tauri/rust/Cargo.lock` | 仍为 screenpipe-tauri 0.2.0、缺 recorder-core／cpal；当前 manifest 为 0.4.3，不把此陈旧文件当当前插件依赖证据 |
| vendor 示例 | `vendor/cpal/examples/ios-feedback/Cargo.toml`、`examples/wasm-beep/Cargo.toml` 使用 `path = "../.."`，后者启用 wasm-bindgen | 上游示例不是产品构建入口；未编译。livetext-stress 的空 lock 不含 cpal |

两个产品直接声明都没有显式 features／default-features。已从本机 Git 对象直接读取 SDK 固定提交的 Cargo.toml，并与 `aa6b20a`、vendor 比较：无 `default` feature 键，显式 feature 为 Windows `asio` 与 Android `oboe-shared-stdcxx`，另有可选依赖形成的隐式 feature；四份主要 lock 均无 asio-sys。target 表覆盖 Windows windows 0.54.0／可选 ASIO，Linux／BSD ALSA／可选 JACK，macOS CoreAudio＋cidre，iOS CoreAudio，以及 Android／Web；三份 manifest 的 target／feature 规格中，实质依赖差异为 macOS cidre 是否固定 rev 及固定值。仅核 manifest／lock，不代表已经核实 Cargo 各 target 的实际启用 feature 或原生通过。根 patch 只有 hf-hub，App patch 只有 muda，SDK 无 patch，均未替换 cpal。

SDK 的 `recorder-core/src/audio.rs` 使用默认输入设备做电平采样，macOS 调用 `build_input_stream(..., None, None)`，没有 opt-in VPIO。因此不能把 vendor 的 VPIO 硬件记录当作 SDK 路径证据；同样不能把后端差异直接说成 SDK 已复现的故障。主 audio 与 SDK 的用途、依赖图不同，升级前须分别验证。audio manifest 注释的 “Tracks screenpipe/cpal main” 不足以描述当前固定 vendor 快照，本轮只记录、不改该注释。

### 实际命令与全量文件比对

只使用已有本机 Cargo Git 对象；从本 worktree 根执行，未写缓存仓库的 index。`git archive` 展开至本次新建空目录，没有在第三方源码目录内运行解释器或构建脚本。

```bash
CPAL_DB="$HOME/.cargo/git/db/cpal-0189884d253fff8c"
git --git-dir="$CPAL_DB" cat-file -t aa6b20a265bd1d9e240f11db26824b531546395b
git --git-dir="$CPAL_DB" show 01b68e60c80a59bbc1cac3629e725cf3bb2e4901:Cargo.toml
git --git-dir="$CPAL_DB" diff --stat 01b68e60c80a59bbc1cac3629e725cf3bb2e4901 aa6b20a265bd1d9e240f11db26824b531546395b
git --git-dir="$CPAL_DB" log --reverse --format='%H %s' 01b68e60c80a59bbc1cac3629e725cf3bb2e4901..aa6b20a265bd1d9e240f11db26824b531546395b
git --git-dir="$CPAL_DB" tag --list
# 实际 mktemp 返回 target/t015-cpal-baseline.wTTYpm；下面两条使用该目录。
git --git-dir="$CPAL_DB" archive aa6b20a265bd1d9e240f11db26824b531546395b | tar -x -C target/t015-cpal-baseline.wTTYpm
diff -ru target/t015-cpal-baseline.wTTYpm vendor/cpal
python3 -I target/t015-cpal-evidence-check.py
```

`cat-file` 为 commit；SDK manifest 可读（不能沿用“本地缺源码”的早期代理结论）。两固定提交的 stat 为 **12 files changed, 1108 insertions(+), 163 deletions(-)**；范围 log 有下表 7 项。tag 输出为空，本机 registry 也未定位正式 cpal 源码；未取正式上游，因此正式上游等价仍 not-run，而非已证明不存在等价版本。

`diff -ru` exit 1 是预期差异，不是等价通过：vendor 缺 `.github/workflows/cpal.yml`（8,331 B）与 `examples/ios-feedback/cpal-ios-example.xcodeproj/xcuserdata/mikeh.xcuserdatad/xcschemes/xcschememanagement.plist`（462 B），分别为 CI 与 Xcode userdata，不参与产品编译；共有文件只有 Cargo.toml 的 cidre rev 从 `8481f3f0dc7dd39bb5be80d9424bfac0cad3801a` 改为 `8d0f7307d201d75328ed82ea0d4ca7bb0a649716`。README 的 “One change only” 对共有文件成立，但不能省略文件集合的两项差异。

临时 `target/t015-cpal-evidence-check.py` 在仓库根通过 `python3 -I` 运行，exit 0：断言无额外／非普通文件、缺失集合恰为上述两项、共有文件内容／执行位只有 Cargo.toml 不同、该差异恰为一次 rev 替换；另断言三处 LICENSE 摘要、cidre rev 与 feature 规格。该临时脚本与展开目录均不入提交。内容树摘要算法为：所有非目录必须为普通文件，相对路径统一 `/` 后按 UTF-8 字节排序，逐行 `path\t100644或100755\t小写文件SHA256\n` 拼接为 UTF-8，再算 SHA-256；执行位任一位非零记 100755。可据此重建检查，不把本机临时目录当长期制品来源。

| 内容树 | 文件数／bytes | 上述算法 SHA-256 |
|---|---:|---|
| Git archive `aa6b20a` | 86／631,743 | `7f311e66ed526b35db4e399d69db71b11e3fa0a8473e50241e2d6fbe3b849327` |
| 仓内 vendor/cpal | 84／622,950 | `1cef4b216cd1c1bd213908eb4c8634d1646f1e305153a33dc5d494339244e381` |

这些是本轮静态取证摘要，不是 Cargo path 包的运行期校验或再分发制品签名；没有据此新增可信下载源。

### 补丁链与 cidre 风险

SDK `01b68e60` 到 vendor 基线 `aa6b20a` 的 7 项后续提交：

| commit | 实际差异 |
|---|---|
| `99f7c0f175217b5e47e4e454acbc02089d1fdd29` | macOS VoiceProcessingIO 输入设置 |
| `2f7526095f3ff1524c3d561537c6586a5e2e6968` | SCK 音频挂载小尺寸／低帧率 screen sink，增加保活与释放处理 |
| `c7a610aee5c6037c9c69dc5bf7f2a850da8d8b12` | macOS cidre 从浮动 Git 改为固定 `8481f3f` |
| `e7edfa174466e87a467d1a58e3a4aec233ff8a21` | WASAPI `SetThreadPriority` 改传 `GetCurrentThread()` 句柄，而非把线程 id 强转成 HANDLE |
| `3e4477576bfd15806b9200ed2734a7c63e0c20c1` | 动态 Device 转发 VPIO 选项，配置原生 duplex unit |
| `5e665700f644aa34482a8ae831009c0b96c7a6f3` | 原生 VPIO／重采样硬件断言 |
| `aa6b20a265bd1d9e240f11db26824b531546395b` | VPIO stop／callback 路径修复、预分配缓冲及溢出测试 |

这不是仅一处 pin 的差异：CoreAudio macOS mod diff 502 行、新增 vpio.rs 266 行、SCK mod 69 行、WASAPI stream 9 行，另有选项默认值／转发、示例和文档。Linux ALSA、iOS／Android／Web 后端与 traits.rs 的限定路径 diff 无输出，但仍不等于其依赖解析、编译或实际行为已验证。不能因版本都为 0.15.3 或 repository 字段写 rustaudio/cpal 就宣称与正式版等价。

另外从本机 cidre Git 对象逐个读取 `7049fbf...:cidre/src/os.rs`、`8481f3f...:cidre/src/os.rs` 与 `8d0f730...:cidre/src/os.rs`：两个 SDK lock 的旧 commit 均在 `Status::result` 中使用 `unsafe { std::mem::transmute(self) }`，vendor 使用的新 commit 改为显式 is_ok／Ok／Err 分支。这与 vendor README 记录的 debug-assertions 下错误 OSStatus 转换风险一致；**本轮未在 SDK 复现 abort，不声称其麦克风路径必然触发**。主 vendor 的 pin 不能被描述为 SDK 同时已修复。

### 许可、已有记录与解除条件

SDK 固定 checkout、`aa6b20a` 展开树与 vendor 的 `LICENSE` 均为 Apache-2.0 原文，**11,357 B**，SHA-256 `c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4`；三处均无 NOTICE、未定位独立 asio-sys/LICENSE。缺独立文件本身不证明违反许可；现有 Apache 文本也不替代每个补丁、可选 ASIO、传递依赖及实际打包归属的核定。本轮不新增／改写第三方许可，也不启用 ASIO。

`VPIO-VALIDATION.md`（5,407 B，SHA-256 `7643bba363f7ea9d3e5fd9df9afe18202de535cd4a87c9073502e2926952d384`）是快照随附的既有记录，描述单台 Apple Silicon／macOS 26.6.2 的测试与声学观察，明确不是干净的 AEC／ERLE 测量，且列出 Bluetooth／USB／HDMI、路由变化、Intel／旧系统／长会议等未验。源码有 3 项普通单测（含不碰硬件的可变帧缓冲测试）及 2 项需真实麦克风许可的 ignored live 测试，**本轮都未执行**；文档自述不当作本轮验收。

当前结论：**SDK 与 vendor 内容不等价，正式上游候选等价性未核实；无已经验证可实施的来源替换路线，T015 仍 blocked**。不为消除旧 URL 而升级 SDK、降级 vendor、改 lock 或删除 VPIO／WASAPI 能力。后续须固定候选上游及完整补丁并比较实际 API／target／features／归属，分别保留 SDK 电平采样与主 audio 捕获合同；配对更新所有受影响 manifest／locks，处理 SDK 传递 cidre 漂移及 example 陈旧 lock，并在 macOS／Windows／Linux 按实际影响验证，含 `docs/TESTING.md` 音频 section 4。真实持续录制、原生队列与 140 T020／T021 义务不由静态取证关闭。

## T016 eventkit-rs 固定内容与授权补丁离线取证（2026-12-03）

**只读取证，不是 Task 完成**：被核对产品树为 `47367f14fc75cca0b99a9649dd0effc700ff6d0e`；本节仅补规格文档，未改产品源码、manifest、lock 或第三方 checkout。未联网取得正式上游，未运行 Cargo、App、EventKit 测试、TCC 授权或日历读写；没有切换来源，T016 保持 `[ ]`，FR-010 仍为静态证据的 `partial`。

### 消费者、target 与 lock

两处直接声明均为 `git = "https://github.com/screenpipe/eventkit-rs"`、`rev = "9dd52787c8435d734ed443e2d5641f45b0177cae"`、`default-features = false`、`features = ["events"]`：

| 消费者 | manifest／target | lock 与消费关系 |
|---|---|---|
| connect／主引擎 | `crates/screenpipe-connect/Cargo.toml:73`，仅 macOS target；`src/lib.rs` 的 calendar 模块同样按 macOS 门控 | 根 `Cargo.lock` 的 eventkit-rs 条目由 screenpipe-connect 消费；engine 与 screen 经 connect 间接使用 |
| 桌面 App | `apps/screenpipe-app-tauri/src-tauri/Cargo.toml:163`，无条件 dependencies；直接使用 lib 名 `eventkit` 的 AuthorizationStatus | `apps/screenpipe-app-tauri/src-tauri/Cargo.lock` 的直接消费者为 screenpipe-app 与 screenpipe-connect；非 macOS 下该库的 lib 为空壳，不代表已验证这些平台 |
| SDK／SDK example | 没有直接 eventkit-rs 声明；按当前 manifest 经 recorder → screenpipe-screen → screenpipe-connect 传递使用 | `packages/sdk/Cargo.lock`、`packages/sdk/examples/tauri-app/src-tauri/Cargo.lock` 中的直接消费者均为 screenpipe-connect；不是 SDK 直接声明，也不能因 SDK manifest 无 eventkit 字样就判成无消费者残留 |

四份主要 lock 均记录 `eventkit-rs 0.5.6`，source 均为 `git+https://github.com/screenpipe/eventkit-rs?rev=9dd52787c8435d734ed443e2d5641f45b0177cae#9dd52787c8435d734ed443e2d5641f45b0177cae`，无 checksum。直接依赖名集合为 block2、chrono、clap、embed_plist、objc2、objc2-core-graphics、objc2-event-kit、objc2-foundation、thiserror；没有该 crate 的 rmcp／objc2-core-location 依赖边。App lock 因存在多个版本，对 block2／objc2／objc2-foundation 带版本后缀消歧。

| 依赖 | 根／SDK／SDK example lock | App lock |
|---|---|---|
| chrono | 0.4.44 | 0.4.45 |
| clap | 4.6.1 | 4.6.6 |
| 其余七项 | block2 0.6.2、embed_plist 1.2.2、objc2 0.6.4、objc2-core-graphics／objc2-event-kit／objc2-foundation 0.3.2、thiserror 2.0.18 | 同左 |

这些是各独立 lock 的依赖图记录差异，不是 eventkit-rs 固定源码发生变化的证据；本轮未重新解析 Cargo，不能由此断言各图当前可编译或行为相同。另有 `packages/sdk/tauri/rust/Cargo.lock`：screenpipe-tauri 仍为 0.2.0，而当前 manifest 为 0.4.3，且 lock 无 eventkit-rs；该陈旧 lock 不作当前消费图证据，本轮不刷新它。

### 实际命令与固定内容

从本 worktree 根执行，只读取已有 Cargo Git 对象；展开目录是本轮新建的空目录，Python 脚本放在展开树之外并使用隔离模式：

```bash
git --git-dir="$HOME/.cargo/git/db/eventkit-rs-09a964a32695b394" for-each-ref --format='%(refname) %(objectname)'
git --git-dir="$HOME/.cargo/git/db/eventkit-rs-09a964a32695b394" log --reverse --format='%H %s' b18965e9ca18ec350bda795fcbe332b0b54455fc..9dd52787c8435d734ed443e2d5641f45b0177cae
git --git-dir="$HOME/.cargo/git/db/eventkit-rs-09a964a32695b394" diff --stat b18965e9ca18ec350bda795fcbe332b0b54455fc 9dd52787c8435d734ed443e2d5641f45b0177cae
git --git-dir="$HOME/.cargo/git/db/eventkit-rs-09a964a32695b394" diff --numstat 4c0367fc470854747322d390a285a5f0e395f058 9dd52787c8435d734ed443e2d5641f45b0177cae
mktemp -d target/t016-eventkit-audit.XXXXXX
# 上条实际返回 target/t016-eventkit-audit.P2QCS0；重复取证须用新建目录，不覆盖它。
git --git-dir="$HOME/.cargo/git/db/eventkit-rs-09a964a32695b394" archive 9dd52787c8435d734ed443e2d5641f45b0177cae | tar -x -C target/t016-eventkit-audit.P2QCS0
python3 -I target/t016-eventkit-evidence-check.py target/t016-eventkit-audit.P2QCS0 "$HOME/.cargo/git/checkouts/eventkit-rs-09a964a32695b394/9dd5278"
```

本地 ref 只有 `refs/commit/9dd52787c8435d734ed443e2d5641f45b0177cae`，无 branch／tag。`rg --files "$HOME/.cargo/registry" | rg '(^|/)eventkit-rs[-/]|eventkit-rs-[^/]+\.crate$'` 零命中，仅说明本机没有可供离线比较的 registry 制品；不证明远端没有正式版本或等价实现。

临时 `target/t016-eventkit-evidence-check.py` 实跑 exit 0：排除 checkout 的 `.git/`、`.cargo-ok` 后，断言 archive 与 checkout 的全部文件集合／执行位／字节相同、共 25 文件、仅 build-universal.sh 与 ci-check.sh 为 100755、无 NOTICE 文件；同时用 tomllib 断言两处直接声明、四份主要 lock 的版本／source／无 checksum／依赖名集合及 screenpipe-connect 消费关系、陈旧 plugin lock、LICENSE 版权行及 feature／源码边界。脚本逐项输出直接消费者与唯一解析到的依赖版本，用于核对上表；没有把每个具体依赖版本写成预期值断言。脚本和展开树均为本轮临时证据，不进入提交，也不是产品测试。

内容树算法同 T015：非目录必须为普通文件；相对路径统一 `/`，按 UTF-8 字节排序，逐行拼接 `path\t100644或100755\t小写文件SHA256\n` 后再算 SHA-256。执行位任一非零记 100755。

| 对象 | 文件数／字节数 | SHA-256 |
|---|---:|---|
| 固定 archive／checkout 内容树 | 25 文件／395,483 B | `ae65bb22caec5aeb24f40b825692386bb6135f9808d7cc1b4f38cf8631182c20` |
| Cargo.toml | 3,211 B | `64f716cb9ae49f23f7788d7f55c4368e3b66b272ab69881b80595088953c2e88` |
| LICENSE | 10,772 B | `5b95d19ba0174ff60a93680d3b35c752eb7824a050b5193b9e63589e77b5a09f` |
| src/imp.rs | 129,487 B | `daece9b31e56dea2d8ef8d096a48af8ba88d47b0863e2f04c97a5c673d0e7241` |

以上只是固定本机内容的静态取证摘要，不是运行期校验、正式上游等价证明或制品签名。

### 顶端补丁与实际 feature 边界

`9dd52787c8435d734ed443e2d5641f45b0177cae` 相对直接父提交 `4c0367fc470854747322d390a285a5f0e395f058` 仅改 `src/imp.rs`，numstat 为 **14 insertions／1 deletion**：新增 EventsManager::reset()，在 request_access() 成功且 granted 时调用它。产品 `screenpipe-connect/src/calendar.rs` 的 reset 封装直接调用该方法，授权成功和 stale 状态重读也使用它；桌面的权限重置路径同样经封装调用。因此候选上游若没有该 API 或等效修复，不能直接切地址／rev；不得以同为 0.5.6 推定可替换。

祖先 `b18965e...` 到固定点的范围包含 4 个提交，合计 7 文件、33 insertions／7 deletions；它只是本地历史范围，不是经核实的正式上游基线。其中 `2856469d9339cacdbbdda20fb236f539d7035398` 的 manifest／lock diff 将包版本 0.5.5 改为 0.5.6；`4c0367f...` 自身只把 Cargo.toml 的 rust-version 从 1.94 改成 1.93.1。不能把跨提交合并 diff 的版本提升归给后者。顶端补丁是否也存在于 weekendsuperhero-io 上游或正式 crates 制品，仍 not-run。

默认 features 是 events、location、mcp、reminders；产品两处关闭默认值并只显式启用 events。这在该 crate 的依赖边上排除 location／mcp 模块及其可选依赖，并使 required-features 为 mcp 的 smoke 测试不适用产品 feature 组合；**events 与 reminders 都是空 feature，imp.rs 内并没有这两者的 cfg 门控**，RemindersManager 等实现仍在 macOS 编译单元中。不能据“只启用 events”声称提醒代码／许可面已被裁掉，也不能据源码存在断言最终二进制保留全部代码。

### 授权门禁、许可与未验项

授权判断须分层记录，不能写成“桌面全都只认 FullAccess”，也不能说产品前置门禁替代了库内判断：

| 层级 | 当前源码判断 |
|---|---|
| 桌面状态／权限显示 | calendar_status() 仅认 FullAccess；permissions.rs 的 Calendar 状态再使用其结果及 NotDetermined 的显示字符串 |
| 桌面后台发布 | collect_calendar_events() 在非 Full Access 且本会话未授权时发布空结果；本会话已授权则允许进入 connect 读取；读取失败保留上一份快照 |
| connect 实际读取前置 | fetch_events_with_attendees() 对 FullAccess 放行，对 Denied／Restricted 返回 AuthorizationDenied；其他状态仅在 ACCESS_GRANTED_THIS_SESSION 为真时 reset() 后继续，否则拒绝 |
| 依赖库内部读取 | fetch_events() 与 list_calendars() 仍先调用 ensure_authorized()，其中 WriteOnly 分支返回 Ok(())；产品前置检查没有取消该调用。此处只证明库内检查放行，不证明 macOS 会允许读取，也不是绕过 OS 权限的证据 |

request_access() 用 RcBlock、Mutex／Condvar 阻塞等待回调；产品采用单例 EKEventStore，桌面主要取数／授权调用放在 spawn_blocking，静态线程安排不替代实际 TCC／时延验证。需要核对首次授权、拒绝、受限、WriteOnly、会话授权后状态滞后、撤权及重启的显示／发布／读取结果，不能把会话标志当永久权限。

LICENSE 为 Apache-2.0 原文，版权行是 `Copyright 2026 WeekendSuperhero LLC`。固定树没有 NOTICE；缺文件本身不证明违反许可，也不应代上游生成 NOTICE。消费 URL 是 screenpipe fork，而 manifest repository／homepage 指向 weekendsuperhero-io；现有 LICENSE 与内容摘要不替代逐补丁归属、上游关系及实际随包传递依赖声明的核定。

embed_plist 是非 optional 的 macOS 依赖，但 embed_info_plist! 只在该 crate 自身 bin 的 src/main.rs，不在 lib；库消费者不会自动继承它的 CLI TCC 身份。App 自己的 Info.plist 有 NSCalendarsFullAccessUsageDescription 与 NSCalendarsUsageDescription；实际宿主身份及 engine／SDK 宿主的隐私声明、弹窗行为仍未验。工具链／平台声明也不一致：manifest 为 Rust 1.93.1，README 为 Rust 1.94+／macOS 14+，lib 文档为 macOS 10.14+；本轮原样记录，不修改上游文件或把其中一项当作已验证兼容范围。

本轮未运行任何 EventKit／日历测试。源码中 imp.rs 的 7 项普通测试只是枚举／结构等内存断言；产品 calendar 模块的宽过滤器还会运行读取真实日历并打印数据的测试，不可据已有系统授权自动运行。mcp_smoke 的 6 项测试以自身 CLI 子进程测试 auth_status 等协议合同，需 mcp feature，不是产品 events-only 路径。live_eventkit_events.rs 的 9 项 live 测试默认 ignore，会请求 full access、创建／复用并删除名为 EventKit-RS Test 的日历；未运行它们，不使用真实用户日历作夹具。源码属性计数不当作已收集／通过的测试数。

**结论与解除条件**：T016 只有离线内容／声明证据，正式上游等价为 not-run，来源控制、补丁归属、完整声明及 macOS／TCC 行为仍 blocked。解除需取得固定候选上游／正式制品及完整补丁并核对 reset API、实际 features、授权门禁和宿主 plist；配对处理全部受影响 manifest／lock（含 SDK 传递图与陈旧 lock 的独立处理），保留原许可材料，再在明确获准的隔离环境验证 macOS 原生行为。App 验证必须先与 AB 协调并走官方队列；涉及日历数据写入、真实授权或权限重置不得默认执行。`docs/TESTING.md` 的日历会议检测／自动结束／背靠背关联、持续采集及 140 T020／T021 义务均不由这次静态断言关闭。不建未具名镜像、不切来源、不改 lock、不勾选 Task。

## T017 muda 固定内容与菜单补丁离线取证（2026-12-03）

**只读取证，不是 Task 完成**：被核对产品树为 `25a1dbfc638e3cec4627d88fd8d4f686f5944c8c`；本节只补规格文档，未改产品源码、manifest、lock、vendor 或第三方缓存。未联网获取正式上游，未运行 Cargo、原生构建、App、托盘／菜单测试；没有切换来源，T017 保持 `[ ]`，FR-010 仍为 `partial`。固定本机内容、与 registry 快照比较、平台运行和完整归属核定是不同层次的证据。

### 消费者、target 与独立 lock

唯一覆盖声明在 `apps/screenpipe-app-tauri/src-tauri/Cargo.toml` 的 `[patch.crates-io]`：`muda = { git = "https://github.com/screenpipe/muda", rev = "327f3f8198b0ecdc3d58d7be85dfb83b2fa0d05d" }`。App 没有直接 muda 依赖，而是经 Tauri／tray-icon 消费。该 patch 不传播到独立 SDK workspace；manifest 上方注释只说明父提交的裸指针修复，不能代表整个固定点只有这一项补丁。本轮不改该注释。

| lock | muda 记录 | lock 内直接消费者 |
|---|---|---|
| 根 `Cargo.lock` | 无 muda | 无 |
| `apps/screenpipe-app-tauri/src-tauri/Cargo.lock` | 0.19.3，Git source 的 query rev 与 fragment 均为上述完整 SHA，无 checksum | tauri 2.11.2、tray-icon 0.23.1 |
| `packages/sdk/Cargo.lock` | registry 0.19.2；checksum `47a2e3dff89cd322c66647942668faee0a2b1f88ea6cbb4d374b4a8d7e92528c` | tauri 2.11.2；无 tray-icon → muda 边 |
| `packages/sdk/examples/tauri-app/src-tauri/Cargo.lock` | registry 0.19.1；checksum `0ae8844f63b5b118e334e205585b8c5c17b984121dbdb179d44aeb087ffad3cb` | tauri 2.11.1、tray-icon 0.23.1 |
| `packages/sdk/tauri/rust/Cargo.lock` | registry 0.19.1，checksum 同上 | tauri 2.11.1；无 tray-icon → muda 边；该 lock 的 screenpipe-tauri 仍为 0.2.0，不能当作当前 0.4.3 manifest 的解析证据 |

四份非根 lock 的版本、source、checksum／无 checksum 及消费者分别断言，不能假定所有图都有 tray-icon。App muda 条目的依赖名为 crossbeam-channel、dpi、gtk、keyboard-types、objc2、objc2-app-kit、objc2-core-foundation、objc2-foundation、once_cell、png、serde、thiserror、windows-sys，没有 libxdo 边。lock 是跨 target 的依赖图记录，不代表 macOS 实际链接 GTK，也不证明当前 manifest／各图可编译。

固定 muda manifest 的默认 features 为 `libxdo,gtk`，另有 common-controls-v6 与 serde；Tauri 2.11.2 的 desktop target 依赖关闭 muda 默认值、显式请求 `serde,gtk`，tray-icon 0.23.1 也关闭默认值、请求 `gtk`。Tauri 默认 features 含 common-controls-v6 并转发至 muda／可选 tray-icon，linux-libxdo 则是另一条显式转发。不能仅看 muda 默认值就说产品启用了 libxdo。这些是静态 manifest 请求和 lock 记录，未运行 cargo metadata／tree／resolve，不当作实际 feature 统一结果。

固定版本按 target 依赖 macOS objc2 0.6.1、objc2 framework crates 0.3.0、png 0.18；Linux／BSD 可选 gtk 0.18、libxdo 0.6.0；Windows windows-sys 范围为 `>=0.60, <=0.61` 并显式列出 11 项 Win32 features。相关 target 的解析／编译／行为均未验。

### 固定内容、许可与实际检查命令

本机 Git db 为 `$HOME/.cargo/git/db/muda-e33e843dde570522`，checkout 为 `$HOME/.cargo/git/checkouts/muda-e33e843dde570522/327f3f8`。本地仅有 `refs/commit/327f3f8198b0ecdc3d58d7be85dfb83b2fa0d05d`，没有 branch／tag。固定 Git archive 已在独立空目录 `target/t017-muda-fixed.9d6qW8` 展开；本轮脚本从 worktree 根通过 Python 隔离模式读取，未在第三方树内执行解释器、build.rs 或其他脚本。

```bash
git --git-dir="$HOME/.cargo/git/db/muda-e33e843dde570522" for-each-ref --format='%(refname) %(objectname)'
git --git-dir="$HOME/.cargo/git/db/muda-e33e843dde570522" diff --numstat a375127ff39aded0804924026bf554682291d972 94e592eec38e86e0a21ee7d15cb4ab0ea95c42f7
git --git-dir="$HOME/.cargo/git/db/muda-e33e843dde570522" diff --numstat 94e592eec38e86e0a21ee7d15cb4ab0ea95c42f7 327f3f8198b0ecdc3d58d7be85dfb83b2fa0d05d
mktemp -d target/t017-muda-registry.XXXXXX
# 成功重跑所用的新空目录为 target/t017-muda-registry.ZMZVbD；重复取证须另建目录。
python3 -I target/t017-muda-evidence-check.py target/t017-muda-fixed.9d6qW8 /Users/pis/.cargo/git/checkouts/muda-e33e843dde570522/327f3f8 /Users/pis/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f /Users/pis/.cargo/registry/cache/index.crates.io-1949cf8c6b5b557f target/t017-muda-registry.ZMZVbD
```

临时脚本最终 **exit 0**，末行为 `PASS: 固定内容、许可声明、源码边界、manifest/lock 及本机 registry 归档/快照静态比较；未运行 Cargo 或原生菜单`。断言固定 archive／checkout 全量文件集合、mode、字节相同，共 59 文件、均为 100644、无 NOTICE；核对 manifest／许可关键声明及 Rc／子菜单源码标记；安全展开已核 SHA 的 0.19.2 归档并与缓存全等比较；明确断言其与固定点的 src 差异集合、除版本外的原始 manifest 等价、三份许可全等；核对 App patch 及上表独立 lock。其余版本的源码差异、VCS 元数据和完整包的差异清单是输出项，不是对全部差异内容的等价断言。脚本与展开目录不入提交，不是产品测试或长期供给源。

新增消费者断言初次在 `target/t017-muda-registry.YS4m9C` 重跑 **exit 1**：错误地要求 SDK 根图也有 tray-icon 消费者。随后直接解析四份 lock，确认 SDK 根／旧插件仅 tauri，App／example 为 tauri＋tray-icon；修正为逐图精确版本／消费者断言，并在新空目录 `.ZMZVbD` 重跑通过。未为迁就脚本修改 lock，旧取证目录保留。

树摘要算法同 T015：非目录必须是普通文件，相对路径统一 `/` 后按 UTF-8 字节排序，逐行拼接 `path\t100644或100755\t小写文件SHA256\n`，再对 UTF-8 字节计算 SHA-256；任一执行位非零记 100755。

| 对象 | 文件数／字节数 | SHA-256 |
|---|---:|---|
| 固定 archive／checkout 全树 | 59 文件／522,246 B | `ef08cd63c4b8b065358683bb951e3021d6f038ff3336be01c3b8b384ee631dd2` |
| Cargo.toml | 2,182 B | `1e3b0abd6c98f68a0e3b5bd9e93a11fb47faea5e23b8f0d10481de7c08326474` |
| LICENSE-APACHE | 10,847 B | `a60eea817514531668d7e00765731449fe14d059d3249e0bc93b36de45f759f2` |
| LICENSE-MIT | 1,108 B | `2ab5537b8c0cb1d475e2145b6a7994b04e7c71e6e5bd836f7f9c47c221a5ad9a` |
| LICENSE.spdx | 809 B | `b99f9d43803f2ac979c50949df630bd8eeaf2fcd1b9fdb9093710d70f5dfb63d` |
| src/lib.rs | 17,012 B | `96f6a712a43cffec38a6086449193b2d49f89158ad75e9c08072aaed3afe4874` |
| src/platform_impl/macos/mod.rs | 46,369 B | `69dc77eaa3ec409c766a763946f354948614cfbccd5bce7a1189523cdba5591e` |
| src/platform_impl/macos/menu_extras.rs | 1,660 B | `7c4405f82dfb2f39dcc65177febdf1526020b84eaf89edf279f5506723f27a5c` |

manifest 声明 `Apache-2.0 OR MIT`。MIT 版权行是 `Copyright (c) 2022-2022 Tauri Programme within The Commons Conservancy`；SPDX 的 supplier 为 The Tauri Programme in the Commons Conservancy，下载位置指向 tauri-apps/muda，其 `DataLicense: CC0-1.0` 只描述 SPDX 数据许可，不把代码改成 CC0。三份原始许可与本机 0.19.2 包逐字节／mode 相同；固定树无 NOTICE，不据此认定违规，也不代上游生成。实际消费 fork 为 screenpipe/muda，manifest repository／SPDX 指向 tauri-apps/muda；这些声明与摘要仍不替代 fork 补丁归属、传递依赖及实际分发材料的核定。

### 两项 macOS 补丁与产品调用边界

| 本地提交区间 | 精确 numstat／内容 |
|---|---|
| `a375127ff39aded0804924026bf554682291d972` → `94e592eec38e86e0a21ee7d15cb4ab0ea95c42f7` | 仅 macOS mod.rs，**37+/33-**；MenuItem ivars 从裸 MenuChild 指针改为 `RefCell<Option<Rc<RefCell<MenuChild>>>>`，创建菜单项时保存 owner，点击不再解引用原裸指针 |
| `94e592eec38e86e0a21ee7d15cb4ab0ea95c42f7` → 固定点 `327f3f8` | lib.rs 3+/0-、新增 menu_extras.rs 52+/0-、macOS mod.rs **62+/26-**、platform_impl/mod.rs 3+/0-；合计 **120+/26-**，增加 checked 子菜单、大图标与点击切换子菜单行 |
| 两项合计 | 4 文件 **157+/59-**，其中 macOS mod.rs **99+/59-**；不可把合计行数当顶端单提交行数 |

`a375127f` 的标题为 apply version updates (#362)，只是本地祖先，不是已核实正式上游 tag 或取得的 0.19.3 发布制品。固定点 manifest 的版本号同样不证明正式发布等价。

顶端通过 macOS-only `menu_extras` 导出 register_checked_submenu、register_large_icon、clear_registrations。仓内产品没有直接调用这三项注册／清理 API；Tauri 的 menu wrapper 只重导出 MenuId，不暴露该模块；tray-icon 自身虽重导出 muda，产品没有直接 tray-icon 依赖来命名其中自由函数。现有 tray.rs 仍用标准 CheckMenuItemBuilder／SubmenuBuilder，main.rs 用标准 MenuBuilder；dock_menu.rs 则直接使用 objc／AppKit NSMenu，不经 muda。不能把标准 checked 菜单项功能归给 fork 新增注册 API。

**未注册不等于整个补丁休眠**：普通 `create_ns_item_for_submenu()` 也改用自定义 MenuItem 类、`fireMenuItemAction:`、target 和 Rc owner；类增加 mouseDown: 覆写，特殊点击分支需要 checked-submenu 注册、未注册时调用 super，但通用构建路径已经改变。点击 action 中 Check／Submenu 都可更新 checked 状态。实际 hover、点击、事件次数及生命周期结果未验，这不是已复现回归，也不能据“零注册调用”推断行为等价。

### 本机 registry 比较及解除条件

已定位本机展开目录 muda 0.19.1、0.19.2、0.20.0；只有 0.19.1 与 0.19.2 的 `.crate`，未定位 0.19.3。三个展开目录均无 `.cargo-checksum.json`；本轮用归档字节摘要及逐文件比较，不声称由该元数据校验。0.19.1 归档为 90,355 B、SHA-256 与上表 0.19.1 lock checksum 一致；本轮未做其归档全展开对照。0.20.0 只有缓存展开树，不是本轮取得／校验的正式归档。包内 `.cargo_vcs_info.json` 仅是线索，不是远端签名或正式 tag 核实。

0.19.2 归档 **90,390 B**，SHA-256 `47a2e3dff89cd322c66647942668faee0a2b1f88ea6cbb4d374b4a8d7e92528c`，与 SDK lock checksum 一致。脚本先校验归档 SHA，再拒绝绝对路径、`..`、越出包前缀、链接、非普通条目与重复路径，使用 `xb` 不覆盖地展开至本轮新空目录；全部文件／mode／字节与 registry 缓存相同。没有执行包内脚本。

| src 内容树 | 文件数／字节数 | 同一算法 SHA-256 |
|---|---:|---|
| 固定点 | 33／323,165 | `05e24bb85637335826fc81a069d87ebdd6fe76e111a54e86db9fd5a4b7905f3b` |
| registry 0.19.1 | 32／319,594 | `e640148ad899c4d41d0c49306cbe34389a0bf456d0b76ba964540bb43bd971f2` |
| registry 0.19.2 | 32／320,018 | `f1beef33de8c13010606f37fe616044862fbaea515ef8746f80d9becf1b0139d` |
| registry 0.20.0 展开缓存 | 45／509,086 | `7d9a676893e982149eac6e5a03947ca309ffc974cca417b99b554a5e5eb39184` |

0.19.2 的完整包为 40 文件／441,444 B，树摘要 `772eaa94cc9a2c2bb2002204667216288298298cd7d077de3dde68df50c2f5e4`。与固定点的 src 相比仅新增 macOS/menu_extras.rs，无删除，共有变化恰为 src/lib.rs、src/platform_impl/mod.rs、src/platform_impl/macos/mod.rs、src/platform_impl/windows/mod.rs；Cargo.toml.orig 解析后只将 package version 从 0.19.2 改为 0.19.3，即与固定 manifest 全等。完整文件集合则为固定树新增 21、registry 专有 2、共有变化 6；Git tree 的 CI／examples 与 Cargo 包装生成的 Cargo.toml.orig／.cargo_vcs_info.json、规范化 manifest 属打包边界，不能全算运行行为差异。

0.19.2 包内 VCS sha1 为 `6aadf374f1e023d8be4bc842ea30adc651e9d1a2`。从该本地提交到 `a375127f` 另有 Windows remove_for_hwnd／Drop 解绑、移除 subclass、清菜单及 DrawMenuBar 的修复与版本变更，随后才是上述两项 macOS 补丁；不能将全部范围都描述成两项 macOS 私有修改，也不能说这些 Windows 差异已在正式 0.19.3 制品核实。0.19.1 还差 macOS accelerator 与 Windows dark_menu_bar 等更早内容。

0.20.0 的 macOS ns_menu_item.rs 已有 `Cell<Option<Rc<RefCell<PlatformMenuItem>>>>` 并保存 owner，不能说上游新版完全没有同类生命周期机制；但其 rust-version 从 1.73 提至 1.90，默认 feature 改为 libxdo＋gtk3，另有 gtk4／snapshot，keyboard-types 从 0.7 改为 0.8，菜单／accelerator／state 等模块大幅拆分。Tauri 的 muda `0.19` 版本范围也不接受 0.20.0。同类所有权机制不证明完整菜单行为等价，不能直接换地址／版本。

**结论与解除条件**：固定内容可重建，App Git 与 SDK registry 差异、两项 macOS 补丁及额外 Windows 差异已有离线证据；仍无经核实可直接实施的来源替换路线。正式 0.19.3 制品／tag、候选完整补丁等价为 not-run；来源控制、实际 target／feature、补丁／传递依赖归属及平台行为仍 blocked。后续须固定可实施候选，保留生命周期修复并核定通用子菜单路径及实际功能合同，配对更新全部受影响 manifest／lock，独立处理 SDK 陈旧 lock，保留三份原始许可和完整归属材料。

原生验证须先与 AB 协调并走官方队列；依 `docs/TESTING.md`，window／tray／dock 变更必须完整执行 section 1＋2，而非只测菜单打开：菜单开启时释放 Rust Menu 的生命周期、子菜单 hover／点击／checked、事件不重复触发、现代菜单与单一录制开关、图标／刘海可见性、activation policy 不变、托盘不重建、overlay／headless 等原合同都需保留，并按实际影响补 Windows／Linux。未获准启动或安装 App，不以静态断言替代原生运行，也不关闭持续录制或 140 T020／T021 义务。不建镜像、不切来源、不改 lock、不勾选 T017。

## T018 opf-rs 固定源码、许可与推理边界离线取证（2026-12-03～04）

**只读取证，不是 Task 完成**：被核对产品树为 `2ffbda729bcf2abf5e8e6ff8c68601e6e3c547f5`。本轮只补四份规格；未改产品代码、manifest、lock 或第三方 checkout，未联网取得候选、未执行第三方脚本、未运行 Cargo／App／真实模型推理，也未访问用户数据。T018 保持 `[ ]`，FR-010 保持 `partial`；T013 的权重证据与 T018 的 runtime 代码证据分开，既有 222／227 项 lib 测试不作为本轮平台／推理或许可验收。

### 消费链、声明与独立 lock

全仓产品 manifest 的唯一直接 `opf` 声明在 `crates/screenpipe-redact/Cargo.toml`，实际有通用与 macOS 两处；crate 名为 `opf`，仓库名为 `opf-rs`：

| 消费边 | 静态声明／源码事实 | 边界 |
|---|---|---|
| redact 通用依赖 | `[dependencies.opf]`：Git `https://github.com/screenpipe/opf-rs`，rev `e725ad5e8a89ae46e4cb38022a26e746c37329b6`，optional=true，default-features=false，无额外 features | redact 自身 default=[]，`opf-text = ["dep:opf"]` |
| redact macOS 依赖 | 同 Git／rev，optional=true，features=["metal"]，**省略 default-features**；条件为 target_os=macos，不限 aarch64 | 固定 opf 自身 default=["metal"]；省略项不是另一个 false。两处声明的实际合并与 target 激活未用 Cargo 核验 |
| engine／meeting-eval | engine 对 redact 无条件请求 features=["opf-text"]；meeting-eval 依赖 engine | engine 的消费者即使关闭 engine 默认 features，也不会据此取消该依赖边的 opf-text 请求；ONNX feature 转发是另一条边 |
| App／release-router-contract | App 直接对 redact 请求 ["onnx-coreml","opf-text"]，同时以 default-features=false 依赖 engine；release-router-contract 同样经 engine 间接消费 | 不因 App 默认 feature 表未列 opf 就称未消费；App `server_core.rs` 和 engine 初始化都已有 ONNX 失败后尝试 OPF 的路径 |
| SDK／SDK example | recorder-core → screen／core／a11y／capture／db／config；其 manifest 与当前 lock 无 redact／engine／opf 链 | 与 eventkit-rs 经 screen→connect 的 SDK 消费链不同，不能照搬前项结论 |

静态枚举 33 个产品 Cargo.toml 与六份 Cargo.lock（不把 node_modules／target／vendor 示例当产品入口）。根与 App lock 均为 `opf 0.1.0`，source 精确为 `git+https://github.com/screenpipe/opf-rs?rev=e725ad5e8a89ae46e4cb38022a26e746c37329b6#e725ad5e8a89ae46e4cb38022a26e746c37329b6`，无 checksum，唯一直接消费者为 screenpipe-redact。八项依赖记录相同：candle-core、candle-nn、safetensors 0.4.5、serde、serde_json、thiserror 1.0.69、tiktoken-rs、tracing。

另四份 lock 均无 opf／redact／engine：`packages/sdk/Cargo.lock`、`packages/sdk/examples/tauri-app/src-tauri/Cargo.lock`、`packages/sdk/tauri/rust/Cargo.lock`、`apps/screenpipe-app-tauri/src-tauri/livetext-stress/Cargo.lock`。第三份为陈旧 plugin lock（screenpipe-tauri 0.2.0，当前 manifest 0.4.3，缺 recorder），不能作为当前有效解析图；第四份只有无依赖的 livetext-stress 包。本轮均不刷新。lock 不记录实际 feature，也不证明整个当前 manifest 集合可用 `--locked` 解析。

两份相关 lock 的以下 registry 身份一致；只核记录，不冒充本轮下载／归档重算：

| 包 | version | lock checksum |
|---|---|---|
| candle-core | 0.10.2 | `6bd9895436c1ba5dc1037a19935d084b838db066ff4e15ef7dded020b7c12a4a` |
| candle-nn | 0.10.2 | `a9317a09d6530b758990ed7f625ac69ff43653bc9ee28b0464644ad1169ada87` |
| candle-metal-kernels | 0.10.2 | `4b6b5a4cae6b4e1ab0efcee4dc05272d11b374a3d1ba121b3a961e36be54ab60` |
| tiktoken-rs | 0.11.0 | `fac4a168cfc1d8ed65bf17a6ee0843ad9a68f863c63c0fb2fa7eab67838782ee` |

opf 直接使用 safetensors 0.4.5，Candle 图内另有 0.7.0；App 图另有旧 metal 0.18.0，不能据同名包出现推定是本 opf 边所用。其他传递依赖版本仍可在独立 lock 间不同，不将四项一致扩大为完整依赖闭包等价。

### 实际命令与静态断言

从当前 worktree 根只读本机 Cargo Git 对象；脚本与第三方展开目录分离，Python 使用 `-I`：

```bash
git --git-dir="$HOME/.cargo/git/db/opf-rs-fb589f9522aa2b32" for-each-ref --format='%(refname) %(objectname)'
git --git-dir="$HOME/.cargo/git/db/opf-rs-fb589f9522aa2b32" log --reverse --format='%H %P %s' --stat e725ad5e8a89ae46e4cb38022a26e746c37329b6
git --git-dir="$HOME/.cargo/git/db/opf-rs-fb589f9522aa2b32" log --format='%H %s' e725ad5e8a89ae46e4cb38022a26e746c37329b6 -- LICENSE NOTICE LICENSE.upstream-apache2.txt
git --git-dir="$HOME/.cargo/git/db/opf-rs-fb589f9522aa2b32" diff --numstat bfdad9afe5661c6e406bbb8e68c72bbb0dbc81b5 47ba19a2a65e464946636dd3c4585b97379e9135
git --git-dir="$HOME/.cargo/git/db/opf-rs-fb589f9522aa2b32" diff-tree --no-commit-id --numstat -r e725ad5e8a89ae46e4cb38022a26e746c37329b6
git --git-dir="$HOME/.cargo/git/db/opf-rs-fb589f9522aa2b32" archive e725ad5e8a89ae46e4cb38022a26e746c37329b6 | tar -x -C target/t018-opf-fixed.Q3XjFx
git --git-dir="$HOME/.cargo/git/db/opf-rs-fb589f9522aa2b32" archive --format=tar e725ad5e8a89ae46e4cb38022a26e746c37329b6 | shasum -a 256
python3 -I target/t018-opf-evidence-check.py target/t018-opf-archive.UQucrj/source.tar target/t018-opf-verified.WaECM5 target/t018-opf-fixed.Q3XjFx "$HOME/.cargo/git/checkouts/opf-rs-fb589f9522aa2b32/e725ad5" "$HOME/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f"
```

`.Q3XjFx` 与 `.WaECM5` 均为本轮 mktemp 新建目录，前者先展开固定树，后者由检查脚本拒绝绝对路径、`..`、链接／非普通条目、规范化后重复路径，以 `xb` 不覆盖地安全展开。归档 `source.tar` 为 2,140,160 B，SHA-256 `948cddb6134e87df636646f545775c65769e6afe48d24e65a70b050d560b0976`，与新鲜 Git archive 流的独立摘要一致。重复取证需新建空目录，不能覆盖这些已用证据。

脚本 **exit 0**，末行 `PASS: 固定 archive/checkout、许可原文、源码边界、两处依赖声明及六份 lock 静态断言；未运行 Cargo 或真实推理`。断言包括三棵内容树逐文件／执行位／字节全等、28 文件全为 100644、许可声明／固定 LICENSE 摘要、opf features／依赖集合、两处产品声明、engine／App 请求、两份相关 lock 的 source／无 checksum／精确消费者和依赖名、四份其他 lock 无此链、四项 Candle／tokenizer lock 身份、Metal 与内嵌词表源码边界、8 项 parity 的缺模型早退。全部文件 mode／字节数／摘要都有输出；registry 许可文件枚举是输出项，不当作完整权利断言。脚本与展开树均在 ignored target 下，不入产品或文档提交。

取证中曾误用 Candle 0.10.0 缓存路径，rg exit 2 `No such file or directory (os error 2)`；按 lock 的实际 0.10.2 路径修正后读到下述实现。另一次 Git 调用未正确指向 opf 对象库，报 `Could not access 'bfdad9afe5661c6e406bbb8e68c72bbb0dbc81b5'`；使用上列明确 git-dir 的 numstat 已成功。两项是取证命令错误，不是产品构建／平台失败，也没有通过改产品依赖来消除。

### 固定内容、许可与本地演进

内容树摘要算法同 T015：相对路径统一 `/`，按 UTF-8 字节排序，每项拼 `path\t100644或100755\t小写文件SHA256\n`，再对整个 UTF-8 串计算 SHA-256；目录不计、拒绝非普通文件。28 文件全部 100644，总计 **2,105,613 B**；src 子集 13 文件／82,072 B。固定树无 Cargo.lock，依赖版本由产品各自 lock 固定。

| 对象 | bytes | SHA-256 |
|---|---:|---|
| 完整内容树（上述算法） | 2,105,613 | `eb1ee0d1c947c5b56ea8c994242a7ac1a131a9cf0d2c33f874a6083a86655a72` |
| src 子集内容树 | 82,072 | `28036e48c63e2a8e4b265c96025b137ea740b48d76a65059b084e16020ab8e2e` |
| Cargo.toml | 1,903 | `ba4aff72b6da2c904b39752c6087f07b14d14ec0d881137f96916dd3b1adb34f` |
| LICENSE | 3,748 | `bc60b2a0a6b1ef4947d09063e64b35525d3e6dc96267c569fa551149bc623e63` |
| NOTICE | 1,726 | `4b68c58555118a217e9102a9dfaf2e186b0028c65f17cd5672ab10eeb5062ae9` |
| LICENSE.upstream-apache2.txt | 11,357 | `c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4` |
| src/lib.rs | 8,440 | `7323971d233a80b93e740e9206aa8ed0d6d94df9bd110ceab8c4ab6aca8e2d34` |
| src/decode/bioes.rs | 19,426 | `0052b0a6bf4d0da9a3b2842c4ab2b262a5bdab1a9ebd6dd541e20eacd16d01ca` |
| tests/goldens/layer_outputs.safetensors | 1,951,056 | `31812686bdfc9951e269099f3ef2da5fc83b0a998e239e9cc88509622a1adb21` |

manifest 使用 `license-file = "LICENSE"`，不是 MIT 声明；LICENSE 为 CC BY-NC 4.0，版权 `Copyright 2026 Mediar, Inc.`。NOTICE **明确 Rust runtime 代码也为 CC BY-NC 4.0**，声称 crate 不分发模型权重，并将 Apache 文本作为权重使用者的参考。这里 Apache 全文确实存在，不能沿用 T013／T014 模型仓库缺失该文件的结论，也不能反过来用 runtime 内的文本补齐那些模型 revision 的来源材料。

LICENSE 自述 fine-tuned weights／training artifacts 是 OpenAI Privacy Filter 衍生作；NOTICE 自述 runtime 是照架构重实现、每行代码原创且不分发权重。两者的对象／适用范围表述需澄清，不据此自行裁定矛盾无效、独立版权关系或可重新许可。用户 MIT 路线确认不是独立核验，根 MIT 不覆盖这些第三方声明。产品 manifest 与调用链已请求消费 runtime 代码；它不是仅在用户选择下载权重后才出现的许可问题。最终二进制内容／随包声明本轮未检验；权重按需下载也不解除 runtime 代码的分发门禁。

固定树还含数值 golden、生成工具、README、示例、CLAUDE.md 等，不能只核 src 或许可文件就称整个可再分发集合已核定。golden 由 `tools/dump_goldens.py` 调上游 Python `opf._model.model` 与指定 checkpoint 导出；没有固定上游 Python revision／环境／checkpoint 的完整重建记录，本轮未执行。tokenizer 的 tiktoken-rs 0.11.0 为 MIT 声明，`o200k_base` 使用 `include_str!` 内嵌词表，不是从 HF 下载；词表与生成内容归属仍需按实际内容核查。Candle 三包 manifest 均声明 MIT OR Apache-2.0，本机展开缓存仅 candle-core 定位到 LICENSE（11,357 B，同上 Apache 摘要），candle-nn／candle-metal-kernels／tiktoken-rs 未定位 LICENSE／NOTICE 文件。缺文件本身不裁定违规；声明字段、依赖 lock checksum 都不能替代完整原始材料及实际随包归属。

本地仅 `refs/commit/e725ad5e8a89ae46e4cb38022a26e746c37329b6`，无 branch／tag；本机无 opf registry 展开目录或 `.crate`。八项线性提交从 `13658fa2329a53066080dbb4e66e5582eb1b97b5` 脚手架开始，依次加入 RMSNorm parity、Transformer、完整 redactor、两项文档更新、Viterbi 与 probe；三份许可材料的历史只命中初始提交。它们是该 Rust runtime 的本地演进，不是相对已核实正式上游的完整差异清单。源码 header 与 README 的上游链接也不单独证明 fork 关系或补丁等价。

其中 `bfdad9afe5661c6e406bbb8e68c72bbb0dbc81b5 → 47ba19a2a65e464946636dd3c4585b97379e9135` 为 **5 文件／451+/12-**：bioes.rs 155+/11-、lib.rs 22+/1-，另加 .gitignore 3 行、Cargo.toml 4 行与 bench_runner 267 行。运行时改为默认 Viterbi（非 Argmax），并在 trim 前将 span 向外贴合 UTF-8 字符边界，避免多字节切片问题。产品未调用 with_decode_mode，因而消费该默认值；不能只记作测试或仅边界修复。顶端 `e725ad5e` 相对 `47ba19a2` 只加 Cargo.toml 4 行、secret_probe 246 行，合计 250+；顶端是示例增量不代表整个固定库没有产品行为。

### 下载、Metal 与验证边界

库 src 和直接依赖没有 HF 下载实现：`Redactor::from_dir` 读 config 与本地 safetensors shard，tokenizer 使用内嵌词表；README 所称首次 HF 获取及 `from_huggingface` roadmap 不能当已实现 API。产品 `adapters/opf.rs` 自行经 T013 helper 下载／校验固定 v6，然后 load_or_download 仅构造 adapter，首次 batch 才懒加载 `opf::Redactor::from_dir`，设 max_seq_len=256；逐条调用 redact，并映射 12 类 SpanLabel。60 秒 idle 卸载槽位时 in-flight Arc 仍持有模型。这是源码安排，不是本轮内存／释放观测。

固定 opf 的默认 feature 为 metal，转发 candle-core/metal 与 candle-nn/metal；accelerate／mkl 为另行可选 feature，不能把平台支持表当成已启用这些加速。**Device::best 不是硬件探测**：Candle 0.10.2 的 `metal_is_available()` 仅返回 `cfg!(feature = "metal")`。选中 Metal 后调用 `CandleDevice::new_metal(0)`，失败向上传递，没有库内 CPU 重试。源码 cfg 也是 feature 而非 aarch64 条件；Apple Silicon README 不代替 Intel／macOS target 验证。

产品 adapter 的懒加载错误返回现有 pipeline；`pipeline.rs` 串行与批处理错误分支告警、保留当前 policy 下的 regex 结果，而不是重新用 CPU 推理。初始化的 ONNX→OPF→regex 选择与后续推理错误是两层；均不得扩大成已证明所有运行失败／PII 释放／持续录制安全。本轮未改 worker、缓存、policy 或回退代码。

固定库 `tests/parity.rs` 有 **8 个 #[test]**，全部在缺 `OPF_MODEL_DIR` 时打印 skipping 并直接 `return Ok(())`，不是 #[ignore]；因此即便测试进程绿，也不能在没有 checkpoint 时称 parity／推理通过。本轮未收集／运行这些测试、secret_probe、bench 或 golden 生成器；README 延迟／parity 数字仅是随附自述。产品 `tests/opf_integration.rs` 同样另列真实模型验收，不能用 T013 helper 测试替代。

只记录、不在本轮修的漂移：产品注释仍有本地 ../../../opf-rs 与 OPF v3，实际为 Git rev／v6；App cargo-machete 注释仍称 wiring 待后续，实际已有调用；固定库 lib 文档仍称推理未实现，实际已有 forward／decode。上列源码和声明优先，不顺手修改产品或第三方文件。

**结论与解除条件**：固定 runtime 内容、原始声明与消费链已有可重建离线证据；正式候选／上游内容与补丁等价为 not-run，来源自主、runtime 与模型各自权利、golden／词表／传递依赖完整归属、实际 target／feature 和平台行为仍 blocked，无经核实可直接实施的替换路线。后续须取得可实施的固定候选及完整归属材料，保留原三份许可；核定 API、Viterbi／UTF-8／最大长度行为、Mac Metal 与 CPU 失败处理、懒加载／idle 生命周期及现有 regex／policy 合同；全部受影响 manifest／lock 配对处理。按实际影响验证 macOS arm64／Intel、Windows、Linux 的编译与有模型推理／输出质量，不以缺模型早退或同号版本替代。App 原生仍须与 AB 协调并走官方队列；不安装／启动 App，不建镜像、不切来源、不改 lock、不删 opf-text／PII，不关闭持续录制、单 writer 或 140 T020／T021 义务。

## T019 rusty-tesseract 固定内容、路径补丁与外部 OCR 供给离线取证（2026-12-04）

**只读取证，不是 Task 完成**：被核对产品树为 `afb598cc9ada369ec639f167b1d17b76de756dc6`。本轮只补四份规格，未改产品源码、manifest、lock 或第三方 checkout，未联网取得候选或外部 OCR 制品，未运行 Cargo、第三方脚本、App 或真实 Tesseract，也未访问用户录制数据。T019 保持 `[ ]`，FR-010 保持 `partial`；wrapper 内容、外部引擎／语言数据与实际平台行为分别记证，不能由 MIT 文件或静态断言推导整条 OCR 供给已通过。

### 消费声明与六份独立 lock

唯一直接声明位于 `crates/screenpipe-screen/Cargo.toml` 的通用 dependencies：`rusty-tesseract = { git = "https://github.com/screenpipe/rusty-tesseract.git", rev = "08346c1de08d122c7121425abc79081c30dbf778" }`，没有 optional、features 或 default-features 字段；不是 Linux 专用依赖。固定 wrapper 自身无 `[features]` 表，不应写成已关闭其默认 features。engine、App 直接依赖 screen；SDK 经 recorder-core → screen 消费，SDK example 经 screenpipe-tauri → recorder-core 消费，不能因 SDK manifest 没有 rusty-tesseract 字样判为无消费链。

| lock | rusty-tesseract 记录 | 消费者／边界 |
|---|---|---|
| 根 `Cargo.lock` | 1.1.10，同固定 Git source、无 checksum | 唯一直接消费者 screenpipe-screen 0.4.58 |
| `apps/screenpipe-app-tauri/src-tauri/Cargo.lock` | 同上 | 唯一直接消费者同上；image 边带 0.25.10 消歧后缀 |
| `packages/sdk/Cargo.lock` | 同上 | 经 recorder 消费，唯一直接消费者仍为 screenpipe-screen |
| `packages/sdk/examples/tauri-app/src-tauri/Cargo.lock` | 同上 | 经 SDK plugin／recorder 消费，不能省略此独立 lock |
| `packages/sdk/tauri/rust/Cargo.lock` | 无 rusty-tesseract／screenpipe-screen／screenpipe-recorder | 陈旧 plugin lock，不代表当前 manifest 无传递消费；本轮不刷新 |
| `apps/screenpipe-app-tauri/src-tauri/livetext-stress/Cargo.lock` | 无上述三包 | 独立无依赖测试包，不是 OCR 消费入口 |

四份相关 lock 的 source 均精确为 `git+https://github.com/screenpipe/rusty-tesseract.git?rev=08346c1de08d122c7121425abc79081c30dbf778#08346c1de08d122c7121425abc79081c30dbf778`。依赖记录为 dirs 5.0.1、image、log、subprocess、substring、tempfile、thiserror 1.0.69、which 6.0.3；只有 App 将 image 写成 image 0.25.10。名称消歧不同不证明源码不同，记录相同也不证明完整传递闭包或当前 target／feature 解析等价。本轮静态枚举全部跟踪 Cargo.toml／Cargo.lock，不把 vendor 示例、target 或 ORT smoke manifest 当成新的产品消费入口，未用 Cargo 验证整套 manifest 可由现有 lock 解析。

### 实际命令与内容身份

从当前 worktree 根只读本机 Cargo Git 对象；脚本与第三方归档／展开目录分离，Python 使用 `-I`：

```bash
git --git-dir=/Users/pis/.cargo/git/db/rusty-tesseract-39a1291505a7b7ec for-each-ref --format='%(refname) %(objectname)'
git --git-dir=/Users/pis/.cargo/git/db/rusty-tesseract-39a1291505a7b7ec log -8 --format='%H %P %s' 08346c1de08d122c7121425abc79081c30dbf778
git --git-dir=/Users/pis/.cargo/git/db/rusty-tesseract-39a1291505a7b7ec diff 2db428d93c4ed5aebdfeda57cfb2856fa94a5aee 08346c1de08d122c7121425abc79081c30dbf778 -- Cargo.toml src/tesseract/command.rs
git --git-dir=/Users/pis/.cargo/git/db/rusty-tesseract-39a1291505a7b7ec diff-tree --no-commit-id --numstat -r 08346c1de08d122c7121425abc79081c30dbf778
git --git-dir=/Users/pis/.cargo/git/db/rusty-tesseract-39a1291505a7b7ec archive --format=tar 08346c1de08d122c7121425abc79081c30dbf778 | shasum -a 256
git ls-files '*Cargo.toml' '*Cargo.lock'
python3 -I target/t019-rusty-evidence-check.py target/t019-rusty-source.yCIVZk/source.tar target/t019-rusty-fixed.FU48vd /Users/pis/.cargo/git/checkouts/rusty-tesseract-39a1291505a7b7ec/08346c1
```

归档 `target/t019-rusty-source.yCIVZk/source.tar` 为 **92,160 B**，SHA-256 `26c4fc96d71f66ac604b420d2bd580ad347ba30bb1447585edaaa66a2f2ea8e3`，与新鲜 Git archive 流的独立摘要一致。`.FU48vd` 为 mktemp 新建空目录；脚本先检查全部条目，拒绝绝对路径、`..`、链接／非普通条目与规范化后重复路径，再以 `xb` 不覆盖地展开。归档、展开树与脚本都在 ignored target 下，不入提交；重复取证须新建空目录，不能覆盖已用证据。

脚本 **exit 0**，末行 `PASS: 固定 archive/checkout、MIT 原文、路径补丁、消费声明及六份 lock、产品失败边界和 Linux 供给源码静态断言；未运行 Cargo、OCR 或下载外部制品`。断言包括 archive 摘要、checkout 排除 `.git`／`.cargo-ok` 后的全量文件／执行位／字节一致、manifest 精确字段及无 features、MIT 版权及保留通知文字、路径补丁与无超时源码标记、产品消费链、六份 lock、产品六个测试属性和平台默认、Linux prebuild／release／AppImage／npm payload 常量。测试属性计数不是收集／通过测试数；源码标记匹配也不证明对应路径在平台上实际执行。

内容树摘要算法同 T015：相对路径统一 `/`，按 UTF-8 字节排序，逐项拼接 `path\t100644或100755\t小写文件SHA256\n` 再求 SHA-256；拒绝非普通文件，目录不计。固定树 **17 文件／68,519 B，全部 100644**，其中 src 子集 10 文件／28,239 B。

| 对象 | bytes | SHA-256 |
|---|---:|---|
| 完整内容树（上述算法） | 68,519 | `07779611167736cbe4211dceb4d12734bb8c2d1375edc9eeac308d0be841c41b` |
| src 子集内容树 | 28,239 | `f616e7423225ec8fad12d79694c90429c669f4ccc2252437104e14c249a14e98` |
| Cargo.toml | 494 | `5d21b9879403d22702412d84ba47c9ecf5d0bdec870129f6855b28e5830675db` |
| LICENSE | 1,069 | `8d390b2f0a708ca02b1ea3083cf23964e677c148987c84f150ef0f04dc1ea474` |
| README.md | 5,671 | `8a4b7289811fb0b24a02919153e379cfd545935e2251c182c3479115b323e000` |
| src/tesseract/command.rs | 6,486 | `412ed86cce211707360363d471a044599d429c16d0d7ec05c8abbc1cee2a105b` |
| src/tesseract/input.rs | 3,397 | `8fe4530d7394865c2163031d8624358107ea85cb239bd246bca5bc6e43ac8658` |
| src/tesseract/output_data.rs | 4,986 | `91ebbca6477d89618a6a4f0e70a3bd0c65f364fd1228266c6d6fa40b025edef8` |

### MIT 原文与正在消费的路径补丁

固定 manifest 声明 MIT、repository 为 `https://github.com/thomasgruebl/rusty-tesseract`，authors 为 thomasgruebl、Icekey；产品消费地址为 screenpipe fork。LICENSE 是完整 MIT 文本，版权 `Copyright (c) 2022 thomasgruebl`，含复制时保留版权与许可通知的要求，原样保留。树中无 NOTICE、Cargo.lock、build.rs、Tesseract 二进制或 traineddata；无 NOTICE 本身不判为违规。README 的“Partly based on” pytesseract 是归属核查线索，不因一个 MIT 文件就称补丁、测试图片与全部传递依赖的权利材料已齐备，也不将 wrapper 许可扩展到外部 OCR 制品。

本地只有 `refs/commit/08346c1de08d122c7121425abc79081c30dbf778`，没有 branch／tag；registry 展开目录与 `.crate` 无匹配，仅说明本机没有离线可比制品，不证明远端无正式版本。前史含 image 0.25 升级、get_image_path 公开及上游形态 PR 合并；这些本地祖先不是已核实的正式上游基线或完整 fork 补丁清单。

顶端 `08346c1` 相对直接父 `2db428d93c4ed5aebdfeda57cfb2856fa94a5aee` 是 **2 文件／100+/5-**：Cargo.toml 5+/0-，command.rs 95+/5-；新增 log、which、dirs 依赖和公开 `find_tesseract_path() -> Option<PathBuf>`。父 manifest 已为 1.1.10，版本未变。产品 `tesseract_available()` 直接调用新 API，正式候选若无该 API 或等效发现合同便不能仅换 Git URL／同号 registry 包。

发现顺序为 PATH（which）→ cwd → 当前可执行文件同目录 → macOS `../Resources`／Linux `lib` → `$HOME/.local/bin`。Windows 名为 tesseract.exe，其余为 tesseract；cwd 检查 is_file＋exists，后续路径主要只查 exists，不是执行位、签名、内容摘要或可信供给验证。`get_tesseract_command()` 将旧字面量启动改为 `find_tesseract_path().unwrap()`，缺路径会 panic；非 UTF-8 stdout／stderr 也会 unwrap。子进程管道输出并调用 `wait_with_output()`，没有 timeout／kill 合同；Windows 的 CREATE_NO_WINDOW 不改变这些边界。

### 产品失败边界与外部供给差异

产品先把同目录 bundled Tesseract 加入 PATH；无现有 TESSDATA_PREFIX 时才设置 bundled tessdata，否则保留用户值。后续可检查 AppImage 的 APPDIR 与多个系统 tessdata 目录，判据为 eng.traineddata 存在。`OnceLock<bool>` 缓存一次发现结果，缺 binary 告警一次并在 OCR 入口返回 `(空文本, "[]", None)`；同一进程内安装 binary 不使这个 false 自动刷新。发现成功也不证明语言数据可用或引擎身份可信。

用户语言映射后以 `+` 拼接，默认 eng；产品请求 TSV、dpi=600、psm=1、oem=1，wrapper 将动态图像写入 NamedTempFile PNG，再以参数传递文件路径。产品对 image_to_data 使用 catch_unwind，Err／panic 返回空哨兵，正常 TSV 再转换文本、置信度和归一化词框。**catch_unwind 不是超时**，不能中断挂住的子进程；空结果也不等于屏幕无文字、OCR 成功或持续录制已验证。真实平台默认是 macOS AppleNative、Windows WindowsNative、Linux Tesseract，与 enum 派生 Default 标 Tesseract 分开；通用依赖和显式选项仍在，不因默认非 Tesseract 就免除相应平台验证。

| 外部供给消费者 | 当前源码事实 | 本轮未证明 |
|---|---|---|
| Linux App pre_build.js | static binary URL 为 `https://github.com/DanielMYT/tesseract-static/releases/download/tesseract-5.5.0/tesseract`，缓存键 tesseract-static-linux-x64-5.5.0；binary／语言数据都仅设最小 1,000,000 B 门槛。CI 可先复制 apt 语言数据，否则取 `https://github.com/tesseract-ocr/tessdata_fast/raw/main/eng.traineddata`，缓存键 tessdata-fast-eng-v1 | URL tag／缓存键不是实体身份；浮动 main 或 apt 输入不能称同一固定内容，未改下载／缓存逻辑 |
| Linux CLI release 归档 | 同 static binary URL，脚本 SHA-256 `102f39b771904f529fb32f66d746d69bf1cbb11461ebe939c336afbbecabd725`；语言数据为 `https://github.com/tesseract-ocr/tessdata_fast/raw/4.1.0/eng.traineddata`，脚本 SHA-256 `7d4322bd2a7749724879683fc3912cb542f19906c83bcc1a52132556427170b2` | 两项是读取到的校验常量，不是本轮实体重算／下载成功或全部平台适用证据；tag 也不是已核实产出链 |
| Linux App 打包配置 | deb depends 含 tesseract-ocr／libtesseract-dev；AppImage 映射 `/usr/bin/tesseract` 与 `/usr/share/tessdata/eng.traineddata` 到预构建文件 | 没有实际 AppImage／deb 产物，不证明复制、运行与随包声明通过 |
| npm Linux payload validator | 要求 bin/tesseract、bin/tessdata/eng.traineddata 存在、为普通文件、非空，并检查 binary 执行位 | 不是 SHA 或许可校验；本轮未运行 npm 打包／E2E |

App 与 CLI 的语言数据来源、pin 与校验合同不同，不能称同一固定供给。wrapper 的 MIT 不能替代真实 Tesseract binary、traineddata、静态链接库、模型来源与再分发通知；这些制品的原始许可、完整归属和产出链本轮未收齐，分开保留 blocked，不代上游生成许可、不创建镜像或下载替代包。

产品 tesseract.rs 有六个 #[test]：三项 bundled 路径、一项注入发现只初始化一次、两项宿主可用性／panic 安全。后两项可能发现并运行真实 OCR；wrapper 自带测试也含真实引擎调用。**本轮均未收集或运行**，不能把静态属性计数当通过数量，也不能未经授权用宿主二进制／真实数据作夹具。

**结论与解除条件**：固定 wrapper 内容、MIT 原文、路径补丁与消费链已有可重建离线证据；正式 1.1.10 制品／固定候选等价、来源控制、补丁及传递依赖完整归属、外部引擎／语言数据实体与权利、实际 Cargo 解析和三平台 OCR 仍 blocked。后续须取得可实施的固定候选，保留发现 API、PATH／bundled／用户环境变量、语言参数、TSV 与输出合同，配对全部受影响 manifest／lock；分别固定／核验外部 binary 与语言数据及其原始许可／归属。按实际影响在获准隔离环境验证缺 binary、缺语言、非零／非 UTF-8／挂住子进程、正常 OCR 与三平台默认／显式路径，不用空哨兵或 catch_unwind 证明不阻塞录制。涉及 App 原生先与 AB 协调并走官方队列；本轮不装依赖、不启动 App、不切来源、不改 lock、不删 OCR 能力，不关闭持续采集、单 writer 或 140 T020／T021 义务。

## T020 sck-rs 固定内容、许可缺口与采集合同离线取证（2026-12-04）

**只读取证，不是 Task 完成**：被核对产品树为 `d43fe5da5f23efe30dfc9ab609eec3cfcb6cfbf8`，本轮只补四份规格。未改产品源码、manifest、lock 或第三方 checkout；未联网取得正式候选，未运行 Cargo、测试、App、屏幕采集或 TCC 授权。T020 保持 `[ ]`，FR-010 保持 `partial`；不以 cidre 自身的 MIT 文本补造 sck-rs 缺失的许可正文。

### 固定来源、内容身份与实际命令

产品唯一直接声明是 `crates/screenpipe-screen/Cargo.toml:89–93` 的 macOS target：sck-rs 使用 `https://github.com/screenpipe/sck-rs`、rev `62d79abed212015eb9beaa03138002807f61f59a`，未指定 features／default-features。固定包为 0.1.0，manifest repository 却指向 `https://github.com/louis030195/sck-rs`。本机 Git db 只有该固定点与 `8f0c74ef35737463c9c05fcdff375633dc143788` 两个 commit ref，无 branch／tag；本机 registry 展开与归档缓存无 0.1.0 可比制品。这只描述本机证据，不证明远端没有正式版本或候选。

从本 worktree 根执行，读取已有 Cargo Git 对象和缓存，不执行第三方代码：

```bash
git --git-dir=/Users/pis/.cargo/git/db/sck-rs-5a1fc25c2f6b7be7 for-each-ref --format='%(refname) %(objectname)'
git --git-dir=/Users/pis/.cargo/git/db/sck-rs-5a1fc25c2f6b7be7 archive --format=tar 62d79abed212015eb9beaa03138002807f61f59a | shasum -a 256
git --git-dir=/Users/pis/.cargo/git/db/sck-rs-5a1fc25c2f6b7be7 diff --stat 8f0c74ef35737463c9c05fcdff375633dc143788 62d79abed212015eb9beaa03138002807f61f59a
python3 -I target/t020-sck-evidence-check.py target/t020-sck-archive.q5NMhB/source.tar target/t020-sck-fixed.ZFk2b2 /Users/pis/.cargo/git/checkouts/sck-rs-5a1fc25c2f6b7be7/62d79ab /Users/pis/.cargo/git/checkouts/cidre-2c979cd9b38fdb3d/9c20f5e
mktemp -d target/t020-sck-fixed.XXXXXX
python3 -I target/t020-sck-evidence-check.py target/t020-sck-archive.q5NMhB/source.tar target/t020-sck-fixed.Qyc4aW /Users/pis/.cargo/git/checkouts/sck-rs-5a1fc25c2f6b7be7/62d79ab /Users/pis/.cargo/git/checkouts/cidre-2c979cd9b38fdb3d/9c20f5e
```

首次脚本 exit 1：archive／checkout 已全量匹配，但取证脚本把源码中的 `std::time::Duration` 误写成短名匹配。随后按实际源码修正该 marker，并按 lock 原文修正依赖消歧串不含 `#commit` 的格式；没有修改第三方或产品文件。新建的第二个独立空目录为 `target/t020-sck-fixed.Qyc4aW`，最终脚本 **exit 0**；末行明确是静态断言，不是 Cargo／平台测试。两次均先检查归档所有条目，拒绝绝对路径、`..`、链接、非普通条目及规范化后重复路径，再用 `xb` 写入，不覆盖已展开目录。脚本、归档与展开树均在 ignored `target/`，不进入本次文档提交；重跑须新建空目录。

内容树摘要沿用 T015–T019：非目录条目必须为普通文件，相对路径统一 `/`，按 UTF-8 字节排序；任一执行位非零记 100755，否则 100644；每项生成 `path\tmode\t小写文件SHA256\n`，对完整 UTF-8 串再求 SHA-256。checkout 比较只排除 `.git` 与 `.cargo-ok`。该摘要是静态内容身份，不是签名、可信构建或分发授权证明。

| 对象 | 数量／大小 | SHA-256 |
|---|---:|---|
| 固定 Git archive | 194,560 B | `55503cc6de2185d7241c9a97b2052a84036b40b18e4a29490a7018853104c401` |
| archive／两份展开树／checkout 内容树 | 14 文件／172,944 B，全部 100644 | `ac7a61c5ff45beaecf5a01abad088c6334fa54a9de31f9377625d8fbbe67540b` |
| src 子树 | 6 文件／148,084 B | `b57c87770dce49b1643c4c5b63228ccb7b3f58696eceb2699c9f9c306d352c8d` |
| Cargo.toml | 1,594 B | `50fc8791ec3ae00b37894ff9465fc5ce79476d801ac53947031a29c05ba6216d` |
| README.md | 4,564 B | `c338b814c7a9eefdd88dc9c5eb87fc1f2e801c41dc1fcad423dfe934f0d1bb99` |
| src/capture.rs | 82,772 B | `7f06bcabbbac70eda22c7680627edf975e0b84071c3969ab9cb9f3f4c7a7a466` |
| src/monitor.rs | 15,745 B | `d63462557f3c82b993342d0ec93d56bed2622117e6fd45d1491a45f29aca2f0d` |
| src/stream_manager.rs | 34,782 B | `79034ca4409dafdef5827e7832bd4621d3d21a7282ff95f531871acf54adfcf8` |
| tests/stream_manager_live.rs | 6,453 B | `9a01bb05c40552c1da6493644f099ce206c27af4d66038403e7e3d984a4a0911` |

固定树 **无 LICENSE／NOTICE**，也无 Cargo.lock／build.rs。manifest 的 `license = "MIT"` 与 README 的 `## License` 下单行 MIT 都只是可读声明；未取得完整许可正文、补丁归属与来源关系，不能据此解除权利门禁，也不据缺文件直接作侵权结论。不得代上游生成第三方 LICENSE 或用仓库根许可覆盖。

### 六份 lock、独立 cidre 与 feature 边界

| lock／消费者 | 静态记录 | 不能据此推出 |
|---|---|---|
| 根 Cargo.lock、App src-tauri/Cargo.lock、packages/sdk/Cargo.lock、SDK example src-tauri/Cargo.lock | 四份均 sck-rs 0.1.0、同一完整 Git rev、无 checksum；lock 内唯一直接消费者 screenpipe-screen 0.4.58。依赖名为 cidre 0.16.1（9c20f5ee 的 Git source 消歧）、image、once_cell、thiserror 1.0.69、tokio、tracing；App 的 image 写成 image 0.25.10 | Git lock 无 checksum 是记录格式，不是内容校验；相同 sck 条目不证明整个图或当前 manifest 已解析 |
| packages/sdk/tauri/rust/Cargo.lock | 无 sck-rs／screenpipe-screen／screenpipe-recorder；screenpipe-tauri 仍 0.2.0，而当前 manifest 为 0.4.3 并依赖 recorder | 陈旧 plugin lock 不能证明当前 SDK 不消费；实际 manifest 链是 SDK／plugin → recorder → screen 的 macOS target |
| App src-tauri/livetext-stress/Cargo.lock | 仅 livetext-stress 一个包，manifest 无 Rust dependencies，另用 build.rs 编译 Swift 桥 | 与陈旧 plugin lock 分开；不是漏记同一条 sck 链 |

固定 sck-rs 的 `[features] default=[]`；其 cidre 声明固定 `9c20f5ee5abaad4598843a33e13d6e48822d1f30`，显式请求 sc／cg／cv／cm／dispatch／blocks／async，**未关闭 cidre 默认 features**。该 cidre 0.16.1 的 default=[full]，full 还包含 private、其他 framework 与平台版本 features；不能把七项显式请求写成完整启用面。实际 target／feature 合并本轮未运行。

| lock | cidre 并存情况与相关消费者 |
|---|---|
| 根／App | 0.16.1 的 `9c20f5ee` 仅由 sck-rs 引入；产品 screen／a11y／audio／engine 与 vendor cpal 使用另一独立 source `8d0f7307d201d75328ed82ea0d4ca7bb0a649716` |
| SDK | 另有 cpal 引入的 0.15.1、无 rev source 固定到 `7049fbfbb92a5b3ed034d3c3162e2fccf3dd5f3e`；screen／a11y 为 `8d0f730`，sck-rs 为 `9c20f5ee` |
| SDK example | 共四个 cidre source：0.15.1 的 `8481f3f0dc7dd39bb5be80d9424bfac0cad3801a` 带 rev／无 rev 两项，0.16.1 的 `8d0f730` 与 `9c20f5ee`；其中 screen→0.15.1 的边与当前 screen manifest 的 8d0f730 不符，不能称当前解析通过 |

`9c20f5ee` checkout 的 cidre/Cargo.toml 为 7,977 B、SHA-256 `77aad3d0462d489c098fb9b4e568aaa013bbff874ac1a476633641c290be8d25`；cidre/src/os.rs 为 4,539 B、SHA-256 `be261bea897b3b970d8cad8e63640308aa28061f488a3fd5b79cb07b5d37bf53`。其中 Status::result 显式按 is_ok 返回 Ok／Err(Error::new_unchecked(self.0))，不是 T015 两个旧 pin 的 transmute 实现；只核对了这个函数，不能扩大成完整安全评估。其 LICENSE.txt 为 MIT、版权 Yury Korolev，1,063 B、SHA-256 `38a33dd61996a909925be7f8d1edd217d1113b11297613bbf9f5719cd1547059`；**cidre 的 MIT 不能补齐 sck-rs 权利链**。以上是本机 cidre checkout 的定点读取，未对 cidre 全树独立做 archive 等价取证。

### 本地补丁与正在消费的采集合同

顶端相对父 `5acb1acebe7ac49bc6abf4285fc086a6a1006a4e` 为 **2 文件／86+/38-**：README 13+/0-、monitor.rs 73+/38-。`collect_available_monitors` 跳过 mode 暂时不可用的显示器，保留健康显示器，全部不可用才返回 no_monitors；不把未知 mode 当 1x scale。两本地 ref（8f0c74e→62d79ab）之间七提交、7 文件／969+/396-，含 BGRA 转换、callback 等待取消、idle liveness、async 枚举、fresh／排除、Retina 与顶端发现修复。更早本地历史还有 wedge／并发／背压修复；这些范围不是已核实的 fork／正式上游边界，不能以同为 0.1.0 直接换源。

| 合同 | 固定库与产品源码安排 | 本轮证据边界 |
|---|---|---|
| 显示器发现／尺寸 | 产品 monitor/macos.rs 用 Monitor::all_async，经可取消 future 等待；Monitor 的稳定 ID、logical_width／height 与 x／y 用于桌面布局，raw_width／height 为 backing pixels，用于采集／HD。固定库 all_async 内使用 autorelease pool，产品逐次捕获也包 ar_pool | macOS 热插拔、旋转、Retina／多屏、AppKit 主线程 run loop 与内存释放未验；不能以阻塞 all() 替代可取消入口 |
| fresh／排除 | 产品分派 capture_image、scaled、excluding、scaled_excluding 与 fresh_scaled_excluding；非空排除时禁止 CoreGraphics 回退。固定库排除集合改变会创建新 stream／空 buffer，避免旧 filter 帧被重新标记；公开 capture_monitor_persistent 的注释仍称原地更新 filter，与实现不符，以已读实现为准，不改第三方注释 | 未证明实际像素排除、焦点后新帧、权限拒绝或 fail-closed 运行通过；不得降级为后处理裁剪或忽略排除 |
| callback 存活／释放 | latch frame_seq 在取 image buffer 前递增，静态画面 idle callback 也算存活；产品将它用于卡死检测。stop_all／invalidate、typed ProcessStatus::Exhausted 被生命周期／健康路径使用，后者只告警、不触发 App 自行退出；legacy 与 privacy stream 的失效路径分开 | 超时与释放代码不证明真机无卡死／无泄漏；不能把健康状态换成字符串匹配或删除生命周期 API |
| HD 录像 | start_hd_capture 返回独立 HdCaptureStream＋RGBA receiver，与截图流分开；fps clamp 到 1–60，channel 深度 1，满时在像素转换前放弃新帧；Drop 发起异步 stop，pending stop 上限 8 | 未验并存、画质／帧率、背压、DRM／暂停释放或持续录制资源 |
| legacy Window | 产品 capture_screenshot_by_window.rs 仍编译 Window／XCapError 路径，当前 event-driven 主采集不调用旧 capture_windows 链。排除 ID 改由 CGWindowList 获取，源码明确避免 Intel macOS 15 的 Window::all null-title 崩溃风险 | “legacy-only”不等于可删或已验证安全；候选必须核定保留 API／错误文本，不把排除枚举改回 Window::all |
| consent | consent.rs 依赖 SCStreamErrorDomain Code=-NNNN 等错误形状作权限／失败 backoff，产品 capture 排除路径保留该门禁 | 不把错误格式变化当纯文案；OS 授权仍是独立门禁，不请求、重置或绕过真实权限 |

### 超时与测试不等于平台通过

固定库同步 worker：普通 live 上限 6，wedged 达 4 后关门，60 秒允许单探针；leaked worker 到 32 拒绝新工作。recv_timeout 不能杀死 OS 调用，迟到返回才回收对应计数。ShareableContent 单次同步 fetch 外层 5 秒、callback 等待 4 秒；空显示器另有 200／500／1000／2000／3000 ms 重试和最终 fetch，**5 秒不是完整枚举总上限**。monitor sync／fresh 外层为 60 秒，screenshot callback 8 秒；stream-start worker 10 秒、内层 callback 9 秒，首帧等待 3 秒。

产品另外给 SCK capture 12 秒、CG fallback 2 秒、async SCK 枚举 15 秒、xcap 枚举 3 秒；serializer 排队和实际执行各有等待预算，不能把单段时限写成端到端总上限。capture permit 留在 blocking 闭包内，放弃 JoinHandle 不取消 OS 调用，卡住调用继续占 worker；这是限制累积，不是恢复／无泄漏证明。实际权限、持续采集写入、时延与资源观测均未做。

脚本只打印源码 #[test] 属性数，不是已收集／通过的测试数。Monitor／Window／lib 测试及 examples 可能调用真实发现／采集；tests/stream_manager_live.rs 的 `invalidate_and_peek_stay_responsive_under_real_sck_churn` 明确 ignore，要求屏幕录制权限和真实显示器，其 250 ms 控制延迟是断言门槛，不是实测结果。**本轮均未收集或运行**，不以宿主已有权限自动授权测试。

**结论与解除条件**：固定 sck-rs 内容身份、缺许可正文事实、独立 cidre 与产品调用边界已有离线证据；正式候选／补丁等价、来源控制、完整许可及逐补丁／传递依赖归属、实际 Cargo target／feature、macOS 权限／热插拔／采集恢复／资源／持续运行仍 blocked。需取得固定可实施候选及原始权利材料，保留异步取消、显示器身份／物理与逻辑尺寸、fresh／OS 排除、idle liveness、typed 健康状态、HD／停止与错误文本合同；配对所有受影响 manifest／lock，单列处理 SDK 旧 cidre 与陈旧 lock，不以统一版本号或删采集能力替代。获准后按 docs/TESTING.md 的显示器、窗口／焦点、损坏像素缓冲与相关原生场景验收；App 原生先与 AB 协调并走官方队列。未获准不启动 App、不采集真实屏幕、不改权限；本轮不建镜像、不切来源、不改 lock，不关闭录制优先、单 writer 或 140 T020／T021 义务。

## T021 tauri-helper 固定内容、命令收集与绑定门禁离线取证（2026-12-04）

**只读取证，不是 Task 完成**：被核对产品树为 `4fc287beb97e3475bc2917c8c8c0e393c1587a04`，本轮只补四份规格。未改产品源码、manifest、lock 或第三方 checkout；未联网取得正式候选，未运行 Cargo、宏、bindings、原生 build、App 或安装。T021 保持 `[ ]`，FR-010 保持 `partial`；不因固定版本号或静态断言声称上游等价、绑定无漂移或平台构建通过。

### 固定来源、归档与许可

产品两处直接声明位于 `apps/screenpipe-app-tauri/src-tauri/Cargo.toml` 的 `[dependencies]` 与 `[build-dependencies]`，均为 `https://github.com/screenpipe/tauri-helper` 的 rev `e25ff1d2c5026189305a0251a1e06788efe1d2b3`，没有 target 门控或显式 features。固定 checkout 为 `/Users/pis/.cargo/git/checkouts/tauri-helper-0ebdce9f0bd3cab7/e25ff1d`；对应 Git db `/Users/pis/.cargo/git/db/tauri-helper-0ebdce9f0bd3cab7` 只有一个 `refs/commit/e25ff1d2c5026189305a0251a1e06788efe1d2b3`，无 branch／tag；本机 registry 无 `tauri-helper`、`tauri_helper_core`、`tauri_helper_macros` 三包 0.2.1／0.1.4 可比缓存。这只描述本机证据，不证明远端不存在正式制品或候选。

固定树包含 11 个 blob，全部 `100644`，总计 41,470 B：`.gitignore`、根 `Cargo.toml`／`Cargo.lock`／`README.md`／`LICENSE`，以及 `local-crates/tauri_helper_core` 的 manifest 与两份源码、`local-crates/tauri_helper_macros` 的 manifest 与源码、根 `src/lib.rs`。无 NOTICE、build.rs 或 vendor。安全归档摘要为 61,440 B、SHA-256 `5754d932bf8bdb8ffffb52ea77022636d5d85285d01c16308e2326d3a6873bdf`；新鲜 `git archive` 流与落盘归档摘要相同，展开后与 checkout 文件名、字节和执行位全量一致。内容树摘要为 `3ba3ba4e6b2cf228e8bfb9dfeb1aa0b3995601349074fcb87fb93063ef5bfc1a`，Rust 子树 4 文件／25,278 B、SHA-256 `127170771d1852cf48686f1ff1a202958ca5c8fa60a87be10003036d5556a301`。

LICENSE 是标准 MIT 原文，1,064 B、SHA-256 `6a89271ae49a9fce933bac036e55fa633422708b37bbc48fa1b561be7411e493`，版权行 `Copyright (c) 2025 RiadYan`。根包为 `tauri-helper 0.2.1`，两个 local crate 为 `tauri_helper_core 0.2.1` 与 `tauri_helper_macros 0.1.4`；三份 manifest 均声明 MIT 并指向 `https://github.com/RiadYan/tauri-helper`，根 `default=[]`、另有可选 `tracing` 转发。LICENSE 与 manifest 是固定 checkout 可读的权利材料，不等于逐补丁、传递依赖或再分发归属已核定。

### 三包 lock、补丁与产品消费

App `src-tauri/Cargo.lock` 是六份跟踪产品 lock 中唯一同时包含三包的当前消费证据：三包均为对应版本、同一 Git rev、无 checksum；`tauri-helper` 的直接消费者为 `screenpipe-app 2.7.151`，core 由根包与 macros 消费，macros 由根包消费。锁内解析到 `syn 2.0.117`、`toml 0.9.12+spec-1.1.0`、`thiserror 2.0.18`，macros 条目仍列 `proc-macro-error`。App manifest 的 `[build-dependencies]` 与 `[dependencies]` 各一处声明，根 `Cargo.toml` 无声明；六份 lock 的包条目、版本与依赖关系由静态断言逐条核对，这不是本轮 Cargo 重解析结果。

固定树自带 `Cargo.lock` 记录 helper 嵌套 workspace 三包及其 registry 依赖；其中 syn 为 2.0.110、thiserror 为 2.0.12，macros 还列 tracing，与 App lock 不同，不能替代消费者解析证据。`packages/sdk/Cargo.lock`、`packages/sdk/examples/tauri-app/src-tauri/Cargo.lock`、`packages/sdk/tauri/rust/Cargo.lock`、App `livetext-stress/Cargo.lock` 与根 `Cargo.lock` 均无 helper 三包；其中 plugin lock 仍是陈旧的 `screenpipe-tauri 0.2.0`，不能推导当前 SDK manifest 的消费图。实际 manifest／lock 解析未运行。

固定 rev 顶端相对父 `17f463dc4f00fa9270161c524c28ec1e89b150dd` 只改 `src/lib.rs`，为 26+/5-：`collect_path_module_files` 同时支持标准 `#[path = "…"]` 的 `Meta::NameValue` 与原 `Meta::List`。产品 `manual_handoff/macos.rs` 两处、`workflows_runtime.rs` 一处 `#[path]` 展示了扫描器支持的标准 name-value 写法；`build.rs` 另有一处同类属性，但不在该 `src/` 扫描入口内。上述四个被引用文件均未命中 `tauri::command`／`specta::specta`／`cfg_attr`，本轮没有证明缺少该补丁会让当前产品漏命令。本地三提交从 `6be6663a` 到固定点累计 8 文件 455+/538-，加入双清单／稳定按函数名排序、compile-error 路径处理并删除 `auto_collect_command`／`TauriHelperOptions.collect_all`；本地历史不是已核实正式上游或 fork 私有边界，同号不可直接换源。

### 命令生成、绑定与未验证边界

固定 helper 的 `generate_command_file` 扫描 workspace member 的 `src/` 与 `#[path]` 文件，读取失败／Rust parse 失败会跳过文件；空 command 集直接返回，可能留下旧的清单文件。它按 `tauri::command` 收集运行 handler，并单独写 `{crate}.txt` 与仅 specta 命令的 `{crate}_specta.txt`，按最后函数名排序。宏侧缺少清单目录时只告警，缺少命令时可展开为空的 `tauri::generate_handler![]`／`tauri_specta::collect_commands![]`；源码扫描不解析 cfg，平台门控命令也会被收集。上述是源码静态边界，不是已经触发的故障。

产品 build.rs 以 `members: Some(vec!["."])` 固定扫描 root app，检查清单存在、包含 `screenpipe_app::config::get_screenpipe_base_dir`、不含 `e2e_`／`get_e2e_` 生产命令，并另外以 52 项 `E2E_COMMANDS` 与 `src/e2e/commands.rs` 的 runtime handler 做相等断言。main.rs 编译期消费 `array_collect_commands!(false)`、debug/test 的 `specta_collect_commands!()` 和运行期 `tauri_collect_commands!()`；非空哨兵只阻止全空，不能证明没有部分漏收集。`specta_bindings.rs` 有字节漂移测试和稳定常量排序，package scripts 把 bindings check／generate 都送入 `scripts/native-build-queue.ts`，但本轮未执行。

离线检查脚本 `target/t021-helper-evidence-check.py` 使用 `python3 -I`，先校验归档全部条目，拒绝绝对路径、`..`、链接、非普通条目和规范化重复路径，再在新空目录以 `xb` 展开；断言归档／checkout 全等、11 文件树、MIT、三包 manifest、根／App／SDK/example／plugin／livetext 六份 lock、产品命令／绑定门禁与源码 markers。脚本、归档与展开树均在 ignored `target/`，不入提交；已用展开目录不覆盖复用，重跑须新建空目录。内容树摘要沿用 T020 的路径／执行位／文件 SHA 聚合口径；Rust 子树覆盖四份 `.rs`，摘要仍保留完整相对路径。这是静态内容身份，不是签名或分发授权证明。实际命令：

```bash
python3 -I target/t021-helper-evidence-check.py target/t021-helper-archive.GP1Or5/source.tar target/t021-helper-fixed.85USnE /Users/pis/.cargo/git/checkouts/tauri-helper-0ebdce9f0bd3cab7/e25ff1d
```

exit 0，末行：`PASS: 固定 archive/checkout、11 文件身份、MIT 原文、三包 manifest/六份产品 lock 与命令生成门禁静态断言；未运行 Cargo、宏、bindings、原生构建或 App，未联网`。文档自检 `python3 -I target/t020-doc-evidence-check.py` exit 0：25 个唯一 Task、T020／T021 各单节且未勾选、FR-010 保持 partial、四份规格内容身份与未验边界一致；`git diff --check` exit 0、无输出。文档自检脚本也在 ignored `target/`，不入提交。

**解除条件**：正式上游／registry 制品等价、完整逐补丁／传递依赖归属、实际 Cargo target／feature、`bindings:check`／`bindings:generate`、官方队列原生 build、跨平台和 App 行为仍 blocked；本轮不切来源、不改 lock、不重生成 `tauri.ts`，不关闭持续采集、单 writer 或 140 T020／T021 义务。

## T022 vad-rs-1 固定内容、许可缺口与音频消费离线取证（2026-12-04）

**只读取证，不是 Task 完成**：被核对产品树为 `c752c80dd2de2bcd502b46e6f5b1663a08515d9d`，本轮只补四份规格。未改产品源码、manifest、lock 或第三方 checkout；未联网取得正式候选或模型，未运行 Cargo、测试、推理、音频采集、原生构建或 App。T022 保持 `[ ]`，FR-010 保持 `partial`；不把 manifest 的 MIT 字段当许可正文，不代上游补造 LICENSE／NOTICE。至此 D4 八项均只有静态检查点，不能据此宣称来源自主、分发权利或平台验收完成。

### 固定来源、内容身份与许可缺口

产品唯一直接声明是 `crates/screenpipe-audio/Cargo.toml:50` 的普通依赖：`vad-rs = { git = "https://github.com/screenpipe/vad-rs-1.git", rev = "260252c122c752c8c2da7e86caff7e706aace025", default-features = false }`，没有 target 门控、显式 features 或重命名；全仓跟踪 manifest 的 patch／replace 未覆盖它。固定包名是 `vad-rs 0.2.0`，不是仓库名 `vad-rs-1`。本机 Git db `/Users/pis/.cargo/git/db/vad-rs-1-1ed0e36ce93ad32d` 只有该点的一个 commit ref，无 branch／tag；checkout 为 `/Users/pis/.cargo/git/checkouts/vad-rs-1-1ed0e36ce93ad32d/260252c`，本机 registry 无 0.2.0 可比展开目录或归档。这只描述本机证据，不证明远端不存在正式版本或等价候选。

固定树有 17 个普通文件、113,546 B，全部 `100644`；包含五份 `src/`、三个直接示例、workspace member `examples/whisper`、两份树内 Cargo.lock、manifest／README 与编辑器配置。无 LICENSE／NOTICE／build.rs，也无 `.onnx`、`.bin` 或其他模型权重。归档、两份独立展开树与 checkout 的文件名、字节和执行位全量一致；比较 checkout 时只排除 `.git` 与 `.cargo-ok`。内容树摘要沿用 T015–T021：相对路径用 `/` 并按 UTF-8 字节排序，任一执行位非零记 `100755`、否则 `100644`，每项拼接 `path\tmode\t小写文件SHA256\n` 后对完整 UTF-8 串求 SHA-256；src 子树保留 `src/` 前缀。这是静态内容身份，不是签名、可信构建或分发授权证明。

| 对象 | 数量／大小 | SHA-256 |
|---|---:|---|
| 固定 Git archive | 133,120 B | `1039ed5f8366f2ee75841c46f6dcbbd5cb2fde6a36f358415af6c73fb76dc539` |
| 完整内容树 | 17 文件／113,546 B | `7abd09fdb2b8f1335b52f6b54c257d55db076024b814d76cc6e515c5a3923a31` |
| src 子树 | 5 文件／7,354 B | `5c5e02d96872fc6bf997f6290af1047961ab1cb6c939b91712d54cd75a78e4f7` |
| Cargo.toml | 707 B | `c9d3f924871dec78d0da9ca687e6ed53b8f87d13acd7e9a87ffe3a5665e87d2b` |
| README.md | 134 B | `24a07c06ab97b34563e4c9dc9aaf780913f306fbc330882937d9b43cfcc7f678` |
| src/session.rs | 701 B | `c6b5e5beb315d821e25880a22e8f85efdd7a7c393bb224d7f41fce942588de23` |
| src/vad.rs | 4,137 B | `df632ce473798b76969c25ddd15cb020d786ec5fded7438e7ff480bd6899d854` |
| src/vad_result.rs | 452 B | `514f9955e3a82b2fd35ee62ecd99309f00ac04d0a5676907e7b31eed71d0ae4c` |
| 根 Cargo.lock（第三方树内） | 43,680 B | `6107227b68a0fabd5c828fc25aa3718e5a8aa7c6d9baa2778539759bb51d4586` |
| examples/whisper/Cargo.lock | 39,836 B | `2b1045c194bbd628f9371b5f8fa38f44eeb673b7e354be768d988f05a4b2ec25` |

manifest 只有 `license = "MIT"` 自述，缺 repository／homepage／authors／license-file；134 B README 仅介绍安装与示例，连 MIT 标记、许可正文和版权行都没有。`src/vad_result.rs:11` 注释指向 `https://github.com/WenqingZong/Silero_VAD/blob/main/src/lib.rs`，只是待核来源线索，不是授权或完整归属证明。模型与 ORT 运行库是独立权利对象，不能由此 manifest 字段覆盖；本轮不新增或改写第三方许可文本。

### manifest、六份产品 lock 与本地补丁

固定 manifest 的 `default=[helpers]`，helpers 关联可选 `ebur128`／`samplerate`，另有 coreml／directml／load-dynamic 向 ort 转发。产品关闭的是 vad-rs 默认 features，不等于关闭其依赖的默认 features：固定库 `ort` 与 `ort-sys` 均用字符串 `=2.0.0-rc.12`、没有 `default-features=false`。产品 audio 另有按平台声明的 ORT features，但不能据此推定完整合并面；本轮未运行 Cargo target／feature 解析。固定 manifest 的注释仍写 rc.10，实际 pin 为 rc.12，原样记录不修第三方文件。

六份跟踪产品 lock 中，只有根 `Cargo.lock` 与 App `src-tauri/Cargo.lock` 含 `vad-rs 0.2.0`：同一 Git source／rev、无 checksum，唯一直接消费者为 `screenpipe-audio 0.4.58`；依赖列表均为 `eyre`、`ndarray 0.17.2`、`ort`、`ort-sys`、`ringbuffer`。SDK 根、SDK Tauri example、SDK plugin 与 App livetext-stress 四份 lock 均无 vad-rs；陈旧 plugin lock 不作当前 manifest 已解析的证明。两份消费 lock 的 ort／ort-sys 都为 registry rc.12，checksum 分别为 `d7de3af33d24a745ffb8fab904b13478438d1cd52868e6f17735ef6e1f8bf133`／`d7b497d21a8b6fbb4b5a544f8fadb77e801a09ae0add9e411d31c6f89e3c1e90`；crate 校验和不等于实际 ORT 二进制校验或许可核定，运行库供给缺口交叉引用 T014，不在本节重算各平台制品。

固定树自带的根 Cargo.lock 仍记录 vad-rs 0.2.0、ORT rc.10、ndarray 0.16.1；`examples/whisper/Cargo.lock` 更旧，记录 vad-rs 0.1.0、ORT rc.5、ndarray 0.16.1。两者都不是当前产品解析证据，且与固定 manifest 的 ORT rc.12 不符。固定 workspace 包含 `examples/whisper`；其 manifest 以 path 引用 vad-rs，并按 macOS／非 macOS 声明 `whisper-rs` 的 `branch = "v1.6.3-beta.0"`，分别启 coreml／vulkan。两份树内 lock 均记录该 branch 的 `bb6e3fa76f26e5ba14bdf8539ee8e1b9bae4db52`；锁定一次的提交不把 branch 声明变为固定来源合同。示例目录的旧 lock 不代表当前 workspace 有效解析结果；这些示例未纳入产品构建、未解析或执行，本轮不刷新任何 lock。

固定顶端相对父 `b14b26ec7093f5398ef6658020259cd7c130ea6c` 为 **3 文件／28+/15-**：Cargo.toml 3+/3-、session.rs 13+/5-、vad.rs 12+/7-，把 ORT rc.10 升为 rc.12、ndarray 0.16.1 改为 0.17，并适配 `Error<T>` 的 Display 错误映射和 `TensorRef::from_array_view` 参数；不含 Cargo.lock。另一个比较基准 `3507ef6263cd938646e842f3f9fe2e548ff01144` 到固定点为 **4 文件／344+/216-**，包括 Cargo.lock 241+/158-、Cargo.toml 6+/4-、session.rs 15+/8-、vad.rs 82+/46-，覆盖 v5/v6 状态／上下文及 ORT 演进，不能与顶端补丁混用。本地祖先含一次 rc.12 升级、回滚、rc.10 再到 rc.12，不是已核实的正式上游／fork 私有边界。对 Git db 不带 rev 的 `git log` 曾因 unborn master 返回 exit 128，随后显式指定 rev 才读到上述历史；不能据该失败说没有历史或补丁。

### 模型、推理与产品故障边界

- **固定库 API**：`Vad::new(model_path, sample_rate)` 接受调用方模型路径，只允许 8 kHz／16 kHz；Session 使用 Level3、intra／inter threads 各 1。状态为 `[2,1,128]`，上下文按 16 kHz／8 kHz 分别为 64／32 样本；输入名为 input／state／sr，输出为 stateN／output，compute 更新状态与尾部上下文，reset 归零。compute 未自行固定输入长度，也没有超时；缺 stateN／output、空输出及 ORT 错误返回 Err。独立 `VadResult::status()` 的 0.5／0.35 阈值不是产品全部判定合同，产品读取 prob 后另做历史判定。
- **独立模型供给**：crate 不内嵌或下载权重，示例注释要求另取 `https://github.com/thewh1teagle/vad-rs/releases/download/v0.1.0/silero_vad.onnx`，whisper 示例还引用 HF main 的 ggml-small.bin；这些都未下载或核定权利。产品 `crates/screenpipe-audio/src/vad/silero.rs:90–165` 另从 `https://github.com/snakers4/silero-vad/raw/master/src/silero_vad/data/silero_vad.onnx` 获取模型，缓存于 `<cache_dir>/screenpipe/vad/silero_vad_v5.onnx`，仅文件名带 v5、URL 仍浮动。路径存在就复用，内存缓存命中后也不重验；下载直接读 response.bytes，没有显式 error_for_status、SHA、尺寸／流式上限或符号链接校验。固定 `.downloading` 名用 create／flush／rename，且清理临时文件发生在 DOWNLOADING 单飞判定之前，另一次调用可能干扰正在写入的下载。rename 不等于内容校验、并发安全或持久化完整性，本轮没有复现该竞争、读取真实缓存或变更此路径。
- **初始化与回退**：`silero.rs:60–81` 用 16 kHz 构建 Vad；`utils/ort_watchdog.rs:32–100` 的 30 秒 watchdog 只限制等待，不能取消卡住的原生线程。`audio_manager/manager.rs:394–405` 在初始化失败／模型未就绪／超时后回退 WebRTC，保存到该 manager；apply_options 不重建 vad_engine，不能按下载函数注释推导生产逐帧重试并自动切回 Silero。App main 的后台预下载也不证明引擎已切回。上述都是源码安排，不是本轮已观测到的失败、恢复或无泄漏保证。
- **产品输入与阈值**：`speaker/prepare_segments.rs:38–94` 按引擎 frame_size 喂连续窗口、仅末窗补零，实际调用 audio_type；Silero 默认窗口 512，WebRTC 为 480。`silero.rs:203–245` 的 CHUNK_SIZE 为 512，直接过长输入会被 resize 截断，不能拿 wrapper 自身代替调用方连续帧合同。产品保留 10 帧历史、至少 3 帧超过阈值；Windows 语音阈值 0.3、其他 0.5、静音 0.35，输出设备临时阈值 0.15、结束后恢复。prepare_segments 按 5 秒窗口最大语音密度与默认最小语音比例 0.02 比较；compute 错误帧走忽略分支，不计为语音，可能影响转写，不能写成错误时音频仍必有文字。
- **采集与后台边界**：VAD 在后台转写路径执行，消费端先持久化音频／DB 再处理；不是采集回调内直接推理。但 `core/run_record_and_transcribe.rs:809–840` 通过有界通道发送音频，等待 30 秒仍失败会丢弃该段；因此后台长期变慢可能造成后续段落在入队前丢失，不能宣称 VAD 永不影响录制写入。未运行持续采集、资源竞争、单 writer 或恢复验收。

### 实际命令、脚本结果与解除条件

从本 worktree 根执行，使用已有本机 Git 对象，不运行第三方代码；归档、展开目录与自己写的脚本相互分离。实际命令包括：

```bash
git --git-dir=/Users/pis/.cargo/git/db/vad-rs-1-1ed0e36ce93ad32d archive --format=tar --output=target/t022-vad-archive.sSNFPP/source.tar 260252c122c752c8c2da7e86caff7e706aace025
git --git-dir=/Users/pis/.cargo/git/db/vad-rs-1-1ed0e36ce93ad32d archive --format=tar 260252c122c752c8c2da7e86caff7e706aace025 | shasum -a 256
python3 -I target/t022-vad-evidence-check.py target/t022-vad-archive.sSNFPP/source.tar target/t022-vad-fixed.xMk3jN /Users/pis/.cargo/git/checkouts/vad-rs-1-1ed0e36ce93ad32d/260252c
mktemp -d target/t022-vad-fixed.XXXXXX
python3 -I target/t022-vad-evidence-check.py target/t022-vad-archive.sSNFPP/source.tar target/t022-vad-fixed.k4vjgj /Users/pis/.cargo/git/checkouts/vad-rs-1-1ed0e36ce93ad32d/260252c
```

落盘归档与独立流摘要相同。首跑 exit 1：归档 SHA、安全展开、checkout 全量比较、两份树内旧 lock、六份产品 lock 已通过，失败发生在后续产品源码 marker 把 `chunk_data.resize(CHUNK_SIZE, 0.0)` 误写成字面值 512。只修取证脚本，保留产品／第三方源码；新建第二个空目录后复跑 **exit 0**，末行：`PASS: 固定 archive/checkout、17 文件身份、许可缺口、manifest/六份产品 lock、旧自带 lock 与 VAD/模型供给源码静态断言；未运行 Cargo、测试、推理、下载、原生构建或 App`。两次均先校验全部归档条目，拒绝绝对路径、`..`、链接、非普通条目及规范化重复路径，再以 `xb` 写入；已用展开目录不覆盖复用，重跑须新建空目录。脚本、归档及展开树均在 ignored `target/`，不入提交；上述 PASS 是静态断言，不是产品测试。

固定库 `.rs` 中未命中 `#[test]`／`#[cfg(test)]`；产品存在 stub／纯线程测试（如 vad_min_speech_ratio_gate_test、vad_frame_continuity_test 的部分夹具及 ort_watchdog），也存在需要真实模型／下载的 accuracy、onnx_model、benchmark 等测试，core_tests 中还有真实设备枚举。本轮均未收集或运行，不能将属性检索结果或源码夹具当通过数。`docs/TESTING.md` §4 与 Windows Silero VAD frame size／speech threshold 精度条目是后续验收依据，本轮未执行其中任何项。

文档自检 `python3 -I target/t020-doc-evidence-check.py` 首次 exit 1，原因是脚本误要求正文包含未使用的“计算”一词；改为匹配实际 API 描述 `compute 未自行固定输入长度` 后 exit 0，输出 `PASS: 25 个唯一 Task；T015–T022 各单节且未勾选；FR-010 保持 partial；四份规格内容身份、许可缺口及未验边界一致`。`git diff --check` exit 0、无输出；`git check-ignore` 确认 T022 脚本、归档及最终展开树被忽略。文档自检脚本也在 ignored `target/`，不入提交；这些检查不替代 Cargo、推理或平台验收。

**解除条件**：取得固定、可实施候选及其正式上游等价／来源控制证据，核定缺失许可正文、逐补丁和传递依赖归属；分别固定并核验模型实体与 ORT 运行库的内容、原始许可及分发材料。保留 v5/v6 输入输出、采样率／窗口／上下文／状态、阈值、错误／回退与采集边界，配对全部受影响 manifest／lock，单列陈旧树内 lock 与示例边界。实际 Cargo target／feature、三平台构建及正常／坏／缺／挂住模型、音频连续帧／精度、设备恢复与持续采集均仍 blocked；在明确获准的隔离环境按音频文档验证，涉及 App 原生先与 AB 约时并走官方队列。不切来源、不改 lock、不下载或推理、不运行音频／App，不用删除 VAD 或降级能力替代，不关闭持续采集、单 writer 或 140 T020／T021 义务。

## T014 图像 PII 模型固定来源与共享校验（2026-12-03）

**未完成 Task 的来源／校验切片**：实现已提交于 `5ea1ab394`；下列历史测试时为 `3a9013297` + 该提交的图像模型／共享 helper 产品与测试差异，提交后另有同 SHA 的定向复测。只实施两种图像模型的固定来源与下载／缓存保护；metallib／ORT 仅静态盘点，未修改其获取或出包代码。T014 保持 `[ ]`，不能用本切片关闭整个资源供给或分发门禁。

### 固定来源与内容身份

| 制品 | 固定 URL | LFS 元数据字节数 | 保留的 SHA-256／版本 |
|---|---|---:|---|
| ONNX | `https://huggingface.co/screenpipe/pii-image-redactor/resolve/fa63646b0e67b216a59fe1cd22c8d9b6447af905/rfdetr_v38.onnx` | 59,870,201 | `0e968657aafcfb2c5d61ece264d5959ddeeec53091171fae226b45ecd3a8a880`；38 |
| MLX | `https://huggingface.co/screenpipe/pii-image-redactor/resolve/7494c46e333daa2df9cda56271c9dd254dfcdd52/rfdetr_v9.safetensors` | 107,334,688 | `6afe6974653a68a2d56efe74c13adfa6b54dd8d0cf43b8eb0603c85e0884b6e6`；9 |

原 SHA 与模型版本未变；默认缓存仍为 `~/.screenpipe/models/rfdetr_v38.onnx`／`rfdetr_v9.safetensors`，调用方的完整自定义 `model_path` 也保留。两个 revision 不能合并：取证时当前 `main`／v38 revision 的 v9 safetensors URL 返回 `404 EntryNotFound`，历史 prune 提交为 `a26d5a9154f251a63d3c962329fecdf3b4a23181`，后续仅恢复 v9 ONNX；历史 revision 仍列出原 safetensors 内容。

**内容门禁为 SHA-only**：`ensure_file(target, url, expected_sha)` 没有 size 参数，表内大小仅作 LFS 元数据记录；本轮未下载两份权重实体重算，也未验证推理。Git blob oid、Xet hash、etag 不替代实体 SHA-256。修复固定 URL 不代表实际模型已经运行或来源自主。

### 已运行命令与结果

从本 worktree 根执行，使用已有工具链／依赖，不 install、不改 lock。所有过滤器先列举再实跑；网络夹具只绑定临时 loopback，缓存使用临时目录。Cargo `--offline` 不等于 OS 级断网。

```bash
export PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH"

cargo test --locked --offline -p screenpipe-redact --lib --features onnx-cpu adapters::rfdetr:: -- --list
cargo test --locked --offline -p screenpipe-redact --lib --features onnx-cpu adapters::rfdetr::
cargo test --locked --offline -p screenpipe-redact --lib --features onnx-cpu adapters::text_model_files::tests -- --list
cargo test --locked --offline -p screenpipe-redact --lib --features onnx-cpu adapters::text_model_files::tests

cargo test --locked --offline -p screenpipe-redact --lib adapters::rfdetr_mlx:: -- --list
cargo test --locked --offline -p screenpipe-redact --lib adapters::rfdetr_mlx::
cargo test --locked --offline -p screenpipe-redact --lib adapters::text_model_files::tests -- --list
cargo test --locked --offline -p screenpipe-redact --lib adapters::text_model_files::tests
cargo test --locked --offline -p screenpipe-redact --lib --features opf-text adapters::text_model_files::tests -- --list
cargo test --locked --offline -p screenpipe-redact --lib --features opf-text adapters::text_model_files::tests

cargo test --locked --offline -p screenpipe-redact --lib --features onnx-cpu,opf-text -- --list
cargo test --locked --offline -p screenpipe-redact --lib --features onnx-cpu,opf-text

rustfmt --edition 2021 --config skip_children=true --check \
  crates/screenpipe-redact/src/adapters/mod.rs \
  crates/screenpipe-redact/src/adapters/rfdetr.rs \
  crates/screenpipe-redact/src/adapters/rfdetr_mlx.rs \
  crates/screenpipe-redact/src/adapters/text_model_files.rs
```

| 过滤器／feature | 收集数 | 实跑结果 | 证据 |
|---|---:|---|---|
| `adapters::rfdetr::`／`onnx-cpu` | 9 | 9 passed／215 filtered | `blq42ficb`，exit 0 |
| 共享 helper／`onnx-cpu` | 12 | 12 passed／212 filtered | 同上，exit 0 |
| `adapters::rfdetr_mlx::`／默认无 feature | 4 | 4 passed／210 filtered | `bfa4y1yu3`，exit 0；仅配置／stub，不是 `mlx-mac` 编译或推理 |
| 共享 helper／默认无 feature | 12 | 12 passed／202 filtered | 同上，exit 0 |
| 共享 helper／`opf-text` | 12 | 12 passed／205 filtered | 同上，exit 0 |
| lib／`onnx-cpu,opf-text` | 227 | **227 passed／0 failed／0 ignored／0 filtered，19.38s** | `bc48ns6mr`，exit 0；该组合下 redact lib 全量，非 workspace／App／真实模型验收 |

两条固定来源红测先实跑为 **0 passed／2 failed／218 filtered，exit 101**（`bq7hqnff2`），原因是旧 `resolve/main` 与固定 revision 不符；pin 后通过。共享合同新增“自定义目标名与远端名分离”“非法摘要不创建父目录”“整组清单任何 IO 前校验”，原有坏下载、IO 错误、链接、取消、好缓存零请求与保留 mtime 等回归继续通过。旧图像单测会尝试真实 HF 下载且容忍网络结果，已替换为确定性目录目标拒绝测试；不再把它当真实下载证据。上述四文件 rustfmt check exit 0；未整文件格式化 engine，既有格式债／`model_labels`／Cargo 许可字段告警未处理。

### 提交后定向复测

被测产品树为 `5ea1ab394f8cc58cac602cd81355ea8f7c49d3c4`。提交后在同一 worktree、同一 1.94.0 工具链执行下列命令（`bflwe13ei`，exit 0），先列举再实跑；没有重跑上述组合 lib 全量，也没有增加真实模型或原生平台证据：

```bash
export PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH"
cargo test --locked --offline -p screenpipe-redact --lib --features onnx-cpu adapters::rfdetr:: -- --list
cargo test --locked --offline -p screenpipe-redact --lib --features onnx-cpu adapters::rfdetr::
cargo test --locked --offline -p screenpipe-redact --lib --features onnx-cpu adapters::text_model_files::tests -- --list
cargo test --locked --offline -p screenpipe-redact --lib --features onnx-cpu adapters::text_model_files::tests
```

图像适配器收集 9 项，实跑 **9 passed／0 failed／215 filtered，0.04s**；共享下载器收集 12 项，实跑 **12 passed／0 failed／212 filtered，0.02s**。这只确认已提交代码的定向回归，T014 仍未完成。

### 行为变化与限制

1. 图像配置复用私有 `text_model_files::ensure_file`，没有新增下载框架、依赖或公开配置字段。远端文件名不决定缓存名，`.onnx`／`.safetensors` 自定义完整目标均由 loopback 合同覆盖；文本 `ensure_files` 保留整组文件名／摘要在任何 IO 前的校验，再逐项委托。
2. 与 T013 提交时不同，**现在先校验缓存，再在未命中时建父目录**；正确缓存不请求网络、不替换字节或 mtime。目录／链接／stat、open、read 错误直接拒绝，不降级为摘要不符后重下。
3. 删除图像侧两套整文件读取／下载与固定名 partial 清理。缓存哈希在 `spawn_blocking` 中以 64 KiB 缓冲处理，下载按 chunk 写入并计算摘要；同目录随机独占临时文件校验后才 rename。失败／取消只回收本次文件，保留目标与旧 partial；强杀／崩溃残留不自动清理。坏响应仍可能消耗带宽和磁盘空间，不宣称零资源竞争。
4. 下载完成后再查最终目标；协调测试中若已有正确内容则保留其 mtime。**没有跨进程锁，不是整组模型事务**；并发可重复下载，检查至打开／rename 仍有竞态，不声称防御控制本机文件系统的攻击者。Windows 文件替换／取消行为未原生验证。
5. 桌面 `server_core.rs` 图像装配继续在后台调用 ONNX `load_or_download`；engine 默认 ONNX，仅编入 MLX 且存在 `SCREENPIPE_ENABLE_EXPERIMENTAL_RFDETR_MLX` 时尝试 MLX。MLX 保留 macOS 26+ 守卫，不适用系统在模型磁盘 IO 前返回 `Unavailable`；失败沿用 ONNX 回退，两者获取失败只告警、不启动图像 worker，不新增录制启动等待。engine 提示中的旧 `rfdetr_v9.onnx` 已修为实际 `rfdetr_v38.onnx`。
6. 不改图像阈值、整帧／tiling、worker、SQLite writer 或 `ReleasePolicy`。不启动图像 worker不等于脱敏完成；protected reads 仍受 `privacy_pending`／`privacy_surface_unavailable` 约束，不用放宽释放绕过缺模型。直接 `load` 的既有入口没有因此获得 `ensure_model_present` 的校验保证；配置与几何测试也不证明真实图像检出率。

### 许可与分发门禁

按两个固定 revision 分开取证，不能把当前 NOTICE 套用于历史模型：

| 声明文件 | bytes | SHA-256 | 内容与缺口 |
|---|---:|---|---|
| 两 revision 的 `LICENSE` | 3,748 | `bc60b2a0a6b1ef4947d09063e64b35525d3e6dc96267c569fa551149bc623e63` | CC BY-NC 4.0，声称 OPF 衍生作；引用的 `LICENSE.upstream-apache2.txt` 在两 revision 根目录均缺失 |
| v38 revision `NOTICE` | 638 | `3714dd287ac47298069c1d178838b050792e747723eacf8cd301726313f43cb0` | RF-DETR／Roboflow Apache-2.0 归属，与 LICENSE 的 OPF 来源声明不一致 |
| v9 历史 revision `NOTICE` | 2,161 | `40bf9907de1f45a24fef1af727e61a35faf295a45d86d97c67ddabd7d8b17ced` | 实际为 OPF 文本微调声明，含 12 类文本标签、tokenizer／预训练权重、`ai4privacy/pii-masking-300k` 与上下文长度调整；不是 RF-DETR NOTICE |
| v38 revision `README.md` | 6,150 | `7c7247e993f6d3f6ea102b69f7b79b7d824db0c6e7e793570ba9c3bc2ef5e082` | 图像 RF-DETR 说明不能代替 LICENSE 或解释来源矛盾 |
| v9 历史 revision `README.md` | 12,088 | `de951c2692ce47da37ceaabb1bb8f7834440e06c01d98684c7b8704b0ccab096` | 图像 RF-DETR 说明与该 revision 的 OPF 文本 LICENSE／NOTICE 不符 |

取证仅下载小文本／元数据，临时目录为 `target/t014-image-source.MoVCqZ` 与 `target/t014-mlx-source.h1gEFt`，不入提交。原始上游声明没有改写为 MIT；记录原文摘要不代表已核实完整训练／导出／归属或再分发权利。两模型仍由旧方 HF 托管，可访问性未自主化，许可矛盾未解，分发保持 blocked。

### metallib／ORT：只盘点，未实施固定供给

| 资源／平台 | 静态消费者与实际来源 | 尚缺的合同与证据 |
|---|---|---|
| MLX metallib／macOS arm64 | `scripts/pre_build.js`、App `build.rs`、`release-cli.yml` 从 `https://github.com/screenpipe/screenpipe/releases/download/mlx-metallib-v0.2.0/mlx.metallib` 获取；npm darwin-arm64 也复制。App 仅检查最小 1,000,000 B；Resources 实体与 MacOS 相对链接，Intel 不分发 | 无资产 SHA／产出 commit／构建记录／完整 LICENSE、NOTICE。pre_build 失败会终止构建；build.rs 兜底与 CLI 下载失败仅警告（含 `parakeet-mlx will crash at runtime`）；既有布局测试不证明内容或实际加载安全 |
| ORT／macOS arm64、Linux | `ort`／`ort-sys =2.0.0-rc.12`、`api-24`；`download-binaries`／`copy-dylibs` 用 pyke 1.24.2，dist 表有 SHA。arm64 macOS URL 为 `https://cdn.pyke.io/0/pyke:ort-rs/ms@1.24.2/aarch64-apple-darwin.tar.lzma2`，表内 SHA `612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4` | 未核实际归档／链接／复制产物，不能仅按注释断言静态链接；运行库原始许可／通知与平台 smoke 未齐 |
| ORT／macOS Intel | `load-dynamic`；App build.rs 先 `ORT_DYLIB_PATH`，否则 Homebrew blob `https://ghcr.io/v2/homebrew/core/onnxruntime/blobs/sha256:afe69511a14f1b9351074b0bf9e5de65858d25a6795ab7f228ba78b149079c3d`；CLI／npm 有 dylib 消费 | blob URL 含摘要但第一方未重算下载归档／dylib；环境库任意，仅最小 100,000 B 检查，实际版本未登记。release 获取失败拒绝构建，debug 可能写空 stub；实际运行／随包声明未验 |
| ORT／Windows CI | NuGet ORT DirectML 1.24.2 + DirectML 1.15.4；App／CLI 有 DLL 复制；rc.12 实际读取 `ORT_LIB_LOCATION`／`ORT_PREFER_DYNAMIC_LINK`，不读取 `ORT_STRATEGY` | 版本不代替内容摘要；NuGet 制品／DLL 独立完整性与原始许可、DirectML 声明、真实平台运行未齐 |
| ORT／Windows 本地 audio build | `crates/screenpipe-audio/build.rs` 仍从 Microsoft release 获取 1.22.0，无 checksum | 与 API 24 需求存在漂移风险，未真实复现；本切片未改版本或下载代码 |

`ort`／`ort-sys` crate 的 MIT／Apache 许可不替代 Microsoft 运行库、DirectML 或 metallib 的制品声明；Vulkan 许可也不能覆盖它们。没有下载上述运行库、执行 release workflow 或构建／安装 App，本表不构成三平台打包或推理验证。

### 未执行与解除条件

未执行真实图像权重实体重算、ONNX／MLX 推理／检出效果、`mlx-mac` 编译、App 原生／资源复制、Windows／Linux、持续采集／资源竞争与 `docs/TESTING.md` PII Filter 运行矩阵；没有读取真实录制／配置／密钥，不关闭 140 T020／T021，也不替代 T012 音频 section 4。

解除需分别补齐模型固定 revision 的来源解释、缺失原始声明与适用权利、实体／推理及运行回归；metallib 的可信内容／产出链／许可和失败保护；各平台 ORT 版本／摘要／原始随包声明、兼容性与实际出包。App 原生继续只走官方队列并先协调时段，现有 T009 真实 stage／共享缓存阻塞不能绕过。缺证项逐资源保持 blocked；不禁用 PII、不放宽释放策略，不上传镜像或发布来绕过这些条件。

## T013 文本 PII 模型固定来源与运行期校验（2026-12-03）

**未完成 Task 的来源／校验切片**：实现已提交于 `3a9013297`；下列历史测试时为 `c5e2ca017` + 该提交的文本模型产品／测试差异。公开 config 接口、ONNX→OPF→regex 回退、模型版本与摘要不变；只固定来源并收敛下载／缓存校验。T013 保持 `[ ]`，内容完整性通过不表示许可、分发或实际推理已验收。

### 固定来源与内容身份

- ONNX：`https://huggingface.co/screenpipe/pii-redactor/resolve/5c907008e2a2ad394712496a26819ad28dd44662/v50_distilled6l`。必须保留子路径，仓库根另有不同的 `config.json`。`ONNX_REDACTOR_VERSION = 7` 不变。
- OPF：`https://huggingface.co/screenpipe/pii-text-redactor/resolve/d0a9bdccc59f07df074123ec4266a574e56a6206`，替代可变的 `v6` 分支。`OPF_TEXT_VERSION = 6` 不变。
- `opf-rs` 仍为 `e725ad5e8a89ae46e4cb38022a26e746c37329b6`，macOS `metal` feature 未改；crate 补丁／替代路线归 T018。

| 制品 | 相对文件 | 固定 revision 元数据字节数 | 代码中保留的 SHA-256 |
|---|---|---:|---|
| ONNX | `model_quantized.onnx` | 114,421,202 | `e67efa3a511108b6864db3cb19be37853524e6ed4f0f26cc041ecb822ba12e6e` |
| ONNX | `tokenizer.json` | 17,082,833 | `14c7e8bf7d9b58ca061fcda93bc8d0eedd1a51ffc3af01a1ba1ef54e2154887e` |
| ONNX | `config.json` | 2,169 | `ab11d9f79693e29c0d9f11de185e48d80462e95799030c37bfa08c14379a9244` |
| ONNX | `remap.json` | 1,821,527 | `334df93eb6843ecc7ea0939ab6450df4df203e21d5227bbcb9f7c2af19f98827` |
| OPF | `config.json` | 2,150 | `48cd9b76d5684c445cccd86d2d3cd9887eb0136505f9e1b35c2fd2c5a3707885` |
| OPF | `model.safetensors` | 2,799,004,456 | `247779eb682e267fb44fc14e6f027b4800584c590b30ec748924ecb48d4e1dcd` |

固定 revision 的文件／LFS 元数据与原有摘要清单一致；**未下载全部实体逐字节重算**，大权重的身份取自 HF LFS 元数据。Git blob oid、Xet hash 或 HTTP etag 不能替代实体 SHA-256。表内 size 仅为取证记录，本切片的文本 helper 执行 SHA-256 校验，没有新增独立 size 门禁。首次真实下载仍须核对实体；若期望摘要或服务内容错误，运行期会拒绝提升为最终文件，而不是跳过校验。

### 已运行命令与结果

从本 worktree 根执行，使用已有 Rust 工具链与依赖，不 install、不更改 lock。测试服务只绑定临时 loopback，缓存全部使用临时目录；`--offline` 约束 Cargo 解析，不是 OS 级断网证明。

```bash
export PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH"

cargo test --locked --offline -q -p screenpipe-redact --lib --features onnx-cpu adapters::text_model_files::tests -- --list
cargo test --locked --offline -q -p screenpipe-redact --lib --features onnx-cpu adapters::text_model_files::tests -- --nocapture
cargo test --locked --offline -q -p screenpipe-redact --lib --features onnx-cpu adapters::onnx:: -- --list
cargo test --locked --offline -q -p screenpipe-redact --lib --features onnx-cpu adapters::onnx:: -- --nocapture

cargo test --locked --offline -q -p screenpipe-redact --lib --features opf-text adapters::text_model_files::tests -- --list
cargo test --locked --offline -q -p screenpipe-redact --lib --features opf-text adapters::text_model_files::tests -- --nocapture
cargo test --locked --offline -q -p screenpipe-redact --lib --features opf-text adapters::opf:: -- --list
cargo test --locked --offline -q -p screenpipe-redact --lib --features opf-text adapters::opf:: -- --nocapture

cargo test --locked --offline -p screenpipe-redact --lib --features onnx-cpu,opf-text -- --list
cargo test --locked --offline -p screenpipe-redact --lib --features onnx-cpu,opf-text
```

- `onnx-cpu`：共享合同收集 9 项、9 passed／210 filtered；ONNX 适配器收集 7 项、7 passed／212 filtered。结果来自 `bvlihrx3v`，各命令 exit 0。
- `opf-text`：共享合同收集 9 项、9 passed／203 filtered；OPF 适配器收集 3 项、3 passed／209 filtered。结果来自 `bj40tszcc`，各命令 exit 0。
- 合并 `onnx-cpu,opf-text`：收集 **222 项**，实跑 **222 passed／0 failed／0 ignored／0 filtered out，94.37s，exit 0**（`bxpizjppu`）。这是该 feature 组合下 `screenpipe-redact` **lib 全量**，不是 workspace 全量，不含 `src-tauri` 或真实权重推理。
- 红测先出现共享合同 5 passed／4 failed：占位摘要被接受、符号链接被当作缓存、固定临时文件被误删、下载期间放好的正确文件被替换；两条固定来源测试也先因 `main`／`v6` 失败，修改后均通过。
- 四份 adapter 源文件 `rustfmt --edition 2021 --config skip_children=true --check` 通过。engine bin 的同命令仍 exit 1，仅剩未触及的 imports 与 `.bright_green()` 两处既有格式债；本次日志改动不再报格式差异，没有整文件重排。既有 `model_labels is never used` 与 Cargo 许可字段告警未处理。

### 行为变化与限制

1. ONNX 原 `REPLACE_` 跳过校验的分支已删；所有文件名与 64 位 hex 摘要在任何 IO 前校验，非法清单直接失败。测试中的 `REPLACE_SHA256` 是拒绝夹具，不是生产豁免。
2. OPF 原 `sha256_matches_file(...).unwrap_or(false)` 已删。stat／open／read 错误向上传递，不冒充内容不符并触发覆盖；缺文件才作为未命中处理。目录与符号链接会拒绝，不跟随、不覆盖。T013 提交时先校验清单、执行 `create_dir_all` 再逐文件检查，即使全部命中也保留该幂等目录检查；任一文件出错即中止本次调用。这是该提交的历史行为；T014 已改为先校验缓存、仅未命中时建目录，见上节。
3. 两 adapter 共用私有 `text_model_files::ensure_files`。临时文件为 `.{name}.{32 hex}.partial`，独占 `create_new`；错误或取消只回收本次文件，不扫描或删除旧固定名／他人的残留。进程崩溃或强杀仍可能留下文件，没有新增清理器。
4. 下载按块写入与计算 SHA-256，不把约 2.8 GB OPF 权重整份放进内存；坏响应仍会消耗网络和磁盘 IO 后才拒绝。缓存哈希通过 `spawn_blocking` 使用 64 KiB 缓冲读取，不意味着零 CPU／磁盘竞争。
5. 临时内容校验后再检查最终文件，若此时已有正确内容则保留其字节与 mtime；否则逐文件 rename。**没有跨进程锁，也不是整组模型的事务**；并发可能重复下载，检查至打开／rename 仍有竞态，不能声称抵御控制本机文件系统的攻击者。该保证限于已覆盖的非竞争／协调测试场景。
6. engine 与桌面的生产装配仍走 `load_or_download`，获取失败沿用 ONNX→OPF→regex；模型获取在原后台 worker 中，不新加录制启动等待。`OpfAdapter::load()`／`load_default()` 仍只查目录存在，测试和无人调用的便捷入口可走此路径，本切片未增强这些既有接口；不把生产装配的校验保证泛化为任意调用。
7. engine 日志与两处 Cargo 注释从陈旧 `v45 phase 3` 收敛为实际 `v50_distilled6l`，未改默认 feature 或回退链；`examples/v45_phase3_smoke.rs` 等历史示例命名未重命名。

### 许可与分发门禁

- `pii-redactor` 固定 revision 的 `LICENSE` 为 CC BY-NC 4.0，3,748 B、SHA-256 `bc60b2a0a6b1ef4947d09063e64b35525d3e6dc96267c569fa551149bc623e63`；其文本称基于 OpenAI Privacy Filter 的衍生作，而 README 否认是其微调，不能自行推定二者权利关系已经解释清楚。LICENSE 引用的 `LICENSE.upstream-apache2.txt` 在该 revision 根目录缺失；该 LICENSE 与固定 `opf-rs` checkout 的 LICENSE 字节相同。仓库另有 NOTICE，不能以 README 或根 MIT 取代。
- `pii-text-redactor` 固定 v6 revision 无 README／LICENSE／NOTICE；仓库级 card 为 `cc-by-nc-4.0` 且带 `deprecated`，不把仓库级元数据冒充固定 revision 的完整许可材料。`finetune_summary.json` 记录 privacy_filter 基座，只是来源线索，不证明完整导出／训练／再分发权利链。
- `opf-rs` 原 LICENSE、NOTICE 和 `LICENSE.upstream-apache2.txt` 未改写。engine 的常规依赖开启 `opf-text`，因此默认构建链包含 NC-4.0 crate，生产运行期有获取 NC-4.0 权重的路径；**不据此断言权重已经在安装包里**。代码与模型许可兼容性、归属和商业／再分发条件仍是门禁，用户按 MIT 路线的确认不代替具体权利证据。

### 未执行与解除条件

未执行全部真实文本权重下载／实体重算、ORT／candle 推理、真实持续录制与资源竞争测量、Windows／Linux 和 App 原生验证；`docs/TESTING.md` 的日志 PII scrubbing、phone regex、PII Filter 运行检查及 T012 所继承的音频 section 4 完整矩阵均未由此关闭。没有读取真实配置／录制／凭据，没有安装或重启 App，不代替 140 T020／T021。

关闭对应项须补齐固定 revision 的原始许可／NOTICE／上游声明、解释 README 与 LICENSE 的来源差异、核实代码与权重的适用权利，并补实际实体／推理／平台及受影响运行回归。两个 pin 仍由旧方 HF 仓库提供，删库或不可访问会失败，不回退分支、不自建镜像；内容固定不等于来源自主或长期可用。上述条件未满足前 T013 与对应分发保持 blocked。

## T026 Silero 固定供给与后台恢复（2026-12-05）

**未完成 Task 的产品切片**：测试基线为 `4350c61c8cffd8889fd7eaa6afb7ca20cbd2c918` 加本节列出的 audio 产品／测试差异。固定模型来源、首次缓存／下载校验及 AudioManager 的后台就绪恢复已实施；T026 保持 `[ ]`，不提升整个 FR-009／FR-012 或 SC-004–006，不关闭 T012／T022、140 T020／T021。T022 与 T023 的历史静态结论保留原时点，后续产品变化以本节为准。

### 固定实体与原始许可

- 模型 URL：`https://raw.githubusercontent.com/snakers4/silero-vad/57053ec6ef95ab4704d380e3ff5b98c2f093586c/src/silero_vad/data/silero_vad.onnx`。
- 同提交许可 URL：`https://raw.githubusercontent.com/snakers4/silero-vad/57053ec6ef95ab4704d380e3ff5b98c2f093586c/LICENSE`。
- 固定提交消息为 `v6.3 models`，不是旧缓存文件名暗示的 v5；保留 `silero_vad_v5.onnx` 名称以复用现有缓存位置，不创建无人管理的另一份旧缓存。不同内容的旧文件不作为 ready，固定内容取得并验证前保留原字节，不降级到旧分支来源。

| 对象 | 字节数 | SHA-256 | 固定提交的 Git blob |
|---|---:|---|---|
| `src/silero_vad/data/silero_vad.onnx` | 2,204,103 | `f6f4407b41e05e277e7f5cfd9b9ae957b1dfe763c6076a934734c0b448e09b31` | `f3aa68d990e039c19832edc9c04f79e473bf71b3` |
| `LICENSE` | 1,075 | `2e63e9a38b6e8fc0c7bc37ce174caca1862870856c6daf5697cfb785e925520b` | `0bf5e90cac691b999d4a35044f97167d7bbbf0b9` |

公开实体与固定 Git tree 的 size／blob 已对应，原始 MIT 正文逐字保存到 `crates/screenpipe-audio/models/silero/LICENSE`，版权为 `Copyright (c) 2020-present Silero Team`，不加我方源码 header；模型不入仓，不据此声称权重随包。证据位于忽略目录 `target/t026-silero-supply.pcc1y4b1/` 的 `content-identity.json`、`metadata/`、`model/`、`license/`，清理 target 后不能假定附件仍存在。该模型 MIT 不补齐 vad-rs-1 的代码许可／补丁归属缺口，也不覆盖 ORT 运行库或完整分发审核。

### 运行合同与明确取舍

- `SileroVad` 复用同一 `ModelDownloader` 实例，保留其确定性坏摘要失败态；首次磁盘命中仍在后台核对 size／SHA-256，验证前不返回路径。HTTP 非成功状态、HTML、空响应拒绝；唯一临时文件与好文件不替换沿用共享下载器，失败只清理本次临时文件。记忆化后仅查存在性，不声称抵御运行中外部改写或具备跨进程原子发布锁。
- `ensure_model_downloaded()` 非阻塞；`ensure_model_available()` 从原无限轮询改为每 200ms 查询、最多等待模型就绪 120 秒。`SileroVad::new()` 再用 `spawn_blocking` 构造，既有 ORT 初始化 30 秒 watchdog 保留；120 秒不是模型构建或整个任务的总时限。
- AudioManager 不在录制启动路径等待 `SileroVad::new()`：先构造 WebRTC，后台等待／加载；就绪结果只在完整音频块开始的 `frame_size()` 接收。若第一块开始前已就绪，该块可使用 Silero；否则保持 WebRTC 直到后续块开始，不承诺固定两块内恢复。切换前回放记录的阈值，帧处理中不把 480 窗口换为 512。
- `prepare_segments()` 从取帧长到阈值复位整块持一次 VAD 锁，后续 segmentation／发送在释放锁之后。这样避免并发块混用帧长与输出设备 `0.15` 阈值；代价是同一 manager 的 VAD 分析串行，未做压力／性能测量。`apply_options()` 等 VAD 锁时不持 options 读写锁，保留原 engine build gate。
- 显式 WebRTC／禁用音频不创建恢复加载；有效选择未变复用引擎。切换选择通过替换旧包装器关闭交付通道、abort 等待；包装器释放亦如此。已开始的 `spawn_blocking`／ORT 原生工作不能强制取消，共享下载器独立任务也不随包装器自动终止，不能写成完全无残留任务。
- 包装器加载失败或等待超时后保持 WebRTC，不自行重启加载。重新启用 Silero或重新创建 manager 可发起新的等待，但进程级单例的确定性坏摘要不会因此清零。共享下载器仍有自身重试／后台校验行为，不把该合同误写为所有下载均在 120 秒后停止。

### 红测、编译失败与最终回归

先后执行并留档：`supply-red-run` 为 0 passed／2 failed／2 ignored，揭示浮动源和未校验缓存直接 ready；`recovery-red-run` 为 2 passed／2 failed，揭示没有后台交付及加载工厂未执行；`integration-red1-run` 为 5 passed／2 failed，揭示设置变更仍切入 512 与并发块丢失 `Some(0.15)`。三轮 exit 101，日志与各自输入摘要分别保留，不与最终计数相加。首次 `supply-green1-list` 因传入 `&str` 而 `ModelDownloader::new` 要求 `String` 编译失败，修正为 `.to_string()` 后进入后续验证；不把该失败改写成测试断言失败。

最终使用 Rust `1.94.0`、`--locked --offline`、`CARGO_NET_OFFLINE=true`；命令级前置 `/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin`，移除 `ORT_PREFER_DYNAMIC_LINK`，`ORT_LIB_PATH=/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4`。这只是借用已存在本机库链接，不是 ORT 供给／许可验收。`SCREENPIPE_DATA_DIR` 为每条命令独立的 target 子目录；`SILERO_MODEL_PATH` 显式指向上述 target 内已核验模型副本，不访问真实模型缓存。

运行器将六个 HTTP(S)／ALL proxy 变量指向本次持有但不 listen 的 loopback socket，`NO_PROXY=no_proxy=localhost,127.0.0.1,::1`，**不是 OS 级断网**。共享下载器旧非 ignored 测试含 example.com 启动请求，本轮在该环境守卫下运行，不声称绝无联网尝试。未校验缓存用例只把 HOME／XDG_CACHE_HOME 传给独占子进程，不修改并行父进程环境；该用例验证 not-ready 与旧字节保留，不等于真实下载失败整链验收。

实际命令（每组先列举，后执行；运行器在根 workspace 展开为 `cargo test --locked --offline -q -p screenpipe-audio --lib <filter>`；continuity 展开为 `--test vad_frame_continuity_test`）：

```bash
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py final2-supply-list vad::silero::tests:: --list
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py final2-supply-run vad::silero::tests::
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py final2-recovery-list audio_manager::vad_recovery::tests:: --list
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py final2-recovery-run audio_manager::vad_recovery::tests::
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py final2-vad-list vad:: --list
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py final2-vad-run vad::
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py final2-speaker-list speaker:: --list
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py final2-speaker-run speaker::
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py final2-downloader-list models::download::tests:: --list
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py final2-downloader-run models::download::tests::
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py final2-continuity-list vad_frame_continuity_test --list
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py final2-continuity-run vad_frame_continuity_test
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py final2-compatibility-list t026_fixed_model_runs_16khz_512_sample_inference --ignored --list
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py final2-compatibility-run t026_fixed_model_runs_16khz_512_sample_inference --ignored
```

| 过滤器／目标 | 列举数 | 实跑结果 | 范围 |
|---|---:|---|---|
| `vad::silero::tests::` | 4 | 2 passed／2 ignored，exit 0 | 固定来源、隔离坏缓存不 ready；父测试内另启动隔离子进程，不重复计数 |
| `audio_manager::vad_recovery::tests::` | 7 | 7 passed，exit 0 | 假引擎交付、阈值、非阻塞、包装器释放取消、显式选择、设置变更与并发块 |
| `vad::` | 4 | 2 passed／2 ignored，exit 0 | 本轮与 silero 过滤器重叠，不相加 |
| `speaker::` | 39 | 36 passed／3 ignored，exit 0 | 不运行真实 LFS 模型／音频用例 |
| `models::download::tests::` | 16 | 13 passed／3 ignored，exit 0 | size／SHA、温缓存后台验证、坏字节不提升、好文件不替换、并发单飞及临时文件保留；三支真实下载用例未运行 |
| `--test vad_frame_continuity_test` | 10 | 9 passed／1 ignored，exit 0 | 原生窗口连续覆盖、短语音密度、WebRTC 末帧补零；真实录音用例未运行 |
| 固定模型显式路径推理（`--ignored`） | 1 | 1 passed，exit 0 | 当前 vad-rs 加载真实固定 v6.3，16 kHz／512 零样本连续三帧、reset 后再一帧；概率有限且处于 0–1，仅接口兼容，不是语音精度 |

final1 的 14 份记录对应 `vad_recovery_tests.rs` 修正前字节，仅保留为历史。修正漏报的异步 panic 测试后，以未修改的同一运行器和 `final2-*` 前缀重新执行全部 14 条列表／实跑命令；14 份记录均 exit 0、`sources_unchanged=true`、stderr 无 warning，17 项输入摘要彼此一致且与当前文件字节逐一吻合。`runner_sha256` 全部相同：`e49310a9d2e62b516054bebd70a35653dcdca50464a8ab7f237798b0c1d21027`，运行器未更改。`--list` 本身不证明断言通过。忽略目录中的一次性运行器／日志不是永久项目测试入口，日志清理后仍可按下列 Cargo 展开命令和环境复现。

### 本轮被测输入 SHA-256

| 文件 | SHA-256 |
|---|---|
| `crates/screenpipe-audio/src/vad/mod.rs` | `b5e793754aab945b70a875f5f57f9093090ad6fd8a1814c19d748dd325979313` |
| `crates/screenpipe-audio/src/vad/silero.rs` | `ca8fb0e92cbec9ef4992db32337c2794b5f3af56ea2129b0b290d4d4e01f3ded` |
| `crates/screenpipe-audio/src/vad/silero_tests.rs` | `d85af084a884095f25b2e8b07dfe3e45046c6a469fc8e79b12ee560730c4c664` |
| `crates/screenpipe-audio/src/models/download.rs` | `4d6e88269d79631e20ad1f4be45f53afbe8721c204c9745549d909ebe921dabd` |
| `crates/screenpipe-audio/src/audio_manager/mod.rs` | `ad29480e4c05b01b2cf8a60ecf45dd11fcc23b2425e9bc62327874eca70d9011` |
| `crates/screenpipe-audio/src/audio_manager/manager.rs` | `d342e65047829bf78af800e0ad45e8bbd37460d1790c63b2913c9fc94d672c7a` |
| `crates/screenpipe-audio/src/audio_manager/vad_recovery.rs` | `d00db9a4de1f49bf42e31b508ce72c424853d32bf420f6a8ff5cd0eb701e088c` |
| `crates/screenpipe-audio/src/audio_manager/vad_recovery_tests.rs` | `a7da3688bfbc219936b46a6dcba781d3865fb6ae4c2e0462ae9ce31de9c39132` |
| `crates/screenpipe-audio/src/speaker/prepare_segments.rs` | `473e73b32c6cf8f57a768f540d333bcf0b0ba3c8f34c6416b2d1c77be6a6d09c` |
| `crates/screenpipe-audio/src/speaker/models.rs` | `a261d55a28f5a5cb7c3460cd2b6b03633d882f35aa1ee11de64f76cf48b7b015` |
| `crates/screenpipe-audio/tests/vad_frame_continuity_test.rs` | `c1de77f6533a3261821bda0d2d80824b92acd0b1371b5f52314ed8b120721ae1` |
| `crates/screenpipe-audio/models/silero/LICENSE` | `2e63e9a38b6e8fc0c7bc37ce174caca1862870856c6daf5697cfb785e925520b` |
| `crates/screenpipe-audio/src/utils/ort_watchdog.rs` | `dcf584ef9e775ba77bf517b801f7eeb4f22f1562932e988f0d7c686481cb3f9b` |
| `crates/screenpipe-audio/Cargo.toml` | `45426c0d8b2ddf372c78438b83435bf2a4623787769dcb9a4a3a20056242a42e` |
| `crates/screenpipe-audio/build.rs` | `ffe37cd365b5b651172d60bc7aaeb6fca304db10af57ba3d67fcd50ac8c5844a` |
| `Cargo.toml` | `0f3d4728e065c92b5229a5c2fafaf45b215a0d143e8efcba38abf341b6e1442f` |
| `Cargo.lock` | `096a3bb09b6413f3a76ad324e1d82c5d23bdb85757fc6415bdca2df50fbd2507` |

### 未执行、剩余风险与解除条件

- 未启动／安装 App、未访问真实缓存／录音／配置／凭据，不改 vad-rs、manifest／lock、模型算法或阈值。真实语音精度、持续采集写入／查询、资源竞争、完整 `docs/TESTING.md` §4 与 Windows VAD 精度条目、Windows／Linux 和 Tauri 官方队列原生验收均 not-run。
- manager 最后释放时的直接取消行为尚未由真实 manager 夹具验证；本轮只覆盖包装器释放、设置替换与既有共享生命周期的源码接线，不将它写成端到端通过。未验证网络中断后真实下载到激活的整链，合成通道交付不替代该项。
- 原始切片 `7f342818b` 存在设置取消窗口：`apply_options()` 若在 `reconfigure_vad()` 替换槽位后、`options.write()` 完成前被取消，实际 VAD 与配置快照可能不一致；后续按旧快照提交同值设置会跳过替换。2026-12-06 已由下节有界补修自动化复现并修复；原始 final2 结果不覆盖该修复，不据此宣称整个 `apply_options()` 是事务。
- 原生预下载调用方 `apps/screenpipe-app-tauri/src-tauri/src/main.rs` 仍把首次 not-ready 记录为 `silero vad pre-download failed (will retry)`。首次缓存校验异步后，即使磁盘缓存正确，该路径也可能输出误导性 warn；这是本切片引入的可观测性回归，本轮不改原生调用方、未验证实际日志，后续需区分等待就绪与真正失败。
- 直接调用 `SileroVad::new()` 的冷缓存行为由立即 Err 改为最多等待模型就绪 120 秒后 Err，再构建时仍另有 ORT watchdog；生产 AudioManager 已改为后台等待，但 `onnx_model_test`、`core_tests`、`accuracy_test`、`continuous_recall_stress_test`、benchmark／eval 等直接调用方的本地或 ignored 运行可能增加等待。`create_vad_engine()` 也保留该等待语义；未将这些未运行的调用方记为回归通过。
- 共享下载器三支 ignored 真实下载测试仍有浮动 master 测试输入，本切片未运行或改写它们；不影响上述产品固定 URL，也不把它们算作固定来源验收。ffmpeg／Whisper、speaker 许可与导出链、metallib／ORT、vad-rs 正式候选等价与许可／归属分别开放。
- 关闭 T026 仍需真实语音／持续录制及受影响音频矩阵、直接 manager 生命周期与下载到激活验收、平台和实际分发材料核定。原始 MIT 与固定字节的存在不是完整法律审核；T022 缺许可正文及 T014 ORT 供给门禁不因本切片消失。

### T026 ignored 下载测试固定输入补充

上文 final2 的 17 项输入身份对应提交 `7f342818be1504a138be650fe34e8fa06ec74d18`，表中摘要与当时三支 ignored 测试仍用浮动来源的记录保留不变。本补充是该提交之后的测试输入切片，不改产品下载合同或 T026 勾选状态；不能将新回归与 final2 相加。

- `models/download.rs` 三支 ignored 测试的成功下载路径统一复用 `vad/silero.rs` 的 `MODEL_URL`／`MODEL_SHA256`／`MODEL_SIZE`，传入 `Some((MODEL_SHA256, MODEL_SIZE))`。成功条件从“能下载任意实体”收紧为“固定 v6.3 来源可访问且尺寸／SHA-256 匹配”；并未执行真实下载来证明该条件。
- `integration_retry_logic` 的无效域名、无校验失败输入及整个失败分支逐字保留。三支 `#[ignore]` 均保留、缓存仍为各自 `tempdir`；只有成功输入固定，不宣称重试行为已实测。
- 真实下载用例的尺寸断言改为精确匹配；临时文件断言扫描隔离目录内所有 `.downloading` 后缀，覆盖 UUID 文件名，避免只查旧固定名称而假绿。第二次调用的耗时断言仍只针对已验证路径的记忆化命中，不是首次磁盘校验。
- Silero 三个常量仅改为 `pub(crate)` 供同 crate 测试复用，另有 rustfmt 换行；常量值、产品实现、模型／许可字节、manifest／lock 均不变。`download.rs` 的 `#[cfg(test)]` 之前正文与基线逐字一致。

验证使用前节同一运行器及命令级 Rust 1.94／ORT／代理变量守卫，不安装依赖、不接触真实用户模型缓存。守卫不是 OS 级断网；既有非 ignored 下载器测试仍可能发起 example.com 请求，不能称为零联网尝试。本补充未运行真实固定模型推理或三支真实下载，只执行下列两组非 ignored 回归，另列举 ignored 项：

```bash
python3 -I target/t026-ignored-inputs.fac88uf5/scripts/check-input-contract.py
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py ignored-inputs-downloader-list models::download::tests:: --list
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py ignored-inputs-downloader-run models::download::tests::
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py ignored-inputs-silero-list vad::silero::tests:: --list
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py ignored-inputs-silero-run vad::silero::tests::
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py ignored-inputs-integration-list models::download::tests::integration_ --ignored --list
```

静态输入检查的初次 `contract-red.log` 为 exit 1（尚未开放常量）；`contract-green1.log` 仍为 exit 1，原因是检查器未容纳 rustfmt 的常量换行，不是产品断言失败。随后以同一 Rust 1.94 rustfmt 生成期望文本、继续严格比较后，`contract-green2.log` 为 exit 0，核对固定输入复用、三个 ignore、无效源分支和产品正文未变；该检查是一次性静态断言，不是下载或推理验收。

五份 Cargo 记录均 exit 0、`sources_unchanged=true`、stderr 无 warning，`runner_sha256` 仍为 `e49310a9d2e62b516054bebd70a35653dcdca50464a8ab7f237798b0c1d21027`。下载器先列举 16 项，再实跑 **13 passed／3 ignored**；Silero 先列举 4 项，再实跑 **2 passed／2 ignored**；ignored 集成过滤器只列举 **3 项**，未执行。源码身份在五份记录间一致，17 项中只有下列两项相对 final2 变化，其余 15 项不变；磁盘字节已逐一核对：

| 本补充变化的输入 | SHA-256 |
|---|---|
| `crates/screenpipe-audio/src/models/download.rs` | `40ab1a32cab3e8c56ed16fc6afce36cd2a72bd5a8f78bb1a58cf30483de3848f` |
| `crates/screenpipe-audio/src/vad/silero.rs` | `b31e8351ff2416fe8e3b8327be3a4ae64825b41bc0febe4e626a1b712df313ba` |

一次性基线／静态检查记录位于 `target/t026-ignored-inputs.fac88uf5/`，Cargo 记录使用前节目录的 `logs/ignored-inputs-*`，清理忽略目录后不能假定附件仍在。`rustfmt --check` 与 `git diff --check` 另作提交前检查；不把源码静态断言或测试列举算作真实下载通过。T026 保持 `[ ]`；当时的设置取消窗口由下节后续切片修复，原生预下载误导日志、直接 `new()` 的等待变化及真实语音／持续采集／平台／分发缺证仍按上节保留。

### T026 设置更新取消一致性补修（2026-12-06）

**有界补修，Task 仍未完成**：被测基线为 `7faba2e937ef758e3784eac525b95428b5dcb3f1` 加本节三份 Rust 输入差异；既有模型、许可、manifest／lock 和下载器不变。本节不与 final2 或 ignored 输入补充相加，不覆盖整个 `apply_options()` 的停止、设备旗标、meeting 状态或转写引擎失效等副作用。

- 先添加真实 `AudioManager::apply_options()` 的取消红测。以 `is_disabled: true`、禁用转写且不选系统默认设备构造 manager，再仅向测试私有槽位注入假 VAD 和 `(Silero, false)` 快照；请求方向为 Silero→WebRTC，不启动真实模型或设备。持 VAD 锁时 poll 更新到 Pending，验证 `options.try_write()` 仍成功；随后取消并释放 VAD 锁。另持 options **读锁**，旧代码可以读取快照、释放旧 VAD，却无法写回配置；poll 到 Pending 后丢弃更新 future，要求旧 VAD 未被释放、旧配置仍在。最后放开锁重新提交，要求旧 VAD 恰好释放一次、配置变为 WebRTC、帧长变为 480。
- `cancellation-red1-list` 收集 **1 项**，exit 0；`cancellation-red1-run` 为 **0 passed／1 failed**、exit 101。失败为 `取消不得提前替换旧 VAD`，释放计数实际 1、期望 0；不是编译失败，也不把红测列举算作通过。
- `apply_options()` 保持先取得 engine-build gate，再等待 VAD 锁、最后取得 options 写锁。拿齐两把锁之前不修改 VAD／options；从当前写守卫读取选择、调用同步的 `reconfigure_vad(&mut BoxedVad, ...)` 并写入新 options，两次修改之间没有 await。所有已核对的 VAD 消费者不持 options 守卫等待 VAD：`start_audio_receiver_handler()` 先显式释放 options 读锁，`process_audio_input()`／`prepare_segments()` 不接触 options。两支既有 `reconfigure_vad` 测试同步调整，行为断言不变。
- 此保证仅关闭 VAD 与配置间的 **future 取消窗口**，不声称 panic 回滚、整个设置事务或独立多次读取的快照一致性。等待 VAD 时不占 options 锁；等 options 写锁时会持有 VAD 锁、让分析块排队，适用既有停止采集后应用设置的合同，未作资源竞争或性能测量。后续转写引擎清理仍可 await，不在本次保证内。

验证复用同一一次性运行器、Rust 1.94、`--locked --offline`、命令级 ORT 和代理变量守卫；`SILERO_MODEL_PATH` 指向 target 内固定副本，未读取真实用户模型缓存。代理守卫不是 OS 级断网，不把合成 manager 或非 ignored 回归记为真实录制、模型精度或平台验收。

```bash
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py cancellation-red1-list audio_manager::manager::tests::t026_ --list
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py cancellation-red1-run audio_manager::manager::tests::t026_
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py cancellation-green1-manager-list audio_manager::manager::tests::t026_ --list
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py cancellation-green1-manager-run audio_manager::manager::tests::t026_
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py cancellation-green1-recovery-list audio_manager::vad_recovery::tests:: --list
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py cancellation-green1-recovery-run audio_manager::vad_recovery::tests::
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py cancellation-green1-speaker-list speaker:: --list
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py cancellation-green1-speaker-run speaker::
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py cancellation-green1-continuity-list vad_frame_continuity_test --list
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py cancellation-green1-continuity-run vad_frame_continuity_test
```

| 本补修过滤器 | 列举 | 实跑结果 |
|---|---:|---|
| `audio_manager::manager::tests::t026_` | 1 | 1 passed／0 failed |
| `audio_manager::vad_recovery::tests::` | 7 | 7 passed／0 failed |
| `speaker::` | 39 | 36 passed／0 failed／3 ignored |
| `--test vad_frame_continuity_test` | 10 | 9 passed／0 failed／1 ignored |

八份最终记录均 exit 0、`sources_unchanged=true`、stderr 为空，17 项输入身份在记录间及当前磁盘一致；运行器 SHA-256 仍为 `e49310a9d2e62b516054bebd70a35653dcdca50464a8ab7f237798b0c1d21027`。相对 `7faba2e93` 只有以下三份被测输入改变，其余 14 项不变；三份源码均经同一 1.94 rustfmt 格式化。

| 本补修变化的输入 | SHA-256 |
|---|---|
| `crates/screenpipe-audio/src/audio_manager/manager.rs` | `13499af25e0e2b196c3656cf6610e2a1afb1e92375dc218ecd3a876faae74b3a` |
| `crates/screenpipe-audio/src/audio_manager/vad_recovery.rs` | `0e41ee6aa2185492509bc0d0c263f0b2c3701ad6c4cb4621c506e199db486c36` |
| `crates/screenpipe-audio/src/audio_manager/vad_recovery_tests.rs` | `47024f9d4fff24e696274bf7ca7f21f3fedd8b53401cb24a7dfdb3cc1217826a` |

日志／JSON 位于忽略目录 `target/t026-silero-supply.pcc1y4b1/logs/cancellation-*`，清理 target 后不能假定附件仍存在。未运行四支 ignored 项、真实语音／持续采集、完整 TESTING §4、Windows／Linux 或 Tauri 原生；最后一个 manager 释放的直接恢复任务夹具、原生日志、下载到激活整链和分发材料仍欠，T026 保持 `[ ]`。

### T026 manager 克隆与恢复任务释放守卫（2026-12-06）

**测试补充，Task 仍未完成**：被测基线为取消一致性修复提交 `9ebb0982eebd72c53817754e909283c7fe21dc3e` 加 `crates/screenpipe-audio/src/audio_manager/manager.rs` 新增测试。生产实现未改；上节 `cancellation-green1-*` 对应的三份摘要和结果保留原身份，不与本节结果相加，也不把生命周期守卫称为发现并修复新缺陷的红绿循环。

新增 `t026_manager_clones_keep_recovery_until_last_release`，使用真实 `AudioManager` 对象，以禁用音频、显式 WebRTC、禁用转写且不选系统默认设备构造；随后只注入带调用计数和释放信号的永久 pending 假加载工厂，不调用 `SileroVad::new()`、`start()` 或 `apply_options()`。分别覆盖仅 manager 持有 VAD，以及合成接收任务另持 VAD Arc 两种情况；后一分支把 pending 任务句柄交给真实 `recording_receiver_handle`，经真实 `AudioManager::Drop` 的异步 teardown 路径取消。

- 保留一个 manager clone 时，释放原实例后检查 VAD 强引用计数、恢复等待仍在及 WebRTC 480 窗口可用；合成接收任务持有引用的分支也必须保留该引用。
- 释放最后一个 manager 后，最多等待 5 秒观察假加载 future 的释放信号，而非只观察 abort 请求；随后 Weak 无法升级，加载工厂始终只调用一次，不重启等待。加载及合成接收任务启动也各有 5 秒测试上限，不改变产品时限。
- 这是既有所有权与取消接线的**结构性回归守卫，不是行为红测**。未启动真实接收循环、设备或录制；合成持有任务只覆盖句柄取消到 VAD 引用释放的接线。生产中的最后释放时序仍依赖接收任务取消和调度，不等于真实录制退出、设备清理或全局 monitor 隔离验收；不对 monitor／设备状态作断言。

复用前节未修改的运行器及 Rust 1.94、`--locked --offline`、命令级 ORT／数据目录／代理变量守卫；不安装依赖、不读取真实模型缓存。代理变量守卫不是 OS 级断网；未运行模型推理、真实下载或四支 ignored 项。每组先列举再执行，命令如下：

```bash
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py lifecycle-guard1-manager-list audio_manager::manager::tests::t026_ --list
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py lifecycle-guard1-manager-run audio_manager::manager::tests::t026_
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py lifecycle-guard1-recovery-list audio_manager::vad_recovery::tests:: --list
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py lifecycle-guard1-recovery-run audio_manager::vad_recovery::tests::
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py lifecycle-guard1-speaker-list speaker:: --list
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py lifecycle-guard1-speaker-run speaker::
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py lifecycle-guard1-continuity-list vad_frame_continuity_test --list
python3 -I target/t026-silero-supply.pcc1y4b1/scripts/run-eval.py lifecycle-guard1-continuity-run vad_frame_continuity_test
```

| 本补充过滤器 | 列举 | 实跑结果 |
|---|---:|---|
| `audio_manager::manager::tests::t026_` | 2 | 2 passed／0 failed，含已提交的取消一致性回归 |
| `audio_manager::vad_recovery::tests::` | 7 | 7 passed／0 failed |
| `speaker::` | 39 | 36 passed／0 failed／3 ignored |
| `--test vad_frame_continuity_test` | 10 | 9 passed／0 failed／1 ignored |

八份记录均 exit 0、`sources_unchanged=true`、stderr 为空，17 项输入摘要跨记录一致并已与磁盘逐一核对；运行器 SHA-256 仍为 `e49310a9d2e62b516054bebd70a35653dcdca50464a8ab7f237798b0c1d21027`。相对基线 `9ebb0982e` 只有以下被测文件变化，其余 16 项（含恢复实现、模型／许可与 manifest／lock）未变：

| 本补充变化的输入 | SHA-256 |
|---|---|
| `crates/screenpipe-audio/src/audio_manager/manager.rs` | `57940747aba38bc76e2217a4e893c6ebd46d3526719049fca89c238e3fb4f316` |

记录位于忽略目录 `target/t026-silero-supply.pcc1y4b1/logs/lifecycle-guard1-*`，清理 target 后不能假定附件仍在；上节的 `13499af2…` 属于 `9ebb0982e` 的取消修复字节，不改绑为本轮字节。提交前另检查 Rust 格式与 `git diff --check`。本补充仅补齐 manager 对象和合成持有任务的释放守卫；原生预下载误导日志、非 manager 直接 `new()` 的等待语义、真实语音精度／持续采集／资源竞争、完整 TESTING §4、Windows／Linux、Tauri 原生和网络中断后真实下载到激活整链仍未验收。模型 MIT 不补齐 vad-rs 代码许可或 ORT 供给／实际分发材料，T026 保持 `[ ]`。

## T027 音频构建脚本去除 Bun 自动安装（2026-12-06）

**本机合同通过，Task 已按任务原文收口**：基线 `80751be89c71588ba3257636342a492c00b06501` 加本节产品／测试及 plan／tasks 差异。只删除 `crates/screenpipe-audio/build.rs` 的 `is_bun_installed()`、`run_bun_install_command()`、`install_bun()` 及 main 中调用；不新增 Bun 缺失错误。audio crate 无 Bun 功能消费者，Bun 仍由需要它的开发／桌面流程显式准备。本节不改变 CLI／桌面随包 Bun 的 T025 合同，不关闭 T014、T026 或整体 D3。

### 范围与只读消费者核对

- 已检查仓内 workflows、构建脚本、开发包装及安装说明，未发现已声明的调用链依赖「编译 audio 顺带安装 Bun」。需要 Bun 的 CI／App job 另有 setup-bun、显式安装或预装验证；`e2e-macos.yml` 先编 engine、后 setup-bun，后续 Bun 调用位于显式准备之后。只编 audio／engine 而不调用 Bun 的 job 不需要该副作用。
- 桌面 `scripts/pre_build.js` 另有 `copyBunBinary()`；`scripts/dev/sp-dev-app` 显式要求 Bun；CONTRIBUTING／ONBOARDING 与开发脚本说明要求开发者预先准备工具。上述是静态核对，不是 workflow／CI／桌面执行证据；未改或执行这些流程。
- 从基线和当前文件的 `#[cfg(target_os = "windows")]\nfn find_unzip` 起至文件尾逐字节比较一致：Windows ORT 1.22.0 获取／解压代码未动。audio Cargo.toml、根 Cargo.toml／Cargo.lock 未变，保留 `which` build dependency。不把无摘要的 Windows ORT、API 24 兼容风险或其平台门禁算作本项已解决。

### 行为红绿测试与命令

新增 `crates/screenpipe-audio/tests/build_script_supply_test.rs`，仅在 `#[cfg(unix)]` 收集。通过 `include!("../build.rs")` 编入产品源码，父测试在独占子进程调用同一 `main()`；不是另写一份模拟 build script。子进程清空继承环境，HOME、PATH 和工作目录均为本次临时目录。成功假 Bun 返回 0；假 sh／npm／curl／bash 只记录 argv 后返回 97，绝不启动下载或安装。父进程不修改自身 HOME／PATH；同时断言没有工具记录和 bin 以外的落盘内容。Unix 夹具不编入 Windows ORT 分支；Windows 不收集这些测试，不能据此声称 Windows 通过。

改前先列举 3 项，再运行：`red1-list` exit 0；`red1-run` exit 101，**0 passed／2 failed／1 ignored**。失败断言均为「构建脚本不得探测或安装 Bun」，记录分别包含 `<临时目录>/bin/bun --version` 和 `<临时目录>/bin/sh -c curl -fsSL https://bun.sh/install | bash`。后者仅是被假 sh 截获的 argv，未执行管道；红测不是编译失败，也不是安装成功。删除后两支父测试转绿；ignored child 仅由父测试按 exact 名调用，不作为第三支独立产品验收计数。

所有命令从本 worktree 根执行，运行器位于 `target/t027-audio-build.y3iscie9/scripts/run-eval.py`，SHA-256 为 `9a7da89925b14fb46ab362e9984c007bfc0bee920c24f8c6c3d8f64fc9a353a0`。环境为 Rust `1.94.0 (4a4ef493e 2026-03-02)`、PATH 前置对应 toolchain bin、`CARGO_NET_OFFLINE=true`、移除 `ORT_PREFER_DYNAMIC_LINK`，命令级 `ORT_LIB_PATH=/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4`；仅借用既有链接库，不证明 ORT 供给／许可。每条命令使用独占 `SCREENPIPE_DATA_DIR`。`SILERO_MODEL_PATH` 指向既有 target 内固定模型副本，本轮未运行模型推理。六个 proxy 变量指向本次 bind 但不 listen 的 loopback socket，`NO_PROXY/no_proxy=localhost,127.0.0.1,::1`；这是代理变量守卫，**不是 OS 级断网**。构建脚本夹具子进程另外使用上述 env_clear／假工具隔离。

```bash
python3 -I target/t027-audio-build.y3iscie9/scripts/run-eval.py red1-list build_script_supply_test --list
python3 -I target/t027-audio-build.y3iscie9/scripts/run-eval.py red1-run build_script_supply_test
python3 -I target/t027-audio-build.y3iscie9/scripts/run-eval.py green1-build-list build_script_supply_test --list
python3 -I target/t027-audio-build.y3iscie9/scripts/run-eval.py green1-build-run build_script_supply_test
python3 -I target/t027-audio-build.y3iscie9/scripts/run-eval.py green1-check check
python3 -I target/t027-audio-build.y3iscie9/scripts/run-eval.py green1-manager-list audio_manager::manager::tests::t026_ --list
python3 -I target/t027-audio-build.y3iscie9/scripts/run-eval.py green1-manager-run audio_manager::manager::tests::t026_
python3 -I target/t027-audio-build.y3iscie9/scripts/run-eval.py green1-recovery-list audio_manager::vad_recovery::tests:: --list
python3 -I target/t027-audio-build.y3iscie9/scripts/run-eval.py green1-recovery-run audio_manager::vad_recovery::tests::
python3 -I target/t027-audio-build.y3iscie9/scripts/run-eval.py green1-speaker-list speaker:: --list
python3 -I target/t027-audio-build.y3iscie9/scripts/run-eval.py green1-speaker-run speaker::
python3 -I target/t027-audio-build.y3iscie9/scripts/run-eval.py green1-continuity-list vad_frame_continuity_test --list
python3 -I target/t027-audio-build.y3iscie9/scripts/run-eval.py green1-continuity-run vad_frame_continuity_test
```

展开命令：构建脚本与连续性目标为 `cargo test --locked --offline -q -p screenpipe-audio --test <上述实际目标> -- [--list] --nocapture`；manager／recovery／speaker 为 `cargo test --locked --offline -q -p screenpipe-audio --lib <上述实际过滤器> -- [--list] --nocapture`；check 为 `cargo check --locked --offline -p screenpipe-audio --lib`。`--list` 只证编译和非零收集，不代替断言通过；红测须对本节所述改前字节复现，不能在当前字节上仍预期失败。

| 最终目标／过滤器 | 列举 | 实跑结果 |
|---|---:|---|
| `--test build_script_supply_test` | 3 | 2 passed／0 failed／1 ignored（隔离 child） |
| `cargo check ... --lib` | 不适用 | exit 0，Finished dev，14.31s |
| `audio_manager::manager::tests::t026_` | 2 | 2 passed／0 failed |
| `audio_manager::vad_recovery::tests::` | 7 | 7 passed／0 failed |
| `speaker::` | 39 | 36 passed／0 failed／3 ignored |
| `--test vad_frame_continuity_test` | 10 | 9 passed／0 failed／1 ignored |

11 份 green1 记录均 exit 0；加 2 份 red1 共 13 份记录，全部 `sources_unchanged=true`。check 的 stderr 包含 22 条工作区既有 `license`／`license-file` 同时声明警告及编译进度；无本次 build.rs 或 unused import 警告，不能写成「无警告」。speaker stderr 的 `boom`、`formatted: 42`、`Failed to initialize ORT API` 来自四支 `catch_panic_into_error_*` 的预期 panic 捕获，测试仍通过；其余 green1 stderr 为空。结果不与 T026 既有 final2／cancellation／lifecycle 轮次相加。

### 本轮输入身份

以下 18 项摘要在所有 green1 记录中一致并与磁盘核对。相对 `80751be89`／`lifecycle-guard1` 的 17 项输入，只有 build.rs 改变，新增夹具是第 18 项。历史 build.rs 摘要 `ffe37cd365b5b651172d60bc7aaeb6fca304db10af57ba3d67fcd50ac8c5844a` 仍归其原提交／测试，不改绑旧表。

| 输入文件 | SHA-256 |
|---|---|
| `crates/screenpipe-audio/src/vad/mod.rs` | `b5e793754aab945b70a875f5f57f9093090ad6fd8a1814c19d748dd325979313` |
| `crates/screenpipe-audio/src/vad/silero.rs` | `b31e8351ff2416fe8e3b8327be3a4ae64825b41bc0febe4e626a1b712df313ba` |
| `crates/screenpipe-audio/src/vad/silero_tests.rs` | `d85af084a884095f25b2e8b07dfe3e45046c6a469fc8e79b12ee560730c4c664` |
| `crates/screenpipe-audio/src/models/download.rs` | `40ab1a32cab3e8c56ed16fc6afce36cd2a72bd5a8f78bb1a58cf30483de3848f` |
| `crates/screenpipe-audio/src/audio_manager/mod.rs` | `ad29480e4c05b01b2cf8a60ecf45dd11fcc23b2425e9bc62327874eca70d9011` |
| `crates/screenpipe-audio/src/audio_manager/manager.rs` | `57940747aba38bc76e2217a4e893c6ebd46d3526719049fca89c238e3fb4f316` |
| `crates/screenpipe-audio/src/audio_manager/vad_recovery.rs` | `0e41ee6aa2185492509bc0d0c263f0b2c3701ad6c4cb4621c506e199db486c36` |
| `crates/screenpipe-audio/src/audio_manager/vad_recovery_tests.rs` | `47024f9d4fff24e696274bf7ca7f21f3fedd8b53401cb24a7dfdb3cc1217826a` |
| `crates/screenpipe-audio/src/speaker/prepare_segments.rs` | `473e73b32c6cf8f57a768f540d333bcf0b0ba3c8f34c6416b2d1c77be6a6d09c` |
| `crates/screenpipe-audio/src/speaker/models.rs` | `a261d55a28f5a5cb7c3460cd2b6b03633d882f35aa1ee11de64f76cf48b7b015` |
| `crates/screenpipe-audio/tests/vad_frame_continuity_test.rs` | `c1de77f6533a3261821bda0d2d80824b92acd0b1371b5f52314ed8b120721ae1` |
| `crates/screenpipe-audio/models/silero/LICENSE` | `2e63e9a38b6e8fc0c7bc37ce174caca1862870856c6daf5697cfb785e925520b` |
| `crates/screenpipe-audio/src/utils/ort_watchdog.rs` | `dcf584ef9e775ba77bf517b801f7eeb4f22f1562932e988f0d7c686481cb3f9b` |
| `crates/screenpipe-audio/Cargo.toml` | `45426c0d8b2ddf372c78438b83435bf2a4623787769dcb9a4a3a20056242a42e` |
| `crates/screenpipe-audio/build.rs` | `c7aaa345be12693df36e939fb13cdeb8c749790f145be2cb088b58fdb5aca96a` |
| `Cargo.toml` | `0f3d4728e065c92b5229a5c2fafaf45b215a0d143e8efcba38abf341b6e1442f` |
| `Cargo.lock` | `096a3bb09b6413f3a76ad324e1d82c5d23bdb85757fc6415bdca2df50fbd2507` |
| `crates/screenpipe-audio/tests/build_script_supply_test.rs` | `3762453154602bb961b5eefe3b50daef27fb97439fa0ca34387dfd571b27e354` |

### opt-out 子目录解析纯函数

**测试命令**（官方队列，先列举再运行）：

```bash
PATH="/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin:$PATH" ORT_LIB_PATH="/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4" CARGO_NET_OFFLINE=true SCREENPIPE_I18N_MODE=cached bun run test:tauri skills::auto_connect::tests -- --list
PATH="/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin:$PATH" ORT_LIB_PATH="/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4" CARGO_NET_OFFLINE=true SCREENPIPE_I18N_MODE=cached bun run test:tauri skills::auto_connect::tests -- --nocapture
```

首次列举因纯函数提取漏传 `&Path` 而编译 exit 101，未收集测试；仅修正借用后再次列举 exit **0**、6 项。运行 exit **0**，**6 passed、0 failed、1140 filtered out**，包含新增 `opt_out_dir_uses_fixed_child_of_data_directory` 和既有五项 auto-connect 测试。断言用固定临时路径验证结果为其直接子目录 `ai-tool-auto-connect-opt-outs-v1`，不读写用户 HOME 或设置进程环境变量。测试后检查工作树，`src-tauri/gen/schemas/` 无生成噪声。

该纯函数只钉住传入数据目录下的子路径与目录名；`ai_tool_auto_connect_opt_out_dir()` 仍调用进程级 `default_screenpipe_data_dir()`，command 入口本身未由本测试执行，故 T011 的这一解除条件仅部分收窄。

### 未验与解除条件

日志／JSON 在忽略目录 `target/t027-audio-build.y3iscie9/logs/`，基线副本及 runner 同目录保存；附件随 target 清理可能消失，不是永久项目入口。本项按任务原文以本机红绿合同与只读核对收口；本轮只在 arm64 macOS 执行，Linux／Windows、真实 CI 和桌面构建 not-run。Unix 夹具在 Windows 零收集，不构成 Windows 运行证据；Windows ORT 原有合同以字节比对确认未改，不声称 Windows 已验证。该结果不关闭 T014、T025、T026 或整体 D3。不改 `.github/workflows/release-cli.yml`，未执行安装、下载 Bun／ORT、真实录制、Tauri 原生、发布或 push，不读取真实模型缓存／secret。`docs/TESTING.md` §4、T026 真实音频与生命周期整链、T025 固定平台 Bun／MCP payload 和 T014 ORT／metallib 仍按各自门禁开放。删除了编译 audio 的偶然工具安装兜底；依赖该未声明副作用的外部流程需自行显式准备 Bun，不能宣称所有仓外调用均已核对。

## T012 speaker 模型固定来源与运行期内容校验（2026-12-03）

**未完成 Task 的完整性切片**：实现已提交于 `c5e2ca017`；测试时为 `599790d35` + 该提交的 `crates/screenpipe-audio/src/models/download.rs`、`src/speaker/models.rs` 产品／测试差异。固定内容、运行期校验与缓存保护已实施；模型导出链、专用许可／归属、真实录音和平台验收仍缺证，T012 保持 `[ ]`，不以局部通过关闭整个 FR-009／FR-012。

### 固定来源与内容身份

两条运行期 URL 使用 `https://raw.githubusercontent.com/screenpipe/screenpipe/478fb051e7aa1d36537a08afe5443407e8e54646/screenpipe-audio/models/pyannote/<filename>`。该 commit 使用旧目录布局，**无 `crates/` 前缀**；先前对这两条精确 URL 的取证取得了下列实体字节，不是 LFS pointer。

| 模型 | 字节数 | 实体 SHA-256 | 固定 commit 内的 Git blob oid |
|---|---:|---|---|
| `segmentation-3.0.onnx` | 5,983,836 | `b78fc48113bb46fd247ae6a9aea737079550c647638db961df7e0e1e9f4ba62e` | `c8249828e3925f6746373825210549fa9e06179e` |
| `wespeaker_en_voxceleb_CAM++.onnx` | 29,292,684 | `c46fad10b5f81e1aa4a60c162714208577093655076c5450f8c469e522ec54ef` | `42336bcc979dd920048abebaf05a20114432c1ea` |

`git ls-tree 478fb051e7aa1d36537a08afe5443407e8e54646 -- screenpipe-audio/models/pyannote/segmentation-3.0.onnx screenpipe-audio/models/pyannote/wespeaker_en_voxceleb_CAM++.onnx` 返回上述两个 `100644 blob`。**Git blob oid、实体 SHA-256、LFS pointer 文本摘要是不同身份**；当前仓内路径由 LFS 管理，不把 pointer 文本当模型。上述 size／SHA-256 证明内容身份，不证明仓库由我方控制、模型导出来源或再分发许可；固定 commit 的长期可访问性仍依赖旧方仓库，没有创建或上传镜像。

### 已运行命令与结果

从本 worktree 根执行，workspace Rust 工具链 PATH 如下；Cargo 使用 `--locked --offline`，测试 HTTP 只连接临时 loopback wiremock。没有执行三个 ignored 的真实网络集成用例，也不是 OS 级断网证明。

```bash
# speaker 组：先收集 3 项，实跑 3 passed／0 failed／507 filtered out；各 exit 0
PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" cargo test --locked --offline -p screenpipe-audio --lib speaker::models::tests -- --list
PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" cargo test --locked --offline -p screenpipe-audio --lib speaker::models::tests -- --nocapture

# 新增好文件不替换测试后的最后一轮：收集 16 项；13 passed／0 failed／3 ignored／495 filtered out；各 exit 0
PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" cargo test --locked --offline -p screenpipe-audio --lib models::download::tests -- --list
PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" cargo test --locked --offline -p screenpipe-audio --lib models::download::tests -- --nocapture

# 同一轮刷新判断回归：收集 2 项；2 passed／0 failed／509 filtered out；各 exit 0
PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" cargo test --locked --offline -p screenpipe-audio --lib segmentation::segmentation_manager::tests -- --list
PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" cargo test --locked --offline -p screenpipe-audio --lib segmentation::segmentation_manager::tests -- --nocapture
```

speaker 组结果来自 `b0rh6c9nl`；下载器与刷新判断的最终结果来自新增测试后的 `bqfwfg5pm`。前一轮下载器为 12 passed／3 ignored，不混作最后一轮数字。ignored 项为 `integration_concurrent_downloads`、`integration_real_silero_vad_download`、`integration_retry_logic`。

红测先暴露未校验下载／缓存、浮动 URL 和 ORT 恢复删文件的问题；另单独以 `file_verification_requires_both_size_and_sha256` 证明尺寸不符仍被接受（exit 101，`unwrap_err()` 得到 `Ok(())`），加入尺寸检查后通过。最终下载器覆盖 size／SHA-256 均须匹配、首次正确缓存通过前不交付路径且零 HTTP、错误缓存拒绝且保留、错误下载不提升／不覆盖好文件、正确下载提升与记忆化、已有好文件即使收到正确下载也不替换、并发轮询不删别人的临时文件、HTTP 失败保护。好文件不替换用固定 mtime 与字节共同断言，避免相同内容掩盖 rename。speaker 组覆盖固定 URL、ORT 恢复保留文件和非 ORT 错误分类；刷新组只验证就绪／缺失判断，**不是完整录制或真实 ORT 模型加载证据**。

### 行为变化与已知边界

- 首次磁盘校验和下载在后台执行，size 与流式 SHA-256 通过后才记忆化并提供路径；不在录制启动调用中等待约 35 MB 校验。正确缓存不重下载，但启动时调用方可能先得到 unavailable，约下一次 30 秒刷新才启用说话人识别；未实测硬件时延或识别质量。
- 下载先写本次唯一的 `.downloading` 文件，校验后才原子 rename；最终文件若已经正确则丢弃本次临时文件，不替换好文件。尺寸／摘要错误保留已有文件；ORT 无法加载但内容正确时返回错误，不删文件、不重复下载同一内容。
- `ChecksumMismatch` 的显示文案仍为 `model SHA-256 mismatch`，尺寸不符也使用该错误类型。确定性的下载校验失败在同一个 downloader 的轮询内立即返回，不执行三次网络退避重试；`checksum_failed` 是每实例状态，调用方刷新时会新建实例，因此持续错误源仍可能每个约 30 秒周期重新下载对应模型（embedding 约 29 MB），不是永久停止重试。
- 记忆化后只检查路径存在，不持续复核外部文件改写；校验、打开和使用之间仍有文件系统竞态，不声称抵御控制本机文件系统的攻击者。
- 只清理本次拥有的唯一临时文件，不扫描或删除旧固定名／其他下载的临时文件。正常错误／取消通过守卫清理；进程崩溃或被强制结束仍可能留下 `.downloading`，没有新增自动清理器。

### 未执行与解除条件

- `docs/TESTING.md` 要求音频改动合并前完整运行 section 4。本切片未执行该完整矩阵：真实设备启停／插拔、权限撤回、会议应用、多设备／睡眠唤醒、持续采集与真实 speaker 识别等均未验收；未安装或重启 App，未读取真实录制、用户配置或凭据。局部测试不代替该门禁或 140 T020／T021。
- 两份完整权重的 ORT 推理、Windows／Linux 原生验证、全量 audio／engine／App 回归和性能测量未执行。`vad/silero.rs` 的 `master` 浮动来源是独立下载器，本切片未修改，不受这两份 speaker 模型校验覆盖。
- pyannote MIT／wespeaker CC-BY-4.0 仍只是来源线索；ONNX 导出版本／链路、模型专用 LICENSE／NOTICE、attribution 和再分发权未收齐。补齐原始证据并保留声明、确认固定源持续可用，再补适用平台与完整音频运行证据，才能评估关闭对应模型 Task；不以用户权利确认或内容摘要代替独立权利核验，分发保持 blocked。

## T025 engine 切片：编译身份与相邻资源根（2026-12-03）

**未完成 Task 的检查点**：被测源码为 `af4e85496` + 本提交的 engine 产品／测试差异。只交付宿主身份与资源根，不代表 CLI 已具备完整本地 MCP 供给。release 归档、npm 平台包、本地 stage 清单、目标平台 Bun 及其许可／完整性材料均未在本切片实施，T025 保持 `[ ]`。T010 的两条 setup 路径和 T011 桌面自动连接未修改，原有浮动来源仍在。

### 构建与运行合同

- 未设置 `SCREENPIPE_CLI_MCP_BUNDLE_DIR` 且 `SCREENPIPE_CLI_MCP_REQUIRED` 未设置或为 `0` 时，build.rs 编入空身份；不隐式使用桌面 stage，也不下载。普通无供给的 CLI 开发构建仍能编译。
- `SCREENPIPE_CLI_MCP_REQUIRED=1` 必须同时提供绝对的 bundle 目录；该开关只接受 `0`／`1`。显式提供目录后，即使 required 为 `0`，缺失／损坏／版本不符仍是构建错误，不降级为空身份。因此 shell 残留开关或无效目录会使后续 Cargo 构建失败，应明确清除，不绕过校验。
- build.rs 自行计算 manifest 原始字节 SHA-256，并用仓内 `packages/screenpipe-mcp/package.json` 的版本和 core 完整内容校验绑定身份；shell 自报的摘要／版本不参与建立信任。输出源码、目录和两个构建开关的 Cargo 重建依赖。
- CLI main 在创建 Tokio runtime、进入 hidden ACP 之前调用 `initialize_runtime_env()`：先清理继承的三项 `SCREENPIPE_MCP_BUNDLE_*` 变量；无编译身份时保持清空，有身份时仅传递自身编译摘要／版本及 `current_exe().parent()/mcp`。不在该启动步骤扫描大包或等待子进程，逐文件校验留给 MCP 会话。
- `resolve()` 使用同一编译身份和相邻目录，拒绝缺包／坏包，不读取用户 HOME，也不以资源自己的 manifest 自证信任。三项运行变量只是内部传输；当前生产读取方为 core `from_env()` 的完整校验，不得增加只信路径而不校验身份的消费者。本切片没有为 MCP 提供 Bun，也没有执行 MCP。

### 已运行命令与结果

从本 worktree 根执行，workspace 工具链 PATH 为 `/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH`，命令均带 `--locked --offline`，没有 install 或网络供给。这里是普通 workspace crate 的官方 Cargo 路径，不是 Tauri 原生构建，不能用来关闭 T009 的 App 验收。

```bash
# 无供给开发构建；exit 0，Finished dev profile（37.75s）
env -u SCREENPIPE_CLI_MCP_REQUIRED -u SCREENPIPE_CLI_MCP_BUNDLE_DIR PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" cargo check --locked --offline -p screenpipe-engine --bin screenpipe

# 预期门禁失败；exit 101，确认是下列 build.rs 错误，而不是其他编译错误
# invalid CLI MCP supply: CLI MCP build requires SCREENPIPE_CLI_MCP_BUNDLE_DIR; no download fallback is allowed
env -u SCREENPIPE_CLI_MCP_BUNDLE_DIR SCREENPIPE_CLI_MCP_REQUIRED=1 PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" cargo check --locked --offline -p screenpipe-engine --lib

# 最后一次无身份构建：先列举 10 项，实跑 10 passed／0 failed／1724 filtered out；各 exit 0
env -u SCREENPIPE_CLI_MCP_REQUIRED -u SCREENPIPE_CLI_MCP_BUNDLE_DIR -u SCREENPIPE_TEST_CLI_MCP_EXPECTED_DIGEST PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" cargo test --locked --offline -p screenpipe-engine --lib cli::mcp_bundle::tests -- --list
env -u SCREENPIPE_CLI_MCP_REQUIRED -u SCREENPIPE_CLI_MCP_BUNDLE_DIR -u SCREENPIPE_TEST_CLI_MCP_EXPECTED_DIGEST PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" cargo test --locked --offline -p screenpipe-engine --lib cli::mcp_bundle::tests -- --nocapture

# 既有配置合同回归：先列举 49 项，实跑 49 passed／0 failed／1685 filtered out；各 exit 0
env -u SCREENPIPE_CLI_MCP_REQUIRED -u SCREENPIPE_CLI_MCP_BUNDLE_DIR -u SCREENPIPE_TEST_CLI_MCP_EXPECTED_DIGEST PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" cargo test --locked --offline -p screenpipe-engine --lib cli::agent::tests -- --list
env -u SCREENPIPE_CLI_MCP_REQUIRED -u SCREENPIPE_CLI_MCP_BUNDLE_DIR -u SCREENPIPE_TEST_CLI_MCP_EXPECTED_DIGEST PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" cargo test --locked --offline -p screenpipe-engine --lib cli::agent::tests -- --nocapture
```

十个收集项包含两个以子进程 flag 驱动的 helper；父测试实际启动测试二进制，分别捕获 build.rs 的 Cargo 输出和初始化后的运行环境。覆盖绝对相邻路径、缺身份不能信任 manifest、缺文件、错摘要／版本／内容、普通无供给、显式坏供给拒绝、由 manifest 字节生成身份，以及覆盖／清除伪造 shell 变量。旧配置回归只证明已有配置合同未被本切片破坏，不能证明 T010 已切本地来源。

另以 `target/t025-synthetic.wZ7he9/mcp` 的四文件合成夹具走真实 Cargo 编译：版本 `0.20.4`、入口 `dist/cli.js`，manifest SHA-256 为 `6ffbe80b9e3d517477c2ebaa4459584beba446b777aa9fc275dd2f5dade38cad`。**这不是 T009 的真实 stage 或可运行 MCP**；三个 JS 文件仅含测试文本，不带 Bun／工具合同／许可验收。以下两条各 exit 0，列举 10 项后实跑 10 passed／0 failed／1724 filtered out；子进程同时断言实际编入的摘要等于该合成 manifest：

```bash
SCREENPIPE_CLI_MCP_REQUIRED=1 SCREENPIPE_CLI_MCP_BUNDLE_DIR="/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe-worktrees/feature-rebrand-cd/target/t025-synthetic.wZ7he9/mcp" SCREENPIPE_TEST_CLI_MCP_EXPECTED_DIGEST=6ffbe80b9e3d517477c2ebaa4459584beba446b777aa9fc275dd2f5dade38cad PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" cargo test --locked --offline -p screenpipe-engine --lib cli::mcp_bundle::tests -- --list
SCREENPIPE_CLI_MCP_REQUIRED=1 SCREENPIPE_CLI_MCP_BUNDLE_DIR="/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe-worktrees/feature-rebrand-cd/target/t025-synthetic.wZ7he9/mcp" SCREENPIPE_TEST_CLI_MCP_EXPECTED_DIGEST=6ffbe80b9e3d517477c2ebaa4459584beba446b777aa9fc275dd2f5dade38cad PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" cargo test --locked --offline -p screenpipe-engine --lib cli::mcp_bundle::tests -- --nocapture
```

随后已清除供给开关并复跑上述无身份及 49 项配置回归，恢复普通开发构建状态。合成夹具留在忽略的 `target/` 中，不提交、不复制到发行包。红测先收集 10 项，骨架阶段 4 passed／6 failed（exit 101）；实现后曾 9 passed／1 failed，原因是 macOS `/var` 与 canonical `/private/var` 的预期路径不同，修正预期为 canonical 后通过。未借此改变生产路径校验。

### 未执行与解除条件

本切片不改 release workflow，不发布／安装，不访问真实录制、凭据或用户 MCP 配置。真实 bundle、MCP stdio／HTTP、平台 Bun、归档／npm 必需清单、Windows／Linux 和真实 hidden ACP 端到端运行均未验收。宿主二进制或构建机可被改写的攻击者、校验至执行的文件系统竞态也不在完整性检查的防护声明内。T025 仍需真实 stage、固定 Bun 内容／许可／校验与实际本地出包验证；T009 的依赖及共享 sccache 阻塞不因此解除，T010／T011 不解锁为完成。

### T025 出包布局补核（2026-12-04，仅静态）

只读核对 `d57988a4da0ba5b744cd565b51543f4812388b10`，没有重跑产品测试、构建、stage 或发布。`cli/mcp_bundle.rs::bundle_root()` 与 npm wrapper 的 `getBinaryPath()` 共同要求 `<platform-package>/bin/mcp/`；放在 npm 包根的 `mcp/` 不符合现行 resolver。release workflow 未传 `SCREENPIPE_CLI_MCP_BUNDLE_DIR`／`SCREENPIPE_CLI_MCP_REQUIRED`，macOS／Windows npm 准备只按文件复制，Linux 递归复制 bin 但不校验 MCP；本地 `validateStage()` 也无 MCP／Bun 门禁。平台 tarball 的现行检查在发布后执行，仅 Linux 会解包验证既有 OCR payload，其他平台只测可获取，不能据此声称发布前已阻止残缺供给。

这些源码性质由定向搜索和模块回读确认，**没有新增运行测试覆盖**，不重复计入 T025 的 10／49 项历史合成结果。解除时须使用真实 MCP 及固定平台 Bun，验证构建身份与 `bin/mcp/` 一致、发布前检查可拒绝漏包／坏包、归档与 npm 解包后仍可解析；Bun 位置、CPU 适配、内容摘要与原始许可须另有合同，不能把 manifest 的构建器 `bun_version` 当成随包 runtime 身份。本次仅补规格，不改产品／workflow／manifest／lock，不提升任何 Task 或 FR／SC。

## T025 本地 payload 校验切片（2026-12-04）

**未完成 Task 的实施检查点**：被测源码为 `078be672b8e27bbeb73dd2f6adf77d95c9cd12a9` 加本次 CLI 产品／测试差异。本节只交付本地 MCP 搬运与内容门禁，不是正式 CLI 供给验收；T025 保持 `[ ]`，FR-008 保持 `blocked`，其他 FR／SC 与 Task 勾选不变。不覆盖上节 engine 或静态补核的历史结论，也不把历史 10／49 项加到本次通过数。

### 已实施行为

- 新增 `packages/cli/npm-e2e/lib/mcp-payload.ts`，复用 T009 的 `verifyMcpBundle()` 检查 manifest、版本、入口、文件集合、size／SHA-256、无运行期依赖与产物标记，不另写一套摘要算法。另要求 manifest、三个 dist 入口、package.json、README.md、LICENSE.md 和 THIRD_PARTY_NOTICES.md 八项文件非空且为普通文件。
- 通知必须在末尾恰有一个标准 `Distribution blocked` 段，正文严格等于 `None. Every detected package had at least one LICENSE/NOTICE file.`；缺段、重复、含糊或仍有缺项均拒绝。不复用读取失败时返回空数组的宽松辅助函数，不补写第三方许可。这只能证明已收集材料未报告缺项，不能证明完整成分清单或分发权利。
- 四个平台已有的 `bin/mcp/` 都必须验证。未提供 MCP 的普通本地开发包仍可使用 smoke 流程；显式 `validate-mcp-package --package-root <dir>` 则要求存在该目录。npm 布局仍为 `<platform-package>/bin/mcp/`，不是包根 `mcp/`。
- `stage` 在清理上次 stage 前只预检本次 binary 相邻 MCP，通过后搬运到 host 包；复制平台包模板时排除其 `bin/mcp/`，不继承仓内旧供给，也不给非 host 占位包生成假 MCP。源预检失败保留旧 stage 与状态。`stage`、`serve`、e2e setup、Linux prepare／validate 的调用链均等待异步校验，不能在校验完成前继续本地 registry 流程；本轮未启动 registry 或执行发布／安装。
- Linux 的 OCR 三项必需清单未改变。prepare 在写目标前验证源必需文件及已有 MCP，拒绝目标 bin 符号链接与 canonical 源／目标重叠；随后只清理目标旧 `mcp/` 再递归复制，避免合并不同清单。源无 MCP 时不保留目标旧 MCP，其他 sidecar 仍沿用原复制合同；复制后再验证目标。预检保护不等于完整复制事务：复制期间磁盘错误、外部并发改写和校验到执行竞态未由此解决。
- 源 bundle 与其直接父目录均不得是符号链接；因此以 `/tmp/mcp` 直接作为源、其父 `/tmp` 为符号链接时会拒绝。此次保留该 fail-closed 边界，不宣称可接收任意路径别名。

### 命令、结果与失败轨迹

均从本 worktree 根运行，Bun `1.4.5`、npm `11.17.0`。本机原始附件在 ignored `target/t025-mcp-payload-eval.xN33Fp/`，不作为产品或分发制品提交；清理该目录后不能假设原日志或临时自检脚本仍可用。

```bash
# 红测；exit 1，0 pass／7 fail／20 filtered out／11 expect() calls
bun --no-install --no-env-file test packages/cli/npm-e2e/lib/mcp-payload.test.ts --test-name-pattern '相邻 MCP 损坏|搬运源 binary|源 MCP 不可分发|Linux prepare'

# 初次全文件复验；exit 1，26 pass／1 fail／95 expect() calls
bun --no-install --no-env-file test packages/cli/npm-e2e/lib/mcp-payload.test.ts

# 首轮实现后的 payload 回归；exit 0，39 pass／0 fail／123 expect() calls，两文件
bun --no-install --no-env-file run --cwd packages/cli test:payload

# 审查追加的旧 MCP 残留红测；exit 1，0 pass／3 fail／27 filtered out／13 expect() calls
bun --no-install --no-env-file test packages/cli/npm-e2e/lib/mcp-payload.test.ts --test-name-pattern 'host stage 仅|stage 不从仓内|Linux prepare 重复'

# 删除前的源目标保护红测；exit 1，0 pass／1 fail／30 filtered out／1 expect() calls
bun --no-install --no-env-file test packages/cli/npm-e2e/lib/mcp-payload.test.ts --test-name-pattern '拒绝重叠源目标'

# 替换及重叠保护修复后；exit 0，4 pass／0 fail／27 filtered out／33 expect() calls
bun --no-install --no-env-file test packages/cli/npm-e2e/lib/mcp-payload.test.ts --test-name-pattern 'host stage 仅|stage 不从仓内|Linux prepare 重复|拒绝重叠源目标'

# 最终新旧 payload 回归；exit 0，43 pass／0 fail／156 expect() calls，两文件
bun --no-install --no-env-file run --cwd packages/cli test:payload

# 最终复用校验器的回归；exit 0，14 pass／0 fail／87 expect() calls
bun --no-install --no-env-file test apps/screenpipe-app-tauri/scripts/stage-mcp-bundle.test.ts

# 已有真实产物的拒绝自检；exit 0，断言内部校验按 Distribution blocked 拒绝
bun --no-install --no-env-file target/t025-mcp-payload-eval.xN33Fp/validate-real-bundle.ts apps/screenpipe-app-tauri/src-tauri/mcp

# 类型检查；exit 2，缺少 bun／node 类型声明，不是类型检查通过
bun --no-install --no-env-file packages/screenpipe-mcp/node_modules/typescript/bin/tsc --project packages/cli/npm-e2e/tsconfig.json
```

红测的七项分别证明四个平台都会放过坏 MCP、host stage 不搬运相邻 MCP、源许可缺项无法阻止清理旧 stage，以及 Linux prepare 会写入坏 MCP。初次复验仅剩空 package.json 的诊断不含文件名：先解析 JSON 得到 `Unexpected EOF`；将非空普通文件预检移到共享校验之前，原断言通过，没有放宽错误接受条件。

独立只读审查指出递归复制会合并目标旧 MCP。追加三项红测已在本机 Bun 实际复现：host 模板旧文件与合法新供给合并后失败、无相邻供给仍继承仓内 MCP，以及 Linux prepare 用新清单覆盖旧目录后残留文件。修复为 stage 排除模板 MCP、Linux prepare 清理目标旧 MCP 后再复制；源不带 MCP 时也不留旧目录。另先补一项重叠路径红测，再加入 canonical 源／目标检查，防止清理目标时误删源。四项定向转绿，原始 `review-red`、`overlap-red`、`review-green` 日志均保留，没有改写首轮 39 项记录。

最终 43 项由新 MCP 文件的 31 项与既有 Linux 文件的 12 项组成，涵盖缺／空必需文件、错版本、坏摘要、链接、未声明文件、通知缺项与歧义、旧 stage／状态保护、无 MCP 开发包兼容、host 搬运、旧供给替换／移除、源目标重叠保护及四平台 npm pack／解包后漏包拒绝。最终日志为 `payload-final.*` 与 `stage-final.*`。打包使用临时包根、隔离 npm cache 与 `npm pack --ignore-scripts --offline --json --pack-destination <临时目录>`；四个平台均为合成 bundle，未执行其中的 binary 或 MCP，**不是四平台原生／真实制品通过**。复制语义与替换修复实跑于 macOS Bun，不能推断 Windows／Linux 原生行为。共享 stage 的 14 项是独立回归，不与 43 项相加成完整 D2 验收。

真实 T009 bundle 的 98 文件先通过已有内容校验，再因 `@hono/node-server@1.19.9` 的 LICENSE／NOTICE 缺项被本地门禁拒绝。拒绝前后 manifest SHA-256 均为 `20459db42489eb31e98518bcbca7462e63b1e82edb61a1ef8303dad8b924ea91`，未重建 stage、未改通知或第三方原文；自检 exit 0 表示正确观测到拒绝，**不是实际供给获准分发**。

类型检查原文为 `error TS2688: Cannot find type definition file for 'bun'.` 与 `error TS2688: Cannot find type definition file for 'node'.`。只调用 MCP 包已安装的 TypeScript，没有安装／链接 CLI 或 App 依赖；该检查仍 blocked，不能从 Bun 测试通过推断 TypeScript 全绿。

### 被测文件身份

| 文件 | SHA-256 |
|---|---|
| `packages/cli/npm-e2e/cli.ts` | `ebda0704c152000974c0f0d985a3d91a3e51a4ad61369075ec60cf390a289279` |
| `packages/cli/npm-e2e/setup.ts` | `b9d36b8fef0f708e3c18be969f883a5c9fc90318e21aa21c42b19bd0f4b785c8` |
| `packages/cli/npm-e2e/lib/stage.ts` | `2f75649954ebee711d071c94fab1be36e183d078b75b83635f76f212874b8ba4` |
| `packages/cli/npm-e2e/lib/linux-payload.ts` | `bd33191ca8ec6cb7b4293af3cf86fdcf6ae15d1c1f41e9b7e19666ba01e375db` |
| `packages/cli/npm-e2e/lib/linux-payload.test.ts` | `5323319a29e2b4d31cb2699e2fbb574190be079a095bd1b76eb826b5e2782885` |
| `packages/cli/npm-e2e/lib/mcp-payload.ts` | `c38ed0c7c78dd85bc5a3f53507b36a00c8e3366c5ccd21bf89a63a570f6d66be` |
| `packages/cli/npm-e2e/lib/mcp-payload.test.ts` | `a020379048aa0712dcb7dc14d223a7221c6174694cca1aaaa65ab21b3b3b70da` |
| `packages/cli/package.json` | `17cc48e5474333566142d83de886aaa0f6605992ecc2454271f95e5c287b7e8c` |

### 证据一致性自检

```bash
python3 -I target/t025-mcp-payload-eval.xN33Fp/check-evidence.py
# exit 0：25 个 Task 与 FR／SC 状态不变，历史章节保真，新节唯一；八份文件摘要、红绿测试与类型阻塞记录一致，真实 98 文件 bundle 未变。
python3 -I target/t003-commit-evidence-check.py
# exit 0：既有 OAuth／MCP 与 staged 双传输证据保真；原生预检仍只记录共享缓存拒绝连接，未执行原生测试。
git diff --check
# exit 0。
```

上述两项是本机证据／文档一致性检查，不是额外产品测试或完整供给证明；脚本硬绑定 ignored target 和现有 bundle，清理附件后不能假定可直接重跑。

### 未执行与剩余条件

本切片不改 release workflow、Rust manifest／lock、编译身份或 T010／T011 消费路径，不下载 Bun、不重新安装依赖、不运行原生构建／App／真实授权／采集、不 publish／install／push。固定平台 Bun 的版本、CPU、字节摘要与原始许可、真实 MCP 分发材料、release 编译身份与 `bin/mcp/` 的一致性、发布前必需门禁、真实归档／npm 解包及目标平台运行仍待验收；不能把可选本地检查或四个平台夹具当作这些条件已满足。T009 的 App 原生／资源复制阻塞与 140 T020／T021 义务不变，T025 仍未完成。

### 提交后复验：真实 bundle 的 CLI build script 身份（2026-12-04）

被测提交为 `16b9ed383521946b1225839835b9e0371509c7a5`，运行时工作树干净；本次只补证据，不改产品源码或上文历史结果。本机附件为 ignored `target/t025-postcommit-eval.7SioMa/`，`commit.txt` 记录该 SHA。先复跑 payload 两文件，exit 0：`43 pass`、`0 fail`、`156 expect() calls`、`Ran 43 tests across 2 files. [1.77s]`；这是原 43 项的提交后复验，不新增测试数。

随后用已有 T009 的 98 文件真实 bundle 检查 workspace CLI，不重建 stage、不触碰 Tauri 原生队列。Rust 为显式 `1.94.0`、host `aarch64-apple-darwin`；供给变量只作用于该条命令，数据目录隔离到本次 target 附件，不读取真实用户档案：

```bash
bun --no-install --no-env-file run --cwd packages/cli test:payload
# exit 0；43 pass／0 fail／156 expect() calls，两文件。

shasum -a 256 Cargo.lock packages/screenpipe-mcp/package.json packages/screenpipe-mcp/bun.lock apps/screenpipe-app-tauri/src-tauri/mcp/screenpipe-mcp.bundle.json > target/t025-postcommit-eval.7SioMa/inputs-before.sha256
SCREENPIPE_CLI_MCP_REQUIRED=1 \
SCREENPIPE_CLI_MCP_BUNDLE_DIR="$PWD/apps/screenpipe-app-tauri/src-tauri/mcp" \
SCREENPIPE_DATA_DIR="$PWD/target/t025-postcommit-eval.7SioMa/data" \
PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" \
CARGO_NET_OFFLINE=true \
cargo check --locked --offline -p screenpipe-engine --bin screenpipe
# exit 0；Finished `dev` profile [unoptimized + debuginfo] target(s) in 19.39s。
shasum -a 256 Cargo.lock packages/screenpipe-mcp/package.json packages/screenpipe-mcp/bun.lock apps/screenpipe-app-tauri/src-tauri/mcp/screenpipe-mcp.bundle.json > target/t025-postcommit-eval.7SioMa/inputs-after.sha256
```

`cargo-real.exit` 为 `0`，标准错误原文在 `cargo-real.stderr.log`。现有 SPDX 双字段、未使用 import 与 `model_labels` 告警仍存在，未顺手修复。四份输入的前后摘要完全一致：

| 输入 | 前后 SHA-256 |
|---|---|
| `Cargo.lock` | `83a750557e1404638d3cb5506895e6e4cec36ad4292642bcd5a54a322c69eece` |
| `packages/screenpipe-mcp/package.json` | `60835897c8a5741214b096da2017d0dc0f002f4037dba7332020888d327ec125` |
| `packages/screenpipe-mcp/bun.lock` | `7ee3d2a8413c2d03972c81c097e26b104faba964654761a57074b2408bb9a084` |
| `apps/screenpipe-app-tauri/src-tauri/mcp/screenpipe-mcp.bundle.json` | `20459db42489eb31e98518bcbca7462e63b1e82edb61a1ef8303dad8b924ea91` |

直接读取本次 `target/debug/build/screenpipe-engine-4825b96373e6564a/output`，并核对 `invoked.timestamp`／`root-output`，三者修改时间均为 `2026-12-04T19:39:40+0800`，位于输入快照 `19:39:21` 与检查结束 `19:39:58` 之间。`root-output` 指向该目录的 `out`；本次输出为：

```text
cargo:rustc-env=SCREENPIPE_CLI_MCP_MANIFEST_SHA256=20459db42489eb31e98518bcbca7462e63b1e82edb61a1ef8303dad8b924ea91
cargo:rustc-env=SCREENPIPE_CLI_MCP_VERSION=0.20.4
```

另一个旧目录 `screenpipe-engine-f03c814d8706f970/output` 修改于 `2026-12-03T18:14:27+0800`，仅有 Swift rpath 输出；没有拿该旧目录作为本次身份依据。逐项重算真实 bundle 的 98 文件 size／SHA-256 仍与 manifest 一致，供给变量未留在当前 shell。

**结论边界**：现有真实 bundle 在 `required=1` 下被 build script 接受，输出的预期摘要／版本正确；`cargo check` 不链接可执行制品、不执行 `current_exe().parent()/mcp` 的实际部署解析、不验证 Bun、归档／npm 或 App 资源复制。build script 不检查 `Distribution blocked`，因此其成功与本地 payload 门禁因 `@hono/node-server@1.19.9` 缺原始许可正文而拒绝并不矛盾，更不代表分发获准。没有改 workflow、下载／安装依赖、发布或运行 App；CLI 类型检查阻塞、T009 原生阻塞及其他剩余条件不变。T025 保持 `[ ]`，FR-008 保持 `blocked`，其余 Task／FR／SC 不提升。（该限制已由 2026-12-10 编译期分发门禁切片取代。）

## T025 调用方预期身份校验切片（2026-12-04）

实施基线为 `bedb3f8d069e52041890c5be91b627786efe6433` 加本节六份产品／测试文件差异。基线已有 MCP 必需内容、文件集合／摘要、包内版本一致及已收集许可缺项校验，但没有与调用方持有的预期 manifest 摘要／版本比对，也未在 stage 清理前拒绝与仓内 MCP 版本不同的自洽供给。基线参数解析器会接收但忽略未消费的参数，红测实际表现为错误期望值仍 exit 0，不是 unknown argument；历史 43 项夹具或真实 bundle 的 `cargo check` 不能代替这项校验。

### 已实施行为与信任边界

- `validate-mcp-package` 可选接受成对的 `--expect-mcp-manifest-sha256`／`--expect-mcp-version`；缺一个参数、不是 64 位小写 SHA-256、版本为空白或内容不匹配均拒绝。不传时保留原内容／许可缺项检查。
- CLI 复用共享 `verifyMcpBundle()` 的 `expectedIdentity`，摘要与 JSON 解析使用同一次读取的 manifest 原始字节，不另写摘要算法。只重排 JSON 或同版本内容重封也不能匹配旧期望摘要；正确期望值不绕过缺包、坏内容或许可检查。可选 API 一旦提供预期身份，缺包也不再按普通无供给开发包放行。
- `stage` 在清理旧 stage／状态前，将相邻 MCP 版本与仓内 `packages/screenpipe-mcp/package.json` 比较；旧版本即使内部自洽也拒绝，旧状态和 sentinel 字节保持不变。无 MCP 的普通开发 smoke 继续可用。
- **调用方提供的期望值匹配不等于已核实宿主编译身份**。此切片不读取二进制身份、不从 bundle 自报值建立外部信任，不改 release 接线或执行包内代码，也不是完整分发权利审查。

### 红绿轨迹与精确命令

命令均从 worktree 根运行，Bun `1.4.5 (a7733435c)`；本机日志保存在 ignored `target/t025-expected-identity-eval.ZNVnEb/`，每条命令的 stdout／stderr／exit 分开保存。各轮计数不相加：

```bash
bun --no-install --no-env-file test packages/cli/npm-e2e/lib/mcp-payload.test.ts --test-name-pattern '调用方预期身份|旧版本 MCP'
# red：exit 1；3 pass／9 fail／31 filtered out／17 expect() calls，12 项。
bun --no-install --no-env-file test packages/cli/npm-e2e/lib/mcp-payload.test.ts --test-name-pattern '同版本内容重封'
# reseal-red：exit 1；0 pass／1 fail／43 filtered out／2 expect() calls，1 项。
bun --no-install --no-env-file test apps/screenpipe-app-tauri/scripts/stage-mcp-bundle.test.ts --test-name-pattern 'verify 比较调用方|verify 拒绝无效'
# shared-red：exit 1；0 pass／3 fail／14 filtered out／3 expect() calls，3 项。

bun --no-install --no-env-file test packages/cli/npm-e2e/lib/mcp-payload.test.ts --test-name-pattern '调用方预期身份|旧版本 MCP'
# identity-green（首次复验）：exit 1；12 pass／1 fail／31 filtered out／30 expect() calls，13 项。
bun --no-install --no-env-file run --cwd packages/cli test:payload
# payload-green：exit 0；56 pass／0 fail／188 expect() calls，两文件，[2.14s]。
bun --no-install --no-env-file test apps/screenpipe-app-tauri/scripts/stage-mcp-bundle.test.ts
# shared-green：exit 0；16 pass／0 fail／94 expect() calls，单文件，[248.00ms]。
```

初始红测的 9 项失败暴露错摘要／版本、不完整／无效参数、原始字节变化及旧版本 stage 被放过；3 项既有保护通过。随后增加同版本自洽重封红测，旧预期摘要也被放过。共享红测发生在接口归一前，包含后来删除的重复平铺接口测试，最终只保留 `expectedIdentity`，不是新增三个共享测试。

首次定向复验仅剩诊断语言断言错误：旧版本已经正确 exit 1，测试却要求英文 `version`；实际为 `[stage-mcp-bundle] manifest 版本 0.20.3 与 package.json 0.20.4 不一致`。改为断言这一具体诊断后，两组完整回归均 exit 0，未放宽为任意失败。56 项中包括原有 Linux payload 与四平台离线 npm pack／解包合成夹具，不能称为四平台原生／真实制品通过；与历史 43／14 项分别记录。

### 本轮被测源码身份

以下摘要在上述最终回归后采集，采集前未再改产品／测试源码；原始清单为 `sources-after-eval.sha256`。历史 payload／T009 节中的摘要表保持原样，不把旧测试结果改绑到本轮字节：

| 文件 | SHA-256 |
|---|---|
| `apps/screenpipe-app-tauri/scripts/stage-mcp-bundle.ts` | `378eded3375d0fc37ef841583e4e44e2bc3afbe1f3a241f138ba943c01207107` |
| `apps/screenpipe-app-tauri/scripts/stage-mcp-bundle.test.ts` | `e648f8c35f102b39d4a637b54f4679afa967e7397e9b97e129a4be4df7548bba` |
| `packages/cli/npm-e2e/cli.ts` | `eafd8f3c30fdbdd0b0ce365fdb6540b8c04ec7e8d1bed38343c4bece7c22b4ed` |
| `packages/cli/npm-e2e/lib/stage.ts` | `e4faf0f326b514624578cf416084d63a2177c3d5efefa07a8f29c0dcd3de1972` |
| `packages/cli/npm-e2e/lib/mcp-payload.ts` | `946391ec71f15aeae24c40e80b723b57a184fe9f7ea4222fa29d9278bd968c7a` |
| `packages/cli/npm-e2e/lib/mcp-payload.test.ts` | `e6019cda0109daf0d5d98816a47965ba30a0d130a8697579c9201c28277f5271` |

旧 `target/t025-mcp-payload-eval.xN33Fp/check-evidence.py` 与 `target/t003-commit-evidence-check.py` 将历史文件摘要同当前工作树比较；本轮改过这些源码，不能直接以它们求绿或修改历史 SHA 表。历史身份按对应提交核对，本轮按本节六份摘要与新日志单独核对。CLI `tsc` 历史 exit 2（缺 `bun`／`node` 类型定义）仍未解除，本轮未安装类型依赖，也未宣称类型检查通过。

### 本轮证据一致性与真实包拒绝复验

```bash
python3 -I target/t025-expected-identity-eval.ZNVnEb/check-current-evidence.py "$PWD"
# exit 0：本轮六份源码与红绿日志匹配，验收新节唯一；历史章节、FR 与 25 个 Task 状态保真。
bun --no-install --no-env-file target/t025-mcp-payload-eval.xN33Fp/validate-real-bundle.ts apps/screenpipe-app-tauri/src-tauri/mcp
# exit 0：正确观测到 Distribution blocked 拒绝；manifest 仍为 20459db42489eb31e98518bcbca7462e63b1e82edb61a1ef8303dad8b924ea91。
```

两条脚本均为本机 ignored 附件；新一致性检查以保存的 `bedb3f8d0` 基线文档核对历史章节，不改写旧表、不重跑过期脚本求绿。拒绝自检成功不代表真实包可分发，也不是重新构建或运行 MCP。

### 未执行与剩余条件

本切片不改 workflow、Rust manifest／lock 或 T010／T011 消费代码，不安装／下载／上传，不运行原生测试、App、发布或真实授权，不重建现有真实 stage。共享 stage 脚本属于输入指纹的一部分，本轮修改后不能声称旧真实 bundle 的指纹代表当前源码；其既有 98 文件与许可阻塞证据仍按原身份记录。`@hono/node-server@1.19.9` 缺原始 LICENSE／NOTICE 正文的分发阻塞未解除，不改通知文件求通过。

release 宿主身份接线、固定 Bun、真实可分发材料、App 原生、归档／npm 发布前必需门禁和平台运行仍待完成；T025 保持 `[ ]`，FR-008 保持 `blocked`，其他 Task／FR／SC 及 140 T020／T021 义务不提升。

## T025 编译期分发门禁切片（2026-12-10）

本切片在 CLI `screenpipe-engine` 的 `build.rs` 中接入 `THIRD_PARTY_NOTICES.md` 校验；`mcp_bundle::resolve_in` 未修改，桌面／ACP 运行期校验语义不变。显式 MCP 供给必须包含恰好一个 `## Distribution blocked` 标题（标题后至少一个空格或 Tab，允许额外前导／尾随空白与 CRLF），其标题后正文去除首尾空白后必须严格等于 `None. Every detected package had at least one LICENSE/NOTICE file.`；缺文件、缺标题、重复标题、未解决正文、非 UTF-8、超出 4 MiB 或非普通文件均在编译期失败。真实 bundle 被拒时应重新生成并复核供给，不得编辑通知文件或放宽门禁求通过。

红测先于实现：在 build script 尚未调用 notices 校验时，三个拒绝用例均失败（exit 101，`0 passed; 3 failed`；日志 `/tmp/t025-build-rejects-red.txt`）。实现后，标题空白兼容用例 exit 0（`1 passed; 0 failed`；`/tmp/t025-whitespace-green.txt`），`cargo test --locked --offline -p screenpipe-engine --lib cli::mcp_bundle::tests -- --nocapture` exit 0：`14 passed; 0 failed; 1757 filtered out`，日志 `target/t025-distribution-gate-final-20261210.xBalgt/mcp-tests.log`；该回归中的 `build_rejects_distribution_blocked_notices` 一个测试覆盖四种拒绝输入（未解决正文、空正文、缺标题、`##` 后无分隔空白）。`rustfmt --check crates/screenpipe-engine/build.rs crates/screenpipe-engine/src/cli/mcp_bundle.rs` exit 0（`target/t025-distribution-gate-final-20261210.xBalgt/rustfmt.log`）；无供给 `env -u SCREENPIPE_CLI_MCP_REQUIRED -u SCREENPIPE_CLI_MCP_BUNDLE_DIR cargo check --locked --offline -p screenpipe-engine --bin screenpipe` exit 0，日志 `no-bundle-check-final.log`；`cargo test --locked --offline -p screenpipe-engine --lib cli::agent::tests -- --nocapture` exit 0：`49 passed; 0 failed; 1722 filtered out`，日志 `cli-agent-tests-final.log`。真实 `apps/screenpipe-app-tauri/src-tauri/mcp` bundle 的只读负例以 exit 101 被拒，stderr 为 `invalid CLI MCP supply: MCP bundle Distribution blocked section is unresolved`，日志 `real-blocked-bundle-final.log`；拒绝源于 `@hono/node-server@1.19.9` 缺原始 LICENSE／NOTICE 正文，保持正确的 blocked 状态。

本轮源码摘要：`crates/screenpipe-engine/build.rs` `ea7d9968adc864547ac734e36e88f16d16c530e7ca6407b2f35f2a0c86344ebf`；`crates/screenpipe-engine/src/cli/mcp_bundle.rs` `5769fdd2dac6685d9b0449685607e17a5150c1d182f59aa943ad95a587c8ad35`。测试夹具将声明文件按路径排序，是为满足既有 `resolve_in` manifest 合同，并非第二项产品功能。`cargo fmt --all --check` 的全仓基线仍含无关文件格式差异，本切片只记录修改文件 `rustfmt --check` 通过；既有 SPDX／未使用代码警告未修。

本切片只补本地编译期门禁，不接 `.github/workflows/release-cli.yml`，不证明固定平台 Bun、四平台归档／npm 发布前门禁、正式制品、宿主编译身份、分发权利或平台运行。T025 仍 `[ ]`、FR-008 仍 `blocked`；T009／T010／T011 与 C＋D 整体状态不提升。

## T025 显式校验器仓内版本合同补强（2026-12-08）

本次基线为 `4bc8a14ac00fd96a2473681fe23998dd149dd578`。已有 `stage` 路径会把 `packages/screenpipe-mcp` 作为 `packageRoot` 传给共享 `verifyMcpBundle()`，但显式 `validate-mcp-package` 调用遗漏该参数，导致自洽但版本过旧的 MCP bundle 在显式校验中通过。本次仅补齐 `cli.ts` 的同一参数传递，并让测试夹具从仓内 `packages/screenpipe-mcp/package.json` 读取版本；不改 manifest 算法、release workflow、平台 Bun、许可材料或发布行为。

### 已实施行为与边界

- `validate-mcp-package --package-root <dir>` 现在与 `stage` 使用同一仓内 `packages/screenpipe-mcp/package.json` 版本合同；bundle manifest 与仓内版本不一致时，在任何发布／安装动作前拒绝。
- 测试不再硬编码当前版本号；版本升级时，匹配夹具跟随仓内 package.json，失配夹具使用独立的 `0.0.0-mismatch`。
- 该显式命令会通过 `packageRoot` 读取当前仓库的 `scripts/assert-pack-contents.js`，因此适用于仓内 stage／解包验证；脱离仓库的独立 tarball 不应使用这条隐含仓内版本合同。
- 这只是本地校验器的缺口补强，不证明宿主编译身份、固定 Bun、原始许可／分发权利、真实归档或平台运行；T025、FR-008 与 T010 仍保持原状态。

### 红绿轨迹与精确命令

命令从 worktree 根执行，Bun `1.4.5 (a7733435c)`：

```bash
# 临时移除 cli.ts 的 packageRoot 传递后
bun test packages/cli/npm-e2e/lib/mcp-payload.test.ts
# red：exit 1；44 pass，1 fail，161 expect() calls；失配版本用例收到 exit 0，暴露显式校验遗漏。

# 恢复 packageRoot 传递后
bun test packages/cli/npm-e2e/lib/mcp-payload.test.ts
# green：exit 0；45 pass，0 fail，162 expect() calls。

git diff --check
# exit 0
```

### 本轮源码身份

最终回归后采集，采集前未再修改以下三份文件：

| 文件 | SHA-256 |
|---|---|
| `packages/cli/npm-e2e/cli.ts` | `14a194477dfbe38762fe1e7e936667a00c06fad4c2958e6cf4314ae5a6f6430f` |
| `packages/cli/npm-e2e/lib/mcp-payload.test.ts` | `2dca14df6f2d6f5c2662577bd224a1585891e3ab1be1225f96d592c2142c68a1` |
| `packages/cli/npm-e2e/README.md` | `cc2082a26bdd9e1c0ebfe6973b2d276ac186b0e7375125647ba58054d130bd19` |

未改 `specs/141-rebrand-cd/tasks.md` 的 `[ ] T025` 状态；未运行类型检查、原生构建、发布、安装或上传。

## T009 未完成检查点（2026-12-03）

**不是桌面交付完成**：stage/hook、五份 Tauri 资源配置、core 校验、ACP stdio/HTTP、App 编译身份及预热、本地认证源码已落盘；`build.rs`、`main.rs`、`pi.rs` 的新增接线及预热测试尚未经过原生编译。当前没有 `src-tauri/mcp/screenpipe-mcp.bundle.json`，缺资源时构建按设计明确失败，不回退 registry，也不编入空摘要继续。T009 保持 `[ ]`，T010/T011 不由此解锁为已验收。

### 已运行的局部验证

所有未注明 `cd` 的命令从本 worktree 根执行；Bun 1.4.5、Vitest 1.6.1，workspace Cargo 使用下列显式 1.94 工具链，不代表 App 官方原生构建的工具链版本。core 过滤器最后一次先列举 8/66 项再执行：

```bash
PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" cargo test -q -p screenpipe-core --features acp --lib agents::mcp_bundle::tests -- --list
# exit 0；8 项
PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" cargo test -q -p screenpipe-core --features acp --lib agents::acp::runtime::tests:: -- --list
# exit 0；66 项
PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" cargo test -q -p screenpipe-core --features acp --lib agents::mcp_bundle::tests
# exit 0；8 passed，0 failed，810 filtered out
PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" cargo test -q -p screenpipe-core --features acp --lib agents::acp::runtime::tests::
# exit 0；66 passed，0 failed，752 filtered out
```

core 八测覆盖摘要/版本绑定、缺 manifest/必需入口、坏 hash/未声明文件、越界/重复路径/链接及身份变量缺失；runtime 包含实际执行临时假 Bun 后检查 argv/env 的测试，证明该 helper 使用本地入口、`LOCAL_ONLY=1` 且移除 generic/cloud key。这不是实际 Bun/MCP 服务启动，也不是 OS 级断网证明。

以下测试仅借用已存在的依赖目录；本轮未 install、未改 lock，也未把临时链接提交。App 与 MCP 链接分别只服务相应测试，命令结束后显式 `unlink`，未改链接目标：

```bash
ln -s /Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe/apps/screenpipe-app-tauri/node_modules apps/screenpipe-app-tauri/node_modules
bun test apps/screenpipe-app-tauri/scripts/stage-mcp-bundle.test.ts apps/screenpipe-app-tauri/scripts/build-frontend.test.js
# exit 0；18 pass，0 fail，97 expectations（stage 11、前端构建入口 7）
unlink apps/screenpipe-app-tauri/node_modules

ln -s /Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe/apps/screenpipe-app-tauri/node_modules packages/screenpipe-mcp/node_modules
packages/screenpipe-mcp/node_modules/.bin/vitest run --root packages/screenpipe-mcp src/client.test.ts src/bundled-skills.test.ts
# exit 0；2 files / 38 passed（client 27、bundled skills 11）
unlink packages/screenpipe-mcp/node_modules

PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" rustfmt --check --edition 2021 --config skip_children=true crates/screenpipe-core/src/agents/mcp_bundle.rs
git diff --check
# 两项 exit 0；不是 runtime/build/main/pi 四个整文件的 rustfmt 全绿声明
```

stage 测试使用合成 dist 与依赖 LICENSE 夹具，覆盖缓存命中仍验内容、输入变化、缺入口/坏 manifest/越界/链接/未声明文件、失败保留旧包、五份资源配置与早退前 stage、缓存复用保留分发 blocked。client 测试覆盖 local-only 只用显式 `SCREENPIPE_LOCAL_API_KEY`、缺 key 零 discovery、一次性提示与旧非 local-only 行为；没有读取真实 SecretStore/Keychain/SQLite。bundled skills 22 项正文与 canonical 文件一致；CLI 技能生成物原先陈旧，来源是已提交的 `81a566ace`，已在 `e18df84c2` 单独同步，不夹入 T009 手写行为。

失败轨迹也保留：未提供 App 测试依赖时，上述两脚本联合命令为 exit 1，stage 11 pass，前端文件在加载 `@generaltranslation/icu` 时失败；只提供 App 链接而从 MCP root 运行 Vitest 也曾因 `vitest/config` 解析失败而 0 test。补足各自临时解析路径后才得到上述 18/38 通过；这没有补齐真实 MCP 运行依赖。

### 失败与未执行项

1. 真实 stage 命令：

   ```bash
   bun -e 'import { ensureMcpBundleStage } from "./apps/screenpipe-app-tauri/scripts/stage-mcp-bundle.ts"; await ensureMcpBundleStage();'
   # exit 1；Could not resolve: "@modelcontextprotocol/sdk/server/index.js"
   ```

   当时临时链接的依赖树没有 SDK；只读锁/cache 核查还发现锁定闭包缺 `zod@4.3.5`。当前再次核对固定 lock：MCP 包自身解析 `@modelcontextprotocol/sdk@1.27.1`、`zod@3.25.76`、嵌套 `@modelcontextprotocol/sdk/zod@4.3.5` 与 `fflate@0.8.2`，相关 tarball URL 指向 `registry.npmmirror.com`，不是上游 `registry.npmjs.org`；固定 lock 内容不等于上游来源已核验。SDK 1.27.1 与 zod 3.25.76 的精确 Bun 缓存目录存在，但 `zod@4.3.5` 的缓存 glob 无匹配，不能由前两者推出闭包可用。当前 worktree 的 `packages/screenpipe-mcp/node_modules`、`dist`、`apps/screenpipe-app-tauri/src-tauri/mcp` 均不存在。stage 脚本只调用本机 Bun 构建，明确拒绝 install／npm pack／publish／`bun x`；`Bun.build({packages:"bundle"})` 仍须解析完整依赖。故在离线且不安装依赖的约束下无法产出真实 stage；不以缓存命中作为已可构建证据，不手拼依赖、不改 lock 制造产物。最终确认真实 stage manifest 不存在。
2. HTTP 测试命令（当时有 MCP 临时依赖链接）：

   ```bash
   packages/screenpipe-mcp/node_modules/.bin/vitest run --root packages/screenpipe-mcp src/client.test.ts src/http-server.test.ts
   # exit 1；client 27 passed；HTTP 0 test（模块加载失败）
   # Failed to load url @modelcontextprotocol/sdk/client/index.js ... Does the file exist?
   ```

   HTTP local-only 源码与两个参数用例已补，但没有执行通过证据；不是 HTTP 断言失败，也不是整包全绿。`src/client-transport.test.ts` 的 beforeAll 需先 build，因此本轮未运行；实际 stage 目录、实际 Bun、隔离 HOME 下的 stdio/HTTP initialize/tools/resources 合同仍 not-run。
3. 官方原生预检曾显示队列 idle、共享 sccache 端口 4226 连接拒绝（61）；停在编译前，未启停缓存、未另起服务，也未裸跑 Cargo/Tauri。未执行本轮 `bun run test:tauri mcp_prewarm_handles_success_nonzero_spawn_failure_and_timeout_reaping -- --list` 或实际测试；未执行 `bun run build:tauri:dev`，没有 Tauri 实际复制路径、编译身份匹配或签名 App 证据。
4. 本轮未重跑全量 typecheck、全量 MCP/core、clippy；未运行 Windows/Linux、真实 OAuth、持续采集、真实安装或 140 T020/T021。既有 runtime/build/main/pi 格式债未整文件扫改。

### 内容身份与信任边界

```bash
bun -e 'import { computeSourceFingerprint, defaultMcpBundlePaths } from "./apps/screenpipe-app-tauri/scripts/stage-mcp-bundle.ts"; const paths = defaultMcpBundlePaths(); console.log(JSON.stringify({ bun_version: Bun.version, source_fingerprint: await computeSourceFingerprint({ repoRoot: paths.repoRoot, packageRoot: paths.packageRoot, stageScriptPath: paths.stageScriptPath, bunVersion: Bun.version }) }, null, 2));'
```

在 `e18df84c2` + 本 T009 源码差异上得到 Bun `1.4.5`、源码输入 SHA-256 `80caab91f5cc060649efc345b34d353630f21b9a7a4517cf1083f26ad30823ec`。这是**源码输入指纹**，不是 bundle manifest/产物摘要；后两者因未成功构建而不存在，不填写伪造值。下一次实际 stage 仍须记录其 `source.git_commit`、fingerprint、Bun 版本、manifest 原始字节 SHA-256 及逐文件身份。

App build.rs 的 `cargo:rustc-env` 只作用于 App crate；main 必须在 hidden mode 前用自身 `env!` 覆盖预期摘要/版本，core 环境变量仅传输。manifest 不能自行建立信任。文件检查、打开到执行之间仍有文件系统竞态，`O_NOFOLLOW` 仅 Unix；不声称抵御能改写 App 二进制或控制构建机的攻击者。许可收集是已安装依赖图的辅助证据，不是完整 bundle 成分/权利审计；真实产物及第三方材料尚未收集，分发保持 blocked。

### 解除条件

- **依赖/真实 bundle**：在当前 worktree 提供与 `packages/screenpipe-mcp/bun.lock` 一致的完整依赖闭包（SDK `1.27.1`、顶层 `zod@3.25.76`、嵌套 `@modelcontextprotocol/sdk/zod@4.3.5` 及其余 lock 项），不替换版本；核实受信任的包来源／许可材料；随后成功 stage、复验内容并记录产物身份，跑 HTTP 与 built/staged transport。精确缓存存在不等于依赖已安装或真实 stage 可用。
- **原生**：既有共享 sccache 4226 恢复可用，重新协调机器级时段并检查官方队列；先通过官方封装列举并运行非零预热过滤器，再做获准的无安装 `build:tauri:dev` 资源复制/编译身份验证。缓存不可用继续停止，不作本地编译回退。
- 上述完成只可能关闭 T009 的适用本地合同；T010/T011、第三方分发审查、多平台及 140 真实运行义务仍分别验收。

## T009 锁定依赖恢复与真实产物复验（2026-12-04）

**仍是未完成切片**：本节补记新的实际结果，不改写上节 2026-12-03 的 stage／SDK／原生失败，也不与其测试数相加。被测源码为 `19ca91b2fa14fb478f3c9a8eaff911800eb5b1e1` 加本次许可收集器及三支回归测试差异；manifest 的 `source.git_commit` 记录该 HEAD，不代表当时工作树无差异。App 编译／预热／资源复制、T025／T010／T011 和分发审核均未因此完成；T009 保持 `[ ]`，FR-008 保持 `blocked`，其余 FR／SC 状态不提升，140 T020／T021 义务不关闭。

### 一次锁定依赖恢复与输入身份

用户狭义授权仅覆盖一次 MCP frozen-lock／ignore-scripts 恢复及必要 registry 下载，不含 App 安装／启动或发布。先确认仓根与 MCP package.json 无上层 workspace 声明、MCP 自有 lock 的 workspace 根为 `""`，再执行：

```bash
bun install --cwd /Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe-worktrees/feature-rebrand-cd/packages/screenpipe-mcp --frozen-lockfile --ignore-scripts --no-env-file --no-progress
# exit 0；Bun 1.4.5；202 packages installed；没有执行 lifecycle scripts
node target/t009-locked-deps-eval.K7oP9m/verify-dependencies.mjs
# exit 0；SDK 1.27.1、顶层 zod 3.25.76、SDK 嵌套 zod 4.3.5、fflate 0.8.2、Vitest 4.0.18
```

证据目录为 `target/t009-locked-deps-eval.K7oP9m/`：`install.*`、`versions.*`、`before.sha256`／`after.sha256`。安装前后 hash 比较 exit 0；只有 `packages/screenpipe-mcp/node_modules` 从不存在变成普通目录，仓根和 App 的 node_modules 仍不存在，没有用符号链接借用其他 worktree。锁内 tarball URL 为 `registry.npmmirror.com`；本次 frozen 恢复不等于独立核验上游来源或再分发权利，不修改 lock，也没有再次安装或扩大范围。

| 输入 | 本轮 SHA-256 |
| --- | --- |
| `packages/screenpipe-mcp/package.json` | `60835897c8a5741214b096da2017d0dc0f002f4037dba7332020888d327ec125` |
| `packages/screenpipe-mcp/bun.lock` | `7ee3d2a8413c2d03972c81c097e26b104faba964654761a57074b2408bb9a084` |
| `packages/screenpipe-mcp/src/generated/bundled-skills.ts` | `011d075cfaa26be07a1e0d8df36dbf1f8eee63649fe500034b0bdd3e0b0625ab` |
| `apps/screenpipe-app-tauri/scripts/stage-mcp-bundle.ts` | `e8d07cc042105fadf665b56b3bc56dc3bfdcd4d7353b38ac7857a58836972217` |
| `apps/screenpipe-app-tauri/scripts/stage-mcp-bundle.test.ts` | `ed928620cbc881163fd07460f3863bcaf97db1abf4b69cb1fa3d95bdd1fbf1e4` |

生成的 bundled skills 与安装前摘要相同。node_modules、dist 和 `src-tauri/mcp` 已核实为 ignored，不提交下载依赖或构建产物。

### 许可收集器：先红后绿

首次真实 stage exit 0，生成 97 文件，输入指纹 `80caab91f5cc060649efc345b34d353630f21b9a7a4517cf1083f26ad30823ec`，manifest SHA-256 `f493a8220b0c9b778a242f1a82b7f435641dd27be7788dc5f6f043b2108624ee`。但通知含六条 Node 内置模块缺包误报，并漏收 SDK 嵌套 zod 的许可，不能把该次 stage 成功写成许可完整。

```bash
bun --no-env-file test apps/screenpipe-app-tauri/scripts/stage-mcp-bundle.test.ts --test-name-pattern 'Node 内置模块|按声明者目录'
# exit 1；0 pass、2 fail、11 filtered out：多出六个内置模块，且缺 fflate@0.8.1/LICENSE
bun --no-env-file test apps/screenpipe-app-tauri/scripts/stage-mcp-bundle.test.ts --test-name-pattern '同版本的不同安装位置'
# exit 1；0 pass、1 fail、13 filtered out：同版本嵌套安装的 nested-only 未被遍历
bun --no-env-file test apps/screenpipe-app-tauri/scripts/stage-mcp-bundle.test.ts
# exit 0；14 pass、0 fail、87 expect() calls
```

红测分别在 `license-red.*` 与 `license-same-version-red.*`，修复后的整文件结果在 `license-green.*`。以 `node:module.isBuiltin` 排除内置模块；按声明者目录解析依赖、按真实安装目录防环，不因同名同版本而跳过另一个安装位置的传递依赖。许可按 name@version 合并，同目标正文或声明不一致即抛“许可内容冲突”，不静默覆盖并保留旧 bundle。三支新增测试还覆盖依赖环、两版本许可原文、同版本只保存一次及冲突后旧 manifest 字节不变。

联合前端入口复验也保留失败：`bun --no-env-file test apps/screenpipe-app-tauri/scripts/stage-mcp-bundle.test.ts apps/screenpipe-app-tauri/scripts/build-frontend.test.js` 为 exit 1，14 pass、1 fail、1 error，前端文件加载 `@generaltranslation/icu` 失败（`stage-tests.*`）；没有扩装 App 依赖，不能写成本轮前端 7 项通过。上节历史 18 项不改写。

### 修复后真实 stage 与内容身份

```bash
bun --no-env-file target/t009-locked-deps-eval.K7oP9m/stage.ts
# exit 0；源码输入指纹变化，reused=false；98 个清单文件，版本 0.20.4
```

该取证脚本调用仓内 `stageMcpBundle()`，再用 `verifyMcpBundle()` 核对输入指纹与整个 manifest，并计算原始 manifest 字节 SHA-256。结果保存在 `stage-after-license-result.json`、`stage-after-license.*`，首次 97 文件结果另存 `stage-result.json`／`stage.*`，未覆盖。构建器为 Bun `1.4.5`；输出目录 `apps/screenpipe-app-tauri/src-tauri/mcp/`，清单文件数 98 不包含 manifest 自身。

| 内容身份 | 值 |
| --- | --- |
| `source.git_commit` | `19ca91b2fa14fb478f3c9a8eaff911800eb5b1e1`（加上述收集器工作树差异） |
| `source.fingerprint` | `b17b3059193dea8ed41c3d9c1a66c103ebd810c48c49cacdaba13dfbbc4c218c` |
| manifest 原始字节 SHA-256 | `20459db42489eb31e98518bcbca7462e63b1e82edb61a1ef8303dad8b924ea91` |
| `dist/cli.js`，734,085 B | `57b83cd222b87ecdf31c5f2bfbf23062c33122b2c9f2d70cfd1e4db0b986f5cc` |
| `dist/http-server.js`，637,644 B | `5893df132bcd2d0591ff3ae3abc9f5d98b3c2969a4344e9d3e46ffa7ef2cf4b5` |
| `dist/index.js`，683,940 B | `cfcf80f8bf748f4d4a8f98b35a248a2021ddf1f473e393963a474b8dfc387740` |
| `THIRD_PARTY_NOTICES.md`，8,126 B | `30de722b8eaf33f18e486ffcf1c63ca786c62ad6e714d9888c1803432ff9f6f3` |

六条内置模块误报已消失，`zod@3.25.76` 与 `zod@4.3.5` LICENSE 都已逐字保留。`distributionBlocked` 仍有且仅有 `@hono/node-server@1.19.9: no LICENSE/NOTICE file in installed package`；其安装根仅有 README、dist、package.json，不补写／伪造第三方正文。该遍历以源码静态 bare import 为根，沿安装包声明的依赖图收集，不是 Bun 实际内联代码的完整成分清单或权利审核，故**真实 stage 成功与分发 blocked 同时成立**。`readDistributionBlocked` 读失败返回空列表的既有宽松行为未在本切片修改；stage 复用先由 `verifyMcpBundle` 要求通知文件存在并通过文件集合和内容校验，不以空列表单独证明可分发。

### 定向包测试、类型检查与 staged Bun 双传输

```bash
bun --no-env-file run --cwd packages/screenpipe-mcp test src/client.test.ts src/bundled-skills.test.ts src/client-transport.test.ts src/bundled-skills-transport.test.ts src/self-contained-pack.test.ts src/pack-contents.test.ts src/http-server.test.ts
# exit 0；Vitest 4.0.18；7 files／91 tests passed
bun --no-env-file run --cwd packages/screenpipe-mcp typecheck
# exit 0；tsc --noEmit
node target/t009-locked-deps-eval.K7oP9m/verify-staged-transport.mjs /Users/pis/.bun/bin/bun
# exit 0；3 个场景通过：stdio 有 key、stdio 缺 key、HTTP 有 key
```

91 项的构成为 HTTP server 33、client 27、client transport 5、pack contents 10、self-contained pack 3、bundled skills transport 2、bundled skills 11（`mcp-tests.*`）；不是整包 28 个测试文件全绿，也不与历史 38 项相加。beforeAll 会重建 package 的 dist；这一批结束后才执行 staged 取证，不与真实 stage 并行；后者验证的是 `src-tauri/mcp`，不拿 package/dist 冒充随包目录。包 typecheck 记录在 `mcp-typecheck.*`。

实际 staged 验证记录在 `staged-transport.*` 与 `staged-transport.UldKsH/result.json`。控制脚本用 Node `v24.19.0` 与已安装 SDK 驱动客户端，**被测服务用本机 Bun 1.4.5 执行 staged `dist/cli.js`**，先逐条核对 98 文件 size／SHA-256，结束后确认 manifest 未改。子进程使用临时 HOME／cwd、空 PATH／NODE_PATH、独立空 Bun cache、`--no-install --no-env-file`、`SCREENPIPE_MCP_LOCAL_ONLY=1`；有 key 场景仅显式传入合成 `SCREENPIPE_LOCAL_API_KEY`，无通用 API key，不指向真实 3030，也未调用真实录制／凭据接口。staged 目录及其祖先没有 node_modules；控制脚本读取 MCP 安装树不等于被测产物依赖该安装树。

- stdio 有 key／缺 key：均 `initialize` 为 `screenpipe@0.20.4`，逐项核对 32 个工具名与 3 个 resource URI：`screenpipe://context`、`screenpipe://guide`、`screenpipe://guide/pipes`。缺 key 只提示一次，不运行认证发现。
- HTTP：实际 argv 为 `bun --no-install --no-env-file --preload <仓内 discovery-isolation.cjs> <staged dist/cli.js> --http --port 48751`，只监听 loopback。`/health`、`initialize` 为 `screenpipe-http@0.20.4`、`tools/list` 精确为 `search_content`／`search-chats`／`screenpipe-skills`；无 resources 能力，不能写成 HTTP 已提供 stdio 的三项 resource。调用只读内置 skill catalog 得到 22 项，不访问后端。DELETE 终止会话后 health 的 sessions=0，子进程经 SIGTERM 退出并等待回收；临时 HOME 已清理。
- 三个审计文件都只有 `loaded` 事件，没有 candidate／exec／execFile／forbidden 事件；stderr 不含合成 key。审计通过仓内 preload 在应用层拦截发现子进程与非夹具 fetch，**不是 OS 级网络隔离或对动态原生网络调用的证明**。这也不是实际 hidden ACP 会话、App 预热或 Tauri 资源复制。

上述脚本／日志位于 ignored target，仅作为本机取证附件；可长期保留的命令、结果、源码与产物摘要已记在本节。清理 target 后不能假定脚本／原始日志仍存在。仓内 0.20.4 不等同 npm 同号 tarball，与盘点时 0.22.0 的完整工具／错误合同等价性仍 not-run。

### 剩余解除条件

- 依赖闭包、实际 stage 和本机 Bun 双传输的上述局部阻塞已解除；**App 原生编译／预热测试／实际资源复制与宿主编译身份尚未验证**。本轮未重探共享 sccache 4226，也未占用原生队列；连接拒绝只保留为历史结果。后续仍须先与 AB 协调并检查官方队列／共享缓存，经封装列举、运行非零预热过滤器，再执行获准的无安装资源构建；缓存不可用就停，不裸跑 Tauri/Cargo 或启替代缓存服务。
- 第三方材料、固定平台 Bun 的来源／完整性／原始许可、CLI `bin/mcp/` 供给与发布前门禁、T010／T011 消费及配置保真分别验收。前端入口当前缺 App ICU 依赖，不由本次窄授权扩大安装解决。
- 未运行 App、真实 Provider 授权、持续采集、全量 MCP/core/App、Windows／Linux 原生或 140 T020／T021；不发布、不安装、不重启。本切片不提升 Task／FR／SC 状态。

**后续只读原生预检（2026-12-04T10:16:02Z）**：上述切片提交为 `9fba795a5e6c40afd727b24e810daf7cea88f3df`、工作树干净后，另做一次环境探测，证据在 `target/t009-native-preflight.ptpcxf/`（`observed-at.txt`、`queue.*`、`sccache-port.*`）。精确命令与结果：

```bash
bun --no-env-file run --cwd apps/screenpipe-app-tauri build:tauri:status
# exit 0；[native-build-queue] idle
/usr/bin/nc -vz -w 2 127.0.0.1 4226
# exit 1；nc: connectx to 127.0.0.1 port 4226 (tcp) failed: Connection refused
```

这是某一时刻的队列／TCP 探测，不是可用性保证；端口拒绝连接不证明服务未安装，也未检查服务配置或运行 sccache 协议检查。AB 会话确认自身没有占用或预留原生时段，不覆盖其他会话排期，也不构成新增执行授权。因既有共享缓存不可用，**停止在预检**：未运行 `test:tauri`（包括 `-- --list`）、原生构建或 bindings，未请求编译槽、未启停／替换缓存、未安装依赖或启动 App。现有 stage 未强制重建，产物身份不变；T009 仍 `[ ]`、FR-008 仍 `blocked`，`@hono/node-server@1.19.9` 许可缺项与 App 原生验收分别保持开放。

## T009 Hono 固定来源与许可缺口复核（2026-12-05）

在 `43cac6090d34e4f1ea71e451ad7da9ce6aa876f9` 的干净树上，只做 `@hono/node-server@1.19.9` 的公开来源取证。未改产品、依赖／lock、收集器、通知或旧 bundle；不是产品测试或分发审核，不改变历史 stage／测试记录，T009／T025 保持 `[ ]`，FR／SC 与 140 义务不提升。

### 来源与内容身份

- npm 官方元数据：[1.19.9](https://registry.npmjs.org/@hono%2fnode-server/1.19.9) 的包名／版本与安装包相同；`gitHead` 为 `26f5e89da0abd87752da1f35dc01010f1d428648`。
- `git ls-remote` 的 `refs/tags/v1.19.9` 为 `72722b6d0afed730ef614343661f104300e89c11`，解引用为同一 `gitHead`；tag 只是本次来源线索，后续引用使用固定 commit。
- [官方归档](https://registry.npmjs.org/@hono/node-server/-/node-server-1.19.9.tgz) 23,781 B，SHA-256 `a6c2c236d9a9a0191b4ec19f06b7cf20bc0578bbe6422ffd7eeebc92d1d136e9`，SHA-1 与 registry `shasum` 相同；SHA-512 为 `sha512-vHL6w3ecZsky+8P5MD+eFfaGTyCeOHUIFYMGpQGbrBTSmNNoxv0if69rEZ5giu36weC5saFuznL411gRX7bJDw==`，与当前 lock 一致。归档 54 个普通文件与已安装包逐字节相同，无需安装或执行包内容；只核对这一项，不推广到整个镜像依赖闭包。
- 固定提交的 [package.json](https://raw.githubusercontent.com/honojs/node-server/26f5e89da0abd87752da1f35dc01010f1d428648/package.json) 为相同名称／版本，声明 MIT；2,632 B，SHA-256 `7ef3e01019b9a73fa93826340f87f1bfa22fcdf2ffa34c2db0322b0ae6b346a5`，Git blob `58fbc79796fbe57bba6b6e4e7d35cf69faaf2644`。
- 固定提交的 [README.md](https://raw.githubusercontent.com/honojs/node-server/26f5e89da0abd87752da1f35dc01010f1d428648/README.md) 为 8,424 B，SHA-256 `16a42165b6ad04b61983877cdee073716a69152c1427b559a2287e0a2695cc8e`，Git blob `e0c5f796fd49ab0bff47244031669921dae0284e`；末尾 `## License` 下只有 `MIT`，不是许可正文。两份原文的 Git blob 均与固定源码树对应项一致。
- 固定 commit 的 `/LICENSE` 请求返回 HTTP 404（curl exit 56）；随后用 GitHub 未截断递归树核实共 66 项，路径不含 `license`／`licence`／`notice`／`copying`／`copyright`。官方归档亦无这些许可命名文件。该组合证据不是“只试一个猜测文件名”或本机安装遗漏；仍不声称完成所有源码注释的法律审查。

### 命令、附件与结果边界

全部从当前 worktree 执行；下载内容各放独占空子目录，Python 用 `-I`，归档只在内存读取、不展开或执行。附件位于 ignored `target/t009-upstream-license.kwj6j5yl/`；前两项保存的元数据／tag 输出已由下面自检核对，来源查询形式如下，其余下载和自检为本轮直接执行的命令：

```bash
curl --fail --silent --show-error --proto '=https' --tlsv1.2 --max-time 60 --output target/t009-upstream-license.kwj6j5yl/npm-metadata/version.json 'https://registry.npmjs.org/@hono%2fnode-server/1.19.9'
git ls-remote --tags https://github.com/honojs/node-server.git 'refs/tags/v1.19.9' 'refs/tags/v1.19.9^{}'
curl --fail --silent --show-error --proto '=https' --tlsv1.2 --max-time 60 --output target/t009-upstream-license.kwj6j5yl/commit-license/LICENSE https://raw.githubusercontent.com/honojs/node-server/26f5e89da0abd87752da1f35dc01010f1d428648/LICENSE
# exit 56；HTTP 404；未取得正文
curl --fail --silent --show-error --proto '=https' --tlsv1.2 --max-time 60 --output target/t009-upstream-license.kwj6j5yl/commit-package/package.json https://raw.githubusercontent.com/honojs/node-server/26f5e89da0abd87752da1f35dc01010f1d428648/package.json
# exit 0
curl --fail --silent --show-error --proto '=https' --tlsv1.2 --max-time 90 --output target/t009-upstream-license.kwj6j5yl/npm-archive/node-server-1.19.9.tgz https://registry.npmjs.org/@hono/node-server/-/node-server-1.19.9.tgz
# exit 0
gh api 'repos/honojs/node-server/git/trees/26f5e89da0abd87752da1f35dc01010f1d428648?recursive=1' > target/t009-upstream-license.kwj6j5yl/commit-tree/tree.json
# exit 0；truncated=false；66 项
curl --fail --silent --show-error --proto '=https' --tlsv1.2 --max-time 60 --output target/t009-upstream-license.kwj6j5yl/commit-readme/README.md https://raw.githubusercontent.com/honojs/node-server/26f5e89da0abd87752da1f35dc01010f1d428648/README.md
# exit 0
python3 -I target/t009-upstream-license.kwj6j5yl/scripts/check-evidence.py
# exit 0；registry SRI＝lock＝归档；54 文件一致；tag＝gitHead；固定源码无许可命名文件；README 仅 MIT；旧 manifest 未变
```

自检还确认旧 manifest SHA-256 仍为 `20459db42489eb31e98518bcbca7462e63b1e82edb61a1ef8303dad8b924ea91`。未验证 registry 签名／完整上游构建可复现性，未重建 98 文件 bundle，未运行 MCP／Tauri／bindings／App，未申请原生队列时段、不下载 Bun，不安装依赖、发布或上传。附件可用于本机复核，清理 target 后不能假定仍存在。

### 结论与解除条件

内容身份得到单项补证，但该固定版本没有可直接补抓的独立许可正文。保留现有收集器的缺项失败语义，不新增“来源声明等于正文”的回退，不手写或复制另一 revision 的许可来冒充对应材料；真实 bundle 分发继续 blocked。解除需能绑定该版本内容的权利方原始许可／归属材料，或另行核定且保留行为的固定替代项；这仍不替代整体内联成分与再分发权审核。机器级原生时段、App 资源复制、固定 Bun 和 CLI／UI 消费入口仍分别开放。

## T009 内容绑定的上游补充许可（2026-12-09）

基线为 `49602c1927a274976e2313ac21765e61df79c5e3` 加本节所列未提交差异。本切片修改共享 stage 收集器与测试，新增 Hono 原文及来源记录；未升级或安装依赖，未改写安装包、第三方正文、release workflow 或 App 当前暂存资源。前节 2026-12-05 的无正文及拒绝记录作为历史保留；本节补足的是精确内容绑定材料，不把另一 revision 的正文冒充 1.19.9 随包文件。

### 来源、内容与实现边界

- `@hono/node-server@1.19.9` 官方归档仍为 23,781 B、54 文件，SHA-256 `a6c2c236d9a9a0191b4ec19f06b7cf20bc0578bbe6422ffd7eeebc92d1d136e9`，发布提交为 `26f5e89da0abd87752da1f35dc01010f1d428648`。安装目录全部非 `node_modules/` 普通文件按 UTF-8 字节顺序排列，以 `相对 POSIX 路径 + NUL + 文件原始字节 SHA-256 小写十六进制 + NUL` 聚合，得 `c09c13fbc5f162558692311d4dd860b95df589e1f97936d0c43cfee325b550fa`。
- 上游在 `58c44121523b418578be5bd911f2b67d8ef73ceb` 新增 MIT `LICENSE`。与发布提交的固定比较结果为 ahead 2，merge base 是发布提交，差异仅 `LICENSE` 新增和 `README.md` 格式／作者信息变化，无源码文件变化。正文 1,101 B、SHA-256 `6895190430d809c4c57a7582ecc2f99acbc2ea39a5dfad20262a41d5b3e91733`，逐字复制到 `packages/screenpipe-mcp/third-party-licenses/@hono__node-server@1.19.9/LICENSE`。原始 URL、两个 revision、归档摘要、比较链接及非独立法律意见的边界保存在同目录 `PROVENANCE.json`。
- 仅当安装包没有 LICENSE／NOTICE 等原文时才采用补充材料；包内原文优先。收集器要求 schema、名称、版本、许可声明、安装内容聚合摘要、正文摘要及可解析 HTTPS 来源匹配，拒绝符号链接。来源真实性和许可适用性依赖已记录的人工复核，收集器不会联网审核，也不凭 HTTPS 或哈希自动证明授权。
- 原文和 `PROVENANCE.json` 一同进入 `THIRD_PARTY_LICENSES/` 与源码输入指纹。复用前重新收集并逐字比对当前通知和许可文件，不再反解析旧通知判断缺项；构建后再次收集，避免沿用构建前已失效的补充许可快照。校验失败不替换旧 bundle，未放宽 CLI 的唯一 `Distribution blocked` 无缺项段门禁。

### 红绿与联动回归

补充许可初始回归为 17 pass／5 fail／102 expect；身份／来源失配和过期复用各另有红测。构建期间改变安装内容的回归在修复前为 0 pass／1 fail／23 filtered／1 expect（原实现错误 resolved），补回构建后收集后纳入以下最终结果。各轮结果不相加。

以下命令均从 worktree 根执行；最后一条是本轮使用的 ignored 本机验证脚本，不是检入工具，清理 `target/` 后不能假定附件仍在。

```bash
bun --no-install --no-env-file test apps/screenpipe-app-tauri/scripts/stage-mcp-bundle.test.ts --test-name-pattern '构建期间安装内容变化'
# 修复前 exit 1；0 pass、1 fail、23 filtered、1 expect；旧实现未拒绝构建中新增文件
bun --no-install --no-env-file test apps/screenpipe-app-tauri/scripts/stage-mcp-bundle.test.ts packages/cli/npm-e2e/lib/mcp-payload.test.ts packages/cli/npm-e2e/lib/linux-payload.test.ts
# 最终 exit 0；Bun 1.4.5 (a7733435c)；81 pass、0 fail、328 expect；3 files
git diff --check
# exit 0
bun --no-install --no-env-file target/t009-license-evidence/validate-real-supplement.ts
# exit 0；隔离构建、内容校验、补充材料逐字比对、再次复用、CLI 成对预期身份校验、四份原输入未变
```

真实验证脚本只把 bundle 输出到独占的 `target/t009-license-evidence/real-platform-HacZMh/bin/mcp/`；使用已有 Bun 和锁定安装内容执行包内构建。未替换 `src-tauri/mcp/`，也未安装、启动或重启 App。结果保存为 ignored `target/t009-license-evidence/real-validation.json`：

| 项目 | 本轮结果 |
|---|---|
| MCP 版本／声明文件数 | `0.20.4`／100 |
| manifest 原始字节 SHA-256 | `8ec4b9271a4ea4a9d35293e748975855b0b1644e5c8cd8118a49f8a312a37290` |
| 源码输入指纹 | `2581a8c7ffeb345638158e51c273be176564495aa096932e80b12bdc81c5665a` |
| 收集器缺项 | `distribution_blocked: []` |
| 再次 stage | `reused: true`，manifest 原始字节摘要不变 |
| CLI 门禁 | `validate-mcp-package --package-root <上述 real-platform 目录> --expect-mcp-manifest-sha256 <上述摘要> --expect-mcp-version 0.20.4`，exit 0，stderr 为空 |

脚本逐字比对复制后的 Hono `LICENSE`／`PROVENANCE.json`；构建前后还核对 `packages/screenpipe-mcp/package.json`、`bun.lock`、`src/generated/bundled-skills.ts` 和 App 现有 `src-tauri/mcp/screenpipe-mcp.bundle.json` 未变。App 现有 manifest 摘要仍为 `2c744ed0e1b09877a71ea5b4b09f5a71a19f0f07d278afe5a373ca5627ef807c`；本节 100 文件隔离产物不能冒充此前已安装的 98 文件产物。

### 本轮文件身份与剩余条件

| 文件 | SHA-256 |
|---|---|
| `apps/screenpipe-app-tauri/scripts/stage-mcp-bundle.ts` | `5c8196062daff61b42aac236d2fbd0c79c03955d7f1c1b9e2513ca5b086e6fcf` |
| `apps/screenpipe-app-tauri/scripts/stage-mcp-bundle.test.ts` | `1101471c2a34bc2f0d8c6da130826248280297611977fdb0fdb85f0ecb36ad30` |
| `packages/screenpipe-mcp/third-party-licenses/@hono__node-server@1.19.9/LICENSE` | `6895190430d809c4c57a7582ecc2f99acbc2ea39a5dfad20262a41d5b3e91733` |
| `packages/screenpipe-mcp/third-party-licenses/@hono__node-server@1.19.9/PROVENANCE.json` | `8eb6ca57509f0975b43712ae6440d2d86a5fe7168ad990349795123b967ca41b` |

本轮解除的是 Hono 原文缺失这一项收集器门禁，**不是独立法律／完整内联成分或再分发权审核**。仅检验隔离真实 MCP 构建与 CLI 内容／许可合同，未重跑 MCP 运行时握手、Tauri／bindings／App 原生构建或预热，未验证新 100 文件产物的安装／资源复制、Windows／Linux 或持续录制；此前原生及暂停态安装证据仅属于其原产物身份。固定四平台 Bun／原始许可、宿主身份与正式出包门禁、真实归档／npm 及平台运行仍待 T025。故 **T009／T025 保持 `[ ]`、FR-008 保持 blocked、T010 未解锁**，不提升 C＋D 或 140 T020／T021；未 push、merge、发布、上传或安装。

## T008 执行证据（2026-12-03）

被测 worktree：`feature/rebrand-cd`，T007 基线 `07c99d7b6` + 本 T008 未提交差异。`bun run bindings:generate` 更新了检入的 `lib/utils/tauri.ts` 命令文档，不改变 command 签名；前述 `bindings:check` 失败仅因文档不一致，生成后复查通过。`src-tauri` 命令经官方 `native-build-queue.ts`、`pre_build.js` 与机器级队列执行；skills wiremock 使用显式 loopback 端口 `48811`–`48818`。

```bash
cd apps/screenpipe-app-tauri
SCREENPIPE_SKILLS_TEST_PORTS=48811,48812,48813,48814,48815,48816,48817,48818 bun run test:tauri skills::tests -- --list
# exit 0；18 个 skills::tests
SCREENPIPE_SKILLS_TEST_PORTS=48811,48812,48813,48814,48815,48816,48817,48818 bun run test:tauri skills::tests -- --nocapture
# exit 0；18 passed，0 failed
bun run bindings:generate
# exit 0；export_typescript_bindings 1 passed
bun run bindings:check
# exit 0；tauri_bindings_are_current 1 passed
bun run test:vitest lib/__tests__/skills-registry.test.ts components/settings/__tests__/provider-skill-catalog.test.tsx components/settings/skills-card.test.tsx lib/dev/browser-runtime.test.ts
# exit 0；4 files / 64 tests passed（Vitest 1.6.1，含目录标识与展示名不同的删除回归）
bun run typecheck
# exit 0
PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" rustfmt --edition 2021 --config skip_children=true src-tauri/src/skills.rs
git diff --check
# 两项 exit 0
```

失败轨迹：初次 no-replace installer 红测返回 GitHub HTTP 503，证明 tuple 与既有目标检查当时未在网络前执行；实现后 18 项全绿。初次绑定检查失败只因两处 Tauri command 文档变化；经官方生成绑定后检查通过。断流测试使用原始 loopback listener 发送不完整 `Content-Length` 响应并关闭连接，验证错误返回、既有目录字节不变、staging 清理；不依赖 mock HTTP server panic。

实现摘要：随包目录 bundle-only，14 项分别 pin 到 Anthropic `6e83444ffacecd38b93d1be8381967de84a427f6` 与 OpenAI `49f948faa9258a0c61caceaf225e179651397431`；精确 tuple 在联网前校验；私有 lock 记录 357 文件、内容与许可 SHA-256、22 个 `100755`；下载按实际字节限制并校验集合、内容、mode、license；已有路径拒绝；使用 macOS exclusive rename no-replace，失败清理 staging。脚本 `.../rebrand-skills-audit.5rgIWc/audit.md` 是临时来源审计方法与逐项证据；稳定摘要已落入本规格 `research.md` §2.1 和随包 lock。

边界：本机只验证 macOS 运行时分支；Windows `MoveFileW` 与 Linux `renameat2(RENAME_NOREPLACE)` 编译／文件系统语义、真实 GitHub 安装均 not-run。原生子测试出现一次 hyper fixture panic（错误 Content-Length），该模拟方式已移除，并由原始 TCP 断流夹具重新验证通过；最终 18 项测试中无夹具 panic。合成内容许可核对不是独立法律审查，对外再分发仍需权利链审核；未验证持续录制、真实安装后运行或 140 T020/T021。

提交前独立审查补核：固定来源中 Excel／Word／PowerPoint 的 frontmatter 名为 `xlsx`／`docx`／`pptx`，与存储目录标识不同。前端红测先收到 `xlsx` 而非目录 `excel`；修复后列表仍显示原名，删除与去重从 `ImportedSkill.path` 提取目录标识，浏览器 mock 同步支持移除和再次安装；不改 Rust 命令、第三方内容或用户目录。最终前端 4 files／64 tests 与 typecheck 通过。2026-12-03 14:27 的追加原生复跑预检为队列 idle、共享缓存端口 4226 拒绝连接，因此停在编译前，未启动缓存、未绕过官方队列；因该补修未改 Rust，沿用前述 18 项原生和绑定通过记录，不将本次预检写成新的原生通过。

## T007 执行证据（2026-12-03）

以下 Cargo 命令均从 `feature/rebrand-cd` worktree 根目录执行。显式 loopback 端口由测试 listener 绑定，绑定失败即停止，不连接已有服务、不回退随机端口。过滤器先用 `-- --list` 确认：connect `mcp_servers::` 共 35 项，engine `mcp_servers_api` 原有 19 项，本轮新增缺参 callback 后为 20 项。

```bash
SCREENPIPE_MCP_TEST_PORTS=48751,48752,48753,48754,48755,48756,48757,48758,48759,48760,48761,48762,48763,48764,48765,48766,48767,48768,48769,48770,48771,48772,48773,48774 PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" cargo test -q -p screenpipe-connect --lib mcp_servers::
# exit 0；35 passed，0 failed
PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" cargo test -q -p screenpipe-connect --lib oauth::tests
# exit 0；50 passed，0 failed（T002 无回归）
PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" cargo test -q -p screenpipe-engine --lib mcp_servers_api::tests
# exit 0；20 passed，0 failed
PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" rustfmt --check --edition 2021 --config skip_children=true crates/screenpipe-connect/src/mcp_servers.rs crates/screenpipe-engine/src/mcp_servers_api.rs
# exit 0；edition 来自根 Cargo.toml
PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" rustfmt --check --edition 2021 --config skip_children=true crates/screenpipe-connect/src/oauth.rs
# exit 1；仅既有第 678、687 行格式差异，本 Task 在该文件只把 helper 改为 pub(crate)
```

App worktree 未安装依赖；只在本次命令期间链接主 checkout 的既有 `node_modules`，退出即移除，不改 package/lock，不下载 Vitest：

```bash
cd apps/screenpipe-app-tauri
test ! -e node_modules && test ! -L node_modules && ln -s /Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe/apps/screenpipe-app-tauri/node_modules node_modules
trap 'unlink node_modules' EXIT
bun run test:vitest lib/composio.test.ts
# exit 0；1 file，11 passed，0 failed（Vitest 1.6.1）
```

红测与修复对应：

- 新增 exchange/refresh 错误测试先以“错误中含授权材料”失败（2 failed / 2 passed）；共享 helper 脱敏后通过，失败保留 pending 或已存 token JSON。
- 错配回调测试先在 `unwrap_err()` 得到 `Ok("krisp")`；把预期 server id 传入 store 并在交换/写入前核对后通过，错配不消费 pending，正确回调仍可完成。
- 并发重复回调测试先出现两条 `Ok("krisp")`；复用每 server 锁后只向 token endpoint 交换一次，另一条拒绝，成功后的顺序重复也拒绝。
- engine 缺参 callback 返回 400 且不创建配置，不回显 code/state sentinel。原有 redirect 合同与 header 占位保留测试同时通过。

边界：本 Task 只覆盖 token endpoint **非成功响应**中的已知字面材料，exchange 日志复用同一脱敏 body；未做日志订阅捕获，不覆盖编码/部分回显、新签发未知令牌、DCR 注册错误或授权后 MCP probe 的全部错误日志。后两者未在本 Task 改动。未运行 clippy、原生 App、真实授权或录制；编译的既有 unused/dead-code 告警未清理。Composio 测试不证明完整用户档案/所有手工配置字段保真，后者仍由 FR-011 与 140 T021 单列。

## 已知行为变化

D2 桌面 T009 源码已从浮动的 `screenpipe-mcp@latest` 改为随包本地入口，预热、ACP stdio/HTTP 均使用 local-only 认证合同；真实 stage/transport/App 原生尚未通过，状态 `blocked`，不是已安装 App 的现行运行证明。CLI 与 UI 生成配置仍待 T010/T011，不能称三面同源同版本。

仓内 package 为 **0.20.4**；盘点时 npm `@latest` 为 **0.22.0**，不是本轮重新查询的线上版本。仓内同号源码也已包含后续变更，不能等同 npm `0.20.4` tarball。已知差异是桌面不再用包管理器解析第一方 MCP，且 local-only 只接受显式本地 key、不执行远端 CLI discovery；独立 package 非 local-only 的旧行为保留。stdio 预期保留现有 32 项 tools 和三个 resources，HTTP 保留其独立三项 tools（不是同一套工具面），实际 transport 尚未验证；与线上 0.22.0 的工具/schema/错误行为等价性仍 `not-run`。版本号不代替源码/manifest/逐文件摘要，也不代替许可核验。

## 外部前提与未决状态

- 每个 OAuth provider：新 client/app、供应商后台 callback/redirect 配置、用户重新授权验证任一缺失，该 provider 保持 `blocked`。
- MCP scheme/relay 与 Composio 真实 OAuth、重启、只读工具和撤权：没有安全测试账号或明确批准时为 `blocked`/`not-run`。
- D1/D3：来源固定内容、checksum、权利/归属证据、许可和平台材料逐项记录；用户确认权利为业务确认，不视为本地已核实许可。
- D4：八个 Git 依赖分别记录候选上游等价性、补丁/feature/lock/license 与平台；不等价/缺证据保持 blocked。创建远端镜像需具名目标另行确认。
- `src-tauri` 验证仅经官方封装，且先与 AB 机器级构建协调人确认时段；队列 idle 不构成占用授权。

## 本轮不证明

本规划及后续合成测试不证明：真实 OAuth/Composio 授权与撤权、真实模型下载、对外分发许可或法律结论、Windows/Linux 原生可用性、持续采集与运行期单 writer、完整档案恢复、真实安装替换后运行。上述各项必须在相应环境实际执行并单列证据。

## T009 本机原生检查、暂停态安装与资源校验（2026-12-08）

### 范围与被测身份

被测源码为 `feature/rebrand-cd` 的 `7cc2156f698f59630d8c66632373e2ef479f73e8`，执行前后工作树均干净。本节补录 macOS arm64 的官方队列编译、单项预热测试、签名构建、本机暂停态安装及磁盘资源校验；不改历史轮次的身份和结论，不勾选 T009／T011／T025／T026／T027，不提升 C＋D 整体验收状态。

用户已明确允许按现有锁文件补齐项目依赖、去掉额外禁网保护重试官方编译检查，并在编译验证后安装本机 App。本次仅走官方队列和共享 sccache，没有裸 Cargo／Tauri 回退或手工启动另一缓存服务；不把此次执行外推为一般下载、发布或远端资源创建授权。

临时证据目录为 `target/t009-native-resume.6P2Bw0g0/`；这些文件未提交，清理 target 后会消失，因此关键命令、身份、结果和限制在本节内联保存。

### 冻结依赖补齐

`bun install --cwd apps/screenpipe-app-tauri --frozen-lockfile --ignore-scripts` 退出 0，Bun `1.4.5 (a7733435c)` 安装 1638 个包，安装脚本未执行。安装前及原生测试后的下列三项 SHA-256 相同；未升级 manifest／lock。

| 输入 | SHA-256 |
|---|---|
| `apps/screenpipe-app-tauri/package.json` | `878d94a491a5d64781b92a85fd5c092910804af18a3683b824df69853933cc36` |
| `apps/screenpipe-app-tauri/bun.lock` | `d81d85165b5b9bcc47e6d0c52c46c642e3087dce6772fee75d526f8bbef6d71f` |
| `packages/workflows-ui/package.json` | `cf4b899690ea1c7958e8897692394d2223cac3a560a6d1406edf08ba9b5b94e7` |

这只证明项目构建环境已补齐。宿主 Bun 1.4.5 不是 T025 要求的固定平台 Bun 1.3.10 的供给或许可证明。

### 四轮列举与一次实际测试

所有原生命令从本 worktree 根执行。四轮共用筛选器 `mcp_prewarm_handles_success_nonzero_spawn_failure_and_timeout_reaping`、PATH 前置 `/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin`、`CARGO_NET_OFFLINE=true`、`SCREENPIPE_I18N_MODE=cached`、`env -u ORT_PREFER_DYNAMIC_LINK`；各自使用 `target/t009-native-resume.6P2Bw0g0/test-dataN`。前两轮另套仅放行 localhost 的 `sandbox-exec`；第三轮去除该保护；第四轮和实跑增加 `ORT_LIB_PATH`，值为下列 pyke 缓存目录（不是 `.a` 文件）：

```text
/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4
```

第四轮列举与之后的实际测试命令（路径均相对 worktree 根）：

```bash
env -u ORT_PREFER_DYNAMIC_LINK \
  ORT_LIB_PATH="/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4" \
  PATH="/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin:$PATH" \
  CARGO_NET_OFFLINE=true SCREENPIPE_I18N_MODE=cached \
  SCREENPIPE_DATA_DIR="$PWD/target/t009-native-resume.6P2Bw0g0/test-data4" \
  bun run --no-install --cwd apps/screenpipe-app-tauri test:tauri \
  mcp_prewarm_handles_success_nonzero_spawn_failure_and_timeout_reaping \
  --locked --offline -- --list \
  > "$PWD/target/t009-native-resume.6P2Bw0g0/mcp-prewarm-list4.log" 2>&1

env -u ORT_PREFER_DYNAMIC_LINK \
  ORT_LIB_PATH="/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4" \
  PATH="/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin:$PATH" \
  CARGO_NET_OFFLINE=true SCREENPIPE_I18N_MODE=cached \
  SCREENPIPE_DATA_DIR="$PWD/target/t009-native-resume.6P2Bw0g0/test-data5" \
  bun run --no-install --cwd apps/screenpipe-app-tauri test:tauri \
  mcp_prewarm_handles_success_nonzero_spawn_failure_and_timeout_reaping \
  --locked --offline -- --nocapture \
  > "$PWD/target/t009-native-resume.6P2Bw0g0/mcp-prewarm-run.log" 2>&1
```

| 轮次／日志 | 退出码 | 实际结果 |
|---|---|---|
| 第一轮 `mcp-prewarm-list.log` | 1 | 队列取得槽后 0 秒释放；共享缓存检查拒绝，未编译、未收集或执行测试 |
| 第二轮 `mcp-prewarm-list2.log` | 1 | 冻结依赖补齐后仍为同一缓存错误；未编译、未收集或执行测试 |
| 第三轮 `mcp-prewarm-list3.log` | 101 | 去掉 sandbox 后通过缓存检查，pre_build 完成；编译并在链接阶段失败，队列 4 分 18 秒释放，0 项收集／执行 |
| 第四轮 `mcp-prewarm-list4.log` | 0 | 指定现有 ORT 目录后编译成功，收集 1 项测试；另一 harness 为 0 项，队列 1 分 37 秒释放 |
| 实跑 `mcp-prewarm-run.log` | 0 | `pi::tests::mcp_prewarm_handles_success_nonzero_spawn_failure_and_timeout_reaping`：1 passed／0 failed／1140 filtered out，耗时 0.18 秒；另一 harness 0 passed／1 filtered out；队列 1 分 5 秒释放 |

前两轮错误原文为 `[native-build-queue] machine-wide sccache did not start with all worktree bases; refusing local compilation`，来自 `localSccacheEnvironment` 的拒绝分支。第三轮链接器报告 `Undefined symbols for architecture arm64` 和 `_OrtGetApiBase`；ort-sys 同时指出未设置 `ORT_LIB_PATH`／`ORT_IOS_XCFWK_PATH`，离线模式下未取得可链接的运行库。第四轮使用既有 `libonnxruntime.a`（73,696,536 B）的父目录；ort-sys 会在目录下查找该文件，变量不能指向 `.a` 文件本身。

移除 sandbox 后缓存检查通过，与“额外保护影响缓存启动”的推测一致，但未单独证明因果；未修改队列校验或 sccache 配置。第三轮起日志中的原生资源均命中 ready，未见 curl／下载执行记录；pre_build 打印的 `Commands to build: bun install / bun tauri build` 是提示文本，不是依赖安装记录。日志检索不替代网络审计。

这一项预热测试使用测试夹具覆盖成功、非零退出、spawn 失败和超时回收，不是已安装 App 的真实 MCP 握手或整套预热回归。编译仍有既有 manifest license／license-file、unused、macOS deployment target 和 rust-objcopy 缺 libLLVM 等告警，不写成无警告通过。

### 签名构建与本机暂停态安装

安装预检与正式安装均退出 0，执行命令如下。安装器清除测试数据目录等隔离变量，保留 `ORT_LIB_PATH`：

```bash
ort_dir="/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4"
evidence_dir="$PWD/target/t009-native-resume.6P2Bw0g0"
env ORT_LIB_PATH="$ort_dir" \
  PATH="/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin:$PATH" \
  bun run --no-install --cwd apps/screenpipe-app-tauri app:install:local --check \
  > "$evidence_dir/install-check.log" 2>&1

env ORT_LIB_PATH="$ort_dir" \
  PATH="/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin:$PATH" \
  CARGO_NET_OFFLINE=true SCREENPIPE_I18N_MODE=cached \
  bun run --no-install --cwd apps/screenpipe-app-tauri app:install:local \
  > "$evidence_dir/install-local.log" 2>&1
```

预检确认旧实例 PID 33104 已暂停、交接能力与签名身份可用。正式路径经 `native-build-queue.ts signed`、`build_macos.sh --queue-held` 和 `tauri build --bundles app -- --profile debug-dev`，Rust 构建完成耗时 2 分 20 秒，生成 1 个 App bundle，队列 3 分 14 秒后释放。前端 Next.js 15.5.21 构建完成并缓存；仍有本地化 fallback、Tailwind duration 与 workflows-ui 动态依赖告警，日志显示跳过 lint，不能将打包成功记为 lint 通过。

安装状态来自 `/Applications/.screenpipe-local-install.eRvW6L/install.json`：

```json
{
  "mode": "paused",
  "oldPid": 33104,
  "oldHash": "3745dba7946de456566093ab6e4e7c56a81ca574",
  "newHash": "53198870b81df3e552476a038537762eb2e9cc64",
  "startedAt": "2026-12-08T03:35:27.512Z",
  "stage": "intent_verified",
  "newPid": 4830,
  "backupRemoved": true
}
```

记录的 source 指向本 worktree 的 `apps/screenpipe-app-tauri`。正式安装命令退出 0，日志终行是“安装验证通过：PID 4830 保持暂停（capture_intended=false）。”已替换 `/Applications/screenpipe.app` 并验证暂停意图，旧包备份已清理；不把此结果写为 `capture_verified` 或录制恢复通过，也不宣称零中断采集。`codesign --verify --deep --strict /Applications/screenpipe.app` 返回无输出、未报告错误；该回执未单列数字退出码。

### 已安装 MCP 内容与构建身份

第三轮 pre_build 因输入指纹不一致重建 bundle，随后列举、实跑与签名构建复用该已校验产物。以下是本轮制品身份：

| 项 | 值 |
|---|---|
| package／版本／入口 | `screenpipe-mcp`／`0.20.4`／`dist/cli.js` |
| manifest 原始字节 SHA-256 | `2c744ed0e1b09877a71ea5b4b09f5a71a19f0f07d278afe5a373ca5627ef807c` |
| source.git_commit | `7cc2156f698f59630d8c66632373e2ef479f73e8` |
| source.fingerprint | `9062ec00d272690aa6af3facbc12eae318ab98dc72c54e4d8b3cd07e0faa91aa` |
| source.bun_version | `1.4.5` |
| 声明／实际文件数 | 98／99（包含 manifest 自身） |
| `dist/cli.js` | 734,085 B；SHA-256 `57b83cd222b87ecdf31c5f2bfbf23062c33122b2c9f2d70cfd1e4db0b986f5cc` |

历史 `20459db42489eb31e98518bcbca7462e63b1e82edb61a1ef8303dad8b924ea91` manifest 与 `b17b3059193dea8ed41c3d9c1a66c103ebd810c48c49cacdaba13dfbbc4c218c` 输入指纹属于旧轮次。本轮记录的是输入变化后重建的不同制品；不改绑旧证据，也不因版本同为 0.20.4 将两份 bundle 或 npm 同号 tarball 判为等价。

执行 `python3 -I target/t009-native-resume.6P2Bw0g0/verify-app-mcp.py apps/screenpipe-app-tauri/src-tauri/mcp /Applications/screenpipe.app/Contents/Resources/mcp`：两根目录拒绝符号链接／特殊文件，对完整相对路径集合逐文件比较 size 与 SHA-256，结果 `byte_inventory_equal=true`，`only_stage=[]`、`only_installed=[]`、`changed=[]`。这是实际 App 资源复制一致性证据，不是只检查 Tauri 配置。

执行 `bun --no-install target/t009-native-resume.6P2Bw0g0/verify-installed-mcp.ts`：复用 `verifyMcpBundle`，显式传入上表 manifest 摘要、版本与指纹，以及仓内 packageRoot；安装目录通过校验，输出 `version=0.20.4`、`entrypoint=dist/cli.js`、`verifiedFiles=98`。因此即使输出未再次打印摘要，调用本身仍校验了独立传入的预期身份。

`rg -n '^cargo:rustc-env=SCREENPIPE_MCP_BUNDLE_' apps/screenpipe-app-tauri/src-tauri/target/debug-dev/build/screenpipe-app-*/output` 在 `screenpipe-app-a6c99c29bacb5714` 与 `screenpipe-app-1d6af9a828539fdb` 两份构建输出中均得到上述 manifest 摘要与 `0.20.4`。这证明本次 build script 的编译输入身份与已安装资源相符；未另行通过 Mach-O 常量提取或真实会话验证运行期读取。

### 状态与保留边界

本机 App 编译、这一项原生预热夹具、签名打包、暂停态安装与资源复制校验已有实际证据。历史段落中的“App 未编译／未安装／资源复制未验”仍保留为当时状态，本节不覆盖其原测试身份。实际依赖安装命令见上文；签名构建通过 `app:install:local` 官方入口执行，不将其内部 `tauri build` 提示当作独立命令。

本轮未在已安装 App 中触发或观察真实预热握手、ACP stdio／HTTP 会话和完整工具面；旧轮 staged Bun 的 stdio 32 tools／3 resources、HTTP 3 tools／无 resources 合同不重绑成本轮运行结果。T011 的 TS 可信宿主 launch、官方绑定生成／检查、持久 opt-out 和原生日志去重定向行为仍未验；T010 两条 CLI 浮动入口及 T025 四平台正式供给／出包门禁未完成。

借用本机 pyke 1.24.2 ORT 静态库只解决链接前置，不证明来源统一、缓存完整性或分发许可；Windows audio 仍有 1.22.0 路径。`@hono/node-server@1.19.9` 缺 LICENSE／NOTICE 正文的分发门禁保持 blocked。真实录制、音频精度、Windows／Linux、真实 OAuth、140 T020／T021 与其他未闭合义务不因本机安装提升，T009 和 C＋D 整体仍未完成。

## T011 手动配置本地化构建阻塞修复（2026-12-10）

### 范围、授权与源码身份

本轮起点为 `feature/rebrand-cd` 的 `be33ebc735c1ddc4c0de0b08504001cdb34cc6e3`，原生列举、实跑及第一次安装前工作树干净。用户在本会话明确表示安装可直接执行，使用已有安装替换脚本；本轮不再将历史 AB 排期缺项作为阻止该操作的原因，但保留官方机器级队列、共享 sccache、签名、暂停意图与安装验证保护。未裸跑 Cargo／Tauri，未手工另起缓存服务器。

证据目录 `target/t011-native-install-20261210.AT1gXv/` 为 ignored 的本机易失附件，下文内联关键命令、状态与边界；不以附件未来可用为前提。源代码修复只有 `ManualMcpConfig` 渲染已翻译的 `prompt`，唯一 Cursor 调用点使用 `ui("add to ~/.cursor/mcp.json:")`。`prompt` 仍是可选字符串，不改变配置生成、认证或客户端格式，不修改提取规则。新增回归复制真实组件到临时根并调用真实 `prepareLocalization`／GT collector，未构造只检查源码字符串的伪提取器。

| 修复后文件 | SHA-256 |
|---|---|
| `apps/screenpipe-app-tauri/components/settings/connections-section.tsx` | `6ada16d089c7a62a5d3757f9702d5199e02ab1d17b8ba539a4ec96d3a3484311` |
| `apps/screenpipe-app-tauri/scripts/i18n/collect.test.ts` | `1bc52d6cabcbe560d1a00bb3cca03dac5fd0a96de8bd3569d16618919bac33f7` |

两项源码修复的 `i18n-fix.patch` SHA-256 为 `f1b7eb2f403b48025f4ad4b864d70f25f641902330bc4c6dc10076ae066d3514`；不含随后文档记录。未安装或升级依赖，manifest／lock 未改。

### 官方原生守卫

以下命令从 `apps/screenpipe-app-tauri` 执行，统一前置 `PATH="/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin:$PATH"`、`ORT_LIB_PATH="/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4"`、`CARGO_NET_OFFLINE=true SCREENPIPE_I18N_MODE=cached`。ORT 仅为命令级链接输入，不是分发验收。

```bash
bun --no-env-file run test:tauri commands::tests::mcp_launch_config_checks_clients_auth_and_non_blocking_access -- --list
bun --no-env-file run test:tauri commands::tests::mcp_launch_config_checks_clients_auth_and_non_blocking_access -- --exact --nocapture
```

两条退出 0。列举准确命中该一项（`1 test, 0 benchmarks`）；实跑 `1 passed; 0 failed; 0 ignored; 1148 filtered out`，附属测试二进制另为 0 tests，不相加。队列分别约 1m52s、5s 后释放。告警包括既有 license／license-file、unused／dead-code、`rust-objcopy` SIGABRT 和 linker unwind 体积告警，未清理也不称无告警。该测试只验证 18 client 白名单、认证顺序及非阻塞访问等源码约束，不执行真实 `AppHandle`／`SettingsStore`／Bun／bundle。

### 首次安装与红绿证据

安装命令从同一 App 目录执行，前置上述 PATH 与 `CARGO_NET_OFFLINE=true`；真实安装另带上述 `ORT_LIB_PATH`：

```bash
bun --no-env-file run app:install:local --check
bun --no-env-file run app:install:local
```

预检退出 0：PID 4830，mode `paused`，原数据目录、主动交接与签名身份 `Fenri Local` 均核验。安装退出 1：官方签名队列在 `beforeBuildCommand` 的 cached 本地化提取阶段报 `connections-section.tsx (274:61): Found non-string literal (prompt)`，6s 后释放；未构建出可交换的新包，**已安装 App 未改动、未重启**。pre_build 复用既有已校验 MCP bundle，未因本轮失败修改通知文件或放宽许可门禁。

定位后从 App 目录执行：

```bash
SCREENPIPE_I18N_MODE=cached bun --no-env-file run i18n:prepare
bun --no-env-file test scripts/i18n/collect.test.ts --test-name-pattern 'connection manual config copy'
# 最小修复后：
bun --no-env-file test scripts/i18n/collect.test.ts
SCREENPIPE_I18N_MODE=cached bun --no-env-file run i18n:prepare
bun --no-env-file ./node_modules/vitest/vitest.mjs run --config vitest.config.ts lib/__tests__/ai-tools-mcp.test.ts components/settings/__tests__/anythingllm-manual-mcp.test.tsx components/settings/__tests__/connection-descriptions.test.tsx
bun --no-env-file ./node_modules/typescript/bin/tsc --noEmit
```

前两条均退出 1：独立准备重现相同源码错误；回归为 0 pass／1 fail，错误精确落在复制真实组件的 `ui(prompt)`，不是缺依赖或网络错误。临时根额外给出无 package.json 与 `localizeDefinitions` import 未解析警告，不影响其锁定本次真实错误；全量 cached 准备另覆盖实际 App 根。修复后的四条均退出 0：collector 2 pass／0 fail／7 expect；cached 准备为 ja frontend 0/5257、native 0/347，zh-CN frontend 4984/5257、native 347/347，仍有英文 fallback 警告，不代表全部已翻译；前端 3 files／106 passed（94 生成器、8 双客户端面板、4 描述）；TypeScript 无输出通过。测试未复制、读取或回显真实凭据。

### 保留边界

前述首次安装失败只记录构建阻塞的历史状态；随后已按用户授权重跑官方安装并完成暂停态替换。动态翻译调用造成的构建阻塞及新增白名单源码守卫原生执行缺口已闭合，但真实 Msty 面板 IPC／实际客户端导入仍未验。T011／T025 保持 `[ ]`，FR-008 保持 `blocked`；T009／T010、其他平台与许可、真实 OAuth／持续采集及 140 T020／T021 均不提升。未 push／merge／发布，不改真实用户或第三方配置。

### 安装重试与暂停态运行检查（2026-12-10）

修复提交 `4059f8165fdd4d9bbd2228b498441e96b1f0b147` 后，先执行官方预检，再执行同一官方替换入口；未裸跑 Cargo／Tauri，未启动第二缓存服务：

```bash
PATH="/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin:$PATH" \
  CARGO_NET_OFFLINE=true bun --no-env-file run app:install:local --check
PATH="/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin:$PATH" \
  ORT_LIB_PATH="/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4" \
  CARGO_NET_OFFLINE=true bun --no-env-file run app:install:local
```

预检 exit 0，确认旧 PID `4830` 为 paused、签名身份为 `Fenri Local`。正式安装 exit 0：debug-dev Rust 构建耗时 1m46s，官方队列在约 2m25s 后释放；签名使用 `Fenri Local`，原子替换完成，旧备份已删除。收据 `/Applications/.screenpipe-local-install.hKY5vP/install.json` 的关键字段为 `mode=paused`、`stage=intent_verified`、`oldPid=4830`、`newPid=9524`、`backupRemoved=true`，新 hash 为 `c463030a94db84372f509bfdf673d3b6abcc1e4b`。`codesign --verify --deep --strict /Applications/screenpipe.app` exit 0。

运行态只读检查：3030 与 11435 均由 PID `9524` 监听；`GET http://127.0.0.1:11435/install-state` 返回 `{"pid":9524,"capture_intended":false,"capture_running":false,"search_only":true,"keep_search_after_quit":true}`。因此本轮没有把暂停态误报成录制恢复或 `capture_verified`。App 进程当前无窗口（`screenpipe-app, 0`），这是 dormant UI 的预期状态。

### 随包 MCP 资源复核

使用本轮构建输出中的 `SCREENPIPE_MCP_BUNDLE_MANIFEST_SHA256`／版本作为预期身份，并从仓内输入重新计算源码指纹；未从安装目录自报值建立信任。对暂存目录与 `/Applications/screenpipe.app/Contents/Resources/mcp` 分别执行完整 `verifyMcpBundle`，再逐文件比较：

```bash
bun --no-env-file --no-install target/t011-native-install-20261210.AT1gXv/verify-installed-mcp.ts \
  apps/screenpipe-app-tauri/src-tauri/target/debug-dev/build/screenpipe-app-a6c99c29bacb5714/output
```

exit 0，结果为：manifest SHA-256 `d717c98dfd517217221823c8d4eb0511cc4612c845416ba0e9b48519fd978a6e`、版本 `0.20.4`、源码提交 `be33ebc735c1ddc4c0de0b08504001cdb34cc6e3`、源码指纹 `2581a8c7ffeb345638158e51c273be176564495aa096932e80b12bdc81c5665a`、Bun `1.4.5`；manifest 声明 100 个文件，连同 manifest 共比较 101 个文件，`byteInventoryEqual=true`。本次安装随包通知为 `Distribution blocked: None`；这只说明本轮 bundle 通过仓内收集与编译门禁，不构成完整分发权利或四平台供给证明。

### 真实 Msty 面板边界

本机只读检查的四个标准位置（`/Applications/Msty.app`、`/Applications/Msty Studio.app`、`$HOME/Applications/Msty.app`、`$HOME/Applications/Msty Studio.app`）均不存在，因此 Msty 实际客户端导入和 3.x 合同为 `not-run`。Msty 磁贴仍可在连接目录中存在，客户端检测只影响推荐位置；这不等同于客户端安装。

### 真实 Msty 面板观察边界

本机只读检查的四个标准位置（`/Applications/Msty.app`、`/Applications/Msty Studio.app`、`$HOME/Applications/Msty.app`、`$HOME/Applications/Msty Studio.app`）均不存在，因此 Msty 实际客户端导入和 3.x 合同为 `not-run`。Msty 磁贴仍属于连接目录的“所有应用”列表；客户端检测只影响推荐位置，不等同于客户端安装。

用户授权一次有界的真实 UI 观察后，先记录到 `install-state-before-panel.json` 的状态为 `pid=9524`、`capture_intended=true`、`capture_running=true`、`search_only=false`。随后通过官方 `POST /focus` 唤醒并用 AX 读取真实窗口：主侧栏的 `连接` 按钮可进入连接页；连接页显示已连接／推荐区域，但 `AXDisclosureTriangle` `浏览所有应用程序 78 more` 处于折叠状态，Msty 磁贴不在当前树中。尝试按可访问性标题展开时未找到匹配控件，之后窗口消失；未观察到 Msty 面板、`Manual config unavailable:`、`Loading manual config...` 或复制按钮，因此没有取得宿主 `get_mcp_launch_config` 的真实 IPC 字段存在性证据。

设置菜单打开的是设置窗口，侧栏没有 `连接`；源码 `settingsSectionFromDeepLink` 目前只把 `storage` 映射为设置区段，`home?section=connections` 不能作为现成的连接页聚焦入口。本轮没有点击复制、不读剪贴板、不读第三方 Msty 配置，也不以 browser mock 或静态前端测试冒充真实 IPC。观察结束后两次独立读取 `/install-state` 均为 `{"pid":9524,"capture_intended":false,"capture_running":false,"search_only":false,"keep_search_after_quit":true}`；3030／11435 仍由 PID `9524` 监听。期间没有执行显式 stop 命令，回到暂停态的来源未确认，故不把它表述为已由本轮操作置回暂停。

因此本轮真实 Msty IPC、加载／失败显示和实际客户端导入均为 `not-run`；T011／T025 不勾选，FR-008 仍 `blocked`。源码 `search_only::wake` 会在 dormant UI 唤醒时请求恢复采集，后续若要重新尝试，必须另行确认一次有界观察窗口。

### T011 合并树本机安装与 Warp 面板观察（2026-12-10）

#### 安装对象与依赖前置

本次安装对象是已合入 `Master` 的树，HEAD 为 `21ffc120de68a3b0fca8b1fcf6c73480f9f06c7e`，不是 feature worktree 的 `c9685603a`。官方预检 `bun --no-env-file run app:install:local --check` 通过。首次官方安装在 `beforeBuildCommand` 失败，`stage-mcp-bundle` 的 `runMcpPackageBuild` 无法解析 `@modelcontextprotocol/sdk/server/index.js` 等模块；根因是主 checkout 中 `packages/screenpipe-mcp` 没有本地 `node_modules`，而该包已有的 `devDependency` `@modelcontextprotocol/sdk: ^1.27.1` 尚未安装，并非缺少依赖声明。

随后临时建立 `packages/screenpipe-mcp/node_modules` 符号链接，复用 feature worktree 中已有的 MCP 包依赖目录；该目录内 `@modelcontextprotocol/sdk` 为 `1.27.1`。依赖复用未执行 `bun install`、未发起包下载、未改 `package.json` 或 lockfile；这不是对整个 App 构建所有出站流量的审计。临时链接在验收记录前已删除，主 checkout 的 Git 状态不再包含该链接。后续在干净 checkout 重建前，必须按项目依赖流程自行准备 `packages/screenpipe-mcp` 的依赖；本次借用的 feature worktree 依赖目录不应视为主 checkout 的构建前置已永久满足。

#### 官方构建、安装与运行态

```bash
cd apps/screenpipe-app-tauri
PATH="/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin:$PATH" CARGO_NET_OFFLINE=true bun --no-env-file run app:install:local --check
PATH="/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin:$PATH" \
  CARGO_NET_OFFLINE=true \
  ORT_LIB_PATH="/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4" \
  bun --no-env-file run app:install:local
```

预检通过。首次安装在 MCP 包构建阶段失败、未替换已安装 App；使用上节注明的既有依赖缓存后，官方安装 exit 0。签名构建由 `native-build-queue` 执行，debug-dev profile 构建完成，使用本机 `Fenri Local` 身份签名；队列正常释放。收据 `/Applications/.screenpipe-local-install.DgALCw/install.json` 记录 `mode=paused`、`stage=intent_verified`、`oldPid=9524`、`newPid=44555`、`backupRemoved=true`、`newHash=97e888a8b49a9512281d29591437021e02d31004`。安装后旧 PID 9524 已退出；`GET http://127.0.0.1:11435/install-state` 返回 `{"pid":44555,"capture_intended":false,"capture_running":false,"search_only":false,"keep_search_after_quit":true}`；端口 3030 与 11435 均由 PID 44555 监听。`codesign --verify --deep --strict /Applications/screenpipe.app` exit 0。安装日志提示未配置 Apple notarization 凭据，因此本次为本机签名安装，不是公证发布。

#### 本轮随包 MCP 身份与资源比较

校验使用本轮构建输出 `apps/screenpipe-app-tauri/src-tauri/target/debug-dev/build/screenpipe-app-a6c99c29bacb5714/output` 作为预期版本与摘要。从主 checkout 根目录执行下列命令；临时校验脚本位于 feature worktree 的 `target/`，它相对导入的 `stage-mcp-bundle.ts` 经 `diff -q` 确认与主 checkout 同名文件字节一致，比较的暂存根仍是主 checkout 的 `apps/screenpipe-app-tauri/src-tauri/mcp`：

```bash
bun --no-env-file --no-install \
  /Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe-worktrees/feature-rebrand-cd/target/t011-native-install-20261210.AT1gXv/verify-installed-mcp.ts \
  apps/screenpipe-app-tauri/src-tauri/target/debug-dev/build/screenpipe-app-a6c99c29bacb5714/output
```

命令 exit 0，结果如下。该临时脚本与构建输出属于本机易失附件，保留以下内联身份与结果，不假定清理后仍可原样重跑：

| 项 | 本轮值 |
|---|---|
| manifest 原始字节 SHA-256 | `0400784c5dfdc6154dd15d1786fe613c02042c693fe49311f0967b8b2df2a996` |
| package／版本／入口 | `screenpipe-mcp`／`0.20.4`／`dist/cli.js` |
| source.git_commit | `21ffc120de68a3b0fca8b1fcf6c73480f9f06c7e` |
| source.fingerprint | `2581a8c7ffeb345638158e51c273be176564495aa096932e80b12bdc81c5665a` |
| source.bun_version | `1.4.5` |
| manifest 声明文件数 | 100 |
| 含 manifest 的实际比较文件数 | 101 |
| byteInventoryEqual | `true` |

本轮 manifest 摘要 `0400784c…` 是新的构建身份，不等于此前 `d717c98…` 的旧制品摘要；不得把旧轮次的 bundle 身份重绑到本轮安装。100 是 manifest 中声明文件数，101 是包含 manifest 自身的比较文件总数。

#### Warp／Msty 真实 UI 观察边界

在一次有界的真实 App UI 观察中进入了“连接”页面，可访问性证据读到“已连接”“推荐”“技能”“高级连接功能”四块区域。Warp 磁贴和手动配置块未出现在可读控件树；未观察到 `Manual config unavailable:`、`Loading manual config...` 或复制按钮，因此没有验证宿主 `get_mcp_launch_config` 的真实 IPC，状态为 `not-run`。本次观察前后 `/install-state` 均为 `pid=44555`、`capture_intended=false`、`capture_running=false`；本次 UI 观察未将采集从暂停恢复。全程未点击复制、未读剪贴板、未读取第三方 Warp 配置，也未回显任何凭据。

同日后续人工确认：用户在本次会话的验收问题中选择“配置正常显示”，该选项明确为已实际看到配置块且复制按钮可用。因此，已安装 Screenpipe 的 Warp 手动配置面板显示记为 `manual-pass`，不再等待这一项面板观察。证据来源是用户反馈，不是 Agent 的 AX 命中、宿主 IPC 返回值或第三方 Warp 客户端的导入结果；宿主 `get_mcp_launch_config` 返回内容未直接取证，直接 IPC 取证仍为 `not-run`，实际导入及 MCP 握手也仍为 `not-run`。本次反馈没有提供配置内容或密钥，Agent 未点击复制、未读取剪贴板或第三方配置；不据此推定用户已执行其他操作或宿主认证三分支已通过。

人工确认后，Agent 仅执行 `curl --fail --silent --show-error --max-time 5 http://127.0.0.1:11435/install-state` 和 `lsof -nP -iTCP:3030 -iTCP:11435 -sTCP:LISTEN`，未聚焦或唤醒 App。当前读数仍为 `{"pid":44555,"capture_intended":false,"capture_running":false,"search_only":false,"keep_search_after_quit":true}`，两个端口均由 PID 44555 监听。这只证明读取时仍处于暂停态，不证明用户整个观察期间的状态。

本机 `/Applications/Msty.app`、`/Applications/Msty Studio.app`、`$HOME/Applications/Msty.app` 与 `$HOME/Applications/Msty Studio.app` 均不存在，Msty 实际客户端导入与握手为 `not-run`。不以合成测试、截图或 Browser Mock 冒充真实 IPC／客户端验收。

#### 状态与保留事项

`T011` 与 `T025` 保持 `[ ]`，`FR-008` 保持 `blocked`，Rebrand C＋D 整体未完成。`Master` 合并提交 `21ffc120d` 使用 Git 默认提交信息，没有按仓库约定写明切片理由；遵守不改写提交要求，未 amend。此偏差仅记录，不回改历史。

后续已知未修范围：`acceptance.md` 中两处近似重复的 Msty 面板边界小节仍保留；手动配置 `copyTextToClipboard` 的 `Result.status` 检查及重复 `useUiLocale` import 未处理。它们不影响本次安装身份校验，但仍应在相应任务中另行评估。

### T011 Warp 手动配置宿主 launch（2026-12-10）

本切片将 Warp 手动配置纳入宿主校验路径：`ManualMcpClient` 增加 `warp`，`buildWarpMcpJson` 保留 Warp 的 per-server JSON 结构与 `start_on_launch: true`，`WarpPanel` 改用 `useManualMcpConfig("warp")` 并覆盖加载、失败和复制禁用状态；`get_mcp_launch_config` 客户端白名单由 18 项扩展为 19 项。Rust 自动连接路径仍使用 `mcp_bundle::from_env` 与共享 desktop reconciler；本切片没有修改 standalone CLI 的 `npx`、GitHub `main` 或 `uv` 路径。

验证命令与结果：

- `bun --no-env-file ./node_modules/vitest/vitest.mjs run --config vitest.config.ts lib/__tests__/ai-tools-mcp.test.ts components/settings/__tests__/anythingllm-manual-mcp.test.tsx`：2 个文件、109 tests passed。
- `bun --no-env-file ./node_modules/typescript/bin/tsc --noEmit`：exit 0。
- `SCREENPIPE_I18N_MODE=cached bun --no-env-file run i18n:prepare`：exit 0；仅保留既有英文 fallback 警告。
- `PATH="/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin:$PATH" bun --no-env-file run test:tauri commands::tests::mcp_launch_config_checks_clients_auth_and_non_blocking_access -- --list`：官方队列列举恰好命中目标守卫一项。
- 同一官方队列命令加 `--exact --nocapture`：`1 passed／0 failed／1148 filtered out`。

原生守卫只验证源码白名单及认证／非阻塞访问结构，不等同于真实 `command`／`SettingsStore` 行为；Warp 本机客户端导入和 MCP 握手未执行。`docs/mintlify/docs-mintlify-mig-tmp/mcp-server.mdx` 的 npm 用户路径未改。`rustfmt --edition 2021 --check` 仍报告该文件树中既有格式基线差异，本切片未处理；新增行未引入额外格式修正。T011／T025 保持 `[ ]`，FR-008 仍为 `blocked`。

### T011 手动配置复制失败反馈（2026-12-10）

这是手动配置面板的反馈真实性修复，不是 MCP 来源迁移或 T011 整体验收。此前 AnythingLLM／Msty／Warp 直接等待 `copyTextToClipboard`，却不检查已解析的 `Result.status`：error Result 仍显示成功图标，IPC reject 则被静默吞掉。

三个面板现共用 `connections-section.tsx` 内的 `useManualMcpCopy`：每次尝试先清除旧反馈，仅宿主成功才显示成功图标；error Result 或 IPC reject 显示 `Could not copy config. Please try again.` 内联 alert，按钮保留重试能力。失败提示不拼接宿主错误详情，不另行展示配置、路径或密钥。成功沿用原有两秒图标反馈，不引入 toast，也不修改服务于 CodeBlock 的全局 `useCopyToClipboard`。

#### 红绿测试与本地化

以下命令均在 `feature/rebrand-cd` 的 `apps/screenpipe-app-tauri` 下执行，仅使用已有依赖和模拟剪贴板。证据目录为 worktree 的 `target/t011-copy-feedback-20261210.cNOsMM/`，日志／JSON 未提交。

```bash
# 修复前：red.json／red.log，exit 1，12 passed／6 failed。
bun --no-env-file node_modules/vitest/vitest.mjs run --config vitest.config.ts \
  components/settings/__tests__/anythingllm-manual-mcp.test.tsx \
  --reporter=json --outputFile="$evidence_dir/red.json"

# 修复后：green.json／green.log，exit 0，3 files／119 passed／0 failed。
bun --no-env-file node_modules/vitest/vitest.mjs run --config vitest.config.ts \
  components/settings/__tests__/anythingllm-manual-mcp.test.tsx \
  lib/__tests__/ai-tools-mcp.test.ts \
  components/settings/__tests__/connection-descriptions.test.tsx \
  --reporter=json --outputFile="$evidence_dir/green.json"

bun --no-env-file node_modules/typescript/bin/tsc --noEmit
# typecheck.log：exit 0。

bun --no-env-file test scripts/i18n/collect.test.ts
# i18n-collect.log：exit 0，2 pass／0 fail／8 expect。

SCREENPIPE_I18N_MODE=cached bun --no-env-file run i18n:prepare
# i18n-prepare.log：exit 0；保留英文 fallback 警告，未联网翻译。
```

面板组件回归为 18 项，生成器为 97 项，描述回归为 4 项；三者合计 119，不与历史轮次相加。新增六项从实际 `ConnectionsSection` focus 入口覆盖三面板的 error Result／IPC reject，断言不显示成功、有可访问失败提示、不展示合成错误详情，并覆盖失败后重试成功及成功后再次失败。真实提取器额外断言新文案进入来源集合；未关闭提取校验。

#### 保留边界

未点击真实复制按钮、未读剪贴板、未读取第三方配置或真实凭据；未安装依赖、未运行原生队列、未重装／唤醒 App、未恢复 Warp 实际导入／握手。已安装 App 仍是此前 `21ffc120d` 对应的构建，本反馈修复尚未在真实 App 验证。MCP 生成格式、宿主命令签名与白名单、CLI／release／第三方许可均未改变；该面板切片当时未修改 CodeBlock 复制 hook，后续独立修复见 [CodeBlock 复制反馈](#codeblock-复制失败反馈2026-12-10)。

上文合并树安装记录中的“复制 Result 检查未处理”仅描述当时状态，本节替代该项的当前源码结论；重复 Msty 边界小节与重复 `useUiLocale` import 未整理。T009／T010／T011／T025 仍 `[ ]`，FR-008 仍 `blocked`，Rebrand C＋D 整体未完成。

### CodeBlock 复制失败反馈（2026-12-10）

单独修复 `lib/hooks/use-copy-to-clipboard.tsx` 忽略宿主剪贴板命令 `Result.status` 的问题：仅 `status: "ok"` 才切换成功状态并显示既有成功 toast；error Result 与 IPC reject 都显示复用文案 `Could not copy` 的 destructive toast，不显示成功状态。日志只记录 IPC 错误对象，不加入复制内容；失败提示 toast 使用 2 秒 duration。成功路径保留现有 timeout 行为。

红测先证明新测试能检测基线错误：保存修复版本到证据目录，将 hook 临时替换为 `HEAD` 基线源码，运行同一测试组，结果 5 项中 2 failed、3 passed；error Result 用例失败于 `expected true to be false`，IPC reject 用例因未显示失败 toast 而失败。随后恢复已保存修复版本，同一命令结果 5 passed、0 failed。证据目录 `target/t011-codeblock-copy-final-20261210.we7lyjbf/` 保存 `baseline.tsx`、`fixed.tsx`、两轮 JSON／日志及 `evidence.json`（包含源码 SHA-256）；既有 `codeblock.test.tsx` 把整个 hook mock 掉，1 项通过只证明按钮结构，不证明 hook 行为。真实行为由新增 `lib/hooks/__tests__/use-copy-to-clipboard.test.tsx` 直接 `renderHook` 覆盖：error Result、IPC reject、通用错误 toast 不泄露详情或复制内容、失败后重试成功、成功后按 timeout 复位、空文本无副作用。

```text
bun --no-env-file node_modules/vitest/vitest.mjs run --config vitest.config.ts \
  lib/hooks/__tests__/use-copy-to-clipboard.test.tsx \
  components/ui/codeblock.test.tsx --reporter=json
# 基线源码：exit 1；5 tests，3 passed／2 failed（真实失败路径）
# 修复源码：exit 0；5 tests，5 passed

bun --no-env-file node_modules/typescript/bin/tsc --noEmit
# exit 0

bun --no-env-file test scripts/i18n/collect.test.ts
# exit 0；2 pass／0 fail／9 expect；复用既有 “Could not copy” 文案，无新增 i18n 字符串

SCREENPIPE_I18N_MODE=cached bun --no-env-file run i18n:prepare
# exit 0；仅旁证本地化准备仍可运行，未联网翻译
```

未点真实复制按钮、未读剪贴板、未重装 App；已安装 App 仍为 `21ffc120d` 构建，本修复未在真实界面验证。失败 toast 的 2 秒时长来自调用参数，未对真实 UI 的消失时序做验收。未修改成功 toast 的已有 2 秒时长与状态 timeout 语义；T009／T010／T011／T025 仍 `[ ]`，FR-008 仍 `blocked`。

### T011 LM Studio 宿主 launch 与 deep link（2026-12-10）

本切片将 LM Studio 面板的硬编码 `npx`／`screenpipe-mcp` 配置改为请求宿主校验后的本地 launch，再编码为单服务器 `lmstudio://add_mcp?name=screenpipe&config=...` deep link。宿主返回的 Bun、随包 `dist/cli.js`、本地 API 地址、显式 local-only 认证环境及 client 标识均保留在 Base64 JSON 载荷中；未增加 `mcpServers` 外层。LM Studio 加入 `ManualMcpClient`、`get_mcp_launch_config` 的 20 项白名单及源码守卫；opener capability 只声明 `lmstudio://add_mcp` 的 `screenpipe` 配置 URL。加载／宿主失败时按钮保持禁用，打开失败显示通用提示且不回显 URL；本地模型服务探测 `http://localhost:1234/v1/models` 未改动。

前端与生成器回归证据目录为 `target/t011-lmstudio-20261210.V1HitG/`：

```text
bun --no-env-file node_modules/vitest/vitest.mjs run --config vitest.config.ts \
  components/settings/__tests__/anythingllm-manual-mcp.test.tsx \
  lib/__tests__/ai-tools-mcp.test.ts \
  lib/__tests__/lmstudio-opener-scope.test.ts \
  --reporter=json --outputFile="$evidence_dir/green-final.json"
# exit 0；125 passed／0 failed（LM Studio scope 1、生成器 100、面板 24）

bun --no-env-file node_modules/typescript/bin/tsc --noEmit
# exit 0

bun --no-env-file test scripts/i18n/collect.test.ts
# exit 0；2 pass／0 fail／9 expect

SCREENPIPE_I18N_MODE=cached bun --no-env-file run i18n:prepare
# exit 0；保留既有 English fallback 警告，未联网翻译
```

### 证据边界

LM Studio 官方文档（`https://lmstudio.ai/docs/app/mcp/deeplink`、`https://lmstudio.ai/docs/app/mcp`）明确 deep link 的 `name`、单服务器 Base64 JSON 载荷及 LM Studio 遵循 Cursor `mcp.json` notation；官方页面未确立 deep link 对本地 stdio `command`／`args`／`env` 的支持。官方托管的 `/install-mcp` 示例出现过这些字段，但不是 deep-link schema 声明。因此真实导入、安装时是否保留 `env`、LM Studio 是否已安装、opener capability 的原生解析／匹配、20 client 原生守卫及真实 App 打开均未验；这些未验项不能由前端 mock 或静态 scope 断言替代。宿主返回 `local-only MCP requires SCREENPIPE_LOCAL_API_KEY` 时，LM Studio 添加按钮保持禁用，避免生成缺少本地认证的不可用配置；这是本切片的有意安全边界，不代表真实 LM Studio 导入可用。未读取或修改真实 LM Studio 配置、凭据或模型缓存，未启动 LM Studio，未重装 App，未运行原生队列；原生验证需 AB 确认的机器级队列时段。T011／T025 仍 `[ ]`，FR-008 仍 `blocked`，本节不代表 Rebrand C＋D 整体验收完成。

## D2 实现形态决策变更（2026-12-11）

用户决定：①第三方资源可直接向用户提供上游官方获取途径，不必自建供给或镜像；②D2 随包本地供给为可选实现，已实现能力保留，不撤回；③自有安装／更新渠道（H）暂缓。

受影响段落与处理：

- `spec.md`：D2 已确认决定改为“固定来源、版本/内容可追溯、失败不回退，随包为可选实现”；非目标 H 加“用户已决定暂缓，非遗漏”；新增同日决策变更条目。
- `plan.md`：D2 决策条目、D2-local 阶段、CLI 前置修订句与 T025 待接线段落同步；明确选择上游路径时 T025 可延后，但 T010 两条 CLI 入口仍须去掉浮动来源。
- `tasks.md`：T009／T010／T025 完成条件与依赖段同步；T025 随包扩展不再硬性阻塞 T010，但任务不勾选；Blocked & Remaining Work 更新过时摘要并保留历史。
- `contracts/supply-resources.md`：第一方 MCP（桌面）与（standalone CLI）两行路线状态、发布供给待接线合同节首加入决策说明。
- `quickstart.md` D2 合成检查、`data-model.md` 供给资源生命周期同步为“随包或经确认的上游固定版本”。

不改变：固定版本/rev、来源与许可可追溯、失败不回退 `main/latest`、不阻塞录制；`T009`／`T010`／`T011`／`T025` 与 `FR-008` 的未完成状态不变；D3／D4 许可要求不变（`CC BY-NC 4.0` 不得改写为 MIT）。

本条只记录规格修订，不构成运行验收、代码变更或分发授权。

## T010 CLI 固定上游版本切片（2026-12-11）

按 D2 上游路径实施，改动：

- `crates/screenpipe-engine/src/cli/agent.rs`：`cli_launch_config()` 的 args 由 `["-y", "@latest"]` 改为 `["-y", mcp_bundle::SCREENPIPE_MCP_PKG]`（仓内常量 `screenpipe-mcp@0.20.4`）；`setup()` 拆出 `setup_with_launcher()`，在解析 HOME、写配置或安装 skills 之前预检 `npx`，缺失时返回 `npx is required to launch screenpipe-mcp@0.20.4; install Node.js and retry`。
- `crates/screenpipe-engine/src/cli/agent/managed_mcp.rs`：`LEGACY_ARGS` 增加 `["-y", SCREENPIPE_MCP_PKG]`，使 `remove` 仍识别固定版本条目。
- `crates/screenpipe-engine/src/cli/mcp.rs`：删除 GitHub `main` 递归下载、`uv`／python 探测与 `GitHubContent`；`mcp setup` 只在所选目录写 `config.json`（`npx -y screenpipe-mcp@0.20.4 --port <port>`），`--purge` 保留显式删除，`--update` 保留为兼容参数。
- `crates/screenpipe-engine/src/cli/mod.rs`：`--update` 帮助改为兼容性说明。

红测与结果（本机 macOS，2026-12-11）：

- 先新增 `cli_launch_config_uses_the_pinned_upstream_package`，`cargo test -p screenpipe-engine cli_launch_config_uses_the_pinned_upstream_package` 失败（left `["-y", "@latest"]`，right `["-y", "screenpipe-mcp@0.20.4"]`），确认红。
- 实现后：`cargo test -p screenpipe-engine cli::mcp::tests::` → 3 passed；`cargo test -p screenpipe-engine cli::agent` → 69 passed；`cargo test -p screenpipe-engine --lib` → 1766 passed／0 failed／10 ignored，186.71s。
- `cargo clippy -p screenpipe-engine --lib` 未到达 engine：`screenpipe-db` 既有 `clippy::while_immutable_condition` 拒绝编译（本切片未改该 crate）。

未完成与边界：

- local-only 与显式本地 API key 未接入。`setup()` 为同步函数，现有 `find_api_auth_key*` 为 async 且可能生成新 key；直接写入 `SCREENPIPE_MCP_LOCAL_ONLY=1` 会生成缺少认证的不可用配置，并改变 `managed_mcp` 的用户字段保真／`Preserved` 合同。因此 T010 的 local-only 要求仍未满足，Task 不勾选。
- 未运行真实 `npx`／registry 解析，未安装或新增依赖，未读取凭据、剪贴板或第三方配置；未验证 Node 版本要求与 Windows／Linux。
- 未 push、未发布、未触发 release／install。

## Rebrand 目标复核与范围收敛（2026-12-12）

**决定与自评**：用户重申原目标是移除商业内容与限制、不让工具受原项目方控制，并要求收敛偏离任务。此前把该目标扩张为全部资源自主供给、依赖逐项换源、所有客户端统一和全面分发审查，属于过度扩大范围；不能再把这些工作统一描述为用户尚欠的外部前提。

**处置基线**：`fe14e2d04c8023e1836b86cb6d9a78014051c2cd`，独立分支 `fix/rebrand-scope-convergence`。本次只修改范围与任务处置文档，不修改产品代码或已有门禁。现行范围以 [spec 当前范围](spec.md#当前范围与停止条件2026-12-12优先于下方原规划)、[plan 执行决定](plan.md#当前执行决定停止扩展2026-12-12)和 [tasks 当前处置](tasks.md#当前处置2026-12-12)为准；以上所有历史验收行保留原样，不被本节改记为通过。

| 原工作 | 收敛后的处置 | 保留的事实与风险 |
|---|---|---|
| 无产品账号、套餐、额度、官方托管门禁；用户自选 Provider、本地能力与安全边界 | 仍是 Rebrand 的核心目标，保留已合入实现 | 本次没有重做全仓或真实运行验收，不能声称整体已通过 |
| T003–T006 全部 Connector 迁移 | deferred（移出本轮），实际需要某 provider 时单独恢复 | OAuth broker 是原项目方的运行服务依赖，不等于普通下载链接；默认旧路径未退出，不能称完全独立，不删改用户 token |
| T009–T011／T025 未完 MCP 扩展 | deferred（移出本轮） | 不再要求全客户端、全入口、新增 CLI local-only／密钥模式或四平台随包；已合入固定版本、随包能力、认证与配置保护保留，未测集成不因此可用 |
| T012–T014／T026 未完模型工程；T015–T022 依赖换源／完整权利审查 | deferred（移出本轮） | 不要求所有上游资源改由自己供给；已有校验、缓存保护与启动恢复保留。第三方 CC BY-NC 等实际许可限制并未消失，商业使用／分发前仍须单独解决，不能统称 MIT |
| H 自有安装／更新渠道 | 继续暂缓 | 不创建镜像、不上传、不发布 |

**状态语义**：原 27 项中 7 项已有完成记录，20 项改为非复选框的 `deferred（移出本轮）`，不再作为新增产品实现队列。不是将未完成项勾选为完成，不表示 FR-008、旧 C／D 完全独立、140 T020／T021 或整体 Rebrand 通过；原 `failed`／`blocked`／`not-run` 证据继续有效。后续只因明确需求或实际缺陷重启对应工作，不因旧清单仍有缺口自动续做。已改路径的真实回归、安全问题及发布前必要验证不可借本次收敛豁免。

**本次验证边界**：只检查文档处置覆盖全部 27 个 Task、原 7 项完成集合不变、20 项移出本轮、历史 acceptance 内容不变、改动链接／锚点可达、`git diff --check` 及零产品代码差异。产品测试、原生队列、App 构建／安装、真实第三方配置／授权／密钥／剪贴板均未执行或读取；不 push、不发布。本节是范围决策记录，不是新的产品 eval。
