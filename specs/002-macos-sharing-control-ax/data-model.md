# Data Model: 当次分享控制分类与帧计划

**代码基线**: `e9a54cfd8ef9d01f415d26a027dff1f0e366b1d2`  
无持久 schema、设置或 migration 变更。

## SharingControlError

- `PermissionUnavailable`：全局权限不满足，不能变成按 PID 隔离成功。
- `Busy`：非阻塞共享锁暂不可用。
- `Unavailable { stage: &'static str, cause: String }`：固定操作名和 native 状态，不存属性值。

合法无匹配使用 `Ok(Vec::new())`；只有完整检查才能返回可信成功。实际 absent/unsupported 映射必须经原生取证；不通过就阻塞分类改动。

## SharingControlCache

沿用单个有界缓存：

- `surfaces: Vec<Surface>`：原始 backdrop 过滤后的 scene，保留全字段。
- `pids: Vec<i32>`：已排序去重的查询进程。
- `ids: Arc<HashSet<(u32, i32)>>`：仍在 scene 中的正向识别身份。
- `complete: bool`：成功结果才能复用。
- 新增 `policy: Option<Arc<Policy>>`：身份必须与本次 `Arc::ptr_eq`。

复用条件：complete、surface 全字段、PID 集、policy 身份都匹配。失败或继承当次失败集合时使用 `complete=false, policy=None`；只有完整成功结果才保存 `Some(policy.clone())`，不另建失败标记字段。没有跨帧永久失败名单；失败下一次 prepare 重查。多显示器仍复用既有全局缓存边界，测试确认跨 scene 不串用。

## SharingControls

- `ids: Arc<HashSet<(u32, i32)>>`：完整查询 PID 的正向识别 ID。
- `failed_pids: HashSet<i32>`：本次 prepare 内尚未完整查询的 PID。

规则：失败 PID 的全部 surface 保留并置 allowed=false，不能因旧 ids 被过滤掉；完整 PID 的正向控制 surface 才按原语义移除。基础 user-policy false 永不变 true。

## 当次 prepare 的状态

1. 从当前 policy、原始 scene 及基础 allowed 进入分类。
2. query 完整 → 可信 ids；可隔离失败 → failed_pids；全局权限失败 → withhold。
3. 生成保持一致的 SceneMetadata 与 operations。失败 PID 不贡献 base 允许或 Restore。
4. after 继承已有失败集合，不能当次解除；其余进程维持原始 scene/native 复核。
5. after 新增失败或控制 ids 改变 → 当前 operations 不适用，拒绝并有限重试。
6. scene/native/policy 均一致 → publish；下个 prepare 从空继承集合重新查询失败进程。

scene 的 identity/geometry/order/alpha 变化继续拒绝旧操作。title 变化采用包含 failed_pids 的 allowed 判定；policy 更新使帧与缓存失效。

## PreparedFrame 与 restore

不改变持久格式。每张帧继续拥有自己的 policy、scene、base 和 Draw 操作，发布前验证 generation。已有 layer cache 的 key（monitor/window/PID/geometry）与 policy 约束不放松。

禁止路径：失败 PID 的旧 layer 被恢复；已排除窗口因查询成功变为 allowed；after 变化后复用旧操作；局部隔离把全局未授权吞掉。

## 验收记录

记录新 ID/timestamp、保存图中的合成序号、零禁止像素和场景版本。图片文件持久化与 App 的持久历史分开；不得保存用户真实窗口标题、凭据或屏幕原文作为 fixture。
