# Quickstart: 078 音频状态分类簇迁移

工作目录：本 worktree 根（`.claude/worktrees/feature+health-audio-status`）。

## T001 冻结合同

```sh
python3 -I -B specs/078-health-audio-status/scripts/checks.py self-check
python3 -I -B specs/078-health-audio-status/scripts/checks.py preflight specs/078-health-audio-status/evidence/preflight-01.log
python3 -I -B specs/078-health-audio-status/scripts/checks.py freeze
python3 -I -B specs/078-health-audio-status/scripts/checks.py before specs/078-health-audio-status/evidence/before.log
python3 -I -B specs/078-health-audio-status/scripts/checks.py audit-log specs/078-health-audio-status/evidence/preflight-01.log
python3 -I -B specs/078-health-audio-status/scripts/checks.py audit-log specs/078-health-audio-status/evidence/before.log
```

预期：preflight/before 均为 59 项声明（37 父 + 22 vision）、59 passed、0 ignored、0 failed；`freeze` 只成功一次。

## T002 原文归位

```sh
python3 -I -B specs/078-health-audio-status/scripts/checks.py write
python3 -I -B specs/078-health-audio-status/scripts/checks.py verify
python3 -I -B specs/078-health-audio-status/scripts/checks.py after specs/078-health-audio-status/evidence/after.log
python3 -I -B specs/078-health-audio-status/scripts/checks.py audit-log specs/078-health-audio-status/evidence/after.log
git diff --check
git status --porcelain -uall
```

预期：after 与 before 同 59 项、全名不变，59 passed、0 ignored、0 failed；产品 diff 仅 `routes/health.rs` 与 `routes/health/audio_status.rs`。

## 边界

- 不在主 checkout 运行；不启动 App/engine、不请求真实 `/health`、不读真实数据库/录制/凭据。
- 冻结后不改 runner/manifest/日志；失败物保留 `superseded-01/`。
- 不 push、开 PR、安装、发布；合并后移除 worktree、保留分支。