import { Localized } from '../language';
import { ArticlePlate } from '../article-plate';
import { PaperEquation } from './paper-equation';
import './evidence-figure.css';
import './worked-figures.css';

const tex = String.raw;


export function SasboMaskMath() {
  return <>
    <PaperEquation number="2" math={tex`\delta=M\odot E,\qquad M_j\in\{0,1\}`} />
    <p className="tide-prose"><Localized
      en="The mask chooses individual channel coordinates. Changing red and green at the same pixel uses two coordinates. The amplitude of a selected channel gives its sign and size."
      zh="掩码选择的是颜色通道坐标。同一个像素若同时改动红、绿通道，就占用两个坐标。开关打开后，幅度变量决定改动的正负和大小。"
    /></p>
    <figure className="mask-product" id="sasbo-coordinate-product">
      <table aria-label="M ⊙ E">
        <thead><tr><th scope="col"><Localized en="Coordinate" zh="通道坐标" /></th>{['R₁','G₁','B₁','R₂'].map(name=><th key={name} scope="col">{name}</th>)}</tr></thead>
        <tbody>
          <tr><th scope="row"><Localized en="Amplitude" zh="幅度" /> E</th>{[3,-2,1,2].map((n,i)=><td key={i}>{n>0?'+'+n:'−'+(-n)}</td>)}</tr>
          <tr><th scope="row"><Localized en="Gate" zh="开关" /> M</th>{[1,0,1,0].map((n,i)=><td key={i}><span className="gate-symbol" data-open={n===1} aria-hidden="true" />{n}</td>)}</tr>
          <tr><th scope="row"><Localized en="Change" zh="改动" /> δ</th>{['+3','0','+1','0'].map((n,i)=><td key={i} data-changed={n!=='0'}>{n}</td>)}</tr>
        </tbody>
      </table>
      <figcaption><Localized en="One sampled mask on four channel coordinates. Red and blue in the first pixel keep their amplitudes. Closing the other gates sets their changes to zero." zh="以两个像素中的四个通道坐标为例。第一像素的红、蓝通道保留各自的幅度，另外两个开关关闭，对应改动归零。" /></figcaption>
    </figure>
    <p className="tide-prose"><Localized
      en="An ordinary gradient can refine the amplitude on an open gate. A hard on/off decision has no useful derivative with respect to its threshold. SASBO instead learns the probability that each gate is open. Each sampled mask is still binary, and the average loss over such masks varies smoothly with their probabilities."
      zh="已打开的坐标可以按梯度微调幅度。开关若直接按阈值取零或一，对阈值求导无法描述换一个位置带来的收益。SASBO 转而学习每个开关打开的概率。每次采样得到的仍是二值掩码，但对这些掩码求期望后的损失，可以随概率连续变化。"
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
      en="The same uniform draw determines both masks. Each mask includes coordinate j with probability pⱼ, one at the lower end of the interval and the other at the upper end. If all other entries are fixed, only a draw that selects j in exactly one mask can produce a difference between the two losses."
      zh="两张掩码共用一次均匀抽样。对坐标 j，一张取区间的低端，另一张取高端，各自选中它的概率都是 pⱼ。若其余坐标固定，两张掩码都选中 j 或都不选时，分类损失相同。只有一张选中 j 时，损失差才反映这个位置的影响。"
    /></p>

      <p className="tide-prose"><Localized en="The table isolates one coordinate and keeps its selection probability fixed. Each row represents a different draw. Read across a row to see the two observations produced together. Reading down a single column instead shows the values one gate can take across repeated draws. Three illustrative rows are enough to identify the cases, but their frequencies are not a probability estimate." zh="表中只取一个坐标，固定它的选择概率。每一行是一次不同的抽样，横向读可以看到同一次抽样产生的两个观测；沿一列向下读，则是同一开关在不同抽样下可能取到的值。这三行列出不同情形，行数并不用于估计开门概率。" /></p>
    <ArticlePlate kind="gates" id="mask-figure" />
    <PaperEquation number="5, 8" math={tex`\begin{aligned}
      R(\phi)&=\mathbb E_M[F(M)] + \sum_j e_j p_j
    \end{aligned}`} />
    <p className="tide-prose"><Localized
      en="At the current amplitudes, F(M) is the classification loss of a single masked image. The objective averages that loss over masks and adds the amplitude-weighted probability penalty. The penalty has an explicit derivative through the sigmoid. ARM estimates the gradient of the expectation."
      zh="幅度固定时，F(M) 是使用某张掩码所得的分类损失。目标函数取它对掩码的期望，并加上由幅度加权的概率惩罚项。惩罚项可以通过 sigmoid 直接求导，分类损失期望的梯度由 ARM 估计。"
    /></p>
    <PaperEquation number="7" math={tex`\begin{aligned}
      &\nabla_\phi\,\mathbb E_M[F(M)] \\
      &\quad=\mathbb E_u\!\left[\big(F(M^+)-F(M^-)\big)
      \left(u-\tfrac12\right)\right]
    \end{aligned}`} />
    <p className="tide-prose"><Localized
      en="For a single coordinate, let L₀ and L₁ be the losses with the entry absent and present. Its expected loss is (1−p)L₀ + pL₁. Differentiation with respect to the logit gives p(1−p)(L₁−L₀). When including the entry reduces the loss, this derivative is negative, so a descent step raises its selection probability. With many coordinates the two losses come from whole masks, including interactions between entries."
      zh="对单个坐标，L₀ 和 L₁ 分别表示保留原值和加上扰动时的损失。期望损失为 (1−p)L₀ + pL₁，对 logit 求导得到 p(1−p)(L₁−L₀)。若加上扰动后损失更小，导数为负，梯度下降便会提高该位置的选择概率。多个坐标同时参与时，两次损失计算各自使用整张掩码，坐标之间的相互影响也会进入估计。"
    /></p>
    <PaperEquation math={tex`\begin{aligned}
      F_p&=(1-p)L_0+pL_1 \\
      \frac{d F_p}{d\phi}&=p(1-p)(L_1-L_0)
    \end{aligned}`} />
    <p className="tide-prose"><Localized
      en="If opening the gate lowers the loss, then L₁−L₀ is negative. For a draw in the lower-only interval, ARM puts L₁ in the minus mask and the centered draw is negative. In the upper-only interval, the order of the losses flips and so does the sign of the centered draw. Both cases point the logit in the same direction under gradient descent. With many coordinates, each loss evaluation reflects an entire mask, so the paired estimate can sample interactions between gates without evaluating every subset. The sparsity regularizer depends explicitly on the selection probabilities and is differentiated separately."
      zh="如果打开开关能降低损失，L₁−L₀ 就为负。随机数落在只有下端掩码选中的区域时，下端对应 L₁，居中的随机数为负。落在只有上端选中的区域时，两项损失互换，居中的随机数也换成正号。两类抽样得到同号的梯度，经梯度下降会把开关的概率往上推。很多坐标一起参与时，每次损失值来自一整张掩码，因此配对估计能看到开关共同变化的影响，同时免去枚举所有组合。稀疏正则项直接依赖选择概率，单独求导即可。"
    /></p>
    <p className="tide-prose"><Localized
      en="When p is below one half, the two selected intervals are disjoint. Above one half they overlap. On the overlap both masks select this coordinate, so its own on/off state contributes no difference to the paired comparison."
      zh="当 p 小于一半时，两端的选中区间互不相交。超过一半后，区间有了交集。抽样落在交集内，两张掩码都选中这个坐标，这一位的开关状态便不会造成差别。"
    /></p>
    <PaperEquation math={tex`\begin{aligned}
      \int_{0}^{p}(u-\tfrac12)\,du &= -\tfrac12 p(1-p) \\
      \int_{1-p}^{1}(u-\tfrac12)\,du &= \phantom{-}\tfrac12 p(1-p)
    \end{aligned}`} />
    <p className="tide-prose"><Localized
      en="A single pair of masks gives a noisy gradient estimate. Averaging over draws recovers the gradient in expectation. The learned probabilities supply a ranking for the amplitude update and subsequent pruning."
      zh="单对掩码给出的估计会有波动，无偏性指的是对随机抽样取期望后的结果。学得的概率决定坐标的排序，后面的幅度优化和剪枝都用得上这份排序。"
    /></p>
    <p className="tide-prose"><Localized
      en="The mask update needs two forward loss evaluations per pair. The amplitude update needs the classifier’s input gradient, which makes SASBO a white-box method."
      zh="每对掩码只需两次前向计算来比较损失。幅度优化仍要用到分类器对输入的梯度，因此 SASBO 整体上是白盒方法。"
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
      en="When Mⱼ is zero, changing Eⱼ leaves both the norm and the classification loss unchanged. The selected values can be optimized jointly until the next mask update changes the support."
      zh="当 Mⱼ 为零时，调整 Eⱼ 不会改变扰动范数，也不会影响分类损失。选中位置的数值可以一起调整，直到下一轮掩码更新改变入选位置。"
    /></p>
    <p className="tide-prose"><Localized
      en="The paper also checks the final support for redundancy. A coordinate selected during optimization may no longer be necessary in the final set. The reported sparsity refers to the resulting nonzero entries."
      zh="论文还检查最终选定的位置中是否含有冗余项。在优化过程中被选中的坐标，到了最终组合里可能已经可以移除。最终的稀疏度按保留的非零改动计数。"
    /></p>
  </>;
}
