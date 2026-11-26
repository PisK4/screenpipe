# 051 局部复验入口

从 `.claude/worktrees/feature+db-timeline-read` 执行，先核 `git branch --show-current` 为 `feature/refactor-051-db-timeline-read`。基线和环境细节见[plan](plan.md)。不在主checkout运行Cargo、不安装App。

```bash
python3 -I -B specs/051-db-timeline-read/scripts/checks.py self-check
python3 -I -B specs/051-db-timeline-read/scripts/checks.py preflight specs/051-db-timeline-read/evidence/preflight-01.log
python3 -I -B specs/051-db-timeline-read/scripts/checks.py freeze
python3 -I -B specs/051-db-timeline-read/scripts/checks.py before specs/051-db-timeline-read/evidence/before.log
# T001立即提交；T002按manifest写出三个期望全文，不改其它产品文件。
python3 -I -B specs/051-db-timeline-read/scripts/checks.py verify
python3 -I -B specs/051-db-timeline-read/scripts/checks.py after specs/051-db-timeline-read/evidence/after.log
python3 -I -B specs/051-db-timeline-read/scripts/checks.py audit-log specs/051-db-timeline-read/evidence/before.log
python3 -I -B specs/051-db-timeline-read/scripts/checks.py audit-log specs/051-db-timeline-read/evidence/after.log
```

预期：self-check/verify分别确认基线或完整目标文本；每份运行日志同18项exact、18条exit0、一个RESULT；audit不运行Cargo。所有日志与manifest拒绝覆盖，freeze只一次。再次调查或运行必须另取文件名并重新评估源码漂移，不修改旧证据。

已有target/cache与stable1.98必须可用，禁网profile保护真实HOME和Keychains；失败/blocked停下记录，不下载或放宽隔离。只有临时/内存SQLite及临时Parquet，无真实媒体/服务/凭据。通过不表示C135整体、App/native、多平台、性能、完整Hybrid或隐私/权限链已验收。
