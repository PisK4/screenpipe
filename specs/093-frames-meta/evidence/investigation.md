# 093 调查：非图片帧端点职责边界（C174 局部）

日期：2026-11-27。只依据本地源码与 Git，不读取真实录制、App 或凭据。

## 基线事实

- `Master-2@fdd98163598ebec3daca98b91fa546d3e6127df9`（092 登记后）；`crates/screenpipe-engine/src/routes/frames.rs` 292 行，blob `385eb5b9ab692387b7402dbcb89c314978421cef`，SHA256 `7afc7f6582d9fe7c27cac5f029f0679aae9b6eaac5ab70a237fa1b6039a464aa`。
- 075/088/091/092 已把媒体、OCR、上下文、图片读取拆入私有子模块；本片沿同一布局，不触碰四个既有子模块。

## 本次边界

`frames.rs` 109–251 行（143 行，含块尾空行）连续块：

- `NextValidFrameQuery`、`NextValidFrameResponse`、`get_next_valid_frame`（向后/向前跳过无效帧，文件存在性检查）。
- `FrameMetadataResponse`、`get_frame_metadata`（deep link 用时间戳）。
- `FrameTextResponse`、`FrameTextQuery`（OCR 端点响应/查询类型；实际 handler `get_frame_text_data` 在 `ocr.rs`）。
- 私有 `default_direction`、`default_frame_check_limit`。

## 调用方与保留项

| 调用点 | 用法 | 需要父级保留的出口 |
|---|---|---|
| `crates/screenpipe-engine/src/server.rs` | 导入并注册 `get_frame_metadata`、`get_next_valid_frame` | 两个 handler |
| `crates/screenpipe-engine/src/routes/frames/ocr.rs` | `use super::{..., FrameTextResponse, FrameTextQuery}` | 两个文本类型 |

父级保留并继续提供：

- 权限/隐私 helper `history_forbidden`、`require_frame_history_access`、`require_image_release`（私有；meta 子模块 `use super::require_frame_history_access`）。
- `serve_file`（`pub(crate)`；data 子模块经 `super::serve_file` 使用）。
- 两条 re-export 与四个既有子模块。
- `frame_media`/`ocr`/`context`/`data` 的 `pub use` 不变。

## import 收缩（仅父级）

- axum 块收缩：删除 `extract::{Path, Query, State}`（父无 handler），保留 `body::Body`、`http::StatusCode`、`response::{Json as JsonResponse, Response}`。
- 删除 `use oasgen::{oasgen, OaSchema};\n\n`（父无 derive/属性）。
- `use chrono::{DateTime, Utc};` → `use chrono::Utc;`（权限 helper 仍用 `Utc::now()`）。
- 删除 `use screenpipe_db::TextPosition;\n\n`。
- 删除 `use serde::{Deserialize, Serialize};`。
- `serde_json::{json, Value}`、`Arc`、`File`、`ReaderStream`、`tracing::error` 保留。

## 同组验证

- `routes::frames::ocr::ocr_tests::*` 2 项 + `routes::frames::frame_media::thumbnail_tests::*` 11 项（1 ignored benchmark），共 13 项声明，12 项运行。非图片端点无专属测试；本片不新增测试，行为由编译、父子原文逐字节与 `server.rs`/`ocr.rs` 解析证明。

## 边界结论

零交叉：块内仅依赖父权限 helper 与 `AppState`；`FrameTextResponse`/`FrameTextQuery` 迁出后父级 `pub use` 继续供 `ocr.rs` 的 `super::` 引用。迁移不改变默认方向/limit、历史窗口跳过、错误 JSON、类型字段或 serde 属性。