# screenpipe — AI that knows everything you've seen, said, or heard
# https://screenpipe.com

"""C121固定离线白名单；xattr仅用临时替身，不安装或运行真实CLI。"""

from pathlib import Path
import contextlib
import datetime
import hashlib
import json
import re
import shlex
import subprocess
import tempfile
import traceback

ROOT = Path(__file__).resolve().parents[3]
BASE = '75133e3e37ff6157fbe3511f182074cbb4b600d3'
SOURCE = 'crates/screenpipe-core/src/agents/cli_runtime.rs'
BLOB = '144bca2fc4a4cecc214a86323a402dbe4cfb3243'
NAMES = '''
every_published_target_maps_and_unpublished_ones_do_not
binary_name_carries_the_exe_suffix_only_on_windows
a_zero_byte_binary_is_never_trusted
publish_sweeps_temps_left_by_an_interrupted_copy
platform_package_matches_the_published_set
version_guard_rejects_path_traversal_and_junk
receipt_round_trips_and_is_written_atomically
corrupt_receipt_is_ignored_rather_than_trusted
resolved_binary_is_none_when_receipt_points_at_a_missing_file
publish_then_resolve_returns_the_versioned_binary
publishing_a_new_version_leaves_the_old_binary_executable
republishing_the_same_version_does_not_rewrite_the_binary
staleness_uses_the_interval_and_distrusts_future_stamps
needs_refresh_when_absent_stale_or_binary_missing
installed_version_reads_the_package_and_rejects_junk
installed_version_parses_the_real_published_package_json
refresh_does_not_leave_a_work_tree_behind_when_bun_is_missing
publish_refuses_an_implausible_version
binary_in_install_root_mirrors_the_published_layout
'''.split()
PATHS = [
    'Cargo.toml', 'Cargo.lock', '.cargo/config.toml', 'rust-toolchain.toml',
    'crates/screenpipe-core/Cargo.toml', SOURCE,
    *[f'crates/screenpipe-core/src/agents/{p}.rs' for p in ('mod', 'pi', 'acp/runtime')],
    'crates/screenpipe-core/src/no_window.rs', 'crates/screenpipe-core/src/paths.rs',
    'crates/screenpipe-core/src/pipes/agent_fallback.rs',
    'crates/screenpipe-core/assets/skills/screenpipe-cli/SKILL.md',
    'apps/screenpipe-app-tauri/src-tauri/src/pi.rs',
    'apps/screenpipe-app-tauri/scripts/eval-pi-extensions.ts',
    'apps/screenpipe-app-tauri/scripts/gen-skill-content.js',
    'apps/screenpipe-app-tauri/lib/generated/screenpipe-skills.ts',
    'packages/cli/screenpipe/package.json', 'packages/cli/screenpipe/lib/index.js',
    'packages/cli/screenpipe/scripts/postinstall.js', 'packages/cli/screenpipe/scripts/postinstall.sh',
    'packages/screenpipe-mcp/scripts/gen-bundled-skills.mjs',
    'packages/screenpipe-mcp/src/bundled-skills.ts',
    'packages/screenpipe-mcp/src/generated/bundled-skills.ts',
]
SHIM = '''#!/bin/sh
# screenpipe — AI that knows everything you've seen, said, or heard
# https://screenpipe.com
# 仅记录测试传入的参数，不读取或修改扩展属性。
printf '%s\\t%s\\t%s\\n' "$1" "$2" "$3" >> "$C121_XATTR_LOG"
exit 1
'''


def git(*args):
    return subprocess.check_output(['git', '-C', str(ROOT), *args], text=True).strip()


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def snapshot():
    pointers = {}
    for row in git('worktree', 'list', '--porcelain').splitlines():
        if row.startswith('worktree '):
            root = Path(row[9:])
            p = root / '.specify/feature.json'
            pointers[str(root)] = digest(p) if p.is_file() else None
    control = ROOT.parent / 'feature+refactor-control/docs/refactoring/evidence'
    return {
        'sources': {p: digest(ROOT / p) for p in PATHS}, 'pointers': pointers,
        'protected_logs': {str(control / p): digest(control / p) for p in ('c119-acp-preflight.log', 'c119-terminal-check.log')},
    }


def main():
    assert git('branch', '--show-current') == 'feature/refactor-cli-runtime-review'
    assert git('rev-parse', 'HEAD') == BASE
    assert git('rev-parse', BASE + ':' + SOURCE) == BLOB
    assert not git('diff', BASE, '--', 'crates', 'apps', 'packages', 'scripts', 'Cargo.toml', 'Cargo.lock', '.cargo', 'rust-toolchain.toml')
    declared = re.findall(r'#\[test\]\s+fn (\w+)', (ROOT / SOURCE).read_text())
    assert len(NAMES) == len(set(NAMES)) == len(declared) == 19 and set(declared) == set(NAMES)
    tests = ['agents::cli_runtime::tests::' + name for name in NAMES]
    before = snapshot()
    print('METADATA:', json.dumps({'observed': datetime.datetime.now().astimezone().isoformat(), 'base': BASE,
        'head': git('rev-parse', 'HEAD'), 'cwd': str(ROOT), 'source_blob': BLOB, 'snapshot': before,
        'xattr': '临时PATH替身；拒绝真实/usr/bin/xattr；不验证Gatekeeper'}, ensure_ascii=False), flush=True)
    toolchain = Path(subprocess.check_output(['rustup', 'which', '--toolchain', 'stable', 'rustc'], text=True).strip()).parent
    cargo_home, rustup_home = Path.home() / '.cargo', Path.home() / '.rustup'
    target = ROOT.parent / 'feature+atomic-text-writer/target'
    assert target.is_dir() and (cargo_home / 'registry').is_dir() and Path('/usr/bin/sandbox-exec').is_file()
    with tempfile.TemporaryDirectory(prefix='screenpipe-c121-') as temporary:
        temp = Path(temporary)
        tools = temp / 'isolated-tools'
        tools.mkdir()
        shim = tools / 'xattr'
        shim.write_text(SHIM)
        shim.chmod(0o755)
        env = {'HOME': temporary, 'TMPDIR': temporary,
            'PATH': f'{tools}:{toolchain}:/usr/bin:/bin:/usr/sbin:/sbin:/opt/homebrew/bin',
            'C121_XATTR_LOG': str(temp / 'xattr-calls.tsv'),
            'CARGO_HOME': str(cargo_home), 'RUSTUP_HOME': str(rustup_home), 'RUSTUP_TOOLCHAIN': 'stable',
            'CARGO_TARGET_DIR': str(target), 'CARGO_NET_OFFLINE': 'true', 'CARGO_TERM_COLOR': 'never',
            'LANG': 'en_US.UTF-8', 'LC_ALL': 'en_US.UTF-8'}
        allowed = [toolchain.parent, cargo_home / 'registry', cargo_home / 'git', ROOT, target]
        ancestors = sorted({p for path in allowed for p in path.parents if p == Path.home() or Path.home() in p.parents}, key=str)
        exceptions = ' '.join(f'(require-not (subpath {json.dumps(str(p))}))' for p in allowed)
        for name in ('.global-cache', '.package-cache', '.package-cache-mutate'):
            exceptions += f' (require-not (literal {json.dumps(str(cargo_home / name))}))'
        for p in ancestors:
            exceptions += f' (require-not (literal {json.dumps(str(p))}))'
        literals = ' '.join(f'(literal {json.dumps(str(p))})' for p in ancestors)
        profile = f'''(version 1)
(allow default)
(deny network*)
(deny file-read* (require-all (subpath {json.dumps(str(Path.home()))}) {exceptions}))
(deny file-read-data {literals})
(deny file-read* (subpath "/Library/Keychains"))
(deny process-exec (literal "/usr/bin/xattr"))'''
        for name in ('rustc', 'cargo'):
            version = subprocess.check_output([str(toolchain / name), '--version'], env=env, text=True).strip()
            print('VERSION:', version, flush=True)
            assert '1.98.' in version
        command = ['/usr/bin/sandbox-exec', '-p', profile, str(toolchain / 'cargo'), 'test', '--offline', '--locked', '-p', 'screenpipe-core', '--features', 'acp', '--lib', '--', '--exact', '--test-threads=1', *tests]
        print('SHIM:', json.dumps({'sha256': digest(shim), 'content': SHIM}, ensure_ascii=False), flush=True)
        print('ENVIRONMENT:', json.dumps(env), flush=True)
        print('COMMAND:', shlex.join(command), flush=True)
        result = subprocess.run(command, cwd=ROOT, env=env, text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=540)
        print(result.stdout, flush=True)
        print('CARGO_EXIT:', result.returncode, flush=True)
        assert result.returncode == 0, '失败保留输出，不降低保护重试'
        summary = re.search(r'test result: ok\. (\d+) passed; (\d+) failed; (\d+) ignored;', result.stdout)
        assert summary and summary.groups() == ('19', '0', '0')
        passed = re.findall(r'^test (.+) \.\.\. ok$', result.stdout, re.M)
        assert len(passed) == 19 and set(passed) == set(tests)
        calls = Path(env['C121_XATTR_LOG']).read_text().splitlines()
        assert len(calls) == 6, '五项发布测试应调用六次替身'
        for call in calls:
            flag, attribute, destination = call.split('\t')
            assert (flag, attribute) == ('-d', 'com.apple.quarantine')
            assert temp in Path(destination).parents and Path(destination).is_file()
        print('XATTR_SHIM_CALLS:', json.dumps(calls), flush=True)
    assert snapshot() == before, '源码/依赖/pointer/保护日志变化'
    print('RESULT: passed 19/19; 0 failed; 0 ignored; xattr shim 6 calls; protected snapshot unchanged', flush=True)


if __name__ == '__main__':
    log = Path(__file__).with_name('c121-local-checks.log')
    with log.open('x') as stream, contextlib.redirect_stdout(stream), contextlib.redirect_stderr(stream):
        try:
            main()
        except BaseException:
            traceback.print_exc()
            raise
