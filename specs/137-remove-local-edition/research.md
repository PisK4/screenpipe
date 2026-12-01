# Research: 去掉 LOCAL_EDITION 构建分流

**基线**: `15687042cac103807721a52546581aa06b491ec3`（固定代码取证点）。本次 analyze 修订时 HEAD 为 `ed742efef7ad31a6fdb3d1ac71a3125206f4dde1`，已存在设置默认值与测试命名改动；不把基线描述当成当前代码无差异的声明。
**范围**: 仅 decision、rationale、alternatives；实现路径见 [plan.md](plan.md)。

## R1. 删除 edition 的方式

- **Decision**: 删除 `SCREENPIPE_LOCAL_EDITION`、`NEXT_PUBLIC_SCREENPIPE_LOCAL_EDITION`、`cfg(screenpipe_local_edition)`、`local_edition` 模块与全部 `if ENABLED` 分支，不做“固定传 1/0”的替代。
- **Rationale**: 规格要求产品只剩一条执行分支；常量替代会保留第二套语义和回归入口，构建断言也不会消失。删除后编译器会指出所有残留调用点。
- **Alternatives considered**:
  - 固定传 `SCREENPIPE_LOCAL_EDITION=1`：改动小，但双形态仍在，文档与 E2E 仍会分叉，否。
  - 保留环境变量作为产品开关、但忽略其值：隐藏死开关，误导后来者，否；不排斥在输入清理、缓存排除与负向断言中保留变量名。

## R2. 新装默认语言与本地化

- **Decision**: `SettingsStore::default()` 与前端 `createDefaultSettingsObject()` 统一为 `uiLocale: "system"`、`uiLocalizationEnabled: true`。
- **Rationale**: 审阅已确认“默认跟随系统、本地化启用”；`system` 复用现有 `resolve_locale` 与随包语言资源，不新增系统探测逻辑。默认值只有一个语义来源（Rust 持久层），前端镜像同一值。
- **Alternatives considered**:
  - 默认 `zh-CN`：旧本地版行为，但把中文强加给非中文系统，否。
  - 默认 `en`：忽略系统语言，否。
  - 默认关闭本地化：用户需手动找开关，否。

## R3. 旧 store 兼容策略

- **Decision**: 显式保存的 uiLocale 与 uiLocalizationEnabled 原样保留；缺失时分别回落 system/true。Rust 由 serde 默认承担，前端裸 store 的加载与变更通知必须仅补这两项 undefined，不能只改初始 state、也不整体合并全部默认。旧 analytics 键留在 extra，加载与回写不丢。
- **Rationale**: serde 只补 Rust 读取对象，不保证写回裸 store；前端直接加载裸对象会覆盖初始默认，因此需要局部填充，无需 migration。显式 false 是用户选择必须保留。正常保存可能物化新默认，回退代码不会自动恢复缺字段状态；精确恢复须另获用户授权后使用升级前副本，并提示之后的设置修改会被覆盖。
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

- **Decision**: 保留 SCREENPIPE_I18N_MODE 三态与翻译快照逻辑；从 INPUT_ENV 删除 SCREENPIPE_LOCAL_EDITION，并从动态 NEXT_PUBLIC_* 收集显式排除 NEXT_PUBLIC_SCREENPIPE_LOCAL_EDITION，保留其他有效 public 输入。安装脚本继续固定 cached；E2E 仍在未显式设置时 `env.SCREENPIPE_I18N_MODE ??= "cached"`。清理/排除输入以及负向断言允许保留旧变量名，静态扫描按 plan.md 的用途清单逐项核对，不整文件忽略。
- **Rationale**: 删除 edition 后 `build.rs` 的“cached 快照完整性”断言不再存在，必须把该合同移到实际构建入口，否则安装/E2E 会静默改变行为。E2E 默认 cached 保留原验收语义，同时允许显式覆盖以支持调试。
- **Alternatives considered**:
  - 只在文档写“记得设置 cached”：无执行点，易回归，否。
  - 在 `build.rs` 对所有 E2E 构建强制 cached：无法区分 E2E 与其他本地构建，且丢失显式覆盖能力，否。
  - 删除 `SCREENPIPE_I18N_MODE`：误删正交轴，破坏离线翻译，否。

## R6. 测试收敛方式

- **Decision**: edition 条件测试改为单路径并保留覆盖，Pipe 与 rollout 测试去 edition 命名/cfg。新增 use-settings-defaults.test.ts 覆盖默认对象、裸 store 加载和变更通知，provider.test.tsx 挂载实际 provider/设置 hook 验证 true、显式 false、缺字段回落与 locale；保留 Rust false 测试。缓存负向测试覆盖两个旧变量分别未设置/0/1/true/false 及组合残留，并保留翻译模式和其他有效 public 输入的正向断言。
- **Rationale**: 去掉分叉不等于降低覆盖；反向断言防止 edition 语义重新长回。文件级 E2E 资产（`first-run-local-edition.spec.ts`、`local-edition.e2e.ts`）保留文件名，只改内部叙述，避免无收益地牵动覆盖映射。
- **Alternatives considered**:
  - 直接删除 edition 专属测试：丢失 Pipe 无上限与首启验收，否。
  - 重命名 E2E 文件：需同步覆盖映射与历史链接，属全局改名切片，否。

## R7. 生成绑定

- **Decision**: 修改 `store.rs` 本地化字段注释后运行 `bun run bindings:generate`，由受管队列更新 `apps/screenpipe-app-tauri/lib/utils/tauri.ts`；不手改生成文件。`bindings:check` 作为 CI 护栏保留。
- **Rationale**: 绑定文件是生成物，手改会在下一次生成时丢失；注释变化虽不影响类型，但会留下“本地版默认开启”的错误说明。
- **Alternatives considered**: 不改注释、不重新生成：文档与生成物继续声称本地版默认，否。

## R8. 验收与未执行项

- **Decision**: 前端用 `bun run test`/`bun run test:vitest`，构建脚本用 `bun test`；App/src-tauri 测试只在 App 目录经 `bun run test:tauri <filter>`，E2E 与安装构建经受管入口 `bun run build:tauri:e2e`、`bun run app:install:local --check`。独立 workspace crate 在仓库根分别执行 `cargo test -p screenpipe-core rollout_defaults_to_enabled` 与 `cargo test -p screenpipe-config deserializes_real_store_bin_shape`，不能由 App 测试过滤器替代；所有过滤测试记录实际测试名及非零执行数。App 队列或 sccache 不可用时将相应 App/E2E/安装步骤记 blocked，不裸跑或做本地编译回退；普通 crate 测试单独记录结果。真实 UI、隔离副本的未物化/保存后回退检查未做时分别记 not-run/blocked，不以预期代替实际结果。
- **Rationale**: 与仓库 AGENTS.md 对 App 受管入口及普通 Rust crate 的区分一致，精确命令以 plan.md/tasks.md/quickstart.md 为准；验收证据须可复现且不掩盖零测试或未执行项。
- **Alternatives considered**: 对 src-tauri 裸跑 Cargo/Tauri 绕过队列，或用 App 过滤命令冒充 core/config 的测试证据：违反仓库规则或无法执行目标测试，否。
