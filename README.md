# Knowledge Atlas · 个人知识与成就全景图

基于 [guofei.site](https://www.guofei.site/) 的公开知识库，由 LLM 策展和定期手动维护。

- [主题知识地图](https://guofei9987.github.io/knowledge-atlas/)
- [知识星图 · Knowledge Cosmos](https://guofei9987.github.io/knowledge-atlas/cosmos.html)
- [设计与维护规范](landscape_context.md)

## 设计原则

**Personal / Free / Flat**：完整公开个人全景、自由语义分类、全部条目直接展示。技术文章、读书笔记、书籍、开源项目、课程与公开成果按知识领域融合。

## 维护与发布

`index.html` 和 `cosmos.html` 为独立静态网页，CSS 内嵌，无外部首屏依赖。每次更新时依照 `landscape_context.md` 获取并核验数据、重新生成两页，然后提交到 `main`。GitHub Pages 从根目录直接部署，`.nojekyll` 跳过 Jekyll 构建。

初版发布采用 2026-12-03 生成的主题知识地图 v2；使用项目数据备份及部分公开网页补充，并非全站实时数据。部分历史链接和笔记锚点尚未验证。

2026-12-03 迭代：引入 Steam 游戏记录、🔥 精选视觉权重、最新技术索引 URL 校正与独立星图版。Steam 摘要 86 款，实际返回 41 款明细；其他非技术数据仍保留上一版快照，未逐一核验外链。
