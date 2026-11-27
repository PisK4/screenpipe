# 053 局部验收运行指南

仅在 `feature/refactor-053-sqlite-copy` worktree 中运行。使用 Python subprocess 的显式 cwd 或脚本绝对路径；默认 shell 仍可能位于另一个 worktree。无需 App、外网、凭据或 native。

## 前提

- 代码基线 `579ac9a1dcdc21740ab28a1a08996cde10ded1ca`，stable Rust/Cargo 1.98。
- 复用既有 `feature+atomic-text-writer/target` 与 Cargo cache，不下载、不 fallback。
- runner 自动设临时 HOME/TMPDIR/data 和 env 白名单，Seatbelt 禁网与真实 HOME/Keychains 保护。
- 名单及合同见 [plan.md](plan.md)：3 项 `--lib` + 8 项集成，共 11 exact。

## T001：产品原实现

```text
python3 -I -B specs/053-db-sqlite-copy/scripts/checks.py self-check
python3 -I -B specs/053-db-sqlite-copy/scripts/checks.py preflight specs/053-db-sqlite-copy/evidence/preflight-03.log
python3 -I -B specs/053-db-sqlite-copy/scripts/checks.py freeze
python3 -I -B specs/053-db-sqlite-copy/scripts/checks.py before specs/053-db-sqlite-copy/evidence/before.log
python3 -I -B specs/053-db-sqlite-copy/scripts/checks.py audit-log specs/053-db-sqlite-copy/evidence/before.log
```

必须每项恰好执行一次且通过；before 成功后记录实际证据、勾 T001 并立即独立本地 commit。freeze 与日志都拒绝覆盖，失败日志原样保留，不能为了获得通过改历史材料。

## T002：机械迁移后

从 manifest 写入四份 expected 完整源码（parent/child/mod/maintenance），不手动改 SQL、可见性或格式化。然后：

```text
python3 -I -B specs/053-db-sqlite-copy/scripts/checks.py verify
python3 -I -B specs/053-db-sqlite-copy/scripts/checks.py after specs/053-db-sqlite-copy/evidence/after.log
python3 -I -B specs/053-db-sqlite-copy/scripts/checks.py audit-log specs/053-db-sqlite-copy/evidence/before.log
python3 -I -B specs/053-db-sqlite-copy/scripts/checks.py audit-log specs/053-db-sqlite-copy/evidence/after.log
```

verify 全文与固定材料相等；after 同 11 项全通过、0 failed/ignored，唯一 RESULT。记录 acceptance、勾 T002 并立即提交，再做 no-ff 产品与独立登记核验；不把三轮相加称 33 项覆盖。

未验：真实 Hybrid/用户库、App/native、多平台、性能/RSS/物理故障与完整隐私/权限链；局部通过不关闭 C145、lifecycle.rs 所属候选或 039，043 仍 blocked。
