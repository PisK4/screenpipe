# 094 调查：权限 helper 与文件服务职责边界（C174 局部）

日期：2026-11-27。只依据本地源码与 Git，不读取真实录制、App 或凭据。

## 基线事实

- `Master-2@36337cec99dbdb770bdbf7b3a0d6b6df0afd94ab`（093 登记后）；`crates/screenpipe-engine/src/routes/frames.rs` 149 行，blob `eb7e5ea31e7fcb863d1e668e27ac47012e118fbc`，SHA256 `92afb88442d0975d2a3da479834f3b5e5427be2f7eb46fd2546a0d5b0d96e5e6`。
- 075/088/091/092/093 已把媒体、OCR、上下文、图片读取与非图片端点拆入五个私有子模块；本片处理父文件仅剩的生产代码。

## 本次边界

`frames.rs` 44–144 行（101 行，含块尾空行）连续块：

- `history_forbidden`：24 小时历史窗口错误 JSON（403 + `history_access_limited`）。
- `require_frame_history_access`：受限历史窗口下的时间戳查询与放行判定；数据库错误固定 500 JSON。
- `require_image_release`：隐私释放策略/就绪检查；未就绪返回 503 `privacy_pending`。
- `serve_file`（`pub(crate)`）：打开本地图片文件、`ReaderStream` 流式响应、7 天缓存头、404/500 错误映射。

## 调用方与保留项

| 调用点 | 用法 | 迁移后解析 |
|---|---|---|
| `routes/frames/frame_media.rs` | `use super::{history_forbidden, require_frame_history_access, require_image_release}` | 父级私有 `use access::{...}` |
| `routes/frames/ocr.rs` | `use super::{require_frame_history_access, require_image_release, ...}` | 同上 |
| `routes/frames/context.rs`、`meta.rs` | `use super::require_frame_history_access` | 同上 |
| `routes/frames/data.rs` | `use super::{require_frame_history_access, require_image_release, serve_file, FrameDataQuery}` | 同上 |
| 其他 crate 路径 | 全仓无 `frames::serve_file` / `frames::require_*` / `frames::history_forbidden` 引用 | 无外部调用面 |

父级保留：五个 `mod` 与全部 `pub use`（含 `FrameContent` 与 `extract_hq_frame` 两条 re-export）。新增 `mod access;` 与四个名字的私有 `use`，使 `super::` 调用零修改。三个守卫在子模块内必须标 `pub(super)`（否则父级无法导入私有子项），有效可见范围仍是 frames 子树；`serve_file` 保持 `pub(crate)`。

## import 收缩（仅父级）

- 整块删除现有 import（axum `Body`/`StatusCode`/`JsonResponse`/`Response`、`chrono::Utc`、`serde_json::{json, Value}`、`Arc`、`tokio::fs::File`、`tokio_util::io::ReaderStream`、`tracing::error`、`crate::server::AppState`）。
- 子模块补齐上述 import；除四个名字外无其他 `use`。

## 同组验证

- `routes::frames::ocr::ocr_tests::*` 2 项 + `routes::frames::frame_media::thumbnail_tests::*` 11 项（1 ignored benchmark），共 13 项声明，12 项运行。权限/文件服务无专属测试；本片不新增测试，行为由编译、父子原文逐字节与五个子模块的 `super::` 解析证明。

## 边界结论

零交叉：块内仅依赖 `AppState` 与 axum/tokio/tracing；五个子模块对 helper 的引用全部经 `super::`，由父级私有 `use` 保持。迁移不改变历史窗口判定、隐私释放顺序、错误 JSON、HTTP 状态码、流式响应与缓存头。父文件迁移后只剩模块声明、私有 use 与 re-export，成为纯装配层。
