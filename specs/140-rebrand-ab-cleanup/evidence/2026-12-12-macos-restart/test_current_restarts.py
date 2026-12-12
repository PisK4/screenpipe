# screenpipe — AI that knows everything you've seen, said, or heard
# https://screenpipe.com
# 只用合成输入验证本次适配层；禁止触发真实退出、启动或网络。
import copy
import datetime
import importlib.util
from pathlib import Path
import sys
import unittest
from unittest.mock import patch

sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location('current_restarts', Path(__file__).with_name('run_current_restarts.py'))
harness = importlib.util.module_from_spec(spec)
spec.loader.exec_module(harness)


class AdapterSafetyTests(unittest.TestCase):
    def test_missing_explicit_mode_never_creates_live_ops(self):
        with patch.object(sys, 'argv', ['run_current_restarts.py']), patch.object(harness, 'CurrentOps') as live:
            with self.assertRaisesRegex(harness.legacy.CheckFailed, '^explicit_live_mode_required$'):
                harness.main()
            live.assert_not_called()

    def test_stamp_uses_offsets_instead_of_lexical_order(self):
        earlier = harness.parse_stamp('2026-12-12T16:29:30+08:00')
        later = harness.parse_stamp('2026-12-12T09:29:30+00:00')
        self.assertGreater(later, earlier)
        self.assertIsNone(harness.parse_stamp('2026-12-12T16:29:30'))
        self.assertIsNone(harness.parse_stamp('garbage'))

    def test_launch_requires_old_instance_and_both_ports_gone(self):
        ops = harness.CurrentOps()
        with patch.object(ops, 'pids', return_value=[11]), patch.object(ops, 'command') as command:
            with self.assertRaisesRegex(harness.legacy.CheckFailed, '^launch_requires_previous_exit$'):
                ops.launch()
            command.assert_not_called()
        with patch.object(ops, 'pids', return_value=[]), patch.object(harness.observer, 'owners', side_effect=[[99], []]), patch.object(ops, 'command') as command:
            with self.assertRaisesRegex(harness.legacy.CheckFailed, '^ports_not_released$'):
                ops.launch()
            command.assert_not_called()

    def test_changed_binary_never_launches(self):
        ops = harness.CurrentOps()
        with patch.object(ops, 'pids', return_value=[]), patch.object(harness.observer, 'owners', return_value=[]), patch.object(ops, 'digest', return_value='different'), patch.object(ops, 'command') as command:
            with self.assertRaisesRegex(harness.legacy.CheckFailed, '^installed_binary_changed$'):
                ops.launch()
            command.assert_not_called()

    def test_degraded_writer_and_foreign_ports_fail_closed(self):
        ops = harness.CurrentOps()
        ops.clock = lambda: 0
        baseline = {'pid': 22, 'startup_phase': 'ready', 'capture': {}, 'pipeline': {},
                    'health': {'status': 'healthy', 'frame_status': 'ok', 'write_queue_degraded': True,
                               'vision_db_write_stalled': False}}
        with patch.object(ops, 'verify_process'), patch.object(harness.observer, 'owners', return_value=[22]), patch.object(harness.observer, 'sample', return_value=baseline):
            with self.assertRaisesRegex(harness.legacy.CheckFailed, '^writer_degraded$'):
                ops.ready(22, 1)
        with patch.object(ops, 'verify_process'), patch.object(harness.observer, 'owners', return_value=[99]), patch.object(harness.observer, 'sample') as sample:
            with self.assertRaisesRegex(harness.legacy.CheckFailed, '^foreign_api_port_owner$'):
                ops.ready(22, 1)
            sample.assert_not_called()


if __name__ == '__main__':
    unittest.main(verbosity=2)
