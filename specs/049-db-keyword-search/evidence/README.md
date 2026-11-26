# 049 验收日志说明

本目录保留 runner 调整过程中的原始日志，失败和旧尝试不得覆盖或计作新的独立验收轮次。

- 权威迁移前证据：`before-authoritative.log`，对应 `scripts/checks.py` SHA256 `93bf0fc0d5ca9f794c44869fe381a2946238d53b1a080e51d062c455aa802813`、`manifest.json` SHA256 `c7a8f97fd0d4f3875b0e3e5db9708b4dfef7e50d4a9cef6bee69e101b781191b`。13 项精确测试通过。
- `before.log` 是早期单项循环的成功输出，不由最终 runner 生成；不作最终冻结验收证据。
- `before-exact.log`、`before-final-13.log`、`before-final-v2.log`、`before-final-frozen.log` 是较早 runner 版本的成功尝试，不计为额外独立轮次。
- `before-final.log`、首次 `before-frozen-runner.log` 保留失败尝试。前者记录独占日志路径冲突；后者还记录同一路径被 runner 重复打开导致的重复结果行。
- `manifest.json` 是冻结材料，不是运行日志。任何后续 runner 修改都必须显式重新评估证据适用性；不可改写既有日志来制造通过记录。
