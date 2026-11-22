// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

//! Shared workflow task identity and admission policy. The gateway owns balances,
//! allowance thresholds and charging; desktop never invents a second credit ledger.
use serde_json::Value;
use std::path::Path;

// 本地版恒开：无远端 flag 门禁，默认即允许 Workflows。
// 保留 setter 供桌面后台发现流程显式确认，便于测试与灰度切换。
static ROLLOUT_ENABLED: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(true);
pub fn set_rollout_enabled(enabled: bool) {
    ROLLOUT_ENABLED.store(enabled, std::sync::atomic::Ordering::SeqCst);
}
pub fn rollout_enabled() -> bool {
    ROLLOUT_ENABLED.load(std::sync::atomic::Ordering::SeqCst)
}
pub const TASKS: [&str; 5] = [
    "workflow-activity",
    "workflow-patterns",
    "workflow-procedures",
    "workflow-timing",
    "workflow-discovery",
];
pub fn stage(name: &str) -> Option<usize> {
    TASKS.iter().position(|n| *n == name)
}
pub fn task_at(path: &Path) -> Option<&str> {
    path.file_name().and_then(|n| n.to_str()).filter(|n| {
        (stage(n).is_some() || super::workspace::is_task(n)) && path.join("pipe.md").is_file()
    })
}

/// Check durable inputs before starting a model session. Missing inputs and
/// already-consumed revisions do not spend tokens or launch a second runner.
pub async fn has_pending_input(path: &Path) -> anyhow::Result<bool> {
    let Some(task) = task_at(path) else {
        return Ok(true);
    };
    let value = read_input(path, task).await?;
    if let Some(reason) = value["blockedReason"].as_str() {
        anyhow::bail!("workflow_dependency_paused: {reason}");
    }
    value["ready"]
        .as_bool()
        .ok_or_else(|| anyhow::anyhow!("Workflow input status unavailable"))
}

async fn read_input(path: &Path, task: &str) -> anyhow::Result<Value> {
    let permissions: Value =
        serde_json::from_slice(&std::fs::read(path.join(".screenpipe-permissions.json"))?)?;
    let base = permissions["api_base"]
        .as_str()
        .ok_or_else(|| anyhow::anyhow!("Recorder address unavailable"))?;
    let url = reqwest::Url::parse(base)?;
    if url.scheme() != "http"
        || !matches!(url.host_str(), Some("127.0.0.1" | "localhost" | "[::1]"))
    {
        anyhow::bail!("Workflow requires its local recorder");
    }
    let endpoint = if super::workspace::is_task(task) {
        "workspace"
    } else {
        "pipeline"
    };
    let response = reqwest::Client::new()
        .get(format!("{base}/workflows/{endpoint}?task={task}"))
        .bearer_auth(permissions["pipe_token"].as_str().unwrap_or_default())
        .timeout(std::time::Duration::from_secs(15))
        .send()
        .await?
        .error_for_status()?;
    Ok(response.json().await?)
}

/// Task completion is a durable write, not an assistant's claim that it saved.
/// Uses persisted revisions only; all investigation stays in the normal agent.
#[derive(Clone, Copy)]
pub struct SaveState {
    revision: u64,
    input_revision: u64,
    applied_input_revision: u64,
}

pub async fn save_state(path: &Path) -> anyhow::Result<Option<SaveState>> {
    let Some(task) = task_at(path) else {
        return Ok(None);
    };
    let value = read_input(path, task).await?;
    let (revision, applied) = if super::workspace::is_task(task) {
        (value["receiptRevision"].as_u64().unwrap_or(0), 0)
    } else if task == TASKS[4] {
        (
            value["catalogRevision"]
                .as_u64()
                .ok_or_else(|| anyhow::anyhow!("Catalog revision unavailable"))?,
            value["catalogPipelineRevision"].as_u64().unwrap_or(0),
        )
    } else {
        (
            value["previous"]["revision"].as_u64().unwrap_or(0),
            value["previous"]["inputRevision"].as_u64().unwrap_or(0),
        )
    };
    Ok(Some(SaveState {
        revision,
        input_revision: value["inputRevision"].as_u64().unwrap_or(0),
        applied_input_revision: applied,
    }))
}

pub async fn verify_saved(path: &Path, before: Option<SaveState>) -> anyhow::Result<()> {
    if let Some(before) = before {
        if !save_state(path).await?.is_some_and(|after| {
            after.revision > before.revision
                && after.applied_input_revision >= before.input_revision
        }) {
            anyhow::bail!("missing_output: The task finished without saving a workflow update.");
        }
    }
    Ok(())
}


#[cfg(test)]
mod tests {
    use serde_json::json;

    #[test]
    fn rollout_defaults_to_enabled_in_local_edition() {
        assert!(super::rollout_enabled());
        super::set_rollout_enabled(false);
        assert!(!super::rollout_enabled());
        super::set_rollout_enabled(true);
        assert!(super::rollout_enabled());
    }
    use super::*;
    #[tokio::test]
    async fn unchanged_input_is_left_to_the_agent() {
        use wiremock::{
            matchers::{body_partial_json, method, path},
            Mock, MockServer, ResponseTemplate,
        };
        let server = MockServer::start().await;
        let root = tempfile::tempdir().unwrap();
        let task = root.path().join(TASKS[1]);
        std::fs::create_dir(&task).unwrap();
        std::fs::write(task.join("pipe.md"), "fixture").unwrap();
        std::fs::write(
            task.join(".screenpipe-permissions.json"),
            serde_json::to_vec(&json!({"api_base":server.uri(),"pipe_token":"fixture"})).unwrap(),
        )
        .unwrap();
        Mock::given(method("GET")).and(path("/workflows/pipeline"))
            .respond_with(ResponseTemplate::new(200).set_body_json(json!({"ready":true,"revision":8,"inputRevision":8,"checkedThrough":"2026-09-15T00:00:00Z","input":{"unchanged":true,"coverage":[]},"previous":{"items":[{"id":"kept"}]}})))
            .mount(&server).await;
        Mock::given(method("POST"))
            .and(path("/workflows/pipeline"))
            .and(body_partial_json(
                json!({"expected_revision":8,"input_revision":8,"items":[{"id":"kept"}]}),
            ))
            .respond_with(
                ResponseTemplate::new(200)
                    .set_body_json(json!({"revision":9,"checkedThrough":"2026-09-15T00:00:00Z"})),
            )
            .expect(0)
            .mount(&server)
            .await;
        assert!(has_pending_input(&task).await.unwrap());
        assert!(verify_saved(
            &task,
            Some(SaveState {
                revision: 0,
                input_revision: 8,
                applied_input_revision: 0
            })
        )
        .await
        .is_err());
    }
    #[tokio::test]
    async fn completion_requires_consuming_the_input_not_an_unrelated_catalog_edit() {
        use wiremock::{matchers::method, Mock, MockServer, ResponseTemplate};
        let server = MockServer::start().await;
        let root = tempfile::tempdir().unwrap();
        let task = root.path().join(TASKS[4]);
        std::fs::create_dir(&task).unwrap();
        std::fs::write(task.join("pipe.md"), "fixture").unwrap();
        std::fs::write(
            task.join(".screenpipe-permissions.json"),
            serde_json::to_vec(&json!({"api_base":server.uri(),"pipe_token":"fixture"})).unwrap(),
        )
        .unwrap();
        for (revision, applied, success) in [(4, 2, false), (5, 2, false), (5, 3, true)] {
            server.reset().await;
            Mock::given(method("GET")).respond_with(ResponseTemplate::new(200)
                .set_body_json(json!({"catalogRevision":revision,"catalogPipelineRevision":applied,"inputRevision":3})))
                .mount(&server).await;
            assert_eq!(
                verify_saved(
                    &task,
                    Some(SaveState {
                        revision: 4,
                        input_revision: 3,
                        applied_input_revision: 2
                    })
                )
                .await
                .is_ok(),
                success
            );
        }
        server.reset().await;
        Mock::given(method("GET"))
            .respond_with(ResponseTemplate::new(503))
            .mount(&server)
            .await;
        assert!(verify_saved(
            &task,
            Some(SaveState {
                revision: 4,
                input_revision: 3,
                applied_input_revision: 2
            })
        )
        .await
        .is_err());
        assert!(verify_saved(root.path(), None).await.is_ok());
    }

    #[tokio::test]
    async fn requested_review_does_not_skip_the_agent() {
        use wiremock::{matchers::method, Mock, MockServer, ResponseTemplate};
        let server = MockServer::start().await;
        let root = tempfile::tempdir().unwrap();
        let task = root.path().join(TASKS[4]);
        std::fs::create_dir(&task).unwrap();
        std::fs::write(task.join("pipe.md"), "fixture").unwrap();
        std::fs::write(
            task.join(".screenpipe-permissions.json"),
            serde_json::to_vec(&json!({"api_base":server.uri(),"pipe_token":"fixture"})).unwrap(),
        )
        .unwrap();
        Mock::given(method("GET"))
            .respond_with(ResponseTemplate::new(200).set_body_json(
                json!({"ready":true,"reviewRequested":true,"input":{"unchanged":true}}),
            ))
            .mount(&server)
            .await;
        assert!(has_pending_input(&task).await.unwrap());
        assert_eq!(server.received_requests().await.unwrap().len(), 1);
    }
}
