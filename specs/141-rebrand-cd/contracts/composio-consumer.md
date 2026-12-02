# Composio Consumer MCP 合同

沿用 `specs/134-composio-account-decoupling/` 与 `docs/features/composio.md` 的既有合同；本轮不重建 consumer 流程。

| 项 | 合同 |
|---|---|
| Endpoint | `https://connect.composio.dev/mcp` |
| 用户凭据 | 用户提供 `ck_` consumer key；只以 `x-consumer-api-key` header 发送，保存在 SecretStore 的 MCP server secret，不回显 secret |
| 配置步骤 | 先测试 endpoint，须得到 tools 数组，再保存通用 MCP server 配置；使用实际 server id，冲突时不覆盖现有条目 |
| 兼容 | 旧 relay 条目与 secret 不自动删除；不覆盖用户现有或改过的配置 |
| 状态语义 | 配置可用仅表示 consumer MCP server 可探测；**configured ≠ per-app authorized**，不代表用户已授权任意 Composio app |
| 真实验收 | 真实 consumer 授权、重启后工具调用、只读行为与撤权尚未完成；安全测试账号不可用时保持 blocked/not-run，不访问用户真实凭据 |

不得调用旧产品 `/api/composio` relay，不在日志、测试快照或 acceptance 中写入真实 consumer key。