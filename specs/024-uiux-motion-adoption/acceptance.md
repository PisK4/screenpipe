# Acceptance: 动效采用（状态切换与 reduced-motion 保障）

## 状态

- 当前状态：T001–T015 完成；T014 有两项组合记为 `not-run`（见下）。
- 代码基线：`9d13d0a896f3deedbc4dad38b0737af982104b5b`。
- WorkTree：`feature/uiux-motion-feedback`（`git branch --show-current` 实测）。
- 未提交、未推送、未合并。

## 实际改动

- `components/chat/standalone/turn-status.tsx`
  - 新增局部 `usePrefersReducedMotion`：懒初始化读 `matchMedia`，监听 `change` 并卸载清理。不使用 framer-motion 的 `useReducedMotion`，因为后者在模块级只初始化一次，运行中切换系统偏好不会重新渲染。
  - `ScanGlyph` 在 reduce 时把扫描行固定为第 0 行并跳过装饰性 `setInterval`；耗时计时器与 `role="status"` 保留。
  - 执行状态行 chevron 加 `transition-[color,transform] duration-150 motion-reduce:transition-none`，展开用 `rotate-90`。
- `components/meeting-notes/past-meetings.tsx`：复制按钮改为固定 12px 槽三层绝对定位交叉（Copy / Loader2 / Check），暴露 `data-testid="meeting-copy-icon"` 与 `data-state`。
- `components/settings/connect-state-icon.tsx`（新增）：`phase: idle | busy | error`，固定 12px 槽交叉，`data-state` 与 `data-icon` 作为测试锚点。
- `components/settings/connections-section.tsx`：4 处 MCP 面板连接按钮改用 `ConnectStateIcon`；文案、禁用与成功后的 Disconnect 分支不变。
- `components/settings/acp-setup-progress.tsx`：标题图标改为固定 16px 槽交叉（Loader2 ↔ CheckCircle2），`ready` 时 spinner 立即让位并停止 `animate-spin`；步骤圆点与连接线加 `transition-colors duration-150 motion-reduce:transition-none`。
- 测试：扩展 `turn-status.test.tsx`（+5）、`past-meetings.test.tsx`（+2）、`acp-setup-progress.test.tsx`（+2）；新增 `components/settings/__tests__/connect-state-icon.test.tsx`（3）。

## 自检发现并修复的缺陷

自检 diff 时发现：`ScanGlyph` 的 `cells` 用 `useMemo` 算了 `reduceMotion`，但依赖数组只有 `[tick, live, phase]`。后果是运行中打开"减少动态效果"时，interval 虽然停了，`cells` 不会重算，扫描会停在当时那一行，而不是按注释所说固定在首行；因为 interval 已停，`tick` 不再变化，这个状态会一直保持。已把 `reduceMotion` 加入依赖数组。

同时新增第 5 条测试 "stops a running scan and settles on the first row when the preference turns on"：以 no-preference 起跑，确认扫描在动，再触发 `change` 事件切到 reduce，断言首行 5 格为 `bg-phosphor`、其余 10 格为 `bg-trace`，且再推进 2s 不再变化。

用变异检查确认这条测试确实守住该缺陷：临时把依赖数组改回 `[tick, live, phase]`，该用例失败（`expect(frozen.slice(0, 5)...)` 得到 `false`），其余 9 条通过；恢复依赖后 10/10 通过。

## 验证结果（T013）

```bash
cd apps/screenpipe-app-tauri
bun x vitest run --config vitest.config.ts \
  components/chat/standalone/turn-status.test.tsx \
  components/meeting-notes/past-meetings.test.tsx \
  components/settings/acp-setup-progress.test.tsx \
  components/settings/__tests__/connect-state-icon.test.tsx
```

结果：4 个测试文件、21 项通过，退出码 0。

首轮此命令为 3 项失败：`icon.className.includes is not a function`。原因是 `SVGElement.className` 是 `SVGAnimatedString`，不是字符串；改为 `classList.contains("opacity-100")` 后通过。

```bash
cd apps/screenpipe-app-tauri
bun x vitest run --config vitest.config.ts \
  components/__tests__/motion-feedback-contract.test.ts \
  components/__tests__/reduced-motion.test.ts \
  components/__tests__/dialog-motion.test.tsx \
  components/__tests__/design-token-contract.test.ts
```

结果：4 个测试文件、20 项通过，退出码 0（023 已交付的动效契约未被破坏）。

```bash
cd apps/screenpipe-app-tauri
bun x vitest run --config vitest.config.ts \
  components/post-install-connections-modal.test.tsx \
  components/settings/__tests__/connection-credential-forms.test.tsx \
  components/settings/__tests__/pipe-trigger-picker.test.tsx \
  components/chat/standalone/connect-apps-nudge.test.tsx \
  components/workflows/integrated-workflows.test.tsx
```

结果：5 个测试文件、26 项通过，退出码 0（`connections-section.tsx` 的全部调用方回归）。

```bash
cd apps/screenpipe-app-tauri && bun run typecheck
cd <worktree> && git diff --check
```

结果：均为退出码 0，`typecheck` 无输出。

## 浏览器 mock 验证（T014）

启动：`cd apps/screenpipe-app-tauri && SCREENPIPE_I18N_MODE=cached bun run dev:web`，端口 1420，默认场景 `ready`。截图保存在 `/Users/pis/screenpipe-motion-024-evidence/`（28 张，worktree 外；`/tmp/motion-adoption-shots/` 是原始副本，重启后可能被清理），未入库。

### passed

- 1440×900 暗色，会议行复制按钮：槽 `12.75×12.75`，按钮 `29.75×29.75`，三个图标 `transition-duration: 0.15s`；点击后 `data-state` 依次为 `idle → copying → copied → idle`，每一步按钮尺寸恒为 `29.75×29.75`（固定槽不改变布局）。
- 1440×900 亮色：同一按钮尺寸一致（`v2-meetings-1440x900-light.png`）。
- 1440×900 模拟 `prefers-reduced-motion: reduce`：`matchMedia` 返回 true，三个图标 `transition-property: none`（全局网把时长压到 `1e-05s`），扫描不依赖 JS 断言的部分交给单测（`v2-meetings-1440x900-reduce.png`）。
- 1440×900 暗色，Connections → Claude 详情面板：Connect 按钮 `94.55×29.75`，槽 `12.75×12.75`，三图标 `0.15s`，`opacity-100` 的图标恰为 1 个（`data-icon="idle"`），页面无横向溢出。
- 同面板 reduce 下：三个图标 `transition-property: none`（`v2-connections-1440x900-reduce.png`）。
- 状态序列（DOM 采样）：`idle` → `busy`（文案 `Connecting...`，`disabled=true`）→ 成功后按钮切为 `Disconnect`。
- 640×720 暗色与亮色：会议行复制按钮同为 `29.75×29.75`、槽 `12.75×12.75`，无横向溢出（`meetings-640-narrow.png`、`meetings-640-light-narrow.png`）。
- 640×720 亮色：Connections 详情抽屉内 Connect 按钮 `94.55×29.75`，图标可见，无横向溢出（`connections-640x720-light.png`）。
- ACP 安装进度：Settings → Models & keys → Create preset → Cursor，`acp-setup-progress` 出现，`data-phase="checking"`、`data-current-step="0"`、`data-total-steps="2"`，标题图标 `data-state="working"` 且 `transition-duration: 0.15s`（`v2-acp-checking-1440.png`）。

### not-run

- **ACP 步骤轨道（complete / current / upcoming）及其颜色过渡**：mock 场景下适配器探针在 12 秒内始终停在 `checking`，`checking` 阶段本就不渲染步骤轨道，`downloading`/`installing` 无法进入。该部分的过渡类名与 `data-step-state` 稳定性由 `acp-setup-progress.test.tsx` 断言覆盖，未取得浏览器证据。
- **Chat `TurnStatus`**：mock 下聊天显示 "No Model Selected / No preset selected"，无法发起 turn，`ScanGlyph`/chevron 的浏览器表现未验证；reduce 冻结与定时器清理由 `turn-status.test.tsx` 覆盖。
- **运行中切换系统"减少动态效果"**：仅用 `matchMedia` mock 的单测覆盖，未在浏览器中切换 OS 偏好并观察已启动的扫描是否停下。
- **WebKit/Safari**：未覆盖。
- 备注：部分早期截图是浏览器默认窗口 `1917×957`（并非 1440×900），衡量数据以本文档列出的 `v2-*` 与 640 宽截图为准。

## 剩余风险

1. Connect 按钮的文字仍会从 `Connect` 变 `Connecting...`/`Retry`，按钮宽度随之变化（实测 idle 94.55px）。本次只固定了图标槽，未固定文字宽度；若要求按钮整体零位移，需要单独决定文案长短或最小宽度。
2. mock 中连接成功的往返在部分运行里短于 8ms，busy 态无法稳定截屏；只能靠 DOM 采样证明 `busy` 出现过。真实安装耗时下 busy 可见，但未在真实环境取图。
3. `ScanGlyph` 的 reduce 冻结依赖新增 hook。运行中切换的行为已在单测中覆盖（含切到 reduce 后吸附首行并停止），但仍是用 `matchMedia` mock 模拟的 `change` 事件；真实浏览器/原生 WebView 的事件时序未验证。
4. ACP 步骤圆点的 `transition-colors` 是类名断言级验证，未取得视觉证据。
5. 本切片未触及 023 的 `acceptance.md`；D1（Tabs）、D2（sidebar）与内容入场仍在 `specs/023-uiux-motion-feedback/gap-audit-next.md`，不属于本次范围。
6. 未提交、未推送、未合并；未运行真实 Tauri App E2E（改动仅为 CSS 过渡与一个 `matchMedia` hook，未跨越原生边界）。
