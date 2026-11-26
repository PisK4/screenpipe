# 046 合成验证入口

## 前提与阶段

只从隔离 worktree `feature+acp-catalog-host` 根执行，分支为 `feature/acp-catalog-host`。不在主 checkout、其他 feature 或 `src-tauri` 运行。源码基线为 `5b0c29823f7d8e217300bba6a21420cfeb293287`。

**当前是 plan 阶段**：runner、manifest 和日志由 T001 创建。本阶段没有执行 baseline/after/verify，不声称 80 项通过。先生成 tasks 并 analyze；C119/045 历史结果不作为本片实际验收。

- 使用已有 stable Rust/Cargo 1.98、离线依赖缓存和 `feature+atomic-text-writer/target`，不下载。
- 运行前审查固定测试及调用，只允许内存、temp 合成 profile、mock channel、temp 项目和测试自有 Unix 进程树。
- `install_status_only_gates_binary_agents` 只迁移和编译，不执行；PATH miss 可能启动真实 login shell。
- runner 使用临时 HOME/TMPDIR、环境白名单、Seatbelt 禁网，拒读白名单之外的用户目录及系统 Keychain。隔离不可用则 blocked，不放宽保护。
- T001 快照全部已注册 worktree 的 feature pointer（设计时13个，并行新增如实记录），包含不存在状态；只读，不改其他 pointer，本片 pointer 此后也不变。

## 按顺序验证

T001 创建并审查 runner/manifest，确认产品仍与基线一致后执行：

```sh
python3 -I specs/046-acp-catalog-host/evidence/run-checks.py baseline
```

实际通过、写入 acceptance/tasks 后，立即独立 commit T001。T002 完成迁移后执行：

```sh
python3 -I specs/046-acp-catalog-host/evidence/run-checks.py after
python3 -I specs/046-acp-catalog-host/evidence/run-checks.py verify
git diff --check -- '*.rs' '*.md' '*.json' '*.py'
```

底层命令是 `cargo test --offline --locked -p screenpipe-core --features acp --lib -- --exact --test-threads=1`，后附 manifest 的全部 80 个完整名称。只通过 runner 的 Seatbelt 和环境白名单运行，不直接裸跑。runner 记录工具版本、完整 argv/环境、cwd、HEAD/diff 与退出码。

## 预期与证据

- baseline/after 各实际执行 80 个互异逻辑测试；逐项 `... ok`，汇总 `80 passed; 0 failed; 0 ignored`。after 只映射 11 项路径，其余 69 项不变。0 tests 或只编译不算通过。
- verify 不执行产品；核对迁移原文、未迁移文本、全部测试、资产、依赖、caller 和指针。允许差异及既有 Interface 见 [plan](plan.md) 和 [合同](contracts/interface.md)，已有类型见 [data-model](data-model.md)。
- 日志保存在 `evidence/baseline.log`、`after.log`、`verify.log`，元数据在 `baseline.json`、`after.json`；manifest 固定 before/after 完整名称、测试源码摘要、产品/资产/依赖/caller 与 pointer。重试用新编号文件，不覆盖失败记录。
- 完成主线程 connected-code review，写入 `evidence/review.md`；把准确命令、版本/diff、退出与 FR/SC 结果写入 `acceptance.md`，然后立即独立 commit T002。

不运行真实 Agent/Provider、安装、登录、MCP、业务 HTTP、模型、录制、用户凭据、OS 授权或 App native。Windows/Linux、pin1.94、性能/压力及完整隐私链均 not-run；不把本片结果外推为 C119 或全仓验收，043 blocked 不变。失败保留原始输出，不下载依赖、不改全局构建/权限、不 push、安装或删除 worktree。
