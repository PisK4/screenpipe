# Contract: 桌面 Provider 派发

**状态**：设计合同，尚未实施。对应 FR-002–FR-007、FR-009–FR-010。代码路径相对 `apps/screenpipe-app-tauri/`。

## Interface 与用途

现有 `PiProviderConfig` 的 IPC JSON 字段保持不变，不增加可由前端指定的豁免参数。新增的 `PiStartScope` 仅供 Rust 内部使用：

```rust
pub(crate) enum PiStartScope {
    UserPreset,
    LegacyBackground,
}
```

`pi_start_inner` 在现有 `coding_workspace` 参数之后接收 `scope: PiStartScope`；`pi_launch_fingerprint` 同时接收 scope 与当前生效的个人派发策略。两者不是持久化字段。`pi_set_model` 注入 `AppHandle`，固定走 UserPreset 检查；Tauri 自动注入的 handle 不成为调用者提供的 JSON 参数。

| 原生调用方（规格基线行号） | scope | 行为 |
|---|---|---|
| `pi.rs:2676`，`pi_start` | UserPreset | 普通桌面分析 |
| `pi.rs:2707`，`pi_start_and_prompt` | UserPreset | Chat / 每日总结等公开入口 |
| `pi.rs:5846`，`pi_update_config` | UserPreset | 更新配置、必要时重启 |
| `pi.rs:4927`，`pi_set_model` | 固定 UserPreset | 只切模型的热路径也校验 |
| `chat_control.rs:196`，交互式 Chat broker | UserPreset | 原生解析真实 `presetId`；失效引用报错 |
| `activity_history.rs:1140`，`run_background_pi_with_config` | LegacyBackground | Activity、首启总结、Workflow 独立链保持既有行为 |
| `chat_control.rs:307`，定时 Pipe 投递 | LegacyBackground | 不把本轮个人改造扩成 Pipe 改造 |
| `src-tauri/src/e2e/commands.rs:879`，`capture_pi_start_error` | LegacyBackground | 保留既有 ACP/进程清理负路径测试用途；个人合同 E2E 使用公开命令 |

scope 不根据 session 前缀推导。公开命令不能选择 LegacyBackground。ACP 在解析 scope 后仍优先使用现有 backend、凭据与权限合同；组织模式不套用个人 raw Pi 拒绝规则。

## 个人执行检查

原生 `pi.rs` 内复用一个 Module，Interface 为 `validate_personal_pi_provider(config: Option<&PiProviderConfig>, forbidden_gateway_origins: &[url::Url]) -> Result<(), String>`。它是无网络、无文件写入的检查；仅在已成功读取设置、确认个人且非 ACP 时调用。已知网关集合来自现有默认 Screenpipe endpoint 与现有显式 gateway 配置，按规范化 scheme/host/effective-port 比较 origin；不做 DNS、子串匹配、任意域名黑名单或新网络策略框架。前端做同等配置提示，原生为最终执行检查。

| 输入 | 结果 |
|---|---|
| `None`、缺失/空白/未知 provider | 返回配置错误 |
| `screenpipe-cloud`、旧 `pi` 及其已识别别名 | 返回旧托管配置待修复错误，即使带产品 token |
| 必需的 model 为空白 | 返回缺模型错误 |
| custom URL 空白、非绝对 HTTP(S)、缺 host 或解析失败 | 返回 endpoint 错误 |
| custom URL 指向已知 Screenpipe 网关 origin | 返回托管目标待修复错误 |
| 受支持 Provider 使用既有默认 endpoint | 保留其规则，不能统一要求自定义 URL |
| 合法自选 Provider | 允许准备所选 Provider；认证/模型可用性由实际请求判定 |

设置读取失败直接返回设置错误。不能借 `app_mode::is_managed` 的保守错误值选择托管链。不得在 `SettingsStore::get` 内调用会再次读设置的模式函数。

检查顺序：读取并解析模式 → ACP/用途分支 → 个人配置检查 → session 身份检查 → 配置准备 / 扩展 / spawn / 派发。检查先于任何 fast reuse、Cloud 模型目录访问和模型请求。

## 配置准备与环境

- 个人 UserPreset 的 models 配置仅新增/更新所选 Provider。在调用 `screenpipe_cloud_models` 之前分支，不请求后再丢弃。
- 保留共享 `models.json`、`auth.json` 中旧 Cloud 与其他 Provider 条目；个人路径既不写入也不删除 Screenpipe auth，沿用合并写入与 0600 权限。显式退出登录的既有清理不变。
- 个人子进程不设置并显式去除继承的产品 `SCREENPIPE_API_KEY`。保留本地 API 认证上下文以及各自 Provider 的 key/OAuth 来源，不把这些凭据当产品 token 清理。
- 不安装托管 web-search extension；沿用现有非 Cloud 项目处理。共享目录残留条目不是派发许可。本轮不承诺任意 Agent 工具代码无法联网。
- 无 key 本地模型不要求用户填写或保存假 key。Pi adapter 若需要内部非秘密占位值，沿用 Ollama 机制，并用真实 Pi → 本地 fixture 的请求验证；不用产品 token 代替。
- 不因套餐改写模型为 `auto`。既有供应商兼容别名（例如 ChatGPT 模型规范化）保留并单独断言。

## session 复用与后续派发

scope 必须继续传到每次发给现有 runtime 的内部操作，不能只记录在启动 fingerprint：

- `pi_prompt`、`pi_queue_prompt`、`pi_steer` 等公开 Tauri 命令固定要求 UserPreset。
- `activity_history.rs:1155/1179` 的 Activity 内部 prompt 固定要求 LegacyBackground。
- `chat_control.rs:153/170` 从已知调用函数区分 interactive `send_to_screenpipe_chat`（UserPreset）与 scheduled `run_pipe_in_existing_chat`（LegacyBackground）；不接受 IPC 参数或 session 前缀作为依据。
- 每个内部 prompt/queue/steer helper 在附加上下文或 enqueue 前检查调用方要求与 `PiManager` 实际 scope / 策略。仅个人 raw Pi 的 UserPreset 调用要求实际 session 也为 UserPreset 且有效；不满足时返回“会话需重新启动”，不得先入队再异步拒绝。LegacyBackground 保留既有可信内部投递：可向已有 UserPreset 会话发送，但不修改该会话的 scope 或给后续个人请求提供豁免。managed 与 ACP 保留原运行期语义。

后台 Activity、Workflow、Pipe、e2e capture 等通过显式内部 scope 参数调用；原 wrapper 的默认 scope 不能依赖隐含默认值。所有 native start 与 prompt 调用点都列入编译期签名更新清单。

`PiManager` 内记录已接受的 scope、个人策略和有效 Provider 配置；停止时清除。启动 fingerprint 包含这些值，原有相同配置重用、配置变化重启与并发序列化语义保留。

已有 running session 也需要检查：个人 raw Pi 的公开 prompt / queue / steer、`pi_set_model` 和交互式 Chat broker 进入队列前，确认实际会话属于 UserPreset 且在当前模式仍有效；否则返回安全的“会话需重新启动”错误，不把个人消息送给后台留下的 runtime。后台内部调用的 scope 来自调用函数，不能由公开 sessionId 取得。后台到已有交互会话的投递保持兼容；managed/ACP 不受个人 scope 拒绝规则影响。不要仅把 scope 加到启动 fingerprint 就声称覆盖了 running broker 的早返回。

`pi_set_model` 成功时更新记录的有效配置与复用身份；endpoint、key、prompt、limits 的变化仍要求完整更新/重启，不能被只发送 `set_model` 的命令吞掉。并发检查与取队列沿用既有锁/queue/lease 顺序，不增加第二套调度器。

## 可观测合同

个人未配置、旧 Cloud（含旧 token）、未知 Provider、失效引用、缺模型、坏 URL、网关别名、跨 scope 的已有 session：模型请求和托管目录请求都为 0。有效本地/BYOK：目标和模型与选择一致，重试不换 Provider。独立后台/组织/ACP 的兼容结果分开记录，不以个人零请求替代全应用零外呼声明。
