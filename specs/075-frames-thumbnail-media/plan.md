# Plan: 帧预览与缩略图职责归位

**Feature**: `specs/075-frames-thumbnail-media/`
**Baseline**: `d33fe4278123d175f1ae80d818ede6adc3cf2725`
**Candidate**: C174 局部切片

## Technical Context

- 语言/目标：Rust 2021，workspace crate `screenpipe-engine` 的库单测。
- 测试入口：`cargo test --offline --locked -p screenpipe-engine --lib routes::frames -- --test-threads=1`。该过滤命中 13 项声明：父 `ocr_tests` 2 项 + 子 `thumbnail_tests` 11 项，其中 1 项 ignored benchmark。
- 工具链：stable rustc/cargo 1.98（`$HOME/.rustup/toolchains/stable-aarch64-apple-darwin/bin`），`CARGO_NET_OFFLINE=true`，共享既有 target `.claude/worktrees/feature+atomic-text-writer/target`，`ORT_LIB_PATH` 指本机 ONNX Runtime 缓存。
- 隔离：Seatbelt `deny network*`，仅放行本地 sccache 端口 `localhost:4229`；真实 HOME 只读白名单（toolchain/cargo 注册表/本 worktree/target/ORT），写入只允许本 worktree 与 target；Keychains 拒绝。临时 HOME/TMPDIR/data 固定为 `/tmp/screenpipe-075-sandbox`，每次运行前清空。
- 不下载、不安装、不启动 App/engine 服务、不读写真实录制/凭据；ignored benchmark 不运行。

## Investigation Summary

详见 [evidence/investigation.md](evidence/investigation.md)。结论：

- 生产簇在 `frames.rs` 106-921 行连续，测试簇 `thumbnail_tests` 在 2155-2563 行连续到文件尾；父 `ocr_tests` 位于 2035-2153 行，保持不动。
- 外部 caller 只有 `server.rs`：导入 3 个 handler 与 `FrameThumbnailCache`，在 `AppState` 保存缓存并注册 3 条路由。
- `FrameDataQuery` 夹在簇内、被父 `get_frame_data` 使用；随簇迁移并由父模块 `pub use` 是零重复定义的最小切法。
- deletion test 成立：删除该簇会把缓存/采样/Range/生成/响应复杂度散回多个 handler，而不是消失。

## Design

### Files

| 路径 | 变化 |
|---|---|
| `crates/screenpipe-engine/src/routes/frames.rs` | 删除预览/缩略图/媒体生产簇与 `thumbnail_tests`；import 收窄；新增 `mod frame_media;` 与 10 项 `pub use`；保留权限 helper、`get_frame_data`、其他 handler 与 `ocr_tests` |
| `crates/screenpipe-engine/src/routes/frames/frame_media.rs` | 新增私有子模块；原文迁入生产簇、`thumbnail_tests`（11 项，含 1 ignored）与本文件 header/import；两处 serde 路径改为 `super::super::time::…` |

### Seam and interface

父子模块接口只有既有公共项，无新增可见性：

| 项 | 迁移后可见性 | 用途 |
|---|---|---|
| `get_frame_preview_samples` | `pub`（父模块 `pub use`） | `/frames/preview-samples` |
| `get_frame_preview_media` | `pub`（父模块 `pub use`） | `/frames/:frame_id/media` |
| `get_frame_thumbnail` | `pub`（父模块 `pub use`） | `/frames/:frame_id/thumbnail` |
| `FrameThumbnailCache` | `pub`（父模块 `pub use`） | `AppState` 缓存字段 |
| `FrameThumbnailQuery` | `pub`（父模块 `pub use`） | 缩略图查询 |
| `FrameDataQuery` | `pub`（父模块 `pub use`） | 父 `get_frame_data` 查询 |
| `FramePreviewSamplesQuery` / `FramePreviewSample` / `FramePreviewSamplesResponse` / `FramePreviewSource` | `pub`（父模块 `pub use`） | 预览查询/响应 |

私有 helper/常量/缓存键/候选类型留在子模块；父模块仅通过 `super::` 暴露 `history_forbidden`、`require_frame_history_access`、`require_image_release` 给子模块使用。

### Import changes

父模块删除只被迁移簇使用的导入：`Bytes`、`HeaderMap`、`header`（模块）、`JpegEncoder`、`DynamicImage`、`GenericImageView`、`LruCache`、`DefaultHasher`、`Hash`、`Hasher`、`NonZeroUsize`、`Weak`、`UNIX_EPOCH`、`AsyncReadExt`、`AsyncSeekExt`。保留 `Body`、`Path`/`Query`/`State`、`StatusCode`、`JsonResponse`/`Response`、`oasgen`/`OaSchema`、`DateTime`/`Utc`、`OcrTextBlock`/`TextPosition`、`Deserialize`/`Serialize`、`json`/`Value`、`AtomicUsize`/`Ordering`、`Arc`、`Duration`/`Instant`、`File`、`ReaderStream`、`debug`/`error`、`AppState`、`extract_frame_from_video`、`timeout`。

子模块完整导入被迁正文/测试需要的一切，包括 trait `GenericImageView`、`AsyncReadExt`、`AsyncSeekExt`、`Hasher`，以及 `super::{history_forbidden, require_frame_history_access, require_image_release}`。

### Inline source adjustment

`FramePreviewSamplesQuery` 内两处：

```text
#[serde(deserialize_with = "super::time::deserialize_flexible_datetime")]
```

改为：

```text
#[serde(deserialize_with = "super::super::time::deserialize_flexible_datetime")]
```

其余正文不格式化、不重写，保持逐字节移动。

### Verification strategy

runner `scripts/checks.py`：

1. `self-check`：从基线推导父/子目标并验证可逆；13 项声明（2 父 + 11 子）、1 项 ignored 且名称为 benchmark；伪造输出（错名、重复、0 ignored、多 ignored、错计数、FAILED）必须被拒绝。
2. `preflight`：基线上跑过滤命令，断言 13 声明 / 12 passed / 1 ignored / 0 failed。
3. `freeze`：只创建一次 `manifest.json`/`names.json`，保存完整父/子全文、前后 13 全名、ignored 名单、固定文件哈希与 runner/preflight 哈希。
4. `before`：基线上再跑同合同，审计日志。
5. `write`：只从 manifest 写出父/子全文；`verify`：逐字节、固定文件、diff 范围、`-uall` status。
6. `after`：迁移后跑同合同（11 项多 `frame_media::` 前缀，仍恰 1 ignored）；审计日志。

T001 与 T002 各成功后立即独立 commit；随后本地 `--no-ff` 集成、核对双父/tree/merge-tree/精确路径与主 checkout WIP，移除 worktree、保留分支，再独立登记总账。C174 顶层 `investigation` 只深查本簇，其余 `get_frame_data`/`get_frame_text_data`/`get_frame_metadata`/`get_frame_context`/`get_next_valid_frame`/`run_frame_ocr`/`ocr_tests` 未审，保持 pending，不提升完整候选或关闭 039。

## Constitution Check

- 录制写入、SQLite 单 writer、权限/隐私合同均不触碰；本片只移动路由内纯读/响应代码。
- 不新增依赖、不绕过授权、不改 caller/启动路径。
- 测试隔离沿用既有 sandbox profile；不访问真实服务/录制/凭据/App。