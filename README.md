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

## Cosmos · 万象星海（电影版）

- 本地 WebGL 程序化星云和 GPU 粒子，Canvas 2D 绘制可拾取的真实目录条目与文字；WebGL 不可用时使用原 Canvas。没有 CDN 或第三方运行时依赖。
- 仅保留电影模式，固定极致画质，建议使用电脑浏览器。默认缓慢旋转的统一全景；巡航由按钮启动（全景约 5 秒，领域约 7 秒），可暂停、切换上一/下一领域；知识导航仅手动打开。全景保留 11 个平滑跟随、可点击的 HUD 领域标题；悬停星点预览真实知识标题，悬停领域预览子领域。点击星团或其成员星体先进入领域，再选择文章。
- 统一三旋臂与金白色创世星系核（Genesis Core），由弥散星云和中央高密度恒星群自然过渡；11 个程序化领域景观仅在对应领域聚焦时显示，文章层只突出当前知识与章节行星；84,000 低亮度 GPU 装饰粒子（含 18,000 创世星团粒子）、章节行星（有真实章节链接的条目）、基于少量明确主题关键词的关联入口。装饰粒子不是知识记录，也不代表语义距离。
- 维护时保留 `cosmos-gpu.js`、`cosmos-scenery.js`、`cosmos-cinematic.css` 和 `cosmos.html` 中的交互代码，仅替换目录数据。未引入时间轴。
