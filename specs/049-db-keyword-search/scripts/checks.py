# screenpipe — AI that knows everything you've seen, said, or heard
# https://screenpipe.com

"""049纯移动源代码合同与隔离SQLite精确测试runner。"""

import contextlib
import hashlib
import json
from pathlib import Path
import re
import shlex
import subprocess
import sys
import tempfile
import traceback

ROOT = Path(__file__).resolve().parents[3]
SPEC = ROOT / 'specs/049-db-keyword-search'
MANIFEST = SPEC / 'evidence/manifest.json'
BASE = '8b303bf5f29833ea83ccabded2f23e56f2344635'
SOURCE = 'crates/screenpipe-db/src/db/elements.rs'
MODULES = 'crates/screenpipe-db/src/db/mod.rs'
CHILD = 'crates/screenpipe-db/src/db/keyword_search.rs'
FIXED = [
    'Cargo.toml', 'Cargo.lock', 'crates/screenpipe-db/Cargo.toml',
    'crates/screenpipe-engine/src/routes/search.rs',
    'crates/screenpipe-db/tests/keyword_search_order_test.rs',
    'crates/screenpipe-db/tests/keyword_search_accessibility_test.rs',
]
UNIT = [
    'episode_selection_deduplicates_metadata_churn_on_one_device',
    'episode_selection_paginates_distinct_episodes',
    'episode_selection_keeps_devices_independent',
]
INTEGRATION = {
    'keyword_search_order_test': [
        'test_keyword_search_sorted_by_timestamp_descending',
        'test_keyword_search_sorted_by_timestamp_ascending',
        'test_keyword_search_same_timestamp_uses_relevance_tiebreak',
    ],
    'keyword_search_accessibility_test': [
        'test_keyword_search_finds_accessibility_text',
        'test_keyword_search_finds_ocr_text',
        'test_keyword_search_finds_both_ocr_and_accessibility',
        'test_keyword_search_finds_app_name_in_frames_fts',
        'test_keyword_search_grouping_finds_accessibility_text',
        'test_keyword_search_requires_on_screen_ax_match',
        'test_metadata_match_keeps_frame_with_offscreen_ax_text',
    ],
}


def git(*args):
    return subprocess.check_output(['git', '-C', str(ROOT), *args], text=True).strip()


def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def source_text():
    return (ROOT / SOURCE).read_text()


def extract(text, start, end):
    left = text.index(start)
    right = text.index(end, left + len(start))
    return text[left:right]


def pieces(text):
    method1 = extract(
        text,
        '    #[allow(clippy::too_many_arguments)]\n    pub async fn search_with_text_positions(\n',
        '    // ========================================================================\n    // Elements search\n',
    ).rstrip('\n') + '\n'
    method2 = extract(
        text,
        '    /// Select one matching frame per capture-device episode using lightweight\n',
        '\n}\n\n#[cfg(test)]\nfn select_episode_representatives(',
    ).rstrip('\n') + '\n'
    tests = extract(text, '    fn light_row(\n', '    async fn mem_db()').rstrip('\n') + '\n\n'
    return method1, method2, tests


def expected(before):
    method1, method2, tests = pieces(before)
    constants = 'const SEARCH_EPISODE_GAP_SECS: i64 = 120;\nconst MAX_GROUPING_CANDIDATES: u32 = 5_000;\n\n'
    imports = 'use futures::TryStreamExt;\nuse std::collections::HashMap;\n'
    helper_start = before.index('#[cfg(test)]\nfn select_episode_representatives(')
    helper_end = before.index('\n#[cfg(test)]\nmod tests {', helper_start)
    helper = before[helper_start:helper_end]
    parent = before.replace(imports, '', 1)
    parent = parent.replace(constants, '', 1)
    parent = parent.replace(method1, '', 1)
    parent = parent.replace(method2, '', 1)
    parent = parent.replace(helper, '', 1)
    parent = parent.replace('\n\n\n}\n\n\n#[cfg(test)]\nmod tests {', '\n}\n\n#[cfg(test)]\nmod tests {', 1)
    parent = parent.replace(tests, '', 1)
    expected_modules = subprocess.check_output(['git', '-C', str(ROOT), 'show', f'{BASE}:{MODULES}'], text=True).replace('mod maintenance;\n', 'mod keyword_search;\nmod maintenance;\n', 1)
    child = '\n'.join(before.splitlines()[:3]) + '\n\n'
    child += 'use super::*;\nuse futures::TryStreamExt;\nuse std::collections::HashMap;\n\n'
    child += constants + 'impl DatabaseManager {\n' + method1 + method2 + '\n}\n\n'
    helper_start = before.index('#[cfg(test)]\nfn select_episode_representatives(')
    helper_end = before.index('\n#[cfg(test)]\nmod tests {', helper_start)
    helper = before[helper_start:helper_end]
    child += helper + '\n#[cfg(test)]\nmod tests {\n    use super::*;\n\n'
    child += tests.rstrip('\n') + '\n}\n'
    return parent, child, expected_modules


def freeze():
    assert git('rev-parse', 'HEAD') == BASE
    before = source_text()
    base_source = subprocess.check_output(['git', '-C', str(ROOT), 'show', f'{BASE}:{SOURCE}'], text=True)
    assert before == base_source
    assert git('hash-object', SOURCE) == 'd4cd411b0760c0c5a044a5b1958ce922d155b679'
    assert (ROOT / MODULES).read_text() == subprocess.check_output(['git', '-C', str(ROOT), 'show', f'{BASE}:{MODULES}'], text=True)
    assert not (ROOT / CHILD).exists()
    method1, method2, tests = pieces(before)
    assert len(re.findall(r'^    pub async fn search_', method1 + method2, re.M)) == 2
    assert tests.count('#[test]') == 3
    for file, names in INTEGRATION.items():
        text = (ROOT / f'crates/screenpipe-db/tests/{file}.rs').read_text()
        actual = re.findall(r'^    async fn (test_[A-Za-z0-9_]+)\(\)', text, re.M)
        assert actual == names, (file, actual, names)
        assert all(re.search(rf'^    #\[tokio::test\]\n    async fn {re.escape(n)}\(\)', text, re.M) for n in names)
    parent, child, modules = expected(before)
    helper_patterns = [r'^fn select_episode_representatives\(', r'^fn starts_search_episode\(', r'^fn search_match_from_row\(', r'^struct MatchingOrigins\b', r'^fn matching_origins\(']
    assert all(len(re.findall(pattern, child, re.M)) == 1 for pattern in helper_patterns)
    assert len(re.findall(r'^    pub async fn search_', child, re.M)) == 2
    assert all(not re.search(pattern, parent, re.M) for pattern in helper_patterns)
    assert parent.count('pub async fn search_elements(') == 1
    assert parent.count('pub async fn get_frame_elements(') == 1
    method1, method2, tests = pieces(before)
    helper_start = before.index('#[cfg(test)]\nfn select_episode_representatives(')
    helper_end = before.index('\n#[cfg(test)]\nmod tests {', helper_start)
    helper = before[helper_start:helper_end]
    constants = 'const SEARCH_EPISODE_GAP_SECS: i64 = 120;\nconst MAX_GROUPING_CANDIDATES: u32 = 5_000;\n\n'
    imports = 'use futures::TryStreamExt;\nuse std::collections::HashMap;\n'
    assert len(parent) + len(imports) + len(constants) + len(method1) + len(method2) + len(helper) + len(tests) == len(before)
    assert parent.endswith('    }\n}\n')
    assert child.count('    }\n}\n\n#[cfg(test)]\nmod tests {') == 1
    assert child.endswith('    }\n}\n')
    manifest = {
        'base': BASE,
        'runner_sha256': sha(__file__),
        'source_blob': git('rev-parse', f'{BASE}:{SOURCE}'),
        'before': before,
        'expected_parent': parent,
        'expected_child': child,
        'expected_modules': modules,
        'fixed': {p: sha(ROOT / p) for p in FIXED},
        'unit_tests': UNIT,
        'integration_tests': INTEGRATION,
    }
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    with MANIFEST.open('w') as output:
        json.dump(manifest, output, ensure_ascii=False, indent=2)
        output.write('\n')
    print('FROZEN: 3 unit + 10 integration exact names; source/callers/dependencies fixed')


def verify(manifest, after):
    assert manifest['base'] == BASE
    assert sha(__file__) == manifest['runner_sha256'], 'runner changed after freeze'
    for path, digest in manifest['fixed'].items():
        assert sha(ROOT / path) == digest, f'fixed file changed: {path}'
    current = source_text()
    assert current == (manifest['expected_parent'] if after else manifest['before']), 'parent source differs from frozen expectation'
    modules = (ROOT / MODULES).read_text()
    assert modules == (manifest['expected_modules'] if after else subprocess.check_output(['git', '-C', str(ROOT), 'show', f'{BASE}:{MODULES}'], text=True))
    if after:
        child = (ROOT / CHILD).read_text()
        assert child == manifest['expected_child'], 'child differs from mechanically moved source'
        # The explicit non-moved source remains byte-for-byte equal after accounting for the removed regions.
        for marker in ['    pub async fn search_elements(', '    pub async fn get_frame_elements(', '    async fn mem_db()', '    async fn seed_frame(', '    const INSERT_EL:']:
            assert marker in current, marker
    else:
        assert not (ROOT / CHILD).exists()
    print('VERIFIED:', 'after' if after else 'before')


def sandbox_profile(home, toolchain, target):
    allowed = [toolchain.parent, home / '.cargo/registry', home / '.cargo/git', ROOT, target]
    ancestors = sorted({p for item in allowed for p in item.parents if p == home or home in p.parents}, key=str)
    exceptions = ' '.join(f'(require-not (subpath {json.dumps(str(p))}))' for p in allowed)
    exceptions += ''.join(f' (require-not (literal {json.dumps(str(home / ".cargo" / name))}))' for name in ['.global-cache', '.package-cache', '.package-cache-mutate'])
    exceptions += ''.join(f' (require-not (literal {json.dumps(str(p))}))' for p in ancestors)
    literals = ' '.join(f'(literal {json.dumps(str(p))})' for p in ancestors)
    return f'(version 1) (allow default) (deny network*) (deny file-read* (require-all (subpath {json.dumps(str(home))}) {exceptions})) (deny file-read-data {literals}) (deny file-read* (subpath "/Library/Keychains"))'


def run_one(command, profile, env):
    wrapped = ['/usr/bin/sandbox-exec', '-p', profile, *command]
    result = subprocess.run(wrapped, cwd=ROOT, env=env, text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=900)
    return shlex.join(wrapped), result.returncode, result.stdout


def run_tests(manifest, after, log):
    tc = Path(subprocess.check_output(['rustup', 'which', '--toolchain', 'stable', 'rustc'], text=True).strip()).parent
    version = subprocess.check_output([str(tc / 'rustc'), '--version'], text=True).strip()
    assert '1.98.' in version, version
    target = ROOT.parent / 'feature+atomic-text-writer/target'
    assert target.is_dir(), 'existing target unavailable; do not rebuild elsewhere'
    home = Path.home()
    with tempfile.TemporaryDirectory(prefix='screenpipe-049-') as tmp:
        data = Path(tmp) / 'data'; data.mkdir()
        env = {'HOME': tmp, 'TMPDIR': tmp, 'SCREENPIPE_DATA_DIR': str(data),
               'PATH': f'{tc}:/usr/bin:/bin:/usr/sbin:/sbin', 'CARGO_HOME': str(home / '.cargo'),
               'RUSTUP_HOME': str(home / '.rustup'), 'RUSTUP_TOOLCHAIN': 'stable',
               'CARGO_TARGET_DIR': str(target), 'CARGO_NET_OFFLINE': 'true',
               'CARGO_TERM_COLOR': 'never', 'LANG': 'en_US.UTF-8', 'LC_ALL': 'en_US.UTF-8'}
        profile = sandbox_profile(home, tc, target)
        log.write(f'BASE: {git("rev-parse", "HEAD")}\nRUST: {version}\n')
        log.write('ENV: temporary HOME/TMPDIR/SCREENPIPE_DATA_DIR; offline/locked; Seatbelt denies all network and Keychains; exact tests; one test thread\n')
        log.flush()
        runs = []
        for name in manifest['unit_tests']:
            path = 'keyword_search' if after else 'elements'
            full = f'db::{path}::tests::{name}'
            command = [str(tc / 'cargo'), 'test', '--offline', '--locked', '-p', 'screenpipe-db', '--lib', full, '--', '--exact', '--test-threads=1']
            cmd, code, output = run_one(command, profile, env)
            log.write(f'\nCOMMAND: {cmd}\n{output}'); log.flush()
            assert code == 0, output
            passed = re.findall(r'^test (.+) \.\.\. ok$', output, re.M)
            assert passed == [full], (passed, full)
            assert '1 passed; 0 failed; 0 ignored' in output
            runs.append((cmd, output))
        for binary, names in manifest['integration_tests'].items():
            for name in names:
                full = f'tests::{name}'
                command = [str(tc / 'cargo'), 'test', '--offline', '--locked', '-p', 'screenpipe-db', '--test', binary, full, '--', '--exact', '--test-threads=1']
                cmd, code, output = run_one(command, profile, env)
                log.write(f'\nCOMMAND: {cmd}\n{output}'); log.flush()
                assert code == 0, output
                passed = re.findall(r'^test (.+) \.\.\. ok$', output, re.M)
                assert passed == [full], (passed, full)
                assert '1 passed; 0 failed; 0 ignored' in output
                runs.append((cmd, output))
        assert len(runs) == 13
        log.write('RESULT: 13 exact tests passed; 0 failed; 0 ignored.\n')
        log.flush()


def main():
    mode = sys.argv[1]
    if mode == 'freeze':
        assert len(sys.argv) == 2
        freeze(); return
    manifest = json.loads(MANIFEST.read_text())
    if mode in ['verify-before', 'verify']:
        assert len(sys.argv) == 2
        verify(manifest, mode == 'verify')
        return
    assert mode in ['before', 'after'] and len(sys.argv) == 3
    log_path = Path(sys.argv[2])
    with log_path.open('x') as log, contextlib.redirect_stdout(log), contextlib.redirect_stderr(log):
        try:
            verify(manifest, mode == 'after')
            run_tests(manifest, mode == 'after', log)
        except BaseException:
            traceback.print_exc()
            raise


if __name__ == '__main__':
    main()
