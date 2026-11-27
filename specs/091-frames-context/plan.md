# Implementation Plan: 帧上下文职责归位

**Branch**: `feature/refactor-091-frames-context` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)
**Input**: `specs/091-frames-context/spec.md`
**代码基线**: `0fb676fd20ccb5ea027058e04ee837d7f0198ec9`

## Summary

088 已把帧 OCR 拆入私有 `routes/frames/ocr.rs`；本片把 `frames.rs` 连续 568–802 行（235 行）的帧上下文档迁入私有 `routes/frames/context.rs`：四个类型、`get_frame_context` 与两个 URL 提取辅助。父级以 `pub use` 保留五个公共名字，`server.rs` 与 `workflows.rs` 无需改动；`require_frame_history_access` 经 `super::` 继续可用。目标是帧上下文知识的 Locality；不声称公共 Interface 缩小或 Depth 增长。

## Technical Context

- Rust stable 1.98，workspace crate `screenpipe-engine`；既有 axum/oasgen/serde/serde_json/tracing，无新增依赖。
- 父级保留权限/隐私 helper、`get_frame_data`、try-extract/nearest、`get_next_valid_frame`、`get_frame_metadata`、`FrameTextResponse`/`FrameTextQuery`、`serve_file` 与两条 re-export。
- 子模块 `use super::require_frame_history_access; use crate::server::AppState;`；块内 7 个名称原样迁移，类型与 handler 保持 `pub`，两个 URL 辅助保持私有。
- 父级 import 不收缩：axum/oasgen/serde/serde_json/Arc/debug 均仍被父级其余代码使用。
- 数据/配置/部署无迁移；测试只用临时 HOME/data 与既有合成测试，不读取真实帧、数据库或凭据。
- 普通 crate 使用 Cargo，不触发 App native。既有 target 为相邻 `feature+atomic-text-writer/target`，本机已核 ORT 缓存；offline/locked，不下载。
- accessibility/OCR 回退、节点过滤、properties 白名单、URL 提取与错误文案原样保留；不新增超时、重试或性能声明。

## Constitution Check

| 检查 | 设计前/后核对 |
|---|---|
| 范围与授权 | 039 的 C174 帧上下文局部，非整个 `frames.rs` 重写；不提升整候选 |
| 复用与兼容 | 机械迁移现有类型/handler/辅助；无 wrapper、新 public export、依赖或数据迁移 |
| 隐私/录制/单 writer | 不接触真实数据；测试用临时目录；调用方保护字节不变 |
| 窄 eval 与平台 | 同组 `screenpipe-engine` 13 项声明前后测试；macOS 合成，不外推 native/Windows |
| 证据 | 冻结 manifest、独占日志、逐 Task commit；失败原样留存 |

## Project Structure

| 路径 | 操作与责任 |
|---|---|
| `crates/screenpipe-engine/src/routes/frames.rs` | T002 移除 568–802 行块（235 行），在 `pub use ocr::...` 后插入私有 `mod context;` 与五名字 `pub use`；其余职责与测试引用不变 |
| `crates/screenpipe-engine/src/routes/frames/context.rs` | 新建私有子模块；块内原文整段迁入，补文件头/import；仅类型/handler 为 `pub`，URL 辅助私有 |
| `specs/091-frames-context/scripts/checks.py` | 原文/固定 caller/13 项名单/隔离执行，独占日志，失败不覆盖 |
| 本规格目录 | spec/plan/tasks/quickstart/acceptance/checklist/evidence 及冻结 manifest、日志 |
| `docs/refactoring/queue.json`、`README.md`、`HANDOFF.md` | 集成后仅登记 C174 本局部状态，整候选不提升 |

## Implementation & Dependencies

T001（生产零改动）：在 `specs/091-frames-context/scripts/checks.py` 实现 `selfcheck`/`rehearse`/`freeze`/`write`/`before`/`after`/`verify`。runner 从基线读取父文件、`ocr.rs` 与 `frame_media.rs`，解析 13 项全名；`expected()` 以原文切分、固定头/import 与 wiring 生成父子全文，并做可逆性断言。冻结前先静态 self-check，再在不留证据的 rehearsal 中写入父子、跑同 after 合同并恢复基线。`freeze` 只在演练通过后运行一次；随后 `preflight-01.log` 与正式 `before.log` 各跑 13 项，通过后立即单独 commit。

T002：只运行 runner 的 `write`，从 manifest 机械写入父/子目标；再跑 `after.log` 与 `verify`，断言完整父子逐字节相等、13 项同组名单不变、`ocr.rs`/`frame_media.rs`/caller/依赖/历史证据未变。通过后立即单独 commit。合并与总控登记另记提交，不在代码提交中伪填 merge SHA。

## Migration & Recovery

无运行状态、用户数据或公开导入迁移。迁移失败停留独立分支；不 reset/重写提交、不清用户目录、不接受降低沙箱约束。新源码保留项目 header；既有英文注释原样迁移，不翻译。T001 和 T002 完成后立即各自 commit。

## Validation Plan

从本 worktree 执行：

```sh
python3 -I specs/091-frames-context/scripts/checks.py selfcheck
python3 -I specs/091-frames-context/scripts/checks.py rehearse
python3 -I specs/091-frames-context/scripts/checks.py freeze
python3 -I specs/091-frames-context/scripts/checks.py before specs/091-frames-context/evidence/preflight-01.log
python3 -I specs/091-frames-context/scripts/checks.py before specs/091-frames-context/evidence/before.log
python3 -I specs/091-frames-context/scripts/checks.py write
python3 -I specs/091-frames-context/scripts/checks.py after specs/091-frames-context/evidence/after.log
python3 -I specs/091-frames-context/scripts/checks.py verify
```

runner 内：`cargo test --offline --locked -p screenpipe-engine --lib routes::frames:: -- --test-threads=1`，在 Seatbelt 中禁全部网络（仅放行本轮 localhost sccache 端口）、禁真实 HOME 读写、禁 Keychains，临时 HOME/TMPDIR/data，既有 target 与 ORT 缓存。输出逐一核对 13 项声明、12 passed、0 failed、1 ignored，名单与 manifest 排序集合完全一致。`verify` 逐字节比较父/子全文；固定相关 caller/依赖与全部历史规格/总账摘要；`git diff --check` 对两个产品路径 exit 0。

| 需求 | 必需检查 | 证据 |
|---|---|---|
| FR001/002/006、SC002/004 | 原文/上下文入口/caller、基线和逐Task提交 | manifest、verify、acceptance |
| FR003/004、SC001 | 同组13项前后（12 passed / 1 ignored） | before/after独占日志 |
| FR005、SC003 | env、sandbox、临时目录 | 原始argv/profile/退出状态 |

## Review Focus

1. accessibility 优先、OCR 回退的顺序与条件必须原文保留；`text_source` 字符串不得变化。
2. 节点过滤条件（`text` 非空或 `include_empty`）、bounds 全字段解析与 properties 白名单顺序必须逐字保留。
3. URL 提取的标点裁剪、`len > 10` 阈值、`urls.contains` 去重与扫描顺序必须原文保留。
4. 父级五个 `pub use` 名字必须齐全，否则 `server.rs`/`workflows.rs` 编译失败；子模块不得新增顶层 `pub`。
5. `require_frame_history_access` 仍由父级私有提供，子模块只经 `super::` 使用；不得复制实现或改变调用位置。

`evidence/investigation.md` 记录静态职责与边界；本片没有新实体或生命周期，不生成 data-model/contracts。不存在 extensions 配置，无前后 hooks。