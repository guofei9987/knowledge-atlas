# AGENTS.md

## Cosmos 开发与发布约定

- 开发版（Development）：根目录 `cosmos_dev.html` 及 `dev/cosmos-gpu.js`、`dev/cosmos-scenery.js`、`dev/cosmos-cinematic.css`。日常功能、视觉、交互与性能迭代仅修改开发版文件。
- 正式版（Production）：根目录 `cosmos.html`、`cosmos-gpu.js`、`cosmos-scenery.js`、`cosmos-cinematic.css`。未经用户明确确认发布，不修改这些文件。
- 两版资源路径独立；开发版不得引用正式版渲染资源。保留两版页面入口 URL。
- 每次修改前检查 `main` 最新状态；提交前检查 diff，确认未意外修改另一版本或无关文件。
- 开发版成熟并经用户明确确认发布后，同一提交同步三个资源和 HTML；HTML 中仅将三项资源路径的 `dev/` 前缀去除，保留其他内容。资源内容有变化时同步更新对应引用的缓存版本号，避免浏览器使用旧缓存。

发布步骤（仅在用户明确要求发布时执行）：

```bash
cp dev/cosmos-gpu.js dev/cosmos-scenery.js dev/cosmos-cinematic.css .
python3 - <<'PY'
from pathlib import Path
s = Path("cosmos_dev.html").read_text(encoding="utf-8")
for name in ("cosmos-gpu.js", "cosmos-scenery.js", "cosmos-cinematic.css"):
    s = s.replace('="dev/' + name + '?', '="' + name + '?')
Path("cosmos.html").write_text(s, encoding="utf-8")
PY
# 检查资源版本号及 diff，必要时更新正式版引用的 ?v= 值。
git add cosmos.html cosmos-gpu.js cosmos-scenery.js cosmos-cinematic.css
git diff --cached
git commit -m "Release stable Cosmos"
git push
```
