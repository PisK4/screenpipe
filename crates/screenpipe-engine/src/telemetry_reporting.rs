// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

use std::time::Duration;

/// Healthy diagnostics are summaries, not activity events. Local sampling and
/// failure checks keep their existing cadence.
pub const DESKTOP_DIAGNOSTIC_REPORT_INTERVAL: Duration = Duration::from_secs(5 * 60);
pub const CLI_DIAGNOSTIC_REPORT_INTERVAL: Duration = Duration::from_secs(15 * 60);

/// Routine CPU/RAM fleet summaries are hourly. Keep local resource sampling
/// and recording-pipeline health reporting independent of this upload cadence.
pub const RESOURCE_DIAGNOSTIC_REPORT_INTERVAL: Duration = Duration::from_secs(60 * 60);

const FINAL_REPORT_TIMEOUT: Duration = Duration::from_millis(750);

/// Shared by resource and pipeline reporters in one engine generation. Flushes
/// run concurrently and cannot hold up graceful quit on a slow network.
#[derive(Default)]
pub struct DiagnosticShutdown {
    stop: tokio_util::sync::CancellationToken,
    tasks: tokio_util::task::TaskTracker,
}

impl DiagnosticShutdown {
    pub(crate) fn track(
        &self,
        future: impl std::future::Future<Output = ()> + Send + 'static,
    ) -> impl std::future::Future<Output = ()> + Send + 'static {
        self.tasks.track_future(future)
    }

    pub(crate) async fn cancelled(&self) {
        self.stop.cancelled().await;
    }

    /// Best effort: a network failure must not prevent quitting or restarting.
    pub async fn flush(&self) {
        self.stop.cancel();
        self.tasks.close();
        if tokio::time::timeout(Duration::from_secs(1), self.tasks.wait())
            .await
            .is_err()
        {
            tracing::debug!("diagnostic shutdown flush timed out");
        }
    }
}

pub(crate) async fn finish_report(report: impl std::future::Future<Output = ()>) {
    if tokio::time::timeout(FINAL_REPORT_TIMEOUT, report)
        .await
        .is_err()
    {
        tracing::debug!("final diagnostic report timed out");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test(start_paused = true)]
    async fn shutdown_flushes_latest_partial_window_without_waiting_for_timer() {
        use std::sync::{
            atomic::{AtomicU64, Ordering},
            Arc,
        };
        let shutdown = Arc::new(DiagnosticShutdown::default());
        let latest = Arc::new(AtomicU64::new(0));
        let (tx, rx) = tokio::sync::oneshot::channel();
        let signal = shutdown.clone();
        let snapshot = latest.clone();
        let task = tokio::spawn(shutdown.track(async move {
            signal.cancelled().await;
            finish_report(async move {
                let _ = tx.send(snapshot.load(Ordering::Relaxed));
            })
            .await;
        }));
        latest.store(123, Ordering::Relaxed);
        // No five-minute tick has elapsed. The final snapshot is fresh.
        shutdown.flush().await;
        assert_eq!(rx.await.unwrap(), 123);
        task.await.unwrap();
        // Repeated shutdown must not emit another report or hang.
        shutdown.flush().await;
    }

    #[tokio::test(start_paused = true)]
    async fn slow_final_upload_is_cancelled_without_holding_up_quit() {
        use std::sync::Arc;
        let shutdown = Arc::new(DiagnosticShutdown::default());
        let signal = shutdown.clone();
        let task = tokio::spawn(shutdown.track(async move {
            signal.cancelled().await;
            finish_report(std::future::pending()).await;
        }));
        let start = tokio::time::Instant::now();
        shutdown.flush().await;
        assert!(start.elapsed() <= Duration::from_secs(1));
        task.await.unwrap();
    }

    #[tokio::test]
    async fn aborted_router_reporter_does_not_leave_flush_waiting_for_a_dead_task() {
        let shutdown = DiagnosticShutdown::default();
        let task = tokio::spawn(shutdown.track(std::future::pending()));
        task.abort();
        let _ = task.await;
        shutdown.flush().await;
    }
}
