# Feature Specification: Pi 配置职责归位

**Feature Branch**: `feature/pi-config-owner`
**Created**: 2026-11-26
**Status**: Draft
**Input**: 承接已集成的 C122 职责调查，在完整仓库重构目标下交付一个行为保持的配置职责切片；保留既有调用、配置与安全合同，逐 Task 本地提交并在实际验收后 no-ff 集成。

## Baseline & Scope

- **代码基线**：`5c1f06e25c071491dcb9612809f85432446445cf`（最新本地 `Master-2`）。新建隔离 worktree 时 clean，无产品未提交改动。候选源码 blob `f406860e2b38c1f2a8860e6d10ec40647c1a9810`。
- **所属阶段**：本地全开放版的工程重构，保留内置 AI 与用户自选 Provider。
- **覆盖模块**：core Pi 的配置根、global seed、settings/package 设置、provider compat 与 credential 格式维护；外部依赖包括 App、Pipe、ACP extensions、engine 的目录消费者及设置迁移 example。
- **来源与前序规格**：长期目标“完整落地 sdd 039, 完成仓库重构, 完整验收并合并到 master 分支”；039 保留固定研究。C122 调查来自 `23d68e9e41c954233698a5f6dc6f68d0ca8edd88`，已由上述基线合入。持续账本为 `docs/refactoring/queue.json`，本规格仅承接 C122 的配置局部切片。
- **已确认决定**：配置协议、配置锁与对应测试集中归属；保留 8 个既有公共函数、1 个既有方法及调用方的全部兼容约定，不新增可替换抽象或配置实现。授权限于既有普通行为保持重构、隔离合成验收、逐 Task 本地 commit 与通过后的本地 no-ff 集成。
- **待定事项**：无需求层面的待定项。设计阶段须明确依赖闭包、测试路径映射和 example 编译检查；不以规格扩张业务授权。
- **非目标**：不修 C122-B1..B5，不修既有 unused-import warning，不改变 043 native blocked；不统一 App/core 两套 provider/auth 写入语义；不迁移 Bun/Pi/Bash 发现、隔离环境、spawn/streaming/reap/kill、技能/扩展安装或 Pipe/App 状态。不运行真实登录、安装、HTTP/MCP、Provider/模型、采集、真实凭据或 OS 授权流程；不下载依赖、不改全局构建/权限、不编 App native、不 push/发布/安装/删除 worktree。

## User Scenarios & Testing

### User Story 1 - 既有调用者在配置职责归位后继续得到相同结果 (Priority: P1)

App、后台 Pipe、ACP 扩展与命令行使用者无需迁移自己的调用或配置，仍能使用相同的配置位置、迁移规则、设置和凭据兼容行为。维护者可在同一职责范围内修改与验证配置协议，不必翻找执行、安装和技能代码。

**Why this priority**: 维护局部性必须建立在调用兼容与用户配置不受损的前提上；本轮不提供新业务功能。

**Independent Test**: 迁移前后执行相同的 66 项隔离合成回归（其中 19 项配置测试随职责移动），检查配置产物与既有断言不变；单独编译既有设置迁移 example，并对调用方、导出、原文和未迁移代码做机械比对。

**Acceptance Scenarios**:

1. **Given** 新配置目录、用户自定义设置或旧格式凭据，**When** 既有调用入口执行配置准备，**Then** 目录、默认值、保留字段、包识别与格式升级结果及错误处理均与基线相同。
2. **Given** malformed/non-object settings、自定义包管理器或带参数命令，**When** 启动设置准备或受管路径修复，**Then** 保留或报错的条件与基线相同，不替用户改写无关配置。
3. **Given** 首次迁移、已有 marker、缺失 global、自目标或活动迁移锁，**When** 执行 seed，**Then** 拷贝选择、跳过条件、失败处理及 marker/锁顺序与基线相同。
4. **Given** 原有 App/Pipe/ACP/engine/example 调用方，**When** core 内部职责位置改变，**Then** 所有旧公共路径、参数、返回结果与调用顺序继续有效，调用方文件无需修改；不能由 core 测试推定 App native 或其他平台已经验收。

### Edge Cases

- `SCREENPIPE_PI_AGENT_DIR` 缺失、空白、相对/绝对路径、tilde 展开及默认数据根选择保持原文；目录获取仍可能触发 seed/settings 写盘，不把它改成纯 getter。
- settings 非对象、坏 JSON、显式 compaction、缺失受管 Bun、自定义或带参数命令的保留条件不变。
- legacy string/key/apiKey 与 tagged/OAuth 凭据的升级/保留规则、env 字段和 Unix 权限处理不变。
- global 缺失、自目标、已有 marker、活动/过期锁及部分失败语义原样保留；已登记的进程级 DONE 和部分失败 marker 线索不在本片修复。
- provider 拒绝条件、空 baseUrl、已固定 URL/key、模型去重、custom headers 与兼容字段保持原样；不发实际网络请求。
- ignored 父子执行器 E2E 虽读配置，仍属于完整执行器行为，既不迁移也不运行。测试改路径不能改变其 ignore/cfg 或扩大白名单。

## Requirements

### Functional Requirements

- **FR-001**: 配置相关的 8 个公共函数与 1 个方法保持现有路径、可见性、参数、返回类型及全部行为；既有 caller 文件保持字节不变。
- **FR-002**: 配置根、seed、settings、provider/auth 的现有实现、锁、marker、必要私有常量及 19 项直接配置测试集中到一个私有 owner；逻辑测试名称不变，只改变对应归属路径，不保留重复实现或增加转发层。
- **FR-003**: 保持路径选择、副作用顺序、错误、fallback、读改写、字段保留、原子发布方式与平台权限处理；不新增运行时配置迁移、不更改文件格式或已有 migration。
- **FR-004**: 迁移前后在同一隔离条件下验证相同的 66 项逻辑测试，并单独离线编译设置迁移 example；精确名称、属性和路径映射在实施前固定，不将 C122 历史运行算作本轮 baseline。
- **FR-005**: 不改变配置之外的产品代码、依赖、资产、构建配置或调用方；保留隔离环境、进程、技能、执行器重试等原 owner。只允许为 module 声明、兼容导入和移除已迁移声明调整父文件。
- **FR-006**: 所有测试使用临时目录、显式环境、既有离线缓存及禁网/用户目录读取保护；保护其他 worktree 指针和历史证据，日志独占创建。隔离或构建前置失败时记录失败/阻塞，不放宽、不下载、不转跑 App 原生。
- **FR-007**: 两个顺序实施 Task 分别完成即本地提交，保留精确 baseline/after/verify、原文与 connected-code review 证据；切片通过后才登记并本地 no-ff 集成。C122 整候选与 039 全局状态不能由本片推升为完成。

### Current & Target Contract

| 合同面 | 基线行为与证据 | 本轮目标 | 兼容要求 |
|---|---|---|---|
| 旧调用入口 | C122 报告列出 8 个函数与 1 个方法；App/core/ACP/engine/example 各消费其需要的部分 | 内部职责集中，调用方式不变 | 原路径、签名、可见性、caller 字节不变 |
| 配置位置与 seed | getter 执行路径选择、一次性 seed 与 settings defaults | 保留现状 | marker、锁、DONE、拷贝选择、顺序及失败行为不变 |
| settings/package | 缺省 compaction、版本归一、仅修缺失受管 Bun；保留用户设置 | 保留现状 | JSON、显式选择、错误与写入策略不变 |
| provider/auth | 拒绝官方通道、用户字段 merge、custom compat 与 legacy credential 升级 | 保留现状 | provider 名称/URL/key/模型、tagged/OAuth、权限语义不变 |
| 测试与独立 caller | C122 有 66 项合成运行证据，但未编译 example | 本片重新建立前后证据 | 19 个测试只随 owner 换路径，逻辑/属性不变；ignored E2E 留父 |

### Migration & Recovery Boundaries

- **保留与迁移**：仅迁移仓库内实现与测试的归属；不操作任何真实用户配置或 session，不新增产品数据迁移。
- **恢复要求**：实施失败即停，保留失败日志、当前 diff 与 Task 状态；不得 reset 或覆写他人代码。产品回退按有界本地提交进行，不自动执行用户数据恢复。
- **数据保护**：不得删除或改写已执行 migration 来模拟回退，不得未经授权移动或清空用户数据。
- **安全边界**：录制写入、SQLite 单 writer、OS 授权、暂停/过滤、PII、调用认证、低盘/完整性保护完全不变。合成 seed 只触及临时 fixture；不读真实 HOME 的录制、配置或凭据。

## Success Criteria

### Measurable Outcomes

- **SC-001**: 9 个旧入口与所有固定 caller 兼容检查全部通过，caller 无需迁移，公开面无新增（FR-001）。
- **SC-002**: 配置知识及 19 个对应测试有且只有一个 owner；配置之外的实现、测试、依赖、资产与行为保持原文（FR-002/003/005）。
- **SC-003**: 迁移前后同组 66 项逻辑回归均通过、名称映射完整且无重复，设置迁移 example 的独立编译检查两侧都通过（FR-004）。
- **SC-004**: 本轮版本、命令、退出状态、隔离与保护快照及两次 Task 提交可追溯；真实平台/业务与整候选 not-run 不被局部结果覆盖（FR-006/007）。

## Acceptance Evidence

- **证据记录**：本目录 `acceptance.md`。
- **对应关系**：FR-001/005 → 公共面与 caller 原文；FR-002/003 → 原文迁移/私有状态与测试归属；FR-004 → 前后同组回归及 example compile；FR-006 → 隔离/保护快照；FR-007 → Task 与集成证据。具体命令由 plan 固定。
- **环境要求**：macOS、stable 1.98、现有 target/cache，临时 HOME/TMPDIR/数据根、显式 env 白名单、Seatbelt 禁网与真实用户目录内容读取保护。不编 App native、不运行 Provider/真实进程或其他平台；这些不是本片必需的运行验收，不据此宣布其通过。
- **完成条件**：上述切片检查实际通过并记录代码版本、命令、结果与相关 diff；failed、blocked、not-run 均保留。若前置不可用则本片 blocked，不用任务勾选或 analyze 代替实际验收。

## Assumptions

- C122 调查提供职责清单，不是本片运行证据；T001 需在本片基线重新固定实现、caller、测试属性及所有已注册 worktree 指针。
- 本片收益是配置协议/锁/测试的 Locality，不声称减小公共 Interface 或提升 Depth。
- 历史 C122 runner/log 不更改、不重跑；047 使用新 runner 与新独占日志。所有 SDD 脚本显式指定本规格目录与 `SPECIFY_FEATURE_NO_PERSIST=1`，不持久化 feature pointer。
- 所有实际验证局限于声明的隔离合成环境，不代表完整 Pi runtime、C122 候选、Windows/Linux、App 或 039 整轮交付完成。
