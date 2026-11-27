# 091 调查：帧上下文职责边界（C174 局部）

日期：2026-11-27。只依据本地源码与 Git，不读取真实录制、App 或凭据。

## 基线事实

- `Master-2@0fb676fd20ccb5ea027058e04ee837d7f0198ec9`；`crates/screenpipe-engine/src/routes/frames.rs` 858 行，blob `5731f8fa6cbcd1f3a7db428ac9906a175c61a1512bebb7e973a6f6c94dfecc08`（088 集成后未再改动）。
- 088 已把帧 OCR（生产块与 `ocr_tests`）迁入私有 `routes/frames/ocr.rs`；frame media 与 thumbnail 测试在 `routes/frames/frame_media.rs`。本片不触碰两者。

## 剩余职责与本次边界

`frames.rs` 剩余：权限/隐私 helper（40–103）、`get_frame_data`（105–349）、`try_extract_and_serve_frame`/`try_nearest_frame`（351–439）、`get_next_valid_frame`（441–473）、`get_frame_metadata`（531–566）、帧上下文档（568–802）、`FrameTextResponse`/`FrameTextQuery`（803–816）、`serve_file`（818–852）、两条 re-export（854–858）。

本次只迁连续块 568–802（235 行，含块尾空行）：

- `AccessibilityNodeBounds`、`AccessibilityNode`、`FrameContextResponse`、`FrameContextQuery` 四个 `pub` 类型（含原有英文注释与 serde/OaSchema derive）。
- `get_frame_context`（accessibility 优先、OCR 回退，`#[oasgen]`）。
- 私有纯辅助 `extract_url_from_text`、`extract_urls_regex`（仅被该 handler 使用）。

## 调用方

| 调用点 | 用法 | 需要父级保留的出口 |
|---|---|---|
| `crates/screenpipe-engine/src/server.rs:42` | `use ... routes::frames::{get_frame_context, ...}` | `get_frame_context` |
| `crates/screenpipe-engine/src/server.rs:767` | `.get("/frames/:frame_id/context", get_frame_context)` | `get_frame_context` |
| `crates/screenpipe-engine/src/routes/workflows.rs:275` | `super::frames::get_frame_context(...)` | `get_frame_context` |
| `crates/screenpipe-engine/src/routes/workflows.rs:278` | `super::frames::FrameContextQuery { ... }` | `FrameContextQuery` |

`FrameContextResponse`、`AccessibilityNode`、`AccessibilityNodeBounds` crate 内无外部使用，但原为 `pub`，为保持公共面一致仍由父级 `pub use` 原样暴露。全仓 grep 未发现其他引用；a11y crate 中同名 `AccessibilityNode` 是不同 crate 的独立类型，与本片无关。

## 同组验证

- `routes::frames::ocr::ocr_tests::*` 2 项（088 迁入）。
- `routes::frames::frame_media::thumbnail_tests::*` 11 项，其中 `benchmark_real_frame_thumbnail_workload` 为 ignored。
- 合计 13 项声明、12 项实际运行、1 项 ignored。帧上下文没有专属测试，本片不新增测试（纯机械移动），行为由编译期类型检查、父子原文逐字节与调用方解析保证，风险在 acceptance 登记。

## 边界结论

零交叉：context 块不引用 `get_frame_data`/权限 helper 之外的父级私有项（仅 `require_frame_history_access`）；除 handler 自身与两个 URL helper 外无父内调用者。子模块可用 `use super::require_frame_history_access;` 访问父私有函数。块前后不再拆分，不夹带 `FrameTextResponse`/`serve_file`/帧数据职责。