<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Findings 修复任务

- [x] T001 核实所有 F-xxx、记录基线与授权边界、创建独立 fix worktree。
- [x] T002 [FR-001] 词典与中文无数据错误回归、最小修复、离线提取与视觉验证。
- [x] T003 [FR-002] 非故障锁屏原因及 CLI/桌面消费端同步，分类/健康保护回归；原生已知失败保留在 acceptance，不声称全绿。
- [x] T004 [FR-003] 保留搜索退出说明、全状态矩阵与本地化验证。
- [ ] T005 记录精确 eval 与限制，审阅 diff，仅在本轮 worktree 提交，保持主 checkout WIP 不变。
