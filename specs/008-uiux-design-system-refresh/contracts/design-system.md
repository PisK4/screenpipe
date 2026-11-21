# 设计规范与控件合同

这是待实施的新规范设计稿；本轮没有替换 `docs/DESIGN.md`。后续基础切片在评审后把规则同步到正式文档、token、控件及其验证，不能只改文档或只改样式。

## 1. 视觉目标与规则取舍

用户首先看到当前任务、内容、可用动作和真实状态。通过对齐、间距、字重和表面差分组，减少重复副标签；保留解释操作后果、权限、隐私、错误恢复和来源所必需的文字。

| 项目 | 目标规则 | 与现有规范的关系 |
|---|---|---|
| 正文/导航/普通控件 | 复用已有 Inter；系统回退为 `ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif` | 替换正文必须为 Crimson Text、普通输入必须等宽的要求；根布局和 Tailwind 角色一致 |
| 技术内容 | `"JetBrains Mono", "SF Mono", "IBM Plex Mono", ui-monospace, monospace`，通过 `--font-mono` 统一引用；不新增下载 | 用于代码、路径、模型 ID、时间；不是所有辅助文字的默认字体 |
| 字号/行高 | 沿用 `--font-size-base` 及 `--text-*` 缩放；正文 `text-sm`/`text-base`，长文行高至少 1.5；标签与次要数据一般 `text-xs` | 不覆盖用户字号；不得把关键状态、主要控件或正文压到 10px 以下 |
| 颜色 | 保留亮/暗主题和语义角色；F1 评估 ink/bone/trace、surface、signal、phosphor 的实际色值、层级和对比度，必要时可以重新校准 token。普通选中和焦点采用可辨识的中性色；phosphor 只表达现有运行语义 | 不新增主题模式或用户调色设置；错误、警告、成功除颜色外必须有文字或图标 |
| 圆角 | 紧凑菜单/复选框 4px，普通按钮/输入/选择 6px，工作表面/弹窗 8px；`--radius` 保持 8px，已有 Tailwind 映射兼容 | 保留已实现的层级；窗口边缘、分栏、画布、时间线、全屏媒体可为 0px |
| 表面 | 平面内容用对齐、留白、分隔线；菜单/弹窗/浮动输入可用已有轻阴影 | 不给每个区块套卡片；不把所有控件强制加实线框 |
| 间距/尺寸 | 4/8/12/16/24/32px 常用间距；Button 继续复用 32/40/44px；Input/Select 默认 40px；图标操作独立点击区域至少 24×24px，主操作优先 32px 以上 | 密度按任务决定，不把留白固定为每页 40%；紧凑区与长文区分别校准 |
| 焦点 | 普通控件中性色 1px ring、2px offset；密集/裁剪区域可用内环，但必须完整可见，不能只依赖轻微边框变色 | 统一 focus-visible；对比度按实际主题与背景测量，文字一般达到 4.5:1、必要图形和焦点标记达到 3:1 |

基础切片同步更新 `docs/VISION.md` 的 Design voice 中固定留白比例为“留白用于分组和阅读，密度随任务变化”；仅修改该视觉条目。`docs/DESIGN.md` 负责完整视觉合同，VISION 保留产品方向。

`--font-ui` 为已有 Inter 的 `next/font` 变量，`font-sans` 引用该变量后接上表回退；`--font-mono` 是实际字体栈，不得自我引用。保留 `--font-workflow-heading` 给其已有使用者。为避免代码块继承到正文角色，基础切片必须检查 `components/ui/codeblock.tsx`、`components/markdown/code-block.tsx`、`components/file-viewer.tsx` 的显式字体。

## 2. 动效

- 普通 hover、pressed、选中变化以 150ms 为标准；只过渡需要变化的颜色、边框、透明度或阴影，不用全局 `transition-all` 驱动布局。
- 按钮按下要有清晰的填充/描边变化；不规定统一上浮、弹跳、波浪放大。选中项的反馈发生在该项或它的指示器内。
- Switch 保留滑块位移；Dialog/AlertDialog 保留 150ms 纯透明度开合，不能覆盖居中所需 transform；侧栏指针拖动不加宽度过渡，初始化恢复宽度不动画。
- Tabs、页面切换不为动效卸载聊天或重建组件。界面切换不影响草稿、流式输出、已选记录和滚动恢复。
- 保留全局 0.01ms、单次循环的减少动态效果兜底及 `MotionConfig reducedMotion="user"`；需要表达运行状态的组件另提供静态文字/图形。不能直接删除结束事件，也不让缩短后的无限循环闪烁。

## 3. 控件合同

| 组件 | 保留的接口与行为 | 要补齐/验证的呈现 |
|---|---|---|
| Button / `buttonVariants` | 现有 default/destructive/outline/secondary/ghost/link、default/sm/lg/icon、`asChild`、ref、原生事件/disabled | hover、pressed、focus-visible、disabled；调用方负责 busy/取消语义，不顺带新增通用加载状态 API |
| Input / Textarea / Label | ref、受控/非受控值、onChange/onKeyDown；Input `/` 键传播保护；label 关联 | 普通文字无衬线，技术输入显式 mono；`aria-invalid` 与 `aria-describedby` 可见且关联正确；placeholder 不能替代标签 |
| Select / ModelPicker | Radix root/value/trigger/item、键盘选择、Escape 关闭、焦点归还、受控/非受控值 | 触发器 6px、菜单 8px、菜单项 4px；焦点/选中/disabled 分开；长文本不挤掉箭头；弹层不超出视口 |
| Switch / Checkbox | checked/defaultChecked、disabled、事件、ref、键盘激活、可访问名称 | Switch 保留药丸轨道；Checkbox 可用紧凑 4px；开关与选择含义清楚，图标/选中不只靠颜色 |
| Tabs | Radix value/defaultValue、方向键、tabIndex、关联面板和现有 mount 行为 | 分段式与下划线式都是允许的任务内形式；同一用途保持一致，不把页面自定义 tab 强制改成共享 Tabs |
| Dialog / AlertDialog | open/defaultOpen、onOpenChange、标题、焦点约束、关闭/取消/确认、Dialog 特有覆写属性 | 8px 表面、窄窗留边、长内容可滚动；关闭按钮须用当前界面语言提供可访问名称；DialogDescription 不需要无意义的可见副标题，可只提供必要说明或正确省略关联 |

AlertDialog、Textarea、Label、Checkbox、ValidatedInput/ValidatedTextarea、ModelPicker、Popover、DropdownMenu、ContextMenu、Tooltip、Card 的字体/半径/焦点是基础切片的相邻影响面：至少检查现有使用者；只有为实现同一视觉合同必需时修改，不能留下明显互相冲突的共享默认值。基础切片要审查关闭按钮、纯图标操作和输入错误的实际可访问名称/关联；保持现有 props 兼容，若确需新增能力，只增加有默认行为的可选参数，并覆盖现有调用者。

错误信息必须与输入关联；调用方已有错误/帮助文字时复用，避免陈列页成立、产品表单仍无法获知错误。原生 `<select>` 若为 Windows WebView 遮挡问题保留，不能未经平台验证替换；`composer-settings-popover.tsx` 是已知例子。

## 4. 图标合同

| 类型 | 来源与尺寸 | 名称/状态 |
|---|---|---|
| 通用导航/动作 | 现有 `lucide-react`，常用 16px；小图标 14px、独立图标 20px；默认保持该库 2px 描边，成组使用一致 | 装饰图标 `aria-hidden`；只有图标的按钮提供可访问名称和就近 tooltip；焦点时同样可获知用途 |
| 服务品牌 | 已有本地品牌资产优先，缺失时用 Simple Icons 按需图形；一般 20/24px，在统一区域内保持原比例 | 旁边保留服务名；logo 本身不表示连接成功/失败，状态独立表达 |
| 录制/任务状态 | 与状态文字共同呈现的符号；复用当前真实状态源 | 不用装饰性的品牌色、脉冲或转圈冒充任务进度 |

不新建通用 Icon 包装层、图标注册中心或运行时换图标库。新增品牌素材时记录名称、固定来源版本、单个图标许可/品牌要求和用途；不在渲染路径临时从图标 CDN 下载。

## 5. 状态与内容验收

每种控件检查适用的 resting / hover / pressed / focus / disabled / selected / invalid；页面检查 ready / empty / loading / failed / paused / running / completed，权限或未配置状态单独列出。状态不适用时写出原因，不编造业务数据来凑矩阵。

产品文案遵循“控件和布局能说明就不重复写”。空状态保留一个主要表达和必要恢复动作；来源、权限、隐私、不可逆后果、运行失败不能因为精简而删除。辅助说明是否必要，以用户能否正确决定和恢复操作为准。
