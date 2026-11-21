# Feature Specification: SDD 008 F6b Connections 详情工作区

**Feature Branch**: `feature/uiux-connections`
**Created**: 2026-11-20
**Status**: Completed
**Input**: 完成 SDD 008 F6b 连接页详情按需收起与恢复。

## Baseline & Scope

- **代码基线**：`a652a8a2bf0f70a9f9ed38b16d106d295a6fb838`；本轮仅在独立 WorkTree 实施，不包含主 checkout 的 Provider 未提交变更。
- **覆盖模块**：`apps/screenpipe-app-tauri/components/settings/connections-section.tsx`，必要时新增局部详情视口组件及组件测试。
- **直接调用方**：Home 的连接设置分区；`IntegratedWorkflows` 通过 `panelOnly`、`focusConnectionId`、`focusRequestId` 和关闭回调调用同一组件。
- **基线行为**：连接目录和筛选在页面内展示；选择连接后以 Dialog 显示详情。深链可直接选择连接及授权范围，`panelOnly` 用于在 Workflows 上方显示连接设置 Dialog。详情组件承载授权、断开、凭据和错误恢复操作。
- **已确认合同**：普通连接页将所选服务详情改为局部可收起面板；收起时保留服务选择和详情子树，展开恢复当前服务。宽屏并列显示，窄窗通过页头入口打开临时浮层，关闭按钮/Escape 关闭并归还焦点。`panelOnly` 继续以现有 Dialog 覆盖调用方工作区。
- **非目标**：不改连接/授权/断开业务、副作用、权限提示、凭据存储、连接状态获取、深链参数或 Workflows 接入；不增加 API、数据、依赖或持久化布局偏好；不重做品牌素材。

## User Scenarios & Testing

### User Story 1 - 按需查看连接详情 (Priority: P1)

用户从连接目录选择一个服务后，可以收起详情浏览目录，再展开继续操作原服务。直接进入某个服务的深链仍显示正确服务和授权范围。嵌入 Workflows 的连接设置继续作为覆盖式 Dialog 工作。

**Independent Test**：以合成连接数据选择服务，检查宽屏显示/隐藏、详情状态保留、窄窗打开与关闭/Escape 焦点归还；验证深链选择及 `panelOnly` Dialog 合同。

**Acceptance Scenarios**:

1. **Given** 普通连接页选择某服务，**When** 隐藏详情，**Then** 选择与详情表单状态仍保留，目录使用释放出的空间。
2. **Given** 详情已隐藏，**When** 再次显示，**Then** 同一服务和授权范围恢复，开合不触发授权、断开或数据重载。
3. **Given** 窄窗口，**When** 用户显示详情，**Then** 详情作为临时浮层出现，不造成页面整体横向溢出。
4. **Given** 窄窗口详情打开，**When** 关闭按钮或 Escape 被触发，**Then** 浮层关闭，焦点返回显示按钮，服务选择保留。
5. **Given** Home 深链请求指定连接及范围，**When** 连接区接收该请求，**Then** 仍选中相同服务/范围并显示详情。
6. **Given** Workflows 以 `panelOnly` 调用，**When** 用户打开连接详情，**Then** 原 Dialog、关闭回调和焦点请求行为不变。

## Requirements

- **FR-001**：普通连接页提供有可访问名称、`aria-expanded`、`aria-controls` 的详情显示/隐藏按钮。
- **FR-002**：隐藏详情不得清除选中连接、卸载表单/授权子树或调用连接业务操作。
- **FR-003**：宽屏中详情与目录并列，隐藏详情后目录扩展；窄窗详情默认关闭并通过浮层打开。
- **FR-004**：窄窗浮层有关闭按钮，支持 Escape，关闭后焦点返回触发按钮；不得产生页面整体横向溢出。
- **FR-005**：保留 Home 的深链连接 ID、分类、scope variant 和请求消费语义；保留 `panelOnly` Dialog 与 `onConnectionClose`。
- **FR-006**：连接失败重试、授权/断开、服务实例选择及现有错误内容仍由原业务组件处理。
- **FR-007**：不增加后端请求、持久数据、布局偏好或运行时依赖；开合状态只存在于组件运行期间。

## Migration & Recovery Boundaries

- 无数据或设置迁移；恢复仅需回退本切片前端和测试提交。
- 不变更 OS 授权、第三方令牌、网络行为或连接生命周期。

## Success Criteria

- **SC-001**：组件回归验证可访问关系、详情状态保持、窄窗 Escape 和焦点归还。
- **SC-002**：深链和授权 scope 选择维持现有行为；Workflows `panelOnly` 继续使用 Dialog 并调用关闭回调。
- **SC-003**：浏览器 mock 在 1440×900、1024×768、900×720、640×720 检查展开/收起、溢出及键盘行为。
- **SC-004**：相关连接测试、类型检查、diff 检查和视觉证据记录于本切片 `acceptance.md`。

## Assumptions

- 桌面宽度断点沿用 F1–F6a 的 1023px 规则；窄窗视口仅用于响应布局检查，不宣称移动端支持。
- 可以复用已有 React、Tailwind、Radix 和 Lucide，不添加依赖。
