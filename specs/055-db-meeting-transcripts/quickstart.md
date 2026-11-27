# 055 局部验收运行指南

仅在 `feature/refactor-055-meeting-transcripts` worktree 中运行。所有命令用脚本绝对路径或显式 cwd；默认 shell 可能停在别的 worktree。无需 App、外网、凭据或 native。

## 前提

- 代码基线 `f2be1a6cb3041d52e962b9c4e8e237a2b0b7ed48`，开始时 clean。
- 复用既有 target `.claude/worktrees/feature+atomic-text-writer/target`，不新建、不清理。
- runner 自建临时 HOME/TMPDIR/data 与 env 白名单；Seatbelt 禁全部网络、拒读真实 HOME 与 Keychains。
- 宿主机需有 `cmake` 与 `sccache`（仅 engine/audio 的宿主离线构建用；沙箱内不调用）。

## T001：产品原实现

```text
python3 -I -B specs/055-db-meeting-transcripts/scripts/checks.py self-check
python3 -I -B specs/055-db-meeting-transcripts/scripts/checks.py preflight specs/055-db-meeting-transcripts/evidence/preflight-01.log
python3 -I -B specs/055-db-meeting-transcripts/scripts/checks.py freeze
python3 -I -B specs/055-db-meeting-transcripts/scripts/checks.py before specs/055-db-meeting-transcripts/evidence/before.log
python3 -I -B specs/055-db-meeting-transcripts/scripts/checks.py audit-log specs/055-db-meeting-transcripts/evidence/before.log
```

preflight 必须先于 freeze 且通过；freeze 只创建一次，拒绝覆盖。before 成功后记录实际证据、勾 T001 并立即独立本地 commit。失败日志原样保留，不为通过改历史材料。

engine/audio 两组在宿主离线 `--no-run` 构建后进沙箱执行，日志分别有 `BUILD(host, offline):` 与 `RUN(sandbox):`；db 组全程沙箱内 `cargo`。

## T002：机械迁移后

按 `evidence/manifest.json` 的 `expected_parent` / `expected_child` / `expected_modules` 原样写出三个目标，不格式化、不改注释、不加可见性。然后：

```text
python3 -I -B specs/055-db-meeting-transcripts/scripts/checks.py verify
python3 -I -B specs/055-db-meeting-transcripts/scripts/checks.py after specs/055-db-meeting-transcripts/evidence/after.log
python3 -I -B specs/055-db-meeting-transcripts/scripts/checks.py audit-log specs/055-db-meeting-transcripts/evidence/before.log
python3 -I -B specs/055-db-meeting-transcripts/scripts/checks.py audit-log specs/055-db-meeting-transcripts/evidence/after.log
git diff --check
```

verify 全文与固定材料相等；after 同 160 项全通过；`cargo check -p screenpipe-db` exit 0。记录 acceptance、勾 T002 并立即提交，再做 no-ff 产品与独立登记核验；不把三轮相加称 480 项覆盖。

未验：App/native、真实用户库与真实 Hybrid、真实录制恢复、Windows/Linux、性能/RSS/断电、真实凭据/PII/OS 权限链；局部通过不关闭 C137 或 039。
