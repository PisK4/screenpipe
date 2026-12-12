# 140 验收收口矩阵

> 2026-12-13，更新至 `Master@207e3280f` 与撤回探针证据。这里拆解既有 T020／T021，不新增完成标准或任务。`部分通过` 不等于任务通过；原始命令、版本、退出码和限制以 [acceptance.md](acceptance.md) 各批记录为准。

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
| 旧字段无效、设置／Provider／OAuth 引用／Agent／语言／本地认证保真 | 原设置回归；同档案 `seed_shared_synthetic_profile`／`verify_shared_synthetic_profile` 经 plugin-store 保存／重开并比较完整 JSON 与 last-good | 同档案合成路径通过。只证明夹具所列旧字段不改变 recording settings 投影，未验证完整 App 初始化、真实 OAuth 或 Keychain |
| workflow scopes／ID／内容／截图身份 | 同档案 Vitest 经 `disk-storage.ts` 保存五类 scope、catalog／profile 和备份；原生 `read_catalog` 读回同一 catalog，frameId 对应同档案 SQLite 帧 | 同档案合成路径通过。仅 plugin-fs IPC 被磁盘适配器替换；不证明真实 AppLocalData 解析，profile 在原生阶段仅比较原字节 |
| Pipe 配置／本机目的地／执行历史 | 原配置回归；同档案真实 PipeManager 保存、新 manager 读取，SqlitePipeStore 同 DB 的 completed／failed 历史及 scheduler 关闭／重开全等 | 同档案合成路径通过；未运行调度器／执行器，不等于真实任务执行或 App 重启 |
| 录制记录非退役内容保真 | 同档案经 DatabaseManager 写入合成帧／OCR／音频转写，关闭／重开比较完整读取结果、稳定 frameId 和媒体哈希 | 同档案合成路径通过；非真实设备采集／HTTP 写入，媒体为占位字节，不计播放或解码通过 |
| 设置坏配置不覆盖原件 | 原设置／Pipe 坏配置回归；同档案未知 Provider 协议 typed read 失败后，坏主文件与健康 last-good 字节不变 | 此合成负例通过；未覆盖所有 OS／权限／低盘故障，健康还原由夹具执行，不计产品自动恢复 |
| workflow 坏 primary／backup 不覆盖原件 | 同档案 catalog／profile 各测试坏 primary 回退健康 backup、两者坏时 save 拒绝且原件不变 | 此合成负例通过；未证明真实 Tauri IPC 故障，负例后仅由夹具还原健康文件 |
| 同一合成根跨组件读写 | `evidence/2026-12-12-shared-synthetic-profile/` 三阶段串行各 1 passed；workflow 前后七个原生文件 SHA 全等，原生重开后四个 workflow 文件 SHA 全等 | 本切片通过。测试映射同根，不代表生产目录同根；MockRuntime＋合成 SQLite＋JS IPC 适配器，不代替完整 App 或撤回后运行 |
| 代码撤回后的运行兼容性 | `evidence/2026-12-13-rollback-run/`：基线 `8e988da80` 的两个精确撤回探针；原样副本与独立布尔兼容变体；三份日志的 test target 名称一致，执行时二进制字节身份未固定（见更正记录） | 撤回旧基线对原样新档案拒绝 typed settings，固定错误且未覆盖原件；同根 workflow／Pipe／历史／录制内容仍可读。仅把副本 `autoUpdate` 改为布尔值的人工适配变体可读，但旧代码会从退役 `user.token`／`user.name` 推导录制身份；这不等于支持的降级路径。完整 App 启动及 T020 依赖仍未闭环 |
| E1–E8、FR／SC 最终结论 | `acceptance.md` 各批证据；T020／T021 `[ ]` | 待上述证据整合；T020 未完成时不能宣称 T021 整体完成 |

## 执行边界

- 已完成切片只在一次性合成根内连接现有产品存储入口；剩余隔离补证沿用此边界，不读取真实录制、凭据、Keychain 或用户配置。
- 原生测试只走官方 `test:tauri` 与机器级队列。不能因依赖或队列失败改用裸 Cargo／Tauri；普通 crate 可以离线定向测试，不共享主 checkout 的 target。
- 覆盖门禁现有九项缺映射仍为失败，不修门禁制造通过，不把新回归计作跨平台或完整 App 运行证据。
- 不启停、重装现用 App，不改变用户设置，不处理安装备份；不合并、push、发布或恢复 141 deferred 项。
