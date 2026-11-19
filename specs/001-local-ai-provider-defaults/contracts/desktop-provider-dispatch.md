# Contract: 桌面 Provider 派发

**状态**：设计合同，尚未实施。对应 FR-002–FR-007、FR-009–FR-010。代码路径相对 `apps/screenpipe-app-tauri/`。

## Interface 与用途

采用 2026-11-18 决定 A 的既有连接模型。`PiProviderConfig` 已有 `connectionId/protocol` 等 IPC 字段保持，不增加可由前端指定的豁免参数。已绑定 preset 从同一连接/启用模型生成快照，protocol/endpoint/key/model 与有效 limits 必须一致；兼容 provider 标签由协议派生，不能覆盖实际目标。连接缺失、协议不支持、模型缺失/禁用或缺必需凭据在副作用前失败，不回退 preset 旧字段或其他连接。有效 ACP 先分流。新增的 `PiStartScope` 仅供 Rust 内部使用：

```rust
pub(crate) enum PiStartScope {
    UserPreset,
    LegacyBackground,
}
```

`pi_start_inner` 在现有 `coding_workspace` 参数之后接收 `scope: PiStartScope`；`pi_launch_fingerprint` 同时接收 scope 与当前生效的桌面派发策略。两者不是持久化字段，策略不提供 managed Cloud 豁免。`pi_set_model` 注入 `AppHandle`，读取设置并固定走 UserPreset 检查；Tauri 自动注入的 handle 不成为调用者提供的 JSON 参数。

| 原生调用方（规格基线行号） | scope | 行为 |
|---|---|---|
| `pi.rs:2676`，`pi_start` | UserPreset | 普通桌面分析 |
| `pi.rs:2707`，`pi_start_and_prompt` | UserPreset | Chat / 每日总结等公开入口 |
| `pi.rs:5846`，`pi_update_config` | UserPreset | 更新配置、必要时重启 |
| `pi.rs:4927`，`pi_set_model` | 固定 UserPreset | 只切模型的热路径也校验 |
| `chat_control.rs:196`，交互式 Chat broker | UserPreset | 原生解析真实 `presetId`；失效引用报错 |
| `activity_history.rs:1140`，`run_background_pi_with_config` | LegacyBackground | Activity、首启总结、Workflow 保留 default/first 选择；同样拒绝 Cloud，给出可操作错误 |
| `chat_control.rs:307`，定时 Pipe 投递 | LegacyBackground | 保留既有投递规则；Cloud preset 同样不可派发 |
| `src-tauri/src/e2e/commands.rs:879`，`capture_pi_start_error` | LegacyBackground | 保留既有 ACP/进程清理负路径测试用途；桌面合同 E2E 使用公开命令，不增加 Cloud 豁免 |

scope 不根据 session 前缀推导。公开命令不能选择 LegacyBackground。ACP 在解析 scope 后仍优先使用现有 backend、凭据与权限合同。组织模式保留其策略与设置展示，但桌面 Pi 的 Cloud 同样不可执行。

## 桌面执行检查

原生 `pi.rs` 内复用一个 Module，Interface 为 `validate_desktop_pi_provider(config: Option<&PiProviderConfig>, forbidden_gateway_origins: &[url::Url], scope: PiStartScope) -> Result<(), String>`。它是无网络、无文件写入的检查；在已成功读取设置、非 ACP 时调用，UserPreset 与 LegacyBackground 都执行同一 Provider 准入。已知网关集合来自现有默认 Screenpipe endpoint 与现有显式 gateway 配置，按规范化 scheme/host/effective-port 比较 origin；不做 DNS、子串匹配、任意域名黑名单或新网络策略框架。前端做同等配置提示，原生为最终执行检查。

| 输入 | 结果 |
|---|---|
| `None` 配置，或真正未绑定旧项的缺失/空白/未知 provider | 返回配置错误；未知字符串使用 unsupported 分类，不冒充 Cloud |
| 完整有效绑定但旧 preset provider 缺失/null/未知 | 保留旧字段原值，使用连接协议派生执行 provider；不单独拒绝、不用旧标签改变目标；失效绑定仍失败 |
| `screenpipe-cloud`、旧 `pi` 及其已识别别名 | 返回旧托管配置待修复错误，即使带产品 token |
| 必需的 model 为空白 | 返回缺模型错误 |
| custom URL 空白、非绝对 HTTP(S)、缺 host 或解析失败 | 返回 endpoint 错误 |
| 任一 raw Pi Provider 按既有规则解析出的最终 endpoint 命中已知 Screenpipe 网关 origin | 返回托管目标待修复错误；不因 Provider 标签不同而放行 |
| `openai`、`anthropic`、`native-ollama` 的非空 URL 覆盖指向上述网关 | 与 custom 同样拒绝，模型/目录请求及共享文件副作用为 0 |
| 真正未迁移的兼容 Provider 使用既有默认 endpoint | 先解析实际目标，再执行同一 origin 检查；不把此默认值规则应用到已有 connectionId 的失效/空 endpoint 连接 |
| 已绑定连接 | 使用同一解析快照的显式 endpoint/protocol/启用模型；六类 resolver 错误先失败，不读旧 preset 字段补齐 |
| 合法自选 Provider | 允许准备所选 Provider；认证/模型可用性由实际请求判定 |

检查顺序：读取设置 → ACP/用途分支 → Provider/模型字段校验、按既有规则解析最终 endpoint 并统一比较 origin → session 身份检查 → 配置准备 / 扩展 / spawn / 派发。准入与实际派发复用同一 endpoint 解析规则，覆盖 `openai`、`anthropic`、`native-ollama` 的非空 URL 覆盖和各 Provider 的默认/固定地址；不能检查一个地址后向另一个地址派发。检查先于任何 fast reuse、模型目录访问、扩展/auth/models 写入和模型请求。设置读取失败直接返回设置错误。

## 配置准备与环境

规格基线 `pi.rs:3029`（raw Pi）与 `:3073`（pi-acp）调用的是桌面私有 `ensure_pi_config`，不是 core 的 `PiExecutor::ensure_pi_config`；它再经 `build_models_json_with_api_url` 调用目录函数。raw Pi 必须先通过上述准入，普通 None 不能到达此 helper。pi-acp 依既有 adapter 合同准备配置，不能因共享 helper 被无差别套上 raw Pi 规则；用已解析 backend 在桌面内部明确分支，不新增公共豁免。ACP 的目录/认证行为单列兼容验证，不计入 raw Pi 零请求结论。

以下条款约束桌面 raw Pi：

- 桌面 raw Pi 的 models 配置仅新增/更新所选 Provider。在调用 `screenpipe_cloud_models` 之前分支，不请求后再丢弃。
- 保留共享 `models.json`、`auth.json` 中旧 Cloud 与其他 Provider 条目；桌面路径既不写入也不删除 Screenpipe auth，沿用合并写入与 0600 权限。显式退出登录的既有清理不变。
- 桌面子进程不设置并显式去除继承的产品 `SCREENPIPE_API_KEY`。保留本地 API 认证上下文以及各自 Provider 的 key/OAuth 来源，不把这些凭据当产品 token 清理。
- 不安装托管 web-search extension；沿用现有非 Cloud 项目处理。共享目录残留条目不是派发许可。本轮不承诺任意 Agent 工具代码无法联网。
- 无 key 本地模型不要求用户填写或保存假 key。Pi adapter 若需要内部非秘密占位值，沿用 Ollama 机制，并用真实 Pi → 本地 fixture 的请求验证；不用产品 token 代替。
- 不因套餐改写模型为 `auto`。既有供应商兼容别名（例如 ChatGPT 模型规范化）保留并单独断言。

## session 复用与后续派发

scope 必须继续传到每次发给现有 runtime 的内部操作，不能只记录在启动 fingerprint：

- `pi_prompt`、`pi_queue_prompt`、`pi_steer` 等公开 Tauri 命令固定要求 UserPreset。
- `activity_history.rs:1155/1179` 的 Activity 内部 prompt 固定要求 LegacyBackground。
- `chat_control.rs:153/170` 从已知调用函数区分 interactive `send_to_screenpipe_chat`（UserPreset）与 scheduled `run_pipe_in_existing_chat`（LegacyBackground）；不接受 IPC 参数或 session 前缀作为依据。
- 每个内部 prompt/queue/steer helper 在附加上下文或 enqueue 前检查调用方要求与 `PiManager` 实际 scope / 策略。仅 UserPreset 的公开调用要求实际 session 也为 UserPreset 且有效；不满足时返回“会话需重新启动”，不得先入队再异步拒绝。LegacyBackground 保留既有可信内部投递：可向已有 UserPreset 会话发送，但不修改该会话的 scope 或给后续请求提供豁免。ACP 保留原运行期语义。

`pi_update_config(user_token=None, provider_config=None)` 是登出/账户切换/令牌失效的显式清理：只停止 “chat” 会话并返回，不按普通空配置启动，也不触发 Provider 准入错误。普通 `pi_start_inner(None)` 仍返回未配置错误。

后台 Activity、Workflow、Pipe、e2e capture 等通过显式内部 scope 参数调用；原 wrapper 的默认 scope 不能依赖隐含默认值。所有 native start 与 prompt 调用点都列入编译期签名更新清单。

`PiManager` 内记录已接受的 scope、桌面派发策略和有效 Provider 配置；停止时清除。启动 fingerprint 包含这些值，原有相同配置重用、配置变化重启与并发序列化语义保留。

已有 running session 也需要检查：桌面 raw Pi 的公开 prompt / queue / steer、`pi_set_model` 和交互式 Chat broker 进入队列前，确认实际会话属于 UserPreset 且符合当前 Provider 准入；否则返回安全的“会话需重新启动”错误，不把交互消息送给后台留下的 runtime。此规则同样适用于 managed raw Pi。后台内部调用的 scope 来自调用函数，不能由公开 sessionId 取得；可信后台可向有效的已有交互会话投递，但也不能使用遗留 Cloud runtime。ACP 保留原运行期合同。不要仅把 scope 加到启动 fingerprint 就声称覆盖了 running broker 的早返回。

`pi_set_model` 成功时更新记录的有效配置与复用身份；endpoint、key、prompt、limits 的变化仍要求完整更新/重启，不能被只发送 `set_model` 的命令吞掉。并发检查与取队列沿用既有锁/queue/lease 顺序，不增加第二套调度器。

## 可观测合同

桌面未配置、旧 Cloud（含旧 token）、未知 Provider、失效引用、缺模型、坏 URL、网关别名，以及公开 UserPreset 调用命中 LegacyBackground session：模型请求、托管目录请求和共享 auth/扩展副作用都为 0。有效本地/BYOK：目标和模型与选择一致，重试不换 Provider；可信后台向有效 UserPreset session 的投递按上节允许，不列为拒绝用例。

Activity、首启总结、Workflow 还须从各自入口验证 Cloud/未配置失败，不能只测 registry helper。当前首启生成失败会留在 writing 并延迟重试；本轮保留该重试行为，不承诺未配置也能自动完成。重试仍不得请求 Cloud、改变共享认证或阻塞录制；安全配置错误须沿既有错误出口可观察，替代产品体验另案。ACP、独立 CLI、core PiExecutor 的兼容结果分开记录，不以桌面零请求替代全应用零外呼声明。
