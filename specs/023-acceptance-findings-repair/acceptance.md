<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 桌面验收 findings 修复验收

## 基线、隔离与交付边界

- 验证日期：2026-11-21 至 2026-11-22。
- 代码基线：`b9126e439fb1a189e0ec2c297eef4afa602931c8`；分支 `fix/sdd-acceptance-findings`，独立 worktree `../screenpipe-worktrees/fix-sdd-acceptance-findings`。
- 输入：ZCode 的 `/private/tmp/sdd-acceptance-20261121/findings.md`。报告是待核实输入，不把其中建议当作生产数据删除或云功能裁剪授权。
- 主 checkout 的 `.gitignore`、001 规格与旧 provider 计划 WIP 未修改；本轮所有源码、规格和证据只在修复 worktree。
- 本轮没有安装、替换、启动、暂停或重启生产 App，没有更改 TCC、生产 store、预设、连接、聊天或录制历史；未合并、推送或发布。

## 逐项结论

| Finding | 结论与处理 |
|---|---|
| F-101 | 数据残留属实于原报告，但不是源码 bug；清理涉及删除生产数据，本轮不执行。 |
| F-102 / F-103 | 正面证据，无改动。 |
| F-104 | 已修复报告指出的隐私说明、外观两个分区标题与活动详情 Show/Hide 无障碍名称缺译；另修复五种活动无数据错误未调用翻译器的根因。不是承诺消除全 App 英文 fallback。 |
| F-105 | 待产品决定，保持功能与 opt-in、登录及脱敏边界；不退役该云共享入口。 |
| F-301 | 已改为“正在阅读当天的时间线……”。 |
| F-302 | 原报告未认定缺陷；没有改变初始选帧交互。 |
| F-401 | 部分确认并修复可观测性：新增非故障 `vision_reason=screen_locked`，CLI 明确显示 paused/screen locked，桌面告警识别 intentional pause。`frame_status`、healthy、时钟、黑帧拒写与持久化不变。 |
| F-402 | 已修复：保留搜索为 true 时，退出提示追加后台搜索及重新打开恢复录制说明；false 原文不变。未承诺托盘一定显示，不改退出执行路径。 |
| F-403 / SDK TCC | 保留环境边界，不作产品 bug 修复；未绕过系统权限。 |

### F-401 证据修正

- `last_frame_timestamp` 取自现有终态进度时钟；`record_dedup_skip`、`record_corrupt_skip` 都推进该时钟，但不增加 `frames_db_written`。这是静态屏幕/DRM 保护已有合同，不是应移除的“假写入”。
- 锁屏暂停后 watcher 可能把 `vision_capture_expected` 收敛为 false，因此原有 `frame_status` 可为 `ok` 或 `disabled`；新增 reason 覆盖这两个过渡，明确禁用 vision 仍优先。
- 累计黑帧数不证明锁屏期间一直在持续捕获；不采纳原报告对每次时间戳推进来源的确定性推断。
- 新值的 `is_fault=false`、`instruction=None`；不把有意暂停误报成权限故障。真实入库证明继续使用 `pipeline.frames_db_written` 增量。
- CLI 同步呈现暂停状态，不只追加原因：screen 行显示 `paused · screen locked`；音频 disabled 且 frame_status 为 ok 时，顶层为 `not capturing` 而非 `recording normally`；watcher 收敛成 disabled 时沿用 `serving normally`。新增测试逐项断言这两个顶层标签；仍有活动音频时沿用原有录制状态判定。

## 验证记录

除注明外，命令在修复 worktree 的 `apps/screenpipe-app-tauri` 执行。Rust 的 PATH 前置为 `PATH="/Users/pis/.rustup/toolchains/stable-aarch64-apple-darwin/bin:$PATH"`；仅 workspace crate 使用 Cargo，所有 `src-tauri` 测试均走官方队列、debug-dev 与既有 sccache。

| 需求/检查 | 精确命令 | 结果与边界 |
|---|---|---|
| 依赖 | `bun install --frozen-lockfile --offline` | exit 0；安装 1,638 packages，锁文件无 diff。 |
| FR-001 修复前词典红灯 | `bun test scripts/i18n/local-catalog.test.ts` | exit 1，1 pass / 1 fail；要求的 11 个源文案仅 1 个有译文，且该译文混用繁体。 |
| FR-001 修复前调用红灯 | `bun x vitest run --config vitest.config.ts components/activity-ledger.test.tsx -t '本地活动无数据错误使用当前语言'` | exit 1，5 fail / 61 skipped；实际收到英文，五种状态均复现。 |
| FR-001 / FR-003 词典与离线流水线 | `bun test scripts/i18n/` | exit 0，29 pass / 0 fail，最终 141 assertions；包含完整消息/占位符/快照失配保护。 |
| FR-001 组件、英文兼容、GT 切换 | `bun x vitest run --config vitest.config.ts components/activity-ledger.test.tsx components/settings/__tests__/display-section.sidebar-layout.test.tsx lib/i18n/runtime.test.tsx` | exit 0，3 files / 72 pass（活动 66、外观 4、runtime 2）。 |
| FR-001 / FR-003 离线提取 | `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run i18n:prepare` | exit 0；中文 frontend 5,219/5,392（173 fallback）、native 353/353。未请求翻译服务；日语缺译警告保留。 |
| 类型 | `bun run typecheck` | exit 0，`tsc --noEmit` 无错误。 |
| FR-001 / FR-003 真实提取逐条断言 | 先执行上行 `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run i18n:prepare`，再执行 `bun ../../specs/023-acceptance-findings-repair/fixtures/verify-localization.mjs` | exit 0，12 组全部通过；检查真实 source ID、最终译文与快照摘要。fresh checkout 需要先生成忽略的构建产物；证据为 `evidence/localization-check.json`。 |
| FR-001 浏览器 mock | `SCREENPIPE_WEB_PORT=1438 SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run dev:web`，使用 ego-browser 访问本机 mock | 隐私说明、外观两标题与活动详情 AX 名称通过；截图见下。没有调用真实 engine、Provider 或生产 store。不作为原生 WebKit 证据。 |
| FR-002 分类（仓库根） | `cargo test -p screenpipe-engine --lib vision_reason_tests` | exit 0，12 pass；包含 watcher 两态、锁屏/解锁、显式禁用、权限与 OCR、稳定原因值。 |
| FR-002 CLI（仓库根） | `cargo test -p screenpipe-engine --lib cli::status::tests` | exit 0，12 pass；最终代码复跑通过，锁屏不声称 recording normally，screen 行显示 paused 与 screen locked。 |
| 采集保护回归（仓库根） | `cargo test -p screenpipe-engine --lib vision_manager::monitor_watcher::tests` | exit 0，27 pass；覆盖单个健康显示器不可掩盖沉默同伴、focus-cold/心跳、真实 stall 与恢复保护。 |
| 指标保护回归（仓库根） | `cargo test -p screenpipe-screen --lib metrics::tests` | exit 0，17 pass；dedup/corrupt skip 时钟与真实写入计数保持原合同。 |
| 原生首次命令修正 | `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run test:tauri --lib health::tests process_exit::tests` | exit 1，Cargo 不接受第二个 TESTNAME，0 tests；没有冒充测试通过，后续分别运行。 |
| 原生 health 完整筛选 | `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run test:tauri health::tests` | exit 101，115 pass / 1 fail；唯一失败为既有 tooltip 长度断言，详见下。新增锁屏 intentional-pause 矩阵通过。 |
| FR-003 原生退出状态组合 | `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run test:tauri process_exit::tests` | exit 0，6 pass；新测试覆盖屏幕/音频/最小化/保留搜索 16 种组合。另一个集成 binary 匹配 0 tests，不计通过数。 |
| 原生 health 已知失败之外 | `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run test:tauri health::tests -- --skip health::tests::overlay_failure_details_are_brief_specific_and_privacy_safe` | exit 0，115 pass / 0 fail；显式 skip 的既有失败仍在上一行保留，没有称完整原生测试全绿。 |


### 既有失败，不抹平

`health::tests::overlay_failure_details_are_brief_specific_and_privacy_safe`：`tooltip detail must stay brief`。`MANUAL_SCREEN_CAPTURE_RECOVERY_DETAIL` 长度 52，旧断言要求 ≤49。基线同样含该常量与断言，且 [007 acceptance](../007-telemetry-gates-retirement/acceptance.md) 第 383、881 行已记录。本轮仅改 intentional-pause 白名单，没有改该函数、常量或断言；保留失败，不提高上限或删除检查来凑绿。

编译有既有 unused/dead-code、`block v0.1.6` future incompatibility 和 `rust-objcopy` strip SIGABRT 警告；最终原生可生成并运行测试，不把警告当通过理由或编译失败。

## 视觉与文字对照

| Surface | 修复前 | 修复后 |
|---|---|---|
| 外观 | ![外观修复前](evidence/display-before.png) | ![外观修复后](evidence/display-after.png) |
| 隐私 | ![隐私修复前](evidence/privacy-before.png) | ![隐私修复后](evidence/privacy-after.png) |

活动页真实 DOM 的按钮名称由 `Show activity details` → `显示活动详情`；`evidence/activity-after.png` 仅证明活动页已渲染，不证明五种错误空态文案，AX 名称由 ego-browser snapshot 验证。五种空态中文仅由组件测试与真实提取断言验证，没为此新增 mock 故障注入功能。

退出提示文字证据（非原生截图）：

```text
原：屏幕录制将停止。最小化到托盘可在后台继续录制。
新：屏幕录制将停止。最小化到托盘可在后台继续录制。

    screenpipe 将继续在后台运行，以便搜索已保存的历史记录。
    重新打开应用可恢复录制。

仅 keepSearchAvailableAfterQuit=true 时追加；false 保持原文。
```

## 未运行与剩余风险

- not-run：真实已安装 App 的锁屏/解锁与原生退出对话框截图，不重启或替换生产实例来验证纯语义改动。原报告的旧实机截图不作为新源码已安装证明。
- not-run：SDK TCC 重验、权限页像素截图、F9 自动化 harness，属于原验收尾项而非本轮 bug 修复。
- 未清理 F-101 数据、未裁剪 F-105、未改变 F-302/F-403 行为；不宣称全 App 中文补全或整包测试全绿。
