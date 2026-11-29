# Feature Specification: Composio 脱离 Screenpipe 产品账户

**Feature Branch**: `fix/cloud-account-retirement-audit`

**Created / Updated**: 2026-11-29

**Status**: 已实现本地客户端合同；真实 consumer OAuth/MCP 验收 blocked

**Input**: 用户要求确认 Composio 授权阻断、完整评估同类清退遗漏，并在存在 bug 时修复。

## Baseline & Scope

- **代码基线**：`ee4c766b3b37615989be8ef42a0ecc715906716a`；红测在修改前运行并保留，当前工作区已有产品修复。
- **阶段**：本地全开放版；不是删除第三方账户或内置 AI。
- **模块**：Composio 卡片/helper、首启/安装后入口、Connections、Pipe 连接视图、Pi/ACP、通用 MCP 配置/SecretStore。
- **来源**：本轮用户要求；`docs/fork-audit/README.md` §3.6；034 暂留 relay 的历史结论；[本轮审计](../../docs/fork-audit/cloud-account-retirement-2026-11-29.md)。
- **决定**：使用用户自己的 Composio consumer MCP；不要求 Screenpipe 产品 token；旧 relay 与 consumer project 不做无感迁移。
- **相邻有界修复**：工作流助手、Pipe 模型/候选、桌面和 CLI 产品登录见 [related-fixes.md](related-fixes.md)，不以本规格的 Composio 验收代替其独立检查。
- **非目标**：重写更新/发布/商店基础设施、新增托管服务、批量撤销第三方授权、批改既有 Pipe，或放宽 MCP/recorder 安全边界。U03/U06/U07/U08 分别保留。

## User Scenarios & Testing

### Story 1：新装用户连接自己的 Composio（P1）

用户无 Screenpipe 产品账户，在 Composio 授权第三方应用，将 consumer key 输入本地客户端，通过本地 MCP 探测和保存后供 Agent 使用。

1. Given 空账户/空 MCP，When 打开五张卡中任一张，Then 有 consumer 配置入口，不要求产品登录。
2. Given consumer key，When 用户明确 Connect，Then 先探测准确 endpoint/header，成功后保存到本地 MCP/SecretStore，不在探测前持久化。
3. Given 探测或保存失败，Then 显示脱敏且可区分的错误，不声称成功、不回退旧 relay，可以重试。
4. Given 重新打开，Then 从本地 MCP 重建“已配置”状态，不从 `settings.user.token` 还原第三方授权。真实进程重启另需验收。

### Story 2：视图与实际授权一致（P1）

1. consumer MCP 存在，不等于五个应用均已授权；无法验证时保持未知。
2. Pi/ACP 提供实际 `mcp_server_id`、`authorization_status: "unknown"` 和工具验证指引；连接请求返回 `needs_verification`，不虚报 connected。
3. 新 Pipe 选择实际 `mcp:<server-id>`；未连接 Composio 应用不再作为裸 toolkit 选项。既有任务不自动改权限。
4. 原生 Docs/Zoom 已连接时保持原生权威。
5. 首启 Gmail 配置不阻断本地任务或原有日历 OAuth；consumer 已配置也不自动安装/启用邮件任务（远端源可能自带 enabled=true）。

### Story 3：保留旧连接并明确重连（P1）

1. 旧 relay/token 不构成 consumer 授权，也不触发新的官方 status/authorize 请求。
2. 用户新建 consumer 配置时明示 project 不同、需重新授权；保留旧 relay，默认新 id 为 `composio-consumer`，冲突则生成新 id。
3. 更新已有 consumer 使用其实际 id；不覆盖同名的其他 MCP，不自动 DELETE 旧配置/secret。
4. 删除旧条目使用现有 Custom MCP 管理；删除本地配置不等于撤销 Composio 云端授权。本切片不新增“替换旧 relay”事务。
5. 旧 Pipe 裸 id 提示用户在任务中明确选择实际 `mcp:<id>`，不自动改既有权限。

### Edge Cases

空白 key、误用 developer key、401/403、网络/JSON/探测/保存失败、空工具数组、部分授权、consumer 轮换、旧 id 冲突、disabled consumer、原生 Docs 并存、旧 connected 缓存。多账号、真实密钥失效/撤销、SecretStore 故障与进程重启为额外运行验收，不以 fixture 冒充。

## Requirements

- **FR-001**：当前产品构建不要求 Screenpipe 账户/token 完成新配置；不复活产品登录。
- **FR-002**：consumer endpoint 为 `https://connect.composio.dev/mcp`，header 为 `x-consumer-api-key`。`ck_` 与 developer `ak_` 不混用；不增加匿名 relay 或内嵌 secret。
- **FR-003**：复用本地 `GET /mcp-servers`、`POST /mcp-servers/test`、`PUT /mcp-servers/:id` 与 SecretStore。key 不写 settings.user、公开配置、日志或 query；探测/保存分别检查成功。
- **FR-004**：“MCP 已配置”和“各应用授权已验证”分开。未知不生成五个 connected=true；保留第三方 OAuth 和工具权限。
- **FR-005**：Connections/Pipe/Pi/ACP 使用同一 consumer endpoint 与实际 id；新 Pipe 使用 `mcp:`，原生连接权限/来源不变。
- **FR-006**：不隐式请求旧 `/api/composio/status|authorize|mcp`；不自动清旧 relay、secret 或第三方授权。既有用户自定义 MCP 的通用工具调用不在本切片禁止范围内。
- **FR-007**：格式错误、探测失败、保存失败与状态未知可区分；错误脱敏；重试不伪报成功。
- **FR-008**：核心文档与索引同步；实现、mock 通过、真实运行 blocked 分开记录。

### Current Contract

| 面 | 实现与兼容 |
|---|---|
| 卡片 | consumer key 输入、显式探测/保存，恢复仅为 configured |
| MCP | consumer URL + secret header，复用本地通用结构 |
| 状态 | 未验证 per-app 授权；不用旧 token/status 缓存 |
| Agent | unknown + 实际 server id + `sp_mcp_list_tools` / `sp_mcp_call` 指引 |
| Pipe | 新选项为 `mcp:<id>`；旧裸 id 提示手动调整，不批量迁移 |
| 升级 | 保留旧 relay/project/secret；另建 consumer 并重新授权 |

### Migration & Recovery

不触碰数据库、录制或已执行 migration。探测失败零 PUT；保存失败不显示成功，但通用 MCP 后端的配置/secret 写入不是事务，失败可能留下不完整配置，不能承诺原子回滚。可在 Custom MCP 检查、更新或移除；不自动删除旧 relay，也不因为回退代码重新授权官方网络请求。

## Success Criteria

- **SC-001**：真实组件测试覆盖空账户五卡及实际 helper 探测/保存，不只删登录文案。
- **SC-002**：本地 API 断言精确 endpoint/header、探测失败零 PUT、保存失败不成功、零隐式旧 relay；SecretStore 实际落盘仍需原生运行验证。
- **SC-003**：Pi/ACP/Pipe 验证实际 server id、未知状态、native Docs 权威及 `mcp:` 选择键；不把 picker 单测当完整运行 allowlist 验收。
- **SC-004**：旧配置保留、不覆盖其他条目、失败零自动 DELETE 有测试；删除/撤权仍用原有明确操作。
- **SC-005**：安全测试账户在应用内完成真实连接、重启、只读工具调用、撤销后明确失败。无安全测试账户时标 blocked，不索取聊天 key、不使用真实用户凭据代验。

## Acceptance Evidence

见 [acceptance.md](acceptance.md)。基线红测保留；本地合同已有通过记录。真实 OAuth/MCP、原生 SecretStore 和跨平台验收不能由 mock 推导。

## Assumptions

2026-11-29 查阅的官方文档确认 consumer endpoint/header，来源留在审计报告；本客户端没有用真实 key 验证服务端行为。consumer/developer project 不共享旧授权；当前实现没有可靠逐 toolkit 授权查询，因此保持未知态。
