<!-- screenpipe — AI that knows everything you've seen, said, or heard -->
<!-- https://screenpipe.com -->

# Contract: Agent Avatar IPC

**范围**：仅桌面 App 内部命令，经 Tauri IPC 调用；不进入 HTTP、CLI 或 MCP，不新增 asset scope 或静态路由。设置与会话字段见 [data-model.md](../data-model.md)。

## 通用规则

- 命令通过 `#[tauri::command]` + `#[specta::specta]` 注册，由 `tauri-helper` 扫描；绑定经 `bun run bindings:generate` 生成。
- 头像 ID 语法：
  - `builtin:rNcM`，`N∈1..5`、`M∈1..7`
  - `local:<uuid v4>`
  - 其他值一律拒绝。
- 头像根目录：`~/.screenpipe-avatars/`；导入前与读取前都做规范化路径校验，路径必须位于根内，且不得落在 `app_data_dir`、`~/.screenpipe`、运行时自定义数据目录或任何 asset scope 内。
- 不返回、不记录源文件路径；错误信息不得包含完整路径或图像内容。

## `import_agent_avatar`

**用途**：由用户主动选择本机图片并导入为应用内头像素材。

**输入**：无参数（原生对话框在 Rust 侧打开，源路径不进入 WebView）。

**输出**（成功）：

```json
{ "status": "imported", "avatarId": "local:<uuid v4>" }
```

**输出**（取消）：

```json
{ "status": "cancelled" }
```

**失败**：返回错误码（字符串），前端映射为固定文案：

| 错误码 | 条件 | 用户可见行为 |
|---|---|---|
| `unsupported_format` | 内容不是 PNG/JPEG/WebP（含伪装后缀） | 保留旧头像；提示格式不支持 |
| `too_large` | 输入 > 8 MiB，或解码尺寸 > 4096×4096，或解码内存超限 | 保留旧头像；提示文件过大 |
| `decode_failed` | 文件损坏或无法解码 | 保留旧头像；提示无法读取 |
| `write_failed` | 目标目录创建、临时写入、重命名或权限设置失败 | 保留旧头像；提示写入失败 |
| `path_policy_violation` | 头像根落在禁止目录或无法规范化 | 拒绝导入；提示存储位置不可用 |

**副作用**：成功后 `<uuid>.png`（256×256，无源元数据）位于头像根；临时文件被清理。失败或取消不产生可见文件、不改变设置。

**安全要求**：

- 输入大小、像素与解码内存都在解码前/解码时限制，避免解压炸弹。
- 仅接受按内容识别的三种格式；扩展名只用于对话框过滤提示。
- 重编码为 PNG 并丢弃元数据；不保留原始字节。
- unix 下目录权限 0700、文件 0600；Windows 依赖每用户目录 ACL。

## `read_agent_avatar`

**用途**：读取本机导入头像的字节用于显示。

**输入**：

```json
{ "avatarId": "local:<uuid v4>" }
```

**输出**：`tauri::ipc::Response`，内容为 PNG 字节（不许返回 JSON 包装或 base64）。

**拒绝条件**：

| 条件 | 行为 |
|---|---|
| ID 不是 `local:<uuid v4>`（含 `builtin:`） | 拒绝；内置头像应由静态资源加载 |
| UUID 非法或路径越界 | 拒绝，不读取文件 |
| 规范化后不在头像根内，或目标为符号链接/非普通文件 | 拒绝 |
| 文件缺失 | 返回可识别的「不存在」错误，前端回退占位 |
| 文件超过读取上限（2 MiB） | 拒绝 |

**安全要求**：不跟随符号链接/Windows 重解析点；不使用用户提供的路径；错误不泄露绝对路径。仅受信应用窗口可调用；不注册到 HTTP/MCP。

## 前端使用约束

- 内置头像：直接使用 `/images/agent-avatars/avatar-rNcM.png`，不调用 IPC。
- 本机头像：调用 `read_agent_avatar` → `Blob` → `URL.createObjectURL`；组件卸载或头像替换时 `revokeObjectURL`。
- 失败或缺失：显示首字/中性占位；不修改智能体配置。
- 不允许在 `store.bin`、会话文件或日志中写入图像字节、base64 或源路径。

## 回归断言

1. 三种格式成功导入，输出为 256×256 PNG，配置只含 `local:<uuid>`。
2. 损坏、伪装、超限、取消：旧头像不变，无残留可见文件。
3. 重启后仍可读取；源文件移动/删除不影响。
4. 非法 ID、`../`、绝对路径、符号链接、越界路径全部拒绝。
5. 头像根不在 asset scope 与本地 HTTP 服务目录内；scope 配置未变。
6. `bindings:check` 通过；`store.bin` 与会话文件中无图像字节。