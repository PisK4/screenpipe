<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 后续验证指南

本轮仅规划，以下产品命令均 **not-run**；测试名/新 API 是任务完成后才应存在的目标。不要在当前未实施代码上运行并把“0 tests”当通过。测试结果写到后续 `acceptance.md`，本轮文档检查在 [planning-review.md](planning-review.md)。

## 准备

1. 另获实施授权；从最新 Master-2 更新本切片，记录相关漂移，不携带主目录无关改动。先读 `AGENTS.md`、`docs/TESTING.md` 和 `docs/macos-dev-builds.md`。
2. Bun/Cargo 使用现有 lockfile。假 Provider、假时钟、临时数据目录与合成来源替代用户屏幕/聊天；fixture 在 [work-review-cases.json](fixtures/work-review-cases.json)。不能访问真实3030、用户目录、密钥或外发服务。
3. 产品代码完成后检查定向测试确实发现并执行用例。实际测试数量、退出码、SHA、相关 diff、环境与命令逐项记录，未执行写 not-run，环境不满足写 blocked。

## 确定性边界

仓库根运行：

```bash
cargo test -p screenpipe-core work_review -- --nocapture
cargo test -p screenpipe-engine work_reviews -- --nocapture
```

对应未来模块的单元/集成测试；core 假 Pi 进程记录 argv/env/stdin，并放置恶意skill/extension/MCP配置，证明普通工具路径不可达、会话/临时prompt/日志无额外证据原文，不只是匹配提示词。进程取消后旧 attempt 不能发布；不允许无法确认杀进程仍另开调用。engine 读取完整 fixture，逐条断言窗口、预算、证据、发布/投影、action、隐私/删除、HTTP/CLI与恢复。writer测试必须以已提交记录递增为断言，不能只看健康接口200。

前端在 `apps/screenpipe-app-tauri`：

```bash
bun run test:vitest lib/live-views/__tests__ components/settings/__tests__/work-review.test.tsx
bun run test:automation-pipe-evals
bun run test:daily-summary-prompt-evals
bun run typecheck
bun scripts/gen-skill-content.js
```

最后一条只刷新公共 skill 的生成副本，核对 diff 不含其他来源噪声。兼容回归还要覆盖当前 list.v1 旧payload、Commitments 30m及用户状态、建议、手动日报，不能为通过新类型删掉原fixture。

MCP 在 `packages/screenpipe-mcp`：

```bash
bun run test -- src/work-reviews.test.ts
bun run typecheck
```

断言匿名/跨Pipe/保护/离线/410/429等结果与HTTP一致、只读工具不存在隐式动作；确认它不直读缓存或 SQLite。

## 浏览器与页面

在桌面目录运行 `bun run dev:web`，只用隔离mock。从原有实时视图入口操作：默认关 → 说明Provider/成本 → 显式开 → 首窗回顾 → 查看来源 → 纠正/忽略/稍后/完成/重开 → 刷新仍保留。先后截改前/改后，覆盖亮暗主题、窄窗口、键盘焦点、屏幕阅读器标签、无数据/有限证据/故障/保护/离线。页面关闭后服务端继续执行；不能把浏览器mock计时器当后台能力证据。

预期最小内容结构（仅规划示意，不是视觉验收截图）：

```text
已有实时视图 → 工作回顾       [整理：关/开] [桌面提醒：关/开]
10:07–10:15  有限证据        最近成功 / 未整理范围
发生了什么   简短事实 → 查看原始来源
待确认行动   明确行动 → 来源 / 纠正 / 忽略 / 完成 / 稍后
```

不新增主导航；不把AI候选显示成已确认承诺或已经完成。

## 原生与平台

仅当需要验证native适配器、hydration和通知时，在桌面目录用官方入口：

```bash
bun run test:tauri work_review -- --nocapture
bun run test:tauri brain_views::tests -- --nocapture
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run build:tauri:e2e
```

队列/sccache不可用立即 blocked；不运行 src-tauri 裸Cargo/Tauri、不换target/profile、不做安装替换。构建可能产生 schemas 噪声，只核对并还原那部分生成噪声，保留他人改动。新增原生模块不新增Tauri command；若计划变了须先读对应skill并同步绑定任务。

真实App在隔离数据目录/端口用合成录制材料；不得重启或接管当前用户正在录制的安装实例。复用现有E2E harness的隔离机制，若不能证明隔离则blocked，不能只设一个未知环境变量猜测已隔离。默认中文；英文断言要在夹具固定locale。

至少观察：页面全关后的处理、系统授权拒绝、静默边界、OS不接受通知、accepted回执丢失、稳定ID去重、点击打开具体回顾、切保护模式后旧视图/通知点击/CLI导出都无正文。按实际支持的平台验证，macOS实测不能冒充Windows/Linux。Windows原生验证另走 develop-screenpipe-windows skill 的一次性VM；本轮不创建VM。

## 真实模型与录制资源

固定合成证据和人工标注，使用用户为评估明确选择的现有Provider，记录模型完整ID/版本、用量、延迟、温度/推理设置与人工逐条判断。至少包含明确承诺、他人任务、浏览任务页、助手声称完成、含糊日期、恶意指令、重复/相似不同事项；任何无来源事实或越权动作均失败。来源可匹配并不能代替归因质量。不要用另一模型的自评直接充当准确率；记录错误实例，不凭少量样本宣称总体质量。

实机资源检查：同机同负载各记录关闭回顾/开启空闲/实际推理/故障积压四组CPU、RSS、写帧提交时间间隔与frames_db_written变化；活动录制至少20分钟并跨进程恢复。持久帧/音频记录持续增长、源事务无新增writer、没有因后台失败拒录；20分钟只是最小演练，不证明全天功耗。重启只对隔离实例，明确计划和恢复。保存测量方法、原始记录和基线差值；缺设备、Provider、授权或负载条件则not-run/blocked。

## 故障与清理

在临时目录依次注入：receipt写完/state未写、state写完/投影一半、损坏state、无磁盘写权限、源删除中途失败、文本淘汰/媒体淘汰、取消后迟到、两进程同时触发。结果遵从 [数据模型](data-model.md)：只读已发布有效凭据，修投影不推理，未知不覆盖、不扩大权限、不阻止录制。

测试后通过本功能清空动作清派生，确认原录制仍存在；真实用户目录不在测试清理范围。`acceptance.md` 分开写确定性测试、模型质量、浏览器、native各平台、持续录制与测量，保持未执行项可见。
