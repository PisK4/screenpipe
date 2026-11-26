# screenpipe — AI that knows everything you've seen, said, or heard
# https://screenpipe.com

"""048机械原文保护和隔离合同测试；不读真实数据或凭据。"""

import contextlib
import hashlib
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
SPEC = ROOT / 'specs/048-mcp-http-transport'
SOURCE = 'crates/screenpipe-connect/src/mcp_servers.rs'
CHILD = 'crates/screenpipe-connect/src/mcp_servers/http.rs'
BASE = '9ec950403659c46c60347b615a4bb898610780e2'
MANIFEST = SPEC / 'evidence/manifest.json'
MOVED = {
    'parse_sse_picks_first_data_event', 'probe_against_mock_returns_tools',
    'probe_follows_pagination_cursor', 'probe_handles_sse_content_type',
    'probe_surfaces_jsonrpc_error', 'probe_surfaces_http_error',
    'call_tool_forwards_arguments', 'auth_header_is_forwarded',
    'http_probe_preserves_session_and_order', 'http_call_preserves_session_and_arguments',
    'http_initialize_failure_continues', 'http_sse_response_edges',
    'http_probe_stops_after_ten_pages', 'http_error_preserves_utf8_summary',
}
PATTERN = re.compile(r'^    #\[(?:tokio::)?test[^\n]*\]\n    (?:async )?fn (\w+)\([^\n]*\).*?^    }\n', re.M | re.S)


def git(*args):
    return subprocess.check_output(['git', '-C', str(ROOT), *args], text=True).strip()


def digest(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def tests(text):
    found = {m.group(1): m.group(0) for m in PATTERN.finditer(text)}
    assert len(found) == len(PATTERN.findall(text))
    return found


def expected(before):
    start = before.index('// ---------------------------------------------------------------------------\n// MCP wire protocol')
    end = before.index('fn truncate(', start)
    wire = before[start:end]
    wire = wire.replace('async fn probe_mcp_server(', 'pub(super) async fn probe_mcp_server(')
    wire = wire.replace('async fn call_mcp_tool(', 'pub(super) async fn call_mcp_tool(')
    parent = before[:start] + before[end:]
    blocks = tests(before)
    moved_tests = '\n'.join(blocks[name] for name in blocks if name in MOVED)
    for name in MOVED:
        parent = parent.replace(blocks[name], '', 1)
    matcher_start = parent.index('    /// Custom wiremock matcher —')
    matcher_end = parent.index('    /// Custom wiremock matcher reproducing', matcher_start)
    matcher = parent[matcher_start:matcher_end]
    parent = parent[:matcher_start] + parent[matcher_end:]
    insertion = 'mod http;\n\nuse http::{call_mcp_tool, probe_mcp_server};\n\n'
    parent = parent.replace('use anyhow::{anyhow, Result};', insertion + 'use anyhow::{anyhow, Result};', 1)
    header = '\n'.join(before.splitlines()[:3]) + '\n\n'
    child = header + 'use super::{truncate, McpHeader, McpToolDescriptor};\nuse anyhow::{anyhow, Result};\nuse serde_json::{json, Value};\nuse std::time::Duration;\n\n'
    child += wire + '#[cfg(test)]\nmod tests {\n    use super::*;\n    use super::super::tests::mock_server;\n    use wiremock::matchers::{method, path};\n    use wiremock::{Mock, ResponseTemplate};\n\n' + matcher + moved_tests + '}\n'
    return parent, child


def freeze():
    before = (ROOT / SOURCE).read_text()
    original = subprocess.check_output(['git', '-C', str(ROOT), 'show', f'{BASE}:{SOURCE}'], text=True)
    assert before.split('#[cfg(test)]\nmod tests')[0] == original.split('#[cfg(test)]\nmod tests')[0]
    old, new = tests(original), tests(before)
    assert len(old) == 25 and len(new) == 31 and len(MOVED) == 14 and MOVED <= new.keys()
    for name, block in old.items():
        assert block.replace('MockServer::start().await', 'mock_server().await') == new[name], name
    parent, child = expected(before)
    paths = [p for p in git('ls-files', 'crates', 'apps/screenpipe-app-tauri/src-tauri/src').splitlines()
             if p != SOURCE and p.endswith('.rs') and any(t in (ROOT / p).read_text() for t in ['mcp_servers::', 'McpServerStore'])]
    fixed = paths + ['Cargo.toml', 'Cargo.lock', 'crates/screenpipe-connect/Cargo.toml', 'crates/screenpipe-secrets/src/store.rs']
    protected = git('ls-files', 'specs', 'docs/refactoring').splitlines()
    protected = [p for p in protected if not p.startswith('specs/048-') and p not in ['docs/refactoring/README.md', 'docs/refactoring/queue.json']]
    manifest = {'base': BASE, 'runner_sha256': digest(__file__), 'before': before,
                'parent': parent, 'child': child, 'tests': list(new),
                'fixed': {p: digest(ROOT / p) for p in sorted(set(fixed))},
                'protected': {p: digest(ROOT / p) for p in protected}}
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    with MANIFEST.open('x') as output:
        json.dump(manifest, output, ensure_ascii=False, indent=2)
        output.write('\n')
    print('FROZEN: 25 original + 6 new; 14 HTTP / 17 parent;', len(fixed), 'fixed files;', len(protected), 'protected files')


def verify(manifest, after):
    assert manifest['base'] == BASE
    assert digest(__file__) == manifest['runner_sha256'], 'runner发生变化'
    for group in ['fixed', 'protected']:
        assert all(digest(ROOT / p) == value for p, value in manifest[group].items()), group
    assert (ROOT / SOURCE).read_text() == manifest['parent' if after else 'before']
    if after:
        assert (ROOT / CHILD).read_text() == manifest['child']
        assert len(tests(manifest['child'])) == 14 and len(tests(manifest['parent'])) == 17
    else:
        assert not (ROOT / CHILD).exists()
    print('VERIFIED:', 'after' if after else 'before', flush=True)


def profile(home, toolchain, target, ports=()):
    allowed = [toolchain.parent, home / '.cargo/registry', home / '.cargo/git', ROOT, target]
    ancestors = sorted({p for item in allowed for p in item.parents if p == home or home in p.parents}, key=str)
    exceptions = ' '.join(f'(require-not (subpath {json.dumps(str(p))}))' for p in allowed)
    exceptions += ''.join(f' (require-not (literal {json.dumps(str(home / ".cargo" / name))}))' for name in ['.global-cache', '.package-cache', '.package-cache-mutate'])
    exceptions += ''.join(f' (require-not (literal {json.dumps(str(p))}))' for p in ancestors)
    literals = ' '.join(f'(literal {json.dumps(str(p))})' for p in ancestors)
    rules = f'(version 1) (allow default) (deny network*) (deny file-read* (require-all (subpath {json.dumps(str(home))}) {exceptions})) (deny file-read-data {literals}) (deny file-read* (subpath "/Library/Keychains"))'
    for port in ports:
        rules += f' (allow network-bind network-inbound (local tcp "localhost:{port}")) (allow network-outbound (remote tcp "localhost:{port}"))'
    return rules


def execute(command, env):
    print('ENV:', json.dumps(env), flush=True)
    print('COMMAND:', shlex.join(command), flush=True)
    result = subprocess.run(command, cwd=ROOT, env=env, text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=900)
    print(result.stdout, flush=True)
    print('EXIT:', result.returncode, flush=True)
    assert result.returncode == 0
    return result.stdout


def run(manifest, after):
    toolchain = Path(subprocess.check_output(['rustup', 'which', '--toolchain', 'stable', 'rustc'], text=True).strip()).parent
    version = subprocess.check_output([str(toolchain / 'rustc'), '--version'], text=True).strip()
    assert '1.98.' in version, version
    print('RUST:', version, flush=True)
    print('HEAD:', git('rev-parse', 'HEAD'), flush=True)
    print('DIFF:', git('diff', '--stat'), flush=True)
    home = Path.home()
    target = ROOT.parent / 'feature+atomic-text-writer/target'
    assert target.is_dir(), '既有target不可用，禁止另起构建'
    with tempfile.TemporaryDirectory(prefix='screenpipe-048-') as temporary:
        data = Path(temporary) / 'data'
        data.mkdir()
        env = {'HOME': temporary, 'TMPDIR': temporary, 'SCREENPIPE_DATA_DIR': str(data),
               'PATH': f'{toolchain}:/usr/bin:/bin:/usr/sbin:/sbin',
               'CARGO_HOME': str(home / '.cargo'), 'RUSTUP_HOME': str(home / '.rustup'),
               'RUSTUP_TOOLCHAIN': 'stable', 'CARGO_TARGET_DIR': str(target),
               'CARGO_NET_OFFLINE': 'true', 'CARGO_TERM_COLOR': 'never',
               'LANG': 'en_US.UTF-8', 'LC_ALL': 'en_US.UTF-8'}
        build_profile = profile(home, toolchain, target)
        output = execute(['/usr/bin/sandbox-exec', '-p', build_profile, str(toolchain / 'cargo'),
                          'test', '--offline', '--locked', '-p', 'screenpipe-connect', '--lib',
                          '--no-run', '--message-format=json'], env)
        binaries = set()
        for line in output.splitlines():
            if not line.startswith('{'):
                continue
            message = json.loads(line)
            if message.get('reason') == 'compiler-artifact' and message.get('target', {}).get('name') == 'screenpipe_connect' and message.get('profile', {}).get('test') and message.get('executable'):
                binaries.add(message['executable'])
        assert len(binaries) == 1, binaries
        binary = binaries.pop()
        assert Path(binary).resolve().is_relative_to(target.resolve())
        reservations = []
        try:
            for _ in range(24):
                listener = socket.socket()
                listener.bind(('127.0.0.1', 0))
                reservations.append(listener)
            ports = [listener.getsockname()[1] for listener in reservations]
            assert len(set(ports)) == 24
            test_profile = profile(home, toolchain, target, ports)
            env['SCREENPIPE_MCP_TEST_PORTS'] = ','.join(map(str, ports))
        finally:
            for listener in reservations:
                listener.close()
        names = ['mcp_servers::' + ('http::' if after and name in MOVED else '') + 'tests::' + name for name in manifest['tests']]
        output = execute(['/usr/bin/sandbox-exec', '-p', test_profile, binary,
                          '--exact', '--test-threads=1', *names], env)
        passed = re.findall(r'^test (.+) \.\.\. ok$', output, re.M)
        assert len(passed) == 31 and set(passed) == set(names), passed
        assert '31 passed; 0 failed; 0 ignored' in output
    verify(manifest, after)
    print('RESULT: 31 exact synthetic fixture tests passed; fixed files unchanged', flush=True)


def main():
    mode = sys.argv[1]
    if mode == 'freeze':
        assert len(sys.argv) == 2
        freeze()
        return
    manifest = json.loads(MANIFEST.read_text())
    if mode == 'verify':
        assert len(sys.argv) == 2
        verify(manifest, True)
        return
    assert mode in ['before', 'after'] and len(sys.argv) == 3
    with Path(sys.argv[2]).open('x') as log, contextlib.redirect_stdout(log), contextlib.redirect_stderr(log):
        try:
            verify(manifest, mode == 'after')
            run(manifest, mode == 'after')
        except BaseException:
            traceback.print_exc()
            raise


if __name__ == '__main__':
    main()
