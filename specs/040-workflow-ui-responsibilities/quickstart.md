# 040 合成验证指南

在 `feature/workflow-ui-responsibilities` worktree操作，不用原checkout；完整命令集见 [plan.md](./plan.md#validation-plan)，实际状态见 [acceptance.md](./acceptance.md)。

1. 核对HEAD、分支、diff和Bun版本；隔离准备两个宿主依赖。Web用 `bun install --frozen-lockfile --ignore-scripts`；App本轮用APFS clone副本。不能把file:包旧副本当新代码。
2. 每次移动后从仓库根同步：`cp -R packages/workflows-ui/src/. apps/screenpipe-app-tauri/node_modules/@screenpipe/workflows-ui/src/`，Web同理。Web的file:安装可能含硬链接；cp报告identical时先只读检查samefile，不删除目录或强行覆盖。`diff -qr`比较两个宿主包src均必须无差异，才算源码一致。仅写本worktree忽略目录。
3. App目录运行plan的精确Vitest组与 `bun run typecheck`；Web运行 `bun run typecheck`。
4. 按plan执行两个build，禁遥测，App i18n=off、禁artifact缓存。新worktree没有旧.next/out；只处理本轮生成物。
5. 启动Web的127.0.0.1:1431，访问 `/preview`，执行已有test:editor；启动Desktop `SCREENPIPE_WEB_PORT=1440 SCREENPIPE_I18N_MODE=off NEXT_TELEMETRY_DISABLED=1 bun run dev:web`，访问 `/home?mode=workflows`。先核对端口不占用，不结束别会话进程。浏览器隔离profile，仅fixture，不访问真实3030/外部服务。
6. 验证list→detail→命令面板/Context→返回、窄屏与草稿；保存命令、退出、日志/截图位置和page errors。结束仅本次启动的进程。
7. 每Task立即独立本地commit，不push/merge/安装。缺任一必需验证，slice保持failed/blocked/not-run，不能标完成。

不能据此声称OS拖动/原生窗口、真实模型、引擎或录制通过；本片未修改这些路径，也不运行它们。
