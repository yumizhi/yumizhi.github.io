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
      <h3 className="paper-subsection"><Localized en="Two gates that matter together" zh="两个位置一起改变时，梯度在估计什么" /></h3>
      <p className="tide-prose"><Localized en="Consider just two candidate channels, holding their perturbation amplitudes fixed. Write L₀₀, L₁₀, L₀₁ and L₁₁ for the losses at the four possible masks. If the second channel opens with probability q, opening the first changes the expected loss by (1−q)(L₁₀−L₀₀) + q(L₁₁−L₀₁). The two terms compare the first channel under different settings of its neighbour." zh="先固定幅度，只考虑两个候选通道。用 L₀₀、L₁₀、L₀₁ 和 L₁₁ 表示四种开关组合的损失。若第二个通道打开的概率是 q，则打开第一个通道带来的期望损失变化为 (1−q)(L₁₀−L₀₀) + q(L₁₁−L₀₁)。前后两项分别考察邻居关闭和打开时，第一个通道多带来了什么。" /></p>
      <p className="tide-prose"><Localized en="In particular, both channels can be unhelpful alone and useful together. Early in optimization the contribution from their joint activation depends on how often the other gate is sampled. This explains a subtle point about the factorized Bernoulli model: the sampling probabilities factorize, but the classifier loss on the resulting image can couple the channels strongly. A paired ARM evaluation retains that coupling because it scores the complete masked image." zh="两个通道各自改动时可能都没什么作用，合起来才明显改变损失。此时，优化初期能否看到这种收益，取决于另一个开关有多大机会被采到。这个例子区分了两种关系：伯努利采样的概率可以分解，分类器在整幅图像上的损失仍可能强烈耦合不同通道。ARM 用完整掩码生成的图像来评价损失，因此保留了这种相互作用。" /></p>

        <h3 className="paper-subsection"><Localized en="Refining the amplitudes" zh="在选定位置上优化幅度" /></h3>
        <SasboAmplitudeMath />
      </> : <>
        <h3 className="paper-subsection"><Localized en="A model held out within each task" zh="在每轮任务中留出一个模型" /></h3>
        <p className="tide-prose"><Localized en="Averaging losses across a fixed ensemble measures agreement at the current image. SAM also evaluates a second point: the candidate reached after the support updates. A query gradient evaluated there gives the outer update information about how the proposal behaves on another model."
          zh="固定集成模型的平均损失衡量各模型在当前图像上的反应。SAM 还考察另一个点：支持组更新到达的候选图像。查询模型在这个点计算的梯度，让外层更新能够利用候选图像在另一种模型上的反馈。" /></p>
        <ScrollStudy kind="handoff" />
        <SamTaskMath />
      <h3 className="paper-subsection"><Localized en="Where the query gradient is evaluated" zh="查询梯度的求值点与作用点" /></h3>
      <p className="tide-prose"><Localized en="Keep two images in view during one task. The saved image is xᵢ. The support loop constructs a temporary proposal xᵢ,ₖ from it. The query classifier differentiates its loss at that proposal. Its gradient is then used for an update based at xᵢ. Starting the outer update at xᵢ,ₖ would carry all support displacements into the next candidate and describe a different algorithm." zh="读一轮更新时，需要始终区别两张图像。保存的输入是 xᵢ，支持组从它出发得到临时候选 xᵢ,ₖ。查询分类器在候选图像处对损失求导，但外层更新从保存的 xᵢ 出发。若误从 xᵢ,ₖ 起步，就会把内层的所有位移也带入下一候选，得到另一种算法。" /></p>
      <p className="tide-prose"><Localized en="Away from a kink, write the temporary proposal as xᵢ + d. To first order in d, the query gradient there equals its gradient at xᵢ plus the query loss Hessian applied to d. This local expansion explains how a support displacement can change the feedback even while the query model is held fixed. The implementation only needs the gradient at the proposal. No Hessian has to be formed for this interpretation." zh="在损失足够光滑的局部，将临时候选写作 xᵢ + d。对 d 作一阶展开，候选点的查询梯度约等于起点的查询梯度，加上查询损失的 Hessian 作用于 d 的结果。由此可以看出，即使查询模型保持不变，支持组走过的方向也会影响外层读到的反馈。这个展开用于解释；实际计算只需求候选点的梯度，无须显式构造 Hessian。" /></p>

        <h3 className="paper-subsection"><Localized en="Projecting back to a pixel budget" zh="投影回像素预算" /></h3>
        <SamProjectionMath />
      <p className="tide-prose"><Localized en="The projection is the only stage that restores the spatial counting rule after a dense proposal. Its reference is the clean image, so repeated tasks cannot silently spend a fresh pixel budget each round. A previously retained pixel can disappear when another one offers a larger reduction in approximation error. The support can move between tasks while its allowed size stays fixed." zh="稠密候选生成后，投影负责恢复空间位置的计数约束。约束的参照始终是原图，因此连续多轮任务不会每轮都额外获得一份像素预算。若另一位置能减少更多近似误差，上一轮保留的像素就可以退出。支撑集的位置可以随任务移动，其规模上限保持固定。" /></p>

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
