# Knowledge Cosmos 开发与发布约定

## 开发

- 修改前核对 GitHub `main` 最新提交。先读 [采集与维护规范](landscape_context.md)，尤其是第 2、7、9、10 节。静态正文目录是星图的数据源。
- 仅使用编号开发版。按数字选择最新可用的 `devNN.html` 与同号 `devNN/` 作为基线，若用户指定其他基线则按指定版本。新方案使用下一个空闲编号，前一版保留作对照。不要重建无编号开发入口。
- 新版独立复制 `cosmos-cinematic.css`、`cosmos-gpu.js` 和 `cosmos-scenery.js`，更新 HTML 中的三条相对路径、缓存版本和预览标题。禁止跨版本引用资源。新编号的初始缓存版本可用编号，原位修改资源时再次更新。
- `index.html` 为历史存档，保留旧链接，停止同步和维护。后续发布只维护知识星图。
- 保持静态目录 HTML 的结构化缩进，每个知识条目至少独占一个起始行，章节链接分行；不得压缩成单行。保留内联文本空白、标题节点与脚本语义；格式化单独提交，不与功能或数据修改混合。
- 检查变更范围、来源映射、精选数量、锚点、星图操作和本地资源加载。普通开发不能覆盖正式版。不要修改主站的笔记、模板或目录脚本。

## 正式发布

仅在用户明确要求时，将选定编号版的三个资源和 HTML 同一提交发布到根目录。正式入口为 `cosmos.html`。保留正式标题，去除三个资源的编号目录前缀，确认缓存版本不会复用旧内容。以下示例参数换成用户确认的版本。

```bash
python3 - dev27 <<'PY'
from pathlib import Path
import re, shutil, sys
dev = sys.argv[1]
assert re.fullmatch(r'dev[0-9]+', dev)
page = Path(dev + '.html').read_text(encoding='utf-8')
assets = ('cosmos-cinematic.css', 'cosmos-gpu.js', 'cosmos-scenery.js')
for name in assets:
    src = '="' + dev + '/' + name + '?'
    assert page.count(src) == 1 and (Path(dev) / name).is_file()
    page = page.replace(src, '="' + name + '?')
page, n = re.subn(r'<title>[^<]*</title>', '<title>郭飞 · 知识星图</title>', page)
assert n == 1
for name in assets:
    shutil.copyfile(Path(dev) / name, name)
Path('cosmos.html').write_text(page, encoding='utf-8')
PY
git diff --stat
git diff --check
```

提交前检查正式版与目标编号版的差异，仅允许标题、资源路径和必要的缓存版本变化。发布后核对 Pages 部署状态、页面响应和三个资源的内容。
