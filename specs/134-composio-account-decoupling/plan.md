# Composio 账户解耦 Implementation Plan

> **For agentic workers:** 按 AGENTS.md / docs/sdd.md 和本目录 tasks.md 执行。实现已开始，不再等待执行方式选择；本文件同步实际接口和验收边界。

**Goal:** 保留 Composio 与第三方 OAuth，无 Screenpipe 产品账户也能配置自己的 consumer MCP。

**Architecture:** 复用本地 MCP 探测、配置、SecretStore 与工具调用。卡片、首启、Pipe、Pi/ACP 不以旧产品 token 或 relay URL 判断授权。新 consumer 与旧 relay 并存，不新增自动迁移/删除事务。

**Tech Stack:** React / TypeScript / Vitest 1.6.1、既有 Rust MCP/SecretStore；无新依赖。

**Spec:** [spec.md](spec.md)；相邻独立修复见 [related-fixes.md](related-fixes.md)。

## Global Constraints

- Screenpipe 产品账户退役；第三方 OAuth、OS 权限、本地 API auth、PII 与工具确认保留。
- 准确 consumer endpoint `https://connect.composio.dev/mcp` / header `x-consumer-api-key`；不内嵌 developer secret、不自动回退 relay。
- 不动 recorder/数据库、不删旧 secret、不批量改已有 Pipe。
- 先探测再 PUT，错误脱敏；本地配置不等于逐应用已授权。
- 所有当前构建一致，不只隐藏 LOCAL_EDITION 入口。
- 每个任务独立检查并按 AGENTS.md 提交到隔离分支；不 push、合并或安装。此前未即时提交的任务在收尾分片补交，明确记录流程偏差。
- `src-tauri` 仅用项目官方 test/build 包装，不裸 Cargo 回退。

## Review Focus

1. 空账户五卡有真实配置出口，未知授权不合成 connected=true（T1/T2/T3）。
2. 旧 relay、secret 和同名自定义 MCP 不被覆盖/删除（T1/T4）。
3. 探测或保存失败不伪成功；安全错误按阶段区分（T1/T2）。
4. 新 Pipe 选实际 `mcp:<id>`，native Docs 不被抢占，旧 Pipe 不批改（T3/T4）。
5. 首启邮件未知不阻断本地/日历流程，也不自动启用邮件任务（T2）。

## T1：本地 consumer 合同

**Files:** `apps/screenpipe-app-tauri/lib/composio.ts`、`lib/composio.test.ts`。

**Interfaces:**
- 消费 `localFetch`、`GET /mcp-servers`、`POST /mcp-servers/test`、`PUT /mcp-servers/:id`。
- 产出 `COMPOSIO_CONSUMER_MCP_URL`、`COMPOSIO_CONSUMER_KEY_HEADER`、`COMPOSIO_SETUP_URL`、`isComposioConsumerServer(server)`、`fetchComposioServer(): Promise<ComposioServer | null>`、`connectComposioConsumer(input: string): Promise<string>`。
- 返回实际保存 id；只有已知固定消息的 `ComposioRequestError` 可直接展示，不回显后端 body。

1. 真实 helper 红测空/developer key、精确 URL/header、list/probe/save 失败、冲突、旧配置保留。
2. `./node_modules/.bin/vitest run lib/composio.test.ts`：原实现 11 红。
3. 先读列表、探测，再按实际 id PUT；旧 relay 另留，新 id 冲突使用 UUID。
4. 同命令 11 绿；无新 secret 库或官方请求。

## T2：卡片与实际入口

**Files:** `components/settings/composio-card.tsx` 及测试、`components/onboarding/setup-connections.tsx`、`components/first-run/next-steps.tsx`、`components/post-install-connections-modal.tsx` 及对应测试、onboarding page/final-setup 测试。

**Interfaces:** 保留 `ComposioCard({ toolkit, initialConnected?, onChanged? })`；initialConnected 不是授权依据，onChanged 不生成 true。首启使用同一真实卡片。删除旧 relay 导出并同步所有生产调用方，不补假兼容 stub。

1. 五张空账户卡和真实 helper 交互先红；probe/save 失败不成功。
2. 实现 key 输入、显式 Connect、configured/unknown/错误分离；保留隐私与 IMAP 提示。
3. 先探测再保存、成功清空 key；格式/probe/save 使用固定安全错误。
4. 首启 Gmail 只展开配置；日历 OAuth 保留。首次运行不因 Gmail 阻断其他动作，Gmail 未验证时完全不安装/启用邮件任务，防远端源 enabled=true 的安装竞态。
5. 安装后旧裸 id 显示需用户选实际 `mcp:<id>`，只导航、不改任务权限。
6. 对应组件测试与 `./node_modules/.bin/tsc --noEmit` 通过；记录 mock 不是 live OAuth。

## T3：Connections / Pipe / Pi / ACP

**Files:** `connections-section.tsx`、`pipes-section.tsx`、`lib/pipe-connections.ts` 及测试、`src-tauri/assets/extensions/connection-gate.ts` 及测试、`crates/screenpipe-core/assets/acp/screenpipe-tools.mjs` 及 App 下测试。

**Interfaces:** 使用实际 server.id / `mcp:<id>`；资产保持现有发布路径，不新建 runtime 包。

1. 红测准确 consumer、disabled/旧 relay 不误识别、unknown、native 权威。
2. 删除 Connections/Pipe 的产品 token status；不继承 previous Gmail connected。
3. 新 Pipe 不列未连接 Composio 裸 id；通用 MCP 保留实际键。
4. Pi/ACP 合成 `authorization_status: "unknown"`、`connected: false` 与实际 id；connect_app 返回 needs_verification，仍保留工具确认。
5. 对应三个测试文件绿；Node syntax check 通过。不把 picker 单测扩称真实 Pipe allowlist 端到端通过。

## T4：旧配置与恢复

**Files:** T1/T2 测试与现有 Custom MCP 管理路径，无新删除逻辑。

1. 测试旧 relay 与同名自定义 MCP 保留、旧 token 无自动网络、probe 失败零 PUT、零自动 DELETE。
2. 卡片说明 project 不同、需重新授权；新 consumer 与旧 relay 并存。
3. 用户使用原有 Custom MCP 更新/删除，不新增隐式替换；本地删除不代表第三方撤权。
4. 保存失败可重试但不承诺后端原子回滚；真实 SecretStore 故障另列未验收。

## T5：验证与文档

**Files:** `docs/features/composio.md`、`data-connector.md`、两个索引、审计报告、本目录规格/验收。

1. 保存基线红测，不改写为通过；普通 regression 和 live evidence 分开。
2. 联合运行 helper/Card/Pipe/Pi/ACP/首启测试，完整前端 tsc；记录精确命令。
3. Browser Mock 检查空账户 Gmail 卡，不填真实 key、不访问真实账户。
4. 更新当前文档，034 与 batch-04 保留为历史证据。
5. 安全测试账户未提供时 SC-005 blocked，不自动读取用户 SecretStore/现有凭据。
6. advisor 完成前复核、diff --check、文档链接检查；报告未测和剩余 U03/U06/U07/U08。

## Self-review

FR-001/002/003 → T1/T2；FR-004/005 → T2/T3；FR-006/007 → T1/T2/T4；FR-008 → T5。没有增加服务端、依赖、后台 secret 清理或逐 toolkit 假授权 API。相邻账户清退修复有独立任务/证据，不用本规格的勾选掩盖真实运行 blocked。
