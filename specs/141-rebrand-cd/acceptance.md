# Acceptance Evidence: Rebrand C＋D

**状态**：T002、T007 与 T008 局部验收通过（T008 为 macOS 官方队列原生合成测试 + 前端 mock）；T009 源码与局部测试已有结果，但真实 bundle、HTTP/built transport 与 App 原生验收 blocked。T025 的 engine 编译身份／资源根切片已有合成验证，真实 MCP／Bun／出包清单仍未完成；两个 Task 均保持未勾选。Rebrand C＋D 整体尚未完成，普通 OAuth 默认仍依赖旧 broker。
**代码基线**：`f928bab7f4f9d297081f80024f34e9909774b18d`。
**被测实现 SHA / 工作树差异**：T002：`f8219c034`；T007：`07c99d7b6`；T008：`c346a2603`（测试时为 `07c99d7b6` + 该 Task 差异）；bundled skills 派生同步：`e18df84c2`；T009 检查点：`923c11181`（验证时为 `e18df84c2` + 该提交的产品与测试差异，彼时尚未提交）；规划：`41421db1c`。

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
| FR-008 / SC-004–005 | 下文 T009：bundle 8、runtime 66、stage/前端构建入口 18、client/bundled skills 38 项 passed；HTTP 文件 SDK 加载失败为 0 test；真实 stage exit 1 | 临时文件/假 Bun argv-env、合成 bundle、mock client；无真实 stage 或 App 原生运行证据 | ACP prewarm/spawn、CLI、UI 配置均解析为同一固定本地内容且不请求 `@latest`；失败不阻塞录制 | blocked（T009 局部合同通过；HTTP/built transport、App 编译/资源复制未验证，T010/T011 未实施） |
| FR-009 / SC-004–005 | 受影响 crate 的合成下载/校验测试；桌面资源项经官方封装验证 | 假下载源、隔离缓存、固定内容 fixture；不做真实模型下载 | 每个模型/二进制记录来源/hash/license/platform/失败行为；坏下载保留已有可用内容；用户确认权利不等同独立核实 | not-run |
| FR-010 / SC-004 | manifest/lock/rev/patch/license 一致性检查、`git diff --check`；受影响 crate 收窄测试 | 固定 Git 内容与平台证据逐 crate 记录 | 八项依赖逐个可追溯；补丁/features/license 不丢；无等价上游或平台证据缺失则 blocked | not-run |
| FR-011 / SC-005 | 相关配置/SecretStore/SQLite 隔离 fixture 测试 | 临时 HOME、合成配置与历史 | 不清空/静默改写用户设置、凭据、Pipe、workflow、历史；disconnect 只清理本项目拥有且未被改写条目 | not-run |
| FR-012 / SC-005 | 录制/启动受影响的局部测试；真实运行义务仍引用 140 T020 | 受控慢/失败网络 fixture；不访问用户录制 | registry、预热、模型与依赖解析不阻塞已授权录制写入，单 writer 与既有保护不变 | not-run |
| FR-013 / SC-004–006 | acceptance 逐项核对环境、SHA、命令、结果 | mock/合成/隔离/真实服务按项标记 | 每项 passed/failed/blocked/not-run；mock 不冒充真实授权、分发许可或多平台验证 | not-run |
| FR-014 / SC-006 | 对照 140 T020/T021 最新 acceptance；受影响路径按 Task 加验 | 文档证据 + 真实环境另行记录 | 140 未关闭义务保持显式，不由本轮测试替代或改勾 | not-run |

## T010／T025 前置核查（2026-12-03）

前置核查提交 `af4e85496` 仅修订 SDD，没有修改 CLI／桌面自动连接产品代码。其后 T025 的 engine 切片及局部验证见下节；T010、T011、T025 均未勾选，FR-008 仍 blocked。

- standalone CLI 的部署归档、npm 平台包与本地 staging 清单没有 MCP 或 Bun；engine build.rs 没有 MCP 编译身份。App 编译值不传给 engine，不能改用 arbitrary env 作为 CLI 信任根。
- 原“四处入口”遗漏 `cli/mcp.rs` 的 GitHub main + uv 供给；`cli/agent.rs::desktop_launch_config()` 则是 T011 的 Rust 桌面配置生成面，仍使用 bun x @latest。原有浮动来源尚未移除，不声称离线可用或零下载。
- T025 补 CLI payload／平台 Bun／编译身份／资源路径／出包必需清单；供给成立后 T010 才切换两条 CLI 入口。不能省略 local-only 来掩盖缺 key，也不能让所有既有 setup 必然失败后宣称完成。
- 后续红测要求：缺供给或必要认证时配置与 skills 零写入；JSON／JSONC／TOML／YAML 及其他 MCP 保真；解绑不依赖 bundle；禁止 registry／分支／uv／discovery 回退；旧 directory／update／purge 不静默删除用户内容。真实 bundle、目标平台 Bun 与原生出包分别验收，合成夹具不替代。

事实与任务拆分见 [research §2.2](research.md#22-d2-第一方-mcp-包与预热)、[供给合同](contracts/supply-resources.md) 与 [tasks](tasks.md)。本次不运行 release workflow，不发布或安装。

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

   当时临时链接的依赖树没有 SDK；只读锁/cache 核查还发现锁定闭包缺 `zod@4.3.5`。已有其他版本不作为替代，不手拼依赖、不改 lock 制造产物。最终确认真实 stage manifest 不存在。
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

- **依赖/真实 bundle**：在当前 worktree 提供与 `packages/screenpipe-mcp/bun.lock` 一致的完整依赖闭包（含 SDK 和 `zod@4.3.5`），不替换版本；随后成功 stage、复验内容并记录产物身份，跑 HTTP 与 built/staged transport。
- **原生**：既有共享 sccache 4226 恢复可用，重新协调机器级时段并检查官方队列；先通过官方封装列举并运行非零预热过滤器，再做获准的无安装 `build:tauri:dev` 资源复制/编译身份验证。缓存不可用继续停止，不作本地编译回退。
- 上述完成只可能关闭 T009 的适用本地合同；T010/T011、第三方分发审查、多平台及 140 真实运行义务仍分别验收。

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
