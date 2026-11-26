// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

//! Pi 配置、迁移与凭据格式的唯一实现。

use super::{find_bun_executable, PiExecutor, REQUIRED_PI_EXTENSION_PACKAGE};
use anyhow::{anyhow, Result};
use serde_json::json;
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use tracing::{debug, info, warn};

static PI_SETTINGS_LOCK: Mutex<()> = Mutex::new(());

const CUSTOM_PROVIDER_USER_AGENT: &str = "screenpipe";
const GEMINI_OPENAI_BASE_URL: &str = "https://generativelanguage.googleapis.com/v1beta/openai";

/// Apply compatibility settings required by OpenAI-compatible custom endpoints.
///
/// The OpenAI JavaScript SDK identifies itself as `OpenAI/JS ...`. Some generic
/// API gateways reject that user agent even though they implement the OpenAI
/// wire protocol. Identify the actual application instead. Preserve a user-set
/// header, including alternate casing, so manually managed providers keep their
/// explicit choice.
///
/// AI Genesis publishes `/v1` as its API root, but its dashboard origin and API
/// origin both serve non-API routes at `/`. Older agents commonly saved one of
/// those bare origins; repair only those proven aliases instead of guessing that
/// every custom provider uses `/v1`.
///
/// Google's Gemini OpenAI-compatible endpoint rejects the optional `store`
/// request field. Pi otherwise sends `store: false` for standard-compatible
/// providers, so disable that capability on each Gemini model while preserving
/// any other explicit compatibility overrides.
pub fn apply_custom_provider_compat(provider: &mut serde_json::Value) {
    let normalized_base_url = provider
        .get("baseUrl")
        .and_then(serde_json::Value::as_str)
        .map(|base_url| base_url.trim().trim_end_matches('/').to_string());

    if let Some(trimmed) = normalized_base_url.as_deref() {
        if trimmed.eq_ignore_ascii_case("https://ai.ai-genesis.app")
            || trimmed.eq_ignore_ascii_case("https://api.ai-genesis.app")
        {
            provider["baseUrl"] = json!(format!("{trimmed}/v1"));
        }
    }

    let Some(provider_object) = provider.as_object_mut() else {
        return;
    };
    let headers = provider_object
        .entry("headers".to_string())
        .or_insert_with(|| json!({}));
    if !headers.is_object() {
        *headers = json!({});
    }
    let headers = headers
        .as_object_mut()
        .expect("custom provider headers were initialized as an object");
    if !headers
        .keys()
        .any(|header| header.eq_ignore_ascii_case("user-agent"))
    {
        headers.insert("User-Agent".to_string(), json!(CUSTOM_PROVIDER_USER_AGENT));
    }

    let is_gemini_openai = normalized_base_url
        .as_deref()
        .is_some_and(|base_url| base_url.eq_ignore_ascii_case(GEMINI_OPENAI_BASE_URL));
    if !is_gemini_openai {
        return;
    }

    let Some(models) = provider_object
        .get_mut("models")
        .and_then(serde_json::Value::as_array_mut)
    else {
        return;
    };
    for model in models {
        let Some(model_object) = model.as_object_mut() else {
            continue;
        };
        let compat = model_object
            .entry("compat".to_string())
            .or_insert_with(|| json!({}));
        if !compat.is_object() {
            *compat = json!({});
        }
        compat
            .as_object_mut()
            .expect("custom provider model compat was initialized as an object")
            .insert("supportsStore".to_string(), json!(false));
    }
}

impl PiExecutor {
    /// Merge screenpipe provider (and optionally the pipe's own provider) into
    /// pi's existing config files.
    ///
    /// Unlike the old `write_pi_config`, this preserves any existing providers
    /// and auth credentials already present in the config dir (e.g. entries
    /// seeded from the user's global `~/.pi/agent` on first run, or edits the
    /// user made to the isolated `pi-config/` files directly).
    ///
    /// When a pipe uses a non-screenpipe provider (e.g. ollama, openai), pass
    /// the resolved `provider`, `model`, and optional `provider_url` so the
    /// corresponding entry is written to `models.json`.
    pub async fn ensure_pi_config(
        provider: Option<&str>,
        model: Option<&str>,
        provider_url: Option<&str>,
    ) -> Result<()> {
        // 官方云 AI 通道已随 A11 删除：screenpipe 系 provider 一律 fail-closed。
        if matches!(
            provider,
            None | Some("screenpipe" | "screenpipe-cloud" | "pi")
        ) {
            anyhow::bail!("official cloud AI channel removed: configure your own provider (provider/model) for this pipe in its frontmatter or settings");
        }
        let config_dir = get_pi_config_dir()?;
        std::fs::create_dir_all(&config_dir)?;

        // -- models.json: merge our provider into existing config --
        // We read the existing file and merge to avoid a race condition where
        // concurrent pipes (scheduled at the same time) overwrite each other's
        // providers. Each pipe adds/updates only its own provider entry.
        let models_path = config_dir.join("models.json");
        let mut models_config: serde_json::Value = if models_path.exists() {
            let content = std::fs::read_to_string(&models_path).unwrap_or_default();
            match serde_json::from_str(&content) {
                Ok(v) => v,
                Err(_) => {
                    warn!("pi config: models.json is corrupt, rebuilding from scratch");
                    json!({"providers": {}})
                }
            }
        } else {
            json!({"providers": {}})
        };
        // Ensure providers key exists and is an object
        if models_config
            .get("providers")
            .and_then(|p| p.as_object())
            .is_none()
        {
            models_config = json!({"providers": {}});
        }

        // Add the pipe's own provider (ollama, openai, custom) if specified
        if let (Some(prov), Some(mdl)) = (provider, model) {
            if prov != "screenpipe" {
                let (pi_provider_name, base_url, api_key) = match prov {
                    "ollama" => (
                        "ollama",
                        provider_url.unwrap_or("http://localhost:11434/v1"),
                        "ollama",
                    ),
                    // `$NAME` is pi's explicit env-var reference syntax; pi >= 0.80
                    // sends bare names to the provider as literal API keys.
                    "openai" => (
                        "openai-byok",
                        provider_url.unwrap_or("https://api.openai.com/v1"),
                        "$OPENAI_API_KEY",
                    ),
                    "openai-chatgpt" => (
                        "openai-chatgpt",
                        "https://chatgpt.com/backend-api",
                        "$OPENAI_CHATGPT_TOKEN",
                    ),
                    "anthropic" => (
                        "anthropic-byok",
                        provider_url.unwrap_or("https://api.anthropic.com"),
                        "$ANTHROPIC_API_KEY",
                    ),
                    other => (other, provider_url.unwrap_or(""), "$CUSTOM_API_KEY"),
                };

                // Pi's models.json schema requires baseUrl to have minLength: 1.
                // Writing an empty baseUrl poisons the entire file and breaks ALL
                // providers (including screenpipe cloud). Skip the entry instead.
                if base_url.is_empty() {
                    warn!(
                        "pi config: skipping provider '{}': no baseUrl configured (would invalidate models.json)",
                        pi_provider_name
                    );
                } else {
                    let wire_api = if prov == "openai-chatgpt" {
                        "openai-codex-responses"
                    } else if prov == "anthropic" {
                        "anthropic-messages"
                    } else {
                        "openai-completions"
                    };

                    let new_model = json!({
                        "id": mdl,
                        "name": mdl,
                        "input": ["text", "image"],
                        "maxTokens": 4096,
                        "cost": {"input": 0, "output": 0, "cacheRead": 0, "cacheWrite": 0}
                    });

                    // Field-level merge: preserve user-set baseUrl/apiKey when present
                    // (e.g. jeffutter's `~/.pi/agent/models.json` "ollama" pointing at his
                    // home server, or "openai-byok" with his real API key) and append our
                    // model to `models[]` instead of clobbering the array.
                    //
                    // Only overwrite a field when (a) the pipe explicitly provided it
                    // (e.g. `provider_url:` in pipe.md) or (b) no value exists yet.
                    if let Some(providers) = models_config
                        .get_mut("providers")
                        .and_then(|p| p.as_object_mut())
                    {
                        let entry = providers
                            .entry(pi_provider_name.to_string())
                            .or_insert_with(|| json!({}));
                        if let Some(obj) = entry.as_object_mut() {
                            // baseUrl: respect user's existing unless the pipe gave a URL.
                            let user_pinned_url = obj.contains_key("baseUrl")
                                && obj.get("baseUrl").and_then(|v| v.as_str()).is_some()
                                && provider_url.is_none();
                            if !user_pinned_url {
                                obj.insert("baseUrl".to_string(), json!(base_url));
                            }
                            // api (wire format): always set — it's a function of model
                            // family, not a user preference.
                            obj.insert("api".to_string(), json!(wire_api));
                            // apiKey: respect user's existing if any.
                            if !obj.contains_key("apiKey")
                                || obj
                                    .get("apiKey")
                                    .and_then(|v| v.as_str())
                                    .map(|s| s.is_empty())
                                    .unwrap_or(true)
                            {
                                obj.insert("apiKey".to_string(), json!(api_key));
                            }
                            // models[]: append if our id isn't already there.
                            let models_arr =
                                obj.entry("models".to_string()).or_insert_with(|| json!([]));
                            if !models_arr.is_array() {
                                *models_arr = json!([]);
                            }
                            if let Some(arr) = models_arr.as_array_mut() {
                                let already = arr
                                    .iter()
                                    .any(|m| m.get("id").and_then(|v| v.as_str()) == Some(mdl));
                                if !already {
                                    arr.push(new_model);
                                }
                            }
                            if prov == "custom" {
                                apply_custom_provider_compat(entry);
                            }
                        }
                    }

                    info!(
                        "pi config: merged provider '{}' (model '{}') into pi-config/models.json",
                        pi_provider_name, mdl
                    );
                }
            }
        }

        // Atomic write: write to unique temp file then rename to prevent partial reads.
        // Use a unique suffix to avoid races when multiple pipes call this concurrently
        // (all pipes share this process, so PID alone isn't enough).
        let models_tmp = config_dir.join(format!(
            "models.json.{}.{}.tmp",
            std::process::id(),
            format!("{:?}", std::thread::current().id())
                .chars()
                .filter(|c| c.is_ascii_digit())
                .collect::<String>()
        ));
        std::fs::write(&models_tmp, serde_json::to_string_pretty(&models_config)?)?;
        std::fs::rename(&models_tmp, &models_path)?;

        // models.json embeds the raw cloud JWT as the screenpipe provider's
        // apiKey while signed in (#3943) — same hardening as auth.json below.
        #[cfg(unix)]
        {
            use std::os::unix::fs::PermissionsExt;
            let _ = std::fs::set_permissions(&models_path, std::fs::Permissions::from_mode(0o600));
        }

        // auth.json：BYOK 用户也可能带旧账号遗留条目，统一做一次 legacy 升级。
        let auth_path = config_dir.join("auth.json");
        upgrade_legacy_pi_credentials_at_path(&auth_path)?;

        debug!("pi config written at {:?}", models_path);
        Ok(())
    }
}

/// Screenpipe's private pi agent dir (models.json, auth.json, sessions, …).
///
/// Isolated from the user's global `~/.pi/agent` so screenpipe never rewrites
/// config a standalone pi install owns
/// (https://github.com/screenpipe/screenpipe/issues/4002) and never loads the user's
/// global pi packages — whose tools can collide with ours and abort the run —
/// into pipe/chat runs (https://github.com/screenpipe/screenpipe/issues/3812).
/// Every pi spawn must pass this dir via the
/// `PI_CODING_AGENT_DIR` env var (see [`apply_pi_isolation_env`](super::apply_pi_isolation_env)).
///
/// Escape hatch: `SCREENPIPE_PI_AGENT_DIR` overrides the location; setting it
/// to `~/.pi/agent` restores the old shared-config behavior.
pub fn pi_config_dir() -> Result<PathBuf> {
    let dir = match std::env::var("SCREENPIPE_PI_AGENT_DIR") {
        Ok(v) if !v.trim().is_empty() => {
            let v = v.trim();
            if v == "~" || v.starts_with("~/") || v.starts_with("~\\") {
                let home =
                    dirs::home_dir().ok_or_else(|| anyhow!("could not find home directory"))?;
                if v == "~" {
                    home
                } else {
                    home.join(&v[2..])
                }
            } else {
                PathBuf::from(v)
            }
        }
        _ => crate::paths::default_screenpipe_data_dir().join("pi-config"),
    };
    seed_pi_config_from_global(&dir);
    ensure_pi_settings_defaults(&dir)?;
    Ok(dir)
}

/// Maintain compatible managed packages and conservative compaction defaults.
/// Pi's 20k recent-history default leaves too little room for the system prompt,
/// skill instructions and a summary on 32k models. Use its standard setting for
/// both chat and Pipes. Explicit user settings (including disabled compaction)
/// remain authoritative; no model selection or summarization logic lives here.
fn managed_bun_command_to_repair(settings: &serde_json::Value) -> Option<&str> {
    let command = settings.get("npmCommand")?.as_array()?;
    if command.len() != 1 {
        return None;
    }
    let executable = command.first()?.as_str()?;
    let path = Path::new(executable);
    let is_bun = path
        .file_name()
        .and_then(|name| name.to_str())
        .is_some_and(|name| {
            name.eq_ignore_ascii_case("bun") || name.eq_ignore_ascii_case("bun.exe")
        });
    (path.is_absolute() && is_bun && !path.exists()).then_some(executable)
}

fn apply_pi_package_manager_settings(
    settings: &mut serde_json::Value,
    bun: &str,
) -> Option<String> {
    if settings.get("npmCommand").is_none() {
        settings["npmCommand"] = json!([bun]);
        return Some(String::new());
    }
    let stale = managed_bun_command_to_repair(settings)?.to_string();
    settings["npmCommand"] = json!([bun]);
    Some(stale)
}

fn write_pi_settings_atomic(config_dir: &Path, settings: &serde_json::Value) -> Result<()> {
    std::fs::create_dir_all(config_dir)?;
    let mut temporary = tempfile::NamedTempFile::new_in(config_dir)?;
    serde_json::to_writer_pretty(temporary.as_file_mut(), settings)?;
    temporary.persist(config_dir.join("settings.json"))?;
    Ok(())
}

/// Persist Screenpipe's resolved Bun for fresh profiles and repair a stale
/// Screenpipe-managed Bun path. Explicit custom package managers and commands
/// with arguments remain authoritative.
pub fn ensure_pi_package_manager_settings(config_dir: &Path, bun: &str) -> Result<()> {
    let _guard = PI_SETTINGS_LOCK
        .lock()
        .map_err(|_| anyhow!("pi package-manager settings lock poisoned"))?;
    let path = config_dir.join("settings.json");
    let mut settings: serde_json::Value = match std::fs::read_to_string(&path) {
        Ok(raw) => serde_json::from_str(&raw)?,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => json!({}),
        Err(error) => return Err(error.into()),
    };
    if !settings.is_object() {
        return Ok(());
    }
    let Some(previous) = apply_pi_package_manager_settings(&mut settings, bun) else {
        return Ok(());
    };
    if let Err(error) = write_pi_settings_atomic(config_dir, &settings) {
        if !previous.is_empty() {
            warn!(
                stale_path = %previous,
                replacement_path = %bun,
                reason = "managed Bun executable is missing",
                outcome = "failed",
                error = %error,
                "failed to repair Pi package-manager command"
            );
        }
        return Err(error);
    }
    if !previous.is_empty() {
        info!(
            stale_path = %previous,
            replacement_path = %bun,
            reason = "managed Bun executable is missing",
            outcome = "repaired",
            "repaired Pi package-manager command"
        );
    }
    Ok(())
}

fn ensure_pi_settings_defaults(config_dir: &Path) -> Result<()> {
    let bun = find_bun_executable();
    ensure_pi_startup_settings_inner(config_dir, bun.as_deref())
}

/// Apply the settings migration used before scheduled/chat Pi startup with an
/// already resolved runnable Bun. This is public for the isolated runtime eval.
pub fn ensure_pi_startup_settings(config_dir: &Path, bun: &str) -> Result<()> {
    ensure_pi_startup_settings_inner(config_dir, Some(bun))
}

fn ensure_pi_startup_settings_inner(config_dir: &Path, bun: Option<&str>) -> Result<()> {
    let _guard = PI_SETTINGS_LOCK
        .lock()
        .map_err(|_| anyhow!("pi settings lock poisoned"))?;
    let path = config_dir.join("settings.json");
    let mut settings: serde_json::Value = match std::fs::read_to_string(&path) {
        Ok(raw) => match serde_json::from_str(&raw) {
            Ok(value) => value,
            // Leave malformed/user-owned configuration intact for Pi to report.
            Err(_) => return Ok(()),
        },
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => json!({}),
        Err(error) => return Err(error.into()),
    };
    let Some(object) = settings.as_object_mut() else {
        return Ok(());
    };
    let mut changed = false;
    let mut repaired_bun = None;
    let compaction = object.entry("compaction").or_insert_with(|| json!({}));
    if let Some(compaction) = compaction.as_object_mut() {
        if !compaction.contains_key("keepRecentTokens") {
            compaction.insert("keepRecentTokens".into(), json!(8192));
            changed = true;
        }
    }
    // Scheduled tasks use this path without opening desktop chat. Pi's package
    // resolver replaces a mismatched installed version before loading extensions.
    // Do not add optional packages to profiles that never enabled subagents.
    if settings
        .get("packages")
        .and_then(|v| v.as_array())
        .is_some_and(|packages| {
            packages.iter().any(|package| {
                pi_extension_package_source(package).is_some_and(is_required_pi_extension_source)
            })
        })
    {
        changed |= normalize_required_pi_extension_setting(&mut settings)?;
        if let Some(bun) = bun {
            if let Some(previous) = apply_pi_package_manager_settings(&mut settings, bun) {
                changed = true;
                if !previous.is_empty() {
                    repaired_bun = Some((previous, bun.to_string()));
                }
            }
        }
    }
    if !changed {
        return Ok(());
    }
    if let Err(error) = write_pi_settings_atomic(config_dir, &settings) {
        if let Some((previous, bun)) = repaired_bun.as_ref() {
            warn!(
                stale_path = %previous,
                replacement_path = %bun,
                reason = "managed Bun executable is missing",
                outcome = "failed",
                error = %error,
                "failed to repair Pi package-manager command"
            );
        }
        return Err(error);
    }
    if let Some((previous, bun)) = repaired_bun {
        info!(
            stale_path = %previous,
            replacement_path = %bun,
            reason = "managed Bun executable is missing",
            outcome = "repaired",
            "repaired Pi package-manager command"
        );
    }
    Ok(())
}

fn pi_extension_package_source(package: &serde_json::Value) -> Option<&str> {
    package
        .as_str()
        .or_else(|| package.get("source").and_then(|v| v.as_str()))
}

fn is_required_pi_extension_source(source: &str) -> bool {
    pi_package_source_matches(&source.to_ascii_lowercase(), "pi-subagents")
}

/// Register the tested subagent package without dropping unrelated settings.
pub fn normalize_required_pi_extension_setting(settings: &mut serde_json::Value) -> Result<bool> {
    if !settings.is_object() {
        *settings = json!({});
    }
    let obj = settings
        .as_object_mut()
        .ok_or_else(|| anyhow!("Pi settings must be a JSON object"))?;
    let packages = obj
        .entry("packages".to_string())
        .or_insert_with(|| json!([]));
    if !packages.is_array() {
        *packages = json!([]);
    }
    let entries = packages
        .as_array_mut()
        .ok_or_else(|| anyhow!("Pi packages must be a JSON array"))?;
    let already_canonical = entries
        .iter()
        .filter(|package| {
            pi_extension_package_source(package).is_some_and(is_required_pi_extension_source)
        })
        .count()
        == 1
        && entries
            .iter()
            .any(|package| package.as_str() == Some(REQUIRED_PI_EXTENSION_PACKAGE));
    if already_canonical {
        return Ok(false);
    }
    // Keep the tested version and all of its tools enabled. A filtered object
    // can otherwise list pi-subagents while silently hiding its tool.
    entries.retain(|package| {
        !pi_extension_package_source(package).is_some_and(is_required_pi_extension_source)
    });
    entries.push(json!(REQUIRED_PI_EXTENSION_PACKAGE));
    Ok(true)
}

fn pi_package_source_matches(source: &str, package_name: &str) -> bool {
    let Some(spec) = source.trim().strip_prefix("npm:") else {
        return false;
    };
    if spec == package_name {
        return true;
    }
    spec.strip_prefix(package_name)
        .is_some_and(|suffix| suffix.starts_with('@'))
}

fn pi_settings_enable_package(settings: &serde_json::Value, package_name: &str) -> bool {
    settings
        .get("packages")
        .and_then(serde_json::Value::as_array)
        .is_some_and(|packages| {
            packages.iter().any(|package| {
                package
                    .as_str()
                    .or_else(|| package.get("source").and_then(serde_json::Value::as_str))
                    .is_some_and(|source| pi_package_source_matches(source, package_name))
            })
        })
}

/// Return whether a Pi npm package is enabled in screenpipe's isolated config.
///
/// Packages can be strings or filtered objects and can include an npm version.
/// Any read or parse failure is treated as disabled so prompts never advertise
/// tools that Pi cannot actually load.
pub fn pi_package_enabled(package_name: &str) -> bool {
    let Ok(config_dir) = pi_config_dir() else {
        return false;
    };
    let Ok(raw) = std::fs::read_to_string(config_dir.join("settings.json")) else {
        return false;
    };
    let Ok(settings) = serde_json::from_str::<serde_json::Value>(&raw) else {
        return false;
    };
    pi_settings_enable_package(&settings, package_name)
}

fn get_pi_config_dir() -> Result<PathBuf> {
    pi_config_dir()
}

/// Marker file recording that the one-time seed from `~/.pi/agent` ran.
const PI_MIGRATION_MARKER: &str = ".migrated-from-global";

/// One-time seed of the isolated pi dir from the user's global `~/.pi/agent`.
///
/// Earlier releases wrote screenpipe's provider/auth into the global config
/// and stored chat sessions there, and some users deliberately configured
/// BYOK providers (ollama/openai) there for their pipes. Copy that state once
/// so the switch to an isolated dir is invisible:
///
/// - `models.json` / `auth.json` / `trust.json`: copied verbatim (auth 0600).
/// - `settings.json`: copied with the `packages` key stripped — globally
///   installed pi packages are exactly the conflict vector from
///   https://github.com/screenpipe/screenpipe/issues/3812.
/// - `sessions/<encoded-cwd>/`: copied only for cwds under the screenpipe
///   data dir (pi-chat, pi-title, pipes/*) so `--continue` keeps history.
///
/// Never deletes or modifies anything under `~/.pi/agent`. Concurrent callers
/// (parallel pipes, app + CLI) are serialized via an exclusive-create lock;
/// losers proceed without waiting — `ensure_pi_config` rewrites models.json
/// and auth.json before every spawn anyway, so a half-seeded dir self-heals.
fn seed_pi_config_from_global(dest: &Path) {
    use std::sync::atomic::{AtomicBool, Ordering};
    // Fast path: skip the fs checks after the first call in this process.
    static DONE: AtomicBool = AtomicBool::new(false);
    if DONE.load(Ordering::Relaxed) {
        return;
    }
    let Some(home) = dirs::home_dir() else { return };
    let global = home.join(".pi").join("agent");
    let data_dir = crate::paths::default_screenpipe_data_dir();
    if seed_from_global(&global, dest, &data_dir) {
        DONE.store(true, Ordering::Relaxed);
    }
}

/// Inner seed step (no process-wide statics so it's unit-testable).
/// Returns `true` when the dest dir is fully seeded (marker present).
fn seed_from_global(global: &Path, dest: &Path, data_dir: &Path) -> bool {
    let marker = dest.join(PI_MIGRATION_MARKER);
    if marker.exists() {
        return true;
    }

    // Nothing to migrate, or the escape hatch points us *at* the global dir.
    if !global.exists() || dest == global {
        let _ = std::fs::create_dir_all(dest);
        let _ = std::fs::write(&marker, "no global config to seed\n");
        return true;
    }

    if std::fs::create_dir_all(dest).is_err() {
        return false;
    }
    // Exclusive-create lock so concurrent first runs seed exactly once.
    let lock = dest.join(".migration.lock");
    match std::fs::OpenOptions::new()
        .write(true)
        .create_new(true)
        .open(&lock)
    {
        Ok(_) => {}
        Err(_) => {
            // A crashed earlier attempt leaves the lock behind with no
            // marker; reclaim it once it's clearly stale so we don't stay
            // unseeded forever. Otherwise someone is actively seeding —
            // proceed without waiting (ensure_pi_config rewrites the files
            // that matter before every spawn).
            let stale = std::fs::metadata(&lock)
                .and_then(|m| m.modified())
                .ok()
                .and_then(|t| t.elapsed().ok())
                .map(|age| age.as_secs() > 600)
                .unwrap_or(false);
            if !stale {
                return false;
            }
            let _ = std::fs::remove_file(&lock);
            if std::fs::OpenOptions::new()
                .write(true)
                .create_new(true)
                .open(&lock)
                .is_err()
            {
                return false;
            }
        }
    }

    info!(
        "seeding isolated pi config at {:?} from global {:?}",
        dest, global
    );

    for name in ["models.json", "auth.json", "trust.json"] {
        let src = global.join(name);
        if src.exists() {
            if let Err(e) = std::fs::copy(&src, dest.join(name)) {
                warn!("pi config seed: failed to copy {}: {}", name, e);
            }
        }
    }
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        let auth = dest.join("auth.json");
        if auth.exists() {
            let _ = std::fs::set_permissions(&auth, std::fs::Permissions::from_mode(0o600));
        }
    }

    // settings.json: copy run-affecting settings (thinking level, budgets,
    // compaction, …) so behavior matches pre-isolation, but drop:
    // - `packages`: global pi packages are the conflict vector from
    //   https://github.com/screenpipe/screenpipe/issues/3812;
    // - `defaultProvider`/`defaultModel`: those are the *user's* personal pi
    //   defaults. Screenpipe passes --provider/--model on every spawn, so
    //   they'd never be read — except by a future flagless spawn, which must
    //   not silently land on the user's BYOK provider. Pin screenpipe's own
    //   safe fallback instead ("screenpipe"/"auto": the gateway picks a
    //   model server-side; on a BYOK-only setup it fails loudly rather than
    //   billing the user's personal key).
    let settings_src = global.join("settings.json");
    let mut settings: serde_json::Value = std::fs::read_to_string(&settings_src)
        .ok()
        .and_then(|c| serde_json::from_str(&c).ok())
        .unwrap_or_else(|| json!({}));
    if let Some(obj) = settings.as_object_mut() {
        obj.remove("packages");
        obj.insert("defaultProvider".to_string(), json!("screenpipe"));
        obj.insert("defaultModel".to_string(), json!("auto"));
    }
    match serde_json::to_string_pretty(&settings) {
        Ok(pretty) => {
            if let Err(e) = std::fs::write(dest.join("settings.json"), pretty) {
                warn!("pi config seed: failed to write settings.json: {}", e);
            }
        }
        Err(e) => warn!("pi config seed: failed to serialize settings.json: {}", e),
    }

    // Sessions for screenpipe-owned cwds. Pi encodes a session dir name as
    // `--<cwd with leading separator stripped and [/\:] replaced by ->--`
    // (see pi's session-manager); match dirs whose decoded cwd lives under
    // the screenpipe data dir.
    let encoded_data_dir = data_dir
        .to_string_lossy()
        .trim_start_matches(['/', '\\'])
        .replace(['/', '\\', ':'], "-");
    let sessions_src = global.join("sessions");
    if let Ok(entries) = std::fs::read_dir(&sessions_src) {
        let exact = format!("--{}--", encoded_data_dir);
        let prefix = format!("--{}-", encoded_data_dir);
        for entry in entries.flatten() {
            let name = entry.file_name().to_string_lossy().to_string();
            if !entry.path().is_dir() || !(name == exact || name.starts_with(&prefix)) {
                continue;
            }
            let to = dest.join("sessions").join(&name);
            if let Err(e) = crate::paths::copy_dir_all(&entry.path(), &to) {
                warn!("pi config seed: failed to copy sessions {}: {}", name, e);
            }
        }
    }

    if let Err(e) = std::fs::write(
        &marker,
        format!("seeded from {}\n", global.to_string_lossy()),
    ) {
        warn!("pi config seed: failed to write marker: {}", e);
        return false;
    }
    let _ = std::fs::remove_file(&lock);
    info!("pi config seed complete at {:?}", dest);
    true
}

/// A pi credential in the tagged form pi >=0.83 requires.
pub fn api_key_credential(key: &str) -> serde_json::Value {
    json!({ "type": "api_key", "key": key })
}

/// Upgrade one legacy `auth.json` entry to pi >=0.83's tagged form.
///
/// pi 0.83 rejects any stored credential it cannot tag. `resolveProviderAuth`
/// (pi-ai `auth/resolve.js`) short-circuits on *any* stored entry and returns
/// `undefined` unless it matches `{"type": "oauth"|"api_key", …}` — there is no
/// fallback to the provider's `apiKey` in models.json once a credential exists.
/// Screenpipe wrote the cloud token as a bare string, which pi <=0.80 accepted,
/// so after the 0.83 bump every signed-in user's hosted AI (chat *and* every
/// background pipe) fails with "Provider is not configured: screenpipe".
/// Legacy `{"apiKey": …}` entries — seeded from a user's global
/// `~/.pi/agent/auth.json` for BYOK providers — fail identically.
///
/// Returns `None` for entries that are already tagged, so oauth credentials and
/// anything pi writes itself are left untouched.
fn upgrade_legacy_pi_credential(value: &serde_json::Value) -> Option<serde_json::Value> {
    match value {
        // pi <=0.80 screenpipe format: the bare token string.
        serde_json::Value::String(key) => Some(api_key_credential(key)),
        // Legacy BYOK format: `{"apiKey": "…"}` with no discriminant.
        serde_json::Value::Object(obj) if !obj.contains_key("type") => {
            let key = obj.get("apiKey").or_else(|| obj.get("key"))?.as_str()?;
            let mut upgraded = api_key_credential(key);
            // `env` drives pi's `resolveConfigValue` indirection — preserve it.
            if let Some(env) = obj.get("env") {
                upgraded["env"] = env.clone();
            }
            Some(upgraded)
        }
        _ => None,
    }
}

/// Upgrade every legacy entry in an `auth.json` value. Returns whether
/// anything changed.
///
/// Public because the Tauri app has its own `auth.json` writer for the chat
/// sidecar — both must emit the tagged shape or pi 0.83 rejects the whole
/// provider.
pub fn upgrade_legacy_pi_credentials(auth: &mut serde_json::Value) -> bool {
    let Some(obj) = auth.as_object_mut() else {
        return false;
    };
    let upgrades: Vec<(String, serde_json::Value)> = obj
        .iter()
        .filter_map(|(provider, value)| {
            upgrade_legacy_pi_credential(value).map(|upgraded| (provider.clone(), upgraded))
        })
        .collect();
    if upgrades.is_empty() {
        return false;
    }
    for (provider, upgraded) in upgrades {
        obj.insert(provider, upgraded);
    }
    true
}

/// Rewrite `auth.json` in place if it holds any legacy credential shape.
fn upgrade_legacy_pi_credentials_at_path(auth_path: &Path) -> Result<()> {
    if !auth_path.exists() {
        return Ok(());
    }

    let content = std::fs::read_to_string(auth_path)?;
    let mut auth: serde_json::Value = serde_json::from_str(&content).unwrap_or_else(|_| json!({}));
    if !upgrade_legacy_pi_credentials(&mut auth) {
        return Ok(());
    }

    write_auth_json(auth_path, &auth)
}

/// Atomically write `auth.json` with owner-only permissions.
fn write_auth_json(auth_path: &Path, auth: &serde_json::Value) -> Result<()> {
    let auth_tmp = auth_path.with_file_name(format!(
        "auth.json.{}.{}.tmp",
        std::process::id(),
        format!("{:?}", std::thread::current().id())
            .chars()
            .filter(|c| c.is_ascii_digit())
            .collect::<String>()
    ));
    std::fs::write(&auth_tmp, serde_json::to_string_pretty(auth)?)?;
    std::fs::rename(&auth_tmp, auth_path)?;

    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        let perms = std::fs::Permissions::from_mode(0o600);
        let _ = std::fs::set_permissions(auth_path, perms);
    }

    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn pi_package_detection_handles_versions_and_filtered_objects() {
        let settings = serde_json::json!({
            "packages": [
                "npm:pi-web-agent",
                "npm:pi-subagents@0.33.1",
                {"source": "npm:@eko24ive/pi-ask", "extensions": ["index.ts"]}
            ]
        });

        assert!(pi_settings_enable_package(&settings, "pi-subagents"));
        assert!(pi_settings_enable_package(&settings, "@eko24ive/pi-ask"));
        assert!(!pi_settings_enable_package(&settings, "pi-subagent"));
        assert!(!pi_settings_enable_package(&settings, "subagents"));
    }

    /// pi >=0.83 returns `undefined` from `resolveProviderAuth` for any stored
    /// credential that is not tagged, with no fallback to models.json — so a
    /// bare-string token makes hosted AI fail with
    /// "Provider is not configured: screenpipe".
    #[test]
    fn legacy_credentials_upgrade_to_tagged_api_key() {
        let mut auth = serde_json::json!({
            "screenpipe": "bare-jwt",
            "anthropic": {"apiKey": "sk-ant"},
            "openai": {"apiKey": "sk-oai", "env": {"FOO": "BAR"}},
        });

        assert!(upgrade_legacy_pi_credentials(&mut auth));

        assert_eq!(
            auth["screenpipe"],
            serde_json::json!({"type": "api_key", "key": "bare-jwt"})
        );
        assert_eq!(
            auth["anthropic"],
            serde_json::json!({"type": "api_key", "key": "sk-ant"})
        );
        // `env` drives pi's resolveConfigValue indirection — must survive.
        assert_eq!(
            auth["openai"],
            serde_json::json!({"type": "api_key", "key": "sk-oai", "env": {"FOO": "BAR"}})
        );
    }

    #[test]
    fn already_tagged_credentials_are_left_alone() {
        let original = serde_json::json!({
            "screenpipe": {"type": "api_key", "key": "jwt"},
            "anthropic": {"type": "oauth", "access": "a", "refresh": "r", "expires": 1},
        });
        let mut auth = original.clone();

        assert!(!upgrade_legacy_pi_credentials(&mut auth));
        assert_eq!(auth, original);
    }

    #[test]
    fn upgrade_at_path_rewrites_legacy_file_and_skips_clean_one() {
        let dir = tempfile::tempdir().expect("tempdir");
        let auth_path = dir.path().join("auth.json");
        std::fs::write(&auth_path, r#"{"screenpipe":"bare-jwt"}"#).expect("write auth");

        upgrade_legacy_pi_credentials_at_path(&auth_path).expect("upgrade");

        let auth: serde_json::Value =
            serde_json::from_str(&std::fs::read_to_string(&auth_path).unwrap()).unwrap();
        assert_eq!(
            auth["screenpipe"],
            serde_json::json!({"type": "api_key", "key": "bare-jwt"})
        );

        // Second pass is a no-op: already tagged, file must not be rewritten.
        let before = std::fs::read_to_string(&auth_path).unwrap();
        upgrade_legacy_pi_credentials_at_path(&auth_path).expect("second upgrade");
        assert_eq!(std::fs::read_to_string(&auth_path).unwrap(), before);
    }

    #[test]
    fn pi_compaction_default_preserves_user_settings() {
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("settings.json");
        std::fs::write(
            &path,
            r#"{"theme":"dark","compaction":{"enabled":false,"reserveTokens":12000}}"#,
        )
        .unwrap();
        ensure_pi_settings_defaults(dir.path()).unwrap();
        let settings: serde_json::Value =
            serde_json::from_slice(&std::fs::read(&path).unwrap()).unwrap();
        assert_eq!(settings["theme"], "dark");
        assert_eq!(
            settings["compaction"],
            json!({"enabled":false,"reserveTokens":12000,"keepRecentTokens":8192})
        );
        let original = std::fs::read(&path).unwrap();
        ensure_pi_settings_defaults(dir.path()).unwrap();
        assert_eq!(std::fs::read(&path).unwrap(), original);
    }

    #[test]
    fn pi_compaction_default_does_not_replace_explicit_or_invalid_config() {
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("settings.json");
        for original in [
            r#"{"compaction":{"keepRecentTokens":24000}}"#,
            "invalid",
            "[]",
            r#"{"compaction":null}"#,
        ] {
            std::fs::write(&path, original).unwrap();
            ensure_pi_settings_defaults(dir.path()).unwrap();
            assert_eq!(std::fs::read_to_string(&path).unwrap(), original);
        }
    }

    #[test]
    fn pi_subagents_pin_migrates_existing_settings_before_scheduled_runs() {
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("settings.json");
        for package in [
            json!("npm:pi-subagents"),
            json!("npm:pi-subagents@0.78.0"),
            json!({"source":"npm:PI-SUBAGENTS@0.78.0", "extensions":[]}),
        ] {
            let mut settings = json!({
                "theme":"dark", "npmCommand":["custom-bun"],
                "compaction":{"keepRecentTokens":24000},
                "packages":["npm:other-extension", package, "npm:pi-subagents@0.33.1"]
            });
            std::fs::write(&path, serde_json::to_vec(&settings).unwrap()).unwrap();
            ensure_pi_settings_defaults(dir.path()).unwrap();
            settings["packages"] = json!(["npm:other-extension", REQUIRED_PI_EXTENSION_PACKAGE]);
            let migrated: serde_json::Value =
                serde_json::from_slice(&std::fs::read(&path).unwrap()).unwrap();
            assert_eq!(migrated, settings);
            let original = std::fs::read(&path).unwrap();
            ensure_pi_settings_defaults(dir.path()).unwrap();
            assert_eq!(std::fs::read(&path).unwrap(), original);
        }
    }

    #[test]
    fn pi_subagents_pin_registers_fresh_desktop_profiles() {
        let mut settings = json!({"theme":"dark", "packages":["npm:other-extension"]});
        assert!(normalize_required_pi_extension_setting(&mut settings).unwrap());
        assert_eq!(
            settings["packages"],
            json!(["npm:other-extension", REQUIRED_PI_EXTENSION_PACKAGE])
        );
        assert_eq!(settings["theme"], "dark");
        assert!(!normalize_required_pi_extension_setting(&mut settings).unwrap());
    }

    #[test]
    fn pi_package_manager_repairs_only_missing_managed_bun() {
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("settings.json");
        let current_bun = dir
            .path()
            .join(if cfg!(windows) { "bun.exe" } else { "bun" });
        std::fs::write(&current_bun, b"").unwrap();
        let stale_bun =
            dir.path()
                .join("old-install")
                .join(if cfg!(windows) { "bun.exe" } else { "bun" });
        std::fs::write(
            &path,
            serde_json::to_vec(&json!({
                "theme": "dark",
                "packages": ["npm:other-extension", REQUIRED_PI_EXTENSION_PACKAGE],
                "compaction": {"enabled": false},
                "npmCommand": [stale_bun]
            }))
            .unwrap(),
        )
        .unwrap();

        ensure_pi_package_manager_settings(dir.path(), current_bun.to_str().unwrap()).unwrap();
        let repaired: serde_json::Value =
            serde_json::from_slice(&std::fs::read(&path).unwrap()).unwrap();
        assert_eq!(repaired["npmCommand"], json!([current_bun]));
        assert_eq!(repaired["theme"], "dark");
        assert_eq!(repaired["packages"][0], "npm:other-extension");
        assert_eq!(repaired["compaction"], json!({"enabled": false}));

        let persisted = std::fs::read(&path).unwrap();
        ensure_pi_package_manager_settings(dir.path(), current_bun.to_str().unwrap()).unwrap();
        assert_eq!(std::fs::read(&path).unwrap(), persisted);
    }

    #[test]
    fn pi_package_manager_preserves_custom_and_argument_commands() {
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("settings.json");
        let current_bun = dir
            .path()
            .join(if cfg!(windows) { "bun.exe" } else { "bun" });
        std::fs::write(&current_bun, b"").unwrap();
        let missing_bun =
            dir.path()
                .join("missing")
                .join(if cfg!(windows) { "bun.exe" } else { "bun" });
        for command in [
            json!(["npm"]),
            json!(["pnpm"]),
            json!([dir.path().join("package-wrapper.exe")]),
            json!([missing_bun, "--registry", "https://registry.example"]),
        ] {
            let original = json!({"npmCommand": command, "unrelated": {"keep": true}});
            std::fs::write(&path, serde_json::to_vec(&original).unwrap()).unwrap();
            ensure_pi_package_manager_settings(dir.path(), current_bun.to_str().unwrap()).unwrap();
            let preserved: serde_json::Value =
                serde_json::from_slice(&std::fs::read(&path).unwrap()).unwrap();
            assert_eq!(preserved, original);
        }
    }

    #[test]
    fn pi_package_manager_initializes_fresh_config_and_persists_restart() {
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("settings.json");
        let current_bun = dir
            .path()
            .join(if cfg!(windows) { "bun.exe" } else { "bun" });
        std::fs::write(&current_bun, b"").unwrap();

        ensure_pi_package_manager_settings(dir.path(), current_bun.to_str().unwrap()).unwrap();
        let first = std::fs::read(&path).unwrap();
        assert_eq!(
            serde_json::from_slice::<serde_json::Value>(&first).unwrap()["npmCommand"],
            json!([current_bun])
        );
        ensure_pi_package_manager_settings(dir.path(), current_bun.to_str().unwrap()).unwrap();
        assert_eq!(std::fs::read(&path).unwrap(), first);
    }

    #[test]
    fn pi_compaction_default_initializes_fresh_config() {
        let dir = tempfile::tempdir().unwrap();
        ensure_pi_settings_defaults(dir.path()).unwrap();
        let settings: serde_json::Value =
            serde_json::from_slice(&std::fs::read(dir.path().join("settings.json")).unwrap())
                .unwrap();
        assert_eq!(settings, json!({"compaction":{"keepRecentTokens":8192}}));
    }

    /// First-run seed copies config + screenpipe-owned sessions from the
    /// global `~/.pi/agent`, strips `packages` from settings.json, and never
    /// touches the global dir. A second call is a no-op via the marker.
    #[test]
    fn seed_from_global_copies_config_and_screenpipe_sessions() {
        let tmp = tempfile::tempdir().expect("tempdir");
        let global = tmp.path().join("global");
        let dest = tmp.path().join("isolated");
        let data_dir = tmp.path().join("home").join(".screenpipe");

        std::fs::create_dir_all(&global).unwrap();
        std::fs::write(
            global.join("models.json"),
            r#"{"providers":{"ollama":{"baseUrl":"http://homelab:11434/v1"}}}"#,
        )
        .unwrap();
        std::fs::write(global.join("auth.json"), r#"{"screenpipe":"tok"}"#).unwrap();
        std::fs::write(
            global.join("settings.json"),
            // The user's personal pi defaults must NOT leak into screenpipe's
            // config; run-affecting settings (theme, thinking, …) must.
            r#"{"theme":"dark","packages":["npm:pi-web-access"],"defaultProvider":"anthropic","defaultModel":"claude-opus-4-8"}"#,
        )
        .unwrap();

        // Session dirs: one for a screenpipe cwd (copied), one for an
        // unrelated project (left behind). Encoding mirrors pi's
        // session-manager: leading separator stripped, [/\:] → '-'.
        let encoded = data_dir
            .to_string_lossy()
            .trim_start_matches(['/', '\\'])
            .replace(['/', '\\', ':'], "-");
        let ours = global
            .join("sessions")
            .join(format!("--{}-pi-chat--", encoded));
        let theirs = global.join("sessions").join("--Users-x-other-project--");
        std::fs::create_dir_all(&ours).unwrap();
        std::fs::write(ours.join("s1.jsonl"), "{}").unwrap();
        std::fs::create_dir_all(&theirs).unwrap();
        std::fs::write(theirs.join("s2.jsonl"), "{}").unwrap();

        assert!(seed_from_global(&global, &dest, &data_dir));

        // Config copied; settings stripped of `packages`.
        let models = std::fs::read_to_string(dest.join("models.json")).unwrap();
        assert!(models.contains("homelab"));
        assert!(dest.join("auth.json").exists());
        let settings: serde_json::Value =
            serde_json::from_str(&std::fs::read_to_string(dest.join("settings.json")).unwrap())
                .unwrap();
        assert_eq!(settings["theme"], "dark");
        assert!(settings.get("packages").is_none());
        // Personal defaults replaced by screenpipe's safe fallback: a future
        // flagless spawn must never silently run on the user's BYOK provider.
        assert_eq!(settings["defaultProvider"], "screenpipe");
        assert_eq!(settings["defaultModel"], "auto");

        // Only the screenpipe-owned session dir came over.
        assert!(dest
            .join("sessions")
            .join(format!("--{}-pi-chat--", encoded))
            .join("s1.jsonl")
            .exists());
        assert!(!dest
            .join("sessions")
            .join("--Users-x-other-project--")
            .exists());

        // Marker written; global untouched; rerun is a no-op even if the
        // global gains new files afterwards.
        assert!(dest.join(PI_MIGRATION_MARKER).exists());
        assert!(global.join("settings.json").exists());
        std::fs::write(global.join("trust.json"), "{}").unwrap();
        assert!(seed_from_global(&global, &dest, &data_dir));
        assert!(!dest.join("trust.json").exists());
    }

    /// No global pi install: the dest dir is created and marked seeded
    /// without copying anything (fresh-user path). Pointing the escape
    /// hatch at the global dir itself must never self-copy.
    #[test]
    fn seed_from_global_handles_missing_global_and_self_target() {
        let tmp = tempfile::tempdir().expect("tempdir");
        let global = tmp.path().join("no-such-global");
        let dest = tmp.path().join("isolated");
        let data_dir = tmp.path().join(".screenpipe");

        assert!(seed_from_global(&global, &dest, &data_dir));
        assert!(dest.join(PI_MIGRATION_MARKER).exists());

        // dest == global (SCREENPIPE_PI_AGENT_DIR=~/.pi/agent escape hatch):
        // marked seeded, nothing else happens.
        let shared = tmp.path().join("shared");
        std::fs::create_dir_all(&shared).unwrap();
        std::fs::write(shared.join("models.json"), "{}").unwrap();
        assert!(seed_from_global(&shared, &shared, &data_dir));
        assert!(shared.join(PI_MIGRATION_MARKER).exists());
    }

    /// A fresh (non-stale) lock from a concurrent seeder makes the call
    /// back off without seeding; the marker stays absent so a later call
    /// retries.
    #[test]
    fn seed_from_global_backs_off_on_active_lock() {
        let tmp = tempfile::tempdir().expect("tempdir");
        let global = tmp.path().join("global");
        let dest = tmp.path().join("isolated");
        std::fs::create_dir_all(&global).unwrap();
        std::fs::write(global.join("models.json"), "{}").unwrap();
        std::fs::create_dir_all(&dest).unwrap();
        std::fs::write(dest.join(".migration.lock"), "").unwrap();

        assert!(!seed_from_global(&global, &dest, tmp.path()));
        assert!(!dest.join("models.json").exists());
        assert!(!dest.join(PI_MIGRATION_MARKER).exists());
    }

    #[test]
    fn custom_provider_compat_repairs_ai_genesis_and_overrides_sdk_user_agent() {
        for base_url in ["https://ai.ai-genesis.app", "https://api.ai-genesis.app/"] {
            let mut provider = json!({"baseUrl": base_url});
            apply_custom_provider_compat(&mut provider);

            assert_eq!(
                provider["baseUrl"],
                format!("{}/v1", base_url.trim_end_matches('/'))
            );
            assert_eq!(provider["headers"]["User-Agent"], "screenpipe");
        }
    }

    #[test]
    fn custom_provider_compat_disables_store_for_gemini_openai_endpoint() {
        let mut provider = json!({
            "baseUrl": "https://generativelanguage.googleapis.com/v1beta/openai/",
            "models": [
                {
                    "id": "gemini-3.1-flash-lite",
                    "compat": {"maxTokensField": "max_tokens"}
                },
                {"id": "gemini-3.6-flash"}
            ]
        });
        apply_custom_provider_compat(&mut provider);

        assert_eq!(provider["models"][0]["compat"]["supportsStore"], false);
        assert_eq!(
            provider["models"][0]["compat"]["maxTokensField"],
            "max_tokens"
        );
        assert_eq!(provider["models"][1]["compat"]["supportsStore"], false);
        assert_eq!(provider["headers"]["User-Agent"], "screenpipe");
    }

    #[test]
    fn custom_provider_compat_preserves_generic_urls_and_explicit_user_agents() {
        let mut provider = json!({
            "baseUrl": "https://proxy.example.com/openai/",
            "headers": {"user-agent": "my-client", "x-tenant": "tenant-1"},
            "models": [{"id": "my-model"}]
        });
        apply_custom_provider_compat(&mut provider);

        assert_eq!(provider["baseUrl"], "https://proxy.example.com/openai/");
        assert_eq!(provider["headers"]["user-agent"], "my-client");
        assert_eq!(provider["headers"]["x-tenant"], "tenant-1");
        assert_eq!(provider["headers"].as_object().unwrap().len(), 2);
        assert!(provider["models"][0].get("compat").is_none());
    }

    #[tokio::test]
    async fn test_ensure_pi_config_adds_ollama_provider() {
        // Redirect to a temp dir. Without this the test both reads and WRITES
        // the developer's real `~/.screenpipe/pi-chat/.pi/models.json`, so it
        // mutates live config on every `cargo test -p screenpipe-core` and then
        // fails for anyone who already has an ollama model configured (the
        // `models.len() == 1` assertion below sees their models, not ours).
        // This is the only test in the module that touches the pi config dir,
        // so overriding the process env here cannot disturb its neighbours.
        let temp = tempfile::tempdir().expect("tempdir");
        // Drop the migration marker in first: `pi_config_dir` seeds any
        // unmarked dir from the global `~/.pi/agent`, which would copy the
        // developer's own ollama models straight back in.
        std::fs::write(temp.path().join(PI_MIGRATION_MARKER), "").expect("seed marker");
        std::env::set_var("SCREENPIPE_PI_AGENT_DIR", temp.path());

        // Call ensure_pi_config with ollama provider info
        PiExecutor::ensure_pi_config(
            Some("ollama"),
            Some("qwen3:8b"),
            Some("http://localhost:11434/v1"),
        )
        .await
        .expect("ensure_pi_config should succeed");

        // Read models.json and verify ollama provider was added
        let config_dir = get_pi_config_dir().unwrap();
        let models_path = config_dir.join("models.json");
        let content = std::fs::read_to_string(&models_path).unwrap();
        let config: serde_json::Value = serde_json::from_str(&content).unwrap();

        let providers = config.get("providers").unwrap().as_object().unwrap();

        // Ollama provider must be present
        assert!(providers.contains_key("ollama"), "missing ollama provider");

        let ollama = &providers["ollama"];
        assert_eq!(
            ollama.get("baseUrl").unwrap().as_str().unwrap(),
            "http://localhost:11434/v1"
        );

        let models = ollama.get("models").unwrap().as_array().unwrap();
        assert_eq!(models.len(), 1);
        assert_eq!(models[0].get("id").unwrap().as_str().unwrap(), "qwen3:8b");

        std::env::remove_var("SCREENPIPE_PI_AGENT_DIR");
    }
}
