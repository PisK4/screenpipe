# Implementation Plan: 非图片帧端点职责归位

**Branch**: `feature/refactor-093-frames-meta` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)
**Input**: `specs/093-frames-meta/spec.md`
**代码基线**: `fdd98163598ebec3daca98b91fa546d3e6127df9`

## Summary

075/088/091/092 已把帧媒体、按需 OCR、帧上下文与帧图片读取拆入私有子模块；本片把 `frames.rs` 109–251 行（143 行）的非图片帧端点迁入私有 `routes/frames/meta.rs`：`get_next_valid_frame`、`get_frame_metadata`、`FrameTextResponse`/`FrameTextQuery` 与两个默认值辅助。父级以七名字 `pub use` 保留 `server.rs` 与 `ocr.rs` 的调用入口；权限 helper、`serve_file` 与四个既有子模块留父。父级收缩五处 import。目标是这些端点知识的 Locality；不声称公共 Interface 缩小或 Depth 增长。

## Technical Context

- Rust stable 1.98，workspace crate `screenpipe-engine`；既有 axum/oasgen/chrono/serde/serde_json/tracing，无新增依赖。
- 父级保留权限/隐私 helper（`history_forbidden`、`require_frame_history_access`、`require_image_release`）、`serve_file`（`pub(crate)`）与两条 re-export；四个既有子模块 `frame_media`/`ocr`/`context`/`data` 字节不变。
- 子模块 imports：axum（Path/Query/State/StatusCode/JsonResponse）、`chrono::{DateTime, Utc}`、`oasgen::{oasgen, OaSchema}`、`screenpipe_db::TextPosition`、`serde::{Deserialize, Serialize}`、`serde_json::{json, Value}`、`std::sync::Arc`、`tracing::error`、`super::require_frame_history_access`、`crate::server::AppState`。
- 父级 import 收缩五处：axum 块删除 `extract::{Path, Query, State}`；删除 `use oasgen::{oasgen, OaSchema};` 与尾空行；`use chrono::{DateTime, Utc};` → `use chrono::Utc;`；删除 `use screenpipe_db::TextPosition;` 与尾空行；删除 `use serde::{Deserialize, Serialize};`。`serde_json::{json, Value}`、`Arc`、`File`、`ReaderStream`、`Body`、`Response`、`StatusCode`、`tracing::error` 保留。
- 数据/配置/部署无迁移；测试只用临时 HOME/data 与既有合成测试，不读取真实帧、数据库或凭据。
- 普通 crate 使用 Cargo，不触发 App native。既有 target 为相邻 `feature+atomic-text-writer/target`，本机已核 ORT 缓存；offline/locked，不下载。
- 默认方向 `"forward"`、limit `50`、历史窗口跳过、文件存在性检查、错误 JSON 与类型字段原样保留；不新增默认值、重试或性能声明。

## Constitution Check

| 检查 | 设计前/后核对 |
|---|---|
| 范围与授权 | 039 的 C174 非图片帧端点局部，非整个 `frames.rs` 重写；不提升整候选 |
| 复用与兼容 | 机械迁移现有 handler/类型/辅助；无 wrapper、新 public export、依赖或数据迁移 |
| 隐私/录制/单 writer | 不接触真实数据；测试用临时目录；调用方保护字节不变 |
| 窄 eval 与平台 | 同组 `screenpipe-engine` 13 项声明前后测试；macOS 合成，不外推 native/Windows |
| 证据 | 冻结 manifest、独占日志、逐 Task commit；失败原样留存 |

## Project Structure

| 路径 | 操作与责任 |
|---|---|
| `crates/screenpipe-engine/src/routes/frames.rs` | T002 移除 109–251 行块（143 行），在 `pub use data::get_frame_data;` 后插入 `mod meta;` 与七名字 `pub use`；收缩五处 import；权限 helper、`serve_file`、四个子模块与两条 re-export 原位 |
| `crates/screenpipe-engine/src/routes/frames/meta.rs` | 新建私有子模块；三端点类型、两 handler、一查询类型与两个默认值辅助整段迁入，补文件头/import；handler 与类型保持原可见性 |
| `specs/093-frames-meta/scripts/checks.py` | 原文/固定 caller/13 项名单/隔离执行，独占日志，失败不覆盖 |
| 本规格目录 | spec/plan/tasks/quickstart/acceptance/checklist/evidence 及冻结 manifest、日志 |
| `docs/refactoring/queue.json`、`README.md`、`HANDOFF.md` | 集成后仅登记 C174 本局部状态，整候选不提升 |

## Implementation & Dependencies

T001（生产零改动）：在 `specs/093-frames-meta/scripts/checks.py` 实现 `selfcheck`/`rehearse`/`freeze`/`write`/`before`/`after`/`verify`。runner 从基线读取父文件、`ocr.rs` 与 `frame_media.rs`，解析 13 项全名；`expected()` 以原文切分、五处 import 收缩与 wiring 生成父子全文，并做可逆性断言。冻结前先静态 self-check，再在不留证据的 rehearsal 中写入父子、跑同 after 合同并恢复基线。`freeze` 只在演练通过后运行一次；随后 `preflight-01.log` 与正式 `before.log` 各跑 13 项，通过后立即单独 commit。

T002：只运行 runner 的 `write`，从 manifest 机械写入父/子目标；再跑 `after.log` 与 `verify`，断言完整父子逐字节相等、13 项同组名单不变、`ocr.rs`/`frame_media.rs`/`context.rs`/`data.rs`/caller/依赖/历史证据未变。通过后立即单独 commit。合并与总控登记另记提交，不在代码提交中伪填 merge SHA。

## Migration & Recovery

无运行状态、用户数据或公开导入迁移。迁移失败停留独立分支；不 reset/重写提交、不清用户目录、不接受降低沙箱约束。新源码保留项目 header；既有英文注释原样迁移，不翻译。T001 和 T002 完成后立即各自 commit。

## Validation Plan

从本 worktree 执行：

```sh
python3 -I specs/093-frames-meta/scripts/checks.py selfcheck
python3 -I specs/093-frames-meta/scripts/checks.py rehearse
python3 -I specs/093-frames-meta/scripts/checks.py freeze
python3 -I specs/093-frames-meta/scripts/checks.py before specs/093-frames-meta/evidence/preflight-01.log
python3 -I specs/093-frames-meta/scripts/checks.py before specs/093-frames-meta/evidence/before.log
python3 -I specs/093-frames-meta/scripts/checks.py write
python3 -I specs/093-frames-meta/scripts/checks.py after specs/093-frames-meta/evidence/after.log
python3 -I specs/093-frames-meta/scripts/checks.py verify
```

runner 内：`cargo test --offline --locked -p screenpipe-engine --lib routes::frames:: -- --test-threads=1`，在 Seatbelt 中禁全部网络（仅放行本轮 localhost sccache 端口）、禁真实 HOME 读写、禁 Keychains，临时 HOME/TMPDIR/data，既有 target 与 ORT 缓存。输出逐一核对 13 项声明、12 passed、0 failed、1 ignored，名单与 manifest 排序集合完全一致。`verify` 逐字节比较父/子全文；固定相关 caller/依赖与全部历史规格/总账摘要；`git diff --check` 对两个产品路径 exit 0。

| 需求 | 必需检查 | 证据 |
|---|---|---|
| FR001/002/006、SC002/004 | 原文/数据入口/caller、基线和逐Task提交 | manifest、verify、acceptance |
| FR003/004、SC001 | 同组13项前后（12 passed / 1 ignored） | before/after独占日志 |
| FR005、SC003 | env、sandbox、临时目录 | 原始argv/profile/退出状态 |

## Review Focus

1. 默认方向 `"forward"`、limit `50` 与 `to_lowercase() != "backward"` 判定必须原文保留。
2. 历史窗口跳过、`metadata.is_file()` 文件存在性检查与 `checked_count` 错误 JSON 必须逐字保留。
3. `get_frame_metadata` 必须先调用 `require_frame_history_access`；404/500 分支顺序与字段不变。
4. 父级七名字 `pub use meta::{...}` 必须存在，否则 `server.rs` 与 `ocr.rs` 的 `super::` 导入失败；子模块不得新增 `pub(crate)`/`pub(super)`/`#[cfg(test)]`。
5. 父级 import 收缩后 `serve_file` 仍能编译：`File`/`ReaderStream`/`Body`/`Response` 必须保留；`Utc` 保留给权限 helper；子模块用 `super::require_frame_history_access`。

`evidence/investigation.md` 记录静态职责与边界；本片没有新实体或生命周期，不生成 data-model/contracts。不存在 extensions 配置，无前后 hooks。