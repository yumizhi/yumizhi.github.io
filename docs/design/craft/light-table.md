# Resources 看图台

Resources 的文档清单之后有一张默认收起的看图台，固定收录三件材料。读者可以直接从图注进入文章，也可以放大并排图版或样书目录。展开、放大、关闭和下载均使用浏览器原生 HTML 功能。

| 材料 | 出处及展示范围 | 原文入口 |
| --- | --- | --- |
| TIDE 街景 | [NeurIPS 论文](../../../public/files/tide-neurips-2026.pdf)图 2。使用同一街景提示词下无水印和 TIDE 的两幅 226 × 226 已发表图块。 | `/research/tide/#image-comparison` 比较该场景的四种方法。 |
| SASBO 狗图 | [PAKDD 论文](../../../public/files/sasbo-pakdd-2024.pdf)第 11 页图 1。并排显示上排 (a) 原图与 (c) SASBO 支撑图。两幅图均为之前核对的 468 × 468 原始图版裁片。支撑图的颜色表示发生变化的通道。 | `/research/sasbo/#sasbo-pixel-inspector` 对同一位置逐像素取样。 |
| 《光与影》 | [公开合订本](../../../public/files/light-and-shade.epub)的 `OEBPS/nav-merged.xhtml`。文字按文件内顺序排印，保留两级导航和原有的四个双语条目。小样书本身未附封面。 | `/projects/epub-toolkit/#epub-compiler-pipeline` 展示该书清单、书脊、目录的对应关系。放大视图另提供 EPUB 下载。 |

## 验收

专项用例在 [craft-light-table.spec.ts](../../../tests/craft-light-table.spec.ts)。测试覆盖三件材料的原文锚点，键盘展开与 Escape 焦点恢复，放大界面在两种主题下的尺寸和 WCAG 2.1 AA 自动检查，两个浏览器中放大后的图块实际宽度增加，六个窄屏及临界宽度下的图版边界，以及禁用 JavaScript 后样书目录与下载的可用性。

独立实拍记录位于仓库旁的 `../outputs/craft-dec02/second/light-table/`。桌面为 1440 × 900 Chromium 英文页面，移动端为 390 × 844 WebKit 中文触屏仿真，两者均检查浅色与深色。每一组都有整页视口、联系表和三件材料的放大画面。`browser-review.json` 记录面板坐标、关闭结果和横向溢出。`tests.log` 与 `results.json` 保存自动化结果。

Chromium 与 WebKit 共通过 10 项专项测试。三个入口、两种主题与两个引擎组成的 12 次放大检查均已关闭成功，页面横向溢出为 0。手机缩略图将图块并排显示，放大后改为纵向排列，保留各自标签并增加每张图的实际宽度。
