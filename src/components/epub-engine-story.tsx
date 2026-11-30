'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import { asset } from '@/lib/paths';
import { Localized, useLanguage } from './language';
import { PillSwitch } from './pill-switch';
import './epub-engine-story.css';

export function EpubEngineStory() {
  const { language } = useLanguage();
  const [volume, setVolume] = useState<'light' | 'shade'>('light');
  const volumes = [{ value: 'light', label: language === 'zh' ? '光' : 'Light' }, { value: 'shade', label: language === 'zh' ? '影' : 'Shade' }] as const;
  return <figure className="epub-merge-record epub-edition">
    <div className="edition-leaves" data-volume={volume} aria-hidden="true">
      <div className="edition-light"><span>LIGHT</span><i>光</i></div>
      <div className="edition-shade"><span>SHADE</span><i>影</i></div>
    </div>
    <figcaption>
      <strong><Localized en="Inside Light and Shade" zh="《光与影》的分卷记录" /></strong>
      <p><Localized en="Both volumes call their chapter chapters/01.xhtml. The collection gives each chapter a different address. Split reads those two addresses and restores Light and Shade as separate books." zh="《光》和《影》的章节都叫 chapters/01.xhtml。合订本为它们分配了不同路径。用拆分工具打开这本书，便能按记录分别还原两卷。" /></p>
      <PillSwitch items={volumes} value={volume} onChange={setVolume} label={language === 'zh' ? '选择分卷' : 'Inspect volume'} />
      <dl aria-live="polite">
        <div><dt><Localized en="Original" zh="原卷" /></dt><dd><code>{volume}.epub / chapters/01.xhtml</code></dd></div>
        <div><dt><Localized en="In the collection" zh="合集内" /></dt><dd><code>v{volume === 'light' ? 1 : 2}/chapters/01.xhtml</code></dd></div>
      </dl>
      <a href={asset('/files/light-and-shade.epub')} download><Download size={14} aria-hidden="true" /><Localized en="Download the two-volume EPUB" zh="下载合订本 EPUB" /></a>
    </figcaption>
  </figure>;
}
