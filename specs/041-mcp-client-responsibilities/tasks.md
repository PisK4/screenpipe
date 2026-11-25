# Tasks: MCP stdio 后端客户端职责整理

**Input**: 本目录spec/plan/research/contracts/quickstart。
**代码基线**: `e7203685b6f933116be7a5f9f825b653c775f163`。

## Format & Evidence

三项均为独立可检查交付，不另拆setup/文档占位。每项完成立即本地commit，署名遵守会话要求。failed/blocked/not-run不勾完成；没有push/merge/安装/真实数据操作授权。测试用合成数据，preload证明之前禁止跑缺key。

## Phase 1: User Story 1 - 安全验证连接与发现 (P1)

**Goal**: FR001/002/006；基线产品不变，能在真实built入口验证原连接行为而不执行真实认证。
**Independent Test**: 首先 `bun run build` 与dist builtin检查，再单独 `bun run test -- src/discovery-isolation.test.ts` 通过后才运行quickstart T001测试组。构建/探测不通过则停止缺key测试。
**Dependencies**: 锁依赖离线准备已完成；无其他Task。

- [x] T001 [US1] 在 `packages/screenpipe-mcp/src/test-fixtures/discovery-isolation.cjs`、`src/discovery-isolation.test.ts` 和 `src/stdio-startup.test.ts` 完成实际CommonJS执行/候选探测隔离、自检与built startup基线，对应FR001/002/006、SC001/003；精确命令和结果写本目录 `acceptance.md`/`evidence/`，完成立即commit。

执行步骤：
1. build并核对实际require builtin路径和生成diff，不启动服务器。
2. 先创建独立self-check：真实require child_process调用带marker写入的Node命令，原实现不应被委托；审计必须有记录、marker不存在，候选existsSync必须为合成值。测试fixture先于运行产品加载。
3. preload拦execFile/exec并覆盖promisify callback所需语义；其余启动方法拒绝；bun/npx候选探测不委托真实fs。支持hang/miss。所有新源码按项目header，新增说明用中文。
4. startup helper所有child用新temp HOME/显式env/NODE_OPTIONS；等close再清理。缺key用例等待bundle的发现审计才结束，hang仍8s内initialize；严格JSON stdout与stderr不泄fixture key；原测试断言不减。
5. 实跑quickstart T001完整组、typecheck和git diff --check；确认index产品不变、manifest/lock/生成物无漂移，记录并commit。

## Phase 2: User Story 2 - 单一客户端owner保留全部合同 (P1)

**Goal**: FR001–005；US1共享的发现状态与US2请求规则一并封装，不能割开同一状态owner。
**Independent Test**: factory合同+startup/caller回归+typecheck；原非客户端块逐字对照。
**Dependencies**: T001 passed并已commit。

- [x] T002 [US2] 在 `packages/screenpipe-mcp/src/client.test.ts` 先写并运行factory合同红测，再由当前 `src/index.ts` 把完整发现/memo/errors/fetch/callAPI移至 `src/client.ts` 并直接接线，对应FR001–005、SC001/002/004；实跑quickstart T002组、typecheck和结构断言，将证据写 `acceptance.md` 后立即commit。

执行步骤：
1. 新测试跨同factory Interface；同一createRequire builtin对象spy必须在调用前装好，完整恢复process.env/platform/execPath/fs/os/clock/fetch，测试中不运行真实CLI。
2. 覆盖构造/getter无副作用；env local/generic/空/nonsp；三平台候选顺序/去重/runner/CLI前缀；30000/60000余量夹紧；并发/成功/空/异常memo。
3. 覆盖options/signal/body、caller headers最后覆盖、HeadersInit展开既有语义、动态getter/request-id、成功Response同identity未消费；400/401/403/404/500/不可读body/300显示/完整bodyText/abort及cause。
4. factory精确Interface见contracts；入口server后一次解构，保currentMcpClient与main原文。只闭包化baseUrl与getter，不增加wrapper/Adapter框架/public errors。
5. 比较当前基线非客户端块原文，核对所有caller/HTTP图/打包配置不变；跑quickstart T002命令与diff检查，记录后commit。

## Phase 3: 实际产物与兼容验收

**Goal**: 全FR/SC，尤其FR004/006与SC002–004；不把单元通过代替真实入口交互。
**Independent Test**: built CLI→initialize→目录/resources→并发tool calls，与loopback返回值/头、严格协议stdout一并检查；完整相关回归/pack。
**Dependencies**: T002 passed并已commit。

- [x] T003 在 `packages/screenpipe-mcp/src/client-transport.test.ts` 完成实际built CLI合成交互，运行 `quickstart.md` T003全部命令，复核HTTP/EOF/自包含/allowlist/本地installer archive与原非客户端块，对应全部SC；保存 `acceptance.md`/`evidence/`，咨询advisor并处理实际问题，必需项全部通过才勾选、立即commit。

执行步骤：
1. built CLI/env假key/temp HOME/preload与随机loopback，覆盖成功和400/401/403/404/500/不可达；通用isError与export无isError原envelope。
2. 并发工具请求header/meta ID不串；检查目录顺序/schema/resources/read与基线合同，stdout非空行全为JSON、stderr不含fixture token；关闭本测试child/server。
3. 执行quickstart最终typecheck/build/19文件回归组/verify:pack/diff检查，不安装；每次build核对generated/bundled-skills与锁/manifest。
4. acceptance写完整被测SHA、未提交diff/最终源码blob、精确命令/退出/实际数/限制，不引用历史pass；完成前advisor。真实认证/平台/采集/native/模型/集成保持范围外not-run。
5. 勾本Task并commit；总控独立记录真实SHA/验收/not-integrated，不自动关闭040或F01。

## Dependencies & Execution Order

T001 → T002 → T003。三项都接触同包生成dist与共享证据，不能并行，故无[P]。可独立进行其他职责群的静态调查，但不得修改本片共享文件。

T001是最小安全验证交付，不是产品完成；完整片交付必须三项全过。US1发现状态的合同在T002补全，US2实际产物在T003补全，不冒称故事提前完成。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证任务与证据 |
|---|---|---|
| US1/FR001/002/SC001 | T001、T002 | startup隔离审计、client fake-clock/memo、EOF回归 |
| US2/FR003/SC002 | T002、T003 | client Response/errors/headers + built状态/envelope/ID |
| FR004/SC003 | T002、T003 | 非客户端原块、caller、HTTP、自包含/包与实际CLI |
| FR005/SC004 | T002、T003 | 单owner、无wrapper/回导/public出口、逐Task SHA |
| FR006 | T001、T002、T003 | preload先证明、所有fixture隔离、实际证据与限制 |

## Blocked & Remaining Work

T001 passed：隔离自检1条、基线5文件30条。T002 passed：10文件83条、typecheck/原块/diff检查exit0；详见acceptance。T003 passed：19文件118条、type/build/verify:pack与结构检查exit0，收尾advisor无新阻塞。本片本地验收passed，仍not-integrated。040:T004与F01仍在独立总控，不是本片验收通过的推论。所有分支未集成。
