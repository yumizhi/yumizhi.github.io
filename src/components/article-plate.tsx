'use client';

import { asset } from '@/lib/paths';
import { useLanguage } from './language';
import './article-plate.css';

const descriptions = {
  lease: {
    en: ['Two workers can compute the same job during takeover. The ledger switches from claim 4 to claim 5 before A returns.', 'In this example A finishes after B acquires the job. The ledger accepts a commit only from the current claim. Bar lengths indicate ordering and overlap.'],
    zh: ['接管期间两名进程可能同时计算。A 返回结果前，账本中的认领版本已由 4 换为 5。','示例中，B 认领后 A 才完成计算。提交时账本只承认当前认领版本。条带表示先后与重叠关系。'],
  },
  book: {
    en: ['Two manifest identifiers resolve to different chapter paths. The spine orders those identifiers. The contents groups the chapters under two volume headings.', 'In the downloadable Light and Shade collection, four navigation labels lead to two chapter documents. Only those two documents occupy places in the spine.'],
    zh: ['两个清单标识分别对应两份章节路径。书脊排列标识，目录则按两卷组织章节。','在可下载的《光与影》样书中，四项目录指向两份正文。连续翻页的书脊只包含这两份文档。'],
  },
  projection: {
    en: ['A watermark residual is decomposed into its projection on the text subspace and the perpendicular component retained for guidance.', 'A two-dimensional section through one sampling step. The horizontal line represents the span of recent text directions. The green segment is the part available to watermark guidance after projection.'],
    zh: ['将水印残差分解为沿文本子空间的投影和垂直分量，后者用于水印引导。','一个采样步的二维截面示意。横线表示近期文本方向张成的空间，绿色线段是减去投影后可用于水印引导的分量。'],
  },
};
export function ArticlePlate({kind, id}: {kind: keyof typeof descriptions; id?: string}) {
  const { language } = useLanguage();
  const path = asset('/images/article-plates/' + kind + '-' + language);
  const [alt,caption] = descriptions[kind][language];
  return <figure className={'article-plate' + (kind === 'lease' || kind === 'book' ? ' struct-pipeline-figure' : '')} id={id}>
    <picture><source media="(max-width: 38rem)" srcSet={path + '-narrow.svg'}/>
      <img src={path + '.svg'} alt={alt} loading="lazy" /></picture>
    <figcaption>{caption}</figcaption>
  </figure>;
}
