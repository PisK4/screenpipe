# screenpipe — AI that knows everything you've seen, said, or heard
# https://screenpipe.com
# 合成安全回归：仅验证显式单轮门禁和异常留样，不调用真实 App 或网络。
import importlib.util
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location('single_restart', Path(__file__).with_name('run_single_restart.py'))
harness = importlib.util.module_from_spec(spec)
spec.loader.exec_module(harness)


class SingleRestartSafetyTests(unittest.TestCase):
    def test_missing_or_two_round_mode_never_creates_live_ops(self):
        for arguments in ([], ['--run-two-restarts'], ['--run-one-restart', '--extra']):
            with self.subTest(arguments=arguments), patch.object(sys, 'argv', ['run_single_restart.py', *arguments]), patch.object(harness, 'RecordingOps') as live:
                with self.assertRaisesRegex(harness.base.legacy.CheckFailed, '^explicit_single_live_mode_required$'):
                    harness.main()
                live.assert_not_called()

    def test_failed_second_read_keeps_first_sample_on_disk(self):
        samples = []
        reading = {'state': {'capture_running': True}, 'frames_db_written': 7}
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory) / 'samples.json'
            persist = lambda: harness.save_json(output, {'samples': samples})
            ops = harness.RecordingOps(samples, persist)
            with patch.object(harness.base.CurrentOps, 'ready', side_effect=[reading, harness.base.legacy.CheckFailed('synthetic_read_failure')]):
                self.assertIs(ops.ready(22, 10), reading)
                with self.assertRaisesRegex(harness.base.legacy.CheckFailed, '^synthetic_read_failure$'):
                    ops.ready(22, 10)
            archived = json.loads(output.read_text())
            self.assertEqual(len(archived['samples']), 1)
            self.assertEqual(archived['samples'][0]['pid'], 22)
            self.assertEqual(archived['samples'][0]['reading'], reading)
            self.assertFalse(output.with_name(output.name + '.writing').exists())

    def test_false_growth_keeps_all_reads_with_unchanged_legacy_assertion(self):
        samples = []
        reading = {'state': {'capture_intended': True, 'capture_running': True,
                             'search_only': False, 'keep_search_after_quit': False},
                   'frames_db_written': 7, 'last_frame_timestamp': '2026-12-12T12:00:00+00:00'}
        clock = [0]
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory) / 'samples.json'
            ops = harness.RecordingOps(samples, lambda: harness.save_json(output, {'samples': samples}))
            ops.clock = lambda: clock[0]
            ops.wait = lambda seconds: clock.__setitem__(0, clock[0] + seconds)
            with patch.object(harness.base.CurrentOps, 'ready', return_value=reading):
                baseline = ops.ready(22, 10)
                with self.assertRaisesRegex(harness.base.legacy.CheckFailed, '^persistent_growth_not_verified$'):
                    harness.base.legacy.observe_growth(ops, 22, baseline)
            archived = json.loads(output.read_text())
            self.assertEqual(clock[0], 90)
            self.assertGreaterEqual(len(archived['samples']), 2)
            self.assertEqual(len(samples), len(archived['samples']))
            self.assertTrue(all(row['reading']['frames_db_written'] == 7 for row in archived['samples']))


if __name__ == '__main__':
    unittest.main(verbosity=2)
