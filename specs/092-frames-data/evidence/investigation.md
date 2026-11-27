# 092 调查：帧数据读取职责边界（C174 局部）

日期：2026-11-27。只依据本地源码与 Git，不读取真实录制、App 或凭据。

## 基线事实

- `Master-2@29328ef0fa4aad19166f7cf3177e7445f9e124f7`（091 登记后）；`crates/screenpipe-engine/src/routes/frames.rs` 629 行，blob `fe10fe9dde974c0c51e48f39eaeda13b59385630`，SHA256 `88c333ba46334ae7a68f6633ac2f41fffc9636d87eab0be1d9a7ddb4afddd1d6`。
- 075/088/091 已分别迁出预览/缩略图/媒体、按需 OCR、帧上下文到私有子模块；本片沿用同一布局，不触碰三个既有子模块。

## 本次边界

`frames.rs` 111–445 行（335 行，含块尾空行）连续块：

- `get_frame_data`（`#[oasgen] pub async fn`，帧图片读取：缓存命中、5 秒超时、隐私释放检查、按 chunk 提取、nearest fallback、错误 JSON）。
- `try_extract_and_serve_frame`（私有：提取 semaphore、jpeg quality、ffmpeg 抽帧、写回缓存、`serve_file`）。
- `try_nearest_frame`（私有：先 backward 后 forward、3 候选、snapshot/legacy 分支、文件大小预检）。
- 两者只被 `get_frame_data` 调用；全仓无其他 caller。

## 调用方与保留项

| 调用点 | 用法 | 需要父级保留的出口 |
|---|---|---|
| `crates/screenpipe-engine/src/server.rs:42` | `use ... routes::frames::{get_frame_data, ...}` | `get_frame_data` |
| `crates/screenpipe-engine/src/server.rs:761` | `.get("/frames/:frame_id", get_frame_data)` | `get_frame_data` |

父级保留并继续提供：

- 权限/隐私 helper `history_forbidden`、`require_frame_history_access`、`require_image_release`（私有；子模块 `use super::`）。
- `serve_file`（`pub(crate)`，818 段仍在父；数据副本经 `super::serve_file` 调用）。
- `NextValidFrameQuery`/`NextValidFrameResponse`/`get_next_valid_frame`、`get_frame_metadata`、`FrameTextResponse`/`FrameTextQuery`（`ocr.rs` 依赖父 `FrameTextResponse`）、两条 re-export。
- `frame_media::FrameDataQuery` 已由父 `pub use`；子模块用 `super::FrameDataQuery`。

## import 收缩（仅父级）

- `use std::{ sync::Arc, time::{Duration, Instant} };` → `use std::sync::Arc;`（`Duration`/`Instant` 只用于迁出块）。
- 删除 `use tokio::time::timeout;`（只用于 `get_frame_data`）。
- `use tracing::{debug, error};` → `use tracing::error;`（父剩余仅 `error!`）。
- `use crate::{server::AppState, video_utils::extract_frame_from_video};` 与相邻 `use tokio::time::timeout;` 合并收缩为 `use crate::server::AppState;`。
- `tokio::fs::File`、`tokio_util::io::ReaderStream`、`axum::body::Body`、`response::Response` 保留给父 `serve_file`。

## 同组验证

- `routes::frames::ocr::ocr_tests::*` 2 项 + `routes::frames::frame_media::thumbnail_tests::*` 11 项（1 ignored benchmark），共 13 项声明，12 项运行。数据簇无专属测试；本片不新增测试，行为由编译、父子原文逐字节与 `server.rs` 路由导入解析证明。

## 边界结论

零交叉：块内仅依赖父权限 helper 与 `serve_file`（均保留）、`frame_media::FrameDataQuery`（父已 re-export）、crate 的 video/video_utils 辅助；块内 `try_*` 无外部 caller。迁移不改变查询参数、缓存 TTL、超时、semaphore、ffmpeg 质量、nearest 搜索顺序或错误文案。