# 个人主页浏览器验收 · 2026-12-02

发布基线为 `b7317a7`。在 `design/homepage-craft-december` 上分阶段实现，功能版本为 `49be4d8`。最后的 QA 提交附上复现脚本、回归断言和本记录。GitHub Pages 保持原发布状态。

## 最终取舍

研究索引默认以列表呈现。桌面页边展示当前论文的真实样本，标题、作者、PDF 和引用保留在主栏。列表中的 TIDE 预览采用论文图 2 街景。论文页保留完整会议海报、原始图 2 及其五组场景，包括机器人。读者仍可直接打开完整原图、论文和海报 PDF。作者在评审中撤回了另行制作的机器人采样动画和水印写入示意。首页、论文与项目正文和资料页均遵循该决定，旧演示帧和影片也从导出包排除。以同一素材为基础的可选阅览台和 TIDE 动画原型随之撤回。

SASBO 的放大镜从已发表图版读取 RGB 和邻域。SAM 给出论文中六个独立目标及其评估条件。三个项目的图库支持在放大后直接翻页、关闭回焦和恢复所选画面。EPUB 原始截图的亮度和路径图的文字对比分别检查。设计选择和数据来源见 [论文索引](../../design/craft/index.md)、[TIDE](../../design/craft/tide.md)、[研究与工程作品](../../design/craft/works.md) 和[参考记录](../../design/craft/references.md)。

## 证据

从仓库根目录访问 `../outputs/craft-dec02/`。其中 `baseline/` 与 `final/` 各有 66 张视口截图、页面记录和真实操作录像。两个版本各检查 11 个公开页面。Chromium 使用 1440 × 900、1280 × 800、768 × 1024、390 × 844、375 × 812，搭配英文浅色、英文深色、中文浅色、中文深色。WebKit 另检 390 × 844 中文深色。最终矩阵全部返回 200，未出现页面脚本异常或文档横向溢出。这里的覆盖按视口分配语言与主题，不是全排列。

| 观察对象 | 本地证据 |
| --- | --- |
| 两个索引原型与最终路由 | `index/prototype-{strip,margin}.png`、`index/desktop-first.png`、`index/index-detail-return.webm` |
| 图 2 原始样本、中英文词表 | `tide/browser-review.json`、`tide/export-status.json`、`tide/paper-comparison.webm` |
| 海报展开、途中反向、回到原位 | `final/frames/poster-{start,25,50,75,reverse,return}.png`、`final/research-navigation.webm` |
| SASBO 图版、SAM 表与三个项目 | `works/interaction-review.json`、`works/video/`、`works/webkit-epub-brightness.json` |
| 运行输出及性能 | `final/logs/`、`final/matrix.json`、`final/performance.json`、`final/edges.json` |

海报中间帧由浏览器在实际 Web Animation 的相应时点暂停后截取。录像由 Playwright 从真实浏览器操作录制（WebM，默认 25 fps）。研究索引原型、录像、参考站截图和工具均在静态导出外。

## 功能核查

| 编号 | 结果 | 核查范围 |
| --- | --- | --- |
| Q01 | PASS，修饰键单列 | 首页、PDF、项目链接、详情刷新、单独新标签深链均可用。无头浏览器未取得系统修饰键打开后台标签的事件。 |
| Q02 | PASS | 查询、筛选、列表/网格、返回/前进、焦点与标题相对位置。 |
| Q03 | PASS | 快速跨三篇论文、首页进入详情以及图库开合。 |
| Q04 | PASS | 指针、键盘、连续选中五次、Escape 与触摸仿真。 |
| Q05 | PASS，实体手势未测 | 海报未到终点即关闭、反向、焦点、滚动位置、原尺寸浏览。 |
| Q06 | NOT RUN | 作者撤回了采样播放器。替代验收为原论文五组场景和完整海报，详见图 2 录像。 |
| Q07 | PASS（现有控件） | SASBO 同位置邻域、RGB、边界、键盘和 WebKit 触控；TIDE 图 2 场景同步切换四列。 |
| Q08 | PASS | 显式切换语言后段落偏移保留；两种主题、系统主题及 EPUB 原图色值。 |
| Q09 | PASS | 命令搜索、选择、Escape，BibTeX 下载、复制成功及拒绝后的反馈。 |
| Q10 | PASS（静态路径） | 关闭 JS 后的原生论文往返和静态正文；减少动效时直接显示最终布局；核心路径无需 WebGL。 |
| Q11 | PASS（浏览器），实体辅助工具未测 | 键盘、axe、窄屏、等效 200% 布局视口和触控仿真。未使用 VoiceOver、实体 iPhone 或系统捏合手势。 |
| Q12 | PASS | 两次分别以根路径和 /portfolio 构建；各验证 20 个 HTML、站内资源、旧链接、部署文件，抽查 OG、sitemap、PDF。 |
| Q13 | PASS（已测部分） | 首选预览失败时保留已解码图，仍可直接阅读。连续开合 20 次后检查 DOM、监听器、堆和动画克隆。未模拟所有后台及慢网组合。 |
| Q14 | PASS | 论文的输入图版、目标模型和条件核对原文；各产品记录保留自己的来源。原论文五组图不受旧演示撤回影响。 |

## 性能与复现

本地 arm64 macOS 27.2.1、Chrome 158、Playwright 1.64.1。独立浏览器上下文、回环地址、无网络或 CPU 限速。首页三次实验室 LCP 中位数为基线 68 ms、新版 72 ms，两版 CLS 约 0.0012。首页 HTML 声明的脚本 gzip 合计由 432,459 B 增至 438,240 B（+5,781 B）。两版各有 23 个请求到的 JS 分块，首页均未请求演示帧。未测真实用户 INP 或移动网络 LCP。

实际海报开合 20 次，721 个帧间隔的 p95 为 16.8 ms，其中 1 帧超过 18 ms。清理后无残留图片克隆，DOM 节点数维持 4,642；事件监听器从第 5 次到第 20 次维持 631 个，堆由约 7.88 MB 增至 8.10 MB。该短时实验覆盖本机浏览器。

运行 `npm run build`、`npm run typecheck` 和 `npm run test:links`。用支持真实 404 的静态 HTTP 服务托管 out，再指定 `PLAYWRIGHT_BASE_URL` 和 `PLAYWRIGHT_CHROMIUM_EXECUTABLE` 运行 `npm run test:e2e -- --workers=3`。最终 Chromium 回归 117 项通过，1 项仅触控用例跳过，该用例已在 WebKit 触控上下文通过。

从项目根目录运行以下脚本。BASE_URL 是静态服务地址，PLAYWRIGHT_BROWSERS_PATH 指向已安装的 WebKit 与录像编码器。capture 与 frames 的第二个参数为本地输出目录。profile 的参数依次为输出 JSON、基线地址、新版地址。edges 接收输出 JSON。

```sh
node docs/qa/craft-20261202/capture.cjs ../outputs/craft-dec02/final
node docs/qa/craft-20261202/frames.cjs ../outputs/craft-dec02/final/frames
node docs/qa/craft-20261202/profile.cjs ../outputs/craft-dec02/final/performance.json "$BASELINE_URL" "$BASE_URL"
node docs/qa/craft-20261202/edges.cjs ../outputs/craft-dec02/final/edges.json
```
