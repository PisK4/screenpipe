# Contract: 本地诊断保留与反馈/客服上传链删除

**范围**: D04、D05、D06；企业管理员日志随 S07 整体删除（见 FR-014）。

## 1. 保留的本地产物与入口

- `diagnostic_logs.rs` 的本地收集、轮转、大小与隐私约束不变。
- panic/last-panic 记录、`/health`、本地资源采样文件（如 `SAVE_RESOURCE_USAGE`）不变。
- 本地日志访问保留既有纯本地入口（打开日志目录/复制路径/导出，以 U0 核对为准）；既有纯本地能力不因删除而丢失；不新增上传或云端处理替代。
- 不扩大正文收集；不放宽脱敏、轮转或大小上限。

## 2. 删除的远端链（整链移除）

- 客服日志轮询（`log-requests` 类）、请求受理、签名上传、consent 与状态广播。
- 手动反馈的签名 URL 申请、PUT 上传、confirm、任务状态生命周期。
- Tinfoil/enclave 或任何云脱敏、云摘要调用。
- 相关模块、命令、事件与 UI：`remote_support_logs.rs`、`feedback_upload.rs`（整文件）、`remote-support-log-status`、`feedback-upload-completed`、`remote-support-logs-card.tsx`、`share-logs-button.tsx` 的上传播径。
- `feedback_redact.rs` 的云 adapter；若其本地文本脱敏仍被本地诊断使用则保留，否则一并删除。

## 3. 不新增替代

- 不新增两阶段打包导出命令（如 `prepare_*`/`save_*`）、不上传、不云处理。
- 不保留命令名占位、`retired` 固定错误或 deprecated 参数。
- 若未来需要本地导出流程，另立规格，不在本轮静默加入。

## 4. 失败语义

| 条件 | 行为 |
|---|---|
| 日志目录不可读/不可写 | 明确本地错误；不上传、不删除用户文件 |
| 旧请求/任务状态存在 | 无人读取；不重放、不 cancel |
| 用户点击"日志/诊断"入口 | 只涉及本地目录/文件；无网络请求 |

## 5. 验收挂钩

- 旧请求/任务/重启 fixture：0 轮询、0 上传、0 签名 URL、0 enclave。
- 本地日志目录可访问、health/last-panic 正常。
- `rg` 复查无残留消费者；命令/事件已从绑定与前端移除。
