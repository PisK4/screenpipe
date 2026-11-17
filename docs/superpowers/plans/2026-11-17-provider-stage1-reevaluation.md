# 阶段一重新评估：本地个人版 Provider 改造范围

> 本文是评估结论，不是实施计划。按用户要求从源头重新回答“阶段一到底改什么、不改什么”，不照原计划逐任务执行。确认后再写实施计划、再动代码。
>
> 基准：`ff559ab876887780724f7c2a149d3773b54d7952`；只做只读源码核查，未运行应用，未发起供应商请求。
>
> 前提变化：用户已决定移除团队分享与企业策略。原计划全局约束里的“组织托管行为保留”（`docs/superpowers/plans/2026-11-17-local-ai-connections.md:15-16`）以及阶段一大量“组织托管验收项”随之失效。本地版是唯一目标。

## 1. 结论先行

1. **阶段一可以大幅缩小**：从原来的 4 个任务（1.1-1.4）缩成 3 块——测试先行、编译期隔离 Cloud、双端默认 preset。核心改动点只有 `pi.rs`（Cloud provider 注册）与默认 preset 构造（前端 `use-settings.tsx` + Rust `store.rs`）。
2. **不需要“运行时解析托管策略”那一层，但建议留一个 bool 开关保证可测**。`local_edition.rs:6` 是 `cfg!(screenpipe_local_edition)`，由 `build.rs:601-608` 在 `SCREENPIPE_LOCAL_EDITION=1` 时开启（并断言 I18N 模式为 cached）。原计划 1.2 “从 app mode 解析策略、显式传给 Pi 配置生成”是为“一个二进制同时服务本地版与组织托管”设计的，本地版唯一目标下这层解析可以删。但常规 `bun run test:tauri` 不带该 cfg，若把 Cloud 注册块直接用 `#[cfg]` 包住，本地分支永远测不到。推荐折中：Cloud 注册块保持一份代码，由 `allow_hosted: bool` 控制；cfg 只在最外层入口把本地版设为 false。测试可直接传 true/false 两种取值，无需为本地版单独编译。
3. **“保留一条非空预设”是唯一可行解**。企业策略移除后，`store_json_has_presets`（`store.rs:345`）里的 `enterpriseAiPresetPolicy/version == 2` 豁免口消失；`backfill_default_ai_preset`（`store.rs:2891`）与 `init_store` 里的判断（`:2915`）同理。空 preset 集合会触发损坏恢复，不能合法化。
4. **前端和 Rust 两侧默认 preset 必须同时改**。Rust `SettingsStore::default()` 的 `default_free_preset`（`store.rs:2072`）在前端挂载前就写入 store.bin，是首装生效的那份；前端 `makeDefaultPresets`（`use-settings.tsx:658`）负责归一化/补齐（`normalizeSettingsArrays:921`）。两处都 seed 了 `provider: screenpipe-cloud` / `url: https://api.screenpipe.com/v1`，只改一处仍会残留 Cloud preset。眼下的归一化与断言（`use-settings.tsx:930,945`）只要求数组非空，允许 endpoint/model 为空的“未配置” preset。
5. **不删除 `AIProviderType::ScreenpipeCloud` 枚举变体**，也不删 `AIPreset.enterprise_managed` 字段。前者被 65 个文件引用，后者由 `#[serde(default)]` 保护，旧 settings 反序列化无碍；删除只会扩大改动面。
6. **阶段一不碰凭证迁移、多连接 route、模型发现、团队分享、企业策略代码**。那些属于后续阶段或已决定的移除工作。

## 2. 范围界定表

| 项目 | 结论 | 依据 / 说明 |
|---|---|---|
| Pi 配置里的 Cloud provider 注册（`pi.rs:2321-2333`） | **本地版跳过** | 注册块收进 `allow_hosted: bool` 开关；cfg 只在入口选 false，本地版不注册、不调用 `screenpipe_cloud_models`。测试可直接传 true/false。 |
| `custom` 空 URL 回落到 `screenpipe`（`pi.rs:2821`） | **改为 fail closed** | `pi_registry_provider("custom", "")` 返回错误，不再落到 gateway。这是原计划 1.2 的合理部分。 |
| 遗留 `screenpipe-cloud` preset 的处理 | **fail closed + 可操作错误** | 本地版 Pi dispatch 前拒绝，返回稳定错误，引导用户配置其他连接。 |
| 默认 preset（前端 + Rust） | **双端改为本地可编辑的未配置 preset** | 保留稳定 id、prompt、限制字段；endpoint/model 为空、无 key；运行时在配置完成前报错。 |
| `store_json_has_presets` / `backfill_default_ai_preset` 健康语义 | **保持，不改代码** | 靠“始终至少一条非空 preset”满足。企业策略豁免口的删除属于移除工作，不属于阶段一。 |
| `AIProviderType::ScreenpipeCloud` 枚举 | **保留** | 兼容存量 settings 与大量引用；本地版不激活即可。 |
| `AIPreset.enterprise_managed` 字段 | **保留为未识别 extra（忽略）** | `#[serde(default)]` 已在 `store.rs:1787`，旧 settings 反序列化不会失败。 |
| 团队分享 `ai_provider` 路径 | **不碰** | 移除工作负责；`useTeam` 同时服务 pipe 分享（消费方 `pipes-section.tsx:1505`），不能删整个 hook。 |
| 企业策略 AI preset 子集 | **不碰** | 移除工作负责；本阶段只需保证非空 preset。 |
| `suggestions.rs:1440` 的 gateway 调用 | **已盘点，不改** | 独立增强建议功能，非 Pi 交互推理路径。 |
| `workflows_runtime.rs:671-715` | **已盘点，不改** | 把无 provider 映射成 `screenpipe-cloud`，且用 cloud token 判断；工作流入口由 PostHog `workflows` flag 控制（`home/page.tsx:182,367`），本地版无账号、不发遥测（`local_edition.rs:20-24`），不可达；属独立云功能，阶段一不动。 |
| standalone CLI / `screenpipe-core` | **不改** | Tauri 专用 cfg 不存在于 core；CLI 行为变更另作决定。 |
| 凭证迁移 / 多连接 route / 模型发现 | **移出阶段一** | 属于阶段二/三/四。 |

## 3. 新任务清单（估算，供拍板）

### 块 A：测试先行
- Pi 侧：本地版不注册 Cloud provider、不调用 cloud models 目录；遗留 cloud preset 得到可操作错误；custom 空 URL 不再回落 Cloud。
- 前端：`makeDefaultPresets` 在本地版产出未配置 preset；旧 cloud preset 能打开设置并切换；不请求 gateway。
- 运行：
  - `cd apps/screenpipe-app-tauri && bun x vitest run lib/hooks/__tests__/settings-collection-normalization.test.ts`
  - `cd apps/screenpipe-app-tauri && bun run test:tauri test_build_models_json_default_has_screenpipe_provider`（已核实 `native-build-queue.ts:709,83-89` 会透传过滤参数）

### 块 B：编译期隔离 Cloud
- `pi.rs`：`build_models_json*` 增加 `allow_hosted: bool`；false 时跳过 Cloud provider 注册与 `screenpipe_cloud_models` 调用，cfg 只在入口选值（本地版 false）。
- `pi_registry_provider`：移除 `custom` 空 URL 的 Cloud fallback，改为返回错误。
- Pi dispatch 前拒绝遗留 `screenpipe-cloud` preset，给稳定错误。

### 块 C：双端默认 preset
- `use-settings.tsx:658` 的 `makeDefaultPresets`：本地版 seed 未配置 preset。
- `store.rs:2072` 的 `default_free_preset`：本地版 seed 未配置 preset（保留非空以维持健康语义）。
- 设置界面：本地版隐藏 hosted interactive inference 选项。
- 测试确认 store 恢复路径仍通过：`bun run test:tauri store_json_has_presets_rejects_empty_or_missing`。

## 4. 待拍板（确认后才写实施计划）

1. **“cfg 在入口选 bool、函数内用参数分支”是否可接受？** 推荐可接受：无需运行时解析策略，同时常规 `bun run test:tauri` 能覆盖两种取值。
2. **非本地构建是否保留 Cloud 分支？** 若“本地版唯一目标”意味着连非本地构建也不要 Cloud，可以彻底删掉；但这会扩大到所有构建，需明确。
3. **遗留 Cloud preset 的错误文案？** 建议指向设置里的连接配置，不提“升级套餐”等托管语义。

## 5. 原计划中作废与保留的部分

- **作废**：任务 1.1-1.4 里所有“组织托管/非本地 edition 保留 hosted provider”“分别覆盖组织托管模式”的验收项；全局约束“组织托管行为不变”。
- **保留**：测试先行、`custom` 空 URL fail closed、遗留 Cloud preset 可操作错误、不碰采集热路径、不引入 SecretStore 引用层、不发布版本。
- **已核实**：`workflows_runtime.rs` 与 `suggestions.rs` 均为独立云功能，本地版不可达，阶段一不碰。
