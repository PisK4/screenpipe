# 041 当前基线研究与设计决定

基线 `e7203685b6f933116be7a5f9f825b653c775f163`，index blob `ed040b067a5071f076905a70786fa50112f7149e`。规划已重新阅读整个index、startup、lifecycle、build/cli/配置与相关caller，不以039旧行号代替当前源码。

## D1 完整客户端而不是目录拆分

- Decision：认证发现、API_KEY/apiKeyDiscovery、headers、fetch/Response与错误归同一factory；只暴露ensureApiKey/callAPI。
- Rationale：31直接请求和3领域注入已共享该规则。删除此Module会让复杂度回流入口与caller，有真实Depth与Locality；不是透传wrapper。
- Alternatives：拆tools/resources只搬表；把发现单拆会使启动顺序和memo跨owner；统一HTTP会改变不同认证/错误合同。均不做。

## D2 无生产测试开关

- Decision：测试专用Node preload修改真正CommonJS builtin对象；先build检查产物，再独立self-check，最后才运行缺key用例。
- Rationale：当前discoverApiKey在Node相邻目录找Bun，再尝试系统安装与npx。仅清PATH/temp HOME不能防止真实CLI下载/凭据发现。ESM vi.mock也不能证明覆盖require路径。
- Alternatives：设置SCREENPIPE_BUN_PATH、initialize后立即kill均不充分；为此加产品skip flag/通用executor Adapter无业务需求。若实际bundle不经过被拦路径则blocked，不冒险运行。
- Details：stub exec/execFile的callback必须异步；miss返回错误，hang不完成。对bun/npx候选existsSync不委托真实fs，审计记录实际调用。独立测试直接require builtin并尝试创建marker，marker必须不存在。built测试等待审计事件，证明产品路径使用stub。

## D3 factory只接既有变化点

- Decision：参数baseUrl与惰性clientName getter；process.env/native builtin/fetch保留原实现，不增加大依赖对象。currentMcpRequestId仍从既有AsyncLocalStorage读取。
- Rationale：server握手前不能缓存client name，URL由既有resolver负责。native spies只在测试，caller无需学习测试注入协议。
- Alternatives：全局singleton不便验证实例状态；显式注入fs/clock/os/process/fetch/exec六层将扩大Interface并引入无生产第二Adapter的假Seam。

## D4 保持不同错误合同

- Decision：不导出两错误类，不修export无isError与通用isError差异(B06)。不预消费成功Response，不新增重试/timeout/读取预算。
- Rationale：activity-summary读取结构status；chat-search传入自己的signal；现有catch位置本身是合同。

## D5 验证与生成物

- Decision：锁依赖离线安装已exit0；后续typecheck/build/相关Vitest/pack与built CLI实际交互都必需。
- Rationale：build将client嵌入现有三CJS bundle，不应新增发行文件。fileParallelism:false必须保留。build会生成bundled-skills，核对diff，不混入生成漂移。
- Limits：规划不是实现验收；没有运行缺key、真实认证、Windows/Linux实机或用户数据。无需data-model，全部是内存状态与内部归属。
