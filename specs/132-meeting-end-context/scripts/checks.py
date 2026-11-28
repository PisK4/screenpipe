# screenpipe — AI that knows everything you've seen, said, or heard
# https://screenpipe.com

"""132 会议结束上下文原文归位与同129项隔离回归。"""

import ast
import contextlib
import hashlib
import io
import json
from pathlib import Path
import re
import shlex
import socket
import subprocess
import sys
import tempfile
import traceback

ROOT = Path(__file__).resolve().parents[3]
SPEC = ROOT / 'specs/132-meeting-end-context'
BASE = 'ec2adfab3663ceb4d9425590ff19b791bb591167'
BRANCH = 'feature/refactor-132-meeting-end-context'
SOURCE = 'crates/screenpipe-db/src/db/meetings.rs'
MODULES = 'crates/screenpipe-db/src/db/mod.rs'
CHILD = 'crates/screenpipe-db/src/db/meeting_context.rs'
NEW_TEST = 'crates/screenpipe-db/tests/meeting_context_append_test.rs'
REFERENCE = 'specs/131-connections-store/scripts/checks.py'
HISTORY = 'specs/055-db-meeting-transcripts/evidence/manifest.json'
MANIFEST = SPEC / 'evidence/manifest.json'
TARGET = Path('/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe/.claude/worktrees/feature+atomic-text-writer/target')
ORT = Path('/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4')
SCCACHE_PORT = '4266'
START = "    /// Collect text typed during a meeting's time interval"
END = '    /// Reopen a previously-ended meeting'
WIRING = 'mod meetings;\n'
WIRING_NEW = 'mod meeting_context;\n' + WIRING
BASE_IDENTITIES = {
    SOURCE: (1065, 41724, '3d862592460c7d033973fe6bd9cda8535d4b9ea31f48951aebb2fdd981257b90'),
    MODULES: (396, 17280, '1760ea47d03d0917f8562039737a0f33338a40d0fc298d769b6f60ab5f2a5bf2'),
}
TARGET_SIZES = {SOURCE: (876, 34637), CHILD: (196, 7347), MODULES: (397, 17301)}
ENGINE_SCOPE = 'meeting_watcher::audio_process::tests::'
ENGINE_NAMES = sorted(name for _, name, _ in json.loads((ROOT / HISTORY).read_text())['test_cases']
                      if name.startswith(ENGINE_SCOPE))
TEST_BINARIES = {
    'meeting_context_test': ['tests::meeting_context_uses_absolute_time_for_offset_meeting_start'],
    'meeting_end_generation_test': ['duplicate_end_keeps_first_generation_but_resume_creates_a_new_one'],
    'meeting_end_reason_test': sorted('tests::' + name for name in [
        'close_orphaned_meetings_tags_auto_end', 'end_meeting_persists_explicit_stop_reason',
        'end_meeting_persists_none_for_natural_grace_timeout', 'end_meeting_with_typed_text_persists_reason',
        'explicit_stop_then_new_meeting_does_not_merge', 'find_recent_meeting_returns_auto_end_and_shutdown',
        'find_recent_meeting_returns_natural_end', 'find_recent_meeting_skips_explicit_stop',
        'meeting_calendar_event_id_reads_the_bound_event', 'reopen_meeting_clears_end_reason',
        'room_changed_meeting_is_not_a_merge_candidate',
    ]),
    'meeting_context_append_test': ['tests::append_context_preserves_note_order_generation_and_switches'],
    'screenpipe_engine': ENGINE_NAMES,
}


def git(*args):
    return subprocess.check_output(['git', '-C', str(ROOT), *args], text=True).rstrip('\n')


def git_show(path):
    return subprocess.check_output(['git', '-C', str(ROOT), 'show', f'{BASE}:{path}']).decode()


def sha(data):
    return hashlib.sha256(data).hexdigest()


def digest(path):
    return sha(Path(path).read_bytes())


def replace_once(text, old, new):
    assert text.count(old) == 1, old
    return text.replace(old, new, 1)


def expected(before):
    for path, text in before.items():
        lines, size, checksum = BASE_IDENTITIES[path]
        assert (len(text.splitlines()), len(text.encode()), sha(text.encode())) == (lines, size, checksum)
    source = before[SOURCE]
    assert source.count(START) == source.count(END) == 1
    start, end = source.index(START), source.index(END)
    assert start < end
    block = source[start:end]
    assert (len(block.splitlines()), len(block.encode())) == (189, 7087)
    assert block.endswith('\n\n') and not block.endswith('\n\n\n')
    prefix = ''.join(source.splitlines(keepends=True)[:3]) + '\nuse super::*;\n\nimpl DatabaseManager {\n'
    child = prefix + block[:-1] + '}\n'
    parent = source[:start] + source[end:]
    modules = replace_once(before[MODULES], WIRING, WIRING_NEW)
    result = {SOURCE: parent, CHILD: child, MODULES: modules}
    assert re.findall(r'^    pub async fn (\w+)\(', child, re.M) == [
        'get_meeting_typed_text', 'get_meeting_edited_files', 'end_meeting_with_typed_text']
    for path, text in result.items():
        assert (len(text.splitlines()), len(text.encode())) == TARGET_SIZES[path], path
    restored_block = child[len(prefix):-2] + '\n'
    assert restored_block == block
    assert replace_once(parent, END, restored_block + END) == before[SOURCE]
    assert replace_once(modules, WIRING_NEW, WIRING) == before[MODULES]
    return result


def inventory():
    paths = set(git('ls-files', 'crates', 'apps/screenpipe-app-tauri/src-tauri/src', 'Cargo.toml',
                    'Cargo.lock', 'rust-toolchain.toml', '.cargo', '**/Cargo.toml', '**/build.rs').splitlines())
    return sorted((paths | {NEW_TEST}) - {SOURCE, MODULES, CHILD})


def protected_paths():
    return sorted(p for p in git('ls-files', 'specs', 'docs/refactoring').splitlines()
                  if not p.startswith('specs/132-meeting-end-context/'))


def main_wip():
    main = Path(git('rev-parse', '--git-common-dir')).resolve().parent
    snapshot = json.loads(Path('/tmp/screenpipe-130-main-wip-snapshot.json').read_text())
    status = subprocess.check_output(['git', '-C', str(main), 'status', '--porcelain=v1', '-uall'], text=True)
    assert status.strip() == snapshot['status'].strip(), '主checkout状态改变'
    assert all(digest(main / p) == checksum for p, checksum in snapshot['hashes'].items())
    diff = subprocess.check_output(['git', '-C', str(main), 'diff', '--binary', snapshot['base'], '--', 'docs/features'])
    assert sha(diff) == snapshot['diff_sha256'], '主WIP完整diff改变'
    return snapshot


def build_manifest():
    before = {p: git_show(p) for p in BASE_IDENTITIES}
    return {'base': BASE, 'branch': BRANCH, 'runner_sha256': digest(__file__), 'before': before,
            'targets': expected(before), 'before_tests': TEST_BINARIES, 'tests': TEST_BINARIES,
            'fixed': {p: digest(ROOT / p) for p in inventory()},
            'protected': {p: digest(ROOT / p) for p in protected_paths()}, 'main_wip': main_wip()}


def check_output(output, names):
    entries = re.findall(r'(?m)^test (\S+) \.\.\. (.*)$', output)
    assert entries == [(name, 'ok') for name in names], entries
    assert len(names) == len(set(names))
    assert re.findall(r'(?m)^running (\d+) tests?$', output) == [str(len(names))]
    assert re.findall(r'(?m)^test result: ok\. (\d+) passed; (\d+) failed; (\d+) ignored;', output) == [
        (str(len(names)), '0', '0')]
    assert 'FAILED' not in output and 'Traceback' not in output
    assert not re.search(r'(?m)^error(\[|:)', output)


def check_list(output, names):
    actual = re.findall(r'(?m)^(\S+): test$', output)
    assert actual == names and len(actual) == len(set(actual)), (actual, names)
    assert re.findall(r'(?m)^(\d+) tests?, (\d+) benchmarks?$', output) == [(str(len(names)), '0')]


def log_text(log, text):
    log.write('\n'.join(line.rstrip() for line in text.splitlines()) + '\n')
    log.flush()


def artifacts(output, names):
    binaries = {}
    for line in output.splitlines():
        if not line.startswith('{'):
            continue
        message = json.loads(line)
        target = message.get('target', {})
        name = target.get('name')
        kind = ['lib'] if name == 'screenpipe_engine' else ['test']
        package = 'screenpipe-engine' if name == 'screenpipe_engine' else 'screenpipe-db'
        if (message.get('reason') == 'compiler-artifact' and name in names
                and target.get('kind') == kind and message.get('profile', {}).get('test') is True
                and message.get('executable')
                and package in message.get('package_id', '')):
            assert name not in binaries, f'重复binary: {name}'
            binary = Path(message['executable'])
            assert binary.is_file() and binary.resolve().is_relative_to(TARGET.resolve()), binary
            binaries[name] = str(binary)
    assert set(binaries) == set(names), binaries
    return binaries


def selfcheck():
    before = {p: (ROOT / p).read_text() for p in BASE_IDENTITIES}
    assert before == {p: git_show(p) for p in before} and not (ROOT / CHILD).exists()
    expected(before)
    reference = ast.parse((ROOT / REFERENCE).read_text())
    current = ast.parse(Path(__file__).read_text())
    def profile(tree):
        return ast.dump(next(n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name == 'sandbox_profile'))
    assert profile(reference) == profile(current), '隔离profile偏离131'
    assert len(ENGINE_NAMES) == len(set(ENGINE_NAMES)) == 115
    assert sum(map(len, TEST_BINARIES.values())) == 129
    for names in TEST_BINARIES.values():
        assert names == sorted(set(names))
        sample = (f'running {len(names)} tests\n' + ''.join(f'test {name} ... ok\n' for name in names)
                  + f'test result: ok. {len(names)} passed; 0 failed; 0 ignored;\n')
        listing = ''.join(f'{name}: test\n' for name in names) + f'\n{len(names)} tests, 0 benchmarks\n'
        check_output(sample, names)
        check_list(listing, names)
        invalid = [sample.replace('running ', 'running 0', 1), sample.replace(names[0], 'wrong::name', 1),
                   sample.replace(' ... ok', ' ... ignored', 1), sample.replace(' ... ok', ' ... FAILED', 1),
                   sample + f'test {names[0]} ... ok\n', sample.replace('0 failed', '1 failed')]
        cases = [(check_output, out) for out in invalid]
        cases += [(check_list, listing.replace(names[0] + ': test\n', '', 1))]
        if len(names) > 1:
            cases += [(check_output, sample.replace(names[0], names[1], 1)),
                      (check_list, listing.replace(names[0], names[1], 1))]
        for function, output in cases:
            try:
                function(output, names)
            except AssertionError:
                pass
            else:
                raise AssertionError('无效输出被接受')
    check_list('0 tests, 0 benchmarks\n', [])
    artifact = {'reason': 'compiler-artifact', 'target': {'name': 'meeting_context_test', 'kind': ['test']},
                'profile': {'test': True}, 'executable': str(Path(__file__)), 'package_id': 'screenpipe-db'}
    for mutated in [{}, {'target': {'name': 'meeting_context_test', 'kind': ['bin']}},
                    {'profile': {'test': False}}, {'package_id': 'wrong-crate'}]:
        try:
            artifacts(json.dumps(artifact | mutated), ['meeting_context_test'])
        except AssertionError:
            pass
        else:
            raise AssertionError('错误artifact被接受')
    captured = io.StringIO()
    log_text(captured, 'SCCACHE: 0 Starting...\nListening on address 127.0.0.1:4266 \t\n')
    assert captured.getvalue() == 'SCCACHE: 0 Starting...\nListening on address 127.0.0.1:4266\n'
    main_wip()
    print('SELF-CHECK OK: 129 exact names; reversible 189-line block; 131 profile AST; negative cases rejected', flush=True)


def verify(manifest, after):
    assert Path(git('rev-parse', '--show-toplevel')).resolve() == ROOT.resolve()
    assert git('branch', '--show-current') == manifest['branch'] == BRANCH
    assert manifest['base'] == BASE and digest(__file__) == manifest['runner_sha256']
    assert manifest['before'] == {p: git_show(p) for p in BASE_IDENTITIES}
    assert expected(manifest['before']) == manifest['targets']
    assert manifest['before_tests'] == manifest['tests'] == TEST_BINARIES
    assert manifest['main_wip'] == main_wip()
    assert sorted(manifest['fixed']) == inventory()
    assert sorted(manifest['protected']) == protected_paths()
    for group in ['fixed', 'protected']:
        assert all(digest(ROOT / p) == value for p, value in manifest[group].items()), group
    changed = set(git('diff', '--name-only', BASE).splitlines())
    status = git('status', '--porcelain', '-uall')
    changed |= {line[3:] for line in status.splitlines()}
    allowed = {NEW_TEST} | (set(manifest['targets']) if after else set())
    assert all(p in allowed or p.startswith('specs/132-meeting-end-context/') for p in changed), changed
    for path, text in (manifest['targets'] if after else manifest['before']).items():
        assert (ROOT / path).read_bytes() == text.encode(), path
    if not after:
        assert not (ROOT / CHILD).exists()
    print('VERIFIED:', 'after' if after else 'before', flush=True)


def write_targets(manifest):
    verify(manifest, False)
    with (ROOT / CHILD).open('xb') as output:
        output.write(manifest['targets'][CHILD].encode())
    for path in BASE_IDENTITIES:
        (ROOT / path).write_bytes(manifest['targets'][path].encode())


def rehearse(log):
    manifest = build_manifest()
    owned = []
    try:
        verify(manifest, False)
        with (ROOT / CHILD).open('xb') as output:
            owned.append(CHILD)
            output.write(manifest['targets'][CHILD].encode())
        for path in BASE_IDENTITIES:
            owned.append(path)
            (ROOT / path).write_bytes(manifest['targets'][path].encode())
        run_tests(manifest, True, log)
    finally:
        conflicts = []
        for path in reversed(owned):
            current = (ROOT / path).read_bytes()
            if current != manifest['targets'][path].encode():
                conflicts.append(path)
                continue
            if path == CHILD:
                (ROOT / path).unlink()
            else:
                (ROOT / path).write_bytes(manifest['before'][path].encode())
        assert not conflicts, ('外部改动保留，未覆盖', conflicts)
        assert all((ROOT / p).read_bytes() == text.encode() for p, text in manifest['before'].items())
        assert not (ROOT / CHILD).exists()
        print('REHEARSAL RESTORED: 两父完整基线已还原，自建子已移除', flush=True)


def freeze():
    manifest = build_manifest()
    verify(manifest, False)
    rehearsal = SPEC / 'evidence/rehearsal.log'
    assert 'RESULT: 129 passed / 0 failed / 0 ignored' in rehearsal.read_text()
    assert 'REHEARSAL RESTORED:' in rehearsal.read_text()
    manifest['rehearsal_sha256'] = digest(rehearsal)
    with MANIFEST.open('x') as output:
        json.dump(manifest, output, ensure_ascii=False, indent=2)
        output.write('\n')
    print('FROZEN: 129 names, runner/test/fixed/protected/WIP and complete before/targets', flush=True)


def sandbox_profile(home, toolchain, target):
    allowed = [toolchain.parent, home / '.cargo/registry', home / '.cargo/git', ROOT, target, ORT]
    ancestors = sorted({p for item in allowed for p in item.parents if p == home or home in p.parents}, key=str)
    cache_locks = [home / '.cargo' / name for name in ['.global-cache', '.package-cache', '.package-cache-mutate']]
    exceptions = ' '.join(f'(require-not (subpath {json.dumps(str(p))}))' for p in allowed)
    exceptions += ''.join(f' (require-not (literal {json.dumps(str(p))}))' for p in cache_locks + ancestors)
    literals = ' '.join(f'(literal {json.dumps(str(p))})' for p in ancestors)
    writable = ' '.join(f'(require-not (subpath {json.dumps(str(p))}))' for p in [ROOT, target])
    writable += ''.join(f' (require-not (literal {json.dumps(str(p))}))' for p in cache_locks)
    return (
        f'(version 1) (allow default) (deny network*) '
        f'(allow network-bind (local tcp)) '
        f'(allow network-inbound (local tcp)) '
        f'(allow network-outbound (remote tcp "localhost:*")) '
        f'(deny file-read* (require-all (subpath {json.dumps(str(home))}) {exceptions})) '
        f'(deny file-read-data {literals}) '
        f'(deny file-write* (require-all (subpath {json.dumps(str(home))}) {writable})) '
        '(deny file-read* file-write* (subpath "/Library/Keychains"))'
    )


def execute(command, env, log, timeout=1800):
    log_text(log, '\nCOMMAND: ' + shlex.join(command))
    result = subprocess.run(command, cwd=ROOT, env=env, text=True, stdout=subprocess.PIPE,
                            stderr=subprocess.STDOUT, timeout=timeout)
    log_text(log, result.stdout)
    log_text(log, f'EXIT: {result.returncode}')
    assert result.returncode == 0, result.stdout[-4000:]
    return result.stdout


def run_tests(manifest, after, log):
    verify(manifest, after)
    subprocess.run(['git', '-C', str(ROOT), 'merge-base', '--is-ancestor', BASE, 'HEAD'], check=True)
    toolchain = Path(subprocess.check_output(['rustup', 'which', '--toolchain', 'stable', 'rustc'], text=True).strip()).parent
    version = subprocess.check_output([str(toolchain / 'rustc'), '--version'], text=True).strip()
    assert version.startswith('rustc 1.98.'), version
    assert TARGET.is_dir() and (ORT / 'libonnxruntime.a').is_file(), '既有target或ORT缓存不可用，禁止回退'
    sccache = '/opt/homebrew/bin/sccache'
    assert Path(sccache).is_file()
    with tempfile.TemporaryDirectory(prefix='sp132-', dir='/tmp') as temporary:
        data = Path(temporary) / 'data'
        data.mkdir()
        home = Path.home()
        env = {
            'HOME': temporary, 'TMPDIR': temporary, 'SCREENPIPE_DATA_DIR': str(data),
            'PATH': f'{toolchain}:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin',
            'CARGO_HOME': str(home / '.cargo'), 'RUSTUP_HOME': str(home / '.rustup'),
            'RUSTUP_TOOLCHAIN': 'stable', 'CARGO_TARGET_DIR': str(TARGET),
            'CARGO_NET_OFFLINE': 'true', 'CARGO_TERM_COLOR': 'never',
            'LANG': 'en_US.UTF-8', 'LC_ALL': 'en_US.UTF-8',
            'ORT_LIB_PATH': str(ORT), 'SCCACHE_SERVER_PORT': SCCACHE_PORT,
        }
        profile = sandbox_profile(home, toolchain, TARGET)
        log_text(log, f'ROOT: {ROOT}\nHEAD: {git("rev-parse", "HEAD")}\nBRANCH: {git("branch", "--show-current")}\nRUST: {version}')
        log_text(log, 'PROFILE: ' + profile + '\nENV: ' + json.dumps(env, sort_keys=True))
        log_text(log, 'PRODUCT DIFF:\n' + git('diff', '--binary', BASE, '--', SOURCE, MODULES))
        log_text(log, 'PRODUCT IDENTITIES: ' + json.dumps({p: digest(ROOT / p) for p in manifest['targets'] if (ROOT / p).exists()}, sort_keys=True))
        try:
            with socket.create_connection(('127.0.0.1', int(SCCACHE_PORT)), timeout=3):
                log_text(log, 'SCCACHE: existing 4266 listener reused; no shared server stopped')
        except ConnectionRefusedError:
            started = subprocess.run([sccache, '--start-server'], env=env, text=True, capture_output=True)
            log_text(log, f'SCCACHE: {started.returncode}\n' + started.stdout + started.stderr)
            assert started.returncode == 0, started.stdout + started.stderr
        wrap = ['/usr/bin/sandbox-exec', '-p', profile]
        db_names = [name for name in TEST_BINARIES if name != 'screenpipe_engine']
        command = [*wrap, str(toolchain / 'cargo'), 'test', '--offline', '--locked', '-p', 'screenpipe-db']
        for name in db_names:
            command.extend(['--test', name])
        output = execute([*command, '--no-run', '--message-format=json'], env, log)
        binaries = artifacts(output, db_names)
        output = execute([*wrap, str(toolchain / 'cargo'), 'test', '--offline', '--locked',
                          '-p', 'screenpipe-engine', '--lib', '--no-run', '--message-format=json'], env, log)
        binaries.update(artifacts(output, ['screenpipe_engine']))
        for key, names in TEST_BINARIES.items():
            binary = binaries[key]
            scope = [ENGINE_SCOPE] if key == 'screenpipe_engine' else []
            listed = execute([*wrap, binary, '--list', *scope], env, log)
            check_list(listed, names)
            listed = execute([*wrap, binary, '--list', '--exact', *names], env, log)
            check_list(listed, names)
            ignored = execute([*wrap, binary, '--list', '--ignored', '--exact', *names], env, log)
            check_list(ignored, [])
            output = execute([*wrap, binary, '--exact', '--test-threads=1', *names], env, log)
            check_output(output, names)
        verify(manifest, after)
        print('RESULT: 129 passed / 0 failed / 0 ignored; DB14 + engine115 exact names/order', flush=True)


def main():
    assert Path(git('rev-parse', '--show-toplevel')).resolve() == ROOT.resolve()
    assert git('branch', '--show-current') == BRANCH
    mode = sys.argv[1]
    if mode == 'selfcheck':
        selfcheck()
    elif mode == 'freeze':
        freeze()
    elif mode in ['rehearse', 'before', 'after']:
        path = Path(sys.argv[2])
        assert path.resolve().parent == (SPEC / 'evidence').resolve()
        with path.open('x') as log, contextlib.redirect_stdout(log), contextlib.redirect_stderr(log):
            try:
                if mode == 'rehearse':
                    rehearse(log)
                else:
                    manifest = json.loads(MANIFEST.read_text())
                    assert digest(SPEC / 'evidence/rehearsal.log') == manifest['rehearsal_sha256']
                    run_tests(manifest, mode == 'after', log)
            except BaseException:
                traceback.print_exc()
                raise
        print(f'{mode}: PASS, {path}', flush=True)
    elif mode in ['write', 'verify']:
        manifest = json.loads(MANIFEST.read_text())
        if mode == 'write':
            write_targets(manifest)
            print('WROTE: manifest-only three products', flush=True)
        verify(manifest, True)
    else:
        raise ValueError(mode)


if __name__ == '__main__':
    main()
