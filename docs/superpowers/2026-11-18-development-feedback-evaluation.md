<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# 开发反馈效率评估

日期：2026-11-18。调查与运行基线：`Master-2@ef68cc116e842bf1513685231f5ffdcc05c2d0a7`。独立评估分支：`feature/dev-feedback-evaluation`。本报告是建议与局部实测，不是 SDD001 的产品验收，也不改变其范围。

结论：日常 UI 与配置逻辑可以立即绕开 macOS App 打包。仓库已有浏览器 mock、浏览器连接真实引擎、Tauri live dev、原生定向测试和不打包的 E2E 二进制入口。首先应让每次修改进入能证明该行为的最窄验证路径，并补齐 001 已规划的隔离 E2E。真实录制、系统权限与安装交接仍保留实机验收。

尚未测得原生冷编译、源码变化后的暖编译、签名和安装各阶段耗时；也未读取个人命令历史，不能断言过去每轮实际执行了哪条命令，不能给出整体提速倍数。

**1. 本次实测**

所有运行在新建的评估 worktree 中进行。前端依赖按已有 lockfile 安装，未升级版本；本次未启动原生 App、Pi 或真实 Provider，未运行采集，没有读取生产设置、历史或凭据。主 checkout 的在途 SDD001 文件保持原样。

| 项目 | 实际结果 | 证据边界 |
|---|---|---|
| 主 checkout 中的窄测试 | 退出 1：`Cannot find module 'vitest/config'`，并缺 `@vitejs/plugin-react`；0 个用例执行 | 未准备依赖的环境问题，不能记为断言失败或通过；`bun x` 回落到了缓存中的 `vitest@latest` |
| 新 worktree 安装锁定依赖 | 退出 0；1668 packages，wall time 2.67s | 本机已有 Bun 缓存；不能推导全新机器的安装时间；本次跳过 lifecycle scripts |
| 浏览器运行时与配置合同测试 | 4 文件、46 项全部通过；Vitest duration 1.05s，整条命令 wall time 3.11s | 既有基线用例，非 001 新行为通过证明 |
| 本地版 `dev:web` | Next.js 日志 `Ready in 3s` | 不含首次页面编译，不含完整启动脚本的精确总耗时 |
| 第一次访问 `/home` | 导航约 25.06s，页面可操作；打开设置后渲染生产设置组件 | 新 worktree 尚无 `.next` 页面缓存，含 Next 编译；这是本机单次样本 |
| 暖访问 `/home` | 导航并等待标题出现约 2.75s | 同一服务、已有页面编译缓存 |
| 改动真实 React 组件的标题 | 文件保存到 DOM 更新约 1.60s；同一个 document，未经 reload、Rust 编译或 App 打包 | 使用文件 mtime 与页面 MutationObserver 时间戳；单次估算，非统计分位数；当时存在合成迁移弹窗，DOM 文案更新不等于无遮挡视觉对比 |
| 原生工具预检 | 队列 `idle`，sccache 存在，Xcode 27.2，已安装 Rust 1.94.0；Cargo 不在初始 shell PATH | 未执行原生编译；后续需补 PATH 并再次经官方入口预检 |

实际命令：

```bash
# 第一次在主 checkout 运行：退出 1，Vitest 配置未能载入。
bun run --cwd apps/screenpipe-app-tauri test:vitest \
  lib/dev/browser-runtime.test.ts \
  lib/hooks/__tests__/settings-collection-normalization.test.ts \
  lib/utils/validation.test.ts \
  lib/utils/ai-preset-connection.test.ts

# 以下两条的工作目录为独立评估 worktree 的 apps/screenpipe-app-tauri。
/usr/bin/time -p bun install --frozen-lockfile --ignore-scripts
/usr/bin/time -p bun run test:vitest \
  lib/dev/browser-runtime.test.ts \
  lib/hooks/__tests__/settings-collection-normalization.test.ts \
  lib/utils/validation.test.ts \
  lib/utils/ai-preset-connection.test.ts

SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run dev:web
```

热更新探针只临时修改 `components/chat/summary-cards.tsx:262` 的 Home 标题，随后用精确反向编辑还原；`git diff` 确认该源码无遗留差异。时间记录：文件 mtime `2026-11-18T10:12:14.600Z`，浏览器观察到 DOM 改动 `2026-11-18T10:12:16.196Z`，差值约 1595ms。浏览器最终 Home 截图留在本机 `/private/tmp/claude-501/dev-feedback-home-ready.png`；它是合成数据，临时文件不是永久附件。此前 before/after 截图被合成迁移弹窗遮挡，不作为可见文案变化的证据。

评估结束已还原临时组件改动、关闭 browser task space 并停止所启动的 mock 服务。没有修改或安装生产 App，没有提交、合并或推送。

**2. 按改动选择开发循环**

下列命令均从 `apps/screenpipe-app-tauri` 执行。local-edition 的启动命令同时设置 `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached`，普通版按其实际构建配置运行。

| 改动/验证对象 | 首选入口 | 能证明什么 | 仍需补充的证据 |
|---|---|---|---|
| React 布局、中文文案、表单、禁用状态、错误提示 | `bun run dev:web`，打开 `http://127.0.0.1:1420/home`；持续保持服务 | 使用生产组件的交互与视觉；无 Rust/sidecar 构建 | 原生行为、WebKit 特性、磁盘持久化不在此层 |
| 默认值、选择 resolver、校验、consent/retry 和错误展示逻辑 | `bun run test:watch <相关测试文件>`；收尾用对应 Vitest 定向 run | 输入输出、React 交互与调用合同 | native 最终派发、真实模型请求与重启另测 |
| 页面消费真实录制数据、查询 API | `SCREENPIPE_LOCAL_API_KEY=<专用开发实例的 key> SCREENPIPE_WEB_API_PORT=<实例端口> bun run dev:web:live` | 页面与现有 HTTP/WS 引擎联调 | Tauri IPC 仍 mock，不能证明 Pi/设置落盘；真实引擎是其自身已有版本 |
| `store.rs` 的序列化/恢复，`pi.rs` 的原生校验和派发逻辑 | `bun run test:tauri <实际存在的过滤器> -- --nocapture` | 原生逻辑；不签名、不安装 | 仍编译完整 App test target，不承诺秒级；检查匹配数，0 项不算通过 |
| 真正 IPC、WebKit、原生窗口、前端驱动 Pi 的交互调试 | `bun run dev:tauri` | 常驻 Next + Tauri；前端 HMR、Rust rebuild 后重启开发实例 | 首次 native 编译、sidecar/TCC 前置仍存在；每 worktree/实例需核对隔离 |
| Chat/每日总结到本地兼容服务的实际 Pi 链、持久化重启 | 一次 `bun run build:tauri:e2e`，随后按 quickstart Q3 定向 `bun run wdio ... --spec ...` | 真实 App IPC + 真实 Pi adapter + 受控本地响应，可复用同版本 binary | 当前安全 launcher 尚待交付；binary 需与被测源码对应；静态前端代码变化也需要重新 build 才能进入该产物 |
| 真实屏幕/音频故障、系统权限、稳定 TCC 身份 | 专用签名测试 `.app`/设备，按 Q4 和原生测试要求运行 | OS 授权、真实 capture、持久提交和恢复 | 不打包的 UI 测试或 health 标志不能替代；不要干扰生产 recorder |
| bundle 资源、签名、安装交接、更新 | 官方签名/安装或专门 packaged updater lane | 实际交付形态的系统行为 | 这是有明确触发条件的阶段验收，不是每次改文案的前置 |

`dev:tauri` 不等于无编译：Rust 源码变化仍触发编译和开发进程重启，前端改动才是 HMR。`build:tauri:dev/e2e` 使用 `--no-bundle`，但 `beforeBuildCommand` 仍执行前端静态构建，它们也不是零构建成本。

代码依据：

- `apps/screenpipe-app-tauri/package.json:5`：已有开发与测试入口；`:27` 为 watch，`:78` 起为 native build/test。
- `apps/screenpipe-app-tauri/scripts/dev-web.ts:16`：模式、API port/key，`:34` 为 prepare 与 Next 启动。
- `apps/screenpipe-app-tauri/lib/dev/browser-runtime.ts:59`：mock IPC 在 mock/live 两种模式均安装；`:79` 只在 mock 模式拦截引擎。
- `apps/screenpipe-app-tauri/scripts/native-build-queue.ts:83`：native test 构建完整 `screenpipe-app`；`:443` 为 no-bundle build/e2e；`:718` 为 dev warmup 后 live dev。
- `apps/screenpipe-app-tauri/src-tauri/tauri.conf.json:5`：beforeDev/beforeBuild 与 devUrl。
- `apps/screenpipe-app-tauri/e2e/helpers/app-launcher.ts:153`：选择既有二进制；`:365` 直接 spawn，不自动签名或重建。
- `docs/macos-dev-builds.md:65`：稳定 macOS TCC 身份才单独走签名 `.app`。

**3. 当前影响效率的具体缺口**

浏览器模式已经能运行 Home 和设置，但 SDD001 的完整状态矩阵尚未接入。当前顶层场景只有 `ready`、`empty`、`backend-error`；它不包含一组可直接切换的“未配置、旧 Cloud、失效引用、保存完成、分析失败”001 场景。store 使用内存 Map，`save/reload` 返回 null；`pi_start/pi_prompt` 没有实际实现，未处理的普通命令只警告后返回 null。`plugin:*` 的兜底也返回 null。点击后没有明显错误不能当作执行成功。见 `lib/dev/browser-runtime.ts:24`、`lib/dev/browser-tauri-mock.ts:491`、`:757`、`:811`、`:1092`。

建议只为 001 补必要 fixture 和事件状态，复用本轮 `fixtures/local-ai-provider-cases.json` 中适合 UI 的合成输入；用真实生产组件渲染。测试关键 IPC 缺失时明确失败或显示未模拟，避免返回 null 造成假成功。无需重新设计全套 mock IPC 框架，也无需另开独立前端重写应用。

`dev:web:live` 不提供“浏览器 + 所有原生能力”。它接真实引擎 HTTP/WS，却仍模拟 Tauri IPC、store 和路径。当前 001 的 Pi 派发、设置恢复都在原生链中；把浏览器接到已安装引擎不能验证刚改的 Rust。真实 Provider 的连接检查还涉及 native HTTP plugin，与简单查询 API 不是同一条链。专用开发实例是 live 模式的推荐目标；key 会进入本地开发 bundle，不复制生产凭据。

原生测试的过滤器只减少运行用例，无法绕开 App crate 和其 screen/audio/db/engine 依赖的构建。`debug-dev` 明确关闭 incremental，是为了 worktree 间 sccache 复用；不应凭感觉开启 incremental、共享 target 或清缓存。需要先分别测 queue wait、prebuild、Rust compile/link、frontend build、bundle/sign、launch ready、采集首个持久记录的耗时，再决定是否值得提独立的轻量逻辑模块切片。依据：`src-tauri/Cargo.toml:146`、`:412`、`:434`。

并行工作还有资源限制：当前 dev 预热释放队列后，其后续 Rust rebuild 不再排队；两个 native live 会话仍可能同时编译。默认 dev 实例共用 `~/.screenpipe-dev`、3130/11535，浏览器与 Tauri frontend 默认也共用 1420，不能当作每个 worktree 都可同时启动的独立环境。优先并行浏览器测试和只读工作；原生 live 会话先保持一个，其他 native build/test 走现有队列。不同实例需要明确的目录/端口所有权。

普通 dev 的数据与端口隔离不等于合成凭据隔离。Pi 的首次配置访问会从用户全局 `~/.pi/agent` seed models/auth/trust；测试必须在首次访问前设置专用 Pi config 和 `.migrated-from-global`。不要覆盖 `HOME`。来源：`src-tauri/src/dev_isolation.rs:123`，`crates/screenpipe-core/src/agents/pi.rs:2718`、`:3045`。

现有 E2E launcher 每次 `startApp` 都 kill 指定端口占用者并清空 E2E data root，不适合直接验证 SDD001 的保存与重启；这正是 T011 已规划要修的路径。本轮没有运行它。要求保留“端口忙就失败、只管理本轮拥有且核验身份的 PID、重启不删目录、Pi config 不导入全局 auth”。这是可重复快速集成的前置，而不是可因提速省略的检查。来源：`e2e/helpers/app-launcher.ts:293`，001 `quickstart.md:7`、`tasks.md:43`。

旧入口 `scripts/dev/sp-dev-app` 会先停止生产 App，并默认调用 `sp-update-src`；后者会 pull `origin main` 并含裸 `git stash pop`。与当前 `Master-2`、并行 worktree、保护生产 recorder 的规则不一致，不把它们作为推荐快捷入口。源码依据：`scripts/dev/sp-dev-app:122`，`scripts/dev/sp-update-src:73`、`:91`。本轮只读，没有执行。

**4. SDD001 应怎样使用这些路径**

当前被评估的在途 `tasks.md` 有 T001–T038；T001/T003 完成，T002 等待 Provider 最终交付，后续未开始。这里引用的是本次主 checkout 的未提交规格快照，不把它当作已交付代码。构建提速不能消除 Provider 交付依赖，也不应复制另一 worktree 的 WIP 重复实现。

| 001 工作 | 日常反馈 | 阶段验收 |
|---|---|---|
| T012–T017 默认、校验、两个编辑器、resolver、模型目录；T020 的前端错误部分 | Vitest/watch + `dev:web` 合成场景 | Q1 的组件/合同/视觉；原生默认和执行仍由 Q2/Q3 验证 |
| T024 每日总结选择、consent/cancel/retry；T029 文案 | 现有总结单元测试 + 浏览器状态预览 | 真正生成与目标/model 由 Q3；不能把缓存展示当生成 |
| T004–T010、T018–T020 原生部分、T019 设置恢复、T027 后台调用 | 官方 `test:tauri` 定向过滤器；接口稳定后集中生成/检查绑定 | Q2 两种 edition 及 managed/native fixture；不是每条断言都重新打包 |
| T011 launcher、Pi harness；T021/T023/T025/T026/T028 测试接线 | 先验证隔离/请求账本合同；复用 Provider 交付 | T033/T034 运行 Q3，复用同一版本 E2E binary；T028 仅接线，不等于 capture 通过 |
| T035 故障期间持续持久录制 | 开发时先跑上述更快检查，尽早完成测试设备/TCC 前置 | Q4 真实录制；四类故障中新增记录可持久读取并经重启恢复 |
| T032/T036 独立合同与平台 | 按实际影响定向测试 | Q5；macOS 成功不能代替 Windows/Linux 原生检查 |

保留 FR/SC 对证据的要求。浏览器通过是有效的前端证据；原生合同测试通过是该合同的证据；真实 Pi 到本地响应 fixture 能证明 adapter 与路由，不能证明真实远程模型质量；SC-005 必须有真实 capture 的持久结果。没有必要把所有证据都收敛到一次“打开最终安装 App 人工点击”。

同一源码/fixture/环境且不受后续修改影响的通过证据可以引用复用。改动共享选择、绑定、校验等依赖后必须重新运行相关检查；最终按 quickstart 跑所有相关 eval。不得取消两种构建、后台路径、重启和真实 capture 等规格要求。

**5. 建议的实施顺序与成本**

| 顺序 | 建议 | 预计改动规模 | 完成判据 |
|---|---|---|---|
| 立即采用 | UI 默认 `dev:web`，逻辑用定向 watch；原生需要时用 `dev:tauri`/官方 test；保留已有命令 | 使用习惯和一页开发说明；无需新 runner | 开发者能从改动类型直接找到命令；文案修改无需安装 |
| 001 接入时补齐 | 在现有 browser mock 添加 001 最少状态与真实组件预览，关键 IPC 缺失不静默成功 | 小，复用现有 fixture；应与 Provider/001 文件所有权协调 | 无配置、旧 Cloud、失效选择、修复、错误与总结 consent 可重复预览；UI 对照可留证 |
| 复用正在推进的交付 | 核验 Provider 的隔离启动实现，仅补 T011/相关用例缺口 | 中，001 已有计划；不建立第二套 launcher | 同版本 binary 可多轮跑；无未知端口 kill、无重启清目录、无全局凭据导入 |
| 与原生验证同做 | 为现有构建日志记录分阶段耗时与被测版本/fixture；比较一次暖编译 | 小到中；先利用既有日志，不急于新建系统 | 能定位等待发生在 prebuild、Rust/link、frontend、签名还是启动 |
| 数据支持后再决定 | 提取被反复修改、无需 AppHandle/OS 的少量纯逻辑到轻量模块并复用同一实现 | 中到大；须独立规格/评审 | 定向逻辑测试实际不再编译完整 App；IPC/持久化等外壳仍有集成覆盖 |
| 保留专门时机 | 专用签名 App 的 capture/TCC/安装验收 | 已有慢路径 | 受影响的真实系统行为通过；不扰动生产 recorder |

第一轮不建议重写桌面框架、迁移整个前端到另一套构建工具、新建万能 dev CLI、暴露开发用远程 IPC 服务、改变 SQLite writer 或绕开 OS 授权。现有入口足以先取得收益。

一个便于评估收益的假设计算：若每天有 20 次 UI 微调，原循环每次 5 分钟，而保持浏览器服务的反馈每次 5 秒，等待时间差约 98 分钟/天。这里的 20 次、5 分钟、5 秒均是假设，不是本次测量；当前缺完整原生基线，暂不据此承诺收益。

**6. 后续验收这次效率改进的方式**

记录四类样本：一次 UI 保存→可见变化；一组 Provider 逻辑测试→结果；一次 Rust 变化→可用原生实例；同版本二进制→Q3 E2E 完成。每条记录代码 SHA/相关 diff、edition、fixture、冷暖状态、是否排队以及各阶段用时。首轮先用少量样本确认成本来源，积累多次后再比较中位数/较慢样本；单次 1.60s HMR 不作 P95 承诺。

可设第一轮目标：暖 UI 反馈不超过 5 秒、定向前端测试在 10 秒内、同版本 E2E 重跑不触发编译或签名。它们是待验收目标，不是现有全项目保证。原生暖编译目标待实测后再定。已存在的功能、持久录制、权限、隐私和完整性验收不因效率目标而降低。

未检查：原生冷/暖编译与打包时间、实际 `dev:tauri` 启动、Pi/WDIO 集成、真实 capture/TCC、Windows/Linux；46 项通过仅属于当前基线的前端子集。剩余风险：当前 mock 与真实派发存在能力差异，现有默认 E2E launcher 不能直接用于安全持久化重启；应先复用并补齐 001 已规划的隔离交付。
