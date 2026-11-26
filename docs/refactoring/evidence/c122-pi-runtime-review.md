<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C122 Pi runtime 职责调查

日期：2026-11-26。固定调查基线 `c6760e8a369a40cfb43cfa711353d2085715077a`，独立分支 `feature/refactor-pi-runtime-review` / worktree `.claude/worktrees/feature+refactor-pi-runtime-review`。候选源码 `crates/screenpipe-core/src/agents/pi.rs` 在基线中的 Git blob 为 `f406860e2b38c1f2a8860e6d10ec40647c1a9810`，SHA-256 为 `9e09d3209941cbf88e164ea8639aece7de8faf02a97cc9af8a4dc38bc1db90cf`；6059 行，生产代码 1–4165，测试 4166–6059。未修改产品代码、依赖、资产或构建配置。

**结论：reviewed + refactor；implementation not-started；候选 acceptance not-run；integration not-integrated。** 调查确认配置/凭据与设置迁移是一组边界可描述的内部职责；建议由后续独立 SDD 把该 Implementation 归入私有子 Module，父 Module 保留现有旧导出。此结论不是接口缩小、深度提升或功能验收，也不授权在本调查分支直接改产品。建议规格目录 `specs/047-pi-config-owner/`，须从届时最新 `Master-2` 创建独立 worktree，再按 SDD 流程完成规格、设计、任务与验收。

## 职责与现有 Interface

Pi Module 当前同时拥有以下相互依赖的职责：

| 职责 | Implementation 范围 | 主要状态与行为 | 真实调用关系 |
|---|---|---|---|
| 执行与进程生命周期 | `pi.rs:1307–1680, 1684–2104, 3424–3473` | prompt 临时输入、普通/streaming spawn、Unix process group、Windows Job、PID 发布、输出读取与回收、rate-limit 重试 | core `AgentExecutor` / `PipeManager`；App 另有自己的交互式 Pi 子进程与会话状态；ACP executor 共用 kill helper，但独立运行协议 |
| 配置根、迁移与 provider/auth | `pi.rs:1099–1285, 2122–2723` | 独立配置根、一次性 global seed、marker/`create_new` 锁、models/auth 读改写、settings 原子写、legacy credential 形状升级、custom provider 兼容 | App、core pipes、ACP extensions、engine 与 CLI example 均有真实直接依赖；App 保留自己的 `ensure_pi_config` / `build_models_json` / `merge_pi_auth_file` 行为 |
| 技能与扩展安装/同步 | `pi.rs:574–1086` | baseline 技能、用户技能 fingerprint/marker、自清理、权限筛选、扩展文件准备 | App 的 chat / pi-acp 启动准备和 core pipes 的 `setup_pipe_permissions` 分别决定安装顺序、权限及失败处理 |
| 安装、发现、平台 shell 与输出 helper | `pi.rs:97–186, 2730–3412, 3485–4164` | 版本/包清单、Bun/Pi/Bash 解析、Windows PortableGit/Bun bootstrap、路径构造、输出尾部和 bounded result | App 与 engine 各自保留交互/CLI 状态；core pipes 与 ACP 复用必要的路径、退出码或进程 helper |
| Pipe 协议适配 | `pi.rs:489–522` 及 Pipe 执行入口 | Pi JSON 事件错误识别与 Pipe 输出投影 | `crates/screenpipe-core/src/pipes/mod.rs` 的 Pipe 运行逻辑消费，不代表 ACP 或 App 聊天池归 Pi 所有 |

已有真实 Seam 是 `crates/screenpipe-core/src/agents/mod.rs` 的 `AgentExecutor`（`run`、`run_streaming`、`kill`、`is_available`、`ensure_installed`、`name`）；`PiExecutor` 与 `AcpExecutor` 是不同生产 Adapter。不要再为配置组新增 trait、wrapper 或第二套配置实现。Pi 配置子 Module 只是父 Module 内的职责归位；8 个既有 public 函数及 `PiExecutor::ensure_pi_config` 的路径、签名、可见性和行为均应由父级兼容导出保持，不收缩公共面。

已核对配置组的完整函数清单：

- provider compat：`apply_custom_provider_compat`，以及同属该 owner 的私有常量 `CUSTOM_PROVIDER_USER_AGENT`、`GEMINI_OPENAI_BASE_URL`；两常量随 compat Implementation 搬移，保持私有及原值。
- 配置根/settings：`pi_config_dir`、`managed_bun_command_to_repair`、`apply_pi_package_manager_settings`、`write_pi_settings_atomic`、`ensure_pi_package_manager_settings`、`ensure_pi_settings_defaults`、`ensure_pi_startup_settings`、`ensure_pi_startup_settings_inner`、`pi_extension_package_source`、`is_required_pi_extension_source`、`normalize_required_pi_extension_setting`、`pi_package_source_matches`、`pi_settings_enable_package`、`pi_package_enabled`、`get_pi_config_dir`。
- global seed：`PI_MIGRATION_MARKER`、`seed_pi_config_from_global`、`seed_from_global`。
- auth：`api_key_credential`、`upgrade_legacy_pi_credential`、`upgrade_legacy_pi_credentials`、`upgrade_legacy_pi_credentials_at_path`、`write_auth_json`。
- 同一 owner 内的 `PiExecutor::ensure_pi_config` 继续作为 inherent method，不改调用形式。
- `PI_SETTINGS_LOCK` 应随 settings Implementation 移动；其余锁、user skill 同步、进程预算及 `find_bun_executable` 不随配置组搬移。子 Module 需显式复用父级 `PiExecutor`、`find_bun_executable` 与 `REQUIRED_PI_EXTENSION_PACKAGE`；这是内部依赖，不扩大 public Interface。

需保持的既有 public 配置入口为 8 个 free functions：`apply_custom_provider_compat`、`pi_config_dir`、`ensure_pi_package_manager_settings`、`ensure_pi_startup_settings`、`normalize_required_pi_extension_setting`、`pi_package_enabled`、`api_key_credential`、`upgrade_legacy_pi_credentials`；另有 `PiExecutor::ensure_pi_config` 这个 inherent method。合计 9 个 callable surface；父级原路径 re-export、签名和可见性必须不变，迁移前用机械符号清单复核。

由源码属性块向上解析，并在本轮 66 项合成白名单内按直接调用配置 helper 的函数体机械枚举，识别 19 项配置组测试；完整名称如下，后续 T001 应固定同一白名单及属性。白名单外的 ignored `pi_subagents_parent_child_e2e` 也调用 `pi_package_enabled`，但验证的是完整执行器父子回合，留在父 Module，不随配置测试搬移、不运行：

```text
pi_package_detection_handles_versions_and_filtered_objects
legacy_credentials_upgrade_to_tagged_api_key
already_tagged_credentials_are_left_alone
upgrade_at_path_rewrites_legacy_file_and_skips_clean_one
pi_compaction_default_preserves_user_settings
pi_compaction_default_does_not_replace_explicit_or_invalid_config
pi_subagents_pin_migrates_existing_settings_before_scheduled_runs
pi_subagents_pin_registers_fresh_desktop_profiles
pi_package_manager_repairs_only_missing_managed_bun
pi_package_manager_preserves_custom_and_argument_commands
pi_package_manager_initializes_fresh_config_and_persists_restart
pi_compaction_default_initializes_fresh_config
seed_from_global_copies_config_and_screenpipe_sessions
seed_from_global_handles_missing_global_and_self_target
seed_from_global_backs_off_on_active_lock
custom_provider_compat_repairs_ai_genesis_and_overrides_sdk_user_agent
custom_provider_compat_disables_store_for_gemini_openai_endpoint
custom_provider_compat_preserves_generic_urls_and_explicit_user_agents
test_ensure_pi_config_adds_ollama_provider
```

另须显式验证 `crates/screenpipe-core/examples/pi-settings-migrate.rs` 的 `ensure_pi_startup_settings` 外部调用；本轮 `--lib` 测试未编译它。

其他关键边界：`apply_pi_isolation_env` 还会调用 C121 CLI runtime 的解析/后台刷新，因此必须留在父 Module；`find_bun_executable` 是父级平台发现责任。`spawn_pi`、`spawn_pi_streaming`、`kill_process_group`、`reap_lingering_process_group`、skills、扩展安装器、Pipe protocol 和 rate-limit 状态均不是配置子 Module 的搬移范围。App 的 Pi 会话池、聊天队列、launch fingerprint、交互生命周期、Windows PATH 注入与 ACP 选择逻辑各由各 caller 保持，不统一 App/core 两份配置实现。

## Connected-code 与 caller 覆盖

- `crates/screenpipe-core/src/agents/mod.rs:146–234`：Pipe 通过 `AgentExecutor` 选择 Adapter；Pi 的配置逻辑不是新 executor seam。`ExecutionHandle` 与 shared PID/stop sentinel 留在 agent runtime。
- `crates/screenpipe-core/src/pipes/mod.rs:3040–3125, 4538–4559, 4640–4655, 5160–5228, 6974–7010, 9320–9389`：Pipe caller 独立安装权限/扩展、在执行前尝试 `PiExecutor::ensure_pi_config`（三个运行入口），并用 `pi_package_enabled`、`pi_config_dir` 管理提示与会话历史。Pipe 自己持有权限 token 注册、调度、取消、超时、输出/执行记录及 session 清理，不搬给 Pi 配置 Module。
- `crates/screenpipe-core/src/agents/acp/extensions.rs:65–109, 194–205`：ACP 扩展发现和 portable package 判定读取 Pi 隔离配置根；这是共享配置位置，不表示 ACP 应共享 Pi 安装或 provider 写入逻辑。
- `crates/screenpipe-core/src/agents/acp/executor.rs:181–300, 483–502`：ACP 用 `find_bun_executable`、`kill_process_group` 和自己的 runtime env/协议；Bun/进程生命周期不并入配置迁移。
- `crates/screenpipe-engine/src/bin/screenpipe-engine.rs:1305–1349, 1759–1785` 与 `apps/screenpipe-app-tauri/src-tauri/src/server_core.rs:783–835, 1178–1207`：engine/App 分别构造 Pi Adapter 并可能用配置目录定位 agent session secret-redaction worker；DB writer、脱敏 worker、调度和 token 状态仍归 caller。
- `crates/screenpipe-engine/src/cli/install.rs:22–126`、`crates/screenpipe-engine/src/cli/pipe.rs:5–45`：CLI 消费 `PiExecutor` 与 PipeManager，不持有 Pi 配置格式细节。
- `crates/screenpipe-core/examples/pi-settings-migrate.rs:7–18`：外部 example 直接调用 `ensure_pi_startup_settings`，位于 `cargo test --lib` 范围之外；后续迁移验收必须显式编译该 example，不能用本次 66 项测试推定通过。
- App `src-tauri/src/pi.rs` 已核对 import 组（`:9–23`）、配置根/auth（`:1756–1803`）、Pi executable 查找（`:1845–2428`）、若干扩展 wrapper/共享安装准备（`:2430–2509`）、provider 配置/auth 写入（`:3104–3232`）、启动准备（`:4020–4137`）、PATH/isolation 片段（`:4525–4639, 4640–4684`）、settings/package 管理（`:6525–6825`）与 Windows-only diagnostic test（`diagnostic_logs.rs:957–1024`）。这是定点正文核对，不是 App 全文件 connected-code review：聊天池、会话状态和 Windows PATH 注入整链未逐行核完；App native 未编译或运行。禁止把该覆盖范围写成“App 已完整验证”。
- `crates/screenpipe-semantic/evals/pipes/installed.rs:158–292` 的 `SandboxedPiExecutor` 是 eval Adapter，源码本身包含显式 spawn；本轮未运行该 eval，也不把它算作实际 Pi runtime 行为证据。

## Depth、Locality、删除测试与迁移判断

配置组是本文件中边界可列举的 owner：它集中私有配置目录、迁移 marker/锁、跨格式 settings/provider/auth 规则与写入策略，并含 19 个直接覆盖该组行为的现有测试。把该组迁入私有 `config` 子 Module 可让这些相互依赖的迁移协议、`PI_SETTINGS_LOCK` 与测试相邻；预期收益是配置知识更局部，不是减少调用者 Interface 或增强 Pi executor 的 Depth。旧调用点继续通过父级 re-export，不能由内部拆文件把复杂细节转嫁给 App、ACP、engine 或 Pipe。

删除测试按职责组展开：

1. **配置根/seed/auth/settings/provider compat**：删除共享配置 owner 后，路径选择、global seed 与 settings defaults 的复杂知识会回流到需要配置根的 caller；但并非每个 caller 都消费全部配置协议。engine/App 的 session-redaction worker 只需目录，ACP extensions 读取目录/settings，CLI example 只调用 startup settings；Pipe 使用目录、`ensure_pi_config` 与 `pi_package_enabled`，App bridge 则复用部分配置 helper 并保留自己的 provider/auth 写入语义。私有子 Module 的收益是让这些共享协议继续由一个 owner 实现、配置锁与测试相邻，不让各 caller 重建自己并不需要的 schema；代价是旧 public re-export、`PiExecutor::ensure_pi_config` 形式及 App/core 两种配置语义都必须不变，并需逐名测试迁移与前后验收。
2. **进程生命周期**：删去 Pi spawn/streaming/reap/kill 后，core Pi Adapter 必须重新承担 prompt 输入、输出读取、PID 发布与进程回收；ACP 对共享 `kill_process_group` 的依赖也需承接。App 已有自己的交互 sidecar 生命周期，不能把它写成依赖 core Pi spawn。Pipe owner、ACP Adapter 与 App chat manager 的协议和状态不同，因此不应并入配置迁移，也不应仅因复用 kill helper 推出新的进程 Interface。
3. **输出与退出码**：`BoundedOutput` 的已核实生产调用在 Pi streaming 内部；`output_tail` 和退出码 helper 供 core 安装诊断使用，App 也直接复用 `describe_exit_status`。删去它们会把首尾保留、UTF-8 截断与退出状态格式知识推回这些实际调用点；`pipes/mod.rs:9462` 只是测试中的 `BoundedOutput` 引用，不是生产 Pipe history caller。本次保留这些 helper，不把其合成测试外推为 streaming 全链内存有界，也不据此推定 ACP 生产消费。
4. **技能与扩展安装器**：删去 baseline/用户技能 marker、fingerprint、清理与 Pi 扩展准备后，App chat/pi-acp 的共享扩展列表和 core Pipe 权限 setup 会各自承担安装顺序、ownership 与受限技能过滤；两类 caller 失败处理不同，仍须保留在各自入口，公共文件语义可由 Pi owner 提供。

本轮选配置组做一个有界私有子 Module 迁移，理由是它具有可逐项枚举的单一状态/协议集合，并明确与 Bun 发现、隔离、执行、技能职责分界；这比继续让配置协议散落在 `pi.rs` 的多个区段更便于局部维护。未发现需要添加新的可替换 Adapter、trait 或 wrapper 的证据。实施前必须用新 SDD 再核实所有 caller、符号清单、cfg/doc 与测试 ownership；如迁移前的实际依赖图证明单元不闭合，应停在 SDD 阶段调整，而不是在产品实施中扩范围。

## C122-B 行为线索（只登记，不修复）

下列均为源码观察，未做并发、故障注入、真实进程或副作用实验，不是本轮新增回归，也不能据此宣称利用、数据丢失或真实用户影响：

- **C122-B1，配置 read–modify–write 并发**：core `models.json` 读取现状、merge 后写临时文件再 rename；这避免部分文件读取，但不提供跨进程 read–merge 原子性。auth 写入与 App 自己的配置流程也不能因此推定具有统一跨进程锁。未运行并发或故障实验。
- **C122-B2，global seed marker**：外层 `DONE` 是进程级 bool，不按目标路径区分；`seed_from_global` 对多项 copy/settings/session 错误会 warn 后仍可能落 migration marker。只读代码，未验证失败后恢复或多配置根场景。
- **C122-B3，streaming 全链资源界限**：最终积累的 stdout 使用 `BoundedOutput`，但 `read_until` 单行缓冲、unbounded `line_tx` 消费队列及 stderr `read_to_end` 不是同一个界限。未做大行、慢消费者、stderr 洪流或负载测量。
- **C122-B4，重试取消 PID**：`run_streaming` 的 model-not-found 与 rate-limit retry respawn 传 `None` shared PID；初始 spawn 才发布 PID。scheduler 取消与重试交错时的真实行为未复现，未修改。
- **C122-B5，App/core 配置实现语义分叉**：App 有自己的 `build_models_json`、`ensure_pi_config` 与 `merge_pi_auth_file`，包括 `preserve_screenpipe_auth`；core Pipe `PiExecutor::ensure_pi_config` 有自己的拒绝条件及 provider merge。属于两个 caller owner 的现状，调查中没有统一或修复它们。

## 实际窄合成验收

固定执行证据：runner `docs/refactoring/evidence/c122-run-checks.py`；独占原始日志 `docs/refactoring/evidence/c122-local-checks.log`。日志创建采用 `open('x')`；不得原地覆盖或重跑该历史 runner。执行从 PRIMARY worktree 发起，Cargo 的 cwd 显式设为 C122 worktree：

```sh
python3 -I /Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe/.claude/worktrees/feature+refactor-pi-runtime-review/docs/refactoring/evidence/c122-run-checks.py
```

runner 固定 BASE `c6760e8a369a40cfb43cfa711353d2085715077a`、源 blob `f406860e2b38c1f2a8860e6d10ec40647c1a9810`，机械核验测试声明与 cfg/ignore 属性，并固定 75 个完整名称。排除并集共 9 项：Windows-only 7 项（`pi_launch_error_display_preserves_windows_io_cause`、`portable_git_fresh_install_and_broken_install_repair`、`describe_exit_status_flags_illegal_instruction`、`verify_sha256_accepts_matching_digest_case_insensitively`、`verify_sha256_rejects_mismatch_and_deletes_the_download`、`verify_sha256_fails_closed_when_the_file_is_unreadable`、`windows_job_prevents_orphaned_grandchildren`），Linux-only 1 项（`scrub_bun_runtime_env_always_removes_ld_library_path_on_linux`），以及真实 Pi/cloud ignored E2E 1 项（`pi_subagents_parent_child_e2e`）。PortableGit 测试同时 Windows-only 与 ignored，在并集只计一次。macOS 实际白名单为 66 项。四个参数化 `#[tokio::test(start_paused = true)]` rate-limit loop 测试均在实际 66 项中。

运行环境为 stable Rust/Cargo 1.98、现有缓存/target、临时 `HOME`/`TMPDIR`、全新 `SCREENPIPE_DATA_DIR` 与显式 env 白名单；不继承真实凭据变量。Seatbelt 禁网、限制真实用户 HOME 内容读取并拒读 `/Library/Keychains`；另断言 Bun 不在 PATH 且四个绝对探测位置不存在。144 个源码/依赖/资产摘要、18 个 worktree 指针、8 份历史证据及 Git status 的前后快照相同。真实 HOME 写入隔离依赖临时根、env 与已审调用路径，不将 Seatbelt 读保护说成全面写保护。

该 runner 在本机实际使用的完整隔离参数、Seatbelt profile、稳定 toolchain 路径与 66 个逐项测试 argv 已由 `c122-local-checks.log` 的 `COMMAND` 段逐字保存；不以文中缩写重建或替代原始命令。下列名单只是 runner `NAMES` 的派生副本，以 runner/log 为准，提交前机械核对集合一致。其 cargo 子命令为 `cargo test --offline --locked -p screenpipe-core --features acp --lib -- --exact --test-threads=1 <下列完整测试名单>`：

```text
agents::pi::tests::already_tagged_credentials_are_left_alone
agents::pi::tests::bundled_read_skills_keep_the_live_database_behind_screenpipe
agents::pi::tests::capacity_retry_budget_leaves_room_under_the_run_timeout
agents::pi::tests::chat_control_extension_installs_guarded_search_and_send_tools
agents::pi::tests::custom_provider_compat_disables_store_for_gemini_openai_endpoint
agents::pi::tests::custom_provider_compat_preserves_generic_urls_and_explicit_user_agents
agents::pi::tests::custom_provider_compat_repairs_ai_genesis_and_overrides_sdk_user_agent
agents::pi::tests::describe_exit_status_code_plain_codes_unchanged
agents::pi::tests::elided_tail_starts_on_a_line_boundary
agents::pi::tests::install_failure_message_is_never_empty
agents::pi::tests::legacy_credentials_upgrade_to_tagged_api_key
agents::pi::tests::long_output_is_bounded_and_keeps_both_ends
agents::pi::tests::managed_pi_install_disables_dependency_lifecycle_scripts
agents::pi::tests::managed_pi_install_rematerializes_declared_dependencies
agents::pi::tests::output_tail_truncates_to_last_bytes
agents::pi::tests::pi_child_path_prefers_screenpipe_local_pi
agents::pi::tests::pi_compaction_default_does_not_replace_explicit_or_invalid_config
agents::pi::tests::pi_compaction_default_initializes_fresh_config
agents::pi::tests::pi_compaction_default_preserves_user_settings
agents::pi::tests::pi_package_detection_handles_versions_and_filtered_objects
agents::pi::tests::pi_package_manager_initializes_fresh_config_and_persists_restart
agents::pi::tests::pi_package_manager_preserves_custom_and_argument_commands
agents::pi::tests::pi_package_manager_repairs_only_missing_managed_bun
agents::pi::tests::pi_prompt_input_omits_system_file_when_not_requested
agents::pi::tests::pi_prompt_input_preserves_long_user_and_system_roles
agents::pi::tests::pi_prompt_inputs_are_isolated_between_overlapping_runs
agents::pi::tests::pi_subagents_pin_migrates_existing_settings_before_scheduled_runs
agents::pi::tests::pi_subagents_pin_registers_fresh_desktop_profiles
agents::pi::tests::retired_enclave_extension_cleanup_preserves_other_extensions
agents::pi::tests::screenpipe_api_skill_keeps_safe_current_retrieval_contracts
agents::pi::tests::screenpipe_api_skill_targets_the_launching_app_for_history_reads
agents::pi::tests::seed_from_global_backs_off_on_active_lock
agents::pi::tests::seed_from_global_copies_config_and_screenpipe_sessions
agents::pi::tests::seed_from_global_handles_missing_global_and_self_target
agents::pi::tests::seed_pi_package_json_pins_managed_runtime_dependencies
agents::pi::tests::seed_pi_package_json_recovers_from_nul_byte_corruption
agents::pi::tests::self_improvement_extension_installs_profile_and_skill_tools
agents::pi::tests::set_user_token_updates_subsequent_reads
agents::pi::tests::shared_arc_propagates_token_writes_across_executors
agents::pi::tests::short_output_is_unchanged
agents::pi::tests::stock_bun_is_never_selected_on_windows_without_avx2
agents::pi::tests::structured_output_extension_keeps_screen_text_out_of_system_state
agents::pi::tests::sync_user_skills_mirrors_and_self_cleans
agents::pi::tests::test_ensure_pi_config_adds_ollama_provider
agents::pi::tests::test_is_capacity_reserved_error
agents::pi::tests::test_is_rate_limit_error
agents::pi::tests::test_lossy_utf8_handles_invalid_bytes
agents::pi::tests::test_next_rate_limit_retry_budgets_are_independent_across_error_classes
agents::pi::tests::test_next_rate_limit_retry_capacity_reserved_outlasts_fixed_retry_cap
agents::pi::tests::test_next_rate_limit_retry_capacity_reserved_stops_at_reservation_ttl
agents::pi::tests::test_next_rate_limit_retry_daily_cap_is_terminal
agents::pi::tests::test_next_rate_limit_retry_generic_rate_limit_still_capped_at_three
agents::pi::tests::test_parse_rate_limit_reset_secs
agents::pi::tests::test_retry_rate_limited_output_capacity_reserved_stops_at_reservation_ttl_live
agents::pi::tests::test_retry_rate_limited_output_capacity_reserved_succeeds_after_more_than_three_retries
agents::pi::tests::test_retry_rate_limited_output_daily_cap_never_retries
agents::pi::tests::test_retry_rate_limited_output_generic_rate_limit_gives_up_after_max_retries
agents::pi::tests::tool_use_without_an_executable_call_is_a_protocol_error
agents::pi::tests::upgrade_at_path_rewrites_legacy_file_and_skips_clean_one
agents::pi::tests::windows_bash_candidate_rejects_wsl_only_output
agents::pi::tests::windows_bash_candidate_skips_unusable_native_candidates
agents::pi::tests::windows_bash_candidate_skips_wsl_and_uses_native_shell
agents::pi::tests::windows_bash_launcher_detection_rejects_wsl_shims
agents::pi::tests::workflow_cleanup_preserves_shared_tools
agents::pi::tests::workflow_maintenance_skill_installs_in_chat_and_restricted_pipes
agents::pi::tests::workflow_normal_tools_use_scoped_auth_and_the_configured_recorder_port
```

实际 Cargo 摘要：**66 passed、0 failed、0 ignored、737 filtered out**，Cargo exit 0；编译 13.77 秒、测试 0.28 秒。warning 如实记录：保留旧 public 面带来 `cloud_provider_base_url` unused-import warning；另有 `block v0.1.6` future-incompat warning。日志 SHA-256：`8834f2c2506e8b4ee8fb385532361fb4bc2d52d7e52cab22cba9798bbdae08f3`；runner SHA-256：`fd15bc920a678d3a12c568ef739c6946075a770e7a053ff66c68a7bf8940d7cc`。

66 项是禁网、temp/合成输入测试；不是“Pi runtime 已验收”，也没有启动真实 Pi。白名单没有调用 `spawn_pi`、`spawn_pi_streaming`、`ensure_installed`、`find_pi_executable` 的 which/where 回退；`install_status` 相关测试不在这 66 个完整名称中，未作为测试执行。真实 Pi/Bun/registry/loopback/Provider、App native、Windows/Linux 运行、进程负载、真实录制/凭据/OS 授权与完整权限/PII 链全部 not-run；043 native 前置仍 blocked。`cargo test --lib` 也没有编译 `pi-settings-migrate` example，后续配置迁移必须为它增加单独 compile check。

## 落账与下一步

文档交付静态校验首轮因把白名单外的 ignored 父子执行器 E2E 算入配置测试而断言失败；随后核对该测试正文，明确 19 项只限本轮合成白名单，E2E 留父 Module。更正后的校验通过：240 个 ID 及顺序不变、其余 239 个候选与非候选元数据不变，candidate 级 passed/integrated 仍仅 R15/R16/C210/C214；19 项配置测试和 66 个完整名称与源码/runner/log 一致，144 个源码/依赖/资产、18 个指针及 8 份历史证据摘要不变。仅本报告、README、queue、runner、log 五路径交付，`git diff --check` exit 0。该静态校验失败不是 Cargo 测试失败，历史 runner/log 未重跑或覆盖。

C122 顶层候选保持 `implementation=not-started`、`acceptance=not-run`、`integration=not-integrated`；本轮只把职责调查标为 `reviewed`、结构结论标为 `refactor`，并登记 C122-B1..B5。下一步：独立提交本报告、queue/README 状态与这次 runner/log；本地 no-ff 集成后，从更新后的 `Master-2` 创建 `feature/pi-config-owner` 独立 worktree，走 `specify → plan → tasks → analyze → T001 基线/白名单 → T002 配置组迁移/after/verify`。规格必须保持父级旧导出及所有 caller 字节/行为不变，迁移经审查的配置函数/测试到私有 owner，不顺带移动 `apply_pi_isolation_env`、Bun 发现、技能、spawn、进程回收或修 C122-B 线索。T001/T002 按仓库规则分别即时本地 commit；对新 runner 使用新的基线与独占日志名，不复用 C122 日志。

C122 的结构结论不提升候选 acceptance/integration，也不宣称全部 Pi 行为通过。全局剩余候选数与唯一账本状态以更新后的 `queue.json` 为准。
