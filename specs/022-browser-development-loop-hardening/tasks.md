<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Tasks: 浏览器开发循环加固

**Input**：[spec.md](spec.md)、[plan.md](plan.md)、[acceptance.md](acceptance.md) 的前期复核。
**Prerequisites**：用户于 2026-11-20 调用 `/speckit-implement`，按本清单实施；没有提交、合并、推送或发布授权。
**代码基线**：`042e4a9e9a663e1f880f6506ebb87485a9d9ba59`。

## Format & Evidence

- 下列共 10 项实施任务仅在实际完成并记录证据后勾选；规划检查保留于 acceptance 的 A-DOC，不冒充 T001–T010 已完成。
- 每项任务完成包含其窄测试及命令/结果记录。先证明回归在旧实现失败，再修正；失败不得只由导入副作用、配置缺失或零匹配造成。
- `acceptance.md` 和 README 的写入串行。三条实现链可以分别评审，但本清单采用串行执行，不批量派发同文件任务。
- 使用 Bun，源文件保留 header、新增注释用中文；不提交、合并、推送或发布，除非用户另行明确要求。

## Phase 1: 范围与前置条件

- [x] T001 核对最新 `Master-2`、实际 `HEAD`、worktree 状态和本轮实施授权，读取 `apps/screenpipe-app-tauri/scripts/dev-web.ts`、`lib/dev/{browser-engine-mock,browser-tauri-mock}.ts`、生产 Connections/凭据消费者及精确 key 构造器；查清全部调用方和测试仍与本方案一致。把代码 SHA、相关 diff、实际分支、模式门控和 fixture 来源记入 `specs/022-browser-development-loop-hardening/acceptance.md`；漂移时先同步本规格。按 `plan.md#validation-plan` 在任何源码修改前采集 Connections 与场景的改前浏览器证据，记录端口问题的日志/ASCII；固定与 T009 相同的场景、语言、视口和主题，停止自己的改前服务。只读重查 `git ls-tree HEAD -- specs/001-local-ai-provider-defaults/fixtures/local-ai-provider-cases.json`，不复制 WIP、不改变 006 T009 状态。（FR-001–FR-006；SC-001–SC-004）

## Phase 2: US1 — 独立页面端口（Priority: P1）

**Goal**：页面端口独立于 API 配置、启动 URL 可信，不干扰其他服务。
**Independent Test**：默认 1420、覆盖/边界值、非法输入及自己的占用端口合同；在空闲端口的真实服务与打印 URL 一致。
**Dependencies**：T001；README/acceptance 写入不与其他任务并行。

- [x] T002 [US1] 新建 `apps/screenpipe-app-tauri/scripts/dev-web.test.ts`（Bun runner），按 `plan.md` 的 `webDevPageConfig(rawPort)` 合同覆盖默认 1420、覆盖、1/65535、空值、0、负数、65536、小数、字母和空白。先在 `scripts/dev-web.ts` 只导出仍返回固定 1420 的页面配置，并把现有副作用放入 `import.meta.main`，不增加页面变量支持；确认默认行为与安全导入后，以 1427 覆盖断言取得行为性 RED。缺导出、模块错误或意外启动 Next 不算复现。准备 prepare/spawn 无导入副作用断言、mock/live 参数合同、API 端口不受影响，以及测试自己建立/关闭 loopback 占用 listener 的冲突用例；不连接真实 engine。执行 `bun test scripts/dev-web.test.ts`，记录精确失败断言于本规格 A-PORT。（FR-001、FR-005；SC-001、SC-004）
- [x] T003 [US1] 在 `apps/screenpipe-app-tauri/scripts/dev-web.ts` 基于 T002 已隔离的入口，为纯页面配置加入 `SCREENPIPE_WEB_PORT` 支持；显式页面值只接受十进制整数 1–65535、缺省 1420，非法值在 prepare/spawn 前非零退出。URL 与 Next 参数共用解析值，保留 `-H 127.0.0.1`、API env、mock/live 门控、信号转发与 child 退出码（仅校正固定 Next 的 EADDRINUSE+0 为 1，stderr 透明转发）；显式所选端口冲突非零失败、不跳号、不终止外部进程。更新 App README 的备用页面端口示例及 eval 目标 URL 说明，运行 `bun test scripts/dev-web.test.ts` 确认 T002 由红转绿，写 A-PORT；不改 Tauri devUrl/package runner。（FR-001、FR-005、FR-006；SC-001、SC-004）

## Phase 3: US2 — Connections 合成数据合同（Priority: P1）

**Goal**：四个合成连接满足真实消费者，Linear、Slack 可以分别进入详情。
**Independent Test**：两条已报错路径分别回归；所有条目完整、empty 仍为空；真实点击在 T009 留证。
**Dependencies**：T001；本清单按 T003 后执行，业务上不依赖 US1 的实现。

- [x] T004 [US2] 在 `apps/screenpipe-app-tauri/lib/dev/browser-runtime.test.ts` 为 `/connections` 增加独立 Linear `existing.fields.length` 与 Slack `visibleConnectionCredentials(existing.fields, {})` 用例，使用现有 `mockLocalApiResponse` 与真实凭据筛选函数。补四条数据的必填字段、各 field 元数据、OAuth/实例能力、mcp 标记和 empty 返回空数组断言；类型导入 `IntegrationInfo`，不运行时导入整棵 Settings。执行 `bun x --no-install vitest run --config vitest.config.ts lib/dev/browser-runtime.test.ts`，将两个消费者分别失败的证据记于 A-CONNECTIONS，不按报错字符串预先合并路径。（FR-002、FR-005；SC-002、SC-004）
- [x] T005 [US2] 在 `apps/screenpipe-app-tauri/lib/dev/browser-engine-mock.ts` 补完整 `IntegrationInfo` 合成数据：Slack notification/OAuth/多实例且 fields=[]；Notion productivity/OAuth/无多实例且 fields=[]；Linear productivity/非 OAuth、保留 mcp=true，包含 api_key 字段；Obsidian productivity/非 OAuth，包含 vault_path 与 daily_note_folder 两个非 secret 字段。按 `crates/screenpipe-connect/src/connections/` 的定义补 label/secret/placeholder/help_url 和 icon/description，数据不含真实 key、token 或用户路径。保留 connected/MCP 合成状态、empty 与其他 endpoint，不通过修改生产 `fields ?? []` 兜底。更新 App README 的合成目录来源说明，运行 T004 的同一窄命令至通过，写 A-CONNECTIONS。（FR-002、FR-005、FR-006；SC-002、SC-004）

## Phase 4: US3 — 隔离选择与存储生命周期（Priority: P1）

**Goal**：none 不受旧选择干扰，普通恢复结束旧初始化，BFCache 保留，原值不因失败被误删。
**Independent Test**：旧键/缺失、立即普通卸载/显式恢复/BFCache、失败读写删除、新所有者及幂等矩阵。
**Dependencies**：T001；本清单按 T005 后执行，不共享 US1/US2 的源码文件。

- [x] T006 [US3] 在 `apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.test.ts` 迁入前期 three-case 复现：预置旧 active-preset 后 none 应暂时缺失且最终还原；pagehide 早于 ready 后不得重写原摘要；persisted=true 的 BFCache 对照仍允许初始化并在最终普通卸载恢复。固定合成日期并复用生产 `dailySummaryCacheKey`，所有测试用 finally/afterEach 等待 pending ready 并清理自己的监听/占用。再覆盖原键缺失、读失败但可写、removeItem 失败、显式恢复早于 ready、普通恢复后新所有者写值、重复 restore 不覆盖和无关键保持。执行 `bun x --no-install vitest run --config vitest.config.ts lib/dev/browser-tauri-mock.test.ts`，在 A-STORAGE 分别记录失败/已通过对照，不保留额外永久失败 probe 文件。（FR-003–FR-005；SC-003、SC-004）
- [x] T007 [US3] 在 `apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.ts` 扩展精确键占用支持 null=临时缺失，让 none 也占用 active-preset；**成功读取原值 → 成功写入/删除 → 登记 saved**，读/写/删失败不取得恢复所有权。普通 `restore(false)` 结束租期、移除自己的监听并归还已占用键；写入口在结束后拒绝任何迟到写入，重复 restore 幂等；`persisted=true` 不结束租期，保留初始化及最终恢复。保留所有降级提示、006 T022 和会话/事件合同，不改生产 key/选择规则或清空 origin。更新 App README 的 none/初始化-卸载说明，运行 T006 同一窄命令至通过并写 A-STORAGE。（FR-003–FR-006；SC-003、SC-004）

## Phase 5: 回归、浏览器证据与收尾

- [x] T008 从 `apps/screenpipe-app-tauri/` 运行 `plan.md#validation-plan` 的完整八文件 Vitest、`bun test scripts/dev-web.test.ts`、`bun test lib/events/__tests__/bus.test.ts` 与 `bun run typecheck`。在本规格 A-REGRESSION 记录精确命令、实际匹配文件/用例数、退出状态、源码版本和相关 diff；不能把前期 64 项或历史 125 项结果作为本次修复后通过。保留取消后无旧正文、重复 start busy 和原样 sessionId 的消费者回归。（FR-001–FR-005；SC-001–SC-004）
- [x] T009 按 `plan.md#validation-plan` 在自己的空闲页面端口以 cached 模式启动 `dev:web`，使用 ego-browser 独立上下文采集改后 Connections Linear/Slack 真实详情点击、none 预置旧选择和 valid-local 对照，与 T001 同条件改前证据配对；记录 URL、locale、viewport、theme、commit/diff 与仅合成性质。同时从两个自己管理的隔离工作目录启动相同实现、不同页面端口的实例，各自使用独立 `.next`，验证两 URL 可访问且互不干扰；不能用单实例替代 SC-001。不执行真实 OAuth、连接/断开、Pi/Provider/录制，不清空整个 origin；确认页面端口与打印 URL 一致。Workflows 的 Slack 分享为同数据消费者，若未实际检查须单列 not-run；记录不覆盖 WebKit/原生焦点、网络全链路和 HMR 延迟。停止自己的服务，不动他人监听，证据写入本规格 A-PORT/A-CONNECTIONS/A-STORAGE。（FR-001–FR-006；SC-001–SC-004）
- [x] T010 核对 `specs/022-browser-development-loop-hardening/{spec,plan,tasks,acceptance}.md`、App README、006 后续指针与实际改动一致；运行 `git diff --check` 并检查本轮未跟踪文档，无 `.localization`、generated.json、依赖、临时红探针或他人输入混入。A-CLOSE 汇总 FR/SC 与 passed/failed/blocked/not-run，保留 006 T009、008 修正和原生待办，不把方案检查勾作实现。不提交、合并、推送或发布；交付当前 worktree 和未完成边界。（FR-006；SC-004）

## Dependencies & Execution Order

```text
T001 → T002 → T003                  页面端口与独立启动合同
T001 → T004 → T005                  连接 fixture 与两个消费者
T001 → T006 → T007                  精确键与生命周期
T003 + T005 + T007 → T008 → T009 → T010
```

默认顺序按 ID 执行。三个故事源码独立，但 README 和 acceptance 共用，本轮不标 [P] 或默认并行。US1 可先独立交付；它不以 001 fixture、008 合并或原生构建为前置。完整 022 完成仍要求 US2、US3 和收尾，不因 US1 完成而缩减范围。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证与证据 |
|---|---|---|
| FR-001 / SC-001 / US1 | T002、T003 | T002/T003 → A-PORT；T008、T009 |
| FR-002 / SC-002 / US2 | T004、T005 | T004/T005 → A-CONNECTIONS；T008、T009 |
| FR-003 / SC-003 / US3 | T006、T007 | T006/T007 → A-STORAGE；T008、T009 |
| FR-004 / SC-003 / US3 | T006、T007 | 提前恢复、BFCache、新所有者、幂等矩阵 → A-STORAGE |
| FR-005 / SC-004 | T001–T007 | 历史合同与降级保护 → T008 / A-REGRESSION |
| FR-006 / SC-004 | T003、T005、T007、T010 | T009 / 各浏览器证据；T010 / A-CLOSE |

## Blocked & Remaining Work

- 本规格的实施结果与未覆盖路径见 [acceptance.md](acceptance.md)；前期失败探针只证明基线缺陷，不作修复验收。
- 006 T009 继续等待 001 正式 fixture 源 commit/blob SHA/sourceCaseId 映射，不阻塞本规格，也不得在此重复勾选交付。
- 008 的条件翻译调用、中文复验和 020 入口文档修正归其切片协调；主题同步已在 008 分支，未集成，不能重复实现。
- 008 T030 / 021 T001 的原生多 WebView 焦点未运行且属于独立验收，不由本规格浏览器结果关闭。
- Next 浮标、诊断 API、全链路网络观测和 HMR benchmark 未纳入本规格。反馈处置矩阵保留原因与未来触发条件。
