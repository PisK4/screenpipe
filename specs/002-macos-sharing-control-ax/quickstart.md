# Quickstart: 故障隔离验证

本文命令是后续实施/验收入口，本轮均未执行。先读 [spec.md](spec.md) 与 [plan.md](plan.md)。分支更新和运行实施需要解决 acceptance 中的阻塞项；不在主工作区或 Provider 001 上写采集修改。

## 1. 前置与安全环境

1. 同步独立 worktree 到最新 Master-2，确认本轮编号仍唯一，记录实际 SHA/diff。当前同步曾被自动审批拒绝，没有成功；不能据此计划假定已同步。
2. 使用同一 native queue/sccache。缺失时报告 blocked，不运行裸 Cargo/Tauri 或覆盖 target/profile/cache。
3. 实机使用合成桌面、独立签名身份与独立数据。原生 screen recording / Accessibility 权限要真实有效，不自动授予或清 TCC。
4. 端口预检冲突即停止，不调用会终止占用者的 launcher，不影响现有用户录制。仅管理本次 fixture 和测试 App。

## 2. 最窄测试

以下从 `apps/screenpipe-app-tauri` 执行；`test:capture` 在任务 T003–T005 实现后才存在。

```bash
bun test scripts/native-build-queue.test.ts
bun run test:capture screenpipe-a11y sharing_control -- --list
bun run test:capture screenpipe-screen screenshot_privacy -- --list
bun run test:capture screenpipe-a11y sharing_control -- --nocapture
bun run test:capture screenpipe-screen screenshot_privacy -- --nocapture
```

检查实际非零测试名/数量与退出码，不把过滤器未匹配算成功。新分支测试要先确认修复前失败，再记录通过；旧 policy/cache/scene/render/Dock suite 同时执行。

## 3. 原生分类与像素

D2 的原生对照评估测试名固定为 `sharing_control_native_classification_eval`，D4 的两进程评估固定为 `sharing_control_isolated_pixel_eval`；均使用 `#[ignore]`。

```bash
bun run test:capture screenpipe-a11y sharing_control_native_classification_eval -- --ignored --nocapture
bun run test:capture screenpipe-screen sharing_control_isolated_pixel_eval -- --ignored --nocapture
```

测试通过入口所持队列执行本地 fixture 的编译与受控运行。需要观察到实际 AX 失败；没触发、缺权限、没有有效 native window ID 均不通过。现有无可见 NSWindow 的 Swift fixture 只能用于部分 AX 对照。

核心断言分三段：两个进程最初都按基础策略允许录制，正常阶段先确认 target magenta >100 和 healthy cyan >100；暂停 target 后，移动健康 fixture 一次使真实 scene/cache 失效，待场景稳定并确认实际 AX 失败，故障后新准备的图中 target magenta 全量为零；恢复后确认 target magenta 重新出现。不得通过预先过滤 target、清空生产缓存或只看旧 PreparedFrame 来制造成功。每张图记录 captured_at/prepare 阶段；旧帧单独标来源，不计入新帧通过数。内存和重开 JPEG 都检查；故障阶段健康窗口至少三个不同序号进入新记录。全黑或重复旧图不能通过。

## 4. 隔离 App 持久化

从应用目录用官方入口准备独立 E2E 二进制：

```bash
bun run build:tauri:e2e
```

需要稳定 TCC 身份时遵循 `docs/macos-dev-builds.md` 的签名路径；构建不授权替换 `/Applications/screenpipe.app`。本切片新增的安全驱动入口为：

```bash
bun e2e/macos-sharing-control.e2e.ts
```

该入口在实现后应自行：创建独立数据/结果目录；从隔离可用端口集中选择并在启动前后核对端口和 PID；冲突立即退出；验证正确测试 App 身份与权限；只启动/停止自己的测试实例。实际目录、端口和签名信息写入 acceptance，不预先假定某个端口空闲。

需要记录真实故障窗口、截图文件、DB 新 ID/timestamp、新序号与历史查询的对应。fault/recovery、scene/policy、用户过滤、Dock、pause/resume、正常测试 App 重启分别标结果。`/health`、`/vision/metrics` 为辅助，不能代替新内容落盘。现有 JPEG probe 不能代替 App DB 证据。

## 5. 热路径

同一分辨率、场景与采样配置，正常/故障/恢复各 60 秒；默认和设备支持的最高采样分别测量。记录 AX 次数与分阶段耗时、prepare p50/p95、retry/timeout、持久帧间隔、CPU和内存。warning 去重数不能当调用数。

不同时构建或额外录屏。无法满足现有预算时记 failed 并分析；禁止临时加负缓存/固定冷却、放宽 privacy 或降低 OCR/Dock 精度让测试通过。

## 6. F 的独立安装验收

仅在下一次明确授权的计划内安装执行，本节不属于 C 默认实施步骤。从应用目录可先做现有脚本验证：

```bash
bun test scripts/install-local-macos.test.ts
bun node_modules/typescript/bin/tsc --noEmit --target esnext --module esnext \
  --moduleResolution bundler --types bun --skipLibCheck \
  scripts/install-local-macos.ts scripts/install-local-macos.test.ts
bun run app:install:local --check
```

缺本地 TypeScript 即 blocked，不用 `bun x` 下载临时版本冒充项目检查。获得该次安装授权后才运行 `bun run app:install:local`。

验收新 receipt `verified`、新 PID/CDHash/标准端口/原数据身份、旧历史可读和连续新持久帧增长。旧 receipt 保留原 stage；失败保留现场，不强杀、清 TCC、手改 stage 或自动回滚活动录制。

## 7. 记录

每项写入 [acceptance.md](acceptance.md)：完整 SHA、相关 diff、实际命令、用例/退出码、环境、原生权限、证据和限制。passed / failed / blocked / not-run 分开。规划和分析通过都不等于运行通过。
