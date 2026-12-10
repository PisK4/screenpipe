# MCP OAuth 回调合同

基线：`crates/screenpipe-engine/src/mcp_servers_api.rs`、`crates/screenpipe-connect/src/mcp_servers.rs` 与桌面 deep-link 消费者。两条回调路线不可混为普通 Connector OAuth。

| 路线 | 请求/redirect | Token 交换与刷新 | 验证与状态 |
|---|---|---|---|
| 本机 localhost | OAuth start 不含 `app_scheme`；redirect 为 `http://localhost:3030/mcp-servers/{server_id}/oauth/callback` | 直接向 provider discovery 得出的 `token_endpoint` 交换/刷新 | 本地 callback 可用性需 fixture 验证；真实 provider 登录未执行 |
| scheme/relay | 当前仅接受 `screenpipe` / `screenpipe-enterprise`；转向旧 `screenpi.pe` relay，再 deep-link 回桌面；其他 scheme 拒绝 | 仍直接向 provider `token_endpoint`，不经过普通 OAuth broker | relay 所有权/线上状态需外部核实；新正式 scheme 属后续 E，本轮不发明 |

要求：state 与发起流程绑定，错误/过期/重复 callback 拒绝；不得记录 code/token/secret；授权/交换失败不得标记 connected。不得将用户手工 MCP server config 改写成新 scheme。