# 076 局部验收运行指南

仅在 `feature/refactor-076-ui-recorder-scroll-burst` worktree 中运行。runner 使用脚本绝对路径与显式 `cwd`；默认 shell 的 cwd 不影响结果。无需 App、外网、凭据或 native。

## 前提

- 代码基线 `0dd243dc67a9151651997874afb87bfb064ea37b`，stable Rust/Cargo 1.98。
- 复用既有 `.claude/worktrees/feature+atomic-text-writer/target` 与 Cargo cache，不下载、不 fallback。
- runner 设固定临时 `HOME`/`TMPDIR`/`data` 于 `/tmp/screenpipe-076-sandbox`，Seatbelt 禁全网、仅放行本地 sccache 端口 `4229`，保护真实 HOME/Keychains。
- `ORT_LIB_PATH` 指本机缓存；首次运行可能重建 whisper-rs-sys C 依赖（约 1 分钟），之后复用 target。

## T001：合同冻结与 before

```text
python3 -I -B specs/076-ui-recorder-scroll-burst/scripts/checks.py self-check
python3 -I -B specs/076-ui-recorder-scroll-burst/scripts/checks.py preflight specs/076-ui-recorder-scroll-burst/evidence/preflight-01.log
python3 -I -B specs/076-ui-recorder-scroll-burst/scripts/checks.py freeze
python3 -I -B specs/076-ui-recorder-scroll-burst/scripts/checks.py before specs/076-ui-recorder-scroll-burst/evidence/before.log
python3 -I -B specs/076-ui-recorder-scroll-burst/scripts/checks.py audit-log before specs/076-ui-recorder-scroll-burst/evidence/preflight-01.log
python3 -I -B specs/076-ui-recorder-scroll-burst/scripts/checks.py audit-log before specs/076-ui-recorder-scroll-burst/evidence/before.log
```

每项恰好执行一次且通过；before 成功后记录证据、勾 T001 并立即独立 commit。`freeze` 与日志都拒绝覆盖；失败日志原样保留。

## T002：机械迁移后

```text
python3 -I -B specs/076-ui-recorder-scroll-burst/scripts/checks.py write
python3 -I -B specs/076-ui-recorder-scroll-burst/scripts/checks.py verify
python3 -I -B specs/076-ui-recorder-scroll-burst/scripts/checks.py after specs/076-ui-recorder-scroll-burst/evidence/after.log
python3 -I -B specs/076-ui-recorder-scroll-burst/scripts/checks.py audit-log after specs/076-ui-recorder-scroll-burst/evidence/after.log
python3 -I -B specs/076-ui-recorder-scroll-burst/scripts/checks.py audit-log before specs/076-ui-recorder-scroll-burst/evidence/before.log
git diff --check 0dd243dc67a9151651997874afb87bfb064ea37b -- crates/screenpipe-engine/src/ui_recorder.rs crates/screenpipe-engine/src/ui_recorder/scroll_burst.rs
git status --porcelain -uall -- crates apps packages vendor
```

`write` 只按 manifest 全文写出；`verify` 断言父/子逐字节与固定文件；`after` 同 65 项声明（52 父 + 13 子），65 passed / 0 ignored / 0 failed。记录 acceptance、勾 T002 并立即 commit，再做 no-ff 集成与独立登记核验；不把三轮相加称 195 项覆盖。

未验：真实 engine/App、真实录制/焦点/滚动事件、真实数据库写入、Windows/Linux、性能/RSS、打包与完整隐私链；局部通过不关闭 C187 或 039。