# Implementation Plan: 恢复完整工作流编辑器离线验收

**Branch**: `fix/workflow-editor-eval` | **Date**: 2026-11-25 | **Spec**: [spec.md](spec.md)
**Input**: `specs/042-workflow-editor-eval/spec.md`
**代码基线**: `e7203685b6f933116be7a5f9f825b653c775f163`，产品无差异。

## Summary

复用现有Playwright脚本与合成preview；先增加仅测试的网络/新context/异常护栏并实际复现原脚本失败，再按现行Interface更新oracle。保留全部仍有效原场景意图；历史已替换交互引用具体提交并测现行等价行为（contracts已列），不把缺少selector当退役证据。用同一脚本路径依次对本片1431和040的1432宿主验证，不集成产品。

## Technical Context

- Web Next15.5.21/React18.3.1，Playwright1.58.2，TS5.9.3；本机Node24.19.0/Bun1.4.4。无新依赖，锁安装168包已离线完成。
- 唯一生产caller：package.json `test:editor`；其他eval不改，共享UI/fixture/preview/manifest/lock保持原样。
- 数据仅新浏览器context local/sessionStorage与合成fixture，无真实SQLite/录制/认证。用已有系统Chrome，不下载。
- 当前Interface：WorkflowCard单button含heading；fixture restore补`wf-preview-${index}`；`catalog`非空参数使initialAnalysis=null，从fixture platform加载；WorkflowEditor默认walkthrough，可点Steps显示全部步骤；700ms debounce。
- 使用Playwright现有route与routeWebSocket，在导航前装好；serviceWorkers禁止。保护全部newContext/newPage，记录pageerror。此为测试进程/页面级限制，不声称OS网络沙箱。
- 不新增统一Adapter框架；一个测试专用隔离Module隐藏重复的context网络/异常安装；删除它会使旧证据/主/触摸三个caller重复安全规则。

## Constitution Check

| 检查 | 规划前/后结论 |
|---|---|
| 有界、基线、授权 | 仅F01测试工具；整轮授权逐Task本地commit，无集成/安装授权 |
| 复用与兼容 | 保留test:editor；全部旧意图逐项映射，不修改生产/fixture |
| 录制/单writer/隐私 | 不触生产写入；网络只放行指定preview origin，拒绝3030 |
| 实际eval/平台 | 自检先于应用；双基线完整浏览器，typecheck及Git检查；无native变更 |
| 状态与证据 | 精确HEAD/diff/工具hash/命令/退出，失败与后续not-run不变passed；T002最终双基线完整通过，040仍需在自身T004记录整片验收状态 |

## Project Structure

| 路径 | 操作 | 职责与调用 |
|---|---|---|
| `apps/screenpipe-workflows-web/scripts/editor-eval-isolation.cjs` | 新增 | 测试专用Playwright隔离、URL校验、全context guard、pageerror/audit；可用作原脚本preload，修复脚本直接require |
| `apps/screenpipe-workflows-web/scripts/editor-eval-isolation.test.cjs` | 新增 | node:test真实浏览器+本地HTTP/upgrade计数证明隔离；另一个context也受同护栏 |
| `apps/screenpipe-workflows-web/scripts/eval-workflow-editor.cjs` | 修改 | 最小oracle/显式模式/身份/恢复/全会话异常与清理；不改场景意图 |
| `specs/042-workflow-editor-eval/` | 新增 | spec/plan/research/tasks/quickstart/contracts/acceptance/evidence |

无data-model：不新增持久模型或迁移；测试观察已有fixture数据。

## Implementation & Dependencies

### T001 安全基线交付

1. 隔离Module加载当前包Playwright，封装其launch；所有新context安装HTTP/WS同origin限制，拒绝service worker，所有pageerror保存；保留headless/systemChrome接口。导出`chromium`和`assertBrowserClean(browser)`，不修改产品。
2. 自检实际起两个本地合成HTTP端点，只准第一个；页面HTTP和WS访问第二个与外部.invalid均在路由处拒绝，第二端点请求计数0；主page和额外context都检查。受保护来源可达；合成pageerror被捕获。finally关闭浏览器与自建server。
3. 自检先通过，才启动本片1431合成preview；原脚本内容保持不变，以`NODE_OPTIONS=--require=...`保护运行，保存预期旧入口失败和后续not-run。不是产品红测，不勾整片完成。
4. 验证manifest/lock/产品无差异、syntax/typecheck；记录证据，立即commit。

### T002 完整oracle与双基线

1. 原脚本直接require隔离Module；card由唯一heading筛选其button。等待catalog完成后进入目标，记录实际稳定id（可从合成保存数据核对），之后存储按同一id检查；改名后目录使用当前持久title。
2. 显式用户点击Steps，不能force点击隐藏步骤。旧检查与现行模式的对应见contracts。reload不注入期望数据，使用现有catalog加载路径证明恢复。
3. 新旧证据/触摸context同guard，所有context在finally关闭。断言所有页面异常为零；失败保留当前步骤并关闭浏览器。
4. 每个不匹配先取现行源码/页面证据；真实产品缺陷不改生产，失败持久保存并保持blocked。
5. 同一脚本路径/内容hash在1431和040的1432分别完整跑；040无产品diff。相关typecheck、syntax、隔离自检、Git检查均执行。完整passed才勾选；否则保存blocked检查点不称完成。
6. 本片Task完成立即commit；040真实验收另在其工作树记录，不能因042的状态推定040已完成。

不并行：同脚本、浏览器证据与本地端口共享。其他职责群静态调查可独立进行，不改本片文件。

## Migration & Recovery

无用户迁移；不读已有profile。仅关闭本测试browser/context/server，不结束占用端口的他人进程。不reset/stash/cherry-pick。临时截图写新mkdtemp目录，日志进入evidence；只清自己创建的资源。

## Validation Plan

全部命令与服务生命周期在[quickstart.md](quickstart.md)。

| 需求 | 精确检查 | 预期 | 证据 |
|---|---|---|---|
| FR003/004/SC002 | `node --test scripts/editor-eval-isolation.test.cjs` | HTTP/WS拒绝且目标0请求；全部context同guard；合成异常能检出 | t001-isolation.log |
| FR001/002 | preload+未改旧脚本`bun run test:editor` | 本基线实际旧Open map失败；不声称后续已验证 | t001-baseline-failed.log |
| FR001/002/005/SC001/004 | 同路径完整eval两端口 | 全部检查、零pageerror；同工具hash | t002-baseline.log/t002-040.log |
| FR006/SC003 | `bun run typecheck`、`node --check`、Git路径/产品blob核对 | exit0，仅工具/SDD变动 | acceptance及evidence |

失败不可通过宽松oracle改绿；新证据需同步spec/plan/tasks/acceptance。不跑无关全仓、native或真实数据验证。
