# 052 局部验收运行指南

仅在`feature/refactor-052-db-element-write` worktree中运行。使用Python subprocess的显式cwd或脚本绝对路径；默认shell仍可能位于另一个worktree。无需App、外网、凭据或native。

## 前提

- 代码基线`ee38bf9b9c276eed0a284810be0cef4d41bcaa30`，stable Rust/Cargo 1.98。
- 复用既有`feature+atomic-text-writer/target`与Cargo cache，不下载、不fallback。
- runner自动设临时HOME/TMPDIR/data和env白名单，Seatbelt禁网与真实HOME/Keychains保护。
- 名单及合同见[plan.md](plan.md)，六新增+十既有，共16 exact。

## T001：产品原实现

```text
python3 -I -B specs/052-db-element-write/scripts/checks.py self-check
python3 -I -B specs/052-db-element-write/scripts/checks.py preflight specs/052-db-element-write/evidence/preflight-01.log
python3 -I -B specs/052-db-element-write/scripts/checks.py freeze
python3 -I -B specs/052-db-element-write/scripts/checks.py before specs/052-db-element-write/evidence/before.log
python3 -I -B specs/052-db-element-write/scripts/checks.py audit-log specs/052-db-element-write/evidence/before.log
```

必须每项恰好执行一次且通过；before成功后记录实际证据、勾T001并立即独立本地commit。freeze与日志都拒绝覆盖，失败日志原样保留，不能为了获得通过改历史材料。

## T002：机械迁移后

从manifest写入三份expected完整源码，不手动改SQL/可见性或格式化。然后：

```text
python3 -I -B specs/052-db-element-write/scripts/checks.py verify
python3 -I -B specs/052-db-element-write/scripts/checks.py after specs/052-db-element-write/evidence/after.log
python3 -I -B specs/052-db-element-write/scripts/checks.py audit-log specs/052-db-element-write/evidence/before.log
python3 -I -B specs/052-db-element-write/scripts/checks.py audit-log specs/052-db-element-write/evidence/after.log
```

verify全文与固定材料相等；after同16项全通过、0 failed/ignored，唯一RESULT。记录acceptance、勾T002并立即提交，再做no-ff产品与独立登记核验；不把三轮相加称48项覆盖。

未验：真实Hybrid/用户库、App/native、多平台、性能/RSS/物理故障与完整隐私/权限链；局部通过不关闭C135或039，043仍blocked。
