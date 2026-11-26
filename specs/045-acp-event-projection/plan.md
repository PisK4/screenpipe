# Implementation Plan: ACP 事件转换职责归位

**Branch**: `feature/acp-event-projection` | **Date**: 2026-11-26 | **Spec**: [spec.md](spec.md)
**Input**: `specs/045-acp-event-projection/spec.md`
**代码基线**: `56442b1e57ca2fbcf46c7b8a371d0eac4cf14a63`；规划开始时产品代码无未提交差异，仅本规格目录未跟踪。

## Summary

把 runtime 中仅依赖 JSON 输入的 16 个转换函数逐字移入私有 `runtime/event_projection.rs`，只对父模块实际消费的函数使用 `pub(super)`。父模块显式导入，不加转发层；原调用者、状态与事件发送保持不动。先在原位置固定合成结果并实际运行，再迁移、重复同一测试并检查固定基线原文。局部验收不关闭 C119。

## Technical Context

- **模块与路径**：`crates/screenpipe-core/src/agents/acp/runtime.rs` 与新增私有子模块 `runtime/event_projection.rs`。
- **语言与依赖**：Rust 2021；workspace `serde_json`，已锁定 ACP SDK `agent-client-protocol=1.2.0`，`acp` 为已有 feature。Cargo.toml/Cargo.lock 不变，不安装或升级依赖。
- **工具链**：仓库 pin 为 1.94.0，既有离线 ACP 预检使用本机 stable 缓存。实际执行前记录 stable rustc/cargo 版本，不把 stable 结果声称为 pin 版本验收。
- **Interface 与调用方**：16 个函数的参数、返回值、分支与 JSON 结果原样保留；仅父 runtime 中的 `RuntimeState` 更新/收尾/权限详情等原调用点继续调用。内部递归与辅助函数保持子模块私有。准确规则见 [contracts/event-projection.md](contracts/event-projection.md)。
- **数据与部署**：没有存储、migration、配置、绑定、对外 Interface、平台权限或部署变化；不运行 App、采集、模型、真实终端或用户数据查询。
- **验证工具**：普通 core crate 的 Cargo 窄范围 lib 测试；不是 `src-tauri`，不运行 App native 构建。复用先前 C119 预检已有 target 缓存；`--offline --locked`、Seatbelt 禁网、白名单环境、临时 HOME。隔离不可用则 blocked，不关闭沙箱重跑。
- **性能与资源约束**：仅职责位置及模块内可见性变化，无新增算法、分配或 I/O；以函数原文和其余产品代码不变证明，不虚构性能指标。

## Constitution Check

规划前与设计完成后结论均为通过；无原则例外。

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围、基线与阶段明确；后续建议未被当作授权 | spec 固定完整 SHA、源 blob 与排除项；只做 045，不改写 039 或关闭 C119 |
| 复用现有模块；兼容、迁移和恢复路径明确 | 私有 runtime 子模块；无 wrapper；函数原文和调用点固定；无数据迁移 |
| 适用的录制持久化、单 writer、隐私与资源约束已覆盖 | 不触及录制/DB/权限代码；只运行审查后的合成内存测试，禁止真实模型、数据、凭据与权限入口 |
| 本地 eval 和目标平台验证进入任务，原生检查使用官方队列 | core crate 窄 Cargo 测试，不触及 App native；不以其他 worktree 编译成功替代本 worktree 运行 |
| 需求、任务与验收对应；未执行和阻塞不会算通过 | T001 基线断言与立即提交，T002 原文迁移、改后同测、差异验证与立即提交；acceptance 保留实际结果 |

## Project Structure

### Documentation (this feature)

`spec.md`、`plan.md`、`research.md`、`contracts/event-projection.md`、`quickstart.md`、后续 `tasks.md`、`analysis.md`、`acceptance.md` 与 `evidence/`。不新增 data-model：没有实体、存储或生命周期变化。

### Source Code (repository root)

| 路径 | 操作 | 责任与影响 |
|---|---|---|
| `crates/screenpipe-core/src/agents/acp/runtime.rs` | 修改 | T001 仅增加六个合成 characterization；T002 移出 16 个函数及其现有注释，增加私有 mod 与显式 use；原调用者不变 |
| `crates/screenpipe-core/src/agents/acp/runtime/event_projection.rs` | 新建 | 原样承接 JSON 转换；仅父模块消费项 `pub(super)`，内部辅助项仍私有 |
| `specs/045-acp-event-projection/evidence/run-checks.py` | 新建 | 本切片可复现的离线测试命令、环境隔离及原文验证；不作为产品工具或公共抽象 |

## Implementation & Dependencies

1. **T001：先固定结果**。六个测试覆盖浅合并/文本、标识与父关联、名称与参数优先级、进度与计划、状态与错误、真实调用者的合成事件。结合 17 个已审查的既有内存测试，在本 worktree 基线产品上运行。保存精确命令、输入来源、版本、退出码，立即单独提交规格、测试及基线证据。
2. **T002：职责归位**。从固定基线提取下列 16 个函数及关联原注释，移入私有子模块；只把父模块需要的 13 个函数改为 `pub(super)`。再次运行相同 23 个测试，检查函数原文（仅规范化可见性）、调用方及其余产品原文未变，完成验收、connected-code review、任务勾选，立即单独提交。

函数清单：`merge_json`、`content_text`、`tool_content_item_text`、`is_subagent_call`、`tool_call_id`、`parent_tool_call_id`、`tool_progress`、`tool_name`、`meta_tool_name`、`plan_entries`、`tool_kind`、`tool_args`、`tool_args_if_present`、`update_status_finished`、`tool_result_text`、`tool_result_is_error`。其中 `tool_content_item_text`、`meta_tool_name`、`tool_args_if_present` 只供子模块内部调用，保持私有；其余 13 个函数由父模块原调用者或既有测试消费，使用 `pub(super)`。

`subagent_transcript_capability`、`finish_tool`、`RuntimeState`、`TurnState`、`handle_update`、`close_turn`、进程/终端/鉴权/权限等不迁移。测试不动这些实现。两任务串行，无并行项，不重做 setup。

## Migration & Recovery

无持久化迁移，无用户配置和公共协议变化。若回归或原文检查失败，停止后续集成并保留 failed/blocked 证据；仅修正本切片的未提交差异，不 reset、重写他人提交或触及用户目录。已提交切片的撤回需另行批准普通 revert，不在本轮自动执行。当前阶段不合并、不 push、不 install、不删除 worktree。

## Validation Plan

命令均从 045 worktree 执行，或以绝对路径运行 evidence runner，由 runner 固定 cwd 为该 worktree。

| 需求/场景 | 精确命令或操作 | 环境与 fixture | 预期结果 | 证据位置 |
|---|---|---|---|---|
| FR-001/002/005，SC-001，US1 | `python3 -I specs/045-acp-event-projection/evidence/run-checks.py baseline`；迁移后同命令参数改 `after` | 6 个新增断言与 17 个已有纯内存测试；隔离 HOME、白名单环境、离线禁网 | 同一 23 测试实际运行且 0 失败，固定预期不变 | `evidence/baseline.log`、`evidence/after.log`、acceptance |
| FR-003/004，SC-002，US2 | `python3 -I specs/045-acp-event-projection/evidence/run-checks.py verify` | 固定基线 Git blob、当前两个产品文件 | 16 个函数仅可见性有差异；其余产品原文、所有原调用点及基线测试不变 | `evidence/verify.log`、acceptance |
| FR-006，SC-003，US3 | 审查 runner 命令、选中测试及 `git diff -- Cargo.toml Cargo.lock crates/screenpipe-core/Cargo.toml` | 既有缓存、无凭据环境、临时 HOME，不启动真实系统 | 无依赖变更与禁用副作用；安全条件不满足时停止 | acceptance 与 review |
| FR-007，SC-004，US3 | `git diff --check`；对本次未跟踪文本逐行检查；比较执行前后所有已存在的 worktree feature 指针摘要 | 仅 045 产物；其他 worktree 只读 | 状态如实记录、无越界写入，不关闭 C119 | `evidence/verify.log`、acceptance |

### 固定既有测试白名单

以下 17 项均位于 `runtime.rs::tests`，runner 使用完整名称精确匹配，不按宽泛过滤运行。基于固定基线逐项审查后选择：

```text
agents::acp::runtime::tests::update_mapping_extracts_text
agents::acp::runtime::tests::subagent_meta_maps_to_parent_linkage_and_progress
agents::acp::runtime::tests::turn_end_leaves_background_tools_running_not_failed
agents::acp::runtime::tests::subagent_update_without_a_start_synthesizes_a_linked_row
agents::acp::runtime::tests::non_subagent_first_seen_update_does_not_synthesize_a_row
agents::acp::runtime::tests::terminal_tool_update_keeps_metadata_and_error_payload
agents::acp::runtime::tests::advertises_and_detects_the_subagent_transcript_capability
agents::acp::runtime::tests::subagent_text_nests_under_its_task_not_the_main_message
agents::acp::runtime::tests::completed_turn_keeps_streamed_text_in_terminal_events
agents::acp::runtime::tests::subagent_task_call_is_marked_as_a_container
agents::acp::runtime::tests::tool_name_prefers_human_title_over_kind_category
agents::acp::runtime::tests::tool_call_id_strips_embedded_control_chars
agents::acp::runtime::tests::plan_entries_are_forwarded_structurally_not_flattened_to_text
agents::acp::runtime::tests::plan_entries_default_unknown_status_to_pending_and_drop_empty_content
agents::acp::runtime::tests::plan_entries_are_empty_when_the_update_carries_none
agents::acp::runtime::tests::tool_kind_forwards_the_acp_category_or_none
agents::acp::runtime::tests::tool_args_falls_back_past_missing_raw_input
```

审查依据：文本、ID、名称、参数、计划和进度测试只构造内存 JSON；能力测试的 `add_client_capability` 仅修改 map；事件链测试经 `test_state` 使用 `ParentOutput::buffer/drain`、空终端 map、空 provider session 和 `NoopProviderSessionObserver`。这些输入均有固定 ID，不进入 UUID 回退；非 Cron 工具不会进入调度观察；普通文本不进入警告 stderr 分支。测试不创建终端、不发协议请求、不读用户文件/环境、不改权限。排除鉴权、protocol、文件/路径、read_capped_line、HTTP MCP 与 terminal_leader 等 I/O 测试；不以测试名称代替传递调用审查。

六个新增测试固定命名为 `event_projection_characterization_merge_and_text`、`event_projection_characterization_ids`、`event_projection_characterization_names_and_args`、`event_projection_characterization_progress_and_plan`、`event_projection_characterization_results`、`event_projection_characterization_event_sequence`，使用同一完整前缀；连同上述 17 项共 23 项，逐项核对 `... ok` 与汇总，不允许 0 tests 通过。

baseline 对照 `#[cfg(test)]\nmod tests` 之前的产品区，而不是含新增测试的整文件 hash；基线既有测试原文保持不变。after/verify 额外要求新增测试与 T001 提交一致。runner 显式设置 `CARGO_HOME`、`RUSTUP_HOME`、`RUSTUP_TOOLCHAIN=stable` 和既有 target，HOME 为临时目录，其余环境只保留工具需要的 PATH/TMPDIR/locale；不透传凭据。只允许构建缓存、工具链及本 worktree 源码的文件读取，Seatbelt 额外拒绝网络、真实 profile 与 Keychain 路径；安全条件不足则 blocked。

### 隔离路径解析修正（首次失败后）

保留 `evidence/baseline.log`。原 profile 的只读诊断见 `evidence/sandbox-diagnosis-01.log`：本 worktree 的 crates 可列出，但祖先目录本身的读取被拒，Cargo metadata 同样报字面 `crates/*`。先用同样禁网、禁止真实文件内容读取的 profile，仅对工具链、缓存、源码和 target 的祖先路径放行 `file-read-metadata`：祖先的 literal 路径从总拒绝中排除，同时显式拒绝这些 literal 的 `file-read-data`，不允许列目录。用 stat 成功、ls 目录内容仍被拒、Cargo metadata 成功三项检查证明修正有效后，才另存新日志重试基线。若 metadata 仍失败，保留诊断，不开放祖先子树或用户配置。不触碰 OS 授权设置。原失败不会被改写为通过。

不执行全仓测试、真实 ACP/模型、终端/OS 权限或 App 实机验收；这些不在此次行为保持切片中。不得把未执行项记为通过。
