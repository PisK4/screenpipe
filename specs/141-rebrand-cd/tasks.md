# Tasks: Rebrand C＋D 连接与供给自主化

**Input**: `specs/141-rebrand-cd/spec.md`、`plan.md`、`research.md`、`contracts/`、`data-model.md`、`quickstart.md`。
**Prerequisites**: 上述规划文件；代码基线 `f928bab7f4f9d297081f80024f34e9909774b18d`。
**代码基线**: `f928bab7f4f9d297081f80024f34e9909774b18d`。

## Format & Evidence

- 每个 Task 完成后单独 commit；文档与对应行为同一 Task/commit 更新。
- `[P]` 仅用于文件/状态互不冲突的工作；共享 `oauth.rs`、`runtime.rs`、`main.rs`、manifest/lock 和 acceptance 由单一整合者串行处理。
- Task 勾选只表示该 Task 工作完成；功能通过须有 acceptance 实际证据。所有测试过滤器由实现时通过 `-- --list` 或对应测试列表收窄，不预设当前存在的过滤器名。
- 外部前提未满足时该 provider/resource/dependency/platform 子项记 blocked，并写明解除条件；不得用其他条目的通过覆盖。

## Phase 1: 规划收尾

- [X] T001 核对 spec/plan/research/contracts/data-model/quickstart/tasks/acceptance 的结构与一致性；FR/SC ↔ Task ↔ acceptance 双向映射无悬空，清除模板占位符，确认引用路径存在。仅提交规划产物，commit 明确注明“仅规划，无产品验收”（`41421db1c`）。

## Phase 2: User Story 1 - 保留连接并明确授权路径（Priority: P1）

**Goal**: 保留 OAuth/MCP/Composio 用户数据与连接状态，按获批路线实现，错误状态可恢复且不泄漏授权材料。
**Dependencies**: T001；各 provider 的外部注册/redirect 配置是对应路线实现的独立前提。

- [X] T002 [US1] 在 `crates/screenpipe-connect/src/oauth.rs` 与相关 tests 补 state 绑定、缺失/错误/重复 callback、交换/刷新失败、token rotation 和日志脱敏的红测；实现共享的错误与 token 保真根因，不依赖供应商注册。保留 instance、并发刷新与最后有效凭据。对应 FR-002–004、FR-011、SC-002。测试过滤器实现时用 `cargo test -p screenpipe-connect <filter> -- --list` 收窄。已通过 OAuth 定向测试；state/重复 callback 覆盖引用引擎既有测试，本轮未重跑。
- [ ] T003 [US1] 按 `contracts/oauth-provider-routes.md` 实施 `google_docs`、`google_calendar`、`outlook_email`、`teams`、`microsoft365` 路线及回归。每 provider 分别记录结果；新路线缺新 client、供应商后台 redirect 配置或用户重新授权验证时，仅该 provider 标 blocked，解除条件是三项齐备。不得将旧 client_id 视作已获准路线。对应 FR-001–004、SC-001–002。过滤器实现时用 `-- --list` 收窄。
- [ ] T004 [US1] 按合同实施 `hubspot`、`supabase`、`vercel`、`calcom` 路线与逐 provider 回归；缺新 client、后台 redirect 配置或用户重新授权验证时仅该 provider blocked，解除条件为三项齐备。对应 FR-001–004、SC-001–002。过滤器实现时用 `-- --list` 收窄。
- [ ] T005 [US1] 按合同实施 `notion`、`jira`、`github_issues` 路线与逐 provider 回归；缺新 client、后台 callback 配置或用户重新授权验证时仅该 provider blocked，解除条件为三项齐备。对应 FR-001–004、SC-001–002。过滤器实现时用 `-- --list` 收窄。
- [ ] T006 [US1] 按合同实施 `zendesk`、`zoom`、`calendly`、`slack`、`quickbooks` 路线与逐 provider 回归；旧 HTTPS callback 依赖仍未解除时相关 provider blocked，解除条件为新 client、供应商 callback 配置及用户重新授权验证均完成。不得把当前旧 client/broker 过渡算作 C 完成。对应 FR-001–004、SC-001–002。过滤器实现时用 `-- --list` 收窄。
- [X] T007 [US1] 验证/补齐 MCP localhost 与 scheme/relay 独立合同、state 拒绝及 provider token_endpoint 直连；补 Composio consumer 配置/错误/用户修改保留回归。不得发明新 scheme，不执行真实账号授权；真实 Composio OAuth、重启、只读工具和撤权保持单独状态。对应 FR-005–006、FR-011、SC-003。Rust/App 测试过滤器实现时用 `-- --list` 收窄。MCP 35、共享 OAuth 50、引擎 MCP API 20、Composio 11 项通过；错配/并发重复回调及 endpoint 错误字面脱敏已红测修复，完整档案与真实授权仍未验证，详见 acceptance。

## Phase 3: User Story 2 - 离线或来源故障时仍能启动与录制（Priority: P1）

**Goal**: 固定运行供给的本地行为；坏内容/离线不破坏已有资源、不回退旧发行方、不阻塞录制。
**Dependencies**: T001；外部来源权属/固定内容/平台证据按资源独立记录。

- [X] T008 [US2] 更新桌面 skills registry 读取/安装合同与测试：验证 bundled 内容、用户修改与既有安装保留、断网/坏 registry/越界失败行为；无可核验许可的 skill 项标 blocked，不回退可变旧来源。对应 FR-007、FR-011–012、SC-004–005。官方队列先列举后运行 18 项原生测试通过，绑定生成与检查各 1 passed；最终前端 4 files／64 tests 与 typecheck 通过。14 项固定提交、内容／mode／许可 lock 与原子 no-replace 已落地；删除与去重改用存储目录标识，保留原展示名。真实 GitHub 安装、Windows/Linux 原生、对外分发权利审查仍未验证，详见 acceptance。
- [ ] T009 [US2] D2 桌面 ACP：在 `runtime.rs`、`pi.rs`/`main.rs` 及 package/resource 配置中，将 `packages/screenpipe-mcp` 固定本地产物纳入随包资源；prewarm 和 stdio/HTTP spawn 使用同一本地入口，不再 `bun x`/registry 回退。验证打包资源路径与失败不阻塞录制。对应 FR-008、FR-012、SC-004–005。当前仓内 `0.20.4` 与线上 `@latest` `0.22.0` 的行为差异须记录。原生检查走官方队列并先和 AB 协调人约时；过滤器实现时用 `-- --list` 收窄。源码已实施，但本次只保存未完成检查点：core bundle 8、runtime 66、stage/前端构建入口 18、client/bundled skills 38 项局部通过；真实 stage 因 SDK 解析失败未生成产物，HTTP 0 test 加载失败，built transport、App 编译及资源复制未验收。解除需完整锁定 MCP 依赖闭包（含 `zod@4.3.5`）及既有共享 sccache 4226 可用，再经官方封装验证；详见 acceptance，Task 不勾选。
- [ ] T025 [US2] D2 CLI 供给前提（从 T010 核查补出，排在 T010 之前）：复用 T009 stage／manifest，为 standalone CLI 建立编译期身份和由二进制位置确定的资源根；本地 staging、部署归档与 npm 平台包的必需清单纳入相同 MCP 内容及目标平台适用的固定 Bun／许可／完整性材料。普通不含 MCP 的开发构建不得因无 stage 全部中断，含 MCP 出包必须拒绝缺失身份／payload；环境变量不是信任根。以临时产物测试漏包／坏包／路径与平台清单，真实 bundle、Bun 和各平台原生／出包分别验收，不触发 release/publish/install。对应 FR-008、FR-012–013、SC-004–005。engine 身份／相邻资源根切片已实施：无供给开发构建通过；显式 required 缺供给在 build.rs 拒绝；合成供给与无身份各收集 10 项并全绿，既有 CLI 配置回归 49 项通过。实际 MCP、平台 Bun／许可／完整性材料、本地 stage 与归档／npm 必需清单未完成，Task 不勾选。依赖 T009 可用真实 stage；解除需完整锁定 JS 闭包、固定 Bun 内容材料及适用本地出包验证，证据见 acceptance。
- [ ] T010 [US2] D2 CLI 消费：待 T025 提供完整本地供给后，修改 `crates/screenpipe-engine/src/cli/agent.rs` 的 CLI launch／序列化调用链，并替换原清单遗漏的 `src/cli/mcp.rs` GitHub `main` + uv 安装入口。setup 必须先完成 bundle／Bun／显式本地认证校验再写任何配置或 skills；同一固定入口、local-only、零 registry／分支／uv／discovery 回退。保留其他 MCP、用户字段、符号链接合同、备份／原子替换／并发保护；remove 与独立技能安装不依赖 bundle，旧目录不得静默 purge。红测覆盖缺供给零写入、各格式保真和无浮动来源。对应 FR-008、FR-011–012、SC-004–005。当前两条消费路径仍未修改；engine 已有可选编译身份，但 CLI 包仍缺 MCP／Bun 与出包必需清单，T009 真实产物亦未验收，因此 blocked；过滤器实施时先 `-- --list`。
- [ ] T011 [US2] D2 桌面配置生成：修改 `apps/screenpipe-app-tauri/lib/ai-tools-mcp.ts` 与 `lib/hooks/use-hardcoded-tiles.ts`，并覆盖 `crates/screenpipe-engine/src/cli/agent.rs` 的 `desktop_launch_config()` 及 `src-tauri/src/skills/auto_connect.rs` caller；该 Rust 自动连接当前仍 `bun x @latest`，不是已替换的 ACP spawn。复用 `SCREENPIPE_MCP_PKG` 单一逻辑身份及 T009 可信本地资源，不让 UI 自行拼出无验证的路径／摘要；所有生成配置指向同一内容，local-only 且保留本地认证、opt-out 与用户修改，不生成 `@latest`。对应 FR-008、FR-011–012、SC-004–005。依赖 T009 的本地产物接口与资源证据；过滤器实施时先 `-- --list`。
- [ ] T012 [US2] D3 speaker 模型逐项收口：`segmentation-3.0.onnx` 与 `wespeaker_en_voxceleb_CAM++.onnx` 各自记录并核实固定来源、内容 checksum、归属/许可和平台；无固定内容或权利证据时对应模型 blocked，不切换/删除可用缓存。对应 FR-009、FR-012、SC-004–005。完整性与缓存保护切片已实施：两 URL 固定到已核验实体的 commit `478fb051e7aa1d36537a08afe5443407e8e54646`，首次缓存／下载均校验 size/SHA-256；唯一临时文件、好文件不替换、ORT 错误不删模型。下载器先列举 16 项后实跑 13 passed／3 ignored，speaker 3 passed，刷新判断 2 passed；合成测试不依赖真实下载。模型专用许可／归属／导出链、来源持续可用性、真实录音与平台仍缺证，Task 不勾选，见 acceptance；`docs/TESTING.md` 音频 section 4 完整回归未执行。`vad/silero.rs` 的 master 浮动源属独立下载器，本切片未修改，不由这两模型的校验覆盖。
- [ ] T013 [US2,US3] D3 文本 PII 模型与 `opf-rs` 逐项处理：核定 `pii-redactor`、`pii-text-redactor` 权重版本/checksum/source 与 crate 固定 rev；保留 `CC BY-NC 4.0` 上游 LICENSE/NOTICE/metadata，不改写为 MIT。用户权利确认不代替具体内容/来源证据；无法确认固定内容/权利链时对应制品分发保持 blocked，不移除 PII 能力作捷径。对应 FR-009、FR-012–013、SC-004–005。来源／校验切片已实施：两 HF URL 固定为 `5c907008e2a2ad394712496a26819ad28dd44662`（保留 `v50_distilled6l/`）与 `d0a9bdccc59f07df074123ec4266a574e56a6206`，原六项 SHA、版本 7／6、opf-rs rev 和 macOS metal 不变。私有 helper 拒绝占位摘要、非普通文件和缓存 IO 错误，流式下载、唯一临时文件及失败保护；ONNX／OPF 定向 7／3 项、共享合同各 9 项通过，合并 `onnx-cpu,opf-text` 先列举再实跑 lib 222 passed。固定 v6 缺许可文件、ONNX README／LICENSE 矛盾与引用声明缺失，NC-4.0 代码／权重权利门禁未关闭；真实实体重算／推理与平台未验，Task 保持未勾选，精确命令及解除条件见 acceptance。
- [ ] T014 [US2,US3] D3 图像 PII 模型、MLX metallib 与实际涉及的 ORT 运行库逐项收口：固定来源/rev、checksum、许可与平台行为；checksum/下载失败不得覆盖缓存或阻塞录制。来源/平台证据缺失则对应资源 blocked；不得通过禁用既有 PII 路径绕过。对应 FR-009、FR-012–013、SC-004–005。`src-tauri` 验证用官方队列并提前和 AB 协调人约时；过滤器实现时用 `-- --list` 收窄。图像模型切片已实施：v38 ONNX 固定 `fa63646b0e67b216a59fe1cd22c8d9b6447af905`，v9 safetensors 固定仍含该文件的历史 `7494c46e333daa2df9cda56271c9dd254dfcdd52`（当前 main 已 404）；原 SHA／版本不变，SHA-only 校验复用私有单文件入口，保留自定义完整路径；好缓存先验证，失败不替换目标或清理他人 partial。先列举再实跑 ONNX 图像 9、无 MLX feature 的配置 4、共享合同各 12 项通过，组合 `onnx-cpu,opf-text` lib 227 passed；不是实际推理或平台验收。metallib／ORT 仅静态盘点，获取／出包未改；模型两 revision 的来源声明矛盾、缺失上游许可、实体／推理／原生证据仍欠。解除需逐资源核实原始权利与内容、补运行库完整性／失败保护及平台出包；Task 保持未勾选，精确命令与分平台缺口见 acceptance。

## Phase 4: User Story 3 - 补丁来源与许可可追溯（Priority: P1）

**Goal**: 按依赖固定来源、补丁内容、license/NOTICE、feature、lock 与平台验证逐项记录；未证实的来源不算自主完成。
**Dependencies**: T001；不创建远端仓库/镜像。具名目标另行确认。

- [ ] T015 [US3] D4 `cpal`：比较 SDK Git rev 与主仓 vendor 内容/patch，核对所有 manifest/lock 消费者、Apache-2.0 权利材料和目标平台；仅等价且验证通过才切换来源，否则保留 blocked。对应 FR-010、FR-013、SC-004。测试过滤器实现时用 `-- --list` 收窄。**离线取证，未改来源／manifest／lock**：SDK `01b68e60` 与主 audio／App vendor `aa6b20a` + cidre `8d0f730` 内容不等价，间隔 7 项提交含 VPIO／SCK／WASAPI 修复；全量字节／模式比对证实 vendor 共有文件仅改 cidre pin，另少 CI／Xcode userdata 两文件。SDK 根／example lock 的无 rev cidre 0.15.1 分别为 `7049fbf`／`8481f3f`，example 另有陈旧 screenpipe-screen 条目；主 vendor 为 cidre 0.16.1。三处 Apache LICENSE 一致，原生／正式上游等价与逐补丁归属未验；源码有 3 项普通／2 项 ignored live 测试，本轮未运行。断言脚本 exit 0 只证明静态内容，T015 仍 blocked；解除需候选固定来源与补丁／target／feature／权利等价核定、全部相关 manifest／lock 配对及音频 section 4／三平台验收，不能用降级删补丁或统一版本号替代。详见 acceptance 的 T015。
- [ ] T016 [US3] D4 `eventkit-rs`：核对固定 rev、所有 manifest/lock、patch/feature、Apache-2.0 上游材料与 macOS 平台行为；无可验证等价上游则 blocked，不能自建未具名镜像。对应 FR-010、FR-013、SC-004。**离线取证，未改来源／manifest／lock**：固定 `9dd5278` 的 archive 与 checkout 全量 25 文件／执行位／字节相同；根／App／SDK／SDK example 四份 lock 均为 0.5.6、同 rev、无 checksum，SDK 为 screenpipe-screen → screenpipe-connect 传递依赖。顶端提交相对 `4c0367f` 只改 src/imp.rs（14+/1-），新增产品直接调用的 reset 方法；本地祖先不是已核实的正式上游基线。两处 manifest 关闭默认 features、启用 events，但 events／reminders 不裁 imp.rs 内部实现。Apache-2.0 LICENSE 10,772 B、版权行是 `Copyright 2026 WeekendSuperhero LLC`，无 NOTICE；不替代逐补丁／传递依赖归属核定。静态断言 exit 0；未跑 Cargo、mcp_smoke、live 日历或 TCC，未访问用户日历。上游 tag／crates 制品等价、来源控制、归属及平台仍 blocked；解除需保留 reset API、核对实际 feature／授权门禁／宿主 plist、配对全部受影响 manifest／lock，并通过获准的 macOS 原生验证，不以同号版本或静态证据替代。详见 acceptance 的 T016。
- [ ] T017 [US3] D4 `muda`：核对 Git patch 与候选上游菜单行为、target feature、license 与桌面/SDK lock；无等价候选或缺平台验证则 blocked。对应 FR-010、FR-013、SC-004。**离线取证，未改来源／manifest／lock**：固定 `327f3f8` 的 archive／checkout 全量 59 文件、522,246 B、均 100644、字节相同；三份原始许可与本机 registry 0.19.2 同字节，SPDX DataLicense 不替代代码双许可。App patch／Git lock 与 SDK 根 registry 0.19.2、example／陈旧 plugin registry 0.19.1 分开，四份 lock 消费者已分别断言，根 lock 无 muda。父 UAF 修复为 37+/33-，顶端功能补丁 macOS mod 为 62+/26-；新注册 API 无产品调用，但通用子菜单构建已改变，不能称完全休眠。0.19.2 归档与缓存全等，源码另差 Windows 解绑及两段 macOS 补丁；0.20.0 有同类 Rc 机制，但 API／feature／版本范围不等价，不能直接替换。最终静态断言 exit 0；未跑 Cargo／原生菜单，正式 0.19.3 制品／tag、补丁归属、实际 target／feature 与平台仍 blocked。解除需固定可实施候选、保留生命周期修复并核定通用子菜单行为、配对全部受影响 manifest／lock、保留原许可／完整归属材料，并经获准的官方队列和 TESTING section 1＋2／相关平台验收。详见 acceptance 的 T017。
- [ ] T018 [US3] D4 `opf-rs`：核对 `e725ad5e8a89ae46e4cb38022a26e746c37329b6` 内容、macOS `metal` feature、全部 lock 与上游权利材料；原 `CC BY-NC 4.0` LICENSE/NOTICE 必须保留。缺经核实可实施路线则 blocked。对应 FR-009–010、FR-013、SC-004。**离线取证，未改来源／manifest／lock**：固定 archive／两份展开树／checkout 的 28 文件、2,105,613 B、模式／字节一致；LICENSE／NOTICE／上游 Apache 文本完整保留，NOTICE 明确 runtime 代码为 CC BY-NC 4.0，权重不随包不解除代码许可。根／App 两份 lock 同 rev、无 checksum、直接消费者仅 redact；SDK 等另四份产品 lock 无此链。基础声明关闭 opf 默认 features，macOS 声明省略 default-features 并显式请求 metal；engine 无条件请求 opf-text，App 另直接请求。库无 HF 下载实现，产品自己取 v6 后懒加载；Candle 的 Metal 可用判断仅检查编译 feature，创建设备失败无库内 CPU 重试。固定历史含 Viterbi 默认与 UTF-8 边界修复；顶端仅加示例，不代表整个库无产品影响。静态断言 exit 0；8 项自带 parity 缺模型会直接返回 Ok，本轮未运行，不用 T013／T014 测试替代。正式候选／补丁等价、代码与 golden／词表／传递依赖归属、实际 target／feature 和三平台推理仍 blocked；后续需保留 API／解码／边界／懒加载与释放合同，配对全部受影响 manifest／lock，在获准环境按平台验收，不移除 opf-text／PII 绕过。详见 acceptance 的 T018。
- [ ] T019 [US3] D4 `rusty-tesseract`：核对固定 rev、patch/feature、MIT LICENSE、全部 lock 与涉及平台测试；不等价或未测平台分别 blocked。对应 FR-010、FR-013、SC-004。**离线取证，未改来源／manifest／lock**：固定 `08346c1` 的 archive／checkout 全量 17 文件、68,519 B、均 100644、字节一致；MIT LICENSE 1,069 B、版权 thomasgruebl、无 NOTICE，固定 manifest 无 features 表。根／App／SDK／SDK example 四份 lock 同 rev、无 checksum、直接消费者仅 screenpipe-screen；另两份产品 lock 无此链。顶端相对 `2db428d` 为 2 文件 100+/5-，新增产品直接调用的 find_tesseract_path，父提交已同号 1.1.10，不能按版本号换源。产品缺 binary／OCR Err／panic 返回空哨兵，但 wrapper 子进程无超时；平台默认 macOS AppleNative、Windows WindowsNative、Linux Tesseract。Linux App 与 CLI 的语言数据来源／pin／校验不同，wrapper MIT 不覆盖外部 binary／traineddata／静态链接归属。静态断言 exit 0；未跑 Cargo／真实 OCR，正式候选等价、完整归属、外部制品内容／权利及三平台行为仍 blocked。解除需保留发现 API／bundled 与环境变量／输出合同，配对全部受影响 manifest／lock，分别核定外部 OCR 供给及许可，并在获准隔离环境验收平台行为，不以空结果或 catch_unwind 证明持续录制安全。详见 acceptance 的 T019。
- [ ] T020 [US3] D4 `sck-rs`：核对固定 rev、manifest 的 `MIT` 声明、缺 LICENSE 文件的归属/权利证据、patch/feature 与 lock；不得代上游伪造 LICENSE。权利链不清则 blocked。对应 FR-010、FR-013、SC-004。**离线取证，未改来源／manifest／lock**：固定 archive／两份展开树／checkout 的 14 文件、172,944 B、全 100644、字节一致，树 SHA-256 `ac7a61c5ff45beaecf5a01abad088c6334fa54a9de31f9377625d8fbbe67540b`；manifest／README 仅声明 MIT，无 LICENSE／NOTICE／Cargo.lock／build.rs。唯一直接声明位于 screen 的 macOS target；四份消费 lock 同 rev、无 checksum，直接消费者仅 screenpipe-screen，另两份无此链且 plugin lock 陈旧。固定库 default=[]，但 cidre 未关闭 default=full；独立 0.16.1 pin 9c20f5ee 与产品 8d0f730 并存，SDK／example 另含旧 cidre，example 的 screen→cidre 边与当前 manifest 不符；cidre 自身 MIT 不补 sck-rs 权利链。顶端 2 文件 86+/38-，两本地 ref 间七提交／7 文件 969+/396-，不是已核实上游边界；产品实际使用可取消枚举、物理／逻辑尺寸、fresh／非空排除禁 CG 回退、idle liveness、typed 健康与 HD API。固定库公开注释与排除变化重建 stream 的实现不符，以实现为准。最终静态断言 exit 0，未收集或运行测试；超时／wedge gate／ar_pool 不证明 OS 调用取消、恢复或无泄漏。正式候选等价、缺许可正文的权利链、完整归属、实际 Cargo target／feature 与 macOS 真机均仍 blocked；解除需保留上述采集／错误文本／生命周期合同，配对全部受影响 manifest／lock，单列 SDK 旧边与陈旧 lock，在明确获准隔离环境按 docs/TESTING.md 验收权限、热插拔、Retina、fresh／排除、资源及持续采集。App 原生先与 AB 协调并走官方队列，不以删能力或统一版本号替代；详见 acceptance.md 的 T020。
- [ ] T021 [US3] D4 `tauri-helper`：核对固定 rev、patch/feature、MIT LICENSE、桌面所有 lock 与目标平台 build；无等价可用上游或缺原生平台证据则 blocked。只能走官方封装构建队列并先与 AB 协调人约时。对应 FR-010、FR-013、SC-004。**离线取证，未改来源／manifest／lock**：固定 archive／展开树／checkout 全量 11 文件、41,470 B、均 100644、字节一致，树 SHA-256 `3ba3ba4e6b2cf228e8bfb9dfeb1aa0b3995601349074fcb87fb93063ef5bfc1a`；完整 MIT LICENSE 1,064 B、版权 RiadYan、无 NOTICE。根 helper／core／macros 三包版本 0.2.1／0.2.1／0.1.4，仅 App 两处直接声明与 App lock 消费；三包同 rev、无 checksum，另五份产品 lock 无链，固定树自带 lock 不是 App 解析证据。顶端 1 文件 26+/5- 支持标准 path 属性，本地三提交累计 8 文件 455+/538-，含双清单、排序、删除 auto_collect_command／collect_all，不是已核实上游边界。产品显式扫描 root member，消费 array／specta／handler 三宏，有哨兵／非空与独立 E2E 清单门禁；读／解析失败、空集保留旧文件、cfg 外扫描与空宏回退仍需候选验证。静态断言 exit 0，未运行 Cargo、宏、bindings、原生或 App；正式候选等价、完整归属、实际 target／feature、绑定漂移及原生平台仍 blocked。解除需保留四个入口、模块路径／双清单／排序与生产-E2E 边界，配对全部受影响 manifest／lock，经 AB 约时及官方队列验证平台构建与绑定，不用同号版本或静态断言替代；详见 acceptance.md 的 T021。
- [ ] T022 [US3] D4 `vad-rs-1`：核对固定 rev、manifest `MIT` 声明、无 LICENSE/repository 字段的归属链、patch/feature、lock 与 audio 平台；不得把 manifest 字段当作充分权利证明。材料不足则 blocked。对应 FR-010、FR-013、SC-004。**离线取证，未改来源／manifest／lock**：固定 archive／两份展开树／checkout 全量 17 文件、113,546 B、全 100644、字节一致，树 SHA-256 `7abd09fdb2b8f1335b52f6b54c257d55db076024b814d76cc6e515c5a3923a31`；无 LICENSE／NOTICE，manifest 无 repository／authors，README 无许可／版权，不补造许可。唯一直接声明在 audio 普通依赖，关闭 vad 默认 features；固定库 helpers 默认开，ort／ort-sys rc.12 字符串声明未关闭默认 features，实际合并面未解析。六份产品 lock 仅根／App 同 rev、无 checksum，直接消费者 screenpipe-audio，另四份无链；固定树两份旧 lock 停在 ORT rc.10／rc.5，不是产品解析证据。顶端 3 文件 28+/15-，旧本地点到固定点 4 文件 344+/216-，含 v5/v6 状态／上下文与 ORT 适配，不是已核实上游边界。crate 不内嵌模型；产品浮动 master 模型缺状态码／摘要／尺寸核验，固定临时名清理早于单飞判定。产品保留 16 kHz／512 样本、阈值与状态历史；初始化 30 秒 watchdog 失败回退 WebRTC，compute 无超时、错误帧忽略，后台有界通道仍可能积压丢段。首跑脚本仅因 CHUNK_SIZE marker 误写失败，修脚本并在新空目录复跑 exit 0，未运行 Cargo／测试／推理／下载／音频。正式候选等价、缺许可正文／完整归属、模型实体与 ORT 供给、实际 target／feature 和三平台仍 blocked；解除需保留输入输出／状态／错误回退与采集边界，配对全部受影响 manifest／lock，分别核定模型与运行库，在获准隔离环境按 docs/TESTING.md §4 与 Windows VAD 精度条目验收；App 原生先与 AB 约时走官方队列，不用删 VAD 或统一版本号替代，详见 acceptance.md 的 T022。

## Phase 5: 收尾与交付

- [X] T023 核对各 provider/resource/dependency/platform 的状态矩阵、回归证据和用户数据保真；更新相关现行 feature 文档与 `acceptance.md`，不改写历史 140/134 验收，不宣称整体 Rebrand 完成。对应 FR-011–014、SC-001–006。**状态汇总检查点，未提升 FR／SC**：以 `210bc7e92cda080f1f0a4801c129f08579a9045f` 为核对版本，`acceptance.md` 的 T023 节逐项登记 17 家 provider、MCP／Composio、资源／八项依赖、配置保真与平台的证据类型、状态和解除条件；同步 `docs/features/agent.md`、`data-connector.md`、`user-context/README.md` 及总索引，明确旧 broker、两条 CLI／配置生成的浮动来源、T008 不覆盖 auto-connect opt-out、独立 Silero 与 D4 许可门禁。仅汇总原 Task 的实跑／静态／未验记录，不重计测试、不读真实档案；`python3 -I target/t023-doc-evidence-check.py` 与既有 `python3 -I target/t020-doc-evidence-check.py`、`git diff --check` 均 exit 0，文档检查覆盖 17 provider／18 资源／8 依赖／5 平台、原矩阵及勾选集不变、12 个改动链接／锚点，不算产品 eval。完整档案与 T024 逐项复验未完成；T023 已完成状态汇总，T024 保持未勾选，不改写 140／134 历史验收或关闭 140 T020／T021。
- [ ] T024 逐项运行适用的局部 eval，记录精确命令、结果、被测 SHA、fixture/真实环境边界；受影响 `src-tauri` 项目走官方队列并与 AB 协调。持续采集、运行期单 writer、真实 OAuth/Composio、真实下载、分发权利和 Windows/Linux 没有实际证据时保留 blocked/not-run。对应 FR-001–014、SC-001–006。

## Dependencies & Execution Order

- `T001` → 所有实现 Task；T002 可先行，不依赖外部注册。
- `T003–T006` 按 provider 批次独立；共享 `oauth.rs` 改动串行。一个 provider blocked 不阻塞其他有独立可用路线的 provider。
- `T007` 可与 provider 批次分开，但 MCP callback/deep-link 宿主文件单写者；D2 runtime 同一时段串行。
- `T008` 可独立于 D2；`T009` 定义共同本地产物合同，`T025` 补齐 CLI 供给后再执行 `T010`；`T011` 同时覆盖前端与 Rust desktop 自动连接。D2 的 T009／T025／T010／T011 全部适用入口通过才可宣称同源同版本，接口源码可供设计不等于真实制品验收已解锁。
- `T012–T014` 按资源独立；固定来源/权利条件缺失只阻塞对应资源，不能把 blocked 写成完成。
- `T015–T022` 按 crate 独立；Cargo lock 同一整合者串行编辑，manifest 与全部 lock 配对提交。
- `T023–T024` 依赖所有已实施 Task 的状态；任一外部前提/平台缺失都保留明确 blocked/not-run。

## Requirement Coverage

| 需求/验收项 | 实施任务 | 验证与证据 |
|---|---|---|
| FR-001–004 / SC-001–002 | T002–T006 | 各 provider 合成及逐项 live 状态写入 acceptance |
| FR-005–006 / SC-003 | T007 | MCP/Composio 合同检查与独立 live 验收状态 |
| FR-007 / SC-004–005 | T008 | 隔离 registry/配置回归与来源状态 |
| FR-008 / SC-004–005 | T009–T011、T025 | desktop ACP、CLI 供给与两条 CLI 入口、TS／Rust desktop 配置生成统一入口测试；记录 0.20.4/0.22.0 行为差异 |
| FR-009 / SC-004–005 | T012–T014、T018 | D3 逐资源固定内容/许可/校验/失败证据 |
| FR-010 / SC-004 | T015–T022 | D4 逐依赖 manifest/lock/rev/patch/license/platform 证据 |
| FR-011–012 / SC-005 | T002、T007–T014、T023、T025 | 凭据、用户配置、缓存保真、CLI 供给失败与录制关键路径检查 |
| FR-013–014 / SC-006 | T023–T025 | acceptance 区分 mock/隔离/真实；保留 140 T020/T021 前置义务 |

## Blocked & Remaining Work

- **C provider**：新 client、供应商后台 redirect/callback 配置、用户重新授权缺一项，该 provider blocked；解除条件为三项都完成并有逐 provider 验证。旧 client_id 与现有 broker 不是获批新路线证明。
- **C3**：真实 MCP scheme/relay、真实 Composio OAuth/重启/只读工具/撤权未实跑时保持 blocked/not-run；新 scheme 等后续身份决策。
- **D1/D3**：资源固定内容、上游许可/权利链或归属材料未核实时，对应项 blocked；用户提供的权利确认不替代内容来源证据，也不授权改写第三方许可文本。
- **D2/T009**：完整锁定 MCP JS 依赖树缺失（SDK 未解析，精确 `zod@4.3.5` 缓存缺失）及既有共享 sccache 4226 连接拒绝；源码有局部测试，但真实 bundle/HTTP/built transport/App 原生资源路径仍 blocked。缺 stage 时原生构建明确失败，不自动下载或回退；不得用检查点提交冒充 T009 完成。依赖齐备、共享缓存恢复并完成官方原生及 transport 验证后再评估勾选。
- **D2/CLI 与配置生成**：standalone 归档／npm 包仍没有 MCP 或 Bun；T025 的 engine 可选编译身份／相邻资源根已通过合成检查，但实际供给／出包必需清单未完成，仍为 T010 前置。`cli/mcp.rs` 的 GitHub `main` + uv 和 `desktop_launch_config()` 的 `bun x @latest` 已补入 T010/T011，当前仍在源码中，不能宣称 D2 已无旧来源。只改字符串、信任 arbitrary env 或让所有 setup 必然失败不算交付。解除需实际本地产物、宿主身份、平台运行时／出包清单及配置保真／零下载的隔离验收。
- **D4**：无等价上游、来源控制或 license 权利材料不足时对应 crate blocked；建/上传远端镜像需先取得具名目标确认。
- **平台与 AB 前置义务**：Windows/Linux 原生验证及 140 T020/T021 未关闭项保持 blocked/not-run，不能由本轮合成/mock/局部测试代替。
