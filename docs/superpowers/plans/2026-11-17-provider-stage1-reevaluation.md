# 阶段一重新评估：本地个人版 Provider 改造范围

> 本文是评估结论，不是实施计划。按用户要求从源头重新回答“阶段一到底改什么、不改什么”，不照原计划逐任务执行。确认后再写实施计划、再动代码。
>
> 基准：`ff559ab876887780724f7c2a149d3773b54d7952`；只做只读源码核查，未运行应用，未发起供应商请求。
>
> 前提变化：用户已决定移除团队分享与企业策略。原计划全局约束里的“组织托管行为保留”（`docs/superpowers/plans/2026-11-17-local-ai-connections.md:15-16`）以及阶段一大量“组织托管验收项”随之失效。本地版是唯一目标。

## 0. 用户对三个拍板点的回答（2026-11-17）

1. Pi 隔离方式：**采用 bool 参数方案**。
2. 非本地构建的 Cloud 分支：**一并移除**。
3. 遗留 Cloud preset 的错误文案：**引导配置连接**，不提套餐升级。

> **冲突已解决**：回答 1（bool 参数）与回答 2（一并移除）互斥，用户于同日追加拍板选择**路径 B：Pi 范围内全删**——直接删注册块，bool 参数作废。详见 §4。

## 1. 结论先行

1. **阶段一可以从 4 个任务缩成 3 块**：测试先行、Pi 侧移除 Cloud 注册、双端默认 preset。核心改动点只有 `pi.rs` + 两处默认 preset + 一个 UI 隐藏。
2. **不需要“运行时解析托管策略”那一层**。`local_edition.rs:6` 是 `cfg!(screenpipe_local_edition)`，由 `build.rs:601-608` 在 `SCREENPIPE_LOCAL_EDITION=1` 时开启。原计划 1.2 的 app-mode 策略解析是为“一个二进制同时服务本地版与组织托管”设计的，已失效。
3. **“保留一条非空预设”是唯一可行解**。企业策略移除后，`store_json_has_presets`（`store.rs:345`）的 `enterpriseAiPresetPolicy/version == 2` 豁免口消失；`backfill_default_ai_preset`（`:2891`）与 `init_store` 判断（`:2915`）同理。空 preset 集合会触发损坏恢复，不能合法化。
4. **前端和 Rust 两侧默认 preset 必须同时改**。Rust `default_free_preset`（`store.rs:2072`）在前端挂载前写 store.bin，是首装生效的那份；前端 `makeDefaultPresets`（`use-settings.tsx:658`）负责归一化补齐（`:921`）。两处都 seed 了 `provider: screenpipe-cloud` / `url: https://api.screenpipe.com/v1`。现有归一化/断言（`:930,945`）只要求数组非空，允许 endpoint/model 为空的“未配置” preset。
5. **“移除 Cloud provider 注册”有狭义与广义两种边界**，见 §4。狭义（只删 Pi 配置生成里的注册块）可控；广义（删掉 `screenpipe-cloud` 这个概念）连锁到几十处，远超阶段一。
6. **不删除 `AIProviderType::ScreenpipeCloud` 枚举变体**，也不删 `AIPreset.enterprise_managed` 字段。前者被广泛引用，后者由 `#[serde(default)]` 保护（`store.rs:1787`），旧 settings 反序列化无碍。

## 2. 范围界定表

| 项目 | 结论 | 依据 / 说明 |
|---|---|---|
| Pi 配置里的 Cloud provider 注册（`pi.rs:2321-2333`） | **移除（路径 B）** | 所有构建下直接删注册块，不调用 `screenpipe_cloud_models`；不引入 bool 参数。 |
| `custom` 空 URL 回落到 `screenpipe`（`pi.rs:2821`） | **改为 fail closed** | `pi_registry_provider("custom", "")` 返回错误。 |
| `pi_start_inner` 无 provider 时用 `"screenpipe"`（`pi.rs:3091`） | **改为错误** | 与“引导配置连接”一致，不再隐式选 Cloud。 |
| 遗留 `screenpipe-cloud` preset | **fail closed + 可操作错误** | 指向设置里的连接配置，不提升级套餐。 |
| 默认 preset（前端 + Rust） | **双端改为本地可编辑的未配置 preset** | 保留稳定 id、prompt、限制字段；endpoint/model 为空、无 key。 |
| `store_json_has_presets` / `backfill_default_ai_preset` 健康语义 | **保持，不改代码** | 靠“始终至少一条非空 preset”满足。豁免口的删除属于移除工作。 |
| `AIPreset.enterprise_managed` 字段 | **保留为未识别 extra（忽略）** | `#[serde(default)]` 已在 `store.rs:1787`。 |
| 团队分享 `ai_provider` 路径 | **不碰** | 移除工作负责；`useTeam` 同时服务 pipe 分享（`pipes-section.tsx:1505`）。 |
| 企业策略 AI preset 子集 | **不碰** | 移除工作负责。 |
| 设置界面 hosted 选项（`ai-presets.tsx:290`） | **本地版隐藏** | 当前条件是 `!isManagedDeployment \|\| aiPresetPolicy.allow_screenpipe_cloud`；改为本地版恒 false。 |
| 凭证迁移 / 多连接 route / 模型发现 | **移出阶段一** | 属于阶段二/三/四。 |

## 3. “一并移除 Cloud 分支”的连锁盘点（回答 2 的代价）

核实 `screenpipe-cloud` / `SCREENPIPE_API_KEY` 在代码库中的分布后发现，**“删掉 Pi 配置里的 Cloud provider 注册”与“删掉 Cloud 这个概念”是两件不同的事**：

### 3.1 Pi 路径内，随注册块一起处理即可（阶段一可控）

- `pi.rs:2321-2333` Cloud provider 注册 + `screenpipe_cloud_models` 调用
- `pi.rs:2821` `custom` 空 URL fallback → 改错误
- `pi.rs:3091` 无 provider 时默认 `"screenpipe"` → 改错误
- `pi.rs:1912-1953` `ensure_web_search_extension`：cloud preset 才装 cloud web search，其他 provider 删除扩展
- `pi.rs:3630` 子进程 `SCREENPIPE_API_KEY` 注入
- `auth_token.rs:396-436` 登出时 scrub `~/.pi/agent` 里的 screenpipe provider 条目

### 3.2 其他调用方，狭义方案不碰、广义方案要碰（超出阶段一）

- `chat_control.rs:38`、`activity_history.rs:634`：默认 provider 回退到 `"screenpipe-cloud"`
- `workflow_video_cli.rs:15`：需要 `SCREENPIPE_API_KEY` 才能导出视频
- `workflows_runtime.rs:671-715`、`model-provider.ts:16,33,60`：workflow 的 intelligent 模式硬编码 Cloud
- `suggestions.rs:1440`：独立 gateway 调用（增强建议）
- `store.rs:1735`：`AIProviderType` 枚举的 `screenpipe-cloud` 变体（alias `claude-code`）
- `store.rs:2727`：`screenpipe-cloud` 转录引擎的登录检查
- 前端 `ai-presets.tsx`、`card-ask-provider.tsx`、`use-usage-status.tsx` 等大量 UI 判断

**结论**：广义“一并移除”不是一个阶段一任务，而是一条独立的产品线（整 App 去 Cloud 化），需要单独的范围与评审。

## 4. 回答 1 与回答 2 的冲突及定案

| 路径 | 做法 | 代价 | 与已回答的关系 |
|---|---|---|---|
| **路径 A：bool 参数 + 本地版传 false** | 注册块收进 `allow_hosted: bool`，非本地构建仍传 true；cfg 只在入口选值 | 最小；常规 `bun run test:tauri` 能测两种取值 | 符合回答 1；与回答 2 冲突 |
| **路径 B：所有构建删掉 Cloud 注册** | 直接删 `pi.rs:2321-2333` 等注册块，测试改为断言不存在 | 稍大但可控（§3.1）；非本地构建的 Pi 也不再有 Cloud provider | 符合回答 2；bool 参数失去意义，回答 1 作废 |
| **路径 C：整 App 去 Cloud 化** | §3.1 + §3.2 全删，包括枚举、UI、独立云功能 | 远超阶段一，需单独规划 | 回答 2 的字面极限 |

**已定案：路径 B**。用户于同日追加拍板选择路径 B：在 Pi 范围内彻底移除 Cloud provider 注册，不引入 bool 参数，不扩大到整 App 去 Cloud 化。§5 任务清单按此编写。

## 5. 新任务清单（按推荐路径 B，供确认）

### 块 A：测试先行
- Pi 侧：所有构建下 `build_models_json*` 都不含 Cloud provider、不调用 cloud models 目录；遗留 cloud preset 得到可操作错误；custom 空 URL 不再回落 Cloud；无 provider 时不再默认 Cloud。
- 前端：`makeDefaultPresets` 在本地版产出未配置 preset；旧 cloud preset 能打开设置并切换。
- 运行：`bun x vitest run lib/hooks/__tests__/settings-collection-normalization.test.ts`；`bun run test:tauri`（已核实 `native-build-queue.ts:709,83-89` 透传过滤参数）。

### 块 B：Pi 侧移除 Cloud
- 删除 `pi.rs:2321-2333` 注册块与 `screenpipe_cloud_models` 调用。
- `pi_registry_provider` 移除 `custom` 空 URL fallback；`pi_start_inner` 的无 provider 默认改为错误。
- 处理 `ensure_web_search_extension` 的 cloud 分支（不再安装 cloud web search）。

### 块 C：双端默认 preset + UI
- `use-settings.tsx:658` 与 `store.rs:2072` 两处默认 preset 改为未配置 preset。
- `ai-presets.tsx:290` 本地版隐藏 hosted 选项。
- 测试 store 恢复：`bun run test:tauri store_json_has_presets_rejects_empty_or_missing`。

## 6. 原计划中作废与保留的部分

- **作废**：任务 1.1-1.4 里所有“组织托管/非本地 edition 保留 hosted provider”的验收项；全局约束“组织托管行为不变”；app-mode 策略解析层。
- **保留**：测试先行、custom 空 URL fail closed、遗留 Cloud preset 可操作错误、不碰采集热路径、不引入 SecretStore 引用层、不发布版本。
- **已核实不动**：`suggestions.rs` 与 `workflows_runtime.rs` 是独立云功能，本地版不可达，阶段一不碰。
