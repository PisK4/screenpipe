# HTTP 私有迁移合同

- 公开类型、store全部方法、旧路径不变；只有 `http::probe_mcp_server` 和 `http::call_mcp_tool` 供父使用，禁止其他新生产可见项。
- `with_session_id`、通知、probe/call、send_jsonrpc、parse_sse_data整块原文迁移；只有两个async fn增加pub(super)。truncate原文留父，仅一份。
- 8原测试：parse_sse_picks_first_data_event、probe_against_mock_returns_tools、probe_follows_pagination_cursor、probe_handles_sse_content_type、probe_surfaces_jsonrpc_error、probe_surfaces_http_error、call_tool_forwards_arguments、auth_header_is_forwarded。加6新测试共14项同迁；原其他17项留父。
- 所有原测试断言保留；测试假服务器构造可统一成精确端口helper。NotContains只HTTP用，迁子；CodeVerifierWithinSpec只OAuth用，留父。
- store锁、认证头生成、client构造、OAuth、stdio进程与所有非HTTP生产原文不变；caller与依赖字节固定。
- wire合同：initialize→initialized notification→tools/list或tools/call；session/header、分页10页、20/5/client300秒；initialize失败继续；SSE和id容错；错误摘要与UTF-8截断均维持现状。
- runner前后精确31项且无ignored，14项改http路径、17项旧路径不变；manifest包含前后完整期望源码，禁止只比行数。
