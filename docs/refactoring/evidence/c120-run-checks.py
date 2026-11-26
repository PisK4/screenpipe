# screenpipe — AI that knows everything you've seen, said, or heard
# https://screenpipe.com

"""C120固定离线合成白名单；不执行broker或真实聊天扫描/投递。"""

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
BASE = '6510be062fd6eac705cd7d16ff2e1b5048a99dba'
SOURCE = 'crates/screenpipe-core/src/agents/chat_control.rs'
NAMES = '''
worktree_route_owner_accepts_only_internal_router_sessions
parses_claude_title_and_first_user_message
claude_search_reaches_words_only_spoken_mid_conversation
parses_cursor_transcript_without_private_metadata
parses_gemini_snapshot_transcript_and_skips_harness_context
codex_transcript_body_skips_the_injected_harness_preamble
codex_threads_opened_with_an_injected_preamble_recover_a_real_title
injected_directive_blocks_never_become_titles_or_search_hits
cursor_titles_drop_the_repeated_harness_envelope
searchable_transcript_text_stays_bounded
cold_screenpipe_prompt_carries_bounded_history
exact_screenpipe_ids_cannot_escape_the_chat_directory
external_resume_commands_match_installed_cli_contracts
origin_acp_session_cannot_send_to_itself
'''.split()
PATHS = [
    'Cargo.toml', 'Cargo.lock', '.cargo/config.toml', 'rust-toolchain.toml',
    'crates/screenpipe-core/Cargo.toml', SOURCE,
    *[f'crates/screenpipe-core/src/agents/{name}.rs' for name in ('mod', 'pi', 'chat_destination', 'acp/runtime')],
    'crates/screenpipe-core/src/paths.rs',
    'crates/screenpipe-core/assets/extensions/chat-control.ts',
    'crates/screenpipe-core/assets/extensions/chat-control.test.ts',
    'crates/screenpipe-core/assets/acp/screenpipe-tools.mjs',
    *[f'crates/screenpipe-engine/src/{name}.rs' for name in ('agent_chats', 'agent_skills', 'server')],
    *[f'apps/screenpipe-app-tauri/src-tauri/src/{name}.rs' for name in ('chat_control', 'pi', 'coding_workspace')],
]


def git(*args):
    return subprocess.check_output(['git', '-C', str(ROOT), *args], text=True).strip()


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def snapshot():
    pointers = {}
    for row in git('worktree', 'list', '--porcelain').splitlines():
        if row.startswith('worktree '):
            root = Path(row[9:])
            pointer = root / '.specify/feature.json'
            pointers[str(root)] = digest(pointer) if pointer.is_file() else None
    control = ROOT.parent / 'feature+refactor-control/docs/refactoring/evidence'
    return {
        'sources': {p: digest(ROOT / p) for p in PATHS},
        'pointers': pointers,
        'protected_logs': {str(control / p): digest(control / p) for p in ('c119-acp-preflight.log', 'c119-terminal-check.log')},
    }


def main():
    assert git('branch', '--show-current') == 'feature/refactor-chat-control-review'
    assert git('rev-parse', 'HEAD') == BASE
    assert not git('diff', BASE, '--', *PATHS), '源码或依赖已有变化'
    declared = set(re.findall(r'#\[(?:tokio::)?test\]\s+(?:async )?fn (\w+)', (ROOT / SOURCE).read_text()))
    assert len(NAMES) == len(set(NAMES)) == 14
    assert declared == set(NAMES) | {'broker_requires_its_capability_and_send_confirmation'}
    tests = ['agents::chat_control::tests::' + name for name in NAMES]
    before = snapshot()
    assert len(before['pointers']) == 15
    print('METADATA:', json.dumps({'observed': datetime.datetime.now().astimezone().isoformat(),
        'base': BASE, 'head': git('rev-parse', 'HEAD'), 'cwd': str(ROOT),
        'source_blob': git('rev-parse', BASE + ':' + SOURCE), 'snapshot': before,
        'not_run': 'broker_requires_its_capability_and_send_confirmation: requires loopback; deny network* unchanged'}, ensure_ascii=False), flush=True)
    toolchain = Path(subprocess.check_output(['rustup', 'which', '--toolchain', 'stable', 'rustc'], text=True).strip()).parent
    cargo_home, rustup_home = Path.home() / '.cargo', Path.home() / '.rustup'
    target = ROOT.parent / 'feature+atomic-text-writer/target'
    assert target.is_dir() and (cargo_home / 'registry').is_dir() and Path('/usr/bin/sandbox-exec').is_file()
    with tempfile.TemporaryDirectory(prefix='screenpipe-c120-') as temporary:
        env = {'HOME': temporary, 'TMPDIR': temporary,
            'PATH': f'{toolchain}:/usr/bin:/bin:/usr/sbin:/sbin:/opt/homebrew/bin',
            'CARGO_HOME': str(cargo_home), 'RUSTUP_HOME': str(rustup_home), 'RUSTUP_TOOLCHAIN': 'stable',
            'CARGO_TARGET_DIR': str(target), 'CARGO_NET_OFFLINE': 'true', 'CARGO_TERM_COLOR': 'never',
            'LANG': 'en_US.UTF-8', 'LC_ALL': 'en_US.UTF-8'}
        allowed = [toolchain.parent, cargo_home / 'registry', cargo_home / 'git', ROOT, target]
        ancestors = sorted({p for path in allowed for p in path.parents if p == Path.home() or Path.home() in p.parents}, key=str)
        exceptions = ' '.join(f'(require-not (subpath {json.dumps(str(p))}))' for p in allowed)
        for name in ('.global-cache', '.package-cache', '.package-cache-mutate'):
            exceptions += f' (require-not (literal {json.dumps(str(cargo_home / name))}))'
        for path in ancestors:
            exceptions += f' (require-not (literal {json.dumps(str(path))}))'
        literals = ' '.join(f'(literal {json.dumps(str(p))})' for p in ancestors)
        profile = f'''(version 1)
(allow default)
(deny network*)
(deny file-read* (require-all (subpath {json.dumps(str(Path.home()))}) {exceptions}))
(deny file-read-data {literals})
(deny file-read* (subpath "/Library/Keychains"))'''
        for name in ('rustc', 'cargo'):
            version = subprocess.check_output([str(toolchain / name), '--version'], env=env, text=True).strip()
            print('VERSION:', version, flush=True)
            assert '1.98.' in version
        command = ['/usr/bin/sandbox-exec', '-p', profile, str(toolchain / 'cargo'), 'test', '--offline', '--locked', '-p', 'screenpipe-core', '--features', 'acp', '--lib', '--', '--exact', '--test-threads=1', *tests]
        print('ENVIRONMENT:', json.dumps(env), flush=True)
        print('COMMAND:', shlex.join(command), flush=True)
        result = subprocess.run(command, cwd=ROOT, env=env, text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=540)
        print(result.stdout, flush=True)
        print('CARGO_EXIT:', result.returncode, flush=True)
        assert result.returncode == 0, '失败保留输出，不降低保护重试'
        summary = re.search(r'test result: ok\. (\d+) passed; (\d+) failed; (\d+) ignored;', result.stdout)
        assert summary and summary.groups() == ('14', '0', '0')
        passed = re.findall(r'^test (.+) \.\.\. ok$', result.stdout, re.M)
        assert len(passed) == 14 and set(passed) == set(tests), '漏测/重复/0tests不能算passed'
    assert snapshot() == before, '源码/依赖/pointer/保护日志变化'
    print('RESULT: passed 14/14; 0 failed; 0 ignored; broker not-run; protected snapshot unchanged', flush=True)


if __name__ == '__main__':
    log = Path(__file__).with_name('c120-local-checks.log')
    with log.open('x') as stream, contextlib.redirect_stdout(stream), contextlib.redirect_stderr(stream):
        try:
            main()
        except BaseException:
            traceback.print_exc()
            raise
