# screenpipe — AI that knows everything you've seen, said, or heard
# https://screenpipe.com

"""047 接手复核：保留冻结检查失败，独立核对后复跑原隔离测试。"""

import contextlib
import hashlib
import json
from pathlib import Path
import runpy
import shlex
import subprocess
import sys
import traceback


assert len(sys.argv) == 4, '参数：047 worktree、集成 worktree、独占日志路径'
feature, integration, output = (Path(value).resolve() for value in sys.argv[1:])
runner = feature / 'specs/047-pi-config-owner/scripts/checks.py'
manifest_path = feature / 'specs/047-pi-config-owner/evidence/manifest.json'


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def git(root, *args):
    return subprocess.check_output(['git', '-C', str(root), *args], text=True).strip()


with output.open('x') as stream, contextlib.redirect_stdout(stream), contextlib.redirect_stderr(stream):
    try:
        print('COMMAND:', shlex.join([sys.executable, '-I', *sys.argv]), flush=True)
        print('POST-DRIFT REVIEW: 不替代T002原after/verify，不修改冻结manifest或旧日志', flush=True)
        assert digest(runner) == '46f16f5199e916cd4953ecd07d563ac504aef7a612103cf1a770b05394698731'
        assert digest(manifest_path) == '3f358d820a2b8f390ff008a4f9acafb9b5c2b5846ddfffb45f85f569774f1a89'
        ns = runpy.run_path(str(runner), run_name='review_047')
        manifest = json.loads(manifest_path.read_text())
        print('FEATURE_HEAD:', git(feature, 'rev-parse', 'HEAD'), flush=True)
        print('INTEGRATION_HEAD:', git(integration, 'rev-parse', 'HEAD'), flush=True)
        try:
            ns['verify'](manifest, True)
        except AssertionError as error:
            assert str(error) == 'worktree 指针或注册集合变化', str(error)
            print('FROZEN_VERIFY: failed，保留原始断言与当前差异，不按通过处理', flush=True)
            traceback.print_exc()
        else:
            raise AssertionError('预期接手现场的历史集合差异，不悄悄改变验收口径')

        pointers = ns['pointer_snapshot']()
        removed = set(manifest['pointers']) - set(pointers)
        project = Path(git(integration, 'worktree', 'list', '--porcelain').splitlines()[0][9:])
        removed_path = str(project.parent / 'screenpipe-worktrees/feature-user-context-inventory')
        assert removed == {removed_path}, removed
        assert not (set(pointers) - set(manifest['pointers']))
        assert all(pointers[path] == manifest['pointers'][path] for path in pointers)
        print('POINTER_DRIFT:', json.dumps({'expected': len(manifest['pointers']), 'actual': len(pointers), 'removed': sorted(removed), 'other_changes': False}, ensure_ascii=False), flush=True)

        parent, child = ns['expected_files'](ns['base_source'](), manifest['segments'], manifest['tests'])
        assert (feature / ns['SOURCE']).read_text() == parent
        assert (feature / ns['CHILD']).read_text() == child
        assert hashlib.sha256(parent.encode()).hexdigest() == manifest['expected_parent_sha256']
        assert hashlib.sha256(child.encode()).hexdigest() == manifest['expected_child_sha256']
        assert ns['protected_snapshot']() == manifest['protected']
        for path, expected in manifest['fixed_files'].items():
            assert digest(feature / path) == expected, path
            assert digest(integration / path) == expected, ('integration caller drift', path)
        integration_parent = (integration / ns['SOURCE']).read_text()
        assert integration_parent in (ns['base_source'](), parent)
        if integration_parent == parent:
            assert (integration / ns['CHILD']).read_text() == child
        else:
            assert not (integration / ns['CHILD']).exists()
        print('STATIC: 预期父子全文、8+1旧入口、75项测试原文与19/47归属、156个固定文件及protected快照一致', flush=True)
        before = (ns['pointer_snapshot'](), ns['protected_snapshot'](), {path: digest(feature / path) for path in manifest['fixed_files']}, digest(feature / ns['SOURCE']), digest(feature / ns['CHILD']), digest(manifest_path), digest(runner))
        ns['run_cargo'](manifest, True)
        after = (ns['pointer_snapshot'](), ns['protected_snapshot'](), {path: digest(feature / path) for path in manifest['fixed_files']}, digest(feature / ns['SOURCE']), digest(feature / ns['CHILD']), digest(manifest_path), digest(runner))
        assert before == after, '运行前后保护状态变化'
        subprocess.run(['git', '-C', str(feature), 'diff', '--check'], check=True)
        print('POST-DRIFT RESULT: 独立集成检查passed；冻结verify仍failed（唯一历史worktree集合漂移）；同66精确测试与example编译passed，无真实业务或App native', flush=True)
    except BaseException:
        traceback.print_exc()
        raise
print('独占日志：', output)
