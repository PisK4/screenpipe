# Contract: 分析失败与脱敏

**状态**：设计合同，尚未实施。对应 FR-004、FR-009 与 SC-002、SC-005。

复用 `lib/chat/provider-errors.ts` 与现有字段校验。分类由本地已知错误码、HTTP 状态和受控的运行时错误判定产生；用户可见信息与日志不包含未受信任的原始异常。原生公开命令继续返回既有 Result/string 形状，新增配置错误使用固定标识，前端映射为本地化说明，不新增公共错误协议。

| 分类 | 用户说明与操作 | 请求/重试合同 |
|---|---|---|
| 未配置 | 尚未配置 AI，打开模型设置 | 0 次模型请求 |
| 旧托管配置 | 当前条目需要选择自带 Provider，打开原条目编辑 | 所有桌面 raw Pi 入口都不建议购买/登录来修复；0 次托管请求 |
| 未绑定旧项不支持/缺失 Provider | 指出配置项需要选择受支持连接 | 未知值使用 unsupported 分类，不冒充旧 Cloud；保留原字段。已有有效绑定时旧 provider 缺失/null/未知不单独报错，执行依据连接协议 |
| 引用失效 / 默认歧义 | 重新选择配置或设定唯一默认项 | 不选首项、不发请求 |
| 连接不存在 / 协议不支持 | 指向所选 preset 的连接设置 | 对应 `missing_connection` / `unsupported_protocol`；不回退旧字段或其他连接 |
| endpoint / model 无效或禁用 | 提示修复对应连接或启用模型 | `missing_endpoint` / `missing_model` / `disabled_model` 及 URL/网关检查均在调用前失败 |
| 缺协议必需凭据 | 提示补充所选连接凭据 | `missing_credential`；不发请求，不误要求无 key 本地服务填写假 key |
| 迁移冲突 / 保存失败 | 保留配置并提示检查连接或重试保存 | 不清空旧 key、不覆盖冲突连接；不以分析重试绕过 |
| 认证失败 | 检查所选 Provider 的凭据或 OAuth | 不建议产品套餐；不更换目标 |
| 超时 | 提示重试或检查目标状态 | 用户重试及既有运行时重试保持目标/model；支持取消 |
| 服务不可用 / 模型不可用 | 检查本地服务、endpoint 或模型 | 不清配置、不恢复 Cloud |
| 未分类错误 | 固定“本次分析失败，请检查配置后重试”及非敏感关联标识（已有时） | 不回显原异常 |

## 输出限制

Chat、两处 preset 编辑器、连接检查、每日总结，以及 Activity/首启总结/Workflow/定时 Pipe 共享 raw Pi 入口的错误出口、日志与事件均使用同一安全原则：

- 不输出 apiKey、产品 token、Authorization header、完整 endpoint（可能含 userinfo/query）、上游响应 body、上下文或完整分析回答。
- 不把截取前 120 字符等同脱敏。事件仅记录受控分类、操作类别和非敏感状态，不附 raw message。
- 可以在 UI 以已有安全名称和字段标签定位条目；不把原始 Provider 字符串、URL 或模型回答拼进诊断日志。
- HTTP 响应可在本地用于分类，但不能原样成为 thrown message；未知情况必须固定兜底，不能因既有 helper 返回 null 就落回 raw error。
- 正常模型回答不转为错误；既有真实 safety refusal、ACP permission、独立组织 billing 等非目标语义保留。不能通过全局字符串替换误改这些路径，也不能借组织 billing 提示恢复桌面 Cloud。

## 故障隔离

失败仅结束本次分析和所属 Pi 操作。不得改变录制设置、暂停/过滤、存储保留、PII 释放、本机 API 认证、OS 权限或 DB writer。修复 Provider 后可用新配置重试。认证/超时/不可用不能被识别为设置损坏而触发 last-good 恢复。

故障 fixture 使用合成敏感标记：在 key、URL query、上游 body 和提示上下文分别放不同 marker；断言 UI、captured logs 与 emitted events 均不含这些 marker。正常成功结果可以包含测试指定的合成响应，但不写入失败诊断。实际凭据不进入验收附件。
