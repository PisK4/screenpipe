# Tasks: 恢复完整工作流编辑器离线验收

**Input**: 本目录spec/plan/research/contracts/quickstart。
**代码基线**: `e7203685b6f933116be7a5f9f825b653c775f163`。

## Format & Evidence

两项独立可检查交付，不加setup占位。每Task通过后立即本地commit；普通步骤已授权，不含push/merge/安装/真实数据。所有failed/blocked/not-run保持未勾。spec质量检查不是运行验收。

## Phase 1: User Story 1 - 安全且可信的基线 (P1)

**Goal**: FR003/004/006与US1失败识别前提；产品和原eval不改，先证明安全再运行。
**Independent Test**: node:test真实浏览器隔离通过；然后对e720未改原脚本实际复现定位失败。精确命令见quickstart T001。
**Dependencies**: 离线锁安装已完成；浏览器未运行，无其他Task。

- [x] T001 [US1] 在 `apps/screenpipe-workflows-web/scripts/editor-eval-isolation.cjs`、`editor-eval-isolation.test.cjs` 先写自检并实现仅测试的HTTP/WS/全context异常隔离，然后对未改 `scripts/eval-workflow-editor.cjs` 运行真实基线；将FR003/004/006、SC002/003的实际命令/退出/版本保存到 `specs/042-workflow-editor-eval/acceptance.md` 与 `evidence/`，完成立即commit。

执行步骤：
1. 定义测试Module Interface见contracts：chromium、browserAudit、assertBrowserClean。加载同包Playwright对象，所有context/page导航前安装规则；只放行明确预览origin，拒绝3030及其他目标，WS同规则，serviceWorkers:block，locale en-US。
2. node:test真实启动两个合成HTTP/upgrade计数server；指定源可达，第二源HTTP/WS/外部.invalid拒绝且目标0请求；主page与额外context均验证，合成pageerror能被审计检出。finally关闭全部自建资源。自检先通过才运行产品。
3. 1431空闲后后台启动本片dev，原eval以preload护栏运行；保存实际首失败与之后not-run，脚本hash仍基线。若失败不符预期先核对，不伪造记录。
4. syntax/typecheck/Git产品与manifest/lock检查；把静态analyze结果记analysis.md，勾本Task仅表示安全复现交付，通过后立即commit。

## Phase 2: User Story 1 + 2 - 完整流程与同工具双基线 (P1)

**Goal**: 全FR/SC，尤其完整场景与跨基线同oracle。
**Independent Test**: 两端口分别完整运行同一脚本/隔离内容hash，全部contracts旧意图覆盖、零异常；typecheck/self-check/diff检查。
**Dependencies**: T001 passed并已commit。

- [x] T002 [US2] 在 `apps/screenpipe-workflows-web/scripts/eval-workflow-editor.cjs` 按现行card/稳定id/Steps/catalog恢复合同修复完整oracle，保留 `contracts/editor-checks.md` 全部旧意图并应用隔离与失败清理；实跑 `quickstart.md` T002对本片及040实际HEAD的完整验收，保存FR001–006/SC001–004证据，全部必需通过后才勾选并立即commit。

执行步骤：
1. 先取实际DOM/合成存储，card按唯一heading/button定位；明确Steps用户操作、目录ready、稳定id与改名后title。不能把旧预期写进存储模拟reload。
2. 使用相同隔离Module，三个context全pageerror和网络审计。更新每处陈旧假设时记录对应证据；不改生产/fixture/依赖/锁、不放宽来源身份/文本/版本/布局/失败断言。
3. 保留问题反馈、来源/截图/录制、1440/720/390对齐、step/block菜单与focus、真实drag/键盘重排、undo、autosave/focus、空块draft、失败一次/retry、离开flush、reload、409、本地draft、窄屏1050/720/390、legacy与touch全部检查。历史已替换的问题聊天/来源折叠/Reduce交互按contracts具体提交登记，测现行表单、内联figure/modal等价保护意图，不把缺selector当退役。
4. self-check/typecheck/syntax通过；同路径脚本先跑本片1431，再0401432（实核040HEAD和file:副本），前后hash一致。若真实产品失败则停放宽oracle，记录failed/后续not-run，本Task保持未勾、040仍blocked。
5. 检查两worktree产品diff，停本会话两个dev task，保存完整HEAD/diff/hash/精确命令/实际结果/截图查看范围。完成前advisor，处理实证问题。全部通过立即commit；040其他必需项在其独立Task更新，不以本片自动代替。

## Dependencies & Execution Order

T001 → T002。无[P]：共享同包测试Module、browser证据和服务；两故事的完整可观察结果在T002闭环，T001仅为安全复现交付，不宣称US1全部完成。

## Requirement Coverage

| 需求 | 任务 | 证据 |
|---|---|---|
| FR001/002、SC001 | T001旧失败、T002完整oracle | 基线失败+映射+双完整日志 |
| FR003、SC002 | T001、T002 | 实际HTTP/WS计数自检+三context审计 |
| FR004 | T001、T002 | 合成异常可检出、全部pageerror、finally清理 |
| FR005、SC004 | T002 | 两完整产品SHA、同工具hash/命令/退出 |
| FR006、SC003 | T001、T002 | 产品/fixture/manifest/lock零diff与逐Task提交 |

## Blocked & Remaining Work

T001和T002均通过：T001真实隔离自检与e720未改脚本失败复现；T002最终工具在本片1431和040实际HEAD的1432分别完成完整22项editor检查，主/legacy/touch context均无未处理异常或意外请求，且最终工具指纹一致。详见acceptance及`evidence/t002-*`。040的其他T004检查（App/Web回归、双宿主build、专项Browser Mock、结构审查）仍由040独立记录，不能因042通过自动更新；真实录制/模型/native/Windows/安装/集成均范围外。
