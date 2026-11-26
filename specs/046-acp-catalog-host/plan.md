# Implementation Plan: ACP catalog 宿主职责归位

**Branch**: `feature/acp-catalog-host` | **Date**: 2026-11-26 | **Spec**: [spec.md](spec.md)
**Input**: `specs/046-acp-catalog-host/spec.md`
**代码基线**: `5b0c29823f7d8e217300bba6a21420cfeb293287`；自spec基线只有本规格文档与当前worktree自己的feature pointer，无产品差异。

## Summary

把实际共享的catalog宿主Implementation原文归入私有 `runtime/catalog.rs`，不另造Adapter、trait、wrapper或第二份schema。父runtime用既有同名re-export保持caller，内部只暴露6个已有操作；其余状态owner与045转换不动。删除该Module后目录/启动/账户/installer知识会回流多个caller，故有Depth与Locality收益。

## Technical Context

- **模块与路径**：screenpipe-core `agents/acp/runtime.rs`及新增 `runtime/catalog.rs`；`mod.rs`、`executor.rs`、App pi/main/provider observer和engine caller字节不变。
- **语言与依赖**：既有Rust/serde/serde_json/tokio/reqwest/agent_client_protocol；不改manifest/lock/config。项目pin1.94；实际离线工具链stable1.98，结果不代替pin验收。
- **Interface与caller**：现有public函数/CloudRouting通过父runtime同名pub use保持；父中导入6个pub(super)内部操作。schema、installer/PATH/cache helper不扩大可见性，测试随Module迁移以免为测试暴露schema。
- **数据与部署**：唯一编译期catalog资产不变；不做用户数据、配置、凭据或部署迁移，不启动真实Agent/MCP/安装/登录。
- **验证工具**：Python `-I`固定证据runner；Cargo `--offline --locked -p screenpipe-core --features acp --lib` + exact白名单；macOS Seatbelt/临时HOME/环境白名单，复用043已有target。不编App、无native wrapper回退。
- **性能与资源约束**：无新增运行I/O、锁、缓存、线程、进程或热路径调用；保留原预算/错误。结构与原文检查约束无新增开销，不臆造性能数字、不做benchmark。

## Constitution Check

规划前及设计完成后均通过；未增加例外。

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线与阶段明确 | 仅C119 catalog宿主seam，用户授权结构实现/本地commit与验收后集成；非目标不借研究推定 |
| 复用、兼容与恢复 | 原文迁移/同名re-export，无wrapper、依赖或用户迁移；独立提交保留回滚单元 |
| 录制/单writer/隐私与资源 | 不触达录制或DB；敏感登录/installer原文保持，不读真实凭据；相邻secret列表唯一 |
| 本地eval与平台 | 先后同组80项合成+原文/caller；App无需改码故不编native，Windows/Linux/真实业务如实not-run；043 blocked不变 |
| 需求/任务/证据 | 两个顺序Task，每项完成立即commit；baseline、after、verify和主线程review入acceptance，不以任务勾选当验收 |

## Project Structure

### Documentation (this feature)

`spec.md`、本plan、`research.md`、`data-model.md`、`contracts/interface.md`、`quickstart.md`、`tasks.md`、`analysis.md`、`acceptance.md`与`evidence/`。contracts只固定旧Interface，不定义新wire协议；data-model只说明已有类型/owner，不另造持久化模型。

### Source Code (repository root)

| 路径 | 操作 | 职责与影响 |
|---|---|---|
| `crates/screenpipe-core/src/agents/acp/runtime.rs` | 修改 | 删除4段catalog产品块与12个相应测试，添加mod/import/re-export；其他文本逐字不变 |
| `crates/screenpipe-core/src/agents/acp/runtime/catalog.rs` | 新建 | 上述唯一Implementation与对应测试；include路径调整1处、既有内部调用6项pub(super)，类型字段不外扩 |
| `specs/046-acp-catalog-host/` | 新建 | 基线、逐Task验收/规格与独立证据 |

## Implementation & Dependencies

### 精确产品清单

五个类型：`AgentLaunch`、`AgentLogin`、`AgentInstaller`、`CloudRouting`、`CatalogAgent`；常量 `MAX_INSTALL_SCRIPT_BYTES`。

函数：`agent_cloud_routing`、`cloud_provider_base_url`、`cloud_routing_env`、`isolate_claude_auth`、`run_terminal_login`、`run_external_auth_login`、`agent_catalog`、`agent_display_name`、`agent_install_status`、`install_agent`、`trusted_installer_url`、`run_shell_installer`、`installer_error_detail`、`bun_cache_dir`、`bun_package_cached`、`agent_download_pending`、`command_on_path`、两个cfg的`make_local_bin_visible`、`path_has_command`、`refresh_login_shell_path`、`is_known_agent`、`builtin_agent`、`agent_needs_http_mcp`、`external_auth_command`。

四个固定原文块以基线注释/声明锚点确定，不做Rust括号猜测：

1. `/// How to launch a catalog agent` 到 `/// Translate bun's package-manager stderr` 之前。
2. `/// Best-effort check that` 到 `fn supervised_command` 之前。
3. `/// Harnesses that ignore client-provided STDIO` 到 `/// (name, url)` 之前。
4. `fn external_auth_command` 到 `/// Login args a method declares` 之前。

原文允许差异仅：`include_str`变为 `../../../../assets/acp/agents.json`；`agent_display_name`、`builtin_agent`、`isolate_claude_auth`、`run_terminal_login`、`agent_needs_http_mcp`、`external_auth_command`改为pub(super)。`CloudRouting`及8个既有public函数在子Module保留原`pub`，父runtime以同名 `pub use catalog::{...}`维持原面；不把公共符号降为pub(super)，不写wrapper。精确签名、可见性和caller见[兼容合同](contracts/interface.md)。

新文件最小imports：父 `RUNTIME_ONLY_ENV`，std的Path/PathBuf/Stdio、tokio AsyncWriteExt。`acp_boot_phase_from_stderr`留runtime。所有生产声明及测试的`cfg`属性逐字随迁，特别是unix installer helper和两种`make_local_bin_visible`，不能以macOS编译通过代替平台分支原文核验。其他imports仅在编译明确需要时补充；不能整文件rustfmt。

### 测试清单与原文

迁移12个既有测试：`claude_auth_overrides_shared_profile_and_secure_storage`、`claude_auth_isolation_leaves_other_agents_unchanged`、`claude_auth_login_and_restart_preserve_external_credentials`、`agents_resolve_from_the_catalog`、`install_status_only_gates_binary_agents`、`automatic_installer_only_trusts_the_exact_cursor_endpoint`、`external_auth_agents_use_their_cli_login`、`cloud_base_url_strips_the_gateway_v1_and_adds_the_dialect`、`cloud_routing_env_is_all_or_nothing`、`only_agents_that_honour_a_base_url_declare_cloud_routing`、`claude_adapter_launches_with_subscription_auth_hidden`、`http_mcp_fallback_covers_the_stdio_hostile_agents`。原输入/断言/注释/cfg与名称保持；new tests Module使用`use super::*`及test-only `use std::collections::HashMap`。已逐项核对，12项均无需引用其他父runtime私有项，不让schema为父测试外扩。install_status测试迁移/编译但不运行，其余11个纳入固定白名单。

固定逻辑白名单为C119已执行57项 + 045已执行23项（无重复），共80项。baseline路径在runtime tests，after仅把上述11项完整路径映射到runtime::catalog::tests；其他名称不变。用同一manifest保存before/after名称映射和测试源码摘要；不以宽filter掩盖漏测。

### 顺序Task

- **T001**：写可复验runner/基线与全部已注册worktree指针快照（设计时13个，并行新增如实记录）、精确原文/资产/依赖/caller清单；实跑baseline80项；更新acceptance和tasks后立即独立commit。产品不变。
- **T002**：从本Task基线执行精确迁移；验证剩余产品/所有测试和新Module原文，运行同组after80项；主线程connected review，记录结果/not-run，立即独立commit。

两项共享同文件与证据，不并行。验收后总控登记单独提交，并在授权内no-ff合入Master-2；合并后核对branch/HEAD/files/tree，不假定feature指针改变，不删worktree。

## Migration & Recovery

只移源码，不读/写真实配置、token、Keychain或Agent安装目录。编译失败保留日志和diff，不回填历史实现、不放宽保护；恢复通过独立提交修正本片。所有旧入口同名re-export，无过渡窗口。基线固定的worktree feature pointer必须前后完全相等；当前046 pointer已在setup建立，此后也固定。并行新增worktree另记存在状态/摘要，不为冻结数量阻止其他切片；不得以新增集合掩盖已有pointer改变。

## Validation Plan

| 需求/场景 | 精确命令或操作 | 环境与fixture | 预期 | 证据 |
|---|---|---|---|---|
| FR-001–007/SC-001–003 | `python3 -I specs/046-acp-catalog-host/evidence/run-checks.py baseline` | 当前worktree，stable1.98，临时HOME/Seatbelt禁网；固定80完整名称 | 80/80，产品/依赖/caller/资产/指针不变 | `evidence/baseline.log`、`baseline.json` |
| FR-001–007/全部场景 | `python3 -I specs/046-acp-catalog-host/evidence/run-checks.py after` | 同白名单及11项唯一路径映射，同保护 | 80/80及精确原文核验 | `evidence/after.log`、`after.json` |
| FR-001/002/005/007 | `python3 -I specs/046-acp-catalog-host/evidence/run-checks.py verify` | 无产品执行，读取固定Git基线/caller/manifest | 新Module只允许可见性/include变化；父仅mod/use/删除；无dep/资产/caller变化 | `evidence/verify.log` |
| FR-001/005/SC-003 | 主线程connected-code review | 旧re-export→App/executor/runtime调用、login/profile/installer/secret列表、错误/资源路径 | 无新增阻断；记录实际阅读与未查项 | `evidence/review.md` |
| FR-007 | `git diff --check -- '*.rs' '*.md' '*.json' '*.py'` 与基线前后manifest摘要 | 当前slice；不消除旧045原始patch空白 | exit0；没有新增依赖或额外产品路径 | `acceptance.md` |

runner必须记录实际cwd/HEAD/diff、工具版本、完整Cargo argv/环境和退出；逐项断言`... ok`及80 passed，不能只看exit0。证据追加新日志，不覆盖前次失败。运行前审查全部固定测试副作用，不运行真实login shell/下载/模型。

App、Windows/Linux、pin1.94、性能/压力、真实Provider/登录/installer/Keychain、全终端/隐私链均not-run；当前仅结构变更，旧caller字节+core executor编译和相邻回归是本片验收面，不称目标平台实机passed。043 blocked不得被本片成功覆盖。
