# Research：A＋B 有界清退决策

基线：`8e988da80b6bcf3d2dbb2ef1ad334a26c32d57a6`。以下是静态代码核对，不是行为测试。评估来源固定为 `fix/rebrand-assessment-refresh@4f4af3f25` 的 assessment／checks 2026-12-01 段；不合入评估分支。

## R1：删产品 token 全链，保留全部本地认证

- **Decision**：先移除 workflow／账户／商店等消费者，再删 Tauri、engine 和 CLI 产品 token 接口与启动接线。`crates/screenpipe-engine/src/auth_key.rs` 只删 cloud token 函数组，不按旧评估行号截断；`find_api_auth_key`、`find_api_auth_key_for_data_dir` 等本地函数均保留。
- **Rationale**：本地认证延伸到旧评估所记 245 行以后，CLI auth／connection 仍依赖；删产品账户不是取消本地认证。
- **Alternatives considered**：继续保留固定 `cloudAccountEnabled=false` 或 legacy product-token fallback 会留下消费者与凭据依赖，拒绝。

## R2：workflow scope 属本地合同

- **Decision**：保留 `packages/workflows-ui/src/model.ts` 的 personal／team／organization／project 和已保存内容；删除账户 affordance／cloudAuthAvailable；enterprise fixture 只做中性预览命名与说明整理。
- **Rationale**：`WorkProfile.scope`、选择器与 fixture host 有本地消费者，enterprise-preview 为 `storageKey={null}` 的 fixture，不证明实时托管组织后端。
- **Alternatives considered**：整删 team／organization 会扩大到数据迁移，不接受。

## R3：Store 能力与官方代理拆开

- **Decision**：删除商业目录、publish／unpublish／review／计数／后台更新及默认官方源；保留 `/pipes/create`、`/pipes/install`、bundled 安装、`install_pipe_from_store` 的安全 adoption、deep link 与 receipt。显式共享安装必须携带或解析到用户明确给定的源；只有旧 `registry:slug` 而没有显式源时，给可操作的缺源错误，不访问官方地址、不伪报安装成功。不建设新商店服务。
- **Rationale**：现行 `pipe-install-dialog.tsx` 将 registry 输入转到 `/pipes/store/install`；后端同处理器同时拉官方详情、写本地、异步计数，不能整体删除。需将显式获取与本地 adoption 接口保留，移除官方默认与计数。`/pipes/store` 当前为本地 API auth 豁免，不能写成既有认证保障；拆分路由不得扩大豁免，保留调用认证与来源／权限安全合同。
- **Alternatives considered**：保留硬编码官方 registry 破坏退出目标；整删 registry／shared 路径破坏 U06；发明新官方源越界。上述均不采用。实施先在影响清单中固定显式源输入、调用方与旧输入失败响应，不能先删安全 adoption。

## R4：错误去产品套餐，不吞第三方错误

- **Decision**：同步处理六个 TS 消费面和 `src-tauri/src/pi.rs` 的 `HOSTED_QUOTA_CODES`／`hosted_quota_projection`；401／403／429 不直接等同于产品登录／套餐。
- **Rationale**：仅改 quota-errors.ts 会让 Rust 继续投影 retired 产品码。保留用户模型错误类别与来源。
- **Alternatives considered**：所有 quota 字样清零会丢掉真实 Provider 额度错误，拒绝。

## R5：历史锚点与安全清理不是服务消费者

- **Decision**：`PRESET_CHAIN_ANCHOR` 和已执行 migration 的匹配字符串不改；已保存 hosted 引用不改绑。`ensure_tinfoil_extension` 实际只删 App 自己的旧 `.pi/extensions/tinfoil.ts`，需保留这种有界防复活清理。版本检查、常量、devDependency、私密验证组件分别查消费者后清理；不能机械删除生产调用，也不改 attested 身份去伪造验证通过。
- **Rationale**：core Pi 两条生产启动路径调用清理函数；删除会让旧扩展复活。持久化匹配锚点不是仍在提供云服务的证明。
- **Alternatives considered**：将 screenpipe-cloud 字符串全局替换、移除一切 tinfoil 命中均不安全。

## R6：单版本 CI 不等于发布迁移

- **Decision**：A 去 consumer／enterprise flavor 参数、校验、缓存分区及相关 artifact 调用方；保持矩阵平台与 CPU 差异。不触发 workflow、不上传、签名或换 feed。
- **Rationale**：单版本要求不应消除真实硬件／平台约束；H 才负责最终发布身份。
- **Alternatives considered**：保留 consumer 当永久新品牌或同时迁移发布归属均不采用。

## R7：生成、文档和共享所有权

- **Decision**：共享 settings／store／测试 helpers／翻译／覆盖映射由整合者串行维护，B 先删、A 再整理；最终统一 i18n 与 bindings 检查。各任务就近更新行为文档及 `docs/features/README.md`，历史规格仅引用不重写。
- **Rationale**：避免多个 writer 改同文件，以及在待删除组件上浪费改名工作。
- **Alternatives considered**：A、B 两条完全独立流水线会冲突，拒绝。

## R8：用户裁决替代旧清理合同与默认引导

- **Decision（2026-12-01）**：用户选择删除 CLI `logout`，明确取代 `b90bf4bc2` 保留本地旧 token/email 清理的决定；`login`／`whoami`／`logout` 均须不可解析。用户同时选择将 `digital-clone`、`daily-email-summary` 移出默认安装，连同 next-steps／live-view 的仅 slug 官方查询／安装入口一起退出；已有任务和显式导入保留，既有 `speaker-reconciliation`、`skill-learning` bundled 项不动。
- **Rationale**：前序实现刻意保留 logout，不能把新目标冒充既有行为；新显式 source 合同与 slug-only 默认安装冲突，用户已作破坏性边界裁决。取消主动旧凭据清理入口是明确代价；旧条目惰性无效，不枚举 keychain、不引入替代清理接口、不卸载任务。
- **Alternatives considered**：保留本地清理、把两个任务改成 bundled 或指定新源均未被用户选择，不纳入本轮。

## R9：验证入口与遗漏消费者修正

- **Decision**：准确文件清单以 tasks 为准，plan 仅记责任面与验证命令。产品测试必须核对文件和非零测试匹配数；新增测试未实现不算可执行证据。T004 处置 `quota-plan-label.test.ts` 的旧套餐专属断言，E2 执行现行错误回归与 core `agent_fallback`；E4 用 `retired_enclave_extension_cleanup_preserves_other_extensions`；共享安装覆盖 `explicit_install_`／`store_install_`，不以 `install_pipe` 单一过滤证明整个矩阵。
- **Rationale**：Cargo 零匹配仍可能 exit 0；Vitest 的文件过滤不能证明每个指定文件都执行。基线 `evals/coding-agent/graders/` 缺失，历史 entitlement oracle 路径已删除。历史 eval 的 base/oracle 验证不等于当前清退通过，也不能直接运行未物化的 grader。
- **Alternatives considered**：不全量恢复缺失的 grader 树；T019 仅逐例保留历史证据、退役不适用现行门禁或补当前回归，不改写历史 oracle 伪造当前验证。缺历史对象／fixture 记 blocked。
- **消费者补充**：Store UI 与安装风险预览先拆后删；冷启动本地认证复用 `lib/api.ts` 的既有准备流程；CI 覆盖 Windows cache action 与 release-workflows 测试；CLI survey 随运营入口退出。详情与 owner 在 tasks，避免平行清单漂移。

## 已解决与剩余

设计没有阻塞性 NEEDS CLARIFICATION。实施任务 T001 固定新增测试名称、显式源合同和扫描处置清单；这是接口设计细化，不授权新产品能力。任何需要不可逆迁移或违反本地安全边界的发现须停下修订规格。现有 N3 57 失败、137 FR-010／SC-005／代码回退未验收及 C–I 均不由本轮静态研究关闭。
