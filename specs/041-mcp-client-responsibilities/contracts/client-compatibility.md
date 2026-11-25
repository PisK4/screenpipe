# 041 客户端 Interface 合同

来源：实施基线 `e7203685b6f933116be7a5f9f825b653c775f163` 的index。这里只定义内部Seam，不新增public包出口。

```ts
createScreenpipeClient({ baseUrl, clientName }: {
  baseUrl: string;
  clientName: () => McpClient;
}): {
  ensureApiKey(): Promise<string>;
  callAPI(endpoint: string, options?: RequestInit): Promise<Response>;
}
```

1. **顺序/状态**：构造不发现、不读取getter；env非空local优先generic，不要求sp前缀。server.connect后void ensureApiKey，工具await同一个memo。每实例至多一轮发现，成功/空/异常不重试；无env时并发共享同Promise。非空API_KEY后仍按原Promise.resolve语义。
2. **发现策略**：发现时再读env；Bun候选依次override→当前Bun runner→runner相邻→原平台列表，去重保序，再相邻npx→PATH npx。CLI输出trim后必须sp-。每次timeout=min(30000,剩余60000总budget)，耗尽不再exec；无key只stderr原warning，keyless请求仍可发。不直接开数据库/keychain。
3. **请求**：URL原样baseUrl+endpoint；RequestInit含signal/method/body原样传播。headers依次JSON content-type、可选Bearer、当前request-id、client=mcp、惰性agent、caller headers最后覆盖。保留对象展开语义，不统一HeadersInit。成功返回原Response同identity，body不预读。
4. **错误**：fetch rejection(包括abort)包装BackendDownError，cause与name、原hint保留。非2xx读完整text；不可读用空串；BackendHttpError保status/bodyText/name。消息body.trim().slice(0,300)，400/401/403/404/5xx原hint不改。无新retry/timeout/response cap。
5. **调用方/发行**：31直接callAPI、3函数注入不改；request-context仍为唯一上下文。catalog/resource/dispatcher/notification/main EOF逐字不变；export失败普通content与通用isError均保留。cli/HTTP图、三bundle、manifest/版本/allowlist不变。
6. **验证安全**：缺key前preload self-check必须通过，实际bundle审计必须出现；exec/fs候选不委托真实实现。temp HOME/假key/loopback，不运行真实认证CLI/引擎/录制/模型/外部业务/安装。

Module收益：caller只提供既有baseUrl和宿主getter，全部共享规则由单owner维护；不保留旧实现wrapper、不从client回导index、不公开错误类。平台候选的mock仅证明算法，非实机认证证明。
