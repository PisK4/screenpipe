// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com
// 仅校验合成合同及数据保留不变量，不执行产品迁移、resolver 或网络请求。

const fixturePath = process.argv[2] ?? `${import.meta.dir}/local-ai-provider-cases.json`;
const fixture = await Bun.file(fixturePath).json();
const errors = [];
let assertions = 0;
const check = (condition, message) => {
	assertions += 1;
	if (!condition) errors.push(message);
};
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const requestCounters = ["modelCatalog", "cloudInference", "inference", "connectionTest"];
const sideEffectCounters = ["spawn", "modelsJsonWrite", "authJsonWrite", "extensionInstall", "storeWrite", "presetRewrite"];
const migrationCounters = ["storeWriteAttempts", "storeWrites", "connectionCreates", "presetRewrites"];
const operations = new Set(["selection", "settings_save", "start", "resolve_endpoint", "execute_once"]);
const categories = new Set(["unconfigured", "needs_repair", "executable", "compatibility_control"]);
const states = new Set(["pre_migration", "post_migration"]);
const protocols = new Set(["openai-completions", "openai-codex-responses", "anthropic-messages", "gemini", "ollama"]);
const resolverCodes = ["missing_connection", "missing_model", "disabled_model", "missing_endpoint", "missing_credential", "unsupported_protocol"];
const errorKinds = new Set(Object.keys(fixture.conventions.errorKinds));
const requiredCaseIds = [
	"missing-provider", "null-provider", "unknown-provider", "legacy-cloud", "legacy-cloud-with-token", "legacy-pi-alias",
	"unconfigured-local-ai", "missing-model", "blank-custom-url", "malformed-custom-url", "non-http-custom-url",
	"stale-preset-id", "zero-defaults", "multiple-defaults", "multiple-presets-preserve", "valid-local-no-key", "valid-byok-compatible",
	"gateway-custom", "gateway-openai-origin-equivalent", "gateway-anthropic-override", "gateway-native-ollama-override",
	"default-openai-endpoint", "default-anthropic-endpoint", "default-native-ollama-endpoint",
	"connection-unbound", "connection-reference-stale", "connection-model-missing", "connection-model-disabled",
	"connection-endpoint-missing", "connection-credential-missing", "connection-protocol-unsupported", "connection-source-of-truth",
	"bound-missing-provider", "bound-null-provider", "bound-unknown-provider", "bound-cloud-provider",
];
const requiredMigrationIds = [
	"migration-key-move", "migration-rerun", "migration-existing-binding", "migration-id-collision", "migration-matching-id-reuse",
	"migration-save-failure", "migration-skips-unsupported", "migration-no-merge", "migration-empty-model",
];
const defaultEndpointControls = {openai: "default-openai-endpoint", anthropic: "default-anthropic-endpoint", "native-ollama": "default-native-ollama-endpoint"};
const seenIds = new Set();
const checkIdentity = (c) => {
	check(typeof c.id === "string" && c.id.length > 0, "case id missing");
	check(!seenIds.has(c.id), `duplicate case id: ${c.id}`);
	seenIds.add(c.id);
	check(states.has(c.inputState), `${c.id}: inputState invalid`);
	check(Array.isArray(c.requirements) && c.requirements.length > 0 && c.requirements.every(r => /^(FR|SC)-\d{3}$/.test(r)), `${c.id}: requirements invalid`);
};
const checkGraphShape = (state, label) => {
	check(Array.isArray(state?.presets) && state.presets.length > 0, `${label}: presets missing`);
	check(Array.isArray(state?.connections), `${label}: connections missing`);
	const ids = new Set();
	for (const p of state?.presets ?? []) {
		check(typeof p.id === "string" && p.id.length > 0 && !ids.has(p.id), `${label}: invalid/duplicate preset id`);
		ids.add(p.id);
		check(typeof p.prompt === "string" && p.prompt.length > 0, `${label}/${p.id}: prompt missing`);
		check(Number.isInteger(p.maxTokens) && p.maxTokens > 0 && Number.isInteger(p.maxContextChars) && p.maxContextChars > 0, `${label}/${p.id}: limits invalid`);
	}
	const connectionIds = new Set();
	for (const c of state?.connections ?? []) {
		check(typeof c.id === "string" && c.id.length > 0 && !connectionIds.has(c.id), `${label}: invalid/duplicate connection id`);
		connectionIds.add(c.id);
		check(typeof c.protocol === "string" && typeof c.endpoint === "string", `${label}/${c.id}: protocol/endpoint missing`);
		check(c.apiKey === null || typeof c.apiKey === "string", `${label}/${c.id}: key invalid`);
		check(Array.isArray(c.models), `${label}/${c.id}: models missing`);
		const modelIds = new Set();
		for (const m of c.models ?? []) {
			check(typeof m.id === "string" && m.id.length > 0 && !modelIds.has(m.id), `${label}/${c.id}: invalid/duplicate model id`);
			modelIds.add(m.id);
			check(typeof m.enabled === "boolean" && typeof m.source === "string", `${label}/${c.id}/${m.id}: model metadata missing`);
		}
	}
};
const checkCounters = (value, keys, label) => {
	check(equal(Object.keys(value ?? {}), keys), `${label}: counter keys mismatch`);
	for (const key of keys) check(Number.isInteger(value?.[key]) && value[key] >= 0, `${label}: invalid ${key}`);
};
check(fixture.fixtureVersion === 2, "fixtureVersion must be 2");
check(fixture.syntheticOnly === true, "syntheticOnly must be true");
check(Array.isArray(fixture.cases) && Array.isArray(fixture.migrationCases), "case arrays missing");
check(equal(fixture.conventions.resolverErrorCodes, resolverCodes), "resolver code contract mismatch");
check(/^[a-f0-9]{40}$/.test(fixture.source.connectionBaseline), "connection baseline missing");

for (const c of fixture.cases ?? []) {
	checkIdentity(c);
	checkGraphShape(c.input, c.id);
	check(operations.has(c.operation), `${c.id}: operation invalid`);
	const e = c.expected ?? {};
	const requests = e.requests ?? {};
	const effects = e.sideEffects ?? {};
	check(errorKinds.has(e.errorKind), `${c.id}: errorKind invalid`);
	check(categories.has(e.category), `${c.id}: category invalid`);
	check(e.resolverError === null || resolverCodes.includes(e.resolverError), `${c.id}: resolverError invalid`);
	checkCounters(requests, requestCounters, `${c.id}: requests`);
	checkCounters(effects, sideEffectCounters, `${c.id}: effects`);
	check(requests.cloudInference === 0, `${c.id}: hosted inference forbidden`);
	if (e.category === "needs_repair" || e.category === "unconfigured") {
		check(e.executionAllowed === false && requestCounters.every(k => requests[k] === 0), `${c.id}: invalid configuration must not execute`);
		check(effects.spawn === 0 && effects.modelsJsonWrite === 0 && effects.authJsonWrite === 0 && effects.extensionInstall === 0, `${c.id}: rejection has preparation effects`);
		check(e.errorKind !== "none", `${c.id}: rejection error missing`);
	}
	if (e.category === "executable") {
		check(c.inputState === "post_migration" && e.executionAllowed === true && e.errorKind === "none", `${c.id}: executable requires current graph`);
		const p = c.input.presets.find(p => p.id === e.selectedPresetId);
		const connection = c.input.connections.find(x => x.id === p?.connectionId);
		const model = connection?.models.find(m => m.id === p?.model);
		check(Boolean(p && connection && model?.enabled === true), `${c.id}: executable graph incomplete`);
		check(protocols.has(connection?.protocol), `${c.id}: executable protocol invalid`);
		check(connection?.endpoint === e.resolvedEndpoint, `${c.id}: endpoint must come from connection`);
		check(!["anthropic-messages", "gemini"].includes(connection?.protocol) || Boolean(connection?.apiKey?.trim()), `${c.id}: credential required`);
		check(requests.modelCatalog === 0, `${c.id}: catalog unexpected`);
		if (c.operation === "execute_once") {
			check(requests.inference === 1, `${c.id}: execute_once inference must be 1`);
			const target = new URL(e.resolvedEndpoint);
			check(["127.0.0.1", "localhost", "[::1]"].includes(target.hostname), `${c.id}: execution target must be local fixture`);
		}
		if (e.resolvedSnapshot && connection && model && p) {
			check(equal(e.resolvedSnapshot, {connectionId:connection.id,protocol:connection.protocol,url:connection.endpoint,apiKey:connection.apiKey,model:model.id,maxTokens:model.maxTokens ?? p.maxTokens,maxContextChars:model.maxContextChars ?? p.maxContextChars}), `${c.id}: snapshot/limits source mismatch`);
		}
	}
	if (e.legacyProviderPreserved) {
		const p = c.input.presets[0];
		const rule = e.legacyProviderPreserved;
		check(Object.hasOwn(p, "provider") === rule.present && (!rule.present || equal(p.provider, rule.value)), `${c.id}: legacy provider preservation mismatch`);
	}
	if (c.inputBoundary === "resolver_only" || e.resolverError === "unsupported_protocol") {
		check(c.inputBoundary === "resolver_only" && fixture.conventions.resolverOnlyCases.caseIds.includes(c.id), `${c.id}: unsupported runtime input must be resolver-only`);
	}
	if (e.resolverError) {
		const p = c.input.presets[0];
		const connection = c.input.connections.find(x => x.id === p?.connectionId);
		const model = connection?.models.find(m => m.id === p?.model?.trim());
		const condition = {
			missing_connection: !p?.connectionId || !connection,
			missing_model: Boolean(connection && !model),
			disabled_model: Boolean(model && model.enabled === false),
			missing_endpoint: Boolean(connection && !connection.endpoint.trim()),
			missing_credential: Boolean(connection && ["anthropic-messages", "gemini"].includes(connection.protocol) && !connection.apiKey?.trim()),
			unsupported_protocol: Boolean(connection && !protocols.has(connection.protocol)),
		}[e.resolverError];
		check(c.inputState === "post_migration" && condition === true, `${c.id}: resolver error input mismatch`);
	}
	if (c.operation === "resolve_endpoint") {
		check(c.inputState === "pre_migration" && e.category === "compatibility_control" && e.executionAllowed === false, `${c.id}: legacy default control cannot execute`);
		check(requestCounters.every(k => requests[k] === 0) && sideEffectCounters.every(k => effects[k] === 0), `${c.id}: compatibility control must be pure`);
	}
	if (e.errorKind === "managed_endpoint") {
		check(new URL(e.resolvedEndpoint).origin === new URL(fixture.gateway.defaultEndpoint).origin && e.forbidsFallback === true, `${c.id}: managed endpoint mismatch`);
	}
	if (e.preserved) {
		check(equal(e.preserved.presetIds, c.input.presets.map(p => p.id)), `${c.id}: preserved ids mismatch`);
		for (const [id, fields] of Object.entries(e.preserved.fields ?? {})) {
			const p = c.input.presets.find(p => p.id === id);
			for (const [key, value] of Object.entries(fields)) check(equal(p?.[key], value), `${c.id}/${id}: preservation mismatch ${key}`);
		}
		if (e.preserved.connections) check(equal(e.preserved.connections, c.input.connections), `${c.id}: preserved connections mismatch`);
		check(effects.presetRewrite === 0, `${c.id}: preservation must not rewrite presets`);
	}
}

// 比较声明的前后状态和允许变更，不复制生产 migration 作为预期生成器。
for (const c of fixture.migrationCases ?? []) {
	checkIdentity(c);
	check(c.operation === "migrate_settings", `${c.id}: migration operation invalid`);
	checkGraphShape(c.input, c.id);
	const e = c.expected;
	const after = e.persistedState;
	checkGraphShape(after, `${c.id}: persisted`);
	check(e.noNetwork === true, `${c.id}: migration must be offline`);
	checkCounters(e.migrationEffects, migrationCounters, `${c.id}: migration effects`);
	check(equal(after.unrelated, c.input.unrelated), `${c.id}: unrelated settings changed`);
	check(equal(after.presets.map(p => p.id), c.input.presets.map(p => p.id)), `${c.id}: preset identities changed`);
	for (const old of c.input.connections) check(equal(after.connections.find(x => x.id === old.id), old), `${c.id}: existing connection overwritten`);
	let changedPresets = 0;
	for (const p of c.input.presets) {
		const next = after.presets.find(n => n.id === p.id);
		if (!equal(p, next)) changedPresets += 1;
		for (const key of Object.keys(p).filter(k => !["connectionId", "apiKey"].includes(k))) check(equal(next?.[key], p[key]), `${c.id}/${p.id}: protected ${key} changed`);
		if (p.connectionId) check(equal(p, next), `${c.id}/${p.id}: existing binding changed`);
		if (e.outcome === "migrated" && !p.connectionId) {
			const target = after.connections.find(x => x.id === next?.connectionId);
			check(Boolean(target && next.apiKey === ""), `${c.id}/${p.id}: key move/binding incomplete`);
			check(target?.apiKey === (p.apiKey || null), `${c.id}/${p.id}: credential lost`);
			check(target?.endpoint === p.url, `${c.id}/${p.id}: migrated endpoint changed`);
			check(target?.models.every(m => !("maxTokens" in m) && !("maxContextChars" in m)), `${c.id}/${p.id}: preset limits copied to model`);
			check(p.model ? target?.models.some(m => m.id === p.model.trim() && m.enabled === true) : target?.models.length === 0, `${c.id}/${p.id}: migrated model mismatch`);
		}
	}
	const creates = after.connections.filter(x => !c.input.connections.some(old => old.id === x.id)).length;
	check(e.migrationEffects.connectionCreates === creates && e.migrationEffects.presetRewrites === changedPresets, `${c.id}: committed effect counts mismatch`);
	check(e.migrationEffects.storeWrites <= e.migrationEffects.storeWriteAttempts, `${c.id}: writes exceed attempts`);
	if (e.outcome === "migrated") {
		check(e.migrationEffects.storeWrites === 1 && changedPresets > 0, `${c.id}: migration requires one batch commit`);
		check(e.rerun?.changed === false && e.rerun.persistedUnchanged === true, `${c.id}: rerun contract missing`);
	} else {
		check(["unchanged", "blocked_conflict", "save_failed"].includes(e.outcome), `${c.id}: migration outcome invalid`);
		check(equal(after, {presets:c.input.presets,connections:c.input.connections,unrelated:c.input.unrelated}), `${c.id}: failed/unchanged migration changed persisted state`);
		check(e.migrationEffects.storeWrites === 0, `${c.id}: failed/unchanged migration committed`);
		if(e.outcome === "save_failed") check(c.input.failureInjection === "settings_write" && e.migrationEffects.storeWriteAttempts === 1, `${c.id}: write failure injection missing`);
	}
}
for (const id of [...requiredCaseIds, ...requiredMigrationIds]) check(seenIds.has(id), `required case missing: ${id}`);
check(fixture.cases.length === requiredCaseIds.length && fixture.migrationCases.length === requiredMigrationIds.length, "unexpected case counts");
for (const origin of fixture.gateway.originEquivalents) check(new URL(origin).origin === new URL(fixture.gateway.defaultEndpoint).origin, `origin mismatch: ${origin}`);
for (const [provider, id] of Object.entries(defaultEndpointControls)) check(fixture.cases.find(c => c.id === id)?.expected.resolvedEndpoint === fixture.providerEndpointDefaults[provider].defaultUrl, `${provider}: default endpoint mismatch`);
const text = await Bun.file(fixturePath).text();
check(!/sk-[A-Za-z0-9]{10,}/.test(text), "secret-like token found");
check(!/AKIA[0-9A-Z]{16}/.test(text), "secret-like AWS key found");
check(!/Bearer\s+[A-Za-z0-9._-]{10,}/.test(text), "secret-like bearer found");
if (errors.length) {
	console.error(errors.join("\n"));
	process.exit(1);
}
const coverage = {};
for(const c of fixture.cases) coverage[c.expected.category] = (coverage[c.expected.category] ?? 0) + 1;
console.log(JSON.stringify({fixture:fixture.fixtureId,fixtureVersion:fixture.fixtureVersion,cases:fixture.cases.length,migrationCases:fixture.migrationCases.length,coverage,assertions,errors:0,defaultEndpointControls:Object.keys(defaultEndpointControls)}));
