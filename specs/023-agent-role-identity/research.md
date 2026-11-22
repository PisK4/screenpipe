<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Research: 智能体身份与对话归属

**基线**：`b9126e439`；实施基线为 [024](../024-agent-terminology/spec.md) 合入后的 `Master-2`。以下结论来自静态代码核对与用户确认；未启动应用或调用真实 Provider。

## D1 载体：复用 024 改名后的 `AIAgent`

- **Decision**：智能体直接使用 024 改名后的既有记录，增量字段 `displayName`、`avatar`、`specialty`；不新建实体、文件或第二套迁移。
- **Rationale**：该记录已经承载 prompt、模型与 `connectionId` 绑定，且被 Chat、Pipe、Workflows、CLI/MCP 按 `id` 引用。新建平行实体需要双向同步与新的迁移，违反「先复用」原则。
- **Alternatives**：新建独立实体并让原记录引用它——会引入两处可编辑身份与额外一致性风险；单独 JSON 文件——绕开设置写入队列与 last-good 恢复。

## D2 显示名与 ID 分离

- **Decision**：`id` 保持稳定且不可由用户编辑；`displayName` 为可选展示名，接受 Unicode，trim 后 1–40 字符，保存时做忽略大小写的唯一性校验；空值回退到可读化旧 ID。
- **Rationale**：现编辑器把名称直接写 `id`，校验仅允许 ASCII（`components/settings/ai-presets.tsx:1353`、`lib/utils/validation.ts:476`）；保存时又把消失的 ID 视为移除并改派引用（`lib/ai-preset-deletion.ts:36`）。不拆开就会出现「改中文名导致历史漂移」。
- **Alternatives**：允许直接重命名 `id` 并批量改引用——破坏 Pipe/CLI/MCP 契约，且无法原子回滚。

## D3 会话固定绑定

- **Decision**：会话在发送首条用户消息时写入 `agentId` 并附加 `agentBinding: "fixed"`；已形成的会话不被全局选择、恢复事件或删除重分配改写；无标记的旧会话仅展示「上次使用」。
- **Rationale**：该字段当前是「最后使用」，会被输入框切换、历史恢复与删除重分配覆盖（`lib/chat-storage.ts:816`、`components/hooks/use-chat-conversations.ts:1571`、`components/standalone-chat.tsx:377`）。仅凭该字段无法证明整段会话属于某个智能体。
- **Alternatives**：逐消息记录——迁移与展示成本更高；新增独立字段——与 `agentId` 重复，增加同步面。
- **去重兼容**：`lib/chat-dedup.ts` 的身份要求首条用户消息的 id 与 timestamp 完全相同，不同智能体即使开场文字一致也不会合并；保留该规则并补回归。

## D4 默认对话智能体

- **Decision**：新增 `Settings.chatDefaultAgentId`，与后台读取的 `defaultAgent` 分离；新装为 Bob（`local-ai`）；升级时若缺失且恰有一个默认则初始化，零个/多个则留空并请用户选择。
- **Rationale**：`defaultAgent` 同时被每日总结、首启总结等后台路径读取；复用它会改变后台行为。当前聊天默认事实上等于记忆键里的「上次选择」，无法同时满足「默认 Bob、临时切换不改默认」。
- **Alternatives**：继续用「上次选择」当默认——用户已确认默认与上次使用分开；把后台默认改成聊天专用——会破坏后台选择规则。

## D5 头像文件位置

- **Decision**：本机导入头像存于 `~/.screenpipe-avatars/<uuid>.png`，目录 0700、文件 0600；导入前校验规范化路径不落在 `app_data_dir`、`~/.screenpipe`、运行时自定义数据目录或 asset scope 内，否则 fail closed。
- **Rationale**：asset scope 为 `$APPDATA/**` 与 `$HOME/.screenpipe/**`（`src-tauri/tauri.conf.json:115`）；自定义数据目录还会在启动时被追加授权（`src-tauri/src/main.rs:1223`）。`app_cache_dir` 虽在 scope 外但可被系统清理；`store.bin` 会因图像字节膨胀加密快照。home 下的独立 dotdir 持久、每用户、跨平台且不在现有 scope。
- **Alternatives**：`app_data_dir`——仍在 `$APPDATA/**` 内；`app_cache_dir`——可能被系统清空；存 `store.bin`——膨胀与快照风险。

## D6 本机导入流程

- **Decision**：导入完全由 Rust 命令负责：Rust 侧打开原生文件对话框并持有源路径，按内容嗅探 PNG/JPEG/WebP，限制输入 8 MiB 与 4096×4096 解码，方形裁切后输出 256×256 PNG，去除元数据，经临时文件原子替换；返回 `local:<uuid>` 或「已取消」。
- **Rationale**：若由前端拿路径再传回 Rust，WebView 获得任意图片路径的读取能力；Rust 侧选文件可以不让路径进入 WebView。重编码同时完成格式归一、EXIF 清除与体积控制。
- **Alternatives**：前端 `plugin-dialog` + 路径参数——扩大 WebView 能力；保留原图——格式与体积不可控，且可能携带元数据。

## D7 头像读取

- **Decision**：`read_agent_avatar(avatarId)` 只接受 `local:<uuid>`，校验 ID 语法与规范化路径包含关系，拒绝符号链接与越界，返回 `tauri::ipc::Response` 的 PNG 字节；内置头像走 Next 静态资源，不经过 IPC。前端以 Blob URL 使用并在替换/卸载时释放。
- **Rationale**：头像目录在 asset scope 外，普通 `<img src="asset://...">` 不可用；窄 IPC 不暴露路径，返回有上限字节，失败可回退到占位图。
- **Alternatives**：临时扩大 asset scope——扩大所有 WebView 的读文件面；把头像复制进 `public/`——写入应用包/构建目录，升级会丢失或被覆盖。

## D8 内置头像

- **Decision**：使用用户提供的截图切割产物，5 行 × 7 列共 35 个，220×220 PNG，ID `builtin:rNcM`，文件位于 `public/images/agent-avatars/avatar-r{1..5}c{1..7}.png`。
- **Rationale**：用户明确要求；切割坐标已由边缘投影确定（列 147 + i×247，行 394 + j×247，瓦片 224，内缩 2），产物在 `assets/avatars/` 并带 `manifest.json`。
- **Alternatives**：生成新头像——用户未要求且会引入生成依赖；外链加载——离线不可用。
- **约束**：彩色仅用于头像位；列表/详情/选择器沿用现有中性信号与亮暗 token；发布前按 spec 待定事项确认素材授权。

## D9 删除与重分配

- **Decision**：保留 Pipe、活动默认与「唯一默认」的既有重分配；停止对会话 `agentId` 的改派。被删除智能体的旧会话按「智能体已移除」展示。**保留至少一个智能体**：仅剩一个时删除入口不渲染。
- **Rationale**：固定绑定与「删除后改派到默认智能体」直接冲突；Pipe 等后台引用不属于本轮范围，保持现状可缩小改动面。允许删光会牵连存储健康判定（`store_json_has_presets` 把非空列表当作健康）与两处补种逻辑，用户已选择保留至少一个，改动面最小。
- **Alternatives**：继续改派会话——破坏 FR-005；允许删光——需要改健康判定与补种，否则重启后智能体被自动恢复。

## D10 设置页拆分

- **Decision**：`ai` section 只保留 LLM provider（连接、协议、凭据、模型目录与启用）；新增 `agents` section 承载智能体列表、编辑器与默认对话智能体。同属导航「AI」组，旧深链 `?section=ai` 仍落在 provider 页。
- **Rationale**：两块内容的心智模型差异大——provider 是服务端凭据与模型目录，智能体是有身份、有提示词的助手。现有页面在同一 section 里顺序渲染两者（`components/settings/ai-presets.tsx:2603`），用户需要先配 provider 才有可用的模型。
- **Alternatives**：保留同页分区——仍需滚动与上下文切换，且新身份没有独立落点；把 provider 移到主侧栏 Connections——与浏览器/集成连接混在一起，语义更乱。

## D11 选择器只暴露身份

- **Decision**：选择器每行只留勾选、头像、显示名与状态点；移除 provider 标签、模型名、Default 徽章与编辑/复制/设默认/删除按钮。管理操作与新建统一移到智能体页（选择器保留「新建智能体」入口）。
- **Rationale**：用户按名字与头像指认智能体；provider/model 是配置细节，属于设置页。当前行含 4 个管理按钮（`components/rewind/ai-presets-selector.tsx:2461-2510`），在一个选择动作里塞进了编辑动作。
- **Alternatives**：只删按钮保留模型名——仍暴露配置细节；完全不给状态——不可执行项被选中后用户不知道为什么失败。

## D12 Bob 的默认提示词

- **Decision**：`lib/default-ai-agent.json`（024 前为 `default-ai-preset.json`）改写为生活助手语气（第一人称、口语、简短），保留 `.pi/skills` 按需加载指令与 markdown 本地路径规则；`allowed_tools` 保持 `None`（全部内置工具可用）；不改 `buildSystemPrompt()`。只影响新装与空列表补种。
- **Rationale**：该文件被 Rust `include_str!`（`store.rs:1985`）与前端（`use-settings.tsx:605`）共用，改一处两边同步。工具能力来自 Pi 内置工具集与系统提示词，不在 preset prompt 里；删掉 `.pi/skills` 那段会失去按需加载 Screenpipe skill 的入口。
- **Alternatives**：把工具清单写进 prompt——与 `allowed_tools` 重复且容易漂移；改 `buildSystemPrompt()`——影响所有智能体，超出「给 Bob 一个性格」的范围。
- **边界**：没有「未改动种子 → 覆盖」的迁移，既有用户的 prompt 不会被改写。
