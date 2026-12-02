# Contracts：账户退出与显式安装

## 术语

| 术语 | 本轮含义 |
|---|---|
| 官方目录／Store 代理 | 从旧官方服务列表、查询 slug、发布／审核／计数／隐式更新；全部退出 |
| 显式共享安装 | 用户明确给出内容 URL 并确认后，经保留的本地接口导入；不推导官方源 |
| adoption | 已确认内容的本地安全校验与落盘步骤；不是外部目录或服务 |
| bundled 安装 | 使用仓库随附资源的本地安装；不访问官方目录 |

旧路径或函数名中的 store／registry 不代表保留官方目录；按上述行为区分。

## 桌面／CLI

- 产品 `get_cloud_token`／`set_cloud_token`、登录窗口、load-user／logout 类产品命令随消费者退出；生成绑定、mock、命令注册、帮助同步删除。无兼容空成功或 legacy fallback。
- CLI `auth`、connection、本地 `api_auth`、用户 OAuth／Provider key 保留。2026-12-01 用户确认替代 `b90bf4bc2` 的有界旧凭据清理决定：CLI `logout` 与 `login`／`whoami` 均为未知子命令／非零退出，不映射到删除本地 API key，也不提供新的清理入口；旧 token 惰性无效残留。基线测试要求 logout 可达，T006 必须同步更改该断言后才能用作退出证据。
- workflow 不再接收产品 cloud token／cloudAuthAvailable 或跳登录；保留 WorkProfile scope 和用户定义。
- 产品错误码输入可以作为普通外部错误安全显示，但不再投影成 Screenpipe 套餐、购买、重试付费或登录动作。

## Pipe 退役接口

- `/pipes/store` 的官方列表／搜索、publish／unpublish、review／status、update／check-updates／auto-update 对应路由、CLI 与 UI 退出；不保留空目录／假成功响应。旧调用走现有路由未找到语义。
- 移除 install counting、后台定时器和官方默认 source；CLI 通用 install 缺显式输入返回非零与用法提示。
- `/pipes/create`、`/pipes/install`、`/pipes/bundled/:id/install`、本地启停／编辑／历史和既有安全检查保留。
- `digital-clone`、`daily-email-summary` 移出默认引导；final-setup、next-steps、live-view 不保留仅凭 slug 的官方查询／安装，不把其他 slug 换成新默认源。先复用用户已有任务；需要新内容时引导显式导入或手动本地创建。保留已有内容和 `speaker-reconciliation`、`skill-learning` 的 bundled 安装，不新增 bundled 内容或指定源。
- CLI `survey` 及其旧官方 URL 打开行为退出，注册／帮助／解析测试同步；本地诊断不随之删除。

## 必要共享安装（保留能力，去官方默认）

现有 `registry:slug` 不是足够的内容源。为避免把保留能力等同于官方代理，采用以下最小有界接口调整，不新建 registry 服务：

- 保留 `POST /pipes/store/install` 的本地 adoption 边界，输入为 `{ source: string, slug: string, version?: integer }`；`source` 必须为用户显式提供的内容 URL，`slug` 仅作 provenance，`version` 缺失沿用现有默认 1，不用它推导官方地址。
- `source` 缺失／空值：失败 `explicit_source_required`，零请求；不得 fallback 到环境默认／旧官方 base。坏 URL、危险目的地、不安全名称、无效内容、同名冲突依现有安全策略拒绝，错误不得泄露凭据。网络与内容错误安全返回，失败不发成功 receipt。
- 现行 `/pipes/store/:slug` 官方详情代理退出；前端预览改用与显式 URL 导入一致的来源，权限预览与 adoption 使用同一份确认内容或校验其一致性，避免预览与执行内容不一致。现有安全 adoption `install_pipe_from_store` 不整删。
- deep link 的既有安装事件可带 `source`；单独 `registry:slug` 不隐式出网，提示用户补充 URL；普通 URL／文件／bundled 路径和成功／取消 receipt 保留。不更改 scheme 身份。
- `/pipes/store` 基线为 API auth 豁免，注释理由是冷启动 IPC key 未就绪，不能称为本地已鉴权。新保留写入边界不再整前缀豁免；认证开启时无凭据拒绝、合法本地调用成功。前端复用 `lib/api.ts` 的 `ensureApiReady`／现有 IPC 有界等待，在写入前准备认证，未就绪给可重试错误而非发出未认证写入；不用产品 token 或无限重试。保持 `/health` 等无关既有豁免及 CORS／token／权限策略。T008 定义服务端测试，T009 补 key 延迟／失败／就绪后的端到端调用时序测试。

### T001 冻结的类型与失败合同

- Rust `StoreInstallRequest`：`source: Option<String>`（为缺失输入返回专属错误，不交给 extractor 吞掉）、`slug: String`、`version: Option<i64>`；TS 调用体 `{ source: string; slug: string; version?: number }`，version 为正安全整数，缺省 1。slug 先走已有 `validate_pipe_identifier`；不能用于拼接下载 URL。返回成功沿用 `{ success: true, name, slug, connections }`。
- source 只接受显式 HTTPS 内容 URL，无用户名／密码；拒绝 loopback、私网、link-local、未指定地址和 DNS 解析到危险地址。关闭隐式重定向；不得把本地 API Authorization／Cookie 转发到源。受控 HTTP 仅由测试内部注入的 client／下载器使用，不加入产品 flag 或 loopback 豁免。请求超时与响应大小有界；网络期间不持 PipeManager 锁。
- 预览从显式 source 读取原始 markdown，不访问详情代理；为核对确认内容，可带 `expected_sha256?: string`（Rust `Option<String>`）。有摘要时源内容变化必须拒绝，不发成功 receipt；这是来源确认字段，不是新目录能力。
- 同名已有任务返回冲突，不能以新的导入覆盖用户内容。创建前复用 frontmatter／标识／权限校验、原子写与 tombstone 清理。原来 core 内部的显式迁移／替换行为继续保留；HTTP 导入的冲突检查不反向削弱 core 的既有安全合同。

| 条件 | HTTP 状态 | error_code／行为 |
|---|---|---|
| source 缺失／空白 | 400 | `explicit_source_required`；零请求、零写入 |
| source 格式／协议／凭据／危险目的地、slug／version 无效 | 400 | `invalid_source`／`invalid_name`／`invalid_version`；危险源零请求 |
| 前端本地 key 未就绪 | 不发 HTTP 写入 | 有界 `ensureApiReady` 后可重试失败，不用产品 token |
| 本地认证启用且无／错误 key | 403（既有实现；原规划 401 的偏差见下方复核注记） | 既有本地认证拒绝，零下载／写入 |
| 上游拒绝／网络／超时 | 502／504 | `source_http_error`／`source_network`／`source_timeout`；不回显带凭据 URL |
| 内容无效／过大 | 400／413 | `invalid_content`／`source_too_large` |
| 预览摘要不匹配／同名任务已存在 | 409 | `source_changed`／`already_exists`；原文件不变 |
| 本地写入失败 | 500（权限拒绝为 403） | 复用 `pipe_setup_failure` 的安全 code；不报成功 |
| 成功 | 200 | 原 receipt 合同保留；无计数、后续官方请求或自动更新 |

T009 偏差注记（2026-12-02）：真实 `SCServer::try_create_router()` 回归确认既有本地认证中间件对缺失／错误 key 返回 403，规划表中的 401 与基线实现不符。本轮只移除 Store 整前缀豁免，不改全局认证状态码；零下载／写入边界保持。此偏差记录于 `acceptance.md`，由 T021 复核，不据此宣称原规划状态码已满足。

T021 后续复核（2026-12-02）：比较基线 `8e988da80b6bcf3d2dbb2ef1ad334a26c32d57a6` 与被测 HEAD `8ae2a4a5ed93f4c00f1ce72d9c1306dbb6ec9977`，`server.rs` 的认证拒绝 `.status(403)` 块一致；`lib/api.ts` 同时处理本地 401／403。保留既有 403 并将上表标为实际合同，不修改共享认证中间件；原规划 401 未实现的历史事实保留。本次为只读源码与 T009 既有 router 证据复核，未重跑 router 测试，不代表 T020／T021 或完整保留矩阵通过。

合成 fixture：缺源／空源／旧 `registry:slug`、公开 URL 解析策略、受控 markdown 源／错误响应／延迟／请求记录、已有同名任务／tombstone、缺／迟到／正确本地 key；不使用真实录制、Provider 密钥或 keychain。适用任务必须覆盖 UI、deep link、server、CLI、测试和文档。

## 配置、语言与构建

- 旧产品 token／账户／官方自动更新字段允许惰性残留，但不再读取生效或新写；未退休用户字段往返不丢失，错误不能触发新空 store。
- `uiLocale=system` 新装策略、已有语言优先、本地 loader、`off|cached|generate` 资源模式保留。ACP 真实 disabled／平台规则保留，不恢复产品 flags。
- CI 仅一个产品版本；平台／架构／CPU 差异保留。缓存、artifact 生产与下载／上传引用同批同步，禁止触发发布。
