// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

//! ScreenCaptureKit direct-capture consent backoff.
//!
//! macOS 26/27 posts a consent sheet for direct ScreenCaptureKit access that is
//! independent of the screen-recording TCC grant. Every `SCStream.start`,
//! content-filter update and `SCScreenshotManager` one-shot capture submits a
//! request; while the sheet is unanswered the system keeps accepting new
//! requests. A capture loop that retries on every tick therefore stacks sheets
//! indefinitely.
//!
//! This gate is process-wide on purpose. The scene-retry path and concurrent
//! displays share one native permission, so a per-call or per-monitor cooldown
//! cannot break the "sheet appears -> scene changes -> retry -> more native
//! calls" feedback loop.

use anyhow::Error;
use once_cell::sync::Lazy;
use std::sync::Mutex;
use std::time::{Duration, Instant};

const USER_DECLINED_INITIAL: Duration = Duration::from_secs(60);
const USER_DECLINED_MAX: Duration = Duration::from_secs(15 * 60);
const FAILED_TO_START: Duration = Duration::from_secs(60);
const MISSING_ENTITLEMENTS: Duration = Duration::from_secs(60);
const CONNECTION_INTERRUPTED: Duration = Duration::from_secs(5);

/// SCStreamError codes we act on. Everything else keeps the caller's existing
/// recovery path: it is a capture failure, not an unresolved consent prompt.
const USER_DECLINED_CODE: i64 = -3801;
const FAILED_TO_START_CODE: i64 = -3802;
const MISSING_ENTITLEMENTS_CODE: i64 = -3803;
const CONNECTION_INTERRUPTED_CODE: i64 = -3804;
const CONNECTION_LOST_CODE: i64 = -3805;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(crate) enum ConsentFailure {
    /// The user dismissed or declined the direct-capture sheet.
    UserDeclined,
    /// macOS refused to start the stream while the consent prompt is pending.
    FailedToStart,
    /// The bundle cannot obtain ScreenCaptureKit access at all.
    MissingEntitlements,
    /// The stream or its connection died; retry after a short pause.
    ConnectionInterrupted,
    /// Not a consent signal; callers keep their normal failure handling.
    Other,
}

impl ConsentFailure {
    /// Failures caused by a pending/denied consent decision. These must not be
    /// converted into a CoreGraphics fallback or a TCC permission-lost report.
    pub(crate) fn is_consent(self) -> bool {
        matches!(
            self,
            Self::UserDeclined | Self::FailedToStart | Self::MissingEntitlements
        )
    }

    fn backoff(self, consecutive_declines: u32) -> Option<Duration> {
        match self {
            Self::UserDeclined => Some(user_declined_backoff(consecutive_declines)),
            Self::FailedToStart => Some(FAILED_TO_START),
            Self::MissingEntitlements => Some(MISSING_ENTITLEMENTS),
            Self::ConnectionInterrupted => Some(CONNECTION_INTERRUPTED),
            Self::Other => None,
        }
    }
}

fn user_declined_backoff(consecutive_declines: u32) -> Duration {
    let shift = consecutive_declines.saturating_sub(1).min(8);
    USER_DECLINED_INITIAL
        .saturating_mul(1_u32 << shift)
        .min(USER_DECLINED_MAX)
}

pub(crate) fn classify_code(code: i64) -> ConsentFailure {
    match code {
        USER_DECLINED_CODE => ConsentFailure::UserDeclined,
        FAILED_TO_START_CODE => ConsentFailure::FailedToStart,
        MISSING_ENTITLEMENTS_CODE => ConsentFailure::MissingEntitlements,
        CONNECTION_INTERRUPTED_CODE | CONNECTION_LOST_CODE => ConsentFailure::ConnectionInterrupted,
        _ => ConsentFailure::Other,
    }
}

/// Classify a formatted native error. `cidre` and `sck-rs` expose the same
/// `SCStreamErrorDomain Code=-NNNN` shape in their debug/display strings, so
/// call sites classify the text they already log instead of reimplementing
/// per-API error accessors.
pub(crate) fn classify_text(text: &str) -> ConsentFailure {
    let lower = text.to_ascii_lowercase();
    let mut search = 0;
    while let Some(relative) = lower[search..].find("code") {
        let after = search + relative + "code".len();
        search = after;
        let bytes = text.as_bytes();
        let mut index = after;
        let mut separator = false;
        while index < bytes.len() && matches!(bytes[index], b' ' | b'\t' | b'=' | b':') {
            separator |= matches!(bytes[index], b'=' | b':');
            index += 1;
        }
        if !separator {
            continue;
        }
        let negative = bytes.get(index).is_some_and(|byte| *byte == b'-');
        if negative {
            index += 1;
        }
        let start = index;
        while index < bytes.len() && bytes[index].is_ascii_digit() {
            index += 1;
        }
        if index == start {
            continue;
        }
        if let Ok(value) = text[start..index].parse::<i64>() {
            let failure = classify_code(if negative { -value } else { value });
            if failure != ConsentFailure::Other {
                return failure;
            }
        }
    }
    ConsentFailure::Other
}

/// Error returned while the gate is closed. Typed so capture paths can avoid
/// releasing a healthy stream or switching to CoreGraphics because of it.
#[derive(Debug)]
pub(crate) struct BackoffError {
    remaining: Duration,
}

impl std::fmt::Display for BackoffError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(
            f,
            "ScreenCaptureKit consent backoff active ({:.0}s remaining); \
             waiting for the system prompt to be allowed",
            self.remaining.as_secs_f64()
        )
    }
}

impl std::error::Error for BackoffError {}

#[derive(Debug, Default)]
struct Gate {
    until: Option<Instant>,
    consecutive_declines: u32,
    warned: bool,
}

impl Gate {
    fn blocked(&self, now: Instant) -> Option<Duration> {
        let remaining = self.until?.checked_duration_since(now)?;
        (!remaining.is_zero()).then_some(remaining)
    }

    /// Returns the applied backoff and whether this episode still needs its
    /// one WARN. `None` means the failure is not a consent failure.
    fn note(&mut self, failure: ConsentFailure, now: Instant) -> Option<(Duration, bool)> {
        if failure == ConsentFailure::UserDeclined {
            self.consecutive_declines = self.consecutive_declines.saturating_add(1);
        }
        let backoff = failure.backoff(self.consecutive_declines)?;
        self.until = Some(now + backoff);
        let first_warning = !self.warned;
        self.warned = true;
        Some((backoff, first_warning))
    }

    fn clear(&mut self) {
        *self = Self::default();
    }
}

static GATE: Lazy<Mutex<Gate>> = Lazy::new(|| Mutex::new(Gate::default()));

fn with_gate<T>(f: impl FnOnce(&mut Gate) -> T) -> T {
    let mut gate = GATE.lock().unwrap_or_else(|e| e.into_inner());
    f(&mut gate)
}

/// Remaining backoff, if the gate is closed.
pub(crate) fn blocked() -> Option<Duration> {
    let now = Instant::now();
    with_gate(|gate| gate.blocked(now))
}

/// Cheap admission check before any native ScreenCaptureKit call.
pub(crate) fn ensure_allowed() -> anyhow::Result<()> {
    match blocked() {
        Some(remaining) => Err(Error::new(BackoffError { remaining })),
        None => Ok(()),
    }
}

/// Record a classified failure and close the gate. Returns the applied
/// backoff, or zero for non-consent failures.
pub(crate) fn note(failure: ConsentFailure) -> Duration {
    let now = Instant::now();
    let (backoff, first_warning) = match with_gate(|gate| gate.note(failure, now)) {
        Some(result) => result,
        None => return Duration::ZERO,
    };
    if first_warning {
        tracing::warn!(
            failure = ?failure,
            backoff_secs = backoff.as_secs(),
            "ScreenCaptureKit direct-capture consent is not granted; backing off native screen capture. Allow screenpipe in the macOS prompt to resume immediately."
        );
    }
    backoff
}

pub(crate) fn note_text(text: &str) -> ConsentFailure {
    let failure = classify_text(text);
    if failure != ConsentFailure::Other {
        note(failure);
    }
    failure
}

/// Any successful native ScreenCaptureKit call proves the prompt is resolved.
pub(crate) fn clear() {
    with_gate(Gate::clear);
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn stream_error_codes_map_to_their_recovery_action() {
        for (code, expected) in [
            (-3801, ConsentFailure::UserDeclined),
            (-3802, ConsentFailure::FailedToStart),
            (-3803, ConsentFailure::MissingEntitlements),
            (-3804, ConsentFailure::ConnectionInterrupted),
            (-3805, ConsentFailure::ConnectionInterrupted),
            (-3811, ConsentFailure::Other),
            (0, ConsentFailure::Other),
        ] {
            assert_eq!(classify_code(code), expected, "code {code}");
        }
        assert!(ConsentFailure::UserDeclined.is_consent());
        assert!(ConsentFailure::FailedToStart.is_consent());
        assert!(ConsentFailure::MissingEntitlements.is_consent());
        assert!(!ConsentFailure::ConnectionInterrupted.is_consent());
        assert!(!ConsentFailure::Other.is_consent());
    }

    #[test]
    fn formatted_native_errors_classify_without_parsing_titles() {
        assert_eq!(
            classify_text("SCStreamErrorDomain Code=-3802 \"The stream failed to start.\""),
            ConsentFailure::FailedToStart
        );
        assert_eq!(
            classify_text("Error { domain: \"SCStreamErrorDomain\", code: -3801 }"),
            ConsentFailure::UserDeclined
        );
        assert_eq!(
            classify_text("screencapturekit error (code=-3805) while stopping"),
            ConsentFailure::ConnectionInterrupted
        );
        assert_eq!(
            classify_text("screenshot scene layer (2560x1080): codec failure"),
            ConsentFailure::Other
        );
        assert_eq!(
            classify_text("timeout waiting for replayd"),
            ConsentFailure::Other
        );
    }

    #[test]
    fn repeated_declines_escalate_and_cap() {
        assert_eq!(user_declined_backoff(1), Duration::from_secs(60));
        assert_eq!(user_declined_backoff(2), Duration::from_secs(120));
        assert_eq!(user_declined_backoff(4), Duration::from_secs(480));
        assert_eq!(user_declined_backoff(10), Duration::from_secs(15 * 60));
        assert_eq!(
            user_declined_backoff(u32::MAX),
            Duration::from_secs(15 * 60)
        );
    }

    #[test]
    fn gate_blocks_until_backoff_expires_and_success_clears_it() {
        let mut gate = Gate::default();
        let now = Instant::now();
        assert_eq!(gate.blocked(now), None);
        assert_eq!(
            gate.note(ConsentFailure::FailedToStart, now),
            Some((Duration::from_secs(60), true))
        );
        assert_eq!(gate.blocked(now), Some(Duration::from_secs(60)));
        assert_eq!(
            gate.blocked(now + Duration::from_secs(59)),
            Some(Duration::from_secs(1))
        );
        assert_eq!(gate.blocked(now + Duration::from_secs(60)), None);

        // A second failure in the same episode does not warn again.
        assert_eq!(
            gate.note(ConsentFailure::FailedToStart, now),
            Some((Duration::from_secs(60), false))
        );
        gate.clear();
        assert_eq!(gate.blocked(now), None);
        assert_eq!(gate.consecutive_declines, 0);
        // A new episode warns again.
        assert_eq!(
            gate.note(ConsentFailure::UserDeclined, now),
            Some((Duration::from_secs(60), true))
        );
    }

    #[test]
    fn only_user_declines_escalate_and_other_failures_are_ignored() {
        let mut gate = Gate::default();
        let now = Instant::now();
        assert_eq!(
            gate.note(ConsentFailure::UserDeclined, now),
            Some((Duration::from_secs(60), true))
        );
        assert_eq!(
            gate.note(ConsentFailure::ConnectionInterrupted, now),
            Some((Duration::from_secs(5), false))
        );
        assert_eq!(
            gate.note(ConsentFailure::UserDeclined, now),
            Some((Duration::from_secs(120), false))
        );
        assert_eq!(gate.consecutive_declines, 2);
        assert_eq!(gate.note(ConsentFailure::Other, now), None);
        assert_eq!(gate.blocked(now), Some(Duration::from_secs(120)));
    }

    #[test]
    fn backoff_error_keeps_the_remaining_time_for_capture_paths() {
        let error = BackoffError {
            remaining: Duration::from_secs(42),
        };
        assert!(error.to_string().contains("42s"));
        assert!(Error::new(error).downcast_ref::<BackoffError>().is_some());
    }
}
