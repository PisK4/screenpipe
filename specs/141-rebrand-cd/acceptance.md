# Acceptance Evidence: Rebrand C＋D

**状态**：T002、T007 与 T008 局部验收通过（T008 为 macOS 官方队列原生合成测试 + 前端 mock）；Rebrand C＋D 整体尚未完成，普通 OAuth 默认仍依赖旧 broker。
**代码基线**：`f928bab7f4f9d297081f80024f34e9909774b18d`。
**被测实现 SHA / 工作树差异**：T002：`f8219c034`；T007：`07c99d7b6`；T008：父提交 `07c99d7b6` + 本 Task 产品与测试差异（验证时尚未提交，不将父提交冒充被测内容 SHA；交付对应本文件所属的 T008 提交）；规划：`41421db1c`。

## 前置义务：140 T020/T021 未关闭

本轮继承 `specs/140-rebrand-ab-cleanup/acceptance.md` 的未关闭边界，不代替 AB 负责人关闭，也不改变 140 勾选状态：

- **T020**：授权持续采集写入与查询、运行期单 writer/资源/token 等待观测、完整故障和跨接口检查、真实安装替换后运行及 Windows/Linux 原生验证尚未完整完成。
- **T021**：完整档案保真、坏配置保护、非退役内容、撤回演练与 E1–E8 整体验收尚未收口。
- 本规格若修改上述路径，需由对应 Task 增补回归；合成、mock、局部原生测试不能替代真实持续采集、完整档案、撤回后运行或三平台证据。

## FR/SC 验收矩阵

| FR/SC | 命令占位 / 检查 | 环境与证据类型 | 预期 | 状态 |
|---|---|---|---|---|
| FR-001 / SC-001 | `cargo test -p screenpipe-connect <实现时由 -- --list 收窄的过滤器>`；逐 provider 对照合同 | 合成 HTTP；真实供应商注册/授权另列 live | 17 家均有路线记录；默认旧 broker 请求尝试为零；不满足者逐 provider blocked | not-run |
| FR-002 / FR-004 / SC-002 | `PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" cargo test -p screenpipe-connect oauth::tests`（exit 0；50 passed） | 临时内存 SecretStore + wiremock 假 broker；被测基线 `41421db1c` + 本 T002 改动 | 刷新缺少 `access_token` 时返回错误且凭据 JSON/instance 不变；拒绝错误中已知 access/refresh token 字面值脱敏 | passed（合成 HTTP；真实 broker/provider 未验证；仅字面脱敏，编码/截断回显未覆盖） |
| FR-003 / SC-002 | `PATH="/Users/pis/.rustup/toolchains/1.94.0-aarch64-apple-darwin/bin:$PATH" cargo test -p screenpipe-connect oauth::tests`（exit 0；50 passed） | wiremock 错误响应 + 脱敏单测；引擎 callback 覆盖引用既有结果，未在本轮重跑 | exchange 错误中的授权 code 已验证脱敏；state 缺失/未知/重复/超时由既有 `oauth_callback_missing_code_and_state_is_invalid`、`oauth_callback_success_with_stale_state_reports_link_already_used`、`oauth_callback_after_timeout_reports_sign_in_expired` 等 8 个 callback 测试覆盖 | passed（connect 脱敏通过；引擎 callback 测试未重跑、日志级捕获未做；exchange 响应中新签发令牌值未知，依赖上游不回显） |
| FR-005 / SC-003 | 下文 T007 命令：connect `mcp_servers::`（35 passed）、engine `mcp_servers_api::tests`（20 passed） | 内存 SecretStore、临时配置目录、loopback wiremock；handler 直接调用，不是真实浏览器/deep-link | localhost 与两种既有 scheme/relay 分离，非法 scheme/自带 redirect 拒绝；state 缺失/未知/过期/错配/成功后重复及并发重复拒绝；交换/刷新直连 provider endpoint、Basic 认证与 token 轮换 | passed（合成）；真实 relay/deep-link、provider 授权 not-run |
| FR-006 / SC-003 | 下文 T007 命令：`bun run test:vitest lib/composio.test.ts`（11 passed） | 假 localFetch、合成 consumer key；沿用既有测试，未改 Composio 运行逻辑 | consumer 先探测再保存，实际 id、旧 relay 不覆盖/删除、坏 key 零请求、损坏响应/探测/保存失败保护 | passed（mock）；真实授权/重启/只读工具/撤权 not-run；configured 不代表 per-app authorized |
| FR-007 / SC-004–005 | 下文 T008 命令：`bun run test:tauri skills::tests -- --list`（18 项）与 `bun run test:tauri skills::tests -- --nocapture`（18 passed）；前端 Vitest 4 files / 64 passed；`bun run typecheck`；官方 `bun run bindings:generate` 后 `bun run bindings:check`（1 passed） | macOS 官方机器级队列、隔离临时目录、wiremock/原始 loopback 断流夹具；前端 mock | bundle-only 固定 14 项；严格 lock／内容／许可／mode 校验；实际字节上限；已有目标不联网不覆盖；失败清理 staging；并发至多一个原子 no-replace 安装 | passed（macOS 原生合成 + 前端 mock；真实 GitHub 安装、Windows/Linux 文件系统行为和第三方分发法律审查未验证） |
| FR-008 / SC-004–005 | `cargo test -p screenpipe-core <实现时由 -- --list 收窄的过滤器>`；桌面原生项用 `bun run test:tauri <实现后列出的过滤器>` | 随包本地 MCP fixture；官方队列与 AB 时段协调 | ACP prewarm/spawn、CLI、UI 配置均解析为同一固定本地内容且不请求 `@latest`；失败不阻塞录制 | not-run |
| FR-009 / SC-004–005 | 受影响 crate 的合成下载/校验测试；桌面资源项经官方封装验证 | 假下载源、隔离缓存、固定内容 fixture；不做真实模型下载 | 每个模型/二进制记录来源/hash/license/platform/失败行为；坏下载保留已有可用内容；用户确认权利不等同独立核实 | not-run |
| FR-010 / SC-004 | manifest/lock/rev/patch/license 一致性检查、`git diff --check`；受影响 crate 收窄测试 | 固定 Git 内容与平台证据逐 crate 记录 | 八项依赖逐个可追溯；补丁/features/license 不丢；无等价上游或平台证据缺失则 blocked | not-run |
| FR-011 / SC-005 | 相关配置/SecretStore/SQLite 隔离 fixture 测试 | 临时 HOME、合成配置与历史 | 不清空/静默改写用户设置、凭据、Pipe、workflow、历史；disconnect 只清理本项目拥有且未被改写条目 | not-run |
| FR-012 / SC-005 | 录制/启动受影响的局部测试；真实运行义务仍引用 140 T020 | 受控慢/失败网络 fixture；不访问用户录制 | registry、预热、模型与依赖解析不阻塞已授权录制写入，单 writer 与既有保护不变 | not-run |
| FR-013 / SC-004–006 | acceptance 逐项核对环境、SHA、命令、结果 | mock/合成/隔离/真实服务按项标记 | 每项 passed/failed/blocked/not-run；mock 不冒充真实授权、分发许可或多平台验证 | not-run |
| FR-014 / SC-006 | 对照 140 T020/T021 最新 acceptance；受影响路径按 Task 加验 | 文档证据 + 真实环境另行记录 | 140 未关闭义务保持显式，不由本轮测试替代或改勾 | not-run |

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

D2 计划从线上浮动的 `screenpipe-mcp@latest` 切换为随应用提供的本地固定 `packages/screenpipe-mcp` 版本。盘点时仓内版本为 **0.20.4**，线上 npm `@latest` 为 **0.22.0**。因此不能默认行为等价；实现验收须记录固定产物版本、与现有消费者的行为差异及回归结果。当前尚未实施/验证，状态 `not-run`。

## 外部前提与未决状态

- 每个 OAuth provider：新 client/app、供应商后台 callback/redirect 配置、用户重新授权验证任一缺失，该 provider 保持 `blocked`。
- MCP scheme/relay 与 Composio 真实 OAuth、重启、只读工具和撤权：没有安全测试账号或明确批准时为 `blocked`/`not-run`。
- D1/D3：来源固定内容、checksum、权利/归属证据、许可和平台材料逐项记录；用户确认权利为业务确认，不视为本地已核实许可。
- D4：八个 Git 依赖分别记录候选上游等价性、补丁/feature/lock/license 与平台；不等价/缺证据保持 blocked。创建远端镜像需具名目标另行确认。
- `src-tauri` 验证仅经官方封装，且先与 AB 机器级构建协调人确认时段；队列 idle 不构成占用授权。

## 本轮不证明

本规划及后续合成测试不证明：真实 OAuth/Composio 授权与撤权、真实模型下载、对外分发许可或法律结论、Windows/Linux 原生可用性、持续采集与运行期单 writer、完整档案恢复、真实安装替换后运行。上述各项必须在相应环境实际执行并单列证据。
