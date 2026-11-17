# Quickstart: 本地 AI 默认配置验收

本指南用于实施后的验证，当前没有运行通过记录。`components/settings/ai-presets.test.tsx`、两份个人 Provider E2E、`local_ai_` 原生用例及 preserve-data 启动选项均由后续任务创建；须先完成这些改动才能运行对应命令。行为详见 [派发合同](contracts/desktop-provider-dispatch.md)、[配置合同](contracts/preset-settings-and-selection.md) 与 [spec.md](spec.md)。

除特别说明外，以下命令从 `apps/screenpipe-app-tauri/` 运行。实施时在本规格目录创建 `acceptance.md`，记录被测 SHA、相关未提交 diff、工具版本、时间、精确命令、退出状态、实际用例数和证据位置；区分 passed、failed、blocked、not-run。过滤器匹配 0 个测试、缺 Pi 导致 skip、mock 成功均不能冒充运行验收通过。

## 环境与隔离前置

- JS/TS 用 Bun；packageManager 声明 `1.3.10`，规划文档检查所用本机版本为 `1.4.4`。保留实际版本记录，不自动升级依赖。
- 个人行为要求前端和原生都以 `SCREENPIPE_LOCAL_EDITION=1` 构建，并由既有运行时判定确认非 managed。不能拿未启用 local edition 的通过结果证明个人行为。原生只走官方队列；队列正常等待不算失败，队列或缓存不可用才记 blocked，禁止裸 Cargo/Tauri、清缓存或改 profile 回退。
- 使用独立临时根、测试二进制、data dir、Pi config、项目目录和端口，不覆盖 `HOME`。检查实际解析路径，不读取或复制真实用户设置、全局 Pi auth、生产历史或凭据。隔离 Pi config 在首次访问前预置 `.migrated-from-global`，防止 core helper 从 `~/.pi/agent` seed。
- 当前 E2E `startApp()` 会 kill 端口进程并清空 data dir；本轮 lane 必须先实现显式 preserve-data 模式：端口忙则失败、仅管理已核对实例身份的 PID、重启不删目录。不能用默认 launcher 验证重启持久性。
- 每日总结项目目录先改为 `commands.getScreenpipeBaseDir()` 下的原有子目录；失败时不回退真实 home。设置层现有 home fallback 也不能在测试中被触发：隔离 lane 在启动前验证 base-dir IPC 成功且路径符合预期，失败立即停止。
- 真实 macOS capture 须满足 `docs/TESTING.md` 与 `docs/macos-dev-builds.md` 的设备、TCC 和独立 bundle 要求。不停止、替换或安装生产 App。真实远程 BYOK 请求需另行授权，不自动使用用户 key 产生费用。

## Q1 — 前端合同与视觉

实施后运行以下窄范围用例；其中新建设置编辑测试与既有 AIProviderConfig 测试一起覆盖两个编辑入口：

```bash
bun x vitest run --config vitest.config.ts \
  lib/hooks/__tests__/settings-collection-normalization.test.ts \
  lib/hooks/__tests__/use-is-enterprise-build.test.tsx \
  lib/hooks/__tests__/use-pi-models.test.tsx \
  lib/utils/validation.test.ts \
  lib/utils/ai-preset-connection.test.ts \
  lib/chat/__tests__/provider-errors.test.ts \
  lib/utils/pick-pipe-preset.test.ts \
  components/settings/ai-presets.test.tsx \
  components/rewind/ai-presets-selector.test.tsx \
  components/chat/standalone/hooks/__tests__/pi-preset-switch.test.tsx \
  lib/daily-summary-pi.test.ts \
  components/rewind/timeline/daily-summary.test.tsx \
  lib/enterprise-ai-preset-policy.test.ts
bun run test:daily-summary-prompt-evals
bun run typecheck
```

断言个人/未解析模式托管目录请求为 0；模式变化取消在途请求；未配置保存例外严格限定 `local-ai`；unknown/missing/旧 Cloud 不被改写；失效选择不挑其他项。每日总结保持显式模型、唯一默认和按次 consent，所有确认、retry、取消分支都不调用 shared suggestion toggle。错误 marker 不进入 UI、日志或事件。Pipe picker 和 managed policy 保持既有有效行为。

本地化和视觉使用现有 cached/browser mock 循环，不启动 Rust：

```bash
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run i18n:prepare
SCREENPIPE_LOCAL_EDITION=1 bun run dev:web
```

打开 `http://127.0.0.1:1420/home`，以合成 fixtures 检查个人新装、旧 Cloud 修复、配置完成、失效引用与错误状态；覆盖键盘/焦点、中文文案和窄屏。保留修改前后截图或 ASCII。cached 不调用外部翻译；浏览器 mock 不能证明原生派发或磁盘持久化。

## Q2 — 原生设置、派发与绑定

先校准真实 test 名称。新增合同用例统一以 `local_ai_` 开头；各模块各覆盖一组行为，不写重复的实现镜像测试：

```bash
SCREENPIPE_LOCAL_EDITION=1 bun run test:tauri -- --list
SCREENPIPE_LOCAL_EDITION=1 bun run test:tauri local_ai_ -- --nocapture
SCREENPIPE_LOCAL_EDITION=1 bun run test:tauri store::tests::valid_settings_without_presets_restore_one_default_and_preserve_other_fields -- --exact --nocapture
SCREENPIPE_LOCAL_EDITION=1 bun run test:tauri store::tests::organization_empty_presets_survive_recovery_and_boot_migrations -- --exact --nocapture
SCREENPIPE_LOCAL_EDITION=1 bun run test:tauri store::tests::enterprise_managed_preset_survives_settings_persistence -- --exact --nocapture
SCREENPIPE_LOCAL_EDITION=1 bun run test:tauri store::tests::acp_cloud_billing_route_survives_preset_persistence -- --exact --nocapture
SCREENPIPE_LOCAL_EDITION=1 bun run test:tauri app_mode::tests -- --nocapture
SCREENPIPE_LOCAL_EDITION=1 bun run test:tauri local_edition::tests -- --nocapture
```

核对 `--list` 与实际匹配数量；libtest 参数在 `--` 后。`local_ai_` 在 store/Pi/Chat broker 覆盖：

- provider 缺失/未知的 typed 读取→普通保存→重读、修改另一项、last-good 恢复均保留原值；非空个人/组织 v2 空集和 orphan ACP 修复不变。
- 个人检查先于复用、目录/配置副作用；未知、空模型、坏 URL、Cloud、已知网关 origin/显式别名、失效引用均为模型/托管目录 0 请求。
- scope/策略加入启动身份；个人不能向后台托管 runtime 投递；可信后台到已有交互会话的投递及 managed/ACP 保持兼容。覆盖热切换、失败/成功切换的 fingerprint、一致配置复用和并发切换。
- models/auth 合并不丢共享条目，个人不写/删 Cloud auth；不继承产品 API key，本机 API 认证和 Provider auth 保留。
- 模型配置测试用注入的本地目录响应/计数器，不访问真实 Cloud；无 key 的 wire 成功另由 Q3 实际 Pi fixture 请求证明。

绑定生成顺序固定为：

```bash
SCREENPIPE_LOCAL_EDITION=1 bun run bindings:generate
SCREENPIPE_LOCAL_EDITION=1 bun run bindings:check
bun run typecheck
```

原生命令使用自动注册，不手改 `main.rs` command list 或 `lib/utils/tauri.ts`。Rust 与生成绑定作为同一变更组审阅；只有实际生成后才确定 TypeScript 字段的 optional/null 形式。检查 native pre-build 的 schema 差异，只移除本次生成噪声，不覆盖别人的代码。

## Q3 — Pi 集成、请求矩阵与设置重启

先完成两个 E2E specs 和 `SCREENPIPE_E2E_PRESERVE_DATA=true` 语义，再运行下例。本次使用 shell 新建独立根，不覆盖系统环境变量；端口是候选值，bootstrap 必须逐个 bind/preflight，冲突立即停止。测试只持有这一根的所有权标记，目录复用须验证该标记和实例身份。

```bash
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run build:tauri:e2e
LOCAL_AI_E2E_ROOT="$(mktemp -d "${TMPDIR:-/tmp}/screenpipe-local-ai.XXXXXX")"
SCREENPIPE_E2E_PRESERVE_DATA=true \
SCREENPIPE_E2E_DATA_DIR="$LOCAL_AI_E2E_ROOT/data" \
SCREENPIPE_E2E_WEBDRIVER_PORT=14445 \
SCREENPIPE_FOCUS_PORT=15436 \
SCREENPIPE_PORT=15437 \
SCREENPIPE_PI_AGENT_DIR="$LOCAL_AI_E2E_ROOT/pi-config" \
SCREENPIPE_E2E_SEED=onboarding,no-recording,search-fixture \
bun run wdio run e2e/wdio.conf.ts --spec e2e/specs/local-ai-preset-lifecycle.spec.ts --spec e2e/specs/daily-summary-local-provider.spec.ts
```

bootstrap 在调用 launcher 之前创建隔离 Pi config 和 `.migrated-from-global`，确认 `getScreenpipeBaseDir`、store、Pi/project/chat/history 路径均指向本实例；本机 API 身份沿用该实例认证。清除继承的真实产品/Provider 凭据和可能将 Pi 指向全局位置的覆盖，只注入合成 fixture key。必要的 Pi 安装沿用官方机制；先检查其可用性，缺失/安装受阻记 blocked，不用伪 runtime 通过。

复用 `e2e/helpers/pi-conversation-harness.ts`，扩展其配置输入以便本地无 key 与合成 BYOK key 的两类测试。模型请求只到本地兼容 server；托管目录 seam 使用第二个本地计数接收器/fixture。请求 ledger 记录来源、目标/model 与受控结果，不保存真实 Authorization/context。旧 hosted Worker lane 保持兼容用途，不能算个人零托管证据。

| 输入/操作 | 明确断言 |
|---|---|
| 新装、缺列表回填、旧 Cloud（有/无旧 token）、unknown/missing Provider、空/坏 URL、缺模型、失效 ID、无/多默认 | 托管目录/推理为 0；无效配置模型请求为 0；对应修复提示；不自动换项 |
| 本地无 key / BYOK-compatible 两类 × Chat / 每日总结 | 4 组都返回结果；实际目标与 model 匹配；产品 token 不出现在请求中；托管目录为 0 |
| 总结确认、取消、错误重试、运行时重试 | 仅本次同意后派发；不写 `enhancedAI`、不启用 `setEnhancedAiSuggestions`；重试保持同一目标/model |
| 保存未配置/有效/待修复多 preset 后正常及异常重启 | launcher 保留数据；settings、引用、未编辑字段和历史不变；坏/截断主文件仍按既有 last-good 恢复 |
| auth/timeout/unavailable/unknown-body 及脱敏 marker | 安全分类、无隐式 fallback；UI/log/event 无 marker；修复后可重试 |

重启只操作由本 lane 启动且已核实 PID、启动标识的进程；异常重启不执行 `startApp` 原先的清目录/kill-port 分支。现有 `timeline-daily-summary` 只测缓存，必须在新总结 lane 中真正生成结果。该 no-recording 命令不证明 SC-005，也不证明真实模型质量。

## Q4 — 故障期间的真实持久录制

复用 Q3 的新建根、空闲端口、Pi fixture 与专用 lifecycle spec，但只在独立测试 App 已获必要 TCC、并确认不会干扰生产 recorder 的环境运行。实际故障采集 lane 由 `SCREENPIPE_E2E_LOCAL_AI_CAPTURE=true` 显式选择，使用 `onboarding,no-audio`，不使用 `no-recording` 或忽略真实磁盘保护的 seed：

```bash
LOCAL_AI_CAPTURE_ROOT="$(mktemp -d "${TMPDIR:-/tmp}/screenpipe-local-ai-capture.XXXXXX")"
SCREENPIPE_E2E_LOCAL_AI_CAPTURE=true \
SCREENPIPE_E2E_PRESERVE_DATA=true \
SCREENPIPE_E2E_DATA_DIR="$LOCAL_AI_CAPTURE_ROOT/data" \
SCREENPIPE_E2E_WEBDRIVER_PORT=14455 \
SCREENPIPE_FOCUS_PORT=15446 \
SCREENPIPE_PORT=15447 \
SCREENPIPE_PI_AGENT_DIR="$LOCAL_AI_CAPTURE_ROOT/pi-config" \
SCREENPIPE_E2E_SEED=onboarding,no-audio \
bun run wdio run e2e/wdio.conf.ts --spec e2e/specs/local-ai-preset-lifecycle.spec.ts
```

四类故障（未配置、认证失败、超时、服务不可用）各记录故障前/中/恢复后的新记录 ID 与时间：原有历史可查，故障期间有新 capture 经既有 writer 提交、App 重启后仍能读取，恢复 Provider 后同一入口可重试。音频此 lane 禁用，不声称证明音频质量；不改变音频回调或采集代码。durable 证明通过本机认证查询/既有持久读 seam；如需独占 CLI 直读数据库，先正常关闭本测试实例 owner，不并发打开生产 SQLite。running/health 标志或合成插入不等于实际 capture。

不能安全并行录制、缺 TCC/设备或缓存/队列不可用就记录 blocked；不暂停生产录制来满足测试。真实本地模型结果另列；有授权的真实 BYOK 请求亦另列，不能将本地兼容 fixture 的输出升级为真实 Provider 证据。

## Q5 — 非目标兼容与平台

个人链与 managed/ACP 必须分别有断言。保留已有 `enterprise-ai-preset-policy`、Pipe picker、ACP native persistence 和后台 Activity/Pipe 的窄回归。CLI 不改实现，但共享 preset JSON 需要最小兼容检查；从 app 目录执行 workspace 的限定 crate 测试（不是针对 src-tauri 的裸 Cargo）：

```bash
cargo test --manifest-path ../../Cargo.toml -p screenpipe-engine --bin screenpipe cli::presets::tests::provider_combos -- --exact --nocapture
```

补一项隔离合成 store 的 CLI 读取核对，使用既有 CLI store-file seam，不运行用户 home 下的配置命令。managed/background 对缺失/unknown 的旧执行映射留在适配处，不写回磁盘；已知有效值、alias、ACP 仍兼容。

macOS 是本轮真实 Pi/capture 验收目标。公共 Rust/TS 改动也影响 Windows/Linux；前端合同平台无关，Windows 原生编译/针对性测试须遵守 `develop-screenpipe-windows` 的一次性镜像与官方入口，Linux 原生兼容用支持的构建环境运行同一有限合同。此规划阶段未启动这些环境；未测平台如实保留 not-run/blocked，不由 macOS 结果推断通过。独立 Activity、首启总结、Workflow、Pipe、建议、CLI/ACP 的托管依赖逐项列明；本轮不宣称整个 App 零外呼。

## 验收映射

| 需求与成功标准 | 验证组 | 证据范围 |
|---|---|---|
| FR-001、FR-006、FR-008；SC-001 | Q1/Q2/Q3 | 新装/回填/保存及正常、异常重启；完整字段比较 |
| FR-002、FR-003、FR-004；SC-002 | Q1/Q2/Q3 | 两个入口和原生 start/update/set-model/running dispatch 的零请求与修复 |
| FR-005、FR-007；SC-003 | Q1/Q3 | 4 格 mock 执行合同；真实模型/Provider 结果独立标注 |
| FR-006、FR-008；SC-004 | Q2/Q3 | unknown/missing/Cloud、未编辑配置、加密/last-good 兼容 |
| FR-009；SC-005 | Q1/Q3/Q4 | 脱敏和重试 + 实际持久 capture，不以 no-recording 替代 |
| FR-010；SC-006 | Q2/Q5 | managed/ACP/CLI/后台兼容与未覆盖项；明确平台限制 |
