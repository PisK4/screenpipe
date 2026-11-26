# 047 验收记录

## T001 — 迁移前原文、范围与基线

- **状态**：passed；T001 独立提交后，T002 尚未开始。
- **代码基线**：`5c1f06e25c071491dcb9612809f85432446445cf`；Pi blob `f406860e2b38c1f2a8860e6d10ec40647c1a9810`。
- **检查工作区**：分支 `feature/pi-config-owner`，设计提交 `e14f895d7f10d4dbb9ddca3435c52e9113aa23d4`；产品代码相对基线无 diff。
- **实施时间**：2026-11-26（本地 +08:00）。
- **固定证据**：`scripts/checks.py`、`evidence/manifest.json`；manifest 固定 5 组生产原文（完整文本及 SHA-256）、8 个函数及 inherent method 的签名、75 项声明/属性、66 个执行名称、19 项配置测试映射、156 个源码/依赖/资产/caller 文件、19 个 worktree 指针和 56 项历史证据保护摘要。`feature.json` 不持久化。

### 失败尝试（保留原始记录）

- **命令**：`python3 -I <047>/specs/047-pi-config-owner/scripts/checks.py baseline`
- **结果**：exit 1，日志 `evidence/baseline.log`。
- **原因**：Cargo 启动前，保护快照把 `docs/refactoring/evidence/integration-2026-11-26/` 子目录误当作普通文件断言；明确列出的历史证据文件均存在。未创建 manifest，未启动 Cargo、Pi、Bun、Provider 或业务流程。
- **处置**：修正目录枚举为递归摘要；明确历史文件仍必须存在，并将首次失败日志保留，不覆盖。

### 成功基线

- **命令**：`python3 -I <047>/specs/047-pi-config-owner/scripts/checks.py baseline baseline-preflight2.log`
- **日志**：`evidence/baseline-preflight2.log`（独占创建，未覆盖首次失败日志）。
- **环境**：macOS；`rustc 1.98.0 (88d9e12ae 2026-08-18)`、`cargo 1.98.0 (797e8a9bc 2026-08-05)`；既有 `feature+atomic-text-writer/target` 与 Cargo cache；临时 `HOME`/`TMPDIR`/数据根，显式 env 白名单；Cargo offline/locked；Seatbelt 禁网、真实用户 HOME 内容读取保护与 Keychains 拒读；PATH 与四个绝对位置均无 Bun。example 仅编译、未执行。
- **测试结果**：75 项声明，9 项平台/ignore 排除，66 个精确逻辑名称 **66 passed / 0 failed / 0 ignored**，Cargo exit 0；编译 14.93 秒，测试 0.28 秒。
- **独立 example 检查**：`cargo check --offline --locked -p screenpipe-core --features acp --example pi-settings-migrate`，exit 0，用时 9.42 秒。
- **静态结果**：5 个迁移原文片段、8+1 旧签名、19 项待迁配置测试、47 项留父执行测试均与固定清单相符；caller、资产、依赖、worktree 指针及历史证据快照在运行前后不变。产品源码、依赖、资产与构建文件无 diff；`git diff --check` 通过。
- **warning**：保留的 `cloud_provider_base_url` unused-import warning；`block v0.1.6` future-incompat warning。均未修复，且不作为 warning-free 验收。

### 本 Task 证据边界

只证明固定基线上的隔离合成回归和 example 编译。没有运行真实 Pi/Bun/Provider/registry、App native、Windows/Linux、真实录制/凭据/OS 授权、并发负载或完整隐私/权限链。忽略执行器 E2E 未运行。C122 整候选仍 not-run/not-integrated；043 仍 blocked；039 整轮未完成。T002 的原文迁移、after、verify、connected-code review 与验收尚未执行。

## T002 — 配置闭包迁移、after、verify 与 connected-code review

- **状态**：passed；T002 产品迁移、隔离 after、静态 verify 与有界 connected-code review 已完成，尚未提交本 Task。
- **被测工作区**：分支 `feature/pi-config-owner`，HEAD `7b9b5d0fec24b05e4a183bd95ba7449cea907ea0`；固定基线仍为 `5c1f06e25c071491dcb9612809f85432446445cf`。迁移只改变 `crates/screenpipe-core/src/agents/pi.rs` 并新增 `crates/screenpipe-core/src/agents/pi/config.rs`；没有 Cargo、依赖、资产或 caller diff。
- **生成与静态结果**：依据 T001 manifest 的 `expected_files()` 生成父子文件，父/子 SHA-256 分别为 `9d65881e4d96e683fb23177a96e5ce8dfc88b82a7345035b42ca0e778227b431` 与 `ac73d11d7966730fbaee453c8591dde0e209543423bd962c8867f094f999c3a4`，与 manifest 完全一致。父级只新增私有 `mod config;` 与 8 项显式 `pub use`；配置实现、锁、常量、marker、`PiExecutor::ensure_pi_config` 和 19 项配置测试归 `config.rs`；无 `pub use config::*`、无委托 wrapper，旧 `agents::pi::PiExecutor::ensure_pi_config` 路径保持。
- **after 命令与结果**：

  ```sh
  python3 -I specs/047-pi-config-owner/scripts/checks.py after
  ```

  exit 0；精确 66 项测试 **66 passed / 0 failed / 0 ignored**，其中 19 项为 `agents::pi::config::tests::*`、47 项为 `agents::pi::tests::*`；独立 `pi-settings-migrate` example `cargo check` exit 0，example main 未执行。日志为独占 `evidence/after.log`。

- **verify 命令与结果**：

  ```sh
  python3 -I specs/047-pi-config-owner/scripts/checks.py verify verify.log
  ```

  exit 0；`evidence/verify.log` 独占创建，父子原文、75 项声明/属性、19/47 测试归属、8+1 public surface、156 个固定文件、19 个 worktree 指针和 56 项保护证据均保持；日志保留两次静态核验记录。

- **connected-code review**：
  - `pi.rs` 的产品 diff 仅为 `mod config;`、8 项显式 re-export 和删除迁移闭包；`USER_SKILL_SYNC_LOCK`、执行器安装/发现、spawn/stream/reap/kill、技能/扩展、重试/协议/输出等仍由父 Module 持有。
  - `config.rs` 以中文 module doc 和既有源码 header 开始；`PI_SETTINGS_LOCK`、provider compat、配置根/settings、seed/auth、`impl PiExecutor` 与 `#[cfg(test)] mod tests` 均在同一配置 owner。唯一 doc 链接例外是 `apply_pi_isolation_env` 显式标为 `super::apply_pi_isolation_env`，显示文字不变。
  - 外部调用方继续使用旧 public surface：ACP extension 与 Pipe/engine/App 通过 `crate::agents::pi::pi_config_dir`；Pipe 通过 `pi_package_enabled` 与 `PiExecutor::ensure_pi_config`；App diagnostic logs 通过 `ensure_pi_package_manager_settings`；独立 example 通过 `ensure_pi_startup_settings`。未发现 caller 指向私有 `config` 路径。App 自有 `ensure_pi_config`、auth 合并和会话状态仍是独立 owner，未迁移或统一语义。
  - `git diff --check` exit 0；未新增依赖、配置或 wrapper。该 review 是基于固定源码、调用方和 runner 保护结果的有界静态复核，不是 App native 或真实业务运行验收。

- **warning 与 not-run**：保留 `cloud_provider_base_url` unused-import warning（来自必须保留的既有 public 面）和 `block v0.1.6` future-incompat warning；没有做 warning-free 或 `-D warnings` 验收。真实 Pi/Bun/Provider/registry、App native、Windows/Linux、并发/负载、完整权限/PII 链和 ignored `pi_subagents_parent_child_e2e` 均未运行；C122-B1..B5、043 native、C122 整候选与 039 整轮不因本 Task 关闭。
- **runner 处置**：此前五行未验证 runner 改动已撤回，runner SHA 恢复为 manifest 固定的 `46f16f5199e916cd4953ecd07d563ac504aef7a612103cf1a770b05394698731`；该未提交 diff 已逐字记录在已合入主线的 `docs/refactoring/HANDOFF.md` §4.2，没有修改 manifest 或历史失败日志。

本 Task 的证据只证明配置 Implementation 的结构归位、旧 Interface 的编译兼容和隔离窄回归，不证明真实 Pi/Bun/Provider、App native 或整轮重构完成。
