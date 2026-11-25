# screenpipe — AI that knows everything you've seen, said, or heard
# https://screenpipe.com

"""重放 039 已选主文件的基线读取与调用点搜索，保存实际命令/行号。"""
import hashlib
import json
import pathlib
import subprocess

ROOT = pathlib.Path(__file__).resolve().parents[1]
BASE = "c8f42f664c8faf112195da96a0ffc2f297475315"
SYMBOLS = [
    ["PipeManager::new", "start_scheduler(", "create_pipe("],
    ["pi_start_inner", "pi_prompt_inner", "subscribe_internal_agent_events"],
    ["event_driven_capture_loop(", "CaptureTrigger::"],
    ["spawn_write_drain_with(", "submit(WriteOp", "request_write_pause"],
    ["AudioManager::new(", "AudioManagerBuilder", "restart_central_handlers"],
    ["capture_filtered", "capture_monitor_frame_filtered", "evict_layers"],
    ["for_ai_admission", "to_recording_config", "reencrypt_store_file"],
    ["useSettings", "SettingsProvider", "flushPendingSettingsWrites"],
    ["ConnectionsSection", "MCP_OAUTH_PROVIDERS", "detectInstalledConnectionIds"],
    ["connections_api::router", "MCP_OAUTH_PROVIDER_URLS", "connector_id_for_mcp_url"],
    ["search_result_to_content_item", "OptionalPipePerms", "storage_snapshot_middleware"],
    ["MacosTreeWalker", "walk_focused_window", "clicked_window_browser_url"],
    ["update_show_screenpipe_shortcut", "get_local_api_config", "list_chat_entries_by_mtime"],
    ["start_health_check", "overlay_failure_subsystem", "set_boot_phase"],
    ['import("./index.js")', "create-pipe", "BackendHttpError"],
    ["WorkflowsApp", "WorkflowsView", "WorkflowDetail"],
    ["FamilyParser", "key_component", "family_parsers"],
    ["regex_then_ai", "RequiredPipeline", "redact_complete"],
    ["SecretStore::", "shared_secret_pool", "reencrypt_unencrypted_secrets"],
    ["Recorder::new", "start_paired_captures", "trigger_from_event"],
]
selection = json.loads((ROOT / "evidence/selection.json").read_text())
records = []
for row, symbols in zip(selection, SYMBOLS, strict=True):
    read_cmd = ["git", "show", f"{BASE}:{row['path']}"]
    blob = subprocess.check_output(read_cmd)
    command = ["git", "grep", "-n", "-F"]
    for symbol in symbols:
        command.extend(["-e", symbol])
    command.extend([BASE, "--", "apps", "crates", "packages", "scripts"])
    result = subprocess.run(command, stdout=subprocess.PIPE, check=False)
    assert result.returncode in (0, 1), (row["id"], result.returncode)
    hits = result.stdout.decode().splitlines()
    records.append({"id": row["id"], "path": row["path"], "read_command": read_cmd,
                    "read_exit": 0, "source_sha256": hashlib.sha256(blob).hexdigest(),
                    "lines": len(blob.decode().splitlines()), "symbols": symbols,
                    "search_command": command, "search_exit": result.returncode, "hits": hits})
assert len(records) == 20 and len({r["path"] for r in records}) == 20
(ROOT / "evidence/source-evidence.json").write_text(json.dumps(records, ensure_ascii=False, indent=2)+"\n")
print(f"passed: {len(records)} B blobs; {sum(len(r['hits']) for r in records)} symbol hits; commands and exit states saved")
