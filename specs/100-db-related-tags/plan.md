# Implementation Plan: 数据库相关标签聚合职责归位

**Spec**: `specs/100-db-related-tags/spec.md`
**Baseline**: `eaebb25fb69e5523e4d14f1d9627be866d0884c0`

## Technical Context

- Rust（stable 1.98）、SQLx、SQLite；相同 crate `screenpipe-db`。
- 迁移沿用 096–099 的机械原文模式：从基线读父文件，切出唯一块，生成父/子全文并做可逆性断言；runner 冻结全文、测试名单、固定与保护文件哈希。

## Constitution Check

- 纯结构移动，不改公共 Interface、SQL、事务、单 writer、隐私与存储合同。
- 测试只使用临时 SQLite，不读真实录制/凭据，不启动 App/engine。
- 每 Task 独立 commit，合并 `--no-ff`；本片授权范围内。

## Approach

| 路径 | 变化 |
|---|---|
| `crates/screenpipe-db/src/db/search.rs` | T002 删除 `related_tags` doc 注释与方法体（326–424 行，99 行），加 `mod related_tags;`；父 425 → 327 行 |
| `crates/screenpipe-db/src/db/search/related_tags.rs` | 新建私有子模块；`use super::*` + 独立 `impl DatabaseManager` 包裹原方法；子 107 行 |

迁移块含方法 doc（326–347 行）与函数体（348–424 行），到 impl 结束前为止。方法已是 `pub`，子模块只在 `search` 的私有 impl 中定义，不新增顶层可见性。父文件不调用 `related_tags`（调用方为 engine 的 search route），因此父级只加 `mod` 声明。

## Verification

1. T001：runner `selfcheck` → 不留证据 `rehearse`（同 after 合同跑 42 项并恢复基线）→ `freeze` 一次 → `preflight-01.log` 与 `before.log`。
2. T002：`write` 从 manifest 机械写入 → `after.log` → `verify`。
3. 测试命令：`cargo test --offline --locked -p screenpipe-db --test db -- --test-threads=1`，预期 42 declared / 42 passed / 0 ignored。
4. 隔离：stable Rust 1.98、`--offline --locked`、临时 HOME/TMPDIR/SCREENPIPE_DATA_DIR、既有共享 target 与本机 ORT 缓存；真实 HOME 只读白名单、Keychains 拒绝；Seatbelt 禁全部网络，仅放行本轮 `localhost:4239` sccache；不启动 App/engine。

## Phases

- Phase 1：T001 冻结合同与基线证据；生产源码零改动。
- Phase 2：T002 机械迁移并复验；随后按既有授权本地 `--no-ff` 集成并独立登记。
