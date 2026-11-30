import { Localized } from '../language';
import { PaperEquation } from './paper-equation';
import './evidence-figure.css';
import './worked-figures.css';

const tex = String.raw;

export function SamTaskMath() {
  return <>
    <PaperEquation number="2–3" math={tex`\begin{aligned}
      G_{i,j}&=\sum_{s\in S_i}w_s\nabla_x\mathcal L_s(x_{i,j}) \\
      x_{i,j+1}&=x_{i,j}+\alpha\,\operatorname{sign}(G_{i,j})
    \end{aligned}`} />
    <p className="tide-prose"><Localized
      en="Each support model supplies a gradient with respect to the same current image. At an entry where two models disagree, their weighted sum reduces the contribution of the conflicting directions. The sign is taken after that sum. When all the gradients at an entry share a sign, the weighted sum retains that sign. The calculation updates the image while keeping the classifiers fixed."
      zh="每个支持模型都对同一张当前图像求输入梯度。在某个位置上，如果两种模型的梯度方向相反，加权和会抵消一部分，再对这个和取符号。在方向一致的位置，更新就沿共同方向走。这一步始终在改图像，分类器及其训练得到的参数保持冻结。"
    /></p>
    <p className="tide-prose"><Localized
      en="After K support updates the query model evaluates the proposal xᵢ,ₖ. Its gradient is applied at the saved task input xᵢ. The resulting candidate vᵢ is projected to the pixel budget before the next task begins."
          zh="经过 K 次支持组更新，查询模型在提案 xᵢ,ₖ 处计算梯度。该梯度作用于保留的本轮初始图像 xᵢ，所得候选图 vᵢ 经稀疏投影后进入下一轮。"
    /></p>
    <PaperEquation number="5, Alg. 1" math={tex`\begin{aligned}
      q_i &= \nabla_x\mathcal L_{q}(x_{i,K}) \\
      v_i &= x_i + \beta\,\operatorname{sign}(q_i) \\
      x_{i+1} &= \mathcal P(v_i)
    \end{aligned}`} />

  </>;
}

export function SamProjectionMath() {
  return <>
    <p className="tide-prose"><Localized
      en="The outer update can affect pixels outside the previous support. Projection bounds each channel’s change and retains at most k spatial positions. A location counts once toward the budget whether one, two or all three colour channels change."
          zh="外层更新可以作用于上一轮掩码以外的像素。投影限制每个通道的改动幅度，并最多保留 k 个空间位置。一个位置无论改动了一个、两个还是三个颜色通道，都只占一个像素名额。"
    /></p>
    <PaperEquation number="7" math={tex`\begin{aligned}
      \min_z\;&\Vert v-z\Vert_F^2 \\
      \text{s.t. }&|z_{ij}-x_{ij}|\le\epsilon, \\
      &\#\{i:z_{i,:}\ne x_{i,:}\}\le k
    \end{aligned}`} />
    <p className="tide-prose"><Localized
      en="The objective measures squared distance to the dense proposal v. The bounds are measured relative to the original image x. At a retained pixel, a channel within its permitted interval keeps its proposed value. A channel outside the interval is clipped to the nearest endpoint."
          zh="目标函数衡量稀疏解与稠密提案 v 的平方距离，两项约束以原图 x 为基准。在保留的位置上，位于允许区间内的通道沿用候选值；超出区间的通道裁剪到最近的端点。"
    /></p>
    <PaperEquation number="9–10" math={tex`\begin{aligned}
      d_{ij} &= v_{ij}-x_{ij} \\
      \bar d_{ij} &= \operatorname{clip}_{[-\epsilon,\epsilon]}(d_{ij}) \\
      S_i &= \sum_{j\in\{R,G,B\}}\!
        \left[d_{ij}^{\,2}-(d_{ij}-\bar d_{ij})^2\right]
    \end{aligned}`} />
    <p className="tide-prose"><Localized
      en="At one pixel, compare two costs. Dropping it discards the whole proposed RGB change. Keeping it incurs only the error from clipping its channels. Their difference is the saving Sᵢ. Squared distance adds over pixels, so keeping the k largest savings minimizes the projection error under the budget."
      zh="在一个像素上可以计算两笔代价。舍弃它，整组三通道候选改动都计入误差。保留它，只需承担通道截断的残差。两者之差就是收益 Sᵢ。总平方距离等于各像素误差之和，因此保留收益最大的 k 项，就能在预算内使投影误差最小。"
    /></p>
    <p id="sam-pixel-paradox" className="tide-prose"><Localized
      en="For example, a candidate (a, 0, 0) with a above ε saves 2aε − ε². A candidate (ε, ε, −ε) saves 3ε². The two tie at a = 2ε. Ranking by raw perturbation size alone would place the crossover elsewhere because it ignores how much of a proposed change can actually be retained."
      zh="例如，单通道候选 (a, 0, 0) 在 a 大于 ε 时可挽回 2aε − ε² 的误差，三通道候选 (ε, ε, −ε) 的收益是 3ε²。两者在 a = 2ε 时持平。若只按原始候选大小排序，交点会不同，因为超出幅度上限的部分无法全部保留。"
    /></p>
  </>;
}
