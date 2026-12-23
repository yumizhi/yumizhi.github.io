import { studyOpenings } from './paper-figures/study-openings';
import type { Paper } from '@/lib/content';
import { Localized } from './language';
import { PaperArticle } from './paper-article';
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
        <p className="tide-prose"><Localized en="Equation 2 factorizes the perturbation into a binary gate mask and a continuous amplitude array: a closed gate zeros its channel regardless of stored amplitude, whereas an open gate passes the signed change through. This separation keeps the exact nonzero support explicit even when individual amplitudes are tiny."
          zh="式 2 将扰动分解为二值开关掩码与连续幅度阵列：开关闭合时无论幅度变量取值如何，对应通道改动均严格为零；开关打开时才透传带符号幅度。这一分解使非零支撑集即使在单项幅度极小时也清晰可数。" /></p>
        <SasboMaskMath />
        <p className="tide-prose"><Localized en="Unlike an ℓ₁ penalty—which shrinks amplitudes cheaply without forcing entries to zero—minimizing the count of changed coordinates requires genuinely binary gates. SASBO optimizes these discrete choices via the unbiased ARM (Augment–REINFORCE–Merge) gradient estimator."
          zh="与 ℓ₁ 惩罚鼓励压小幅度却难以将众多坐标严格归零不同，直接压缩改动坐标个数需要真正的二值开关。SASBO 借助无偏梯度估计器 ARM（Augment–REINFORCE–Merge）求解这一离散选择。" /></p>
        <SasboArmMath />
        <p className="tide-prose"><Localized en="Across multiple coordinates, the sampling distribution factorizes over independent Bernoulli gates, yet the classifier loss on the full masked image couples channels tightly. With two candidate channels at fixed amplitudes and losses L₀₀, L₁₀, L₀₁, and L₁₁, if the second gate opens with probability q, opening the first changes expected loss by (1−q)(L₁₀−L₀₀) + q(L₁₁−L₀₁)—weighting its effect across both states of its neighbor. Because ARM scores complete masked images rather than isolated coordinates, its paired gradient estimate preserves these multi-channel interactions without enumerating subsets."
          zh="推广至多坐标时，尽管伯努利采样分布在各开关间相互独立，分类器在整幅掩码图像上的损失仍会强烈耦合不同通道。固定幅度、仅考察两个候选通道（四种组合的损失记为 L₀₀、L₁₀、L₀₁ 与 L₁₁）：若第二个开关以概率 q 开启，打开第一个通道带来的期望损失变化为 (1−q)(L₁₀−L₀₀) + q(L₁₁−L₀₁)，同时计入了邻居关闭与开启两种状态。由于 ARM 直接在完整掩码图像上评估损失，其配对梯度估计无需枚举子集即可保留通道间的协同作用。" /></p>

        <h3 className="paper-subsection"><Localized en="Refining the amplitudes" zh="在选定位置上优化幅度" /></h3>
        <SasboAmplitudeMath />
      </> : <>
        <h3 className="paper-subsection" id="sam-support-query"><Localized en="Support and query models" zh="支持模型与查询模型" /></h3>
        <p className="tide-prose"><Localized en="Whereas a fixed ensemble averages gradients only at the current image, SAM evaluates a second point: the temporary candidate reached after multi-step support updates. Crucially, the study separates two distinct notions of a held-out classifier—within each episode, one model from the surrogate pool plays the query role to steer the outer update, whereas independent target architectures remain strictly outside the pool and appear only during transfer evaluation."
          zh="固定集成仅在当前图像上平均梯度，SAM 则进一步考察支持组多步更新后到达的临时候选图像。论文据此严格区分两类“留出”模型：在每轮任务内，替代模型池中留出一个模型充当查询模型以引导外层更新；而在整个实验层面，独立目标架构始终留在池外，仅用于最终的迁移评估。" /></p>
        <figure id="handoff-figure" className="paper-table-figure">
          <table aria-labelledby="sam-support-query">
            <thead>
              <tr>
                <th scope="col"><Localized en="Stage" zh="阶段" /></th>
                <th scope="col">A</th>
                <th scope="col">B</th>
                <th scope="col">C</th>
                <th scope="col">D</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row"><Localized en="Episode 1" zh="任务 1" /></th>
                <td><Localized en="Support" zh="支持" /></td>
                <td data-role="query"><Localized en="Query" zh="查询" /></td>
                <td><Localized en="Support" zh="支持" /></td>
                <td data-role="absent">—</td>
              </tr>
              <tr>
                <th scope="row"><Localized en="Episode 2" zh="任务 2" /></th>
                <td><Localized en="Support" zh="支持" /></td>
                <td><Localized en="Support" zh="支持" /></td>
                <td data-role="query"><Localized en="Query" zh="查询" /></td>
                <td data-role="absent">—</td>
              </tr>
              <tr data-stage="eval">
                <th scope="row"><Localized en="Transfer" zh="迁移评估" /></th>
                <td data-role="absent">—</td>
                <td data-role="absent">—</td>
                <td data-role="absent">—</td>
                <td data-role="target"><Localized en="Held out" zh="池外目标" /></td>
              </tr>
            </tbody>
          </table>
          <figcaption><Localized
            en="Surrogate models A, B, and C rotate between support consensus and episode query across tasks, while target D remains strictly outside the surrogate pool until final transfer evaluation. A dash marks a classifier absent from that stage."
            zh="替代模型 A、B、C 在不同任务间轮换承担支持共识与查询角色，目标模型 D 始终留在替代池外，仅用于最终迁移评估。横杠表示该模型未参与当前阶段。"
          /></figcaption>
        </figure>
        <SamTaskMath />
        <p className="tide-prose"><Localized en="Every episode therefore tracks two images: the saved iterate xᵢ and the temporary proposal xᵢ,ₖ constructed by the support loop. Although the query classifier differentiates its loss at xᵢ,ₖ, the outer update steps from xᵢ rather than xᵢ,ₖ—preventing unvetted inner displacements from accumulating directly into the next candidate."
          zh="每轮任务需始终区分两张图像：保留的起点 xᵢ 与支持组构造的临时候选 xᵢ,ₖ。查询分类器在 xᵢ,ₖ 处计算损失梯度，但外层更新仍从 xᵢ 出发，从而避免未经查询验证的内层位移直接累积进下一候选。" /></p>
        <p className="tide-prose"><Localized en="Where the loss is locally smooth, writing the temporary proposal as xᵢ + d gives a first-order expansion in which the query gradient at the proposal equals its gradient at xᵢ plus the query Hessian applied to d. Even with the query model fixed, the support displacement d steers the outer feedback through this second-order coupling—yet the algorithm needs only the gradient at xᵢ,ₖ and never forms a Hessian."
          zh="在损失局部光滑的区域，将临时候选写作 xᵢ + d 并作一阶展开，可知候选点处的查询梯度约等于起点梯度加上查询损失 Hessian 对 d 的作用。因此，即便查询模型不变，支持组走出的方向 d 也会借此二阶耦合改变外层反馈；实际算法只需计算 xᵢ,ₖ 处的梯度，无需显式构造 Hessian。" /></p>

        <h3 className="paper-subsection"><Localized en="Projecting back to a pixel budget" zh="投影回像素预算" /></h3>
        <SamProjectionMath />
        <p className="tide-prose"><Localized en="Projection is the sole stage enforcing the spatial budget after each dense outer step. Because bounds are measured against the clean input x rather than the previous iterate, repeated episodes cannot silently spend extra pixels: an earlier pixel exits whenever another offers a larger reduction in projection error, letting the support migrate while its size remains capped."
          zh="投影是稠密外层更新后唯一恢复空间预算约束的步骤。由于约束始终以原始清洁图像 x 为基准，多轮任务不会悄然耗用额外像素名额：只要另一位置能带来更大的投影误差降幅，先前保留的像素即可被替换，使支撑集在固定规模上限内动态迁移。" /></p>

      </>}
    </div></section>
    <section id="verification" className="tide-results tide-bound">
      <header className="tide-chapter-head"><h2><Localized {...studyOpenings[sasbo ? 'sasbo' : 'sparse-meta-learning'].verification} /></h2></header>
      {sasbo ? <>
        <p className="tide-prose"><Localized en="The original paper figure places the input image, perturbed output, and channel support map side by side: the first pair shows visual fidelity, while colors in the support map identify which RGB channels changed at each location rather than classifier confidence or perceptual salience."
          zh="原图将输入图像、扰动结果与通道支撑图并列：前两幅展示视觉保真度，支撑图中的颜色则仅标识该位置被修改的 RGB 通道组合，而非分类置信度或视觉显著性。" /></p>
        {paper.image && <SasboEvidence original={paper.image} />}
        <p className="tide-prose"><Localized en="Because modifying red and blue at one pixel renders as a single magenta dot, counting visible dots undercounts nonzero channel coordinates—and because the map omits amplitudes, identical supports can still yield different appearances and predictions. Use the aligned loupes above to compare the same spatial neighborhood across all three panels."
          zh="同一像素同时修改红、蓝通道时，在支撑图上会叠合为单个品红点，因此只数可见点数会低估非零通道数；且支撑图略去了幅度信息，相同支撑集仍可能产生不同的外观与预测结果。上方对齐的局部放大窗口可同步对照同一区域的三幅视图。" /></p>
      </> : <>
        <p className="tide-prose"><Localized en="The table below reports attack success rates on the six unseen ImageNet targets across two sparsity regimes: unconstrained amplitudes over 400 pixels (ε = 255, ℓ₀ = 400) versus tightly capped perturbations over 3,000 pixels (ε = 16, ℓ₀ = 3000). Even with 7.5× fewer modified pixels, the high-amplitude regime transfers substantially better across every architecture (34.7%–48.5% versus 19.5%–25.3%), highlighting how amplitude headroom shapes cross-model transfer under strict pixel budgets."
          zh="下表报告了六个池外独立 ImageNet 目标架构在两种稀疏设定下的迁移攻击成功率：400 像素支撑集配合无限制幅度（ε = 255, ℓ₀ = 400），以及 3,000 像素支撑集配合严格幅度上限（ε = 16, ℓ₀ = 3000）。即便改动像素数少了 7.5 倍，高幅度设定在全部六个目标架构上仍取得显著更高的迁移率（34.7%–48.5% 对比 19.5%–25.3%），凸显了严格像素预算下幅度余量对跨模型迁移的关键作用。" /></p>
        <SamTransfer />
      </>}
    </section>
  </PaperArticle>;
}
