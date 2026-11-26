# Interface Contract: ACP catalog 宿主兼容面

## 基线与性质

固定源码基线为 `5b0c29823f7d8e217300bba6a21420cfeb293287`。本文件记录既有 Interface，不新增 wire 协议、command、配置或用户数据格式。源位置均相对仓库根；行号只指基线，迁移以声明和注释锚点定位。

唯一新 owner 为私有 `crates/screenpipe-core/src/agents/acp/runtime/catalog.rs`。父 `runtime.rs` 通过同名 `pub use` 保留原公共面，`acp/mod.rs` 原导出逐字不变。不能用 wrapper、复制实现或修改 caller 代替兼容。

## 既有公共声明

以下声明迁入子 Module 后保留原 `pub`，由父同名 re-export；不降为 `pub(super)`。完整类型、字段、serde 属性、doc 注释及函数体均受原文校验约束。

| 既有声明 | 返回与副作用合同 | 实际 caller |
|---|---|---|
| `pub struct CloudRouting` | `base_url_env`、`token_env`、`path_prefix`、`clear_env` 及原 serde/default 保持；不是原始 catalog schema 的公开入口 | 经 `acp/mod.rs:23–28` 导出；App/executor 使用查询结果 |
| `pub fn agent_cloud_routing(agent_id: &str) -> Option<CloudRouting>` | 未知 ID 或未声明时 `None` | `runtime.rs:3249`、`executor.rs:117`、App `pi.rs:4393` |
| `pub fn cloud_provider_base_url(gateway_url: &str, path_prefix: &str) -> Option<String>` | 仅保留现有 trim、去末尾 `/v1`、http(s) 前缀判断与 dialect 拼接；不是完整 URL 安全校验 | `cloud_routing_env`；原为 runtime public、未经 `acp/mod.rs` 对外转出，原可见性不收窄 |
| `pub fn cloud_routing_env(routing: &CloudRouting, gateway_url: &str, token: &str) -> (Vec<(String, String)>, Vec<String>)` | token 非空且 base helper 接受时才成对 set/clear；缺失则两组为空，保留顺序和值 | `executor.rs:121`、App `pi.rs:4398` |
| `pub fn agent_install_status(id: &str) -> (bool, bool, Option<String>, Option<String>, bool)` | 五项仍依次是 requires/installed/command/install URL/can auto install；未知 ID 为 `(false, true, None, None, false)`；Binary 的 PATH miss 可能启动 login shell并改变进程 PATH，不是纯查询 | App `pi_acp_agent_install_status`，`pi.rs:6349–6358` |
| `pub async fn install_agent(id: &str) -> Result<(), String>` | 只保留显式安装入口、错误文本、平台分支、URL/输入/环境/预算/退出规则；本切片不执行 | App `pi_acp_agent_install`，`pi.rs:6365–6367` |
| `pub fn agent_download_pending(id: &str) -> bool` | 原 Bun cache best-effort 提示；Binary/未知 ID 为 false；不启动安装、不阻塞协议 | runtime 启动 `runtime.rs:4876`、App `pi.rs:6386–6387` |
| `pub fn is_known_agent(id: &str) -> bool` | 原静态目录判断；未知 ID 为 false，不验证真实安装 | App Agent 校验 `pi.rs:4038` |
| `pub async fn run_external_auth_login(agent_id: &str, bun_path: Option<&str>) -> Result<(), String>` | catalog 缺 login 时原错误；有声明则使用 catalog argv 调用唯一 terminal login；不是接收任意 shell 文本的入口 | App `pi_acp_external_login`，`pi.rs:6375–6377` |

## 父 runtime 内部调用

只有下列六个原私有操作提升为子 Module 的 `pub(super)`，由父内部导入；不从 `acp/mod.rs` 或 crate 根公开。参数、返回、async 与函数体不变。

| 声明形状 | 基线调用与必须保留的知识 |
|---|---|
| `fn builtin_agent(id: &str, bun: &str) -> Option<(String, Vec<String>)>` | `RuntimeConfig` 使用；Npx 仍为 Bun + `x` + package + catalog args，Binary 原 command/args；未知 ID 为 `None` |
| `fn agent_display_name(agent_id: &str) -> String` | 鉴权 UI 提示使用；未知 ID 原样回退 |
| `fn agent_needs_http_mcp(agent_id: &str) -> bool` | 启动组合根只读 catalog 标志；MCP server 的注册、进程和清理仍由父拥有 |
| `fn isolate_claude_auth(command: &mut tokio::process::Command, agent_id: &str, data_dir: &Path)` | adapter spawn 与 login 复用唯一实现；仅 claude-acp 覆盖两项变量到 App 的 `acp/claude`，不复制外部凭据 |
| `async fn run_terminal_login(bun_path: Option<&str>, agent_id: &str, method_args: &[String]) -> Result<(), String>` | 父鉴权仍提供 advertised method args；catalog 外部登录提供静态 login args；launch 的 ACP server args 不混入 login。原 300 秒预算、环境清理、kill/wait/错误不变 |
| `fn external_auth_command(agent_id: &str) -> Option<String>` | 父鉴权提示仍从 catalog 得到 reviewed login 的显示字符串；不把该字符串交给 shell 执行 |

`AgentLaunch`、`AgentLogin`、`AgentInstaller`、`CatalogAgent`、`agent_catalog`、installer/PATH/cache helper 和常量仍私有。`RUNTIME_ONLY_ENV` 留父唯一声明，子 Module 只 `use super::RUNTIME_ONLY_ENV`，不复制 secret 列表。

## 静态资产与生命周期

- `include_str!` 的唯一路径调整为 `../../../../assets/acp/agents.json`；已静态解析确认仍指向 `crates/screenpipe-core/assets/acp/agents.json`。资产内容、顺序与 pin 不变。
- `acp_boot_phase_from_stderr`、`supervised_command`、进程树、terminal、权限、RuntimeState、session/turn、observer、typed loop 与所有清理顺序留父原文。
- `acp/mod.rs`、`executor.rs`、App `pi.rs`/`main.rs`/`provider_automations.rs`、engine bin 与 `cli/pipe.rs` 字节保持。App main 的 observer 注入、engine hidden mode 和 AcpExecutor 装配是相邻调用链，不描述成它们直接消费 catalog schema。
- 不新增 I/O、锁、进程、缓存、依赖或运行预算；不改变 OS 授权、用户暂停/过滤、PII 或单 writer。

## 测试迁移合同

12 个既有测试随 owner 迁移，完整清单以 [plan](../plan.md) 为准；含原 doc 注释、cfg、输入、断言与逻辑名称。新测试 Module 只补 `use super::*` 和 test-only `use std::collections::HashMap`；逐项核对未发现必须引用父 runtime 私有项的测试，不为测试公开 schema。

11 项在固定 80 项逻辑白名单中，将完整路径从 `agents::acp::runtime::tests::<name>` 映射到 `agents::acp::runtime::catalog::tests::<name>`。`install_status_only_gates_binary_agents` 只迁移和编译，默认不执行：其 Binary 分支可触发真实 login shell。其余 69 项路径不变；0 tests、宽 filter 或只编译不算 80 项通过。

当前文档只固定合同。真实 Provider、安装、登录、Keychain、App native、Windows/Linux 和 pin1.94 均未验收；C119-B1..6 与 043 blocked 不由本切片顺手修复或覆盖。
