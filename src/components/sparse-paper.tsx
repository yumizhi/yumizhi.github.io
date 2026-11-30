import type { Paper } from '@/lib/content';
import { Localized } from './language';
import { PaperArticle } from './paper-article';
import { ScrollStudy } from './paper-figures/scroll-study';
import { SamProjectionMath, SamTaskMath } from './paper-figures/sam-method';
import { SasboEvidence } from './paper-figures/sasbo-evidence';
import { SasboAmplitudeMath, SasboArmMath, SasboMaskMath } from './paper-figures/sasbo-math';

const studies = {
  sasbo: {
    poster: { image: '/images/sasbo-method-poster.webp', alt: 'SASBO method overview with the paper’s perturbed dog image and its sparse map of changed color channels.' },
    notes: ['', '', '*'],
    affiliations: ['State Key Laboratory for Novel Software Technology, Department of Computer Science and Technology, Nanjing University'],
  },
  sam: {
    poster: { image: '/images/sam-method-poster.webp', alt: 'SAM method overview. A support group proposes an update, a query model evaluates it, and projection restores the pixel budget.' },
    notes: ['1', '1', '1', '2', '1'],
    affiliations: ['Department of Computer Science and Technology, Nanjing University', 'Huazhong University of Science and Technology'],
  },
};

export function SparsePaper({ paper }: { paper: Paper }) {
  const sasbo = paper.slug === 'sasbo';
  const study = sasbo ? studies.sasbo : studies.sam;
  return <PaperArticle paper={paper} methodPoster={study.poster} authorNotes={study.notes} affiliations={study.affiliations}>
    <section id="method" className="tide-method-band"><div className="tide-bound">
      <header className="tide-chapter-head"><h2><Localized en="Method & Formulation" zh="方法与推导" /></h2></header>
      {sasbo ? <>
        <SasboMaskMath />
        <p className="tide-prose"><Localized en="An ℓ₁ penalty makes small amplitudes cheap, even if many entries remain nonzero. Here each sampled gate is exactly on or off. The distinction matters whenever the quantity to minimize is the number of changed entries. ARM (Augment–REINFORCE–Merge) supplies a gradient estimate for the discrete choice."
          zh="ℓ₁ 惩罚鼓励缩小幅度，即使很多坐标仍非零，总代价也可以很小。这里想减少的是改动坐标的个数，因此每次采样都保留真正的二值开关。ARM（Augment–REINFORCE–Merge）为这一离散选择提供梯度估计。" /></p>
        <SasboArmMath />
        <h3 className="paper-subsection"><Localized en="Refining the amplitudes" zh="在选定位置上优化幅度" /></h3>
        <SasboAmplitudeMath />
      </> : <>
        <h3 className="paper-subsection"><Localized en="A model held out within each task" zh="在每轮任务中留出一个模型" /></h3>
        <p className="tide-prose"><Localized en="Averaging losses across a fixed ensemble measures agreement at the current image. SAM also evaluates a second point: the candidate reached after the support updates. A query gradient evaluated there gives the outer update information about how the proposal behaves on another model."
          zh="固定集成模型的平均损失衡量各模型在当前图像上的反应。SAM 还考察另一个点：支持组更新到达的候选图像。查询模型在这个点计算的梯度，让外层更新能够利用候选图像在另一种模型上的反馈。" /></p>
        <ScrollStudy kind="handoff" />
        <SamTaskMath />
        <h3 className="paper-subsection"><Localized en="Projecting back to a pixel budget" zh="投影回像素预算" /></h3>
        <SamProjectionMath />
      </>}
    </div></section>
    <section id="verification" className="tide-results tide-bound">
      <header className="tide-chapter-head"><h2><Localized en="Interpretation & scope" zh="解读与适用范围" /></h2></header>
      {sasbo ? <>
        {paper.image && <SasboEvidence original={paper.image} />}
        <p className="tide-prose"><Localized en="The support map makes the counting convention visible. A colored dot can mark a change to just one channel of a pixel. Tightening the amplitude bound reduces the change available at each selected coordinate. A solution may then need additional coordinates. The final pruning step tests subsets in a learned order and supplies a feasible support for this image."
          zh="支撑图把计数规则变得直观：一个彩点可能只改动了该像素的一个通道。收紧幅度上限后，每个已选坐标所能贡献的改动变小，有时需要更多坐标配合。最终剪枝沿学到的顺序逐一检验子集，得到这张图像的一个可行支撑集。" /></p>
      </> : <p className="tide-prose"><Localized en="The closed-form projection is optimal for distance to a given proposal. Transfer is a different property. The query model makes cross-model feedback available during optimization, but still belongs to the surrogate pool. The final target can have a different decision boundary, and takes no part in the update."
        zh="闭式投影保证的是在给定候选点与预算下取得最小投影误差。迁移则取决于模型间的关系。查询模型让优化过程获得跨模型反馈，但它仍属于替代模型池。最终目标模型不参与更新，其决策边界也可能与池内模型不同。" /></p>}
    </section>
  </PaperArticle>;
}
