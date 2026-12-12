# screenpipe — AI that knows everything you've seen, said, or heard
# https://screenpipe.com
# 仅补原授权中的剩余一轮；不改固定的重启判据，成功或异常均持久保留采样。
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import sys

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parent
ADAPTER_HASH = 'f76f7c6e68d4b1df6061b2aed33ed79f39e97c7f23373bd7390df44c900a1603'
path = ROOT / 'run_current_restarts.py'
if path.is_symlink() or hashlib.sha256(path.read_bytes()).hexdigest() != ADAPTER_HASH:
    raise RuntimeError('fixed_adapter_changed')
spec = importlib.util.spec_from_file_location('current_restarts_v1', path)
base = importlib.util.module_from_spec(spec)
spec.loader.exec_module(base)


def save_json(path, value):
    temporary = path.with_name(path.name + '.writing')
    with temporary.open('x') as stream:
        os.chmod(temporary, 0o600)
        json.dump(value, stream, ensure_ascii=False, indent=2)
        stream.write('\n')
    os.replace(temporary, path)


class RecordingOps(base.CurrentOps):
    def __init__(self, samples, persist):
        super().__init__()
        self.samples = samples
        self.persist = persist

    def ready(self, pid, deadline):
        item = super().ready(pid, deadline)
        self.samples.append({'pid': pid, 'observed_at': base.observer.stamp(), 'reading': item})
        self.persist()
        return item


def main():
    base.require(sys.argv[1:] == ['--run-one-restart'], 'explicit_single_live_mode_required')
    output = ROOT / 'single-restart-results.json'
    base.require(not output.exists(), 'will_not_overwrite_existing_evidence')
    result = {
        'started_at': base.observer.stamp(),
        'passed': False, 'rounds_requested': 1, 'sequence_round': 2,
        'prior_attempt_commit': 'fd64b17dd',
        'adapter_sha256': base.observer.digest(Path(__file__)),
        'base_adapter_sha256': ADAPTER_HASH,
        'source_tools_sha256': base.SOURCE_HASHES,
        'expected_executable_sha256': base.EXPECTED_EXE,
        'growth_seconds': 90,
        'algorithm_unchanged': True,
        'samples': [], 'round': {'sequence_round': 2, 'passed': False},
        'settings_written': False, 'force_termination_used': False,
        'captured_content_or_credentials_read': False, 'T020_T021_completed': False,
    }
    persist = lambda: save_json(output, result)
    ops = RecordingOps(result['samples'], persist)
    try:
        pid = ops.verify_process()
        base.require(pid == 94841, 'expected_first_restart_process_changed')
        result['initial'] = ops.ready(pid, ops.clock() + 15)
        base.legacy.recording(result['initial'])
        persist()
        new_pid = base.legacy.restart_once(ops, pid, result['round'])
        result['new_pid'] = new_pid
        result['passed'] = True
    except Exception as error:
        result['error_type'] = type(error).__name__
        if isinstance(error, base.legacy.CheckFailed):
            result['failed_invariant'] = str(error)
    finally:
        # 保留现有采集和用户设置；仅在失败时取消可能仍存在的本工具退出确认框。
        if not result['passed'] and result['round'].get('quit_requested'):
            try:
                pids = ops.pids()
                if len(pids) == 1:
                    result['quit_dialog_cancel'] = ops.dialog(pids[0], cancel=True)
            except Exception as error:
                result['cancel_error_type'] = type(error).__name__
        try:
            result['final_installed_pids'] = ops.pids()
            if len(result['final_installed_pids']) == 1:
                result['final'] = ops.ready(result['final_installed_pids'][0], ops.clock() + 10)
        except Exception as error:
            result['final_check_error_type'] = type(error).__name__
        result['transient_metadata_errors'] = ops.transient_errors
        result['finished_at'] = base.observer.stamp()
        result['exit_code'] = 0 if result['passed'] else 1
        persist()
        print(json.dumps({key: result.get(key) for key in (
            'passed', 'error_type', 'failed_invariant', 'new_pid', 'exit_code')}, ensure_ascii=False))
    return result['exit_code']


if __name__ == '__main__':
    raise SystemExit(main())
