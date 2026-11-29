# Tasks: Composio 账户解耦

状态：T1–T4 本地实现/指定回归完成；T5 本地文档/复核完成，真实 consumer 子项仍 blocked。依据 [spec](spec.md)、[plan](plan.md)，结果见 [acceptance](acceptance.md)。仅隔离分支本地提交，不合并/push，不冒充已安装产品。

- [x] A01 固定基线、读取产品边界与 034，保留第三方授权。
- [x] A02 运行旧 suite，记录 token mock / piStart mock 的盲区。
- [x] A03 保存 Composio 五项与 Pipe 两项基线红测；当前同一原始复现 7/7 绿。
- [x] A04 完成全产品账户清退地图，区分功能阻断、可达旧面与死状态。
- [x] T1 consumer helper：准确 endpoint/header，先探测后保存，阶段错误脱敏、同名保护（11 tests）。
- [x] T2 五卡、首启/首次运行/安装后入口同步；configured 与授权分离；邮件未验证时不自动安装/启用，日历与本地任务不受阻断（Card 11 tests，入口回归见 acceptance）。
- [x] T3 Connections/Pipe/Pi/ACP 共享 consumer 事实，实际 server id / mcp:键、unknown/needs_verification、native 权威，零旧 status 轮询。
- [x] T4 新 consumer 与旧 relay 并存，保留旧 secret；probe失败零PUT、零自动DELETE；用户在既有 Custom MCP 管理，不新增替换事务。
- [ ] T5 文档、证据与完成前复核：
  - [x] 当前功能文档、索引和 134 规格/计划同步，不改历史 evidence。
  - [x] 最终联合回归 26 files / 290 tests；App tsc 与 ACP Node syntax check。
  - [x] 原始七项症状复验全绿；保留基线 red log。
  - [x] Browser Mock 检查空账户 Gmail 卡；finish TaskSpace，停止自己的 server。
  - [x] 完成前 advisor；loadUser/账户开关调用与邮件延期提示已核；文档链接及 diff 检查结果见 acceptance。
  - [ ] **blocked / SC-005**：安全测试账户下真实 OAuth、探测/保存、重启、只读工具与撤权后失败；不以 mock 替代。

## 独立关联缺陷（非 Composio 通过结论）

边界、文件与证据单列 [related-fixes.md](related-fixes.md)：

- [x] R1 Workflows 原生助手去产品 token 门；26 native tests，UI 本地 reason 回归 33 tests。
- [x] R2 Pipe 去套餐模型改写，新候选排除退役 hosted/空模型；不生成 CLI hosted 默认 Agent；不批改用户任务。
- [x] R3 全构建桌面账户导航/旧深链/loadUser/后台验证关闭；可达 Chat 恢复改自有 Provider；通用403不提示套餐；原生登录命令明确拒绝、签名不变、bindings check。
- [x] R4 CLI login/whoami/云额度提醒退役，create/update hosted 明确拒绝；logout 仅显式本地凭据清理（CLI 222 tests）。

这些勾选只表示代码和指定本地回归，不表示 live/跨平台/发布完成。U03 官方手动更新、U06 商店/默认源、U07/U08 仍待独立实施；CLI set-default 可显式选已有旧 Agent；兼容 token 存量和死组件未全仓清理。提交纪律与授权边界见 acceptance，不伪造已完成的提交。
