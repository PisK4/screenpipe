# 047 配置 owner 兼容合同

基线 `5c1f06e25c071491dcb9612809f85432446445cf`。完整原文/属性/hash以T001 manifest和固定Git blob为准，不复制函数体。

## 旧公共面

以下8函数继续从 `screenpipe_core::agents::pi` 公开，子 `config` 本身私有；显式名单re-export，不通配：

| 函数 | 参数 → 返回 |
|---|---|
| apply_custom_provider_compat | `&mut serde_json::Value` → `()` |
| pi_config_dir | 无 → `anyhow::Result<PathBuf>` |
| ensure_pi_package_manager_settings | `&Path, &str` → `anyhow::Result<()>` |
| ensure_pi_startup_settings | `&Path, &str` → `anyhow::Result<()>` |
| normalize_required_pi_extension_setting | `&mut serde_json::Value` → `anyhow::Result<bool>` |
| pi_package_enabled | `&str` → `bool` |
| api_key_credential | `&str` → `serde_json::Value` |
| upgrade_legacy_pi_credentials | `&mut serde_json::Value` → `bool` |

方法 `pub async fn PiExecutor::ensure_pi_config(provider: Option<&str>, model: Option<&str>, provider_url: Option<&str>) -> anyhow::Result<()>` 原文迁入子Module的inherent impl；父级无转发stub。其他public符号/方法均不动。

## 配置不变量

- getter的tilde/env/default路径、seed→defaults顺序、读写副作用不变。
- settings进程内锁、原子persist、保留坏JSON/非对象与显式选择的条件不变。
- compat的常量值、URL别名、User-Agent保留和Gemini字段处理不变。
- provider拒绝、merge/字段保留/模型去重、临时rename、Unix0600行为不变。
- global seed的marker、create_new锁、stale600秒、拷贝/会话选择、DONE与部分失败行为不变。
- auth tagged/OAuth保留、legacy形状与env、temp/rename/权限不变。
- 不声明新增跨进程原子性、不修旧注释可能过强的并发保证。

## 19项配置测试

逻辑名如下，before前缀 `agents::pi::tests::`，after前缀 `agents::pi::config::tests::`；其他47个白名单名保持旧前缀。属性/doc/断言原样，无父tests helper依赖。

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

`get_pi_config_dir`、`PI_MIGRATION_MARKER`保持config私有；version/type由config从父导入再被子tests看到。ignored父子执行器E2E仍留父级，不运行。Windows/Linux排除不等于平台通过。

## Caller和编译面

- Pipe：配置方法/目录/package enabled；token、调度、取消与记录留Pipe。
- ACP extensions：目录/settings读取；ACP executor只复用父级Bun/kill，不迁。
- engine/App server redaction：仅目录；DB/worker状态不迁。
- App Pi bridge：复用公开helper，自有provider/auth写入语义不合并；App diagnostic命中含Windows-only test。
- core `pi-settings-migrate` example：旧路径调用startup settings，前后各独立`cargo check`，不执行main。
- cli_runtime命中只是doc提及；也固定文件字节，不夸大成配置写入caller。

T001另固定agents/mod.rs、ACP executor、engine CLI和semantic eval文件作为相邻保护；不执行包含真实spawn的eval。调用方文件一律字节不变，App native未编译/运行。
