# Implementation Plan: 权限守卫与文件服务职责归位

**Branch**: `feature/refactor-094-frames-access` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)
**Input**: `specs/094-frames-access/spec.md`
**代码基线**: `36337cec99dbdb770bdbf7b3a0d6b6df0afd94ab`

## Summary

075/088/091/092/093 已把五类帧职责拆入私有子模块；本片把 `frames.rs` 44–144 行（101 行）剩余的三个守卫（`history_forbidden`、`require_frame_history_access`、`require_image_release`）与 `serve_file` 迁入私有 `routes/frames/access.rs`。父级以 `mod access;` 与四个名字的私有 `use` 保持五个子模块的 `super::` 引用；整块 import 收缩为零（只保留 access 的私有 use），父文件成为纯装配层（37 行）。目标是访问控制与文件服务知识的 Locality；不声称公共 Interface 缩小或 Depth 增长。

## Technical Context

- Rust stable 1.98，workspace crate `screenpipe-engine`；既有 axum/chrono/serde_json/tokio/tokio-util/tracing，无新增依赖。
- 父级保留五个 `mod` 与全部 `pub use`（含两条 re-export）；新增 `mod access;` 与 `use access::{history_forbidden, require_frame_history_access, require_image_release, serve_file};`。三个守卫在子模块内以 `pub(super)` 暴露给父级导入（Rust 隐私要求），父级私有 `use` 再供五个子模块 `super::` 使用；`serve_file` 保持 `pub(crate)`。
- 子模块 imports：axum（Body/StatusCode/JsonResponse/Response）、`chrono::Utc`、`serde_json::{json, Value}`、`std::sync::Arc`、`tokio::fs::File`、`tokio_util::io::ReaderStream`、`tracing::error`、`crate::server::AppState`。
- 父级 import 收缩：整块删除现有 import（lines 5–17）；迁移后除 access 私有 use 外无其他 `use`。
- 数据/配置/部署无迁移；测试只用临时 HOME/data 与既有合成测试，不读取真实帧、数据库或凭据。
- 普通 crate 使用 Cargo，不触发 App native。既有 target 为相邻 `feature+atomic-text-writer/target`，本机已核 ORT 缓存；offline/locked，不下载。
- 历史/隐私判定顺序、错误 JSON、状态码、文件流式响应与缓存头原样保留；`serve_file` 保持 `pub(crate)`；不新增重试或性能声明。

## Constitution Check

| 检查 | 设计前/后核对 |
|---|---|
| 范围与授权 | 039 的 C174 最后一块生产代码局部，非整个 `frames.rs` 重写；不提升整候选 |
| 复用与兼容 | 机械迁移现有守卫/服务；无 wrapper、新 public export、依赖或数据迁移 |
| 隐私/录制/单 writer | 不接触真实数据；测试用临时目录；调用方与子模块保护字节不变 |
| 窄 eval 与平台 | 同组 `screenpipe-engine` 13 项声明前后测试；macOS 合成，不外推 native/Windows |
| 证据 | 冻结 manifest、独占日志、逐 Task commit；失败原样留存 |

## Project Structure

| 路径 | 操作与责任 |
|---|---|
| `crates/screenpipe-engine/src/routes/frames.rs` | T002 移除 44–144 行块（101 行）与整块 import，在 `pub use data::get_frame_data;` 后插入 `mod access;` 与四名字私有 `use`；五个 `mod`/re-export 原位 |
| `crates/screenpipe-engine/src/routes/frames/access.rs` | 新建私有子模块；三守卫与 `serve_file` 整段迁入，补文件头/import；三守卫以 `pub(super)` 仅向父级暴露，`serve_file` 保持 `pub(crate)` |
| `specs/094-frames-access/scripts/checks.py` | 原文/固定 caller/13 项名单/隔离执行，独占日志，失败不覆盖 |
| 本规格目录 | spec/plan/tasks/quickstart/acceptance/checklist/evidence 及冻结 manifest、日志 |
| `docs/refactoring/queue.json`、`README.md`、`HANDOFF.md` | 集成后仅登记 C174 本局部状态，整候选不提升 |

## Implementation & Dependencies

T001（生产零改动）：在 `specs/094-frames-access/scripts/checks.py` 实现 `selfcheck`/`rehearse`/`freeze`/`write`/`before`/`after`/`verify`。runner 从基线读取父文件、`ocr.rs` 与 `frame_media.rs`，解析 13 项全名；`expected()` 以原文切分、整块 import 收缩与 wiring 生成父子全文，并做可逆性断言。冻结前先静态 self-check，再在不留证据的 rehearsal 中写入父子、跑同 after 合同并恢复基线。`freeze` 只在演练通过后运行一次；随后 `preflight-01.log` 与正式 `before.log` 各跑 13 项，通过后立即单独 commit。

T002：只运行 runner 的 `write`，从 manifest 机械写入父/子目标；再跑 `after.log` 与 `verify`，断言完整父子逐字节相等、13 项同组名单不变、`ocr.rs`/`frame_media.rs`/`context.rs`/`data.rs`/`meta.rs`/caller/依赖/历史证据未变。通过后立即单独 commit。合并与总控登记另记提交，不在代码提交中伪填 merge SHA。

## Migration & Recovery

无运行状态、用户数据或公开导入迁移。迁移失败停留独立分支；不 reset/重写提交、不清用户目录、不接受降低沙箱约束。新源码保留项目 header；既有英文注释原样迁移，不翻译。T001 和 T002 完成后立即各自 commit。

## Validation Plan

从本 worktree 执行：

```sh
python3 -I specs/094-frames-access/scripts/checks.py selfcheck
python3 -I specs/094-frames-access/scripts/checks.py rehearse
python3 -I specs/094-frames-access/scripts/checks.py freeze
python3 -I specs/094-frames-access/scripts/checks.py before specs/094-frames-access/evidence/preflight-01.log
python3 -I specs/094-frames-access/scripts/checks.py before specs/094-frames-access/evidence/before.log
python3 -I specs/094-frames-access/scripts/checks.py write
python3 -I specs/094-frames-access/scripts/checks.py after specs/094-frames-access/evidence/after.log
python3 -I specs/094-frames-access/scripts/checks.py verify
```

runner 内：`cargo test --offline --locked -p screenpipe-engine --lib routes::frames:: -- --test-threads=1`，在 Seatbelt 中禁全部网络（仅放行本轮 localhost sccache 端口）、禁真实 HOME 读写、禁 Keychains，临时 HOME/TMPDIR/data，既有 target 与 ORT 缓存。输出逐一核对 13 项声明、12 passed、0 failed、1 ignored，名单与 manifest 排序集合完全一致。`verify` 逐字节比较父/子全文；固定相关 caller/依赖与全部历史规格/总账摘要；`git diff --check` 对两个产品路径 exit 0。

| 需求 | 必需检查 | 证据 |
|---|---|---|
| FR001/002/006、SC002/004 | 原文/子模块引用/基线和逐Task提交 | manifest、verify、acceptance |
| FR003/004、SC001 | 同组13项前后（12 passed / 1 ignored） | before/after独占日志 |
| FR005、SC003 | env、sandbox、临时目录 | 原始argv/profile/退出状态 |

## Review Focus

1. 历史守卫无受限窗口时立即返回 `Ok`，不触发数据库查询；错误日志与 500 文案必须原文保留。
2. 隐私守卫顺序（策略查询 → images 标志 → `release_ready` → `unwrap_or(false)`）与 503 JSON 字段必须逐字保留。
3. `serve_file` 的 `image/jpeg`、`cache-control: public, max-age=604800`、流式 body、`NotFound`/其他错误分流与 `io_error_kind` 必须原文保留。
4. 父级私有 `use access::{...}` 必须让 frame_media/ocr/context/meta/data 的 `super::` 引用零修改解析；子模块只允许三个 `pub(super)`（守卫）与一处 `pub(crate)`（`serve_file`），不得新增其他可见性、`pub use` 或测试块。
5. 父级 import 整块删除后不得残留未使用 import；迁移后父文件只含 header、模块声明、私有 use 与 re-export。

`evidence/investigation.md` 记录静态职责与边界；本片没有新实体或生命周期，不生成 data-model/contracts。不存在 extensions 配置，无前后 hooks。