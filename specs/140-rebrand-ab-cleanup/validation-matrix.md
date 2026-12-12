# 140 验收收口矩阵

> 2026-12-12，基于 `fix/rebrand-ab-acceptance@e28b5efa8` 的现有证据整理。这里拆解既有 T020／T021，不新增完成标准或任务。`部分通过` 不等于任务通过；原始命令、版本、退出码和限制以 [acceptance.md](acceptance.md) 各批记录为准。

## T020：保留功能与安全边界

| 原有检查 | 已有证据 | 当前结论与下一步 |
|---|---|---|
| 退出产品 token 后原生启动 | 官方签名构建／原子替换／冷启动；已安装 App 采集运行 | 部分通过。真实用户档案不作为无产品 token 的隔离档案；仍缺隔离原生启动的整链证据 |
| 授权持续写入与查询 | 真实有界窗口 88→120、重启后独立窗口 136→152；`e28b5efa8` 的隔离 `/add`→`/search` | 部分通过。前者只读计数，后者是合成转写的进程内产品路由；不能相加为同一原生采集整链 |
| 连续两次重启恢复 | 39966→94841→8390，均正常退出／重开并自动恢复采集 | 恢复已观测；两轮原 90 秒增长断言均失败。A 轮异常丢样，B 轮计数恒 0 且基线时间戳为空；不改判据、不重复重启求绿 |
| 无新增产品 token 等待、单 DB writer、热路径／资源 | 有界 CPU／RSS、writer 降级／停滞／竞争／reopen 计数；本地认证与 Pipe token 局部测试 | 部分通过。健康计数不证明唯一 writer 或 token 初始化无等待；仍需针对实际启动链的观测／隔离夹具 |
| OS 拒绝、暂停、过滤、PII、低盘、完整性、坏 store | 原生隔离八组、SQLite 恢复、PII SQLite／hybrid HTTP、设置坏配置保护等分批记录 | 部分通过。逐项对应旧证据和缺口，不能用总通过数替代完整矩阵 |
| HTTP／CLI／SDK／MCP／Pipe | CLI 本地 HTTP、Pipe 安装／workflow 路由、MCP 六分支、`/add`→`/search` | 部分通过。真实客户端握手与受影响接口完整认证矩阵未闭环 |
| macOS／Windows／Linux 官方入口 | macOS 局部通过；Windows／Linux 原生环境不足 | Windows／Linux blocked；不以 macOS 或 mock 代替 |

## T021：档案、失败保护与撤回兼容

| 原有检查 | 已有证据 | 当前结论与下一步 |
|---|---|---|
| 旧字段无效、设置／Provider／OAuth 引用／Agent／语言／本地认证保真 | `store::tests::synthetic_settings_profile_survives_product_save_and_reopen` | 单一设置档案局部通过；需与其他内容位于同一合成数据根后一起经历产品保存／重新打开 |
| workflow scopes／ID／内容／截图身份 | `guide-storage.test.ts` 的 stored catalog roundtrip、workflow catalog 路由 SQLite／Parquet 用例 | 局部通过；不能只把 JSON 文件摆在相同目录而不调用其产品读写路径 |
| Pipe 配置／本机目的地／执行历史 | `eae5b2446` 两项配置与坏配置回归；SQLite execution history reopen | 局部通过；配置和历史尚未与设置、workflow、录制记录共同验证 |
| 录制记录非退役内容保真 | SQLite／Parquet 路由、恢复与读取的独立夹具 | 局部通过；需要同一合成档案中保存后关闭／重开，比较稳定 ID、文本和元数据 |
| 坏配置不覆盖原件 | 设置结构性坏配置、Pipe 坏 YAML／未知目的地回归 | 局部通过；一体化档案仍需确保失败不损坏其他内容或 last-good |
| 代码撤回后的运行兼容性 | 隔离反向补丁 `git apply --reverse --index --check` | 只证明差异可反向应用，不是撤回后运行。不得对真实档案演练，不使用 `git reset` 或改写 migration |
| E1–E8、FR／SC 最终结论 | `acceptance.md` 各批证据；T020／T021 `[ ]` | 待上述证据整合；T020 未完成时不能宣称 T021 整体完成 |

## 执行边界

- 下一切片只在一次性合成根内连接现有产品存储入口；不读取真实录制、凭据、Keychain 或用户配置。
- 原生测试只走官方 `test:tauri` 与机器级队列。不能因依赖或队列失败改用裸 Cargo／Tauri；普通 crate 可以离线定向测试，不共享主 checkout 的 target。
- 覆盖门禁现有九项缺映射仍为失败，不修门禁制造通过，不把新回归计作跨平台或完整 App 运行证据。
- 不启停、重装现用 App，不改变用户设置，不处理安装备份；不合并、push、发布或恢复 141 deferred 项。
