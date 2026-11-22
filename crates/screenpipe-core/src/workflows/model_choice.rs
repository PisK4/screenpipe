// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

//! One persisted choice for interactive and scheduled Workflows AI.
use crate::pipes::{resolve_exact_agent, ResolvedAgent};
use anyhow::{bail, Context, Result};
use std::path::Path;

// Retained for recognizing legacy saved selections, never offered for new runs.
pub const PRIVATE_MODEL: &str = "glm-5.3-flash-reap50-iq3m";
pub fn selected_provider() -> Result<ResolvedAgent> {
    read_provider(&crate::paths::default_screenpipe_data_dir())
}
pub fn read_mode(base: &Path) -> Result<String> {
    let text = match std::fs::read_to_string(base.join("workflows-model.json")) {
        Ok(text) => text,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => {
            "{\"mode\":\"intelligent\"}".into()
        }
        Err(error) => return Err(error.into()),
    };
    let value: serde_json::Value = serde_json::from_str(&text)?;
    value["mode"].as_str().map(str::to_owned)
        .context("The saved Workflows AI choice is invalid. Choose an AI agent again.")
}

fn read_provider(base: &Path) -> Result<ResolvedAgent> {
    let mode = read_mode(base)?;
    let model = match mode.as_str() {
        "intelligent" => "auto",
        "private" => bail!("model_retired: Private AI is no longer available. Choose another AI model. No request was sent to another provider."),
        mode if mode.starts_with("agent:") && !mode[6..].trim().is_empty() => {
            let agent = resolve_exact_agent(&base.join("pipes"), &mode[6..])
                .context("Your Workflows AI agent is unavailable. Choose an AI agent again.")?;
            if agent.model.trim().is_empty()
                || !matches!(
                    agent.provider.as_deref(),
                    Some(
                        "screenpipe"
                            | "openai"
                            | "openai-chatgpt"
                            | "anthropic"
                            | "custom"
                            | "ollama"
                    )
                )
            {
                bail!("Your Workflows AI agent is unsupported. Choose an AI agent again.");
            }
            if agent.provider.as_deref() == Some("screenpipe")
                && matches!(agent.model.to_ascii_lowercase().as_str(), "glm-5.3-flash-reap50-iq3m" | "gemma4-e4b" | "gemma4-e2b")
            {
                bail!("model_retired: This confidential AI agent is retired. Choose another AI agent.");
            }
            return Ok(agent);
        }
        _ => bail!("The saved Workflows AI choice is invalid. Choose an AI agent again."),
    };
    Ok(ResolvedAgent {
        model: model.into(),
        provider: Some("screenpipe".into()),
        url: None,
        api_key: None,
        prompt: None,
        executor: None,
        executor_config: None,
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn preserves_private_selection_and_rejects_corrupt_preferences() {
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("workflows-model.json");
        assert_eq!(read_provider(dir.path()).unwrap().model, "auto");
        std::fs::write(&path, r#"{"mode":"private"}"#).unwrap();
        assert!(read_provider(dir.path())
            .err()
            .unwrap()
            .to_string()
            .contains("no longer available"));
        for invalid in [
            "{",
            r#"{"mode":"custom"}"#,
            r#"{"mode":"agent:"}"#,
            r#"{"mode":"preset:default"}"#,
            "null",
        ] {
            std::fs::write(&path, invalid).unwrap();
            assert!(read_provider(dir.path()).is_err());
        }
    }
    #[test]
    fn resolves_exact_current_agent_and_never_falls_back_to_cloud() {
        let dir = tempfile::tempdir().unwrap();
        std::fs::write(
            dir.path().join("workflows-model.json"),
            r#"{"mode":"agent:default"}"#,
        )
        .unwrap();
        let store = dir.path().join("store.bin");
        std::fs::write(&store, r#"{"settings":{"aiAgents":[
            {"id":"chat","provider":"screenpipe-cloud","model":"auto","defaultAgent":true},
            {"id":"default","provider":"custom","model":"my-model","url":"http://localhost:1234/v1","apiKey":"fixture-key"}
        ]}}"#).unwrap();
        let agent = read_provider(dir.path()).unwrap();
        assert_eq!(agent.model, "my-model");
        assert_eq!(agent.provider.as_deref(), Some("custom"));
        assert_eq!(agent.url.as_deref(), Some("http://localhost:1234/v1"));
        assert_eq!(agent.api_key.as_deref(), Some("fixture-key"));
        std::fs::write(&store, r#"{"settings":{"aiAgents":[]}}"#).unwrap();
        assert!(read_provider(dir.path()).is_err());
        std::fs::remove_file(&store).unwrap();
        std::fs::write(
            dir.path().join("workflows-model.json"),
            r#"{"mode":"agent:chat"}"#,
        )
        .unwrap();
        assert!(read_provider(dir.path()).is_err());
        assert!(
            !store.exists(),
            "exact selection must not recreate cloud agents"
        );
    }
}
