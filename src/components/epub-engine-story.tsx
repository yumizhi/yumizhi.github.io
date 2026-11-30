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
