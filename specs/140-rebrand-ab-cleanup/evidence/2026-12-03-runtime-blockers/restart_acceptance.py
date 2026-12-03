# screenpipe — AI that knows everything you've seen, said, or heard
# https://screenpipe.com
import datetime
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import subprocess
import sys
import time

HELPER = Path('/private/tmp/rb-capture-corrected-6cak3oui/capture_window.py')
HELPER_HASH = '902f4254216969fe7c2e329aba14ecf1df8f8fc7fb813ea23fb379db9e5d1d07'
ROOT = Path('/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe')
EXE_HASH = '16ce6cc938fb8c62214e40bdd436a3f0b2c50ae6baeeff6b39dc23f25f498d53'
QUIT_LABELS = ('Quit screenpipe', '退出 screenpipe')
TITLE_LABELS = ('Quit screenpipe?', '退出 screenpipe？')


class CheckFailed(Exception):
    pass


def require(condition, reason):
    if not condition:
        raise CheckFailed(reason)


def load_helper():
    require(not HELPER.is_symlink(), 'helper_is_symlink')
    require(hashlib.sha256(HELPER.read_bytes()).hexdigest() == HELPER_HASH, 'helper_changed')
    sys.dont_write_bytecode = True
    spec = importlib.util.spec_from_file_location('capture_metadata', HELPER)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def recording(reading):
    state = reading['state']
    require(state['capture_intended'] is True and state['capture_running'] is True,
            'capture_not_automatically_restored')
    require(state['keep_search_after_quit'] is False, 'quit_setting_not_disabled')
    require(state['search_only'] is False, 'unexpected_search_only')


def wait_for_exit(ops, pid, seconds=60):
    deadline = ops.clock() + seconds
    confirmed = False
    while ops.exists(pid):
        if ops.clock() >= deadline:
            cancellation = ops.dialog(pid, cancel=True)
            raise CheckFailed('quit_timeout_cancel_' + cancellation)
        if not confirmed:
            answer = ops.dialog(pid)
            require(answer in ('clicked', 'not_ready', 'gone'), 'invalid_dialog_reply')
            confirmed = answer == 'clicked'
        ops.wait(min(.5, max(0, deadline - ops.clock())))


def observe_growth(ops, pid, baseline, seconds=90):
    recording(baseline)
    readings = [baseline]
    deadline = ops.clock() + seconds
    while ops.clock() < deadline:
        ops.wait(min(10, max(0, deadline - ops.clock())))
        if ops.clock() >= deadline:
            break
        item = ops.ready(pid, min(deadline, ops.clock() + 10))
        recording(item)
        require(item['frames_db_written'] >= readings[-1]['frames_db_written'], 'counter_decreased')
        readings.append(item)
    transitions = sum(b['frames_db_written'] > a['frames_db_written']
                      for a, b in zip(readings, readings[1:]))
    first = ops.parse_stamp(baseline['last_frame_timestamp'])
    last = ops.parse_stamp(readings[-1]['last_frame_timestamp'])
    require(transitions >= 2 and first is not None and last is not None and last > first,
            'persistent_growth_not_verified')
    return {'pid': pid, 'samples': readings, 'positive_growth_transitions': transitions,
            'persisted_frames_delta': readings[-1]['frames_db_written'] - baseline['frames_db_written']}


def restart_once(ops, old_pid, record):
    recording(ops.ready(old_pid, ops.clock() + 15))
    record['old_pid'] = old_pid
    ops.quit(old_pid)
    record['quit_requested'] = True
    wait_for_exit(ops, old_pid)
    record['old_pid_gone'] = True
    require(ops.pids() == [], 'another_installed_instance_present')
    ops.launch()
    deadline = ops.clock() + 60
    while True:
        pids = ops.pids()
        require(len(pids) <= 1, 'multiple_installed_instances')
        if pids:
            break
        require(ops.clock() < deadline, 'replacement_not_started')
        ops.wait(.5)
    new_pid = pids[0]
    require(new_pid != old_pid and not ops.exists(old_pid), 'same_pid_is_not_restart')
    record['new_pid'] = new_pid
    # 新进程独立建立计数基线，不与旧进程的计数比较；失败后绝不补点恢复。
    baseline = ops.ready(new_pid, deadline)
    recording(baseline)
    record['automatic_growth'] = observe_growth(ops, new_pid, baseline)
    record['passed'] = True
    return new_pid


class LiveOps:
    def __init__(self, helper):
        self.helper = helper
        self.clock = time.monotonic
        self.wait = helper.WAIT.wait
        self.parse_stamp = helper.parse_stamp

    def pids(self):
        matches = []
        for row in self.helper.command(['/bin/ps', '-axo', 'pid=,uid=,comm=']).splitlines():
            parts = row.split(None, 2)
            if len(parts) == 3 and parts[2] == str(self.helper.EXE):
                require(int(parts[1]) == os.getuid(), 'unexpected_process_uid')
                matches.append(int(parts[0]))
        return matches

    def exists(self, pid):
        reply = subprocess.run(['/bin/ps', '-p', str(pid), '-o', 'pid='],
                               capture_output=True, text=True, timeout=3)
        require(reply.returncode in (0, 1), 'process_probe_failed')
        return reply.returncode == 0

    def ready(self, pid, deadline):
        while self.clock() < deadline:
            self.helper.verify_process(pid)
            pending = False
            for port in (3030, 11435):
                reply = subprocess.run(['/usr/sbin/lsof', '-nP', f'-iTCP:{port}',
                                        '-sTCP:LISTEN', '-Fp'], capture_output=True,
                                       text=True, timeout=3)
                require(reply.returncode in (0, 1), 'port_probe_failed')
                owners = {int(row[1:]) for row in reply.stdout.splitlines()
                          if row.startswith('p') and row[1:].isdigit()}
                require(not owners or owners == {pid}, 'foreign_port_owner')
                pending = pending or not owners
            if not pending:
                require(self.helper.digest(self.helper.EXE) == EXE_HASH, 'installed_binary_changed')
                reading = self.helper.sample(pid, deadline)
                if reading['startup_ready']:
                    return reading
            self.wait(.5)
        raise CheckFailed('startup_not_ready')

    def quit(self, pid):
        self.helper.verify_process(pid)
        names = ', '.join(json.dumps(label, ensure_ascii=False) for label in QUIT_LABELS)
        script = f'''tell application "System Events"
set found to every application process whose unix id is {pid}
if (count of found) is not 1 then error "process_not_unique"
tell item 1 of found
set trayItem to menu bar item 1 of menu bar 2
click trayItem
set matches to {{}}
repeat with candidate in menu items of menu 1 of trayItem
if (name of candidate as text) is in {{{names}}} then set end of matches to contents of candidate
end repeat
if (count of matches) is not 1 then
key code 53
return "not_ready"
end if
set targetItem to item 1 of matches
if not enabled of targetItem then
key code 53
return "not_ready"
end if
click targetItem
return "clicked"
end tell
end tell'''
        require(self.helper.command(['/usr/bin/osascript', '-e', script], timeout=4) == 'clicked',
                'quit_control_not_clickable')

    def dialog(self, pid, cancel=False):
        names = ('Cancel', '取消') if cancel else QUIT_LABELS
        buttons = ', '.join(json.dumps(label, ensure_ascii=False) for label in names)
        titles = ', '.join(json.dumps(label, ensure_ascii=False) for label in TITLE_LABELS)
        script = f'''tell application "System Events"
set found to every application process whose unix id is {pid}
if (count of found) is 0 then return "gone"
if (count of found) is not 1 then error "process_not_unique"
tell item 1 of found
set matches to {{}}
repeat with candidateWindow in windows
try
if value of attribute "AXModal" of candidateWindow is true then
set titleFound to (name of candidateWindow as text) is in {{{titles}}}
repeat with titleText in static texts of candidateWindow
if (value of titleText as text) is in {{{titles}}} then set titleFound to true
end repeat
if titleFound then
repeat with candidate in buttons of candidateWindow
if (name of candidate as text) is in {{{buttons}}} and enabled of candidate then set end of matches to contents of candidate
end repeat
end if
end if
end try
end repeat
if (count of matches) is not 1 then return "not_ready"
click item 1 of matches
return "clicked"
end tell
end tell'''
        answer = self.helper.command(['/usr/bin/osascript', '-e', script], timeout=4)
        require(answer in ('clicked', 'not_ready', 'gone'), 'unexpected_dialog_reply')
        return answer

    def launch(self):
        require(self.pids() == [], 'launch_requires_previous_exit')
        require(self.helper.digest(self.helper.EXE) == EXE_HASH, 'installed_binary_changed')
        self.helper.command(['/usr/bin/open', '/Applications/screenpipe.app'])


def main():
    require(sys.argv[1:] == ['--run-two-restarts'], 'explicit_live_mode_required')
    helper = load_helper()
    ops = LiveOps(helper)
    result = {'rounds': [], 'live_actions_started': False, 'pause_confirmed': False,
              'restart_observation_passed': False, 'keep_search_after_quit_restored': False,
              'manual_setting_restore_required': True, 'settings_written_by_script': False,
              'T020_T021_completed': False, 'recorded_content_or_credentials_read': False,
              'provider_call_requested': False, 'started_at_utc': helper.now()}
    # 排他创建新目录；不覆盖既有意图、原始收据或失败记录。
    folder = Path(__file__).resolve().parent / ('run-' + datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%S%fZ'))
    folder.mkdir(mode=0o700)
    try:
        require(helper.command(['/usr/bin/git', '-C', str(ROOT), 'branch', '--show-current']) == 'Master-2', 'branch_changed')
        require(helper.command(['/usr/bin/git', '-C', str(ROOT), 'status', '--short']) == '?? docs/research/user-context-capture-comparison.md', 'repository_changed')
        require(helper.digest(ROOT / 'docs/research/user-context-capture-comparison.md') == helper.PROTECTED_HASH, 'protected_file_changed')
        result['source_head'] = helper.command(['/usr/bin/git', '-C', str(ROOT), 'rev-parse', 'HEAD'])
        pid = helper.verify_process()
        baseline = ops.ready(pid, ops.clock() + 15)
        require(baseline['state']['keep_search_after_quit'] is False, 'manual_quit_setting_change_required')
        require(not baseline['state']['capture_intended'] and not baseline['state']['capture_running'], 'not_initially_paused')
        require(helper.tray(pid) == 'paused', 'pause_label_not_ready')
        result['live_actions_started'] = True
        require(helper.tray(pid, 'resume').startswith('clicked|'), 'initial_resume_not_clicked')
        helper.wait_running(pid, ops.clock() + 20)
        result['initial_growth'] = observe_growth(ops, pid, ops.ready(pid, ops.clock() + 15))
        for index in range(2):
            record = {'round': index + 1, 'passed': False}
            result['rounds'].append(record)
            pid = restart_once(ops, pid, record)
        result['restart_observation_passed'] = True
    except Exception as error:
        result['error_type'] = type(error).__name__
        if isinstance(error, CheckFailed):
            result['failed_invariant'] = str(error)
    finally:
        if result['live_actions_started']:
            try:
                pids = ops.pids()
                require(len(pids) == 1, 'cleanup_requires_one_installed_process')
                # 退出控件调用可能在模态框出现后超时；取消失败也必须继续尝试安全停录。
                try:
                    result['quit_dialog_cleanup'] = ops.dialog(pids[0], cancel=True)
                except Exception as error:
                    result['quit_dialog_cleanup_error_type'] = type(error).__name__
                result['cleanup'] = helper.ensure_paused(pids[0])
                result['pause_confirmed'] = result['cleanup']['pause_confirmed']
                restored = result['cleanup']['final_state']['keep_search_after_quit'] is True
                result['keep_search_after_quit_restored'] = restored
                result['manual_setting_restore_required'] = not restored
            except Exception as error:
                result['cleanup_error_type'] = type(error).__name__
        result['transient_metadata_events'] = helper.TRANSIENT_EVENTS
        result['finished_at_utc'] = helper.now()
        with (folder / 'results.json').open('x') as stream:
            os.chmod(folder / 'results.json', 0o600)
            json.dump(result, stream, ensure_ascii=False, indent=2)
            stream.write('\n')
        print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if all(result[key] for key in ('restart_observation_passed', 'pause_confirmed', 'keep_search_after_quit_restored')) else 1


if __name__ == '__main__':
    raise SystemExit(main())
