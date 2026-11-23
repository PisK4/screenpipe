// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com
use base64::Engine;
use once_cell::sync::Lazy;
use screenpipe_core::workflow_video::{self, Scene};
use std::{collections::HashSet, sync::Mutex};
use tauri::{Emitter, Manager};
use tokio::sync::watch;

static ACTIVE: Lazy<Mutex<Option<(String, watch::Sender<bool>)>>> = Lazy::new(|| Mutex::new(None));
static PREVIEWS: Lazy<Mutex<HashSet<String>>> = Lazy::new(|| Mutex::new(HashSet::new()));

#[derive(serde::Deserialize, specta::Type)]
pub struct WorkflowVideoScene {
    title: String,
    narration: String,
    image: Option<String>,
    #[serde(default = "normal_pace")]
    pace: f64,
    focus: Option<WorkflowVideoFocus>,
}

fn normal_pace() -> f64 {
    1.0
}
#[derive(serde::Deserialize, specta::Type)]
pub struct WorkflowVideoFocus {
    x: f64,
    y: f64,
    zoom: f64,
}

#[derive(serde::Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct WorkflowVideoResult {
    path: String,
    captions_path: String,
}

struct ActiveJob;
impl Drop for ActiveJob {
    fn drop(&mut self) {
        *ACTIVE.lock().unwrap_or_else(|e| e.into_inner()) = None;
    }
}

#[tauri::command]
#[specta::specta]
pub async fn cancel_workflow_video(id: String) -> Result<(), String> {
    if let Some((active, cancel)) = ACTIVE
        .lock()
        .map_err(|_| "Video state unavailable")?
        .as_ref()
    {
        if *active == id {
            let _ = cancel.send(true);
        }
    }
    Ok(())
}

#[tauri::command]
#[specta::specta]
pub async fn create_workflow_video(
    app: tauri::AppHandle,
    id: String,
    scenes: Vec<WorkflowVideoScene>,
) -> Result<WorkflowVideoResult, String> {
    uuid::Uuid::parse_str(&id).map_err(|_| "Invalid video request")?;
    let (cancel, receiver) = watch::channel(false);
    {
        let mut active = ACTIVE.lock().map_err(|_| "Video state unavailable")?;
        if active.is_some() {
            return Err(
                "Another video is being created. Wait for it to finish or stop it first.".into(),
            );
        }
        *active = Some((id.clone(), cancel));
    }
    let _active = ActiveJob;
    let result = async {
        let binary = screenpipe_core::ffmpeg::find_ffmpeg_path().ok_or("Screenpipe's video tools are unavailable. Restart the app and try again.")?;
        let root = app.path().app_data_dir().map_err(|_| "Could not find local app storage")?.join("workflow-videos");
        std::fs::create_dir_all(&root).map_err(|_| "Could not create local video storage")?;
        // Crash leftovers are owned by this feature. Keep current previews; prune
        // abandoned outputs after a day and bound the preview cache.
        let mut cached_bytes = 0;
        for entry in std::fs::read_dir(&root).map_err(|_| "Could not read video storage")?.flatten() {
            let name = entry.file_name().to_string_lossy().into_owned();
            if name.starts_with(".render-") { let _ = std::fs::remove_dir_all(entry.path()); }
            else if uuid::Uuid::parse_str(&name).is_ok() {
                let abandoned = !PREVIEWS.lock().map_err(|_| "Video state unavailable")?.contains(&name)
                    && entry.metadata().ok().and_then(|m| m.modified().ok()).and_then(|t| t.elapsed().ok()).is_some_and(|age| age.as_secs() > 86400);
                if abandoned { let _ = std::fs::remove_dir_all(entry.path()); }
                cached_bytes += std::fs::metadata(entry.path().join("video.mp4")).map(|m| m.len()).unwrap_or(0);
            }
        }
        if cached_bytes > 700 * 1024 * 1024 { return Err("Video preview storage is full. Download and close other video previews before creating another.".into()); }
        let temporary = tempfile::Builder::new().prefix(".render-").tempdir_in(&root).map_err(|_| "Could not prepare video storage")?;
        let mut input = Vec::new();
        let mut image_bytes = 0;
        if scenes.len() > 50 { return Err("This SOP has too many sections for one video.".to_owned()); }
        for (i, scene) in scenes.into_iter().enumerate() {
            let image = if let Some(data) = scene.image {
                if data.len() > 16 * 1024 * 1024 { return Err("A screenshot is too large for video export.".into()); }
                let (prefix, encoded) = data.split_once(',').ok_or("A screenshot could not be read.")?;
                if !["data:image/png;base64", "data:image/jpeg;base64", "data:image/webp;base64"].contains(&prefix) { return Err("Unsupported screenshot format.".into()); }
                let bytes = base64::engine::general_purpose::STANDARD.decode(encoded).map_err(|_| "A screenshot could not be read.")?;
                image_bytes += bytes.len();
                if image_bytes > 80 * 1024 * 1024 { return Err("The screenshots exceed the video export limit.".into()); }
                let path = temporary.path().join(format!("source-{i}.image"));
                std::fs::write(&path, bytes).map_err(|_| "Could not prepare a screenshot")?;
                Some(path)
            } else { None };
            input.push(Scene { title: scene.title, narration: scene.narration, image, pace: scene.pace, focus: scene.focus.map(|f| workflow_video::Focus { x: f.x, y: f.y, zoom: f.zoom }) });
        }
        let event = format!("workflow-video-{id}");
        // Announce registration before rendering so cancellation cannot race command startup.
        let _ = app.emit(&event, "Preparing video");
        workflow_video::render(&input, temporary.path(), &binary, receiver, |index, total, phase| {
            let _ = app.emit(&event, format!("{phase} {index} of {total}"));
        }).await.map_err(|e| e.to_string())?;
        let destination = root.join(&id);
        std::fs::create_dir(&destination).map_err(|_| "Could not save the video")?;
        for file in ["video.mp4", "captions.vtt"] {
            if std::fs::rename(temporary.path().join(file), destination.join(file)).is_err() {
                let _ = std::fs::remove_dir_all(&destination);
                return Err("Could not save the video. Check available disk space.".into());
            }
        }
        PREVIEWS.lock().map_err(|_| "Video state unavailable")?.insert(id);
        Ok(WorkflowVideoResult { path: destination.join("video.mp4").to_string_lossy().into_owned(), captions_path: destination.join("captions.vtt").to_string_lossy().into_owned() })
    }.await;
    result
}

/// Outputs remain available while reviewing. Explicit discard bounds permanent local storage.
#[tauri::command]
#[specta::specta]
pub async fn discard_workflow_video(app: tauri::AppHandle, id: String) -> Result<(), String> {
    let id = uuid::Uuid::parse_str(&id)
        .map_err(|_| "Invalid video")?
        .to_string();
    let root = app
        .path()
        .app_data_dir()
        .map_err(|_| "Could not find video storage")?
        .join("workflow-videos")
        .join(&id);
    if root.exists() {
        std::fs::remove_dir_all(root).map_err(|_| "Could not remove the video")?;
    }
    PREVIEWS
        .lock()
        .map_err(|_| "Video state unavailable")?
        .remove(&id);
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn workflow_video_rejects_oversized_and_empty_plans() {
        assert!(workflow_video::validate(&[]).is_err());
        assert!(workflow_video::validate(&[Scene {
            title: "Test".into(),
            narration: "a".repeat(18001),
            image: None,
            pace: 1.0,
            focus: None
        }])
        .is_err());
    }

    #[test]
    fn workflow_video_rejects_invalid_focus_and_pace() {
        let scene = Scene {
            title: "Read".into(),
            narration: "Read the result".into(),
            image: None,
            pace: 1.0,
            focus: None,
        };
        for pace in [f64::NAN, 0.0, 0.84, 1.26] {
            assert!(workflow_video::validate(&[Scene {
                pace,
                ..scene.clone()
            }])
            .is_err());
        }
        assert!(workflow_video::validate(&[Scene {
            focus: Some(workflow_video::Focus {
                x: 0.5,
                y: 0.5,
                zoom: 1.2
            }),
            ..scene
        }])
        .is_err());
    }

    #[tokio::test]
    async fn workflow_video_renderer_captions_and_cancel() {
        let Some(binary) = screenpipe_core::ffmpeg::find_ffmpeg_path() else {
            panic!("Run video tests through test:tauri, which provisions the bundled renderer");
        };
        let temporary = tempfile::tempdir().unwrap();
        let scene = Scene {
            title: "Reviewer's [brief]: 100% {checked}".into(),
            narration: "Read the instructions and confirm the result.".into(),
            image: None,
            pace: 1.0,
            focus: None,
        };
        let (_sender, receiver) = watch::channel(false);
        workflow_video::render(&[scene.clone()], temporary.path(), &binary, receiver, |_, _, _| {})
            .await
            .unwrap();
        assert!(
            std::fs::metadata(temporary.path().join("video.mp4"))
                .unwrap()
                .len()
                > 1000
        );
        let captions = std::fs::read_to_string(temporary.path().join("captions.vtt")).unwrap();
        assert!(captions.contains(&scene.narration));
        // 语音合成已退役：产物是无音轨视频，字幕轨道仍默认启用。
        let info = std::process::Command::new(&binary)
            .args(["-hide_banner", "-i"])
            .arg(temporary.path().join("video.mp4"))
            .output()
            .unwrap();
        let info = String::from_utf8_lossy(&info.stderr);
        assert!(
            info.lines().any(|line| line.contains("Subtitle:") && line.contains("(default)")),
            "Exported captions must be enabled by default: {info}"
        );
        assert!(
            !info.lines().any(|line| line.contains("Audio:")),
            "Retired TTS must leave no audio track: {info}"
        );

        // Cancel must interrupt promptly.
        let (sender, receiver) = watch::channel(false);
        sender.send(true).unwrap();
        let error = workflow_video::render(&[scene], temporary.path(), &binary, receiver, |_, _, _| {})
            .await
            .unwrap_err();
        assert!(error.to_string().contains("stopped"));
    }

    #[tokio::test]
    async fn workflow_video_cancel_does_not_stop_another_job() {
        let (sender, receiver) = watch::channel(false);
        *ACTIVE.lock().unwrap() = Some(("owned-job".into(), sender));
        cancel_workflow_video("other-job".into()).await.unwrap();
        assert!(!*receiver.borrow());
        cancel_workflow_video("owned-job".into()).await.unwrap();
        assert!(*receiver.borrow());
        *ACTIVE.lock().unwrap() = None;
    }
}
