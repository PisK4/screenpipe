# Feature Specification: 数据库帧读侧与时间戳职责归位

**Feature Branch**: `feature/refactor-101-db-frame-reads`
**Created**: 2026-11-27
**Status**: Draft
**Input**: C140 局部切片：将 `crates/screenpipe-db/src/db/search.rs` 的帧 payload/位置读与最新时间戳方法原文迁入私有 `db/search/frame_reads.rs`

## User Scenarios & Testing

### User Story 1 - 既有帧与搜索接口兼容（Priority: P1）

维护者需要在 `db/search.rs` 中只看到四个公开检索入口与子模块声明；engine 的 frames/search 路由与 capture 继续通过 `DatabaseManager` 取得相同的帧 OCR 文本、无障碍数据、文本位置与最新时间戳。

**Why this priority**: 这是纯结构重构，唯一价值是 Locality；任何调用方可见变化都不可接受。

**Independent Test**: 迁移前后运行 `crates/screenpipe-db/tests/db.rs` 的 42 项既有测试，测试全名与结果一致；父子文件与冻结目标逐字节相等。

**Acceptance Scenarios**:

1. **Given** 迁移后的 crate，**When** engine/capture 调用四个方法，**Then** 签名、返回类型与查询行为不变。
2. **Given** storage 已配置与未配置两种路径，**When** 读取帧 payload，**Then** 既有 `frame_payloads` 与 SQL 分支逐字保留。
3. **Given** 迁移后的父文件，**When** 四个公开检索入口正常编译，**Then** 父级只需 `mod frame_reads;`，不新增 `pub use`。

### Edge Cases

- 四个方法在 `search.rs` 中部连续（228–324 行），前面是检索入口、后面是 impl 结束；迁移块含各自 doc 注释。
- 方法全部已是 `pub`，父模块不调用任何一个，因此零正文调整、零可见性调整；子模块经 `use super::*` 取得 `serde_json`、`sqlx`、`DateTime`、`Utc`、`TextPosition`、`OcrTextBlock`、`parse_all_text_positions` 与 `DatabaseManager`。
- `get_frame_text_positions` 在子模块内调用同块 `get_frame_ocr_text_json`，仍在同一 impl；`consistent_read`、`frame_payloads`、`acquire_read` 保持原调用。

## Requirements

### Functional Requirements

- **FR001**: `db/search.rs` 中从 `get_frame_ocr_text_json` doc 注释起至 `get_latest_timestamps` 结束的 97 行原文迁入新建私有 `db/search/frame_reads.rs`。
- **FR002**: 四个方法仍在 `DatabaseManager` 上且保持 `pub`；签名、参数、返回类型与错误类型不变；迁移零正文调整。
- **FR003**: storage 分支、SQL 文本、`consistent_read` 包装、`json_valid` 无关的既有解析与 `serde_json` 降级逐字保留。
- **FR004**: 父文件保留 `use super::*;`、既有五个 `mod` 与四个公开检索入口，只新增 `mod frame_reads;`；`db/mod.rs`、其他子模块、engine/capture caller、依赖与 schema 不改。
- **FR005**: 迁移前后 `cargo test --offline --locked -p screenpipe-db --test db -- --test-threads=1` 的 42 项声明、全名与结果一致。
- **FR006**: 撤销 `mod frame_reads;` 并把子文件方法合回父 impl 可逐字节还原基线。

## Success Criteria

### Measurable Outcomes

- **SC001**: 5 个父/子目标断言全部通过：97 行块、父 230 行、子 105 行、零正文调整、可逆性逐字节。
- **SC002**: 迁移前后同 1 个测试二进制 42 项声明（全部常规、0 ignored）均 42 passed / 0 failed / 0 ignored，全名不变。
- **SC003**: `verify` 断言父/子全文与 manifest 逐字节相等、固定/保护文件哈希无漂移、仅父/子两个产品路径变化。
- **SC004**: 除父/子与 `after.log` 外，`git status --porcelain -uall` 无其他产品改动。

## Assumptions

- 目标文件是本片唯一新增文件，加入 `db/search/` 既有检索子模块目录。
- 选择 `db.rs` 集成二进制作为回归基线；其 42 项不直接覆盖这四个方法（直接调用在 engine 路由与 `memory_pressure_test` ignored 压力测试），因此本片以编译、父子逐字节与同文件回归证明不破坏，不宣称行为级覆盖。
- 不声称公共 Interface 缩小或 Depth 增长；不关闭 C140 完整候选或 039。
