# Implementation Plan: MCP stdio 后端客户端职责整理

**Branch**: `feature/mcp-client-responsibilities` | **Date**: 2026-11-25 | **Spec**: [spec.md](spec.md)
**Input**: `specs/041-mcp-client-responsibilities/spec.md`
**代码基线**: `e7203685b6f933116be7a5f9f825b653c775f163`；规划时无产品差异，039仅作历史研究来源。

## Summary

把现有 stdio 客户端的发现、单实例 memo、请求头、Response 与错误合同一起移入内部 `client.ts`，入口直接解构同一函数供现有 caller 使用。保留连接后非 await 预热和惰性宿主标识；不拆目录、资源或 dispatcher，不合并 HTTP transport。先交付测试专用认证隔离，再搬生产实现，最后运行构建产物和包验证。

## Technical Context

- **模块与路径**：`packages/screenpipe-mcp`；index 无 public export，cli.ts 是直接 importer；31处直接 callAPI 调用与 activity-summary/chat-search/workflow 三个既有函数注入保持原样。
- **语言与依赖**：Node >=18、TypeScript 5.9.3/NodeNext/ES2022/strict、Vitest 4.0.18、SDK 1.27.1；本机 Node 24.19.0、Bun 1.4.4。无新增依赖，runtime dependencies 仍为空。已执行 `bun install --frozen-lockfile --ignore-scripts --offline`，exit 0，202 packages；manifest/lock 无差异。
- **接口与调用方**：新增内部 `createScreenpipeClient({ baseUrl: string, clientName: () => McpClient })`，返回 `ensureApiKey(): Promise<string>` 和 `callAPI(endpoint: string, options?: RequestInit): Promise<Response>`。构造只同步读取既有 env key，不调用发现或 getter。错误类不导出；status/bodyText/cause/name/消息均保持。详见 [合同](contracts/client-compatibility.md)。
- **数据与部署**：无持久化格式、配置、部署或权限变化。只 temp HOME、合成 key、随机 loopback 后端；不读实际数据库或凭据，不执行真实认证 CLI/采集/模型/外部连接，不安装。
- **验证工具**：既有 Bun/Vitest/tsc、Bun 三入口 CJS build、Node 实际 stdio 进程、npm pack dry-run 和现有本地 archive 测试；不涉及 App native 或 Rust。
- **性能与资源约束**：保留每候选 30000ms、总 60000ms 余量夹紧、8s initialize 测试窗口、EOF 500ms 产品兜底；fake clock 验证发现预算，不真的等一分钟。无新增 retry/timeout/body cap；fileParallelism:false 避免 dist 被并发重建。

## Constitution Check

规划前与设计后均核对 constitution/AGENTS。

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线与阶段明确；建议不是授权 | spec锁定 e720、R15和既有合同；040仍blocked，独立推进 |
| 复用现有 Module 与 Interface；兼容恢复明确 | 只一个内部 factory，旧caller/三bundle/manifest不变，无透传wrapper |
| 录制持久化、单writer、隐私资源约束 | 不接触writer；认证仍经CLI既有路径，不直接开库；测试exec/fs先隔离 |
| 本地eval与目标平台验证 | 本机实际built stdio与HTTP/包回归；平台候选fixture不冒充Windows/Linux实机 |
| 需求、任务、验收对应 | T001隔离/启动，T002完整客户端，T003产物/兼容；缺必需验证保持blocked |

设计后无原则偏离。无新数据模型，因此不生成 data-model.md。

## Project Structure

### Documentation (this feature)

```text
specs/041-mcp-client-responsibilities/
├── spec.md
├── checklists/requirements.md
├── plan.md
├── research.md
├── contracts/client-compatibility.md
├── quickstart.md
├── tasks.md
├── analysis.md
├── acceptance.md
└── evidence/
```

### Source Code (repository root)

| 路径 | 操作 | 责任与影响 |
|---|---|---|
| packages/screenpipe-mcp/src/test-fixtures/discovery-isolation.cjs | 新建 | 仅测试 Node preload；实际 require('child_process') 的 exec/execFile 不委托真实执行；候选 existsSync 不委托真实探测；记录JSONL审计，支持hang/miss；其余进程启动方法拒绝 |
| packages/screenpipe-mcp/src/discovery-isolation.test.ts | 新建 | 独立证明 preload 的 CommonJS 直接/异步路径确实拦截、标记文件未创建；在运行缺key前先通过 |
| packages/screenpipe-mcp/src/stdio-startup.test.ts | 修改 | 所有子进程temp HOME与preload；缺key测试必须等到真实bundle发现审计事件，挂起发现仍8s内连接；stdout解析失败不再跳过；不减既有断言 |
| packages/screenpipe-mcp/src/client.ts | 新建 | 完整客户端 Module：基线 index:69–266、1066–1106、1115–1154；保原算法，只闭包化 baseUrl/clientName 和同步env状态 |
| packages/screenpipe-mcp/src/index.ts | 修改 | 导入factory；server创建后一次构造并解构；移走原实现与currentMcpRequestId导入，其他块不改 |
| packages/screenpipe-mcp/src/client.test.ts | 新建 | 通过同factory Interface测发现/memo/headers/Response/errors；spy真实CJS builtin对象并恢复，不加生产注入框架 |
| packages/screenpipe-mcp/src/client-transport.test.ts | 新建 | 实际built CLI+loopback，HTTP状态、并发关联ID、不同错误envelope、目录/resource和stdout/stderr合同 |

现有 package/build/HTTP/领域实现不修改。不新增发行文件：client会bundle进原dist入口。生成bundled-skills可能被build重写，需核对不把生成漂移并入Task。

## Implementation & Dependencies

顺序 T001 → T002 → T003，不并行修改共享dist或index。每Task独立本地commit，结尾按会话要求署名。

### T001：可证明的离线startup回归

1. 先build但不运行服务器，检查dist中 `require("child_process")` 的实际取值。若preload不能拦该路径，停下记blocked，不运行缺key。
2. 测试专用preload在加载bundle前修改同一builtin对象：execFile/exec仅异步回调错误或保持pending；任何其他child_process启动方法直接拒绝。对basename为bun/bun.exe/npx/npx.cmd的existsSync只记录并返回合成结果，不委托fs；其余模块加载fs不改。preload本身无真实认证调用。
3. 独立self-check以本应创建marker的Node命令验证拦截，检查审计与marker不存在；再运行启动文件。缺key用例等到bundle的exec审计事件才收尾，不能initialize立刻杀进程而假证隔离。
4. helper为每次spawn新建temp HOME/审计文件，显式env，不继承真实key/URL/BunPath/NODE_OPTIONS；cleanup等close再删自己建的目录。所有非空stdout行JSON解析失败即失败；stderr不含fixture key。挂起发现模式继续保持原8s窗口。
5. 基线产品不变，跑启动和窄回归、typecheck，写实测证据后立即commit。

### T002：完整客户端owner

先写factory合同测试并记录目标Module缺失红测；再从当前基线原块移动，不从039回搬。factory内部维持API_KEY与apiKeyDiscovery、discoverApiKey、两错误类、fetchAPI/callAPI；baseUrl替代闭包常量，clientName getter替代currentMcpClient调用。入口保currentMcpClient函数，直接 `const { ensureApiKey, callAPI } = createScreenpipeClient({ baseUrl: SCREENPIPE_API, clientName: currentMcpClient });`。

测试在factory调用前spy `createRequire(...)("child_process")` 与fs/os及process属性，fake time覆盖平台候选/去重/CLI前缀/30s60s夹紧，验证同Promise并发成功/空/异常memo。fetch stub验证RequestInit/signal/headers最后覆盖、getter/request-id惰性、Response同identity未读、错误完整body和300显示/cause。断言原目录、resources、dispatcher、notification、main/lifecycle逐字不变；无client→index依赖、无错误类新增public export。实跑合同、T001和caller回归/typecheck，记录并commit。

### T003：实际产物兼容与验收

通过built CLI实际发送initialize、tools/list、resources/list/read、并发tools/call，随机loopback后端返回400/401/403/404/500与成功；另用已关闭fixture端口验证不可达。断言header/meta关联、通用isError和export局部无isError保持、stdout每行协议JSON、stderr不泄key。运行现有HTTP、EOF、自包含、allowlist和本地archive测试；不执行安装器。完整重build、typecheck、pack dry-run。保存完整SHA、源码blob/未提交diff、精确命令/退出/限制，完成前咨询advisor；全部必需项通过才勾选并commit，仍not-integrated。

## Migration & Recovery

无数据或配置迁移，不影响运行App。结构失败只停在独立worktree记录blocked，后续修复用新commit，不reset/改写历史。测试只删除自己mkdtemp的fixture，先关闭本测试child/server。dist为本worktree生成目录，build按既有脚本清理；不碰用户目录或其他会话产物。无push/merge/发布/安装/worktree清理授权。

## Validation Plan

精确命令在 [quickstart](quickstart.md)，全部在本worktree MCP包目录执行，测试环境显式清除真实配置。下列是计划，不是通过记录。

| 需求/场景 | 命令或操作 | fixture | 预期 | 证据 |
|---|---|---|---|---|
| FR006前置 | bun run build；rg builtin；bun run test -- src/discovery-isolation.test.ts | 独立preload/marker/audit/temp HOME | 拦实际CJS，无marker/真实探测；失败则缺key blocked | acceptance T001、evidence/t001-isolation.log |
| US1/FR001–002 | bun run test -- src/stdio-startup.test.ts src/stdio-lifecycle.test.ts | preload hang、假key、temp HOME、loopback | initialize<8s，EOF兜底，审计证明bundle走stub | T001/startup.log |
| US1/2/FR001–003 | bun run test -- src/client.test.ts src/api-base.test.ts src/request-context.test.ts src/qualified-value.test.ts | fake clock/native builtin spy/fetch | 完整合同全过，发现至多一次 | T002/client.log |
| FR004/005 | 原非客户端块逐字对照；caller回归见quickstart | 当前实施基线 | caller无需wrapper，非客户端不变 | T002/结构证据 |
| US2/SC002–003 | bun run test -- src/client-transport.test.ts + quickstart最终回归组 | 实际built CLI/loopback | 错误/关联ID/目录/resource/HTTP/EOF/自包含全过 | T003/transport、regression.log |
| SC003 | bun run typecheck；bun run build；bun run verify:pack | 锁依赖、无网络、npm dry-run | exit0；生成物/manifest/lock无意外diff | typecheck/build/pack.log |
| SC004 | git diff --check；逐Task提交、队列更新 | 本地分支 | 事实可恢复，未集成，040不自动关闭 | acceptance/总控 |

跨平台真实认证、真实引擎/采集、App native、模型/外部业务、安装与集成均不执行；不是本片必需验收的替代品。
