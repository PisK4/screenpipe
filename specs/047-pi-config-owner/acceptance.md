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
