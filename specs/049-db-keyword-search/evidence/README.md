# 049 验收日志说明

本目录保留 runner 调整过程中的原始日志，失败和旧尝试不得覆盖或计作新的独立验收轮次。

- 权威迁移前证据：`before-authoritative.log`，对应 `scripts/checks.py` SHA256 `93bf0fc0d5ca9f794c44869fe381a2946238d53b1a080e51d062c455aa802813`、`manifest.json` SHA256 `c7a8f97fd0d4f3875b0e3e5db9708b4dfef7e50d4a9cef6bee69e101b781191b`。13 项精确测试通过；恰有一次 `VERIFIED: before` 和一次 `RESULT`，无 traceback。
- 权威迁移后证据：`after-authoritative.log`，对应同一冻结 runner/manifest；日志 SHA256 `c5c750d3af2ff74221128bf915ea220ae0c139ebf2e5d0160a0e47ebf135b20f`。13 项精确测试通过，恰有一次 `VERIFIED: after`、一次 `RESULT`，无 traceback；仅 3 项 unit 的 Module 路径变化。
- `before.log` 是早期单项循环的成功输出，不由最终 runner 生成；不作最终冻结验收证据。
- `before-exact.log` 混有一次 runner 哈希不匹配的 traceback 与后来追加的 13 项成功输出、两次结果汇总，不是一次干净的独占运行。
- `before-final-13.log`、`before-final-v2.log`、`before-final-frozen.log`、`before-frozen-runner.log` 各记录 13 项成功及两次结果汇总，属于旧 runner，不计为额外独立验收轮次。
- `before-final.log` 记录重复以独占模式打开同一路径产生的 `FileExistsError`，没有成功测试结果。
- 只有最终 runner 使用一次 `open('x')`、由同一文件句柄写入全部输出；不能把这项性质追溯到早期混合日志。开发期间 manifest 曾覆盖重建，旧 runner/manifest 版本未全部独立留存；现有原始日志保留，不补写旧版本。
- `manifest.json` 是冻结材料，不是运行日志。T001 后不再执行 `freeze`，不修改 runner、manifest 或既有日志来迎合迁移结果。
- 仓库 `.gitignore` 的 `*.py` 规则使 T001 提交 `8b08edd8289cf75837b04ed3a80859dcfccc5a15` 漏提 `scripts/checks.py`；修正只对该路径使用 `git add -f`，不修改忽略规则或冻结字节。
