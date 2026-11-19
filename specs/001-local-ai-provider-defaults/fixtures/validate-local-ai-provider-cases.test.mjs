// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com
// 故意损坏合成副本，确认校验器能拒绝连接断链、凭据丢失和计数混淆。
import { afterAll, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = mkdtempSync(join(tmpdir(), "screenpipe-001-fixture-check-"));
const source = await Bun.file(`${import.meta.dir}/local-ai-provider-cases.json`).json();
const validator = `${import.meta.dir}/validate-local-ai-provider-cases.mjs`;
afterAll(() => rmSync(root, { recursive: true, force: true }));
const run = async (name, mutate) => {
	const value = structuredClone(source);
	mutate(value);
	const path = join(root, `${name}.json`);
	await Bun.write(path, JSON.stringify(value));
	const result = Bun.spawnSync([process.execPath, validator, path]);
	return { exitCode: result.exitCode, stderr: result.stderr.toString() };
};

test("完整 version 2 合同通过", async () => {
	expect((await run("valid", () => {})).exitCode).toBe(0);
});

const mutations = [
	["dangling", f => { f.cases.find(c => c.id === "valid-local-no-key").input.connections = []; }, "executable graph incomplete"],
	["lost-key", f => { f.migrationCases.find(c => c.id === "migration-key-move").expected.persistedState.connections[0].apiKey = null; }, "credential lost"],
	["collision-overwrite", f => { f.migrationCases.find(c => c.id === "migration-id-collision").expected.persistedState.connections[0].endpoint = "http://127.0.0.1:18083/overwritten"; }, "existing connection overwritten"],
	["failed-clear", f => { f.migrationCases.find(c => c.id === "migration-save-failure").expected.persistedState.presets[0].apiKey = ""; }, "failed/unchanged migration changed persisted state"],
	["legacy-execute", f => { f.cases.find(c => c.id === "default-openai-endpoint").expected.executionAllowed = true; }, "legacy default control cannot execute"],
	["wrong-resolver-input", f => { f.cases.find(c => c.id === "connection-model-disabled").input.connections[0].models[0].enabled = true; }, "resolver error input mismatch"],
	["bound-provider-coercion", f => { f.cases.find(c => c.id === "bound-unknown-provider").input.presets[0].provider = "custom"; }, "legacy provider preservation mismatch"],
	["unsupported-persistence", f => { delete f.cases.find(c => c.id === "connection-protocol-unsupported").inputBoundary; }, "unsupported runtime input must be resolver-only"],
	["phase-count", f => { f.migrationCases.find(c => c.id === "migration-key-move").expected.migrationEffects.connectionCreates = 0; }, "committed effect counts mismatch"],
	["wrong-key-source", f => { f.cases.find(c => c.id === "connection-source-of-truth").expected.resolvedSnapshot.apiKey = "SYNTHETIC_OLD_KEY_MARKER_DO_NOT_USE"; }, "snapshot/limits source mismatch"],
];
for (const [name, mutate, diagnostic] of mutations) {
	test(`拒绝损坏副本：${name}`, async () => {
		const result = await run(name, mutate);
		expect(result.exitCode).toBe(1);
		expect(result.stderr).toContain(diagnostic);
	});
}
