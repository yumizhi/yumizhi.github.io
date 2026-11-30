import { Download } from 'lucide-react';
import { asset } from '@/lib/paths';
import { Localized } from './language';
import './epub-engine-story.css';

export function EpubEngineStory() {
  return <figure className="epub-merge-record epub-edition">
    <div className="edition-leaves" aria-hidden="true">
      <div className="edition-light"><span>LIGHT</span><i>光</i></div>
      <div className="edition-shade"><span>SHADE</span><i>影</i></div>
    </div>
    <figcaption>
      <strong><Localized en="Inside Light and Shade" zh="《光与影》的分卷记录" /></strong>
      <p><Localized en="Both volumes call their chapter chapters/01.xhtml. The collection gives each chapter a different address. Split reads those two addresses and restores Light and Shade as separate books." zh="《光》和《影》的章节都叫 chapters/01.xhtml。合订本为它们分配了不同路径。用拆分工具打开这本书，便能按记录分别还原两卷。" /></p>
      <dl>{['light', 'shade'].map((name, index) => <div key={name}><dt>{name}.epub</dt><dd><code>v{index+1}/chapters/01.xhtml</code></dd></div>)}</dl>
      <a href={asset('/files/light-and-shade.epub')} download><Download size={14} aria-hidden="true" /><Localized en="Download the two-volume EPUB" zh="下载合订本 EPUB" /></a>
    </figcaption>
  </figure>;
}
