# 041 离线验证指南

## 前提与安全顺序

仅本片worktree `feature+mcp-client-responsibilities` 的 `packages/screenpipe-mcp`。Node24.19.0、Bun1.4.4与锁依赖已在本地cache。无需真实App、引擎或凭据。不要使用bunx联网补工具。

```sh
cd /Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe/.claude/worktrees/feature+mcp-client-responsibilities/packages/screenpipe-mcp
bun install --frozen-lockfile --ignore-scripts --offline
```

该安装已实跑exit0。下列是计划命令，实际结果看acceptance。所有测试child显式temp HOME/fixture env；命令外层也剥离真实配置，且不传递原NODE_OPTIONS。

```sh
unset SCREENPIPE_LOCAL_API_KEY SCREENPIPE_API_KEY SCREENPIPE_LOCAL_API_URL SCREENPIPE_API_URL SCREENPIPE_LOCAL_API_PORT SCREENPIPE_BUN_PATH SCREENPIPE_MCP_CLIENT NODE_OPTIONS
export SCREENPIPE_LOCAL_API_KEY=fixture-key-sdd041
export SCREENPIPE_API_URL=http://127.0.0.1:59999
```

## T001 必须先证明隔离

```sh
bun run build
rg -n 'require\("child_process"\)|__require\("child_process"\)' dist/index.js
bun run test -- src/discovery-isolation.test.ts
```

必须看到产物取builtin的实际路径；self-check直接require并尝试执行带marker写入的Node命令，断言审计捕获且marker不存在，候选探测是合成结果。**若此步失败，不能运行下一命令或任何缺key用例**。测试preload不是产品配置。

```sh
bun run test -- src/stdio-startup.test.ts src/stdio-lifecycle.test.ts src/api-base.test.ts src/request-context.test.ts src/qualified-value.test.ts
bun run typecheck
```

缺key测试必须有bundle发现审计，hang仍8s内initialize；stdout每非空行JSON，stderr无fixture key。baseline产品应无diff。

## T002 客户端合同与caller

```sh
bun run test -- src/client.test.ts src/discovery-isolation.test.ts src/stdio-startup.test.ts src/stdio-lifecycle.test.ts src/api-base.test.ts src/request-context.test.ts src/qualified-value.test.ts src/activity-summary-tool.test.ts src/chat-search.test.ts src/workflow-tools.test.ts
bun run typecheck
```

首次client缺Module红测仅表示结构未实现，必须记录；实施后所有合同通过。断言原非客户端块逐字不变、client不回导index、没有新public出口。fake clock不真实等60秒。

## T003 实际产物与包

```sh
bun run typecheck
bun run build
bun run test -- src/client.test.ts src/client-transport.test.ts src/discovery-isolation.test.ts src/stdio-startup.test.ts src/stdio-lifecycle.test.ts src/api-base.test.ts src/request-context.test.ts src/qualified-value.test.ts src/screen-search.test.ts src/workflow-transport.test.ts src/chat-search-transport.test.ts src/http-server.test.ts src/http-origin.test.ts src/search-result.test.ts src/activity-summary-tool.test.ts src/pack-contents.test.ts src/self-contained-pack.test.ts src/bundled-skills-transport.test.ts src/installers.test.ts
bun run verify:pack
git diff --check
git status --short
```

built transport测试实际启动dist/cli.js并交互，不只是import内部函数：initialize→目录/resource→tools/call，loopback后端验证HTTP错误/并发ID/原不同envelope。生命周期现有测试验证EOF与另一client存活。HTTP不复用新client。pack是本地dry-run；installers测试仅临时解压/校验，不执行安装。

每次build后核对generated/bundled-skills.ts与manifest/lock无漂移；本worktreedist生成物不提交。fileParallelism:false保持。

## 证据与限制

acceptance逐阶段记录完整HEAD、未提交diff/最终blob、命令/退出、测试数、失败与fixture；日志写evidence。子进程与loopback server结束后才清自己mkdtemp目录。不检查实际用户HOME/录制/凭据，不启动采集，不调用付费模型/外部业务，不push/merge/安装/清理worktree。040仍独立blocked。
