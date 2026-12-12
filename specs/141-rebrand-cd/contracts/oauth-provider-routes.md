# Connector OAuth 路线合同

> **2026-12-12 处置**：T003–T006 的全量迁移移出本轮，实际需要某 provider 时才单独恢复；下方为原基线与迁移条件，不是当前执行队列。旧 broker 仍是原项目的运行服务依赖，不能与普通上游下载等同或声称已解除。已实现的自带 app／直连机制及后续逐家证据见 [tasks.md](../tasks.md#当前处置2026-12-12)；既有 token、实例和授权保护不变，不为收敛静默删改配置。

本表以 `f928bab7f4f9d297081f80024f34e9909774b18d` 源码为基线。当前代码内的 client_id 都属于旧 Screenpipe OAuth app；它们随客户端公开，**不是新路线已注册、获准或可用的证明**。切换路线需要逐家注册/配置新 OAuth app，并核对 callback 与 token endpoint；未取得新 client 和供应商后台配置前均为 **blocked**。任何新路径都不自动把旧 refresh token 迁移到新 client。

| Provider | 当前 callback | 当前 client_id 的源码归属 | 当前 exchange / refresh | 旧 token 处理 | Revoke | 新路线前置与状态 |
|---|---|---|---|---|---|---|
| google_docs | localhost:3030 | 旧 Screenpipe Google app | 旧 `EXCHANGE_PROXY_URL` | 原样保留；新 client 需重新授权 | 源码未核实 revoke API | 新 Google OAuth app/client + localhost redirect 配置；blocked |
| google_calendar | localhost:3030 | 旧 Screenpipe Google app | 旧 broker | 原样保留；新 client 需重新授权 | 未核实 | 新 Google OAuth app/client + redirect；blocked |
| outlook_email | localhost:3030 | 旧 Screenpipe Microsoft app | 旧 broker | 原样保留；新 client 需重新授权 | 未核实 | 新 app registration + redirect/权限；blocked |
| teams | localhost:3030 | 旧 Screenpipe Microsoft app | 旧 broker | 原样保留；新 client 需重新授权 | 未核实 | 新 app registration + redirect/权限；blocked |
| microsoft365 | localhost:3030 | 旧 Screenpipe Microsoft app | 旧 broker | 原样保留；新 client 需重新授权 | 未核实 | 新 app registration + redirect/权限；blocked |
| hubspot | localhost:3030 | 旧 Screenpipe HubSpot app | 旧 broker | 原样保留；新 client 需重新授权 | 未核实 | 新 HubSpot OAuth app + redirect；blocked |
| supabase | localhost:3030 | 旧 Screenpipe/Supabase app | 旧 broker | 原样保留；新 client 需重新授权 | 未核实 | 新 Supabase OAuth app + redirect；blocked |
| vercel | localhost:3030 | 旧 Screenpipe Vercel app | 旧 broker | 原样保留；新 client 需重新授权 | 未核实 | 新 Vercel OAuth app + redirect；blocked |
| calcom | localhost:3030 | 旧 Screenpipe Cal.com app | 旧 broker | 原样保留；新 client 需重新授权 | 未核实 | 新 Cal.com OAuth app + redirect；blocked |
| notion | localhost:3030 | 旧 Screenpipe Notion app | 旧 broker | 原样保留；新 client 需重新授权 | 未核实 | 新 Notion OAuth app + redirect；blocked |
| jira | localhost:3030 | 旧 Screenpipe Atlassian app | 旧 broker | 原样保留；新 client 需重新授权 | 未核实 | 新 Atlassian OAuth app + redirect；blocked |
| github_issues | localhost:3030 | 旧 Screenpipe GitHub app（`GITHUB_CLIENT_ID`） | 旧 broker | 原样保留；新 client 需重新授权 | 未核实 | 新 GitHub OAuth app + callback 配置；blocked |
| zendesk | `https://screenpi.pe/api/oauth/callback` | 旧 Screenpipe Zendesk app | 旧 broker | 原样保留；新 client 需重新授权 | 未核实 | 新 Zendesk app + 可用 HTTPS callback/本地方案；blocked |
| zoom | `https://screenpi.pe/api/oauth/callback` | 旧 Screenpipe Zoom app | 旧 broker | 原样保留；新 client 需重新授权 | 未核实 | 新 Zoom app + callback 配置；blocked |
| calendly | `https://screenpi.pe/api/oauth/callback` | 旧 Screenpipe Calendly app | 旧 broker | 原样保留；新 client 需重新授权 | 未核实 | 新 Calendly app + callback 配置；blocked |
| slack | `https://screenpi.pe/api/oauth/callback` | 旧 Screenpipe Slack app | 旧 broker | 原样保留；新 client 需重新授权 | 未核实 | 新 Slack app + redirect/scopes 配置；blocked |
| quickbooks | `https://screenpi.pe/api/oauth/callback` | 旧 Screenpipe QuickBooks app | 旧 broker | 原样保留；新 client 需重新授权 | 未核实 | 新 Intuit app + callback/审核配置；blocked |

**路线选择**：逐家混合迁移。注册条件允许时评估 public client/PKCE 直连；否则评估用户自带 OAuth app。仅在显式允许的过渡期间可继续用旧 broker，并须给出退出条件。未注册的新 client 与 callback 未获供应商配置、未由用户重新授权前不得标为完成。实现任务须按 provider 实际分组；完成后旧 `EXCHANGE_PROXY_URL` 默认请求尝试应为零。

**安全与生命周期**：本表不包含真实 secret。旧 token/实例身份属于用户数据；刷新失败时保留最后有效值，不静默改绑或删除。若供应商 revoke API/调用权限未核实，UI/文档只能表述本地 disconnect 或“远端撤权未验证”，不得谎称撤权成功。