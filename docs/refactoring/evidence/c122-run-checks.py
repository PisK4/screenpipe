# screenpipe — AI that knows everything you've seen, said, or heard
# https://screenpipe.com

"""C122 的固定离线合成测试白名单；不启动 Pi、Bun 或业务流程。"""

from pathlib import Path
import contextlib
import datetime
import hashlib
import json
import re
import shlex
import shutil
import subprocess
import tempfile
import traceback

ROOT = Path(__file__).resolve().parents[3]
BASE = 'c6760e8a369a40cfb43cfa711353d2085715077a'
SOURCE = 'crates/screenpipe-core/src/agents/pi.rs'
BLOB = 'f406860e2b38c1f2a8860e6d10ec40647c1a9810'
ALL = '''
pi_prompt_input_preserves_long_user_and_system_roles
pi_prompt_input_omits_system_file_when_not_requested
pi_prompt_inputs_are_isolated_between_overlapping_runs
pi_launch_error_display_preserves_windows_io_cause
windows_bash_launcher_detection_rejects_wsl_shims
windows_bash_candidate_skips_wsl_and_uses_native_shell
windows_bash_candidate_skips_unusable_native_candidates
windows_bash_candidate_rejects_wsl_only_output
portable_git_fresh_install_and_broken_install_repair
managed_pi_install_disables_dependency_lifecycle_scripts
managed_pi_install_rematerializes_declared_dependencies
seed_pi_package_json_pins_managed_runtime_dependencies
tool_use_without_an_executable_call_is_a_protocol_error
workflow_maintenance_skill_installs_in_chat_and_restricted_pipes
bundled_read_skills_keep_the_live_database_behind_screenpipe
describe_exit_status_flags_illegal_instruction
stock_bun_is_never_selected_on_windows_without_avx2
verify_sha256_accepts_matching_digest_case_insensitively
verify_sha256_rejects_mismatch_and_deletes_the_download
verify_sha256_fails_closed_when_the_file_is_unreadable
describe_exit_status_code_plain_codes_unchanged
screenpipe_api_skill_targets_the_launching_app_for_history_reads
screenpipe_api_skill_keeps_safe_current_retrieval_contracts
structured_output_extension_keeps_screen_text_out_of_system_state
workflow_normal_tools_use_scoped_auth_and_the_configured_recorder_port
workflow_cleanup_preserves_shared_tools
self_improvement_extension_installs_profile_and_skill_tools
chat_control_extension_installs_guarded_search_and_send_tools
windows_job_prevents_orphaned_grandchildren
pi_child_path_prefers_screenpipe_local_pi
pi_package_detection_handles_versions_and_filtered_objects
pi_subagents_parent_child_e2e
legacy_credentials_upgrade_to_tagged_api_key
already_tagged_credentials_are_left_alone
upgrade_at_path_rewrites_legacy_file_and_skips_clean_one
sync_user_skills_mirrors_and_self_cleans
test_lossy_utf8_handles_invalid_bytes
pi_compaction_default_preserves_user_settings
pi_compaction_default_does_not_replace_explicit_or_invalid_config
pi_subagents_pin_migrates_existing_settings_before_scheduled_runs
pi_subagents_pin_registers_fresh_desktop_profiles
pi_package_manager_repairs_only_missing_managed_bun
pi_package_manager_preserves_custom_and_argument_commands
pi_package_manager_initializes_fresh_config_and_persists_restart
pi_compaction_default_initializes_fresh_config
seed_from_global_copies_config_and_screenpipe_sessions
seed_from_global_handles_missing_global_and_self_target
seed_from_global_backs_off_on_active_lock
test_parse_rate_limit_reset_secs
retired_enclave_extension_cleanup_preserves_other_extensions
test_is_rate_limit_error
test_is_capacity_reserved_error
test_next_rate_limit_retry_capacity_reserved_outlasts_fixed_retry_cap
capacity_retry_budget_leaves_room_under_the_run_timeout
test_next_rate_limit_retry_capacity_reserved_stops_at_reservation_ttl
test_next_rate_limit_retry_generic_rate_limit_still_capped_at_three
test_next_rate_limit_retry_budgets_are_independent_across_error_classes
test_next_rate_limit_retry_daily_cap_is_terminal
test_retry_rate_limited_output_capacity_reserved_succeeds_after_more_than_three_retries
test_retry_rate_limited_output_generic_rate_limit_gives_up_after_max_retries
test_retry_rate_limited_output_daily_cap_never_retries
test_retry_rate_limited_output_capacity_reserved_stops_at_reservation_ttl_live
custom_provider_compat_repairs_ai_genesis_and_overrides_sdk_user_agent
custom_provider_compat_disables_store_for_gemini_openai_endpoint
custom_provider_compat_preserves_generic_urls_and_explicit_user_agents
test_ensure_pi_config_adds_ollama_provider
set_user_token_updates_subsequent_reads
shared_arc_propagates_token_writes_across_executors
seed_pi_package_json_recovers_from_nul_byte_corruption
install_failure_message_is_never_empty
short_output_is_unchanged
long_output_is_bounded_and_keeps_both_ends
elided_tail_starts_on_a_line_boundary
output_tail_truncates_to_last_bytes
scrub_bun_runtime_env_always_removes_ld_library_path_on_linux
'''.split()
WINDOWS = {
    'pi_launch_error_display_preserves_windows_io_cause',
    'portable_git_fresh_install_and_broken_install_repair',
    'describe_exit_status_flags_illegal_instruction',
    'verify_sha256_accepts_matching_digest_case_insensitively',
    'verify_sha256_rejects_mismatch_and_deletes_the_download',
    'verify_sha256_fails_closed_when_the_file_is_unreadable',
    'windows_job_prevents_orphaned_grandchildren',
}
LINUX = {'scrub_bun_runtime_env_always_removes_ld_library_path_on_linux'}
IGNORED = {
    'portable_git_fresh_install_and_broken_install_repair',
    'pi_subagents_parent_child_e2e',
}
EXCLUDED = WINDOWS | LINUX | {'pi_subagents_parent_child_e2e'}
NAMES = sorted(set(ALL) - EXCLUDED)
PREFIX = 'agents::pi::tests::'
PATHS = [
    'Cargo.toml', 'Cargo.lock', '.cargo/config.toml', 'rust-toolchain.toml',
    'crates/screenpipe-core/Cargo.toml', SOURCE,
    'crates/screenpipe-core/src/paths.rs',
    'crates/screenpipe-core/src/agents/mod.rs',
]
PROTECTED = [
    ('feature+refactor-control', 'docs/refactoring/evidence/c119-acp-preflight.log'),
    ('feature+refactor-control', 'docs/refactoring/evidence/c119-terminal-check.log'),
    ('feature+refactor-chat-control-review', 'docs/refactoring/evidence/c120-chat-control-review.md'),
    ('feature+refactor-chat-control-review', 'docs/refactoring/evidence/c120-local-checks.log'),
    ('feature+refactor-chat-control-review', 'docs/refactoring/evidence/c120-run-checks.py'),
    ('feature+refactor-cli-runtime-review', 'docs/refactoring/evidence/c121-cli-runtime-review.md'),
    ('feature+refactor-cli-runtime-review', 'docs/refactoring/evidence/c121-local-checks.log'),
    ('feature+refactor-cli-runtime-review', 'docs/refactoring/evidence/c121-run-checks.py'),
]


def git(*args):
    return subprocess.check_output(['git', '-C', str(ROOT), *args], text=True).strip()


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def declarations(source):
    """返回测试函数及紧邻的完整属性块，含 cfg、ignore 与参数化 test 属性。"""
    lines = source.splitlines()
    found = {}
    function = re.compile(r'^\s*(?:pub(?:\([^)]*\))?\s+)?(?:async\s+)?fn\s+(\w+)\b')
    test_attribute = re.compile(r'^#\[(?:tokio::)?test(?:\s*(?:\(|\]))')
    for index, line in enumerate(lines):
        match = function.match(line)
        if not match:
            continue
        attrs = []
        cursor = index - 1
        while cursor >= 0:
            current = lines[cursor].strip()
            if not current or current.startswith('//'):
                cursor -= 1
                continue
            if current.startswith('#['):
                attrs.append(current)
                cursor -= 1
                continue
            break
        attrs.reverse()
        if any(test_attribute.match(attr) for attr in attrs):
            name = match.group(1)
            assert name not in found, f'duplicate test declaration: {name}'
            found[name] = {'line': index + 1, 'attrs': attrs}
    return found


def pointer_snapshot():
    pointers = {}
    for row in git('worktree', 'list', '--porcelain').splitlines():
        if row.startswith('worktree '):
            root = Path(row[9:])
            pointer = root / '.specify/feature.json'
            pointers[str(root)] = digest(pointer) if pointer.is_file() else None
    return pointers


def snapshot():
    source_paths = list(PATHS)
    source_paths.extend(git('ls-files', 'crates/screenpipe-core/assets').splitlines())
    sources = {path: digest(ROOT / path) for path in source_paths}
    protected = {}
    for worktree, relative in PROTECTED:
        path = ROOT.parent / worktree / relative
        assert path.is_file(), f'protected evidence is missing: {path}'
        protected[str(path)] = digest(path)
    return {
        'sources': sources,
        'pointers': pointer_snapshot(),
        'protected_evidence': protected,
        'git_status': git('status', '--porcelain'),
    }


def main():
    assert git('branch', '--show-current') == 'feature/refactor-pi-runtime-review'
    assert git('rev-parse', 'HEAD') == BASE
    assert git('rev-parse', f'HEAD:{SOURCE}') == BLOB
    assert not git(
        'diff', BASE, '--', 'crates', 'apps', 'packages', 'scripts',
        'Cargo.toml', 'Cargo.lock', '.cargo', 'rust-toolchain.toml'
    )
    assert len(ALL) == len(set(ALL)) == 75
    found = declarations((ROOT / SOURCE).read_text())
    assert set(found) == set(ALL), (
        f'test declaration set changed: missing={sorted(set(ALL) - set(found))}; '
        f'unexpected={sorted(set(found) - set(ALL))}'
    )
    assert len(EXCLUDED) == 9 and len(NAMES) == 66
    for name in ALL:
        attrs = found[name]['attrs']
        assert any(re.match(r'^#\[(?:tokio::)?test(?:\s*(?:\(|\]))', attr) for attr in attrs)
        has_ignore = any(re.match(r'^#\[ignore(?:\s*(?:=|\]))', attr) for attr in attrs)
        assert has_ignore == (name in IGNORED), (name, attrs)
        cfgs = {attr for attr in attrs if attr.startswith('#[cfg(')}
        if name in WINDOWS:
            assert '#[cfg(windows)]' in cfgs, (name, attrs)
        elif name in LINUX:
            assert '#[cfg(target_os = "linux")]' in cfgs, (name, attrs)
        elif name == 'install_failure_message_is_never_empty':
            assert '#[cfg(unix)]' in cfgs, (name, attrs)
        else:
            assert not cfgs, (name, attrs)
    for name in EXCLUDED:
        assert name not in NAMES

    before = snapshot()
    source_digest = digest(ROOT / SOURCE)
    runner_digest = digest(Path(__file__))
    with tempfile.TemporaryDirectory(prefix='screenpipe-c122-') as temporary:
        temp = Path(temporary)
        data_dir = temp / 'screenpipe-data'
        data_dir.mkdir()
        target = ROOT.parent / 'feature+atomic-text-writer/target'
        cargo_home, rustup_home = Path.home() / '.cargo', Path.home() / '.rustup'
        toolchain = Path(subprocess.check_output(
            ['rustup', 'which', '--toolchain', 'stable', 'rustc'], text=True
        ).strip()).parent
        deps = target / 'debug' / 'deps'
        assert target.is_dir() and deps.is_dir()
        assert (cargo_home / 'registry').is_dir()
        assert Path('/usr/bin/sandbox-exec').is_file()
        assert 'bun' not in (toolchain / 'rustc').name.lower()

        bun_candidates = {
            str(temp / '.bun/bin/bun'): (temp / '.bun/bin/bun').exists(),
            '/opt/homebrew/bin/bun': Path('/opt/homebrew/bin/bun').exists(),
            '/usr/local/bin/bun': Path('/usr/local/bin/bun').exists(),
            str(deps / 'bun'): (deps / 'bun').exists(),
        }
        assert not any(bun_candidates.values()), f'Bun probe path exists: {bun_candidates}'
        env = {
            'HOME': temporary,
            'TMPDIR': temporary,
            'SCREENPIPE_DATA_DIR': str(data_dir),
            'PATH': f'{toolchain}:/usr/bin:/bin:/usr/sbin:/sbin',
            'CARGO_HOME': str(cargo_home),
            'RUSTUP_HOME': str(rustup_home),
            'RUSTUP_TOOLCHAIN': 'stable',
            'CARGO_TARGET_DIR': str(target),
            'CARGO_NET_OFFLINE': 'true',
            'CARGO_TERM_COLOR': 'never',
            'LANG': 'en_US.UTF-8',
            'LC_ALL': 'en_US.UTF-8',
        }
        for name in ('SCREENPIPE_PI_AGENT_DIR', 'SCREENPIPE_E2E_CLOUD_TOKEN'):
            assert name not in env
        assert shutil.which('bun', path=env['PATH']) is None
        assert Path(env['SCREENPIPE_DATA_DIR']).is_relative_to(temp)
        assert not (data_dir / 'skills').exists()

        allowed = [toolchain.parent, cargo_home / 'registry', cargo_home / 'git', ROOT, target]
        ancestors = sorted(
            {path for allowed_path in allowed for path in allowed_path.parents
             if path == Path.home() or Path.home() in path.parents},
            key=str,
        )
        exceptions = ' '.join(
            f'(require-not (subpath {json.dumps(str(path))}))' for path in allowed
        )
        for name in ('.global-cache', '.package-cache', '.package-cache-mutate'):
            exceptions += f' (require-not (literal {json.dumps(str(cargo_home / name))}))'
        for path in ancestors:
            exceptions += f' (require-not (literal {json.dumps(str(path))}))'
        literals = ' '.join(f'(literal {json.dumps(str(path))})' for path in ancestors)
        profile = f'''(version 1)
(allow default)
(deny network*)
(deny file-read* (require-all (subpath {json.dumps(str(Path.home()))}) {exceptions}))
(deny file-read-data {literals})
(deny file-read* (subpath "/Library/Keychains"))'''
        versions = {}
        for name in ('rustc', 'cargo'):
            version = subprocess.check_output(
                [str(toolchain / name), '--version'], env=env, text=True
            ).strip()
            assert '1.98.' in version, version
            versions[name] = version
        tests = [PREFIX + name for name in NAMES]
        command = [
            '/usr/bin/sandbox-exec', '-p', profile, str(toolchain / 'cargo'),
            'test', '--offline', '--locked', '-p', 'screenpipe-core',
            '--features', 'acp', '--lib', '--', '--exact', '--test-threads=1',
            *tests,
        ]
        print('METADATA:', json.dumps({
            'observed': datetime.datetime.now().astimezone().isoformat(),
            'base': BASE,
            'head': git('rev-parse', 'HEAD'),
            'cwd': str(ROOT),
            'source_blob': BLOB,
            'source_sha256': source_digest,
            'runner_sha256': runner_digest,
            'declarations': len(ALL),
            'excluded': sorted(EXCLUDED),
            'runnable': len(NAMES),
            'excluded_reasons': {
                'windows': sorted(WINDOWS),
                'linux': sorted(LINUX),
                'ignored': sorted(IGNORED),
            },
            'bun_probe_paths': bun_candidates,
            'environment': env,
            'unset_environment': ['SCREENPIPE_PI_AGENT_DIR', 'SCREENPIPE_E2E_CLOUD_TOKEN'],
            'rust': versions,
            'snapshot': before,
        }, ensure_ascii=False), flush=True)
        print('COMMAND:', shlex.join(command), flush=True)
        result = subprocess.run(
            command, cwd=ROOT, env=env, text=True,
            stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=540,
        )
        print(result.stdout, flush=True)
        print('CARGO_EXIT:', result.returncode, flush=True)
        assert result.returncode == 0, '失败日志保留，不放宽沙箱或重试'
        summary = re.search(
            r'test result: ok\. (\d+) passed; (\d+) failed; (\d+) ignored;',
            result.stdout,
        )
        assert summary and summary.groups() == ('66', '0', '0'), (
            summary.groups() if summary else 'Cargo summary missing'
        )
        passed = re.findall(r'^test (.+) \.\.\. ok$', result.stdout, re.M)
        assert len(passed) == 66 and set(passed) == set(tests), (
            f'passed name mismatch: expected={len(tests)} actual={len(passed)}'
        )
        assert 'pi_subagents_parent_child_e2e' not in result.stdout
        assert 'portable_git_fresh_install_and_broken_install_repair' not in result.stdout
    after = snapshot()
    assert after == before, '源码、资产、worktree指针、既有证据或git状态变化'
    print('RESULT: 75 declarations; 9 excluded by platform/ignore; 66 passed; 0 failed; 0 ignored; protected snapshot unchanged', flush=True)


if __name__ == '__main__':
    log = Path(__file__).with_name('c122-local-checks.log')
    with log.open('x') as stream, contextlib.redirect_stdout(stream), contextlib.redirect_stderr(stream):
        try:
            main()
        except BaseException:
            traceback.print_exc()
            raise
