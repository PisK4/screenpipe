# Quickstart: 搜索路由 Pipe 权限边界职责归位

## 前置

- 在 `feature/refactor-103-search-pipe-permissions` worktree 根目录执行。
- stable Rust 1.98、既有共享 target 与本机 ORT 缓存可用；sccache 可用。

## T001：冻结与 before

```bash
python3 -I specs/103-search-pipe-permissions/scripts/checks.py selfcheck
python3 -I specs/103-search-pipe-permissions/scripts/checks.py rehearse
python3 -I specs/103-search-pipe-permissions/scripts/checks.py freeze
python3 -I specs/103-search-pipe-permissions/scripts/checks.py before specs/103-search-pipe-permissions/evidence/preflight-01.log
python3 -I specs/103-search-pipe-permissions/scripts/checks.py before specs/103-search-pipe-permissions/evidence/before.log
```

预期：`REHEARSAL` 恢复基线；`freeze` 生成 manifest（父 2414 行、子 142 行、29 项）；两次 before 均 `29 passed / 0 failed / 0 ignored`。

## T002：机械迁移与 after

```bash
python3 -I specs/103-search-pipe-permissions/scripts/checks.py write
python3 -I specs/103-search-pipe-permissions/scripts/checks.py after specs/103-search-pipe-permissions/evidence/after.log
python3 -I specs/103-search-pipe-permissions/scripts/checks.py verify
```

预期：`WROTE`、`29 passed / 0 failed / 0 ignored`、`VERIFIED: after`。

## 测试命令（runner 内部执行）

```bash
cargo test --offline --locked -p screenpipe-engine --lib routes::search::tests -- --test-threads=1
```

## 隔离

Seatbelt 禁全部网络，仅放行本轮 `localhost:4242` sccache；临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR；真实 HOME 只读白名单、Keychains 拒绝。不启动 App/engine，不读取真实录制、数据库或凭据。
