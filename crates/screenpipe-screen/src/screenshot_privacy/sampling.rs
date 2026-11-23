// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

//! Native restoration-sampling policy.
//!
//! macOS captures the whole display and then restores allowed windows that
//! overlap an excluded surface with a window capture per frame. The capture is
//! process-wide throttled and cached here so a large scene cannot multiply
//! native work, and a failed capture only ever leaves the black mask in place.
//! This module owns the pure decision: reuse the last layer, skip native work,
//! or admit one sample. The runtime cache lives with the macOS capture code.

use std::time::{Duration, Instant};

/// Use a sampled layer without another native call for this long.
pub(crate) const LAYER_TTL: Duration = Duration::from_secs(5);
/// Minimum spacing between native samples across every monitor and scene retry.
pub(crate) const SAMPLE_MIN_INTERVAL: Duration = Duration::from_secs(5);
/// After a failed sample, do not retry that layer for this long.
pub(crate) const FAILURE_COOLDOWN: Duration = Duration::from_secs(60);
/// Native samples admitted by one `prepare` pass.
pub(crate) const MAX_SAMPLES_PER_PREPARE: usize = 4;
/// Cached layers retained per monitor.
pub(crate) const MAX_ENTRIES_PER_MONITOR: usize = 4;
/// Overlaps smaller than this cannot expose meaningful content; skip the
/// native call and keep the black mask.
pub(crate) const MIN_RESTORE_AREA: u64 = 16;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(crate) enum SampleDecision {
    /// A policy-compatible cached layer exists and is still usable.
    Reuse,
    /// No native call is admitted and no layer is available: leave the black
    /// redaction in place. This only ever hides more pixels.
    Skip,
    /// Admit exactly one native sample.
    Sample,
}

/// Cache timestamps relevant to the decision. `captured_at` is `None` for a
/// failure-only entry that has no pixels to reuse.
#[derive(Clone, Copy, Debug)]
pub(crate) struct Entry {
    pub captured_at: Option<Instant>,
    pub failed_until: Option<Instant>,
}

pub(crate) fn decide(
    now: Instant,
    entry: Option<Entry>,
    last_global_attempt: Option<Instant>,
    samples_left: usize,
) -> SampleDecision {
    let cached = entry.and_then(|entry| entry.captured_at);
    if samples_left == 0 {
        // 名额耗尽只应停止新的原生采样，不该连带丢弃已经缓存的图层：缓存
        // 里的像素本来就来自允许窗口，复用它们不会多花一次原生调用，却能
        // 让排在后面的真实应用窗口显示出来。
        return if cached.is_some() {
            SampleDecision::Reuse
        } else {
            SampleDecision::Skip
        };
    }
    if let Some(entry) = entry {
        if entry.failed_until.is_some_and(|until| now < until) {
            return if cached.is_some() {
                SampleDecision::Reuse
            } else {
                SampleDecision::Skip
            };
        }
        if cached.is_some_and(|at| now.saturating_duration_since(at) < LAYER_TTL) {
            return SampleDecision::Reuse;
        }
    }
    // The interval is process-wide: concurrent displays and scene reselection
    // share one native permission prompt, not one budget each.
    if last_global_attempt.is_some_and(|at| now.saturating_duration_since(at) < SAMPLE_MIN_INTERVAL)
    {
        return if cached.is_some() {
            SampleDecision::Reuse
        } else {
            SampleDecision::Skip
        };
    }
    SampleDecision::Sample
}

#[cfg(test)]
mod tests {
    use super::*;

    fn at(base: Instant, seconds: i64) -> Instant {
        if seconds >= 0 {
            base + Duration::from_secs(seconds as u64)
        } else {
            base - Duration::from_secs((-seconds) as u64)
        }
    }

    #[test]
    fn fresh_layer_reuses_without_a_native_call() {
        let base = Instant::now();
        let entry = Entry {
            captured_at: Some(at(base, 0)),
            failed_until: None,
        };
        assert_eq!(
            decide(at(base, 4), Some(entry), Some(at(base, 0)), 4),
            SampleDecision::Reuse
        );
        assert_eq!(
            decide(at(base, 5), Some(entry), Some(at(base, 0)), 4),
            SampleDecision::Sample
        );
    }

    #[test]
    fn expired_layer_reuses_while_the_global_interval_is_closed() {
        let base = Instant::now();
        let entry = Entry {
            captured_at: Some(at(base, 0)),
            failed_until: None,
        };
        assert_eq!(
            decide(at(base, 6), Some(entry), Some(at(base, 4)), 4),
            SampleDecision::Reuse
        );
        assert_eq!(
            decide(at(base, 9), Some(entry), Some(at(base, 4)), 4),
            SampleDecision::Sample
        );
    }

    #[test]
    fn missing_layer_waits_instead_of_sampling_inside_the_interval() {
        let base = Instant::now();
        assert_eq!(
            decide(at(base, 2), None, Some(at(base, 0)), 4),
            SampleDecision::Skip
        );
        assert_eq!(
            decide(at(base, 6), None, Some(at(base, 0)), 4),
            SampleDecision::Sample
        );
    }

    #[test]
    fn per_prepare_budget_ends_native_work() {
        let base = Instant::now();
        assert_eq!(decide(at(base, 60), None, None, 0), SampleDecision::Skip);
        let entry = Entry {
            captured_at: Some(at(base, 0)),
            failed_until: None,
        };
        // 名额耗尽只停止新的原生采样；已有缓存仍然复用，否则排在预算之后的
        // 真实应用窗口会被永久留在黑底之下。
        assert_eq!(
            decide(at(base, 60), Some(entry), None, 0),
            SampleDecision::Reuse
        );
    }

    #[test]
    fn failure_cooldown_never_retries_native_sampling() {
        let base = Instant::now();
        let failed = Entry {
            captured_at: Some(at(base, 0)),
            failed_until: Some(at(base, 60)),
        };
        assert_eq!(
            decide(at(base, 30), Some(failed), None, 4),
            SampleDecision::Reuse
        );
        let empty = Entry {
            captured_at: None,
            failed_until: Some(at(base, 60)),
        };
        assert_eq!(
            decide(at(base, 30), Some(empty), None, 4),
            SampleDecision::Skip
        );
        // After the cooldown, a new attempt is allowed.
        assert_eq!(
            decide(at(base, 61), Some(failed), None, 4),
            SampleDecision::Sample
        );
    }

    #[test]
    fn every_key_shares_one_global_attempt_interval() {
        let base = Instant::now();
        let on_time = Entry {
            captured_at: Some(at(base, 0)),
            failed_until: None,
        };
        let stale = Entry {
            captured_at: Some(at(base, -5)),
            failed_until: None,
        };
        assert_eq!(
            decide(at(base, 1), Some(on_time), Some(at(base, 0)), 4),
            SampleDecision::Reuse
        );
        assert_eq!(
            decide(at(base, 1), Some(stale), Some(at(base, 0)), 4),
            SampleDecision::Reuse
        );
        assert_eq!(
            decide(at(base, 1), None, Some(at(base, 0)), 4),
            SampleDecision::Skip
        );
    }
}
