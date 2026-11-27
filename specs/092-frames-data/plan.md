# Implementation Plan: 帧数据读取职责归位

**Branch**: `feature/refactor-092-frames-data` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)
**Input**: `specs/092-frames-data/spec.md`
**代码基线**: `29328ef0fa4aad19166f7cf3177e7445f9e124f7`

## Summary

075/088/091 已把帧媒体、按需 OCR、帧上下文拆入私有子模块；本片把 `frames.rs` 111–445 行（335 行）的帧图片读取簇迁入私有 `routes/frames/data.rs`：`get_frame_data` 与 `try_extract_and_serve_frame`/`try_nearest_frame`。父级以 `pub use data::get_frame_data;` 保留路由入口，权限 helper 与 `serve_file` 留父供子 `use super::`；父级收缩四处 import。目标是帧数据读取知识的 Locality；不声称公共 Interface 缩小或 Depth 增长。

## Technical Context

- Rust stable 1.98，workspace crate `screenpipe-engine`；既有 axum/oasgen/serde_json/tokio/tracing，无新增依赖。
- 父级保留权限/隐私 helper、`serve_file`（`pub(crate)`）、next-valid、metadata、`FrameTextResponse`/`FrameTextQuery` 与两条 re-export。
- 子模块 imports：axum（Body/Path/Query/State/StatusCode/JsonResponse/Response）、oasgen、serde_json、std 时间、tokio timeout、tracing、`super::{require_frame_history_access, require_image_release, serve_file, FrameDataQuery}`、crate 的 video/video_utils/AppState。
- 父级 import 收缩：std 时间、`tokio::time::timeout`、tracing `debug`、`video_utils::extract_frame_from_video`；`tokio::fs::File`、`ReaderStream`、`Body`、`Response` 保留给 `serve_file`。
- 数据/配置/部署无迁移；测试只用临时 HOME/data 与既有合成测试，不读取真实帧、数据库或凭据。
- 普通 crate 使用 Cargo，不触发 App native。既有 target 为相邻 `feature+atomic-text-writer/target`，本机已核 ORT 缓存；offline/locked，不下载。
- 缓存 TTL、5 秒超时、semaphore、jpeg 质量、nearest 搜索顺序与错误文案原样保留；不新增超时、重试或性能声明。

## Constitution Check

| 检查 | 设计前/后核对 |
|---|---|
| 范围与授权 | 039 的 C174 帧数据读取局部，非整个 `frames.rs` 重写；不提升整候选 |
| 复用与兼容 | 机械迁移现有 handler/辅助；无 wrapper、新 public export、依赖或数据迁移 |
| 隐私/录制/单 writer | 不接触真实数据；测试用临时目录；调用方保护字节不变 |
| 窄 eval 与平台 | 同组 `screenpipe-engine` 13 项声明前后测试；macOS 合成，不外推 native/Windows |
| 证据 | 冻结 manifest、独占日志、逐 Task commit；失败原样留存 |

## Project Structure

| 路径 | 操作与责任 |
|---|---|
| `crates/screenpipe-engine/src/routes/frames.rs` | T002 移除 111–445 行块（335 行），在 context re-export 后插入 `mod data;` 与 `pub use data::get_frame_data;`；收缩四处 import；权限 helper、`serve_file`、next-valid、metadata、文本响应与 re-export 原位 |
| `crates/screenpipe-engine/src/routes/frames/data.rs` | 新建私有子模块；handler 与两辅助整段迁入，补文件头/import；仅 handler 为 `pub`，两辅助私有 |
| `specs/092-frames-data/scripts/checks.py` | 原文/固定 caller/13 项名单/隔离执行，独占日志，失败不覆盖 |
| 本规格目录 | spec/plan/tasks/quickstart/acceptance/checklist/evidence 及冻结 manifest、日志 |
| `docs/refactoring/queue.json`、`README.md`、`HANDOFF.md` | 集成后仅登记 C174 本局部状态，整候选不提升 |

## Implementation & Dependencies

T001（生产零改动）：在 `specs/092-frames-data/scripts/checks.py` 实现 `selfcheck`/`rehearse`/`freeze`/`write`/`before`/`after`/`verify`。runner 从基线读取父文件、`ocr.rs` 与 `frame_media.rs`，解析 13 项全名；`expected()` 以原文切分、四处 import 收缩与 wiring 生成父子全文，并做可逆性断言。冻结前先静态 self-check，再在不留证据的 rehearsal 中写入父子、跑同 after 合同并恢复基线。`freeze` 只在演练通过后运行一次；随后 `preflight-01.log` 与正式 `before.log` 各跑 13 项，通过后立即单独 commit。

T002：只运行 runner 的 `write`，从 manifest 机械写入父/子目标；再跑 `after.log` 与 `verify`，断言完整父子逐字节相等、13 项同组名单不变、`ocr.rs`/`frame_media.rs`/`context.rs`/caller/依赖/历史证据未变。通过后立即单独 commit。合并与总控登记另记提交，不在代码提交中伪填 merge SHA。

## Migration & Recovery

无运行状态、用户数据或公开导入迁移。迁移失败停留独立分支；不 reset/重写提交、不清用户目录、不接受降低沙箱约束。新源码保留项目 header；既有英文注释原样迁移，不翻译。T001 和 T002 完成后立即各自 commit。

## Validation Plan

从本 worktree 执行：

```sh
python3 -I specs/092-frames-data/scripts/checks.py selfcheck
python3 -I specs/092-frames-data/scripts/checks.py rehearse
python3 -I specs/092-frames-data/scripts/checks.py freeze
python3 -I specs/092-frames-data/scripts/checks.py before specs/092-frames-data/evidence/preflight-01.log
python3 -I specs/092-frames-data/scripts/checks.py before specs/092-frames-data/evidence/before.log
python3 -I specs/092-frames-data/scripts/checks.py write
python3 -I specs/092-frames-data/scripts/checks.py after specs/092-frames-data/evidence/after.log
python3 -I specs/092-frames-data/scripts/checks.py verify
```

runner 内：`cargo test --offline --locked -p screenpipe-engine --lib routes::frames:: -- --test-threads=1`，在 Seatbelt 中禁全部网络（仅放行本轮 localhost sccache 端口）、禁真实 HOME 读写、禁 Keychains，临时 HOME/TMPDIR/data，既有 target 与 ORT 缓存。输出逐一核对 13 项声明、12 passed、0 failed、1 ignored，名单与 manifest 排序集合完全一致。`verify` 逐字节比较父/子全文；固定相关 caller/依赖与全部历史规格/总账摘要；`git diff --check` 对两个产品路径 exit 0。

| 需求 | 必需检查 | 证据 |
|---|---|---|
| FR001/002/006、SC002/004 | 原文/数据入口/caller、基线和逐Task提交 | manifest、verify、acceptance |
| FR003/004、SC001 | 同组13项前后（12 passed / 1 ignored） | before/after独占日志 |
| FR005、SC003 | env、sandbox、临时目录 | 原始argv/profile/退出状态 |

## Review Focus

1. 缓存 TTL 1800 秒、请求超时 5 秒、`SEARCH_LIMIT=3`、`MIN_VIDEO_SIZE=1024` 与 jpeg 质量映射必须原文保留。
2. 缓存命中/stale 清除/提取回退分支顺序与错误 JSON 字段必须逐字保留。
3. `try_nearest_frame` 的 backward→forward 顺序、snapshot/legacy 分支与 `serve_file` 调用顺序必须原文保留。
4. 父级 `pub use data::get_frame_data;` 必须存在，否则 `server.rs` 路由导入失败；子模块不得新增 `pub(crate)`/`pub(super)`。
5. 父级 import 收缩后 `serve_file` 仍能编译：`File`/`ReaderStream`/`Body`/`Response` 必须保留；子模块用 `super::serve_file`、`super::FrameDataQuery`。

`evidence/investigation.md` 记录静态职责与边界；本片没有新实体或生命周期，不生成 data-model/contracts。不存在 extensions 配置，无前后 hooks。