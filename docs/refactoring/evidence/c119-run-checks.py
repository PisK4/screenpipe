# screenpipe — AI that knows everything you've seen, said, or heard
# https://screenpipe.com

"""只执行 C119 已审查的离线合成白名单，不启动真实 ACP、登录或安装。"""

from pathlib import Path
import datetime
import hashlib
import json
import re
import shlex
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[3]
EVIDENCE = Path(__file__).resolve().parent
RUNTIME = """
claude_auth_overrides_shared_profile_and_secure_storage
claude_auth_isolation_leaves_other_agents_unchanged
claude_auth_login_and_restart_preserve_external_credentials
terminal_auth_meta_drives_a_cli_login
tool_names_normalize_across_every_wire_shape
a_scoped_session_allows_only_its_own_read_tools
screenpipe_mcp_uses_latest_published_package
agents_resolve_from_the_catalog
automatic_installer_only_trusts_the_exact_cursor_endpoint
cloud_token_is_forbidden_from_acp_processes
portable_extensions_receive_only_local_screenpipe_access
runtime_only_env_scrubs_every_secret_blob
external_auth_agents_use_their_cli_login
workspace_path_blocks_symlink_escape
read_capped_line_reads_normal_lines
read_capped_line_returns_trailing_line_without_newline
read_capped_line_bounds_and_truncates_oversized_line
bun_stderr_advances_install_to_start_without_fake_percentages
agent_defaults_match_the_advertised_option_kind
cloud_base_url_strips_the_gateway_v1_and_adds_the_dialect
cloud_routing_env_is_all_or_nothing
only_agents_that_honour_a_base_url_declare_cloud_routing
claude_adapter_launches_with_subscription_auth_hidden
claude_subscription_auth_methods_are_never_offered
bundled_tools_mcp_server_is_registered_alongside_screenpipe
portable_package_middleware_mounts_everywhere_except_native_pi
first_turn_context_always_includes_the_tools_hint
tools_hint_keeps_the_live_database_behind_screenpipe
self_improvement_context_uses_the_shared_engine_contract
bundled_acp_tools_expose_self_improvement_contract
screenpipe_agents_file_is_loaded_with_override_precedence
screenpipe_agents_file_is_optional_and_bounded
verified_result_survives_late_retriable_http2_cancel
terminal_result_directive_requires_a_valid_kind_state_title_and_target
protocol_preserves_prompt_error_before_terminal_cleanup
protocol_keeps_verified_result_when_prompt_ends_with_late_http2_cancel
protocol_keeps_late_http2_cancel_as_error_without_verified_result
protocol_rejects_pending_result_when_prompt_ends_with_late_http2_cancel
protocol_never_recovers_a_late_cancel_after_local_abort
incomplete_or_unrelated_failures_remain_errors
skills_budget_warning_is_kept_out_of_the_assistant_message
skills_budget_warning_alone_in_the_first_delta_is_dropped_entirely
strip_skills_budget_warning_handles_every_codex_variant
http_mcp_fallback_covers_the_stdio_hostile_agents
screenpipe_read_tools_auto_approve_prefer_always
approval_mode_defaults_safe_and_accepts_only_known_values
model_plan_denials_get_agent_specific_recovery_without_rewriting_discussion
terminal_leader_exit_cleans_up_background_descendants
""".split()
EXTRA = {
    "executor": [
        "agent_end_keeps_the_assembled_acp_answer",
        "scheduled_task_runtime_uses_the_scoped_token_and_remembers_provider_sessions",
    ],
    "schedule_extension": [
        "capability_is_versioned_and_explicit_per_operation",
        "unknown_versions_fail_closed",
        "mutation_uses_an_acp_custom_method",
        "client_capability_preserves_other_meta",
    ],
    "steering_extension": [
        "steering_requires_an_explicit_top_level_advertisement",
        "request_matches_the_shared_codex_and_claude_wire_contract",
        "response_accepts_every_advertised_adapter_outcome",
    ],
}
PATHS = [
    "Cargo.toml", "Cargo.lock", ".cargo/config.toml", "crates/screenpipe-core/Cargo.toml",
    *[f"crates/screenpipe-core/src/agents/acp/{name}" for name in (
        "runtime.rs", "runtime/event_projection.rs", "mod.rs", "executor.rs", "extensions.rs",
        "schedule_extension.rs", "steering_extension.rs",
    )],
    "crates/screenpipe-core/assets/acp/agents.json",
    "crates/screenpipe-core/assets/acp/screenpipe-tools.mjs",
    *[f"apps/screenpipe-app-tauri/src-tauri/src/{name}.rs" for name in ("pi", "main", "provider_automations")],
    "crates/screenpipe-engine/src/bin/screenpipe-engine.rs",
    "crates/screenpipe-engine/src/cli/pipe.rs",
]


def git(*args):
    return subprocess.check_output(["git", "-C", str(ROOT), *args], text=True)


def snapshot():
    pointers = {}
    for row in git("worktree", "list", "--porcelain").splitlines():
        if row.startswith("worktree "):
            root = Path(row[9:])
            pointer = root / ".specify/feature.json"
            pointers[str(root)] = hashlib.sha256(pointer.read_bytes()).hexdigest() if pointer.exists() else None
    control = ROOT.parent / "feature+refactor-control/docs/refactoring/evidence"
    return {
        "sources": {name: hashlib.sha256((ROOT / name).read_bytes()).hexdigest() for name in PATHS},
        "pointers": pointers,
        "protected_logs": {name: hashlib.sha256((control / name).read_bytes()).hexdigest()
                           for name in ("c119-acp-preflight.log", "c119-terminal-check.log")},
    }


def main():
    assert git("branch", "--show-current").strip() == "feature/refactor-c119-closure"
    assert not git("diff", "HEAD", "--", *PATHS), "被测生产源码或依赖已有 diff"
    assert len(RUNTIME) == 48 and sum(map(len, EXTRA.values())) == 9
    suites = {"runtime": RUNTIME, **EXTRA}
    tests = []
    for module, names in suites.items():
        source = (ROOT / f"crates/screenpipe-core/src/agents/acp/{module}.rs").read_text()
        for name in names:
            assert len(re.findall(r"\bfn " + re.escape(name) + r"\(", source)) == 1, name
            tests.append(f"agents::acp::{module}::tests::{name}")
    assert len(tests) == len(set(tests)) == 57
    before = snapshot()
    print("METADATA:", json.dumps({"observed": datetime.datetime.now().astimezone().isoformat(),
          "cwd": str(ROOT), "head": git("rev-parse", "HEAD").strip(),
          "diff_stat": git("diff", "--stat"), "snapshot": before}, ensure_ascii=False), flush=True)
    toolchain = Path(subprocess.check_output(["rustup", "which", "--toolchain", "stable", "rustc"], text=True).strip()).parent
    cargo_home, rustup_home = Path.home() / ".cargo", Path.home() / ".rustup"
    target = ROOT.parent / "feature+atomic-text-writer/target"
    assert target.is_dir() and (cargo_home / "registry").is_dir()
    with tempfile.TemporaryDirectory(prefix="screenpipe-c119-") as temporary:
        env = {
            "HOME": temporary, "TMPDIR": temporary,
            "PATH": f"{toolchain}:/usr/bin:/bin:/usr/sbin:/sbin:/opt/homebrew/bin",
            "CARGO_HOME": str(cargo_home), "RUSTUP_HOME": str(rustup_home), "RUSTUP_TOOLCHAIN": "stable",
            "CARGO_TARGET_DIR": str(target), "CARGO_NET_OFFLINE": "true", "CARGO_TERM_COLOR": "never",
            "LANG": "en_US.UTF-8", "LC_ALL": "en_US.UTF-8",
        }
        # 祖先仅供路径解析读取元数据，不枚举用户目录内容。
        allowed = [toolchain.parent, cargo_home / "registry", cargo_home / "git", ROOT, target]
        ancestors = sorted({p for path in allowed for p in path.parents
                            if p == Path.home() or Path.home() in p.parents}, key=str)
        exceptions = " ".join(f"(require-not (subpath {json.dumps(str(p))}))" for p in allowed)
        for name in (".global-cache", ".package-cache", ".package-cache-mutate"):
            exceptions += f" (require-not (literal {json.dumps(str(cargo_home / name))}))"
        for p in ancestors:
            exceptions += f" (require-not (literal {json.dumps(str(p))}))"
        literals = " ".join(f"(literal {json.dumps(str(p))})" for p in ancestors)
        profile = f'''(version 1)
(allow default)
(deny network*)
(deny file-read* (require-all (subpath {json.dumps(str(Path.home()))}) {exceptions}))
(deny file-read-data {literals})
(deny file-read* (subpath "/Library/Keychains"))'''
        for name in ("rustc", "cargo"):
            print(subprocess.check_output([str(toolchain / name), "--version"], env=env, text=True).strip(), flush=True)
        command = ["/usr/bin/sandbox-exec", "-p", profile, str(toolchain / "cargo"), "test", "--offline", "--locked",
                   "-p", "screenpipe-core", "--features", "acp", "--lib", "--", "--exact", "--test-threads=1", *tests]
        print("ENVIRONMENT:", json.dumps(env), flush=True)
        print("COMMAND:", shlex.join(command), flush=True)
        result = subprocess.run(command, cwd=ROOT, env=env, text=True, stdout=subprocess.PIPE,
                                stderr=subprocess.STDOUT, timeout=540)
        print(result.stdout, flush=True)
        print("EXIT:", result.returncode, flush=True)
        assert result.returncode == 0, "编译或测试失败；保留输出，不降低保护重试"
        assert "running 57 tests" in result.stdout and "57 passed; 0 failed" in result.stdout
        for test in tests:
            assert f"test {test} ... ok" in result.stdout, test
    assert snapshot() == before, "源码、依赖、指针或保护日志变化"
    print("RESULT: passed 57/57; sources/dependencies/pointers/protected logs unchanged", flush=True)


if __name__ == "__main__":
    main()
