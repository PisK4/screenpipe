# 041 实际验收记录

## 基线、授权与当前状态

- 实施基线：`e7203685b6f933116be7a5f9f825b653c775f163`，本地Master-2；index blob `ed040b067a5071f076905a70786fa50112f7149e`。
- 分支/worktree：`feature/mcp-client-responsibilities` / `.claude/worktrees/feature+mcp-client-responsibilities`。
- 平台：macOS arm64，Node24.19.0/Bun1.4.4，Vitest4.0.18/TS5.9.3。
- 只有合成temp HOME/fixture key/loopback；不运行真实认证CLI、真实引擎/录制、模型/外部业务，不安装/push/merge/清理worktree。
- **当前：T001 passed；T002/T003 not-run，整个切片未完成、not-integrated。**040:T004保持独立blocked。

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

## T002 — 客户端owner（not-run）

尚未改产品，尚无client.ts；不可由T001通过推断本项通过。

## T003 — 实际产物与兼容验收（not-run）

尚未运行最终合同/transport/HTTP/pack验证，不可标片完成。

## 任务提交与集成

T001提交记录由后续任务与总控保存；当前文档与T001测试同行提交。T002/T003未提交。全部not-integrated，没有修改Master-2或运行App。
