# screenpipe — AI that knows everything you've seen, said, or heard
# https://screenpipe.com

"""087 stdio 传输机械原文保护和隔离合同测试；不读真实数据或凭据。"""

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
SPEC = ROOT / 'specs/087-mcp-stdio'
SOURCE = 'crates/screenpipe-connect/src/mcp_servers.rs'
CHILD = 'crates/screenpipe-connect/src/mcp_servers/stdio.rs'
HTTP = 'crates/screenpipe-connect/src/mcp_servers/http.rs'
BASE = '3b3a5eb43b5f97994201a25591a6fe59a5739ee2'
MANIFEST = SPEC / 'evidence/manifest.json'
PARENT_TESTS = 17
HTTP_TESTS = 14
TOTAL_TESTS = 31
PARENT_LINES = 2006
CHILD_LINES = 379
SECTION = '// ---------------------------------------------------------------------------\n// MCP stdio transport'
PATTERN = re.compile(r'^    #\[(?:tokio::)?test[^\n]*\]\n    (?:async )?fn (\w+)\([^\n]*\).*?^    }\n', re.M | re.S)


def git(*args):
    return subprocess.check_output(['git', '-C', str(ROOT), *args], text=True).strip()


def git_show(path):
    return subprocess.check_output(['git', '-C', str(ROOT), 'show', f'{BASE}:{path}'], text=True)


def digest(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def tests(text):
    found = {m.group(1): m.group(0) for m in PATTERN.finditer(text)}
    assert len(found) == len(PATTERN.findall(text))
    return found


def replace_once(text, old, new):
    assert text.count(old) == 1, (old, text.count(old))
    return text.replace(old, new, 1)


def declared_tests(before, http_text):
    parent = tests(before)
    http = tests(http_text)
    assert len(parent) == PARENT_TESTS, len(parent)
    assert len(http) == HTTP_TESTS, len(http)
    assert not set(parent) & set(http)
    names = [f'mcp_servers::tests::{name}' for name in parent]
    names += [f'mcp_servers::http::tests::{name}' for name in http]
    assert len(names) == TOTAL_TESTS and len(set(names)) == TOTAL_TESTS
    return names


def expected(before):
    assert before.count(SECTION) == 1
    start = before.index(SECTION)
    end = before.index('fn truncate(', start)
    wire = before[start:end]
    for marker in [
        'fn registry_path(',
        'struct StdioSession {',
        'impl StdioSession {',
        'impl Drop for StdioSession {',
        'async fn probe_stdio_server(',
        'async fn call_stdio_tool(',
    ]:
        assert marker in wire, marker
    assert wire.count('impl Drop for StdioSession {') == 2
    assert 'Pi-context rendering' not in wire
    assert 'fn truncate(' not in wire
    wire = replace_once(wire, 'async fn probe_stdio_server(', 'pub(super) async fn probe_stdio_server(')
    wire = replace_once(wire, 'async fn call_stdio_tool(', 'pub(super) async fn call_stdio_tool(')

    parent = before[:start] + before[end:]
    parent = replace_once(
        parent,
        'use http::{call_mcp_tool, probe_mcp_server};\n',
        'use http::{call_mcp_tool, probe_mcp_server};\n\n'
        'mod stdio;\n'
        'use stdio::{call_stdio_tool, probe_stdio_server};\n',
    )
    parent = replace_once(parent, 'use std::process::Stdio as ProcessStdio;\n', '')
    parent = replace_once(parent, 'use tokio::io::{AsyncBufReadExt, AsyncWriteExt, BufReader, BufWriter};\n', '')

    header = '\n'.join(before.splitlines()[:3]) + '\n\n'
    imports = (
        'use super::{truncate, McpToolDescriptor};\n'
        'use anyhow::{anyhow, Result};\n'
        'use serde_json::{json, Value};\n'
        'use std::collections::HashMap;\n'
        'use std::process::Stdio as ProcessStdio;\n'
        'use std::sync::Arc;\n'
        'use std::time::Duration;\n'
        'use tokio::io::{AsyncBufReadExt, AsyncWriteExt, BufReader, BufWriter};\n'
        'use tokio::sync::Mutex;\n\n'
    )
    child = header + imports + wire

    for token in ['StdioSession', 'registry_path', 'ProcessStdio', 'AsyncBufReadExt', 'AsyncWriteExt', 'BufReader', 'BufWriter']:
        assert token not in parent, token
    assert 'MCP stdio transport' not in parent
    assert 'async fn probe_stdio_server(' not in parent
    assert 'async fn call_stdio_tool(' not in parent
    assert parent.count('mod stdio;') == 1
    assert parent.count('use stdio::{call_stdio_tool, probe_stdio_server};') == 1
    assert parent.count('fn truncate(') == 1
    assert len(tests(parent)) == PARENT_TESTS
    assert len(parent.splitlines()) == PARENT_LINES

    assert child.startswith(header + imports)
    assert child.count('pub(super)') == 2
    assert child.count('pub ') == 0
    assert child.count('fn truncate(') == 0
    assert child.count('truncate(') == 3
    assert child.count('#[cfg(test)]') == 0
    assert len(tests(child)) == 0
    assert len(child.splitlines()) == CHILD_LINES
    return parent, child


def fixed_paths():
    paths = [
        path for path in git('ls-files', 'crates', 'apps/screenpipe-app-tauri/src-tauri/src').splitlines()
        if path != SOURCE and path.endswith('.rs')
        and any(token in (ROOT / path).read_text() for token in ['mcp_servers', 'McpServerStore'])
    ]
    return paths + [HTTP, 'Cargo.toml', 'Cargo.lock', 'crates/screenpipe-connect/Cargo.toml', 'crates/screenpipe-secrets/src/store.rs']


def selfcheck():
    before = (ROOT / SOURCE).read_text()
    assert before == git_show(SOURCE), '产品源码已偏离基线'
    http_text = (ROOT / HTTP).read_text()
    assert http_text == git_show(HTTP)
    names = declared_tests(before, http_text)
    parent, child = expected(before)
    print('SELF-CHECK OK:', len(names), 'tests; parent', len(parent.splitlines()), 'lines; child', len(child.splitlines()), 'lines', flush=True)


def rehearse():
    assert not (ROOT / CHILD).exists()
    before = (ROOT / SOURCE).read_text()
    assert before == git_show(SOURCE), '产品源码已偏离基线'
    http_text = (ROOT / HTTP).read_text()
    assert http_text == git_show(HTTP)
    names = declared_tests(before, http_text)
    parent, child = expected(before)
    manifest = {'base': BASE, 'runner_sha256': digest(__file__), 'before': before, 'parent': parent,
                'child': child, 'tests': names, 'fixed': {}, 'protected': {}}
    (ROOT / CHILD).parent.mkdir(parents=True, exist_ok=True)
    try:
        (ROOT / SOURCE).write_text(parent)
        with (ROOT / CHILD).open('x') as output:
            output.write(child)
        run(manifest, True)
        assert (ROOT / SOURCE).read_text() == parent
    finally:
        (ROOT / SOURCE).write_text(before)
        if (ROOT / CHILD).exists():
            (ROOT / CHILD).unlink()
    assert (ROOT / SOURCE).read_text() == before
    assert not (ROOT / CHILD).exists()
    print('REHEARSAL: 同 after 合同通过，源文件已按基线恢复', flush=True)


def freeze():
    before = (ROOT / SOURCE).read_text()
    assert before == git_show(SOURCE), 'T001 不得修改产品源码'
    http_text = (ROOT / HTTP).read_text()
    assert http_text == git_show(HTTP)
    names = declared_tests(before, http_text)
    parent, child = expected(before)
    fixed = fixed_paths()
    protected = git('ls-files', 'specs', 'docs/refactoring').splitlines()
    protected = [p for p in protected if not p.startswith('specs/087-') and p not in [
        'docs/refactoring/README.md', 'docs/refactoring/queue.json', 'docs/refactoring/HANDOFF.md']]
    manifest = {'base': BASE, 'runner_sha256': digest(__file__), 'before': before,
                'parent': parent, 'child': child, 'tests': names,
                'fixed': {p: digest(ROOT / p) for p in sorted(set(fixed))},
                'protected': {p: digest(ROOT / p) for p in protected}}
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    with MANIFEST.open('x') as output:
        json.dump(manifest, output, ensure_ascii=False, indent=2)
        output.write('\n')
    print('FROZEN:', TOTAL_TESTS, 'tests; parent', len(parent.splitlines()), '/ child', len(child.splitlines()),
          'lines;', len(fixed), 'fixed files;', len(protected), 'protected files', flush=True)


def verify(manifest, after):
    assert manifest['base'] == BASE
    assert digest(__file__) == manifest['runner_sha256'], 'runner发生变化'
    for group in ['fixed', 'protected']:
        assert all(digest(ROOT / p) == value for p, value in manifest[group].items()), group
    assert (ROOT / HTTP).read_text() == git_show(HTTP)
    if after:
        assert (ROOT / CHILD).is_file()
        assert (ROOT / SOURCE).read_text() == manifest['parent']
        assert (ROOT / CHILD).read_text() == manifest['child']
        assert len(tests(manifest['child'])) == 0
    else:
        assert (ROOT / SOURCE).read_text() == manifest['before']
        assert not (ROOT / CHILD).exists()
    assert declared_tests((ROOT / SOURCE).read_text(), (ROOT / HTTP).read_text()) == manifest['tests']
    print('VERIFIED:', 'after' if after else 'before', flush=True)


def write():
    assert not (ROOT / CHILD).exists(), '子文件已存在'
    manifest = json.loads(MANIFEST.read_text())
    assert (ROOT / SOURCE).read_text() == manifest['before'], '父文件已偏离冻结原文'
    (ROOT / CHILD).parent.mkdir(parents=True, exist_ok=True)
    (ROOT / SOURCE).write_text(manifest['parent'])
    with (ROOT / CHILD).open('x') as output:
        output.write(manifest['child'])
    print('WROTE:', SOURCE, 'and', CHILD, flush=True)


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
    with tempfile.TemporaryDirectory(prefix='screenpipe-087-') as temporary:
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
        output = execute(['/usr/bin/sandbox-exec', '-p', test_profile, binary,
                          '--exact', '--test-threads=1', *manifest['tests']], env)
        passed = re.findall(r'^test (.+) \.\.\. ok$', output, re.M)
        assert len(passed) == TOTAL_TESTS and set(passed) == set(manifest['tests']), passed
        assert f'{TOTAL_TESTS} passed; 0 failed; 0 ignored' in output
    verify(manifest, after)
    print('RESULT:', TOTAL_TESTS, 'exact synthetic fixture tests passed; fixed files unchanged', flush=True)


def main():
    assert Path(git('rev-parse', '--show-toplevel')).resolve() == ROOT.resolve(), '不在087 worktree'
    mode = sys.argv[1]
    if mode == 'selfcheck':
        assert len(sys.argv) == 2
        selfcheck()
        return
    if mode == 'rehearse':
        assert len(sys.argv) == 2
        rehearse()
        return
    if mode == 'freeze':
        assert len(sys.argv) == 2
        freeze()
        return
    if mode == 'write':
        assert len(sys.argv) == 2
        write()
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