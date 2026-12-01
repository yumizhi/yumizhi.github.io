import { Download } from 'lucide-react';
import { asset } from '@/lib/paths';
import { Localized } from './language';
import './epub-engine-story.css';

export function EpubEngineStory() {
  return <figure className="epub-merge-record">
    <figcaption>
      <strong><Localized en="Inside Light and Shade" zh="《光与影》合订本样本" /></strong>
      <p><Localized en="Both books use the same chapter path. The collection keeps each chapter in its own volume directory so the two books can be restored separately." zh="两卷使用相同的章节路径。合订本将章节存入各自的分卷目录，拆分时即可分别还原两本书。" /></p>
    </figcaption>
    <dl>
      {['light', 'shade'].map((volume, index) => (
        <div key={volume}>
          <dt><code>{volume}.epub</code></dt>
          <dd><code>chapters/01.xhtml</code> → <code>v{index + 1}/chapters/01.xhtml</code></dd>
        </div>
      ))}
    </dl>
    <a href={asset('/files/light-and-shade.epub')} download><Download size={14} aria-hidden="true" /><Localized en="Download the two-volume EPUB" zh="下载合订本 EPUB" /></a>
  </figure>;
}

export function EpubBookStructure() {
  return <figure className="book-structure-figure">
    <h4><Localized en="Two views of Light and Shade" zh="《光与影》的两种阅读结构" /></h4>
    <dl>
      <div><dt><Localized en="Contents in volume mode" zh="分卷模式下的目录" /></dt>
        <dd><Localized en="Light" zh="光" /><span className="tree-leaf"><Localized en="At a window" zh="窗边" /></span>
          <Localized en="Shade" zh="影" /><span className="tree-leaf"><Localized en="At the edge" zh="边缘" /></span></dd></div>
      <div><dt><Localized en="Page-turn order" zh="连续翻页的顺序" /></dt>
        <dd><ol><li><Localized en="At a window" zh="窗边" /></li><li><Localized en="At the edge" zh="边缘" /></li></ol></dd></div>
    </dl>
    <figcaption><Localized en="The two volume headings organize the contents. Only the two chapter documents occupy positions in the spine." zh="两个卷名负责组织目录。书脊里只有两份正文文档，连续翻页会从《窗边》直接进入《边缘》。" /></figcaption>
  </figure>;
}
