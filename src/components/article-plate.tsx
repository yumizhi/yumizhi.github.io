'use client';

import sizes from '@/lib/figure-dimensions.json';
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
    en: ['Three units along the text axis and two units along the orthogonal axis are shown as groups of unit tiles in a two-axis example.', 'An illustrative residual has coordinates (3, 2) in an orthonormal basis. The text history spans the first axis. Its projection has coordinates (3, 0), leaving (0, 2). Each tile represents one unit of amplitude.'],
    zh: ['正交基示例中，色块表示沿两个方向的幅度。', '设一组正交基中的水印残差为 (3, 2)，文本历史张成第一根轴。投影的坐标是 (3, 0)，减去投影后剩下 (0, 2)。每个色块代表一个单位的幅度。'],
  },
  readback: {
    en: ['A received street image is shown beside two schematic frequency fields. The same annular coordinates are selected in the registered template and the estimated latent.', 'The street image comes from the paper. The two frequency fields are schematic magnitude views. Verification compares complex coefficients at matching positions within the mask, including their phase.'],
    zh: ['论文中的街景图旁，两幅示意频谱在相同的环带位置取样，分别对应登记模板与反演潜变量。', '街景图取自论文。两幅频谱是用于说明取样位置的幅度示意。实际距离比较同一掩码位置上的复系数，也计入相位差。'],
  },
  coefficient: {
    en: ['One normalized coefficient, 2.35, assigned to either the even level 2 or the odd level 3.', 'One input block, two possible writes. In units of the quantization step, the nearest even level to 2.35 is 2 and the nearest odd level is 3. The parity carries the bit.'],
    zh: ['同一系数 2.35，写零取偶数级 2，写一取奇数级 3。','同一图像块可以携带任一比特。以量化步长为单位，离 2.35 最近的偶数级是 2，最近的奇数级是 3。读取的是量化级的奇偶性。'],
  },
  roles: {
    en: ['Two example tasks rotate support and query roles among A, B and C. Classifier D appears only at transfer evaluation.', 'In this example B moves from query to support across tasks. A dash marks a classifier absent from that row. D supplies no training feedback and is reserved for evaluation.'],
    zh: ['示例中 A、B、C 在两次任务中轮换角色，D 只用于最终评估。','B 在第一项任务担任查询模型，在第二项任务转为支持模型。横杠表示该模型未参与这一行。D 只用于最终评估，训练期间不提供反馈。'],
  },
  watch: {
    en: ['The same watch and URL are polled across a quiet period and a later revision.', 'One watch and one URL over successive polls. A and B stand for two title-and-summary fingerprints. The example assumes the source stays authorized and the item is visible.'],
    zh: ['同一任务下的同一网址，经历免打扰时段、摘要投递与后续修订。', '同一任务与网址的多次轮询。A、B 代表标题与摘要的两种内容指纹。示例假设来源持续有效，条目对成员可见。'],
  },
  gates: {
    en: ['Three examples for a pair of gates that each open with probability 0.3.', 'For an opening probability of 0.3, the lower gate opens below 0.3 and the upper gate above 0.7. Each row uses one draw for both gates. A draw of 0.50 opens neither.'],
    zh: ['开门概率均为 0.3 的一对开关，共享三次示例抽样。','以 0.3 的开门概率为例，小于 0.3 时下侧开关打开，大于 0.7 时上侧开关打开。每行的两个读数共用一次抽样。抽到 0.50 时两个开关都关闭。'],
  },
};
export function ArticlePlate({kind, id}: {kind: keyof typeof descriptions; id?: string}) {
  const { language } = useLanguage();
  const path = asset('/images/article-plates/' + kind + '-' + language);
  const [alt,caption] = descriptions[kind][language];
  return <figure className={'article-plate' + (kind === 'lease' || kind === 'book' ? ' struct-pipeline-figure' : '')} id={id}>
    <picture><source {...sizes[kind].narrow} media="(max-width: 38rem)" srcSet={path + '-narrow.svg'}/>
      <img {...sizes[kind].wide} src={path + '.svg'} alt={alt} loading="lazy" /></picture>
    <figcaption>{caption}</figcaption>
  </figure>;
}
