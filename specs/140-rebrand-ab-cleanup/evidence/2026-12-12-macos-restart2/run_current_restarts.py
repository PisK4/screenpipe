# screenpipe — AI that knows everything you've seen, said, or heard
# https://screenpipe.com
# 本次验收只适配当前二进制和元数据接口；复用既有正常退出／重启安全算法。
import datetime
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import subprocess
import sys
import time

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parent
EXPECTED_EXE = '4c0839f770f043bbc2870fc993591e16b5979493b7873697d3746bda3e82bd2b'
SOURCE_HASHES = {
    'restart_acceptance.py': 'ee8b0f9bbfc3303e284a1f6d9753868f74aecbda3be8d720290bf84da624dd79',
    'observe_runtime.py': 'a604c93286e61414413ffa10577a7d2f8e06ca5b8e57c1b1d86b41e0519b63a6',
}


def load(name):
    path = ROOT / (name + '.py')
    if path.is_symlink() or hashlib.sha256(path.read_bytes()).hexdigest() != SOURCE_HASHES[path.name]:
        raise RuntimeError('fixed_tool_source_changed')
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


legacy = load('restart_acceptance')
observer = load('observe_runtime')
require = legacy.require


def parse_stamp(value):
    if not isinstance(value, str):
        return None
    try:
        parsed = datetime.datetime.fromisoformat(value)
        return parsed if parsed.tzinfo is not None else None
    except ValueError:
        return None


class CurrentOps(legacy.LiveOps):
    # 保留旧算法的托盘退出与确认框选择，替换已失效的路径、哈希和旧接口适配。
    EXE = observer.EXE
    digest = staticmethod(observer.digest)
    WAIT = observer.WAIT
    parse_stamp = staticmethod(parse_stamp)

    def __init__(self):
        self.helper = self
        self.clock = time.monotonic
        self.wait = observer.WAIT.wait
        self.identities = {}
        self.transient_errors = []

    def command(self, argv, timeout=8):
        response = subprocess.run(argv, capture_output=True, text=True, timeout=timeout)
        require(response.returncode == 0, 'command_failed_' + Path(argv[0]).name)
        return response.stdout.strip()

    def verify_process(self, pid=None):
        require(self.digest(self.EXE) == EXPECTED_EXE, 'installed_binary_changed')
        pids = self.pids()
        require(len(pids) == 1, 'installed_process_not_unique')
        actual = pids[0]
        require(pid is None or actual == pid, 'installed_process_changed')
        response = subprocess.run(
            ['/bin/ps', '-p', str(actual), '-o', 'uid=,lstart=,comm='],
            env={**os.environ, 'LC_ALL': 'C', 'TZ': 'UTC'},
            capture_output=True, text=True, timeout=3,
        )
        parts = response.stdout.strip().split(None, 6)
        require(response.returncode == 0 and len(parts) == 7, 'process_identity_unavailable')
        require(int(parts[0]) == os.getuid() and parts[6] == str(self.EXE), 'unexpected_identity')
        identity = ' '.join(parts[1:6])
        require(actual not in self.identities or self.identities[actual] == identity, 'pid_identity_changed')
        self.identities[actual] = identity
        return actual

    def ready(self, pid, deadline):
        while self.clock() < deadline:
            self.verify_process(pid)
            left, right = observer.owners(3030), observer.owners(11435)
            require(not left or left == [pid], 'foreign_api_port_owner')
            require(not right or right == [pid], 'foreign_control_port_owner')
            if left and right:
                try:
                    item = observer.sample(EXPECTED_EXE)
                except (OSError, RuntimeError) as error:
                    self.transient_errors.append({'at': observer.stamp(), 'type': type(error).__name__})
                else:
                    require(item['pid'] == pid, 'sample_process_changed')
                    if item['startup_phase'] == 'ready':
                        require(item['health']['status'] == 'healthy', 'health_not_healthy')
                        require(item['health']['frame_status'] == 'ok', 'frame_status_not_ok')
                        require(item['health']['write_queue_degraded'] is False, 'writer_degraded')
                        require(item['health']['vision_db_write_stalled'] is False, 'vision_write_stalled')
                        return {
                            'state': item['capture'],
                            'frames_db_written': item['pipeline']['frames_db_written'],
                            'last_frame_timestamp': item['health']['last_frame_timestamp'],
                            'startup_ready': True,
                            'metadata': item,
                        }
            self.wait(min(.5, max(0, deadline - self.clock())))
        raise legacy.CheckFailed('startup_not_ready')

    def launch(self):
        require(self.pids() == [], 'launch_requires_previous_exit')
        require(observer.owners(3030) == [] and observer.owners(11435) == [], 'ports_not_released')
        require(self.digest(self.EXE) == EXPECTED_EXE, 'installed_binary_changed')
        self.command(['/usr/bin/open', '/Applications/screenpipe.app'])


def main():
    require(sys.argv[1:] == ['--run-two-restarts'], 'explicit_live_mode_required')
    output = ROOT / 'restart-results.json'
    require(not output.exists(), 'will_not_overwrite_existing_evidence')
    result = {
        'started_at': observer.stamp(), 'rounds': [], 'passed': False,
        'source_tools_sha256': SOURCE_HASHES,
        'adapter_sha256': observer.digest(Path(__file__)),
        'expected_executable_sha256': EXPECTED_EXE,
        'growth_seconds_per_round': 90,
        'settings_written': False, 'force_termination_used': False,
        'captured_content_or_credentials_read': False,
        'T020_T021_completed': False,
    }
    ops = CurrentOps()
    def save():
        output.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
        os.chmod(output, 0o600)
    try:
        pid = ops.verify_process()
        result['initial'] = ops.ready(pid, ops.clock() + 15)
        legacy.recording(result['initial'])
        save()
        for index in range(2):
            record = {'round': index + 1, 'passed': False}
            result['rounds'].append(record)
            save()
            pid = legacy.restart_once(ops, pid, record)
            save()
        result['passed'] = True
    except Exception as error:
        result['error_type'] = type(error).__name__
        if isinstance(error, legacy.CheckFailed):
            result['failed_invariant'] = str(error)
    finally:
        # 不更改用户选定的设置或录制意图；失败时仅尝试取消本工具触发的退出确认框。
        if not result['passed'] and result['rounds']:
            try:
                pids = ops.pids()
                if len(pids) == 1:
                    result['quit_dialog_cancel'] = ops.dialog(pids[0], cancel=True)
            except Exception as error:
                result['cancel_error_type'] = type(error).__name__
        try:
            pids = ops.pids()
            result['final_installed_pids'] = pids
            if len(pids) == 1:
                result['final'] = ops.ready(pids[0], ops.clock() + 10)
        except Exception as error:
            result['final_check_error_type'] = type(error).__name__
        result['transient_metadata_errors'] = ops.transient_errors
        result['finished_at'] = observer.stamp()
        result['exit_code'] = 0 if result['passed'] else 1
        save()
        print(json.dumps({key: result.get(key) for key in (
            'passed', 'error_type', 'failed_invariant', 'final_installed_pids', 'exit_code')}, ensure_ascii=False))
    return result['exit_code']


if __name__ == '__main__':
    raise SystemExit(main())
