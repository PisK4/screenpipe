<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C129 Pipe 权限职责复核

## 基线、范围与结论

- 产品基线 `e7203685b6f933116be7a5f9f825b653c775f163`；调查时总控 HEAD `e4909a0f849a8d4e5d0198c92b11b86e55e624f3`，其相对基线只有总控文档变化。
- `crates/screenpipe-core/src/pipes/permissions.rs` 当前与基线 blob 均为 `e474d6edb2b94384f3635634f90864e74a41742d`。主线程读完 production `:1–655`、测试 `:661–1085`，并追踪下列 caller，不以 blob 相同代替调查。
- **结论：reviewed + keep。** 保留 Rust 规则解析、解析后的权限模型与求值同一 module；token 生命周期、HTTP 请求投影、Pi 工具拦截仍由各自 owner 管理。不因 1085 行拆文件，不夹带权限行为修复。
- 无实施切片；implementation `not-started`、候选整体验收 `not-run`、integration `not-integrated`。现有窄合成测试实际通过，但不等于端到端权限验收。

## Interface 与 owner

| Interface | 当前合同与消费 |
|---|---|
| `PipeTokenRegistry`（`:34–39`） | register/remove 两方法，core 不依赖 engine DashMap。唯一生产 adapter 是 `engine/src/pipe_permissions_middleware.rs:33–52` 的 `DashMapTokenRegistry`，桌面 `server_core.rs:838`、独立引擎 `bin/screenpipe-engine.rs:1349` 接线；不虚构第二个 adapter。 |
| `PermissionRule` / `parse_rules`（`:45–119`） | serde tag 为 `type`、变体小写；Api 保存 method/path，其余保存 value。Type(inner)、逗号展开、bare METHOD/path、未知规则忽略均为现状。 |
| `PipePermissions`（`:160–218`） | allow/deny、默认白名单、time/day、pipe_name、pipe_token、pipe_dir、privacy_filter 构成跨语言数据合同；token/dir 可选且缺失时省略，privacy_filter 缺省 false。from_config 不生成 token、不访问磁盘。 |
| 判定函数族（`:220–505`） | 限制探测、endpoint、app/window/content、time/day、组合 item 判定集中；privacy_filter 和 pipe_dir 不计入 has_any_restrictions，由 caller 另行处理。 |

Endpoint 实际顺序：无 endpoint 限制直接允许；否则 **deny → runtime-bound outputs → explicit allow → defaults → reject**（`:251–322`）。绑定输出仍服从 deny，具体归属和 payload schema 留给输出 handler。

App 是忽略大小写的双向 substring；Window 是忽略大小写的 glob；Content 是精确比较。time 按分钟、端点包含、支持跨午夜。`is_item_allowed` 的 app/window 为 None 时跳过对应判定；caller 必须决定缺少元数据的含义。不能合并为改变语义的通用 matcher。

## 状态、错误与恢复

- `pipes/mod.rs:3043–3125` 的 setup 安装扩展/skills、解析权限、补 pipe_dir、生成随机 token、**先 await 注册再启动执行器**、写 JSON。event read_only 仅追加四种写方法 deny（`:3135–3141`）。无 registry 时跳过注册但仍写权限文件。
- 三条执行路径各自 setup：`:4539–4560`、`:5207–5228`、`:6975–6996`；清理点 `:4873–4875`、`:5479–5481`、`:7073–7075`、`:7134–7136`、`:7639–7641`。cleanup 使用 tokio::spawn 异步 remove，不改为同步、RAII 或新的 manager。
- 安装/文件写入/序列化失败当前 warn 后继续；无约束且不 force_write 分支删除旧权限文件。当前 pipe_dir 总为 Some，force_write 为真；不能把备用清理分支当已运行恢复证据。skill-learning 另写配置；这些都不归纯求值 module。
- `pi.rs:772–795` 按原 config 的 has_any_restrictions 安装/移除扩展；`:799–869` 当前五个 skill 谓词均为 true，不能因函数名声称已按 endpoint 过滤。`:913–943` 从权限文件设置本地 recorder 地址/token，文件/JSON/地址错误传播；不外推为真实子进程验收。
- middleware `:109–114` 对未知 token 不附权限并继续；server auth `:350–360,1352–1428` 在启用鉴权且非豁免路径时只认可 owner key 或 registry 中的 pipe token。两层职责、鉴权开关、豁免路径均保留；不将局部读代码写成全链安全结论。
- 背压 owner 在 middleware `:136–217`：普通 pipe 查询 fail-fast permit + 30s，两个精确 workflow POST 外层不占 query permit、150s；user/app bypass。不能让规则整理阻塞采集或改变准入。

## Caller 与请求投影

- search `:246–347` 校验 broad content、app/window 和 include_related，投影各 ContentItem 元数据；本地时区由 caller 提供，非法 memory 时间在存在 time/day 限制时拒绝。`:1055–1069` 强制 privacy_filter，`:1489–1496` 过滤结果并以可见页长替代 unrestricted total。
- workflows `:160–203`、workflow_catalog `:28–40`、agent_chats `:68–91` 对无法逐行实施的限制拒绝访问；workflow 的 frame/context 与 metadata 另查 endpoint（`:235–254`）。workspace/pipeline/edits 复用 catalog 准入。
- starred `:69–81,157–167` 对 data restriction 拒绝全局元数据、对 pipe 拒绝标记动作；activity_summary `:398–400` 只据 data restriction 隐去 starred sidecar。本调查不证明其其他聚合已应用完整权限。
- structured_outputs `:108–159` 使用已解析 pipe_name 覆盖请求中的身份；ai_feedback 只读按身份归属、写入口拒绝 pipe；live_views 拒绝 pipe。这些 domain 合同不搬入规则 module。
- App `notifications/routes.rs:129–146` 从 frontmatter 解析后判断 notify；native_workflow 可补 allow，但显式 deny 仍优先。semantic `evals/pipes/installed.rs:1474–1499` 是合成权限断言，不是生产运行证据。

## 保留代价与行为线索

1. Rust 默认 allowlist **19 条**，TS **14 条**。Rust-only：`GET /starred-sessions`、`GET /workflows`、`GET /workflows/*`、`GET /outputs/targets`、`POST /outputs/targets/*/submit`；两端都有 feedback。另有 Rust BOUND_OUTPUT_ENDPOINTS 的自定义白名单例外，TS 无同样分支。
2. TS `assets/extensions/screenpipe-permissions.ts:11–241,739–872` 有独立模型/加载、glob、app/content、curl guard 和 tool_call hook；window/time/day 在提示中列出，不在 checkCurlCommand 求值。Rust glob 按字节且 endpoint 大小写敏感，TS regex 带 i；不能据 allowlist 子集推导所有请求 fail-closed，也不以本调查替代该 TS 候选全文复核。
3. 文档示例 days 为 Mon-Fri，parse_days（`:642–655`）只认逗号分隔的星期名；无效 time 会变 None，未知 preset 为不限制。以上是现有行为/文档线索，不在结构重构中改动。
4. has_any_restrictions 不含 privacy_filter/pipe_dir，extension 安装时机与 force_write 不同；未知 token、缺 app/window、聚合/鉴权通路需专门端到端复核。仅记录，未确认影响范围，不报成已修漏洞。

**Depth**：一个规则模型隐藏解析、优先级、匹配、时间与序列化知识，middleware/search/App/Pi 不必分别实现 Rust 求值。**Locality**：Rust 同族规则和测试集中；代价是配置、registry trait 与求值同文件，以及 TS 影子副本已经漂移。没有新的运行状态应挪入此处。

**Deletion test**：删除 module 后，同一套 Rust 解析/求值知识会回流到 middleware、search、workflows、App notify、Pi setup 与 eval；复杂度不消失。把解析和每种 matcher 拆成公开小文件只扩大内部 interface，不能消除跨语言重复；本轮保留。未来改变权限合同或处理已证实通路差异时，再评估有界切片，不能为保持现状把风险永久关闭。

## 实际窄测试与未执行

执行时间日志为 UTC `2026-11-25T15:59:52.942096+00:00`。为复用已有编译缓存，在 **043 worktree**、干净 HEAD `857b55397cfd755da30bb3e164c79350a02db99f` 执行，不冒称总控工作区运行。该树产品差异为已登记的043 writer；权限相关12个文件及依赖 manifest/lock 与总控和 e720 基线逐文件 hash 相等：permissions、pipes/mod、pi、TS实现/测试、middleware、search、server、workspace Cargo.toml/lock、core/engine Cargo.toml。

共同环境：PATH 前置 rustup stable bin、`CARGO_NET_OFFLINE=true`、既有匹配 ORT 缓存路径；每条命令套 `/usr/bin/sandbox-exec -p '(version 1) (allow default) (deny network-outbound)'`。未访问外部网络/真实数据/凭据，未启动产品、模型、真实采集或更改 OS 授权。

| 精确命令（上述 cwd、环境和 sandbox） | 实际结果 |
|---|---|
| `cargo test --offline --locked -p screenpipe-core --lib pipes::permissions::` | exit0；25/25，689 filtered |
| `cargo test --offline --locked -p screenpipe-engine --lib pipe_permissions_middleware::` | exit0；6/6，1700 filtered；均为背压测试，不是 endpoint deny HTTP 集成 |
| `cargo test --offline --locked -p screenpipe-engine --lib routes::search::tests::pipe_search_` | exit0；2/2，1704 filtered；helper 合成测试 |
| `bun test crates/screenpipe-core/assets/extensions/screenpipe-permissions.test.ts` | exit0；30/30，98 expect；字符串/helper 与注册 hook 模拟，不执行其中 shell/curl |

[日志](./c129-local-checks.log) 从临时输出逐字节复制，SHA256 `000e7900dcea3ab52e2952f683f8b153b307f1d448f0550e993092377589d4f1`。开头环境说明、每条 `$` 命令与 EXIT_CODE 为 runner 写入，其间为未编辑 stdout/stderr；未清理空白。保留既有 warning：rust-objcopy 缺 libLLVM、redact dead_code、engine unused_mut、block future-incompatibility。未运行自动修复。完整 `git diff --cached --check` 实际 exit2，仅指出原始日志第54、101行的纯空白编译输出；为保留上述 SHA256 不清理日志。Markdown/JSON 变更单独执行同一检查，无空白错误；不将完整检查写为通过。

**not-run**：真实 Pi 子进程/curl 拦截、token 生命周期端到端、完整 engine HTTP 鉴权/403、App caller 原生验证、Windows/Linux、真实录制、全部聚合/其他路由权限安全审计。无源码改动、无集成/安装/push；本次 keep 是结构结论，窄测试不关闭上述缺口。
