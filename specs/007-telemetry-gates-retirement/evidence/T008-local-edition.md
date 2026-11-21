# T008 — 本地版行为来源确认

**产出任务**: T008（只读）
**实施 HEAD**: `c611cbf51`（rebase 后；源码同 `461b31721`）
**结论**: 本地版行为由三层提供，删除 `local_edition.rs` / `app_mode.rs` 不影响默认语言与安装流程。

## 1. `SCREENPIPE_LOCAL_EDITION` / `SCREENPIPE_I18N_MODE` 的注入点

| 层 | 位置 | 作用 |
|---|---|---|
| 构建脚本（原生） | `apps/screenpipe-app-tauri/src-tauri/build.rs:602-609` | `SCREENPIPE_LOCAL_EDITION=1` → `cargo:rustc-cfg=screenpipe_local_edition`；同时断言 `enterprise-build` 特性未启用、`SCREENPIPE_I18N_MODE=cached` |
| 构建脚本（前端） | `apps/screenpipe-app-tauri/scripts/build-frontend.js:65` | `INPUT_ENV` 白名单包含两者，转发给 Next 构建 |
| 安装脚本 | `apps/screenpipe-app-tauri/scripts/install-local-macos.ts:57,64` | `bun run app:install:local` 时注入 `SCREENPIPE_LOCAL_EDITION: "1"`、`SCREENPIPE_I18N_MODE: "cached"`（测试 `install-local-macos.test.ts:20-25` 断言） |
| 前端常量 | `apps/screenpipe-app-tauri/lib/local-edition.ts:5` | `LOCAL_EDITION = process.env.NEXT_PUBLIC_SCREENPIPE_LOCAL_EDITION === "true"` |

**关键**：`local_edition.rs` 的 `ENABLED` 常量来自 `cfg!(screenpipe_local_edition)`，而该 cfg 由 `build.rs` 从同一个环境变量派生。删除 `local_edition.rs` **不会**影响前端 `LOCAL_EDITION` 或安装脚本行为——它们是独立的注入路径。

`build.rs:604-609` 的断言（本地版不得与企业构建合并、必须 cached i18n）在删除 `enterprise-build` 特性后仍需保留，属构建期保护，不在删除面。

## 2. 默认 `uiLocale: zh-CN`

```ts
// apps/screenpipe-app-tauri/lib/hooks/use-settings.tsx:737-738
uiLocale: LOCAL_EDITION ? "zh-CN" : "system",
uiLocalizationEnabled: LOCAL_EDITION || (process.env.NEXT_PUBLIC_SCREENPIPE_WEB_DEV === "mock" ...)
```

```ts
// apps/screenpipe-app-tauri/lib/i18n/provider.tsx:48
const rolloutEnabled = LOCAL_EDITION || settings.uiLocalizationEnabled === true;
```

两处都只依赖 `lib/local-edition.ts` 的 `LOCAL_EDITION` 常量，**不依赖** `local_edition.rs` 或 `app_mode.rs`。

注意 `use-settings.tsx:781-782` 的 `analyticsEnabled: !LOCAL_EDITION` / `remoteLogCollectionEnabled: !LOCAL_EDITION` 会在 T028/T042 删除（遥测字段），但**不得连带删除** `uiLocale` 那行。

## 3. `local_edition.rs` 的实际内容与删除影响

`apps/screenpipe-app-tauri/src-tauri/src/local_edition.rs` 全文 34 行：

- `ENABLED`：`cfg!(screenpipe_local_edition)`（只读编译期常量）
- `personal_access(settings)` / `personal_access_for_app(app)`：`ENABLED && !app_mode::is_managed(...)` —— 这是**产品门禁**，归 T044 删除
- `initialize()`：仅 `std::env::set_var("SCREENPIPE_DISABLE_TELEMETRY", "1")` —— 遥测环境变量注入，归 T044 删除
- 测试：断言 `personal_mode(true) == false`

**结论**：`local_edition.rs` 没有承担默认语言或安装流程职责。它只有门禁与环境变量注入两项，删掉后本地版语义由 `cfg!(screenpipe_local_edition)` 的现有消费者承担——需在 T044 核实 `cfg` 本身是否还有别的消费者；若无，`cfg` 可以保留（无害）或一并清理，但**不得删除 `build.rs` 的 cfg 设置**（前端/安装脚本不依赖它，但 `cfg` 若已无消费者也只是死代码，不构成行为变更）。

## 4. `bun run app:install:local` 与 E2E 构建

| 命令 | 定义 | 注入 |
|---|---|---|
| `bun run app:install:local` | `apps/screenpipe-app-tauri/package.json:88` → `scripts/install-local-macos.ts` | 脚本内部注入 `SCREENPIPE_LOCAL_EDITION=1` + `SCREENPIPE_I18N_MODE=cached` |
| `SCREENPIPE_LOCAL_EDITION=1 SCREENPIPE_I18N_MODE=cached bun run build:tauri:e2e` | `package.json:79` → `scripts/native-build-queue.ts e2e` | 环境变量由调用方提供 |

两者都不读取 Rust 的 `local_edition::ENABLED` 来决定行为；Rust 侧只用它做 `cfg` 编译开关。

## 5. 删除后的保护措施

| 行为 | 删除 `local_edition.rs`/`app_mode.rs` 后 |
|---|---|
| 默认语言 `zh-CN` | 不变（`use-settings.tsx:737` + `lib/local-edition.ts`） |
| `uiLocalizationEnabled` | 不变（`use-settings.tsx:738`、`provider.tsx:48`） |
| `app:install:local` | 不变（脚本自带环境变量） |
| E2E 构建 | 不变（调用方自带环境变量） |
| `build.rs` 的本地版断言 | 保留（与企业特性、i18n 模式相关，不是遥测） |
| `SCREENPIPE_DISABLE_TELEMETRY` 注入 | 随 T044 删除；届时所有发送器已不存在（U1–U6 完成），该变量不再有消费者 |

**风险**：若 U1–U6 尚未全部完成就删除 `local_edition.rs::initialize()`，会导致本地版构建在剩余发送器存在时不再自动禁用遥测。T044 在 U7 执行（U1–U6 之后），顺序已满足。

## 6. 限制

- 未运行任何构建或安装；结论来自静态阅读。
- `app:install:local` 的完整行为（替换 `/Applications/screenpipe.app`、`--check` 健康门）不在本任务核对范围，按 `apps/screenpipe-app-tauri/README.md` 与 `docs/macos-dev-builds.md` 执行。