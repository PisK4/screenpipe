# Research: 去掉 LOCAL_EDITION 构建分流

**基线**: `15687042cac103807721a52546581aa06b491ec3`（spec 提交后产品代码无差异）
**范围**: 仅 decision、rationale、alternatives；实现路径见 [plan.md](plan.md)。

## R1. 删除 edition 的方式

- **Decision**: 删除 `SCREENPIPE_LOCAL_EDITION`、`NEXT_PUBLIC_SCREENPIPE_LOCAL_EDITION`、`cfg(screenpipe_local_edition)`、`local_edition` 模块与全部 `if ENABLED` 分支，不做“固定传 1/0”的替代。
- **Rationale**: 规格要求产品只剩一条执行分支；常量替代会保留第二套语义和回归入口，构建断言也不会消失。删除后编译器会指出所有残留调用点。
- **Alternatives considered**:
  - 固定传 `SCREENPIPE_LOCAL_EDITION=1`：改动小，但双形态仍在，文档与 E2E 仍会分叉，否。
  - 保留环境变量但忽略：隐藏死开关，误导后来者，否。

## R2. 新装默认语言与本地化

- **Decision**: `SettingsStore::default()` 与前端 `createDefaultSettingsObject()` 统一为 `uiLocale: "system"`、`uiLocalizationEnabled: true`。
- **Rationale**: 审阅已确认“默认跟随系统、本地化启用”；`system` 复用现有 `resolve_locale` 与随包语言资源，不新增系统探测逻辑。默认值只有一个语义来源（Rust 持久层），前端镜像同一值。
- **Alternatives considered**:
  - 默认 `zh-CN`：旧本地版行为，但把中文强加给非中文系统，否。
  - 默认 `en`：忽略系统语言，否。
  - 默认关闭本地化：用户需手动找开关，否。

## R3. 旧 store 兼容策略

- **Decision**: 显式保存的 `uiLocale` 与 `uiLocalizationEnabled` 原样保留；缺失 `ui_localization_enabled` 的旧 store 回落 `true`；缺失 `ui_locale` 回落 `system`。`analyticsEnabled`/`analyticsId` 不再反序列化为设置字段，但作为未知顶层键留在 `extra`，加载与回写不丢。
- **Rationale**: serde 默认值 + 现有 `extra` 宽读已经提供兼容路径，无需 migration；显式 `false` 是用户选择，必须保留（硬边界）。缺字段回落 `true` 是“单一产品形态”的预期变化：英文系统解析回 `en`，无可见差异；中文系统会显示中文，需在验收中声明。
- **Alternatives considered**:
  - 缺字段保持 `false`：等于把旧版非本地行为带入新形态，与统一默认冲突，否。
  - 删除旧遥测键：会改写用户文件并可能丢失未知数据，否。
  - 写 migration 脚本：无必要，且引入数据改写风险，否。

## R4. 遥测设置项的处置

- **Decision**: 从前端 `Settings` 默认值、zod schema、校验样例与 UI 中整体移除 `analyticsEnabled`/`analyticsId`；Rust 不新增替代字段，旧键仅由 `extra` 保留。已有 `retired_telemetry_and_plan_keys_still_load_from_an_old_store` 与 `recording.rs` 旧键夹具继续覆盖加载兼容。
- **Rationale**: 用户明确要求“已移除的功能直接在代码层面移除，不留痕迹”；遥测本身已退役，保留默认关闭的空开关仍是痕迹。`extra` 机制保证旧文件不因字段消失而报错或丢数据。
- **Alternatives considered**:
  - 保留字段并默认 `false`：属“留痕迹”，否。
  - 删除旧键并写回：破坏未知数据保留，否。

## R5. `SCREENPIPE_I18N_MODE` 与 edition 正交

- **Decision**: `SCREENPIPE_I18N_MODE=off|cached|generate` 三态、翻译快照生成/嵌入逻辑与 `build-frontend.js` 的缓存输入保留；仅从缓存输入与构建环境清理中删除 edition。本机安装脚本继续固定 `SCREENPIPE_I18N_MODE=cached`；`native-build-queue.ts` 的 `e2e` 分支在未显式设置时 `env.SCREENPIPE_I18N_MODE ??= "cached"`。
- **Rationale**: 删除 edition 后 `build.rs` 的“cached 快照完整性”断言不再存在，必须把该合同移到实际构建入口，否则安装/E2E 会静默改变行为。E2E 默认 cached 保留原验收语义，同时允许显式覆盖以支持调试。
- **Alternatives considered**:
  - 只在文档写“记得设置 cached”：无执行点，易回归，否。
  - 在 `build.rs` 对所有 E2E 构建强制 cached：无法区分 E2E 与其他本地构建，且丢失显式覆盖能力，否。
  - 删除 `SCREENPIPE_I18N_MODE`：误删正交轴，破坏离线翻译，否。

## R6. 测试收敛方式

- **Decision**: edition 条件测试改为单路径断言并保留覆盖；`local_personal_pipes_survive_refresh_and_restart_without_a_limit` 去掉 cfg 并改名为 `pipes_survive_refresh_and_restart_without_a_limit`；`rollout_defaults_to_enabled_in_local_edition` 改名去掉 `_in_local_edition`；新增前端默认值测试、Rust 显式 `false` 保留测试、`build-frontend` edition 不影响哈希的负向测试。
- **Rationale**: 去掉分叉不等于降低覆盖；反向断言防止 edition 语义重新长回。文件级 E2E 资产（`first-run-local-edition.spec.ts`、`local-edition.e2e.ts`）保留文件名，只改内部叙述，避免无收益地牵动覆盖映射。
- **Alternatives considered**:
  - 直接删除 edition 专属测试：丢失 Pipe 无上限与首启验收，否。
  - 重命名 E2E 文件：需同步覆盖映射与历史链接，属全局改名切片，否。

## R7. 生成绑定

- **Decision**: 修改 `store.rs` 本地化字段注释后运行 `bun run bindings:generate`，由受管队列更新 `apps/screenpipe-app-tauri/lib/utils/tauri.ts`；不手改生成文件。`bindings:check` 作为 CI 护栏保留。
- **Rationale**: 绑定文件是生成物，手改会在下一次生成时丢失；注释变化虽不影响类型，但会留下“本地版默认开启”的错误说明。
- **Alternatives considered**: 不改注释、不重新生成：文档与生成物继续声称本地版默认，否。

## R8. 验收与未执行项

- **Decision**: 前端用 `bun run test`/`bun run test:vitest`；Rust 用 `bun run test:tauri <filter>`；构建脚本用 `bun test`；E2E 与安装构建走 `bun run build:tauri:e2e`、`bun run app:install:local --check`。队列或 sccache 不可用时记录 `blocked`，不裸跑 Cargo/Tauri；真实 UI 人工检查未做时记录 `not-run`。
- **Rationale**: 与仓库 AGENTS.md 的受管构建规则一致，验收证据可复现且不掩盖未执行项。
- **Alternatives considered**: 裸跑 Cargo/Tauri 绕过队列：违反仓库规则，否。
