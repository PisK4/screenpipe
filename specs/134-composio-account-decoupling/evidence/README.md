# 可重复红测

这些用例保留修改前的政策违约证据，不加入日常 suite，也不把失败转换成 expected-pass。仅在下述固定基线上复跑会重现 7 红；当前修复工作区应通过这些原始症状断言。正式回归另验证 consumer 探测/保存及消费者，不能只凭旧登录文案消失验收。

要求：同一 checkout 安装 App 锁定依赖；Vitest 1.6.1；不需要真实账户，不联网，不启动原生应用。

在仓库根执行：

```sh
cd apps/screenpipe-app-tauri
./node_modules/.bin/vitest run --config ../../specs/134-composio-account-decoupling/vitest.red.config.ts
```

基线 `ee4c766b3b37615989be8ef42a0ecc715906716a` 预期退出 1：Composio 五个 toolkit 都仍显示产品登录要求；Pipe 两个场景分别把 `customer-pro` 改为 `auto`、误选 `screenpipe-cloud`。

当前证据：

- `composio-no-account.red.test.tsx`：真实组件，空 user，隔离 fetch/openUrl，无真实服务请求。
- `pipe-account-retirement.red.test.ts`：调用真实生产 helper，无 mock 选型逻辑。
- `baseline-red.log`：本轮修改前的失败输出；无真实凭据。
- `client-regression.log`：最终联合回归输出，26 files / 290 tests passed。

两份日志入库时仅移除末尾空白行，保留原有失败/通过内容、时间与测试计数，不把红测改写为绿测。

若换 checkout/版本，重新跑并核对源码，不沿用本次输出作通过证据。无依赖时先按仓库流程安装；不要用 `bun x vitest` 拉 latest 替代已锁定版本。
