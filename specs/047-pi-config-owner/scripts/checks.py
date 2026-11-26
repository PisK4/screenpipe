# screenpipe — AI that knows everything you've seen, said, or heard
# https://screenpipe.com

"""047 的固定原文与离线合成检查；不运行真实 Pi/Bun/Provider。"""

from pathlib import Path
import contextlib
import datetime
import hashlib
import json
import re
import shlex
import shutil
import subprocess
import sys
import tempfile
import traceback

ROOT = Path(__file__).resolve().parents[3]
FEATURE = ROOT / 'specs/047-pi-config-owner'
EVIDENCE = FEATURE / 'evidence'
MANIFEST = EVIDENCE / 'manifest.json'
BASE = '5c1f06e25c071491dcb9612809f85432446445cf'
SOURCE = 'crates/screenpipe-core/src/agents/pi.rs'
CHILD = 'crates/screenpipe-core/src/agents/pi/config.rs'
BLOB = 'f406860e2b38c1f2a8860e6d10ec40647c1a9810'
PUBLIC = '''apply_custom_provider_compat pi_config_dir ensure_pi_package_manager_settings
ensure_pi_startup_settings normalize_required_pi_extension_setting pi_package_enabled
api_key_credential upgrade_legacy_pi_credentials'''.split()
CONFIG_TESTS = '''pi_package_detection_handles_versions_and_filtered_objects
legacy_credentials_upgrade_to_tagged_api_key
already_tagged_credentials_are_left_alone
upgrade_at_path_rewrites_legacy_file_and_skips_clean_one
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
custom_provider_compat_repairs_ai_genesis_and_overrides_sdk_user_agent
custom_provider_compat_disables_store_for_gemini_openai_endpoint
custom_provider_compat_preserves_generic_urls_and_explicit_user_agents
test_ensure_pi_config_adds_ollama_provider'''.split()
WINDOWS = set('''pi_launch_error_display_preserves_windows_io_cause
portable_git_fresh_install_and_broken_install_repair describe_exit_status_flags_illegal_instruction
verify_sha256_accepts_matching_digest_case_insensitively verify_sha256_rejects_mismatch_and_deletes_the_download
verify_sha256_fails_closed_when_the_file_is_unreadable windows_job_prevents_orphaned_grandchildren'''.split())
LINUX = {'scrub_bun_runtime_env_always_removes_ld_library_path_on_linux'}
IGNORED = {'portable_git_fresh_install_and_broken_install_repair', 'pi_subagents_parent_child_e2e'}
EXCLUDED = WINDOWS | LINUX | IGNORED
INSERT = '''mod config;

pub use config::{
    api_key_credential, apply_custom_provider_compat, ensure_pi_package_manager_settings,
    ensure_pi_startup_settings, normalize_required_pi_extension_setting, pi_config_dir,
    pi_package_enabled, upgrade_legacy_pi_credentials,
};

'''
HEADER = '''// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

//! Pi 配置、迁移与凭据格式的唯一实现。

use super::{find_bun_executable, PiExecutor, REQUIRED_PI_EXTENSION_PACKAGE};
use anyhow::{anyhow, Result};
use serde_json::json;
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use tracing::{debug, info, warn};

'''
DEPENDENCIES = ['Cargo.toml', 'Cargo.lock', '.cargo/config.toml', 'rust-toolchain.toml',
                'crates/screenpipe-core/Cargo.toml', '.gitignore']
CALLERS = '''crates/screenpipe-core/src/paths.rs
crates/screenpipe-core/src/agents/mod.rs
crates/screenpipe-core/src/pipes/mod.rs
crates/screenpipe-core/src/agents/acp/extensions.rs
crates/screenpipe-core/src/agents/acp/executor.rs
crates/screenpipe-core/src/agents/cli_runtime.rs
crates/screenpipe-core/examples/pi-settings-migrate.rs
crates/screenpipe-engine/src/bin/screenpipe-engine.rs
crates/screenpipe-engine/src/cli/install.rs
crates/screenpipe-engine/src/cli/pipe.rs
apps/screenpipe-app-tauri/src-tauri/src/pi.rs
apps/screenpipe-app-tauri/src-tauri/src/server_core.rs
apps/screenpipe-app-tauri/src-tauri/src/diagnostic_logs.rs
crates/screenpipe-semantic/evals/pipes/installed.rs'''.split()


def git(*args):
    return subprocess.check_output(['git', '-C', str(ROOT), *args], text=True).strip()


def sha(text):
    return hashlib.sha256(text.encode()).hexdigest()


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def base_source():
    return subprocess.check_output(['git', '-C', str(ROOT), 'show', f'{BASE}:{SOURCE}'], text=True)


def function_block(source, name):
    """以唯一 fn 与同缩进结束行为锚，保留紧邻 doc/cfg/test 属性。"""
    lines = source.splitlines(keepends=True)
    matches = [i for i, line in enumerate(lines)
               if re.match(r'^\s*(?:pub\s+)?(?:async\s+)?fn ' + re.escape(name) + r'\(', line)]
    assert len(matches) == 1, (name, matches)
    index = matches[0]
    indent = re.match(r'^\s*', lines[index]).group().replace('\n', '')
    end = next(i for i in range(index + 1, len(lines)) if lines[i] == indent + '}\n') + 1
    start = index
    while start and lines[start - 1].strip().startswith(('///', '#[')):
        start -= 1
    text = ''.join(lines[start:end])
    assert source.count(text) == 1, name
    signature = ''.join(lines[index:end]).split('{', 1)[0].strip()
    attrs = [line.strip() for line in lines[start:index] if line.strip().startswith('#[')]
    return {'name': name, 'start_line': start + 1, 'end_line': end,
            'text': text, 'sha256': sha(text), 'signature': signature, 'attrs': attrs}


def declarations(source):
    found = {}
    for name in re.findall(r'^\s*(?:pub\s+)?(?:async\s+)?fn (\w+)\(', source, re.M):
        if name in found:
            continue
        block = function_block(source, name)
        if any(re.match(r'^#\[(?:tokio::)?test(?:\s*(?:\(|\]))', a) for a in block['attrs']):
            found[name] = block
    return found


def production(source):
    lock = 'static PI_SETTINGS_LOCK: Mutex<()> = Mutex::new(());\n'
    assert source.count(lock) == 1
    compat_start = source.index('const CUSTOM_PROVIDER_USER_AGENT:')
    compat_end = function_block(source, 'apply_custom_provider_compat')['end_line']
    lines = source.splitlines(keepends=True)
    compat = source[compat_start:len(''.join(lines[:compat_end]))]
    method = function_block(source, 'ensure_pi_config')['text']
    path_start = source.index("/// Screenpipe's private pi agent dir")
    path_end = len(''.join(lines[:function_block(source, 'get_pi_config_dir')['end_line']]))
    seed_start = source.index('/// Marker file recording that the one-time seed')
    seed_end = len(''.join(lines[:function_block(source, 'write_auth_json')['end_line']]))
    return [{'name': name, 'text': text, 'sha256': sha(text)} for name, text in [
        ('settings_lock', lock), ('provider_compat', compat), ('config_method', method),
        ('config_root_settings', source[path_start:path_end]), ('seed_auth', source[seed_start:seed_end])]]


def expected_files(source, segments, tests):
    removed = [s['text'] for s in segments] + [tests[n]['text'] for n in CONFIG_TESTS]
    intervals = []
    for text in removed:
        assert source.count(text) == 1
        start = source.index(text)
        intervals.append((start, start + len(text)))
    intervals.sort()
    assert all(a[1] <= b[0] for a, b in zip(intervals, intervals[1:]))
    parent = source
    for start, end in reversed(intervals):
        parent = parent[:start] + parent[end:]
    anchor = 'static USER_SKILL_SYNC_LOCK: Mutex<()> = Mutex::new(());\n'
    assert parent.count(anchor) == 1
    parent = parent.replace(anchor, INSERT + anchor)
    by_name = {s['name']: s['text'] for s in segments}
    paths = by_name['config_root_settings']
    old_link = '[`apply_pi_isolation_env`]'
    assert paths.count(old_link) == 1
    paths = paths.replace(old_link, '[`apply_pi_isolation_env`](super::apply_pi_isolation_env)')
    child = (HEADER + by_name['settings_lock'] + '\n' + by_name['provider_compat'] + '\n'
             + 'impl PiExecutor {\n' + by_name['config_method'] + '}\n\n' + paths + '\n'
             + by_name['seed_auth'] + '\n#[cfg(test)]\nmod tests {\n    use super::*;\n\n'
             + '\n'.join(tests[n]['text'] for n in CONFIG_TESTS) + '}\n')
    assert parent.count('mod config;') == 1 and 'pub use config::*' not in parent
    return parent, child


def pointer_snapshot():
    result = {}
    for line in git('worktree', 'list', '--porcelain').splitlines():
        if line.startswith('worktree '):
            root = Path(line[9:])
            p = root / '.specify/feature.json'
            result[str(root)] = digest(p) if p.is_file() else None
    assert result[str(ROOT)] is None
    return result


def protected_snapshot():
    paths = []
    for worktree, names in [
        ('feature+refactor-control', ['c119-acp-preflight.log', 'c119-terminal-check.log']),
        ('feature+refactor-chat-control-review', ['c120-chat-control-review.md', 'c120-local-checks.log', 'c120-run-checks.py']),
        ('feature+refactor-cli-runtime-review', ['c121-cli-runtime-review.md', 'c121-local-checks.log', 'c121-run-checks.py']),
        ('feature+refactor-pi-runtime-review', ['c122-pi-runtime-review.md', 'c122-local-checks.log', 'c122-run-checks.py']),
    ]:
        paths += [ROOT.parent / worktree / 'docs/refactoring/evidence' / name for name in names]
    paths += sorted(p for p in (ROOT / 'docs/refactoring/evidence').glob('*') if p.is_file())
    assert all(p.is_file() for p in paths), '指定历史证据缺失，不跳过保护'
    result = {str(p): digest(p) for p in paths}
    integration = ROOT / 'docs/refactoring/evidence/integration-2026-11-26'
    if integration.is_dir():
        result[str(integration)] = hashlib.sha256('\n'.join(
            f'{p.relative_to(integration)}:{digest(p)}'
            for p in sorted(integration.rglob('*')) if p.is_file()
        ).encode()).hexdigest()
    return result


def make_manifest():
    source = base_source()
    assert git('rev-parse', f'{BASE}:{SOURCE}') == BLOB
    tests = declarations(source)
    assert len(tests) == 75 and len(EXCLUDED) == 9 and len(CONFIG_TESTS) == 19
    assert set(CONFIG_TESTS) <= set(tests) - EXCLUDED
    for name, block in tests.items():
        attrs = block['attrs']
        assert ('#[ignore]' in attrs or any(a.startswith('#[ignore =') for a in attrs)) == (name in IGNORED)
        cfgs = [a for a in attrs if a.startswith('#[cfg(')]
        expected = ['#[cfg(windows)]'] if name in WINDOWS else ['#[cfg(target_os = "linux")]'] if name in LINUX else ['#[cfg(unix)]'] if name == 'install_failure_message_is_never_empty' else []
        assert cfgs == expected, (name, attrs)
    for name in CONFIG_TESTS:
        assert 'super::super::tests' not in tests[name]['text']
        assert not re.search(r'\b(?:fake_agent_output|with_shared_user_token)\s*\(', tests[name]['text'])
    segments = production(source)
    parent, child = expected_files(source, segments, tests)
    assert len(declarations(parent)) == 56 and len(declarations(child)) == 19
    names = sorted(set(tests) - EXCLUDED)
    assert len(names) == 66
    mapping = {n: {'before': 'agents::pi::tests::' + n,
                   'after': ('agents::pi::config::tests::' if n in CONFIG_TESTS else 'agents::pi::tests::') + n} for n in names}
    asset_paths = git('ls-files', 'crates/screenpipe-core/assets').splitlines()
    fixed = DEPENDENCIES + CALLERS + asset_paths
    return {'base': BASE, 'baseline_head': git('rev-parse', 'HEAD'), 'source_blob': BLOB,
            'source_sha256': sha(source), 'segments': segments, 'tests': tests,
            'public': {n: function_block(source, n)['signature'] for n in PUBLIC + ['ensure_pi_config']},
            'config_tests': CONFIG_TESTS, 'excluded': sorted(EXCLUDED), 'mapping': mapping,
            'expected_parent_sha256': sha(parent), 'expected_child_sha256': sha(child),
            'fixed_files': {p: digest(ROOT / p) for p in fixed},
            'pointers': pointer_snapshot(), 'protected': protected_snapshot(),
            'runner_sha256': digest(Path(__file__))}


def verify(manifest, after):
    assert git('branch', '--show-current') == 'feature/pi-config-owner'
    assert git('rev-parse', f'{BASE}:{SOURCE}') == BLOB
    source = base_source()
    assert sha(source) == manifest['source_sha256']
    assert production(source) == manifest['segments']
    tests = declarations(source)
    assert tests == manifest['tests']
    for n, signature in manifest['public'].items():
        assert function_block(source, n)['signature'] == signature
    assert digest(Path(__file__)) == manifest['runner_sha256']
    assert pointer_snapshot() == manifest['pointers'], 'worktree 指针或注册集合变化'
    assert protected_snapshot() == manifest['protected'], '历史证据变化'
    for relative, value in manifest['fixed_files'].items():
        assert digest(ROOT / relative) == value, relative
    allowed = {SOURCE, CHILD} if after else set()
    changed = set(git('diff', '--name-only', BASE, '--', ':(top)crates', ':(top)apps', ':(top)packages', ':(top)scripts', ':(top)Cargo.toml', ':(top)Cargo.lock', ':(top).cargo', ':(top)rust-toolchain.toml', ':(top)docs').splitlines())
    assert changed <= allowed, changed
    parent, child = expected_files(source, manifest['segments'], tests)
    assert sha(parent) == manifest['expected_parent_sha256']
    assert sha(child) == manifest['expected_child_sha256']
    if after:
        assert (ROOT / SOURCE).read_text() == parent, '父 Module 非固定迁移差异'
        assert (ROOT / CHILD).read_text() == child, '子 Module 非固定原文/外壳'
        actual = {**declarations(parent), **declarations(child)}
        assert len(actual) == 75
        for name, original in tests.items():
            assert actual[name]['text'] == original['text'], name
        assert set(declarations(child)) == set(CONFIG_TESTS)
        assert 'pi_subagents_parent_child_e2e' in declarations(parent)
    else:
        assert (ROOT / SOURCE).read_text() == source and not (ROOT / CHILD).exists()
    subprocess.run(['git', '-C', str(ROOT), 'diff', '--check'], check=True)
    print('STATIC: 5 production segments, 8+1 public surface, 75 declarations, 19 moved/47 retained runnable names; callers/assets/dependencies/pointers/evidence unchanged', flush=True)


def run_cargo(manifest, after):
    with tempfile.TemporaryDirectory(prefix='screenpipe-047-') as temp_name:
        temp = Path(temp_name)
        data = temp / 'screenpipe-data'
        data.mkdir()
        target = ROOT.parent / 'feature+atomic-text-writer/target'
        cargo_home, rustup_home = Path.home() / '.cargo', Path.home() / '.rustup'
        toolchain = Path(subprocess.check_output(['rustup', 'which', '--toolchain', 'stable', 'rustc'], text=True).strip()).parent
        assert target.is_dir() and (target / 'debug/deps').is_dir()
        assert (cargo_home / 'registry').is_dir() and Path('/usr/bin/sandbox-exec').is_file()
        probes = [temp / '.bun/bin/bun', Path('/opt/homebrew/bin/bun'), Path('/usr/local/bin/bun'), target / 'debug/deps/bun']
        assert not any(p.exists() for p in probes), probes
        env = {'HOME': temp_name, 'TMPDIR': temp_name, 'SCREENPIPE_DATA_DIR': str(data),
               'PATH': f'{toolchain}:/usr/bin:/bin:/usr/sbin:/sbin', 'CARGO_HOME': str(cargo_home),
               'RUSTUP_HOME': str(rustup_home), 'RUSTUP_TOOLCHAIN': 'stable', 'CARGO_TARGET_DIR': str(target),
               'CARGO_NET_OFFLINE': 'true', 'CARGO_TERM_COLOR': 'never', 'LANG': 'en_US.UTF-8', 'LC_ALL': 'en_US.UTF-8'}
        assert shutil.which('bun', path=env['PATH']) is None
        versions = {n: subprocess.check_output([str(toolchain / n), '--version'], env=env, text=True).strip() for n in ('rustc', 'cargo')}
        assert all('1.98.' in v for v in versions.values())
        allowed = [toolchain.parent, cargo_home / 'registry', cargo_home / 'git', ROOT, target]
        ancestors = sorted({p for a in allowed for p in a.parents if p == Path.home() or Path.home() in p.parents}, key=str)
        exceptions = ' '.join(f'(require-not (subpath {json.dumps(str(p))}))' for p in allowed)
        exceptions += ''.join(f' (require-not (literal {json.dumps(str(cargo_home / n))}))' for n in ('.global-cache', '.package-cache', '.package-cache-mutate'))
        exceptions += ''.join(f' (require-not (literal {json.dumps(str(p))}))' for p in ancestors)
        literals = ' '.join(f'(literal {json.dumps(str(p))})' for p in ancestors)
        profile = f'''(version 1)
(allow default)
(deny network*)
(deny file-read* (require-all (subpath {json.dumps(str(Path.home()))}) {exceptions}))
(deny file-read-data {literals})
(deny file-read* (subpath "/Library/Keychains"))'''
        prefix = ['/usr/bin/sandbox-exec', '-p', profile, str(toolchain / 'cargo')]
        names = [v['after' if after else 'before'] for v in manifest['mapping'].values()]
        commands = [prefix + ['test', '--offline', '--locked', '-p', 'screenpipe-core', '--features', 'acp', '--lib', '--', '--exact', '--test-threads=1', *names],
                    prefix + ['check', '--offline', '--locked', '-p', 'screenpipe-core', '--features', 'acp', '--example', 'pi-settings-migrate']]
        print('ENVIRONMENT:', json.dumps({'env': env, 'rust': versions, 'bun_probe_paths': [str(p) for p in probes]}, ensure_ascii=False), flush=True)
        for index, command in enumerate(commands):
            print('COMMAND:', shlex.join(command), flush=True)
            result = subprocess.run(command, cwd=ROOT, env=env, text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=900)
            print(result.stdout, flush=True)
            print('CARGO_EXIT:', result.returncode, flush=True)
            assert result.returncode == 0, '失败保留；不放宽沙箱/下载/自动重试'
            if index == 0:
                passed = re.findall(r'^test (.+) \.\.\. ok$', result.stdout, re.M)
                assert len(passed) == 66 and set(passed) == set(names)
                assert re.search(r'test result: ok\. 66 passed; 0 failed; 0 ignored;', result.stdout)
                assert all(n not in result.stdout for n in EXCLUDED)
            else:
                assert 'Finished `dev` profile' in result.stdout
        print('CARGO: 66/66 exact tests + isolated example compile passed; no example execution', flush=True)


def main(mode):
    assert mode in ('baseline', 'after', 'verify')
    assert git('branch', '--show-current') == 'feature/pi-config-owner'
    if mode == 'baseline':
        assert not MANIFEST.exists(), '不覆盖已冻结 manifest'
        manifest = make_manifest()
        with MANIFEST.open('x') as stream:
            json.dump(manifest, stream, indent=2, ensure_ascii=False)
            stream.write('\n')
    else:
        manifest = json.loads(MANIFEST.read_text())
    print('METADATA:', json.dumps({'mode': mode, 'base': BASE, 'head': git('rev-parse', 'HEAD'), 'cwd': str(ROOT), 'observed': datetime.datetime.now().astimezone().isoformat(), 'manifest_sha256': digest(MANIFEST), 'fixed_files': len(manifest['fixed_files']), 'worktree_pointers': len(manifest['pointers']), 'protected_evidence': len(manifest['protected'])}, ensure_ascii=False), flush=True)
    before = (digest(MANIFEST), git('status', '--porcelain'))
    verify(manifest, mode != 'baseline')
    if mode != 'verify':
        run_cargo(manifest, mode == 'after')
    verify(manifest, mode != 'baseline')
    assert before == (digest(MANIFEST), git('status', '--porcelain'))
    print('RESULT: passed; fixed original text, test mapping and protected snapshot unchanged', flush=True)


if __name__ == '__main__':
    assert len(sys.argv) in (2, 3)
    log_name = sys.argv[2] if len(sys.argv) == 3 else sys.argv[1] + '.log'
    assert re.fullmatch(r'[a-z0-9][a-z0-9.-]*\.log', log_name), log_name
    EVIDENCE.mkdir(exist_ok=True)
    with (EVIDENCE / log_name).open('x') as log:
        with contextlib.redirect_stdout(log), contextlib.redirect_stderr(log):
            try:
                main(sys.argv[1])
            except BaseException:
                traceback.print_exc()
                raise
