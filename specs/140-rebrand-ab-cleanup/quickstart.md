# Quickstart：实施后如何验证 A＋B

## 当前状态（2026-12-12）

本轮已进入实施后的验收收口，不再是只有规划。A／B 主体实现已合入 `Master`；安装器 locale 修复与验收证据分支随后分别以 `--no-ff` 合入 `Master`，合并提交为 `b87113883` 与 `6a10b7ec9`（验收分支包含完整历史与证据，不只是最新提交）。安装器修复虽通过测试与只读预检，仍未用于完整安装，历史收据仍为 `launching`。本机两次真实重启的原增长断言仍失败；同档案与撤回探针只补局部证据，因此 T020／T021 未完成，合并不代表验收通过。具体状态见 [spec](spec.md#当前状态与收口边界2026-12-12)，下一步见 [plan](plan.md#当前收口顺序2026-12-12)。

同一合成档案的 seed → workflow 保存 → verify 三阶段已通过，覆盖设置、workflow、Pipe 配置／历史及录制记录的共同读写保真。2026-12-13 又在隔离旧基线上运行两个撤回读探针：原样新档案的 settings 被拒，人工布尔变体可读但不是支持的降级路径。两批均只补局部证据，不等于完整 App、真实采集、受支持回退或三平台通过；旧基线探针源码、精确命令与限制见 [acceptance 撤回探针记录](acceptance.md#t021-代码撤回后的运行探针2026-12-13局部证据)。

以下为原计划阶段的复现顺序，不是当前所有命令均已通过的报告；实际已跑／未跑、失败与限制以 [acceptance.md](acceptance.md) 各批记录为准。命令从实际承担该切片的隔离 worktree 执行，并记录它与被测源码的关系；遵守 `docs/TESTING.md`、`docs/macos-dev-builds.md`。完整命令与对应关系见 [plan.md](plan.md#validation-plan)。

## 前提

1. 先记录 `git branch --show-current`、`git rev-parse HEAD`、`git status --short`，核对基线差异。使用当前工作树既有 Bun／Rust 工具链；不升级依赖来掩盖失败。
2. 原生仅用官方构建队列，先确认共享队列与 sccache 可用；不可用写 blocked。不要裸跑 Tauri／其 Cargo crate。
3. 准备独立临时根和端口、合成配置：新装；含旧产品 token／autoUpdate／registry slug 的旧档案；含用户 Provider／OAuth 引用和本地 api_auth 的旧档案；坏 JSON／不可读 store；已存 Agent／workflow scopes／Pipe／历史。只放虚构凭据，不复制真实数据目录或 keychain。
4. 启用受控 mock source 与请求日志，记录尝试数而非只数成功响应。禁止到旧账户／托管 AI／商店运营目的地的请求尝试必须为 0；C01／C08／S09 按既有例外单独区分，不称全产品断网独立。

## 顺序

- **先基线**：T002 记录相关测试原始 passed／failed／blocked，不跑无关全仓。
- **US1**：按 E1/E2 跑设置／入口／workflow／错误测试。先确认 T006 已把原有 CLI 测试改成 login／whoami／logout 均未知子命令；旧测试通过不能证明新目标。旧设置加载、保存、连续重启两次；非退役字段前后比较；坏 store 保留原文件；旧产品 token 不读写；本地 API key 正／负认证用例均保留。
- **US2**：按 E3/E4 跑显式文件／URL／bundled／shared 安装、本地编辑与运行。无 source 的 registry:slug 拒绝且零网络；两个非 bundled 默认项移出引导，其他 slug-only 官方发现／安装也退出，已有任务和两个既有 bundled 项可用；本地认证开启时先等 IPC key，延迟／失败不产生未认证写入、就绪后成功；安全 adoption、权限预览、receipt、连接准备与调度正常；目录／发布／审核／计数／隐式更新不可达。锚点与防复活清理不能删。
- **US3**：按 E6 跑类型、相关单测、workflows editor、bindings、cached i18n 和覆盖检查。新装 system、已有 locale 优先；ACP disabled 与本地 scope 保留；核对 E2E 文件改名后 map／COVERAGE 的引用；CI 只静态核对单版本参数和 artifact 链，不运行发布。
- **原生保留回归**：使用官方 E2E 构建和现有测试 harness 的临时档案／端口配置。没有产品 token 时启动，完成授权录制、持久写入、查询与重启恢复；采样确认无新增 token 等待或第二 writer。暂停／过滤、拒绝授权、PII、低盘和损坏隔离用现有故障 fixture 验证，禁止在真实磁盘制造故障。尚无 fixture 的项目必须补任务或记 blocked，不猜启动参数。
- **收口**：E7 按 T019 逐例决策后通过 harness 运行本地确定性 eval，缺失 fixture／历史对象记 blocked；不直接执行未物化 grader，不把历史 base/oracle 通过当作当前行为证明；E8 逐条审查定向残留和安全保留项。历史／迁移／第三方命中记保留依据，不追求词典全零。

## 结果记录

更新 [acceptance.md](acceptance.md) 的 E1–E8：时间、被测 SHA、未提交 diff、精确实际命令、退出码、环境／fixture、关键断言及产物。新测试未创建前不得声称命令可直接通过；已删／改名测试用最终名称同步 plan。真实 Provider／OS／三平台条件不足分别标 blocked 或 not-run，mock 通过不能替代。

初始规划阶段不启动 App 或安装／替换本机 App；后续用户已于 2026-12-12 授权本机编译安装与有界验收，实际结果和未关闭边界见 acceptance。该授权不等于任意重跑、修改真实用户设置／数据或发布授权。本次状态同步不操作 App、读取录制正文或真实凭据、不花费模型调用额度、不触发发布。
