# screenpipe — AI that knows everything you've seen, said, or heard
# https://screenpipe.com
import importlib.util
from pathlib import Path
import sys
import unittest
from unittest.mock import patch
import datetime

sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location('restart_acceptance', Path(__file__).with_name('restart_acceptance.py'))
harness = importlib.util.module_from_spec(spec)
spec.loader.exec_module(harness)


class FakeOps:
    def __init__(self, new_pid=22, paused=False, exit_after=.5, dialog_ready=True,
                 growth=True, stamp_growth=True, counter_decrease=False):
        self.time = 0
        self.new_pid = new_pid
        self.paused = paused
        self.exit_after = exit_after
        self.dialog_ready = dialog_ready
        self.growth = growth
        self.stamp_growth = stamp_growth
        self.counter_decrease = counter_decrease
        self.calls = []
        self.launched = False
        self.quitting = False
        self.new_reads = 0

    def clock(self):
        return self.time

    def wait(self, seconds):
        self.time += seconds

    def exists(self, pid):
        if self.launched:
            return pid == self.new_pid
        return pid == 11 and (not self.quitting or self.time < self.exit_after)

    def pids(self):
        if self.launched:
            return [self.new_pid]
        return [11] if self.exists(11) else []

    def quit(self, pid):
        self.calls.append(('quit', pid))
        self.quitting = True

    def dialog(self, pid, cancel=False):
        self.calls.append(('cancel' if cancel else 'confirm', pid))
        return 'clicked' if cancel or self.dialog_ready else 'not_ready'

    def launch(self):
        self.calls.append(('launch',))
        self.launched = True

    def ready(self, pid, deadline):
        if self.launched:
            self.new_reads += 1
            count = self.new_reads if self.growth else 1
            if self.counter_decrease and self.new_reads > 1:
                count = 0
            stamp = self.new_reads if self.stamp_growth else 1
        else:
            count, stamp = 500, 1
        return {'state': {'capture_intended': not (self.launched and self.paused),
                          'capture_running': not (self.launched and self.paused),
                          'search_only': False, 'keep_search_after_quit': False},
                'frames_db_written': count,
                'last_frame_timestamp': f'2026-12-03T12:00:{stamp:02d}+00:00',
                'startup_ready': True}

    @staticmethod
    def parse_stamp(value):
        return datetime.datetime.fromisoformat(value) if value else None

    def tray(self, pid, action=None):
        self.calls.append(('tray', pid, action))
        raise AssertionError('重启验证不得操作恢复控件')


class RestartSafetyTests(unittest.TestCase):
    def run_round(self, ops):
        record = {}
        pid = harness.restart_once(ops, 11, record)
        return pid, record

    def test_different_pid_and_fresh_counter_can_pass(self):
        ops = FakeOps()
        pid, record = self.run_round(ops)
        self.assertEqual(pid, 22)
        self.assertTrue(record['passed'])
        self.assertEqual(record['automatic_growth']['samples'][0]['frames_db_written'], 1)
        self.assertEqual(ops.calls.count(('launch',)), 1)
        self.assertFalse(any(call[0] == 'tray' for call in ops.calls))

    def test_same_pid_reopen_is_not_restart(self):
        ops = FakeOps(new_pid=11)
        with self.assertRaisesRegex(harness.CheckFailed, '^same_pid_is_not_restart$'):
            self.run_round(ops)

    def test_paused_replacement_fails_without_resume(self):
        ops = FakeOps(paused=True)
        with self.assertRaisesRegex(harness.CheckFailed, '^capture_not_automatically_restored$'):
            self.run_round(ops)
        self.assertEqual(ops.new_reads, 1)
        self.assertFalse(any(call[0] == 'tray' for call in ops.calls))

    def test_old_pid_timeout_never_launches_or_force_terminates(self):
        ops = FakeOps(exit_after=1000)
        with self.assertRaisesRegex(harness.CheckFailed, '^quit_timeout_cancel_clicked$'):
            self.run_round(ops)
        self.assertEqual(ops.time, 60)
        self.assertEqual({call[0] for call in ops.calls}, {'quit', 'confirm', 'cancel'})
        self.assertFalse(ops.launched)

    def test_unavailable_modal_times_out_and_cancels(self):
        ops = FakeOps(exit_after=1000, dialog_ready=False)
        with self.assertRaisesRegex(harness.CheckFailed, '^quit_timeout_cancel_clicked$'):
            self.run_round(ops)
        self.assertEqual(ops.calls[-1], ('cancel', 11))
        self.assertFalse(ops.launched)

    def test_no_persistent_growth_fails(self):
        with self.assertRaisesRegex(harness.CheckFailed, '^persistent_growth_not_verified$'):
            self.run_round(FakeOps(growth=False))

    def test_timestamp_must_advance(self):
        with self.assertRaisesRegex(harness.CheckFailed, '^persistent_growth_not_verified$'):
            self.run_round(FakeOps(stamp_growth=False))

    def test_counter_must_not_decrease_within_new_process(self):
        with self.assertRaisesRegex(harness.CheckFailed, '^counter_decreased$'):
            self.run_round(FakeOps(counter_decrease=True))

    def test_keep_search_enabled_blocks_before_quit(self):
        ops = FakeOps()
        original = ops.ready
        def ready(pid, deadline):
            value = original(pid, deadline)
            value['state']['keep_search_after_quit'] = True
            return value
        ops.ready = ready
        with self.assertRaisesRegex(harness.CheckFailed, '^quit_setting_not_disabled$'):
            self.run_round(ops)
        self.assertEqual(ops.calls, [])

    def test_partial_capture_flags_are_not_success(self):
        reading = FakeOps().ready(11, 10)
        reading['state']['capture_running'] = False
        with self.assertRaisesRegex(harness.CheckFailed, '^capture_not_automatically_restored$'):
            harness.recording(reading)

    def test_import_and_missing_live_mode_never_load_helper(self):
        with patch.object(sys, 'argv', ['restart_acceptance.py']), patch.object(harness, 'load_helper') as load:
            with self.assertRaisesRegex(harness.CheckFailed, '^explicit_live_mode_required$'):
                harness.main()
            load.assert_not_called()


if __name__ == '__main__':
    unittest.main(verbosity=2)
