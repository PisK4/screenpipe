# Feature Specification: AI 工具自动连接职责归位

**Feature Branch**: `feature/refactor-073-skills-auto-connect`
**Created**: 2026-11-27
**Status**: Specified
**代码基线**: `8eff42d59ea516ece3050c13b1508f34141fa453`（本地 `Master-2`）

## 用户故事与目标

US1（P1）：作为使用 Screenpipe 的开发者，我希望 AI 工具自动连接逻辑与 skills 导入逻辑各自位于独立文件，这样在调整自动连接的重试、锁或 e2e 隔离时，不必在 1387 行的混合文件里区分两个无关 job；现有 14 项测试在迁移前后保持同名同行为，命令名、调用方与用户可见行为不变。

本片只做原文归位：`apps/screenpipe-app-tauri/src-tauri/src/skills.rs` 的 AI 工具自动连接实现与 5 项对应测试迁入新的私有 `skills/auto_connect.rs`；skills store/registry 与其余 9 项测试留在父文件。

## 范围

- **生产块**：`skills.rs:27-271`，从 `pub(crate) const AI_TOOL_CHECK_INTERVAL` 到 `connect_detected_ai_tools_in` 收尾。
- **测试块**：`skills.rs:1026-1208` 的 5 项自动连接测试。
- **父文件编辑**：删除上述两块；新增 `pub(crate) mod auto_connect;` 与显式 `pub(crate) use auto_connect::{…}`；import 只去掉移出后不再使用的 `BTreeSet` 与 `Lazy`。
- **新文件**：`apps/screenpipe-app-tauri/src-tauri/src/skills/auto_connect.rs`，含原三行 header、中文模块说明、必要 import、生产块原文、`#[cfg(test)] mod tests` 与 5 项测试原文。
- **不改**：`RESERVED_SKILL_NAMES` 起的 store/registry、`skill_key`、frontmatter、GitHub 下载、9 项 skills 测试、命令名/签名/TS 绑定、`main.rs` 与 `grokbot.rs`、`grokbot::GROKBOT_CONNECTION_LOCK` 结构、e2e/dev 隔离分支、重试节奏与锁语义。

## 功能需求

- **FR-001**：生产块 27-271 行必须逐字迁入新子模块；阈值、15 个目标白名单、全局锁、opt-out 目录/读写、`wait_for_background_api_key` 无墙钟期限、启动重试 2s/4s 后固定 60s、`std::mem::take` 状态搬运、e2e/`AI_TOOLS_HOME_ENV` 分支保持原字节。
- **FR-002**：5 项测试必须逐字迁入子模块测试模块，测试体不改；迁移后全名由 `skills::tests::<name>` 变为 `skills::auto_connect::tests::<name>`。
- **FR-003**：父模块只新增子模块声明与三个 re-export：`pub use auto_connect::connect_detected_ai_tools_in_background;` 与 `pub(crate) use auto_connect::{ai_tool_auto_connect_opt_out_dir, set_ai_tool_auto_connect_opt_out_in};`；`AI_TOOL_CHECK_INTERVAL` 留在子模块；`main.rs:1357`、`grokbot.rs:82/121/267/270` 与 Tauri/specta 命令收集不改。
- **FR-004**：子模块 import 仅限 `std::collections::BTreeSet`、`std::path::{Path, PathBuf}`、`std::time::Duration`、`once_cell::sync::Lazy`、`tracing::{info, warn}`；父模块保留 `HashSet`、`Component`、`Path`、`PathBuf`、`Duration`、`tracing::{info, warn}`。
- **FR-005**：零新增顶层 `pub`；子模块为 `pub(crate) mod auto_connect;`，原 `pub(crate)` 符号保持，`pub fn connect_detected_ai_tools_in_background` 与 `#[tauri::command] set_ai_tool_auto_connect_opt_out` 的可见性不扩大。
- **FR-006**：迁移前后测试集合必须可一一对应：5 项双全名（before/after）加 9 项父文件同名，共 14 项，0 failed/0 ignored。
- **FR-007**：`bun run bindings:check` 必须通过，Tauri 命令集合与 TS 绑定不变。
- **FR-008**：产品 diff 仅 `skills.rs` 与新增 `skills/auto_connect.rs`；其他已跟踪文件不变。
- **FR-009**：不得格式化迁移源码、不得翻译既有英文注释；新增模块说明用中文。
- **FR-010**：不新增 trait/wrapper/配置层，不顺手解耦 `skills` 与 `grokbot` 的模块环，不改 `skills-registry.json` 或内置 skills。

## 成功标准

- **SC-001**：`bun run test:tauri skills::tests` 在迁移前恰运行 14 项并全部通过，迁移后恰运行 9 项并全部通过。
- **SC-002**：迁移后 `bun run test:tauri skills::auto_connect::tests` 恰运行 5 项并全部通过；5 个名称与 before 记录一一对应。
- **SC-003**：`bun run bindings:check` 通过；`git diff --check` exit 0；`git status --porcelain` 仅允许两个产品路径与 `specs/073-skills-auto-connect/`。
- **SC-004**：冻结的完整父/子目标与迁移后文件逐字节相等；固定源码集合无漂移。

## 边界与假设

- 本片只服务于 C073 的 AI 工具自动连接 job；skills store/registry 与候选完整验收不关闭。
- 测试用 `tempfile`/临时目录与 fake home，不读真实 `~/.claude`、`~/.cursor` 等配置；`ai_tool_setup_waits_for_effective_lan_auth_key` 只构造内存 settings 与闭包。
- 运行走项目既有 `bun run test:tauri` 封装与机器级构建队列；队列不可用时记 blocked，不做本地编译回退。
- 未覆盖真实 App/native、真实 agent 配置写入、Windows/Linux、网络失败、性能与完整隐私链。

## 非目标

- 不拆 skills store 与 registry，不改命令名/签名/TS 绑定，不改注册表、frontmatter、保留名、GitHub URL 或下载逻辑。
- 不修改 `main.rs`、`grokbot.rs`、引擎 `cli::agent` 或任何 e2e 夹具。
- 不把自动连接做成可配置、可注入或可测试 trait；不新增公开测试钩子。