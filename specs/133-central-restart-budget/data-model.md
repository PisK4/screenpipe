# 133 进程内状态

无持久化实体或schema。CentralRestartBudget每个monitor task一份，随task退出丢弃，不全局共享。

| 状态 | 约束 |
|---|---|
| timestamps | 实际成功重启的Instant；每次成功调用最多追加一个，即使两个handler均重启 |
| exhausted | 初始false；记录后数量>=3置true；记录时不因过期清理而置false |
| window/limit | 保持300秒、3次；只为映射原测试允许内部构造指定值，不新增设置 |

状态迁移：

1. 轮首仅exhausted时retain(age<window)，len<limit才清exhausted。
2. 记录时push(now)，retain(age<window)，len>=limit才置exhausted；返回本次是否达到阈值。
3. 读取状态/数量不清理、不读系统时钟。
4. 四调用点仍自行处理model_restart_pending、central_restarted_this_cycle与日志。

时间由caller交入既有Instant::now位置。Instant时序保持原duration_since语义，不顺手改为saturating、排序或去重；同刻多次重启仍分别计数。纯测试以人工时刻覆盖严格300秒边界、恢复、再耗尽和未清sticky状态。
