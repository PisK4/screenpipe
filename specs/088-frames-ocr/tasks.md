# Tasks: 帧 OCR 职责归位

**Input**: 本目录 spec、plan、quickstart。
**代码基线**: `a3d5c17a8287a553c4ba8e0baa633963b1e7a3ca`

## Phase 1: User Story 1 - 固定兼容合同 (P1)

**Goal**: 先证明旧实现满足本片合同，测试只访问隔离 fixture。
**Independent Test**: selfcheck + rehearsal + freeze + before；13 项声明、12 passed / 1 ignored / 0 failed，生产原文等于基线。

- [x] T001 [US1] 新建 `specs/088-frames-ocr/scripts/checks.py`，实现原文切分、13 项全名解析（2 项 moved）、父子期望全文、固定 caller/Cargo/历史证据摘要与隔离 runner；先跑 `selfcheck`，再跑不留证据的 `rehearse`（写入父子、同 after 合同、按基线恢复），随后一次 `freeze` 冻结 `evidence/manifest.json`，执行 `preflight-01.log` 与正式 `evidence/before.log`，填写 `acceptance.md`，通过后立即独立 commit（runner 需 `git add -f`）。对应 FR001/003/004/005/006、SC001/003。

T001 断言：产品源码与基线逐字节相同；父 1335 → 858 行，子 498 行；13 项声明 = `routes::frames::ocr_tests` 2 + `routes::frames::frame_media::thumbnail_tests` 11（含 1 ignored benchmark）；父级保留共享类型/helper/`serve_file`/frame_media。

## Phase 2: User Story 1 - OCR 与测试同归属 (P1)

**Goal**: 按需 OCR 归入一个私有 Module，不改变 caller 或其他 owner。
**Independent Test**: `write` + after + verify；完整父子期望相等，13 项同组，2 项只增加 `ocr::` 前缀。
**Dependencies**: T001 提交后。

- [x] T002 [US1] 运行 `python3 -I specs/088-frames-ocr/scripts/checks.py write`，只从冻结 manifest 机械写入父/子目标；运行 `after.log` 与 `verify`，`git diff --check` 对两个产品路径 exit 0，逐项填写 `acceptance.md`，通过后立即独立 commit。对应 FR001–006、SC001–004；随后总控局部登记与真实 no-ff 集成另记提交，不在代码提交中伪填 merge SHA。

T002 断言：父仅移除 OCR 生产/测试块并收缩两条 import，新增 `mod ocr;` 与三名字 `pub use`；子文件全文等于 manifest；父级无 `FrameOcrQuery`/两个 handler/`ocr_tests`/`OcrTextBlock`/原子类型残片；`FrameTextResponse`/`FrameTextQuery`/`serve_file`/frame_media 原位。

## Dependencies & Execution Order

T001 → T002 → 总控登记/本地集成。两 Task 触及同文件和冻结基线，无并行执行；不另拆建目录、调查或空壳 Task。不依赖 075 worktree 状态。

## Requirement Coverage

| 需求 | Task 与证据 |
|---|---|
| FR001/002、SC002 | T002 原文/三入口/caller 固定 |
| FR003/004、SC001 | T001 before 与 T002 after 同组 13 项（2 moved、1 ignored） |
| FR005、SC003 | T001/T002 环境和沙箱日志 |
| FR006、SC004 | 逐 Task 提交、验收、后续总控局部登记与真实合并 |

## Blocked & Remaining Work

本片只完成 C174 的按需 OCR 局部机械迁移与同组回归。`get_frame_data`、权限 helper、其他帧 handler、`serve_file` 与真实 `/frames` HTTP/OpenAPI 仍未覆盖；真实 OCR/ffmpeg、Windows/Linux、App native、负载与完整权限/隐私链未运行。C174 整体和 039 整轮均未关闭。