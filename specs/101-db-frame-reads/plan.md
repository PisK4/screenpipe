# Implementation Plan: 数据库帧读侧与时间戳职责归位

**Spec**: `specs/101-db-frame-reads/spec.md`
**Baseline**: `2cdba0a0f12ae3af3db167c1e642fd52dfba61f9`

## Technical Context

- Rust（stable 1.98）、SQLx、SQLite；相同 crate `screenpipe-db`。
- 迁移沿用 096–100 的机械原文模式：从基线读父文件，切出唯一块，生成父/子全文并做可逆性断言；runner 冻结全文、测试名单、固定与保护文件哈希。

## Constitution Check

- 纯结构移动，不改公共 Interface、SQL、事务、单 writer、隐私与存储合同。
- 测试只使用临时 SQLite，不读真实录制/凭据，不启动 App/engine。
- 每 Task 独立 commit，合并 `--no-ff`；本片授权范围内。

## Approach

| 路径 | 变化 |
|---|---|
| `crates/screenpipe-db/src/db/search.rs` | T002 删除四个方法的 doc 与函数体（228–324 行，97 行），加 `mod frame_reads;`；父 327 → 230 行 |
| `crates/screenpipe-db/src/db/search/frame_reads.rs` | 新建私有子模块；`use super::*` + 独立 `impl DatabaseManager` 包裹原方法；子 105 行 |

四个方法依次为 `get_frame_ocr_text_json`、`get_frame_accessibility_data`、`get_frame_text_positions`、`get_latest_timestamps`；全部已是 `pub` 且父级不调用，零正文调整。第三个方法在块内调用第一个方法，仍在同一 impl。父文件最终只保留四个公开检索入口与 `mod` 声明。

## Verification

1. T001：runner `selfcheck` → 不留证据 `rehearse`（同 after 合同跑 42 项并恢复基线）→ `freeze` 一次 → `preflight-01.log` 与 `before.log`。
2. T002：`write` 从 manifest 机械写入 → `after.log` → `verify`。
3. 测试命令：`cargo test --offline --locked -p screenpipe-db --test db -- --test-threads=1`，预期 42 declared / 42 passed / 0 ignored。
4. 隔离：stable Rust 1.98、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target 与本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4240` sccache；不启动 App/engine。

## Phases

- Phase 1：T001 冻结合同与基线证据；生产源码零改动。
- Phase 2：T002 机械迁移并复验；随后按既有授权本地 `--no-ff` 集成并独立登记。
