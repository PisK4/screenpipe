# Implementation Plan: macOS 安装交接单次启动

**Branch**: `fix/macos-install-single-launch` | **Date**: 2026-11-18 | **Spec**: [spec.md](spec.md)
**Input**: `specs/003-macos-install-single-launch/spec.md`
**代码基线**: `9bd43b6d5d86c74d7fad4e824b6722838153dfda`；本轮 worktree 从该提交新建，无相关未提交差异。

## Summary

安装脚本在旧实例退出后，用 3030 未监听推断“新实例未启动”，可能在共用交接 helper 正常等待系统释放采集资源时抢先 `open -a`；helper 自身等待旧进程约 5 秒超时后仍会 `exec` 新包。最小实现是让启动责任唯一：helper 超时即失败退出（保留正常退出后的 settle），安装脚本只在旧进程已退出、helper 已不在、已安装可执行进程不存在时才做唯一一次 LaunchServices 兜底，并把 ps 检查失败改为显式错误。复用现有安装锁、主动排空、验签、单实例与持久帧验证。

## Technical Context

- **模块与路径**：
  - `apps/screenpipe-app-tauri/scripts/install-local-macos.ts`（安装决策和轮询）
  - `apps/screenpipe-app-tauri/scripts/install-local-macos.test.ts`
  - `apps/screenpipe-app-tauri/src-tauri/src/process_exit.rs`（共用 helper 与测试）
  - `docs/macos-dev-builds.md`（安装流程说明）
- **语言与依赖**：Bun/TypeScript（`Bun.spawnSync`、`node:fs`），Rust `std::process::Command`；不新增依赖或协议。
- **接口与调用方**：`macos_updater_relaunch_command` 签名不变，调用方为 `process_exit.rs:382`（updater）与 `manual_handoff/macos.rs:390`（reopen）。`shouldRelaunchThroughLaunchServices` 仅存在于安装脚本和测试，改为结构化入参。
- **数据与部署**：不迁移数据；诊断沿用 `${SCREENPIPE_DATA_DIR:-~/.screenpipe}/update-install.log`，只写时间、事件和 PID。
- **验证工具**：`bun test scripts/install-local-macos.test.ts`；TypeScript `--noEmit` 检查；原生只用 `bun run test:tauri process_exit::tests`（官方队列）。队列或 sccache 不可用则记录 blocked，不裸跑 cargo。
- **性能与资源约束**：安装轮询每秒一次；`ps` 全表枚举只在“旧进程已退出且端口空”的罕见状态执行，不进入录制热路径。

## Constitution Check

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线与阶段明确；后续建议未被当作授权 | spec 记录基线 `9bd43b6d5`，仅安装交接链；未把旧授权残留推断成双实例采集 |
| 复用现有模块；兼容、迁移和恢复路径明确 | 复用现有 helper、安装锁、排空和验签；无迁移，失败保留备份与阶段 |
| 适用的录制持久化、单 writer、隐私与资源约束已覆盖 | 不触碰采集/DB 热路径；单实例、DB 锁、原数据目录和帧增长验收保留；helper 诊断只写 PID |
| 本地 eval 和目标平台验证进入任务，原生检查使用官方队列 | Bun 测试与 `bun run test:tauri` 明确列入；不重启当前 App |
| 需求、任务与验收对应；未执行和阻塞不会算通过 | tasks 与 acceptance 按 FR/SC 映射；fixture 不能替代真实安装 |

## Project Structure

### Documentation (this feature)

```text
specs/003-macos-install-single-launch/
├── spec.md
├── plan.md
├── tasks.md
├── acceptance.md
└── checklists/requirements.md
```

### Source Code (repository root)

| 路径 | 创建/修改/删除 | 责任与影响 |
|---|---|---|
| `apps/screenpipe-app-tauri/scripts/install-local-macos.ts` | 修改 | 进程状态判定、进程枚举、兜底条件、同进程帧连续性 |
| `apps/screenpipe-app-tauri/scripts/install-local-macos.test.ts` | 修改 | 决策真值、ps 解析、真实 helper 子进程和慢启动场景 |
| `apps/screenpipe-app-tauri/src-tauri/src/process_exit.rs` | 修改 | helper 超时取消、诊断行、时序测试；两调用方自动继承 |
| `docs/macos-dev-builds.md` | 修改 | 第 5、6 步说明兜底与失败语义 |

## Implementation & Dependencies

1. **`install-local-macos.ts` 进程判定（FR-001/003）**
   - 新增 `ProcessStamp = { state: "running"; value: string } | { state: "exited" }` 与纯函数 `classifyProcessStamp(result)`：`exit 0 + 非空 stdout` 为运行中；`exit 1 + 空 stdout + 空 stderr` 为已退出；其余抛出错误。`processStamp(pid)` 变薄包装。
   - 新增纯函数 `parseRunningProcesses(text)` 解析 `ps -ax -o pid=,uid=,comm=,args=`；`runningCopies(text, executable)` 过滤当前 uid，`app` 匹配 args 首项等于可执行路径（实测 `ps -ax` 的 `comm` 会截断到 16 字符，exec 后的 helper 与手动启动实例都以 args 首项出现在表中），`handoff` 匹配 `comm === "/bin/sh"` 且参数含独立 token `screenpipe-updater-relaunch-helper`。枚举失败抛出，不返回“未运行”。
   - `shouldRelaunchThroughLaunchServices` 改为 `{ oldExited, listener, appRunning, handoffRunning }`，仅四项全部满足时返回 true；调用点在 `oldExited && listener === undefined` 时才枚举进程，`relaunched` 保证最多一次。
2. **帧连续性（FR-004）**：轮询记录 `countedPid`；新 PID 首次观测只记录计数，只有同一 PID 的计数增长才允许 `verifyOwner` 通过并结束。不同进程的计数不拼接。
3. **共用 helper（FR-002）**：轮询 100 次（约 5 秒）后再次 `kill -0`；仍存活则向 `${SCREENPIPE_DATA_DIR:-$HOME/.screenpipe}/update-install.log` 追加一行 `relaunch_cancelled: previous process <pid> still running; replacement not started` 并以 75 退出，不执行 `exec`。正常退出路径仍 `sleep settle` 后 `exec "$@"`；参数保持逐项传递。
4. **调用方核对（FR-005）**：`manual_handoff::reopen` 与 `try_app_relaunch_with_home` 签名不变；前者排空后立即退出，后者在 `force_process_exit` 前返回，正常均远快于 5 秒。超时取消意味着旧进程卡死时更新失败但不再叠加实例，日志可查。
5. **文档**：更新 `docs/macos-dev-builds.md` 安装替换第 5、6 步，说明唯一启动责任与失败语义。

依赖顺序：1 与 3 可并行；2 依赖 1 的类型；4 是核对项；5 在实现稳定后。

## Migration & Recovery

无数据或设置迁移。安装失败仍保留 `/Applications/.screenpipe-local-install.*` 备份、`install.json` 阶段和错误输出；不强杀、不自动回滚、不清 TCC。helper 取消发生在旧进程仍存活时，旧实例继续运行并保留录制；用户可正常退出后重试。旧 helper（本次改动前安装的 App）仍会超时后 exec，第 1 项保证安装脚本不会在该窗口叠加启动；新 helper 生效后由第 3 项硬保证。

## Validation Plan

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期结果 | 证据位置 |
|---|---|---|---|---|
| FR-001/003、SC-001/003 | `bun test scripts/install-local-macos.test.ts` | 纯解析/决策 fixture + 真实 `ps` 与临时子进程 | 决策四项真值、解析失败抛出、真实 helper token 与慢启动未误判 | acceptance.md |
| FR-002、SC-002 | `bun run test:tauri process_exit::tests` | 真实 `/bin/sh` helper，临时 `SCREENPIPE_DATA_DIR` | 旧进程存活超时：退出码 75、未执行目标、日志含取消行；原参数测试仍通过 | acceptance.md |
| FR-004/005、SC-003 | 同上 Bun 测试 + `bun node_modules/typescript/bin/tsc --noEmit ...` | 现有签名/环境/版本/交换用例 | 既有用例全绿；跨 PID 计数不通过 | acceptance.md |
| 真实安装 | not-run | 当前 App 正健康采集 | 本轮不重装、不重启 | acceptance.md 记录原因 |

## Complexity Tracking

无新增复杂度：没有新协议、服务或持久全局状态；只把启动责任收归一处并让检查失败显式化。