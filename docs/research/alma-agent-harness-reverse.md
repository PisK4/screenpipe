# Alma（com.yetone.alma）Agent Harness 逆向研究参考

> **性质**：闭源 App 的界面/交互逆向研究笔记，供本 fork 的 App 迭代参考。基于 UI 操作观察、辅助功能树（AX tree）文本、以及本机可见的配套文件（`~/Library/Application Support/alma/`、`~/.alma/`）整理；不含反编译产物，不复制其源码。
> **观察时间**：2026-11-22，App 处于自动更新待重启状态（版本号未能读取，bundle `com.yetone.alma`，主窗口 1041×920 逻辑像素）。
> **范围**：Alma 模式。**Herdr 模式明确不在本研究范围**（侧边栏顶部有 Alma/Herdr 双模式切换，Herdr 全部跳过）。
> **截图索引**：`docs/research/alma-images/00–21*.png`，各节标注对应文件名。

---

## 1. 全局布局与信息架构

主窗口为三栏结构（右侧工作区栏默认收起为一条浮动 Rail）：

```
┌──────────────────────────────────────────────────────────────────────────┐
│ ●●●  [侧栏toggle] [搜索] [新建聊天]   <  >        （标题栏无标题文字）      │
├──────────────┬───────────────────────────────────────────┬───────────────┤
│ 侧边栏 270px  │  线程头部（消息数 · 工作区路径 · 运行动作⇧⌘R）│  工作区Rail   │
│              │  ┌─────────────────────────────────────┐  │  （收起时为   │
│ [Alma|Herdr] │  │ 消息流（用户气泡右对齐/助手无气泡左对齐）│  │   右缘浮动    │
│  置顶 0/3    │  │ Agent Flow 活动块（阶段芯片+可展开）  │  │   图标竖条）  │
│  PROJECTS    │  └─────────────────────────────────────┘  │  展开后为完整  │
│   Default 0  │ ┌───────────────────────────────────────┐ │  面板：文件/   │
│   未分类 22  │ │ Composer（输入区+两排控件）             │ │  变更/提交/   │
│   （行列表） │ └───────────────────────────────────────┘ │  终端/浏览器/ │
│              │  上下文建议芯片（仅空状态）                 │  工具/产物    │
│ [···][重启更新]│                                          │               │
│ [结晶区💎]    │                                           │               │
└──────────────┴───────────────────────────────────────────┴───────────────┘
```

要点：

- **标题栏即状态栏**：运行中时窗口标题变为「进行中 · <线程标题> — Alma」（macOS Dock/⌘Tab 同步可见）；空闲时是线程标题。这是把"Agent 正在干活"这个事实推到窗口系统层面的做法（图 `11-after-send.png` 的 a11y 记录）。
- 线程头部三件套：`N 条消息`、`工作区路径按钮`（点击可达）、`运行动作 ⇧⌘R`。头部信息密度极低，把常用元数据收纳为可点按钮。
- 首页空状态：吉祥物图 + 「今天聊点什么？」 + 一句副标题「一个想法、半句话、一段粘贴——剩下交给 Alma。」（图 `00-initial-window.png`）。
- **空状态建议芯片**：5 个 pill 按钮，内容随最近工作上下文轮换（观察到三批不同文案，均为英文、指向用户正在进行的具体任务，如 "Commit the staged screenpipe GLOSSARY.md"、"Summarize SDD 008 ACP preset connections spec"）。即：建议不是写死的模板，而是模型根据近期会话生成的可执行下一动作。

## 2. 侧边栏（图 00/01/02/15/21）

| 区块 | 细节 |
|---|---|
| 顶部双 Tab | `Alma` / `Herdr` 两个模式入口（分段控件）。本研究只覆盖 Alma。 |
| 置顶 | `⌄ 置顶 0/3`——**最多钉 3 条**的侧边栏快捷区；空态提示「右键对话并选择固定到侧边栏」。 |
| PROJECTS | 标题行右侧 `1 / 22`（1 个项目 / 22 条会话归属已分类）；`选择目录...` 按钮；项目可折叠；每个项目显示容量徽标（Default=0、未分类=22）。 |
| 会话行 | 两行式：标题 + `最后对话: 不到 1 分钟/大约 1 小时/1 天`。附加态标记：**蓝点**=新活动未读；**绿色 +N**=错过的新消息计数（+21/+191/+68）；**⭐**=收藏（如"网络安全"）。长标题截断省略。 |
| 显示全部 | `⌄ 显示全部 · 还有 17 条`——超过 5 条折叠，点击展开。 |
| 底部常驻 | `···`(More 弹出菜单)、`重启更新`（应用自更新后等待重启的持久入口）、`💎 结晶区`。 |
| 侧边栏模式 | More 菜单里可选三种：**简洁 / 项目 / GTD**（图 `15-more-menu.png`），切换整个侧边栏的信息组织方式。

**线程右键菜单**（图 `02-thread-context-menu.png`，完整项）：
在对话中查找 / 重命名 / **复制 ▸**（子菜单）/ 分享为图片... / 标记为未读 / **重新生成标题**（AI 重起名）/ 添加到收藏 / **暂缓 ▸**（子菜单）/ 固定到侧边栏 ── 选择模式 / 阅置时不标为完成 / **移动到项目 ▸** / **转为项目** / 归档 / **删除**（红色）。

> 值得抄的两个概念：「暂缓」(snooze) 是对会话的时间维度管理；「转为项目」把一条会话一键升级为带工作目录的项目。

## 3. Composer（输入区）——单线程级 Agent 控制面板

Composer 是整个 harness 暴露控制权的核心，一行图标控件 + 输入区：

```
┌────────────────────────────────────────────────────────────────┐
│ 输入消息...（textarea，自动增高；⌘Enter 发送，Enter 换行）        │
│ ◎  📎  📁 工作区名 │ ⚙ ☕High 🧊Hy4 ⌄     👁% 12%   🕶 [发送/停止] │
└────────────────────────────────────────────────────────────────┘
```

| 控件 | 行为（全部实测展开） |
|---|---|
| ◎ 让此会话持续工作 | 自主持续工作开关（运行中禁用）。**未实测切换**，避免触发后台自动任务。 |
| 📎 Attach files | 附件入口（文件选择器）。 |
| 📁 选择项目 | 弹出「项目」面板（图 `04-popover-project.png`）：搜索项目、`不选择项目（工具将使用临时目录）✓`、项目列表（带路径）、`+ 选择目录...`、`远程文件夹...`；底部两个开关：**Git 工作树**（选择项目后可开启）与 **Artifacts 模式**（使用专用目录存放 Artifact 文件）。 |
| ⚙ 工具与技能 | 弹出工具面板（图 `05/06`），见 §9。 |
| ☕ 推理 | 档位选择器，标签随档位变化（观察到 High / Max；`native-composer.json` 记录 `lastReasoningEffort:"max"`）。**对合成点击无响应，疑似原生 NSMenu**，档位全集未观测到。 |
| 🧊 Model | 弹出模型选择器（图 `08-popover-model.png`）：顶部搜索框；按提供商分组（Magpie ▾）；每行=模型名 + 能力小图标 + `256K` 上下文徽标 + 等宽字体 id（如 `auto/deepseek-v4.1-flash`）；**routing group** 单独标注（`GPT-6.1 Sol · routing group`）；当前模型打 ✓。 |
| 🕶 隐身模式 | 眼睛图标开关（隐私/隐身）。合成点击后 UI 无可见变化，未能确认状态语义。 |
| 👁% 上下文使用量 | **上下文占用百分比实时显示在 Composer 右侧**（空态 0% → 一轮对话后 12%），运行中变为主显示位之一。 |
| 发送/停止 | 空文本禁用；运行中整排控件禁用（仅 Model、上下文使用量可用），发送按钮变**红色停止**按钮。

运行态还有一个细节：无项目时 📁 显示 `Temp Works...`（临时工作区名），项目存在时显示项目名（点击进入「项目已锁定」禁用态，防止运行中换工作目录）。

## 4. 对话流与 Agent 沟通交互（核心发现，图 11/12/14）

### 4.1 消息形态

- **用户消息**：浅灰圆角气泡，右对齐（限宽约 2/3）。悬浮操作条：回应(emoji)/回复/复制/重新生成/编辑/更多 + 时间戳 `03:08`。
- **助手消息**：**无气泡**，正文直接排在画布上（与用户消息形成强对比：用户"内容"vs 助手"工作结果文档"）。操作条多一项：**朗读**（TTS）。
- 助手正文里的文件列表被结构化渲染（`📄 .gitignore（文件，16 字节）`，带类型+大小的行卡），不是纯 markdown。

### 4.2 Agent Flow 活动块（最值得借鉴的部分）

助手消息头部不是一个"thinking…"加载态，而是一条**可展开的执行摘要**：

- **阶段芯片**：`thinking phase` `exploring phase` `thinking phase` ——把整轮原始 trace（思考块+工具调用）用模型归并成命名阶段，芯片为按钮，可点击跳转。
- **汇总条**：`🧠🧭⏱ 用了 3 个工具 ⌃ ☰`（图 `14-timeline-view.png`）：模型头像徽章 + 工具用量 + 折叠箭头 + 视图切换。
- **两种视图**：
  - **展开活动**（默认列表式）：逐条渲染原始 trace——`已思考 <n 秒>` + 完整思维文本（灰色）、工具调用芯片（如 `匹配 *`）穿插排列；
  - **时间线视图**：同样的 trace 换成时间线渲染。
  - 两视图间是纯切换，不丢数据。
- **收口元数据**：`耗时 10s`（"⏱ 耗时"微文案）+ 重新生成等操作。
- **滚动跟随**：长 trace 展开时右下出现「跟随底部」悬浮按钮。

> 观察到的系统提示词片段（从思维文本泄露）：`AGENTIC EXECUTION rule`（工具调用前先给一句简短确认）、`Current emotion: cheerful but tired (fatigue 30)`（**人格带情绪/疲劳状态变量**）、语气指导（casual/slightly sassy）。说明 Alma 的行为风格不是靠 UI 调的，而是注入到执行上下文的状态变量——UI 只呈现。

### 4.3 运行态约束

运行中：Composer 全部控制禁用、标题栏滚动显示状态、有停止按钮。结束后 Composer 恢复、线程标题自动生成（取首条消息摘要）。

## 5. 工作区面板（右侧 Rail，快捷键见 §11）

7 个 Tab：**文件 / 变更 / 提交 / 终端 / 浏览器 / 工具 / 产物** + `自动隐藏工具栏`开关（图 `11` 右缘浮动 Rail 即收起态）。a11y 记录还显示有「跟随底部」等悬浮件。`ui-prefs.json` 中 `alma:workspace-sidebar-states` 按线程记录每个面板的 activeTab（files/tools），即**工作区面板状态是每线程记忆的**。

- 文件：工作区文件树（⌘P 聚焦过滤框，回车打开第一个匹配）
- 变更：git diff（⌘D）
- 提交：git 提交历史
- 终端：内嵌终端（⌘J）
- 浏览器：内嵌浏览器预览（⇧⌘J 为预览页）
- 工具：工具调用历史
- 产物：Artifacts（配合「Artifacts 模式」专用目录）

## 6. 线程生命周期与项目体系

- **工作目录是第一公民**：每条线程绑定一个工作目录；不选项目时用 `~/Library/Application Support/alma/workspaces/temp-<id>` 临时目录（实测）。工具操作全部以此为 cwd。
- 项目 = 目录 + 会话集合；`转为项目`/`移动到项目`/Default/未分类 三级归类。
- **Git 工作树开关**：选项目后可为线程开独立 worktree（隔离实验），快捷键里有「新建本地对话 ⌘⇧N（用项目本身检出而非工作树）」，说明 worktree 是默认路径、"本地检出"是显式选项。
- 线程存储：`chat_threads.db`（SQLite，含 -wal/-shm），附件在 `attachments/`，快照在 `.alma-snapshots/`（工具目录里出现过）。

## 7. 设置窗口（⌘,）——完整能力面地图

设置为独立窗口，左侧分组导航（图 `17-settings-agents.png` 可见左栏）：

```
（基础）通用 · 用户界面 · 配色方案 · 快捷键 · 聊天 · 语音 · Text-to-Speech
AI      提供商 · Agents · 快捷提示 · 记忆 · 技能 · MCP 服务器 · Plugins · 钩子 ·
        图像生成 · 网络搜索 · Token 节省 · 定时任务
电脑    Computer Use · Activity Recorder · Appshots · Chrome Relay
连接    渠道 · 远程访问(Beta) · People · Team · 个人代理
代码    项目 · Git
系统    网络 · 密钥 · 权限 · 数据 · 使用量 · 关于
```

### 7.1 通用页（模型体系）

- **工具模型**：标题/记忆/活动总结等后台任务专用小模型（实测 `auto/glm-5.3-flash`）+「测试模型」按钮。
- **视觉模型**：为看不到图片的模型描述图片。
- **Coding Agent**：`优先使用 Claude Code，不可用时回退到内置 agent`——**外部 CLI agent 优先、内置兜底**的编排策略。
- **ACP Providers**：管理 Claude Code (ACP) 等外部 agent 接入。
- 行为区：`自动批准所有工具请求`、`智能体提问或完成时通知`、`通知提示音`、`智能体工作时保持电脑唤醒`、`失焦时自动隐藏`、`按住 ⌘Q 或连按两次才退出`（防误退）。

### 7.2 Agents 页（多 Agent roster，图 `17-settings-agents.png`）

- 总开关：`启用托管 Agents`（把 managed crew 暴露给 Alma 与 Task 路由）、`允许 subagent 继续委派给 agent`（把 roster 注入 subagent prompt）、`子 Agent 的 Fast`（跟随会话；Fast 档消耗额度更快）。
- **成员列表 7 个内置角色**（色点+一句话使命）：
  Designer / Product Manager / Developer / Researcher / Operator / Planner / Evaluator，另有「恢复内置」「+自定义」。
- **单角色编辑器字段**（以 Designer 为例）：
  - 名称；**执行模式**（Generalist 等，带描述文案）
  - **允许参与路由**开关（禁用后保留在 roster 但不再被委派）
  - **偏好模型**（默认「继承父对话模型」）
  - **Fast** 档（默认跟随子 Agent 总设置）
  - **使命摘要**（一句话）
  - **关注领域**（每行一个专长，"帮助 Alma 更稳定地判断是否该路由给它"）
  - **可委派给**（勾选其他 agent，"这些链接会进入 specialist prompt，作为明确的 handoff 建议"）
  - **Specialist Prompt**（"当通过 Task 的 agent_id 调用该 profile 时，会把这段 brief 注入执行上下文"）

> 这是一份完整的**声明式 multi-agent 配置 schema**：路由可见性、继承关系、委派图、注入提示词全部由用户可编辑的字段构成，而不是隐式规则。

### 7.3 记忆页（图 `18-settings-memory.png`）

- 检索：`自动检索记忆`（对话前注入）、`查询重写`（用工具模型把对话式查询转成语义搜索词）、`最大检索记忆数`（1–20 滑杆，默认 5）、`相似度阈值`（0–100% 滑杆带「宽松/严格」标注，默认 10%）。
- 产出：`自动总结对话`（提取重要信息存为新记忆）。
- **记忆睡眠**：每天 03:00 定时整理——归档完全重复、清理过期临时记忆、合并语义近似（LLM 合并）；关机错过则下次开机补跑；被删条目进归档可恢复。有「立即运行睡眠周期」「预览下一次周期」「近期运行(9)」审计入口。
- 保留策略：临时记忆 TTL 30 天、归档保留 30 天；`导出记忆快照`。
- 模型：记忆工具模型（默认跟随通用工具模型）+ **嵌入模型**（默认 `text-embedding-3-small`）。
- 手动层：添加记忆 textarea、搜索记忆、统计（总数/自动生成/手动添加）。

### 7.4 快捷提示页（图 `20-settings-promptapps.png`）

"创建可以在聊天中通过输入 / 触发的快捷提示"——即用户自定义 slash commands（`composer.history` 里观察到用户用过 `/compact`）。另有 More 菜单的「管理提示词应用」入口。

### 7.5 快捷键页（图 `19-settings-shortcuts.png`，共 171 项，每项可改绑/取消）

实测捕获的高频组：

| 动作 | 默认键 |
|---|---|
| 新建聊天 / 新建无项目对话 / 新建本地对话 | ⌘N / ⌘⌥N / ⇧⌘N |
| Quick Chat（悬浮小窗） | ⌘⇧Space |
| 打开线程搜索 | ⌘F |
| 发送消息（可自定义） | ⌘Enter |
| 打开设置 | ⌘, |
| 切换侧边栏 / 工作区面板 | ⌘B / ⌘⌥B |
| 终端 / 变更 / 预览 | ⌘J / ⌘D / ⇧⌘J |
| 查找文件 / 在项目中搜索 | ⌘P / ⇧⌘F |
| 分支选择器 | ⇧⌘G |
| 运行动作 | ⇧⌘R

另外存在独立的 232×384 小窗（隐藏态），与 Quick Chat 覆盖窗相符——**全局快捷键 + 迷你会话窗**是独立产品面。

## 8. 工具/技能/MCP

- 工具面板顶部三态：**自动 / 全选 / 全不选**；「自动」文案：让 Alma 根据你的消息自动选择最相关的工具（技能页为"AI 自动选择相关技能"）。
- 工具按组呈现，组头有全选框：**网络与搜索**（网络获取/网络搜索）、**项目与文件**（Glob 文件/ripgrep 搜索/读取文件/补丁编辑/写入文件/Notebook 编辑）、**MCP 服务器**（折叠组，带刷新+设置齿轮）。
- **技能 Tab**：卡片列表（名称+单行描述+勾选），分「内置技能」与用户技能两组。内置 40+：alchemy、artifact-sidebar、browser、computer-use、daily-report、discord、file-manager、image-gen、memory-management、music-gen/listener、notebook、personal-agent、plan-mode、plan-weave、poppy、presentations、programmatic-tools、reactions、references、scheduler、screenshot、self-management、self-reflection、selfie、send-file、skill-hub、skill-search、system-info、tasks、team、telegram、thread-management、todo、travel、twitter-cli/media、video-reader、voice、web-fetch、web-search、xiaohongshu-cli 等。**用户技能组与 `~/.agents/skills` 目录同源**（ponytail、grilling 等自定义 skill 均出现）——即 Alma 直接消费标准 Agent Skills 目录约定。
- 搜索框：`搜索工具与技能...`；布局切换按钮（列表/网格）。
- 进程侧证据：`alma-computer-use-mcp.mjs` 常驻——内置 Computer Use 是以本地 MCP server 形式挂进来的；Go + Node 双 `alma-server` 进程常驻（`/Applications/Alma.app/Contents/Resources/alma-server/`），另有 `alma-browser-tab`、`alma-input-monitor` 活动记录器。

## 9. 结晶区（💎，图 `21-crystallize.png`）——游戏化的注意力管理

底部钻石按钮弹出面板：

- **空槽位 1/2/3**：三个待放置槽位（把"晶核"放进去=把某主题置于注意力焦点）。
- **待产生晶核：9 个**：系统从活动/会话中持续挖出主题"晶核"排队待认领。
- **背包（休眠）**：未激活晶核列表（实测：clash verge、alma、magpie、jss、aneservicesthread、sqlx-sqlite-worker、rayon、a11y walk_element、vs code、opencode、screenpipe、screenpipe-app——与用户近期真实工作主题一致）。

> 解读：这是把「Agent 应该关注什么」做成显式、可视、可玩的控制面（槽位=注意力预算 3 个，其余休眠）。配合「时间线索」「参考」等 More 菜单入口，构成一套活动→提炼→聚焦的管线。

## 10. More 菜单其余入口（未深挖，仅记录）

侧边栏模式（简洁/项目/GTD）· 管理提示词应用 · 图库 · 现场编程 · 截取窗口 · Team · 时间线索 · 参考 · 设置 · 显示外部对话。
设置里对应的未深挖页：提供商（模型供应商管理，含 key——**截图已避开**）、Plugins、钩子、图像生成、网络搜索、Token 节省、定时任务、Computer Use、Activity Recorder、Appshots、Chrome Relay、渠道、远程访问(Beta)、People、Team、个人代理、项目、Git、网络、密钥、权限、数据、使用量、关于。

## 11. 对 Screenpipe 的可借鉴清单（按优先级）

结合本 fork 方向（本地上下文链路 + 内置 AI + Pi/ACP/Pipe + Workflow）：

**P0 —— 直接对应现有方向**

1. **Agent Flow 活动块**（§4.2）：把 pipe/agent 的执行 trace 归并成「阶段芯片 + 汇总条 + 列表/时间线双视图 + 耗时」。这正是用户在 composer 历史里描述过的"Agent 过去行为总结描述"的落地形态。数据源现成：pipe 执行记录、tool calls。
2. **Composer 的控制密度**（§3）：模型/推理/工具/项目四类控制在输入行内一行完成 + **上下文占用百分比实时可见** + 运行态自动降级为"停止"。
3. **窗口标题=运行状态**（§1）：桌面 Agent 的运行可见性不应只存在于窗口内。
4. ~~**线程右键的 AI 动作**：`重新生成标题`、`分享为图片`、`转为项目`、`暂缓`。~~
5. 对话框整体样式布局

**P1 —— 结构性借鉴**
5. **声明式 Agent roster**（§7.2）：使命摘要/关注领域/可委派给/Specialist Prompt/偏好模型 的字段化配置，路由策略对用户完全可见可编辑。可与本 fork 的 Pi/ACP 角色体系对接。
6. **分层模型体系**（§7.1）：工具模型（后台小任务）/视觉模型/Coding Agent（外部 CLI 优先、内置兜底）分离配置 + 「测试模型」按钮。
7. **记忆系统三件套**（§7.3）：对话前自动检索注入 + 查询重写 + **每日定时"睡眠"整理（去重/过期/LLM 合并，带审计与归档恢复）**。TTL 与阈值都给滑杆+解释文案。
8. **工作区面板七 Tab**（§5）：把"线程有文件系统副作用"这件事变成 UI 常驻面板（文件/变更/提交/终端/工具/产物），且状态按线程记忆。

**P2 —— 特色但需评估**
9. **结晶区**（§9）：游戏化注意力槽位（3 slots + 晶核队列 + 休眠背包）。与 screenpipe 的"活动→时间线→摘要"数据天然契合，但需要定义清晰语义再抄。
10. **侧边栏三模式**（简洁/项目/GTD）：同一数据的三种组织视图。
11. **置顶 0/3 上限**：强约束的钉选区比无限钉选更有效。
12. **空状态建议芯片**：基于最近工作生成可执行建议（英文文案在此可换成本地语言策略）。
13. **Composer 输入历史**（↑ 唤出历史，`composer.history` localStorage 键证实）+ **自定义发送快捷键**。

**明确不建议照搬**：把 tool-model 配置藏在多层嵌套设置里（Alma 的设置 41 页很深，违背本 fork VISION 的稳定性优先）；Fast 档与订阅额度耦合的表述方式（本 fork 用户自带 Provider）。

## 12. 研究方法、限制与数据位置

- 方法：macOS AX tree 全量元素提取（语义精确）+ 窗口级截图（视觉确认）+ 本机配套文件只读检查。交互均限于新建测试线程；未删除/修改任何既有会话；未开启任何可能触发后台任务的开关。
- 限制：
  - 「推理」档位选择器与若干原生菜单对合成点击无响应，档位全集未观测（已知档位：High、Max）。
  - 右键菜单的 `复制 ▸` / `暂缓 ▸` 子菜单项未能展开（点击父项会直接执行并关闭菜单）。
  - 「隐身模式」「让此会话持续工作」语义未实测确认。
  - 截图通道间歇性失败（窗口被遮挡时 CUA 拒绝捕获），部分状态仅有 a11y 文本记录。
  - 设置窗口 41 页只深挖了 通用/Agents/记忆/快捷键/快捷提示。
- 数据位置（逆向取证用）：
  - 线程库：`~/Library/Application Support/alma/chat_threads.db`
  - UI 偏好（localStorage 快照）：`~/Library/Application Support/alma-native/ui-prefs.json`（16 键，含 `alma:workspace-sidebar-states`、`composer.history`、`alma.threadDrafts`、`alma:artifact-sidebar-pinned-threads` 等）
  - Composer 档位：`~/Library/Application Support/alma/native-composer.json`（`lastReasoningEffort`）
  - 常驻进程：Go + Node `alma-server`、`alma-computer-use-mcp.mjs`、`alma-browser-tab`、`alma-input-monitor`
  - 运行数据：`~/.alma/cache/activity-recorder/`、`~/Library/Application Support/alma/workspaces/`

### 截图索引

| 文件 | 内容 |
|---|---|
| `00-initial-window.png` | 首页空状态（吉祥物+建议芯片+Composer） |
| `01-sidebar-expanded.png` | 侧边栏展开（+N 徽标/星标/蓝点） |
| `02-thread-context-menu.png` | 线程右键菜单全项 |
| `04-popover-project.png` | 选择项目弹层（Git 工作树/Artifacts/远程文件夹） |
| `05-popover-tools-skills.png` | 工具面板（分组+自动/全选/全不选+MCP） |
| `06-popover-skills-tab.png` | 技能 Tab（内置技能卡片） |
| `08-popover-model.png` | 模型选择器（分组/上下文徽标/routing group） |
| `11-after-send.png` | 运行态（思考中/停止按钮/工作区 Rail/临时工作区） |
| `12-assistant-reply.png` | 助手回复完成态（消息操作条） |
| `14-timeline-view.png` | 时间线视图（用了 3 个工具 + 已思考展开） |
| `15-more-menu.png` | More 菜单（侧边栏模式/全部入口） |
| `17-settings-agents.png` | 设置·Agents（roster+总开关） |
| `18-settings-memory.png` | 设置·记忆（检索/睡眠/保留策略） |
| `19-settings-shortcuts.png` | 设置·快捷键 |
| `20-settings-promptapps.png` | 设置·快捷提示（slash commands） |
| `21-crystallize.png` | 结晶区弹层（槽位/晶核/背包）
