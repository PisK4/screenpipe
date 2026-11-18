# Feature Specification: macOS 安装交接单次启动

**Feature Branch**: `fix/macos-install-single-launch`
**Created**: 2026-11-18
**Status**: Implemented（证据见 [acceptance.md](acceptance.md)）
**Input**: 用户要求适当调整重建安装脚本，防止同时打开两个 App。

## Baseline & Scope

- **代码基线**：`9bd43b6d5d86c74d7fad4e824b6722838153dfda`（Master-2）。独立 worktree 开始时干净；主 checkout 的视觉指南和 Provider 计划改动不属于本轮。
- **所属阶段**：本地全开放版的开发安装可靠性。
- **覆盖模块**：`apps/screenpipe-app-tauri/scripts/install-local-macos.ts` 及测试、`src-tauri/src/process_exit.rs` 中共用 macOS 更新交接 helper、`docs/macos-dev-builds.md`。
- **来源与前序规格**：本次用户反馈；基线中的安装、manual_handoff 和 updater 调用链。独立于 001 Provider 与 002 AX 规格。
- **已确认决定**：加固现有交接，保留主动排空、验签、单实例和持久化保护。用隔离测试验证本轮改动。
- **待定事项**：无。代码检查显示 installer 和 helper 有竞争启动路径；本次系统诊断仅证明旧进程的授权请求残留，没有证明两个 App 曾同时录制。
- **非目标**：不重启当前 App 或 replayd，不重装、不改 TCC 或采集算法、不扫描系统授权日志作为安装门禁、不清数据、不引入 daemon、不提交或发布。不是对所有外部手动启动竞争的全局禁止。

## User Scenarios & Testing

### User Story 1 - 本地更新只启动一个替代实例 (Priority: P1)

用户更新正在录制的已安装 App 时，旧实例完成排空和退出，交接只启动一次；启动较慢不能被安装脚本误判为失败并再开一次。

**Why this priority**：减少安装引起的额外进程和权限初始化，保持录制数据的交接边界。
**Independent Test**：隔离模拟旧实例、延迟 helper、新实例和启动器，记录实际启动调用次数；不碰当前录制。

**Acceptance Scenarios**：

1. **Given** 旧实例已退出且 helper 正等待系统释放采集资源，**When** 安装脚本轮询，**Then** 不调用第二个启动器。
2. **Given** 新进程已存在但还未监听服务端口，**When** 安装脚本轮询，**Then** 继续等它就绪，不重复启动。
3. **Given** 旧实例已退出、原 helper 已结束且没有新进程，**When** 安装脚本检查，**Then** 允许一次系统启动兜底，之后不重复兜底。
4. **Given** 旧进程在 helper 等待上限后仍存活，**When** 等待结束，**Then** helper 失败退出、不执行新包，并留下诊断。
5. **Given** 进程检查失败或结果不完整，**When** 决定是否兜底，**Then** 报错并保留状态，不将未知解释成进程退出。

### Edge Cases

- helper 从 shell 变成新 App，PID 不变；这一过渡不能误判为空。
- 重复轮询、重复 reopen、慢启动、旧进程仍存活、PID 复用。
- 新实例在验证中再次重启；不同进程的帧计数不能拼接成连续写入。
- 路径、参数含空格或 shell 特殊字符；保留逐参数传递。
- 进程枚举失败、空输出或格式异常，不允许启动。

## Requirements

### Functional Requirements

- **FR-001**：仅当确认旧实例退出、交接 helper 已结束且新实例尚未运行，安装脚本才可进行一次启动兜底；端口未监听不是未启动的证据。
- **FR-002**：共用交接 helper 等待旧进程超过上限后必须失败、不启动新版，并输出明确诊断。保留正常退出后的资源释放等待。
- **FR-003**：进程检查失败必须显式报错；不可作为进程不存在的证据。
- **FR-004**：保留安装锁、签名和身份核对、主动排空、单实例与单 writer 保护、原数据目录及健康新持久帧增长验收；连续增长必须属于同一进程。
- **FR-005**：兼容当前已安装的旧 helper，不要求先替换运行包才能使用加固后的安装脚本；失败保留备份和阶段，不强杀、不自动回滚。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 本地安装兜底 | 旧 PID stamp 改变且 3030 空即 open；helper 正常等待时也满足 | 检查真实进程和 helper，再决定唯一一次兜底 | 保留旧包主动交接协议及系统启动兜底 |
| 共用更新 helper | 最多轮询约 5 秒后无条件继续 exec | 未退出则取消启动并留诊断 | updater 与 manual_handoff 均适用；参数原样传递 |
| 安装验收 | 候选身份、端口、原库和帧计数 | 连续帧按进程身份核对 | 不增加数据迁移或新权限 |

### Migration & Recovery Boundaries

- **保留与迁移**：无数据或设置迁移；不改已有安装 receipt，不将历史未验证状态改成通过。
- **恢复要求**：继续保留旧包和失败阶段；错误包含检查失败或超时原因。不能通过反复重启绕过失败。
- **数据保护**：不得删除或改写已执行 migration，不移动或清空用户数据。
- **安全边界**：OS 权限、暂停、过滤、PII、认证与真实完整性保护均保留。

## Success Criteria

### Measurable Outcomes

- **SC-001**：正常交接、helper 等待和慢启动三个场景，安装脚本额外启动次数均为 0；原启动失败后兜底次数最多 1（FR-001）。
- **SC-002**：旧进程超时未退出时，新实例执行次数为 0，失败可诊断（FR-002）。
- **SC-003**：检查错误不能触发启动；现有验签、环境、版本、原子交换与录制就绪测试保持通过，跨进程计数不能伪造成功（FR-003/004/005）。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md`，包含精确命令、结果和限制。
- **对应关系**：FR-001/003 → 安装决策与进程 fixture；FR-002 → 真实 helper 子进程；FR-004/005 → 既有回归与调用方核对。
- **环境要求**：macOS 上隔离子进程验证启动时序，Bun 检查脚本，官方 native 队列测试 Rust 调用边界。不把 fixture 当作真实签名安装或录制验收。
- **完成条件**：适用检查通过并记录版本；failed、blocked、not-run 必须明确保留。

## Assumptions

- 手动从外部启动另一份 App 仍由已有原生单实例保护处理，本轮只消除安装链自身制造的额外启动。
- 旧 helper 的稳定命令标记和标准可执行路径可以用作禁止兜底的证据，不能用来授权终止进程或跳过最终签名身份验证。
- 已恢复的授权弹窗另有本地诊断；这次修复不能据此宣称彻底解决所有系统授权残留。
