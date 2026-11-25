# 042 本地验证指南

## 前提与生命周期

工作树根（以下记`FIX`）：
`/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe/.claude/worktrees/fix+workflow-editor-eval`

040根（以下记`UI`）：
`/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe/.claude/worktrees/feature+workflow-ui-responsibilities`

两个根均为独立worktree，不进入原checkout。依赖仅本地离线缓存：

```sh
# cwd: FIX/apps/screenpipe-workflows-web
bun install --frozen-lockfile --ignore-scripts --offline
```

已执行exit0/168包；未改lock/manifest。浏览器使用已有系统Chrome，禁止下载。应用运行前必须隔离自检通过。先用`lsof -nP -iTCP:1431 -sTCP:LISTEN`、1432确认空闲；若占用不结束他人进程，记录blocked或选择空闲端口并在证据记录。这里空端口lsof exit1是未发现listener，不是测试失败。

## T001

cwd: `FIX/apps/screenpipe-workflows-web`

```sh
node --check scripts/editor-eval-isolation.cjs
node --check scripts/editor-eval-isolation.test.cjs
node --test scripts/editor-eval-isolation.test.cjs
bun run typecheck
```

通过后才启动本片服务（独立后台task，由本会话保留task ID，完成后TaskStop该ID）：

```sh
NEXT_TELEMETRY_DISABLED=1 bun run dev --hostname 127.0.0.1 --port 1431
```

另命令在同app目录运行原脚本（只有安全Module/preload新增，脚本原文不改）：

```sh
NODE_OPTIONS="--require=$PWD/scripts/editor-eval-isolation.cjs" \
WORKFLOWS_PREVIEW_URL=http://127.0.0.1:1431/preview \
WORKFLOW_EDITOR_ARTIFACTS="$(mktemp -d /private/tmp/sdd042-baseline.XXXXXX)" \
bun run test:editor
```

预期旧入口失败，记录实际退出和后续not-run；若结果不同先分析，不能预填失败。T001的成功是安全隔离与可信复现，不是完整产品验收。

## T002 本片完整验收

cwd同上，外层`set -o pipefail`，tee日志不能掩盖失败：

```sh
node --test scripts/editor-eval-isolation.test.cjs
node --check scripts/eval-workflow-editor.cjs
bun run typecheck
WORKFLOWS_PREVIEW_URL=http://127.0.0.1:1431/preview \
WORKFLOW_EDITOR_ARTIFACTS="$(mktemp -d /private/tmp/sdd042-fixed.XXXXXX)" \
bun run test:editor
```

修复脚本本身加载相同隔离Module；不再需要NODE_OPTIONS。脚本必要时使用现有`catalog`参数加载fixture持久层，不注入期望编辑内容。

## T002 对040运行同一工具

先实核UI HEAD/status及其file:包副本逐字相同；若依赖副本过期，先本地离线`bun install --frozen-lockfile --ignore-scripts --offline`，再做`diff -qr`，不盲目复制/删除。保留UI生产无diff。

cwd: `UI/apps/screenpipe-workflows-web`，启动第二个本会话后台task：

```sh
NEXT_TELEMETRY_DISABLED=1 bun run dev --hostname 127.0.0.1 --port 1432
```

cwd: `FIX/apps/screenpipe-workflows-web`：

```sh
WORKFLOWS_PREVIEW_URL=http://127.0.0.1:1432/preview \
WORKFLOW_EDITOR_ARTIFACTS="$(mktemp -d /private/tmp/sdd042-ui040.XXXXXX)" \
node scripts/eval-workflow-editor.cjs
```

两个运行工具路径一致，运行前后`shasum -a 256 scripts/eval-workflow-editor.cjs scripts/editor-eval-isolation.cjs`一致；两个server的工作目录、HEAD、源码包与副本一致性分别保存。全流程零失败/pageerror才可通过。

## 收尾

```sh
# cwd: FIX
 git diff --check
 git diff --exit-code -- packages/workflows-ui apps/screenpipe-workflows-web/app apps/screenpipe-workflows-web/package.json apps/screenpipe-workflows-web/bun.lock
# cwd: UI
 git status --short
```

保存精确输出/退出/时间/完整SHA/diff/指纹与限制，必要截图实际查看，不把自动保存截图当人工查看。停掉本会话两个dev task，不结束其他进程；浏览器由脚本finally关闭。Task通过后立即本地commit，若必需项blocked则不勾完成。040的T004还需它自己计划的全部适用检查；本片日志仅提供完整editor项，不自动代替其他验收。
