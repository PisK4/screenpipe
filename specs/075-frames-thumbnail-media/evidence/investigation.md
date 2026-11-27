# 075 调查证据：帧预览与缩略图职责

日期：2026-11-27。调查基线：本地 `Master-2@d33fe4278123d175f1ae80d818ede6adc3cf2725`（C174 候选文件 blob `1269fe3c3171a694bffcbddd7f681fc7c5e57b92`，2563 行）。只读源码、Git 与静态测试清单；未启动真实 App/engine 服务。

## 文件职责

`crates/screenpipe-engine/src/routes/frames.rs` 是帧读取路由的组合点，混有以下互不共享 helper 的职责：

1. 访问控制 helper（`history_forbidden`、`require_frame_history_access`、`require_image_release`），45-103 行。
2. **预览/缩略图/媒体簇**（本次切片），106-921 行。
3. `get_frame_data`（923 行起）与其余帧 handler（frame/text/metadata/context/next-valid/OCR 等），922-2031 行。
4. `extract_hq_frame` 再导出（2032 行）。
5. `ocr_tests`（2035-2153 行，2 项）。
6. `thumbnail_tests`（2155-2563 行，11 项，其中 1 项 ignored benchmark）。

## 本切片的生产范围

连续区域 106-921 行，按顺序包括：

- 缩略图常量（`DEFAULT_THUMBNAIL_WIDTH/QUALITY`、`MIN/MAX_*`、预览采样上限与 `MAX_PREVIEW_RANGE`）。
- `ThumbnailFormat`、`ThumbnailCacheKey`、`CachedThumbnail`、`FrameThumbnailCache`（LRU/字节上限/TTL/single-flight 锁）。
- `FrameThumbnailQuery`、`FrameDataQuery`、`FramePreviewSamplesQuery`、`FramePreviewSample`、`FramePreviewSource`、`FramePreviewSamplesResponse`。
- 预览采样/域名/默认值/校验 helper：`default_preview_sample_limit`、`normalize_browser_domain`、`browser_url_matches_domain`、`evenly_sample_preview_frames`、`first_preview_frame_per_bucket`、`preview_bad_request`、`validate_frame_preview_query`。
- `get_frame_preview_samples`（383-454 行）。
- `parse_single_byte_range`（455-478 行）、`get_frame_preview_media`（479-586 行）。
- `default_frame_fallback`、`default_thumbnail_width/quality`、`FrameSourceCandidate`、`ThumbnailResult`。
- `get_frame_thumbnail`（613-754 行）、`thumbnail_for_candidate`（755-835 行）、`generate_thumbnail`（836-869 行）、`resize_image_to_jpeg`（870-891 行）、`thumbnail_etag`（892-897 行）、`thumbnail_response`（898-921 行）。

测试范围 2155-2563 行：`thumbnail_tests` 11 项（10 项普通测试 + 1 项 `#[ignore = "manual real-data benchmark"]` 的 `benchmark_real_frame_thumbnail_workload`）。父 `ocr_tests` 2 项保持原位。当前 `routes::frames` 过滤集合共 13 项声明，实际运行 12 passed / 1 ignored。

## interface 与 caller

| 项 | 可见性（迁移前） | 使用者 |
|---|---|---|
| `get_frame_preview_samples` | `pub` | `server.rs` 路由注册 |
| `get_frame_preview_media` | `pub` | `server.rs` 路由注册 |
| `get_frame_thumbnail` | `pub` | `server.rs` 路由注册 |
| `FrameThumbnailCache` | `pub` | `server.rs` 导入、`AppState.frame_thumbnail_cache`、构造与 handler |
| `FrameThumbnailQuery` | `pub` | `get_frame_thumbnail` 查询 |
| `FrameDataQuery` | `pub` | 父 `get_frame_data`（926 行）查询 |
| `FramePreviewSamplesQuery` / `FramePreviewSample` / `FramePreviewSamplesResponse` / `FramePreviewSource` | `pub` | 预览 handler 与响应/schema |

全仓外部引用只有 `server.rs`：42-44 行导入 3 个 handler 与 `FrameThumbnailCache`；171 行 `AppState` 字段；659 行构造；756/759/762 行注册 3 条路由。`routes/mod.rs` 只声明 `pub mod frames;`。不存在其他 crate 对上述类型的引用。

父文件对簇的依赖只有 `get_frame_data` 的 `FrameDataQuery` 参数；权限 helper 反向被子模块使用。簇内无全局静态槽，缓存实例由 `AppState` 持有，测试构造独立实例。

## 迁移切法与接口

- 新私有 `routes/frames/frame_media.rs` 接收 106-921 行全文与 `thumbnail_tests` 全文。
- 父文件 `mod frame_media;` + `pub use frame_media::{get_frame_preview_media, get_frame_preview_samples, get_frame_thumbnail, FrameDataQuery, FramePreviewSample, FramePreviewSamplesQuery, FramePreviewSamplesResponse, FramePreviewSource, FrameThumbnailCache, FrameThumbnailQuery};`，保持全部既有公共路径。
- `FrameDataQuery` 与 `default_frame_fallback` 一起进入子模块，避免父/子各留一份默认函数。
- 子模块通过 `super::{history_forbidden, require_frame_history_access, require_image_release}` 使用父 helper。
- 唯一正文内联调整：`FramePreviewSamplesQuery` 的两处 `super::time::deserialize_flexible_datetime` 改为 `super::super::time::deserialize_flexible_datetime`（`routes::time` 是祖父模块）。
- 测试 `use super::*` 从父模块变为子模块；`thumbnail_tests` 仅引用簇内 helper/类型，`ocr_tests` 留在父模块。

## import 收窄

父文件可删除只被迁移簇使用的导入：`Bytes`、`HeaderMap`、`header`（模块）、`JpegEncoder`、`DynamicImage`、`GenericImageView`、`LruCache`、`DefaultHasher`、`Hash`、`Hasher`、`NonZeroUsize`、`Weak`、`UNIX_EPOCH`、`AsyncReadExt`、`AsyncSeekExt`。父文件仍使用 `Body`、`Path/Query/State`、`StatusCode`、`JsonResponse/Response`、`oasgen/OaSchema`、`DateTime/Utc`、`OcrTextBlock/TextPosition`、`Deserialize/Serialize`、`json/Value`、`AtomicUsize/Ordering`、`Arc`、`Duration/Instant`、`File`、`ReaderStream`、`debug/error`、`AppState`、`extract_frame_from_video`、`timeout`。父侧 `image::open` 使用完全限定路径，不依赖 `use image::…`；`.header(...)` 是响应构造方法，不依赖 `header` 模块。

子模块需要完整导入被迁正文/测试使用的类型与 trait，包括 `GenericImageView`（`dimensions()`）、`AsyncReadExt`（`take`）、`AsyncSeekExt`（`seek`）、`Hasher`（`finish`）。

## deletion test

删除该簇不会让复杂度消失：缓存上限/TTL/LRU/统计、预览采样与域名归一化、Range 解析、缩略图候选选择/生成/缩放/ETag/响应头会重新散入 3 个 handler 与父模块，并需要跨模块暴露私有 helper 与缓存键。把它们收进一个私有深 Module，接口仅为 3 个 handler + 1 个缓存类型 + 6 个查询/响应类型，测试可直接穿过同一接口，deletion test 成立。

## 风险与边界

- 11 项测试中 1 项是手动真实数据 benchmark，本片只迁移定义，不运行；接受标准必须允许恰 1 项 ignored 且只限该名字。
- 父模块 `get_frame_data` 继续使用 `FrameDataQuery`；若 re-export 或 serde 默认路径处理不当，会在编译期暴露。
- `#[oasgen]` handler 迁移后通过 re-export 注册；本片只用编译与 `routes::frames` 单测验证，未实际启动 router 请求 `/openapi.json`，列为未运行风险。
- 本片只深查该簇；C174 其余 handler/OCR 职责未审，顶层 investigation 保持 pending，不提升完整候选或关闭 039。