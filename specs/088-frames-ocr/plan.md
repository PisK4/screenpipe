# Implementation Plan: 帧 OCR 职责归位

**Branch**: `feature/refactor-088-frames-ocr` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)
**Input**: `specs/088-frames-ocr/spec.md`
**代码基线**: `a3d5c17a8287a553c4ba8e0baa633963b1e7a3ca`

## Summary

075 已把预览/缩略图/媒体簇拆入私有 `frame_media`；本片把剩余的按需帧 OCR 连同一个测试模块迁入私有 `frames/ocr.rs`。父级保留共享响应类型、权限 helper、`serve_file` 与路由 re-export。13 项声明测试中 2 项 OCR 测试只增加 `ocr::` 前缀；11 项媒体测试与 1 项 ignored benchmark 全名不变。目标是 OCR 协议知识与验证的 Locality；不声称公共 Interface 缩小或 Depth 增长。

## Technical Context

- Rust stable 1.98，workspace `crates/*` 包含 `screenpipe-engine`；既有 axum/oasgen/serde/tokio/sqlx，无新增依赖。
- 公共 handler 路径由父级 `pub use ocr::{get_frame_text_data, run_frame_ocr, FrameOcrQuery};` 保持；`server.rs` 的 GET/POST `/frames/:id/text`/`/ocr` 零改动。
- 父级保留 `FrameTextResponse`、`FrameTextQuery`、`require_frame_history_access`、`require_image_release`、`serve_file` 与 `pub use frame_media::{...}`；子模块通过 `use super::{...}` 使用。
- 父级 import 收缩：删除 `OcrTextBlock`（只随 OCR 簇离开）与 `std::sync::atomic::{AtomicUsize, Ordering}`；`TextPosition`、`Arc`、`Duration`、`Instant` 等继续留父。
- 子级 import：axum handler extractor、oasgen、`OcrTextBlock`/`TextPosition`、`Deserialize`、`json/Value`、原子计数/`Arc`、`tracing`、`AppState`、`extract_frame_from_video`，以及 `super` 的两权限 helper 与两个响应/查询类型。
- 数据/配置/部署无迁移；测试只用内存 SQLite 与合成数据，不读取真实 DB/凭据。
- 普通 crate 使用 Cargo，不触发 App native。既有 target 为相邻 `feature+atomic-text-writer/target`，ORT 缓存为本机已核路径；offline/locked，不下载。
- 既有 OCR 信号量、inflight 计数、平台分支与持久化开关原样保留；不新增超时、重试或性能声明。

## Constitution Check

| 检查 | 设计前/后核对 |
|---|---|
| 范围与授权 | 039 的 C174 OCR 局部，非整个帧路由重写；不提升整候选 |
| 复用与兼容 | 机械迁移现有函数与测试；无 wrapper、新 public export、依赖或数据迁移 |
| 隐私/录制/单 writer | 不接触真实数据；测试用内存 SQLite；调用方保护字节不变 |
| 窄 eval 与平台 | 同组 `routes::frames::` 13 项声明前后测试（12 passed / 1 ignored）；macOS 合成，不外推 native/Windows |
| 证据 | 冻结 manifest、独占日志、逐 Task commit；失败原样留存 |

## Project Structure

| 路径 | 操作与责任 |
|---|---|
| `crates/screenpipe-engine/src/routes/frames.rs` | T002 移除 OCR 生产块（818–1174 行）与 `ocr_tests`（1217–1335 行），收缩两条 import，新增私有 `mod ocr;` 与三名字 `pub use`；保留共享类型、helper、`serve_file`、frame_media |
| `crates/screenpipe-engine/src/routes/frames/ocr.rs` | 新建私有子模块；OCR 生产块与测试块整段迁入，补文件头/import |
| `specs/088-frames-ocr/scripts/checks.py` | 原文/固定 caller/13 项名单/隔离执行，独占日志，失败不覆盖 |
| 本规格目录 | spec/plan/tasks/quickstart/acceptance/checklist/evidence 及冻结 manifest、日志 |
| `docs/refactoring/queue.json`、`README.md`、`HANDOFF.md` | 集成后仅登记 C174 本局部状态，整候选不提升 |

## Implementation & Dependencies

T001（生产零改动）：在 `specs/088-frames-ocr/scripts/checks.py` 实现 `selfcheck`/`rehearse`/`freeze`/`write`/`before`/`after`/`verify`。runner 从基线读取父文件与 `frame_media.rs`，解析 `ocr_tests` 2 项与 `thumbnail_tests` 11 项，冻结 before/after 全名；`expected()` 以原文切分、两条 import 收缩、固定头/import 与 wiring 生成父子全文，并做可逆性断言。冻结前先静态 self-check，再在不留证据的 rehearsal 中写入父子、跑同 after 合同并恢复基线。`freeze` 只在演练通过后运行一次；随后 `preflight-01.log` 与正式 `before.log` 各跑 13 项声明（12 passed / 1 ignored），通过后立即单独 commit。

T002：只运行 runner 的 `write`，从 manifest 机械写入父/子目标；再跑 `after.log` 与 `verify`，断言完整父子逐字节相等、13 项同组名单（2 项 moved 仅增加 `ocr::` 前缀）、`frame_media.rs`/caller/依赖/历史证据未变。通过后立即单独 commit。合并与总控登记另记提交，不在代码提交中伪填 merge SHA。

## Migration & Recovery

无运行状态、用户数据或公开导入迁移。迁移失败停留独立分支；不 reset/重写提交、不清用户目录、不接受降低沙箱约束。新源码保留项目 header；既有英文注释原样迁移，不翻译。T001 和 T002 完成后立即各自 commit。

## Validation Plan

从本 worktree 执行：

```sh
python3 -I specs/088-frames-ocr/scripts/checks.py selfcheck
python3 -I specs/088-frames-ocr/scripts/checks.py rehearse
python3 -I specs/088-frames-ocr/scripts/checks.py freeze
python3 -I specs/088-frames-ocr/scripts/checks.py before specs/088-frames-ocr/evidence/preflight-01.log
python3 -I specs/088-frames-ocr/scripts/checks.py before specs/088-frames-ocr/evidence/before.log
python3 -I specs/088-frames-ocr/scripts/checks.py write
python3 -I specs/088-frames-ocr/scripts/checks.py after specs/088-frames-ocr/evidence/after.log
python3 -I specs/088-frames-ocr/scripts/checks.py verify
```

runner 内：`cargo test --offline --locked -p screenpipe-engine --lib routes::frames:: -- --test-threads=1`，在 Seatbelt 中禁全部网络（仅放行本机 sccache）、禁真实 HOME 读写、禁 Keychains，临时 HOME/TMPDIR/data，既有 target 与 ORT 缓存。输出逐一核对 13 项声明、12 项 `ok`、1 项 `ignored`、0 failed，名单与 manifest 排序集合完全一致。`verify` 逐字节比较父/子全文；固定相关 caller/依赖与全部历史规格/总账摘要；`git diff --check` 对两个产品路径 exit 0。

| 需求 | 必需检查 | 证据 |
|---|---|---|
| FR001/002/006、SC002/004 | 原文/3入口/caller、基线和逐Task提交 | manifest、verify、acceptance |
| FR003/004、SC001 | 同组13项前后（2 moved、1 ignored） | before/after独占日志 |
| FR005、SC003 | env、sandbox、临时目录、内存 SQLite | 原始argv/profile/退出状态 |

## Review Focus

1. 文本位置合并与 a11y 回退必须原文保留，不改查询过滤/链接合并顺序。
2. OCR 信号量必须随 blocking closure 移动，inflight 计数在闭包内增减；迁移只改文件位置。
3. 平台分支（macOS spawn_blocking、Windows async、其他 tesseract）必须整段进子文件，不能留残片。
4. `persist=false` 只读与 `persist=true` 写入两项测试必须随函数迁入并保持断言；任何行为变化都算越界。
5. 父级 import 收缩必须干净：`OcrTextBlock`/原子类型离开后父级不得再使用；子级不得漏 import。

`evidence/investigation.md` 记录静态职责与边界；本片没有新实体或生命周期，不生成 data-model/contracts。不存在 extensions 配置，无前后 hooks。