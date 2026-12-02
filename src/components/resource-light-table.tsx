import { ArrowUpRight, Maximize2, Plus, X } from 'lucide-react';
import { asset } from '@/lib/paths';
import { Localized } from './language';
import './resource-light-table.css';

type Copy = { en: string; zh: string };
type View = { file: string; label: Copy };
type Material = {
  id: string;
  title: Copy;
  credit: Copy;
  note: Copy;
  source: string;
  sourceLabel: Copy;
  views?: View[];
};

const materials: Material[] = [
  {
    id: 'street', title: { en: 'Street scene', zh: '街景' },
    credit: { en: 'TIDE · Figure 2', zh: 'TIDE · 图 2' },
    note: { en: 'The same street prompt, generated without a watermark and with TIDE.', zh: '同一个街景提示词，分别生成无水印版本和 TIDE 版本。' },
    source: '/research/tide/#image-comparison', sourceLabel: { en: 'Compare all four methods', zh: '查看四种方法的对比' },
    views: [
      { file: '/images/tide-paper/clean-street.webp', label: { en: 'Unmarked', zh: '无水印' } },
      { file: '/images/tide-paper/tide-street.webp', label: { en: 'TIDE', zh: 'TIDE' } },
    ],
  },
  {
    id: 'dog', title: { en: 'Where pixels change', zh: '哪些像素发生了变化' },
    credit: { en: 'SASBO · Figure 1', zh: 'SASBO · 图 1' },
    note: { en: 'The support map marks the channels changed in the dog image. White means that all three channels changed at that location.', zh: '支撑图标出狗图里发生改动的通道。白点表示该位置的三个颜色通道都发生了变化。' },
    source: '/research/sasbo/#sasbo-pixel-inspector', sourceLabel: { en: 'Inspect the pixels', zh: '逐像素查看' },
    views: [
      { file: '/images/research-motion/sasbo-clean.webp', label: { en: 'Original', zh: '原图' } },
      { file: '/images/research-motion/sasbo-map.webp', label: { en: 'Support map', zh: '支撑图' } },
    ],
  },
  {
    id: 'book', title: { en: 'Light and Shade', zh: '光与影' },
    credit: { en: 'EPUB Toolkit · Sample book', zh: 'EPUB Toolkit · 样书' },
    note: { en: 'The table of contents groups one chapter under each volume. Both chapters keep their place in the merged book’s reading order.', zh: '目录按卷收录两章，各卷一章。合订后的翻页顺序仍是先读《窗边》，再读《边缘》。' },
    source: '/projects/epub-toolkit/#epub-compiler-pipeline', sourceLabel: { en: 'Follow the book structure', zh: '查看合订本结构' },
  },
];

function Artwork({ material }: { material: Material }) {
  if (material.views) {
    return <div className="lt-diptych">{material.views.map(view => <div key={view.file}>
      <img src={asset(view.file)} alt="" width={material.id === 'street' ? 226 : 468} height={material.id === 'street' ? 226 : 468} loading="lazy" />
      <span><Localized {...view.label} /></span>
    </div>)}</div>;
  }
  // Volume and chapter labels follow the public sample's OEBPS/nav-merged.xhtml.
  return <div className="lt-contents" lang="en">
    <div className="lt-contents-file">nav-merged.xhtml</div>
    <dl>
      <div><dt>Light · <span lang="zh">光</span></dt><dd>At a window · <span lang="zh">窗边</span></dd></div>
      <div><dt>Shade · <span lang="zh">影</span></dt><dd>At the edge · <span lang="zh">边缘</span></dd></div>
    </dl>
  </div>;
}

function SourceLink({ material }: { material: Material }) {
  return <a className="lt-source" href={asset(material.source)}><Localized {...material.sourceLabel} /> <ArrowUpRight size={14} aria-hidden="true" /></a>;
}

export function ResourceLightTable() {
  return <details className="resource-light-table" id="light-table">
    <summary>
      <span className="lt-heading"><Localized en="Light Table" zh="看图台" /></span>
      <span className="lt-summary-note"><Localized en="Two paper figures and a sample book" zh="两幅论文图，一本公开样书" /></span>
      <Plus className="lt-disclosure" size={20} aria-hidden="true" />
    </summary>
    <div className="lt-sheet">
      {materials.map(material => {
        const panel = 'light-table-' + material.id;
        return <figure className="lt-item" key={material.id}>
          <div className={'lt-frame lt-' + material.id}>
            <Artwork material={material} />
            <button className="lt-expand" type="button" popoverTarget={panel} aria-controls={panel}>
              <span className="sr-only"><Localized en={'Enlarge ' + material.title.en} zh={'放大' + material.title.zh} /></span>
              <Maximize2 size={15} aria-hidden="true" />
            </button>
          </div>
          <section popover="auto" id={panel} className="lt-viewer" aria-labelledby={panel + '-title'}>
            <header>
              <div><span className="lt-credit"><Localized {...material.credit} /></span>
                <h2 id={panel + '-title'}><Localized {...material.title} /></h2></div>
              <button type="button" className="lt-close" popoverTarget={panel} popoverTargetAction="hide">
                <X size={20} aria-hidden="true" /><span className="sr-only"><Localized en="Close enlarged view" zh="关闭放大视图" /></span>
              </button>
            </header>
            <div className={'lt-frame lt-' + material.id}><Artwork material={material} /></div>
            <p><Localized {...material.note} /></p>
            <footer>
              <SourceLink material={material} />
              {material.id === 'book' && <a className="lt-source" href={asset('/files/light-and-shade.epub')} download><Localized en="Download the EPUB" zh="下载样书 EPUB" /></a>}
            </footer>
          </section>
          <figcaption>
            <span className="lt-credit"><Localized {...material.credit} /></span>
            <h2><Localized {...material.title} /></h2>
            <SourceLink material={material} />
          </figcaption>
        </figure>;
      })}
    </div>
  </details>;
}
