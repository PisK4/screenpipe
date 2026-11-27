# Tasks: Bee pairing handlers 职责归位

## Phase 1: 冻结基线（T001）

- [X] T001 [US1] 创建 `specs/125-bee-pairing/scripts/checks.py` 独立 runner；依次运行 `selfcheck`、`rehearse`、一次 `freeze`、`before specs/125-bee-pairing/evidence/preflight-01.log` 与 `before specs/125-bee-pairing/evidence/before.log`，每轮均须断言同一 lib 的 99 个既有测试全名、99 passed / 0 failed / 0 ignored，父/子目标为 3338/151 行且迁移可逆；编译须证明父 router 可构造 `post(bee_pair_poll)`；记录 investigation/spec/plan/tasks/quickstart/checklist 与 runner/manifest/两份日志，勾选本 Task 并立即单独提交（不得将任何其它源码改动纳入）。

## Phase 2: 机械迁移与局部验收（T002）

- [X] T002 [US1] 仅运行 `python3 -I specs/125-bee-pairing/scripts/checks.py write` 从 manifest 机械生成 `crates/screenpipe-engine/src/connections_api.rs` 与新建 `crates/screenpipe-engine/src/connections_api/bee_pairing.rs`，随后运行 `after specs/125-bee-pairing/evidence/after.log`、`verify` 并记录验收；父/子全文、固定/保护文件哈希、可逆性、空白与唯一产品路径合同均须通过；勾选本 Task 并立即单独提交。

## Dependencies

T001 → T002 严格串行；T002 的 `write` 只读取冻结 manifest，禁止手工编辑产品子文件。

## Parallel Opportunities

无。两个 Task 串行且后者依赖前者冻结的完整父/子目标与 manifest。

## Independent Test Criteria

- **US1 / T001**：从基线重算父 3338 行、子 151 行、块 146 行和 3→6 行接线；rehearse、preflight-01 与 before 的 99 个测试全名完全一致且均 99 passed / 0 failed / 0 ignored；独占日志不覆盖已有文件。
- **US1 / T002**：after 的 99 个测试仍全名一致且全通过；`verify` 通过拼接、去接线、可见性逆变换逐字节比较，并确认固定/保护集合未漂移、只有父/子两个产品源码路径变化。

## Implementation Strategy

按 T001 → T002 完成单个独立局部增量；每个 Task 的证据与代码变更各自成提交。不运行真实 Bee API 或 App/native；不把此局部验收提升为 R10 或 SDD 039 整体完成。
