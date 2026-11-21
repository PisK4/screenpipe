# SDD 008 在 Master-2 上的实施收敛计划

**目标**：把已有的 F1–F9 交付接到 SDD 007/022 后的本地个人版上，不重做功能，不把旧分支验收当作新基线验收。

**实现基线**：`a372d9e79674da78712b9a6127280017608b80ee`（`Master-2`）。采用 `feature/uiux-interaction-states` 的提交 `5258ab759f559dc79255b6840949b31116c7a991` 与该 worktree 的六份 F9 在途文件；双方共同祖先为 `042e4a9e9a663e1f880f6506ebb87485a9d9ba59`。只在 `feature/sdd008-master2` worktree 写入，不提交、推送或合入 `Master-2`，不改旧工作树。

**技术边界**：复用 Next.js、Radix、Tailwind、现有 mock 入口和官方 Tauri E2E 队列；不修改功能路由、持久化、权限、数据或 Provider 协议。不恢复 SDD 007 已退役的入口，也不为 SDD 008 新增产品窗口 API。规范依据：[父规格](spec.md)、[验证指南](quickstart.md)、[SDD 007 的退役合同](../007-telemetry-gates-retirement/spec.md)、[F9 计划](../021-uiux-independent-windows/plan.md)。

## 1. 收敛留存界面和对应的证据

- [x] 以共同祖先做三方应用，复用无冲突的 F1 共享控件、F2 外框、F3–F8 页面差异、子规格和前后截图。沿用 SDD 022 的 mock 实现；不从旧分支覆盖完整前端文件。
- [x] 在 `app/(main)/home/page.tsx` 和 `components/sidebar-footer.tsx` 仅迁入三处顶栏控件和仍留存的页脚按钮的焦点/样式；保留精简后的页脚 API。`components/__tests__/sidebar-footer.test.tsx` 的旧退役行为不恢复；仅给留存行为加足够的定向回归。导航调用者：Home、Settings、内置 Workflows。
- [x] 在 `components/chat-sidebar.tsx` 保留历史行焦点、完整标题和本地会话操作；`components/meeting-notes/note-view.tsx` 保留 `MeetingContextToggle`、关闭焦点归还和 `meeting-context.ts` 的关联 ID，但不加回遥测；`components/settings/pipes-section.tsx` 保留本地任务详情、选中、两个图标按钮的 accessible name，不恢复 hosted Cloud Pipes 分栏。验证对应 chat-sidebar、meeting-workspace/meeting-chat-panel、pipes-toolbar/pipe-detail-viewport 测试。
- [x] 在 `app/(main)/settings/page.tsx`、`components/settings/{privacy-section,recording-settings,connections-section}.tsx` 对 007 后仍存在的分区迁入视觉层级、面板和文案；不贴回企业锁、遥测、云同步或被删标题。Workflows 只迁共享字体角色，独立 Web 的已有功能不受桌面裁剪决定牵连。
- [x] 以当前锁文件安装依赖。在 App 跑 `bun run typecheck` 与 `bun run test:vitest`（`TZ=UTC` 固定 007 已记录的日期测试环境依赖）；跑 `bun run test:bun`。独立 Web 的字体消费者沿用 SDD 020 的 typecheck 和浏览器入口。按 [验证指南](quickstart.md) 对 UI 陈列、Home、Settings、Ask、活动、会议、Pipes、连接和桌面 Workflows 用 `dev:web` 合成数据复验，归档关键宽窄场景和亮暗主题，不把截图说成真实 WebKit 证据。**补充**：测试、类型检查与 mock 复验已完成，但关键图未全部归档、部分图被遮挡或主题不符，不列为完整视觉通过，详见 [验收](acceptance.md#浏览器合成视觉复验边界)。
- [x] 复核中修复 `PipeDetailViewport`/`ConnectionDetailViewport` 宽窗焦点陷阱：仅窄窗且打开时限制 Tab，并各补宽窗离开、窄窗循环两条回归；`bun run typecheck` 与两份组件测试通过。

## 2. 续接 F9 的隔离和观察

- [x] 在当前 `RecordingState::set_capture_intent` 只合入 `#[cfg(feature = "e2e")]` 的 `capture_intent_allowed(on)`，保留本地 `search_only` 条件；在 `CaptureSession::start` 保留同一 feature-only 拒绝。确认四个构造调用方、生产权限/暂停路径和现有 `no-recording` 语义。
- [x] 同步 `src-tauri/{build.rs,src/e2e/commands.rs}` 的 E2E 私有查询和 ACL，复用 `e2e/fixtures/f9-focus{,.test}.ts`、`e2e/helpers/macos-f9-focus.swift`、`e2e/specs/zzz-sdd008-f9-browser-focus.spec.ts`。原生启动、输入与观察门槛沿用 021，不新增产品命令、安装或授权步骤。
- [x] 用 021 计划中的官方 `test:tauri`、`bindings:check`、fixture 单测和 Swift 自检复验，再由 `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run build:tauri:e2e` 构建。新二进制完成且权限预检通过后才运行 `bun e2e/fixtures/f9-focus.ts`；任一隔离/身份/AX/截图门槛不满足就停，保留具体证据，不能勾 T001/T030。**结果**：真实运行按门槛停在“App 非系统前台”，未发键、未截暗色图，T001/T030 保持未勾选，详见 [021 Master-2 续验](../021-uiux-independent-windows/acceptance.md#master-2-续验)。

## 3. 收尾

- [x] 在 [008 验收](acceptance.md) 中区分新旧基线、保留与退役项、命令、结果和截图。历史 `009`–`021` 用完整目录名引用，不覆盖 `009-zh-i18n-completion` 或 `010-proactive-work-review`。
- [x] 把 F9 结果单独记到 021；只有实际观察亮暗主题正反 Tab、AX 名称和焦点环才关闭 008 T030。复核代码范围、主 checkout 与原 worktree 未被改动、正式进程未被替换和本 run 端口释放。生成噪声逐文件审阅后清理，不以全树恢复处理。

## 状态

F1–F8 适用实现已收敛并通过组件、类型与 Bun 回归；F9 的测试支持与启动前/运行中零采集门槛已完成。真实 WebKit 焦点验收仍被 E2E App 的非前台激活策略阻断，T030/T001 未完成，整体 SDD 008 不标记为验收通过。
