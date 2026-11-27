# 088 调查：C174 按需帧 OCR 局部职责

日期：2026-11-27。基线 `a3d5c17a8287a553c4ba8e0baa633963b1e7a3ca`。只做静态源码/caller 核对，未运行 Cargo 或测试。

## 当前形态

`crates/screenpipe-engine/src/routes/frames.rs` 共 1335 行，blob `1bc46a2473bc5b436f76596f92f1b7ee98b31382`。075 已把预览/缩略图/媒体簇与 11 项测试迁入私有 `frames/frame_media.rs`（blob `610907a113b8520c52beb023f3b906ef80baf6a9`）；父级保留帧 handler、权限 helper、共享响应类型与按需 OCR。

OCR 簇边界：

| 范围 | 内容 |
|---|---|
| 818–826 | `FrameOcrQuery` 文档、struct 与 `persist` 字段 |
| 827–937 | `get_frame_text_data`：OCR 位置、链接节点合并、a11y 过滤/全量回退 |
| 939–972 | `ON_DEMAND_OCR_INFLIGHT` 文档、静态计数与 `OcrInflightGuard` |
| 974–1145 | `run_frame_ocr`：缓存检查、OCR 信号量、快照/视频帧、平台分支 |
| 1147–1174 | `persist_on_demand_ocr` |

`1175–1215` 是 `serve_file` 与两个 `pub use`，`1217–1335` 是 `#[cfg(test)] mod ocr_tests`（2 项）。本片迁 818–1174（357 行，含尾空行）与 1217–1335（119 行）；`serve_file`、两个 `pub use` 留父。

## Caller 与共享依赖

- `server.rs:43-44` 从 `routes::frames` 导入 `get_frame_text_data`、`run_frame_ocr`；路由注册在 763–766（GET/POST `/frames/:id/text` 与 `/ocr`）。父级 `pub use ocr::{get_frame_text_data, run_frame_ocr, FrameOcrQuery};` 保持路径，`server.rs` 零改动。
- `FrameTextResponse`、`FrameTextQuery` 留父：前者由两个 OCR handler 返回，后者由 `get_frame_text_data` 使用；子模块 `use super::...` 引用。`FrameOcrQuery` 只服务 `run_frame_ocr`，随 handler 迁子并由父级 re-export。
- 子模块通过 `use super::{require_frame_history_access, require_image_release};` 使用父级私有权限 helper。
- 父级 import 收缩：`OcrTextBlock` 只用于 OCR 生产与两项测试；`AtomicUsize`/`Ordering` 只用于 inflight。迁出后父级删除二者；`TextPosition`、`Arc`、`Duration`、`Instant`、`debug/error`、`extract_frame_from_video` 仍由父级其他 handler 使用，保留。
- 子模块 import：axum handler extractor、oasgen、`OcrTextBlock`/`TextPosition`、`Deserialize`、`json/Value`、原子计数/`Arc`、`tracing`、`AppState`、`extract_frame_from_video`。

## 测试与可见性

- `routes::frames::` 共 13 项声明：父 `ocr_tests` 2 项（迁子，全名增加 `ocr::` 前缀）+ `frame_media::thumbnail_tests` 11 项（含 1 项 `#[ignore]` benchmark，全名不变）。12 项可运行、1 项 ignored。
- 父级 re-export 三个名字；子模块内两个 handler 与 `FrameOcrQuery` 保持 `pub`，`OcrInflightGuard`、静态计数、`persist_on_demand_ocr` 保持私有。零新增顶层 `pub`、零 `pub(crate)`。
- 两项 OCR 测试只使用内存 SQLite 与合成数据，`persist=false` 验证 canonical 文本/搜索索引不被改写，`persist=true` 验证写入；无需网络或真实录制。

## 风险与未验证

- 未运行编译或测试；import 收缩、子模块 `use super::*` 与 13 项名单需在 runner selfcheck/演练中实测。
- 未执行真实 OCR、ffmpeg 抽帧、真实快照/视频帧、Windows/非 macOS 分支；只在 macOS 合成测试范围内成立。
- 未覆盖真实 `/frames` HTTP/OpenAPI、App native、负载或完整隐私链；不关闭 C174、075 或 039。