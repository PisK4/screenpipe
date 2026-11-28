# Implementation Plan: 会议结束上下文职责归位

**Branch**: `feature/refactor-132-meeting-end-context` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)
**Input**: `specs/132-meeting-end-context/spec.md`
**代码基线**: `ec2adfab3663ceb4d9425590ff19b791bb591167`；产品尚无 diff。

## Summary

三个既有公开方法原文迁入同级私有 `meeting_context.rs`，继续实现同一个 `DatabaseManager`；只加一条私有 mod，不改调用方或可见性。先补直接追加回归，固定同 129 全名，再机械写出三产品。两 Task 各自实测通过后立即提交，规格与证据随其交付。

## Technical Context

- **语言与依赖**：现有 Rust 2021、SQLx/tokio/chrono，无新依赖。macOS arm64 stable rustc/Cargo 1.98、offline/locked；不是 `src-tauri` 构建。
- **Interface**：`get_meeting_typed_text(&self, id: i64) -> Result<Option<String>, SqlxError>`、`get_meeting_edited_files(&self, id: i64) -> Result<Option<String>, SqlxError>`、`end_meeting_with_typed_text(&self, id: i64, meeting_end: &str, append_typed_text: bool, end_reason: Option<&str>) -> Result<String, SqlxError>`，均保持 `pub async fn`。
- **依赖/调用方**：父顶端只有 `use super::*;`；私有 `normalize_timestamp_for_range_query` 在 `db/mod.rs`，子可用。`pool`、`end_meeting`、`get_meeting_by_id`、`begin_immediate_with_retry` 已公开。engine 七处在 `meeting_watcher/{ui_scan/{lifecycle,events},audio_process/{lifecycle,events}}.rs` 与 `routes/meetings.rs`，全部原位。旧 DB 三测试文件不改。
- **数据/部署**：无 schema、配置、部署变化；临时合成 SQLite，不读真实数据。
- **工具**：独立 Python runner、Cargo 测试二进制、Git/哈希检查；不执行历史 runner main，不改历史证据。
- **资源**：SQL、窗口/上限及 writer 实现字节不变；不虚构性能目标，真实压力、RSS、断电/低盘 not-run。

## Constitution Check

规划前与完成设计后结论相同，无原则偏离。

| 检查 | 本轮证据或不适用理由 |
|---|---|
| 范围/基线/授权 | 长期 039 的行为保持切片；固定完整基线、三产品与一个新测试，不把 advisor/历史 Skill 参数当用户批准 |
| 复用/兼容/恢复 | 同类型 impl，零新公开路径/可见性；实际字节逆转，无数据迁移 |
| 持久化/单 writer/隐私 | writer/采集/授权/过滤/PII 链固定；现有事务顺序不变，新用例合成写入使用既有写事务 |
| 本地 eval/平台 | 同 129 精确回归，含 engine 编译；所有构建先在沙箱入口，不可用 blocked、不回退；原生 not-run，043 blocked |
| 需求/任务/证据 | 6 FR / 4 SC 对应两串行 Task；before/after 同名单，完成时记录真实 SHA、未提交 diff、命令与结果 |

## Project Structure

### Documentation (this feature)

本目录包含 spec、plan、tasks、quickstart、checklists/requirements、acceptance、scripts/checks.py 与 evidence/{analysis.md,manifest.json,rehearsal.log,before.log,after.log}。未知已由本地源码核定，无新模型/外部合同，不创建 research/data-model/contracts 空壳。

### Source Code

| 路径 | 操作 | 责任与影响 |
|---|---|---|
| `crates/screenpipe-db/tests/meeting_context_append_test.rs` | T001 新建 | 一个 `append_context_preserves_note_order_generation_and_switches` 合成 characterization；迁前后不变 |
| `crates/screenpipe-db/src/db/meetings.rs` | T002 删一个原文块 | 1065 行 / 41724 字节 → 876 / 34637；其余生命周期不动 |
| `crates/screenpipe-db/src/db/meeting_context.rs` | T002 仅 manifest 创建 | 196 行 / 7347 字节；原 header、use super、同类型 impl、三个原文方法 |
| `crates/screenpipe-db/src/db/mod.rs` | T002 插一行私有 mod | 396 / 17280 → 397 / 17301；无其他导入/重导出变化 |

## Implementation & Dependencies

### 结构判断

055 当时只选转录桥，其 plan 明确拒绝把结束上下文一并搬走，理由是跨 Module 依赖与共享结束语义会扩大切片。本轮不回填旧判断：只独立处理三方法，保留 `end_meeting` 等已有方法，跨 impl 仍调用原有公开方法，normalize 仍父级私有，不造成 Interface 扰动。两个事务原本就分别提交，不能把“共享结束语义”改写成单一原子事务。收益仅是把收集窗口、输出、截断与追加规则集中；删除该 Module 后这些知识会回到原大文件，不是空转发。父剩余 876 行属于会议行生命周期/日历身份，不能为过 800 行继续机械拆分。

### T001：直接追加用例与同名单基线

新单用例用合成库/固定时间：文本与文件均有、文本单独、文件单独、两者都空、关闭追加；检查原 note 双换行、两个标题/顺序、路径排序去重、窗外排除、首次代次、duplicate 不重复追加/原因升级。它不是所有 SQL 故障/极限长度或并发矩阵；这些保持由原文等价证明，不冒称运行覆盖。

固定五个 binary：

| binary | 数量 | 来源 |
|---|---:|---|
| `meeting_context_test` | 1 | 旧 offset 时间窗 |
| `meeting_end_generation_test` | 1 | 旧持久代次/重开 |
| `meeting_end_reason_test` | 11 | 旧生命周期/原因/日历绑定 |
| `meeting_context_append_test` | 1 | 新直接追加 characterization |
| `screenpipe_engine` lib | 115 | 原 `meeting_watcher::audio_process::tests::`，从 055 manifest 只读提取全名，再核当前 binary |

runner 由 131 的模式派生，不导入/运行旧 main：完整 marker、目标全文、可逆断言、精确输出/负例检查、日志捕获去尾空白；`sandbox_profile` AST 与 131 完全相同。`selfcheck` 不运行 129 项，只检查结构/名单/拒绝伪输出。`rehearse` 临时写三产品，实际构建/跑同 129 后 finally 恢复两父并只删除自己创建的子；失败停止。成功日志独占创建后，`freeze` 只创建一次 manifest，固定 runner、新测试、其他已跟踪源码/tests/caller/manifest/toolchain/历史 specs/refactoring 证据哈希及完整 before/目标全文；再正式 before 同 129，生产零 diff。更新 acceptance/tasks 后立即 T001 commit，全部规格一并精确暂存，不漏交。

### T002：manifest 写出与同名单回归

- 唯一起点 `    /// Collect text typed during a meeting's time interval`，唯一终点 `    /// Reopen a previously-ended meeting`；原区间 265–453（含末尾空行），189 行 / 7087 字节。
- 父删除整个区间；子为原三行 header+空行、`use super::*;`+空行、`impl DatabaseManager {`、原块去一个尾空行、闭合 `}`。不翻译旧英文注释、不格式化原文，不扩大可见性。
- mod 只在唯一 `mod meetings;\n` 前加 `mod meeting_context;\n`。
- **子文件只能由 manifest 机械写出**；演练亦先构造内存 manifest，再读取该目标创建子。正式 write 从冻结文件读取目标全文，不手写产品。
- after 同 129，verify；另执行 quickstart 的独立实际字节逆转（不导入 runner、不读 manifest），恢复两个完整基线并断言基线无子。
- 核固定集合/历史/精确范围/主九 WIP 和全量空白，再同步 spec/tasks/acceptance，立即 T002 commit，不额外攒状态修补。

## Migration & Recovery

仅源码归位，无数据/配置迁移。演练只恢复已核原文，不覆盖外部并发改动；其所有权以预期临时字节核准。正式交付失败保留未提交状态和日志，记录 failed/blocked，不重写证据。合成库由临时根负责清理，不接触真实数据。集成沿用本地授权 `--no-ff`，核分支、HEAD、双父、完整 tree、精确路径、产品/WIP 后非 force 移除干净已合并源 worktree、保留 branch；再独立总账，不提升 C137/039。

## Validation Plan

**构建环境**：`TARGET=/Users/pis/workspace_intelligence/creator-intelligence/repos-external/screenpipe/.claude/worktrees/feature+atomic-text-writer/target`；`ORT=/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4`；`/opt/homebrew/bin/sccache` 4266；短 `/tmp/sp132-*` HOME/TMPDIR/data，环境白名单不继承服务凭据。Seatbelt 禁外网，仅 localhost 合成数据/sccache，真实 HOME/Keychains 保护。既有缓存/隔离不可用则 blocked，不下载或切换宿主构建。055 的宿主构建是历史事实，不自动当本片许可。

精确 Cargo：`cargo test --offline --locked -p screenpipe-db --test meeting_context_test --test meeting_end_generation_test --test meeting_end_reason_test --test meeting_context_append_test --no-run --message-format=json`；以及 `cargo test --offline --locked -p screenpipe-engine --lib --no-run --message-format=json`。均由 sandbox-exec 包装。严格按 compiler-artifact/目标名/profile.test/kind 筛选五个 binary，拒绝多匹配或 CLI。实际 binary 全组 scoped list、限定 `--list --exact` 与 `--list --ignored --exact`（应为空），再 `--exact --test-threads=1 <全部全名>`；逐名/顺序/逐项 ok，129 passed、0 failed/ignored。无歧义地记录构建/执行入口。

| 检查 | 精确命令（前缀 `python3 -I specs/132-meeting-end-context/scripts/checks.py`） | 预期/证据 |
|---|---|---|
| FR-001..006 / SC-001..004 | `selfcheck` | 可逆、数量、profile、名单/日志负例通过；不是运行测试 |
| 演练 | `rehearse specs/132-meeting-end-context/evidence/rehearsal.log` | 同129实编译实跑，finally恢复 |
| 冻结 | `freeze` | 独占manifest，不覆盖 |
| before | `before specs/132-meeting-end-context/evidence/before.log` | 原产品同129通过，生产零diff |
| 写出 | `write` | 仅manifest三产品 |
| after | `after specs/132-meeting-end-context/evidence/after.log` | 同129名单/顺序/结果 |
| 内容/范围 | `verify`；quickstart独立Python；`git diff --check`；新文件 no-index 空白检查 | 完整两基线恢复，固定材料/WIP不变 |

验收记录精确命令、退出状态、被测 HEAD 和未提交产品 diff、日志/runner/manifest哈希。最后文档提交 tree 与产品被测 tree 的关系据实说明，不宣称文档更新后又运行 Cargo。未运行：真实用户库/录制/服务、App/native、其他平台、性能/压力/低盘/断电、故障注入矩阵；043 blocked，不重试。
