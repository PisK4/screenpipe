# Acceptance: 136 建议生成私有死链清理

**执行日期**: 2026-11-30
**实施分支**: `feature/suggestions-dead-chain-impl`（worktree 独立构建）
**基线**: `602d909cc04ae50f93e341480ef9a3cab459f24a`（产品源码与 `6fb76d260f207a0cff3733fdf33f00515f20a177` 相同）
**规格**: `spec.md`（FR-001～FR-004、SC-001～SC-003）

## 证据

| 项 | 命令 / 事实 | 结果 |
|---|---|---|
| 基线身份 | `git rev-parse HEAD:apps/screenpipe-app-tauri/src-tauri/src/suggestions.rs`（改动前） | `f7b84445daef9bd2771f06b270ba395ac3f5d136`，与规格一致 |
| 符号搜索（改动前） | `git grep -n -w <七符号>` | 封闭链外仅 `crates/screenpipe-db/tests/suggestions_frames_table_test.rs:65` 文档注释及 `specs/071`、`specs/073` 历史日志，均为规格声明保留项 |
| 产品差异 | `git diff --stat d5ae2a052`（清理提交） | 1 file changed, 107 deletions(-)，仅 `apps/screenpipe-app-tauri/src-tauri/src/suggestions.rs` |
| 符号搜索（改动后） | `git grep -n -w <七符号> -- apps crates` | 源码零命中；仅保留上述文档注释 |
| 回归测试 | `bun run test:tauri suggestions::tests`（cwd `apps/screenpipe-app-tauri`） | 退出码 0；`running 5 tests` … `test result: ok. 5 passed; 0 failed; 0 ignored` |
| 调用入口 | diff 审阅 | `get_cached_suggestions`、`force_regenerate_suggestions`、活生成路径、缓存、调度零改动 |

### 测试原始输出（关键行）

```
running 5 tests
test suggestions::tests::test_detect_mode_idle ... ok
test suggestions::tests::test_detect_mode_coding ... ok
test suggestions::tests::test_detect_mode_browsing_communication_sites ... ok
test suggestions::tests::test_detect_mode_meeting ... ok
test suggestions::tests::test_template_suggestions_non_empty ... ok
test result: ok. 5 passed; 0 failed; 0 ignored; 0 measured; 1154 filtered out; finished in 0.00s
```

### 环境说明

- 首次运行队列脚本时报 `Executable not found in $PATH: "cargo"`；本机 rustup 工具链存在但 PATH 未含
  `~/.rustup/toolchains/stable-aarch64-apple-darwin/bin`。补齐该 PATH 后仍通过同一封装脚本执行，
  未使用裸 cargo/Tauri 或其他构建回退。
- 构建期 `rust-objcopy` 因缺 `libLLVM.dylib` 告警为环境噪声，不影响测试编译与执行结果。
- 构建未重写 `src-tauri/gen/schemas/`，工作区无生成噪声。

## 状态

- FR-001 / SC-001：passed（七符号及专属注释已删除，差异仅限 `suggestions.rs`）
- FR-002 / SC-002（行为部分）：passed（五个现有测试实际执行、零失败、期望值未改）
- FR-003：passed（原生封装入口执行，输出如上有退出码 0）
- FR-004 / SC-003：passed（基线、diff、命令、退出码、原始输出均记录）
- 未运行项：无。未启动 App、HTTP 服务、真实数据或设备；本切片不要求。
