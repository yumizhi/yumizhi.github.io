import { Localized } from '../language';
import { ArticlePlate } from '../article-plate';
import { PaperEquation } from './paper-equation';
import './evidence-figure.css';
import './worked-figures.css';

const tex = String.raw;
const pixelSplit = { borderInlineStart: '1px solid var(--border-subtle)' } as const;
const pixelGroup = {
  fontSize: '.75rem',
  fontWeight: 500,
  color: 'var(--paper-caption)',
  paddingBlockEnd: '.15rem',
  borderBlockEnd: '1px solid var(--border-subtle)',
} as const;


export function SasboMaskMath() {
  return <>
    <PaperEquation number="2" math={tex`\delta=M\odot E,\qquad M_j\in\{0,1\}`} />
    <p className="tide-prose"><Localized
      en="The binary mask M selects individual channel coordinates rather than whole pixels—modifying red and green at one location uses two coordinates—while E supplies each selected channel’s sign and size."
      zh="二值掩码 M 逐通道选择坐标而非按整像素计数——同一像素同时改动红、绿两路即占两个坐标——幅度矩阵 E 则决定每个打开通道的符号与大小。"
    /></p>
    <figure className="mask-product" id="sasbo-coordinate-product">
      <table aria-label="M ⊙ E">
        <colgroup>
          <col style={{ width: '33%' }} />
          <col style={{ width: '16.75%' }} />
          <col style={{ width: '16.75%' }} />
          <col style={{ width: '16.75%' }} />
          <col style={{ width: '16.75%' }} />
        </colgroup>
        <thead>
          <tr>
            <td aria-hidden="true" style={{ paddingBlockEnd: '.15rem' }} />
            <th scope="colgroup" colSpan={3} style={pixelGroup}><Localized en="Pixel 1" zh="像素 1" /></th>
            <th scope="colgroup" style={{ ...pixelGroup, ...pixelSplit }}><Localized en="Pixel 2" zh="像素 2" /></th>
          </tr>
          <tr>
            <th scope="col"><Localized en="Coordinate" zh="通道坐标" /></th>
            {['R₁','G₁','B₁','R₂'].map((name, i) => <th key={name} scope="col" style={i === 3 ? pixelSplit : undefined}>{name}</th>)}
          </tr>
        </thead>
        <tbody>
          <tr><th scope="row"><Localized en="Amplitude" zh="幅度" /> E</th>{[3,-2,1,2].map((n,i)=><td key={i} style={i===3?pixelSplit:undefined}>{n>0?'+'+n:'−'+(-n)}</td>)}</tr>
          <tr><th scope="row"><Localized en="Gate" zh="开关" /> M</th>{[1,0,1,0].map((n,i)=><td key={i} style={i===3?pixelSplit:undefined}><span className="gate-symbol" data-open={n===1} aria-hidden="true" />{n}</td>)}</tr>
          <tr><th scope="row"><Localized en="Change" zh="改动" /> δ</th>{['+3','0','+1','0'].map((n,i)=><td key={i} data-changed={n!=='0'} style={i===3?pixelSplit:undefined}>{n}</td>)}</tr>
        </tbody>
      </table>
      <figcaption><Localized en="One sampled mask across four channel coordinates spanning two pixels. Red and blue in Pixel 1 retain their amplitudes, while closed gates zero out the remaining entries." zh="跨两个像素的四个通道坐标示例：像素 1 的红、蓝通道保留各自幅度，其余关闭开关对应的改动归零。" /></figcaption>
    </figure>
    <p className="tide-prose"><Localized
      en="Once a gate is open, ordinary gradients can refine its amplitude, whereas a hard threshold on the gate itself carries no useful derivative. SASBO therefore learns each gate’s opening probability: every sampled mask stays binary, while the expected loss varies smoothly with those probabilities."
      zh="开关打开后可直接沿梯度微调幅度，但对硬阈值开关本身求导无法指导位置替换。SASBO 因此转而学习每个开关的开启概率：每次采出的掩码仍严格二值，而期望损失随概率连续可微。"
    /></p>
  </>;
}

export function SasboArmMath() {
  return <>
    <h3 id="sasbo-arm-intervals" className="paper-subsection"><Localized en="Learning selection probabilities" zh="学习坐标选择概率" /></h3>
    <PaperEquation math={tex`\begin{aligned}
      p_j &= \sigma(\phi_j),\quad M_j\sim\operatorname{Bernoulli}(p_j) \\
      M_j^- &= \mathbf 1[u_j<p_j] \\
      M_j^+ &= \mathbf 1[u_j>1-p_j]
    \end{aligned}`} />
    <p className="tide-prose"><Localized
      en="Both antithetic masks share one uniform draw u: M⁻ opens coordinate j at the lower end of [0, 1] and M⁺ opens it at the upper end, each with marginal probability pⱼ. Whenever both masks agree on j—including on the overlap when pⱼ > ½—that coordinate cancels out of the loss difference; only draws where exactly one mask activates j isolate its effect."
      zh="一对对偶掩码共用同一均匀抽样 u：M⁻ 在 [0, 1] 的低端打开坐标 j，M⁺ 在高端打开它，两者边缘概率均为 pⱼ。只要两张掩码在 j 上取值一致（包括 pⱼ > ½ 时的重叠区间），该坐标在损失差中即相互抵消；唯有仅有一侧打开 j 时，损失差才反映该位置的影响。"
    /></p>
    <p className="tide-prose"><Localized
      en="The plate below fixes one coordinate’s opening probability across three illustrative draws: read across a row for the paired masks from one draw, or down a column for one gate across draws."
      zh="下图固定单个坐标的开启概率，给出三次示例抽样：横向读为同一次抽样产生的一对掩码，纵向读为同一开关在不同抽样下的取值。"
    /></p>
    <ArticlePlate kind="gates" id="mask-figure" />
    <PaperEquation number="5, 8" math={tex`\begin{aligned}
      R(\phi)&=\mathbb E_M[F(M)] + \sum_j e_j p_j
    \end{aligned}`} />
    <p className="tide-prose"><Localized
      en="Holding amplitudes fixed, Equation 5 averages the classification loss F(M) over masks and adds an amplitude-weighted sparsity penalty. The penalty differentiates directly through the sigmoid, while ARM estimates the gradient of the expected loss."
      zh="幅度固定时，式 5 对分类损失 F(M) 取掩码期望，并附加幅度加权的稀疏惩罚项。惩罚项可通过 sigmoid 直接求导，期望分类损失的梯度则交由 ARM 估计。"
    /></p>
    <PaperEquation number="7" math={tex`\begin{aligned}
      &\nabla_\phi\,\mathbb E_M[F(M)] \\
      &\quad=\mathbb E_u\!\left[\big(F(M^+)-F(M^-)\big)
      \left(u-\tfrac12\right)\right]
    \end{aligned}`} />
    <PaperEquation math={tex`\begin{aligned}
      F_p&=(1-p)L_0+pL_1 \\
      \frac{d F_p}{d\phi}&=p(1-p)(L_1-L_0)
    \end{aligned}`} />
    <p className="tide-prose"><Localized
      en="For a single coordinate with absent and present losses L₀ and L₁, differentiating the expected loss with respect to logit φ yields p(1−p)(L₁−L₀). ARM reproduces this derivative in expectation: on the lower-only interval (0, p), M⁻ receives L₁ while u − ½ is negative; on the upper-only interval (1−p, 1), both the loss difference and the sign of u − ½ flip, so both intervals push φ in the same descent direction."
      zh="对于单个坐标，设关闭与打开时的损失分别为 L₀ 与 L₁，期望损失对 logit φ 的精确导数为 p(1−p)(L₁−L₀)。ARM 在期望上恰好复现这一导数：当抽样落在仅下侧开启的 (0, p) 区间时，M⁻ 取 L₁ 且 u − ½ 为负；落在仅上侧开启的 (1−p, 1) 区间时，损失差与 u − ½ 同时反号，两段区间在梯度下降中始终将 φ 推向同一方向。"
    /></p>
    <PaperEquation math={tex`\begin{aligned}
      \int_{0}^{p}(u-\tfrac12)\,du &= -\tfrac12 p(1-p) \\
      \int_{1-p}^{1}(u-\tfrac12)\,du &= \phantom{-}\tfrac12 p(1-p)
    \end{aligned}`} />
    <p className="tide-prose"><Localized
      en="Integrating u − ½ over those two active intervals recovers the exact factor p(1−p), confirming that ARM is unbiased in expectation even though a single mask pair is noisy. Each mask step requires only two forward evaluations, whereas the subsequent amplitude update uses the classifier’s input gradient—making SASBO a white-box method."
      zh="对两段有效区间积分 u − ½ 恰好得到系数 p(1−p)，从而证明单对掩码估计虽有方差，但期望严格无偏。每步掩码更新仅需两次前向损失计算，而随后的幅度优化仍依赖分类器对输入的梯度，因此 SASBO 整体属于白盒方法。"
    /></p>
  </>;
}

export function SasboAmplitudeMath() {
  return <>
    <PaperEquation number="12" math={tex`\begin{aligned}
      \min_E\; &\Vert M\odot E\Vert_2 \\
        &\quad+ \lambda\,\mathcal L(f(x+M\odot E),y_t) \\
      &\text{subject to } -\epsilon\le E_j\le\epsilon
    \end{aligned}`} />
    <p className="tide-prose"><Localized
      en="Whenever Mⱼ = 0, changing Eⱼ affects neither the perturbation norm nor the classification loss, allowing all active coordinates to be refined jointly before the next mask update alters the support."
      zh="当 Mⱼ = 0 时，修改 Eⱼ 既不影响扰动范数也不改变分类损失，因此可在下一轮掩码变更支撑集前对所有入选坐标联合优化幅度。"
    /></p>
    <p className="tide-prose"><Localized
      en="After optimization converges, a binary-search pruning pass removes coordinates that are no longer necessary in the final combination; reported sparsity counts only the surviving nonzero entries."
      zh="优化收敛后，算法还通过二分剪枝剔除最终组合中已不再必要的冗余坐标；论文报告的稀疏度仅统计剪枝后留存的非零项。"
    /></p>
  </>;
}
