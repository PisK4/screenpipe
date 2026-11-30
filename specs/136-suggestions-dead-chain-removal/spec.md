# Feature Specification: 建议生成私有死链清理

**Feature Branch**: `feature/suggestions-dead-chain-spec`（规格分支；实施分支另建）
**Created**: 2026-11-30
**Status**: Implemented — 已按本规格完成并合入 Master-2（merge 863522945）；验收记录见 acceptance.md
**Input**: 为 C075 准备可交给实现 Agent 的有界切片；只清理已核实的私有死链，保留建议生成的全部活路径。

## Baseline & Scope

- **代码基线**：`6fb76d260f207a0cff3733fdf33f00515f20a177`（当时的最新 `Master-2`）；核查时没有未提交产品改动。
- **源码身份**：`apps/screenpipe-app-tauri/src-tauri/src/suggestions.rs` 的 Git blob 为 `f7b84445daef9bd2771f06b270ba395ac3f5d136`。实施前须对届时最新主线复核；不得仅更新 SHA 掩盖范围漂移。
- **所属阶段**：本地全开放版中的有界维护，不退役建议功能。
- **覆盖模块**：建议生成 Module，产品修改只允许落在 `apps/screenpipe-app-tauri/src-tauri/src/suggestions.rs`。
- **来源与前序规格**：用户要求核对可落地切片并向实现 Agent 移交；C075 静态证据固定为 `58d553719a546a69351959e612ecb246ee6848bb:docs/refactoring/evidence/c075-suggestions-review.md`。`specs/039-large-file-navigation/` 仅提供调查背景，不提供实施授权。
- **已确认决定**：准备本规格、计划和任务供审阅。候选清理范围仅为基线 `apps/screenpipe-app-tauri/src-tauri/src/suggestions.rs:1154-1259` 的两个私有类型 `AccessibilitySnippet`、`AudioSnippet`，以及五个私有 helper `recent_frame_text`、`fetch_accessibility_snippets`、`fetch_audio_snippets`、`fetch_ocr_snippets`、`count_accessibility_rows`。不新增替代能力或 Module。
- **待定事项**：无需求歧义；产品实施仍等待用户审阅批准。移交就绪、清单勾选或规格提交均不替代此批准。
- **非目标**：不改变公共类型、`get_cached_suggestions` / `force_regenerate_suggestions` 两个命令、app/window activity 查询、认证、缓存、scheduler、template、tags；不改变 `detect_mode` 的平局行为或 `store_tags` 的响应计数；不改 DB 测试、历史日志、其他候选、依赖、绑定、配置或用户数据；不安装、发布、合并或推送。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 清理无调用实现后继续获得相同建议 (Priority: P1)

维护者需要去掉已经不参与建议生成的实现，避免后续 Agent 将它误认为活路径；用户和现有调用方仍使用原有入口，获得相同的建议分类、内容形状与缓存行为。

**Why this priority**: 这是本切片的全部价值。没有证据支持扩大为建议算法重写、数据源替换或功能退役。

**Independent Test**: 对照固定基线检查仅有指定私有死链被移除；在项目规定的隔离原生测试入口执行现有建议行为检查，确认实际执行且没有失败。不使用真实录制数据、Provider 或设备证明本切片。

**Acceptance Scenarios**:

1. **Given** 基线已有的 coding、meeting、idle、browsing 分类输入及各 mode 的 template 输入，**When** 在清理后执行相同检查，**Then** 五个现有测试均实际执行、无失败，且不改写其期望值。
2. **Given** 现有调用方使用缓存读取或强制生成入口，**When** 审阅本切片的产品差异，**Then** 入口、参数、返回形状、认证、活查询与调度实现均保持原样，没有要求调用方迁移。
3. **Given** 环境无法使用官方构建队列或缓存，**When** 验证被阻塞，**Then** 如实记录 blocked 与原因，保留任务未完成，不将零匹配、静态检查或历史结果记作测试通过。

### Edge Cases

- 实施基线发生变化或发现新的真实 caller：停止删除，提交范围变化说明，不能将新的活调用也删掉来维持本任务。
- 搜索命中独立 DB SQL 测试的注释或历史编译日志：保留它们，不做无关清理。
- 现有分类平局、空活动、认证失败、缓存失效与 tags 写回的实现均不在删除范围；不能借本任务修改其行为。
- 测试过滤器匹配零例、跳过本应执行的五例，或包装脚本失败，都不能满足验收。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 本切片只能移除 Baseline & Scope 列出的七个私有符号及其专属代码、说明；实施前须重新确认它们仍构成无活调用的封闭链。发现相反证据必须停止并重新审阅范围。
- **FR-002**: 保留建议生成的全部活路径、公共 Interface、返回数据形状与调用顺序，不要求任何调用方、配置或持久数据迁移。
- **FR-003**: 现有五个建议行为测试及其期望值保持不变，并通过项目规定的原生入口实际执行；不得将零测试、静态声明或历史运行记录作为执行结果。
- **FR-004**: 实施者必须记录基线、产品差异、精确检查命令、退出状态和证据；failed、blocked、not-run 与 passed 分开，不越过待审阅门，也不将本切片扩展为其他候选实施。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 私有无调用链 | 固定源码区间内两个类型、五个 helper；tracked 精确搜索仅见定义、链内引用及下述非调用命中 | 移除七个符号及专属代码，不设新抽象 | 新增真实 caller 时重新审阅，不能连带删调用方 |
| 建议调用入口 | `get_cached_suggestions`、`force_regenerate_suggestions` 及已有公共类型 | 保留 | 参数、返回形状、错误与认证不变 |
| 活生成路径 | `generate_suggestions` 使用 app/window activity、分类、template、tags 与缓存；main 调度及前端 hook 继续消费 | 保留 | 不改变查询、缓存、调度、搜索限定与写回行为 |
| 回归检查 | 基线 `apps/screenpipe-app-tauri/src-tauri/src/suggestions.rs:1374-1451` 有五个测试声明，只使用活分类/template 路径；本轮未运行 | 原样保留并由实施者执行 | 五例实际运行、无失败；不是对真实 App 或所有运行时分支的证明 |

### Migration & Recovery Boundaries

- **保留与迁移**：没有数据、设置、公共 Interface 或历史记录迁移；不读写真实用户数据。
- **恢复要求**：产品切片须可单独恢复，不产生不可逆数据变化；恢复不能覆盖其他工作。具体提交与恢复操作由计划约束。
- **数据保护**：不得删除或改写已执行 migration，不得移动、清空或覆盖用户数据。
- **安全边界**：OS 权限、暂停、过滤、PII、调用方认证、持久化及磁盘完整性保护均不改变；本切片不启动录制或外发。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 七个指定私有符号及专属代码不再保留，其他产品实现差异为零；没有新依赖或调用方迁移。（FR-001、FR-002）
- **SC-002**: 五个现有建议行为检查全部实际执行，失败数为零，期望值未变；调用入口、活生成路径与数据形状的差异审阅没有发现范围外改变。（FR-002、FR-003）
- **SC-003**: 本切片的每项验收均可对应到实际版本、命令、退出状态及证据；阻塞或未运行项不能被标为完成。（FR-004）

## Acceptance Evidence

- **证据记录**：由实施者创建本目录 `acceptance.md`；当前不创建运行结果，不预填 passed。
- **对应关系**：FR-001 / SC-001 → 基线身份、精确符号搜索及删除范围审阅；FR-002 / SC-001、SC-002 → 全部产品差异和调用方兼容审阅；FR-003 / SC-002 → 五个现有原生测试的真实输出；FR-004 / SC-003 → 版本、任务提交与验收记录。精确命令在 `plan.md` 中确定。
- **环境要求**：源码核查与隔离原生测试；不启动 App、HTTP 服务、真实数据查询、设备或模型。队列或缓存不可用记 blocked，不接受裸 Cargo/Tauri 或私设构建回退。
- **当前状态**：本规格已完成实施并合入 Master-2（merge `863522945e8fabfd16b822699b1b618647215b18`）；运行验收由实施会话记录在 acceptance.md，A 侧未复跑；本条不改变其他候选的实施授权。
- **完成条件**：先获得用户审阅批准，再按任务实施；适用检查有实际通过证据并记录版本、命令与结果。failed、blocked、not-run 必须保留，不能由任务勾选、质量清单或 Converged 替代。

## Assumptions

- 无外部 caller 的结论限于本轮 Git tracked 文件的精确搜索及已读源码，未将 ignored / 未跟踪文件视作已验证。实施前必须复核届时基线。
- `crates/screenpipe-db/tests/suggestions_frames_table_test.rs:65` 的命中是文档注释；`crates/screenpipe-db/tests/suggestions_frames_table_test.rs:67` 开始的是独立 SQL 测试，不调用待删 helper。`specs/071-server-boundary/evidence/` 与 `specs/073-skills-auto-connect/evidence/` 的命中是历史编译日志，全部保留。
- 五个建议测试是静态声明，准备规格时未运行；它们不引用待删符号。此事实不等于编译、运行或真实用户行为已验证。
- 本切片不承诺性能提升或全部运行时分支已经验证。Session A 只准备文档与移交，Session B 需在明确批准后从届时最新 `Master-2` 建独立实施 worktree。
