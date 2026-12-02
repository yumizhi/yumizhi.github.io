import { studyOpenings } from './paper-figures/study-openings';
import type { Paper } from '@/lib/content';
import { Localized } from './language';
import { PaperArticle } from './paper-article';
import { ArticlePlate } from './article-plate';
import { SamTransfer } from './paper-figures/sam-transfer';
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
    poster: { image: '/images/sam-method-overview.svg', alt: 'SAM groups the training classifiers by role and uses separate classifiers for the transfer evaluation.' },
    notes: ['1', '1', '1', '2', '1'],
    affiliations: ['Department of Computer Science and Technology, Nanjing University', 'Huazhong University of Science and Technology'],
  },
};

export function SparsePaper({ paper }: { paper: Paper }) {
  const sasbo = paper.slug === 'sasbo';
  const study = sasbo ? studies.sasbo : studies.sam;
  return <PaperArticle paper={paper} methodPoster={study.poster} authorNotes={study.notes} affiliations={study.affiliations}>
    <section id="method" className="tide-method-band"><div className="tide-bound">
      <header className="tide-chapter-head"><h2><Localized {...studyOpenings[sasbo ? 'sasbo' : 'sparse-meta-learning'].method} /></h2></header>
      {sasbo ? <>
        <p className="tide-prose"><Localized en="The two factors in Equation 2 describe one image-sized array of changes. A closed gate gives that channel a zero change regardless of its amplitude. An open gate passes through the signed amplitude. This representation makes the counted support visible even when the numerical changes are very small."
          zh="式 2 用两个因子描述与图像同尺寸的改变量。一个通道的开关关闭时，无论幅度变量存着多少，该通道的实际改动都是零。开关打开时，带符号的幅度才会进入图像。因此，即使数值变化很小，也能在这一表示中区分哪些坐标实际参与了改动。" /></p>
        <SasboMaskMath />
        <p className="tide-prose"><Localized en="An ℓ₁ penalty makes small amplitudes cheap, even if many entries remain nonzero. Here each sampled gate is exactly on or off. The distinction matters whenever the quantity to minimize is the number of changed entries. ARM (Augment–REINFORCE–Merge) supplies a gradient estimate for the discrete choice."
          zh="ℓ₁ 惩罚鼓励缩小幅度，即使很多坐标仍非零，总代价也可以很小。这里想减少的是改动坐标的个数，因此每次采样都保留真正的二值开关。ARM（Augment–REINFORCE–Merge）为这一离散选择提供梯度估计。" /></p>
        <SasboArmMath />
      <p className="tide-prose"><Localized en="Consider just two candidate channels, holding their perturbation amplitudes fixed. Write L₀₀, L₁₀, L₀₁ and L₁₁ for the losses at the four possible masks. If the second channel opens with probability q, opening the first changes the expected loss by (1−q)(L₁₀−L₀₀) + q(L₁₁−L₀₁). The two terms compare the first channel under different settings of its neighbour." zh="先固定幅度，只考虑两个候选通道。用 L₀₀、L₁₀、L₀₁ 和 L₁₁ 表示四种开关组合的损失。若第二个通道打开的概率是 q，则打开第一个通道带来的期望损失变化为 (1−q)(L₁₀−L₀₀) + q(L₁₁−L₀₁)。前后两项分别考察邻居关闭和打开时，第一个通道多带来了什么。" /></p>
      <p className="tide-prose"><Localized en="The effect of changing both channels can differ from the sum of their individual effects. Early in optimization the contribution from their joint activation depends on how often the other gate is sampled. This explains a subtle point about the factorized Bernoulli model: the sampling probabilities factorize, but the classifier loss on the resulting image can couple the channels strongly. A paired ARM evaluation retains that coupling because it scores the complete masked image." zh="两个通道各自改动时可能都没什么作用，合起来才明显改变损失。此时，优化初期能否看到这种收益，取决于另一个开关有多大机会被采到。这个例子区分了两种关系：伯努利采样的概率可以分解，分类器在整幅图像上的损失仍可能强烈耦合不同通道。ARM 用完整掩码生成的图像来评价损失，因此保留了这种相互作用。" /></p>

        <h3 className="paper-subsection"><Localized en="Refining the amplitudes" zh="在选定位置上优化幅度" /></h3>
        <SasboAmplitudeMath />
      </> : <>
        <h3 className="paper-subsection"><Localized en="Support and query models" zh="支持模型与查询模型" /></h3>
        <p className="tide-prose"><Localized en="Averaging losses across a fixed ensemble measures agreement at the current image. SAM also evaluates a second point: the candidate reached after the support updates. A query gradient evaluated there gives the outer update information about how the proposal behaves on another model."
          zh="固定集成模型的平均损失衡量各模型在当前图像上的反应。SAM 还考察另一个点：支持组更新到达的候选图像。查询模型在这个点计算的梯度，让外层更新能够利用候选图像在另一种模型上的反馈。" /></p>
      <p className="tide-prose"><Localized en="There are two different meanings of a held-out model in this study. Inside a training task, one available classifier takes the query role and evaluates a candidate made with the support group. Across the experiment, other classifiers are reserved for the transfer evaluation. A model in the first category still contributes to training. Keeping those populations distinct is essential when interpreting a claim about an unseen classifier." zh="论文里有两种范围不同的“留出”。在一项训练任务内，从可用分类器中留出一个担任查询模型，评价支持组给出的候选。放到整个实验来看，还有一组分类器专供最终迁移评估。前一种查询模型仍然参与训练。读到“未见模型”时，先把这两组对象区分开，才能确定评估说明的是哪一种泛化。" /></p>
        <ArticlePlate kind="roles" id="handoff-figure" />
        <SamTaskMath />
      <p className="tide-prose"><Localized en="Keep two images in view during one task. The saved image is xᵢ. The support loop constructs a temporary proposal xᵢ,ₖ from it. The query classifier differentiates its loss at that proposal. Its gradient is then used for an update based at xᵢ. Starting the outer update at xᵢ,ₖ would carry all support displacements into the next candidate and describe a different algorithm." zh="读一轮更新时，需要始终区别两张图像。保存的输入是 xᵢ，支持组从它出发得到临时候选 xᵢ,ₖ。查询分类器在候选图像处对损失求导，但外层更新从保存的 xᵢ 出发。若误从 xᵢ,ₖ 起步，就会把内层的所有位移也带入下一候选，得到另一种算法。" /></p>
      <p className="tide-prose"><Localized en="Away from a kink, write the temporary proposal as xᵢ + d. To first order in d, the query gradient there equals its gradient at xᵢ plus the query loss Hessian applied to d. This local expansion explains how a support displacement can change the feedback even while the query model is held fixed. The implementation only needs the gradient at the proposal. No Hessian has to be formed for this interpretation." zh="在损失足够光滑的局部，将临时候选写作 xᵢ + d。对 d 作一阶展开，候选点的查询梯度约等于起点的查询梯度，加上查询损失的 Hessian 作用于 d 的结果。由此可以看出，即使查询模型保持不变，支持组走过的方向也会影响外层读到的反馈。这个展开用于解释；实际计算只需求候选点的梯度，无须显式构造 Hessian。" /></p>

        <h3 className="paper-subsection"><Localized en="Projecting back to a pixel budget" zh="投影回像素预算" /></h3>
        <SamProjectionMath />
      <p className="tide-prose"><Localized en="The projection is the only stage that restores the spatial counting rule after a dense proposal. Its reference is the clean image, so repeated tasks cannot silently spend a fresh pixel budget each round. A previously retained pixel can disappear when another one offers a larger reduction in approximation error. The support can move between tasks while its allowed size stays fixed." zh="稠密候选生成后，投影负责恢复空间位置的计数约束。约束的参照始终是原图，因此连续多轮任务不会每轮都额外获得一份像素预算。若另一位置能减少更多近似误差，上一轮保留的像素就可以退出。支撑集的位置可以随任务移动，其规模上限保持固定。" /></p>

      </>}
    </div></section>
    <section id="verification" className="tide-results tide-bound">
      <header className="tide-chapter-head"><h2><Localized {...studyOpenings[sasbo ? 'sasbo' : 'sparse-meta-learning'].verification} /></h2></header>
      {sasbo ? <>
        <p className="tide-prose"><Localized en="The original figure puts the input, the modified image and its support side by side. The first pair lets a reader examine appearance. In the support map, color identifies the affected channels at each position. It does not encode the classifier’s confidence or the perceptual importance of that position."
          zh="论文将原图、改动后的图像和支撑图并列。前两张用于观察画面上的差别，支撑图中的颜色标识相应位置发生变化的通道。颜色不能用来读取分类置信度，也不能表示该位置在视觉上有多重要。" /></p>
        {paper.image && <SasboEvidence original={paper.image} />}
        <p className="tide-prose"><Localized en="For example, red and blue changes at a single location can appear as one magenta dot. A count of visible dots would therefore undercount the channel entries. The map also discards their magnitudes. Images with the same support can differ in appearance and classifier output. The aligned windows above let you inspect the same location in the image pair and the map."
          zh="例如，同一位置的红、蓝通道同时变化，可以在支撑图上叠成一个品红色点。只数看得见的点就可能少算通道。支撑图也省略了各项的幅度，因此支撑集相同的两份扰动，仍可能产生不同的视觉效果和分类结果。上图的三个局部窗口可对照查看同一位置的原图、改动图和支撑图。" /></p>
      </> : <>
        <p className="tide-prose"><Localized en="Projection answers a geometrical question about a single candidate. Among images satisfying the spatial and amplitude limits, it returns one closest to that candidate in squared distance. This can be checked using the two arrays and the stated budget. It says nothing by itself about the label a second classifier assigns to the projected image."
          zh="投影回答的是单个候选图像的几何问题。在满足空间预算和幅度限制的图像中，它给出与当前候选平方距离最小的一种。根据两个数组及预算就可以核对这一性质。另一分类器给投影后的图像什么标签，则需要单独评价。" /></p>
        <p className="tide-prose"><Localized en="The distinction is especially important for the word query in the method figure. That classifier supplies feedback during a task and belongs to the available pool. A target held out for evaluation contributes no such feedback. Reporting which models played each role is necessary to interpret a transfer result, even when the images and pixel budget are identical."
          zh="方法图中“查询模型”的含义尤其需要区分。它在任务内提供反馈，仍属于可用模型池。留作最终评估的目标模型没有参与这个过程。即使比较的是同一批图像、采用相同的像素预算，解读迁移结果时仍须知道各模型在实验中承担的角色。" /></p>
        <SamTransfer />
      </>}
    </section>
  </PaperArticle>;
}
