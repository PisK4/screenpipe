# Acceptance Evidence: Rebrand C＋D

**状态**：T002 局部验收有结果；Rebrand C＋D 整体尚未完成。
**代码基线**：`f928bab7f4f9d297081f80024f34e9909774b18d`。
**被测实现 SHA / 未提交差异**：本次 T002 实现提交；规划提交：`41421db1c`；代码基线：`f928bab7f`。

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
| FR-005 / SC-003 | `cargo test -p screenpipe-engine <实现时由 -- --list 收窄的过滤器>`；实际 deep-link consumer 用对应官方测试入口 | MCP localhost 与 scheme 合成 callback/token fixture | 两合同路由分离；token 直连 provider endpoint；新 scheme 未纳入本轮 | not-run |
| FR-006 / SC-003 | App Vitest 官方入口 `<实现时选择现有过滤器>` | 假 fetch、合成 Composio consumer key | consumer 保存/错误行为与用户旧条目保真；configured 不代表 per-app authorized | not-run |
| FR-007 / SC-004–005 | `bun run test:tauri <实现后列出的 registry 测试过滤器>` | 隔离文件系统、假 registry；官方构建队列 | 断网/坏响应不破坏既有安装/用户改动，不回退旧发行方 | not-run |
| FR-008 / SC-004–005 | `cargo test -p screenpipe-core <实现时由 -- --list 收窄的过滤器>`；桌面原生项用 `bun run test:tauri <实现后列出的过滤器>` | 随包本地 MCP fixture；官方队列与 AB 时段协调 | ACP prewarm/spawn、CLI、UI 配置均解析为同一固定本地内容且不请求 `@latest`；失败不阻塞录制 | not-run |
| FR-009 / SC-004–005 | 受影响 crate 的合成下载/校验测试；桌面资源项经官方封装验证 | 假下载源、隔离缓存、固定内容 fixture；不做真实模型下载 | 每个模型/二进制记录来源/hash/license/platform/失败行为；坏下载保留已有可用内容；用户确认权利不等同独立核实 | not-run |
| FR-010 / SC-004 | manifest/lock/rev/patch/license 一致性检查、`git diff --check`；受影响 crate 收窄测试 | 固定 Git 内容与平台证据逐 crate 记录 | 八项依赖逐个可追溯；补丁/features/license 不丢；无等价上游或平台证据缺失则 blocked | not-run |
| FR-011 / SC-005 | 相关配置/SecretStore/SQLite 隔离 fixture 测试 | 临时 HOME、合成配置与历史 | 不清空/静默改写用户设置、凭据、Pipe、workflow、历史；disconnect 只清理本项目拥有且未被改写条目 | not-run |
| FR-012 / SC-005 | 录制/启动受影响的局部测试；真实运行义务仍引用 140 T020 | 受控慢/失败网络 fixture；不访问用户录制 | registry、预热、模型与依赖解析不阻塞已授权录制写入，单 writer 与既有保护不变 | not-run |
| FR-013 / SC-004–006 | acceptance 逐项核对环境、SHA、命令、结果 | mock/合成/隔离/真实服务按项标记 | 每项 passed/failed/blocked/not-run；mock 不冒充真实授权、分发许可或多平台验证 | not-run |
| FR-014 / SC-006 | 对照 140 T020/T021 最新 acceptance；受影响路径按 Task 加验 | 文档证据 + 真实环境另行记录 | 140 未关闭义务保持显式，不由本轮测试替代或改勾 | not-run |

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
