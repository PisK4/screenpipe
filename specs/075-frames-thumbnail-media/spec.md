# Feature Specification: 帧预览与缩略图职责归位

**Feature Branch**: `feature/refactor-075-frames-thumbnail-media`
**Created**: 2026-11-27
**Status**: Ready for implementation
**Baseline**: `d33fe4278123d175f1ae80d818ede6adc3cf2725`（本地 `Master-2`）
**Candidate**: C174 `crates/screenpipe-engine/src/routes/frames.rs`（局部切片）

## Context

`frames.rs` 同时承担帧访问权限、预览采样、视频字节区间服务、缩略图 LRU 缓存与生成、frame-data handler 和 OCR 测试。预览/缩略图/媒体簇是文件内一段连续、自包含的深 Module：对外只有 3 个 oasgen handler、1 个缓存类型和若干查询/响应类型，内部却固定了缓存上限/TTL、采样去重、Range 解析、缩略图尺寸与 ETag/响应头。把它原文迁入私有子模块，可以在不改行为、公共路径和调用方的前提下获得明确的可发现性与修改局部性。本规格只覆盖这一局部切片，不关闭 C174 完整候选或 039。

## User Scenarios & Testing

### User Story 1 - 维护者能在单一位置理解和修改帧预览/缩略图 (Priority: P1)

维护者调查 `/frames/:frame_id/thumbnail`、`/frames/preview-samples` 或 `/frames/:frame_id/media` 时，能在 `routes/frames/frame_media.rs` 找到缓存、采样、Range、生成与全部对应测试；`frames.rs` 仍保留权限 helper、`get_frame_data`、其他帧 handler 与 OCR 测试。用户看到的响应字节、状态码、ETag、Range 头和采样规则不变。

**Why this priority**: 缩略图缓存与预览采样是时间线高频路径，尺寸/缓存/采样边界曾由专门测试固定；把实现与 11 项测试放在同一私有模块是最小的结构收益。

**Independent Test**: 在基线源上冻结完整父/子目标与 `routes::frames` 的 13 项声明（12 项运行 + 1 项 ignored benchmark）；迁移后 `ocr_tests` 仍 2 项在父文件，`thumbnail_tests` 11 项在子模块，父/子逐字节等于冻结目标，固定文件无漂移。

**Acceptance Scenarios**:

1. **Given** 迁移后的工作区，**When** 运行 `cargo test -p screenpipe-engine --lib routes::frames`，**Then** 恰有 13 项声明，12 项通过、1 项 ignored（`benchmark_real_frame_thumbnail_workload`）、0 failed，迁移测试只改变模块路径。
2. **Given** 迁移后的父文件，**When** 阅读 `get_frame_data`，**Then** 它仍通过同一 `FrameDataQuery` 路径接收查询参数，权限检查、fallback 语义与响应不变。
3. **Given** 迁移后的子文件与父模块，**When** 检查可见性，**Then** 既有顶层 `pub` 项只通过父模块 `pub use` 保持原路径，不新增公共名、依赖、配置或 caller 改动。

### Edge Cases

- `thumbnail_tests` 中的 `benchmark_real_frame_thumbnail_workload` 是 `#[ignore = "manual real-data benchmark"]`。本片只迁移其定义与路径，不实际运行真实数据库/真实帧基准；运行时恰允许这一项 ignored，其余 0 ignored。
- `FrameDataQuery` 位于簇内但被父文件的 `get_frame_data` 使用；它随簇迁入子模块，并由父模块 `pub use` 保持 `routes::frames::FrameDataQuery` 路径，不把 `default_frame_fallback` 拆成两份。
- `FramePreviewSamplesQuery` 的两处 serde 路径 `super::time::deserialize_flexible_datetime` 在子模块中需改为 `super::super::time::…`；这是本片唯一的源码内联调整。
- `thumbnail_tests` 的 `use super::*` 含义从 `frames` 变为 `frame_media`；测试引用的簇内私有 helper/类型随之解析，父级 `ocr_tests` 不受影响。
- Windows/Linux 分支：本簇不含 `cfg(target_os)` 分支，13 项声明全平台可编译；本片只在 macOS 实跑。

## Requirements

### Functional Requirements

- **FR-001**: 将 `frames.rs` 中连续的预览/缩略图/媒体生产簇（106-921 行）原文迁入新建私有 `crates/screenpipe-engine/src/routes/frames/frame_media.rs`：缩略图常量、`ThumbnailFormat`/`ThumbnailCacheKey`/`CachedThumbnail`/`FrameThumbnailCache`、`FrameThumbnailQuery`/`FrameDataQuery`、预览查询/样本/响应类型、采样与域名 helper、两个预览 handler、`parse_single_byte_range` 与媒体 handler、缩略图 candidate/generation/resize/etag/response helper 与 handler。
- **FR-002**: 父文件只新增 `mod frame_media;` 与 `pub use frame_media::{…}`，覆盖迁出的 10 个既有顶层 `pub` 项；`get_frame_data`、权限 helper、其余帧 handler、`extract_hq_frame` 再导出与 `ocr_tests` 保持原位。
- **FR-003**: 保持行为与公共路径：handler 路由、状态码、响应头、ETag、Range 解析、缓存上限/TTL/统计、采样顺序与去重、缩略图尺寸/质量/不放大、serde 字段与默认值均不变；除 FR-001 的两处 `super::super::time` 路径外不修改正文。
- **FR-004**: 11 项 `thumbnail_tests` 整簇迁入子模块并保持同名断言与结果（其中 1 项 ignored benchmark）；父文件 `ocr_tests` 2 项保持原位。迁移前后 `routes::frames` 过滤集合均为 13 项声明，运行结果均为 12 passed / 1 ignored / 0 failed，无重复名。
- **FR-005**: 不修改 `server.rs`、`routes/mod.rs`、`video_utils.rs`、`video.rs`、Cargo 依赖/feature、TS 绑定、OpenAPI 路径或任何 caller；公共引用继续通过 `routes::frames::…` 解析。
- **FR-006**: 创建可复跑 runner：从基线生成并冻结完整父/子目标、13 项前后全名、ignored 名单与固定文件哈希；迁移后逐字节验证目标，并审计测试日志（恰 1 项 ignored 且仅限 benchmark）。

## Success Criteria

- **SC-001**: 迁移后 `cargo test --offline --locked -p screenpipe-engine --lib routes::frames -- --test-threads=1` 输出 13 项声明、12 passed、1 ignored、0 failed；前后短名集合一致，仅 11 项多出 `frame_media::`。
- **SC-002**: 父/子文件逐字节等于冻结目标；父文件不再包含冻结的簇内定义，子文件包含全部迁出正文与测试。
- **SC-003**: 固定文件集合（engine 源码/测试/Cargo 与旧 specs 证据）无漂移；产品 diff 仅父/子两路径，`git diff --check` 通过。
- **SC-004**: 本片独立 commit、`--no-ff` 集成与总账登记完整；C174 顶层状态不提升，039 不关闭。

## Key Entities

- **父模块**：`crates/screenpipe-engine/src/routes/frames.rs`，保留权限/`get_frame_data`/其他 handler/`ocr_tests`。
- **子模块**：`crates/screenpipe-engine/src/routes/frames/frame_media.rs`，私有，拥有预览/缩略图/媒体簇与 `thumbnail_tests`。
- **冻结合同**：完整父/子目标、13 项测试全名、`benchmark_real_frame_thumbnail_workload` ignored 例外、固定文件哈希。