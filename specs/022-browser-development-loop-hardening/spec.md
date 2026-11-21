<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Feature Specification: 浏览器开发循环加固

**Feature Branch**: `fix/browser-mock-feedback-followup`（分支名与规格目录名独立）
**Created**: 2026-11-20
**Status**: 已实施；验证结果与未覆盖项见 [acceptance.md](acceptance.md)。
**Input**: 用户提供 SDD 001、008 实施中的 Browser Mock 反馈，先要求“开始修补 sdd 方案”，后以 `/speckit-implement` 授权实施本规格。提交、合并、推送、安装或发布不在授权内。

## Baseline & Scope

- **代码基线**：`042e4a9e9a663e1f880f6506ebb87485a9d9ba59`，本轮核对的 `Master-2`。使用独立 `screenpipe-worktrees/browser-mock-feedback-followup`；主 checkout 的 001 在途规格和未跟踪 fixture 不纳入输入。实施前重新核对最新集成基线。
- **所属阶段**：工程流程；是已交付 [SDD 006](../006-development-feedback-loop/spec.md) 的后续加固，不改写其历史验收或完成状态。
- **覆盖模块**：`apps/screenpipe-app-tauri/scripts/dev-web.ts`、`lib/dev/browser-engine-mock.ts`、`lib/dev/browser-tauri-mock.ts`、对应窄测试和 App README。
- **来源**：两份用户交接、[前期复核](../../docs/superpowers/plans/2026-11-20-browser-mock-feedback-followup.md)、006 的状态/恢复合同及本轮 [反馈处置矩阵](acceptance.md#反馈处置矩阵)。历史测试和本轮规划检查分别登记，不把复现失败记成修复通过。
- **已确认决定**：本轮只处理四类已确认缺陷：页面端口固定、Connections 合成数据不满足生产消费合同、`none` 沿用旧选择、初始化未完成便卸载导致迟到写入。复用现有开发循环和消费者；保留 mock/live/packaged 的边界。
- **待定事项**：无阻塞本规格的产品决策。001 正式 fixture 未共同交付只阻塞 006 T009；008 本地化修正和原生焦点验收不作为本规格开工前置。
- **非目标**：不实施 001 产品功能，不绑定其未交付 fixture；不修改 008 分支的组件、不补做其中文或原生验收；不关闭 Next 浮标、不新增 Workflows 外观入口、诊断接口、通用 Mock 框架、网络 ledger 或 HMR benchmark；不修改 Tauri 命令/绑定、引擎/Provider、录制、数据库、认证、权限、构建队列或用户数据。其他反馈逐项保留归属，不因未纳入而消失。

## User Scenarios & Testing

### User Story 1 - 多个工作切片能独立启动预览（Priority: P1）

开发者或 Agent 在另一 WorkTree 已有页面服务时，能为当前切片明确选择页面端口，不手动绕过启动脚本，也不终止其他服务。

**Why this priority**：固定端口直接阻断并行开发，绕过脚本容易遗漏本地化准备和模式设置。
**Independent Test**：默认启动仍使用 1420；另指定空闲端口时输出 URL 与实际页面服务一致，原服务继续运行；引擎 API 地址不受页面端口影响。

**Acceptance Scenarios**:

1. **Given** 未指定页面端口，**When** 运行任一 browser dev 入口，**Then** 默认页面端口仍为 1420，API 默认仍为 3030。
2. **Given** 1420 已占用且另一端口空闲，**When** 明确指定该端口启动，**Then** 预览可访问，打印 URL 正确，不改变或终止其他 WorkTree 服务。
3. **Given** 页面端口无效或所选端口已占用，**When** 启动，**Then** 非零退出且清楚指出错误，不静默换端口，不创建对外监听。

### User Story 2 - 合成连接卡片可以进入真实详情（Priority: P1）

开发者用合成 Connections 数据检查布局与交互，不应因替身缺字段而绕过 Linear 或 Slack。

**Why this priority**：缺字段让测试环境自身崩溃，掩盖产品页面的实际状态。
**Independent Test**：默认合成目录中 Linear、Slack 分别打开详情，无缺字段异常；其他合成条目也满足同一合同，empty 仍为空目录。

**Acceptance Scenarios**:

1. **Given** ready 合成目录，**When** 打开 Linear，**Then** MCP 详情能消费其字段和状态，保留手动凭据字段的真实形状，但不执行真实授权。
2. **Given** 同一目录，**When** 打开 Slack，**Then** OAuth/实例和凭据消费路径不因字段缺失崩溃；不会伪造真实授权成功。
3. **Given** empty 场景或非 mock 构建，**When** 读取连接目录，**Then** empty 仍无条目，真实目录不会被本轮合成数据替换。

### User Story 3 - 场景既隔离旧状态又可靠归还存储（Priority: P1）

开发者复用自己的测试浏览器上下文、刷新或提前离开页面时，当前场景不应受上一次选择污染，离开后的异步工作也不能再次改写存储。

**Why this priority**：这关系到场景可重复性及已有测试数据的完整性，不可通过清空整个 origin 回避。
**Independent Test**：预置精确键和无关键后进入 `none`、有效场景，交错执行初始化/普通卸载/BFCache；活动场景正确、退出后原值或缺失状态保持，旧异步工作不再写入。

**Acceptance Scenarios**:

1. **Given** 已有 active-preset 和无关键，**When** 启用 `none`，**Then** 场景内选择为未指定，普通卸载恢复原选择；无关键始终不变。
2. **Given** 原选择缺失，**When** 启用并退出 `none`，**Then** 退出后该键仍缺失，不生成空字符串等替代值。
3. **Given** 有效场景的摘要初始化尚未完成，**When** 普通卸载或显式恢复先发生，**Then** 初始化完成后也不再占用摘要键，不覆盖卸载后其他所有者写入的值。
4. **Given** 相同的待完成初始化，**When** 页面进入 BFCache，**Then** 保留该文档的场景及初始化，最终普通卸载才恢复。
5. **Given** 读取、写入或删除失败，**When** 安装场景，**Then** 不继续改写该键、不取得恢复所有权，保留内存预览并提示降级；没有安全保存且成功占用的键不执行恢复写入/删除。已成功占用的键在恢复时若存储再次失败，明确报告恢复未完成，不承诺原值已恢复、不清空或改写无关键。

### Edge Cases

- 页面端口缺省、边界 1/65535、空值、非十进制整数、0、负数、超上限；页面端口与 API 端口各自设置。
- 两个 WorkTree 同时运行，或所选页面端口已经被未知进程占用；不自动杀进程或探测并接管服务。
- ready/empty/backend-error 保持既有语义；连接卡片与 Workflows 分享入口复用同一目录数据。
- `none` 进入前选择有效、失效或缺失；有无无关键；读取失败但写入可用；删除失败。
- 普通 `pagehide` 或 `restore()` 早于、晚于初始化；重复恢复；`pagehide.persisted=true` 后初始化继续、再普通卸载。
- 同文档导航/HMR 不重复安装；完整刷新重建；浏览器异常退出不承诺恢复。同一 origin 的标签页共享存储，并行场景用独立页面端口，不增加跨标签协调。

## Requirements

### Functional Requirements

- **FR-001**：`dev:web` 与 `dev:web:live` 支持独立的 `SCREENPIPE_WEB_PORT`，缺省 1420。仅接受十进制整数 1–65535；显式空值和非法值在本地化准备及服务启动前报错。打印 URL 与实际 Next 启动参数使用同一解析值，保持 `127.0.0.1` 绑定。端口占用时非零退出，不静默跳号或终止任何其他进程。`SCREENPIPE_WEB_API_PORT` 默认 3030，语义、传递与原生 Tauri `devUrl` 不变。
- **FR-002**：默认 `/connections` 四条合成数据满足现有 `IntegrationInfo` 必填字段合同，并按生产连接定义表达字段/OAuth/实例能力；保留合成 connected/MCP 状态和 empty 场景。分别回归 Linear 的详情字段读取和 Slack 的凭据筛选/详情路径；不通过放宽生产消费者的必填合同掩盖错误。
- **FR-003**：`none` 应临时使精确 active-preset 键处于缺失状态，即使已有旧值；普通卸载恢复原值或原缺失状态。其他场景的精确选择、摘要键和无关键保护不变。
- **FR-004**：普通卸载或显式 `restore(false)` 使当前场景存储生命周期结束；已经开始但尚未完成的初始化在结束后不得再写任何存储键。恢复幂等。BFCache 的 `persisted=true` 不结束生命周期，不阻止保留文档继续初始化；最终普通卸载仍按原状态恢复。
- **FR-005**：保留 006 T022 的安全顺序：只有原状态读取成功、场景写入或删除成功的键才取得恢复所有权；任何一步失败都不能在后续误删/覆盖原值。只触及精确拥有的键，存储不可用时保留内存预览和降级提示。不改变同文档状态、事件合同、显式 sessionId、取消/重试或 mock/live/packaged 门控。
- **FR-006**：开发说明记录页面/API 端口区别、连接 fixture 来源、`none`/提前卸载恢复和正确的验证入口。验收分别记录合同、浏览器、网络和原生证明范围；未运行路径保持 not-run，不能将页面 fetch/XHR 空记录外推为全链路零请求，不能将工具观察间隔用作 HMR 延迟或效率倍率。

### Current & Target Contract

路径相对于 `apps/screenpipe-app-tauri/`；行号固定本规格基线。

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| browser dev 页面端口 | `scripts/dev-web.ts:17,32,36`：API 可选，页面固定 1420 | 独立页面端口，URL/启动参数一致，非法/占用显式失败 | 默认不变、loopback、API 和原生 dev 不变 |
| 连接目录 fixture | `lib/dev/browser-engine-mock.ts:263–274` 缺 fields 等；`connections-section.tsx:2575–2584,4242` 和 `connection-credentials.ts:15–20` 需要完整字段 | 完整合成输入，两个详情分支分别覆盖 | 生产合同不改，不触发真实连接或第三方服务 |
| none 的选择键 | `browser-tauri-mock.ts:575–588,654–658` 跳过 null；旧选择保留 | 场景内暂时缺失，离开恢复 | 精确键、缺失与空字符串不同、无关键不动 |
| 初始化/恢复生命周期 | `browser-tauri-mock.ts:617–671` 在动态导入后写摘要，没有普通恢复后的关闭状态 | 结束后没有迟到写入，BFCache 继续 | 读/写/删失败保护及已交付会话语义不退化 |

### Migration & Recovery Boundaries

- **保留与迁移**：无产品设置、数据库、凭据或文件迁移；不导入其他 WorkTree 的 WIP。新增页面端口是 opt-in，既有命令默认不变。
- **恢复要求**：只归还成功占用的 active-preset/精确日期摘要键。安全读取和成功改写之后才取得所有权；普通卸载结束所有后续写入，BFCache 保留文档，重复恢复不影响新所有者。失败时提示，不清空 origin，不承诺异常浏览器退出后的恢复。
- **数据保护**：所有测试使用合成输入和独立上下文，不移动、覆盖或清空用户设置、历史、Pi auth、录制或他人代码；不删除或改写已执行 migration。
- **安全边界**：无真实 engine/Provider/第三方授权或录制调用；本地认证、OS 授权、暂停/过滤、单 writer 和真实磁盘完整性保护不变。

### Key Entities

- **页面启动参数**：受校验的页面端口、同源 URL、Next 命令；与 engine API 端口独立。
- **合成 IntegrationInfo**：四个虚构连接条目及其字段/OAuth/实例能力，不是 AI Provider 的 `AIConnection`。
- **场景存储租期**：精确键的原值/缺失状态、成功占用状态、普通结束或 BFCache 保留状态；不是新增产品持久化模型。

## Success Criteria

- **SC-001**：两个独立工作切片能在明确不同的空闲页面端口运行；默认地址保持，输出 URL 可访问，非法/占用端口不误连、不接管其他服务。（FR-001）
- **SC-002**：四条合成连接均满足字段合同；Linear 和 Slack 分别可打开实际详情而无缺字段崩溃，空目录仍为空；不执行真实授权。（FR-002）
- **SC-003**：旧值/缺失、普通早卸载/BFCache、读写删除失败和重复恢复矩阵全部符合预期，无关键和原值无意外改变，结束后迟到写入为 0。（FR-003–FR-005）
- **SC-004**：006 已交付的受影响合同回归继续通过，说明与本轮结果一致；合同、浏览器与未覆盖平台分别列出，001/008/原生待办没有被本规格错误关闭。（FR-005–FR-006）

## Acceptance Evidence

- **记录**：[acceptance.md](acceptance.md) 分开记录基线复现、方案自检和修复后结果；验证入口见 [plan.md](plan.md)。
- **映射**：SC-001 → A-PORT；SC-002 → A-CONNECTIONS；SC-003 → A-STORAGE；SC-004 → A-REGRESSION / A-CLOSE。A-DOC 仅记录本轮方案自检。
- **环境**：合同测试使用现有前端依赖和合成输入，浏览器只访问自己的 Mock 页面端口。jsdom 不代表真实浏览器；Chromium 不代表 Tauri/WebKit、真实 Provider、OS 授权或录制。
- **完成条件**：修复后适用检查实际通过，记录版本/相关 diff、命令、匹配数、退出状态、浏览器证据及未覆盖项。任务勾选、checklist 或 analyze 通过不能替代实际证据。

## Assumptions

- 006 `f8629ab97` 已在本基线；其历史修复保留。008 末端 `a68789d344f585a020ad6280a8c958f6d524cce6` 与主题修复 `3772fcaf0` 尚未在集成基线，不重复实现或借用其验收关闭本规格。
- 对应 Rust 定义和前端消费者在本基线要求 `fields`；若生产合同变化，重新核对 fixture 与消费者，而不是假定基线行号一直有效。
- 实施授权、提交授权及后续原生验收分开处理；本轮只授权 022 实施与对应验收。
