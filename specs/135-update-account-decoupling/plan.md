# 135 实施计划

基线与范围见 [spec.md](spec.md)。继续 035/134，但不修改历史验收。

## 影响清单

- `src-tauri/src/updates.rs`：正常检查、Windows 重检、指定版本回退共享或独立构造 updater；两处旧 token 必须全部移除。401/403 不再锁定 pending 或发送登录通知；沿用失败清理、长冷却和手动 force 重试。
- `components/update-banner.tsx` / `.test.tsx`：删除产品登录状态与旧事件监听，消费真实 `update-failed`；固定安全提示、手动重试，成功就绪清掉旧失败。
- `components/settings/general-settings.tsx` 与新组件测试：删除旧 snapshot 登录分支，保留已下载与下载中状态、手动检查。
- `lib/utils/tauri.ts`：由官方 generate 同步 snapshot 字段变化，不手改类型。
- `docs/features/updates.md`、功能索引、fork-audit 剩余清单：同步当前行为，明确官方源/发行方案未改。

## 有界任务与顺序

T1 先加真实 UI 红测，覆盖失败事件和旧 snapshot；修改 native + banner/Settings 为一致合同，运行前端 suite、原生 updates::tests、bindings generate/check、tsc，记录结果后立即提交。

T2 集中复跑相关回归与 134 防回退检查，记录精确命令、限制、真实 SHA；补审计与验收文档并单独提交。完成前复核，不 push、合并、安装或删除工作区。

## 测试命令

App 目录：

```sh
CI=1 NO_COLOR=1 ./node_modules/.bin/vitest run components/update-banner.test.tsx components/settings/__tests__/general-settings-update.test.tsx --reporter=dot
./node_modules/.bin/tsc --noEmit
PATH="/opt/homebrew/opt/rustup/bin:$PATH" bun run test:tauri updates::tests -- --nocapture
PATH="/opt/homebrew/opt/rustup/bin:$PATH" bun run bindings:generate
PATH="/opt/homebrew/opt/rustup/bin:$PATH" bun run bindings:check
```

真实 Wry 命令调度、网络 header 抓包、官方拒绝响应、签名安装/回退、Windows/Linux、24h 长跑未运行时明确 not-run，不读取用户凭据补测。wrapper/构建队列不可用即停，不裸 Cargo 回退。
