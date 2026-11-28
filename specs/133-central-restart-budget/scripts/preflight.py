# screenpipe — AI that knows everything you've seen, said, or heard
# https://screenpipe.com

"""133 的只做一次、失败即停的隔离与共享缓存预检。"""

import contextlib
import json
import os
from pathlib import Path
import socket
import subprocess
import sys
import tempfile
import traceback

ROOT = Path(__file__).resolve().parents[3]
SPEC = ROOT / 'specs/133-central-restart-budget'
BASE = '17476b82f8fe1c5732af0a37e42c5a1e13bf4764'
BRANCH = 'feature/refactor-c098-device-monitor-review'
TARGET = ROOT.parent / 'feature+atomic-text-writer/target'
ORT = Path('/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4')
PORT = 4226


def git(*args):
    return subprocess.check_output(['git', '-C', str(ROOT), *args], text=True).strip()


def listening(port):
    try:
        with socket.create_connection(('127.0.0.1', port), timeout=2):
            return True
    except ConnectionRefusedError:
        return False


def bases_from(output):
    paths = [Path(line[9:]).resolve() for line in output.splitlines()
             if line.startswith('worktree ')]
    return sorted({str(p) for p in paths
                   if (p / 'apps/screenpipe-app-tauri/src-tauri/Cargo.toml').is_file()})


def stats_match(output, bases):
    line = next((s for s in output.splitlines() if s.startswith('Base directories')), '')
    return bool(bases) and all(p.lower() + '/' in line.lower() for p in bases)


def profile(home, toolchain, cache):
    allowed = [toolchain.parent, home / '.cargo/registry', home / '.cargo/git',
               ROOT, TARGET.resolve(), ORT, cache]
    ancestors = sorted({p for a in allowed for p in a.parents
                        if p == home or home in p.parents}, key=str)
    locks = [home / '.cargo' / s for s in
             ['.global-cache', '.package-cache', '.package-cache-mutate']]
    read_ex = ' '.join(f'(require-not (subpath {json.dumps(str(p))}))' for p in allowed)
    read_ex += ''.join(f' (require-not (literal {json.dumps(str(p))}))' for p in locks + ancestors)
    write_ex = ' '.join(f'(require-not (subpath {json.dumps(str(p))}))'
                        for p in [ROOT, TARGET.resolve(), cache])
    write_ex += ''.join(f' (require-not (literal {json.dumps(str(p))}))' for p in locks)
    literals = ' '.join(f'(literal {json.dumps(str(p))})' for p in ancestors)
    return (f'(version 1) (allow default) (deny network*) '
            f'(allow network-bind (local tcp "localhost:*")) '
            f'(allow network-inbound (local tcp "localhost:*")) '
            f'(allow network-outbound (remote tcp "localhost:*")) '
            f'(deny file-read* (require-all (subpath {json.dumps(str(home))}) {read_ex})) '
            f'(deny file-read-data {literals}) '
            f'(deny file-write* (require-all (subpath {json.dumps(str(home))}) {write_ex})) '
            '(deny file-read* file-write* (subpath "/Library/Keychains"))')


def execute(command, env):
    print('COMMAND:', json.dumps(command), flush=True)
    result = subprocess.run(command, cwd=ROOT, env=env, text=True,
                            stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=60)
    print(result.stdout, end='\n' if not result.stdout.endswith('\n') else '', flush=True)
    print('EXIT:', result.returncode, flush=True)
    if result.returncode:
        raise RuntimeError('预检命令失败；禁止编译与宿主回退')
    return result.stdout


def run():
    assert Path.cwd().resolve() == ROOT.resolve()
    assert git('branch', '--show-current') == BRANCH
    assert git('rev-parse', 'HEAD') == BASE
    assert not git('diff', BASE, '--', 'crates', 'apps', 'packages')
    assert not (ROOT / '.specify/feature.json').exists()
    home = Path.home().resolve()
    cache = home / 'Library/Caches/Mozilla.sccache'
    toolchain = Path(subprocess.check_output(
        ['rustup', 'which', '--toolchain', 'stable', 'rustc'], text=True).strip()).parent
    bases = bases_from(git('worktree', 'list', '--porcelain'))
    assert str(ROOT.resolve()) in bases
    for p in [Path('/usr/bin/sandbox-exec'), Path('/opt/homebrew/bin/sccache'),
              TARGET, ORT / 'libonnxruntime.a', cache]:
        assert p.exists(), f'既有前提不存在：{p}'
    print('HEAD:', BASE, '\nBRANCH:', BRANCH, '\nBASES:', json.dumps(bases), flush=True)
    assert not listening(4227) and not listening(4266), '其他历史端口在用；不停止、不新增服务'
    with tempfile.TemporaryDirectory(prefix='sp133-preflight-', dir='/tmp') as temporary:
        data = Path(temporary) / 'data'
        data.mkdir()
        env = {'HOME': temporary, 'TMPDIR': temporary, 'SCREENPIPE_DATA_DIR': str(data),
               'PATH': f'{toolchain}:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin',
               'CARGO_HOME': str(home / '.cargo'), 'RUSTUP_HOME': str(home / '.rustup'),
               'RUSTUP_TOOLCHAIN': 'stable', 'CARGO_NET_OFFLINE': 'true',
               'CARGO_TERM_COLOR': 'never', 'ORT_LIB_PATH': str(ORT),
               'SCCACHE_DIR': str(cache), 'SCCACHE_SERVER_PORT': str(PORT),
               'SCCACHE_BASEDIRS': os.pathsep.join(bases),
               'LANG': 'en_US.UTF-8', 'LC_ALL': 'en_US.UTF-8'}
        rule = profile(home, toolchain, cache)
        print('ENV:', json.dumps(env, sort_keys=True), '\nPROFILE:', rule, flush=True)
        wrap = ['/usr/bin/sandbox-exec', '-p', rule]
        execute([*wrap, '/usr/bin/true'], env)
        rust = execute([*wrap, str(toolchain / 'rustc'), '--version'], env)
        assert rust.startswith('rustc 1.98.'), rust
        execute([*wrap, str(toolchain / 'cargo'), '--version'], env)
        if listening(PORT):
            print('复用现行共享缓存，不stop', flush=True)
        else:
            execute([*wrap, '/opt/homebrew/bin/sccache', '--start-server'], env)
        assert listening(PORT), '4226未监听，blocked；不换端口重试'
        stats = execute([*wrap, '/opt/homebrew/bin/sccache', '--show-stats'], env)
        assert stats_match(stats, bases), '共享缓存基础目录不完整，blocked'
        assert str(cache) in stats, '缓存目录不是既有共享缓存，blocked'
        print('RESULT: preflight passed; no Cargo build or product tests executed', flush=True)


def selfcheck():
    assert stats_match('Base directories /a/ /b/', ['/a', '/b'])
    assert not stats_match('Base directories /a/', ['/a', '/b'])
    assert not stats_match('Base directories (none)', ['/a'])
    assert not stats_match('Base directories /aa/', ['/a'])
    assert not stats_match('', [])
    assert bases_from('HEAD abc\n') == []
    print('SELF-CHECK: 6 assertions passed; no service or build started')


def main():
    if sys.argv[1:] == ['selfcheck']:
        selfcheck()
        return
    assert len(sys.argv) == 2
    log = Path(sys.argv[1]).resolve()
    assert log.parent == (SPEC / 'evidence').resolve()
    log.parent.mkdir(exist_ok=True)
    with log.open('x') as output, contextlib.redirect_stdout(output), contextlib.redirect_stderr(output):
        try:
            run()
        except BaseException:
            traceback.print_exc()
            print('RESULT: blocked; no product modification/build/test/fallback', flush=True)
            raise
    print('PREFLIGHT PASSED:', log)


if __name__ == '__main__':
    main()
