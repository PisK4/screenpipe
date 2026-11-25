# 044 合成验证入口

在本切片worktree根操作，勿在原checkout或src-tauri运行。

```sh
export PATH="$(dirname "$(rustup which --toolchain stable rustc)"):$PATH"
export CARGO_NET_OFFLINE=true
/usr/bin/sandbox-exec -p '(version 1) (allow default) (deny network-outbound)' \
  cargo test --offline --locked -p screenpipe-semantic \
  --test builtin_catalog --test messaging_contract --test web_content \
  --test parser_robustness --test family_parsers --test editor_family \
  -- --test-threads=1
python3 -I specs/044-semantic-reading-classification/evidence/verify-move.py
git diff --check -- '*.rs' '*.md' '*.json'
```

可命令级设置已存在构建缓存的CARGO_TARGET_DIR；记录准确路径，不改用户配置。所有parser输入都是仓库fixture或自建内存树，禁外网防tokenizer/依赖意外下载。无需真实App、capture、DB或模型；失败保留，不关闭沙箱重试。实际版本、输出与限制见acceptance.md。
