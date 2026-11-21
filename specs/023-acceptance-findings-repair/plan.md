<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Findings 修复技术计划

完整文件清单、接口、步骤与精确命令见 [实施计划](../../docs/superpowers/plans/2026-11-21-sdd-acceptance-findings-repair.md)。

三个独立验证面：
1. FR-001：手写 zh-CN 词典 + 活动无数据错误的 GT 调用，Bun/Vitest、离线快照和浏览器 mock 验证。
2. FR-002：既有 VisionReason 增加非故障锁屏原因，同步 CLI 与桌面暂停白名单；不改时钟和采集行为，运行分类/CLI/指标/watcher 回归。
3. FR-003：退出说明根据保留搜索设置追加完整本地化句子，原生状态组合测试；不改退出执行路径。

原生检查只使用官方队列；阻塞、未运行与实机证据边界如实记入 acceptance。不重启生产 App、不处理用户数据，不创建 PR、不推送或发布。
