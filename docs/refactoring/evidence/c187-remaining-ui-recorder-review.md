# C187 ui_recorder.rs 剩余 UI 录制职责复核

- **日期**：2026-11-27
- **代码基线 / 调查分支**：`1981f499c5dbc9d8b952890d0efaa89f9f034529` / `feature/refactor-c187-remaining-review`
- **路径与原文**：`crates/screenpipe-engine/src/ui_recorder.rs`，Git blob `0008daed8b8bc7aee34ab31fc2085bae4862ce82`，1155 行。
- **范围决定**：076 滚动 burst、079 触发判定、081 事件批容器、082 批量写入、083 tree walker、084 配置、085 状态与 086 worker/句柄八片已交付并集成；剩余录制热循环、过滤 helper、输入门与两个具名测试模块经完整复核判 **keep**，不再拆新 slice。C187 顶层 `decision` 保持 `refactor`，`investigation` 升为 `reviewed`；顶层 implementation/acceptance/integration 不因此提高。

## 剩余 Interface

`ui_recorder.rs` 剩余 1155 行，除模块接线与常量外有五组：

- **过滤 helper**：`ui_event_is_ignored`（57-80，24 行）先对 app/window 做 `window_pattern::matches_any`，再对浏览器事件做 `UrlPolicy::should_capture_window`；两条忽略路径合成为一个 bool。
- **录制热循环**：`start_ui_recording`（82-449，368 行）是唯一的公共入口，负责 receiver 生命周期、`UiRecorderConfig` 派生、批次合并、忽略/输入门判断、触发投递、滚动 burst 跟踪与定时器、tree walker 记录、flush 与 frame linker 通知、停止/收尾。所有下游 owner 已分别迁入 config/status/worker/scroll_burst/trigger/event_batch/flush/tree_walker。
- **输入门**：`should_record_input_event`（451-471，21 行）按 Key/Text、Clipboard、Click/Scroll 映射三个持久化开关；纯函数，无私有状态。
- **测试包装**：`capture_trigger_kind`（473-495，23 行，`#[cfg(test)]`）把 ignored_patterns 折算为 bool 后调用 `trigger::capture_trigger_kind_with_ignored`；它只做窗口模式匹配，不包含 `ui_event_is_ignored` 的 URL policy 分支。
- **两个具名测试模块**：`event_batch_tests`（497-847，351 行，15 项）与 `capture_trigger_kind_tests`（849-1155，307 行，20 项）；后者同时覆盖触发映射、输入门与 URL/模式忽略。

## Caller 与测试

| 项 | 生产调用点 | 测试/其他 |
|---|---|---|
| `start_ui_recording` | `capture_session.rs:270`、`screenpipe-engine.rs:1629`；`lib.rs:121` 重导出 | 无直接测试调用 |
| `ui_event_is_ignored` | 热循环 `:254` | 同文件测试 9 处直接调用 |
| `should_record_input_event` | 热循环 `:257` | 同文件测试 15 处直接调用 |
| `capture_trigger_kind`（test-only） | 无 | `capture_trigger_kind_tests` 18 处 + `ui_recorder/scroll_burst.rs:334` |
| `event_batch_tests::evt()`（`pub(super)`） | 无 | 本模块 20 处 + `ui_recorder/scroll_burst.rs:207` |

`ui_recorder::` 过滤集合仍为 65 项 = 父 35（`event_batch_tests` 15 + `capture_trigger_kind_tests` 20）+ `config::tests` 4 + `status::tests` 1 + `tree_walker::tests` 3 + `scroll_burst_tests` 13，0 ignored。八片已交付的 before/after 各自独立，不累加为 C187 整体验收。

## 结构判断：Depth、Locality 与 deletion test

**热循环应留在 `ui_recorder.rs`。** 它已经是纯编排：配置、状态、worker、滚动、触发、批容器、flush 与 tree walker 各自拥有私有 Module，热循环只经窄接口调用。再建 `ui_recorder/loop.rs` 只是把文件的核心搬到另一个文件，父模块剩下接线和测试，属于把深 Module 拆成两个浅壳；同时它直接承载已授权的录制写入、用户暂停/过滤与时间边界，搬移没有行为收益，只增加录制路径的回归面。deletion test 也支持保留：删掉热循环会让两个外部 caller 各自重写 receiver/批次/触发/停止编排，知识不会消失。

**过滤 helper 与输入门太小，单搬为浅 Module。** 两者分别 24/21 行纯函数，只被热循环与测试调用；拆成 `filter.rs`/`input_gate.rs` 后 Interface 与 Implementation 几乎相等，导航成本上升而 Locality 不增。它们继续作为热循环的同文件私有 helper 更自然。

**两个测试模块不是免费的机械搬迁。** `event_batch_tests::evt()` 是 `pub(super)`，`scroll_burst.rs:207` 通过 `super::super::event_batch_tests::evt()` 跨模块使用；迁进 `event_batch.rs` 后 `pub(super)` 只对 `event_batch` 可见，必须升为 `pub(crate)`/`pub(in crate::ui_recorder)` 或改动 076 已核的 `scroll_burst.rs`。`scroll_burst.rs:334` 同样直接导入父级 `#[cfg(test)] capture_trigger_kind`。任一选择都会扩大可见性或触碰已集成模块，且 35 项测试全名再变，换不来生产职责的 Locality；维持现状。

**不主张的行为改进**：不合并 `ui_event_is_ignored` 与测试包装中重复的窗口匹配，因为前者多一条 URL policy 分支；不删除 15+20 项测试，也不改热循环的时间/触发/记录顺序。

## 仅登记的行为线索

- **C187-B17 — 两处 ignore 匹配不等价**：`ui_event_is_ignored` 同时应用 `window_pattern` 与 `UrlPolicy`；`capture_trigger_kind`（test-only）只应用 `ignored_patterns`，`scroll_burst.rs:334` 也走后者。合并两处会改变 20 项触发测试的语义。
- **C187-B18 — 测试 helper 跨模块耦合**：`event_batch_tests::evt()` 被 076 的 `scroll_burst.rs:207` 使用；任何测试模块搬迁都必须同步改 `scroll_burst.rs` 或提升可见性，不能当作纯搬移。
- **C187-B19 — 测试包装同时是外部测试入口**：`#[cfg(test)] capture_trigger_kind` 不仅服务本文件 20 项测试，也被 `scroll_burst.rs:334` 导入；删除/合并包装会连锁到滚动 burst 测试。
- **C187-B20 — 热循环的时序常量属于录制合同**：`UI_RECORDER_IDLE_RECV_TIMEOUT` 1 秒、`UI_RECORDER_MIN_RECV_TIMEOUT` 1 毫秒与 `SCROLL_CAPTURE_SETTLE_DELAY` 200 毫秒直接参与 receiver 超时与滚动静默期；搬移或调整都不属于纯职责重排。

## 本次未运行

未运行任何 Cargo/测试/构建；以上为静态源码、caller 与测试阅读，不构成 acceptance。076–086 的局部 before/after 仍是各自 slice 的证据，不累加为 C187 整体验收；真实 AX/health、UI 事件、DB 停摆与 linker 压力、App/native、多平台与性能均 not-run。