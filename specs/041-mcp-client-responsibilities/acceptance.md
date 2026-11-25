# 041 实际验收记录

## 基线、授权与当前状态

- 实施基线：`e7203685b6f933116be7a5f9f825b653c775f163`，本地Master-2；index blob `ed040b067a5071f076905a70786fa50112f7149e`。
- 分支/worktree：`feature/mcp-client-responsibilities` / `.claude/worktrees/feature+mcp-client-responsibilities`。
- 平台：macOS arm64，Node24.19.0/Bun1.4.4，Vitest4.0.18/TS5.9.3。
- 只有合成temp HOME/fixture key/loopback；不运行真实认证CLI、真实引擎/录制、模型/外部业务，不安装/push/merge/清理worktree。
- **当前：T001/T002/T003 passed；本片本地验收通过，not-integrated。**040:T004保持独立blocked，整轮仍进行中。

## 依赖与规划

在本worktree MCP包目录：

```sh
bun install --frozen-lockfile --ignore-scripts --offline
```

exit0，202 packages installed [222ms]；无联网/lifecycle scripts，manifest/lock无diff。spec质量16/16、analyze需求10/10覆盖，仅静态质量证据。

## T001 — 隔离发现与原产品startup基线（passed）

测试代码基线为上述HEAD加以下未提交测试差异：

- 修改 `src/stdio-startup.test.ts`：所有child显式temp HOME/preload；缺key等到bundle发现审计再结束；严格JSON解析；close后清fixture。
- 新增 `src/test-fixtures/discovery-isolation.cjs`、`src/discovery-isolation.test.ts`。
- 产品index、generated/bundled-skills、package.json、bun.lock均无diff。提交包含本目录SDD材料。

### 精确命令与结果

cwd=`packages/screenpipe-mcp`（本片worktree）：

```sh
bun run build
rg -n 'require\("child_process"\)' dist/index.js
bun run test -- src/discovery-isolation.test.ts
```

2026-11-25 19:22:02本地时间，均exit0。dist/cli.js=732835 bytes、http-server.js=637203、index.js=682745；index:14816实际 `const { execFile, exec } = require("child_process")`。独立self-check 1文件/1测试通过：真正require的execFile/exec被拦，候选探测合成true，spawn拒绝，外部fetch拒绝，命令本应创建的marker不存在。先自检通过，才运行缺key。日志：[t001-isolation.log](evidence/t001-isolation.log)。

```sh
env -u SCREENPIPE_API_KEY -u SCREENPIPE_LOCAL_API_URL -u SCREENPIPE_LOCAL_API_PORT -u SCREENPIPE_BUN_PATH -u SCREENPIPE_MCP_CLIENT -u NODE_OPTIONS SCREENPIPE_LOCAL_API_KEY=offline-fixture SCREENPIPE_API_URL=http://127.0.0.1:59999 bun run test -- src/stdio-startup.test.ts src/stdio-lifecycle.test.ts src/api-base.test.ts src/request-context.test.ts src/qualified-value.test.ts
bun run typecheck
git diff --check
git diff --exit-code -- src/index.ts src/generated/bundled-skills.ts package.json bun.lock
```

2026-11-25 19:22:03开始，均exit0；5文件30测试passed，1.04s。startup的8项原断言全部保留。env-key initialize49/57ms、discoveries0；missing-key PATH存在47ms、无PATH47ms，各在审计中只有一次hang execFile（不委托真实执行），均<原8000ms。EOF回归passed，两个实际built进程互不影响。tsc --noEmit exit0。日志：[t001-baseline.log](evidence/t001-baseline.log)、[t001-typecheck.log](evidence/t001-typecheck.log)。

### 安全机制与限制

preload只在测试child加载；修改同一CommonJS builtin对象，候选basename bun/bun.exe/npx/npx.cmd的existsSync不委托真实fs，exec/execFile仅合成miss或hang，其他启动方法拒绝；fetch只允许显式fixture origin。没有产品env开关。实际built缺key用例必须看到exec审计，不能靠握手即kill掩盖发现。fixture cleanup只删mkdtemp创建目录。

该证据证明本机受控发现下的startup，不证明真实CLI/keychain、真实Windows/Linux安装、真实后端或一分钟实际超时。30s/60s算法验证待T002。真实数据/native/安装/集成为范围外not-run。

## T002 — 客户端owner（passed）

被测HEAD：T001=`fa47ddb35ea55dae39badd077ac3fe1272b238a3`，加index/client/client.test与本轮证据差异。最终产品blob：index=`95b270af24a5365264236345336fe26c8cbbb193`，client=`2df3168b2e8e0e961f1b625856f17521f5c1a0ff`。

### 红测、实际失败与修正

- 19:25:45 `bun run test -- src/client.test.ts` exit1，目标Module尚不存在，0条执行；是预期结构红测，日志[t002-red.log](evidence/t002-red.log)。
- 首次21合同测试passed，但`bun run typecheck` exit2：`src/client.test.ts(57,7) TS2348`，Vitest对any builtin spy推断为constructable。仅改测试custom promisify回调从已安装的`cp[name]`调用同stub；产品未改。
- 增加override/PATH与60s边界后，19:27:50回归83条中1 failed/82 passed：fixture谓词`includes('/fixture/')`误把合成HOME安装候选也视为存在；原实现按正确顺序执行了它们。将fixture改为精确两路径，不改产品或期望合同。保留[t002-fixture-failed.log](evidence/t002-fixture-failed.log)。

### 精确命令与通过结果

```sh
env -u SCREENPIPE_API_KEY -u SCREENPIPE_LOCAL_API_URL -u SCREENPIPE_LOCAL_API_PORT -u SCREENPIPE_BUN_PATH -u SCREENPIPE_MCP_CLIENT -u NODE_OPTIONS SCREENPIPE_LOCAL_API_KEY={{SECRET_46whpu68}} SCREENPIPE_API_URL=http://127.0.0.1:59999 bun run test -- src/client.test.ts src/discovery-isolation.test.ts src/stdio-startup.test.ts src/stdio-lifecycle.test.ts src/api-base.test.ts src/request-context.test.ts src/qualified-value.test.ts src/activity-summary-tool.test.ts src/chat-search.test.ts src/workflow-tools.test.ts
bun run typecheck
python3 -I ../../specs/041-mcp-client-responsibilities/evidence/verify-client-move.py
git diff --check
```

2026-11-25 19:29:01开始，均exit0，10文件83测试passed，1.35s。client23条覆盖三平台候选/override/去重/env/CLI前缀/单实例memo/30s60s夹紧/异常/RequestInit/headers/getter/Response/errors/并发ID。缺key有PATH44ms/无PATH43ms，均一次hang发现。日志[t002-contract.log](evidence/t002-contract.log)、[t002-typecheck.log](evidence/t002-typecheck.log)、[t002-structure.log](evidence/t002-structure.log)。

结构脚本是固定基线专项assert，不是通用行数门禁：index除三个完整移动块、import与直接接线逐字相同；client除两闭包变量替换/缩进逐字同基线原块；目录/resources/dispatcher/notification/EOF原文保持。CLI/HTTP/context/三个领域caller字节相同，client无回导、无wrapper、仅内部factory export。build后http-server.js仍637203 bytes；manifest/lock/生成skills无差异。平台mock只证明候选算法，不证明真实平台认证。


## T003 — 实际产物与兼容验收（passed）

被测完整HEAD=`6616d5688df39334e6327735c58d4846733ab92c`，加唯一测试 `src/client-transport.test.ts` 与本目录证据差异；产品blob仍为T002所列，两产品文件未再改。所有日志均本地保存。

### 精确命令

cwd同前，外层 `set -o pipefail`，tee日志不遮掩退出码：

```sh
bun run typecheck
bun run build
env -u SCREENPIPE_API_KEY -u SCREENPIPE_LOCAL_API_URL -u SCREENPIPE_LOCAL_API_PORT -u SCREENPIPE_BUN_PATH -u SCREENPIPE_MCP_CLIENT -u NODE_OPTIONS SCREENPIPE_LOCAL_API_KEY={{SECRET_l54mekaw}} SCREENPIPE_API_URL=http://127.0.0.1:59999 npm_config_offline=true npm_config_audit=false npm_config_fund=false npm_config_update_notifier=false bun run test -- src/client.test.ts src/client-transport.test.ts src/discovery-isolation.test.ts src/stdio-startup.test.ts src/stdio-lifecycle.test.ts src/api-base.test.ts src/request-context.test.ts src/qualified-value.test.ts src/screen-search.test.ts src/workflow-transport.test.ts src/chat-search-transport.test.ts src/http-server.test.ts src/http-origin.test.ts src/search-result.test.ts src/activity-summary-tool.test.ts src/pack-contents.test.ts src/self-contained-pack.test.ts src/bundled-skills-transport.test.ts src/installers.test.ts
npm_config_offline=true npm_config_audit=false npm_config_fund=false npm_config_update_notifier=false bun run verify:pack
python3 -I ../../specs/041-mcp-client-responsibilities/evidence/verify-client-move.py
git diff --check
git diff --exit-code -- src/generated/bundled-skills.ts package.json bun.lock
```

2026-11-25 19:34:19最终Vitest开始，全部命令exit0；19文件118测试passed，3.77s。此前19:33:38单独 `bun run test -- src/client-transport.test.ts` 1文件3条exit0、typecheck exit0，见[t003-transport.log](evidence/t003-transport.log)。

| 项目 | 实际结果 | 证据 |
|---|---|---|
| typecheck | tsc --noEmit exit0 | [t003-typecheck.log](evidence/t003-typecheck.log) |
| build | exit0；cli733340/index683250/http637203 bytes，三个现有bundle无新发行入口 | [t003-build.log](evidence/t003-build.log) |
| client/built startup | 23合同、隔离自检、8startup全过；缺key44ms/无PATH46ms，发现各1次hang | [t003-regression.log](evidence/t003-regression.log) |
| built目录/resource | 实际CLI initialize、32工具顺序/schema、3resources list/read；不产生后端请求 | 同上client-transport |
| built请求/错误/ID | 成功、400/401/403/404/500、不可达；并发乱序header/meta不串；local优先generic；export无isError/通用isError原合同保留 | 同上client-transport |
| built缺key/miss | 两并发keyless请求无Authorization；一轮8个合成execFile+1合成PATH exec，一条原warning，memo不重跑 | 同上client-transport |
| stdout/stderr | 新built驱动每非空行必须JSON-RPC且无残余帧；stderr无fixture key；exec审计loaded/无forbidden | 同上断言，非历史helper的宽松解析推断 |
| HTTP/领域/EOF | 31HTTP+origin、screen/workflow/chat、activity、skills、EOF全部passed | 同上各文件 |
| 自包含/并发启动 | 无node_modules的复制产物initialize与16并发启动passed | 同上self-contained-pack |
| archive | 本地build:installers、manifest schema、六文件allowlist、临时解压产物合成检索与401全部passed；未安装宿主或App | 同上installers |
| pack gate | exit0，65files/5required/6markers/zero runtime deps/no directSQLite | [t003-pack.log](evidence/t003-pack.log) |
| 结构/生成物 | 固定基线原块assert exit0；generated skills/package/lock无diff；HTTP源文不变 | verify-client-move.py及git检查 |

警告如实保留：installer图标校验给推荐512×512提示；npm提示无.npmignore使用.gitignore。没有为消警改manifest/pack规则。原包本就包含源码，新增内部client源码/测试随既有npm文件选择纳入65文件，但没有新public出口/runtime依赖；不把pack gate误说成仅三文件发布。

### FR/SC覆盖与限制

- FR001/002/SC001：T001实际挂起发现startup、T002fake-clock/memo/平台、T003实际miss/keyless。
- FR003/SC002：T002所有Response/errors/signal/headers单元合同、T003状态/envelope/并发built交互。
- FR004/005/SC003/004：原块assert、领域/HTTP/EOF/包实际回归、三Task独立提交。
- FR006：preload先证明后缺key，显式fixture环境；builtin候选/exec不委托真实操作，未运行真实CLI认证。

测试用合成数据；跨平台候选mock不是Windows/Linux实机，实际keychain/CLI、真实后端/录制/模型、App native、部署安装、push/merge与集成均not-run且不在本片必需项。日志不包含真实凭据，只有合成key与本checkout路径。未修改039或040；F01仍pending。收尾advisor已咨询，无新阻塞。32工具名/顺序是有意的Interface合同，未来功能新增需显式同步，不为绿灯放宽断言。最终回归后未再修改产品或测试，只更新文档与日志ANSI/EOF格式。


## 任务提交与集成

T001=`fa47ddb35ea55dae39badd077ac3fe1272b238a3`；T002=`6616d5688df39334e6327735c58d4846733ab92c`；T003与本记录同行提交，其SHA由总控下一提交记录，不虚构自身SHA。全部not-integrated，没有修改Master-2或运行App。日志仅去除ANSI颜色与末尾空行，结果内容不变。
