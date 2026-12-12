# screenpipe — AI that knows everything you've seen, said, or heard
# https://screenpipe.com
# 一次性验收工具：只读取允许列出的健康元数据，不读凭据或录制正文。
import argparse
import datetime
import hashlib
import json
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.request
from pathlib import Path

EXE = Path('/Applications/screenpipe.app/Contents/MacOS/screenpipe-app')
ROOT = Path(__file__).resolve().parent
WAIT = threading.Event()
OPENER = urllib.request.build_opener(urllib.request.ProxyHandler({}))


def stamp():
    return datetime.datetime.now(datetime.timezone.utc).isoformat()


def digest(path):
    with path.open('rb') as source:
        return hashlib.file_digest(source, 'sha256').hexdigest()


def call(argv):
    result = subprocess.run(argv, capture_output=True, text=True, timeout=8)
    if result.returncode not in (0, 1):
        raise RuntimeError('process_probe_failed')
    return result


def owners(port):
    result = call(['/usr/sbin/lsof', '-nP', '-t', f'-iTCP:{port}', '-sTCP:LISTEN'])
    values = sorted(set(int(p) for p in result.stdout.split()))
    if result.returncode == 1 and values:
        raise RuntimeError('port_probe_inconsistent')
    return values


def read_json(url):
    try:
        with OPENER.open(url, timeout=5) as response:
            return response.status, json.load(response)
    except urllib.error.HTTPError as error:
        return error.code, None


def sample(expected_hash):
    assert digest(EXE) == expected_hash, 'installed_binary_changed'
    left, right = owners(3030), owners(11435)
    assert len(left) == 1 and left == right, 'port_owners_not_unique_or_different'
    pid = left[0]
    executable = call(['/bin/ps', '-p', str(pid), '-o', 'comm=']).stdout.strip()
    assert executable == str(EXE), 'owner_not_installed_app'
    code, state = read_json('http://127.0.0.1:11435/install-state')
    assert code == 200 and state.get('pid') == pid, 'invalid_install_state'
    code, health = read_json('http://127.0.0.1:3030/health')
    assert code == 200, 'health_not_available'
    pipeline = health.get('pipeline') or {}
    resource = call(['/bin/ps', '-p', str(pid), '-o', '%cpu=,rss=,etime=']).stdout.split()
    return {
        'at': stamp(), 'pid': pid,
        'capture': {key: state.get(key) for key in (
            'capture_intended', 'capture_running', 'search_only', 'keep_search_after_quit')},
        'health': {key: health.get(key) for key in (
            'status', 'frame_status', 'vision_reason', 'audio_status', 'audio_capture_mode',
            'last_frame_timestamp', 'write_queue_degraded', 'write_queue_consecutive_fatal',
            'write_queue_consecutive_contention', 'write_pool_reopens',
            'persistent_failure_signals', 'vision_db_write_stalled', 'audio_db_write_stalled',
            'schedule_paused', 'drm_content_paused', 'vision_focus_unresolved')},
        'startup_phase': (health.get('startup') or {}).get('phase'),
        'pipeline': {key: pipeline.get(key) for key in (
            'uptime_secs', 'frames_captured', 'frames_db_written', 'frames_dropped',
            'capture_attempts', 'capture_loop_heartbeats', 'dedup_skips', 'silent_loss',
            'pipeline_stall_count', 'ocr_queue_depth', 'video_queue_depth', 'avg_db_latency_ms')},
        'pool_stats': {key: (health.get('pool_stats') or {}).get(key) for key in (
            'read_pool_size', 'read_pool_idle', 'write_pool_size', 'write_pool_idle')},
        'resources': {
            'cpu_percent': float(resource[0]), 'rss_kib': int(resource[1]),
            'elapsed': resource[2],
        } if len(resource) == 3 else None,
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--expected-hash', required=True)
    parser.add_argument('--seconds', type=float, default=120)
    parser.add_argument('--interval', type=float, default=10)
    parser.add_argument('--label', required=True)
    args = parser.parse_args()
    assert 0 <= args.seconds <= 300 and args.interval >= 2
    assert args.label.replace('-', '').isalnum()
    out = ROOT / (args.label + '.json')
    assert not out.exists(), 'will_not_overwrite_existing_evidence'
    result = {'started_at': stamp(), 'script_sha256': digest(Path(__file__)),
              'expected_executable_sha256': args.expected_hash, 'argv': sys.argv,
              'duration_seconds': args.seconds, 'interval_seconds': args.interval,
              'samples': [], 'passed': False}
    exit_code = 1
    try:
        deadline = time.monotonic() + args.seconds
        while True:
            item = sample(args.expected_hash)
            result['samples'].append(item)
            out.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
            assert item['startup_phase'] == 'ready', 'startup_not_ready'
            assert item['capture']['capture_intended'] is True, 'capture_not_intended'
            assert item['capture']['capture_running'] is True, 'capture_not_running'
            assert item['capture']['search_only'] is False, 'unexpected_search_only'
            assert item['health']['frame_status'] == 'ok', 'frame_status_not_ok'
            assert item['health']['write_queue_degraded'] is False, 'writer_degraded'
            assert item['health']['vision_db_write_stalled'] is False, 'vision_write_stalled'
            assert item['pipeline']['frames_db_written'] is not None, 'missing_persistence_counter'
            if len(result['samples']) > 1:
                previous = result['samples'][-2]
                assert previous['pid'] == item['pid'], 'pid_changed_during_window'
                assert item['pipeline']['frames_db_written'] >= previous['pipeline']['frames_db_written'], 'counter_decreased'
            remaining = deadline - time.monotonic()
            if remaining <= 0:
                break
            WAIT.wait(min(args.interval, remaining))
        samples = result['samples']
        transitions = sum(b['pipeline']['frames_db_written'] > a['pipeline']['frames_db_written'] for a, b in zip(samples, samples[1:]))
        result['positive_growth_transitions'] = transitions
        result['persisted_frames_delta'] = samples[-1]['pipeline']['frames_db_written'] - samples[0]['pipeline']['frames_db_written']
        assert transitions >= 2, 'insufficient_persistent_growth'
        assert samples[-1]['health']['last_frame_timestamp'] > samples[0]['health']['last_frame_timestamp'], 'last_frame_did_not_advance'
        result['passed'] = True
        exit_code = 0
    except (AssertionError, RuntimeError) as error:
        result['failure'] = str(error)
    except Exception as error:
        result['failure_type'] = type(error).__name__
    finally:
        result['ended_at'] = stamp()
        result['exit_code'] = exit_code
        out.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
        print(json.dumps({key: result.get(key) for key in ('passed', 'failure', 'failure_type', 'positive_growth_transitions', 'persisted_frames_delta', 'exit_code')}, ensure_ascii=False))
    return exit_code


if __name__ == '__main__':
    raise SystemExit(main())
