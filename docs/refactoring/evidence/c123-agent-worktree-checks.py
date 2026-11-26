# screenpipe — AI that knows everything you've seen, said, or heard
# https://screenpipe.com

"""C123 的22项临时Git fixture隔离检查；不扫描真实仓库或HOME。"""

import contextlib
import hashlib
import json
from pathlib import Path
import re
import shlex
import subprocess
import sys
import tempfile

root = Path(__file__).resolve().parents[3]
source = root / 'crates/screenpipe-core/src/agents/worktree.rs'
assert len(sys.argv) == 2, '参数：独占日志路径'
with Path(sys.argv[1]).open('x') as log, contextlib.redirect_stdout(log), contextlib.redirect_stderr(log):
    original = hashlib.sha256(source.read_bytes()).hexdigest()
    names = re.findall(r'^    #\[(?:tokio::)?test[^\n]*\]\n    (?:async )?fn (\w+)', source.read_text(), re.M)
    assert len(names) == len(set(names)) == 22, names
    names = ['agents::worktree::tests::' + name for name in names]
    toolchain = Path(subprocess.check_output(['rustup', 'which', '--toolchain', 'stable', 'rustc'], text=True).strip()).parent
    home = Path.home()
    target = root.parent / 'feature+atomic-text-writer/target'
    assert target.is_dir()
    with tempfile.TemporaryDirectory(prefix='screenpipe-c123-') as temporary:
        data = Path(temporary) / 'data'
        data.mkdir()
        env = {'HOME': temporary, 'TMPDIR': temporary, 'SCREENPIPE_DATA_DIR': str(data),
               'PATH': f'{toolchain}:/usr/bin:/bin:/usr/sbin:/sbin',
               'CARGO_HOME': str(home / '.cargo'), 'RUSTUP_HOME': str(home / '.rustup'),
               'RUSTUP_TOOLCHAIN': 'stable', 'CARGO_TARGET_DIR': str(target),
               'CARGO_NET_OFFLINE': 'true', 'CARGO_TERM_COLOR': 'never',
               'GIT_CONFIG_NOSYSTEM': '1', 'GIT_CONFIG_GLOBAL': '/dev/null',
               'LANG': 'en_US.UTF-8', 'LC_ALL': 'en_US.UTF-8'}
        allowed = [toolchain.parent, home / '.cargo/registry', home / '.cargo/git', root, target]
        ancestors = sorted({p for item in allowed for p in item.parents if p == home or home in p.parents}, key=str)
        exceptions = ' '.join(f'(require-not (subpath {json.dumps(str(p))}))' for p in allowed)
        exceptions += ''.join(f' (require-not (literal {json.dumps(str(home / ".cargo" / name))}))' for name in ['.global-cache', '.package-cache', '.package-cache-mutate'])
        exceptions += ''.join(f' (require-not (literal {json.dumps(str(p))}))' for p in ancestors)
        literals = ' '.join(f'(literal {json.dumps(str(p))})' for p in ancestors)
        profile = f'(version 1) (allow default) (deny network*) (deny file-read* (require-all (subpath {json.dumps(str(home))}) {exceptions})) (deny file-read-data {literals}) (deny file-read* (subpath "/Library/Keychains"))'
        command = ['/usr/bin/sandbox-exec', '-p', profile, str(toolchain / 'cargo'), 'test', '--offline', '--locked', '-p', 'screenpipe-core', '--features', 'acp', '--lib', '--', '--exact', '--test-threads=1', *names]
        print('HEAD:', subprocess.check_output(['git', '-C', str(root), 'rev-parse', 'HEAD'], text=True).strip(), flush=True)
        print('SOURCE_SHA256:', original, flush=True)
        print('ENV:', json.dumps(env), flush=True)
        print('COMMAND:', shlex.join(command), flush=True)
        version = subprocess.check_output([str(toolchain / 'rustc'), '--version'], text=True).strip()
        assert '1.98.' in version, version
        print('RUST:', version, flush=True)
        result = subprocess.run(command, cwd=root, env=env, text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=900)
        print(result.stdout, flush=True)
        print('EXIT:', result.returncode, flush=True)
        assert result.returncode == 0
        passed = re.findall(r'^test (.+) \.\.\. ok$', result.stdout, re.M)
        assert len(passed) == 22 and set(passed) == set(names), passed
        assert '22 passed; 0 failed; 0 ignored' in result.stdout
    assert original == hashlib.sha256(source.read_bytes()).hexdigest()
    print('RESULT: 22/22 exact isolated fixture tests passed; production source unchanged; no native App or real repository operation')
