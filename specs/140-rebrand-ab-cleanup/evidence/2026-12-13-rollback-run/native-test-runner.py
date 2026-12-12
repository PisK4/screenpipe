#!/opt/homebrew/bin/python3
import os
import pathlib
import subprocess
import sys

ROOT = pathlib.Path('/private/tmp/sdd140-t021-rollback-run')
RUNTIME = pathlib.Path('/private/tmp/screenpipe-140-rollback-runtime')
PROFILE = pathlib.Path(os.environ['SCREENPIPE_ROLLBACK_PROFILE_A']) if 'SCREENPIPE_ROLLBACK_PROFILE_A' in os.environ else pathlib.Path('/private/tmp/screenpipe-140-rollback-20261212')
TARGET = ROOT / 'apps/screenpipe-app-tauri' / 'src-tauri' / 'target'
POLICY = pathlib.Path('/private/tmp/screenpipe-140-rollback-runtime/native-tests.sb')
if len(sys.argv) < 2:
    raise SystemExit('missing_test_binary')
binary = pathlib.Path(sys.argv[1])
if not binary.is_file() or not binary.is_relative_to(TARGET):
    raise SystemExit('unexpected_native_test_binary')
env = {
    'PATH': '/usr/bin:/bin:/usr/sbin:/sbin',
    'LC_ALL': 'C', 'LANG': 'C', 'TZ': 'UTC', 'RUST_BACKTRACE': '1',
    'HOME': str(RUNTIME / 'home'), 'TMPDIR': str(RUNTIME / 'tmp'),
    'XDG_CONFIG_HOME': str(RUNTIME / 'config'), 'XDG_CACHE_HOME': str(RUNTIME / 'cache'),
    'XDG_DATA_HOME': str(RUNTIME / 'data'),
    'SCREENPIPE_DATA_DIR': str(PROFILE),
    'SCREENPIPE_PI_AGENT_DIR': str(RUNTIME / 'pi'),
    'PI_CODING_AGENT_DIR': str(RUNTIME / 'pi'),
    'SCREENPIPE_ROLLBACK_PROFILE_A': str(PROFILE),
    'SCREENPIPE_ROLLBACK_PROFILE_B': '/private/tmp/screenpipe-140-rollback-bool-20261212',
}
for path in [RUNTIME / x for x in ('home','tmp','config','cache','data','pi')]:
    path.mkdir(parents=True, exist_ok=True)
os.chdir(RUNTIME)
os.execve('/usr/bin/sandbox-exec', ['sandbox-exec', '-f', str(POLICY), str(binary), *sys.argv[2:]], env)
