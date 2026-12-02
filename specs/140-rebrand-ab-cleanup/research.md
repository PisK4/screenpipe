# Research：A＋B 有界清退决策

基线：`8e988da80b6bcf3d2dbb2ef1ad334a26c32d57a6`。以下是静态代码核对，不是行为测试。评估来源固定为 `fix/rebrand-assessment-refresh@4f4af3f25` 的 assessment／checks 2026-12-01 段；不合入评估分支。

## R1：删产品 token 全链，保留全部本地认证

- **Decision**：先移除 workflow／账户／商店等消费者，再删 Tauri、engine 和 CLI 产品 token 接口与启动接线。`crates/screenpipe-engine/src/auth_key.rs` 只删 cloud token 函数组，不按旧评估行号截断；`find_api_auth_key`、`find_api_auth_key_for_data_dir` 等本地函数均保留。
- **Rationale**：本地认证延伸到旧评估所记 245 行以后，CLI auth／connection 仍依赖；删产品账户不是取消本地认证。
- **Alternatives considered**：继续保留固定 `cloudAccountEnabled=false` 或 legacy product-token fallback 会留下消费者与凭据依赖，拒绝。

## R2：workflow scope 属本地合同

- **Decision**：保留 `packages/workflows-ui/src/model.ts` 的 personal／team／organization／project 和已保存内容；删除账户 affordance／cloudAuthAvailable；enterprise fixture 只做中性预览命名与说明整理。
- **Rationale**：`WorkProfile.scope`、选择器与 fixture host 有本地消费者，enterprise-preview 为 `storageKey={null}` 的 fixture，不证明实时托管组织后端。
- **Alternatives considered**：整删 team／organization 会扩大到数据迁移，不接受。

## R3：Store 能力与官方代理拆开

- **Decision**：删除商业目录、publish／unpublish／review／计数／后台更新及默认官方源；保留 `/pipes/create`、`/pipes/install`、bundled 安装、`install_pipe_from_store` 的安全 adoption、deep link 与 receipt。显式共享安装必须携带或解析到用户明确给定的源；只有旧 `registry:slug` 而没有显式源时，给可操作的缺源错误，不访问官方地址、不伪报安装成功。不建设新商店服务。
- **Rationale**：现行 `pipe-install-dialog.tsx` 将 registry 输入转到 `/pipes/store/install`；后端同处理器同时拉官方详情、写本地、异步计数，不能整体删除。需将显式获取与本地 adoption 接口保留，移除官方默认与计数。`/pipes/store` 当前为本地 API auth 豁免，不能写成既有认证保障；拆分路由不得扩大豁免，保留调用认证与来源／权限安全合同。
- **Alternatives considered**：保留硬编码官方 registry 破坏退出目标；整删 registry／shared 路径破坏 U06；发明新官方源越界。上述均不采用。实施先在影响清单中固定显式源输入、调用方与旧输入失败响应，不能先删安全 adoption。

## R4：错误去产品套餐，不吞第三方错误

- **Decision**：同步处理六个 TS 消费面和 `src-tauri/src/pi.rs` 的 `HOSTED_QUOTA_CODES`／`hosted_quota_projection`；401／403／429 不直接等同于产品登录／套餐。
- **Rationale**：仅改 quota-errors.ts 会让 Rust 继续投影 retired 产品码。保留用户模型错误类别与来源。
- **Alternatives considered**：所有 quota 字样清零会丢掉真实 Provider 额度错误，拒绝。

## R5：历史锚点与安全清理不是服务消费者

- **Decision**：`PRESET_CHAIN_ANCHOR` 和已执行 migration 的匹配字符串不改；已保存 hosted 引用不改绑。`ensure_tinfoil_extension` 实际只删 App 自己的旧 `.pi/extensions/tinfoil.ts`，需保留这种有界防复活清理。版本检查、常量、devDependency、私密验证组件分别查消费者后清理；不能机械删除生产调用，也不改 attested 身份去伪造验证通过。
- **Rationale**：core Pi 两条生产启动路径调用清理函数；删除会让旧扩展复活。持久化匹配锚点不是仍在提供云服务的证明。
- **Alternatives considered**：将 screenpipe-cloud 字符串全局替换、移除一切 tinfoil 命中均不安全。

## R6：单版本 CI 不等于发布迁移

- **Decision**：A 去 consumer／enterprise flavor 参数、校验、缓存分区及相关 artifact 调用方；保持矩阵平台与 CPU 差异。不触发 workflow、不上传、签名或换 feed。
- **Rationale**：单版本要求不应消除真实硬件／平台约束；H 才负责最终发布身份。
- **Alternatives considered**：保留 consumer 当永久新品牌或同时迁移发布归属均不采用。

## R7：生成、文档和共享所有权

- **Decision**：共享 settings／store／测试 helpers／翻译／覆盖映射由整合者串行维护，B 先删、A 再整理；最终统一 i18n 与 bindings 检查。各任务就近更新行为文档及 `docs/features/README.md`，历史规格仅引用不重写。
- **Rationale**：避免多个 writer 改同文件，以及在待删除组件上浪费改名工作。
- **Alternatives considered**：A、B 两条完全独立流水线会冲突，拒绝。

## R8：用户裁决替代旧清理合同与默认引导

- **Decision（2026-12-01）**：用户选择删除 CLI `logout`，明确取代 `b90bf4bc2` 保留本地旧 token/email 清理的决定；`login`／`whoami`／`logout` 均须不可解析。用户同时选择将 `digital-clone`、`daily-email-summary` 移出默认安装，连同 next-steps／live-view 的仅 slug 官方查询／安装入口一起退出；已有任务和显式导入保留，既有 `speaker-reconciliation`、`skill-learning` bundled 项不动。
- **Rationale**：前序实现刻意保留 logout，不能把新目标冒充既有行为；新显式 source 合同与 slug-only 默认安装冲突，用户已作破坏性边界裁决。取消主动旧凭据清理入口是明确代价；旧条目惰性无效，不枚举 keychain、不引入替代清理接口、不卸载任务。
- **Alternatives considered**：保留本地清理、把两个任务改成 bundled 或指定新源均未被用户选择，不纳入本轮。

## R9：验证入口与遗漏消费者修正

- **Decision**：准确文件清单以 tasks 为准，plan 仅记责任面与验证命令。产品测试必须核对文件和非零测试匹配数；新增测试未实现不算可执行证据。T004 处置 `quota-plan-label.test.ts` 的旧套餐专属断言，E2 执行现行错误回归与 core `agent_fallback`；E4 用 `retired_enclave_extension_cleanup_preserves_other_extensions`；共享安装覆盖 `explicit_install_`／`store_install_`，不以 `install_pipe` 单一过滤证明整个矩阵。
- **Rationale**：Cargo 零匹配仍可能 exit 0；Vitest 的文件过滤不能证明每个指定文件都执行。基线 `evals/coding-agent/graders/` 缺失，历史 entitlement oracle 路径已删除。历史 eval 的 base/oracle 验证不等于当前清退通过，也不能直接运行未物化的 grader。
- **Alternatives considered**：不全量恢复缺失的 grader 树；T019 仅逐例保留历史证据、退役不适用现行门禁或补当前回归，不改写历史 oracle 伪造当前验证。缺历史对象／fixture 记 blocked。
- **消费者补充**：Store UI 与安装风险预览先拆后删；冷启动本地认证复用 `lib/api.ts` 的既有准备流程；CI 覆盖 Windows cache action 与 release-workflows 测试；CLI survey 随运营入口退出。详情与 owner 在 tasks，避免平行清单漂移。

## T001：实施影响清单与回归入口（2026-12-01）

实施 worktree 为 `feature/rebrand-ab-cleanup`，产品基线仍为 `8e988da80b6bcf3d2dbb2ef1ad334a26c32d57a6`；规划提交为 `a85d8e3fd0b58ee04d15f50836c4b1bc387e3fbe`。用户已要求接手实施并最终合并到 `Master-2`；这不授权 push、发布或操作真实用户数据。

下表中的桌面路径相对 `apps/screenpipe-app-tauri/`，其余路径相对仓库根。owner 为当前实施者；共享文件只允许一个 writer。后续发现的直接消费者随所属 Task 同步，不以原任务列举不全为由遗留。

| 面与任务 | 处置和准确入口／直接消费者 | 保留行为与最窄回归 | owner／证据 |
|---|---|---|---|
| 账户 UI／T003 | 删除 `lib/auth-guard.tsx`、`components/login-dialog.tsx`、`components/settings/account-section.tsx` 的账户职责；同步 `app/providers.tsx`、`app/overlay/page.tsx`、设置面板／搜索索引引用，不留空成功壳 | 子页面无登录挂载；本地诊断、配置入口保留；`components/__tests__/account-entry-retirement.test.tsx` | 当前实施者；E1 |
| workflow／T003、T015 | 拆分 `lib/workflows/agent-runner.ts`、`desktop-platform.ts`、`src-tauri/src/workflows_runtime.rs`；同步 `packages/workflows-ui/src/{model,platform,web-platform,fixture-platform,app-shell,workflows-app}.tsx?` 的实际 `.ts`／`.tsx` 文件及 `apps/screenpipe-workflows-web/app/` 宿主 | 删 `cloudAuthAvailable`／`openAccount`；保留 runtime、scope、手动执行、未知 scope 原文及 fixture `storageKey={null}`；`lib/workflows/assistant.test.ts`、editor／loading 测试 | 当前实施者；E1/E6 |
| 错误／T004 | 拆分 `lib/chat/{quota-errors,provider-errors}.ts`、六个任务消费者及所有 provider-errors 导入者：agents、live-view composer、send transport、session lifecycle、meeting chat、agent-role、acp-fallback、pick-pipe-agent、ai-agent-connection；同步 `src-tauri/src/pi.rs`、onboarding trial、`lib/web-url.ts`、`crates/screenpipe-core/src/pipes/agent_fallback.rs` | 认证／额度／限流／网络／模型／上下文及原始 Provider 来源保留；不以 HTTP 状态生成产品套餐；quota/provider-errors 和 breaker 测试 | 当前实施者；E2 |
| 设置／T005 | 删除 `lib/hooks/use-settings.tsx` 的 hydrate／mirror／loadUser／logout；同步 `components/{standalone-chat,settings/agents,rewind/agents-selector,settings/brain-overview,meeting-notes/note-view}.tsx`、`app/onboarding/page.tsx`、chat send／foreground、`components/hooks/use-chat-conversations.ts`、`lib/hooks/use-device-monitor.ts` | 旧 `user`／token 字段惰性往返，不读取生效；Provider／本地 API key、未知键、档案保留；坏 store 不覆盖；`settings-account-retirement.test.tsx`、defaults、i18n、collection 测试 | 当前实施者；E1 |
| 原生 token／T006 | 删除 `src-tauri/src/auth_token.rs` 及 commands／main／recording／server_core／config／server／store 接线；补 `src-tauri/build.rs` 注册、`src-tauri/src/pi.rs::clear_screenpipe_auth_token_files`；同步 browser mock、E2E seeds、生成绑定；删 engine `auth_key.rs` cloud 函数组、CLI login 模块和 Logout dispatch | `find_api_auth_key`、`find_api_auth_key_for_data_dir`、CLI auth／connection、用户 Provider key／OAuth 保留；保留本地 auth 正负例，login／whoami／logout 均不可解析；不枚举 keychain | 当前实施者；E1/E5 |
| 显式安装／T008–009 | 拆分 `crates/screenpipe-engine/src/routes/pipe_store.rs`，同步 `server.rs`、CLI pipe／mod、`components/{pipe-install-dialog,deeplink-handler}.tsx`；先抽 `getPipeInstallRisk`／`InstallRiskSummary` 再删 `pipe-store.tsx`／home 消费者；删 `lib/{pipe-publisher,pipe-store-submission}.ts` 和提交组件／测试 | create／文件／URL／bundled／共享 adoption、来源／权限预览、receipt、标识校验／原子写／tombstone 保留；认证启用后 install 不豁免；网络期间不锁 PipeManager；E3 用受控端点统计请求尝试 | 当前实施者；E3 |
| 默认任务／T009 | final-setup、next-steps、onboarding-live-view／goals 去 digital-clone／daily-email-summary 的默认和 slug-only 安装；同步 setup-request／API 准备及其测试 | 已存内容不卸载；speaker-reconciliation／skill-learning bundled 保留；已有任务优先，无任务提示显式导入／本地创建 | 当前实施者；E3 |
| hosted／T010 | bundled pipe frontmatter、core pipes、CLI agents、audio engine、agents-selector 和验证组件／依赖逐项清死链 | 不改 `PRESET_CHAIN_ANCHOR`／已执行 migration；保留 `ensure_tinfoil_extension` 仅删除自有旧扩展；旧引用要求用户配置，不静默改绑 | 当前实施者；E4 |
| 运营／T011 | 删 changelog／feedback／hook、CLI survey；补 overlay、deeplink-handler、`components/workflows/workflows-help-dialog.tsx` 的直接引用 | 保留本地诊断、手动更新、用户 PostHog／Sentry 和 C01／C08／S09；CLI survey 不可解析 | 当前实施者；E3/E8 |
| 自动更新／T012 | settings／store 停新写官方字段；同步 `components/settings/{pipes-section,general-settings}.tsx`、`src-tauri/src/{main,updates}.rs` | Pipe 自动更新实际是 mount-once `autoUpdateRan`，无后台周期；App `start_update_check` 已不轮询，`UpdatesManager.interval` 无读取。验证 mount／focus／时钟推进后无官方请求、无相关 timer 注册；不凭不存在的周期造证据。保留 Pipe 调度和手动更新 | 当前实施者；E3/E4 |
| 单版本 CI／T014 | Linux／Windows cache action、release-app producer、artifact 和 upload 脚本同批去 flavor；现有 signing 测试只有标题含 consumer，需新增生产／下载／上传闭环断言 | 保留平台／架构／CPU 矩阵和 Windows trust 刷新；只静态测试和脚本语法检查，不触发发布 | 当前实施者；E8 |
| 文案／T013、T015–017 | README／GLOSSARY、fixture 预览、ACP／语言说明、E2E 名称／映射 | 保留 `uiLocale=system`、已有 locale、离线 loader、`off|cached|generate`；ACP catalog 只有 disabled／flag，没有 platform 键。`recording/recovery_log.rs`、`deep_link.rs` 无相关行为，T016 核对为 no-op，不制造无关改动 | 当前实施者；E6/E8 |
| 历史／T018–021 | 残留分类、eval refs／fixture、隔离原生与恢复证据 | C–I、历史 specs／证据和迁移锚点延期；真实 Provider／OS／其他平台未测记 blocked／not-run | 当前实施者；E5/E7/E8 |

### 固定新增／变更回归名

- Vitest 新文件：`lib/hooks/__tests__/settings-account-retirement.test.tsx`、`components/__tests__/account-entry-retirement.test.tsx`、`components/pipe-install-risk.test.tsx`；逐文件运行并记非零测试数。
- Tauri：`pi::tests::provider_error_retirement_preserves_provider_failures`、`server_core::tests::account_retirement_preserves_local_api_auth`；只走 `bun run test:tauri`。
- CLI：现有 `cli::tests::retired_product_login_commands_are_unreachable` 在 T006 扩为三命令均拒绝；survey 改为 `cli::tests::survey_command_is_unknown`。
- engine 内部合同：`routes::pipe_store::tests::explicit_source_required_without_requests`、`explicit_install_rejects_unsafe_source_before_io`、`explicit_install_preserves_confirmed_content`、`explicit_install_rejects_conflict_without_overwrite`、`explicit_install_does_not_hold_manager_during_download`。公开路由／认证新断言在 T009 启用。
- 现有 core：`pipes::tests::explicit_install_migrates_existing_meeting_speaker_rules_end_to_end`、`explicit_install_preserves_custom_pipe_and_clears_tombstone`、`store_install_limit_allows_delete_then_replacement`；现有本地 auth：`auth_key::local_api_auth_tests`。完整模块前缀以实际 `-- --list` 为准，不搬测试迎合过滤器。

### R1 实际收集与基线

2026-12-01，macOS arm64，worktree 根，`PATH=/Users/pis/.rustup/toolchains/1.98.0-aarch64-apple-darwin/bin:$PATH`，cargo／rustc 1.98.0。两条命令均退出 0；以下为实际非零匹配列表，**只收集不代表执行通过**。原始日志为会话任务 `b3bjv2wy0`，精确命令和其他基线见 acceptance。

`cargo test -p screenpipe-core agent_fallback -- --list`：18 项，全部位于 `pipes::agent_fallback::tests::`：

```text
test_breaker_exponential_backoff
test_breaker_success_resets_backoff
test_breaker_trip_and_recovery
test_daily_limit_output_does_not_trip_breaker
test_hosted_quota_output_trips_breaker
test_non_retryable_errors
test_parse_agent_list_array
test_parse_agent_list_empty
test_parse_agent_list_empty_string
test_parse_agent_list_string
test_parse_agent_list_trims_whitespace
test_persist_reports_error_when_unwritable
test_pick_agent_with_floor_advances_without_breaker
test_pick_agent_with_floor_clamps_past_end
test_pick_agent_with_floor_empty
test_pick_agent_with_floor_skips_open_breaker
test_retryable_errors
test_state_persists_across_reload
```

`cargo test -p screenpipe-engine cli::tests -- --list`：56 项，全部位于 `cli::tests::`：

```text
absent_window_filter_flags_and_desktop_conversion_preserve_saved_policy
explicit_capture_max_width_overrides_saved_value
explicit_url_rule_flags_replace_persisted_policy
explicit_window_filter_only_removes_equivalent_saved_patterns
explicit_window_filter_preserves_both_lists_when_both_are_supplied
explicit_window_filter_replaces_saved_opposite_and_survives_restart
focused_window_screenshots_explicit_on_off_and_saved_choice
recording_detail_cli_preserves_saved_mode_unless_explicitly_overridden
retired_product_login_commands_are_unreachable
test_absent_app_context_arguments_preserve_persisted_settings
test_app_context_argument_takes_precedence_over_legacy_enable_flag
test_app_context_automation_overrides_persisted_disabled_mode
test_app_context_modes_flow_to_recording_settings
test_app_context_off_overrides_persisted_enabled_mode
test_audio_device_flag_enables_audio_over_persisted_disable
test_cli_trigger_sources_survive_sensitive_storage_opt_out
test_default_true_bools_accept_space_separated_value
test_default_true_bools_bare_flag_still_sets_true
test_default_true_bools_can_be_disabled_with_eq_false
test_default_true_bools_default_to_true_without_flag
test_enable_semantic_context_flag_flows_to_recording_settings
test_enhanced_incognito_detection_is_explicit
test_eq_false_registers_as_cli_source_and_overrides_persisted_settings
test_explicit_capture_choices_win_after_fresh_hardware_defaults
test_explicit_cli_overrides_preserve_app_settings_for_absent_defaults
test_explicit_disable_audio_wins_over_audio_device
test_explicit_disable_vision_wins_over_monitor_id
test_fresh_cli_defaults_enable_memory_without_sensitive_input_storage
test_fresh_hardware_defaults_survive_absent_cli_flags
test_incognito_filter_can_be_disabled
test_incognito_flags_default_to_basic_filtering
test_keep_computer_awake_default_false
test_keep_computer_awake_flag_flows_to_recording_settings
test_monitor_id_disables_use_all_monitors_default
test_monitor_id_flag_enables_vision_over_persisted_disable
test_new_default_flags_accept_explicit_false_and_bare_true
test_new_defaults_preserve_saved_choices
test_no_audio_flags_preserve_persisted_disable_audio
test_no_monitor_id_keeps_use_all_monitors_true
test_no_vision_flags_preserve_persisted_disable_vision
test_pause_on_drm_content_absent_flows_false
test_pause_on_drm_content_default_false
test_pause_on_drm_content_flag_sets_true
test_pause_on_drm_content_flows_to_recording_settings
test_profile_command_parses_port_and_json
test_profile_command_parses_with_defaults
test_record_arg_sources_only_mark_explicit_cli_args
test_schedule_disabled_by_default
test_schedule_rule_rejects_bad_input
test_schedule_rules_parse_and_auto_enable
test_semantic_context_environment_precedence
test_setup_command_accepts_remote_api_url
test_setup_command_parses_with_default_api_url
test_survey_command_parses
url_rule_flags_make_exact_and_subdomain_behavior_explicit
url_rule_flags_reject_bare_labels
```

目标映射：breaker 触发／恢复／指数退避由前四项与 hosted quota 项承接 T004；本地录制参数的保留由 CLI 参数组承接；login／whoami／logout 和 survey 的断言必须先改变，旧用例通过不算新目标通过。

T011 实施映射：上列保留基线收集原名，`test_survey_command_parses` 已由 `cli::tests::survey_command_is_unknown` 替代，另加 `cli::tests::retired_operational_reminders_are_not_started` 防止周期提醒或启动官方 App 导流重新接线。整个 `cli_reminder` 模块仅承担桌面 App、MCP 推广和 survey 提示，随消费者退出，不留空转 timer。`cli/agent.rs` 的 `SCREENPIPE_NO_REMINDERS` 仍抑制一次性本地工具接入询问，属于保留能力，不同于已退役的周期推广。

T011 现行文档同步两个独立的 CLI skill 文件：项目 `.claude/skills/screenpipe-cli/SKILL.md` 与随包 `crates/screenpipe-core/assets/skills/screenpipe-cli/SKILL.md`。随包文档的 `diagnose --dry-run` 与当前命令不符：实现只保存本地 bundle、没有上传或该参数，已修正文档并标明 npm fallback 是上游发行包。`docs/health-diagnostics.md` 不受本次行为影响；历史审计和 `docs/mintlify/docs-mintlify-mig-tmp` 迁移资料不改写。

### T016 实施映射（2026-12-02）

上表保留 T001 的基线侦察结论；实施后 ACP 目录的产品 `flag`、`AcpAdapterInfo.flag`、`ACP_ADAPTER_FLAGS` 与 `selectableAcpAdapters(activeFlags, currentId)` 链已退出。`useAcpRolloutEnabled()` 和无参 `useSelectableAcpAdapters()` 继续作为共享入口，后者直接使用排除 `disabled` 的目录。原实现先排除 disabled、再按 flag/currentId 过滤，从未给当前 disabled 项放行；本次不新增例外。完整目录仍解析已有配置的名称与图标，opencode／kimi 的 disabled、第三方登录、安装与平台能力限制不变。`showLoginCta` 的声明、默认值、透传与两个调用方同批删除，第三方 ChatGPT 登录按钮保留。

对上表 no-op 判断作实施补充：`deep_link.rs` 仅删除全仓无消费者的 `AUTH_CALLBACK_VERSION`，scheme、窗口交接及拒绝旧 scheme 的负例不变；`recording/recovery_log.rs` 保持 no-op，`enterprise_recording_measurement_failed` 是有界本地恢复日志的连续失败去重键，不是出网遥测，不能为词命中改变日志协议。设置与 recording 只中性化旧版本注释，不改 uiLocale=system、已有语言、本地 loader、off|cached|generate、输入持久化或 PII 默认值。`acp_agent_` 的其他命中属于安装命令、进度事件或测试名，不是产品灰度；负向测试中的旧符号用于防复活。实跑证据与未覆盖边界见 acceptance 的 T016 段。

## 已解决与剩余

设计没有阻塞性 NEEDS CLARIFICATION。实施任务 T001 固定新增测试名称、显式源合同和扫描处置清单；这是接口设计细化，不授权新产品能力。任何需要不可逆迁移或违反本地安全边界的发现须停下修订规格。现有 N3 57 失败、137 FR-010／SC-005／代码回退未验收及 C–I 均不由本轮静态研究关闭。
