# 041 实际验收记录

## 基线、授权与当前状态

- 实施基线：`e7203685b6f933116be7a5f9f825b653c775f163`，本地Master-2；index blob `ed040b067a5071f076905a70786fa50112f7149e`。
- 分支/worktree：`feature/mcp-client-responsibilities` / `.claude/worktrees/feature+mcp-client-responsibilities`。
- 平台：macOS arm64，Node24.19.0/Bun1.4.4，Vitest4.0.18/TS5.9.3。
- 只有合成temp HOME/fixture key/loopback；不运行真实认证CLI、真实引擎/录制、模型/外部业务，不安装/push/merge/清理worktree。
- **当前：T001/T002 passed；T003 not-run，整个切片未完成、not-integrated。**040:T004保持独立blocked。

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


## T003 — 实际产物与兼容验收（not-run）

尚未运行最终合同/transport/HTTP/pack验证，不可标片完成。

## 任务提交与集成

T001=`fa47ddb35ea55dae39badd077ac3fe1272b238a3`；T002与本记录同行提交，后续Task/总控记录SHA；T003未提交。全部not-integrated，没有修改Master-2或运行App。日志仅去除ANSI颜色与末尾空行，结果内容不变。
