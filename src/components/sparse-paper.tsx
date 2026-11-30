import type { Paper } from '@/lib/content';
import { asset } from '@/lib/paths';
import { Localized } from './language';
import { PaperArticle } from './paper-article';
import { SasboDiagram } from './paper-figures/sasbo-diagram';
import { SamDiagram } from './paper-figures/sam-diagram';
import { SamProjectionMath, SamTaskMath } from './paper-figures/sam-method';
import { SasboEvidence } from './paper-figures/sasbo-evidence';
import { SasboAmplitudeMath, SasboArmMath, SasboMaskMath } from './paper-figures/sasbo-math';
import { EssayProse } from './paper-figures/essay-prose';
import { sasboChapters, samChapters } from './paper-figures/essay-chapters';
import { sasboEvidence, samEvidence } from './paper-figures/essay-evidence';

const studies = {
  sasbo: {
    notes: ['', '', '*'],
    affiliations: ['State Key Laboratory for Novel Software Technology, Department of Computer Science and Technology, Nanjing University'],
    problem: {
      en: 'At a chosen coordinate, the classifier gradient describes only the local sensitivity of changing its continuous value; replacing that coordinate changes the active subspace of permissible perturbations altogether. SASBO decouples topological support M ∈ {0, 1}^d from continuous amplitude E ∈ [−ε, ε]^d, updating each against the current estimate of the other.',
      zh: '对于已经选定的坐标，分类器输入梯度仅刻画该点连续数值微调对损失的局部影响；而替换坐标本身则会直接改变可行扰动所处的子空间拓扑。SASBO 将离散位置支撑集 M ∈ {0, 1}^d 与连续幅度 E ∈ [−ε, ε]^d 显式解耦，在一方的当前估计下交替更新另一方。',
    },
    discussion: { en: 'Non-Linear Coupling Between Amplitude Cap ε and Support Size', zh: '单点幅度上限 ε 与最小支撑集规模的非线性耦合机理' },
    discussionText: {
      en: 'From a geometric perspective, each coordinate gate M_j = 1 unlocks a one-dimensional line segment [−ε, +ε] along axis j, and a k-sparse mask unlocks a k-dimensional hypercube of side 2ε centered at the clean image x. To cross a classifier’s decision boundary at distance Δ_B along a unit normal n, the maximum directional displacement achievable by a k-sparse perturbation is ε Σ_{j ∈ S} |n_j|. Whenever the per-channel ceiling ε is tightened, the projection of a small hypercube onto n falls short of Δ_B—forcing the optimizer to recruit additional coordinate axes with progressively smaller directional cosines |n_j|, which expands the required support cardinality nonlinearly.',
      zh: '从高维几何视角看，打开一个坐标开关 M_j = 1 等价于沿第 j 根坐标轴解锁一段长为 2ε 的一维线段 [−ε, +ε]，而激活 k 个坐标则解锁了一个以原图 x 为中心、边长为 2ε 的 k 维超立方体。假设当前点到分类决策边界沿单位法向 n 的最短距离为 Δ_B，那么该 k 维有界超立方体在法向 n 上所能提供的最大投影位移受限于 ε Σ_{j ∈ S} |n_j|。一旦收紧单通道幅度上限 ε，原本少数高敏感轴（|n_j| 最大）所能贡献的位移上限被线性压缩，优化器不得不按 |n_j| 递减的顺序向外招募更多次敏感坐标轴参与协同推演，从而导致达成改判所需的最小支撑集规模 ‖M‖₀ 随 ε 收紧呈非线性加速扩张。',
    },
    scope: {
      en: 'SASBO operates under a white-box threat model: while the ARM mask update requires only forward loss evaluations on paired binary masks M⁻ and M⁺, the alternating amplitude refinement step relies on the attacked classifier’s backward input gradient ∇_E L(f(x + M ⊙ E)). Consequently, SASBO solves exact combinatorial sparsity on a known target architecture, whereas the companion SAM study addresses the distinct problem of transferring sparse perturbations across unknown black-box backbones.',
      zh: '在系统边界上，SASBO 属于白盒离散寻优方法：虽然针对掩码参数 φ 的 ARM 对偶更新仅依赖成对二值掩码 M⁻ 与 M⁺ 的前向损失差值，但针对连续幅度 E 的交替投影梯度步仍需访问被攻击分类器的反向输入梯度 ∇_E L(f(x + M ⊙ E))。因此，SASBO 专注于在已知模型上逼近离散 ℓ₀ 组合下界；而在无法获取目标模型梯度的黑盒跨架构场景下，则需要引入姐妹篇 SAM 所提出的双层元学习迁移机制。',
    },
  },
  sam: {
    notes: ['1', '1', '1', '2', '1'],
    affiliations: ['Department of Computer Science and Technology, Nanjing University', 'Huazhong University of Science and Technology'],
    discussion: { en: 'Source-Specific Overfitting vs. Cross-Architecture Transfer Basins', zh: '源模型局部过拟合与跨架构共享翻转域的几何权衡' },
    discussionText: {
      en: 'Under a fixed k-pixel budget, optimizing on a single white-box surrogate (or a static average of surrogates) allows the sparse support to exploit sharp, high-curvature boundary pockets unique to that specific parameterization. Introducing the held-out query step acts as an explicit structural regularizer: pixels that only exploit source-model quirks yield near-zero or conflicting gradients when evaluated on the disjoint query classifier q_i at proposal x_{i,K}. Consequently, bi-level meta-updates sacrifice a small fraction of source-specific shortcut exploitability in exchange for landing inside broad decision basins shared across convolutional, residual, and dense-skip families.',
      zh: '在固定 k 个空间像素的严格预算下，直接在单一白盒模型（或固定权重的静态模型集合）上迭代，会让稀疏像素不可避免地钻入该特定参数化网络独有的高频高曲率边界褶皱中。SAM 引入的外层留一查询步在几何上充当了显式的跨拓扑正则化器：那些仅迎合内层支持集局部癖好的像素，在未参与内层的查询分类器 q_i 上求梯度时会立即暴露出方向失配或幅值衰减。通过这种“牺牲少量源模型局部捷径、换取跨家族主方向一致性”的权衡，最终保留下来的 k 个像素得以落入卷积、残差与密集连接网络共同承认的宽阔语义翻转域。',
    },
    scope: {
      en: 'SAM requires a diverse pool of accessible white-box surrogate architectures to simulate support-to-query transfer episodes, and operates under a pre-specified spatial pixel budget k rather than searching for a per-image minimum pixel count. How to adaptively schedule the spatial budget k per image while preserving black-box transferability remains an open theoretical direction.',
      zh: '在方法边界上，SAM 依赖一组架构具有结构多样性的白盒替代模型池来模拟“内层支持—外层查询”的跨族迁移过程，并采用预先给定的空间像素预算 k，而非逐图独立搜索最小改判像素数。如何在保持黑盒跨架构迁移力的同时，根据单张图像的几何复杂度自适应分配像素预算 k，仍是值得进一步探索的理论方向。',
    },
  },
};

export function SparsePaper({ paper }: { paper: Paper }) {
  const id = paper.slug === 'sasbo' ? 'sasbo' : 'sam';
  const study = studies[id];
  const evidence = id === 'sasbo' ? sasboEvidence : samEvidence;
  return (
    <PaperArticle paper={paper} authorNotes={study.notes} affiliations={study.affiliations}>
      <section id="method" className="tide-method-band">
        <div className="tide-bound">
          <header className="tide-chapter-head">
            <h2><Localized en="Method & Formulation" zh="方法与公式" /></h2>
          </header>
          {id === 'sasbo' ? (
            <>
              <p className="tide-prose"><Localized {...studies.sasbo.problem} /></p>
              <SasboDiagram />
              <SasboMaskMath />
              <EssayProse chapters={sasboChapters.slice(0, 1)} />
              <SasboArmMath />
              <SasboAmplitudeMath />
              <EssayProse chapters={sasboChapters.slice(1)} />
            </>
          ) : (
            <>
              <EssayProse chapters={samChapters.slice(0, 1)} />
              <SamDiagram />
              <SamTaskMath />
              <EssayProse chapters={samChapters.slice(1)} />
              <SamProjectionMath />
            </>
          )}
        </div>
      </section>
      <section id="verification" className="tide-results tide-bound">
        <header className="tide-chapter-head">
          <h2><Localized en="Empirical Verification & Scope" zh="理论性质、收敛机理与适用边界" /></h2>
        </header>
        {id === 'sasbo' && paper.image && <SasboEvidence original={paper.image} />}
        <p className="tide-prose"><Localized
          en={id === 'sasbo' ? 'Table 1 reports an untargeted CIFAR-10 comparison. With amplitude cap 255 on the paper’s 0–255 scale, SASBO changes 3.95 coordinates on average. Reducing the cap to 100 raises that count to 7.90, and a cap of 10 raises it to 144.21. Success is 100% at all three settings. The same success rate can conceal a large change in the size of the support.' : 'Table VI isolates the meta-update on CIFAR-10. At a budget of 50 spatial pixels and an amplitude cap of 255, success on the unseen ResNet50 rises from 64.3% (SA) to 88.1% (SAM). On the white-box VGG19 the corresponding values are 91.8% and 89.9%. Choosing a method by performance on that source alone would reverse the ranking for the held-out model.'}
          zh={id === 'sasbo' ? '表 1 在 CIFAR-10 上比较非定向攻击。以论文的 0 至 255 尺度计，幅度上限为 255 时，SASBO 平均改动 3.95 个坐标。上限降到 100，平均改动数增加到 7.90；降到 10 时则达到 144.21。三组成功率都是 100%。只看成功率，几乎看不到支撑集规模发生了多大变化。' : '表 VI 在 CIFAR-10 上单独考察元更新的作用。预算为 50 个空间像素、幅度上限为 255 时，在未参与优化的 ResNet50 上，成功率从 SA 的 64.3% 升至 SAM 的 88.1%。在白盒 VGG19 上，对应结果却是 91.8% 和 89.9%。如果只根据这个源模型选方法，会得出与留出模型相反的排序。'}/>
          {' '}<a href={asset(paper.paper)}>{id === 'sasbo' ? 'Table 1' : 'Table VI'} ↗</a>
        </p>
        <EssayProse chapters={evidence} />

        <h3 className="paper-subsection"><Localized {...study.discussion} /></h3>
        <p className="tide-prose"><Localized {...study.discussionText} /></p>
        <p className="tide-prose"><Localized {...study.scope} /></p>
        {id === 'sam' && (
          <p className="tide-prose">
            <Localized
              en="The paper gives results for all twelve classifiers in the CIFAR-10 ablation."
              zh="论文的 CIFAR-10 消融实验列出了十二个分类器的结果。"
            />{' '}
            <a href={asset(paper.paper)} target="_blank" rel="noreferrer">
              <Localized en="Table VI in the paper" zh="查阅论文原文 PDF" />
            </a>
          </p>
        )}
      </section>
    </PaperArticle>
  );
}
