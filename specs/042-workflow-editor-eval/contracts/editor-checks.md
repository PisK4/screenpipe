# 042 完整editor检查映射

此表定义行为意图，不将静态源码当运行结果。旧脚本是e720的344行。全部仍有效意图必须在同工具双基线中执行；已替换交互必须引用具体提交并测现行等价行为，不能以定位失败作为退役证据。当前三个替换均早于040，不是040回归：

- `000ed3f6e4ab63f77a6a4662be7c7d726a114e50`用WorkflowQuestions替换Open questions→WorkflowQuestion聊天，删除stage的Unresolved details；`d460b0f993cf8845fd6636e20b635864b2872b39`进一步只保留纯问卷表单。现测同问题可编辑/焦点离开后草稿保留/答案保存与未答问题保留；stage问题只断言原数据保留，不声称仍有该UI入口。
- `ac2930cd8d32b99d120ddf6ee74442b0a7006bff`删除1 source与Sources for折叠面板，改内联截图/recording；现测figure与reference对齐、截图开关、app/time metadata、原始detail不暴露且存储不丢。
- `5dc79cdca0c4ed3b88c7ee092afae9ceef84cc48`取消Reduce式缩放，`4f3d3d39ae897c5ae091b91155f86ba94d5a91e5`添加截图modal；现测720窄屏下modal图像实际放大、关闭恢复内联，再测recording开关；宽屏modal原图自然尺寸封顶（CSS17），不要求比已上采样的1081px内联图更宽，实测modal1280px/原图960px。

2026-11-25本片真实探针确认：Steps切换后3个article，块为contenteditable；breadcrumb Workflows返回；改名目录heading同步，稳定id未变；问题保存userCorrection含原question/answer且openQuestions不变；截图modal和recording真实可用。探针直接click未hover的透明handle曾超时，按现行hover合同后菜单通过；不是产品缺陷。legacy新context的无条件init脚本曾在about:blank产生localStorage拒绝，交付脚本必须只在指定origin注入；不忽略异常。

| 原检查 | 现行合同/需保留断言 |
|---|---|
| 入口、立即可编辑（20–28） | 唯一目标heading所在card button；显式Steps；无Edit workflow/Edit steps/Save，步骤handle draggable |
| 问题反馈（29–58） | 历史聊天入口已替换；现测问卷字段focus、输入草稿离焦再聚焦仍保留、保存答案、其余未答字段空且原问题列表/步骤问题数据不丢 |
| hover/focus/来源（59–92） | 初始3块均有文本；空闲/hover/focus opacity；内联figure无Captured text，modal放大/关闭、录制预览开关 |
| 来源对齐（93–115） | 1440/720/390实际宽度、内联figure x/右边界、无旧嵌套details、sidebar行为、Screenshots on/off关闭隐藏再恢复 |
| 步骤菜单（116–131） | 可达、Esc隐藏且焦点回trigger、外点关闭 |
| 块菜单（132–161） | 类型selector、无layoutshift、点击后持续、Esc焦点/外点/键盘、删除后保存和Undo恢复全文 |
| 拖步骤（162–170） | 真实drag，顺序改变、保存，原来源截图不丢 |
| 撤销（171–177） | 保存后undo再保存，恢复首step |
| 连续键盘重排（178–196） | 两次下移/两次上移均实际保存，截图deepEqual保source identity |
| typing（197–202） | 改名后保存、焦点不丢、持久title相同；稳定id不换 |
| 空块（203–218） | 空块停草稿，>debounce后revision不变；填第4/5块后保存 |
| 块drag（219–224） | 实际drag后全procedure顺序deepEqual |
| 写失败（225–242） | 仅合成Storage写入抛错，alert/text保留，>debounce只1次，恢复写入后显式retry成功 |
| 离开flush（243–249） | 有效outcome在debounce前离开，实际持久层更新；按新title重开读同值 |
| reload（250–257） | 不注入已改数据；重载加载同catalog，title/step/block全文匹配 |
| 并发冲突（258–273） | 仅合成localStorage外部revision/title增加，本地编辑被拒、draft保留、持久最新不覆盖、discard读最新 |
| incomplete draft（274–281） | 新空step导航保留，重开填名后保存 |
| 窄屏（282–298） | 1050/720/390真实宽度、所有可见字段/按钮无溢出、块菜单在viewport内、截图 |
| legacy（299–325） | 独立context只在指定origin注入合成catalog；无procedure/screenshot时现有recording fallback仍显示app/time metadata，不暴露大detail，存储detail逐字保留；390对齐 |
| touch（326–340） | 新touch context显式Steps，handle可见无需先编辑，menu可达、输入后仍可见；CSS虽在`@media (hover: none)`中设为1，仍有120ms opacity过渡，工具等待过渡结束后再断言`opacity=1`与`pointer-events=auto`，不使用force click |
| exceptions（341–344） | 所有主/legacy/touch页面零未处理异常；成功失败均清理browser/context |

## 隔离Module Interface（测试内部）

- `chromium`：当前包Playwright同一对象的launch；每个新context在返回前装好HTTP/WS规则，任何页面导航前即生效。
- `assertBrowserClean(browser)`：检查其全部受管context的pageerror与拒绝请求；自检可读audit验证预期拒绝，应用运行任何意外请求应失败，不静默放过。
- `browserAudit(browser)`：只给自检读取可序列化blocked/exception记录；不接产品数据。
- env `WORKFLOWS_PREVIEW_URL`：默认`http://127.0.0.1:1431/preview`；仅http、hostname127.0.0.1、显式非3030端口、pathname/preview；可有catalog query，不能userinfo/外部host。
- 非preview同origin资源允许（Next assets）；data/blob允许；ws只同host/port。新context强制serviceWorkers:block、locale en-US。不可作OS级流量隔离保证。

## 双基线与结果

原工具首次失败必须记录e720产品与未改脚本hash。修复工具同一路径/内容hash分别对042产品和040届时HEAD运行。第二宿主只调整URL，不改oracle/产品。只在全部必需项实际通过后更新040；部分成功、外部工具不可用、真实产品失败分别记录，不能靠rename结果变passed。
