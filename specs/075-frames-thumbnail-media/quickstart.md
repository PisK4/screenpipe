# 075 局部验收运行指南

仅在 `feature/refactor-075-frames-thumbnail-media` worktree 中运行。runner 使用脚本绝对路径与显式 `cwd`；默认 shell 的 cwd 不影响结果。无需 App、外网、凭据或 native。

## 前提

- 代码基线 `d33fe4278123d175f1ae80d818ede6adc3cf2725`，stable Rust/Cargo 1.98。
- 复用既有 `.claude/worktrees/feature+atomic-text-writer/target` 与 Cargo cache，不下载、不 fallback。
- runner 设固定临时 `HOME`/`TMPDIR`/`data` 于 `/tmp/screenpipe-075-sandbox`，Seatbelt 禁全网、仅放行本地 sccache 端口 `4229`，保护真实 HOME/Keychains。
- `ORT_LIB_PATH` 指本机缓存；首次运行可能重建 whisper-rs-sys C 依赖（约 1 分钟），之后复用 target。

## T001：合同冻结与 before

```text
python3 -I -B specs/075-frames-thumbnail-media/scripts/checks.py self-check
python3 -I -B specs/075-frames-thumbnail-media/scripts/checks.py preflight specs/075-frames-thumbnail-media/evidence/preflight-01.log
python3 -I -B specs/075-frames-thumbnail-media/scripts/checks.py freeze
python3 -I -B specs/075-frames-thumbnail-media/scripts/checks.py before specs/075-frames-thumbnail-media/evidence/before.log
python3 -I -B specs/075-frames-thumbnail-media/scripts/checks.py audit-log before specs/075-frames-thumbnail-media/evidence/preflight-01.log
python3 -I -B specs/075-frames-thumbnail-media/scripts/checks.py audit-log before specs/075-frames-thumbnail-media/evidence/before.log
```

每项恰好执行一次且通过；before 成功后记录证据、勾 T001 并立即独立 commit。`freeze` 与日志都拒绝覆盖；失败日志原样保留。

## T002：机械迁移后

```text
python3 -I -B specs/075-frames-thumbnail-media/scripts/checks.py write
python3 -I -B specs/075-frames-thumbnail-media/scripts/checks.py verify
python3 -I -B specs/075-frames-thumbnail-media/scripts/checks.py after specs/075-frames-thumbnail-media/evidence/after.log
python3 -I -B specs/075-frames-thumbnail-media/scripts/checks.py audit-log after specs/075-frames-thumbnail-media/evidence/after.log
python3 -I -B specs/075-frames-thumbnail-media/scripts/checks.py audit-log before specs/075-frames-thumbnail-media/evidence/before.log
git diff --check d33fe4278123d175f1ae80d818ede6adc3cf2725 -- crates/screenpipe-engine/src/routes/frames.rs crates/screenpipe-engine/src/routes/frames/frame_media.rs
git status --porcelain -uall -- crates apps packages vendor
```

`write` 只按 manifest 全文写出；`verify` 断言父/子逐字节与固定文件；`after` 同 13 项声明（2 父 + 11 子），12 passed / 1 ignored benchmark / 0 failed。记录 acceptance、勾 T002 并立即 commit，再做 no-ff 集成与独立登记核验；不把三轮相加称 39 项覆盖。

未验：真实 engine/App、真实 `/frames/*` HTTP 与 `/openapi.json` router 构造、真实采集/权限/显示/数据库、真实 thumbnail benchmark、Windows/Linux、性能/RSS、打包与完整隐私链；局部通过不关闭 C174 或 039。