// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com
//! Local SOP walkthrough rendering: screenshots, captions and assembly.
//! Narration is caption-only (no speech synthesis; hosted TTS retired).
//! Callers own the temporary directory and delete it on success, failure or cancellation.
use crate::ffmpeg::ffmpeg_cmd_async;
use anyhow::{bail, Context, Result};
use std::{
    path::{Path, PathBuf},
    process::Stdio,
    time::Duration,
};
use tokio::{fs, process::Command, sync::watch};

#[derive(Clone, serde::Deserialize)]
pub struct Focus {
    pub x: f64,
    pub y: f64,
    pub zoom: f64,
}
fn normal_pace() -> f64 {
    1.0
}
#[derive(Clone, serde::Deserialize)]
pub struct Scene {
    pub title: String,
    pub narration: String,
    pub image: Option<PathBuf>,
    #[serde(default = "normal_pace")]
    pub pace: f64,
    #[serde(default)]
    pub focus: Option<Focus>,
}

pub fn validate(scenes: &[Scene]) -> Result<()> {
    if scenes.is_empty() || scenes.len() > 50 {
        bail!("Use between 1 and 50 video sections.");
    }
    if scenes.iter().any(|s| {
        !s.pace.is_finite()
            || !(0.85..=1.25).contains(&s.pace)
            || s.focus.as_ref().is_some_and(|f| {
                ![f.x, f.y, f.zoom].iter().all(|v| v.is_finite())
                    || !(0.0..=1.0).contains(&f.x)
                    || !(0.0..=1.0).contains(&f.y)
                    || !(1.0..=1.6).contains(&f.zoom)
                    || s.image.is_none()
            })
    }) {
        bail!("Invalid video pace or screenshot focus.");
    }
    if scenes.iter().any(|s| {
        s.title.trim().is_empty() || s.title.chars().count() > 140 || s.narration.trim().is_empty()
    }) {
        bail!("Each section needs a title (up to 140 characters) and narration.");
    }
    if scenes
        .iter()
        .map(|s| s.narration.chars().count())
        .sum::<usize>()
        > 18000
    {
        bail!("This SOP is too long for one video. Split it into separate SOPs.");
    }
    Ok(())
}

/// Native pixels bound zoom. Titles/captions never move with the screenshot.
fn screenshot_filter(
    focus: Option<&Focus>,
    width: f64,
    height: f64,
    duration: f64,
    first: bool,
    last: bool,
) -> String {
    let normal = "scale=1280:624:force_original_aspect_ratio=decrease,pad=1280:624:(ow-iw)/2:(oh-ih)/2:color=0xf7f7f3";
    let Some(f) = focus else {
        return normal.into();
    };
    let max_zoom = (width / 1280.0).max(height / 624.0).clamp(1.0, 1.6);
    let zoom = f.zoom.min(max_zoom);
    if zoom <= 1.0 || duration < 2.0 {
        return normal.into();
    }
    let fit = (1280.0 / width).min(624.0 / height);
    let x = ((1280.0 - width * fit) / 2.0 + f.x * width * fit) / 1280.0;
    let y = ((624.0 - height * fit) / 2.0 + f.y * height * fit) / 624.0;
    let enter = if first {
        "min(max((on/24-0.8)/0.3,0),1)"
    } else {
        "1"
    };
    let exit = if last {
        format!("min(max(({}-on/24)/0.3,0),1)", duration - 0.5)
    } else {
        "1".into()
    };
    format!("scale=2048:998:force_original_aspect_ratio=decrease,pad=2048:998:(ow-iw)/2:(oh-ih)/2:color=0xf7f7f3,zoompan=z='1+{}*{enter}*{exit}':x='max(0,min(iw-iw/zoom,iw*{x}-iw/zoom/2))':y='max(0,min(ih-ih/zoom,ih*{y}-ih/zoom/2))':d=1:s=1280x624:fps=24", zoom - 1.0)
}

async fn run(mut command: Command) -> Result<Vec<u8>> {
    // No shell, no inherited stdin, bounded operation, kill the child if the job is dropped.
    command.stdin(Stdio::null()).kill_on_drop(true);
    let output = tokio::time::timeout(Duration::from_secs(180), command.output())
        .await
        .context("Video processing timed out.")??;
    if !output.status.success() {
        // Do not expose source text, file paths or provider credentials in UI/telemetry.
        bail!("Video processing failed. Check that Screenpipe's video tools are available.");
    }
    Ok(output.stdout)
}

fn ffmpeg(binary: &Path, directory: &Path) -> Command {
    let mut command = ffmpeg_cmd_async(binary);
    command.current_dir(directory).args([
        "-hide_banner",
        "-loglevel",
        "error",
        "-nostdin",
        "-y",
        "-threads",
        "2",
        "-filter_threads",
        "1",
    ]);
    command
}

fn wrapped(text: &str, width: usize) -> String {
    let mut result = String::new();
    let mut column = 0;
    for word in text.split_whitespace() {
        for (i, c) in word.chars().enumerate() {
            if column >= width {
                result.push('\n');
                column = 0;
            }
            if i == 0 && column > 0 {
                if column + word.chars().count() + 1 > width {
                    result.push('\n');
                    column = 0;
                } else {
                    result.push(' ');
                    column += 1;
                }
            }
            result.push(c);
            column += 1;
        }
    }
    result
}

/// Caption timeline position from 16 kHz sample offset (kept sample-based so
/// frame-padded boundaries stay exact).
fn timestamp(samples: usize) -> String {
    let ms = samples * 1000 / 16000;
    format!(
        "{:02}:{:02}:{:02}.{:03}",
        ms / 3600000,
        ms / 60000 % 60,
        ms / 1000 % 60,
        ms % 1000
    )
}

/// Writes video.mp4 and captions.vtt only after rendering every section. Progress has no source text.
pub async fn render(
    scenes: &[Scene],
    directory: &Path,
    binary: &Path,
    mut cancel: watch::Receiver<bool>,
    progress: impl Fn(usize, usize, &str) + Sync,
) -> Result<()> {
    validate(scenes)?;
    if *cancel.borrow() {
        bail!("Video creation stopped.");
    }
    tokio::select! {
        result = tokio::time::timeout(Duration::from_secs(25 * 60), render_inner(scenes, directory, binary, &progress)) =>
            result.context("Video creation timed out. Your SOP is unchanged.")?,
        _ = cancel.changed() => { bail!("Video creation stopped."); }
    }
}

async fn render_inner(
    scenes: &[Scene],
    directory: &Path,
    binary: &Path,
    progress: &(impl Fn(usize, usize, &str) + Sync),
) -> Result<()> {
    // Exercise the exact filters and codec before any long render.
    fs::write(directory.join("title.txt"), "Screenpipe").await?;
    fs::write(directory.join("caption.txt"), "Reviewed SOP").await?;
    fs::write(
        directory.join("preflight.vtt"),
        "WEBVTT\n\n00:00:00.000 --> 00:00:00.042\nReviewed SOP\n",
    )
    .await?;
    // Keep the captured screen unobscured. Narration is a default-enabled MP4 subtitle
    // track and a WebVTT sidecar, never a paragraph burned over the user's work.
    let title_filter = "drawtext=textfile=title.txt:expansion=none:fontsize=20:fontcolor=0x171714:x=32:y=12:line_spacing=4";
    let text_filters = format!("{title_filter},drawtext=text='Text walkthrough':fontsize=18:fontcolor=0x77776f:x=48:y=112,drawtext=textfile=caption.txt:expansion=none:fontsize=24:fontcolor=0x171714:x=48:y=(h-text_h)/2:line_spacing=8");
    let mut check = ffmpeg(binary, directory);
    check.args([
        "-f",
        "lavfi",
        "-i",
        "color=c=0xf7f7f3:s=1280x720:r=24",
        "-i",
        "preflight.vtt",
        "-map",
        "0:v:0",
        "-map",
        "1:s:0",
        "-c:s",
        "mov_text",
        "-vf",
        &text_filters,
        "-frames:v",
        "1",
        "-c:v",
        "libx264",
        "-threads",
        "2",
        "preflight.mp4",
    ]);
    run(check).await?;
    // Decode every referenced image up front. A broken screenshot must not quietly disappear.
    for (i, scene) in scenes.iter().enumerate() {
        if let Some(image) = &scene.image {
            let mut check = ffmpeg(binary, directory);
            check
                .args(["-max_pixels", "40000000", "-i"])
                .arg(image)
                .args([
                    "-frames:v",
                    "1",
                    "-vf",
                    "scale=w='min(iw,2048)':h='min(ih,998)':force_original_aspect_ratio=decrease",
                    "-threads",
                    "1",
                ])
                .arg(format!("image-{i}.png"));
            run(check).await?;
        }
    }
    // Speech synthesis is retired; narration is caption-only. Duration comes
    // from a reading-pace estimate (≈2.6 words/sec, clamped to a watchable
    // range) so screenshots still hold long enough to follow the captions.
    let reading_seconds = |text: &str, pace: f64| {
        let words = text.split_whitespace().count().max(1) as f64;
        ((words / 2.6) / pace).clamp(2.0, 60.0)
    };
    let total = scenes.len();
    let mut part = 0;
    let mut sample_offset = 0usize;
    let mut captions = String::from("WEBVTT\n\n");
    let mut concat = String::new();
    for (i, scene) in scenes.iter().enumerate() {
        fs::write(directory.join("title.txt"), wrapped(&scene.title, 50)).await?;
        let narration = scene.narration.trim();
        let duration_secs = reading_seconds(narration, scene.pace);
        let frames = (duration_secs * 24.0).ceil() as usize;
        // Pad to an exact video frame so concatenated parts stay aligned.
        let padded_samples = (frames * 16000).div_ceil(24);
        {
            progress(part + 1, total, "Captions");
            fs::write(directory.join("caption.txt"), wrapped(narration, 46)).await?;
            let caption = narration
                .replace('&', "&amp;")
                .replace('<', "&lt;")
                .replace('>', "&gt;");
            captions.push_str(&format!(
                "{} --> {}\n{}\n\n",
                timestamp(sample_offset),
                timestamp(sample_offset + padded_samples),
                caption
            ));
            sample_offset += padded_samples;
            if sample_offset > 16000 * 20 * 60 {
                bail!("This SOP exceeds the 20-minute video limit.");
            }
        }
        progress(part + 1, total, "Rendering");
        let mut encode = ffmpeg(binary, directory);
        let image_filter;
        if scene.image.is_some() {
            encode
                .args(["-loop", "1", "-framerate", "24", "-i"])
                .arg(format!("image-{i}.png"));
            let header = fs::read(directory.join(format!("image-{i}.png"))).await?;
            if header.len() < 24 {
                bail!("Screenshot could not be decoded.");
            }
            let width = u32::from_be_bytes(header[16..20].try_into().unwrap()) as f64;
            let height = u32::from_be_bytes(header[20..24].try_into().unwrap()) as f64;
            let picture = screenshot_filter(
                scene.focus.as_ref(),
                width,
                height,
                duration_secs,
                true,
                true,
            );
            image_filter = format!("{picture},pad=1280:720:0:96:color=0xf7f7f3,{title_filter}");
        } else {
            encode.args(["-f", "lavfi", "-i", "color=c=0xf7f7f3:s=1280x720:r=24"]);
            image_filter = text_filters.clone();
        }
        encode
            .args([
                "-vf",
                &image_filter,
                "-t",
                &format!("{:.6}", frames as f64 / 24.0),
                "-c:v",
                "libx264",
                "-threads",
                "2",
                "-preset",
                "veryfast",
                "-crf",
                "23",
                "-pix_fmt",
                "yuv420p",
                "-an",
                "-movflags",
                "+faststart",
            ])
            .arg(format!("part-{part}.mp4"));
        run(encode).await?;
        concat.push_str(&format!("file 'part-{part}.mp4'\n"));
        part += 1;
    }
    progress(total, total, "Finishing");
    fs::write(directory.join("parts.txt"), concat).await?;
    fs::write(directory.join("captions.vtt"), captions).await?;
    let mut join = ffmpeg(binary, directory);
    join.args([
        "-f",
        "concat",
        "-safe",
        "1",
        "-i",
        "parts.txt",
        "-i",
        "captions.vtt",
        "-map",
        "0:v:0",
        "-map",
        "1:s:0",
        "-c:s",
        "mov_text",
        "-disposition:s:0",
        "default",
        "-metadata:s:s:0",
        "title=Narration",
        "-c:v",
        "copy",
        "-movflags",
        "+faststart",
        "video.mp4",
    ]);
    run(join).await?;
    let mut verify = ffmpeg(binary, directory);
    verify.args(["-xerror", "-i", "video.mp4", "-f", "null", "-"]);
    run(verify).await?;
    if fs::metadata(directory.join("video.mp4")).await?.len() > 300 * 1024 * 1024 {
        bail!("The generated video exceeds the file size limit.");
    }
    Ok(())
}
