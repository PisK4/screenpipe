# Quickstart: 本地 AI 默认配置验收

本指南列出 SDD 001 的可复验命令。当前状态（2026-11-21）：Q1-FULL、Q2 原生矩阵和 Q5 独立合同有部分/局部通过记录；用户已改用本机签名安装与 Codex Computer Use，部分真实 Chat（含用户 MacPi 模型）结果见 acceptance §9.45–§9.47；T033/T034 的自动化 E2E 仍未运行，T035 完整持久性证据未取得。按用户决定，本轮仅验收 macOS；T036 的原生平台验证复用已有证据完成，Windows/Linux 未验证且移出本轮要求。逐项结果和边界见 [acceptance.md](acceptance.md) §6–§9；Provider 自身结果不自动抵扣 001 验收。行为详见 [派发合同](contracts/desktop-provider-dispatch.md)、[配置合同](contracts/preset-settings-and-selection.md) 与 [spec.md](spec.md)。

除特别说明外，以下命令从 `apps/screenpipe-app-tauri/` 运行。`acceptance.md` 已由 T001 创建，后续任务继续记录被测 SHA、相关未提交 diff、工具版本、时间、精确命令、退出状态、实际用例数和证据位置；区分 passed、failed、blocked、not-run。过滤器匹配 0 个测试、缺 Pi 导致 skip、mock 成功均不能冒充运行验收通过。

## 环境与隔离前置

- JS/TS 用 Bun；packageManager 声明 `1.3.10`，规划文档检查所用本机版本为 `1.4.4`。保留实际版本记录，不自动升级依赖。
- 默认值与 raw Pi 托管拒绝适用于所有桌面构建。至少覆盖 `SCREENPIPE_LOCAL_EDITION=1` 和 `SCREENPIPE_LOCAL_EDITION=0` 两种构建，以及由原生确认的 managed fixture；前端 override 不能代替原生模式证据。免产品账号的本地录制/查询仍用 local-edition 验证，不顺手扩大其他构建的权限。原生只走官方队列；队列正常等待不算失败，队列或缓存不可用才记 blocked，禁止裸 Cargo/Tauri、清缓存或改 profile 回退。
- 使用独立临时根、测试二进制、data dir、Pi config、项目目录和端口，不覆盖 `HOME`。检查实际解析路径，不读取或复制真实用户设置、全局 Pi auth、生产历史或凭据。隔离 Pi config 在首次访问前预置 `.migrated-from-global`，防止 core helper 从 `~/.pi/agent` seed。
- launcher 已于 T002 交付（`822fbded2` / merge `85855f3a3`）：默认独立临时根，端口忙/查询失败即拒绝，不 kill 未知 PID；先认领再写网关账本。首次进程运行用 fresh，跨进程重启必须沿用同一 `SCREENPIPE_E2E_RUN_ID`、data dir、Pi 目录并显式 preserve；不能对空白新目录直接 preserve。T011 仍需核验完整 PID/路径合同，真实重启持久性由 Q3 验证。
- 复用 Provider 的每日总结工作目录实现：`commands.getActiveDataDir()` 下的原有子目录，失败时不回退真实 home 或设置目录。`getScreenpipeBaseDir()` 继续用于 store 等设置基目录；自定义录制目录下分别核对两个命令的结果，不假定相同，不迁移既有缓存/历史。隔离 lane 在测试操作前验证两项 IPC 成功、路径均在所拥有测试根内，失败立即停止，避免触发设置层现有 home fallback。
- 自动化真实 macOS capture 须满足 `docs/TESTING.md` 与 `docs/macos-dev-builds.md` 的设备、TCC 和独立 bundle 要求，不操作生产 App。2026-11-21 用户另行明确授权在本机重新打包安装并用 Computer Use 测试，按下方手工路径执行；该授权不允许清空设置、损坏文件或停止生产 recorder 来运行重启矩阵。真实远程 BYOK 请求需另行授权，不自动使用用户 key 产生费用。

## 合成 fixture 的状态合同

先从仓库根运行 `bun specs/001-local-ai-provider-defaults/fixtures/validate-local-ai-provider-cases.mjs`，再运行 `bun test specs/001-local-ai-provider-defaults/fixtures/validate-local-ai-provider-cases.test.mjs` 验证校验器能拒绝损坏副本。version 2 的 `cases` 显式标记 `inputState: pre_migration | post_migration`；`input.presets/connections` 分别适配为 Settings 的 `aiPresets/aiConnections`。`migrationCases` 单列迁移前/后完整预期与持久化计数，不把迁移写入算入分析副作用。`resolve_endpoint` 的旧 Provider 默认地址仅为 `compatibility_control`，不代表当前连接图可执行。

post-migration 成功输入必须具备 connectionId、对应连接、显式 endpoint 与 `enabled=true` 模型；key 放在 connection，旧 preset key 为空（明确测试字段冲突的 case 除外）。完整有效绑定的旧 provider 缺失/null/未知不单独阻断，执行 provider 由协议派生；未绑定旧项缺失/未知仍待修复，显式 Cloud/hosted alias 仍拒绝。失败输入保留有意缺失/禁用/不支持的字段，不由 mock 工厂补成成功。不得只覆盖旧 preset 字段并沿用默认工厂的其他连接，也不得将失效绑定回退旧 URL/key。自检只证明数据合同一致，产品 migration/resolver、普通保存和重启仍由 Q1–Q3 验证。

## Q1 — 前端合同与视觉

### Q1-US1 — 默认、保存与编辑器子集

US1 只运行以下已由本阶段完成的合同测试和类型检查；完整错误脱敏、每日总结 consent/retry 及提示 eval 留到 US3 之后，不能作为 US2/US3 开工前置条件。

```bash
bun x vitest run --config vitest.config.ts \
  lib/hooks/__tests__/settings-collection-normalization.test.ts \
  lib/hooks/__tests__/ai-connections-migration.test.ts \
  lib/ai/resolve-connection.test.ts \
  lib/hooks/__tests__/use-pi-models.test.tsx \
  lib/utils/validation.test.ts \
  lib/utils/ai-preset-connection.test.ts \
  lib/ai-preset-deletion.test.ts \
  components/settings/ai-presets.test.tsx \
  components/settings/__tests__/ai-connections-panel.test.tsx \
  components/settings/__tests__/ai-presets-connection-binding.test.tsx \
  components/settings/__tests__/ai-presets-legacy-cloud.test.tsx \
  components/rewind/ai-presets-selector.test.tsx \
  components/chat/standalone/hooks/__tests__/pi-preset-switch.test.tsx
bun run typecheck
```

该阶段验证未配置保存、原值保留、Cloud 目录为 0、两个编辑入口和 Chat 配置提示；真实重启和持续录制分别留在 Q3/Q4。UI 中尚未完成的错误分类不计通过。

### Q1-FULL — US3 完成后的完整合同

完整错误处理、Chat/总结与测试补差完成后运行以下用例；其中设置编辑测试与 AIProviderConfig 测试一起覆盖两个编辑入口：

```bash
bun x vitest run --config vitest.config.ts \
  lib/hooks/__tests__/settings-collection-normalization.test.ts \
  lib/hooks/__tests__/ai-connections-migration.test.ts \
  lib/ai/resolve-connection.test.ts \
  lib/hooks/__tests__/use-is-enterprise-build.test.tsx \
  lib/hooks/__tests__/use-pi-models.test.tsx \
  lib/utils/validation.test.ts \
  lib/utils/ai-preset-connection.test.ts \
  lib/chat/__tests__/provider-errors.test.ts \
  lib/utils/pick-pipe-preset.test.ts \
  lib/ai-preset-deletion.test.ts \
  components/settings/ai-presets.test.tsx \
  components/settings/__tests__/ai-connections-panel.test.tsx \
  components/settings/__tests__/ai-presets-connection-binding.test.tsx \
  components/settings/__tests__/ai-presets-legacy-cloud.test.tsx \
  components/rewind/ai-presets-selector.test.tsx \
  components/chat/standalone/hooks/__tests__/pi-preset-switch.test.tsx \
  lib/daily-summary-pi.test.ts \
  components/rewind/timeline/daily-summary.test.tsx \
  lib/enterprise-ai-preset-policy.test.ts
bun run test:daily-summary-prompt-evals
bun run typecheck
```

断言所有构建与 managed 状态的托管目录请求为 0，`usePiModels` 稳定返回空目录；未配置保存例外严格限定 `local-ai`；unknown/missing/旧 Cloud 不被改写；登录或订阅变化保留已存 ID/prompt/limits 和引用；失效选择不挑其他项。每日总结保持显式模型、唯一默认和按次 consent，所有确认、retry、取消分支都不调用 shared suggestion toggle。错误 marker 不进入 UI、日志或事件。Pipe picker 和组织策略的来源/编辑约束保持，组织 Cloud 条目仍不可通过桌面 raw Pi 执行。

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
SCREENPIPE_LOCAL_EDITION=0 bun run test:tauri -- --list
SCREENPIPE_LOCAL_EDITION=0 bun run test:tauri local_ai_ -- --nocapture
```

核对 `--list` 与实际匹配数量；libtest 参数在 `--` 后。`local_ai_` 在 store/Pi/Chat broker 覆盖：

- pre/post migration 连接图 typed round-trip 保留 connectionId、协议、endpoint、key 与嵌套模型；provider 缺失/未知的 typed 读取→普通保存→重读、修改另一项、last-good 恢复均保留原值；非空集合/组织 v2 空集和 orphan ACP 修复不变。managed raw Pi 也不能用适配映射把缺失/未知值变成可执行 Cloud/custom。
- 两种 scope、local-edition/普通构建与 managed fixture 都在复用、目录/配置副作用前检查；未绑定旧项的 unknown/missing provider、空模型、坏 URL、显式 Cloud、已知网关 origin/显式别名、失效引用均为模型/托管目录 0 请求及共享文件 0 副作用；完整有效绑定的旧 provider missing/null/unknown 对照允许按连接执行且原值保留。
- scope/策略加入启动身份；公开 UserPreset 不能向 LegacyBackground runtime 投递；可信后台到有效交互会话的投递保持，所有 raw Pi session 都不能继续用 Cloud。ACP 保持原语义。覆盖热切换、失败/成功切换的 fingerprint、一致配置复用和并发切换。
- models/auth 合并不丢共享条目；桌面 raw Pi 不写/删 Cloud auth，不继承产品 API key；本机 API 认证和 Provider auth 保留。
- `pi_update_config(None,None)` 只停止 chat 并成功返回，不 spawn、不走普通空配置拒绝；普通启动 None 仍返回未配置。覆盖登出、账户切换与令牌失效的调用语义。
- `local_ai_` 用例穿过 Activity、首启总结、Workflow 和 scheduled Pipe 的调用入口，观察安全错误与 0 托管请求；有效自选 Provider 保留原选择规则。首启空配置的 writing/延迟重试需单列，不能记为生成成功。
- 模型配置测试用注入的本地目录响应/计数器，不访问真实 Cloud；无 key 的 wire 成功另由 Q3 实际 Pi fixture 请求证明。

绑定生成顺序固定为：

```bash
SCREENPIPE_LOCAL_EDITION=1 bun run bindings:generate
SCREENPIPE_LOCAL_EDITION=1 bun run bindings:check
bun run typecheck
```

原生命令使用自动注册，不手改 `main.rs` command list 或 `lib/utils/tauri.ts`。Rust 与生成绑定作为同一变更组审阅；只有实际生成后才确定 TypeScript 字段的 optional/null 形式。检查 native pre-build 的 schema 差异，只移除本次生成噪声，不覆盖别人的代码。

## Q3 — Pi 集成、请求矩阵与设置重启

### 已获授权的本机 Computer Use 路径（2026-11-21）

用户选择本机路径，不再创建虚拟机。需要重新安装时，先按 `docs/macos-dev-builds.md` 检查签名与构建队列，再从 App 目录执行：

```bash
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run app:install:local --check
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run app:install:local
```

预检因当前 App 不健康拒绝时停止，不手工替换。安装后的 120 秒验证超时不等于替换失败，先检查安装凭证、App 进程和 `/health`，不重复安装。§9.45 的包已成功安装，只有产品代码变化或安装状态确需修复时才重建。

通过 Computer Use 只新增合成测试连接/预设，用回环服务与合成消息检查成功、错误和同入口恢复；逐项保存实际界面结果、请求账本、被测包身份和局限。保留原有设置，结束后恢复原聊天预设，仅停止已核验归属的临时服务。不得把宿主设为 `SCREENPIPE_E2E_ISOLATED_HOST=true`，不得直接在真实用户数据上运行会重写 store 或强杀 App 的自动化脚本。手工场景单独记结果，不自动关闭 T006、T033–T035。

本轮原生时间线控件在 Computer Use 中不可可靠读取，每日总结尚未运行；首页 `Day Recap` 不能替代该入口。故障期间 health 写帧计数增长仅为辅助观察，SC-005 还需记录 ID、认证持久查询和重启后回查。

### 自动化路径（仍要求独立测试客户机）

先运行两份桌面 spec，再单独运行进程级重启 companion；三者共用桌面本地 AI 守卫与专用机器前提。

**执行约束**：本节的桌面本地 AI lane 必须在专用的 macOS 测试客户机内执行，宿主机直接运行会被 `SCREENPIPE_E2E_ISOLATED_HOST` fail closed 拒绝。Screenpipe 的隔离 data root 不隔离 OS 钥匙串（启动迁移仍可能查询系统钥匙串）、Tauri/WKWebView website storage/cookies，也不隔离 Screen Recording TCC 与实际录制设备；此标志只表示操作者已经在独立客户机内核验这些边界，不会自行实施隔离。不设置 `SCREENPIPE_SKIP_ONBOARDING`，以保留本地个人版无账号准入路径。

首次 WDIO run 使用 fresh；重启 companion 在**新建且尚不存在**的 data root 上重新 fresh 并认领 marker，然后仅通过 `restartOwnedApp()` 在同一 run ID / root / Pi dir 下 preserve。执行前确保 14445/15436/15437 三个候选端口均空闲；每个 WebDriver/API/control listener 都必须由本 run 的 PID 和 OS 启动标识唯一拥有。若根已存在，companion 立即拒绝启动；不得删除现有目录让命令“重试成功”。

```bash
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run build:tauri:e2e
LOCAL_AI_E2E_ROOT="$(mktemp -d "${TMPDIR:-/tmp}/screenpipe-local-ai.XXXXXX")"
env -u SCREENPIPE_E2E_LOCAL_AI_GATEWAY \
SCREENPIPE_E2E_DESKTOP_LOCAL_AI=true \
SCREENPIPE_E2E_ISOLATED_HOST=true \
SCREENPIPE_E2E_PRESERVE_DATA=false \
SCREENPIPE_E2E_RUN_ID="$LOCAL_AI_E2E_ROOT" \
SCREENPIPE_E2E_DATA_DIR="$LOCAL_AI_E2E_ROOT/data" \
SCREENPIPE_E2E_WEBDRIVER_PORT=14445 \
SCREENPIPE_FOCUS_PORT=15436 \
SCREENPIPE_PORT=15437 \
SCREENPIPE_PI_AGENT_DIR="$LOCAL_AI_E2E_ROOT/data/pi-agent" \
SCREENPIPE_E2E_SEED=onboarding,no-recording,search-fixture \
bun run wdio run e2e/wdio.conf.ts --spec e2e/specs/local-ai-preset-lifecycle.spec.ts --spec e2e/specs/daily-summary-local-provider.spec.ts
```

bootstrap 先做端口前置；由 launcher 的 `prepareE2ERun()` 认领测试根后创建隔离 Pi config 和 `.migrated-from-global`，再启动网关与 App。不要在首次认领前往 data dir 写入文件；实例启动后、任何设置编辑或分析操作前，确认 `getScreenpipeBaseDir()` 与 `getActiveDataDir()` 均成功，store、摘要工作目录、Pi/project/chat/history 路径均指向所拥有的测试根；本机 API 身份沿用该实例认证。清除继承的真实产品/Provider 凭据和可能将 Pi 指向全局位置的覆盖，只注入合成 fixture key。必要的 Pi 安装沿用官方机制；先检查其可用性，缺失/安装受阻记 blocked，不用伪 runtime 通过。

T006 的启动检查随 lifecycle spec 执行：冷启动拒绝前后比较本轮 Pi 共享配置和项目文件的哈希、修改时间、inode 与权限；已有会话场景先确认完全相同的参数复用同一 PID，再只禁用设置中的模型，以相同参数再次启动，必须拒绝且保留原进程身份、项目目录与配置。哈希不保存文件正文，读取仅限本轮测试根。该场景未在真实客户机执行前不能关闭 T006；文件快照和调用前后 PID 也不能单独证明调用期间从未短暂启动进程，完整验收仍需结合原生启动阶段或进程观测记录。

复用 `e2e/helpers/pi-conversation-harness.ts`，成功会话显式使用本地 custom/BYOK 配置，不能继续硬编码 `screenpipe-cloud`。模型请求只到本地兼容 server；托管目录 seam 使用第二个本地计数接收器/fixture。请求 ledger 记录来源、目标/model 与受控结果，不保存真实 Authorization/context。旧 hosted Worker 的公共 Cloud 成功断言改为拒绝负路径；`chat-new-chat-first-message-ux` 的成功行为改用本地 fixture，不因移除 Cloud 而删掉原 UX 断言。不得通过 managed、非 local-edition 或测试开关恢复桌面 Cloud 派发。

```bash
LOCAL_AI_RESTART_ROOT="$(mktemp -d "${TMPDIR:-/tmp}/screenpipe-local-ai-restart.XXXXXX")"
env -u SCREENPIPE_E2E_LOCAL_AI_GATEWAY \
SCREENPIPE_E2E_DESKTOP_LOCAL_AI=true \
SCREENPIPE_E2E_ISOLATED_HOST=true \
SCREENPIPE_E2E_PRESERVE_DATA=false \
SCREENPIPE_E2E_RUN_ID="$LOCAL_AI_RESTART_ROOT" \
SCREENPIPE_E2E_DATA_DIR="$LOCAL_AI_RESTART_ROOT/data" \
SCREENPIPE_E2E_WEBDRIVER_PORT=14445 \
SCREENPIPE_FOCUS_PORT=15436 \
SCREENPIPE_PORT=15437 \
SCREENPIPE_PI_AGENT_DIR="$LOCAL_AI_RESTART_ROOT/data/pi-agent" \
SCREENPIPE_E2E_SEED=onboarding,no-recording,search-fixture \
bun e2e/local-ai-restart.e2e.ts
```

companion 只认领全新的测试根；同一进程内首启 fresh，之后七次重启由 `restartOwnedApp` 校验 PID、OS 启动身份和三个监听端口后 preserve。它经生产 Quit 路径验证正常退出，并仅在精确核验本 run 进程后使用 SIGKILL 模拟异常重启。设置图、无关字段及本机 API key 需在每次重启后复核；旧历史以 frame ID 和精确时间戳回查。报告写入测试根。真实运行仍是 T033 必需证据，本机类型检查或脚本接线不计入真实 App 用例。

在同一隔离前提下，运行改写后的两个桌面 spec 并确认各自实际执行用例数大于 0。为本次运行新建测试根和 run ID，保留上一次运行的账本。记录实际构建版本。桌面 lane 由 `SCREENPIPE_E2E_DESKTOP_LOCAL_AI=true` 显式启用，并验证本地 fixture 已就绪。显式选择这些 spec 的验收运行若缺标志、隔离客户机或 fixture 应失败，不能静默 skip；全量非目标 suite 保留 opt-in 语义。

```bash
LOCAL_AI_CHAT_ROOT="$(mktemp -d "${TMPDIR:-/tmp}/screenpipe-local-ai-chat.XXXXXX")"
env -u SCREENPIPE_E2E_LOCAL_AI_GATEWAY \
SCREENPIPE_E2E_DESKTOP_LOCAL_AI=true \
SCREENPIPE_E2E_ISOLATED_HOST=true \
SCREENPIPE_E2E_PRESERVE_DATA=false \
SCREENPIPE_E2E_RUN_ID="$LOCAL_AI_CHAT_ROOT" \
SCREENPIPE_E2E_DATA_DIR="$LOCAL_AI_CHAT_ROOT/data" \
SCREENPIPE_E2E_WEBDRIVER_PORT=14445 \
SCREENPIPE_FOCUS_PORT=15436 \
SCREENPIPE_PORT=15437 \
SCREENPIPE_PI_AGENT_DIR="$LOCAL_AI_CHAT_ROOT/data/pi-agent" \
SCREENPIPE_E2E_SEED=onboarding,no-recording,search-fixture \
bun run wdio run e2e/wdio.conf.ts --spec e2e/specs/chat-local-ai-gateway.spec.ts --spec e2e/specs/chat-new-chat-first-message-ux.spec.ts
```

再用 `SCREENPIPE_LOCAL_EDITION=0 SCREENPIPE_I18N_MODE=cached bun run build:tauri:e2e` 构建普通版，创建新的隔离测试根后重跑两个改写 spec。managed 状态只由 Q2 原生矩阵中的 managed fixture 证明，不在普通构建 E2E 中伪造：

```bash
LOCAL_AI_ORDINARY_ROOT="$(mktemp -d "${TMPDIR:-/tmp}/screenpipe-local-ai-ordinary.XXXXXX")"
env -u SCREENPIPE_E2E_LOCAL_AI_GATEWAY \
SCREENPIPE_E2E_DESKTOP_LOCAL_AI=true \
SCREENPIPE_E2E_ISOLATED_HOST=true \
SCREENPIPE_E2E_PRESERVE_DATA=false \
SCREENPIPE_E2E_RUN_ID="$LOCAL_AI_ORDINARY_ROOT" \
SCREENPIPE_E2E_DATA_DIR="$LOCAL_AI_ORDINARY_ROOT/data" \
SCREENPIPE_E2E_WEBDRIVER_PORT=14465 \
SCREENPIPE_FOCUS_PORT=15456 \
SCREENPIPE_PORT=15457 \
SCREENPIPE_PI_AGENT_DIR="$LOCAL_AI_ORDINARY_ROOT/data/pi-agent" \
SCREENPIPE_E2E_SEED=onboarding,no-recording,search-fixture \
bun run wdio run e2e/wdio.conf.ts --spec e2e/specs/chat-local-ai-gateway.spec.ts --spec e2e/specs/chat-new-chat-first-message-ux.spec.ts
```

确认两个 spec 实际执行用例数均大于 0。若组织 fixture 或该构建不可用，对应项记 blocked/not-run，不能凭 local-edition 成功勾选 SC-006。

| 输入/操作 | 明确断言 |
|---|---|
| 新装、缺列表回填、旧 Cloud（有/无旧 token）、未绑定旧项 unknown/missing Provider、空/坏 URL、缺模型、失效 ID、无/多默认 | 托管目录/推理为 0；无效配置模型请求为 0；对应修复提示；不自动换项 |
| 本地无 key / BYOK-compatible 两类 × Chat / 每日总结 | 4 组都返回结果；实际目标与 model 匹配；产品 token 不出现在请求中；托管目录为 0 |
| 总结确认、取消、错误重试、运行时重试 | 仅本次同意后派发；不写 `enhancedAI`、不启用 `setEnhancedAiSuggestions`；重试保持同一目标/model |
| 保存未配置/有效/待修复多 preset/connection 后正常及异常重启 | launcher 保留数据；图、引用、未编辑字段与历史不变；pre/post migration 快照均恢复正确，坏/截断文件仍按 last-good 恢复 |
| 旧 BYOK 迁移、再次运行、已有绑定/连接 ID 碰撞、同批保存失败 | 仅声明的绑定/key 位置变化；二次 no-op，已有连接不覆盖，冲突/失败不丢旧 key，preset ID/default/prompt/model/limits 保留 |
| 绑定失效、模型缺失/禁用、缺凭据、不支持协议与旧字段冲突 | 零模型请求，使用对应修复说明；有效图只使用 connection 快照，不读取旧 URL/key；有效 limits 按 model→preset→base |
| auth/timeout/unavailable/unknown-body 及脱敏 marker | 安全分类、无隐式 fallback；UI/log/event 无 marker；修复后可重试 |

回退兼容测试只用合成副本：旧版可能忽略连接和迁移后 key，并重新激活 Cloud；不把 JSON 可读当成功能/凭据兼容，不自动反向搬 key，不删除快照，不启动生产设置。

重启只操作由本 lane 启动且已核实 PID、启动标识的进程；异常重启不执行 `startApp` 原先的清目录/kill-port 分支。现有 `timeline-daily-summary` 只测缓存，必须在新总结 lane 中真正生成结果。该 no-recording 命令不证明 SC-005，也不证明真实模型质量。

## Q4 — 故障期间的真实持久录制

复用 Q3 的新建根、空闲端口、Pi fixture 与专用 lifecycle spec，但只在独立测试 App 已获必要 TCC、并确认不会干扰生产 recorder 的环境运行。实际故障采集 lane 由 `SCREENPIPE_E2E_LOCAL_AI_CAPTURE=true` 显式选择，使用 `onboarding,no-audio`，不使用 `no-recording` 或忽略真实磁盘保护的 seed：

```bash
SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run build:tauri:e2e
LOCAL_AI_CAPTURE_ROOT="$(mktemp -d "${TMPDIR:-/tmp}/screenpipe-local-ai-capture.XXXXXX")"
env -u SCREENPIPE_E2E_LOCAL_AI_GATEWAY \
SCREENPIPE_E2E_DESKTOP_LOCAL_AI=true \
SCREENPIPE_E2E_ISOLATED_HOST=true \
SCREENPIPE_E2E_LOCAL_AI_CAPTURE=true \
SCREENPIPE_E2E_PRESERVE_DATA=false \
SCREENPIPE_E2E_RUN_ID="$LOCAL_AI_CAPTURE_ROOT" \
SCREENPIPE_E2E_DATA_DIR="$LOCAL_AI_CAPTURE_ROOT/data" \
SCREENPIPE_E2E_WEBDRIVER_PORT=14455 \
SCREENPIPE_FOCUS_PORT=15446 \
SCREENPIPE_PORT=15447 \
SCREENPIPE_PI_AGENT_DIR="$LOCAL_AI_CAPTURE_ROOT/data/pi-agent" \
SCREENPIPE_E2E_SEED=onboarding,no-audio \
bun run wdio run e2e/wdio.conf.ts --spec e2e/specs/local-ai-preset-lifecycle.spec.ts
```

四类故障（未配置、认证失败、超时、服务不可用）各记录故障前/中/恢复后的新记录 ID 与时间：原有历史可查，故障期间有新 capture 经既有 writer 提交、App 重启后仍能读取，恢复 Provider 后同一入口可重试。音频此 lane 禁用，不声称证明音频质量；不改变音频回调或采集代码。durable 证明通过本机认证查询/既有持久读 seam；如需独占 CLI 直读数据库，先正常关闭本测试实例 owner，不并发打开生产 SQLite。running/health 标志或合成插入不等于实际 capture。

不能安全并行录制、缺 TCC/设备或缓存/队列不可用就记录 blocked；不暂停生产录制来满足测试。真实本地模型结果另列；有授权的真实 BYOK 请求亦另列，不能将本地兼容 fixture 的输出升级为真实 Provider 证据。

## Q5 — 后台影响、独立合同与平台

桌面 raw Pi 的 local-edition、普通构建和 managed 状态都要断言拒绝 Cloud；独立 ACP 的通过不能代替这项。`enterprise-ai-preset-policy` 与 Pipe picker 复用 Q1-FULL 结果；ACP persistence 复用 Q2。T008 新增的 `local_ai_fresh_pi_acp_config_preserves_auth_route` 穿过桌面 ACP helper，检查隔离配置的初始化/认证路由；它包含在 Q2 `local_ai_` 中，须单列实际匹配与结果，不重复运行未受修改影响的用例。共享文件只做哈希/字段保留比较，不复制真实 auth。该路径是否退化尚未实测，缺条件即如实记录。

Activity、首启总结、Workflow 和定时 Pipe 通过各自真实调用函数进入共享 Pi，运行 Q2 的 `local_ai_` 用例，分别验证旧 Cloud/旧 token、未配置、未绑定旧项 unknown/missing 拒绝，以及完整有效连接（含旧 provider missing/null/unknown）执行成功。首启失败保留现有 writing 与延迟重试，记录安全错误及重试后 0 托管请求，不把失败重试当作兼容成功；替代产品体验另案。保留独立后台选择及门禁，不通过更改录制、权限或 Cloud fallback 让它们成功。

CLI 与 core PiExecutor 不改执行合同，但涉及共享配置和类型消费，仍需最小兼容检查。从 app 目录执行 workspace 的限定 crate 测试（不是针对 src-tauri 的裸 Cargo）：

```bash
cargo test --manifest-path ../../Cargo.toml -p screenpipe-engine --bin screenpipe cli::presets::tests::provider_combos -- --exact --nocapture
cargo test --manifest-path ../../Cargo.toml -p screenpipe-core --lib agents::pi::tests::test_ensure_pi_config_adds_ollama_provider -- --exact --nocapture --test-threads=1
cargo test --manifest-path ../../Cargo.toml -p screenpipe-core --lib agents::pi::tests::custom_provider_compat_ -- --nocapture
```

上述 core 配置用例调用 `PiExecutor::ensure_pi_config`，使用自建临时目录与 migration marker，Ollama 分支不请求 Cloud；compat 用例只转换合成 JSON。运行前按隔离前置清除继承的真实凭据。它们只证明独立配置生成/适配，不能代替 ACP 实际启动或完整 core 推理。共享条目保留另由 Q2 的桌面 models/auth 前后断言证明。

补一项隔离合成 store 的 CLI 读取核对，使用既有 CLI store-file seam，不运行用户 home 下的配置命令。桌面 managed/background 不保留 missing→Cloud 或 unknown→custom 的执行回退；独立 CLI/core/ACP 如需类型适配，其既有行为与不回写原值分别验证。

**平台范围（2026-11-21，用户决定）**：本轮只保证 macOS，Windows/Linux 原生验证移出本轮验收范围，不再作为 blocked 项或完成前提；其他平台未验证，不由 macOS 结果推断通过。T036 复用 acceptance §9.31–§9.32、§9.34.1 中已记录的 macOS 官方队列原生矩阵、独立合同和两种 edition 的 E2E 二进制编译证据；这不替代 T006 的完整启动零副作用、T033/T034 的真实 App 或 T035 的持久 capture 验收。共享后台的托管拒绝与独立 core PiExecutor/Pipe、建议、CLI/ACP 等剩余托管依赖分别列明；本轮不宣称整个 App 零外呼。

## 验收映射

| 需求与成功标准 | 验证组 | 证据范围 |
|---|---|---|
| FR-001、FR-006、FR-008；SC-001 | Q1/Q2/Q3 | 新装/回填/保存及正常、异常重启；完整字段比较 |
| FR-002、FR-003、FR-004；SC-002 | Q1/Q2/Q3 | 两个入口和原生 start/update/set-model/running dispatch 的零请求与修复 |
| FR-005、FR-007；SC-003 | Q1-FULL/Q3 | 4 格 mock 执行合同；真实模型/Provider 结果独立标注 |
| FR-006、FR-008；SC-004 | Q2/Q3 | unknown/missing/Cloud、未编辑配置、加密/last-good 兼容 |
| FR-009；SC-005 | Q1-FULL/Q3/Q4 | 脱敏和重试 + 实际持久 capture，不以 no-recording 替代 |
| FR-010；SC-006 | Q2/Q3/Q5 | 所有桌面构建及共享后台拒绝 Cloud；组织策略、ACP/CLI/core 独立兼容，首启重试限制与未覆盖平台单列 |
