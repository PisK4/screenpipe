// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { matchesGlob, resolve } from "node:path";
import { readGatewayLedger, writeGatewayLedger } from "./gateway-request-ledger.js";
import { E2E_DATA_DIR, E2E_RUN_ID } from "./app-launcher.js";

const DESKTOP_SPECS = [
  "chat-local-ai-gateway.spec.ts",
  "chat-new-chat-first-message-ux.spec.ts",
  "local-ai-preset-lifecycle.spec.ts",
  "daily-summary-local-provider.spec.ts",
];
const PROBE_PATH = "/__e2e_ledger_probe";
const ledgerPath = resolve(E2E_DATA_DIR, "desktop-hosted-gateway-requests.json");
type GatewayRequest = { method: string; path: string };

export function validateDesktopLocalAiSelection(specs: string[], enabled: boolean): void {
  const explicitlySelected = specs.some((spec) => DESKTOP_SPECS.some((name) =>
    matchesGlob(resolve("e2e", "specs", name), resolve(spec)) || matchesGlob(name, spec),
  ));
  if (explicitlySelected && !enabled) {
    throw new Error("Selected desktop AI spec requires SCREENPIPE_E2E_DESKTOP_LOCAL_AI=true");
  }
}

export async function startDesktopGatewaySink() {
  const requests: GatewayRequest[] = [];
  let seq = 0;
  const flush = () => writeGatewayLedger(ledgerPath, { runId: E2E_RUN_ID, seq: ++seq, writtenAt: Date.now(), requests });
  const server = createServer((request, response) => {
    const path = new URL(request.url ?? "/", "http://127.0.0.1").pathname;
    if (path === PROBE_PATH && request.method === "GET") {
      flush();
      response.writeHead(204).end();
      return;
    }
    requests.push({ method: request.method ?? "UNKNOWN", path });
    flush();
    request.resume();
    response.writeHead(503).end();
  });
  flush();
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      server.off("error", reject);
      resolve();
    });
  });
  return {
    baseUrl: `http://127.0.0.1:${(server.address() as AddressInfo).port}/v1`,
    dispose: () => new Promise<void>((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    }),
  };
}

export async function readDesktopGatewaySink() {
  const baseUrl = process.env.SCREENPIPE_E2E_AI_GATEWAY_URL;
  const url = baseUrl ? new URL(baseUrl) : null;
  if (!url || url.protocol !== "http:" || url.hostname !== "127.0.0.1" || !url.port ||
      url.pathname !== "/v1" || url.username || url.password || url.search || url.hash) {
    throw new Error("Desktop hosted AI recorder is not configured on loopback");
  }
  const before = readGatewayLedger<GatewayRequest>(ledgerPath, "desktop hosted gateway");
  const response = await fetch(new URL(PROBE_PATH, url), { signal: AbortSignal.timeout(5_000), redirect: "error" });
  const after = readGatewayLedger<GatewayRequest>(ledgerPath, "desktop hosted gateway");
  if (response.status !== 204 || after.seq <= before.seq) {
    throw new Error("Desktop hosted AI recorder did not record the probe");
  }
  return after;
}
