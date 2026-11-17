// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

//! Persistent whole-display screenshot source. This owns no HD handles,
//! encoder, or recording cadence. Native callbacks retain one IOSurface; pixel
//! conversion remains on the existing screenshot worker, at the save cadence.

use anyhow::{anyhow, ensure, Result};
use cidre::sc::stream::{Delegate, Output};
use cidre::{arc, cm, cv, define_obj_type, dispatch, ns, objc, sc};
use once_cell::sync::Lazy;
use std::collections::HashMap;
use std::sync::{
    atomic::{AtomicBool, AtomicU64, Ordering},
    Arc, Mutex,
};
use std::time::{Duration, Instant};
use tokio::sync::Notify;

static SLOTS: Lazy<Mutex<HashMap<u32, Arc<Slot>>>> = Lazy::new(|| Mutex::new(HashMap::new()));

static SOURCE_OWNERS: Lazy<Mutex<HashMap<u32, u64>>> = Lazy::new(|| Mutex::new(HashMap::new()));
static NEXT_SOURCE_OWNER: AtomicU64 = AtomicU64::new(0);

/// Do not attempt another native stream start after an attempt was admitted.
/// The outer native deadline can drop the start future, so the attempt marker
/// must be written before awaiting the OS.
pub(super) const START_GRACE: Duration = Duration::from_secs(30);
/// A background display release waits this long for another capture request.
pub(crate) const IDLE_RELEASE_GRACE: Duration = Duration::from_secs(60);
/// After the stream reports a stop, wait before asking the OS to start again.
const STOP_COOLDOWN: Duration = Duration::from_secs(5);
const CONSENT_STOP_COOLDOWN: Duration = Duration::from_secs(60);

/// Own the background screenshot source for one monitor recording session.
/// Source recreation inside that session does not release its ownership.
pub struct SourceOwner {
    id: u32,
    token: u64,
}

/// A replacement recording task retires the previous session's cached source.
/// Dropping an older task can never stop the replacement task's source.
pub fn own_source(id: u32) -> SourceOwner {
    let token = NEXT_SOURCE_OWNER.fetch_add(1, Ordering::Relaxed);
    let mut owners = SOURCE_OWNERS.lock().unwrap_or_else(|e| e.into_inner());
    owners.insert(id, token);
    invalidate(id);
    SourceOwner { id, token }
}

impl Drop for SourceOwner {
    fn drop(&mut self) {
        let mut owners = SOURCE_OWNERS.lock().unwrap_or_else(|e| e.into_inner());
        if owners.get(&self.id) == Some(&self.token) {
            owners.remove(&self.id);
            invalidate(self.id);
        }
    }
}

#[derive(Default)]
struct Lifecycle {
    last_used: Option<Instant>,
    /// Written before `stream.start().await`; cleared only on success.
    start_attempted_at: Option<Instant>,
    /// Earliest time another native start is admitted.
    start_not_before: Option<Instant>,
}

pub(super) struct Slot {
    id: u32,
    active: AtomicBool,
    stream: Mutex<Option<Arc<NativeStream>>>,
    sequence: Arc<AtomicU64>,
    pub(super) producer: Mutex<Option<Arc<super::macos::Producer>>>,
    pub(super) cancelled: Notify,
    lifecycle: Mutex<Lifecycle>,
    release_task: Mutex<Option<tokio::task::JoinHandle<()>>>,
}

impl Slot {
    pub(super) fn is_active(&self) -> bool {
        self.active.load(Ordering::Acquire)
    }

    pub(super) fn touch(&self) {
        self.lifecycle
            .lock()
            .unwrap_or_else(|e| e.into_inner())
            .last_used = Some(Instant::now());
    }
    /// A failed or interrupted start must not be retried on the next tick.
    fn restart_deferred_until(&self, now: Instant) -> Option<Instant> {
        let lifecycle = self.lifecycle.lock().unwrap_or_else(|e| e.into_inner());
        start_deferred_until(
            now,
            lifecycle.start_attempted_at,
            lifecycle.start_not_before,
        )
    }

    fn began_start(&self) {
        self.lifecycle
            .lock()
            .unwrap_or_else(|e| e.into_inner())
            .start_attempted_at = Some(Instant::now());
    }

    fn started(&self) {
        let mut lifecycle = self.lifecycle.lock().unwrap_or_else(|e| e.into_inner());
        lifecycle.start_attempted_at = None;
        lifecycle.start_not_before = None;
        lifecycle.last_used = Some(Instant::now());
    }

    fn defer_start(&self, until: Instant) {
        let mut lifecycle = self.lifecycle.lock().unwrap_or_else(|e| e.into_inner());
        lifecycle.start_not_before = Some(until);
    }
}

fn start_deferred_until(
    now: Instant,
    attempted_at: Option<Instant>,
    not_before: Option<Instant>,
) -> Option<Instant> {
    let attempted = attempted_at
        .filter(|at| now.saturating_duration_since(*at) < START_GRACE)
        .map(|at| at + START_GRACE);
    let cooldown = not_before.filter(|until| *until > now);
    match (attempted, cooldown) {
        (Some(attempted), Some(cooldown)) => Some(attempted.max(cooldown)),
        (attempted, cooldown) => attempted.or(cooldown),
    }
}

pub(super) fn slot(id: u32) -> Arc<Slot> {
    SLOTS
        .lock()
        .unwrap_or_else(|e| e.into_inner())
        .entry(id)
        .or_insert_with(|| {
            Arc::new(Slot {
                id,
                active: AtomicBool::new(true),
                stream: Mutex::new(None),
                sequence: Arc::new(AtomicU64::new(0)),
                producer: Mutex::new(None),
                cancelled: Notify::new(),
                lifecycle: Mutex::new(Lifecycle::default()),
                release_task: Mutex::new(None),
            })
        })
        .clone()
}

pub(super) fn suspend(slot: &Slot) {
    let removed = slot.stream.lock().unwrap_or_else(|e| e.into_inner()).take();
    if let Some(native) = removed {
        native.shared.disable();
        drop(native);
    }
}

fn close(slot: Arc<Slot>) {
    slot.active.store(false, Ordering::Release);
    slot.cancelled.notify_waiters();
    super::macos::evict_layers(slot.id);
    let stream = slot.stream.lock().unwrap_or_else(|e| e.into_inner()).take();
    if let Some(stream) = stream {
        stream.shared.disable();
        drop(stream);
    }
}

pub(crate) fn invalidate(id: u32) {
    let removed = SLOTS.lock().unwrap_or_else(|e| e.into_inner()).remove(&id);
    if let Some(slot) = removed {
        close(slot);
    }
}

pub(crate) fn invalidate_all() {
    let removed = std::mem::take(&mut *SLOTS.lock().unwrap_or_else(|e| e.into_inner()));
    for (_, slot) in removed {
        close(slot);
    }
}

pub(crate) fn sequence(id: u32) -> Option<u64> {
    let slots = SLOTS.lock().ok()?;
    let slot = slots.get(&id)?;
    let stream = slot.stream.lock().ok()?;
    // An initializing source has no native callbacks to monitor yet.
    stream.as_ref()?;
    Some(slot.sequence.load(Ordering::Acquire))
}

pub(super) fn existing_slot(id: u32) -> Option<Arc<Slot>> {
    SLOTS
        .lock()
        .unwrap_or_else(|e| e.into_inner())
        .get(&id)
        .cloned()
}

/// Remaining start backoff for the producer entry point. Checked before any
/// ShareableContent enumeration so a deferred stream costs one lock, not two
/// native calls per tick.
pub(super) fn restart_deferred(slot: &Slot) -> Option<Duration> {
    let now = Instant::now();
    slot.restart_deferred_until(now)
        .map(|until| until.saturating_duration_since(now))
}

/// Release a background display's screenshot source only after it has been
/// idle for [`IDLE_RELEASE_GRACE`]. A sparse background capture must not tear
/// down and restart the native stream between adjacent screenshots.
pub(crate) fn release_after_idle(id: u32) {
    request_release(id, IDLE_RELEASE_GRACE);
}

pub(crate) fn request_release(id: u32, grace: Duration) {
    let Some(slot) = existing_slot(id) else {
        return;
    };
    let mut task = slot.release_task.lock().unwrap_or_else(|e| e.into_inner());
    if let Some(previous) = task.take() {
        previous.abort();
    }
    let Ok(runtime) = tokio::runtime::Handle::try_current() else {
        // Synchronous lifecycle teardown has no timer to wait on; keep the
        // old immediate-release behavior instead of panicking.
        drop(task);
        invalidate(id);
        return;
    };
    let weak = Arc::downgrade(&slot);
    *task = Some(runtime.spawn(async move {
        tokio::time::sleep(grace).await;
        let Some(slot) = weak.upgrade() else {
            return;
        };
        let used_recently = slot
            .lifecycle
            .lock()
            .unwrap_or_else(|e| e.into_inner())
            .last_used
            .is_some_and(|at| at.elapsed() < grace);
        if used_recently {
            return;
        }
        // Never invalidate a replacement slot created after this request.
        if existing_slot(id).is_some_and(|current| Arc::ptr_eq(&current, &slot)) {
            invalidate(id);
        }
    }));
}

/// Whether a capture or preview touched this monitor inside `within`. Used by
/// the legacy-stream idle release to avoid tearing down a stream that just
/// became active again.
pub(crate) fn recently_used(id: u32, within: Duration) -> bool {
    existing_slot(id).is_some_and(|slot| {
        slot.lifecycle
            .lock()
            .unwrap_or_else(|e| e.into_inner())
            .last_used
            .is_some_and(|at| at.elapsed() < within)
    })
}

// CoreVideo reference counting is thread safe. A retained SCK image owns an
// immutable IOSurface until released. Only the serialized screenshot worker
// locks its base address for reading; callbacks never access its bytes.
#[derive(Clone)]
pub(super) struct NativeFrame(pub(super) arc::R<cv::ImageBuf>);
unsafe impl Send for NativeFrame {}
// Consumers clone the retained immutable buffer, then read it only on the
// serialized rendering worker. The producer and callbacks never lock its bytes.
unsafe impl Sync for NativeFrame {}

#[derive(Default)]
struct State {
    frame: Option<NativeFrame>,
    observed: Option<cm::Time>,
    received_at: Option<chrono::DateTime<chrono::Utc>>,
    revision: u64,
    error: Option<String>,
}

impl State {
    fn observe(&mut self, status: Option<i64>, frame: Option<NativeFrame>, pts: cm::Time) {
        self.revision = self.revision.wrapping_add(1);
        match status {
            Some(value) if value == sc::FrameStatus::Complete as i64 => {
                self.frame = frame;
                self.received_at = Some(chrono::Utc::now());
                self.observed = pts.is_valid().then_some(pts);
            }
            Some(value) if value == sc::FrameStatus::Idle as i64 && self.frame.is_some() => {
                if pts.is_valid() {
                    self.observed = Some(pts);
                    self.received_at = Some(chrono::Utc::now());
                }
            }
            _ => {
                self.frame = None;
                self.observed = None;
                self.received_at = None;
            }
        }
    }

    fn image(&self) -> Option<(NativeFrame, Option<cm::Time>, chrono::DateTime<chrono::Utc>)> {
        Some((
            self.frame.as_ref()?.clone(),
            self.observed,
            self.received_at?,
        ))
    }
}

struct Shared {
    enabled: AtomicBool,
    state: Mutex<State>,
    sequence: Arc<AtomicU64>,
    changed: Notify,
}

impl Shared {
    fn disable(&self) {
        self.enabled.store(false, Ordering::Release);
        *self.state.lock().unwrap_or_else(|e| e.into_inner()) = State::default();
        self.changed.notify_waiters();
    }
}

define_obj_type!(
    Receiver + sc::stream::OutputImpl + sc::stream::DelegateImpl,
    Arc<Shared>,
    SCREENSHOT_RECEIVER
);
impl sc::stream::Output for Receiver {}
impl sc::stream::Delegate for Receiver {}
// The output contains only synchronized Rust state; delivery uses one serial
// dispatch queue. No native objects in its ivar are mutated across threads.
unsafe impl Send for Receiver {}
unsafe impl Sync for Receiver {}

#[objc::add_methods]
impl sc::stream::DelegateImpl for Receiver {
    extern "C" fn impl_stream_did_stop_with_err(
        &mut self,
        _cmd: Option<&objc::Sel>,
        _stream: &sc::Stream,
        error: &ns::Error,
    ) {
        let shared = self.inner();
        let cause = format!("{error:?}");
        super::consent::note_text(&cause);
        tracing::warn!(error = %cause, screenshot_outcome = "unavailable", "native screenshot stream stopped");
        let mut state = shared.state.lock().unwrap_or_else(|e| e.into_inner());
        state.frame = None;
        state.observed = None;
        state.error = Some(cause);
        drop(state);
        shared.changed.notify_waiters();
    }
}

#[objc::add_methods]
impl sc::stream::OutputImpl for Receiver {
    extern "C" fn impl_stream_did_output_sample_buf(
        &mut self,
        _cmd: Option<&objc::Sel>,
        _stream: &sc::Stream,
        sample: &mut cm::SampleBuf,
        kind: sc::OutputType,
    ) {
        if kind != sc::OutputType::Screen {
            return;
        }
        let shared = self.inner();
        if !shared.enabled.load(Ordering::Acquire) {
            return;
        }
        let status = sample
            .attaches(false)
            .and_then(|a| a.iter().next())
            .and_then(|a| a.get(sc::FrameInfo::status().as_cf()))
            .and_then(|value| value.try_as_number())
            .and_then(|n| n.to_i64());
        // Never block the OS callback or convert/copy pixels here. A busy
        // reader may miss a preview update; accepted screenshots are saved by
        // the existing writer, independently of this replaceable native latch.
        let Ok(mut state) = shared.state.try_lock() else {
            return;
        };
        if !shared.enabled.load(Ordering::Acquire) {
            return;
        }
        // Preserve SCK's timestamp even for idle callbacks: it may repeat an
        // older image time and cannot be replaced with callback-arrival time.
        let frame = (status == Some(sc::FrameStatus::Complete as i64))
            .then(|| sample.image_buf().map(|b| NativeFrame(b.retained())))
            .flatten();
        state.observe(status, frame, sample.pts());
        shared.sequence.fetch_add(1, Ordering::Release);
        drop(state);
        shared.changed.notify_waiters();
    }
}

#[derive(Clone, Copy, PartialEq)]
pub(super) struct Key {
    pub width: usize,
    pub height: usize,
    pub fps: u32,
}

struct NativeStream {
    key: Key,
    stream: arc::R<sc::Stream>,
    output: arc::R<Receiver>,
    queue: arc::R<dispatch::Queue>,
    shared: Arc<Shared>,
    clock_anchor: (cm::Time, chrono::DateTime<chrono::Utc>),
}

impl Drop for NativeStream {
    fn drop(&mut self) {
        self.shared.disable();
        // The receiver is both output and delegate. Retain it through native
        // stop completion, then fence the output queue before releasing it.
        // No thread waits for stop and no detached stop worker accumulates.
        if let Err(error) = self
            .stream
            .remove_stream_output(self.output.as_ref(), sc::OutputType::Screen)
        {
            tracing::warn!(error = ?error, "screenshot stream output removal failed");
        }
        let mut output = Some(self.output.retained());
        let queue = self.queue.retained();
        self.stream.stop_with_ch(move |error| {
            if let Some(error) = error {
                tracing::warn!(error = ?error, "screenshot stream stop failed");
            }
            if let Some(output) = output.take() {
                queue.async_once(move || drop(output));
            }
        });
    }
}

async fn source(
    slot: &Arc<Slot>,
    filter: &sc::ContentFilter,
    key: Key,
) -> Result<Arc<NativeStream>> {
    ensure!(
        slot.active.load(Ordering::Acquire),
        "screenshot stream invalidated"
    );
    super::consent::ensure_allowed()?;
    // This is called by the scene producer, never by an event consumer. A new
    // native generation captures the whole display for its entire lifetime.
    let existing = slot
        .stream
        .lock()
        .unwrap_or_else(|e| e.into_inner())
        .clone();
    if let Some(native) = existing.filter(|s| s.key == key) {
        Ok(native)
    } else {
        let removed = slot.stream.lock().unwrap_or_else(|e| e.into_inner()).take();
        drop(removed);
        if let Some(remaining) = restart_deferred(slot) {
            return Err(anyhow!(
                "screenshot stream restart deferred ({:.1}s remaining)",
                remaining.as_secs_f64()
            ));
        }
        let shared = Arc::new(Shared {
            enabled: AtomicBool::new(true),
            state: Mutex::new(State::default()),
            sequence: slot.sequence.clone(),
            changed: Notify::new(),
        });
        let output = Receiver::with(shared.clone());
        let queue = dispatch::Queue::serial_with_ar_pool();
        let mut cfg = sc::StreamCfg::new();
        cfg.set_width(key.width);
        cfg.set_height(key.height);
        cfg.set_pixel_format(cv::PixelFormat::_32_BGRA);
        cfg.set_shows_cursor(false);
        cfg.set_scales_to_fit(true);
        cfg.set_minimum_frame_interval(cm::Time::new(1, native_fps(&key)?));
        if cidre::api::macos_available("15.0") {
            cfg.set_show_mouse_clicks(false);
        }
        let stream = sc::Stream::with_delegate(filter, &cfg, output.as_ref());
        let native = Arc::new(NativeStream {
            key,
            stream,
            output,
            queue,
            shared,
            clock_anchor: (cm::Clock::host_time_clock().time(), chrono::Utc::now()),
        });
        native
            .stream
            .add_stream_output(
                native.output.as_ref(),
                sc::OutputType::Screen,
                Some(&native.queue),
            )
            .map_err(|e| anyhow!("screenshot stream add output: {e:?}"))?;
        slot.began_start();
        match native.stream.start().await {
            Ok(()) => {
                super::consent::clear();
                slot.started();
            }
            Err(error) => {
                let cause = format!("{error:?}");
                super::consent::note_text(&cause);
                slot.defer_start(Instant::now() + START_GRACE);
                return Err(anyhow!("screenshot stream start: {cause}"));
            }
        }
        {
            let mut entry = slot.stream.lock().unwrap_or_else(|e| e.into_inner());
            ensure!(
                slot.active.load(Ordering::Acquire),
                "screenshot stream invalidated during start"
            );
            *entry = Some(native.clone());
        }
        tracing::info!(
            width = native.key.width,
            height = native.key.height,
            fps = native.key.fps,
            capture_scope = "display",
            redaction_stage = "after_capture",
            legacy_preview_active = sck_rs::monitor_frame_seq(slot.id).is_some(),
            "persistent whole-display screenshot stream started"
        );
        Ok(native)
    }
}

pub(super) async fn start(slot: &Arc<Slot>, filter: &sc::ContentFilter, key: Key) -> Result<()> {
    source(slot, filter, key).await.map(|_| ())
}

pub(super) async fn frame(
    slot: &Arc<Slot>,
    filter: &sc::ContentFilter,
    key: Key,
) -> Result<(NativeFrame, chrono::DateTime<chrono::Utc>, bool)> {
    let native = source(slot, filter, key).await?;
    let previous_revision = native
        .shared
        .state
        .lock()
        .unwrap_or_else(|e| e.into_inner())
        .revision;
    // Producer preparation brackets a new callback with its scene observations.
    // Events never wait for this revision: they select the prepared-frame cache.
    // The stream owns only its display filter; each prepared frame owns its
    // redaction scene. Native PTS is alignment metadata only.
    // The producer validates the scene before publishing pixels with its plan.
    // A fixed clock anchor also keeps a repeated native PTS identical across
    // cache reads; selecting the frame again cannot give it a new timestamp.
    loop {
        let changed = native.shared.changed.notified();
        tokio::pin!(changed);
        changed.as_mut().enable();
        let cancelled = slot.cancelled.notified();
        tokio::pin!(cancelled);
        cancelled.as_mut().enable();
        ensure!(
            slot.is_active() && native.shared.enabled.load(Ordering::Acquire),
            "screenshot stream invalidated"
        );
        let observed = {
            let state = native
                .shared
                .state
                .lock()
                .unwrap_or_else(|e| e.into_inner());
            if let Some(error) = &state.error {
                let error = error.clone();
                drop(state);
                let failure = super::consent::classify_text(&error);
                let cooldown = if failure.is_consent() {
                    CONSENT_STOP_COOLDOWN
                } else {
                    STOP_COOLDOWN
                };
                slot.defer_start(Instant::now() + cooldown);
                suspend(slot);
                return Err(anyhow!("screenshot stream stopped: {error}"));
            }
            if state.revision != previous_revision {
                state.image()
            } else {
                None
            }
        };
        if let Some((frame, pts, received_at)) = observed {
            let captured_at = pts
                .and_then(|pts| wall_timestamp(pts, native.clock_anchor.0, native.clock_anchor.1));
            // Missing timing metadata affects alignment quality, never capture
            // permission. Preserve this callback's estimate with an explicit
            // non-native flag instead of withholding its usable pixels.
            return Ok((
                frame,
                captured_at.unwrap_or(received_at),
                captured_at.is_some(),
            ));
        }
        tokio::select! {
            _ = &mut changed => {},
            _ = &mut cancelled => {},
        }
    }
}

/// SCK reports presentation time, which can be slightly ahead of its callback
/// (observed in the VM). Preserve that signed offset instead of discarding a
/// valid frame or relabelling its time. Invalid metadata uses an explicitly
/// non-native callback-time estimate; it never switches capture mechanisms.
pub(super) fn wall_timestamp(
    pts: cm::Time,
    host_now: cm::Time,
    utc_now: chrono::DateTime<chrono::Utc>,
) -> Option<chrono::DateTime<chrono::Utc>> {
    if !pts.is_valid() {
        return None;
    }
    let age = host_now.as_secs() - pts.as_secs();
    if !age.is_finite() {
        return None;
    }
    let offset = std::time::Duration::try_from_secs_f64(age.abs()).ok()?;
    let offset = chrono::Duration::from_std(offset).ok()?;
    if age >= 0.0 {
        utc_now.checked_sub_signed(offset)
    } else {
        utc_now.checked_add_signed(offset)
    }
}

fn native_fps(key: &Key) -> Result<i32> {
    let fps = i32::try_from(key.fps)
        .map_err(|_| anyhow!("screenshot rate exceeds native CMTime timescale"))?;
    ensure!(fps > 0, "screenshot rate must be positive");
    Ok(fps)
}

pub(super) fn frame_rate() -> u32 {
    crate::screenshot_rate::current()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn pixels() -> NativeFrame {
        NativeFrame(cv::PixelBuf::new(2, 2, cv::PixelFormat::_32_BGRA, None).unwrap())
    }

    #[test]
    fn presentation_time_never_gates_an_owned_cached_frame() {
        let mut state = State::default();
        for pts in [cm::Time::new(10, 1), cm::Time::new(30, 1)] {
            state.observe(Some(sc::FrameStatus::Complete as i64), Some(pixels()), pts);
            assert_eq!(state.image().unwrap().1, Some(pts));
        }
    }

    #[test]
    fn missing_native_timestamp_never_withholds_usable_pixels_or_retimes_them_on_read() {
        let mut state = State::default();
        state.observe(
            Some(sc::FrameStatus::Complete as i64),
            Some(pixels()),
            cm::Time::invalid(),
        );
        let (_, pts, received_at) = state.image().unwrap();
        assert!(pts.is_none());
        assert_eq!(state.image().unwrap().2, received_at);
        state.observe(
            Some(sc::FrameStatus::Idle as i64),
            None,
            cm::Time::invalid(),
        );
        assert_eq!(state.image().unwrap().2, received_at);
    }

    #[test]
    fn idle_preserves_pixels_and_the_native_image_time_but_stopped_samples_clear_them() {
        let mut state = State::default();
        state.observe(
            Some(sc::FrameStatus::Idle as i64),
            None,
            cm::Time::new(10, 1),
        );
        assert!(state.image().is_none());
        state.observe(
            Some(sc::FrameStatus::Complete as i64),
            Some(pixels()),
            cm::Time::new(10, 1),
        );
        state.observe(
            Some(sc::FrameStatus::Idle as i64),
            None,
            cm::Time::new(10, 1),
        );
        assert_eq!(state.image().unwrap().1, Some(cm::Time::new(10, 1)));
        for status in [
            None,
            Some(sc::FrameStatus::Blank as i64),
            Some(sc::FrameStatus::Suspended as i64),
            Some(sc::FrameStatus::Stopped as i64),
        ] {
            state.observe(status, None, cm::Time::new(13, 1));
            state.observe(
                Some(sc::FrameStatus::Idle as i64),
                None,
                cm::Time::new(14, 1),
            );
            assert!(state.image().is_none());
        }
    }

    #[test]
    fn presentation_time_preserves_past_present_and_future_offsets() {
        let now = chrono::Utc::now();
        let host = cm::Time::new(10_000, 1000);
        for milliseconds in [-5, 0, 5] {
            assert_eq!(
                wall_timestamp(cm::Time::new(10_000 + milliseconds, 1000), host, now),
                Some(now + chrono::Duration::milliseconds(milliseconds)),
            );
        }
    }

    #[test]
    fn recording_owner_follows_source_recreation_and_stops_its_producer() {
        let id = 4_000_010_001;
        let owner = own_source(id);
        let first = slot(id);
        invalidate(id);
        let recreated = slot(id);
        assert!(!first.is_active());
        assert!(recreated.is_active());
        drop(owner);
        assert!(!recreated.is_active());
        assert!(existing_slot(id).is_none());
    }

    #[test]
    fn exiting_old_recording_task_does_not_stop_the_replacement_owner() {
        let id = 4_000_010_002;
        let first_owner = own_source(id);
        let first = slot(id);
        let replacement_owner = own_source(id);
        let replacement = slot(id);
        assert!(!first.is_active());
        drop(first_owner);
        assert!(replacement.is_active());
        drop(replacement_owner);
        assert!(!replacement.is_active());
    }

    #[tokio::test]
    async fn pause_wakes_waiters_without_closing_a_replacement() {
        let id = 4_000_000_001;
        let first = slot(id);
        let cancelled = first.cancelled.notified();
        tokio::pin!(cancelled);
        cancelled.as_mut().enable();
        invalidate(id);
        let replacement = slot(id);
        cancelled.await;
        assert!(!first.is_active());
        assert!(replacement.is_active());
        invalidate(id);
    }

    #[test]
    fn monitor_shutdown_does_not_invalidate_another_monitor() {
        let first = slot(4_000_000_002);
        let second = slot(4_000_000_003);
        invalidate(4_000_000_002);
        assert!(!first.active.load(Ordering::Acquire));
        assert!(second.active.load(Ordering::Acquire));
        invalidate(4_000_000_003);
    }

    #[test]
    fn invalid_rate_preserves_the_admitted_stream_and_current_preference() {
        let id = 4_000_000_004;
        let live = slot(id);
        let previous = frame_rate();
        for invalid in [0, i32::MAX as u32 + 1] {
            assert!(crate::screenshot_rate::set(invalid).is_err());
            assert_eq!(frame_rate(), previous);
            assert!(live.active.load(Ordering::Acquire));
            assert!(Arc::ptr_eq(&slot(id), &live));
        }
        invalidate(id);
    }

    #[test]
    fn start_attempt_and_failure_cooldown_both_defer_restart() {
        let now = Instant::now();
        assert_eq!(start_deferred_until(now, None, None), None);
        assert_eq!(
            start_deferred_until(now, Some(now), None),
            Some(now + START_GRACE)
        );
        // The marker survives the outer deadline but expires on its own.
        assert_eq!(
            start_deferred_until(now + START_GRACE, Some(now), None),
            None
        );
        assert_eq!(
            start_deferred_until(now, Some(now), Some(now + Duration::from_secs(45))),
            Some(now + Duration::from_secs(45))
        );
        assert_eq!(
            start_deferred_until(now, Some(now), Some(now + Duration::from_secs(20))),
            Some(now + START_GRACE)
        );
    }

    #[tokio::test]
    async fn idle_release_waits_for_grace_and_is_cancelled_by_activity() {
        let id = 4_000_000_006;
        let slot = slot(id);
        slot.touch();
        request_release(id, Duration::from_millis(50));
        tokio::time::sleep(Duration::from_millis(10)).await;
        slot.touch();
        tokio::time::sleep(Duration::from_millis(100)).await;
        assert!(existing_slot(id).is_some());

        request_release(id, Duration::from_millis(10));
        tokio::time::sleep(Duration::from_millis(100)).await;
        assert!(existing_slot(id).is_none());
    }
}
