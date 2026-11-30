<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->
<!-- doc-covers: crates/screenpipe-core/src/pipes, crates/screenpipe-engine/src/cli, crates/screenpipe-engine/src/cli_reminder.rs, crates/screenpipe-engine/src/bin/screenpipe-engine.rs, crates/screenpipe-engine/src/mcp_servers_api.rs, apps/screenpipe-app-tauri/src-tauri/src/updates.rs, apps/screenpipe-app-tauri/src-tauri/src/commands.rs, apps/screenpipe-app-tauri/src-tauri/src/skills.rs -->
<!-- doc-verified: d40a77e1f -->

# 产品账户清退状态台账

**核对日期**：2026-11-30

**Master-2 基线**：`d40a77e1f050fafc700dafbad5d17beea175a80f`
**核对规则**：本台账按代码/验收所在位置区分“已合入”“仅分支”“仅登记”和“blocked/not-run”；任务勾选、静态审计、文档记录均不自动等同产品整体验收。136 条目随 `fix/pipe-mcp-legacy-permissions` 推进，复核前须重新核对该分支提交。

## 结论

截至上述基线，整体目标“完整移除原商业版设计下的账户限制代码逻辑”**尚未完成全面盘点与验收，不能宣称完成**。007 仍有一个 blocked Task；134 有真实 Composio 合同 blocked；135 的真实更新源、签名安装和跨平台验证 not-run；136 的现有 Chat 执行模式仍违反原权限范围合同。另有官方更新源、自有 Pipe Store/source、skills registry 和运行时下载等登记项未实施。

## 状态矩阵

| 范围 | 状态（按位置） | 已知交付 / 未关闭项 | 证据锚点 |
|---|---|---|---|
| 007：本地个人版切割 | **已改码并合入 Master-2**；任务 70/71，整体验收未通过 | T063 未勾选：真实屏幕/音频录制与原生可视证据 blocked；Windows/Linux、签名/公证与更新指针 not-run；保留的范围外网关不能据此说成全仓清零。 | `specs/007-telemetry-gates-retirement/acceptance.md` §23–26；状态来源 `Master-2@d40a77e1f`（2026-11-29），该验收记录更新于 2026-11-21、台账复核于 2026-11-30。 |
| 134：Composio 与关联账户修复 | **已改码并合入 Master-2**：合并提交 `e3f8e9876`；相关 CLI 子项 `b90bf4bc2` | Composio consumer MCP 本地合同与关联修复有指定回归；SC-005 真实 OAuth、探测/保存、重启、工具调用、撤权仍 blocked。真实第三方连接未验收。 | 实施分支 `fix/cloud-account-retirement-audit`，合并进入 `Master-2` 的提交 `e3f8e9876`（2026-11-29）；`specs/134-composio-account-decoupling/acceptance.md` §§6–7；取证基线 `ee4c766b3`，2026-11-30 对照核验。 |
| 135：手动更新账户门禁 | **已改码并合入 Master-2**：合并提交 `9cbecd8f8` | 移除手动更新/指定版本回退的产品 Bearer 和 401/403 登录恢复；保留签名/架构校验、用户重试和失败可见性。真实官方 feed、签名安装、Windows/Linux、24h 长跑 not-run；官方 feed 与签名管道替换未实施。 | 实施分支 `fix/u03-update-account-gate`，合并进入 `Master-2` 的提交 `9cbecd8f8`（2026-11-29）；`specs/135-update-account-decoupling/acceptance.md` §§2、5；2026-11-30 对照核验。 |
| 136/N1：旧 Pipe MCP 范围 | **已改码但仅在分支，未合入**：`fix/pipe-mcp-legacy-permissions`，截至 2026-11-30 HEAD `7364a9704db1fb34a04a070f133500202146f16d` | T1 `f61e6a70a`、T2 `3271feca9`、T4 `269dd1be4`、T5 stored-server probe gate `edd0789e5`；T5 窄测与 MCP API 26 项模块回归通过；独立只读静态复核完成（未重跑 Cargo，链接阶段 `_OrtGetApiBase` 失败）。**T6 未实现且阻塞 T3/136**：Pipe `run_in` 进入既有 Chat 时，Chat 仍按自身 MCP 权限执行，Pipe `connections` 不生效；不能以临时登记共享 `chat_id` 冒充修复。T3 未完成。 | 分支 `fix/pipe-mcp-legacy-permissions`；基线 `242c94a60ef241a55e56854287dc06d0ca3107e6`（2026-11-29），当前 HEAD `7364a9704db1fb34a04a070f133500202146f16d`（2026-11-30）；详见分支 `specs/136-pipe-mcp-legacy-permissions/{spec.md,tasks.md,acceptance.md}`。该 HEAD 不属于 Master-2。 |
| U03：更新源 | **仅登记/部分实施** | 035 停止后台更新检查；135 移除了手动请求上的产品 Bearer/登录恢复。官方 feed 替换、自有更新源与签名管道仍未实施/评审，不称更新服务已独立化。真实签名安装、跨平台、24h 长跑 not-run。 | 当前主线 `Master-2@d40a77e1f`（2026-11-29）；`docs/self-hosted-update-channel.md`、`docs/fork-audit/REMAINING-WORK.md` §0.3/§3；手动账户门禁修复 `fix/u03-update-account-gate@9cbecd8f8`（2026-11-29），`specs/135-update-account-decoupling/acceptance.md` §5。 |
| U06：Pipe Store / CLI 默认源 | **仅登记，未完成自有源** | Pipe Store 发布/状态及其旧官方依赖仍待处理；CLI 默认 `start.json` / 官方安装源仍是待办。显式 URL 导入、主机白名单与完整性校验属于需保留的边界。 | 当前主线 `Master-2@d40a77e1f`（2026-11-29）；`docs/fork-audit/REMAINING-WORK.md` §0.3/§3，台账复核日期 2026-11-30。 |
| U07：skills registry | **仅登记，未实施本地化供给改造** | registry 拉取与自动配置仍待切片；随包/本地 skill 与显式来源导入需保留。007 T070 删除的是未使用的企业托管技能实现，不等于 U07 已完成。 | 当前主线 `Master-2@d40a77e1f`（2026-11-29）；`docs/fork-audit/REMAINING-WORK.md` §0.3/§3；`specs/007-telemetry-gates-retirement/acceptance.md` §26，台账复核日期 2026-11-30。 |
| U08：运行时下载/预热 | **仅登记，未实施完整收敛** | Pi/MCP/ACP/Bun 的 ensure/prewarm 仍需逐消费者审计；保留完整性检查和失败呈现。不得把 ffmpeg 传入 binary 的既有路径误列为自动下载。 | 当前主线 `Master-2@d40a77e1f`（2026-11-29）；`docs/fork-audit/REMAINING-WORK.md` §0.3/§3，台账复核日期 2026-11-30。 |
| CLI/兼容残余 | **部分已改；部分仅登记/保留** | 134 的 `b90bf4bc2` 已删除 CLI `login`/`whoami`、登录/额度提醒及新建/更新 hosted Agent 入口；`logout` 保留为用户明确触发的本地旧凭据清理。裸 CLI onboarding 链接、官方默认安装源及可显式选择已有 retired Agent 的 `set-default` 兼容行为仍须按各自范围处理；执行继续 fail-closed，不自动迁移用户选择。 | `fix/cloud-account-retirement-audit` 的 `b90bf4bc2` 于 2026-11-29 合入 `Master-2`；当前主线 `Master-2@d40a77e1f`（2026-11-29）；`specs/134-composio-account-decoupling/acceptance.md` §§6–7、`docs/fork-audit/REMAINING-WORK.md` §0.3，台账复核日期 2026-11-30。 |
| Token/死状态 | **保留兼容与安全清理边界；未等同活跃账户门禁** | 旧 cloud token 相关 Tauri 读写/API 与 hosted 记录仍有兼容残余；engine `AppState.cloud_token` 等被既有审计列为无生产读取者的死状态。不能批量删除用户凭据；是否清理代码需单独核消费者。 | 当前主线 `Master-2@d40a77e1f`（2026-11-29）；静态审计来源 `cloud-account-retirement-2026-11-29.md` §§5、11（固定基线 `ee4c766b3`，2026-11-29），`REMAINING-WORK.md` §0.3；本轮未重做死代码全消费者核验。 |

## 旧结论更正与重要边界

- `docs/fork-audit/REMAINING-WORK.md` §0.2 中 2026-11-24 关于 CLI `login/logout/whoami` 仍全部暴露的描述是历史快照；其中 `login`/`whoami` 已由 134 的 `b90bf4bc2` 后续取代。`logout` 仍保留为本地凭据清理命令，不能把三者合并写成“CLI 账户出口仍完整存在”。§0.2 的原始审计文字保留；2026-11-30 日期更正附在原行之后。
- 本表不把登录功能退役扩大为删除第三方 OAuth、SecretStore、OS 授权、本地 HTTP/CLI/MCP 认证、工具批准或用户凭据。官方 OAuth broker、Composio live、更新包签名和本地认证按各自验收边界保留/验证。
- 136 的 T5 reviewer 只做静态检查，没有独立重跑 Cargo；本地测试数字见 136 acceptance。T5 完成不解决 T6，也不等于 136 或整体账户清退完成。
- blocked/not-run 汇总：007 T063 真实录制/可视证据；134 SC-005 真实 Composio 授权与运行；135 真实官方更新/签名安装、跨平台、24h 长跑；136 T6 运行权限实现与最终完整验收。不得将 mock、静态检查或本地 fixture 代替这些运行证据。

## 验证记录

- `git diff --check`：退出码 0，无输出。
- 本地 Markdown 链接检查（`README.md`、`REMAINING-WORK.md`、`cloud-account-retirement-2026-11-29.md`、本台账）：4 份文档、50 个本地链接、0 个缺失目标。
- `bun scripts/check-doc-freshness.ts --check`：退出码 1。仓库顶层 `docs/` 共 33 份文档，输出为 6 ok、3 drifting、5 stale、15 process；4 个声明检查失败由 2 个 `no-decl`（`docs/macos-desktop-backdrop-verification.md`、`docs/self-hosted-update-channel.md`）和 2 个 `no-base`（`docs/STARRED_SESSIONS.md`、`docs/pii-release-gate.md`，记录的基线提交对象不存在）组成。它们是本次改动前已存在的仓库级状态；本次没有修改这些顶层文档。脚本只枚举 `docs/` 顶层 Markdown，不递归扫描 `docs/fork-audit/`，所以本台账不在该检查输出内。

## 回看入口

- [长期产品边界](README.md)
- [待办与审计基线](REMAINING-WORK.md)
- [2026-11-29 完整性评估](cloud-account-retirement-2026-11-29.md)
- [007 验收](../../specs/007-telemetry-gates-retirement/acceptance.md)
- [134 验收](../../specs/134-composio-account-decoupling/acceptance.md)
- [135 验收](../../specs/135-update-account-decoupling/acceptance.md)
- 136/N1 分支验收不在本文 Master-2 基线内；在本地仓库按固定提交取回，不依赖 worktree 路径：

  ```sh
  git show 7364a9704db1fb34a04a070f133500202146f16d:specs/136-pipe-mcp-legacy-permissions/acceptance.md
  ```
