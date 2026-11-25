<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# C117：ACP单文件工具宿主职责复核

## 范围、版本与结论

2026-11-26；候选`crates/screenpipe-core/assets/acp/screenpipe-tools.mjs`，1394行，blob=`6916ac8be029f4224258a1c6781f4d751dfd6aee`。主线程完整读取脚本与现有308行进程测试、fixed-date fixture，跟踪Rust staging/stdio与HTTP启动、unattended接线，以及Pi连接富化/MCP bridge的相关实现。

**reviewed + keep**。这是嵌入并单文件部署的可执行产物，不是仅供仓库内import的普通源码。当前内部有工具定义、连接富化、HTTP parity和transport等可分离职责；keep并不否认这些seam，而是文件化将同时改变staging/启动/cwd/旧副本兼容合同，不能只拆JS而遗漏运行时。未见当前caller必须重复这些状态/transport逻辑的证据，本轮不为1394行另立源码切片。宽工具面与移植规则维护成本明确保留，候选整体acceptance仍not-run。

调查cwd为044干净`a1331d045786c303c4f43dbcf0a8fa6515ee6281`；实际JS测试在已有隔离依赖的integration worktree，HEAD=`d0adf7f9f5c3943da646839293c6db0cb6fe3f74`，运行前后clean。脚本、测试、fixed-date、Vitest config/setup、Bun测试分类器、App manifest/lock共8文件逐字匹配当时`Master-2@3ce6e0e4847296881680dbcc5ab8e5a5491ddb37`。跨树静态匹配不等同主checkout或真实ACP运行验收。

## 单文件部署Interface与caller

- `agents/acp/runtime.rs:3088–3106`以include_str嵌入整份脚本，ensure_tools_mcp_server写到`project_dir/.screenpipe/screenpipe-tools.mjs`，返回绝对路径。目录/写失败只eprintln并返回None，注册可缺失而不使session整体失败；不是自动恢复成功。
- stdio注册（runtime.rs:3195–3229）传单个脚本路径给config.bun_path，附engine地址/本地key/chat ID/control broker配置。unattended显式设置SCREENPIPE_CHAT_CONTROL_DISABLED。core screenpipe MCP另挂，不是把本文件当core engine HTTP endpoint。
- HTTP分支（runtime.rs:3313–3358）同样stage该单文件，以SCREENPIPE_TOOLS_HTTP_PORT启动，127.0.0.1 ephemeral port，null stdin/stdout、stderr继承；runtime拥有子进程及shutdown。其他core search/package middleware启动属于C119范围，本项未运行它们。
- 因adapter可能用另一cwd启动，裸相对import的新文件会要求新增嵌入/写出/覆盖/失败处理协议；未来若分文件，应独立SDD同时承接这条部署链和测试，不能靠wrapper层或仅仓库import测试证明交付完整。
- 脚本外部Interface是JSON-RPC工具名/顺序/schema、stdin/stdout或HTTP帧、环境配置、tool result/error约定、artifact临时目录与broker协议；没有ESM export给caller使用。工具schema是对agent的说明，dispatch本身不做完整JSON Schema验证。

## transport、配置、状态和错误owner

`apiBase/authHeaders`（`:30–45`）按API_URL→LOCAL_API_URL→port/env默认3030选地址、去尾slash，本地key优先单一变量；base未强制loopback，信任runtime环境，不把源码注释“local”当URL校验。mcpBridgeHeaders另取SESSION_ID或CHAT_SESSION_ID加x-screenpipe-session，普通connection富化查询不全带此session header。

`handle`（`:1230–1278`）同一dispatcher服务两个transport：无id/null视notification无回复；initialize按请求protocol string或缺省2025-06-18，ping空结果；tools/list仅投影name/description/schema；unknown tool -32602、unknown method -32601；工具throw转换为content+isError，而某些HTTP失败返回JSON error字符串不throw，原有差异不擅自统一。

module加载时按routing session可加入start_worktree；httpMode才push核心parity工具，unattended最后splice send_to_chat；工具目录在进程级共享，不按请求动态改。无额外持久catalog或发现memo；HTTP mode由parseInt正数判断，超范围/非法端口及错误监听未全面验收。

stdio（`:1306–1333`）newline JSON、空/坏JSON行跳过，chunk累计超过4,000,000个JS字符则stderr并exit1，异步handle可并发，EOF直接exit0不等待未完成tool。HTTP（`:1340–1394`）loopback监听、/health GET、/mcp前缀、非loopback Origin403、缺Origin允许、非POST405；body超4,000,000字符destroy，请求可以batch且batch内顺序处理，全部notification202，parse错误400/-32700。字符长度不是严格4MiB bytes，不把Origin检查当独立认证或全HTTP安全证明。

chatControlRequest（`:77–125`）从受信环境拿host:port/token，发id/token/action/payload的单行JSON，首行回包要求id匹配且ok，20s定时，统一settled guard销socket；body累积没有独立字节上限。未强制host loopback，正确broker由runtime注入；不能推断任意配置安全。

## 生产工具职责

- query_recordings只向engine /raw_sql POST原query；本文件只查非空，SELECT/WITH/EXPLAIN/LIMIT准入属于engine，不因描述写“read-only”就称脚本已校验SQL。
- search_chats/send_to_chat/start_worktree经core broker而非读取本地会话文件；send要求confirmed=true，unattended不注册send；search的source/limit等继续由broker验证。worktree routing仅特定session前缀可见，脚本不自行操作Git。
- user_profile/skill_manage经engine manage端点；action/部分长度/确认由脚本前置，实际ownership/hash/PII/持久化规则归engine。声明在工具描述中的“只改agent-created”等不等于该脚本自己执行文件保护。
- list_connections/screenpipe_connect_app（`:161–309,603–625,686–764`）从本地connections和MCP元数据富化；native已connected且非mcp保持权威，MCP-OAuth需匹配provider URL且status connected，Composio server存在可生成synthetic tile；owned-default隐藏。连接已就绪立即返，未连接经/v1/connect-request等用户答复，declined不写成connected，网络/timeout退needs_connection sentinel而非自动创建凭据。
- sp_mcp_list_tools/call（`:852–955`）只请求engine MCP注册路由，不从脚本直接连接第三方；列表过滤disabled与指向engine同host/port项，逐目标错误保留；call urlencode id且保留HTTP错误与inner isError语义。呼叫不强制先list或本地验证server enabled，依赖engine会话准入；不得把工具文案当执行门禁。
- save_artifact（`:627–683`）basename清理filename，按session临时目录同名覆盖，utf8/base64写文件后register；类型映射按extension/encoding，注册失败throw但文件可已存在。session本身由环境注入，未同filename一样sanitize；不改变已存在的临时文件/跨会话/collision合同，不在本轮真实执行save。
- live_view（`:765–845`）list摘要/get template/save完整view，save revision=0→expectedRevision null，其他非负整数保原token；id urlencode，错误取engine detail；实际并发写/权限和保留block由engine及caller决定。
- HTTP_PARITY_TOOLS（`:1044–1218`）为http-only宿主提供activity/keyword/elements/frame/meeting/health读取，stdio不重复挂；query白名单、time本地日历归一、purpose→format转换、positive frame/id检查。keyword将q/app_name改engine query/app_names；meeting可追加transcript。多数fetch无timeout/AbortSignal，engineGet错误作为JSON字符串保原形状。

## Pi parity与隐私/资源owner

脚本自称连接富化与Pi扩展同合同，相关来源实际在`apps/screenpipe-app-tauri/src-tauri/assets/extensions/connection-gate.ts`，不是core/extensions同名文件；MCP bridge在`crates/screenpipe-core/assets/extensions/mcp-bridge.ts`。两者运行环境/注册Interface不同，ACP产物只用Node builtins，Pi扩展依赖harness。当前Pi bridge另有AbortSignal/allowlist等实现差异；“faithful port”注释不证明逐分支parity，不在本轮合并规则或关闭相邻候选。

engine拥有认证、真实录制/PII释放、raw SQL写入拒绝、MCP会话权限、artifact/profile/skill持久化；Rust runtime拥有进程/部署/env交接；脚本拥有协议adapter与轻前置。此次未运行真实数据/外发/模型。脚本能发敏感数据/写artifact/请求连接/跨Chat，stdio/http就绪不是安全授权；确认字段和Origin也不替代实际用户授权。

## Depth / Locality / deletion test与保留代价

一个self-contained脚本隐藏两transport、工具目录、broker与本地REST转换，对多个ACP宿主提供能力；删除后这些复杂度须回流每个adapter或功能消失，depth成立。连接富化、parity tool组、tool table与transport确有内部seam，但部署必须整体承接；短期原样保留可避免staging旧副本/单路径启动漂移，不是永久禁止改组织。

保留代价：大工具表和策略移植需要跨Pi/ACP同步，result/error约定不同；大并发/无timeout/body资源、env可信度与session隔离面审阅成本高。未把文件短或单文件本身当depth，也不新造仅透传的engine helper。

## 实际合成检查

[c117-tools-checks.log](c117-tools-checks.log)SHA256=`d8cef6bc717af47c4ce8c91dc9600633f9337c1096bff747a89dcb3032b634f8`，含actual cwd/HEAD、完整argv与exit。选已安装依赖的integration worktree App目录，Node24.19.0、Vitest1.6.1/Vite5.4.21/jsdom24.1.3，**不安装依赖、不用bun x、不启动App/native**。package test分Vitest与Bun；该测试import vitest且在include，Bun分类器不把它排除。

显式Node启动`node_modules/vitest/vitest.mjs run --config vitest.config.ts src-tauri/assets/mcp/__tests__/screenpipe-tools.test.ts`，外裹禁非loopback Seatbelt。通过Python subprocess的cwd选目标树，父进程shell仍在044；最小env仅PATH/temp/locale，外加合成临时HOME/key/session、API_URL指未使用loopback fixture地址，清除继承的真实SCREENPIPE/control/Provider变量。父TZ=UTC；calendar测试子进程自己TZ=America/Los_Angeles、固定2026-08-15T00:07:01Z；process.execPath是明确Node，未把Bun兼容性当已测。

**exit0，1文件5测试通过**，测试192ms，总770ms；Vite CJS deprecated warning原样保留。5项只覆盖initialize/11普通工具schema清单、unknown tool、unattended移send、合成broker token/id回包、HTTP本地日历/白名单字段映射。stdin server无启动fetch，HTTP调用仅127.0.0.1:0合成engine；不读真实Chat或录制。

测试前后integration worktree clean；关键3文件SHA256分别为script `9968fc16542e21386439833032095fedcc5427fbbe9c26b6875915d63d7a9e15`、test `25857d95a19ab1bb228b69a563463b1eb2b1c3b0b777f14bc64b36ba21eb7e5d`、fixed-date `265ce06de836aab14c2badb20d21cbc924f5cfa272e5036e4a1ea2527aa2496a`。相同内容仅支持这些测试输入适用，不声称完整deps树等价或主checkout测试。

## 未执行及行为线索

- C117-B1：单文件staging写失败只跳过注册、写入非事务且旧副本/多会话相同项目并发未完整验证；staging Rust静态测试需acp feature，本轮未为了substring额外启特性构建。
- C117-B2：无timeout fetch/并发dispatch、stdin EOF、4百万字符而非bytes、batch/null JSON与HTTP路径前缀/Origin/无独立auth边界未运行攻击/故障矩阵；不扩大既有保证。
- C117-B3：Composio/provider发现与MCP bridge session headers/allowlist/parity有不同实现，真实OAuth、disabled/server失败/isError及富化tile未验收；不借移植注释判同。
- C117-B4：save_artifact path/session/kind/编码/upsert与注册失败残留、live_view revision并发/保留block未运行；这些实际副作用本轮没有调用。
- C117-B5：raw_sql/read/PII、profile/skill ownership、broker确认与权限总链依赖engine/runtime；5项不能证明真实数据或跨Chat授权安全。

只读研究不混入上述行为修复。真实ACP harness、Bun生产runtime、Windows/Linux、完整HTTP鉴权/Origin/大小、真实工具执行与OS/模型均not-run；候选acceptance不提升为passed，043原生blocked保持。
