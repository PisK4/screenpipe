# Telemetry Support Context

<!-- doc-covers: crates/screenpipe-telemetry-wire -->
<!-- doc-verified: d95be6cfc -->

> **Retired for the local product (2026-11-21).** The 007 local-product cut
> removed PostHog, Sentry, usage reporting, referral/checkout and support-upload
> paths from the desktop app, engine, npm CLI wrapper, SDK and MCP server. The
> support-identity contract below no longer applies to those surfaces.

## Current state

- No analytics or crash sender is initialized by the local desktop app,
  `screenpipe-engine`, the npm CLI wrapper, the SDK or the MCP server. A missing
  telemetry opt-in is never interpreted as permission to send.
- `SCREENPIPE_SUPPORT_ID` and its aliases are not read by the local product.
  Searching for `SCREENPIPE_SUPPORT_ID`, `SCREENPIPE_TELEMETRY_ID` or
  `SCREENPIPE_CUSTOMER_ID` outside `docs/` and generated/vendor trees returns no
  product consumer.
- The `--disable-telemetry` CLI flag, the SDK `telemetry` option and related
  environment variables were removed as breaking changes. Passing them is not a
  supported no-op in the local product.
- `crates/screenpipe-telemetry-wire` still defines the wire format consumed by
  `crates/screenpipe-gateway` (server-side, out of scope for 007). The local
  edition neither links nor calls it.
- Local diagnostics remain local: logs, `/health`, `last-panic.log` and resource
  sampling are files/routes on the device, not uploads.

## Historical contract

Before the cut, embedding customers could attach a stable non-PII support
identity to Screenpipe's telemetry pipeline so support could filter Sentry
errors and PostHog events by customer, deployment or host app. That pipeline,
its environment variables and the `--disable-telemetry` escape hatch are gone
from the local product. Retirement evidence, including the zero-sender
inventory and network matrix, lives in
`specs/007-telemetry-gates-retirement/`.