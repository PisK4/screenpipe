# R15：MCP stdio 后端客户端职责切片调查

## 结论与范围

**建议独立实施一个非 UI 切片：把 stdio 后端客户端的认证发现、单次发现状态、请求头和错误分类共同收进 `packages/screenpipe-mcp/src/client.ts`。** 不先拆 tool catalog，不迁移资源文案，不合并 HTTP transport，不夹带 B06 修复。

这不是参数转发层：新模块应拥有认证发现阶梯、预算、并发 memo 和后端错误规则；调用方只需提交 endpoint/options，并在连接完成后触发一次非阻塞预热。约 280 行现有实现及其注释可离开入口，新模块预计约 300 行，`index.ts` 仍约 1800 行。目标是 depth/locality，不是这片之后必须降到 800 行。

本报告只有静态调查与后续验收建议。**未实施产品、未运行测试或 build、未安装依赖、未启动真实引擎/录制、未读取真实凭据或录制、未访问外部业务、未 commit。** 未分配后续 SDD 编号，未修改共享队列，也未改写 039。

## 1. 基线、漂移与文件身份

- 调查指定的实际代码基线：`e7203685b6f933116be7a5f9f825b653c775f163`。
- 039 历史依据：`14b02b63481333ee5e86ba80f3468052b4eec810:specs/039-large-file-navigation/evidence/review-notes.md:230–242`，通过 `git show` 读取，没有把旧研究合入调查 worktree。
- 报告目标 worktree：`feature/refactor-control`；调查开始时 HEAD 为上述实际代码基线，写报告前已被并行工作推进至 `e55dc9576335d44226bd9ab2efc12c751c53f7b4`。这是观测到的 HEAD 变化，不是本调查产生的提交。
- `git diff e7203685b6f933116be7a5f9f825b653c775f163 HEAD -- packages/screenpipe-mcp` 为空；工作文件相对指定基线的 MCP diff 也为空。
- `packages/screenpipe-mcp/src/index.ts` 当前 blob：`ed040b067a5071f076905a70786fa50112f7149e`；`wc -l` 为 **2068**。以下行号全部按当前相同 blob 重新核对，不仅转录旧研究。
- 运行命令的原始 shell 仍位于 `feature+large-file-navigation`；后续核对与唯一写入均明确指定 `feature+refactor-control` 的绝对路径，没有切回主 checkout。
- 写入前已有其他工作留下的未跟踪文件 `docs/refactoring/evidence/keep-and-core-review.md`；本调查未读取、编辑或处理该文件。

关键依赖的当前 blob：

| 路径（相对 `packages/screenpipe-mcp/`） | blob |
|---|---|
| `src/cli.ts` | `637de7468af8cbaf5549d6ea71970abb7151a6a9` |
| `src/api-base.ts` | `349dce7b5b31533206088add19961f12c6374e29` |
| `src/request-context.ts` | `e7a1e1997cbc8ee40cf180883ac8cca56a9bee70` |
| `src/qualified-value.ts` | `1c9b9c47e3cad055fdd1ea1af163b13fd18cd739` |
| `src/http-server.ts` | `c203bef3d98e6c2079972f6e1bb9fc0d2a6fcb99` |
| `scripts/build.mjs` | `d03735a2482992072c7236663265a8f61209e382` |
| `scripts/assert-pack-contents.js` | `6c1a8ebc5f4982c972c5de04d870c3a4941fe315` |
| `scripts/build-installers.mjs` | `8c0f79de16e68132bb0457106e15e6d39614ed65` |
| `package.json` | `e27844a8ea15a9a5645393e196ff59caed3b5f91` |

## 2. 当前入口、caller 与包路径

### 2.1 对外入口与构建合同

- `package.json:6–10`：`main=dist/index.js`；bin 为 `dist/cli.js`、`dist/http-server.js`。无 package `exports` 映射，也无生产 runtime dependencies。
- `src/cli.ts:28–41`：先判断 `--http`，HTTP 分支只动态 import `./http-server.js`；stdio 分支动态 import `./index.js`，后者顶层 `main()` 自动启动。不能让新增模块反向 import index，或把 stdio setup 带进 HTTP 模块图。
- `src/index.ts` 没有显式 export；包内唯一直接 importer 是 `src/cli.ts:41`。当前测试不通过 import index 获取私有函数，因此不需要新增 index re-export 或兼容 wrapper。
- `scripts/build.mjs:9–27` 先重新生成 bundled skills，再删除并重建 `dist/`，以 cli/http-server/index 三个入口执行 `Bun.build({ target: "node", format: "cjs", packages: "bundle" })`。不是 `tsc` 逐文件发行；静态 import 的新 `client.ts` 应被内联。
- `tsconfig.json:3–17` 的 NodeNext/declaration/outDir 是 typecheck 配置背景，不能据此假定必须发行 `dist/client.js` 或额外声明文件。
- `scripts/assert-pack-contents.js:43–87,120–135` 只要求三个公共 bundle、README/package，以及 marker/零 runtime dependency/禁止直接 SQLite 访问。新增内部源码不需要进 required path 清单。
- `manifest.json:20–32` 直接运行 `dist/index.js`；`scripts/build-installers.mjs:21–35` 的明确 allowlist 只装一个 stdio bundle，不装源码或开发依赖。内部抽取**无需**改 manifest、server registry、build 脚本、包版本或 installer 文件清单。
- `scripts/gen-bundled-skills.mjs:9–17` 与 `scripts/lib/skill-bundle.mjs:8–24` 从仓库内置 skill allowlist 生成源码，不扫描用户安装的 skill。后续 build 可能改写 `src/generated/bundled-skills.ts`，必须检查产物归属，不能因此覆盖其他改动。

### 2.2 实际请求 caller

`index.ts` dispatcher 内有 **31 处直接 `callAPI(...)` 调用**，覆盖 pipes/search/meetings/elements/export/memory/feedback/health/devices/tags/speakers/recording；另有三处把同一函数传给已有领域实现：

- `index.ts:1461` → `activity-summary-tool.ts:23–79`，其中解析上下文失败分支读取 error 的结构字段 `status`。
- `index.ts:1983` → `chat-search.ts:17–32`，会传完整 `RequestInit`，含 `AbortSignal.timeout(30_000)`。
- `index.ts:1987` → `workflow-tools.ts:30–51`，接受单参 endpoint 请求函数。

`fetchAPI` 在当前 index 内只被 `callAPI` 使用，不应为了抽取而新增公开 raw-fetch 方法。两个 `fetch(...)` 中一个属于该客户端，另一个在 `index.ts:1645`，是独立 notification daemon 请求。

## 3. 状态 owner 与初始化顺序

| 状态/能力 | 当前 owner | 切片后的 owner |
|---|---|---|
| argv、API base URL | `index.ts:42–67`，复用 `api-base.ts` | 留在 index，不新增配置解析器 |
| `API_KEY`、`apiKeyDiscovery` | `index.ts:248–266` | 单个 client 工厂实例的闭包；发现函数与 memo 同文件 |
| MCP `Server`、stdio transport、stdin EOF | `index.ts:269–280,2043–2068` | 留在 index |
| 协议 client name | `server.getClientVersion()`；`index.ts:1108–1113` | server 留在 index，通过惰性 getter 交给 client |
| request id | `request-context.ts:9–26` 的 AsyncLocalStorage | owner 不变，client 只读取 `currentMcpRequestId()` |
| agent name 归一化 | `qualified-value.ts:14–42` | 继续复用，不另建 allowlist |
| tool schema、领域参数/结果、资源、文件写入 | index 与已有领域模块 | 全部留在原处 |

精确顺序：

1. 模块载入时同步解析 argv/base URL；现有 `API_KEY` 仅同步读取 env，不运行 CLI。
2. 创建单个 MCP Server，注册 tools/resources/dispatcher。
3. `main()` 写 stderr phase 日志，创建 transport，并 `await server.connect(transport)`（`index.ts:2047–2049`）。
4. 连接之后注册 stdin EOF 清理：`server.close()` 与 500 ms 退出兜底，只终止本 stdio 进程（`:2053–2058`）。
5. 写 connected 日志；**随后 `void ensureApiKey()` 后台预热**（`:2059–2062`），不 await。
6. 后端工具请求也会 await 同一个 `ensureApiKey()`。因此现行合同是“module-load 不发现、connect 之后非阻塞预热、请求等待同一 memo”，不是“只有首次 tool call 才开始发现”。

工厂在 index 模块作用域只构造一次，放在 Server 创建之后、请求处理开始之前；构造只同步初始化 key/memo，不调用 getter、不运行 discovery。`currentMcpClient()` 的函数声明可以留在原位置，传函数本身，不能提前计算握手前的 name。原 `main()` 保持非 await 预热及全部清理顺序。

## 4. 必须原样保持的 interface 合同

### 4.1 URL 与认证

- API URL 的实际优先级以 `api-base.ts:16–23` 为准：显式 URL → `SCREENPIPE_LOCAL_API_URL` → `SCREENPIPE_API_URL` → `SCREENPIPE_LOCAL_API_PORT` → host/port；末尾 `/` 被移除。本片不改解析与注释差异，也不新增 base owner。
- env key 先 local、后通用 key，非空 env key 不要求 `sp-` 前缀（`index.ts:89–90,248`）。构造时非空 key 被缓存；发现阶段仍保留一次现有 env 重读。
- discovery 顺序（`:88–235`）：env → 去重且保序的 Bun 候选 → node 相邻 npx → PATH npx。CLI stdout 必须 trim 并以 `sp-` 开头才接受。
- Bun 候选包含显式 `SCREENPIPE_BUN_PATH`、当前 Bun exec、exec 同目录，以及 darwin/win32/Linux 已知安装位置；保留所有平台分支和候选顺序（`:131–172`），不缩成只适合本机的实现。
- 单候选 30,000 ms，上限受剩余 60,000 ms 总预算夹紧；预算耗尽不再启动后续候选（`:116–118,172–215`）。这是当前 Date.now/timeout 预算，不新增第二套 deadline、重试或 watchdog。
- 同一实例的并发调用共用一个 `apiKeyDiscovery` Promise。成功、空结果和被 catch 的失败都会保留已创建 Promise，不因后续工具调用重复运行发现（`:255–265`）。保留 `ensureApiKey` 返回 Promise 的现有形态，不无故改成 async wrapper。
- 所有候选 miss 时只向 stderr 写可操作 warning，返回空 key；请求继续 keyless，而不是在本地提前拒绝。认证发现不写 stdout、不打印 token；MCP 不打开/复制 recorder SQLite、WAL、secret store 或绕过 CLI 解码边界。

### 4.2 请求与错误

- 保留 `callAPI(endpoint: string, options: RequestInit = {}): Promise<Response>`；返回未消费的成功 `Response`，不替调用方统一 json/text 解析。
- 保留 `...options`，尤其 method/body/signal；不新增统一超时或自动重试。chat 的 30 秒 signal 仍由领域调用方拥有。
- header 合并次序保持 `Content-Type` → 可选 Authorization → 可选 request id → client=`mcp` → 惰性 agent → `...options.headers` 最后覆盖（`:1124–1133`）。不顺手改用 `new Headers()`，因为这会改变当前不同 HeadersInit 表示形式的展开行为。
- fetch rejection 包装为 `BackendDownError`，保留 name、cause、base URL 和可操作消息。当前实现也会这样包装 fetch 的 abort rejection；不在结构移动中重新分类（`:1069–1077,1135–1137`）。
- 非 2xx 先尝试完整读取 response text，读取失败用空串；`BackendHttpError` 保留 name、数值 status、原始 bodyText，以及 endpoint（`:1081–1105,1142–1153`）。显示文案才 trim/slice 到 300 字符，不能误称完整响应读取有 300 字节/字符上限。
- 401/403 key hint、404 version hint、400 参数 hint、5xx backend hint 原样保留。结构性 `status` 不能丢，否则 activity-summary optional parsed context 的降级消息会改变。
- dispatcher 通用 catch 的 `isError: true` 和 `Error executing ${name}: ...` 不进入客户端模块（`:2031–2039`）。Missing arguments 在 try 外；bundled skills 提前返回；export 等局部 catch 各自保留，不统一 MCP 错误 envelope。

### 4.3 资源、输出预算与独立副作用

这些合同不搬，但必须证明切片没有触碰：

- `index.ts:285–882` 原样列出 28 个内联 tool，另加 chat、两个 workflow、bundled skills，共 32 个；名称、顺序、schema、描述、annotations 不改。
- `:887–1060` 注册三个资源 `screenpipe://context`、`screenpipe://guide`、`screenpipe://guide/pipes`；context 每次读取动态计算本地日历/时区，guide 是既有全文，没有统一客户端响应上限或分页。未知 URI 仍抛 Error。资源 handler 不使用 `callAPI`，但启动预热仍照常发生。
- search 默认每 hit 文本 cap 为 1000，0 表示 scoped full text；cap 不包含 metadata/tags/images（`search-result.ts:6–17,README.md:17–23`）。`index.ts:1338–1412` 的 source reference、分页、image 行为不改。
- `pipe-logs` 保留尾部 6000 字符（`:1333–1335`）；普通 frame-context 为 50 nodes、depth 5、text 2000（`:1513–1527`）；automation 分支仍由 `workflow-tools.ts:55–72` 控制默认 100/max 500 nodes。
- meeting transcript 为每页最多 200 segments、40,000 字符，并返回 offset 提示（`:1863–1889`）。不把这些领域限制移入通用 HTTP client。
- notification daemon 在 `127.0.0.1:11435/notify`，独立 3s AbortController、finally 清 timer，错误 body 显示最多 200 字符（`index.ts:1636–1671,notification-request.ts:5–6`）。不能给它增加后端 Authorization 或后端错误文案。
- `create-pipe` 的本地写文件与录制控制等能力不执行、不迁移、不改授权范围；所有建议测试只用合成只读调用或 mock 请求。

## 5. 提议的最小 seam 与移动块

内部 interface（不是新增公共包 API）：

```ts
createScreenpipeClient({
  baseUrl,
  clientName,
}: {
  baseUrl: string;
  clientName: () => McpClient;
}): {
  ensureApiKey(): Promise<string>;
  callAPI(endpoint: string, options?: RequestInit): Promise<Response>;
}
```

- 仅暴露预热与后端请求两个能力；`fetchAPI`、发现函数、缓存、错误实现隐藏在模块内部。`ensureApiKey` 沿用现有 Promise<string>，调用方不打印/重新保存 key。
- 客户端不依赖 Server/transport/index；由 index 注入真实的 name getter。这是生产 composition seam，不为测试制造第二套 transport 或认证实现。
- discovery 与 memo 在同一文件、同一实例内，factory 本身无发现副作用。可以保留 discovery 内原有 require 写法，避免把顺序移动扩大成 import 语义改写。

准确移动范围：

| 当前 `index.ts` 块 | 处理 |
|---|---|
| `:69–266`（含认证合同注释、discover、两项状态、ensure） | 一起移入 client；memo 成为 factory 闭包 owner |
| `:1066–1105`（两种后端错误及注释） | 移入 client；down error 引用的 API base 从闭包参数取得，文案不改 |
| `:1115–1154`（fetchAPI/callAPI） | 移入 client，继续读取现有 request-context；client name 用注入 getter |
| `:1108–1113`（currentMcpClient） | 留在 index，与 Server 相邻职责一致 |
| 原头部 request-id import | 读取者移到 client；`withMcpRequestContext` 留在 index |
| `:269–280` 之后 | 构造一个 client 并解构 `callAPI/ensureApiKey`，既有 handler 调用点不必逐个加 wrapper |
| `:2062` | 同一个实例非 await 预热，其他 lifecycle 行不动 |

提议文件清单（未来实施，不是本调查已修改的文件）：

1. 新增 `packages/screenpipe-mcp/src/client.ts`：上述约 280 行现有块，连同 factory/import/header 后约 300 行。
2. 修改 `packages/screenpipe-mcp/src/index.ts`：仅移除所述实现、调整必要 import、一次构造绑定；其余 catalog/resources/dispatcher/lifecycle 不动。
3. 新增 `packages/screenpipe-mcp/src/client.test.ts`：离线直接验证 factory 的状态、发现预算、headers、Response/error 合同。
4. 新增 `packages/screenpipe-mcp/src/client-transport.test.ts`：用 built stdio + 临时 loopback API 验证错误 envelope、request id 和不受影响的资源/tool surface；包括 B06 现有 export 错误形状的 characterization，不修其行为。
5. 修改 `packages/screenpipe-mcp/src/stdio-startup.test.ts`：保留既有用例，补齐缺 key 测试的离线发现隔离，不能删除两条重要回归用例来避开真实 CLI。
6. 后续独立 SDD 的 spec/plan/tasks/acceptance/evidence；编号由总控分配，本报告不预占。

无需修改 `http-server.ts`、包导出/manifest/build/installer 清单、业务 README 或 feature 文案。源码若实际新增/编辑，必须保留项目 header，新增注释用中文。

### Deletion test

删除 client 模块但保留能力，平台发现阶梯、预算、memo、headers、错误规则不会消失；最小回退是将约 280 行策略重新塞回 stdio composition root。领域实现当前通过 31 个直接调用点和三处注入复用同一策略，不需要学习发现或认证细节。**不能声称删除模块就必然复制 31 份代码**：目前集中 helper 本就避免复制；收益是把有状态策略从 2068 行入口中隔离，让认证/后端故障修改只读一个小 interface 的实现。单独抽 catalog 并转发参数则没有这一状态/策略封装收益，本片不做。

## 6. HTTP 重复实现与 B06：登记而不修复

### HTTP 不作为此次 client 的第二 caller

`http-server.ts:214–234` 的 `makeFetchAPI` 有类似 headers，但只读 env、不做 CLI discovery，不统一抛 BackendDown/BackendHttpError。`:247–252` 有自己的 HTTP error 文案；`:290–313` 每 session 一个 Server、独立 name getter，`:320–383` 拥有 session map/入站 auth。HTTP 的 MCP bearer 与上游 API key 是不同凭据，见 `README.md:140–145`。

当前 stdio `search-content` 与 HTTP `search_content` 的名字、工具集合和失败形状也不同。复用此次 client 会引入发现与错误语义变化，必须另立合同议题，不能把重复代码视为自动合并授权。HTTP 模块本片完全不改，但应运行其合成回归以检查 CLI 模块图隔离。

### B06-a：create-pipe 数据目录

- 当前证据：`index.ts:1265–1267` 固定 `path.join(os.homedir(), ".screenpipe", "pipes", pipeName)`，写入 pipe.md；`:1270–1273` 把该 source 传给 `/pipes/install`。
- 当前合同：先本地写固定目录，再调用后端 install/enable/run，包含已有部分成功/失败处理。
- 期望合同是否确认：**未确认**。自定义数据目录如何与远端 API target 协调，不能由本结构切片推定。
- 验证需求：独立 temp HOME/自定义目录/mock install 路由的行为决策与验收；不访问真实 pipes，不运行真实自动化。

### B06-b：export-video 错误 envelope

- 当前证据：`:1580–1589` 返回普通 content，文本以 `Export failed:` 开头，没有 `isError`；通用 catch 在 `:2031–2039` 明确返回 `isError: true`。
- 期望合同是否确认：**未确认**。此次维持差异；拟议黑盒可锁定现状，不能改为统一错误。
- 现有 `export-video.test.ts:67–141` 直接请求测试自己的 mock server并复制 schema/格式，不经过 MCP dispatcher，不能证明这两个 envelope 相同或已被保护。

两条线索都不阻塞所选 client 纯结构切片，因为该片既不搬 create-pipe 文件路径，也不迁移 export 的局部 catch。

## 7. 已有覆盖、离线隐患与最小测试缺口

全部为**已定位未运行**，不是历史 pass 的继承。

| 现有文件/位置 | 实际覆盖 | 本片注意事项 |
|---|---|---|
| `stdio-startup.test.ts:363–459` | built CLI initialize/version、tool 部分 schema、env key/缺 key/无 PATH、API auth/client/agent、无遥测 | 两个缺 key 用例尚不具备严格离线隔离，见下文 |
| `stdio-lifecycle.test.ts:14–48` | fixture key + 临时 API；hung read 的 EOF 回收，另一个客户端仍可用 | 保护 500ms 清理与单进程归属 |
| `screen-search.test.ts:10–80` | built CLI、Bearer、screen/ocr映射、pagination/source/text/image | 不覆盖 discovery memo 或各错误 hint |
| `request-context.test.ts:7–41` | 并发 AsyncLocalStorage 隔离、_meta 合并、返回/抛出值 | 不是请求头到 _meta 的黑盒关联断言 |
| `api-base.test.ts:8–38` | local URL、local port、explicit override | 纯 helper；本片不动 URL resolver |
| `workflow-transport.test.ts:10–62` | built stdio workflow/frame/input 合成场景 | 保留领域单参 callAPI 兼容 |
| `chat-search-transport.test.ts:12–63` | stdio/HTTP 两模式，合成 POST、缺参默认、404失败 | 保留 options、signal；两模式错误不强制同形 |
| `http-server.test.ts:187–309`、`http-origin.test.ts:7–50` | loopback fixture，入站/上游凭据隔离、session agent、安全浏览器边界 | 不作为 stdio discovery 的证据 |
| `pack-contents.test.ts:64–147` | gate 的合成文件列表/marker/runtime-dependency 规则 | 不会自行证明当前真实 dist 已被构建 |
| `self-contained-pack.test.ts:16–114` | 临时目录仅复制 dist/package，清空 PATH/NODE_PATH；16 个并发 initialize | 给了 fixture key，不触发真实 CLI |
| `installers.test.ts:26–119` | 构建并解压 .mcpb，在 sandbox 中握手/搜索/401 | 是合成安装包测试，不是安装到真实 App |
| `bundled-skills-transport.test.ts:18–51` | 隔离 built stdio artifact/HTTP 中的内置指南读取 | 不读用户 skill，不要改生成 allowlist |

### 关键隔离缺口

`stdio-startup.test.ts:69–82` 的缺 key helper 保留真实 HOME；`:431–440` 两个用例即使限制 PATH，仍可能触发 connect 后的 Bun/npx 后台发现。**只设 temp HOME 或清空 PATH 不足以隔离**：exec 同目录、全局安装绝对路径、node 相邻 npx 仍会尝试；`SCREENPIPE_BUN_PATH` 也只是候选前置，不会关闭 fallback。

因此当前完整 `stdio-startup.test.ts` 不能作为“无真实凭据/无外网”的验收命令直接运行。父进程握手后 SIGKILL 也不是保证所有 auth 子进程未启动或已回收的证据。实施时应在测试夹具中用 built CJS 的测试专用 preload/受控 native mock 拦住全部 `child_process.execFile/exec` 及候选文件探测，再运行完整文件；不要增加产品“跳过认证”开关。

### 所选 seam 的必要新断言

1. factory 构造/import 不触发发现、不调用 clientName getter；connect 未完成时不启动预热；connect 完成后即使发现挂起，initialize 仍在现有 8s 测试窗口内返回。
2. mock env/平台/execPath/候选存在性/child_process；断言所有候选顺序、去重、env优先、CLI token trim/前缀、失败 fallback。不得真正执行 Bun/npx/auth token。
3. 用合成 Date.now/受控 clock 验证每候选 30s、余量夹紧、总60s耗尽停止；不真实等待一分钟。
4. 并发 ensure/预热+工具请求共享一次发现；成功、空结果、意外 rejection 的 memo 均不重试；空 key 仍调用 fake fetch。
5. fetch fake 捕获 URL、method/body/signal及 header 覆盖顺序；clientName/request id 在请求时读取，多个并发调用的 header id 与各自 `_meta` 对应。
6. 返回成功 Response 同一对象且未读 body；非2xx读取失败处理；各 status hint、name/status/bodyText/cause与300字符显示截断；fetch rejection/abort 保持当前包装。
7. built transport 对 400/401/403/404/500/不可达做纯合成错误验收；export局部 catch仍无isError，通用catch仍有isError；tool/resource名称与 schema不变，动态context的时间字段按受控时间断言。
8. 捕获 stderr/stdout：warning 不含 fixture token，stdout 每条非空输出都是协议 JSON；既有启动 helper会忽略非法 JSON行，不能把它们的 pass 当作“stdout未污染”的充分证据。

注意 discovery 当前用 CommonJS `require`：测试必须证明确实拦住它捕获的 builtin exports，例如在工厂调用前对真实 require 返回的 `child_process`/`fs` 对象安装并恢复 spy，或对子进程 preload。不能只写 `vi.mock` 的 ESM 声明就假定 require 已被替换。fake fetch/clock/native spy 是测试隔离，不是新增生产 adapter 框架。

## 8. 后续精确离线合成验收命令

**执行状态：以下全部 not-run。** 当前调查禁止运行测试；package 与 worktree 根 `node_modules` 都不存在，依赖也是前置阻塞。本报告不安装依赖，不把未执行项写成 failed 或 passed。应在后续独立实施 worktree、预置本地依赖后执行；缺依赖就停下记录 blocked，不用 bunx/npx 自动联网补齐。

下面的 `P` 必须指向未来实际实施 worktree，不在总控 worktree构建产品。命令均从当前 shell使用绝对 cwd，不切换到主 checkout：

```sh
P="/绝对路径/未来实施worktree/packages/screenpipe-mcp"
bun --cwd "$P" run typecheck
bun --cwd "$P" run build
```

类型检查/build不需要引擎。build会重建本片自己的dist并生成bundled skills，先核对工作树归属。合成测试runner也固定隔离HOME和假key，避免HTTP测试继承真实凭据：

```sh
FIXTURE_HOME="$(mktemp -d "${TMPDIR:-/tmp}/screenpipe-mcp-client-eval.XXXXXX")"
run_fixture() {
  env -u SCREENPIPE_LOCAL_API_URL -u SCREENPIPE_API_URL \
    -u SCREENPIPE_LOCAL_API_PORT -u SCREENPIPE_BUN_PATH \
    HOME="$FIXTURE_HOME" USERPROFILE="$FIXTURE_HOME" \
    SCREENPIPE_LOCAL_API_KEY='fixture-key' \
    SCREENPIPE_API_KEY='' \
    SCREENPIPE_MCP_CLIENT=unknown \
    SCREENPIPE_DISABLE_TELEMETRY=1 \
    bun --cwd "$P" run test "$@"
}
```

先运行新增 seam 测试与已有隔离回归（新增文件尚不存在，不能现在执行）：

```sh
run_fixture src/client.test.ts src/client-transport.test.ts \
  src/api-base.test.ts src/request-context.test.ts \
  src/qualified-value.test.ts src/stdio-lifecycle.test.ts \
  src/screen-search.test.ts src/workflow-transport.test.ts \
  src/chat-search-transport.test.ts src/http-server.test.ts \
  src/http-origin.test.ts src/search-result.test.ts \
  src/activity-summary-tool.test.ts src/pack-contents.test.ts \
  src/self-contained-pack.test.ts src/bundled-skills-transport.test.ts \
  src/installers.test.ts
```

若 startup缺key夹具尚未完成隔离，只可执行已有的env-key/合成API子集，两个重要缺key用例继续标blocked，不把子集结果宣称完整startup通过：

```sh
run_fixture src/stdio-startup.test.ts -t \
  'completes initialize with the API key present|reports this tree|exposes parsed data|exposes bounded parsed|advertises local-calendar|routes recording reads'
```

补好测试专用发现隔离并核实不会执行真实CLI后，才能执行完整startup与真实产物gate：

```sh
run_fixture src/stdio-startup.test.ts
bun --cwd "$P" run verify:pack
```

`verify:pack` 最终调用本地 `npm pack --dry-run --json`，不发布、不要求registry登录；现有无runtime dependencies，prepublishOnly不等于prepack。仍须记录实际命令、退出码、产物对应源码SHA及离线环境。Vitest配置 `fileParallelism:false`（`vitest.config.ts:9–11`）用于防止多个文件重建同一dist，不得为了提速移除。

测试生成的sandbox/installer只在本片工作树或临时目录内，不打开安装包、不替换App、不启动采集。临时目录由fixture或执行者按其确切路径清理；本调查没有执行以上任何命令。

## 9. 调查命令与结果记录

下列是本次实际静态核对的命令。统一缩写仅为可复用记录，`R` 指总控worktree，`P` 指其MCP包：

```sh
R='/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe/.claude/worktrees/feature+refactor-control'
P="$R/packages/screenpipe-mcp"
```

| 命令 | 实际退出状态与观察 |
|---|---|
| `git -C "$R" rev-parse HEAD Master-2` | 0；开始为e720/e720，后为e55dc9576335d44226bd9ab2efc12c751c53f7b4/e720，见第1节 |
| `git -C "$R" rev-parse e7203685b6f933116be7a5f9f825b653c775f163:packages/screenpipe-mcp/src/index.ts` | 0；ed040b067a5071f076905a70786fa50112f7149e |
| `git -C "$R" hash-object "$P/src/index.ts"` | 0；同一blob |
| `git -C "$R" diff --exit-code e7203685b6f933116be7a5f9f825b653c775f163 -- packages/screenpipe-mcp` | 0；无差异 |
| `git -C "$R" diff --name-only e7203685b6f933116be7a5f9f825b653c775f163 HEAD -- packages/screenpipe-mcp` | 0；空输出 |
| `wc -l "$P/src/index.ts"` | 0；2068 |
| `rg -n '^export\b' "$P/src/index.ts"` | 1；无显式export，非失败测试 |
| `rg -n 'import\(["\x27]\./index|from ["\x27]\./index|require\(["\x27]\./index' "$P/src"` | 0；只有cli.ts:41 |
| `rg -n '\b(fetchAPI|callAPI|ensureApiKey|BackendDownError|BackendHttpError|currentMcpClient|currentMcpRequestId|resolveMcpClient)\b|^export' "$P/src/index.ts"` | 0；定位请求集中层与所有直接caller |
| `rg -n 'name: |minimum:|maximum:|maxLength:|maxItems:|default:|required:' "$P/src/index.ts"` | 0；核对catalog/schema声明位置 |
| `rg -n 'listResources|readResource|resources/read|resources/list|BackendDownError|BackendHttpError|could not discover|SCREENPIPE_BUN_PATH|timeout.*30000|fakeTimers|vi\.mock|spyOn' "$P/src" -g '*.test.ts'` | 1；此搜索未找到相关专项断言，测试缺口另经已读文件核对 |
| `command -v bun node npm` | 0；均在本机Node v24.19.0目录下；未因此运行产品命令 |
| `if test -d "$P/node_modules"; then printf 'package_dependencies=present\n'; else printf 'package_dependencies=absent\n'; fi` | 0；absent |
| `if test -d "$R/node_modules"; then printf 'root_dependencies=present\n'; else printf 'root_dependencies=absent\n'; fi` | 0；absent |
| `git -C "$R" status --short --untracked-files=all`（写入前） | 0；仅有其他工作的keep-and-core-review.md，未触碰 |

039历史只读命令（在原研究worktree执行，实际输出R15的230–242行，pipeline退出0）：

```sh
git show 14b02b634:specs/039-large-file-navigation/evidence/review-notes.md |
  python3 -I -c 'import sys; lines=sys.stdin.read().splitlines(); print("\n".join(f"{i+1}\t{line}" for i,line in enumerate(lines) if 229<=i<242))'
```

统计核对命令（退出0，分别输出28、31、2；28指内联catalog，非全部tool数量）：

```sh
python3 -I -c 'import pathlib,re,sys; p=pathlib.Path(sys.argv[1]); s=p.read_text(); catalog=s[s.index("const TOOLS:"):s.index("server.setRequestHandler(ListToolsRequestSchema")]; print("inline catalog names:",len(re.findall(r"name: \"",catalog))); print("direct dispatcher callAPI invocations:",len(re.findall(r"\bcallAPI\(",s[s.index("server.setRequestHandler(CallToolRequestSchema"):s.index("// Run the server")]))); print("index fetch invocations:",len(re.findall(r"\bfetch\(",s)))' "$P/src/index.ts"
```

另一次早期复合只读命令因末尾 `ls -ld "$P/node_modules"` 不存在返回1；前置Git/搜索已有有效输出。这是依赖目录探测，不是build/test失败。随后用明确present/absent探测记录了结果。

其余用专用Read工具按接缝读取当前index的认证、resources、HTTP/errors、dispatcher、lifecycle，及本文列出的package/cli/build/installer/manifest/server/config/README/依赖源码/测试。Read成功不提供shell退出码，均不记为测试pass；没有运行源码中的命令。

### 收尾静态核对

- `git -C "$R" status --short --untracked-files=all` 退出0：两条未跟踪路径为既有 `keep-and-core-review.md` 与本报告 `mcp-slice-investigation.md`；`git -C "$R" diff --stat` 退出0且为空。未修改任何已跟踪文件。
- 对第8节列出的每个测试路径逐项执行 `test -f`：仅拟新增 `client.test.ts`、`client-transport.test.ts` 不存在，其余16个现有测试文件全部存在；没有运行其中任何一个。
- `bun --help | rg -n -- '--cwd'` 退出0，CLI帮助明确支持该绝对cwd选项；这只是命令语法核对，不是build或test。
- 第8节runner明确给出合成fixture key并清空通用key，避免继承真实值；缺key测试的子进程自行去掉key，因此仍须补齐全部本机CLI拦截，不能认为runner环境已解决隔离缺口。

## 10. 交接与剩余限制

- **可实施结论**：client职责有明确状态owner和窄interface；B06、HTTP差异、剩余大文件尺寸不构成本片自动阻塞。
- **实施前置**：从届时最新本地Master-2建独立worktree，复核本报告的blob与caller；走完整SDD，补最小合成合同测试；每Task单独本地commit。该授权属于主会话，本调查不执行。
- **已知阻塞**：本调查范围不允许运行验证；当前依赖缺失；完整startup缺key用例尚需隔离真实CLI。这些阻塞必须显式记录，不以旧研究或静态推断替代运行证据。
- **未验证**：新增factory实际编译/打包结果、所有协议行为、预算/并发压力、跨平台native discovery行为。没有远端连接、真实凭据、真实数据、装机或发布验收。
- **本报告不代表R15重构完成**，更不代表039全仓队列完成；catalog/resources/dispatcher的进一步职责整理应独立评估，不为降行数连带施工。
