# Data Model: 去掉 LOCAL_EDITION 构建分流

本切片没有数据库表、API payload 或跨进程协议变更。需要建模的是**设置持久化合同**与**构建输入轴**。

## 实体：设置（Settings / SettingsStore）

### 保留字段

| 字段 | 存储键 | 类型 | 新装默认 | 旧 store 缺失时 | 显式值 |
|---|---|---|---|---|---|
| 界面语言 | `uiLocale` / `ui_locale` | string（locale 标识或 `system`） | `system` | `system` | 原样保留，包括 `en`、`zh-CN` 及其他已支持 locale |
| 本地化启用 | `uiLocalizationEnabled` / `ui_localization_enabled` | boolean | `true` | `true` | 原样保留，显式 `false` 仍为 `false` |

说明：
- `system` 由现有 `resolve_locale` 解析到系统语言；随包语言资源集合不变。
- Rust 反序列化使用 serde 默认值；前端初始 state、裸 store 加载与设置变更通知使用相同两项默认，只补 undefined，不覆盖显式语言或 false，不整体合并其他设置默认。
- 本地化运行时启用条件只读完成缺省填充后的字段，不再叠加构建期常量。
- 字段注释必须与默认值一致；Rust 注释变化后重新生成 TypeScript 绑定。

### 移除字段（仅前端设置合同）

| 字段 | 原含义 | 新状态 | 旧 store 行为 |
|---|---|---|---|
| `analyticsEnabled` | 遥测开关 | 从 `Settings` 默认值、zod schema、校验样例与 UI 移除 | 作为未知顶层键保留在 `extra`；不阻断加载、不写回删除 |
| `analyticsId` | 遥测标识 | 同上 | 同上；保留原字符串，不回传、不使用 |

说明：
- Rust 侧不存在对应的强类型遥测字段；兼容由 `extra` 宽读与既有测试覆盖。
- 不新增“遥测默认关闭”替代字段，避免留下退役功能痕迹。
- 设置文件其他键（Provider、隐私、暂停/过滤、云端账号残留字段等）不受本切片影响。

### 状态与迁移

```text
新安装
  └─ 无设置文件 → 默认 { uiLocale: "system", uiLocalizationEnabled: true }

旧 store（缺本地化字段）
  └─ Rust 反序列化 / 前端加载与变更通知仅补两字段默认
      → { uiLocale: 原值或 "system", uiLocalizationEnabled: true }
      （已声明的预期变化：原先未保存该字段的用户从“未启用”变为“启用”）

旧 store（显式 false）
  └─ { uiLocale: 原值, uiLocalizationEnabled: false } 原样保留

旧 store（含 analytics 键）
  └─ 设置字段正常加载；analyticsEnabled/analyticsId 留在 extra，回写不丢

保存
  └─ 写已知字段 + extra；可能将缺失的两本地化字段物化为新默认
      不生成空 DB、不生成空 store、不迁移目录

代码回退
  └─ 不自动改写设置；已保存的新默认仍是显式值，不恢复为缺字段
      精确恢复须另获授权后使用升级前 store 副本，可能覆盖之后的设置修改
```

约束：
- 不存在数据库 schema 变更或迁移脚本。
- 不改变设置文件名、数据根、keychain 身份或本地 API 认证。
- 不得通过删除用户目录或重置 store 达成“兼容”。

## 构建输入轴

| 输入 | 取值 | 本切片处置 | 影响 |
|---|---|---|---|
| `SCREENPIPE_LOCAL_EDITION` | 任意 | 删除；构建脚本清理环境变量 | 不再改变产品形态、默认值、cfg 或前端缓存 |
| `NEXT_PUBLIC_SCREENPIPE_LOCAL_EDITION` | 任意残留值，包括 0/1/true/false | 删除 Next env 注入与前端常量，并从动态 NEXT_PUBLIC_* 缓存输入中排除 | 前端不再读取 edition，缓存哈希不变；其他有效 public 输入仍保留 |
| `SCREENPIPE_I18N_MODE` | `off`/`cached`/`generate` | 保留，独立轴 | 控制翻译快照生成/嵌入；参与前端构建缓存哈希 |
| 本机安装脚本 | 固定 `cached` | 保留强制 cached；删除 edition 覆盖 | 本机安装始终使用完整离线快照 |
| E2E 构建分支 | 默认 cached | `SCREENPIPE_I18N_MODE ??= "cached"` | 未显式指定时保持原离线验收行为 |

## 验证实体

| 场景 | Fixture | 断言 |
|---|---|---|
| 新装默认 | `SettingsStore::default()` / `createDefaultSettingsObject()` | `system`、`true`、无 analytics 键 |
| 显式 false | 旧 store JSON `uiLocalizationEnabled:false` | 加载后仍 `false`，`uiLocale` 不变 |
| 缺字段 | 旧 store JSON 无本地化字段 | Rust 反序列化与前端加载/通知后均 true，uiLocale 为 system 或原值；分别缺失两字段、显式 false、其他值和未知键均有断言 |
| 前端 provider | 实际 LocalizationProvider/设置 hook，持久层返回 true、false、缺字段对象 | 等待加载/通知完成，验证启用状态和 locale，不以底层 OfflineGTProvider 测试代替 |
| 旧遥测键 | 旧 store 含 `analyticsEnabled`/`analyticsId` | 其余设置保留，键留在 extra，回写不丢；App 与 config 夹具各自执行 |
| 保存与代码回退 | 升级前只读副本、未物化副本、正常保存后的副本 | 记录两字段落盘差异；回退代码不自动撤销已物化默认，不操作真实用户 store |
| 构建缓存 | 两旧变量分别未设置/0/1/true/false 及组合残留 | 哈希不变；SCREENPIPE_I18N_MODE 与其他有效 public 输入变化时哈希变化 |
